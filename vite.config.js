import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { portal } from './portal.js'

export default defineConfig({
  plugins: [react(), { name: 'student-api', configureServer: portal, configurePreviewServer: portal }],
})

