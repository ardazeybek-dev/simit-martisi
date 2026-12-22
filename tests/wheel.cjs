// Wheel and costume-set check: the wheel must not pay (return below the cost for both currencies), free and paid spins
// draw from the same table, prizes are saved at spin time, set rows wear the set; every new text exists in all languages.
// Usage: PORT=8777 node tests/wheel.cjs [screenshot-folder]
const fs = require('fs'), path = require('path'), http = require('http'), { spawn } = require('child_process');
const NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let playwright;
for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { playwright = require(p); break; } catch (e) {} }
const ROOT = path.join(__dirname, '..'), JS = path.join(ROOT, 'docs/js'), PORT = +process.env.PORT || 8765, SHOTS = process.argv[2];
const main = fs.readFileSync(path.join(JS, 'main.js'), 'utf8'), fail = [], ok = (c, m) => { console.log((c ? '  ok  ' : 'FAIL  ') + m); if (!c) fail.push(m); };
const WHEEL = eval(main.match(/const WHEEL = (\[\[.*?\]\]);/)[1]), COL = eval(main.match(/WHEEL_COL = (\[.*?\]);/)[1]);
const SIMIT = +main.match(/SPIN_SIMIT = (\d+)/)[1], SELL = +main.match(/SHOP_SELL = \[(\d+)/)[1], POWER = 40;
const sum = WHEEL.reduce((s, w) => s + w[2], 0), again = WHEEL.filter(w => w[0] === 'r').reduce((s, w) => s + w[2] / sum, 0);
const ev = f => WHEEL.reduce((s, [k, v, w]) => s + w / sum * (k === 's' || k === 'r' ? v : k === 'f' ? v * f : k === 'p' ? POWER : 0), 0) / (1 - again);
console.log(`simit spin returns ${(100 * ev(281) / SIMIT).toFixed(1)}% at most, fish spin ${(100 * ev(SELL) / SELL).toFixed(1)}%, at least the cost back: ${WHEEL.filter(([k, v]) => k === 'f' || (k === 's' && v >= SIMIT)).reduce((s, w) => s + w[2], 0).toFixed(1)}%`);
ok(Math.abs(sum - 100) < 1e-9, 'weights add up to 100'); ok(COL.length === WHEEL.length, 'one colour per slice');
ok(ev(281) < SIMIT * 0.92 && ev(SELL) < SELL * 0.92, 'the wheel does not pay');
const texts = ['Üç parçayı birlikte giy, bonusu kazan!', 'Setler', 'Çantana girdi', 'Yarım uçuşun var', 'Uçuşu bitir', 'Göz', 'Surat', 'Boyun', 'Her bölümden bir parça takılır', 'Yerine geçer', 'Uçuşta düğmesine bas, istediğin an kullan', ...[...main.slice(main.indexOf('const SETS = ['), main.indexOf('const SET_PERK')).matchAll(/(?:name|perk): '([^']+)'/g)].map(m => m[1]),
  ...eval(main.match(/const SPIN_WARN = (\[.*?\]);/)[1]).slice(1, -1), ...eval(main.match(/SPIN_WARN_FISH = (\[.*?\]);/)[1])];
for (const f of ['i18n.js', ...fs.readdirSync(path.join(JS, 'lang')).map(x => 'lang/' + x)]) { const t = fs.readFileSync(path.join(JS, f), 'utf8'); for (const s of texts) if (t.split(`"${s}":`).length - 1 + t.split(`'${s}':`).length - 1 < (f === 'i18n.js' ? 3 : 1)) ok(false, `${f}: missing "${s}"`); }

const up = () => new Promise(res => { const r = http.get(`http://localhost:${PORT}/`, x => { x.resume(); res(true); }); r.on('error', () => res(false)); });
(async () => {
  let srv; if (!(await up())) { srv = spawn('python', ['serve.py', String(PORT)], { cwd: ROOT, stdio: 'ignore', windowsHide: true }); for (let i = 0; i < 40 && !(await up()); i++) await new Promise(r => setTimeout(r, 250)); }
  const browser = await playwright.chromium.launch({ headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'tr-TR' });
    await ctx.route(/supabase/, r => r.abort());
    await ctx.addInitScript(() => { localStorage.clear(); for (const [k, v] of Object.entries({ 'simit-martisi-reset-2026-10-31': '1', 'simit-martisi-eco-reset-2026-11-09': '1', 'simit-martisi-tut': 'true', 'simit-martisi-wallet': '1000', 'simit-martisi-look': JSON.stringify({ owned: ['chef', 'mustache', 'durum', 'tray'], on: ['tray'], fresh: [] }) })) localStorage.setItem(k, v); });
    const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    const g = (f, a) => page.evaluate(f, a), ls = k => g(k => JSON.parse(localStorage.getItem('simit-martisi-' + k)), k), click = id => g(i => document.getElementById(i).click(), id);
    await page.goto(`http://localhost:${PORT}/?q=1`); await page.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 60000 }); await page.waitForTimeout(1500);
    await click('dailyBtn'); await click('tabWheel'); await page.waitForTimeout(400);
    const at = i => (WHEEL.slice(0, i).reduce((s, w) => s + w[2], 0) + WHEEL[i][2] / 2) / sum;
    const spin = async (id, i) => { await g(([x, id]) => { const r = Math.random; Math.random = () => { Math.random = r; return x; }; document.getElementById(id).click(); Math.random = r; }, [at(i), id]); }; // one step: a frame in between would use up the number
    const shown = id => g(i => !document.getElementById(i).classList.contains('hidden'), id), idx = k => WHEEL.findIndex(w => w[0] === k);
    const w0 = await g(() => __game.wallet), rv = WHEEL[idx('r')][1];
    await spin('spinFree', idx('r')); ok(await ls('extraspin') === 1 && await g(() => __game.wallet) === w0 + rv, `again slice: extra spin and +${rv} simit saved as soon as the wheel turns`); await g(p => { let real = Math.random; Object.defineProperty(Math, 'random', { configurable: true, get: () => /spinWheel/.test(new Error().stack) ? () => p : real, set: f => { real = f; } }); window.__unfix = () => Object.defineProperty(Math, 'random', { configurable: true, writable: true, value: real }); }, at(idx('p'))); /* only the wheel's own draw is fixed: the scenery behind the title keeps putting the real Math.random back */ await page.waitForTimeout(4600);
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'wheel.png') });
    ok(new RegExp('\\+' + rv).test(await g(() => document.getElementById('wheelNote').textContent)), 'the note shows the simits of the again slice');
    await page.waitForFunction(() => localStorage.getItem('simit-martisi-extraspin') === '0', null, { timeout: 5000 }).catch(() => {}); await g(() => window.__unfix()); // the wheel spins again by itself
    ok(await ls('extraspin') === 0 && (await ls('startpw'))[0] === 'magnet', 'the wheel spun again by itself with the won spin (power-up kept for the next flight)'); await page.waitForTimeout(4800);
    ok(!(await shown('spinFree')), 'no free spin left'); console.log('      note: ' + await g(() => document.getElementById('wheelNote').textContent));
    const w1 = await g(() => __game.wallet); await click('spinSimit'); await spin('spinSimit', WHEEL.findIndex(w => w[1] === 500)); ok(await g(() => __game.wallet) === w1 - SIMIT + 500, 'paid spin: cost taken, 500 paid'); await page.waitForTimeout(4800);
    const note = () => g(() => document.getElementById('wheelNote').textContent);
    await g(() => { __game.setFish(3); }); await click('spinFish'); ok((await note()).startsWith('Simit yerine balık mı? Hadi ama!'), 'first fish spin of the day has its own line: ' + await note());
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'fishwarn.png') });
    await spin('spinFish', 0); await page.waitForTimeout(4800); await click('spinFish'); ok((await note()).startsWith('Yapma!!?'), 'then the general lines go on where they were: ' + await note());
    await click('closeWheel');
    await g(() => __game.openWardrobe()); await page.waitForTimeout(700);
    ok(await g(() => document.querySelector('[data-tab=setler] .badge').textContent) === '!', 'the Sets tab is marked until it is opened'); await g(() => document.querySelector('[data-tab=sapka]').click()); await g(() => document.querySelector('.cos[data-id=chef]').click()); await page.waitForTimeout(500);
    ok(/1|3/.test(await g(() => document.querySelector('.set-link').textContent)), 'a piece names its set'); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'piece.png') });
    await g(() => document.querySelector('.set-link').click()); ok(await g(() => !!document.querySelector('.set-tip') && document.querySelector('[data-tab=setler] .badge').classList.contains('hidden')), 'the set line opens the Sets tab'); await page.waitForTimeout(400);
    await g(() => document.querySelector('[data-set=tray]').click()); ok((await g(() => __game.look.on)).join() === 'tray', 'incomplete set: preview only'); await page.waitForTimeout(300);
    await g(() => document.querySelector('[data-set=chef]').click()); await page.waitForTimeout(500);
    ok((await g(() => __game.look.on)).sort().join() === 'chef,durum,mustache', 'complete set: worn with one tap'); ok(/30/.test(await g(() => document.getElementById('wardSet').textContent)), 'the strip shows the bonus of this set');
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'sets.png') });
    await click('closeWardrobe'); await g(() => localStorage.setItem('simit-martisi-startpw', '["magnet","double","magnet"]')); await page.waitForTimeout(500); await g(() => __game.startGame()); await page.waitForTimeout(300);
    const bag = () => g(() => [...document.querySelectorAll('#bag button')].map(b => b.dataset.k + b.querySelector('b').textContent).join()), press = k => page.locator(`#bag [data-k=${k}]`).dispatchEvent('pointerdown');
    ok(await g(() => !(__game.powers.magnet > 0)) && await bag() === 'magnet2,double1', 'nothing is spent at take-off, the bag shows every won power: ' + await bag());
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'bag.png') });
    await press('magnet'); ok(await g(() => __game.powers.magnet) > 0 && (await ls('startpw')).join() === 'double,magnet' && await bag() === 'double1', 'the magnet starts on one tap, its button leaves the screen, the rest is kept: ' + await bag());
    await g(() => __game.power('double')); const d0 = await g(() => __game.powers.double); await press('double');
    ok((await ls('startpw')).join() === 'magnet' && await g(() => __game.powers.double) > d0 + 1 && await bag() === '', 'a power that is already on gets longer (one tap is never lost)');
    await g(() => __game.startGame()); await page.waitForTimeout(300); ok(await bag() === 'magnet1', 'the kept magnet is back on the next flight: ' + await bag());
    ok(!errs.length, 'no page errors ' + errs.join(' | '));
  } finally { await browser.close(); if (srv) srv.kill(); }
  console.log(fail.length ? `WHEEL FAIL (${fail.length})` : 'WHEEL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
