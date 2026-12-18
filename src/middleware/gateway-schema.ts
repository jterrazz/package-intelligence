import type { JSONSchema7, JSONSchema7Definition } from '@ai-sdk/provider';

// outside: CLIProxyAPI forwards the native schema to Claude. The full contract stays in the
// prompt and Output.object validates the answer against the original schema.
export function gatewaySchema(schema: JSONSchema7Definition): JSONSchema7 {
    if (typeof schema === 'boolean') {
        return {};
    }
    const { type, properties, required, items, description } = schema;
    const alternatives = schema.anyOf ?? schema.oneOf;
    if (alternatives) {
        return { anyOf: alternatives.map(gatewaySchema) };
    }
    return {
        ...(type !== undefined && { type }),
        ...(description !== undefined && { description }),
        ...(schema.enum && { enum: schema.enum }),
        ...(schema.const !== undefined && { const: schema.const }),
        ...(required && { required }),
        ...(type === 'object' && { additionalProperties: false }),
        ...(properties && {
            properties: Object.fromEntries(
                Object.entries(properties).map(([name, value]) => [name, gatewaySchema(value)]),
            ),
        }),
        ...arrayItems(items),
    };
}

function arrayItems(items: JSONSchema7['items']): JSONSchema7 {
    return items === undefined || Array.isArray(items) ? {} : { items: gatewaySchema(items) };
}
