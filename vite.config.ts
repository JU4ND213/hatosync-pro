import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';
 
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'HatoSync Pro — Gestión Ganadera',
        short_name: 'HatoSync',
        description: 'Plataforma ganadera inteligente con modo campo y operación offline.',
        theme_color: '#064e3b',
        background_color: '#f8fafc',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/vite.svg', sizes: '192x192', type: 'image/svg+xml' },
          { src: '/vite.svg', sizes: '512x512', type: 'image/svg+xml' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}']
      }
    })
  ],
  resolve: {
    alias: {
      '@domain': path.resolve(process.cwd(), 'src/domain'),
      '@application': path.resolve(process.cwd(), 'src/application'),
      '@infrastructure': path.resolve(process.cwd(), 'src/infrastructure'),
      '@presentation': path.resolve(process.cwd(), 'src/presentation')
    }
  }
});
