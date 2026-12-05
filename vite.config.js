import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, host: true },
  build: {
    chunkSizeWarningLimit: 650,
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks so a site update does not re-download Firebase or React.
        codeSplitting: {
          groups: [
            { name: 'firebase-storage', test: /node_modules[\\/](@firebase[\\/]storage|firebase[\\/]storage)[\\/]/, priority: 4 },
            { name: 'firebase', test: /node_modules[\\/](@firebase|firebase)[\\/]/, priority: 3 },
            { name: 'motion', test: /node_modules[\\/](gsap|lenis)[\\/]/, priority: 2 },
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/, priority: 1 },
          ],
        },
      },
    },
  },
  test: {
    environment: 'node',
  },
})
