import { defineConfig } from 'vite';

import { standalonePlugin } from './standalone.js';
import { reviewPlugin } from './review.js';

export default defineConfig({
  plugins: [reviewPlugin(), standalonePlugin()],
  base: './',
  oxc: { jsx: { runtime: 'automatic' } },
});
