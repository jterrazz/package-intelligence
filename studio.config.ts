import { docs } from '@jterrazz/documentation/config';
import { test } from '@jterrazz/test/config';
import { defineConfig, ownPresets } from '@jterrazz/typescript/config';

export default defineConfig({
    kind: 'library',
    platform: 'node',
    presets: [
        docs(),
        test(),
        ...ownPresets(import.meta.url, { './dist/config.js': 'intelligence' }),
    ],
    docs: { public: true },
    typescript: {
        roots: {
            scripts: 'the generator of the preserved-terms table `toSentenceCase` reads',
        },
    },
});
