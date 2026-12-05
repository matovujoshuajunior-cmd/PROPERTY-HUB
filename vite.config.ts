import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Remove vitePages if it's causing issues, standard Vite + React handles routing fine 
// with a _redirects file or HashRouter, but we'll keep it if you need it.

export default defineConfig({
  plugins: [
    react(),
  ],
  // Keep as '/' for custom domains (propertyhub.dpdns.org)
  base: '/', 
  build: {
    outDir: 'dist',
  },
});
