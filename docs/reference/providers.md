# Providers

The two services this package can call, with every option and what each sends. Use one inside
`createIntelligence` with its `type`, or alone through its factory: `model(id)` gives an AI SDK model.

| Your models are behind                            | Use          |
| ------------------------------------------------- | ------------ |
| [OpenRouter](https://openrouter.ai)               | `openrouter` |
| Any address that speaks OpenAI's chat completions | `gateway`    |

## OpenRouter

```ts
import { createOpenRouterProvider } from '@jterrazz/intelligence';
import { generateText } from 'ai';

const apiKey = process.env.OPENROUTER_API_KEY;
if (!apiKey) throw new Error('Set OPENROUTER_API_KEY');

const openrouter = createOpenRouterProvider({
    apiKey,
    metadata: {
        application: 'my-app',
        website: 'https://example.com',
    },
});
const model = openrouter.model('google/gemini-2.5-flash-lite');
```

| Option                 | Sent as                          | What for                                 |
| ---------------------- | -------------------------------- | ---------------------------------------- |
| `apiKey`               | `Authorization: Bearer <apiKey>` | Required                                 |
| `metadata.application` | `X-OpenRouter-Title`             | Names your app in OpenRouter's dashboard |
| `metadata.website`     | `HTTP-Referer`                   | The address shown beside it              |

Each call is a `POST` to `https://openrouter.ai/api/v1/chat/completions`, with the model's name as
you wrote it. OpenRouter answers with the real cost, which the
[cost layer](middleware.md#cost) records.

Options of a single call, such as the reasoning effort, go in the call:

```ts
await generateText({
    model,
    prompt: 'Hello!',
    providerOptions: {
        openrouter: { reasoning: { effort: 'high' } },
    },
});
```

## Gateway

For a gateway that requires its own key, check the key before creating the provider.

```ts
import { createGatewayProvider } from '@jterrazz/intelligence';

const apiKey = process.env.GATEWAY_KEY;
if (!apiKey) throw new Error('Set GATEWAY_KEY');

const gateway = createGatewayProvider({
    baseURL: 'https://gateway.example.com/v1',
    apiKey,
});
const model = gateway.model('some-model-id');
```

For an anonymous gateway that accepts an empty bearer token, omit `apiKey`.
An explicit `baseURL` keeps the provider from reading `OPENAI_API_KEY`.
Use `createGatewayProvider({})` to read both settings from the environment.

Each call is a `POST` to `<baseURL>/chat/completions`. It never uses OpenAI's newer Responses API,
which most gateways do not have.

### Where the address and the key come from

| You give               | Address           | Key                             |
| ---------------------- | ----------------- | ------------------------------- |
| Nothing                | `OPENAI_BASE_URL` | `OPENAI_API_KEY`                |
| `apiKey` alone         | `OPENAI_BASE_URL` | Yours                           |
| `baseURL` and `apiKey` | Yours             | Yours                           |
| `baseURL` alone        | Yours             | None: an empty `Bearer` is sent |

The last row protects you. A key meant for one address is never sent to another. Include `/v1` in the
address. If one is missing, the error names it before any request:

```text
Set OPENAI_BASE_URL or pass baseURL
to the gateway.
```

### Structured answers through a gateway

Many gateways drop the part of the request that asks for JSON, or wrap the JSON in a code fence. So
every gateway model has two safety nets: the schema is
[repeated in the prompt](middleware.md#schema-instruction), and a fence around the answer is removed.
