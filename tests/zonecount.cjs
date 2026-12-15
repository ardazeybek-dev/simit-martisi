const path = require('path'), NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const PORT = +process.env.PORT || 8793, N = +process.env.N || 3;
const ALL = 'istanbul,izmir,antalya,mugla,canakkale,trabzon,samsun,rize,mersin,tokyo,kyoto,osaka,sapporo,venedik,napoli,roma,cinqueterre,iskenderiye,kahire,luksor,asvan,rio,manaus,iguacu,salvador,newyork,neworleans,sanfrancisco,hawaii,paris,saintmichel,nice,londra,barselona,hamburg'.split(',');
const SEED = { 'simit-martisi-reset-2026-10-31': '1', 'simit-martisi-eco-reset-2026-11-09': '1', 'simit-martisi-tut': 'true', 'simit-martisi-daily-auto': '"x"' };
for (const c of ALL) SEED['simit-martisi-route-' + c] = '99';
const CITIES = (process.env.CITIES || ALL.join(',')).split(',');
(async () => {
  const b = await pw.chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11'] });
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 } }); await ctx.route(/supabase/, r => r.abort());
  await ctx.addInitScript(s => { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, SEED);
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('ERR', e.message));
  await page.goto(`http://localhost:${PORT}/?q=0`); await page.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 90000 });
  const out = {};
  for (const c of CITIES) { const acc = {}; for (let s = 0; s < N; s++) {
    const r = await page.evaluate(c => { __game.setCity(c); __game.startGame(); __game.setGod(true); __game.genLog(true); __game.genTo(-20000);
      const l = __game.genLog(true).filter(x => x[0] === 's' || x[0] === 't').map(x => -(+x.slice(1).split(',')[1].replace('g', '')) / 2);
      return { ms: l, zones: __game.zones.map(z => [z.kind, z.m0, z.m1]) }; }, c);
    const ms = r.ms.filter(m => m >= 200 && m <= 10000).sort((a, b) => a - b);
    const inZ = m => r.zones.find(z => m >= z[1] && m < z[2]);
    const bucket = (k, len, arr) => { const a = acc[k] || (acc[k] = { n: 0, len: 0, gaps: 0, maxg: 0 }); a.n += arr.length; a.len += len; for (let i = 1; i < arr.length; i++) { const g = arr[i] - arr[i - 1]; if (g > 45) a.gaps++; a.maxg = Math.max(a.maxg, g); } };
    let seaLen = 9800; for (const z of r.zones) { const a = Math.max(200, z[1]), e = Math.min(10000, z[2]); if (e > a) { seaLen -= e - a; bucket(z[0], e - a, ms.filter(m => m >= a && m < e)); } }
    bucket('deniz', seaLen, ms.filter(m => !inZ(m)));
  }
    console.log(c.padEnd(13), Object.entries(acc).map(([k, a]) => `${k}:${Math.round(a.n / a.len * 1000)}/km gap45:${(a.gaps / a.len * 1000).toFixed(1)}/km max${Math.round(a.maxg)}`).join('  '));
  }
  await b.close();
})();
