import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { vitePages } from '@kingironman2011/vite-pages';

export default defineConfig({
  plugins: [
    react(),
    vitePages(), // generates index.html for each route → no 404 on refresh
  ],
  base: '/', // root domain (propertyhub.dpdns.org). Use '/repo-name/' only for github.io subpath.
  build: {
    outDir: 'dist',
  },
});
