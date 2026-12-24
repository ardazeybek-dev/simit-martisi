// Two faces of different colour on exactly the same plane fight for the pixel: the edge flickers in flight. Every exported model is built and such
// pairs are listed with the size of the shared area. Usage: PORT=8791 node tests/coplanar.cjs   (MIN=0.05 smallest area, FILES=germany,usa)
const path = require('path'), NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const FILES = (process.env.FILES || 'models,japan,italy,egypt,brazil,usa,france,england,spain,germany,events').split(','), MIN = +process.env.MIN || 0.05, KNOWN = 36;
(async () => {
  const b = await pw.chromium.launch({ args: ['--mute-audio'] }); let bad = 0;
  await Promise.all([0, 1, 2, 3].map(async w => {
    const ctx = await b.newContext(); await ctx.route(/supabase/, r => r.abort()); const p = await ctx.newPage();
    await p.goto(`http://localhost:${process.env.PORT || 8765}/?q=0`); await p.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 60000 });
    for (const f of FILES.filter((_, i) => i % 4 === w)) {
      const r = await p.evaluate(async ({ f, MIN }) => {
        const B = await import('/js/' + f + '.js'), out = [], seen = new Set();
        const clip = (P, Q) => { // area shared by two triangles in 2D (Q made counter-clockwise)
          const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (cr(...Q) < 0) Q = [Q[0], Q[2], Q[1]];
          let S = P; for (let i = 0; i < 3 && S.length; i++) { const a = Q[i], b = Q[(i + 1) % 3], N = []; for (let j = 0; j < S.length; j++) { const p = S[j], q = S[(j + 1) % S.length], u = cr(a, b, p), v = cr(a, b, q); if (u >= 0) N.push(p); if (u * v < 0) { const t = u / (u - v); N.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } S = N; }
          let A = 0; for (let j = 1; j + 1 < S.length; j++) A += cr(S[0], S[j], S[j + 1]); return Math.abs(A) / 2;
        };
        for (const n of Object.keys(B)) {
          if (!/Geo$/.test(n) || typeof B[n] !== 'function') continue;
          for (const v of [0, 1, 2, 3]) {
            let g; try { g = B[n](v); } catch (e) { continue; } if (!g || !g.attributes || !g.attributes.color || g.index || seen.has(g.uuid)) continue; seen.add(g.uuid);
            const P = g.attributes.position.array, C = g.attributes.color.array, planes = new Map();
            for (let i = 0; i < P.length; i += 9) {
              const ux = P[i + 3] - P[i], uy = P[i + 4] - P[i + 1], uz = P[i + 5] - P[i + 2], vx = P[i + 6] - P[i], vy = P[i + 7] - P[i + 1], vz = P[i + 8] - P[i + 2];
              let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z); if (l < 0.01) continue; x /= l; y /= l; z /= l;
              const k = [x, y, z, x * P[i] + y * P[i + 1] + z * P[i + 2]].map(q => Math.round(q * 400)).join(), ax = Math.abs(x) > Math.abs(y) ? (Math.abs(x) > Math.abs(z) ? 0 : 2) : Math.abs(y) > Math.abs(z) ? 1 : 2, a = (ax + 1) % 3, c = (ax + 2) % 3;
              const T = [0, 3, 6].map(o => [P[i + o + a], P[i + o + c]]), s = 1 / Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
              (planes.get(k) || planes.set(k, []).get(k)).push({ T, s, n: [x, y, z], at: [P[i], P[i + 1], P[i + 2]], col: [C[i], C[i + 1], C[i + 2]], bb: [Math.min(...T.map(q => q[0])), Math.max(...T.map(q => q[0])), Math.min(...T.map(q => q[1])), Math.max(...T.map(q => q[1]))] });
            }
            let area = 0, top = null;
            for (const L of planes.values()) { if (L.length < 2 || L[0].n[1] < -0.9) continue; // undersides are never seen
              L.sort((a, b) => a.bb[0] - b.bb[0]); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length && L[j].bb[0] < L[i].bb[1]; j++) {
                const A = L[i], D = L[j]; if (A.bb[2] >= D.bb[3] || D.bb[2] >= A.bb[3] || Math.max(...A.col.map((q, k) => Math.abs(q - D.col[k]))) < 0.06) continue;
                const s = clip(A.T, D.T) * A.s; if (s > 1e-4) { area += s; if (!top || s > top.s) top = { s, n: A.n, at: A.at, c: [A.col, D.col] }; } } }
            if (area >= MIN) out.push([area, n + '(' + v + ')', top.n.map(q => q.toFixed(1)).join(','), top.at.map(q => q.toFixed(2)).join(','), top.c.map(c => c.map(q => q.toFixed(2)).join('/')).join(' x ')]);
          }
        }
        return out;
      }, { f, MIN });
      for (const o of r.sort((a, b) => b[0] - a[0])) { bad++; console.log(`${f.padEnd(8)} ${o[0].toFixed(2).padStart(8)}  ${o[1].padEnd(24)} facing ${o[2]}  at ${o[3]}  ${o[4]}`); }
    }
  }));
  await b.close(); console.log(`${bad} models with fighting faces (${KNOWN} known, slanted ones)`); process.exit(bad > KNOWN ? 1 : 0);
})();
