import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import { VitePWA } from 'vite-plugin-pwa'

const DAY = 24 * 60 * 60

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // Ask before updating, so a reload never wipes a half-filled payment form
      registerType: 'prompt',
      manifest: {
        id: '/',
        name: 'Awenix AgroAllied Services',
        short_name: 'Awenix',
        description: 'Order poultry feed and ingredients from Awenix.',
        start_url: '/account/home',
        scope: '/',
        display: 'standalone',
        theme_color: '#0092DF',
        background_color: '#ffffff',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Photos are cached when first seen, to keep the install small on mobile data
        globPatterns: [
          '**/*.{js,css,html}',
          'assets/poppins-latin-[4-7]00-normal-*.woff2',
          'icon.svg',
          'awenix.png',
        ],
        cleanupOutdatedCaches: true,
        // Only prices and photos are cached. Orders and account details never are.
        runtimeCaching: [
          {
            urlPattern: ({ url, request }) =>
              request.destination === '' && /\/(products|services\/)$/.test(url.pathname),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'catalog',
              // On a poor connection, show saved products rather than keep waiting
              networkTimeoutSeconds: 4,
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 20, maxAgeSeconds: 7 * DAY },
            },
          },
          {
            urlPattern: ({ url, request, sameOrigin }) =>
              request.destination === 'image' &&
              (sameOrigin || url.hostname === 'res.cloudinary.com'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'images',
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 100, maxAgeSeconds: 30 * DAY },
            },
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        // Kept apart so customers don't download React again after every update
        manualChunks: { react: ['react', 'react-dom', 'react-router-dom'] },
      },
    },
  },
  css: {
    postcss: {
      plugins: [tailwindcss, autoprefixer],
    },
  },
})
