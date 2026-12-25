// Passability check: can a perfect player (knows the whole route, steers at most VLAT units/s sideways) get through?
// Static obstacles (chimneys, masts, salon glass) plus crossing sailboats and pirate boats (their x follows the gull's z, so it is exact).
// Rivals and kites move with time and are left out. Needs the game served on 8765 (python serve.py; PORT=8777 for another port).
// Usage: node tests/passable.cjs [runs] [km] [city,...]   (VLAT=17 by default; VLAT=0 must report failures: sanity check)
// FOOD=1: hunger check on the long roads. The same perfect player eats every simit it can reach (clear weather, no costume, golden ones count as plain,
// enters each road 75% full); the lowest fullness on every road must stay at FOOD_MIN (25%) or more. Prints the lowest point per road.
const path = require('path');
const NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let playwright;
for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { playwright = require(p); break; } catch (e) {} }
const { chromium } = playwright;
const RUNS = +process.argv[2] || 3, KM = +process.argv[3] || 25, CITIES = (process.argv[4] || 'istanbul,izmir,antalya,mugla,canakkale,trabzon,samsun,rize,mersin,tokyo,kyoto,osaka,sapporo,venedik,napoli,roma,cinqueterre,iskenderiye,kahire,luksor,asvan,rio,manaus,iguacu,salvador,newyork,neworleans,sanfrancisco,hawaii,paris,saintmichel,nice,londra,barselona,hamburg').split(',');
// iri araçlar (Tokyo otobüsü, tren): yan yana iki aracın arasındaki 0,5 birimlik çatlak kodda geçilir ama ekranda duvardır (kanat açıklığı ~2). Bunlarda payı büyüt.
// Araç kutularının z boyu main.js obsAll'dan martının gözündeki boyla gelir (aynı yöne giden araç hd / (1 - r) uzun görünür)
const WIDE = { 'otobüse': 0.6, 'trene': 0.6, 'tekneye': 0.6 };
const VLAT = process.env.VLAT !== undefined ? +process.env.VLAT : 17, EDGE = 3.85, FLY_Y = 5.15, OBSK = 0.08, DX = 0.05, DZ = 0.4;
const SPEED_MAX = 43, clamp = (v, a, b) => Math.max(a, Math.min(b, v)); // hız formülü main.js spdCap ile aynı kalmalı
const SPD_STOP = 10000, SPD_T = 540, SPD_CEIL = 56; // main.js ile aynı kalmalı
const overAt = m => clamp((m - 6500) / 7000, 0, 2), spdCap = m => SPEED_MAX * (1 + 0.16 * Math.min(1.3, overAt(Math.min(m, SPD_STOP))));
const SPD = (() => { const a = []; let t = 0, d = 0; while (d < 60000) { const v = Math.min(spdCap(d), 15 + 14 * (1 - Math.exp(-t / 75)) + Math.min(t, SPD_T) * 0.032); if (d >= a.length * 100) a.push(v); d += v / 2 / 30; t += 1 / 30; } return a; })();
const tierAt = m => [5000, 10000].reduce((s, t) => s + clamp((m - t) / 300, 0, 1), 0); // main.js TIER_M / TIER_SPD ile aynı kalmalı
const CITY_SPD = 0.04; // main.js cityKAt ile aynı kalmalı (şehir sırası oyundan okunur: __game.cityIdx)
let cityI = 0; const cityK = m => 1 + CITY_SPD * Math.min(6.5, cityI) * clamp((m - 500) / 5500, 0, 1);
const spdAt = m => Math.min(SPD_CEIL, SPD[clamp(Math.round(m / 100), 0, SPD.length - 1)] * cityK(m) * (1 + 0.03 * tierAt(m)));

const FOOD = !!process.env.FOOD, FOOD_MIN = +process.env.FOOD_MIN || 0.25;
// best fullness per x: more food is never worse, so keeping the best value for each x is exact
function feed(w) {
  const NX = Math.round(2 * EDGE / DX) + 1, X = i => -EDGE + i * DX, out = [];
  for (const u of w.zones) {
    if (u.m1 > KM * 1000) continue;
    const sims = w.sims.filter(s => s.z <= -2 * u.m0 && s.z >= -2 * u.m1).sort((a, b) => b.z - a.z);
    let F = new Float64Array(NX).fill(0.75), si = 0, carry = 0, low = 1, at = 0;
    for (let z = -2 * u.m0; z > -2 * u.m1; z -= DZ) {
      const v = w.spd[Math.round(-z / 200)] || w.spd[w.spd.length - 1];
      carry += VLAT * DZ / v / DX; const step = Math.floor(carry); carry -= step;
      const n = new Float64Array(NX).fill(-1), boxes = w.boxesAt(z);
      for (let i = 0; i < NX; i++) {
        if (boxes.some(([a, b]) => X(i) > a && X(i) < b)) continue;
        let m = -1; for (let j = Math.max(0, i - step); j <= Math.min(NX - 1, i + step); j++) if (F[j] > m) m = F[j];
        n[i] = m < 0 ? -1 : Math.max(0, m - DZ / v / w.hunger);
      }
      for (; si < sims.length && sims[si].z >= z; si++) for (let i = 0; i < NX; i++) if (n[i] >= 0 && Math.abs(X(i) - sims[si].x) <= 1.6) n[i] = Math.min(1, n[i] + (sims[si].half ? 0.125 : 0.25));
      const best = Math.max(...n); if (best < low) { low = best; at = -z / 2; }
      F = n;
    }
    out.push({ kind: u.kind, low, at: Math.round(at), perKm: Math.round(sims.length / (u.m1 - u.m0) * 1000) });
  }
  return out;
}

