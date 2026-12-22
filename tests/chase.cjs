// Leaderboard players in flight: the gull with a name tag comes closer as your score nears that player's score and is passed only after it.
// Usage: PORT=8791 node tests/chase.cjs (serve.py running). SHOTS=<folder> saves pictures, CITY=<id> picks the city.
const path = require('path'), NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const PORT = +process.env.PORT || 8778, CITY = process.env.CITY || 'istanbul', SHOTS = process.env.SHOTS, fails = [], ok = (c, m) => { console.log((c ? '  ok  ' : 'FAIL  ') + m); if (!c) fails.push(m); };
const NAMES = ['Deniz', 'Çılgın Martı 🐦', 'Uzun İsimli Oyun', 'WWWWWWWWWWWWWWWW', 'Işıl', 'Kaptan', 'Ali', 'Şule 34'];
(async () => {
  const b = await pw.chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, locale: 'tr-TR' }); await ctx.route(/supabase/, r => r.abort());
  await ctx.addInitScript(() => { if (sessionStorage.s) return; sessionStorage.s = 1; for (const k of ['simit-martisi-reset-2026-10-31', 'simit-martisi-eco-reset-2026-11-09']) localStorage[k] = '1'; localStorage['simit-martisi-tut'] = 'true'; for (const c of ['istanbul', 'izmir', 'antalya', 'trabzon', 'canakkale', 'mugla', 'rize', 'asvan', 'cinqueterre', 'iskenderiye', 'kahire', 'kyoto', 'luksor', 'mersin', 'napoli', 'osaka', 'roma', 'sapporo', 'tokyo', 'venedik']) localStorage['simit-martisi-route-' + c] = '99'; localStorage['simit-martisi-daily-auto'] = '"x"'; });
  const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
  const g = (f, a) => page.evaluate(f, a), ready = () => page.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 60000 });
  await page.goto(`http://localhost:${PORT}/?q=2&city=${CITY}`); await ready();
  await g(names => {
    const top = []; for (let i = 0; i < 160; i++) top.push({ rank: i + 1, name: names[i % names.length].slice(0, 13) + i, score: Math.round(200 * Math.pow(1.045, 159 - i)), me: false });
    __game.setBoard({ top: [...top, { rank: 200, name: 'BEN', score: 700, me: true }], wk: { on: true, top: [{ rank: 1, name: top[100].name, score: 1234, me: false }] } });
  }, NAMES);
  // offline copy: weekly score wins over the all-time one, own row and duplicates are left out, sorted
  const list = await g(() => JSON.parse(localStorage['simit-martisi-chase'])), dup = list.filter(e => e[1] === 1234);
  ok(list.length === 160 && dup.length === 1 && !list.some(e => e[0] === 'BEN'), `list kept on the device: ${list.length} players, no own row, no duplicates`);
  ok(list.every((e, i) => !i || e[1] >= list[i - 1][1]), 'list sorted by score');
  await page.reload(); await ready(); // no network: the kept list is used
  await g(() => { __game.startGame(); __game.setGod(true); window.__log = []; let cur = null;
    setInterval(() => { __game.autopilot(); const c = __game.chase, s = +document.getElementById('score').textContent.replace(/\D/g, '');
      if (!c) { cur = null; return; }
      if (!cur || cur.name !== c.name) { cur = { name: c.name, score: c.score, s0: s, passAt: null, max: 0 }; __log.push(cur); }
      cur.max = Math.max(cur.max, c.ahead); if (c.passed && cur.passAt === null) cur.passAt = s; }, 40); });
  ok(await g(() => __game.state === 'play'), `${CITY}: flight started (a locked city does not start)`);
  let n = 0; const t0 = Date.now();
  while (Date.now() - t0 < 48000) { await page.waitForTimeout(400); const c = await g(() => __game.chase); if (SHOTS && c && c.seen && n < 8 && (n % 4 === 0 ? c.ahead > 55 : n % 4 === 1 ? c.ahead < 50 : n % 4 === 2 ? c.ahead < 25 : c.ahead < 10)) await page.screenshot({ path: path.join(SHOTS, `chase-${CITY}-${n++}.png`) }); }
  // pause: the gull waits where it is
  const up = await page.waitForFunction(() => __game.chase && !__game.chase.passed, null, { timeout: 40000 }).catch(() => null);
  if (up) { await g(() => __game.pause()); await page.waitForTimeout(100); const a = await g(() => __game.chase && __game.chase.ahead); await page.waitForTimeout(1500); const z = await g(() => __game.chase && __game.chase.ahead); ok(a !== null && a === z, `pause: stays in place (${a} -> ${z})`); await page.click('#resumeBtn'); await page.waitForFunction(() => __game.state === 'play', null, { timeout: 10000 }); }
  else ok(false, 'pause: no player came up to test with');
  const log = await g(() => __log); console.log(JSON.stringify(log));
  const done = log.filter(l => l.passAt !== null);
  ok(log.length >= 2 && done.length >= 1, `${log.length} players came up, ${done.length} passed`);
  ok(log.length <= 6, 'not crowded: at most 6 in the whole flight');
  ok(done.every(l => l.passAt >= l.score), 'passed only after their score was beaten');
  ok(log.every(l => l.s0 < l.score), 'each one starts ahead of the score');
  await g(() => __game.setGod(false)); await page.waitForFunction(() => { if (__game.state === 'play') __game.crash(); return __game.state === 'over'; }, null, { timeout: 15000, polling: 200 });
  await page.waitForTimeout(900); await page.click('#homeBtn'); await page.waitForTimeout(1500); if (await g(() => !document.getElementById('recShow').classList.contains('hidden'))) await page.click('#recShow');
  await page.waitForFunction(() => __game.state === 'title', null, { timeout: 5000 }); await page.waitForTimeout(300);
  ok(await g(() => __game.chase === null), 'gone on the menu');
  ok(!errs.length, `no page errors ${errs.slice(0, 3).join(' | ')}`);
  await b.close(); console.log(fails.length ? `CHASE FAILED (${fails.length})` : 'CHASE OK'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
