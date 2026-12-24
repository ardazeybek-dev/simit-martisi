// Frame pacing in flight for a phone class (PHONE=low|mid|high, same classes as jank.cjs). jank.cjs only sees tasks over 200 ms;
// this one collects EVERY frame of a long flight with the automatic quality on (no ?q=), as a player has it.
// CPU slowdown does not slow the GPU: draw calls, triangles and pixels are printed for that side.
// Usage: PORT=8791 PHONE=mid CITIES=istanbul,tokyo SECS=25 AT=1000 node tests/frames.cjs   (PROF=file.cpuprofile records a CPU profile of the first city)
const path = require('path'), fs = require('fs'), NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const PHONES = { low: { rate: 10, w: 360, h: 800, dpr: 2 }, mid: { rate: 6, w: 393, h: 873, dpr: 2.75 }, high: { rate: 2.5, w: 393, h: 873, dpr: 2.75 } };
const PH = PHONES[process.env.PHONE || 'mid'], RATE = +process.env.RATE || PH.rate, SECS = +process.env.SECS || 25, AT = +process.env.AT || 0;
const ALL = 'izmir,antalya,mugla,canakkale,trabzon,samsun,rize,mersin,tokyo,kyoto,osaka,sapporo,venedik,napoli,roma,cinqueterre,iskenderiye,kahire,luksor,asvan,rio,manaus,iguacu,salvador,newyork,neworleans,sanfrancisco,hawaii,paris,saintmichel,nice,londra,barselona,hamburg'.split(',');
const SEED = { 'simit-martisi-reset-2026-10-31': '1', 'simit-martisi-eco-reset-2026-11-09': '1', 'simit-martisi-tut': 'true', 'simit-martisi-route': '99', 'simit-martisi-daily-auto': '"x"' };
for (const c of ALL) SEED['simit-martisi-route-' + c] = '99';
const pct = (a, q) => a.length ? a[Math.min(a.length - 1, Math.floor(a.length * q))] : 0;
(async () => {
  const b = await pw.chromium.launch({ args: ['--mute-audio', '--use-angle=' + (process.env.ANGLE || 'd3d11'), '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
  let first = true;
  for (const city of (process.env.CITIES || 'istanbul,tokyo,hamburg').split(',')) {
    const ctx = await b.newContext({ viewport: { width: PH.w, height: PH.h }, isMobile: true, hasTouch: true, deviceScaleFactor: PH.dpr });
    await ctx.route(/supabase/, r => r.abort());
    await ctx.addInitScript(s => {
      localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
      const raf = window.requestAnimationFrame.bind(window); let last = 0; window.__f = null; window.__js = 0;
      window.requestAnimationFrame = cb => raf(t => { const a = performance.now(); cb(t); window.__js += performance.now() - a; });
      const tick = now => { const f = window.__f; if (f && last && window.__game && __game.state === 'play') { const i = __game.renderer.info.render; f.push([now - last, window.__js, i.calls, i.triangles, Math.round(-__game.z / 2)]); } window.__js = 0; last = now; raf(tick); };
      raf(tick);
    }, SEED);
    const p = await ctx.newPage(); p.on('pageerror', e => console.log('PAGEERR', e.message));
    await p.goto(`http://localhost:${process.env.PORT || 8765}/?city=${city}&weather=clear${AT ? '&at=' + AT : ''}${process.env.QS || ''}`);
    await p.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 90000 }); await p.waitForTimeout(3000);
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
    await p.evaluate(c => { __game.setCity(c); __game.startGame(); __game.setGod(true); setInterval(() => { const s = __game.simAll.filter(s => s.z < __game.z && s.z > __game.z - 40).sort((a, b) => b.z - a.z)[0]; if (s) __game.setTx(s.x); }, 200); }, city);
    await p.waitForTimeout(5000); await p.evaluate(() => { window.__f = []; });
    const prof = process.env.PROF && first; if (prof) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start'); }
    await p.waitForTimeout(SECS * 1000);
    if (prof) fs.writeFileSync(process.env.PROF, JSON.stringify((await cdp.send('Profiler.stop')).profile));
    first = false;
    const r = await p.evaluate(() => ({ f: window.__f, q: __game.quality, pr: __game.renderer.getPixelRatio(), cap: __game.cap30 }));
    const iv = r.f.map(x => x[0]).sort((a, b) => a - b), js = r.f.map(x => x[1]).sort((a, b) => a - b), calls = r.f.map(x => x[2]).sort((a, b) => a - b), tri = r.f.map(x => x[3]).sort((a, b) => a - b);
    const sum = iv.reduce((a, x) => a + x, 0);
    console.log(`${(process.env.PHONE || 'mid').padEnd(4)} ${city.padEnd(12)} fps ${(iv.length / sum * 1000).toFixed(0)}  frame p50 ${pct(iv, .5).toFixed(0)} p95 ${pct(iv, .95).toFixed(0)} p99 ${pct(iv, .99).toFixed(0)} max ${pct(iv, 1).toFixed(0)} ms  >50 ${iv.filter(x => x > 50).length}  >100 ${iv.filter(x => x > 100).length}  js p50 ${pct(js, .5).toFixed(1)} p95 ${pct(js, .95).toFixed(1)}  calls ${pct(calls, .5)}/${pct(calls, 1)}  tris ${(pct(tri, .5) / 1000).toFixed(0)}k  q ${r.q} pr ${r.pr.toFixed(2)}${r.cap ? ' cap30' : ''}`);
    const w = [...r.f].sort((a, b) => b[0] - a[0]).slice(0, 4); console.log('       worst: ' + w.map(x => `${x[0].toFixed(0)} ms (js ${x[1].toFixed(0)}) at ${x[4]} m`).join(', '));
    await ctx.close();
  }
  await b.close();
})();
