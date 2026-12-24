// ---------------- profil + gerçek sıralama (Supabase) ----------------
// Hesap yok: oyuncu = cihazda saklanan { id, secret, name }. Sunucuda tablolar kapalı, yalnızca RPC'ler açık (supabase/schema.sql).
// anon anahtar herkese açık olabilir; service_role anahtarı asla buraya girmez. Ağ yoksa her çağrı null döner, oyun bozulmaz.
import { store } from './util.js';
import { CITIES } from './cities.js';

const SB_URL = 'https://sznwlsoyssseckgljulb.supabase.co';
const SB_KEY = 'sb_publishable_9L0oBO1uWQKbNaGAfvBBOg_dO8bTWSS'; // publishable: istemcide durabilir
export const KEY_PROFILE = 'simit-martisi-profile';
const KEY_PENDING = 'simit-martisi-pending';
const KEY_OFF = 'simit-martisi-off'; // hesabını silen cihaz: oyuncu yeniden ad girene kadar sunucuya kendiliğinden kaydolmaz
const KEY_INV = 'simit-martisi-invite'; // kullanılmayı bekleyen davet kodu
let invLast = '';
const KEY_GIFT = 'simit-martisi-gift'; // sunucudan gelen, cüzdana henüz eklenmemiş hediye simit // gönderilemeyen skor: { week, run, score, dist, city }

// yerel geliştirmede (localhost) canlı sıralamaya bağlanılmaz: test oturumları sahte oyuncu açmasın. Bağlanmak için adrese ?net=1 ekle.
const LOCAL = (() => { try { return /^(localhost|127\.|\[::1\])/.test(location.hostname) && !/[?&]net=1/.test(location.search); } catch (e) { return false; } })();
export const netOn = () => !LOCAL && !!(SB_URL && SB_KEY);
// null: ağ yok / sunucu cevap vermedi (sonra yeniden denenir) · REJECT: sunucu reddetti (yeniden denemenin anlamı yok)
const REJECT = { rejected: true };
let gone = false; // sunucu "unknown player" dedi: cihazdaki kimlik sunucuda yok (hesap silinmiş; Android yedeği ya da diske yetişmeyen kayıt eskisini geri getirmiş)
// güvenilir saat: sunucu cevabının Date başlığı + telefon saatinden bağımsız sayaç (performance.now). Telefonun saati ileri alınınca
// günlük haklar (bedava çark, günlük sınırlar) yenilenmesin. Sunucuya hiç ulaşılamadıysa telefonun saati kullanılır
// performance.now telefon uykudayken durur: geçen süre ikisinin büyüğü (uykudan sonra gün yine döner; saati ileri alıp geri çekmeyi main.js ahead() yakalar)
let srvAt = 0, perfAt = 0, dateAt = 0;
export const nowMs = () => (srvAt ? srvAt + Math.max(performance.now() - perfAt, Date.now() - dateAt) : Date.now());
async function rpc(fn, args) {
  if (!netOn()) return null;
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 5000);
  try {
    const res = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST', signal: ctl.signal, cache: 'no-store',
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    const sd = Date.parse(res.headers.get('Date') || ''); if (sd) { srvAt = sd + 500; perfAt = performance.now(); dateAt = Date.now(); } // başlık saniyeye yuvarlı: ortası
    if (!res.ok) {
      if (res.status < 400 || res.status >= 500) return null;
      try { if (/unknown player/.test((await res.json()).message || '')) gone = true; } catch (e) {}
      return REJECT;
    }
    return await res.json();
  } catch (e) { return null; } finally { clearTimeout(t); }
}

