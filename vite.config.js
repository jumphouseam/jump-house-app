import { copyFileSync, mkdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const nativo = process.env.VITE_NATIVO === '1'; const base = nativo ? '/' : '/jump-house-app/'; let saida;
export default defineConfig({
  base,
  plugins: [react(), {
    name: 'jump-house',
    configResolved(c) { saida = c.build.outDir; },
    transformIndexHtml: { order: 'pre', handler: (h) => h.replace('<base href="/jump-house-app/" />', `<base href="${base}" />`).replace(nativo ? /\s*<link rel="manifest"[^>]*>/ : /$^/, '') },
    // Páginas públicas com endereço próprio (a App Store precisa abrir sem erro 404)
    closeBundle() { if (!nativo) for (const p of ['privacidade', 'termos', 'suporte']) { mkdirSync(`${saida}/${p}`, { recursive: true }); copyFileSync(`${saida}/index.html`, `${saida}/${p}/index.html`); } }
  }]
});
