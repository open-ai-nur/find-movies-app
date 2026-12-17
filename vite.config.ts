import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/find-movies-app/' : '/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
  },
}))
