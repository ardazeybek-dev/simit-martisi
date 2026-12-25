// Layout test: opens every menu panel, the pause card and the game over card on phones (upright and on their side) and desktop in all languages
// and fails when anything sticks out of its card or off the screen sideways.
// Usage: node tests/layout.cjs   (uses serve.py on port 8765; starts it if nothing is listening; PORT=8777 to change)
'use strict';
const path = require('path');
const http = require('http');
const { spawn, execSync } = require('child_process');
const NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let playwright;
for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) {
  try { playwright = require(p); break; } catch (e) {}
}
if (!playwright) { console.error('Playwright not found: npm i -g playwright && npx playwright install chromium'); process.exit(1); }

const PORT = +process.env.PORT || 8765;
const SIZES = [[320, 800], [360, 800], [390, 844], [412, 915], [844, 390], [1280, 800]]; // phones, a phone on its side, desktop
const OPEN = ['settingsBtn', 'shopBtn', 'missionsBtn', 'dailyBtn', 'achBtn', 'boardBtn', 'upsBtn', 'modeBtn'];
const SEED = { 'simit-martisi-reset-2026-10-31': '1', 'simit-martisi-eco-reset-2026-11-09': '1', 'simit-martisi-tut': 'true' };

const up = () => new Promise(res => {
  const req = http.get(`http://localhost:${PORT}/`, r => { r.resume(); res(true); });
  req.on('error', () => res(false));
  req.setTimeout(1500, () => { req.destroy(); res(false); });
});

// runs in the page: visible elements that stick out of their card (or the screen), scroll strips left out
function scan() {
  const out = [];
  for (const card of document.querySelectorAll('.screen:not(.hidden) .card')) {
    const c = card.getBoundingClientRect();
    if (!c.width) continue;
    if (c.left < -1 || c.right > innerWidth + 1) out.push(`card itself ${Math.round(c.left)}..${Math.round(c.right)}`);
    for (const el of card.querySelectorAll('button, input, select, label, p, li, b, span, small, div, a, h2')) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || getComputedStyle(el).position === 'absolute') continue;
      let skip = false;
      for (let p = el.parentElement; p && p !== card; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (s.overflowX !== 'visible' || s.position === 'absolute') { skip = true; break; }
      }
      if (!skip && (r.right > c.right + 1 || r.left < c.left - 1)) out.push(`${el.tagName.toLowerCase()}.${el.className || el.id} ${Math.round(r.left)}..${Math.round(r.right)} (card ${Math.round(c.left)}..${Math.round(c.right)})`);
    }
    for (const s of card.querySelectorAll('.vol span')) {
      if (!s.offsetWidth) continue;
      const lines = Math.round(s.clientHeight / parseFloat(getComputedStyle(s).lineHeight));
      if (s.scrollWidth > s.clientWidth + 1 || lines > s.textContent.trim().split(/\s+/).length) out.push(`volume label cut or broken inside a word: ${s.textContent}`);
    }
    for (const i of card.querySelectorAll('.vol input')) if (i.offsetWidth && i.offsetWidth < 70) out.push(`volume slider too short: ${i.offsetWidth}px`);
  }
  return out;
}

(async () => {
  let server = null;
  if (!await up()) {
    server = spawn('python', ['serve.py', String(PORT)], { cwd: path.join(__dirname, '..'), stdio: 'ignore', windowsHide: true });
    for (let i = 0; i < 50 && !await up(); i++) await new Promise(r => setTimeout(r, 200));
  }
  const browser = await playwright.chromium.launch({ headless: true, args: ['--mute-audio', ...(process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])] });
  const bad = new Map();
  let scans = 0;
  try {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true });
    await ctx.route(/supabase/, r => r.abort());
    await ctx.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, SEED);
    const page = await ctx.newPage();
    const load = async lang => {
      await page.goto(`http://localhost:${PORT}/?q=0&net=1`);
      await page.evaluate(l => localStorage.setItem('simit-martisi-settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('simit-martisi-settings') || '{}'), lang: l })), lang);
      await page.reload();
      await page.waitForFunction(() => window.__game && window.__game.state === 'title', null, { timeout: 60000 });
      if (await page.evaluate(() => window.I18N.lang) !== lang) throw new Error('language did not switch to ' + lang);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1000);
    };
    await load('tr');
    const hideAll = () => page.evaluate(() => document.querySelectorAll('.screen.modal').forEach(e => e.classList.add('hidden')));
    const langs = process.env.LANGS ? process.env.LANGS.split(',') : await page.evaluate(() => window.I18N.langs);
    if (!process.env.LANGS && langs.length < 20) throw new Error('only ' + langs.length + ' languages found');
    for (const lang of langs) {
      await load(lang);
      // the wardrobe comes last: it keeps the game in its dressing state
      for (const id of [...OPEN, '#pause', '#over', '#profilePanel', '#giftPanel', 'wardrobeBtn']) {
        await hideAll();
        await page.evaluate(i => i[0] === '#' ? (document.querySelector(i).classList.remove('hidden'), i === '#profilePanel' && ['accBox', 'moveBox', 'delBox', 'invBox', 'saveName'].forEach(k => document.getElementById(k).classList.remove('hidden'))) : document.getElementById(i).click(), id);
        await page.waitForTimeout(350);
        if (!await page.evaluate(() => !!document.querySelector('.screen.modal:not(.hidden) .card'))) throw new Error(`${id} (${lang}) opened nothing`);
        for (const [w, h] of SIZES) {
          await page.setViewportSize({ width: w, height: h });
          await page.waitForTimeout(40);
          scans++;
          for (const m of await page.evaluate(scan)) {
            const key = `${id} ${w}px ${m}`;
            bad.set(key, (bad.get(key) || []).concat(lang));
          }
        }
      }
    }
  } finally {
    await browser.close();
    if (server) { try { if (process.platform === 'win32') execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: 'ignore' }); else server.kill(); } catch (e) {} }
  }
  for (const [k, l] of bad) console.log(`✗ ${k} [${l.join(' ')}]`);
  console.log(bad.size ? `LAYOUT FAILED: ${bad.size} problems in ${scans} scans` : `LAYOUT OK (${scans} scans)`);
  process.exit(bad.size ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