// ad: kontrol karakteri yok, boşluklar teke iner, 2-16 karakter. Sayım kod noktasıyla (sunucudaki char_length gibi):
// .length emojiyi 2 sayar, sunucu 1 → tek emojili ad burada geçip orada hep reddedilirdi; slice de emojiyi ortadan bölerdi
const cps = s => Array.from(s);
export function cleanName(s) {
  return cps(String(s || '').replace(/[\u0000-\u001f\u007f-\u009f]/g, '').replace(/\s+/g, ' ').trim()).slice(0, 16).join('').trim();
}
export const validName = s => cps(cleanName(s)).length >= 2;
// uygunsuz ad: supabase/schema.sql'deki sm_fold + sm_bad ile aynı listeler ve aynı sadeleştirme (ikisi birlikte güncellenir).
// Benzer harfler (Kiril о, Yunan ο, 0, @ ...) latine çevrilir; BAD adın içinde aranır, WORDS yalnızca tek başına kelimeyse sayılır.
const BAD = ['amcik', 'amck', 'amcuk', 'aminako', 'aminakoy', 'aminaq', 'amk', 'amq', 'arschloch', 'ashole', 'bastard', 'bitch', 'cabron', 'cocksucker', 'cunt', 'dangalak', 'dick', 'dildo', 'fagot', 'fahise', 'fotze', 'fuck', 'gavat', 'gerizekali', 'gilipolas', 'gotlek', 'gotos', 'gotveren', 'hijodeputa', 'hitler', 'hurensohn', 'ibine', 'ibne', 'ipne', 'kahpe', 'kaltak', 'kancik', 'kanirt', 'kerhane', 'kevase', 'kodumun', 'maricon', 'mierda', 'oglanci', 'orosbu', 'orospu', 'orospucocugu', 'orspu', 'pendejo', 'penis', 'pezevenk', 'pickurusu', 'picoglu', 'pijkurusu', 'pijoglu', 'pirn', 'porn', 'porno', 'purn', 'pusi', 'pust', 'pusy', 'putamadre', 'rapist', 'retard', 'serefsiz', 'sex', 'shit', 'skm', 'sktr', 'slut', 'sokuk', 'surtuk', 'vagina', 'whore', 'wichser', 'yalayan', 'yarak', 'yavsak'];
const WORDS = new Set(['ahmak', 'am', 'amin', 'amina', 'amini', 'amq', 'aptal', 'aq', 'bok', 'boktan', 'cock', 'cum', 'dalama', 'got', 'gote', 'gotler', 'gotu', 'gotum', 'gotun', 'kasar', 'lavuk', 'mal', 'niga', 'nigas', 'niger', 'oc', 'pic', 'pice', 'pij', 'pijo', 'pipi', 'pitik', 'salak', 'salaklar', 'sapik', 'seks', 'seksi', 'sexy', 'sg', 'sik', 'sike', 'sikik', 'sikim', 'tasak', 'tasaklar', 'tits', 'yarami']);
const FROM = 'ışğüöçâîûİŞĞÜÖÇ0134578@$!69авеёкмнорстухѕіїјԁүһԛԝАВЕЁКМНОРСТУХЅІЇЈαβεικνορτυχΑΒΕΖΗΙΚΜΝΟΡΤΥΧɑɡ', TO = 'isguocaiuisguocoieastbasiggabeekmhopctyxsiijdyhqwabeekmhopctyxsiijabeikvoptuxabezhikmnoptyxag';
const fold = s => Array.from(String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()).map(c => { const i = FROM.indexOf(c); return i < 0 ? c : TO[i]; }).join('')
  .replace(/[^a-z]+/g, ' ').replace(/(.)\1+/g, '$1').trim(); // kelimeler boşlukla ayrık, tekrar eden harf teke iner
