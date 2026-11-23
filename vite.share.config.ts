import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// A build for a shareable single-page preview (hosted next to one HTML file, no server rewrites).
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist-share',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 4000,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  experimental: {
    renderBuiltUrl(filename, { hostType }) {
      if (hostType === 'js') return { runtime: `window.__asset(${JSON.stringify(filename)})` };
      return filename; // css: path relative to the page
    },
  },
});
