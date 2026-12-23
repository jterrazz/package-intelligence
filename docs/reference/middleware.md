# Middleware

Each layer around a model: its options, and exactly what it does. `createIntelligence` sets up the
first four for you. Use them one by one when you build a model yourself.

| Layer                                     | Does                             | Set up by                                |
| ----------------------------------------- | -------------------------------- | ---------------------------------------- |
| [Agent](#agent)                           | Names the trace                  | `createIntelligence`                     |
| [Cost](#cost)                             | Writes the cost of a call        | `createIntelligence`                     |
| [Logging](#logging)                       | Logs start, end and failure      | `createIntelligence`, given a `logger`   |
| [Fallback](#fallback)                     | Switches to a spare model        | `createIntelligence`, given a `fallback` |
| [Schema instruction](#schema-instruction) | Asks for JSON in the prompt      | The gateway provider                     |
| [Second try](#structured-answers)         | Repeats a call with a bad answer | You                                      |

A middleware goes around a model with the AI SDK's `wrapLanguageModel`:

```ts
import { createAgentMiddleware, createCostMiddleware } from '@jterrazz/intelligence';
import { wrapLanguageModel } from 'ai';

const model = wrapLanguageModel({
    model: provider.model('google/gemini-2.5-flash-lite'),
    middleware: [
        createAgentMiddleware({ agentName: 'summarizer' }),
        createCostMiddleware({
            pricing: { input: 0.1, output: 0.4 },
        }),
    ],
});
```

## Agent

`createAgentMiddleware({ agentName })` renames the span of the model call after your agent, and sets
`gen_ai.agent.name` on it. A span is one timed step of a trace. Without OpenTelemetry in your app, it
does nothing.

## Cost

`createCostMiddleware({ pricing })` writes `gen_ai.usage.cost`, in US dollars, on the same span. It
takes the first source that answers:

1. **What the provider charged**, when it is above zero. OpenRouter reports it.
2. **An estimate from `pricing`**, in dollars per million tokens. At 3 in and 15 out, 10 tokens each
   way cost `(10 × 3 + 10 × 15) / 1,000,000`, or `0.00018`.
3. **Nothing.** No attribute is written, so a collector that knows the price can fill it.

The estimate counts all tokens at one price. It ignores cache discounts and volume tiers. If your
collector handles those, leave `pricing` out and let it work.

A stream is priced when it ends, since only its last part carries the token counts.

## Logging

```ts
const middleware = createLoggingMiddleware({
    logger,
    include: { params: false, content: false, usage: true },
});
```

`logger` is a `LoggerPort` of [`@jterrazz/telemetry`](https://github.com/jterrazz/package-telemetry).
The values above are the defaults.

| Event                                  | Level   | Carries                                                                   |
| -------------------------------------- | ------- | ------------------------------------------------------------------------- |
| `ai.generate.start`, `ai.stream.start` | `debug` | `model`, and `params` if included                                         |
| `ai.generate.complete`                 | `debug` | `model`, `durationMs`, `finishReason`, `usage`, and `content` if included |
| `ai.stream.complete`                   | `debug` | `model`, `durationMs`, and `content` if included                          |
| `ai.generate.error`, `ai.stream.error` | `error` | `model`, `durationMs`, `error`. The error then reaches you                |

`params` holds the whole prompt and `content` the whole answer. They are off by default because your
users' words may be in them. The model's reasoning is never logged as content.

## Fallback

```ts
const model = createFallbackModel({ primary, fallback, logger });
```

A model that asks `primary`, then `fallback` if the first fails with something that may pass:

| The main model answers                  | Then                        |
| --------------------------------------- | --------------------------- |
| `408`, `409`, `429`, or `500` and above | The spare is asked, at once |
| Nothing: the network failed             | The spare is asked, at once |
| `400` or any other refusal              | The error reaches you       |
| Nothing: you cancelled the call         | The error reaches you       |

Each switch is logged at `warn` as `ai.fallback.triggered`, with `modelIds` and the first `error`. The
model reports the main model's name as its own.

It decides when the call starts. A stream that breaks halfway is not restarted on the spare, since
you may already have shown its beginning.

## Schema instruction

`createSchemaInstructionMiddleware()` helps with gateways that ignore a request for JSON. On such a
request, it adds to your last user message: answer in JSON only, with no prose and no fence, following
this schema. A request for text is left as it is.

It uses the user's message and not a system one, because a gateway in front of a command-line agent
buries system messages under its own.

The schema sent in the request's own field is simplified to
[what Claude accepts](https://platform.claude.com/docs/en/build-with-claude/structured-outputs):
closed objects, `anyOf` for alternatives, no bounds on lengths or numbers. The prompt keeps the full
schema, and the AI SDK checks the answer against it.

## Structured answers

A model can still return an answer that does not fit your schema: one item where you asked for two. The
AI SDK then throws `NoObjectGeneratedError`. To try once more:

```ts
import { retryInvalidOutput } from '@jterrazz/intelligence';

const { output } = await retryInvalidOutput(() =>
    generateText({ model, output: Output.object({ schema }), prompt }),
);
```

A second bad answer fails. Any other error is not retried here. The whole function runs again, so put
nothing in it that must happen once, such as a payment.
