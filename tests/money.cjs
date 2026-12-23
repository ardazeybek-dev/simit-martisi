// Rewarded ads and purchases of the store app, with a fake AdMob and a fake store (no account, no money, no phone).
// Works on a throw-away copy with everything switched on (app/money.py all on --files-only), so the repo stays switched off.
// Usage: node tests/money.cjs   (PART=ads|android|ios|off|fit runs one part, about 30-60 s; SHOTS=<folder> saves pictures, LANGS=tr,de,ru checks that the shop fits; default all 20)
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), http = require('http'), { execFileSync } = require('child_process');
const NPM = path.join(process.env.APPDATA || '', 'npm/node_modules'), ROOT = path.join(__dirname, '..');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const LANGS = (process.env.LANGS || 'tr,en,de,es,az,el,fr,hi,id,it,ja,ko,nl,pl,pt,ro,ru,uk,vi,zh').split(',');
let bad = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) bad++; };

// ---- a copy of the app, switched on or off
function build(on) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'simit-money-'));
  for (const f of ['docs', 'platform/vendor', 'platform/build.py', 'app/build.py', 'app/money.py', 'app/money.json', 'app/monetize.js', 'app/native.js', 'app/package.json', 'app/android/app/build.gradle', 'app/android/app/src/main/AndroidManifest.xml', 'app/ios/App/App/Info.plist', 'app/ios/App/App.xcodeproj/project.pbxproj'])
    fs.cpSync(path.join(ROOT, f), path.join(d, f), { recursive: true });
  const py = a => execFileSync('python', a, { cwd: d, env: { ...process.env, PYTHONUTF8: '1' } });
  py(['app/money.py', 'all', on ? 'on' : 'off', '--files-only']); py(['app/build.py']);
  return d;
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const serve = dir => new Promise(res => { const s = http.createServer((q, r) => { let f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html'; fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); }); }).listen(0, () => res(s)); });

// ---- fake phone: plugins answer like the real ones do (Android: purchaseState is "1" / "2", transactionId is the token)
const FAKE = ({ old, plat, auto }) => {
  const ls = localStorage, S = window.__store = JSON.parse(ls.getItem('__fake') || '{"open":[],"owned":[],"n":0}'), log = window.__log = [];
  const save = () => ls.setItem('__fake', JSON.stringify(S)), L = {}, fire = (n, d) => (L[n] || []).forEach(f => f(d));
  // like the real plugin: until configure(false), or false in capacitor.config.json, it finishes open purchases before the game can see them
  const eat = () => { if (auto) { S.open.forEach(t => { S.owned.forEach(o => { if (o.transactionId === t.transactionId) o.isAcknowledged = true; }); }); S.open = []; save(); } };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const F = window.__fake = { ad: 'watch', load: true, buy: 'ok', dropFinish: false, consent: { status: 'NOT_REQUIRED', canRequestAds: true, privacyOptionsRequirementStatus: 'NOT_REQUIRED' }, fire, S, save };
  const base = { addListener: (n, f) => { (L[n] = L[n] || []).push(f); return Promise.resolve({ remove() {} }); } };
  const ONCE = ['starter_pack', 'world_pack'];
  const tx = (id, st = '1') => ({ productIdentifier: id, transactionId: 'tok-' + ++S.n, purchaseToken: plat === 'ios' ? undefined : 'tok-' + S.n, purchaseState: plat === 'ios' ? undefined : st, isAcknowledged: false });
  const finish = (how, tok) => { log.push(how); if (F.dropFinish) return Promise.reject(new Error('app killed')); S.open = S.open.filter(t => t.transactionId !== tok); if (how === 'consume') S.owned = S.owned.filter(t => t.transactionId !== tok); S.owned.forEach(t => { if (t.transactionId === tok) t.isAcknowledged = true; }); save(); return Promise.resolve(); };
  const P = {
    AdMob: { ...base,
      requestConsentInfo: () => { log.push('consent'); return Promise.resolve(F.consent); }, showConsentForm: () => { log.push('form'); return Promise.resolve({ ...F.consent, status: 'OBTAINED', canRequestAds: true }); },
      initialize: o => { log.push('init ' + o.maxAdContentRating); return Promise.resolve(); }, prepareRewardVideoAd: o => { log.push('load ' + __game.state + ' npa=' + o.npa); return F.load ? wait(50) : Promise.reject(new Error('no fill')); },
      showRewardVideoAd: async () => { log.push('show'); await wait(20); if (F.ad === 'hang') return new Promise(() => {}); if (F.ad === 'fail') { fire('onRewardedVideoAdFailedToShow', {}); throw new Error('x'); } fire('onRewardedVideoAdShowed', {}); await wait(300); if (F.ad === 'watch') { fire('onRewardedVideoAdReward', {}); window.__stAtReward = __game.state; setTimeout(() => { window.__stBeforeClose = __game.state; fire('onRewardedVideoAdDismissed', {}); }, 700); return { amount: 1 }; } setTimeout(() => fire('onRewardedVideoAdDismissed', {}), 10); throw new Error('REWARDED_AD_CANCELLED'); },
      showPrivacyOptionsForm: () => { log.push('privacy'); return Promise.resolve(); } },
    NativePurchases: { ...base,
      configure: o => { eat(); auto = o.autoFinishTransactions; log.push('configure ' + auto); return Promise.resolve(); }, isBillingSupported: () => Promise.resolve({ isBillingSupported: !F.noBilling }),
      getProducts: o => Promise.resolve({ products: o.productIdentifiers.map((id, i) => ({ identifier: id, priceString: ['₺39,99', '₺149,99', '₺29,99', '₺69,99'][i] })) }),
      purchaseProduct: async o => { log.push('buy ' + o.productIdentifier); await wait(60); if (plat !== 'ios' && S.owned.some(t => t.productIdentifier === o.productIdentifier)) throw new Error('ITEM_ALREADY_OWNED'); if (F.buy === 'cancel') throw Object.assign(new Error('User cancelled'), { code: 'USER_CANCELED' }); if (F.buy === 'error') throw new Error('boom'); const t = tx(o.productIdentifier, F.buy === 'pending' ? '2' : '1'); if (F.buy === 'pending') { if (plat === 'ios') throw new Error('Transaction pending'); return t; } S.open.push(t); S.owned.push(t); save(); return t; },
      acknowledgePurchase: o => finish('ack', o.purchaseToken), consumePurchase: o => finish('consume', o.purchaseToken), finishTransaction: o => finish('finish', o.transactionId),
      getUnfinishedTransactions: () => Promise.resolve({ transactions: S.open.slice() }), getPurchases: () => Promise.resolve({ purchases: S.owned.filter(t => plat !== 'ios' || ONCE.includes(t.productIdentifier)) }), restorePurchases: () => { log.push('restore'); return F.offline ? Promise.reject(new Error('net')) : Promise.resolve(); } },
    App: { ...base, getInfo: () => Promise.resolve({ build: '31400' }), minimizeApp() {} },
  };
  const any = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : k === 'addListener' ? base.addListener : () => Promise.reject(new Error('fake'))) });
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => plat, isPluginAvailable: n => (old ? false : !!P[n]), Plugins: {}, registerPlugin: n => P[n] || any };
  window.__buyTx = tx; eat();
};
const AUTO = (JSON.parse(fs.readFileSync(path.join(ROOT, 'app/capacitor.config.json'), 'utf8')).plugins.NativePurchases || {}).autoFinishTransactions !== false;
const SEED = { 'simit-martisi-reset-2026-10-31': '1', 'simit-martisi-eco-reset-2026-11-09': '1', 'simit-martisi-tut': 'true', 'simit-martisi-route': '99' };

