import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vite';

// The app builds straight into the plugin's dist/ as one JS file + one CSS file
// (plus the public/ assets copied as-is), so WordPress can serve the whole UI
// by enqueueing two files - no Node.js on the server, no code-split chunks.
export default defineConfig({
    plugins: [react(), tailwindcss()],
    css: { modules: { localsConvention: 'camelCaseOnly' } },
    resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
    build: {
        outDir: path.resolve(__dirname, '../dist'),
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
    // Local development against the WordPress REST API on the server.
    server: {
        proxy: {
            '/wp-json': { target: 'https://35.181.25.26', changeOrigin: true, secure: false },
        },
    },
});
