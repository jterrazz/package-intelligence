import type { LanguageModelV4CallOptions, LanguageModelV4Prompt } from '@ai-sdk/provider';
import type { LanguageModelMiddleware } from 'ai';

import { gatewaySchema } from './gateway-schema.js';

function buildInstruction(
    responseFormat: Extract<LanguageModelV4CallOptions['responseFormat'], { type: 'json' }>,
): string {
    const lines = ['You must respond with valid JSON only: no prose, no markdown code fences.'];
    if (responseFormat.schema) {
        lines.push(
            'The JSON must strictly conform to this JSON schema:',
            JSON.stringify(responseFormat.schema),
        );
    }
    return lines.join('\n');
}

// outside: the user message, not a system one: gateways fronting CLI agents bury an injected system message under their own persona.
function appendToLastUserMessage(
    prompt: LanguageModelV4Prompt,
    instruction: string,
): LanguageModelV4Prompt {
    const lastUserIndex = prompt.findLastIndex((message) => message.role === 'user');
    if (lastUserIndex === -1) {
        return [...prompt, { content: [{ text: instruction, type: 'text' }], role: 'user' }];
    }

    return prompt.map((message, index) => {
        // Stryker disable next-line ConditionalExpression: the narrowing TypeScript needs, as the message at that index is a user's
        if (index !== lastUserIndex || message.role !== 'user') {
            return message;
        }

        // outside: one text part serializes as a plain string, which proxies and prompt-matching tooling read more reliably.
        const lastTextIndex = message.content.findLastIndex((part) => part.type === 'text');
        if (lastTextIndex === -1) {
            return {
                ...message,
                content: [...message.content, { text: instruction, type: 'text' as const }],
            };
        }

        return {
            ...message,
            content: message.content.map((part, partIndex) => {
                // Stryker disable next-line ConditionalExpression: the narrowing TypeScript needs, as the part at that index is a text
                if (partIndex !== lastTextIndex || part.type !== 'text') {
                    return part;
                }
                return { ...part, text: `${part.text}\n\n${instruction}` };
            }),
        };
    });
}

/** Restates a JSON response format's schema in the last user message, for gateways that drop the native field. */
export function createSchemaInstructionMiddleware(): LanguageModelMiddleware {
    return {
        // Stryker disable next-line StringLiteral: the AI SDK reads the version of a model, never of a middleware
        specificationVersion: 'v4',
        transformParams: async ({ params }) => {
            const { responseFormat } = params;
            if (responseFormat?.type !== 'json') {
                return params;
            }

            return {
                ...params,
                prompt: appendToLastUserMessage(params.prompt, buildInstruction(responseFormat)),
                responseFormat: responseFormat.schema
                    ? { ...responseFormat, schema: gatewaySchema(responseFormat.schema) }
                    : responseFormat,
            };
        },
    };
}
