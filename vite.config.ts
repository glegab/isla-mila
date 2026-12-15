import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// base './' = rutas relativas: la app funciona en cualquier dirección de
// GitHub Pages (usuario.github.io/<repo>/) sin depender del nombre del repositorio.
export default defineConfig({
  base: './',
  define: { __VERSION__: JSON.stringify(process.env.npm_package_version + '-' + new Date().toISOString().slice(0, 10)) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['iconos/*.png', 'favicon.svg'],
      manifest: {
        name: 'Isla Mila',
        short_name: 'Isla Mila',
        description: 'Aprender a leer jugando, en español de Chile.',
        lang: 'es-CL',
        start_url: './',
        scope: './',
        display: 'fullscreen',
        orientation: 'any',
        background_color: '#FAFCFD',
        theme_color: '#FAFCFD',
        icons: [
          { src: 'iconos/icono-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'iconos/icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'iconos/icono-adaptable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json}'],
        navigateFallback: 'index.html',
      },
    }),
  ],
  test: { environment: 'node' },
});
