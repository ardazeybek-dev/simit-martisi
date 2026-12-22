// Jank scan for a phone class (PHONE=low|mid|high, default mid; RATE overrides the CPU slowdown):
//   low  = budget phone (Helio G36 / Snapdragon 4xx class, about 10x slower CPU than the dev PC, 720x1600 screen)
//   mid  = Redmi Note 12 (Snapdragon 685, about 6x slower, 1080x2400)
//   high = recent flagship (about 2.5x slower, 1080x2400)
// opens every menu panel, the wardrobe, the world map
// (each city picked) and the first 12 s of flight in each city; lists every main-thread task over 200 ms by step.
// Usage: PORT=8777 node tests/jank.cjs   (prints JANK OK when no task exceeds LIMIT ms)
const path = require('path');
const http = require('http');
const { spawn, execSync } = require('child_process');

// Playwright: global @playwright/cli install, else a global or local `playwright` package
const NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let playwright;
for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) {
  try { playwright = require(p); break; } catch (e) {}
}
if (!playwright) { console.error('Playwright not found: npm i -g playwright && npx playwright install chromium'); process.exit(1); }

const PORT = +process.env.PORT || 8765; // 8765 busy? PORT=8777 node tests/smoke.cjs
const URL = `http://localhost:${PORT}/?q=0&net=1${process.env.QS || ''}`; // net=1: online parts on (requests to the server are blocked below); QS='&at=1300' starts each flight at that metre
const ROOT = path.join(__dirname, '..');
const MENU = ['settingsBtn', 'shopBtn', 'wardrobeBtn', 'missionsBtn', 'dailyBtn', 'achBtn', 'boardBtn', 'upsBtn', 'modeBtn'];
const CLOSE = { shopPanel: 'closeShop', roadPanel: 'closeRoad', missionsPanel: 'closeMissions', achPanel: 'closeAch', upPanel: 'closeUps', boardPanel: 'closeBoard', profilePanel: 'skipName', dailyPanel: 'closeWheel', dayRunPanel: 'closeDayRun', settings: 'closeSettings' };
const CITIES = process.env.CITIES ? process.env.CITIES.split(',') : ['istanbul', 'izmir', 'antalya', 'mugla', 'canakkale', 'trabzon', 'samsun', 'rize', 'mersin', 'tokyo', 'kyoto']; // CITIES=tokyo: only these
const FLY_MS = 20000;

