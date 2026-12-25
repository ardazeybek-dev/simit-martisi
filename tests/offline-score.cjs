// Offline score: a flight flown without internet is kept on the device (also after the app is closed) and sent when the network returns.
// Server calls are faked here; nothing reaches the real leaderboard.
// Usage: PORT=8778 node tests/offline-score.cjs
'use strict';
const path = require('path');
const http = require('http');
const { spawn, execSync } = require('child_process');

const NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let playwright;
for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) {
  try { playwright = require(p); break; } catch (e) {}
}
if (!playwright) { console.error('Playwright not found'); process.exit(1); }

const PORT = +process.env.PORT || 8765;
const URL = `http://localhost:${PORT}/?q=0&net=1`;
const ROOT = path.join(__dirname, '..');
const SEED = {
  'simit-martisi-reset-2026-10-31': '1',
  'simit-martisi-eco-reset-2026-11-09': '1',
  'simit-martisi-tut': 'true',
  'simit-martisi-best': '500',
  'simit-martisi-profile': JSON.stringify({ id: '11111111-1111-1111-1111-111111111111', secret: '22222222-2222-2222-2222-222222222222', name: 'Deneme', srv: 'Deneme', cc: 'TR', claimed: true, dirty: false, ccDirty: false }),
};

const up = () => new Promise(res => {
  const req = http.get(`http://localhost:${PORT}/`, r => { r.resume(); res(true); });
  req.on('error', () => res(false));
  req.setTimeout(1500, () => { req.destroy(); res(false); });
});
async function startServer() {
  if (await up()) return null;
  const child = spawn('python', ['serve.py', String(PORT)], { cwd: ROOT, stdio: 'ignore', windowsHide: true });
  for (let i = 0; i < 50; i++) { if (await up()) return child; await new Promise(r => setTimeout(r, 200)); }
  throw new Error('serve.py did not start on port ' + PORT);
}
const wait = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  const server = await startServer();
  const browser = await playwright.chromium.launch({ headless: true, args: ['--mute-audio'] });
  const fails = [], calls = [];
  const ok = (c, m) => { if (!c) fails.push(m); };
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    let net = false;
    const gifts = [{ simit: 31, fish: 1, notes: ["msg:Penguş'un hediyesi 😉"] }];
    await ctx.route(/supabase/, r => {
      if (!net) return r.abort();
      const fn = r.request().url().split('/rpc/')[1];
      calls.push([fn, r.request().postDataJSON()]);
      const body = { submit_score2: 3, start_run: '55555555-5555-5555-5555-555555555555', claim_gifts4: (fn === 'claim_gifts4' && gifts.shift()) || { simit: 0, fish: 0, notes: [] }, set_level: 1 }[fn];
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body === undefined ? null : body) });
    });
    await ctx.addInitScript(seed => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', '1');
      localStorage.clear();
      for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
    }, SEED);
    const page = await ctx.newPage();
    const open = async () => { await page.goto(URL); await page.waitForFunction(() => window.__game, null, { timeout: 20000 }); await wait(1800); };
    const pending = () => page.evaluate(() => JSON.parse(localStorage.getItem('simit-martisi-pending') || 'null'));
    await open();
    await page.evaluate(async () => { const n = await import('/js/net.js'); n.startRun(); await n.submitScore(183000, 20000, 'mugla', 1300.4); });
    let q = await pending();
    ok(q && q.score === 183000 && q.secs === 1301 && !q.run, 'offline score was not kept: ' + JSON.stringify(q));
    await page.evaluate(async () => { const n = await import('/js/net.js'); n.startRun(); await n.submitScore(500, 100, 'mugla', 9); });
    q = await pending(); ok(q && q.score === 183000, 'a lower score replaced the kept one');
    net = true; await open(); // app closed and opened again, now online
    await page.evaluate(async () => { const n = await import('/js/net.js'); await n.sync(); });
    const sent = calls.filter(c => c[0] === 'submit_score2');
    ok(sent.length === 1 && sent[0][1].p_score === 183000 && sent[0][1].p_run === null && sent[0][1].p_secs === 1301, 'score was not sent once: ' + JSON.stringify(sent));
    ok(await pending() === null, 'pending score was not cleared');
    const rank = await page.evaluate(async () => { const n = await import('/js/net.js'); n.startRun(); return n.submitScore(900, 150, 'mugla', 12); });
    const last = calls.filter(c => c[0] === 'submit_score2').pop();
    ok(rank === 3 && last && last[1].p_run === '55555555-5555-5555-5555-555555555555', 'online flight lost its ticket');
    const card = await page.evaluate(async () => {
      const $ = id => document.getElementById(id), t = Date.now();
      while ($('giftPanel').classList.contains('hidden') && Date.now() - t < 8000) { document.querySelectorAll('.modal:not(.hidden) [id^="close"]').forEach(b => b.click()); await new Promise(r => setTimeout(r, 300)); }
      const out = [$('giftPanel').classList.contains('hidden'), $('giftText').textContent, $('giftAmt').textContent]; $('giftTake').click();
      return out.concat(JSON.parse(localStorage.getItem('simit-martisi-wallet')), JSON.parse(localStorage.getItem('simit-martisi-fish')), JSON.parse(localStorage.getItem('simit-martisi-gift-msg')));
    });
    ok(!card[0] && card[1] === "Penguş'un hediyesi 😉" && card[2] === '311' && card[5] === '', 'gift message: ' + JSON.stringify(card));
    console.log(JSON.stringify(card));
  } finally {
    await browser.close();
    if (server) try { if (process.platform === 'win32') execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: 'ignore' }); else server.kill(); } catch (e) {}
  }
  if (fails.length) { console.log('OFFLINE FAIL: ' + fails.join(' | ')); process.exit(1); }
  console.log('OFFLINE OK');
}
main().catch(e => { console.log('OFFLINE FAIL: ' + e.message); process.exit(1); });
