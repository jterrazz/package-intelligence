import { describe, expect, test } from 'vitest';

import { gatewaySchema } from '../gateway-schema.js';

describe('gatewaySchema', () => {
    test('keeps property names and scalar choices through nested alternatives', () => {
        // Given - a discriminator, constraints and fields named like constraints
        const schema = gatewaySchema({
            oneOf: [
                {
                    type: 'object',
                    properties: {
                        minimum: { type: 'integer', minimum: 0, maximum: 3, description: 'Score' },
                        maxItems: {
                            type: 'array',
                            items: { anyOf: [{ const: false }, { enum: ['x', 'y'] }] },
                            minItems: 5,
                            maxItems: 5,
                        },
                    },
                    required: ['minimum'],
                },
                { type: 'string', minLength: 3, maxLength: 9, pattern: 'a' },
            ],
        });

        // Then - the wire contract contains only supported keywords
        expect(schema).toStrictEqual({
            anyOf: [
                {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                        minimum: { type: 'integer', description: 'Score' },
                        maxItems: {
                            type: 'array',
                            items: { anyOf: [{ const: false }, { enum: ['x', 'y'] }] },
                        },
                    },
                    required: ['minimum'],
                },
                { type: 'string' },
            ],
        });
    });

    test('leaves tuple and boolean constraints to local validation', () => {
        // Given - tuple and boolean schemas
        const projected = [
            gatewaySchema({ type: 'array', items: [{ type: 'string' }] }),
            gatewaySchema(true),
        ];

        // Then - only the array type is sent
        expect(projected).toStrictEqual([{ type: 'array' }, {}]);
    });
});
