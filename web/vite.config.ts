import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the build works under /public-speaking-partner/ on GitHub Pages
// and from any local folder. scripts/build-site.js copies dist/ into docs/.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: 'dist', emptyOutDir: true, assetsDir: 'assets' },
})
