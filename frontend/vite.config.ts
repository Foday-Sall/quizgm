import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vite';

// One JS file + one CSS file in dist/, deployed on Vercel (see vercel.json).
export default defineConfig({
    plugins: [react(), tailwindcss()],
    css: { modules: { localsConvention: 'camelCaseOnly' } },
    resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
    build: {
        outDir: path.resolve(__dirname, 'dist'),
        emptyOutDir: true,
        cssCodeSplit: false,
        assetsInlineLimit: 100_000_000,
        rollupOptions: {
            output: {
                entryFileNames: 'index.js',
                chunkFileNames: 'index.js',
                assetFileNames: 'index.css',
                inlineDynamicImports: true,
            },
        },
    },
    // Local development against the Spring Boot backend.
    server: {
        proxy: {
            '/api': 'http://localhost:8080',
            '/wassce-papers': 'http://localhost:8080',
        },
    },
});
