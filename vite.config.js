import { defineConfig } from 'vite';

// GitHub Pages alt klasöründe çalışsın diye göreli yol
export default defineConfig({
  base: './',
  server: { port: 5180 },
  // Rapier (wasm gömülü, 4.3 MB, gzip 1.7 MB) ayrı ve tembel yüklenen parça; ana parça 800 KB altında kalır
  build: { chunkSizeWarningLimit: 4500 },
  test: { include: ['tests/**/*.test.js'] },
});
