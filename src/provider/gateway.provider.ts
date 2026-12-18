import { createOpenAI } from '@ai-sdk/openai';
import type { LanguageModelV4 } from '@ai-sdk/provider';
import { extractJsonMiddleware, wrapLanguageModel } from 'ai';

import { createSchemaInstructionMiddleware } from '../middleware/schema-instruction.middleware.js';

export type GatewayConfig = {
    /** Base URL of the gateway's chat-completions endpoint */
    baseURL?: string;
    apiKey?: string;
};

export type GatewayProvider = {
    model: (id: string) => LanguageModelV4;
};

/** A provider for any OpenAI-compatible chat-completions gateway, its models wrapped for structured output. */
export function createGatewayProvider(config: GatewayConfig): GatewayProvider {
    const baseURL = config.baseURL ?? process.env.OPENAI_BASE_URL;
    if (baseURL === undefined || baseURL.trim() === '') {
        throw new Error('Set OPENAI_BASE_URL or pass baseURL to the gateway.');
    }
    // hazard: an explicit address must never inherit a key intended for the environment's endpoint.
    const apiKey =
        config.apiKey ?? (config.baseURL === undefined ? process.env.OPENAI_API_KEY : '');
    if (apiKey === undefined) {
        throw new Error('Set OPENAI_API_KEY or pass apiKey to the gateway.');
    }
    const openai = createOpenAI({ apiKey, baseURL });

    return {
        model(id: string): LanguageModelV4 {
            return wrapLanguageModel({
                // outside: the base callable targets the Responses API, which most gateways do not implement.
                model: openai.chat(id),
                middleware: [createSchemaInstructionMiddleware(), extractJsonMiddleware()],
            });
        },
    };
}
