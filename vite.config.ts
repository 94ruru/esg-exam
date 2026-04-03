import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // 確保能在 GitHub Pages 等任意目錄下運作
  server: {
    host: true, // 允許透過區網 IP 連線 (手機等裝置)
  }
})
