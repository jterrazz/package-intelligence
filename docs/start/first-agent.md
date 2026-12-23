# Your first agent

At the end, your app has a `summarizer` that survives an overloaded provider, and tells you
what each answer cost.

You need Node 24 or later, and a key from [OpenRouter](https://openrouter.ai). To use another
service, see [Providers](../reference/providers.md#gateway).

## 1. Install

```sh
npm install @jterrazz/intelligence ai \
  @jterrazz/telemetry
export OPENROUTER_API_KEY=...
```

`ai` is the AI SDK, version 7 or later. `@jterrazz/telemetry` gives the logger of step 3.

## 2. Describe the agent

```ts
// composition/intelligence.config.ts
import { createIntelligence } from '@jterrazz/intelligence';
import { createLogger } from '@jterrazz/telemetry';

export const intelligence = createIntelligence({
    providers: {
        openrouter: {
            type: 'openrouter',
            apiKey: process.env.OPENROUTER_API_KEY ?? '',
        },
    },

    agents: {
        summarizer: {
            provider: 'openrouter',
            model: 'google/gemini-2.5-flash-lite',
            fallback: {
                provider: 'openrouter',
                model: 'openai/gpt-4o-mini',
            },
        },
    },
    logger: createLogger(),
});
```

`provider` is one of the names you gave under `providers`. `model` is the provider's own name for
the model, sent as you wrote it.

## 3. Call it

```ts
import { generateText } from 'ai';

import { intelligence } from './composition/intelligence.config.js';

const { text } = await generateText({
    model: intelligence.model('summarizer'),
    prompt: 'Summarize in one line: ...',
});
console.log(text);
```

You read the summary. This is the AI SDK's own function: `streamText` works the same way.

A mistake in a name is caught on this line:

```text
Unknown agent "sumarizer".
Available agents: summarizer.
```

When the main model is overloaded, you still get your answer, and one warning in the logs,
`ai.fallback.triggered`, with both model names and the reason.

## 4. See what it cost

Each call writes a trace named `summarizer`, with its cost in dollars as `gen_ai.usage.cost`. To
read it, start your app with OpenTelemetry on, as
[`@jterrazz/telemetry`](https://github.com/jterrazz/package-telemetry) explains.

OpenRouter reports the real cost. For a provider that reports none, give the price per million
tokens, and the package estimates it:

```ts
pricing: {
    'openrouter/openai/gpt-4o-mini': {
        input: 0.15,
        output: 0.6,
    },
},
```

A call with 1,000 tokens in and 200 out then reads `0.00027`. Prices change: check your
provider's page before you copy these.

## Next

- [Architecture](../concepts/architecture.md) shows what happened between the call and the answer.
- [Agents and prompts](../concepts/agents.md) says where to put the prompt as it grows.
