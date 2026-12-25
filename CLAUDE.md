# Agent brief: `@jterrazz/intelligence`

**Read [the constitution](CONSTITUTION.md) first.** It says what the maintainer expects of this project, and it wins
over the code and every other page. Never edit it: when a task goes against it, stop and ask.

A thin composition layer over AI SDK v7: provider factories, cost/fallback/logging middleware, a config-driven factory, and the `intelligence()` preset mechanizing the agent/prompt convention. This file **routes**; it does not restate what the corpus already says.

## Where knowledge lives (route here first)

The corpus is `docs/` + `README.md`, mapped by [`docs/README.md`](docs/README.md). Decisions this package alone took are in [`docs/decisions/`](docs/decisions/). Do not duplicate it; link to it.

| Working on                                               | Read                            |
| -------------------------------------------------------- | ------------------------------- |
| the building blocks, the factory, the entries            | `docs/concepts/architecture.md` |
| the declaration, the gestures, where a new file goes     | `docs/guides/develop.md`        |
| the specs, the declared providers, the tarball, mutation | `docs/guides/test.md`           |
| the release, and who is allowed to cut one               | `docs/guides/release.md`        |
| OpenRouter and gateway providers                         | `docs/reference/providers.md`   |
| agent, cost, logging, schema instruction, fallback       | `docs/reference/middleware.md`  |
| the `intelligence()` preset and its rules                | `docs/reference/lint-rules.md`  |
| the agent folder and its prompt file                     | `docs/concepts/agents.md`       |
| `cleanAiText` and `toSentenceCase`                       | `docs/reference/formatting.md`  |

The manual is cut by its reader's need (`start/`, `guides/`, `concepts/`, `reference/`), the shape every repository of the ecosystem keeps, and `typescript check` refuses a tree that breaks it (the Docs (layout) pass).

One Claude Code skill routes into this corpus: [`skills/package-intelligence/`](skills/package-intelligence/SKILL.md).

## Setup and commands

The gestures (`make install`, which is `npm ci` and never a plain `npm install` that can rewrite the lockfile, then `make build`, `make lint`, `make fix`, `make test`, `make mutation`, `make check`) and what each runs are [Develop § See it work](docs/guides/develop.md#see-it-work)'s.

## Standing rule

A rule moves with its catalogue row, its module test, its lint spec and its section of `docs/reference/lint-rules.md` ([Develop § A lint rule](docs/guides/develop.md#a-lint-rule)). A new or changed export reaches `README.md`, the relevant `docs/` page and the `skills/package-intelligence/` skill in the same change ([Develop § Three promises](docs/guides/develop.md#three-promises-a-change-keeps)).