function solve(w) {
  const NX = Math.round(2 * EDGE / DX) + 1, X = i => -EDGE + i * DX;
  const stat = w.obs.filter(o => o.top > FLY_Y && !o.mv && (o.kind !== 'yelkene' || o.fix) && o.kind !== 'korsana' && o.kind !== 'gulete' && o.kind !== 'feribota' && o.kind !== 'mavnaya' && o.kind !== 'sütuna' && o.kind !== 'dalgaya' && o.kind !== 'paraşüt ipine' && o.kind !== 'teleferiğe' && o.kind !== 'vince' && o.kind !== 'lav taşına'); // gulet, feribot, çay mavnası ve dalga korsan gibi kayar (movAll); yarış yelkenlisi (fix) yerinde durur; paraşüt ipi, teleferik sepet ipi ve vinç halatı kayar ve incedir, kapatamaz; lav taşı (Napoli) martıya nişan alır, sırada tek taş: şeridin üçte ikisi hep boş
  // z'ye göre sıralı statik engeller: tarama penceresi
  stat.sort((a, b) => b.z - a.z);
  const tail = w.tempo.filter(t => t.kind === 'tail'), calm = w.tempo.filter(t => t.kind === 'calm');
  w.log = FOOD ? new Map() : null;
  let reach = new Uint8Array(NX).fill(0); reach[Math.round(EDGE / DX)] = 1;
  const fails = []; let carry = 0, si = 0, active = [], minFree = Infinity, minAt = 0;
  const zEnd = -2 * KM * 1000;
  for (let z = -60; z > zEnd; z -= DZ) {
    const m = -z / 2;
    let v = spdAt(m);
    if (tail.some(t => m > t.m0 && m < t.m1)) v *= 1 + 0.14 * (1 - 0.6 * Math.min(1, overAt(m)));
    else if (calm.some(t => m > t.m0 && m < t.m1)) v *= 0.87;
    carry += VLAT * DZ / v / DX; const step = Math.floor(carry); carry -= step;
    // genişlet (yanal hareket)
    const nr = new Uint8Array(NX);
    for (let i = 0; i < NX; i++) if (reach[i]) { const a = Math.max(0, i - step), b = Math.min(NX - 1, i + step); for (let j = a; j <= b; j++) nr[j] = 1; }
    // bu z'de engeller
    while (si < stat.length && stat[si].z - stat[si].hd - OBSK - 1 < z + 40) active.push(stat[si++]);
    active = active.filter(o => o.z - o.hd - OBSK < z + 1);
    const boxes = [];
    for (const o of active) { const k = WIDE[o.kind] || OBSK; if (Math.abs(z - o.z) < o.hd + OBSK) boxes.push([o.x - o.hw - k, o.x + o.hw + k, o.kind]); }
    for (const c of w.mov.sails) if (Math.abs(z - c.z) < 0.45 + OBSK) { const cx = c.xa + c.side * clamp((z - c.z) * c.k, -6, 9) + c.side * 1.0; boxes.push([cx - 1.21 - OBSK, cx + 1.21 + OBSK, 'yelkene']); }
    for (const p of w.mov.pirates) { const x = p.xa + p.side * Math.max(-40, z - p.z) * p.k; for (const q of p.os) if (q.top > FLY_Y && Math.abs(z - q.z) < q.hd + OBSK) boxes.push([x + q.off - q.hw - OBSK, x + q.off + q.hw + OBSK, 'korsana']); }
    for (const c of w.mov.cols || []) if (Math.abs(z - c.z) < c.hd + OBSK) { const q = c.at[clamp(Math.round((z - c.z) / 0.1) + 10, 0, 20)]; if (q) boxes.push([q[0] - OBSK, q[1] + OBSK, 'sütuna']); } // devrilen sütun: x martının z'sine bağlı
    for (const c of w.mov.gen || []) if (Math.abs(z - c.z) < c.R) for (const q of c.at[clamp(Math.round((z - c.z + c.R) / c.step), 0, c.at.length - 1)]) boxes.push([q[0] - OBSK, q[1] + OBSK, c.kind]); // çan, tren, değirmen taşı: yeri martının z'sine bağlı
    if (w.log && boxes.length) w.log.set(Math.round(-z / DZ), boxes);
    for (const [a, b] of boxes) for (let i = Math.max(0, Math.ceil((a + EDGE) / DX)); i < NX && X(i) < b; i++) nr[i] = 0;
    let any = 0; for (let i = 0; i < NX; i++) any += nr[i];
    if (boxes.length && any * DX < minFree) { minFree = any * DX; minAt = m; }
    if (!any) { fails.push({ m: Math.round(m), kinds: [...new Set(boxes.map(b => b[2]))].join('+'), boxes: boxes.map(b => `${b[2]}[${b[0].toFixed(1)},${b[1].toFixed(1)}]`).join(' ') }); reach = new Uint8Array(NX).fill(1); for (const [a, b] of boxes) for (let i = Math.max(0, Math.ceil((a + EDGE) / DX)); i < NX && X(i) < b; i++) reach[i] = 0; continue; }
    reach = nr;
  }
  return { fails, minFree: +minFree.toFixed(2), minAt: Math.round(minAt) };
}

