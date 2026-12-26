# Develop

Set the package up, change it and prove the change. No test calls a real provider, so you need no
key. You need Node 24 or later and `make`.

## See it work

```sh
make install
make test
```

| Command                  | Does                                                                         |
| ------------------------ | ---------------------------------------------------------------------------- |
| `make install`           | `npm ci`, once per lockfile. It never rewrites the lockfile                  |
| `make build`             | Compiles the four imports into `dist/`                                       |
| `make lint`              | Builds, then runs every quality check                                        |
| `make fix`               | Builds, then repairs what a tool can repair, and the derived configs         |
| `make test`              | Builds, then runs the tests ([Test](test.md))                                |
| `make mutation`          | Breaks the lines you changed on purpose, and expects a test to fail          |
| `make check`             | `lint`, `test`, then `mutation`. Run it before a commit                      |
| `npm run docs`           | Rewrites the table of [Lint rules](../reference/lint-rules.md) from the code |
| `npm run generate:terms` | Rewrites the [list of names](#the-list-of-names) kept by `toSentenceCase`    |

They build first because the package checks itself with its own lint rules, loaded from `dist/`. Reports
land in `.artifacts/`, which git ignores.

## Where a new file goes

| You add              | It goes in                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------ |
| A provider           | `src/provider/<name>.provider.ts`                                                          |
| A middleware         | `src/middleware/<name>.middleware.ts`                                                      |
| A text utility       | `src/formatting/<name>.ts`, exported from `src/index.formatting.ts`                        |
| A lint rule          | [Four places](#a-lint-rule)                                                                |
| Proof of a behaviour | `specs/integration/<subject>/`                                                             |
| A test of one module | `<folder>/__tests__/<module>.test.ts`, [rarely](test.md#when-you-may-write-a-smaller-test) |

Export a provider or a middleware from `src/index.ts`. A provider also joins the `ProviderConfig` type and
`createProvider`, both in `src/factory/create-intelligence.ts`.

## Three promises a change keeps

- **Watching changes nothing.** The agent, cost and logging layers pass the answer on as it came. An app
  must not behave differently because it is measured.
- **Formatting never imports `ai`.** An app that only cleans text should not install a whole SDK.
- **What is public is exported.** Nobody imports a file from inside the package, so you stay free to move it.

A new export is documented in the same change, by hand, in three places: the [README](../../README.md) if a
newcomer meets it, its page in this manual, and `skills/package-intelligence/`. Nothing warns you about a
stale one.

A public name keeps a one-line description. Other comments are rare, and say their kind: `invariant:`,
`hazard:`, `outside:` or `value:`.

## A lint rule

A rule has four pieces, and tests refuse one without the others:

1. **Its description**, a row in `lint/consumer/catalogue/manifest.ts`: `name`, `family`, `sentence`, `why`,
   `fix`. The family is one of `families.ts`.
2. **Its code**, `lint/consumer/rules/<family>/<name>.ts`, written with `defineRule`, and registered in
   `lint/consumer/rules/plugin.ts`. The preset turns it on by itself.
3. **Its test on snippets**, `lint/consumer/rules/<family>/__tests__/<name>.test.ts`, with every finding at its
   line and column.
4. **Its test on a real tree**, `specs/lint/<name>/<aspect>.spec.ts`.

Then run `npm run docs`. It writes the row in [Lint rules](../reference/lint-rules.md), where each finding
sends its reader. Never edit that table by hand.

`lint/self/` belongs to this repository alone: it holds the code that writes the table.

## The list of names

`toSentenceCase` keeps thousands of names, such as GitHub. `npm run generate:terms` collects them from three
cspell dictionaries, and drops any that English also uses as a common word.

Run it when one of those dictionaries is upgraded. The result,
`src/formatting/preserved-terms.generated.ts`, is committed, so a reviewer sees each name that comes or goes.

## One file configures the tools

[`studio.config.ts`](../../studio.config.ts) says what this package is, and holds each exception with its
reason. `make fix` writes each tool's config from it, so never edit those by hand.

## Two versions are held above what a tool asks for

`overrides` in `package.json` lifts `semver` and `qs`. The tools we use here still ask for a version with a
known flaw. Remove a line once its tool has moved on:

| Line                 | Remove it when                                                          |
| -------------------- | ----------------------------------------------------------------------- |
| `dependency-cruiser` | `@jterrazz/typescript` brings `dependency-cruiser` 18.8 or later        |
| `typed-rest-client`  | Stryker, which runs the mutation, brings one that asks for a fixed `qs` |

`npm audit` still names `minimatch` 10. Only version 11 fixes it, and Stryker asks for 10. It reads only this
repository's own patterns, and none of it is in the published package.

## Why the OpenTelemetry range stays wide

An app that uses this package holds two copies of `@opentelemetry/api`: its own, and 1.9.1, which `@ai-sdk/otel`
asks for exactly. They share one trace as long as no copy that reads it is newer than the copy that started it.

So `package.json` accepts `^1.9.1`, and must not ask for more. With `^1.10.0`, an app that starts its traces
with 1.9.1 keeps its spans, but loses the agent's name and the cost on each of them, and nothing warns it.

## Next

- [Test](test.md) shows how to prove your change against fake providers.
- [Architecture](../concepts/architecture.md) explains how the layers fit together.
