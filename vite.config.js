import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base, so the build works on GitHub Pages whatever the repo is called.
export default defineConfig({ base: './', plugins: [react()] })
