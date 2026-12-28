import { defineConfig } from 'vite';
import { NAME } from './src/title.js';
export default defineConfig({ base: './', publicDir: 'public', build: { outDir: 'dist', emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 1200, assetsInlineLimit: 0 }, plugins: [{ name: 'title', transformIndexHtml: { order: 'post', handler: (h, c) => h.replaceAll('%NAME%', NAME).replace('%FONTS%', Object.keys(c.bundle || {}).filter((f) => /\.woff2$/.test(f)).map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="./${f}">`).join('\n')) } }] });
