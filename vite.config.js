import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // IMPORTANT: Change 'ncs-sales-engine' to match your GitHub repo name
  base: '/ncs-sales-engine/',
})
