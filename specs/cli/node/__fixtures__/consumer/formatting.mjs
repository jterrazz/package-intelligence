import { createRequire } from 'node:module';

import { toSentenceCase } from '@jterrazz/intelligence/formatting';

const require = createRequire(import.meta.url);
const common = require('@jterrazz/intelligence/formatting');

for (const [format, convert] of [
    ['import', toSentenceCase],
    ['require', common.toSentenceCase],
]) {
    console.log(`${format} en: ${convert('Building Great Software', { languages: ['en'] })}`);
    console.log(`${format} fr: ${convert('Les Meilleurs Livres', { languages: ['fr'] })}`);
}
