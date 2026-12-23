# @jterrazz/intelligence

Name the AI tasks of your app, and say in one file which model does each. The
package adds what a real app needs next: a spare model, the cost of each call, and
its trace.

## Why it exists

Calling a model takes three lines with the [AI SDK](https://ai-sdk.dev). Then your
app is live. The provider answers 429 on a busy evening, and your summaries stop.
The bill doubles, and nobody can say which feature did it. A better model comes
out, and the old name is written in nine files.

Each app solves this again, in its own way. This package solves it once, and
leaves the AI SDK in plain sight: you still call `generateText`.

## How it works

You describe your tasks, called agents here. You get back an ordinary AI SDK model
for each, with the extras already inside.

```text
generateText({ model, prompt })
             │
             ▼
     model('summarizer')
             │
   ┌─────────┴─────────┐
   ▼                   ▼
main model ── busy ─▶ spare model
   │                   │
   └─────────┬─────────┘
             ▼
 the answer, and a trace that says
   which agent, and at what cost
```

- **The spare takes over** when the main model is overloaded or unreachable. A
  request that is simply wrong is not sent twice.
- **Traces use OpenTelemetry**, the common standard. Without a collector, nothing is
  sent and nothing breaks.

[Architecture](docs/concepts/architecture.md) follows one call from end to end.

## Try it

You need Node 24 or later. This part needs no key:

```sh
npm install @jterrazz/intelligence ai
```

```js
// clean.mjs
import { cleanAiText, toSentenceCase } from '@jterrazz/intelligence/formatting';

console.log(cleanAiText('It works (oaicite:3){index=3}.'));
console.log(toSentenceCase('Why GitHub Changed Open Source'));
```

```sh
node clean.mjs
```

```text
It works.
Why GitHub changed open source
```

With a key from [OpenRouter](https://openrouter.ai), one account for many models:

```ts
import { createIntelligence } from '@jterrazz/intelligence';
import { generateText } from 'ai';

const intelligence = createIntelligence({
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
});

const { text } = await generateText({
    model: intelligence.model('summarizer'),
    prompt: 'Summarize this article: ...',
});
```

[Your first agent](docs/start/first-agent.md) goes on from here: see the spare take
over, and read what a call cost.

## Find your way

| You want to                         | Read                                          |
| ----------------------------------- | --------------------------------------------- |
| Set up a first agent                | [Your first agent](docs/start/first-agent.md) |
| Understand what happens in a call   | [Architecture](docs/concepts/architecture.md) |
| Keep prompts apart from code        | [Agents and prompts](docs/concepts/agents.md) |
| Use your own gateway, or OpenRouter | [Providers](docs/reference/providers.md)      |
| Look up costs, logs, the fallback   | [Middleware](docs/reference/middleware.md)    |
| Clean the text a model wrote        | [Formatting](docs/reference/formatting.md)    |
| Change this package                 | [Develop](docs/guides/develop.md)             |
| See every page                      | [The map](docs/README.md)                     |

Coding agents have a [skill](skills/package-intelligence/SKILL.md) that routes them
through this manual.

## License

[MIT](LICENSE)
