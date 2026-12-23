// Shared model pool (docs/js/pool.js) against the old one-InstancedMesh-per-model path, on the same frozen frames of a flight:
// the picture has to be the same, the drawing time (main thread, 6x slower CPU) is printed. Both paths run in turns, so PC load hits both.
// A third picture draws every object on its own (no batching at all): flags, arrow boards and crowds have to look the same there too.
// Usage: PORT=8791 CITIES=istanbul,tokyo SHOTS=3 AT=1450 node tests/pool.cjs   (OUT=folder saves both pictures when they differ)
const path = require('path'), fs = require('fs'), NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const ALL = 'izmir,antalya,mugla,canakkale,trabzon,samsun,rize,mersin,tokyo,kyoto,osaka,sapporo,venedik,napoli,roma,cinqueterre,iskenderiye,kahire,luksor,asvan,rio,manaus,iguacu,salvador,newyork,neworleans,sanfrancisco,hawaii,paris,saintmichel,nice,londra,barselona,hamburg'.split(',');
const SEED = { 'simit-martisi-reset-2026-10-31': '1', 'simit-martisi-eco-reset-2026-11-09': '1', 'simit-martisi-tut': 'true', 'simit-martisi-route': '99', 'simit-martisi-daily-auto': '"x"' };
for (const c of ALL) SEED['simit-martisi-route-' + c] = '99';
const SHOTS = +process.env.SHOTS || 3, MAX = +process.env.MAX || 0.05; // MAX: % of pixels allowed to differ by more than 12/255
const RAW = +process.env.RAW || 0.2; // the one by one picture: single edge pixels round differently when matrices are multiplied in another order
(async () => {
  const b = await pw.chromium.launch({ args: ['--mute-audio', '--use-angle=' + (process.env.ANGLE || 'd3d11'), '--enable-gpu', '--ignore-gpu-blocklist'] });
  let bad = 0;
  for (const city of (process.env.CITIES || 'istanbul,tokyo').split(',')) {
    const ctx = await b.newContext({ viewport: { width: 393, height: 873 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.75 });
    await ctx.route(/supabase/, r => r.abort());
    await ctx.addInitScript(s => { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, SEED);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (!/KHR_parallel_shader/.test(m.text()) && (m.type() === 'error' || /WebGL|shader/i.test(m.text()))) errs.push(m.text().slice(0, 600)); });
    await p.goto(`http://localhost:${process.env.PORT || 8765}/?city=${city}&weather=clear&q=1${process.env.AT ? "&at=" + process.env.AT : ""}`);
    await p.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 90000 }); await p.waitForTimeout(1000);
    await p.evaluate(c => { __game.setCity(c); __game.startGame(); __game.setGod(true); }, city);
    const cdp = await ctx.newCDPSession(p);
    for (let s = 0; s < SHOTS; s++) {
      await p.evaluate(() => __game.state === 'paused' && __game.resume()); await p.waitForTimeout(s ? 6000 : 8000);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
      const r = await p.evaluate(async ({ MAX, RAW }) => {
        const M = await import('./js/models.js'), P = await import('./js/pool.js'), G = __game, R = G.renderer, sc = G.scene, cam = G.camera, gl = R.getContext();
        G.pause(); await new Promise(r => setTimeout(r, 300));
        const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(4), T = { old: [], pool: [] }, Tw = { old: [], pool: [] }, pic = {}, calls = {}; let info;
        const draw = () => { M.syncBatches(sc, cam); R.render(sc, cam); }, sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        for (let i = 0; i < 16; i++) for (const k of i % 2 ? ['old', 'pool'] : ['pool', 'old']) {
          M.setPooled(k === 'pool'); if (M.isPooled() !== (k === 'pool')) throw new Error('pool is off: self test failed'); draw(); sync();
          const a = performance.now(); for (let j = 0; j < 4; j++) draw(); const m = performance.now(); sync(); const e = performance.now();
          if (i > 1) { T[k].push((m - a) / 4); Tw[k].push((e - a) / 4); }
          if (i === 1) { draw(); pic[k] = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, pic[k]); calls[k] = R.info.render.calls; if (k === 'pool') info = P.poolInfo(); }
          await new Promise(r => setTimeout(r, 0));
        }
        M.setPooled(true); draw(); const hid = sc.children.filter(o => o.userData.batch && o.visible); hid.forEach(o => (o.visible = false)); P.poolHide();
        sc.traverse(o => { if (o.userData.crowdMat) o.instanceMatrix.needsUpdate = true; }); cam.layers.enable(1); for (let i = 0; i < 2; i++) R.render(sc, cam);
        pic.raw = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, pic.raw); calls.raw = R.info.render.calls; cam.layers.disable(1); hid.forEach(o => (o.visible = true)); draw();
        const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 12) n++; return n / (W * H) * 100; };
        const med = a => a.sort((x, y) => x - y)[a.length >> 1], url = d => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer), W, H), 0, 0); return c.toDataURL('image/png'); };
        const d2 = differ(pic.old, pic.pool), dRaw = differ(pic.raw, pic.pool), bad = d2 > MAX || dRaw > RAW;
        return { at: Math.round(-G.z / 2), bad, d2, dRaw, js: [med(T.old), med(T.pool)], wall: [med(Tw.old), med(Tw.pool)], calls, info, img: bad ? [url(d2 > MAX ? pic.old : pic.raw), url(pic.pool)] : null };
      }, { MAX, RAW });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const ok = !r.bad; if (!ok) bad++;
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${city.padEnd(12)} ${String(r.at).padStart(5)} m  different pixels ${r.d2.toFixed(3)}% (one by one ${r.dRaw.toFixed(3)}%)  draw ${r.js.map(x => x.toFixed(1)).join(' -> ')} ms  with GPU ${r.wall.map(x => x.toFixed(1)).join(' -> ')} ms  calls ${r.calls.raw} / ${r.calls.old} -> ${r.calls.pool}  pool ${JSON.stringify(r.info)}`);
      if (r.img && process.env.OUT) r.img.forEach((u, i) => fs.writeFileSync(path.join(process.env.OUT, `${city}-${s}-${i ? 'pool' : 'old'}.png`), Buffer.from(u.split(',')[1], 'base64')));
    }
    if (errs.length) { bad++; console.log('ERRORS', city, [...new Set(errs)].slice(0, 5).join('\n')); }
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
