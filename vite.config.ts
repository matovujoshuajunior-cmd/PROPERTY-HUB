import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSSG } from 'vite-plugin-ssg-spa';

export default defineConfig({
  plugins: [
    react(),
    viteSSG({
      siteUrl: 'https://propertyhub.dpdns.org',
      generateSitemap: true,
      generateRobotsTxt: true,
      excludePatterns: ['/admin', '/dashboard', '/auth'],
      routes: [
        '/',
        '/guides',
        '/about',
        '/contact',
        '/privacy',
        '/terms',
      ],
      debug: true,
    }),
  ],
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
});
