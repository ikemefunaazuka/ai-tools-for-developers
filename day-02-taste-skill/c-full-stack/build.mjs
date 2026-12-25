// npm install three esbuild, then: node build.mjs   Joins src/ into page.js, so index.html opens with a double click.
import { build } from 'esbuild';
await build({ entryPoints: ['src/page.js'], bundle: true, minify: true, format: 'iife', outfile: 'page.js', legalComments: 'eof' });
