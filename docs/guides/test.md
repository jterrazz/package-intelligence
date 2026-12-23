# Test

Prove your change without paying for a model. The real provider clients run, and a fake server answers them
in the provider's own format.

```sh
make test
```

After an edit, use `make test` or run `make build` first: the lint and packaging specs read the last build.

## Three kinds of specs

| Folder               | It runs                                                      | It proves                                 |
| -------------------- | ------------------------------------------------------------ | ----------------------------------------- |
| `specs/integration/` | The factory, providers and layers, against fake providers    | What an app gets from a call              |
| `specs/lint/`        | The real linter over a small project per rule                | What each rule reports, word for word     |
| `specs/cli/`         | `node` in an empty project with the packed package installed | The four imports load, and the types hold |

Start with the first. It holds:

| Spec                                        | Proves                                                                               |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| `intelligence/resolution.spec.ts`           | Each agent reaches its provider, with its model and key, and a wrong name is refused |
| `intelligence/fallback.spec.ts`             | A `500`, a `429` or a dead network goes to the spare. A `400` does not               |
| `intelligence/telemetry.spec.ts`            | The trace's name, the cost from each source, the logger's events                     |
| `intelligence/structured-output.spec.ts`    | A gateway is told the schema, and its fenced JSON is read                            |
| `intelligence/validation.spec.ts`           | A bad answer is tried once more, and only once                                       |
| `schema-instruction/prompt.spec.ts`         | Where the instruction lands in each shape of prompt                                  |
| `logging/include.spec.ts`, `errors.spec.ts` | What each option logs, and that a failure is logged and still thrown                 |
| `formatting/to-sentence-case.spec.ts`       | A table of titles, each with its expected result                                     |

## A fake provider is the assertion

A fake answers only the request it describes. Ask for the header `Bearer gateway-key`, and a call with another
key gets no answer, so the test fails. Mark it `required`, and it also fails if nobody calls it.

The addresses of both fakes are in `specs/integration/__setup__/providers.ts`, and a logger that remembers
everything is in `logger.ts` beside it.

The provider clients are never replaced. Earlier tests did replace them, and hid two bugs: a stream was never
priced, and a gateway without a key failed every call, or would have received the key of another service.

## Accept a new expected title

The names kept by `toSentenceCase` come from dictionaries, so an upgrade can change a result. Read the
difference first. If it is what you want:

```sh
TEST_UPDATE=1 npx vitest --run --project integration
```

## When you may write a smaller test

For a pure function with many edge cases, or a failure no caller can provoke. These exist:

| Test                                                    | Holds                                                               |
| ------------------------------------------------------- | ------------------------------------------------------------------- |
| `src/formatting/__tests__/clean-ai-text.test.ts`        | What is removed or replaced, with each option                       |
| `src/middleware/__tests__/gateway-schema.test.ts`       | How a schema is simplified for a gateway                            |
| `lint/consumer/rules/<family>/__tests__/<name>.test.ts` | Each rule on snippets, with line and column                         |
| `lint/consumer/rules/__tests__/plugin.test.ts`          | One rule per description, and one description per rule              |
| `lint/consumer/rulebook/__tests__/preset.test.ts`       | Every rule is on, as an error                                       |
| `lint/self/corpus/__tests__/catalogue.test.ts`          | The table in [Lint rules](../reference/lint-rules.md) is up to date |

## What no test proves

Nothing here calls the real OpenRouter or a real gateway. If one changes its format, you learn it in
production.

## When a planted fault survives

`make mutation` changes your lines on purpose and runs the tests on each change. A fault no test notices fails
the check: add the missing case. It covers your uncommitted changes, or your whole branch when there are none
(on `main`, the last commit).
To name another start:

```sh
npx typescript mutation --since <commit>
```

To measure every source line:

```sh
npx typescript mutation --mutate "$(git ls-files src lint/consumer lint/kit lint/index.*.ts | grep -E '\.ts$' | grep -v -e __tests__ -e generated | sed 's/$/:1-400/' | paste -sd, -)"
```

If a fault truly changes nothing, such as a cache removed, say why on the line above with
`// Stryker disable next-line`.

## Next

- [Develop](develop.md) says where the code of your change goes.
- [Providers](../reference/providers.md) describes the requests the fakes expect.
