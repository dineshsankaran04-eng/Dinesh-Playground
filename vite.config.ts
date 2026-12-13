import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, transformWithEsbuild, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Publishes the experiment list as /experiments.json beside the built site, so other sites
 * (the main portfolio) can show the latest experiments without copying them by hand.
 * It reads src/data/experiments.ts, drops each entry's `load` function and writes the rest.
 * Nothing on this site uses the file. If it ever fails, the build only logs a warning.
 */
function experimentsFeed(): Plugin {
  let root = process.cwd();
  let outDir = 'dist';
  let base = '/';
  return {
    name: 'experiments-feed',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = resolve(config.root, config.build.outDir);
      base = config.base;
    },
    async closeBundle() {
      try {
        const file = resolve(root, 'src/data/experiments.ts');
        const { code } = await transformWithEsbuild(readFileSync(file, 'utf8'), file, {
          loader: 'ts',
          format: 'esm',
        });
        // only the data is read; each entry's lazy `load` import is never called here
        const mod = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
        const experiments = (mod.experiments as Array<Record<string, unknown>>).map(
          ({ load: _load, ...meta }) => ({ ...meta, path: `explorations/${meta.slug}` }),
        );
        const feed = { site: 'Playground', base, generated: new Date().toISOString(), experiments };
        writeFileSync(resolve(outDir, 'experiments.json'), `${JSON.stringify(feed, null, 2)}\n`);
      } catch (error) {
        console.warn('[experiments-feed] experiments.json was not written:', error);
      }
    },
  };
}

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
  plugins: [react(), spaFallback(), experimentsFeed()],
});
