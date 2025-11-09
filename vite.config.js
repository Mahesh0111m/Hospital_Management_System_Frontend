import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),
    tailwindcss(),
  ],
  define: {
    // This tells Vite that when it sees 'global' in the code, replace it with 'globalThis'
    // NOTE: This can sometimes be too late, which is why the main.jsx fix is better.
    global: 'globalThis', 
  },
})
