/* Simit Martısı: rewarded ads (AdMob) and in-app purchases (App Store / Google Play) for the store app.
   SWITCHED OFF: the code below sits behind "//~ " and app/build.py leaves this file out of the app.
   Switch it with `python app/money.py ads on`, `python app/money.py iap on` or `python app/money.py all off`; never strip the slashes by hand.
   The game side (shop cards, granting) is in docs/js/main.js between the same markers. It talks to this file through window.PF only,
   so an old store app without the plugins, the website and the portal copy just show no cards. */

// [ADS|IAP]
//~ (function () {
//~   'use strict';
//~   var C = window.Capacitor;
//~   if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
//~   var CFG = __MONEY__; // app/money.json, written in by app/build.py
//~   var OS = C.getPlatform() === 'ios' ? 'ios' : 'android';
//~   var plug = function (n) { return C.isPluginAvailable(n) ? (C.Plugins && C.Plugins[n]) || C.registerPlugin(n) : null; };
//~   var game = null; // { mute(bool) } given by main.js
//~   var G = function () { return window.__game; };
//~   var calm = function () { var g = G(); return !!g && g.state === 'title' && !g.busy; }; // on the menu with no panel open
//~   var PF = window.PF = {
//~     app: true, bind: function (g) { game = g; },
//~     canReward: function () { return false; }, rewarded: function (cb) { cb(false); }
//~   };
// [/ADS|IAP]

// [ADS]
//~   // ---------------------------------------------------------------- rewarded ads
//~   // Only ads the player asks for: no banner, nothing between flights. Always non-personalised (npa), rated for everyone.
//~   // Nothing starts before the first finished flight: a new player never meets a consent form before the game.
//~   (function () {
//~     var A = plug('AdMob'); if (!A) return;
//~     var OPT = { adId: CFG.ads[OS].rewarded, isTesting: !!CFG.ads.test, npa: true };
//~     var MAX_AGE = 50 * 60e3; // a loaded ad is only good for an hour
//~     var on = false, starting = false, flown = false, readyAt = 0, loading = false, retryAt = 0, wait = 30e3;
//~     var cb = null, earned = false, guard = 0;
//~     var ready = function () { return readyAt > 0 && Date.now() - readyAt < MAX_AGE; };

//~     function start() {
//~       starting = true;
//~       A.requestConsentInfo().then(function (i) {
//~         return i.status === 'REQUIRED' && i.isConsentFormAvailable ? A.showConsentForm() : i;
//~       }).then(function (i) {
//~         if (!i.canRequestAds) { starting = false; retryAt = Date.now() + 600e3; return; }
//~         return A.initialize({ maxAdContentRating: 'General' }).then(function () { on = true; });
//~       }).catch(function () { starting = false; retryAt = Date.now() + 60e3; }); // no network: try again later
//~     }
//~     function load() {
//~       loading = true;
//~       A.prepareRewardVideoAd(OPT).then(function () { readyAt = Date.now(); wait = 30e3; }, function () {
//~         readyAt = 0; retryAt = Date.now() + wait; wait = Math.min(wait * 2, 600e3);
//~       }).then(function () { loading = false; });
//~     }
//~     setInterval(function () {
//~       var g = G(); if (!g || document.hidden) return;
//~       if (g.state === 'over') flown = true;
//~       if (Date.now() < retryAt) return;
//~       if (!on) { if (!starting && flown && calm()) start(); return; }
//~       if (!ready() && !loading && !cb && (g.state === 'title' || g.state === 'over')) load(); // never during a flight
//~     }, 1000);

//~     // the reward arrives while the ad is still on the screen: the game goes on only after the ad is closed
//~     function done() {
//~       if (!cb) return;
//~       clearTimeout(guard); var f = cb, ok = earned; cb = null; earned = false;
//~       if (game) game.mute(false);
//~       f(ok);
//~     }
//~     A.addListener('onRewardedVideoAdShowed', function () { clearTimeout(guard); });
//~     A.addListener('onRewardedVideoAdReward', function () { earned = true; });
//~     A.addListener('onRewardedVideoAdDismissed', function () { setTimeout(done, 200); });
//~     A.addListener('onRewardedVideoAdFailedToShow', function () { earned = false; done(); });
//~     PF.canReward = function () { return on && ready() && !cb; };
//~     PF.rewarded = function (f) {
//~       if (!PF.canReward()) { f(false); return; }
//~       cb = f; earned = false; readyAt = 0; // an ad can be shown once
//~       if (game) game.mute(true);
//~       guard = setTimeout(done, 8000); // the SDK never opened the ad: do not leave the player stuck
//~       A.showRewardVideoAd().catch(function () { setTimeout(done, 300); }); // closed too early or failed: nothing earned
//~     };
//~     // Europe: the player must be able to change the ad choice later (Settings row, only where the law asks for it)
//~     PF.adPrivacy = function () { return A.requestConsentInfo().then(function (i) { return i.privacyOptionsRequirementStatus === 'REQUIRED'; }, function () { return false; }); };
//~     PF.openAdPrivacy = function () { return A.showPrivacyOptionsForm().catch(function () {}); };
//~   })();
// [/ADS]