// ad yalnızca Latin/Türkçe harf, rakam, boşluk, . _ - ve emoji içerebilir (Kiril, Yunan, süslü/tam genişlik harfler yasak)
export const oddName = s => /[^A-Za-z0-9 ._çğıöşüÇĞİÖŞÜâîûÂÎÛäëïÿÄËÏßñÑáéíóúÁÉÍÓÚàèìòùÀÈÌÒÙêôÊÔãõÃÕ\u2600-\u27bf\u2b00-\u2bff\u{1f000}-\u{1f0ff}\u{1f200}-\u{1faff}\ufe0f\u200d-]/u.test(String(s).normalize('NFC'));
// sik… türevleri g/q → k sayılarak aranır (sigen, sıgen, sikq...); önünde i varsa sayılmaz (Işıkım, Işıkken, İskender), z'li hâlde müzik/fizik temiz kalsın diye ek listesi dar
const SIK = /(^|[^i])sik(tir|erim|eyim|iyim|ik|is|im|ici|en|ecek|ecem|me|mis|tim|ti)|(^|[^i])sok(ar|ay|tu|ma|sok|uk|ucu|acak|acam)|cak(ar|ay|tim|acak|acam|mali)|dose(ri|yi|di|me|cek|cem)|(^|[^i])zik(tir|erim|eyim|is(?!ev)|en|ecek)|(^|[^ia])sken/;
// ırkçı hakaret (n… / zenci / negro ve bütün türevleri): SLUR kelimelerde, SLUR0 boşluksuz hâlin başında ("ni gga"), SLUR2 çift g'li ham yazımda aranır.
// Serbest kalanlar: Nigar, Nigeria, Shinigami, Yeni Gamer, Montenegro, zincir, benzinci. schema.sql sm_slur ile aynı
const SLUR = /(^|[^e]|the)ni[gq](a(?!r|mi|sh|w)|er(?!ia)|let|nog)|(^| )n[yl][gq](a(?!r)|er)|(^| )n[iyl][gq]s?( |$)|(^| )ni[gq](i|u|o|e)s?( |$)|(^| )neger|(?<!monte)(?<!monte )negr(o(?!ni)|as?( |$)|it)|(?<![ou])zenci(?!r)|(^| )zinci(?!r)/, SLUR0 = /^(ni[gq](a(?!r|mi|sh|w)|er(?!ia))|negro(?!ni)|zenci(?!r)|zinci(?!r))/, SLUR2 = /n[iıİ1!]+[gqğ]{2,}/;
export const rudeName = s => {
  // harf harf yazılan ("s.i.k", "g ö t") tek harflik parçalar birleşir
  const f = fold(s).replace(/(?<=\b[a-z]) (?=[a-z]\b)/g, '').replace(/(.)\1+/g, '$1'), n = f.replace(/ /g, '').replace(/(.)\1+/g, '$1');
  return oddName(s) || SLUR.test(f) || SLUR0.test(n) || SLUR2.test(String(s).toLowerCase()) || BAD.some(w => n.includes(w)) || f.split(' ').some(w => WORDS.has(w)) || [f, n].some(x => SIK.test(x.replace(/[gq]/g, 'k').replace(/(.)\1+/g, '$1'))); // n: boşluksuz hâl ("Kürtsi Kici", "sok sok")
};

export const profile = () => store.get(KEY_PROFILE, null) || {};
// liste sonradan büyüyünce eski uygunsuz ad cihazda kalmasın: ad silinir, menü yeni ad sorar (skor sunucuda kimliğe bağlı, kaybolmaz)
{ const p = profile(); if ((p.name && rudeName(p.name)) || (p.srv && rudeName(p.srv))) { if (rudeName(p.name || '')) p.name = ''; if (rudeName(p.srv || '')) p.srv = ''; p.dirty = false; store.set(KEY_PROFILE, p); } }
// ad seçmeyen de sıralamaya girer: cihaza bir kez "Martı 4821" gibi bir ad verilir; oyuncu ad seçince sunucudaki ad da değişir
function autoName(p) {
  if (!p.auto) { p.auto = 'Martı ' + (1000 + Math.floor(Math.random() * 9000)); store.set(KEY_PROFILE, p); }
  return p.auto;
}
export const myName = () => profile().name || '';
export const shownName = () => { const p = profile(); return p.name || p.srv || p.auto || ''; }; // sıralamada görünen ad (seçilmediyse otomatik)
const myCC = () => {
  const l = (navigator.languages && navigator.languages[0]) || navigator.language || '', m = l.match(/-([A-Za-z]{2})$/);
  return (m ? m[1] : { tr: 'TR', de: 'DE', es: 'ES' }[(window.I18N && window.I18N.lang) || 'tr'] || 'GB').toUpperCase();
};
export const ccOf = () => profile().cc || myCC();

