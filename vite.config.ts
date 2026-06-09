import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { execSync } from 'child_process'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'build-reports-index',
      buildStart() {
        execSync('npx tsx scripts/build-reports-index.ts', { stdio: 'ignore' })
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  base: '/',
})
