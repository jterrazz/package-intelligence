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
        knip: {
            ignoreDependencies: {
                '@cspell/dict-companies':
                    'read from node_modules by the preserved-terms generator, never imported',
                '@cspell/dict-software-terms':
                    'read from node_modules by the preserved-terms generator, never imported',
                'dictionary-en': 'toSentenceCase resolves its files at runtime, never imports them',
                'dictionary-fr': 'toSentenceCase resolves its files at runtime, never imports them',
            },
        },
        roots: {
            scripts: 'the generator of the preserved-terms table `toSentenceCase` reads',
        },
    },
});
