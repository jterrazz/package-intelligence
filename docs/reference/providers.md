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

const openrouter = createOpenRouterProvider({
    apiKey: process.env.OPENROUTER_API_KEY ?? '',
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

For a proxy, a local server or a company gateway:

```ts
import { createGatewayProvider } from '@jterrazz/intelligence';

const gateway = createGatewayProvider({
    baseURL: 'https://gateway.example.com/v1',
    apiKey: process.env.GATEWAY_KEY,
});
const model = gateway.model('some-model-id');
```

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
