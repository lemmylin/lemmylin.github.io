import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

// Auto-detect GitHub Pages base: works for user/organization sites and project pages
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? ''
const isUserSite = repo.endsWith('.github.io')
const base = isUserSite ? '/' : (repo ? `/${repo}/` : '/')

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base,
  build: {
    // three.js is ~650 kB minified; it's in its own lazy chunk that only the 3D intro loads.
    chunkSizeWarningLimit: 700,
    // Two pages that share one app: "/" opens on the 3D intro, "/portfolio/" opens on the portfolio.
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        portfolio: fileURLToPath(new URL('./portfolio/index.html', import.meta.url)),
      },
    },
  },
  // Shown in the footer as "Updated <month year>"
  define: {
    __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
  },
})
