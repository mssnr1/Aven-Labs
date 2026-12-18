import { defineConfig } from 'vite'
import { resolve } from 'node:path'
export default defineConfig({
  build: { target: 'es2022', assetsInlineLimit: 0, outDir: 'dist-render', rollupOptions: { input: resolve(__dirname, 'render.html') } },
})
