# Documentation map

Every page of the manual, by what you came to do. New here? The [README](../README.md) says
what the package is, in one screen.

## Start

- [Your first agent](start/first-agent.md): configure one, watch its spare model take over,
  and see what a call cost.

## Understand

- [Architecture](concepts/architecture.md): follow one call from your code to the answer.
- [Agents and prompts](concepts/agents.md): why a prompt has its own file, and how a tool
  keeps it there.

## Look up

- [Providers](reference/providers.md): OpenRouter and your own gateway, with every option.
- [Middleware](reference/middleware.md): the agent's name, the cost, the logs, structured
  answers and the fallback.
- [Formatting](reference/formatting.md): what is cleaned out of a model's text.
- [Lint rules](reference/lint-rules.md): the six rules that hold the agent layout.

## Change the package

- [Develop](guides/develop.md): set it up, and find where a new file goes.
- [Test](guides/test.md): how a change is proved without calling a paid model.
- [Release](guides/release.md): what publishes a version.

## Decisions

- [Bare AI SDK, OpenTelemetry only, prompts are code](decisions/001-v6-bare-ai-sdk-otel-only-prompts-are-code.md):
  why the package does so little.
