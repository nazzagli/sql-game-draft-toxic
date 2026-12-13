import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' → dist/ klasörü GitHub Pages'te ya da herhangi bir alt klasörde çalışır.
// Veritabanları repo kökündeki data/ klasöründen alınır.
export default defineConfig({
  base: './',
  plugins: [react()],
  assetsInclude: ['**/*.sqlite'],
  server: { fs: { allow: ['..'] } },
})