(async () => {
  const [dOn, dOff] = [build(true), build(false)];
  const [sOn, sOff] = await Promise.all([serve(path.join(dOn, 'app/www')), serve(path.join(dOff, 'app/www'))]);
  const b = await pw.chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const phone = async (srv, o = {}) => {
    const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5, locale: 'tr-TR' });
    await ctx.route(/supabase|github\.io/, r => r.abort());
    await ctx.addInitScript(s => { if (!localStorage.getItem('simit-martisi-tut')) for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, { ...SEED, 'simit-martisi-daily-auto': JSON.stringify(new Date().toISOString().slice(0, 10)), ...(o.seed || {}) });
    await ctx.addInitScript(FAKE, { old: !!o.old, plat: o.plat || 'android', auto: AUTO });
    const p = await ctx.newPage(); p.on('pageerror', e => ok(false, 'page error: ' + e.message));
    const open = async () => { await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.__game && __game.state === 'title', null, { timeout: 60000 }); await p.evaluate(() => setInterval(() => ['dailyPanel', 'profilePanel'].forEach(i => window.__keep !== i && document.getElementById(i).classList.add('hidden')), 100)); };
    await open(); return { p, ctx, open, ev: (f, a) => p.evaluate(f, a), pic: n => process.env.SHOTS && p.screenshot({ path: path.join(process.env.SHOTS, n + '.png') }) };
  };
  const fly = async (h, pts) => { await h.ev(() => { __game.startGame(); __game.setGod(true); }); await h.p.waitForFunction(() => __game.state === 'play'); await h.ev(n => __game.addPoints(n), pts); await h.p.waitForTimeout(300); await h.ev(() => { __game.setGod(false); __game.crash(); }); await h.p.waitForFunction(() => __game.state === 'over', null, { timeout: 15000 }); await h.p.waitForTimeout(1200); };
  const vis = (h, id) => h.ev(i => { const e = document.getElementById(i); return !!e && !e.classList.contains('hidden') && e.offsetParent !== null; }, id);
  const save = (h, k) => h.ev(x => JSON.parse(localStorage.getItem('simit-martisi-' + x)), k);
  const card = (h, i) => h.p.locator('#shopGrid .shop-it').nth(i);
  // the card ignores taps for a moment after it opens (longer on a busy computer): tap until the button takes it
  const watch = async h => { for (let i = 0; i < 20 && !(await h.ev(() => document.getElementById('reviveBtn').disabled)); i++) { await h.p.tap('#reviveBtn', { timeout: 2000 }).catch(() => {}); await h.p.waitForTimeout(150); if (await h.ev(() => __game.state !== 'over')) return; } };
  const toTitle = async h => { await h.ev(() => __game.showTitle()); await h.p.waitForTimeout(300); };

  const ads = async () => {
    console.log('ads'); const h = await phone(sOn);
    await h.p.waitForTimeout(2500); ok(!(await h.ev(() => __log.some(x => /consent|init|load/.test(x)))), 'nothing about ads before the first flight');
    await fly(h, 900); ok(!(await vis(h, 'reviveBtn')), 'no ad loaded yet: no button on the first game over'); await toTitle(h);
    await h.p.waitForFunction(() => PF.canReward(), null, { timeout: 15000 }); const l = await h.ev(() => __log.join(', ')); ok(/consent, init General, load title npa=true/.test(l), 'menu after it: consent, start, load (' + l + ')');
    await fly(h, 900); ok(await vis(h, 'reviveBtn'), 'game over offers "watch an ad"'); await h.pic('over');
    const w0 = await h.ev(() => __game.score); await watch(h); await h.p.waitForFunction(() => __game.state === 'countdown', null, { timeout: 8000 });
    ok(await h.ev(() => window.__stAtReward === 'over' && window.__stBeforeClose === 'over'), 'the flight goes on only after the ad is closed'); ok((await h.ev(() => __game.score)) >= w0, 'the score is kept');
    await h.p.waitForFunction(() => __game.state === 'play', null, { timeout: 9000 }); await h.p.waitForTimeout(400);
    await h.ev(() => { __game.crash(); }); await h.p.waitForFunction(() => __game.state === 'over', null, { timeout: 15000 }); await h.p.waitForTimeout(3500); ok(!(await vis(h, 'reviveBtn')), 'one ad revive per flight');
    await toTitle(h); await h.p.waitForFunction(() => PF.canReward(), null, { timeout: 15000 });
    await h.ev(() => { __fake.ad = 'skip'; }); await fly(h, 5000); await watch(h); await h.p.waitForFunction(() => __log.filter(x => x === 'show').length === 2 && !document.getElementById('reviveNote').classList.contains('hidden'), null, { timeout: 8000 }).catch(() => {}); ok((await h.ev(() => __game.state)) === 'over' && await vis(h, 'reviveNote'), 'ad closed too early: no revive, a note instead');
    await toTitle(h); await h.p.waitForFunction(() => PF.canReward(), null, { timeout: 15000 });
    await h.ev(() => { __fake.ad = 'watch'; __game.setWallet(1000); }); await h.p.tap('#shopBtn'); await h.pic('shop');
    const adCard = h.p.locator('#shopGrid .shop-it', { has: h.p.locator('.ad-play') });
    for (let i = 1; i <= 3; i++) { await h.p.waitForFunction(() => { const c = document.querySelector('#shopGrid .ad-play'); return c && !c.closest('button').disabled; }, null, { timeout: 15000 }); await adCard.tap(); await h.p.waitForTimeout(1700); ok((await h.ev(() => __game.wallet)) === 1000 + 120 * i, `shop ad ${i}: +120`); }
    await h.p.waitForTimeout(2500); ok(await adCard.isDisabled(), 'after 3 a day the card is off');
    await h.ev(() => { __fake.ad = 'hang'; }); const r = await h.ev(() => new Promise(res => PF.rewarded(res))); ok(r === false, 'an ad that never opens lets go after 8 s');
    ok(!(await h.ev(() => __log.some(x => /load (play|countdown|dead)/.test(x)))), 'no ad loading during a flight'); await h.ctx.close();
  };
  const eu = async () => {
    const h = await phone(sOn); await h.ev(() => { __fake.consent = { status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false, privacyOptionsRequirementStatus: 'REQUIRED' }; }); await fly(h, 100); await toTitle(h);
    await h.p.waitForFunction(() => __log.includes('form') && PF.canReward(), null, { timeout: 15000 }); ok(true, 'Europe: consent form first, then ads');
    await h.ev(() => { window.__keep = 'profilePanel'; }); await h.p.tap('#settingsBtn'); await h.ev(() => document.getElementById('profileBtn').click()); await h.p.waitForTimeout(500); ok(await h.ev(() => !!document.getElementById('adPriv')), 'Europe: ad choices row in the profile'); await h.ctx.close();
  };
  const iap = async plat => {
    console.log('purchases ' + plat); const h = await phone(sOn, { plat }); await h.p.waitForFunction(() => PF.iap.items().length === 4, null, { timeout: 15000 });
    await h.ev(() => __game.setWallet(0)); await h.p.tap('#shopBtn'); await h.pic('shop-' + plat);
    ok((await card(h, 0).innerText()).includes('₺39,99') && (await card(h, 2).innerText()).includes('5.000'), "cards show the store's prices"); const end = plat === 'ios' ? 'finish' : 'ack', use = plat === 'ios' ? 'finish' : 'consume';
    await h.ev(() => { __fake.buy = 'cancel'; }); await card(h, 0).tap(); await h.p.waitForTimeout(300); ok((await h.ev(() => __game.wallet)) === 0 && !(await vis(h, 'iapNote')), 'cancelled: nothing happens, no message');
    await h.ev(() => { __fake.buy = 'error'; }); await card(h, 0).tap(); await h.p.waitForTimeout(300); ok((await h.ev(() => __game.wallet)) === 0 && await vis(h, 'iapNote'), 'failed: nothing given, a message');
    await h.ev(() => { __fake.buy = 'ok'; __log.length = 0; }); await card(h, 0).tap(); await h.p.waitForTimeout(500); const lk = await save(h, 'look'); ok((await h.ev(() => __game.wallet)) === 3000 && ['fes', 'nazar', 'cini'].every(c => lk.owned.includes(c)) && (await h.ev(() => __log.join())) === 'buy starter_pack,' + end, 'starter pack: 3,000 simits, 3 costumes, then closed at the store');
    ok(await card(h, 0).isDisabled(), 'an owned pack cannot be bought twice');
    for (const n of [1, 2]) { await card(h, 2).tap(); await h.p.waitForFunction(w => __game.wallet === w, 3000 + 5000 * n, { timeout: 9000 }); const early = await h.ev(() => __store.open.length); await h.p.waitForFunction(() => !__store.open.length, null, { timeout: 9000 }); ok(early === 1 && (await h.ev(() => __log.at(-1))) === use, `5,000 simits, time ${n}: given at once, closed at the store some seconds later`); }
    await h.ev(() => { __fake.dropFinish = true; }); await card(h, 3).tap(); await h.p.waitForTimeout(6800); const w = await save(h, 'wallet'); ok(w === 28000 && (await h.ev(() => __store.open.length)) === 1, 'app dies before the purchase is closed: goods are saved');
    await h.open(); await h.p.waitForFunction(() => __log.some(x => /consume|finish$/.test(x)), null, { timeout: 15000 }); await h.p.waitForTimeout(400); ok((await save(h, 'wallet')) === 28000 && (await h.ev(() => __store.open.length)) === 0, 'next start closes it and gives nothing twice');
    await h.ev(() => { const t = __buyTx('simit_5000'); __fake.S.open.push(t); __fake.S.owned.push(t); __fake.save(); }); await h.open(); await h.p.waitForFunction(() => __game.wallet === 33000, null, { timeout: 15000 }); ok(true, 'paid but never delivered: arrives at the next start'); await h.p.waitForFunction(() => !__store.open.length, null, { timeout: 9000 });
    if (plat !== 'ios') { await h.ev(() => { const t = __buyTx('simit_15000'); t.isAcknowledged = true; __fake.S.owned.push(t); __fake.save(); }); await h.p.tap('#shopBtn'); await card(h, 3).tap(); await h.p.waitForFunction(() => __game.wallet === 48000, null, { timeout: 9000 }); await h.p.waitForFunction(() => !__store.owned.some(t => t.productIdentifier === 'simit_15000'), null, { timeout: 9000 }); ok(true, 'paid, marked at the store but never used up: delivered instead of "already owned" for ever'); await h.ev(() => __game.setWallet(33000)); await h.p.tap('#closeShop'); }
    await h.ev(() => { __fake.buy = 'pending'; }); await h.p.tap('#shopBtn'); await card(h, 2).tap(); await h.p.waitForTimeout(400); ok((await h.ev(() => __game.wallet)) === 33000 && /onay/i.test(await h.p.innerText('#iapNote')), 'cash payment: nothing yet, a note');
    await h.ev(() => { const t = __buyTx('simit_5000'); __fake.fire('transactionUpdated', t); __fake.fire('transactionUpdated', t); }); await h.p.waitForTimeout(400); ok((await h.ev(() => __game.wallet)) === 38000, 'approved later: delivered once, also when told twice');
    // a new phone: empty save, same store account
    const own = await h.ev(() => JSON.stringify({ open: [], owned: __store.owned, n: __store.n })); await h.ctx.close();
    const n = await phone(sOn, { plat, seed: { __fake: JSON.stringify({ open: [], owned: [], n: 50 }) } }); await n.p.waitForFunction(() => PF.iap.items().length === 4, null, { timeout: 15000 }); await n.p.tap('#shopBtn');
    await n.p.tap('#iapRestore'); await n.p.waitForTimeout(400); const none = await n.p.innerText('#iapNote'); await n.ev(o => Object.assign(__store, JSON.parse(o)), own); await n.p.tap('#iapRestore'); await n.p.waitForTimeout(500); const l2 = await save(n, 'look'); ok(/yok/.test(none) && l2.owned.includes('cini') && /Geri yüklendi/.test(await n.p.innerText('#iapNote')), 'new phone: restore brings the pack back (' + none + ')');
    await n.ev(() => { __fake.offline = true; }); await n.p.tap('#iapRestore'); await n.p.waitForTimeout(400); ok(/Bağlantı/.test(await n.p.innerText('#iapNote')), 'restore without a connection says so'); await n.ctx.close();
  };
  const quiet = async () => {
    console.log('switched off / old app'); const h = await phone(sOff); ok(await h.ev(() => window.PF === undefined), 'off: no adapter in the app'); await h.p.tap('#shopBtn'); const n = await h.p.locator('#shopGrid .shop-it').count(); ok(n === 5, 'off: the shop is as it was'); await h.ctx.close();
    const o = await phone(sOn, { old: true }); await fly(o, 900); ok(!(await vis(o, 'reviveBtn')), 'on, but an old store app without the plugins: no button'); await toTitle(o); await o.p.tap('#shopBtn'); ok((await o.p.locator('#shopGrid .shop-it').count()) === 5 && !(await vis(o, 'iapRestore')), '… and no cards'); await o.ctx.close();
  };
  const fit = async langs => {
    const h = await phone(sOn); for (const l of langs) {
      await h.ev(x => { const s = JSON.parse(localStorage.getItem('simit-martisi-settings') || '{}'); s.lang = x; localStorage.setItem('simit-martisi-settings', JSON.stringify(s)); }, l); await h.open(); await h.p.waitForFunction(() => PF.iap.items().length === 4, null, { timeout: 15000 }); await h.p.tap('#shopBtn'); await h.p.waitForTimeout(150);
      const r = await h.ev(() => { const g = document.getElementById('shopGrid'), R = g.getBoundingClientRect(), out = []; for (const b of g.querySelectorAll('.shop-it')) { const q = b.getBoundingClientRect(); if (q.right > R.right + 3) out.push('card'); for (const e of b.querySelectorAll('.nm,.pay')) { const x = e.getBoundingClientRect(); if (x.right > q.right + 1 || x.left < q.left - 1 || e.scrollWidth > e.clientWidth + 2) out.push(e.textContent); } } const c = document.getElementById('closeShop').getBoundingClientRect(); if (c.bottom > innerHeight) out.push('button below the screen'); return { out, lang: I18N.lang, t: document.getElementById('iapRestore').textContent }; });
      ok(!r.out.length && r.lang === l && (l === 'tr') === (r.t === 'Satın alımları geri yükle'), `shop fits in ${l} ${r.out.join(' | ')}`); if (l === 'ru' || l === 'de') await h.pic('shop-' + l); } await h.ctx.close();
  };
  try { const half = Math.ceil(LANGS.length / 2); const PARTS = { ads: [ads], android: [() => iap('android')], ios: [() => iap('ios')], off: [quiet, eu], fit: [() => fit(LANGS.slice(0, half)), () => fit(LANGS.slice(half))] };
    for (const g of process.env.PART ? process.env.PART.split(',').map(k => PARTS[k]) : [[ads, ...PARTS.android], [...PARTS.ios, quiet, eu], PARTS.fit]) await Promise.all(g.map(f => f().catch(e => ok(false, e.message.split('\n')[0])))); }
  finally { await b.close(); sOn.close(); sOff.close(); for (const d of [dOn, dOff]) fs.rmSync(d, { recursive: true, force: true }); }
  console.log(bad ? `MONEY FAILED (${bad})` : 'MONEY OK'); process.exit(bad ? 1 : 0);
})();
