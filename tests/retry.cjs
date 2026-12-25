// node tests/retry.cjs: oyun dosyalarından biri inmezse sayfa kendini yeniden dener mi (en çok 3 kez), düzelince açılır mı
const path = require('path'), { spawn } = require('child_process');
const NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const PORT = process.env.PORT || 8765, URL0 = `http://localhost:${PORT}/`;
let bad = 0; const ok = (c, m) => { console.log((c ? '  ok  ' : 'FAIL  ') + m); if (!c) bad++; };
(async () => {
  const up = () => fetch(URL0).then(r => r.ok, () => false); let srv;
  if (!(await up())) { srv = spawn('python', ['serve.py', String(PORT)], { cwd: path.join(__dirname, '..'), stdio: 'ignore', windowsHide: true }); for (let i = 0; i < 40 && !(await up()); i++) await new Promise(r => setTimeout(r, 250)); }
  const b = await pw.chromium.launch({ args: ['--mute-audio'] });
  const run = async (file, fails) => { // dosya ilk `fails` istekte inmez
    const c = await b.newContext(), p = await c.newPage(); let n = 0, loads = 0;
    await c.route('**/rest/v1/**', r => r.abort()); await c.route('**/' + file, r => (n++ < fails ? r.abort() : r.continue())); p.on('framenavigated', f => f === p.mainFrame() && loads++);
    await p.goto(URL0 + '?q=0', { waitUntil: 'commit' }); const opened = await p.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: fails > 3 ? 35000 : 45000 }).then(() => true, () => false);
    await c.close(); return { opened, loads };
  };
  let r = await run('none.js', 0); ok(r.opened && r.loads === 1, `normal start: one load (${r.loads})`);
  for (const f of ['js/models.js', 'js/main.js', 'js/i18n.js']) { r = await run(f, 1); ok(r.opened && r.loads === 2, `${f} fails once: page retries and opens (${r.loads} loads)`); }
  r = await run('js/usa.js', 2); ok(r.opened && r.loads === 3, `js/usa.js fails twice: opens on the third load (${r.loads})`);
  r = await run('js/egypt.js', 99); ok(!r.opened && r.loads === 4, `file never arrives: stops after three retries (${r.loads} loads)`);
  await b.close(); if (srv) srv.kill(); console.log(bad ? `RETRY FAIL (${bad})` : 'RETRY OK'); process.exit(bad ? 1 : 0);
})();
