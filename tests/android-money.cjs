// Rewarded ad with the real AdMob plugin and Google's test ad, and the shop with the real billing plugin.
// Usage: build with everything on in a separate clone (python app/money.py all on, gradlew assembleDebug), install it on a running
// emulator that has Google Play services, then node tests/android-money.cjs   (OUT=<folder> saves pictures)
'use strict';
const path = require('path'), fs = require('fs'), { execSync } = require('child_process');
const adb = (c, o = {}) => execSync(`adb ${c}`, { maxBuffer: 1e8, ...o }), txt = c => adb(c).toString().trim();
const sleep = ms => new Promise(r => setTimeout(r, ms)), PKG = 'com.simitmartisi.game', PORT = 9334;
let bad = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) bad++; };
const shot = n => process.env.OUT && fs.writeFileSync(path.join(process.env.OUT, n + '.png'), adb('exec-out screencap -p'));
(async () => {
  txt('logcat -c'); txt(`shell am force-stop ${PKG}`); txt(`shell am start -n ${PKG}/.MainActivity`); await sleep(6000);
  txt(`forward tcp:${PORT} localabstract:webview_devtools_remote_${txt(`shell pidof ${PKG}`)}`);
  let ws, id = 0; const wait = {};
  for (let i = 0; i < 20 && !ws; i++) try { const t = (await (await fetch(`http://localhost:${PORT}/json/list`)).json()).find(x => x.type === 'page' && /localhost/.test(x.url)); ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((a, b) => { ws.onopen = a; ws.onerror = b; }); } catch (e) { ws = null; await sleep(2000); }
  ws.onmessage = m => { const d = JSON.parse(m.data); if (wait[d.id]) { wait[d.id](d); delete wait[d.id]; } };
  const ev = async (f, a) => { const d = await new Promise(r => { wait[++id] = r; ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: `(async()=>(${f})(${JSON.stringify(a)}))()`, awaitPromise: true, returnByValue: true } })); }); if (d.result.exceptionDetails) throw new Error(JSON.stringify(d.result.exceptionDetails).slice(0, 400)); return d.result.result.value; };
  const until = async (f, ms) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(500)) if (await ev(f)) return true; return false; };
  await ev(() => { const f = window.fetch; window.fetch = (u, o) => /supabase/.test(String(u)) ? Promise.reject(new Error('test')) : f(u, o); }); // no test scores on the leaderboard
  ok(await until(() => window.__game && __game.state === 'title', 90000), 'the game opens with the plugins in it');
  ok(await ev(() => !!window.PF && Capacitor.isPluginAvailable('AdMob') && Capacitor.isPluginAvailable('NativePurchases')), 'both plugins are there');
  const fly = async () => { await ev(() => { document.querySelectorAll('.screen.modal').forEach(e => e.classList.add('hidden')); __game.startGame(); __game.setGod(true); }); await until(() => __game.state === 'play', 9000); await ev(() => { __game.addPoints(4000); __game.setGod(false); __game.crash(); }); if (!await until(() => __game.state === 'over', 60000)) throw new Error('no game over card after 60 s: computer too busy'); await sleep(1500); };
  await ev(() => { localStorage.setItem('simit-martisi-tut', 'true'); }); await fly(); await ev(() => __game.showTitle());
  ok(await until(() => PF.canReward(), 90000), 'a test ad is loaded after the first flight');
  await fly(); ok(await ev(() => !document.getElementById('reviveBtn').classList.contains('hidden')), 'game over offers the ad'); shot('over');
  await ev(() => document.getElementById('reviveBtn').click()); await sleep(5000); const top = txt('shell "dumpsys activity activities | grep -m1 -E topResumedActivity"'); ok(/AdActivity/.test(top), 'a real ad is on the screen (' + top.split(' ').slice(-2).join(' ') + ')'); shot('ad');
  console.log('before the close button: game state ' + await ev(() => __game.state)); await sleep(12000); shot('ad-end');
  // the close button of a test ad has no fixed place: look for it in the view tree, otherwise the usual top right corner; again until the ad is gone
  const [w] = txt('shell wm size').match(/(\d+)x(\d+)/).slice(1).map(Number); let on = false;
  for (let i = 0; i < 6 && !on; i++) {
    let xml = ''; try { txt('shell rm -f /sdcard/u.xml'); txt('shell uiautomator dump /sdcard/u.xml'); xml = txt('shell cat /sdcard/u.xml'); } catch (e) {}
    const btn = [...xml.matchAll(/<node [^>]*>/g)].map(m => m[0]).find(n => /close/i.test(n)), q = btn && btn.match(/\[(\d+),(\d+)\]\[(\d+),(\d+)\]/).slice(1).map(Number);
    const [x, y] = q ? [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2] : [w * 0.943, w * [0.176, 0.12][i % 2]]; txt(`shell input tap ${Math.round(x)} ${Math.round(y)}`);
    on = await until(() => ['countdown', 'play', 'dead'].includes(__game.state), 4000);
    console.log('  close: ' + (q ? 'found' : 'guessed') + ` ${Math.round(x)},${Math.round(y)}` + (on ? '' : ', still open')); if (!on) shot('open' + i);
  }
  ok(on, 'ad closed: the flight goes on'); shot('after');
  await ev(() => { __game.showTitle(); document.getElementById('shopBtn').click(); }); await sleep(1500); shot('shop');
  console.log('  shop: ' + await ev(() => PF.iap.items().length) + ' products (0 is right while they are not in Play Console), ' + await ev(() => document.querySelectorAll('#shopGrid .shop-it').length) + ' cards');
  const crash = txt('logcat -d -b crash'); ok(!crash.includes(PKG), 'no native crash'); console.log(bad ? `ANDROID MONEY FAILED (${bad})` : 'ANDROID MONEY OK'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAILED ' + e.message); process.exit(1); });
