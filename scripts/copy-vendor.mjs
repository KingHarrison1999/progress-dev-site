// Copies self-hosted fonts and vendor JS out of node_modules. Run: npm run vendor
import { cpSync, mkdirSync } from 'node:fs';

const copies = [
  ['@fontsource/syne/files/syne-latin-600-normal.woff2', 'assets/fonts/syne-600.woff2'],
  ['@fontsource/syne/files/syne-latin-700-normal.woff2', 'assets/fonts/syne-700.woff2'],
  ['@fontsource/syne/files/syne-latin-800-normal.woff2', 'assets/fonts/syne-800.woff2'],
  ['@fontsource/manrope/files/manrope-latin-400-normal.woff2', 'assets/fonts/manrope-400.woff2'],
  ['@fontsource/manrope/files/manrope-latin-500-normal.woff2', 'assets/fonts/manrope-500.woff2'],
  ['@fontsource/manrope/files/manrope-latin-600-normal.woff2', 'assets/fonts/manrope-600.woff2'],
  ['gsap/dist/gsap.min.js', 'assets/js/vendor/gsap.min.js'],
  ['gsap/dist/ScrollTrigger.min.js', 'assets/js/vendor/ScrollTrigger.min.js'],
  ['lenis/dist/lenis.min.js', 'assets/js/vendor/lenis.min.js'],
];

mkdirSync('assets/fonts', { recursive: true });
mkdirSync('assets/js/vendor', { recursive: true });
for (const [from, to] of copies) cpSync(`node_modules/${from}`, to);
console.log(`Copied ${copies.length} files`);
