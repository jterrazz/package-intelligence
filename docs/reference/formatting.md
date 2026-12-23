# Formatting

Two functions that make a model's text look like yours. They call no model, and need no AI SDK.

```ts
import { cleanAiText, toSentenceCase } from '@jterrazz/intelligence/formatting';
```

## cleanAiText

Removes what a model leaves behind: citation markers, invisible characters, typographic signs.

```ts
cleanAiText('It works (oaicite:3){index=3}.');
// 'It works.'
```

| It finds                                            | It leaves                         |
| --------------------------------------------------- | --------------------------------- |
| A citation marker, `(oaicite:3){index=3}`           | Nothing                           |
| Invisible, directional and control characters       | Nothing                           |
| Curly quotes                                        | Straight quotes                   |
| A typographic bullet                                | `-`                               |
| Special spaces                                      | An ordinary space                 |
| Windows line endings                                | LF                                |
| Compatibility characters, such as a superscript two | The plain one, `2` (Unicode NFKC) |
| A long dash                                         | A comma and a space               |
| Several spaces in a row, and spaces around the text | One, and none                     |

| Option                      | Default | Set it to `false` to                    |
| --------------------------- | ------- | --------------------------------------- |
| `normalizeEmDashesToCommas` | `true`  | Keep the dashes                         |
| `collapseSpaces`            | `true`  | Keep repeated spaces and the outer ones |

Two defaults can surprise you. A range of years written with a dash becomes `2020, 2021`, and indented
code loses its indentation. Turn off the option that hurts, for text that holds either.

## toSentenceCase

Turns "Every Word Capitalized" back into a sentence, and keeps the names:

```ts
toSentenceCase('Why GitHub Changed Open Source');
// 'Why GitHub changed open source'
```

A word is lowered only when a dictionary knows it as a common word. An unknown one keeps its capital,
since it is probably a name. A title that does not look capitalized comes back unchanged.

| Option               | Default        | What it does                                                   |
| -------------------- | -------------- | -------------------------------------------------------------- |
| `preservedTerms`     | None           | Your own names to keep, each one word with no dot              |
| `replacePreserved`   | `false`        | Uses your names alone, without the built-in list               |
| `titleCaseThreshold` | `0.6`          | The share of capitalized words from which a title is rewritten |
| `minWords`           | `3`            | Shorter titles come back unchanged                             |
| `languages`          | `['en', 'fr']` | The dictionaries to consult, each loaded on first use          |

A name that is also a common word needs your help: pass `preservedTerms: ['Macron']`.

### With Next.js

The dictionaries are read from disk when the function runs. A bundler loses their path, so list
`@jterrazz/intelligence` in `serverExternalPackages`.
