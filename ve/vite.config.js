import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { fileURLToPath } from 'node:url'

// Vẽ: build thành dist/ve/index.html (một tệp duy nhất)
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  plugins: [viteSingleFile()],
  build: { outDir: '../dist/ve', emptyOutDir: true, chunkSizeWarningLimit: 8000 },
})