// ad yerelde hemen kaydedilir; sunucuya kayıt/ad değişikliği bağlantı olunca gider (sync)
export function setName(name) {
  const p = profile(), n = cleanName(name);
  if (!validName(n) || rudeName(n)) return false;
  if (p.name !== n) { p.name = n; p.dirty = true; edits++; }
  p.cc = p.cc || myCC();
  store.set(KEY_PROFILE, p); store.set(KEY_OFF, null); // ad girmek = sıralamaya yeniden katılmak
  sync();
  return true;
}

// ülke profilden seçilir: yerelde hemen değişir, sunucuya sync ile gider (bağlantı yoksa sonra)
export function setCountry(cc) {
  if (!/^[A-Z]{2}$/.test(cc)) return false;
  const p = profile();
  if (p.cc !== cc) { p.cc = cc; p.ccDirty = true; edits++; store.set(KEY_PROFILE, p); sync(); }
  return true;
}

let giftDone = false, giftCb = null; // hediye sayfa başına bir kez sorulur
// hediye: sunucu (gifts tablosu) teslim edilmemiş hediyeleri bir kez verir; önce cihaza yazılır, sonra main.js cüzdana ekler
export const onGift = cb => { giftCb = cb; if (+store.get(KEY_GIFT, 0) > 0 || +store.get('simit-martisi-gift-fish', 0) > 0) cb(); };
let syncing = null, lastRank = null, edits = 0; // edits: oyuncunun ad/ülke değişiklik sayacı
// await arasında oyuncu ad/ülke değiştirebilir: eski kopyayı yazmak yeni ülkeyi ezerdi → yazarken taze profile birleştirilir
const save = patch => { const p = Object.assign(profile(), patch); store.set(KEY_PROFILE, p); return p; };
export function sync() { // profil + bekleyen skor; aynı anda tek çalışır. Çalışırken gelen değişiklik için bir tur daha döner
  if (!syncing) syncing = (async () => {
    let e0 = edits, ok = await syncOnce();
    for (let i = 0; ok && i < 2 && e0 !== edits; i++) { e0 = edits; ok = await syncOnce(); }
    return ok;
  })().finally(() => (syncing = null));
  return syncing;
}
async function syncOnce() {
  {
    let p = profile();
    if (!netOn()) return false;
    if (!p.id) {
      if (store.get(KEY_OFF, false)) return false; // silinmiş hesap açılışta/uçuş sonunda yeniden doğmasın
      const r = await rpc('register', { p_name: p.name || autoName(p), p_cc: p.cc || myCC() });
      if (r === REJECT) { save(p.name ? { name: '' } : { auto: '' }); return false; } // sunucu adı kabul etmedi: menüde yeniden sorulur
      if (!r || !r.id) return false;
      const sentCC = p.cc || myCC(), now = profile();
      // ülke kayıtla birlikte gitti; kayıt sürerken değiştiyse işaretli kalır, bir sonraki turda set_cc ile gider
      p = save(Object.assign({ id: r.id, secret: r.secret, srv: r.name, dirty: !!now.name && now.name !== p.name, ccDirty: !!now.cc && now.cc !== sentCC }, now.name && now.name === p.name ? { name: r.name } : {}));
    } else if (p.dirty) {
      const sent = p.name, n = await rpc('rename', { p_id: p.id, p_secret: p.secret, p_name: sent });
      if (n === null) return false;
      const changed = profile().name !== sent; // istek giderken yeni ad yazıldı: o ad işaretli kalır
      if (n === REJECT) p = save(changed ? {} : { name: p.srv === p.auto ? '' : p.srv || '', dirty: false });
      else p = save(changed ? { srv: n } : { name: n, srv: n, dirty: false });
    }
    if (p.ccDirty && p.id) {
      const sent = p.cc, c = await rpc('set_cc', { p_id: p.id, p_secret: p.secret, p_cc: sent });
      // reddedilirse yerelde kalır, sonraki sync'te yeniden denenir; istek giderken ülke yine değiştiyse işaret kalır
      if (c !== null && c !== REJECT && profile().cc === sent) p = save({ ccDirty: false });
    }
    // martı seviyesi sıralamada görünür: değiştikçe bir kez gönderilir (sunucu yalnız artışı kabul eder)
    const lv = +((store.get('simit-martisi-rank', null) || {}).lv) || 0;
    if (p.id && lv > (p.lvSent || 0)) {
      const r = await rpc('set_level', { p_id: p.id, p_secret: p.secret, p_lv: lv });
      if (r !== null) p = save({ lvSent: r === REJECT ? lv : r });
    }
    // sıralama kalıcı oldu: bilet gelmeden (ya da çevrimdışı) yapılmış cihaz rekoru sunucuda yoktu → bir kez yüklenir
    const best = +store.get('simit-martisi-best', 0) || 0;
    if (!p.claimed && best > 0) {
      const c = await rpc('claim_best', { p_id: p.id, p_secret: p.secret, p_score: best });
      if (c === null) return false;
      p = save({ claimed: true });
    }
    // davet linkiyle / koduyla gelen: ilk 400 m'lik uçuştan sonra kod kendiliğinden kullanılır ('fly' = henüz uçmadı, beklenir).
    // Uçuştaki kontrol noktası (run_mark) sunucuya uçarken gider; kabul edilince ödül hemen aşağıda hediye olarak alınır
    const ic = store.get(KEY_INV, '');
    if (ic && p.id) {
      const r = await rpc('invite_claim', { p_id: p.id, p_secret: p.secret, p_code: ic });
      if (typeof r === 'string' && r !== 'fly') { store.set(KEY_INV, ''); invLast = r; if (r === 'ok') { p = save({ refUsed: true }); giftDone = false; } }
    }
    if (!giftDone) {
      // claim_gifts3: { simit, fish, notes: ['week:N', 'msg:Metin', ...] } (haftalık ödülde N = sıra; msg = hediye ekranındaki özel mesaj)
      gone = false;
      const g = await rpc('claim_gifts4', { p_id: p.id, p_secret: p.secret }); // claim_gifts4: 3 ile aynı + 'open:<şehir>' (eski istemci bu satırlara dokunmaz)
      // silinmiş hesabın kimliği geri geldiyse: yerel kimlik unutulur, silinmiş sayılır (ad girince yeniden katılır); ilerleme cihazda kalır
      if (g === REJECT && gone) { store.set(KEY_OFF, true); store.set(KEY_PROFILE, null); store.set(KEY_PENDING, null); edits++; return false; }
      if (g !== null && g !== REJECT) {
        giftDone = true;
        const s = Math.max(0, +(g && g.simit) || 0), f = Math.max(0, +(g && g.fish) || 0);
        const wk = ((g && g.notes) || []).map(x => /^week:(\d+)$/.exec(x)).filter(Boolean).map(m => +m[1]);
        if (wk.length) store.set('simit-martisi-gift-week', Math.min(...wk));
        const msg = ((g && g.notes) || []).map(String).filter(x => x.startsWith('msg:')).map(x => x.slice(4, 124)).pop();
        if (msg) store.set('simit-martisi-gift-msg', msg);
        // davet: 'inv:in' (kod kullanan) · 'inv:out:<ad>' (davet eden). Hediye ekranı buna göre yazar
        const inv = ((g && g.notes) || []).map(String).filter(x => x.startsWith('inv:')).map(x => (x === 'inv:in' ? '*' : x.slice(8, 40))).pop();
        if (inv) store.set('simit-martisi-gift-inv', inv);
        // 'open:<şehir>': o şehre kadar bütün şehirler bitmiş sayılır (harita açılır). Destek için: veritabanından tek oyuncuya gönderilir
        for (const id of ((g && g.notes) || []).map(String).filter(x => x.startsWith('open:')).map(x => x.slice(5))) {
          const to = CITIES.findIndex(c => c.id === id);
          for (const c of CITIES.slice(0, Math.max(0, to))) if ((+store.get(c.routeKey, 0) || 0) < c.stops.length - 1) store.set(c.routeKey, c.stops.length - 1);
        }
        if (f) store.set('simit-martisi-gift-fish', (+store.get('simit-martisi-gift-fish', 0) || 0) + f);
        if (s) store.set(KEY_GIFT, (+store.get(KEY_GIFT, 0) || 0) + s);
        if ((s || f) && giftCb) giftCb();
      }
    }
    const q = store.get(KEY_PENDING, null);
    if (q) {
      const ago = q.at ? Math.max(0, Math.round((Date.now() - q.at) / 1000)) : 0;
      const r = await rpc('submit_score2', { p_id: p.id, p_secret: p.secret, p_run: q.run || null, p_score: q.score, p_dist: q.dist, p_city: q.city, p_secs: q.secs == null ? null : q.secs, p_ago: Math.min(ago, 1e8) });
      if (r === null) return false; // skor gitmedi: yeni bilet alınmasın (sunucu çevrimdışı uçuşu son biletten beri geçen süreyle denetler)
      if (r !== REJECT) lastRank = r;
      const now = store.get(KEY_PENDING, null); // istek giderken daha iyi bir skor yazıldıysa o kalır
      if (now && now.score === q.score) store.set(KEY_PENDING, null); // reddedilen skor bırakılır (sunucuda score_rejects'te durur)
    }
    return true;
  }
}

