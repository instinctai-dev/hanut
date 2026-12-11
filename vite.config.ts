import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the project under /hanut/, so the production build uses
// that base; dev keeps './' so the local server stays simple.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'production' ? '/hanut/' : './',
  server: { port: 5178, host: '127.0.0.1' },
}))
