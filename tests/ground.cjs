// Journey ground against the road model lying on it. They used to share one height and only a tiny depth offset kept them apart: on a GPU that rounds
// differently the whole road blinks behind the gull. Here the offset is switched off (worst case) and the ground painted magenta: none of it may show
// through the road on any frame. Also: every model drawn with a vertex coloured material must really have colours.
// Usage: PORT=8791 PART=1/4 node tests/ground.cjs   (KINDS=snowfest,skijump for some; OUT=folder saves the worst frame)
const path = require('path'), fs = require('fs'), NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const LIST = []; // [city, kind] from the city table
for (const block of fs.readFileSync(path.join(__dirname, '../docs/js/cities.js'), 'utf8').split(/\n\s*id: '/).slice(1)) { const z = block.match(/zones: \[([^\]]*)\]/); if (z) for (const m of z[1].matchAll(/kind: '(\w+)'/g)) LIST.push([block.match(/^\w+/)[0], m[1]]); }
const [part, of] = (process.env.PART || '1/1').split('/').map(Number), only = process.env.KINDS && process.env.KINDS.split(',');
const todo = LIST.filter(([, k]) => !only || only.includes(k)).filter((_, i) => i % of === part - 1);
const MAX = +process.env.MAX || 1500; // pixels of 515,000: thin far edges stay below 700, the blinking road was 300,000
const SEED = { 'simit-martisi-reset-2026-10-31': '1', 'simit-martisi-eco-reset-2026-11-09': '1', 'simit-martisi-tut': 'true', 'simit-martisi-route': '99', 'simit-martisi-daily-auto': '"x"' };
for (const [c] of LIST) SEED['simit-martisi-route-' + c] = '99';
(async () => {
  let bad = 0;
  for (const [city, kind] of todo) { // a fresh browser each time: one page after another in the same browser runs out of memory
    const b = await pw.chromium.launch({ args: ['--mute-audio', '--use-angle=' + (process.env.ANGLE || 'd3d11'), '--enable-gpu', '--ignore-gpu-blocklist'] });
    const ctx = await b.newContext({ viewport: { width: 393, height: 873 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5 });
    await ctx.route(/supabase/, r => r.abort()); await ctx.addInitScript(s => { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, SEED);
    try {
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://localhost:${process.env.PORT || 8765}/?city=${city}&zone=${kind}&weather=clear&q=1&at=1440`);
    await p.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 25000 }).catch(e => { throw new Error(kind + ' did not load: ' + (errs.join(' | ') || e.message)); }); await p.waitForTimeout(300);
    await p.evaluate(c => { __game.setCity(c); __game.startGame(); __game.setGod(true); }, city);
    await p.waitForFunction(() => __game.zoneNow, null, { timeout: 45000 }); await p.waitForTimeout(1500);
    const r = await p.evaluate(async () => {
      const M = await import('./js/models.js'), G = __game, R = G.renderer, C = G.camera, gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, mats = new Set(), bare = new Set();
      G.scene.traverse(o => {
        if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
        if (o.material.polygonOffset && o.scale.z > 300) mats.add(o.material);
        if (o.material.vertexColors && !o.geometry.attributes.color && !o.geometry.attributes.aCol && o.geometry.attributes.position) bare.add(o.geometry.type + ' ' + JSON.stringify(o.geometry.parameters || {}));
      });
      const keep = [...mats].map(m => [m, m.color.clone(), m.emissive.clone(), m.polygonOffsetFactor, m.polygonOffsetUnits]);
      const shot = (f, u) => { for (const m of mats) { m.polygonOffsetFactor = f; m.polygonOffsetUnits = u; } M.syncBatches(G.scene, C); R.render(G.scene, C); const a = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
      const pink = (a, i) => a[i] > 60 && a[i] > 1.5 * a[i + 1] && a[i + 2] > 1.5 * a[i + 1], n = []; let img = null;
      for (let k = 0; k < 8; k++) {
        await new Promise(r => setTimeout(r, 90)); for (const m of mats) { m.color.set(0xff00ff); m.emissive.set(0x660066); }
        const ref = shot(1, 40), a = shot(0, 0); let q = 0; for (let i = 0; i < a.length; i += 4) if (pink(a, i) && !pink(ref, i)) q++;
        if (q > Math.max(0, ...n)) img = a; n.push(q); for (const [m, c, e, f, u] of keep) { m.color.copy(c); m.emissive.copy(e); m.polygonOffsetFactor = f; m.polygonOffsetUnits = u; }
      }
      let url = null; if (img) { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(img), W, H), 0, 0); const d = document.createElement('canvas'); d.width = W / 2; d.height = H / 2; const x = d.getContext('2d'); x.scale(0.5, -0.5); x.drawImage(c, 0, -H); url = d.toDataURL('image/jpeg', 0.85).split(',')[1]; }
      return { grounds: mats.size, n, bare: [...bare], url };
    });
    const worst = Math.max(...r.n), ok = worst <= MAX && !r.bare.length && !errs.length; if (!ok) bad++;
    if (process.env.OUT && r.url && worst > MAX) fs.writeFileSync(path.join(process.env.OUT, kind + '.jpg'), Buffer.from(r.url, 'base64'));
    console.log(ok ? 'ok  ' : 'FAIL', city, kind, 'worst', worst, 'frames', r.n.join(' '), r.grounds ? '' : '(no ground of its own)', r.bare.length ? 'no colours: ' + r.bare.join(' | ') : '', errs.join(' | '));
    } catch (e) { bad++; console.log('FAIL', city, kind, e.message.split('\n')[0]); }
    await b.close();
  }
  console.log(`${todo.length - bad}/${todo.length} journeys fine`); process.exit(bad ? 1 : 0);
})();