// uçuş başı: sunucudan bilet. Skor bu biletin alındığı andan beri geçen süreye göre denetlenir;
// bileti olmayan uçuş (uçuş başında ağ yok) uçuş süresiyle saklanır, internet gelince gönderilir (submit_score2).
let runP = null, runId = null; // runId: bu uçuşun bileti (sayfa kapanırken skoru saklamak için eşzamanlı lazım)
export function startRun() {
  runId = null;
  runP = (async () => {
    if (!netOn()) return null;
    const ok = await sync(), p = profile();
    if (!ok || !p.id) return null;
    const r = await rpc('start_run', { p_id: p.id, p_secret: p.secret });
    return (runId = typeof r === 'string' ? r : null);
  })();
}
export const runTicket = () => runId;
export function resumeRun(id) { runId = id || null; runP = Promise.resolve(runId); } // yarım uçuş aynı biletle sürer
// uçuş kontrol noktası: oyun her 400 m'de çağırır, beklenmez (ağ yoksa sessizce geçer)
export function markRun(d) { const p = profile(); if (runId && p.id) rpc('run_mark', { p_id: p.id, p_secret: p.secret, p_run: runId, p_dist: Math.floor(d) }); }
// uçuş yarıda kalırken (sekme gizlendi, sayfa yenilendi/kapandı): skor bekleyen olarak saklanır, sonraki açılışta sync onu gönderir.
// Bilet bir gün geçerli; sunucu süreyi biletten sayar, geç gelen skor yine akla yatkın kalır.
export function stashScore(score, dist, city, secs) {
  if (!netOn() || !(score > 0) || store.get(KEY_OFF, false)) return; // hesabını silen cihaz skor biriktirmez
  const q = store.get(KEY_PENDING, null);
  if (!q || score > q.score) store.set(KEY_PENDING, { run: runId, score, dist, city, secs: Math.ceil(secs), at: Date.now() });
}

