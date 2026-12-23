# Lint rules

Six rules that keep prompts, agents and model choices where [Agents and prompts](../concepts/agents.md) puts
them. Here is each rule, and what it cannot see.

```ts
// studio.config.ts
import { intelligence } from '@jterrazz/intelligence/config';
import { defineConfig } from '@jterrazz/typescript/config';

export default defineConfig({
    kind: 'api',
    platform: 'node',
    presets: [intelligence()],
});
```

`npx typescript check` then runs them with your other checks. A finding explains itself:

```text
model-choice.ts:1:30
  intelligence(no-hardcoded-model-id)
  found: "claude-3-5-sonnet-20241022" reads
         as a model id written in the code
  why:   A model id written in application code
         changes only with a deploy
  fix:   read it from configuration
  read:  the row of the rule, below
```

All six are errors, because the toolchain treats a warning as one. To set a rule aside, write it under
`typescript.oxlint` in the same file, with your reason.

## The rules

<!-- GENERATED:catalogue, do not edit by hand; run `npm run docs`. Source: lint/consumer/catalogue/manifest.ts -->

### The agent class and the prompt it pairs with

| Rule                                                    | Holds                                                                                                                                                                                            | Why                                                                                                                                         | Fix                                                                                                                                      |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="agent-class-shape"></a>`agent-class-shape`       | An agent file (`agents/<name>/<name>.ts`) exports exactly one class; that class has a `static readonly SCHEMA` member, a `run` method, and a constructor whose first parameter is named `model`. | A fixed shape makes every agent class predictable to read and to wire from the composition root without re-deriving its contract each time. | export one class from the agent file, with a `static readonly SCHEMA`, a `run` method and a constructor whose first parameter is `model` |
| <a id="agent-prompt-sibling"></a>`agent-prompt-sibling` | An agent file (`agents/<name>/<name>.ts`) imports its prompt from `./<name>.prompt.js`; a `<name>.prompt.ts` outside a `_<subject>/` folder has its agent `<name>.ts` in the same folder.        | The two-way link makes the pairing mechanical: an orphaned prompt, or an agent that does not use its prompt, is almost always a mistake.    | import the prompt from `./<name>.prompt.js` in the agent file, or give the prompt file its agent `<name>.ts` beside it                   |

### Where a model is resolved, and where its id is written

| Rule                                                                          | Holds                                                                                                                                                                                                                                                                                                                       | Why                                                                                                                                  | Fix                                                                                                                  |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| <a id="model-resolution-in-composition"></a>`model-resolution-in-composition` | `createIntelligence(...)`, `createGatewayProvider(...)` and `createOpenRouterProvider(...)` imported from `@jterrazz/intelligence`, and `.model('...')` with a literal name in a file importing it, are called only from the composition root, a file under `composition/`, or from a test, which composes its own subject. | Model resolution is the composition root's work: scattered, a provider or model choice drifts outside the one place meant to own it. | call the factory, and resolve the model by name, in a file under `composition/`, and hand the model to what needs it |
| <a id="no-hardcoded-model-id"></a>`no-hardcoded-model-id`                     | A string literal that reads as a model id (`claude-...`, `openai/gpt-...` and the like) sits only in a config, test, fixture or spec file.                                                                                                                                                                                  | A model id written in application code changes only with a deploy; in configuration it changes without one.                          | read the model id from configuration (the composition root names it) and keep the literal out of the code            |

### What a prompt file holds, and what it alone holds

| Rule                                                      | Holds                                                                                                                                                                                                      | Why                                                                                                                                            | Fix                                                                               |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| <a id="prompt-file-exports"></a>`prompt-file-exports`     | A `*.prompt.ts` file exports only `const` arrow functions returning a string, and types: no default export, no class, no other value.                                                                      | A closed export surface keeps a prompt file a pure builder: state, a class or a default export would invite prompt logic to grow side effects. | export only `const` arrow functions returning a string, and types                 |
| <a id="prose-in-prompt-files"></a>`prose-in-prompt-files` | Under an `agents/` folder, a file that is not a `*.prompt.ts` nor a `*.test.ts` holds no template literal of three lines or more that reads as prose: a line of four words or more, or a markdown heading. | The agent class only shapes data: prose that leaks into it hides the prompt contract, and the two can no longer be reviewed apart.             | move the prose into the sibling `*.prompt.ts`, as a function returning the string |

<!-- /GENERATED:catalogue -->

## What the rules leave out

A rule reads a file and its path, never your settings or your types. When it cannot be sure, it stays
quiet, except where noted.

- **`agent-class-shape`** sees `export class` and `export default class`. A class exported further down,
  with `export { Summarizer }`, is reported as an agent file with no class.
- **`agent-prompt-sibling`** looks on disk for the agent beside a prompt.
- **`model-resolution-in-composition`** knows a factory by its import from `@jterrazz/intelligence`, even
  renamed. It misses one your own module re-exports. And it can be wrong: in a file that imports this
  package, any `.model('...')` with a literal name is reported, whatever it is called on.
- **`no-hardcoded-model-id`** knows the families `claude`, `deepseek`, `gemini`, `gpt`, `grok`, `llama`,
  `mistral` and `o1`, `o3` and the like, with or without a provider in front. It skips files named
  `*.config.*`, `*.test.*` or `*.spec.*`, and the folders `config/`, `specs/`, `__tests__/`, `__setup__/`,
  `__expected__/`, `__fixtures__/`, `__requests__/` and `__seeds__/`.
- **`prompt-file-exports`** looks at the shape of what is returned, not its type. An `export { x }` of
  something declared elsewhere is not judged.
