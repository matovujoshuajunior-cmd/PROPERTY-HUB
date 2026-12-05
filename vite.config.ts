import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/', // Perfect for your custom domain: propertyhub.dpdns.org
  build: {
    outDir: 'dist',
  },
});