// uçuş sonu: dönen değer sıra ya da null (ağ yok: skor cihazda bekler, açılışta / internet gelince / sonraki uçuşta gider)
export async function submitScore(score, dist, city, secs) {
  stashScore(score, dist, city, secs); // beklemeden önce: uygulama hemen kapatılırsa skor kaybolmasın
  const run = runP ? await runP : null, q = store.get(KEY_PENDING, null);
  if (run && q && !q.run && q.score === score) { q.run = run; store.set(KEY_PENDING, q); } // bilet uçuş bittikten sonra geldiyse
  if (syncing) await syncing; // yarıda kalan eşitleme bu skoru görmemiş olabilir
  lastRank = null;
  return (await sync()) ? lastRank : null;
}

// { week, ends, total, top:[{rank,name,cc,score,me}], me:{rank,score}|null, prev:{week,rank,total}|null } ya da null
// günlük ödül sunucuda: aynı ağ + aynı tarayıcı günde bir kez alır (kayıtlar silinse de). act: peek | claim | save
// günlük ödül oyuncu kimliğine bağlı (IP değil): telefonun IP'si değişince seri 1. güne düşmez. Kayıt henüz gitmediyse eski yol
// günlük balık sınırı sunucuda, oyuncu kimliğine bağlı: take=true yakalananı sayar; dönen bugünkü sayı (ağ yoksa null)
export const fishDayRpc = take => { const p = profile(); return p.id && p.secret ? rpc('fish_day', { p_id: p.id, p_secret: p.secret, p_take: !!take }) : Promise.resolve(null); };
// cihazdaki son alım (main.js KEY_DAILY) da gider: kimliğe geçişte IP değişmişse sunucu eski seriyi bununla bulur
export const dailyRpc = act => {
  const p = profile(); if (!(p.id && p.secret)) return rpc('daily', { p_act: act });
  const d = store.get('simit-martisi-daily', null) || {}, m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(d.last || ''), ok = !!m && Number.isInteger(d.streak); // dayKey sıfırsız yazar: 2026-11-1
  const last = ok ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : null;
  return rpc('daily', { p_act: act, p_id: p.id, p_secret: p.secret, p_last: last, p_streak: ok ? d.streak : null });
};

