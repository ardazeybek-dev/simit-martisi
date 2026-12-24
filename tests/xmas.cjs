// Holiday gifts check (24 December - 6 January): boxes replace simits on the way, at most 5 a day, 15 give the hat, the hat is never for sale,
// a new day opens 5 more, nothing shows outside the season, a damaged save does not break it. Needs a running server.
// Usage: PORT=8791 node tests/xmas.cjs [folder for pictures]   (PART=1|2 runs one half)
const path = require('path'), NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const OUT = process.argv[2], PORT = process.env.PORT || 8765, PART = process.env.PART || ''; let bad = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) bad++; };
(async () => {
  const b = await pw.chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const open = async (date, xmas, o = {}) => {
    const ctx = await b.newContext({ viewport: { width: o.w || 393, height: o.h || 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: OUT ? 2 : 1 }), errs = []; await ctx.route(/supabase/, r => r.abort());
    await ctx.addInitScript(([date, xmas, look, lang]) => {
      const off = new Date(date).getTime() - Date.now(), D = Date; window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } };
      if (sessionStorage.s) return; sessionStorage.s = 1; localStorage.clear();
      const S = { 'reset-2026-10-31': '1', 'eco-reset-2026-11-09': '1', tut: 'true', 'daily-auto': JSON.stringify(`${new Date().getFullYear()}-${new Date().getMonth() + 1}-${new Date().getDate()}`), settings: JSON.stringify({ lang }), look: JSON.stringify(look) };
      if (xmas !== null) S.xmas = JSON.stringify(xmas);
      for (const [k, v] of Object.entries(S)) localStorage.setItem('simit-martisi-' + k, v);
    }, [date, xmas, o.look || { owned: [], on: [], fresh: [] }, o.lang || 'tr']);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://localhost:${PORT}/?weather=clear&q=0&city=istanbul`); await p.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 60000 }); await p.waitForTimeout(900);
    return { p, errs, pill: () => p.evaluate(() => { const e = document.getElementById('xmasPill'); return e.offsetParent ? e.textContent : ''; }), save: k => p.evaluate(k => JSON.parse(localStorage.getItem('simit-martisi-' + k)), k), shot: n => OUT ? p.screenshot({ path: path.join(OUT, n + '.png') }) : 0, close: () => ctx.close() };
  };
  // flies on autopilot straight at every box, until want boxes are taken or max metres
  const fly = async (q, want, max, shotAt) => {
    await q.p.evaluate(() => { __game.startGame(); __game.setGod(true); window.__seen = new Set(); setInterval(() => { if (__game.state !== 'play') return; const n = __game.xmas.boxes.find(x => x.ahead > -1 && x.ahead < 45); __game.autopilot(); if (n) __game.setTx(n.x); }, 30); });
    for (let i = 0, s = 0; i < 260; i++) { await q.p.waitForTimeout(200); const r = await q.p.evaluate(() => ({ d: __game.dist, x: __game.xmas })); if (shotAt && !s && r.x.boxes.some(k => k.ahead > 6 && k.ahead < 20)) { s = 1; await q.shot(shotAt); } if (r.x.n >= want || r.d > max) return r; }
    return q.p.evaluate(() => ({ d: __game.dist, x: __game.xmas }));
  };
  if (PART !== '2') {
    let q = await open('2026-12-24T12:00', null); ok(/0\/15/.test(await q.pill()), `24 December, menu line: ${await q.pill()}`); await q.shot('menu');
    ok(!q.errs.length, 'no page errors ' + q.errs.join('|')); await q.close();
    q = await open('2026-12-24T12:00', { s: 2026, day: '2026-12-24', n: 3, all: 3 }); // two boxes left today
    const w0 = +(await q.save('wallet')) || 0, r = await fly(q, 5, 900, 'flight'); ok(r.x.n === 5 && r.x.all === 5, `the last two boxes of the day in one flight (${r.x.n} by ${Math.round(r.d)} m)`);
    ok(+(await q.save('wallet')) - w0 >= 20, 'each box pays 10 simits'); await q.p.waitForTimeout(12000); const z = await q.p.evaluate(() => __game.xmas); ok(z.n === 5 && !z.boxes.length && !z.left, 'no sixth box on the same day'); await q.p.evaluate(() => __game.crash()); await q.p.waitForTimeout(3500); const e = await q.p.evaluate(() => { const x = document.getElementById('overEarn'); return { t: x.innerText, wide: x.scrollWidth > x.clientWidth + 1 }; }); await q.shot('over'); ok(/5\/15/.test(e.t) && !e.wide, 'game over card: ' + JSON.stringify(e.t)); ok(!q.errs.length, 'no page errors ' + q.errs.join('|')); await q.close();
    q = await open('2026-12-24T20:00', { s: 2026, day: '2026-12-24', n: 5, all: 5 }); ok(/5\/15.*Yarın 5 yeni/.test(await q.pill()), `day full: ${await q.pill()}`); await q.close();
  }
  if (PART !== '1') {
    let q = await open('2027-01-02T12:00', { s: 2026, day: '2027-01-01', n: 5, all: 14 }); ok(/14\/15/.test(await q.pill()), `new day, new year, same season: ${await q.pill()}`);
    await q.p.evaluate(() => document.getElementById('xmasPill').click()); await q.p.waitForTimeout(1500); const t = await q.p.evaluate(() => ({ act: document.getElementById('cosAct').textContent, note: document.getElementById('wardNote').textContent, tile: document.querySelector('[data-id=noelbaba] small').textContent })); await q.shot('wardrobe');
    ok(/14\/15/.test(t.act) && /günde 5, toplam 15/.test(t.note) && /14\/15/.test(t.tile), 'wardrobe: ' + JSON.stringify(t));
    await q.p.evaluate(() => document.getElementById('cosAct').click()); ok(!((await q.save('look')) || {}).owned?.includes('noelbaba'), 'the button never sells the hat');
    await q.p.reload(); await q.p.waitForFunction(() => window.__game && __game.state === 'title'); await q.p.waitForTimeout(500); await fly(q, 1, 900);
    const l = await q.save('look'); ok(l.owned.includes('noelbaba') && l.fresh.includes('noelbaba'), 'the 15th box gives the hat'); ok(!q.errs.length, 'no page errors ' + q.errs.join('|')); await q.close();
    for (const [d, on] of [['2026-12-23T23:58', 0], ['2027-01-06T23:50', 1], ['2027-01-07T00:01', 0], ['2027-12-25T10:00', 1]]) { q = await open(d, { s: 2026, day: '2026-12-30', n: 2, all: 7 }); const s = await q.pill(); ok(!!s === !!on && (!on || s.includes(d.startsWith('2027-12') ? '0/15' : '7/15')), `${d}: ${s || 'nothing shown'}`); await q.close(); }
    q = await open('2026-12-25T12:00', 'junk'); ok(/0\/15/.test(await q.pill()) && !q.errs.length, 'damaged save: ' + await q.pill()); await q.close();
    q = await open('2026-12-25T12:00', null, { look: { owned: ['noelbaba'], on: ['noelbaba'], fresh: [] }, w: 360, h: 640 }); ok(!(await q.pill()), 'hat owned and seen: menu line gone'); await q.shot('worn'); await q.close();
  }
  await b.close(); console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
