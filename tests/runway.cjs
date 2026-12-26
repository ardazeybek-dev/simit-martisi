// Rize: nothing may stand in or sail through the airport fill beside the lane.
// Builds the Rize world ROUNDS times and checks every fill against the crossing sailboats (their whole path) and every other model in the scene.
// Usage: node tests/runway.cjs   (PORT=8777 ROUNDS=12 SHOT=folder)
'use strict';
const path = require('path'), http = require('http'), { spawn, execSync } = require('child_process');
const NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const PORT = +process.env.PORT || 8765, ROUNDS = +process.env.ROUNDS || 12;
const up = () => new Promise(res => { http.get(`http://localhost:${PORT}/`, r => { r.resume(); res(true); }).on('error', () => res(false)); });
(async () => {
  let srv = null;
  if (!(await up())) { srv = spawn('python', ['serve.py', String(PORT)], { cwd: path.join(__dirname, '..'), stdio: 'ignore', windowsHide: true }); for (let i = 0; i < 50 && !(await up()); i++) await new Promise(r => setTimeout(r, 200)); }
  const br = await pw.chromium.launch({ headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  let bad = 0;
  try {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await ctx.route(/supabase/, r => r.abort());
    await ctx.addInitScript(() => { for (const k of ['simit-martisi-reset-2026-10-31', 'simit-martisi-eco-reset-2026-11-09']) localStorage.setItem(k, '1'); localStorage.setItem('simit-martisi-tut', 'true'); for (const c of ['', '-izmir', '-antalya', '-mugla', '-canakkale', '-trabzon', '-samsun', '-rize']) localStorage.setItem('simit-martisi-route' + c, '99'); });
    const page = await ctx.newPage(), errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.goto(`http://localhost:${PORT}/?q=0`);
    await page.waitForFunction(() => window.__game && window.__game.state === 'title', null, { timeout: 60000 });
    const sum = {}; let pads = 0, shot = 0;
    for (let i = 0; i < ROUNDS; i++) {
      await page.evaluate(() => { const G = window.__game; G.setCity('rize'); G.startGame(); G.setGod(true); });
      await page.waitForFunction(() => window.__game.state === 'play', null, { timeout: 15000 });
      const r = await page.evaluate(() => {
        const G = window.__game; G.genTo(G.z - 9000);
        const T = G.scene, V = T.position.constructor, out = [], pads = [];
        const boxOf = o => { // world box of a model, instanced and invisible parts left out
          const lo = new V(1e9, 1e9, 1e9), hi = new V(-1e9, -1e9, -1e9), v = new V(); o.updateMatrixWorld(true);
          o.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.visible) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; for (let k = 0; k < 8; k++) { v.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld); lo.min(v); hi.max(v); } });
          return { lo, hi };
        };
        for (const c of T.children) c.traverse(m => { if (!m.isMesh || !m.receiveShadow || m === c) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const s = g.boundingBox; if (s.max.z - s.min.z > 215 && s.max.z - s.min.z < 226 && s.max.x < 40) pads.push({ own: c, b: boxOf(m) }); });
        for (const p of pads) {
          const { lo, hi } = p.b, sd = lo.x > 0 ? 1 : -1;
          for (const s of G.movAll.sails) { if (s.z > hi.z || s.z < lo.z) continue; const far = s.xa + s.side * 9; if (s.side === sd && Math.abs(far) + 2.3 > 7.2) out.push({ what: 'crossing sailboat', z: s.z, x: far, into: +(Math.abs(far) + 2.3 - 7.2).toFixed(1) }); }
          for (const u of G.turns) if (u.z0 > lo.z && u.z1 < hi.z) out.push({ what: 'turn', z: u.z0, dir: u.dir, sd, from: +(hi.z - u.z0).toFixed(0), into: 0 }); // the sea bends in a turn, the straight fill does not: it would lie across the lane
          for (const c of T.children) {
            if (c === p.own || c.isInstancedMesh || c.isPoints || !c.visible) continue;
            const b = boxOf(c); if (b.hi.x < b.lo.x || b.hi.x - b.lo.x > 80 || b.hi.z - b.lo.z > 180 || b.lo.y > 8) continue;
            const ox = Math.min(hi.x, b.hi.x) - Math.max(lo.x, b.lo.x), oz = Math.min(hi.z, b.hi.z) - Math.max(lo.z, b.lo.z);
            if (c.position.x === 0 && b.lo.x < -7 && b.hi.x > 7) continue; // a stop's gate spans the lane, its post may stand on the fill
            if (ox > 0.6 && oz > 0.6) out.push({ what: 'model', x: +c.position.x.toFixed(1), z: +c.position.z.toFixed(1), size: [b.hi.x - b.lo.x, b.hi.y - b.lo.y, b.hi.z - b.lo.z].map(q => +q.toFixed(1)).join('x'), into: +ox.toFixed(1) });
          }
        }
        return { pads: pads.length, out };
      });
      pads += r.pads; bad += r.out.length;
      for (const o of r.out) { sum[o.what] = (sum[o.what] || 0) + 1; if (o.what === 'model' || i < 2) console.log(JSON.stringify(o)); }
      const s = r.out.find(o => o.what === (process.env.SHOW || 'crossing sailboat') && o.z < -400 && (o.what !== 'turn' || o.dir === o.sd));
      if (s && process.env.SHOT && shot < 2) { await page.evaluate(z => { window.__game.warp(-(z + 75) / 2); }, s.z); for (let k = 0; k < 3; k++) { await page.waitForTimeout(350); await page.screenshot({ path: path.join(process.env.SHOT, `runway${shot}-${k}.jpg`), type: 'jpeg', quality: 70, scale: 'css' }); } shot++; }
      if (process.env.LOOK && i < 3) { const z = await page.evaluate(() => { const G = window.__game, b = G.imbats.list[1]; G.warp(-(b.z0 - 30) / 2); return b.z0; }); for (let k = 0; k < 4; k++) { await page.waitForTimeout(k ? 1300 : 500); await page.screenshot({ path: path.join(process.env.LOOK, `look${i}-${k}.jpg`), type: 'jpeg', quality: 70, scale: 'css' }); } }
      await page.evaluate(() => { const G = window.__game; G.setGod(false); G.showTitle(); });
    }
    console.log(`${pads} fills in ${ROUNDS} worlds, inside a fill: ${bad} ${JSON.stringify(sum)}`);
    if (errs.length) { console.log(errs.join('\n')); bad++; }
    if (!pads) { console.log('no fill was built'); bad++; }
  } finally { await br.close(); if (srv) { try { execSync(`taskkill /pid ${srv.pid} /T /F`, { stdio: 'ignore' }); } catch (e) {} } }
  console.log(bad ? 'RUNWAY FAILED' : 'RUNWAY OK'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
