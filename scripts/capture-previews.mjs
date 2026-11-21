// Takes the full-page and gallery screenshots (1200px desktop) and a 390px mobile full-page shot of the three live sites into assets/previews/.
// Run: npm run capture            (all sites)   or   node scripts/capture-previews.mjs p2   (one site)
// Needs: npx playwright install chromium
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';

const OUT = 'assets/previews';
const MAX_BYTES = 300 * 1024;
const MAX_WEBP_HEIGHT = 16383; // hard limit of the WebP format

const sites = {
  p1: {
    home: 'https://portfolio-marketplace-frontend.kingharrison1999.workers.dev/',
    // hide launchers that float over the content
    hide: ['Search for'],
    shots: [
      { name: 'homepage hero', url: '/' },
      { name: 'browse page with filters and product grid', url: '/browse.html' },
      { name: 'single product page', url: async page => {
        await page.goto(new URL('/browse.html', page.url()).href, { waitUntil: 'networkidle' });
        return new URL(await page.locator('a[href^="listing.html"]').first().getAttribute('href'), page.url()).href;
      } },
    ],
  },
  p2: {
    home: 'https://progress-coffee.myshopify.com/',
    password: 'dripster',
    shots: [
      { name: 'homepage hero', url: '/' },
      { name: 'coffee collection page', url: '/collections/coffee' },
      { name: 'single product page (Ethiopia Gedeo Washed)', url: '/products/ethiopia-gedeo-washed' },
    ],
  },
  p3: {
    home: 'https://affinity-talent.pages.dev/',
    hide: ['Ask Affinity'], // the chat launcher; left visible on the chatbot shot only
    shots: [
      { name: 'homepage hero', url: '/' },
      { name: 'jobs page with filters', url: '/jobs/' },
      { name: 'single job page with the chatbot open', url: '/jobs/marketing-director/', chatbot: 'button:has-text("Ask Affinity")' },
    ],
  },
};

const wait = ms => new Promise(r => setTimeout(r, ms));

async function dismissPopups(page, site) {
  const closers = [
    '#shopify-pc__banner__btn-accept',
    'button:text-matches("^(accept all|accept|allow all|agree|i agree|got it|ok)$", "i")',
    '[role=dialog] button[aria-label*="close" i]',
    '[class*=cookie] button[aria-label*="close" i]',
    '[class*=popup] button[aria-label*="close" i]',
  ];
  for (const sel of closers) {
    const el = page.locator(sel).first();
    if (await el.isVisible().catch(() => false)) { await el.click({ timeout: 1500 }).catch(() => {}); await wait(400); }
  }
  // Floating launchers that would sit over the content: hide fixed elements whose text matches
  if (site.hide?.length) {
    await page.evaluate(texts => {
      for (const el of document.querySelectorAll('button, a, div'))
        if (getComputedStyle(el).position === 'fixed' && el.textContent.length < 40 && texts.some(t => el.textContent.includes(t))) el.style.display = 'none';
    }, site.hide);
  }
}

// Scroll the whole page so lazy images and scroll reveals fire, then wait for everything to settle.
async function settle(page, site) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight && y < 40000; y += 350) {
      window.scrollTo(0, y);
      await new Promise(r => setTimeout(r, 140));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise(r => setTimeout(r, 400));
  });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every(i => i.complete), null, { timeout: 15000 }).catch(() => {});
  await wait(1500);
  await dismissPopups(page, site);
  await wait(500);
}

// PNG buffer -> WebP under the size cap. Lowers quality first; crops the page bottom only as a last resort.
async function toWebp(png, file, { fullPage }) {
  let img = sharp(png);
  const meta = await img.metadata();
  let note = '';
  let height = meta.height;
  if (height > MAX_WEBP_HEIGHT) { img = img.extract({ left: 0, top: 0, width: meta.width, height: MAX_WEBP_HEIGHT }); height = MAX_WEBP_HEIGHT; note = ` (cropped from ${meta.height}px)`; }
  let buf = await img.clone().webp({ quality: 80, effort: 6 }).toBuffer();
  let q = 80;
  while (buf.length > MAX_BYTES && q > 30) { q -= 5; buf = await img.clone().webp({ quality: q, effort: 6 }).toBuffer(); }
  while (buf.length > MAX_BYTES && fullPage && height > 3000) {
    height = Math.round(height * 0.9);
    note = ` (cropped to ${height}px from ${meta.height}px to fit 300KB at q${q})`;
    buf = await sharp(png).extract({ left: 0, top: 0, width: meta.width, height }).webp({ quality: q, effort: 6 }).toBuffer();
  }
  writeFileSync(file, buf);
  return { width: meta.width, height, quality: q, kb: Math.round(buf.length / 1024), note };
}

mkdirSync(OUT, { recursive: true });
const only = process.argv[2];
const browser = await chromium.launch();
const report = {};

for (const [id, site] of Object.entries(sites)) {
  if (only && only !== id) continue;
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 1, locale: 'en-GB' });
  const page = await ctx.newPage();
  await page.goto(site.home, { waitUntil: 'networkidle' });
  if (site.password && page.url().includes('/password')) {
    await page.fill('input[type=password]', site.password);
    await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle' }), page.click('button[type=submit]')]);
  }
  const origin = new URL(site.home).origin;
  report[id] = { shots: [] };

  // Full page
  await page.goto(site.home, { waitUntil: 'networkidle' });
  await settle(page, site);
  const full = await page.screenshot({ fullPage: true, type: 'png' });
  report[id].full = await toWebp(full, `${OUT}/${id}-full.webp`, { fullPage: true });
  console.log(`${id}-full`, report[id].full);

  // Gallery shots
  for (const [i, shot] of site.shots.entries()) {
    const url = typeof shot.url === 'function' ? await shot.url(page) : origin + shot.url;
    await page.goto(url, { waitUntil: 'networkidle' });
    await settle(page, shot.chatbot ? { ...site, hide: [] } : site);
    if (shot.chatbot) {
      await page.locator(shot.chatbot).first().click();
      await wait(1800);
    }
    const png = await page.screenshot({ type: 'png' }); // viewport only: 1200x750
    const res = await toWebp(png, `${OUT}/${id}-shot-${i + 1}.webp`, { fullPage: false });
    report[id].shots.push({ n: i + 1, name: shot.name, url: page.url(), ...res });
    console.log(`${id}-shot-${i + 1}`, shot.name, page.url(), res);
  }
  await ctx.close();

  // Mobile full page (390px, shown in the phone mockup): <id>-mobile.webp
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'en-GB' });
  const mpage = await mctx.newPage();
  await mpage.goto(site.home, { waitUntil: 'networkidle' });
  if (site.password && mpage.url().includes('/password')) {
    await mpage.fill('input[type=password]', site.password);
    await Promise.all([mpage.waitForNavigation({ waitUntil: 'networkidle' }), mpage.click('button[type=submit]')]);
  }
  await mpage.goto(site.home, { waitUntil: 'networkidle' });
  await settle(mpage, site);
  const mfull = await mpage.screenshot({ fullPage: true, type: 'png' });
  report[id].mobile = await toWebp(mfull, `${OUT}/${id}-mobile.webp`, { fullPage: true });
  console.log(`${id}-mobile`, report[id].mobile);
  await mctx.close();
}
await browser.close();
