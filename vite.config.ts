import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // Dos páginas: el portafolio y la página para inmobiliarias (/inmobiliarias/)
      input: ['index.html', 'inmobiliarias/index.html'],
    },
  },
})
