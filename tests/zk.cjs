const path = require('path'), NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const ALL = 'istanbul,izmir,antalya,mugla,canakkale,trabzon,samsun,rize,mersin,tokyo,kyoto,osaka,sapporo,venedik,napoli,roma,cinqueterre,iskenderiye,kahire,luksor,asvan,rio,manaus,iguacu,salvador,newyork,neworleans,sanfrancisco,hawaii,paris,saintmichel,nice,londra,barselona,hamburg'.split(',');
const SEED = { 'simit-martisi-reset-2026-10-31': '1', 'simit-martisi-eco-reset-2026-11-09': '1', 'simit-martisi-tut': 'true', 'simit-martisi-daily-auto': '"x"' };
for (const c of ALL) SEED['simit-martisi-route-' + c] = '99';
(async () => {
  const b = await pw.chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11'] });
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 } }); await ctx.route(/supabase/, r => r.abort());
  await ctx.addInitScript(s => { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, SEED);
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('ERR', e.message));
  await page.goto(`http://localhost:${process.env.PORT || 8793}/?q=0`); await page.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 90000 });
  const N = +process.env.N || 3;
  for (const c of (process.env.CITIES || ALL.join(',')).split(',')) { let tot = 0, raw = 0;
    for (let i = 0; i < N; i++) { const r = await page.evaluate(c => { __game.setCity(c); __game.startGame(); __game.setGod(true); __game.genTo(-20000); return __game.simK; }, c);
      for (const [m, k, v] of r) if (m >= 200 && m < 10000) { tot += k; raw += v; } }
    console.log(c.padEnd(13), 'simit/10km', Math.round(raw / N), ' puan-degeri/10km', Math.round(tot / N)); }
  await b.close();
})();
