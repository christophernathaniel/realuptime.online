import { readdirSync } from 'node:fs';
import { sep } from 'node:path';
import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

// Blade preloads each Inertia page from the manifest, including pages with lazy children.
const pageEntries = readdirSync('resources/js/pages', { recursive: true })
    .filter((name) => name.endsWith('.tsx'))
    .map((name) => `resources/js/pages/${name.split(sep).join('/')}`);

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                'resources/js/app.tsx',
                ...pageEntries,
            ],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
        }),
        react({
            babel: {
                plugins: ['babel-plugin-react-compiler'],
            },
        }),
        tailwindcss(),
        wayfinder({
            formVariants: true,
        }),
    ],
    esbuild: {
        jsx: 'automatic',
    },
});
