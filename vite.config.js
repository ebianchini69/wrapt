import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// https://vite.dev/config/
// SINGLEFILE=1 → build in un unico file HTML (prototipo da dare a Claude Design,
// senza bisogno del link Vercel). Build normale (deploy) invariata.
export default defineConfig({
  plugins: [react(), ...(process.env.SINGLEFILE ? [viteSingleFile()] : [])],
})
