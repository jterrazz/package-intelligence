# Agents and prompts

Give each prompt its own file, next to the code that fills it in. You can then review the words
without reading the code, and the code without scrolling through the words.

## One agent, two files

A `summarizer` that reads an article lives in one folder:

```text
agents/
  summarizer/
    summarizer.ts         the code
    summarizer.prompt.ts  the words
```

The words are plain functions. Data goes in, text comes out:

```ts
// summarizer.prompt.ts
type Article = { title: string; body: string };

export const buildPrompt = (article: Article): string => `
Summarize this article in one sentence.
Keep the names of people.

Title: ${article.title}
${article.body}
`;
```

The code prepares the data and makes the call:

```ts
// summarizer.ts
import { generateText, Output } from 'ai';
import type { LanguageModel } from 'ai';
import { z } from 'zod';

import { buildPrompt } from './summarizer.prompt.js';

export class Summarizer {
    static readonly SCHEMA = z.object({ summary: z.string() });

    private readonly model: LanguageModel;

    constructor(model: LanguageModel) {
        this.model = model;
    }

    async run(article: { title: string; body: string }) {
        const { output } = await generateText({
            model: this.model,
            output: Output.object({ schema: Summarizer.SCHEMA }),
            prompt: buildPrompt(article),
        });
        return output;
    }
}
```

`generateText` stays visible in `run()`. Nothing hides it, so the AI SDK's documentation applies as
it is.

## Who picks the model

Not the agent. It receives one. The choice is made in one place, a folder named `composition/`:

```ts
// composition/agents.ts
export const summarizer = new Summarizer(intelligence.model('summarizer'));
```

To try another model, you change the configuration and no agent. In a test, you hand the agent a
fake model.

## Words shared by several agents

Put them in a folder that starts with an underscore, named for their subject:
`agents/_taxonomy/categories.prompt.ts`. The underscore says "not an agent", so no rule asks for the
code beside it.

## A tool keeps it that way

Under a deadline, a paragraph of prompt slips into the code, then another. A convention in a
document does not stop that. Six lint rules do, if your repository uses
[`@jterrazz/typescript`](https://github.com/jterrazz/package-typescript):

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

`npx typescript check` then says what it found, why it matters and how to repair it.

## Where it stops

The layout is optional. `createIntelligence` works without it, and nothing at run time looks at
your folders.

## Next

- [Lint rules](../reference/lint-rules.md) lists the six rules, and what each one cannot see.
- [Middleware](../reference/middleware.md#structured-answers) says what happens when an answer does
  not match its schema.
