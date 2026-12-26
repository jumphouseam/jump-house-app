import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ root: 'previa', base: './', publicDir: '../public', envDir: '/tmp', plugins: [react()], build: { outDir: '/home/claude/av/previa', emptyOutDir: true, cssCodeSplit: false, modulePreload: false, rollupOptions: { output: { format: 'iife', inlineDynamicImports: true, entryFileNames: 'app.js', assetFileNames: '[name][extname]' } } } });
