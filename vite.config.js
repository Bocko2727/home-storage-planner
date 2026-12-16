import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Split stable vendor code so app edits don't invalidate its cache.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('framer-motion')) return 'motion';
            if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/') || id.includes('react-router')) return 'react';
            return 'vendor';
          }
        },
      },
    },
  },
  server: {
    allowedHosts: true,
    // Compile the page as soon as Vite starts, not when the preview first
    // asks for it: overlaps the transform with the frame loading.
    warmup: {
      clientFiles: ['./src/main.tsx', './src/App.tsx'],
    },
    hmr: {
      overlay: false,
    },
    watch: {
      usePolling: true,
      interval: 100,
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    // One copy of React, always. Claimed starter projects crashed on first
    // boot ("useState of null" -> white screen) when Vite's pre-bundle cache
    // held a second React copy; the white screen then triggered the credit-
    // spending auto-fix on a site that was never broken.
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    // 'react-dom/client' must be listed alongside 'react-dom'. Vite pre-bundles
    // per entry point, so leaving the subpath out let it be resolved separately
    // and pull in a SECOND copy of React — which is what produced
    // "ReactDOM.createRoot(...).render is not a function" on fresh projects.
    //
    // framer-motion too: the visual editor adds `import { motion } from
    // "framer-motion"` to a file that had none (animation edits). Discovered
    // mid-session, Vite re-bundled it and every request in flight failed with
    // "504 Outdated Optimize Dep" (7 errors on the first visual edit, live QA
    // 2026-11-16). It is in these starter files' dependencies, so it is bundled up front.
    include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'framer-motion'],
  },
})