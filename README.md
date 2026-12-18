# @jterrazz/intelligence

A thin composition layer over [AI SDK v7](https://ai-sdk.dev): provider factories, cost/fallback/logging middleware, and a config-driven factory that wires them together. Observability goes through OpenTelemetry: the host app registers an OTel Node SDK (e.g. via [`@jterrazz/telemetry`](https://www.npmjs.com/package/@jterrazz/telemetry)), and this package emits AI SDK spans and a `gen_ai.usage.cost` attribute into it.

The public surface is AI SDK's own model type, `LanguageModelV4`; every factory here returns a model you can pass straight into `generateText`, `streamText`, etc. A repository on the `@jterrazz` toolchain also lists the package's preset, `intelligence()` of `@jterrazz/intelligence/config`, which holds its agents to the convention the package assumes.

## Installation

```bash
npm install @jterrazz/intelligence ai
```

`ai` (^7.0.0) is a peer dependency: bring your own version.

## Quick start

```typescript
import { createIntelligence } from '@jterrazz/intelligence';
import { generateText } from 'ai';

const intelligence = createIntelligence({
    providers: {
        openrouter: {
            type: 'openrouter',
            apiKey: process.env.OPENROUTER_API_KEY,
            metadata: { application: 'my-app', website: 'https://example.com' },
        },
    },

    agents: {
        summarizer: {
            provider: 'openrouter',
            model: 'google/gemini-2.5-flash-lite',
            fallback: { provider: 'openrouter', model: 'openai/gpt-4o-mini' },
        },
    },

    pricing: {
        // USD per million tokens, used only when the provider doesn't report actual cost
        'openrouter/openai/gpt-4o-mini': { input: 0.15, output: 0.6 },
    },
    logger, // LoggerPort from @jterrazz/telemetry, optional
});

const model = intelligence.model('summarizer');
const { text } = await generateText({ model, prompt: 'Summarize this article...' });
```

Each agent has a `provider` (a key into `providers`) and a `model` (the technical model id, passed through to the provider as-is). `pricing` is keyed by `"<provider>/<model>"`. `intelligence.model(agentName)` builds each model lazily and caches it: calling it twice for the same agent returns the same instance.

Use `{ type: 'gateway' }` or `createGatewayProvider({})` with `OPENAI_BASE_URL` (including `/v1`) and `OPENAI_API_KEY`. To select another endpoint, pass `baseURL` and its own `apiKey` together. An explicit address alone keeps the environment key private.

Gateway models send a simplified native schema and include the full contract in the prompt. With `Output.object`, the SDK validates the result against the original schema. Use `retryInvalidOutput(() => generateText(options))` for one extra attempt on an invalid answer.

## Documentation

The manual lives in [`docs/`](docs/), mapped by [`docs/README.md`](docs/README.md):

- [Architecture](docs/concepts/architecture.md): the building blocks, what `createIntelligence` wires, the entries, the agent convention.
- [Providers](docs/reference/providers.md): OpenRouter and gateway.
- [Middleware](docs/reference/middleware.md): agent, cost, logging, schema instruction, and the fallback.
- [Lint rules](docs/reference/lint-rules.md): the `intelligence()` preset and its six rules.
- [Develop](docs/guides/develop.md), [Test](docs/guides/test.md), [Release](docs/guides/release.md): changing, proving and shipping the package.

Decisions this package alone took are in [`docs/decisions/`](docs/decisions/), numbered in the order they were taken.

For agents: a Claude Code skill, [`skills/package-intelligence`](skills/package-intelligence/SKILL.md), routes into this corpus.
