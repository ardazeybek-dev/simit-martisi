// Smoke test: opens the game on a phone-sized window, opens and closes every menu panel,
// flies ~20 s in each city on autopilot and fails on any page error or console error.
// Usage: node tests/smoke.cjs   (uses serve.py on port 8765; starts it if nothing is listening)
'use strict';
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
// every game script must be in the offline cache list (sw.js), or the app breaks offline on the first start after an update
// every sound the game plays must exist in audio.js (a wrong name throws only when that piece is flown); `sfx.x && sfx.x()` is allowed to be missing
{ const fs = require('fs'), js = path.join(__dirname, '../docs/js'), src = fs.readdirSync(js).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(js, f), 'utf8')).join('\n'), audio = fs.readFileSync(path.join(js, 'audio.js'), 'utf8').split('export const sfx = {')[1], used = new Set([...src.matchAll(/(?<!&& )\bsfx\.(\w+)\(/g)].map(m => m[1])), miss = [...used].filter(n => !new RegExp(`^\\s+${n}\\s*[(:]`, 'm').test(audio)); if (miss.length) { console.error('SMOKE FAILED\nno such sound: ' + miss.join(', ')); process.exit(1); } }
{ const fs = require('fs'), docs = path.join(__dirname, '../docs'), sw = fs.readFileSync(path.join(docs, 'sw.js'), 'utf8'), miss = fs.readdirSync(path.join(docs, 'js')).filter(f => f.endsWith('.js') && !sw.includes(`'js/${f}'`)); if (miss.length) { console.error('SMOKE FAILED\nnot in sw.js cache list: ' + miss.join(', ')); process.exit(1); } }

const PORT = +process.env.PORT || 8765; // 8765 busy? PORT=8777 node tests/smoke.cjs
const URL = `http://localhost:${PORT}/?q=0&net=1`; // net=1: online parts on (requests to the server are blocked below)
const ROOT = path.join(__dirname, '..');
const MENU = ['settingsBtn', 'shopBtn', 'wardrobeBtn', 'missionsBtn', 'dailyBtn', 'achBtn', 'boardBtn', 'upsBtn', 'modeBtn'];
const CLOSE = { shopPanel: 'closeShop', roadPanel: 'closeRoad', missionsPanel: 'closeMissions', achPanel: 'closeAch', upPanel: 'closeUps', boardPanel: 'closeBoard', profilePanel: 'skipName', dailyPanel: 'closeWheel', dayRunPanel: 'closeDayRun', settings: 'closeSettings' };
const CITIES = process.env.CITIES ? process.env.CITIES.split(',') : ['istanbul', 'izmir', 'antalya', 'mugla', 'canakkale', 'trabzon', 'samsun', 'rize', 'mersin', 'tokyo', 'kyoto', 'osaka', 'sapporo', 'venedik', 'napoli', 'roma', 'cinqueterre', 'iskenderiye', 'kahire', 'luksor', 'asvan', 'rio', 'manaus', 'iguacu', 'salvador', 'newyork', 'neworleans', 'sanfrancisco', 'hawaii', 'paris', 'saintmichel', 'nice', 'londra', 'barselona', 'hamburg']; // CITIES=paris,nice: only these (split a long run over two ports)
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
  'simit-martisi-route-mersin': '99', 'simit-martisi-route-tokyo': '99', 'simit-martisi-route-kyoto': '99', 'simit-martisi-route-osaka': '99', 'simit-martisi-route-sapporo': '99', 'simit-martisi-route-venedik': '99', 'simit-martisi-route-napoli': '99', 'simit-martisi-route-roma': '99', 'simit-martisi-route-cinqueterre': '99', 'simit-martisi-route-iskenderiye': '99', 'simit-martisi-route-kahire': '99', 'simit-martisi-route-luksor': '99', 'simit-martisi-route-asvan': '99', 'simit-martisi-route-rio': '99', 'simit-martisi-route-manaus': '99', 'simit-martisi-route-iguacu': '99', 'simit-martisi-route-salvador': '99', 'simit-martisi-route-newyork': '99', 'simit-martisi-route-neworleans': '99', 'simit-martisi-route-sanfrancisco': '99', 'simit-martisi-route-hawaii': '99', 'simit-martisi-route-paris': '99', 'simit-martisi-route-saintmichel': '99', 'simit-martisi-route-nice': '99', 'simit-martisi-route-londra': '99', 'simit-martisi-route-barselona': '99', 'simit-martisi-route-hamburg': '99',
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

