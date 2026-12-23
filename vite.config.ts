import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const r = (p: string) =>
  decodeURI(new URL(p, import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1');

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'react-helmet-async': r('./src/lib/helmet-shim.tsx'),
    },
  },
  server: { port: 5173, host: true },
  build: { target: 'es2020', sourcemap: false, chunkSizeWarningLimit: 1200 },
});
