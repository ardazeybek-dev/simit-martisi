// Long journeys (zones): a stretch of 500-1000 m where the sea is covered by another ground (neon street, bullet train rails...).
// Checks the plan (fixed spots, never in the first km, never on a pier or in a turn, repeating after the last pier), warping into a zone,
// the floor inside it and an unfinished flight resumed inside it. Usage: PORT=8778 node tests/zones.cjs (serve.py running)
const path = require('path'), NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const PORT = +process.env.PORT || 8778, fails = [], ok = (c, m) => { console.log((c ? '  ok  ' : 'FAIL  ') + m); if (!c) fails.push(m); };
const SEED = { 'simit-martisi-reset-2026-10-31': '1', 'simit-martisi-eco-reset-2026-11-09': '1', 'simit-martisi-tut': 'true', 'simit-martisi-daily-auto': '"x"' };
(async () => {
  const b = await pw.chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, locale: 'tr-TR' }); await ctx.route(/supabase/, r => r.abort());
  await ctx.addInitScript(s => { if (sessionStorage.s) return; sessionStorage.s = 1; localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, SEED);
  const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
  const g = (f, a) => page.evaluate(f, a), click = id => g(i => document.getElementById(i).click(), id);
  const ready = () => page.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 60000 });
  const KIND = process.env.KIND || 'test';

  // 1) plan: fixed spots, first km empty, no pier or turn inside, repeats after the last pier (3 seeds, 25 km)
  await page.goto(`http://localhost:${PORT}/?q=0`); await ready();

  // 0) Japan models are cached: 50 calls per variant give back the same geometry, never a new one (no memory growth on long flights)
  const geo = await g(async () => {
    const J = await import('/js/japan.js'), calls = {
      taxiGeo: [0, 1, 2, 3], busGeo: [undefined], neonBlockGeo: [0, 1, 2, 3, 4, 5], neonSignGeo: [0, 1, 2, 3, 4, 5], crowdGeo: [12, 20],
      shinkansenGeo: [1, 4, 8], railBedGeo: [160], catenaryGeo: [undefined], tunnelGeo: [120], portalGeo: ['tunnel', 'neon'], seaWallGeo: [160],
    }, out = {};
    for (const [fn, vars] of Object.entries(calls)) {
      if (typeof J[fn] !== 'function') { out[fn] = 'missing'; continue; }
      const seen = new Set(); let bad = 0;
      for (let i = 0; i < 50; i++) for (const v of vars) { const r = J[fn](v); if (!r || !r.attributes || !r.attributes.position.count || !r.attributes.color) bad++; seen.add(r); }
      out[fn] = bad ? 'broken' : seen.size === vars.length ? 'ok' : `${seen.size} geometries for ${vars.length} variants`;
    }
    out.neonMat = J.neonMat && J.neonMat.fog === true && J.neonMat.vertexColors ? 'ok' : 'neonMat must be vertex coloured with fog on (bend)';
    return out;
  });
  for (const [fn, r] of Object.entries(geo)) ok(r === 'ok', `geometry stable: ${fn} ${r}`);

  for (let s = 0; s < 3; s++) {
    const r = await g(k => {
      __game.setCity('istanbul'); __game.setZones([{ kind: k, m: 1530, len: 600 }, { kind: k, m: 3730, len: 680 }]); // İstanbul: Ortaköy 1500 ile Arnavutköy 2200, Rumeli Hisarı 3700 ile Emirgan 4450 arası
      for (let z = -400; z > -2 * 25000 - 400; z -= 400) __game.genTo(z);
      return { zones: __game.zones, turns: __game.turns.map(u => [-u.z0 / 2, -u.z1 / 2]), turnsAll: __game.turnsPlanned, stops: __game.stops };
    }, KIND);
    const zs = r.zones;
    ok(zs.length >= 4, `seed ${s}: ${zs.length} zones in 25 km`);
    ok(zs[0] && Math.abs(zs[0].m0 - 1530) < 1 && Math.abs(zs[1].m0 - 3730) < 1, `seed ${s}: fixed spots ${zs.slice(0, 2).map(z => z.m0).join(', ')}`);
    ok(zs.every(z => z.m0 >= 1000), `seed ${s}: nothing in the first km`);
    const last = r.stops[r.stops.length - 1];
    ok(zs.filter(z => z.m0 > last).length >= 2, `seed ${s}: repeats after the last pier (${last} m): ${zs.filter(z => z.m0 > last).map(z => z.m0).join(', ')}`);
    ok(zs.every(z => r.stops.every(m => m + 18 < z.m0 || m - 18 > z.m1)), `seed ${s}: no pier inside a zone`);
    const hit = zs.find(z => r.turnsAll.some(([a, c]) => c > z.m0 - 40 && a < z.m1 + 40));
    ok(!hit, `seed ${s}: no turn inside a zone ${hit ? JSON.stringify(hit) : ''}`);
    ok(zs.every((z, i) => !i || z.m0 > zs[i - 1].m1 + 300), `seed ${s}: zones never touch each other`);
  }

  // 2) warp into a zone: ?zone=<kind> puts one at 150-750 m, ?at=400 starts inside it
  await page.goto(`http://localhost:${PORT}/?q=0&city=istanbul&zone=${KIND}&at=400`); await ready();
  await g(() => { __game.startGame(); __game.setGod(true); }); await page.waitForTimeout(1500);
  const w = await g(() => ({ now: __game.zoneNow, gy: __game.zoneGround, f: __game.floorAt(0, __game.gullZ), z: __game.zones[0] }));
  ok(w.now === KIND, `warp into zone: inside "${w.now}" (${JSON.stringify(w.z)})`);
  ok(Math.abs(w.f - (w.gy + 0.12)) < 0.01, `floor inside the zone is the zone ground (${w.f} vs ${w.gy})`);

  // 3) unfinished flight kept inside the zone: pause → menu → reload → continue
  await page.waitForTimeout(2000); await g(() => __game.pause()); const d0 = await g(() => __game.dist); await click('quitBtn'); await page.waitForTimeout(800);
  await page.reload(); await ready(); await page.waitForTimeout(400);
  await g(() => ['dailyPanel', 'profilePanel'].forEach(i => document.getElementById(i).classList.add('hidden')));
  await click('playBtn'); await click('flightGo'); await page.waitForTimeout(500);
  const rz = await g(() => ({ now: __game.zoneNow, dist: __game.dist }));
  ok(rz.now === KIND && Math.abs(rz.dist - d0) < 3, `resume inside the zone at ${Math.round(rz.dist)} m: "${rz.now}"`);

  // 4) flying through: leaves the zone, sea floor again, exposure back to 1
  await g(() => __game.setGod(true)); await page.waitForFunction(() => __game.dist > 800, null, { timeout: 60000 }); await page.waitForTimeout(1200);
  const out = await g(() => ({ now: __game.zoneNow, exp: __game.exposure }));
  ok(out.now === null, `after the zone: back on the sea (${out.now})`);
  ok(Math.abs(out.exp - 1) < 0.02, `exposure back to 1 after the zone (${out.exp})`);

  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await b.close(); console.log(fails.length ? `ZONES FAIL (${fails.length})` : 'ZONES OK'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
