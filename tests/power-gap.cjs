// Power-up spacing: flies the real game on a fast fake clock, catches every bubble and times the pause between one power ending and the next bubble.
// Fails when a bubble is reached while a power still runs, or less than ~1 s after it ended.
// Usage: node tests/power-gap.cjs   (PORT=8777 RUNS=3 KM=14 CITIES=istanbul,izmir UPS=0,6)
'use strict';
const path = require('path'), http = require('http'), { spawn, execSync } = require('child_process');
const NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const PORT = +process.env.PORT || 8777, RUNS = +process.env.RUNS || 3, KM = +process.env.KM || 14;
const CITIES = (process.env.CITIES || 'istanbul,izmir').split(','), UPS = (process.env.UPS || '0,6').split(',').map(Number);
const up = () => new Promise(res => { http.get(`http://localhost:${PORT}/`, r => { r.resume(); res(true); }).on('error', () => res(false)); });
const ALL = require('fs').readFileSync(path.join(__dirname, 'pool.cjs'), 'utf8').match(/const ALL = '([^']+)'/)[1].split(','); // every city open
const med = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : NaN;
(async () => {
  let srv = null, bad = 0;
  if (!(await up())) { srv = spawn('python', ['serve.py', String(PORT)], { cwd: path.join(__dirname, '..'), stdio: 'ignore', windowsHide: true }); for (let i = 0; i < 50 && !(await up()); i++) await new Promise(r => setTimeout(r, 200)); }
  const br = await pw.chromium.launch({ headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    for (const city of CITIES) for (const lv of UPS) {
      const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      await ctx.route(/supabase/, r => r.abort());
      await ctx.addInitScript(([all, lv]) => {
        for (const k of ['simit-martisi-reset-2026-10-31', 'simit-martisi-eco-reset-2026-11-09']) localStorage.setItem(k, '1');
        localStorage.setItem('simit-martisi-tut', 'true'); localStorage.setItem('simit-martisi-route', '99'); for (const c of all) localStorage.setItem('simit-martisi-route-' + c, '99'); localStorage.setItem('simit-martisi-daily-auto', '"x"');
        window.__lv = lv;
        const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); let off = 0; window.__q = null;
        performance.now = () => now() + off; window.__skip = ms => (off += ms);
        window.requestAnimationFrame = f => { if (window.__q) { window.__q.push(f); return 0; } return raf(f); };
      }, [ALL, lv]);
      const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
      await page.goto(`http://localhost:${PORT}/?q=0&weather=clear&city=${city}`);
      await page.waitForFunction(() => window.__game && window.__game.state === 'title', null, { timeout: 60000 });
      const all = [];
      for (let r = 0; r < RUNS; r++) {
        await page.evaluate(c => { const G = window.__game; G.setCity(c); G.startGame(); G.setGod(true); }, city);
        await page.waitForFunction(() => window.__game.state === 'play', null, { timeout: 15000 });
        await page.evaluate(lv => { const G = window.__game; window.__o = { t: 0, end: null, was: {}, got: [], on: 0, tot: 0 }; window.__r = G.renderer.render; G.renderer.render = () => {}; window.__q = []; if (G.setUps) G.setUps(lv); }, lv);
        for (let done = false, i = 0; !done && i < 400; i++) done = await page.evaluate(km => {
          const G = window.__game, o = window.__o;
          for (let i = 0; i < 400 && G.state === 'play' && G.dist < km * 1000; i++) {
            const q = window.__q; window.__q = []; window.__skip(33); G.setFull(1);
            const n = G.pwAll.filter(p => p.ahead > -2 && p.ahead < 45).sort((a, b) => a.ahead - b.ahead)[0]; if (n) G.setTx(n.x);
            for (const f of q) f(performance.now());
            o.t += 0.033; const p = G.powers, any = Object.values(p).some(v => v > 0);
            for (const k in p) if (p[k] > (o.was[k] || 0) + 0.5) o.got.push({ m: Math.round(G.dist), kind: k, dur: +p[k].toFixed(1), gap: Object.values(o.was).some(v => v > 0) ? -1 : o.end === null ? null : +(o.t - o.end).toFixed(1) });
            if (!any && Object.values(o.was).some(v => v > 0)) o.end = o.t;
            o.was = p; (o.seg ||= {}); const s = o.seg[G.dist < 4000 ? 'early' : 'late'] ||= [0, 0]; s[1]++; if (any) s[0]++;
          }
          return G.state !== 'play' || G.dist >= km * 1000;
        }, KM);
        all.push(await page.evaluate(() => { const G = window.__game, q = window.__q; window.__q = null; G.renderer.render = window.__r; for (const f of q) requestAnimationFrame(f); G.setGod(false); const d = G.dist, s = G.state; G.showTitle(); return { d, s, ...window.__o }; }));
        await page.waitForTimeout(400);
      }
      for (const part of ['early', 'late']) {
        const g = all.flatMap(o => o.got.filter(x => (x.m < 4000) === (part === 'early'))), gaps = g.map(x => x.gap).filter(x => x !== null), free = gaps.filter(x => x >= 0), close = gaps.filter(x => x < 0.9).length;
        const on = all.reduce((a, o) => a + (o.seg[part]?.[0] || 0), 0), tot = all.reduce((a, o) => a + (o.seg[part]?.[1] || 0), 0);
        bad += close;
        console.log(`${city} upgrade ${lv} ${part}: ${g.length} powers in ${Math.round(tot * 0.033)} s, on ${Math.round(100 * on / Math.max(1, tot))}% of the time, back to back ${close}, pause median ${med(free)} s, under 30 s ${free.filter(x => x <= 30).length}/${free.length}, longest ${Math.max(0, ...free)} s`);
      }
      if (process.env.LOG) console.log(JSON.stringify(all.map(o => [Math.round(o.d), o.s, o.got.map(g => `${g.m}m ${g.kind} ${g.dur}s gap ${g.gap}`)])));
      if (errs.length) { console.log(errs.slice(0, 3).join('\n')); bad++; }
      if (all.some(o => o.d < KM * 1000)) { console.log('a flight ended early: ' + all.map(o => `${Math.round(o.d)} ${o.s}`)); bad++; }
      await ctx.close();
    }
  } finally { await br.close(); if (srv) { try { execSync(`taskkill /pid ${srv.pid} /T /F`, { stdio: 'ignore' }); } catch (e) {} } }
  console.log(bad ? `FAIL ${bad}` : 'ok'); process.exit(bad ? 1 : 0);
})();