export async function fetchBoard() {
  await sync();
  const b = await rpc('get_board', { p_id: profile().id || null });
  // ad sunucuda değiştirildiyse (uygunsuz ad cezası) cihazdaki ad da ona döner
  const p = profile(), sn = b && b.me && b.me.name;
  if (sn && p.id && !p.dirty && sn !== p.srv) { p.srv = sn; if (p.name || !/^Martı \d{4}$/.test(sn)) p.name = sn; store.set(KEY_PROFILE, p); } // "Martı ####" verildiyse ad yeniden sorulur
  return b;
}

// ---------------- cihaz taşıma (yeni telefon, mağaza uygulaması, başka tarayıcı) ----------------
// Eski cihaz kod alır: simit-martisi* kayıtlarının ham kopyası sunucuya gider (transfer_make, 15 dk, tek kullanım).
// Yeni cihaz kodu girer: kimlik + kopya gelir, buradaki ilerleme silinir, sayfa yenilenir. Taşınmayanlar: profil (sunucudan
// yeniden kurulur), bekleyen skor, gelmiş hediyeler (iki cihazda birden cüzdana eklenmesin), cihaz ayarları, sıfırlama işaretleri.
const NO_MOVE = /^simit-martisi-(profile|pending|gift|gift-fish|gift-week|gift-msg|gift-inv|invite|settings|spin-warn|quality|cap)$|-reset-/;
const movable = k => !!k && k.startsWith('simit-martisi') && !NO_MOVE.test(k);
export const fmtCode = c => String(c || '').replace(/^(.{4})(.{4})$/, '$1-$2');
// dönen: kod | 'net' (ağ yok) | 'err' (sunucu reddetti)
export async function makeMoveCode() {
  if (!netOn()) return 'net';
  await sync();
  const p = profile();
  if (!p.id) return 'net';
  const data = {};
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (movable(k)) data[k] = localStorage.getItem(k); } } catch (e) { return 'err'; }
  const r = await rpc('transfer_make', { p_id: p.id, p_secret: p.secret, p_data: data });
  return typeof r === 'string' ? r : r === null ? 'net' : 'err';
}
// Profil → Hesabımı sil: sunucudaki oyuncu kaydı (ad, skorlar) silinir; cihazdaki ilerleme kalır.
// dönen: 'ok' | 'net' (bağlantı yok) | 'err'. Sunucu false derse kayıt zaten yok: yerel profil yine silinir.
export async function deleteAccount() {
  if (syncing) await syncing.catch(() => {});
  const p = profile();
  if (p.id) {
    if (!netOn()) return 'net';
    const r = await rpc('delete_player', { p_id: p.id, p_secret: p.secret });
    if (r === null) return 'net';
    if (r !== true && r !== false) return 'err'; // 4xx (ör. fonksiyon yok) → yereli silme, kayıt sunucuda kalır
  }
  store.set(KEY_OFF, true); store.set(KEY_PROFILE, null); store.set(KEY_PENDING, null); edits++;
  return 'ok';
}
// ---------------- arkadaş daveti (sunucu: invite_code / invite_claim) ----------------
// Kod 6 harf/rakam. Linkle gelen (?davet=KOD) ya da Profil'de kod yazan oyuncunun kodu KEY_INV'de bekler, ilk 400 m'lik uçuştan sonra kullanılır.
export const cleanInvite = c => String(c || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 12);
export function setInvite(code) {
  const c = cleanInvite(code), p = profile();
  if (c.length !== 6 || p.refUsed || (p.ref && p.ref === c)) return false;
  store.set(KEY_INV, c); invLast = ''; return true;
}
export const pendingInvite = () => store.get(KEY_INV, '') || '';
export const inviteResult = () => invLast; // son kullanma denemesinin sonucu: ok | bad | self | used | old | ''
// dönen: { code, n (davet ettiklerin), used (kod kullandın mı) } | 'net'
export async function inviteInfo() {
  if (!netOn()) return 'net';
  await sync();
  const p = profile();
  if (!p.id) return 'net';
  const r = await rpc('invite_code', { p_id: p.id, p_secret: p.secret });
  if (!r || r === REJECT || !r.code) return 'net';
  const n = +r.n || 0;
  save({ ref: r.code, refUsed: !!r.used || !!p.refUsed, refN: n });
  if (n > (+p.refN || 0)) { giftDone = false; sync(); } // yeni katılan arkadaşın ödülü sayfa yenilenmeden gelsin
  return { code: r.code, n: +r.n || 0, used: !!r.used };
}
// Profil'de yazılan kod: hemen denenir. dönen: ok | fly (uçunca kullanılacak, beklemede) | bad | self | used | old | net
export async function useInvite(code) {
  const c = cleanInvite(code);
  if (c.length !== 6) return 'bad';
  const p = profile();
  if (p.refUsed) return 'used';
  if (p.ref && p.ref === c) return 'self';
  if (!netOn()) return 'net';
  store.set(KEY_INV, c); invLast = '';
  await sync();
  if (store.get(KEY_INV, '')) return profile().id ? 'fly' : 'net';
  return invLast || 'net';
}
// dönen: 'ok' (yükleniyor) | 'net' | 'bad' (kod yanlış ya da süresi geçti)
export async function claimMoveCode(code) {
  if (!netOn()) return 'net';
  const p = profile();
  const r = await rpc('transfer_claim', { p_code: String(code || ''), p_old_id: p.id || null, p_old_secret: p.secret || null });
  if (r === null) return 'net';
  if (r === REJECT || !r || !r.id || !r.secret || !r.data || typeof r.data !== 'object') return 'bad';
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (movable(k) || /^simit-martisi-(profile|pending|gift|gift-fish|gift-week|gift-msg|gift-inv|invite)$/.test(k)) localStorage.removeItem(k); }
    for (const [k, v] of Object.entries(r.data)) if (movable(k) && typeof v === 'string') localStorage.setItem(k, v);
    const auto = /^Martı \d{4}$/.test(r.name || ''); // otomatik ad taşınırsa menü yine ad sorar
    localStorage.setItem(KEY_PROFILE, JSON.stringify({ id: r.id, secret: r.secret, name: auto ? '' : r.name, srv: r.name, auto: auto ? r.name : '', cc: r.cc, claimed: true, dirty: false, ccDirty: false }));
  } catch (e) { return 'bad'; }
  store.locked = true;
  return 'ok';
}