// a returning player: tutorial done, every city unlocked, no name yet
const SEED = {
  'simit-martisi-reset-2026-10-31': '1',
  'simit-martisi-eco-reset-2026-11-09': '1',
  'simit-martisi-tut': 'true',
  'simit-martisi-route': '99',
  'simit-martisi-route-izmir': '99',
  'simit-martisi-route-antalya': '99',
  'simit-martisi-route-mugla': '99',
  'simit-martisi-route-canakkale': '99',
  'simit-martisi-route-trabzon': '99',
  'simit-martisi-route-samsun': '99',
  'simit-martisi-route-rize': '99',
  'simit-martisi-route-mersin': '99',
  'simit-martisi-chase': JSON.stringify(Array.from({ length: 160 }, (_, i) => ['Player ' + i, Math.round(200 * 1.045 ** i)])), // leaderboard gulls come up in flight
  'simit-martisi-route-tokyo': '99', 'simit-martisi-route-kyoto': '99', 'simit-martisi-route-osaka': '99', 'simit-martisi-route-sapporo': '99', 'simit-martisi-route-venedik': '99', 'simit-martisi-route-napoli': '99', 'simit-martisi-route-roma': '99', 'simit-martisi-route-cinqueterre': '99', 'simit-martisi-route-iskenderiye': '99', 'simit-martisi-route-kahire': '99', 'simit-martisi-route-luksor': '99', 'simit-martisi-route-asvan': '99', 'simit-martisi-route-rio': '99', 'simit-martisi-route-manaus': '99', 'simit-martisi-route-iguacu': '99', 'simit-martisi-route-salvador': '99', 'simit-martisi-route-newyork': '99', 'simit-martisi-route-neworleans': '99', 'simit-martisi-route-sanfrancisco': '99', 'simit-martisi-route-hawaii': '99', 'simit-martisi-route-paris': '99', 'simit-martisi-route-saintmichel': '99', 'simit-martisi-route-nice': '99', 'simit-martisi-route-londra': '99', 'simit-martisi-route-barselona': '99', 'simit-martisi-route-hamburg': '99',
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
function stopServer(child) {
  if (!child) return;
  try { if (process.platform === 'win32') execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' }); else child.kill(); } catch (e) {}
}

const PHONES = { low: { rate: 10, w: 360, h: 800, dpr: 2, limit: 700 }, mid: { rate: 6, w: 393, h: 873, dpr: 2.75, limit: 400 }, high: { rate: 2.5, w: 393, h: 873, dpr: 2.75, limit: 250 } };
const PH = PHONES[process.env.PHONE || 'mid'] || PHONES.mid;
console.log('phone class: ' + (process.env.PHONE || 'mid'));
const LIMIT = +process.env.LIMIT || PH.limit;
(async () => {
  const server = await startServer();
  const browser = await playwright.chromium.launch({ headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
  let worst = 0;
  try {
    const ctx = await browser.newContext({ viewport: { width: PH.w, height: PH.h }, isMobile: true, hasTouch: true, deviceScaleFactor: PH.dpr });
    await ctx.route(/supabase/, r => r.abort());
    await ctx.addInitScript(seed => {
      window.__jank = []; window.__jl = 'load';
      try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.duration >= 200) window.__jank.push([window.__jl, Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch (e) {}
      if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1');
      localStorage.clear(); for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
    }, SEED);
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +process.env.RATE || PH.rate });
    const g = (f, a) => page.evaluate(f, a);
    const label = l => g(x => { window.__jl = x; }, l);
    await page.goto(URL, { timeout: 120000 }); // the low class loads for longer than the default 30 s
    await page.waitForFunction(() => window.__game && window.__game.state === 'title', null, { timeout: 120000 });
    await page.waitForTimeout(+process.env.IDLE || 3000); // IDLE=15000: give the title warm-up time before the panels open
    const closeAll = async () => { for (const b of await g(close => Object.entries(close).filter(([p]) => !document.getElementById(p).classList.contains('hidden')).map(([, b]) => b), CLOSE)) await g(i => document.getElementById(i).click(), b); if (await g(() => !document.getElementById('wardrobe').classList.contains('hidden'))) await g(() => document.getElementById('closeWardrobe').click()); await page.waitForTimeout(600); };
    await closeAll();
    for (const id of MENU) {
      await label('panel ' + id); await g(i => document.getElementById(i).click(), id); await page.waitForTimeout(1800); await closeAll();
    }
    for (const c of CITIES) {
      await label('map → ' + c);
      await g(() => document.getElementById('cityPick').click()); await page.waitForTimeout(1200);
      await g(id => window.__game.mapTap(id), c); await page.waitForTimeout(600); // tap like a player; the label may sit off screen (the map opens on the selected city's island)
      await page.click('#mapGo', { force: true }).catch(() => {}); await page.waitForTimeout(+process.env.WAIT || 3500);
      const got = await g(() => window.__game.city); if (got !== c) throw new Error(`map did not pick ${c} (flying ${got})`);
      await label('flight ' + c); await g(() => window.__game.startGame()); await page.waitForTimeout(12000);
      await label('over ' + c); await g(() => { document.getElementById('pauseBtn').click(); document.getElementById('quitBtn').click(); }); await page.waitForTimeout(1500);
      await g(() => document.getElementById('homeBtn').click()).catch(() => {}); await page.waitForTimeout(1500);
      await g(() => { const r = document.getElementById('recShow'); if (r && !r.classList.contains('hidden')) r.click(); }); await page.waitForTimeout(800);
      await closeAll();
    }
    const j = await g(() => window.__jank);
    const by = {}; for (const [l, d] of j) (by[l] = by[l] || []).push(d);
    const rows = Object.entries(by).map(([l, ds]) => [l, Math.max(...ds), ds.length]).sort((a, b) => b[1] - a[1]);
    for (const [l, mx, n] of rows) console.log(`${String(mx).padStart(5)} ms  x${n}  ${l}`);
    worst = Math.max(0, ...rows.filter(r => r[0] !== 'load').map(r => r[1])); // load runs behind the loading screen: listed, not judged
  } finally { await browser.close(); stopServer(server); }
  console.log(worst > LIMIT ? `JANK: worst ${worst} ms > ${LIMIT}` : `JANK OK (worst ${worst} ms)`);
  process.exit(worst > LIMIT ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
