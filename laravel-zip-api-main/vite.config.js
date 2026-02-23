import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    resolve: {
        alias: {
            '@': '/Kliens/js',
        },
    },
    plugins: [
        laravel({
            input: 'Kliens/js/app.jsx',
            refresh: true,
        }),
        react(),
    ],
});
