import { defineConfig } from 'vite';

// GitHub Pages alt klasöründe çalışsın diye göreli yol
export default defineConfig({
  base: './',
  server: { port: 5180 },
  build: { chunkSizeWarningLimit: 800 },
  test: { include: ['tests/**/*.test.js'] },
});
