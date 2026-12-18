import { http, openai } from '@jterrazz/test/stubs';
import { generateText, Output } from 'ai';
import { describe, expect, test } from 'vitest';
import { z } from 'zod';

import { createGatewayProvider, retryInvalidOutput } from '../../../src/index.js';
import { GATEWAY_COMPLETIONS } from '../__setup__/providers.js';
import { integration } from '../integration.specification.js';

const schema = z.object({ perspectives: z.array(z.string().min(3)).length(2) });

async function compose() {
    const model = createGatewayProvider({ baseURL: 'http://gateway.test/v1' }).model('haiku');
    const { output } = await retryInvalidOutput(
        async () =>
            await generateText({ model, output: Output.object({ schema }), prompt: 'Compose' }),
    );
    return output;
}

describe('validation', () => {
    test('the native format carries the shape and the prompt retains the bounds', async () => {
        // Given - the first answer fits the native shape alone
        const requests: unknown[] = [];
        const result = await integration
            .intercept({
                request: http.post(GATEWAY_COMPLETIONS),
                response: ({ body }) => {
                    requests.push(body);
                    return openai.reply({
                        perspectives: requests.length === 1 ? ['one'] : ['one', 'two'],
                    });
                },
            })
            .call(compose);

        // Then - only the second answer passes the original schema
        expect(result.value).toMatch({ perspectives: ['one', 'two'] });
        expect(requests).toHaveLength(2);
        const message = z.object({ content: z.string() });
        const nativeSchema = z.object({ schema: z.unknown() });
        const { messages, response_format: format } = z
            .object({
                messages: z.array(message),
                response_format: z.object({
                    type: z.string(),
                    json_schema: nativeSchema,
                }),
            })
            .parse(requests[0]);
        expect(messages[0]?.content).toContain('"minItems":2');
        expect(format).toStrictEqual({
            type: 'json_schema',
            json_schema: {
                schema: {
                    type: 'object',
                    additionalProperties: false,
                    required: ['perspectives'],
                    properties: { perspectives: { type: 'array', items: { type: 'string' } } },
                },
            },
        });
    });

    test('a second invalid answer ends the generation', async () => {
        // Given - every answer violates a string bound
        let calls = 0;
        const result = await integration
            .intercept({
                request: http.post(GATEWAY_COMPLETIONS),
                response: () => {
                    calls++;
                    return openai.reply({ perspectives: ['a', 'b'] });
                },
            })
            .call(compose);

        // Then - the SDK reports validation failure after two calls
        expect(result.error).toMatch('No object generated: response did not match schema.');
        expect(calls).toBe(2);
    });

    test('a rejected request is never retried as a bad answer', async () => {
        // Given - the provider refuses the request
        let calls = 0;
        const result = await integration
            .intercept({
                request: http.post(GATEWAY_COMPLETIONS),
                response: () => {
                    calls++;
                    return openai.error(400, 'bad request');
                },
            })
            .call(compose);

        // Then - the first error surfaces
        expect(result.error).toMatch('bad request');
        expect(calls).toBe(1);
    });
});
