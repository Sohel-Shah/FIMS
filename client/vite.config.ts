import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        // CHANGE 1: Use 127.0.0.1 instead of localhost
        target: 'http://127.0.0.1:5001',
        changeOrigin: true,
        secure: false,
      },
      // CHANGE 2: Proxy for uploaded files
      '/uploads': {
        target: 'http://127.0.0.1:5001',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})