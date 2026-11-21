// Copies only the public site files into dist/ for Cloudflare Pages. Run: npm run build
import { cpSync, rmSync, mkdirSync } from 'node:fs';

const publicFiles = [
  'index.html', '404.html', 'privacy.html', 'case-studies', 'assets',
  'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png',
  '_headers', 'robots.txt', 'sitemap.xml',
];

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
for (const f of publicFiles) cpSync(f, `dist/${f}`, { recursive: true });
console.log(`Built dist/ with ${publicFiles.length} entries`);