// [IAP]
//~   // ---------------------------------------------------------------- purchases
//~   // once: bought one time, comes back with "Restore purchases". use: used up at once, can be bought again.
//~   // Order matters: 1) the store takes the money, 2) main.js puts the goods into the save (PF.grant), 3) only then the purchase is
//~   // finished at the store. If the app dies in between, the purchase is still open and recover() delivers it at the next start;
//~   // main.js remembers delivered purchases, so nothing is given twice. The plugin must never finish a purchase by itself: it starts
//~   // before this file does, so that is said in capacitor.config.json (NativePurchases.autoFinishTransactions), not only in configure().
//~   (function () {
//~     var P = plug('NativePurchases'); if (!P) return;
//~     var ITEMS = CFG.iap.items, list = [], busy = false, missed = false, opened = false, tryAt = 0, given = {};
//~     var kindOf = function (id) { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i].kind; return null; };
//~     // the Android plugin closes its billing client after every call: calls must not overlap
//~     var tail = Promise.resolve(), one = function (f) { var r = tail.then(f); tail = r.catch(function () {}); return r; };
//~     var INAPP = 'inapp';
//~     // Android sends the raw number: "1" bought, "2" still pending (cash payment). iOS has no such field.
//~     var paid = function (t) { return !t.revocationDate && !t.verificationError && (t.purchaseState === undefined || t.purchaseState === '1' || t.purchaseState === 'PURCHASED'); };

//~     function settle(t) { // deliver, then close at the store
//~       var kind = kindOf(t.productIdentifier);
//~       var g = kind && paid(t) && PF.grant ? PF.grant(t.productIdentifier, kind, String(t.purchaseToken || t.transactionId)) : 0; // 2 given now, 1 was given before
//~       if (!g) return Promise.resolve(false);
//~       if (g === 2) given[t.productIdentifier] = true;
//~       if (OS === 'android' && t.isAcknowledged && kind === 'once') return Promise.resolve(true);
//~       // Simits just given: the web view writes the save to the disk some seconds later, so the store waits for that (the next call waits in
//~       // the queue behind it). Not closed, or the app dies first: recover() closes it next time.
//~       one(function () { return new Promise(function (r) { setTimeout(r, g === 2 && kind === 'use' ? 6000 : 0); }).then(function () {
//~         return OS === 'ios' ? P.finishTransaction({ transactionId: String(t.transactionId) })
//~           : kind === 'use' ? P.consumePurchase({ purchaseToken: t.purchaseToken }) : P.acknowledgePurchase({ purchaseToken: t.purchaseToken });
//~       }); }).catch(function () {});
//~       return Promise.resolve(kind === 'once' || g === 2);
//~     }
//~     function settleAll(a) { return (a || []).reduce(function (p, t) { return p.then(function (n) { return settle(t).then(function (ok) { return n + (ok ? 1 : 0); }); }); }, Promise.resolve(0)); }
//~     function recover() { // open purchases first, then what this store account owns: one-time packs, and on Android simits not used up yet
//~       return one(function () { return P.getUnfinishedTransactions(); }).then(function (r) { return settleAll(r.transactions); }, function () { return 0; }).then(function () {
//~         return one(function () { return P.getPurchases({ productType: INAPP, onlyCurrentEntitlements: true }); });
//~       }).then(function (r) { return settleAll(r.purchases); });
//~     }
//~     function open() {
//~       opened = true;
//~       one(function () { return P.configure({ autoFinishTransactions: false }); }).then(function () {
//~         return one(function () { return P.isBillingSupported(); });
//~       }).then(function (r) {
//~         if (!r.isBillingSupported) throw 0;
//~         return one(function () { return P.getProducts({ productIdentifiers: ITEMS.map(function (i) { return i.id; }), productType: INAPP }); });
//~       }).then(function (r) {
//~         list = ITEMS.map(function (i) { // shown only when the store really sells it, with the store's own price text
//~           var p = (r.products || []).filter(function (q) { return q.identifier === i.id; })[0];
//~           return p && { id: i.id, kind: i.kind, price: p.priceString };
//~         }).filter(Boolean);
//~         return recover();
//~       }).catch(function () { if (!list.length) { opened = false; tryAt = Date.now() + 120e3; } });
//~     }
//~     setInterval(function () { if (!opened && calm() && PF.grant && Date.now() > tryAt) open(); }, 1000);
//~     // approved later (cash payment, parent's approval), or bought on another device
//~     P.addListener('transactionUpdated', function (t) { if (busy) missed = true; else if (PF.grant) settle(t); });

//~     PF.iap = {
//~       items: function () { return list; },
//~       buy: function (id) { // → 'ok' | 'cancel' | 'pending' | 'error'
//~         var kind = kindOf(id); if (busy || !kind) return Promise.resolve('cancel');
//~         busy = true; given = {};
//~         return one(function () {
//~           return P.purchaseProduct({ productIdentifier: id, productType: INAPP, quantity: 1, isConsumable: kind === 'use', autoAcknowledgePurchases: false });
//~         }).then(function (t) { return settle(t).then(function (ok) { return ok ? 'ok' : 'pending'; }); }, function (e) {
//~           var s = String((e && e.code) || '') + ' ' + String((e && e.message) || '');
//~           if (/ALREADY_OWNED/i.test(s)) return recover().then(function (n) { return given[id] || (n && kind === 'once') ? 'ok' : 'error'; }, function () { return 'error'; });
//~           return /PENDING/i.test(s) ? 'pending' : /CANCEL/i.test(s) ? 'cancel' : 'error';
//~         }).then(function (r) { busy = false; if (missed) { missed = false; recover().catch(function () {}); } return r; });
//~       },
//~       restore: function () { // → number of packs found, -1 without a connection
//~         return one(function () { return P.restorePurchases(); }).then(recover).catch(function () { return -1; });
//~       }
//~     };
//~   })();
// [/IAP]

// [ADS|IAP]
//~ })();
// [/ADS|IAP]
