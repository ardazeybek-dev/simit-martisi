// Unfinished flight: pause → main menu, or the page reloading, keeps the flight; Continue goes on from the same place, nothing is
// counted twice, a crash or a new flight drops it. Usage: PORT=8777 node tests/resume.cjs [screenshot.png] (serve.py running)
const path = require('path'), NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const PORT = +process.env.PORT || 8777, fails = [], ok = (c, m) => { console.log((c ? '  ok  ' : 'FAIL  ') + m); if (!c) fails.push(m); };
(async () => {
  const b = await pw.chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, locale: 'tr-TR' }); await ctx.route(/supabase/, r => r.abort());
  await ctx.addInitScript(() => { if (sessionStorage.s) return; sessionStorage.s = 1; localStorage.clear(); for (const [k, v] of Object.entries({ 'simit-martisi-reset-2026-10-31': '1', 'simit-martisi-eco-reset-2026-11-09': '1', 'simit-martisi-tut': 'true', 'simit-martisi-daily-auto': '"x"' })) localStorage.setItem(k, v); });
  const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
  const g = (f, a) => page.evaluate(f, a), click = id => g(i => document.getElementById(i).click(), id), ready = () => page.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 60000 });
  const st = () => g(() => ({ state: __game.state, dist: Math.round(__game.dist), score: __game.score, simits: Math.floor(__game.simits), wallet: __game.wallet, runs: (JSON.parse(localStorage.getItem('simit-martisi-ach') || '{}').st || {}).runs || 0 }));
  const shut = () => g(() => ['dailyPanel', 'profilePanel'].forEach(i => document.getElementById(i).classList.add('hidden')));
  const saved = () => g(() => JSON.parse(localStorage.getItem('simit-martisi-flight')));
  await page.goto(`http://localhost:${PORT}/?q=0`); await ready();
  await g(() => { __game.startGame(); __game.setGod(true); __game.addPoints(5000); }); await page.waitForTimeout(6000);
  await g(() => __game.pause()); const a = await st(); await click('quitBtn'); await page.waitForTimeout(1200);
  const t1 = await st(); ok(t1.state === 'title' && Math.abs((await saved()).dist - a.dist) < 2, `pause → main menu keeps the flight (${a.dist} m, ${a.score})`);
  await shut(); await click('playBtn'); await page.waitForTimeout(300); ok(await g(() => !document.getElementById('flightPanel').classList.contains('hidden')), 'Play asks: ' + await g(() => document.getElementById('flightInfo').textContent));
  if (process.argv[2]) await page.screenshot({ path: process.argv[2] });
  await click('flightGo'); await page.waitForTimeout(200); const c = await st(); ok(c.state === 'countdown' && Math.abs(c.dist - a.dist) < 3 && Math.abs(c.score - a.score) < 5 && c.simits === a.simits, `continues from the same place: ${JSON.stringify(c)}`);
  { const cd = await g(() => new Promise(res => { const t0 = performance.now(), seen = new Set(), el = document.getElementById('countdown'), f = () => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); if (s.display !== 'none' && r.width > 0 && el.textContent) seen.add(el.textContent); if (__game.state === 'countdown') requestAnimationFrame(f); else res({ seen: [...seen].join('-'), ms: Math.round(performance.now() - t0) }); }; f(); })); ok(cd.seen === '3-2-1' && cd.ms > 1800, `3-2-1 is on screen: ${JSON.stringify(cd)}`); }
  await g(() => __game.setGod(true)); await page.waitForTimeout(6000); const d = await st(); ok(d.state === 'play' && d.dist > a.dist + 20, `flies on (${d.dist} m)`);
  await g(() => __game.pause()); const e = await st(); await page.reload(); await ready(); await page.waitForTimeout(500);
  ok(Math.abs((await saved()).dist - e.dist) < 3, 'a reload (phone closed, update) keeps the flight'); await shut();
  await click('playBtn'); await click('flightGo'); await page.waitForTimeout(300); const f = await st(); ok(Math.abs(f.score - e.score) < 5 && Math.abs(f.dist - e.dist) < 3, `back after the reload: ${JSON.stringify(f)}`);
  await g(() => { __game.pause(); }); await click('quitBtn'); await page.waitForTimeout(800); const w0 = (await st()).wallet; await shut(); await click('playBtn'); await click('flightEnd'); await page.waitForTimeout(1500); const h = await st();
  ok(h.state === 'over' && !(await saved()) && h.runs === 1, `End the flight opens the game over card, counted as one flight: ${JSON.stringify(h)}`); ok(h.wallet - w0 <= (w0 + 60) , `wallet ${w0} → ${h.wallet} (only the record bonus)`);
  await page.waitForTimeout(1000); await g(() => { __game.startGame(); }); ok(!(await saved()), 'a new flight starts clean'); ok((await st()).dist < 20, 'from 0 m');
  ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); console.log(fails.length ? `RESUME FAIL (${fails.length})` : 'RESUME OK'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
