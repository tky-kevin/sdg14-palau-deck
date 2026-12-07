import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { emptyOutDir: false, assetsInlineLimit: 100000000, chunkSizeWarningLimit: 4096 },
  server: {
    port: 5173,
    // dist 是輸出目錄，不該觸發 HMR 重新掃描
    watch: { ignored: ['**/dist/**', '**/dist-prof/**'] },
  },
})