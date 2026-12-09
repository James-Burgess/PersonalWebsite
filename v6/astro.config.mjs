import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  outDir: './dist',
  compressHTML: true,
  build: {
    inlineStylesheets: 'always',
  },
  server: {
    host: true,
    port: 3000,
  },
  vite: {
    server: {
      allowedHosts: ['sienna'],
    },
  },
});
