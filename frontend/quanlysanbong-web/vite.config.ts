import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Trong Docker: API_URL=http://api:8080. Chạy trực tiếp trên máy: mặc định http://localhost:5000
const apiUrl = process.env.API_URL ?? 'http://localhost:5000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    rollupOptions: {
      output: {
        // Tách thư viện lớn để cache riêng; recharts chỉ tải khi vào trang Thống kê
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('recharts') || id.includes('d3-') || id.includes('victory-vendor')) return 'recharts'
          if (id.includes('date-fns')) return 'date-fns'
          if (/node_modules\/(react|react-dom|react-router|scheduler)\//.test(id)) return 'react'
          return undefined
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    // Bắt buộc khi mã nguồn nằm trên ổ Windows và được mount vào container WSL2
    watch: { usePolling: true, interval: 300 },
    proxy: {
      '/api': { target: apiUrl, changeOrigin: true },
      '/uploads': { target: apiUrl, changeOrigin: true },
    },
  },
})
