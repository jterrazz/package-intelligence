# Architecture

Every model you get here is an ordinary AI SDK model with a few layers around it. Knowing the
layers tells you why a call was retried, renamed or priced, and which one to use alone.

## Follow one call

Your app asks `summarizer` for a summary at a busy moment.

```text
generateText
     │
     ▼
  logging      "started"
     │
     ▼
  fallback     tries the main model
     │
     ├─▶ main: name, cost ─▶ 429, busy
     │
     └─▶ spare: name, cost ─▶ answers
     │
     ▼
  logging      "complete, 840 ms"
```

1. **The logging layer** notes the start, if you gave a logger.
2. **The fallback layer** sends the request to your main model, which answers `429`, too many
   requests.
3. That error may pass on its own, so the same request goes to the spare model. A `400`, a
   request that is wrong, would come straight back to you: the spare would refuse it too.
4. **The agent layer** names the trace `summarizer`. Otherwise it carries the model's name, and
   ten features using one model look the same.
5. **The cost layer** writes what the provider charged, or an estimate from your prices.

Your code saw one call and one answer.

## Built once, on first use

`intelligence.model('summarizer')` builds these layers the first time, then returns the same model.
A misspelled agent or provider is therefore refused at that first call, with the names that exist,
and not when the app starts.

## The fallback is a model, the rest are middleware

A middleware is the AI SDK's way to wrap one model: it sees the request and the answer. It cannot
swap that model for another. So `createFallbackModel` is itself a model that holds two.

## Traces go where you already send them

`createIntelligence` turns on the AI SDK's OpenTelemetry support, once per process. The traces go
to the collector your app registered, or nowhere if it registered none. This package knows no
vendor, so changing yours touches no AI code.

## Four imports, so you carry only what you use

| Import                              | Holds                                      | Needs                  |
| ----------------------------------- | ------------------------------------------ | ---------------------- |
| `@jterrazz/intelligence`            | The factory, providers, layers, fallback   | `ai`                   |
| `@jterrazz/intelligence/formatting` | `cleanAiText`, `toSentenceCase`            | Never `ai`             |
| `@jterrazz/intelligence/config`     | `intelligence()`, the preset of lint rules | `@jterrazz/typescript` |
| `@jterrazz/intelligence/oxlint`     | The lint rules themselves                  | `@jterrazz/typescript` |

The first two ship as ES modules and CommonJS. The last two are ES modules only, since only the
toolchain loads them.

`ai` is an optional peer, so an app that only cleans text never installs it.
`@jterrazz/typescript` is not declared as a peer at all: npm counts an installed peer as a
production dependency, and that once put a whole lint toolchain in production images.
[The toolchain's own record](https://github.com/jterrazz/package-typescript/blob/main/docs/decisions/040-a-published-library-leaves-its-devdependencies-to-its-consumer.md)
tells the story.

## Where the code lives

| Folder            | Holds                                                 |
| ----------------- | ----------------------------------------------------- |
| `src/factory/`    | `createIntelligence`, which puts the layers together  |
| `src/provider/`   | OpenRouter and the gateway                            |
| `src/middleware/` | Agent name, cost, logs, structured answers            |
| `src/model/`      | The fallback, and the second try on an invalid answer |
| `src/formatting/` | The text utilities                                    |
| `lint/consumer/`  | The rules, and the preset that turns them on          |
| `lint/kit/`       | What the rules share to read a file and its path      |

## Next

- [Middleware](../reference/middleware.md) gives each layer's options, to use one alone.
- [Agents and prompts](agents.md) shows how to lay out the code that calls these models.
- [Develop](../guides/develop.md) says where a new provider or layer goes.
