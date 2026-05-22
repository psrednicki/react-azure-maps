import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// Vite config for the development preview
export default defineConfig({
  plugins: [react()],
  root: 'preview',
  resolve: {
    alias: {
      // Point to the built dist so preview uses the library exactly as consumers do
      '../dist/index.js': path.resolve(__dirname, 'dist/index.js'),
    },
  },
  server: {
    open: true,
    port: 1234,
  },
  optimizeDeps: {
    // Force Vite to pre-bundle azure-maps-control using its ESM build
    include: ['azure-maps-control'],
  },
})
