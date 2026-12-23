// Daily reward check: day 3 and 5 put a power in the bag, day 7 gives simits, a fish and the next costume of DAY_COS (300 extra simits when all are owned),
// a second tap never pays twice, and the "Gör" button opens the wardrobe on the new costume. Needs a running server.
// Usage: PORT=8791 node tests/daily.cjs [folder for pictures]
const path = require('path'), NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const OUT = process.argv[2], PORT = process.env.PORT || 8765, ALL = ['bigglasses', 'pacifier', 'bowtie', 'hearts'];
const CASES = [ // [name, days claimed so far, owned costumes, simits, fish, power, costume, width, language]
  ['day3', 2, [], 50, 0, 'magnet', '', 393, 'tr'], ['day5', 4, [], 90, 0, 'double', '', 393, 'tr'], ['day7', 6, [], 200, 1, '', 'bigglasses', 393, 'tr'],
  ['day14', 13, ['bigglasses'], 200, 1, '', 'pacifier', 360, 'de'], ['day7-all', 6, ALL, 500, 1, '', '', 360, 'tr'], ['day2', 1, [], 35, 0, '', '', 393, 'tr'],
];
(async () => {
  const b = await pw.chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); let bad = 0;
  for (const [name, seri, owned, sim, fi, power, cos, width, lang] of CASES) {
    const ctx = await b.newContext({ viewport: { width, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }), errs = [];
    await ctx.route(/supabase/, r => r.abort());
    await ctx.addInitScript(([owned, lang]) => {
      localStorage.clear();
      const S = { 'simit-martisi-reset-2026-10-31': '1', 'simit-martisi-eco-reset-2026-11-09': '1', 'simit-martisi-tut': 'true', 'simit-martisi-daily-auto': '"x"', 'simit-martisi-settings': JSON.stringify({ lang }),
        'simit-martisi-look': JSON.stringify({ owned, on: [], fresh: [] }) };
      for (const [k, v] of Object.entries(S)) localStorage.setItem(k, v);
    }, [owned, lang]);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://localhost:${PORT}/?seri=${seri}&weather=clear&q=0`);
    await p.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 60000 }); await p.waitForTimeout(1200);
    const read = () => p.evaluate(() => { const g = k => JSON.parse(localStorage.getItem('simit-martisi-' + k)); return { w: +g('wallet') || 0, f: +g('fish') || 0, bag: g('startpw') || [], owned: g('look').owned }; });
    const a = await read(); await p.evaluate(() => { const x = document.getElementById('dailyPanel'); if (x.classList.contains('hidden')) document.getElementById('dailyBtn').click(); });
    await p.waitForTimeout(500); if (OUT) await p.screenshot({ path: path.join(OUT, name + '-1.png') });
    await p.evaluate(() => document.getElementById('claimBtn').click()); await p.waitForTimeout(400); if (OUT) await p.screenshot({ path: path.join(OUT, name + '-2.png') });
    const z = await read(), won = z.owned.filter(x => !a.owned.includes(x)), see = await p.evaluate(() => !!document.querySelector('.day-see'));
    const over = await p.evaluate(() => [...document.querySelectorAll('#days .day')].some(e => e.scrollWidth > e.clientWidth + 1));
    let ok = z.w - a.w === sim && z.f - a.f === fi && z.bag.join() === power && won.join() === cos && see === !!cos && !over;
    if (cos) { await p.evaluate(() => document.querySelector('.day-see').click()); await p.waitForTimeout(1500); if (OUT) await p.screenshot({ path: path.join(OUT, name + '-3.png') }); ok = ok && await p.evaluate(() => !document.getElementById('wardrobe').classList.contains('hidden') && !!document.querySelector('#costumes .sel')); }
    await p.evaluate(() => document.getElementById('claimBtn').click()); await p.waitForTimeout(200); const y = await read(); ok = ok && y.w === z.w && y.owned.length === z.owned.length && !errs.length;
    if (!ok) bad++; console.log(ok ? 'OK  ' : 'FAIL', name, { sim: z.w - a.w, fish: z.f - a.f, bag: z.bag, won, see, over }, errs.join(' | '));
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
