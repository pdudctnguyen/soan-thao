import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { fileURLToPath } from 'node:url'

// Phòng thi: build thành dist/kiem-tra/index.html (một tệp duy nhất)
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  plugins: [viteSingleFile()],
  build: { outDir: '../dist/kiem-tra', emptyOutDir: true, chunkSizeWarningLimit: 8000 },
})
