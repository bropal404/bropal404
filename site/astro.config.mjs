// @ts-check
import { defineConfig } from 'astro/config';

// Serve from a sub-path by setting BASE_PATH, e.g. BASE_PATH=/~gopal.kataria/
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site: 'https://bropal404.github.io', // absolute URLs for link previews
  output: 'static',
  base,
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
    inlineStylesheets: 'always', // one small stylesheet: inline it, save a request
  },
  devToolbar: { enabled: false },
});
