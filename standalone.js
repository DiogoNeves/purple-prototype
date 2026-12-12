import { build } from 'vite';

// Bundle the same runtime as the live preview, with no external imports.
async function bundlePlayer() {
  const result = await build({
    configFile: false, logLevel: 'error', publicDir: false,
    oxc: { jsx: { runtime: 'automatic', development: false } },
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    build: {
      write: false, lib: { entry: 'src/standalone.jsx', formats: ['iife'], name: 'LittleWorlds' },
    },
  });
  const files = [result].flat().flatMap(bundle => bundle.output);
  const script = files.find(file => file.type === 'chunk').code;
  const css = files.find(file => file.fileName.endsWith('.css')).source;
  return JSON.stringify({ script, css });
}

export function standalonePlugin() {
  return {
    name: 'purple-standalone',
    configureServer(server) {
      server.middlewares.use('/player.json', async (req, res, next) => {
        try {
          res.setHeader('Content-Type', 'application/json');
          res.end(await bundlePlayer());
        } catch (error) {
          next(error);
        }
      });
    },
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'player.json', source: await bundlePlayer() });
    },
  };
}
