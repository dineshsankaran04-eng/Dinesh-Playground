import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Static hosts like GitHub Pages have no SPA fallback. Serving a copy of index.html as 404.html
 * makes direct links and refreshes on /explorations/<slug> load the app, which then routes itself.
 */
function spaFallback(): Plugin {
  let outDir = 'dist';
  return {
    name: 'spa-404-fallback',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, '404.html'));
    },
  };
}

export default defineConfig({
  // "/" by default; the GitHub Pages workflow sets BASE_PATH=/<repo>/
  base: process.env.BASE_PATH || '/',
  plugins: [react(), spaFallback()],
});