const byKind = {}, food = {};
(async () => {
  const b = await chromium.launch({ args: ['--mute-audio', ...(process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.route('**/rest/v1/**', r => r.abort());
  await p.addInitScript(() => { for (const [k, v] of Object.entries({ 'simit-martisi-reset-2026-10-31': '1', 'simit-martisi-eco-reset-2026-11-09': '1', 'simit-martisi-tut': 'true', 'simit-martisi-route': '99', 'simit-martisi-route-izmir': '99', ...Object.fromEntries(['antalya', 'mugla', 'canakkale', 'trabzon', 'samsun', 'rize', 'mersin', 'tokyo', 'kyoto', 'osaka', 'sapporo', 'venedik', 'napoli'].map(c => ['simit-martisi-route-' + c, '99'])) })) localStorage.setItem(k, v); });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto(`http://localhost:${process.env.PORT || 8765}/?q=0` + (process.env.QS || ''));
  await p.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 30000 });
  let total = 0;
  for (const city of CITIES) for (let r = 0; r < RUNS; r++) {
    const w = await p.evaluate(([city, km]) => {
      __game.setCity(city); __game.startGame(); __game.setGod(true); __game.setWeather('clear');
      for (let z = -400; z > -2 * km * 1000 - 400; z -= 400) __game.genTo(z);
      return { sims: __game.simAll, hunger: __game.hungerS, zones: __game.zones, spd: Array.from({ length: km * 10 + 1 }, (_, i) => __game.spdAt(i * 100)), id: __game.city, ci: __game.cityIdx, obs: __game.obsAll, mov: __game.movAll, tempo: __game.tempo.list.map(s => { const m = s.match(/^([a-z]+)(\d+)-(\d+)$/); return { kind: m[1], m0: +m[2], m1: +m[3] }; }) };
    }, [city, KM]);
    if (w.id !== city) throw new Error(city + ': city did not open (game is in ' + w.id + ')');
    cityI = w.ci || 0; const res = solve(w); total += res.fails.length;
    if (FOOD) { w.boxesAt = z => w.log.get(Math.round(-z / DZ)) || []; for (const f of feed(w)) (food[city + ' ' + f.kind] = food[city + ' ' + f.kind] || []).push(f); if (!res.fails.length) continue; }
    console.log(`${city}#${r}: obstacles ${w.obs.length} sails ${w.mov.sails.length} pirates ${w.mov.pirates.length} | IMPOSSIBLE ${res.fails.length}`);
    for (const f of res.fails.slice(0, 6)) console.log('   ✗', f.m, 'm', f.boxes);
    for (const f of res.fails) for (const k of new Set(String(f.boxes).split(/\[[^\]]*\]\s*/).map(x => x.trim()).filter(Boolean))) byKind[k] = (byKind[k] || 0) + 1;
  }
  if (FOOD) for (const [k, a] of Object.entries(food)) {
    a.sort((p, q) => p.low - q.low); const bad = a.filter(f => f.low < FOOD_MIN).length; total += bad;
    console.log(`FOOD ${k.padEnd(26)} roads ${a.length}  lowest ${(a[0].low * 100).toFixed(0)}% at ${a[0].at} m  median ${(a[a.length >> 1].low * 100).toFixed(0)}%  starved ${a.filter(f => f.low <= 0).length}  under ${FOOD_MIN * 100}%: ${bad}  simit/km ${Math.round(a.reduce((s, f) => s + f.perKm, 0) / a.length)}`);
  }
  if (!FOOD && total) console.log('BY KIND', Object.entries(byKind).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')); // VLAT=0: every new obstacle kind must appear here (it really forces a move)
  console.log(FOOD ? 'TOTAL FAILED (impossible + hungry roads)' : 'TOTAL IMPOSSIBLE', total);
  process.exitCode = total ? 1 : 0;
  await b.close();
})();
