import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Allow GOOGLE_* vars (e.g. GOOGLE_CLIENT_ID) in the frontend too, alongside
  // Vite's default VITE_* ones. Note: only GOOGLE_-prefixed names are exposed —
  // backend secrets like CLIENT_SECRET / DATABASE_* stay hidden.
  envPrefix: ['VITE_', 'GOOGLE_'],
})
