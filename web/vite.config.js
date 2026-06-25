import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  server: {
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Life',
        short_name: 'Life',
        start_url: '/',
        display: 'standalone',
        background_color: '#0f0f10',
        theme_color: '#0f0f10',
        icons: [],
      },
    }),
  ],
})
