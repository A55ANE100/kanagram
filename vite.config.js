import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base, so the build works from any address or folder.
export default defineConfig({ base: './', plugins: [react()] })
