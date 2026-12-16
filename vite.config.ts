
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/pyrokinesis-dr-bestREP/',

  plugins: [react()],

  devtools: {
    apply: 'serve',
  },

  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
})