async function main() {
  const errors = [];
  const server = await startServer();
  const browser = await playwright.chromium.launch({ headless: true, args: ['--mute-audio', ...(process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']), '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] }); // pencere açmaz, ses çıkarmaz; gerçek ekran kartıyla tam hız
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await ctx.route(/supabase/, r => r.abort());
    await ctx.addInitScript(seed => {
      if (sessionStorage.getItem('smoke-seeded')) return;
      sessionStorage.setItem('smoke-seeded', '1');
      localStorage.clear();
      for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
    }, SEED);
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push('pageerror: ' + (e.stack || e.message)));
    page.on('console', m => {
      if (m.type() !== 'error') return;
      const loc = (m.location() && m.location().url) || '';
      if (/supabase/.test(loc) || /supabase/.test(m.text())) return; // blocked on purpose
      if (/net::ERR_FAILED/.test(m.text()) && /supabase|^$/.test(loc)) return;
      errors.push('console.error: ' + m.text() + (loc ? ` (${loc})` : ''));
    });
    page.on('requestfailed', r => { if (!/supabase/.test(r.url())) errors.push('request failed: ' + r.url()); });

    const step = s => console.log('- ' + s);
    const check = (ok, msg) => { if (!ok) throw new Error(msg); };
    const g = (expr, arg) => page.evaluate(expr, arg);
    // a panel's close link can be hidden (the daily reward before claiming): then close it the way a backdrop tap does
    const press = async id => { const b = page.locator('#' + id); if (await b.isVisible()) await b.click(); else await g(i => document.getElementById(i).click(), id); };

    await page.goto(URL);
    await page.waitForFunction(() => window.__game && window.__game.state === 'title', null, { timeout: 60000 });
    step('title screen loaded');
    await page.waitForTimeout(1200);
    // a nameless player is asked for a name once per session on the title; after that it must not pop up again
    step('name asked on launch: ' + (await g(() => !document.getElementById('profilePanel').classList.contains('hidden'))));
    // the daily reward may open by itself on the first visit of the day: close whatever is open
    for (const b of await g(close => Object.entries(close).filter(([p]) => !document.getElementById(p).classList.contains('hidden')).map(([, b]) => b), CLOSE)) await press(b);

    // menu buttons: open, check a panel opened, close it
    for (const id of MENU) {
      await page.click('#' + id);
      await page.waitForFunction(() => window.__game.busy, null, { timeout: 5000 }).catch(() => { throw new Error(id + ' opened nothing'); });
      const open = await g(close => !document.getElementById('wardrobe').classList.contains('hidden') ? 'closeWardrobe' : Object.entries(close).filter(([p]) => !document.getElementById(p).classList.contains('hidden')).map(([, b]) => b)[0], CLOSE);
      check(open, id + ': no open panel found');
      await press(open);
      await page.waitForFunction(() => !window.__game.busy, null, { timeout: 5000 }).catch(() => { throw new Error(id + ' did not close'); });
      step(`${id} opened and closed`);
    }

    // world map: open from the city button, pick a city by its name tag, close
    await page.click('#cityPick');
    await page.waitForFunction(() => window.__game.mapView.on, null, { timeout: 5000 }).catch(() => { throw new Error('map did not open'); });
    await page.waitForTimeout(600);
    await page.click('.map-lbl[data-pick="izmir"]', { force: true });
    check(await g(() => document.getElementById('mapCity').textContent.startsWith('İzmir')), 'map: İzmir not selected');
    await page.click('#mapGo', { force: true }); // the button pulses: never "stable" for Playwright
    check(await g(() => !window.__game.mapView.on && !document.getElementById('title').classList.contains('hidden') && window.__game.state === 'title'), 'map: Select did not close to the title');
    step('world map opened, city picked, Select closed it to the title');

    for (const city of CITIES) {
      await g(c => window.__game.setCity(c), city);
      await g(() => window.__game.startGame());
      await page.waitForFunction(() => window.__game.state === 'play', null, { timeout: 15000 }).catch(() => { throw new Error(city + ': flight did not start'); });
      await g(() => { window.__game.setGod(true); window.__smokeAp = setInterval(() => window.__game.autopilot(), 50); });
      await page.waitForTimeout(FLY_MS);
      const s = await g(() => ({ state: window.__game.state, dist: window.__game.dist }));
      await g(() => { clearInterval(window.__smokeAp); window.__game.setGod(false); });
      check(s.state === 'play', `${city}: state is ${s.state} after flying`);
      check(s.dist > 0, `${city}: dist is ${s.dist}`);
      // passing ships (decor movers) keep to their outer lanes: none may sail down the gull's lane
      const mv = await g(() => { const G = window.__game; G.genTo(G.z - 3000); for (let d = 6000; !G.movers.length && d <= 15000; d += 3000) G.genTo(G.z - d); return G.movers; }); // 1500 m'de gemi çıkmaması nadir rastlantı: birkaç kez daha ileri bak
      check(mv.length > 0 && mv.every(m => Math.abs(m.x) > 30), `${city}: passing ship inside the play lane (movers ${JSON.stringify(mv.slice(0, 4))})`);
      // crash() is ignored while a shield or the invulnerable window is on: keep calling it until the flight ends
      await g(() => { window.__smokeCr = setInterval(() => { if (window.__game.state === 'play') window.__game.crash(); }, 300); });
      await page.waitForFunction(() => window.__game.state === 'over', null, { timeout: 15000 }).catch(async () => { const st = await g(() => [window.__game.state, window.__game.dist]).catch(() => '?'); throw new Error(city + ': crash did not end the flight, state ' + JSON.stringify(st)); });
      await g(() => clearInterval(window.__smokeCr));
      check(await g(() => document.getElementById('recShow').classList.contains('hidden')), `${city}: record screen came before the game-over card (it must wait for the flight to really end)`);
      // the card ignores taps for a moment, counted in frames, so a slow machine needs a second tap;
      // a new best then shows the record scene, which is tapped away as well
      for (let t = Date.now(), seen = false; await g(() => window.__game.state !== 'title');) {
        if (Date.now() - t > 20000) throw new Error(city + ': Main menu did not reach the title screen');
        if (await g(() => !document.getElementById('recShow').classList.contains('hidden'))) {
          await page.waitForTimeout(900); await page.click('#recShow', { timeout: 2000 }).catch(() => {});
          if (!seen) step(`${city}: Main menu -> record screen -> tap`);
          seen = true;
        } else if (await g(() => !document.getElementById('over').classList.contains('hidden'))) await page.click('#homeBtn', { timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(100);
      }
      await g(() => window.__game.showTitle());
      await page.waitForTimeout(1200); // anything that pops up on the title by itself does so within a second
      const prof = await g(() => !document.getElementById('profilePanel').classList.contains('hidden'));
      check(!prof, `${city}: profile panel opened by itself on the title screen`);
      step(`${city}: flew ${Math.round(s.dist)} m, crashed, back on title`);
    }

    // the profile still opens from Settings and saves the name
    await g(() => document.getElementById('dailyPanel').classList.add('hidden')); // the daily reward opens by itself after the first flight of the day
    await page.click('#settingsBtn');
    await page.click('#profileBtn');
    check(await page.locator('#profilePanel').isVisible(), 'Settings → Profile did not open the profile panel');
    await page.fill('#nameInput', 'Smoke Test');
    await page.click('#saveName');
    await page.waitForFunction(() => document.getElementById('profilePanel').classList.contains('hidden') && document.getElementById('profileName').textContent === 'Smoke Test', null, { timeout: 5000 })
      .catch(() => { throw new Error('profile name was not saved'); });
    step('Settings → Profile opened and saved the name');
  } catch (e) {
    errors.push(e.message);
  } finally {
    await browser.close().catch(() => {});
    stopServer(server);
  }
  if (errors.length) { console.error('SMOKE FAILED\n' + errors.join('\n')); process.exit(1); }
  console.log('SMOKE OK');
}

main().catch(e => { console.error('SMOKE FAILED\n' + (e.stack || e.message)); process.exit(1); });
