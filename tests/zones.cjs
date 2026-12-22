// Long journeys (zones): a stretch of 500-1000 m where the sea is covered by another ground (neon street, bullet train rails...).
// Checks the plan (fixed spots, never in the first km, never on a pier or in a turn, repeating after the last pier), warping into a zone,
// the floor inside it and an unfinished flight resumed inside it. Usage: PORT=8778 node tests/zones.cjs (serve.py running)
const path = require('path'), NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const PORT = +process.env.PORT || 8778, fails = [], ok = (c, m) => { console.log((c ? '  ok  ' : 'FAIL  ') + m); if (!c) fails.push(m); };
const SEED = { 'simit-martisi-reset-2026-10-31': '1', 'simit-martisi-eco-reset-2026-11-09': '1', 'simit-martisi-tut': 'true', 'simit-martisi-daily-auto': '"x"', 'simit-martisi-route-mersin': '99', 'simit-martisi-route-tokyo': '99', 'simit-martisi-route-kyoto': '99', 'simit-martisi-route-osaka': '99', 'simit-martisi-route-sapporo': '99', 'simit-martisi-route-venedik': '99', 'simit-martisi-route-napoli': '99', 'simit-martisi-route-roma': '99', 'simit-martisi-route-cinqueterre': '99', 'simit-martisi-route-iskenderiye': '99', 'simit-martisi-route-kahire': '99', 'simit-martisi-route-luksor': '99', 'simit-martisi-route-asvan': '99' };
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
      shinkansenGeo: [1, 4, 8], railBedGeo: [160], catenaryGeo: [undefined], tunnelGeo: [120], portalGeo: ['tunnel', 'neon'], seaWallGeo: [160], streetGeo: [160], zebraGeo: [undefined], hangSignGeo: [0, 1, 2, 3], maxTrainGeo: [4, 6], gantryGeo: [0, 1, 2], toriiGeo: ['path', 'grand'], fenceGeo: [2, 4, 6], stoneLanternGeo: [0, 1], hillPathGeo: [160], forestPathGeo: [160], bambooWallGeo: [0, 3, 5], bambooClumpGeo: [0, 1, 2], bambooPoleGeo: [6, 8], rickshawGeo: [undefined], deerGeo: [undefined], deerHeadGeo: [undefined], beltGeo: [160], plateGeo: [0, 1, 2, 3], knifeGeo: [5, 7], wasabiGeo: [0, 1], norenGeo: [undefined], canalGeo: [160], cruiseGeo: [false, true], chochinGeo: [0, 1, 2], wireGeo: [undefined], canalBridgeGeo: [0, 1, 2], crabGeo: [undefined], crabClawGeo: [undefined], takoBoatGeo: [undefined], takoyakiGeo: [undefined],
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

  // 1b) Tokyo's own plan: neon street at 1420 m, bullet train at 3150 m; the Rainbow Bridge and the Tokyo tower never fall inside a journey
  for (let s = 0; s < 3; s++) {
    const r = await g(() => {
      __game.setCity('tokyo'); __game.startGame(); __game.setGod(true);
      const br = new Set(), tw = new Set();
      for (let z = -400; z > -2 * 14000; z -= 200) { __game.genTo(z); for (const x of __game.bridges) br.add(Math.round(x.ahead / 2)); for (const f of __game.falls.list) tw.add([Math.round(-f.zA / 2), Math.round(-f.zB / 2)].join()); }
      return { city: __game.city, zones: __game.zones, stops: __game.stops, turnsAll: __game.turnsPlanned, br: [...br], tw: [...tw].map(t => t.split(',').map(Number)) };
    });
    const zs = r.zones, inZone = (a, b) => zs.some(z => b > z.m0 - 20 && a < z.m1 + 20);
    ok(r.city === 'tokyo', `tokyo seed ${s}: city opened (${r.city})`);
    ok(zs[0] && zs[0].kind === 'neon' && Math.abs(zs[0].m0 - 1420) < 1 && zs[1].kind === 'shinkansen' && Math.abs(zs[1].m0 - 3150) < 1, `tokyo seed ${s}: fixed spots ${zs.slice(0, 2).map(z => z.kind + '@' + z.m0).join(', ')}`);
    ok(zs.every(z => r.stops.every(m => m + 18 < z.m0 || m - 18 > z.m1)), `tokyo seed ${s}: no pier inside a zone`);
    const hit = zs.find(z => r.turnsAll.some(([a, c]) => c > z.m0 - 40 && a < z.m1 + 40));
    ok(!hit, `tokyo seed ${s}: no turn inside a zone ${hit ? JSON.stringify(hit) : ''}`);
    ok(r.br.length >= 2 && r.br[0] > 800 && r.br[0] < 1250 && r.br.every(m => !inZone(m - 15, m + 15)), `tokyo seed ${s}: Rainbow Bridge at ${r.br.join(', ')} m, outside the journeys`);
    ok(r.tw.length >= 3 && r.tw[0][0] > 2400 && r.tw.every(([a, b]) => !inZone(a, b)), `tokyo seed ${s}: Tokyo tower at ${r.tw.map(t => t[0]).join(', ')} m, outside the journeys`);
  }

  // 1c) Kyoto's own plan: torii path at 1420 m, bamboo forest at 3160 m; the cherry wind and the deer never fall inside a journey
  for (let s = 0; s < 3; s++) {
    const r = await g(() => {
      __game.setCity('kyoto'); __game.startGame(); __game.setGod(true);
      const wd = new Set(), dr = new Set();
      for (let z = -400; z > -2 * 14000; z -= 200) { __game.genTo(z); for (const b of __game.imbats.list) wd.add([Math.round(-b.z0 / 2), Math.round(-b.z1 / 2)].join()); for (const f of __game.flamingos) dr.add(Math.round(-f.z0 / 2)); }
      return { city: __game.city, zones: __game.zones, stops: __game.stops, turnsAll: __game.turnsPlanned, wd: [...wd].map(t => t.split(',').map(Number)), dr: [...dr] };
    });
    const zs = r.zones, inZone = (a, b) => zs.some(z => b > z.m0 - 20 && a < z.m1 + 20);
    ok(r.city === 'kyoto', `kyoto seed ${s}: city opened (${r.city})`);
    ok(zs[0] && zs[0].kind === 'torii' && Math.abs(zs[0].m0 - 1420) < 1 && zs[1].kind === 'bambu' && Math.abs(zs[1].m0 - 3160) < 1, `kyoto seed ${s}: fixed spots ${zs.slice(0, 2).map(z => z.kind + '@' + z.m0).join(', ')}`);
    ok(zs.every(z => r.stops.every(m => m + 18 < z.m0 || m - 18 > z.m1)), `kyoto seed ${s}: no pier inside a zone`);
    const hit = zs.find(z => r.turnsAll.some(([a, c]) => c > z.m0 - 40 && a < z.m1 + 40));
    ok(!hit, `kyoto seed ${s}: no turn inside a zone ${hit ? JSON.stringify(hit) : ''}`);
    ok(r.wd.length >= 3 && r.wd[0][0] > 450 && r.wd[0][0] < 850 && r.wd.every(([a, b]) => !inZone(a, b)), `kyoto seed ${s}: cherry wind at ${r.wd.map(w => w[0]).join(', ')} m, outside the journeys`);
    ok(r.dr.length >= 3 && r.dr[0] > 950 && (r.dr[0] < 1400 || r.dr[0] < zs[0].m1 + 450) && r.dr.every(m => !inZone(m, m + 32)), `kyoto seed ${s}: deer at ${r.dr.join(', ')} m, outside the journeys`);
  }

  // 1d) Osaka's own plan: sushi belt at 1420 m, Dotonbori canal at 3150 m; the takoyaki boat and the giant crab never fall inside a journey
  for (let s = 0; s < 3; s++) {
    const r = await g(() => {
      __game.setCity('osaka'); __game.startGame(); __game.setGod(true);
      const tk = new Set(), cr = new Set();
      for (let z = -400; z > -2 * 14000; z -= 200) { __game.genTo(z); for (const h of __game.hamsi) tk.add(Math.round(-h.z / 2)); for (const h of __game.horses) cr.add(Math.round(-h.z / 2)); }
      return { city: __game.city, zones: __game.zones, stops: __game.stops, turnsAll: __game.turnsPlanned, tk: [...tk], cr: [...cr] };
    });
    const zs = r.zones, inZone = (a, b) => zs.some(z => b > z.m0 - 20 && a < z.m1 + 20);
    ok(r.city === 'osaka', `osaka seed ${s}: city opened (${r.city})`);
    ok(zs[0] && zs[0].kind === 'sushi' && Math.abs(zs[0].m0 - 1420) < 1 && zs[1].kind === 'dotonbori' && Math.abs(zs[1].m0 - 3150) < 1, `osaka seed ${s}: fixed spots ${zs.slice(0, 2).map(z => z.kind + '@' + z.m0).join(', ')}`);
    ok(zs.every(z => r.stops.every(m => m + 18 < z.m0 || m - 18 > z.m1)), `osaka seed ${s}: no pier inside a zone`);
    const hit = zs.find(z => r.turnsAll.some(([a, c]) => c > z.m0 - 40 && a < z.m1 + 40));
    ok(!hit, `osaka seed ${s}: no turn inside a zone ${hit ? JSON.stringify(hit) : ''}`);
    ok(r.tk.length >= 3 && r.tk[0] > 500 && r.tk[0] < 850 && r.tk.every(m => !inZone(m - 16, m + 16)), `osaka seed ${s}: takoyaki boat at ${r.tk.join(', ')} m, outside the journeys`);
    ok(r.cr.length >= 3 && r.cr[0] > 900 && (r.cr[0] < 1400 || r.cr[0] < zs[0].m1 + 450) && r.cr.every(m => !inZone(m - 8, m + 8)), `osaka seed ${s}: giant crab at ${r.cr.join(', ')} m, outside the journeys`);
  }

  // First-piece windows: a short piece that lands near a pier or a journey's start is pushed past the journey (zoneNear), so the first one may come right after it.
  // 1e) Sapporo's own plan: snow festival at 1450 m, ski jump at 3250 m; the ice sculpture never falls inside a journey (the snowstorm is checked by its spot)
  for (let s = 0; s < 3; s++) {
    const r = await g(() => {
      __game.setCity('sapporo'); __game.startGame(); __game.setGod(true);
      const tk = new Set(), cr = new Set();
      for (let z = -400; z > -2 * 14000; z -= 200) { __game.genTo(z); for (const b of __game.imbats.list) tk.add(Math.round(-b.z0 / 2)); for (const h of __game.horses) cr.add(Math.round(-h.z / 2)); }
      return { city: __game.city, zones: __game.zones, stops: __game.stops, turnsAll: __game.turnsPlanned, tk: [...tk], cr: [...cr] };
    });
    const zs = r.zones, inZone = (a, b) => zs.some(z => b > z.m0 - 20 && a < z.m1 + 20);
    ok(r.city === 'sapporo', `sapporo seed ${s}: city opened (${r.city})`);
    ok(zs[0] && zs[0].kind === 'snowfest' && Math.abs(zs[0].m0 - 1450) < 1 && zs[1].kind === 'skijump' && Math.abs(zs[1].m0 - 3250) < 1, `sapporo seed ${s}: fixed spots ${zs.slice(0, 2).map(z => z.kind + '@' + z.m0).join(', ')}`);
    ok(zs.every(z => r.stops.every(m => m + 18 < z.m0 || m - 18 > z.m1)), `sapporo seed ${s}: no pier inside a zone`);
    const hit = zs.find(z => r.turnsAll.some(([a, c]) => c > z.m0 - 40 && a < z.m1 + 40));
    ok(!hit, `sapporo seed ${s}: no turn inside a zone ${hit ? JSON.stringify(hit) : ''}`);
    ok(r.tk.length >= 3 && r.tk[0] > 500 && r.tk[0] < 850 && r.tk.every(m => !inZone(m, m + 36)), `sapporo seed ${s}: snowstorm at ${r.tk.join(', ')} m, outside the journeys`);
    ok(r.cr.length >= 3 && r.cr[0] > 900 && (r.cr[0] < 1400 || r.cr[0] < zs[0].m1 + 450) && r.cr.every(m => !inZone(m - 8, m + 8)), `sapporo seed ${s}: ice sculpture at ${r.cr.join(', ')} m, outside the journeys`);
  }

  // 1f) Venice's own plan: Grand Canal at 1450 m, St Mark's Square at 3250 m; the stone bridge never falls inside a journey (the carnival wind is checked by its spot)
  for (let s = 0; s < 3; s++) {
    const r = await g(() => {
      __game.setCity('venedik'); __game.startGame(); __game.setGod(true);
      const tk = new Set(), cr = new Set();
      for (let z = -400; z > -2 * 14000; z -= 200) { __game.genTo(z); for (const b of __game.imbats.list) tk.add(Math.round(-b.z0 / 2)); for (const h of __game.horses) cr.add(Math.round(-h.z / 2)); }
      return { city: __game.city, zones: __game.zones, stops: __game.stops, turnsAll: __game.turnsPlanned, tk: [...tk], cr: [...cr] };
    });
    const zs = r.zones, inZone = (a, b) => zs.some(z => b > z.m0 - 20 && a < z.m1 + 20);
    ok(r.city === 'venedik', `venedik seed ${s}: city opened (${r.city})`);
    ok(zs[0] && zs[0].kind === 'canal' && Math.abs(zs[0].m0 - 1450) < 1 && zs[1].kind === 'piazza' && Math.abs(zs[1].m0 - 3250) < 1, `venedik seed ${s}: fixed spots ${zs.slice(0, 2).map(z => z.kind + '@' + z.m0).join(', ')}`);
    ok(zs.every(z => r.stops.every(m => m + 18 < z.m0 || m - 18 > z.m1)), `venedik seed ${s}: no pier inside a zone`);
    const hit = zs.find(z => r.turnsAll.some(([a, c]) => c > z.m0 - 40 && a < z.m1 + 40));
    ok(!hit, `venedik seed ${s}: no turn inside a zone ${hit ? JSON.stringify(hit) : ''}`);
    ok(r.tk.length >= 3 && r.tk[0] > 500 && r.tk[0] < 1000 && r.tk.every(m => !inZone(m, m + 36)), `venedik seed ${s}: carnival wind at ${r.tk.join(', ')} m, outside the journeys`);
    ok(r.cr.length >= 3 && r.cr[0] > 900 && (r.cr[0] < 1400 || r.cr[0] < zs[0].m1 + 450) && r.cr.every(m => !inZone(m - 8, m + 8)), `venedik seed ${s}: stone bridge at ${r.cr.join(', ')} m, outside the journeys`);
  }

  // 1g) Napoli's own plan: pizza street at 1450 m, lemon groves at 3250 m; the Vesuvius stones and the Blue Grotto never fall inside a journey or over a pier
  for (let s = 0; s < 3; s++) {
    const r = await g(() => {
      __game.setCity('napoli'); __game.startGame(); __game.setGod(true);
      const tk = new Set(), lb = new Set();
      for (let z = -400; z > -2 * 14000; z -= 200) { __game.genTo(z); for (const b of __game.lavs) tk.add(Math.round(-b.z0 / 2) + '/' + Math.round(-b.z1 / 2)); for (const h of __game.grottos) lb.add(Math.round(-h.z0 / 2) + '/' + Math.round(-h.z1 / 2)); }
      return { city: __game.city, zones: __game.zones, stops: __game.stops, turnsAll: __game.turnsPlanned, tk: [...tk].map(t => t.split('/').map(Number)), lb: [...lb].map(t => t.split('/').map(Number)) };
    });
    const zs = r.zones, inZone = (a, b) => zs.some(z => b > z.m0 - 20 && a < z.m1 + 20);
    ok(r.city === 'napoli', `napoli seed ${s}: city opened (${r.city})`);
    ok(zs[0] && zs[0].kind === 'pizza' && Math.abs(zs[0].m0 - 1450) < 1 && zs[1].kind === 'limoni' && Math.abs(zs[1].m0 - 3250) < 1, `napoli seed ${s}: fixed spots ${zs.slice(0, 2).map(z => z.kind + '@' + z.m0).join(', ')}`);
    ok(zs.every(z => r.stops.every(m => m + 18 < z.m0 || m - 18 > z.m1)), `napoli seed ${s}: no pier inside a zone`);
    const hit = zs.find(z => r.turnsAll.some(([a, c]) => c > z.m0 - 40 && a < z.m1 + 40));
    ok(!hit, `napoli seed ${s}: no turn inside a zone ${hit ? JSON.stringify(hit) : ''}`);
    const clearOf = l => l.every(([a, b]) => !inZone(a, b) && r.stops.every(m => b < m - 15 || a > m + 15) && !r.turnsAll.some(([c, e]) => e > a && c < b));
    ok(r.tk.length >= 3 && r.tk[0][0] > 300 && r.tk[0][0] < zs[1].m0 && clearOf(r.tk), `napoli seed ${s}: Vesuvius stones at ${r.tk.map(q => q.join('-')).join(', ')} m, clear of journeys, piers and turns`);
    ok(r.lb.length >= 3 && r.lb[0][0] > 620 && r.lb[0][0] < zs[1].m1 + 900 && clearOf(r.lb), `napoli seed ${s}: Blue Grotto at ${r.lb.map(q => q.join('-')).join(', ')} m, clear of journeys, piers and turns`);
  }

  // 1h) Rome is mostly land: ancient road 1000-2500 m, arena 3300-4900 m; the fountain square and the aqueduct never fall inside a journey
  for (let s = 0; s < 3; s++) {
    const r = await g(() => {
      __game.setCity('roma'); __game.startGame(); __game.setGod(true);
      const fo = new Set(), aq = new Set();
      for (let z = -400; z > -2 * 14000; z -= 200) { __game.genTo(z); for (const f of __game.founts) fo.add(Math.round(-f.z0 / 2) + '/' + Math.round(-f.z1 / 2)); for (const h of __game.horses) aq.add(Math.round(-h.z / 2)); }
      return { city: __game.city, zones: __game.zones, stops: __game.stops, turnsAll: __game.turnsPlanned, fo: [...fo].map(t => t.split('/').map(Number)), aq: [...aq] };
    });
    const zs = r.zones, inZone = (a, b) => zs.some(z => b > z.m0 - 20 && a < z.m1 + 20);
    ok(r.city === 'roma', `roma seed ${s}: city opened (${r.city})`);
    ok(zs[0] && zs[0].kind === 'via' && Math.abs(zs[0].m0 - 1000) < 1 && zs[0].m1 - zs[0].m0 > 1400 && zs[1].kind === 'arena' && Math.abs(zs[1].m0 - 3300) < 1, `roma seed ${s}: fixed spots ${zs.slice(0, 2).map(z => z.kind + '@' + z.m0 + '-' + z.m1).join(', ')}`);
    ok(zs.every(z => r.stops.every(m => m + 18 < z.m0 || m - 18 > z.m1)), `roma seed ${s}: no pier inside a zone`);
    const hit = zs.find(z => r.turnsAll.some(([a, c]) => c > z.m0 - 40 && a < z.m1 + 40));
    ok(!hit, `roma seed ${s}: no turn inside a zone ${hit ? JSON.stringify(hit) : ''}`);
    ok(r.fo.length >= 3 && (r.fo[0][0] < 1000 || r.fo[0][0] < zs[0].m1 + 600) && r.fo.every(([a, b]) => !inZone(a, b)), `roma seed ${s}: fountain squares at ${r.fo.map(f => f[0]).join(', ')} m, outside the journeys`);
    ok(r.aq.length >= 3 && r.aq.every(m => !inZone(m - 8, m + 8)), `roma seed ${s}: aqueduct at ${r.aq.join(', ')} m, outside the journeys`);
  }
  // 1k) Cinque Terre is mostly land: cliff village 1000-2500 m, olive grove 3300-4900 m; bell towers and lighthouse come early and never share ground with journeys, piers or turns
  for (let s = 0; s < 3; s++) {
    const r = await g(() => {
      __game.setCity('cinqueterre'); __game.startGame(); __game.setGod(true);
      const ca = new Set(), fe = new Set(); let safe = 0, rows = 0;
      for (let z = -400; z > -2 * 14000; z -= 200) {
        __game.genTo(z); for (const c of __game.cans) ca.add(Math.round(-c.z0 / 2) + '/' + Math.round(-c.z1 / 2));
        for (const f of __game.feners) { const k = Math.round(-f.z0 / 2) + '/' + Math.round(-f.z1 / 2); if (fe.has(k)) continue; fe.add(k); for (const w of f.rows) { rows++; if (!__game.obsAll.some(o => Math.abs(o.z - w.z) < 2 && Math.abs(o.x - w.x) < o.hw + 0.5)) safe++; } }
      }
      const p = q => [...q].map(t => t.split('/').map(Number)); return { city: __game.city, zones: __game.zones, stops: __game.stops, turnsAll: __game.turnsPlanned, ca: p(ca), fe: p(fe), safe, rows };
    });
    const zs = r.zones, inZone = (a, b) => zs.some(z => b > z.m0 - 20 && a < z.m1 + 20);
    ok(r.city === 'cinqueterre', `cinqueterre seed ${s}: city opened (${r.city})`);
    ok(zs[0] && zs[0].kind === 'borgo' && Math.abs(zs[0].m0 - 1000) < 1 && zs[0].m1 - zs[0].m0 > 1400 && zs[1].kind === 'uliveto' && Math.abs(zs[1].m0 - 3300) < 1, `cinqueterre seed ${s}: fixed spots ${zs.slice(0, 2).map(z => z.kind + '@' + z.m0 + '-' + z.m1).join(', ')}`);
    ok(zs.every(z => r.stops.every(m => m + 18 < z.m0 || m - 18 > z.m1)), `cinqueterre seed ${s}: no pier inside a zone`);
    const clearOf = l => l.every(([a, b]) => !inZone(a, b) && r.stops.every(m => b < m - 12 || a > m + 12) && !r.turnsAll.some(([c, e]) => e > a && c < b));
    ok(r.ca.length >= 3 && r.ca[0][0] < zs[0].m0 && clearOf(r.ca), `cinqueterre seed ${s}: bell towers at ${r.ca.map(q => q.join('-')).join(', ')} m, clear of journeys, piers and turns`);
    ok(r.fe.length >= 3 && r.fe[0][0] < zs[1].m0 && clearOf(r.fe), `cinqueterre seed ${s}: lighthouse at ${r.fe.map(q => q.join('-')).join(', ')} m, clear of journeys, piers and turns`);
    ok(r.rows > 0 && r.safe === r.rows, `cinqueterre seed ${s}: the light always stops on a clear lane (${r.safe}/${r.rows})`);
  }
  // 1l) Egypt: every city has its two journeys on fixed spots; its short pieces (city.eg) take turns, come before the first journey and never share ground with journeys, piers or turns
  const EGYPT = { iskenderiye: ['kutup', 'batik', 'hortum', 'zincir'], kahire: ['carsi', 'piramit', 'kedi', 'sahin'], luksor: ['karnak', 'vadi', 'saz', 'terazi'], asvan: ['nubya', 'abu', 'fil', 'baraj'], rio: ['samba', 'stad', 'havai', 'dalga'], manaus: ['orman', 'opera', 'papagan', 'pirana'], iguacu: ['kelebek', 'selale', 'gokkusagi', 'firtina'], salvador: ['yokus', 'asansor', 'yelken', 'balina'], newyork: ['cadde', 'santiye', 'sisme', 'baskul'], neworleans: ['caz', 'bataklik', 'maske', 'cark'], sanfrancisco: ['kizil', 'tyokus', 'fok', 'ejder'], hawaii: ['lavyol', 'luau', 'tup', 'kambur'], paris: ['ressam', 'yaris', 'makaron', 'kilit'], saintmichel: ['gelgit', 'surici', 'ucurtma', 'istakoz'], nice: ['lavanta', 'festival', 'flamingo', 'parfum'], londra: ['satranc', 'metro', 'acilir', 'fincan'], barselona: ['mozaik', 'fiesta', 'dondurma', 'plajtop'], hamburg: ['noel', 'guguk', 'vinc', 'ordek'] };
  for (const [id, [j1, j2, ...pieces]] of Object.entries(EGYPT)) for (let s = 0; s < 3; s++) {
    const r = await g(id => {
      __game.setCity(id); __game.startGame(); __game.setGod(true); const eg = new Map();
      for (let z = -400; z > -2 * 14000; z -= 200) { __game.genTo(z); for (const q of __game.egs) eg.set(Math.round(-q.z0 / 2), [q.kind, Math.round(-q.z0 / 2), Math.round(-q.z1 / 2)]); }
      return { city: __game.city, zones: __game.zones, stops: __game.stops, turnsAll: __game.turnsPlanned, eg: [...eg.values()] };
    }, id);
    const zs = r.zones;
    ok(r.city === id, `${id} seed ${s}: city opened (${r.city})`);
    ok(zs[0] && zs[0].kind === j1 && Math.abs(zs[0].m0 - 1000) < 1 && zs[0].m1 - zs[0].m0 > 1400 && zs[1].kind === j2 && Math.abs(zs[1].m0 - 3300) < 1, `${id} seed ${s}: fixed spots ${zs.slice(0, 2).map(z => z.kind + '@' + z.m0 + '-' + z.m1).join(', ')}`);
    ok(zs.every(z => r.stops.every(m => m + 18 < z.m0 || m - 18 > z.m1)), `${id} seed ${s}: no pier inside a zone`);
    for (const k of pieces) {
      const l = r.eg.filter(q => q[0] === k), bad = l.filter(([, a, b]) => zs.some(z => b > z.m0 - 5 && a < z.m1 + 5) || r.stops.some(m => b > m - 8 && a < m + 8) || r.turnsAll.some(([c, e]) => e > a && c < b));
      ok(l.length >= 3 && !bad.length, `${id} seed ${s}: ${k} at ${l.map(q => q[1]).join(', ')} m, clear of journeys, piers and turns${bad.length ? ' NOT: ' + bad.join(' ') : ''}`);
    }
    ok(r.eg[0] && r.eg[0][1] < zs[1].m0, `${id} seed ${s}: the first short piece comes early (${r.eg[0] && r.eg[0][1]} m)`);
  }
  // 1i) every journey is at least 1 km long (Arda: 500 m felt too short)
  for (const id of ['tokyo', 'kyoto', 'osaka', 'sapporo', 'venedik', 'napoli', 'roma', 'cinqueterre', ...Object.keys(EGYPT)]) {
    const zs = await g(id => { __game.setCity(id); __game.startGame(); return __game.zones; }, id);
    ok(zs.slice(0, 2).every(z => z.m1 - z.m0 >= 1000), `${id}: journeys at least 1 km (${zs.slice(0, 2).map(z => z.m1 - z.m0).join(', ')} m)`);
  }

  // 1j) Napoli's own mechanics: the stone's shadow follows the gull, then locks where the gull was; the grotto darkens the scene and gives the light back
  {
    await page.goto(`http://localhost:${PORT}/?q=0&hepsi&city=napoli&lav`); await ready();
    await g(() => { __game.startGame(); __game.setGod(true); window.__lg = []; let pst = {}; setInterval(() => { if (__game.state !== 'play') return; __game.autopilot(); for (const s of __game.lavs) for (const q of s.rocks) { if (q.st === 2 && pst[q.z] === 1) __lg.push({ gx: __game.gx, x: q.x, ox: q.ox, ahead: __game.gz - q.z }); pst[q.z] = q.st; } }, 16); });
    await page.waitForFunction(() => __lg.length >= 4, null, { timeout: 60000 });
    const l = await g(() => __lg);
    ok(l.every(q => Math.abs(q.x - Math.max(-3.85, Math.min(3.85, q.gx))) < 1.6 && q.x === q.ox && q.ahead > 8), `lava stones lock onto the gull ahead of time: ${l.map(q => `${q.gx.toFixed(1)}->${q.x}@${q.ahead.toFixed(0)}`).join(', ')}`);
    await page.goto(`http://localhost:${PORT}/?q=0&hepsi&city=napoli&grotta`); await ready();
    await g(() => { __game.startGame(); __game.setGod(true); window.__ex = 9; setInterval(() => { if (__game.state !== 'play') return; __game.autopilot(); const q = __game.grottos[0]; if (q && __game.gz < q.z0 && __game.gz > q.z1) __ex = Math.min(__ex, __game.exposure); if (q && q.done) window.__out = true; }, 16); });
    await page.waitForFunction(() => window.__out, null, { timeout: 60000 }); await page.waitForTimeout(1500);
    const e = await g(() => [__ex, __game.exposure]); ok(e[0] < 0.85 && Math.abs(e[1] - 1) < 0.02, `Blue Grotto: dark inside (${e[0].toFixed(2)}), bright again after (${e[1].toFixed(2)})`);
  }

  // 2) warp into a zone: with ?at the game puts the zone 250 m ahead of the gull, so ?at=400 flies into it at 650 m
  await page.goto(`http://localhost:${PORT}/?q=0&city=istanbul&zone=${KIND}&at=400`); await ready();
  await g(() => { __game.startGame(); __game.setGod(true); }); await page.waitForFunction(() => __game.dist > __game.zones[0].m0 + 8, null, { timeout: 60000 }); await page.waitForTimeout(200);
  const w = await g(() => ({ now: __game.zoneNow, gy: __game.zoneGround, f: __game.floorAt(0, __game.gullZ), z: __game.zones[0] }));
  ok(w.now === KIND, `warp into zone: inside "${w.now}" (${JSON.stringify(w.z)})`);
  ok(Math.abs(w.f - (w.gy + 0.12)) < 0.01, `floor inside the zone is the zone ground (${w.f} vs ${w.gy})`);

  // 3) unfinished flight kept inside the zone: pause → menu → reload → continue
  await page.waitForTimeout(500); await g(() => __game.pause()); const d0 = await g(() => __game.dist); await click('quitBtn'); await page.waitForTimeout(800);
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

  // 5) each journey flown through on autopilot (invincible): its own obstacles are there, simits get eaten, its light inside, sea again after
  const JOURNEYS = { kutup: { kinds: ['dev kitaba', 'amforaya'], dark: 1.01 }, batik: { kinds: ['ahtapot koluna', 'batık heykele'], dark: 0.97 }, carsi: { kinds: ['uçan halıya', 'küpe'], dark: 1.02 }, piramit: { kinds: ['yanlış kapıya', 'dikilitaşa'], dark: 1.05 }, karnak: { kinds: ['lahde', 'papirüs sütununa'], dark: 1.01 }, vadi: { kinds: ['yuvarlanan taşa', 'kayaya'], dark: 1.02 }, nubya: { kinds: ['renkli kapıya', 'çömleklere'], dark: 1.04 }, abu: { kinds: ['dev ayağa', 'heykele'], dark: 1.02 }, samba: { kinds: ['dansçılara', 'davula'], dark: 1.02 }, stad: { kinds: ['kaleciye', 'defansa'], dark: 1.02 }, orman: { kinds: ['anakondaya', 'ağaca'], dark: 1.04 }, opera: { kinds: ['perdeye', 'kontrbasa'], dark: 1.04 }, selale: { kinds: ['şelaleye', 'kayalığa'], dark: 1.04 }, kelebek: { kinds: ['kelebeğe', 'dev çiçeğe'], dark: 1.04 }, yokus: { kinds: ['capoeira ustasına', 'meyve kulesine'], dark: 1.04 }, asansor: { kinds: ['asansöre', 'çizgili fenere'], dark: 1.04 }, borgo: { kinds: ['trene', 'renkli eve'], dark: 1.01 }, uliveto: { kinds: ['değirmen taşına', 'zeytin ağacına'], dark: 1.01 }, neon: { kinds: ['otobüse', 'tabelaya'], dark: 0.95 }, shinkansen: { kinds: ['trene', 'kirişe'], dark: 0.8 }, torii: { kinds: ['çite', 'fenere'], dark: 0.95 }, bambu: { kinds: ['bambuya'], dark: 0.85 }, sushi: { kinds: ['bıçağa', 'wasabiye'], dark: 1.01 }, dotonbori: { kinds: ['kağıt fenere', 'köprü ayağına'], dark: 0.9 }, snowfest: { kinds: ['kardan adama', 'buz duvarına'], dark: 0.95 }, skijump: { kinds: ['bayrağa', 'çama'], dark: 1.01 }, canal: { kinds: ['kazığa', 'vaporettoya'], dark: 1.01 }, piazza: { kinds: ['kafe şemsiyesine', 'güvercinlere', 'bayrak direğine'], dark: 1.01 }, pizza: { kinds: ['çamaşıra', 'pizza fırınına'], dark: 0.95 }, limoni: { kinds: ['limon ağacına', 'çardak direğine'], dark: 1.01 }, via: { kinds: ['antik sütuna', 'kemer kalıntısına'], dark: 1.01 }, arena: { kinds: ['heykele', 'mangala'], dark: 1.01 }, cadde: { kinds: ['dev taksiye', 'sosis arabasına'], dark: 1.04 }, santiye: { kinds: ['çelik kirişe', 'su deposuna'], dark: 1.04 }, caz: { kinds: ['trombona', 'dev saksofona'], dark: 1.03 }, bataklik: { kinds: ['dev kurbağaya', 'mantarlı kütüğe'], dark: 0.98 }, kizil: { kinds: ['boyacı iskelesine', 'dev huniye'], dark: 1.02 }, tyokus: { kinds: ['geçen tramvaya', 'posta kutusuna'], dark: 1.04 }, lavyol: { kinds: ['lav fıskiyesine', 'bazalt sütuna'], dark: 0.98 }, luau: { kinds: ['ateş topuna', 'tiki heykeline'], dark: 0.95 }, ressam: { kinds: ['dev tabloya', 'boya kavanozuna'], dark: 1.03 }, yaris: { kinds: ['bisikletliye', 'ilan sütununa'], dark: 1.04 }, gelgit: { kinds: ['atlı şövalyeye', 'kumdan kaleye'], dark: 1.04 }, surici: { kinds: ['sur duvarına', 'kapalı kapıya', 'şövalye zırhına'], dark: 1.01 }, lavanta: { kinds: ['petank topuna', 'ayçiçeğine'], dark: 1.04 }, festival: { kinds: ['dev klakete', 'projektöre'], dark: 1.03 }, satranc: { kinds: ['satranç taşına'], dark: 1.04 }, metro: { kinds: ['metro trenine', 'istasyon direğine'], dark: 0.95 }, mozaik: { kinds: ['dev yelpazeye', 'mozaik sütuna'], dark: 1.04 }, fiesta: { kinds: ['koşan boğaya', 'dansçı heykeline'], dark: 1.03 }, noel: { kinds: ['atlıkarıncaya', 'dev fındıkkırana'], dark: 1.04 }, guguk: { kinds: ['sallanan sarkaca', 'dev mantara'], dark: 1.04 } };
  for (const [kind, want] of Object.entries(JOURNEYS)) {
    if (process.env.KIND && process.env.KIND !== kind) continue;
    errs.length = 0;
    await page.goto(`http://localhost:${PORT}/?q=0&city=istanbul&zone=${kind}`); await ready();
    await g(() => { __game.startGame(); __game.setGod(true); window.__ap = setInterval(() => __game.state === 'play' && __game.autopilot(), 40); });
    const seen = new Set(); let s0 = null, s1 = null, minExp = 9, inside = false;
    for (let i = 0; i < 400; i++) {
      await page.waitForTimeout(250);
      const r = await g(() => ({ d: __game.dist, now: __game.zoneNow, kinds: [...new Set(__game.obsAll.map(o => o.kind))], s: __game.simits, exp: __game.exposure }));
      r.kinds.forEach(k => seen.add(k));
      if (r.now === kind) { inside = true; if (s0 === null) s0 = r.s; s1 = r.s; minExp = Math.min(minExp, r.exp); }
      if (r.d > 830) break;
    }
    ok(inside, `${kind}: flown inside the journey`);
    // rows are drawn at random: a kind this flight did not get is looked for in up to 5 more routes
    for (let i = 0; i < 5 && want.kinds.some(k => !seen.has(k)); i++) (await g(() => { __game.startGame(); __game.setGod(true); const s = new Set(); for (let z = -400; z > -2400; z -= 200) { __game.genTo(z); __game.obsAll.forEach(o => s.add(o.kind)); } return [...s]; })).forEach(k => seen.add(k));
    for (const k of want.kinds) ok(seen.has(k), `${kind}: has "${k}" obstacles (${[...seen].join(', ')})`);
    ok(s1 - s0 >= 25, `${kind}: simits eaten inside the journey: ${s1 - s0}`);
    ok(minExp < want.dark, `${kind}: own light inside (exposure ${minExp.toFixed(2)})`);
    ok(!errs.length, `${kind}: no page errors ` + errs.join(' | '));
  }

  // map japan: Japan is a real island now (Tokyo open after Mersin, each next city after the one before), no "coming soon" tag on it
  {
    errs.length = 0;
    const mapOpen = async () => { await click('cityPick'); await page.waitForFunction(() => __game.mapView.on, null, { timeout: 5000 }); await page.waitForTimeout(300); };
    const pickCard = async id => { await page.click(`.map-lbl[data-pick="${id}"]`, { force: true }); await page.waitForTimeout(150); return g(() => document.getElementById('mapGoal').textContent); };
    await page.goto(`http://localhost:${PORT}/?q=0&city=tokyo`); await ready(); await mapOpen();
    const m = await g(() => ({ picks: __game.mapPicks, far: [...document.querySelectorAll('.map-lbl.far')].map(e => e.textContent), tx: __game.mapView.tx, tz: __game.mapView.tz }));
    for (const id of ['tokyo', 'kyoto', 'osaka', 'sapporo']) ok(m.picks.includes(id), `map: ${id} is on the map`);
    ok(!m.far.some(t => t.includes('Japonya') && t.includes('Yakında')), `map: Japan has no "coming soon" tag (${m.far.length} far tags)`);
    ok(m.far.some(t => t === 'Japonya'), 'map: Japan keeps its country name for the zoomed-out view');
    ok(m.tx > 6 && m.tz < -10, `map: opens on Japan when Tokyo is the city (${m.tx.toFixed(1)}, ${m.tz.toFixed(1)})`);
    ok(!(await pickCard('tokyo')).includes('🔒'), 'map: Tokyo is open after Mersin');
    ok(!(await pickCard('kyoto')).includes('🔒'), 'map: Kyoto is open after Tokyo');
    ok(!(await pickCard('osaka')).includes('🔒'), 'map: Osaka is open after Kyoto');
    ok(!(await pickCard('sapporo')).includes('🔒'), 'map: Sapporo is open after Osaka');
    ok(m.picks.includes('venedik'), 'map: Venice is on the map (Italy island)');
    ok(!m.far.some(t => t.includes('İtalya') && t.includes('Yakında')) && m.far.some(t => t === 'İtalya'), 'map: Italy keeps its country name, no "coming soon" cloud');
    await g(() => __game.mapTap('venedik')); await page.waitForTimeout(150); // Venice is off screen from Japan: tap it as if panned there
    ok(!(await g(() => document.getElementById('mapGoal').textContent)).includes('🔒'), 'map: Venice is open after Sapporo');
    ok(m.picks.includes('napoli'), 'map: Naples is on the map (Italy island)');
    await g(() => __game.mapTap('napoli')); await page.waitForTimeout(150);
    ok(!(await g(() => document.getElementById('mapGoal').textContent)).includes('🔒'), 'map: Naples is open after Venice');
    ok(m.picks.includes('roma'), 'map: Rome is on the map (Italy island)');
    await g(() => __game.mapTap('roma')); await page.waitForTimeout(150);
    ok(!(await g(() => document.getElementById('mapGoal').textContent)).includes('🔒'), 'map: Rome is open after Naples');
    ok(m.picks.includes('cinqueterre'), 'map: Cinque Terre is on the map (Italy island)');
    await g(() => __game.mapTap('cinqueterre')); await page.waitForTimeout(150);
    ok(!(await g(() => document.getElementById('mapGoal').textContent)).includes('🔒'), 'map: Cinque Terre is open after Rome');
    for (const id of Object.keys(EGYPT)) { ok(m.picks.includes(id), `map: ${id} is on the map (Egypt island)`); await g(i => __game.mapTap(i), id); await page.waitForTimeout(150); ok(!(await g(() => document.getElementById('mapGoal').textContent)).includes('🔒'), `map: ${id} is open after the city before it`); }
    ok(!m.far.some(t => t.includes('Mısır') && t.includes('Yakında')) && m.far.some(t => t === 'Mısır'), 'map: Egypt keeps its country name, no "coming soon" cloud');
    await g(() => { localStorage.removeItem('simit-martisi-route-mersin'); localStorage.removeItem('simit-martisi-route-tokyo'); localStorage.removeItem('simit-martisi-route-kyoto'); localStorage.removeItem('simit-martisi-route-osaka'); localStorage.removeItem('simit-martisi-city'); });
    await page.goto(`http://localhost:${PORT}/?q=0`); await ready(); await mapOpen();
    ok(await g(() => __game.mapView.tx < 3), 'map: opens on Turkey while Tokyo is locked');
    await g(() => __game.mapTap('tokyo')); await page.waitForTimeout(150); // Tokyo is off screen here: tap it as if panned there
    ok((await g(() => document.getElementById('mapGoal').textContent)).includes("Mersin'i bitirince açılır"), 'map: locked Tokyo says it opens after Mersin');
    ok(!errs.length, 'map: no page errors ' + errs.join(' | '));
  }

  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await b.close(); console.log(fails.length ? `ZONES FAIL (${fails.length})` : 'ZONES OK'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
