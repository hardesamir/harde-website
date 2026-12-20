/**
 * Share cards: one 1200×630 link-preview image per language (public/og/<code>.jpg),
 * with Harde's name in that language's spelling. WhatsApp, Telegram, Facebook, X etc.
 * show it when a page link is shared.
 *
 * Run after changing the name, roles or location (in /admin → Translations or
 * src/data/profile.json):   npm run og
 * Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium
 * on a new machine); it is not a site dependency.
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (p) => path.join(root, p);
const json = (p) => JSON.parse(readFileSync(at(p), 'utf8'));

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Playwright is needed: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}

const LOCALES = ['en', 'ckb', 'kmr', 'ar', 'fa', 'fr', 'es', 'de', 'it', 'ko'];
const RTL = new Set(['ckb', 'ar', 'fa']);
const profile = json('src/data/profile.json');

const fontCss = [
  '@fontsource-variable/fraunces/index.css',
  '@fontsource/space-mono/400.css',
  '@fontsource-variable/vazirmatn/index.css',
  '@fontsource/noto-naskh-arabic/600.css',
  '@fontsource/noto-serif-kr/600.css',
  '@fontsource/noto-sans-kr/400.css',
].map((f) => `<link rel="stylesheet" href="${pathToFileURL(at('node_modules/' + f))}">`).join('');

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function card(code) {
  const loc = json(`src/i18n/locales/${code}.json`);
  const p = loc.content?.profile ?? {};
  const name = loc.name.full;
  const roles = (p.roles?.length ? p.roles : profile.roles).join(' — ');
  const place = p.location || profile.location;
  const url = 'www.hardesamir.com' + (code === 'en' ? '' : `/${code}`);
  const rtl = RTL.has(code);
  const latin = !rtl && code !== 'ko';
  const photo = pathToFileURL(at('src/assets/profile.jpg'));
  return `<!doctype html><html lang="${code}" dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8">${fontCss}<style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden; background: #12100e; color: #f2eee6; position: relative; }
  /* portrait on the end side, the name in its own column on the start side */
  .photo { position: absolute; top: 0; bottom: 0; inset-inline-end: 0; width: 620px;
           background: url('${photo}') center 30% / cover; filter: grayscale(1) contrast(1.06); }
  .shade { position: absolute; inset: 0; background: linear-gradient(${rtl ? '270deg' : '90deg'},
           #12100e 0%, #12100e 46%, rgba(18,16,14,.55) 62%, rgba(18,16,14,.08) 100%); }
  .bar { position: absolute; inset-inline: 0; height: 8px; background: #c03221; }
  .top { top: 0; } .bottom { bottom: 0; }
  .text { position: absolute; top: 0; bottom: 70px; inset-inline-start: 80px; width: 600px; display: flex; flex-direction: column; justify-content: center; gap: 28px; text-align: start; }
  .name { font-family: ${rtl ? "'Noto Naskh Arabic'" : code === 'ko' ? "'Noto Serif KR'" : "'Fraunces Variable'"}, serif;
          font-weight: 600; line-height: ${rtl ? 1.4 : 1.0}; font-size: ${rtl ? 92 : 96}px; word-break: keep-all;
          ${latin ? 'text-transform: uppercase; letter-spacing: 0.01em;' : ''} }
  .roles { font-family: ${rtl ? "'Vazirmatn Variable'" : code === 'ko' ? "'Noto Sans KR'" : "'Space Mono'"}, monospace;
           color: #e04a35; font-size: ${rtl ? 34 : 26}px; font-weight: ${rtl ? 600 : 400};
           ${latin ? 'text-transform: uppercase; letter-spacing: 0.32em;' : code === 'ko' ? 'letter-spacing: 0.12em;' : ''} }
  .meta { position: absolute; inset-inline-start: 80px; width: 600px; bottom: 48px; display: grid; gap: 6px; font-family: ${rtl ? "'Vazirmatn Variable'" : code === 'ko' ? "'Noto Sans KR'" : "'Space Mono'"}, monospace;
          font-size: ${rtl ? 24 : 19}px; color: rgba(242,238,230,.72); ${latin ? 'text-transform: uppercase; letter-spacing: 0.12em;' : ''} }
  .meta bdi { justify-self: start; color: #f2eee6; font-family: 'Space Mono', monospace; font-size: 19px; letter-spacing: 0.18em; text-transform: uppercase; }
</style></head><body>
  <div class="photo"></div><div class="shade"></div><div class="bar top"></div><div class="bar bottom"></div>
  <div class="text"><h1 class="name">${esc(name)}</h1><p class="roles">${esc(roles)}</p></div>
  <p class="meta"><bdi>${esc(url)}</bdi><span>${esc(place)}</span></p>
</body></html>`;
}

mkdirSync(at('public/og'), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
// the card is loaded from a file so the browser may read the local photo and fonts
const tmp = mkdtempSync(path.join(os.tmpdir(), 'og-cards-'));
for (const code of LOCALES) {
  const file = path.join(tmp, `${code}.html`);
  writeFileSync(file, card(code));
  await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    const missing = ['.name', '.roles', '.meta'].filter((s) => {
      const f = getComputedStyle(document.querySelector(s)).fontFamily.split(',')[0];
      return !document.fonts.check(`16px ${f}`, document.querySelector(s).textContent);
    });
    if (missing.length) throw new Error('fonts not loaded for ' + missing.join(' '));
    // the name may wrap onto two lines; shrink it if a word is still too wide or it needs three
    const n = document.querySelector('.name');
    const max = document.querySelector('.text').clientWidth;
    const lines = () => Math.round(n.clientHeight / parseFloat(getComputedStyle(n).lineHeight));
    let size = parseFloat(getComputedStyle(n).fontSize);
    while ((n.scrollWidth > max || lines() > 2) && size > 40) n.style.fontSize = `${(size -= 2)}px`;
  });
  await page.screenshot({ path: at(`public/og/${code}.jpg`), type: 'jpeg', quality: 85 });
  console.log('public/og/' + code + '.jpg');
}
await browser.close();
rmSync(tmp, { recursive: true, force: true });
