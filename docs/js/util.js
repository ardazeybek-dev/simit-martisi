import * as THREE from 'three';

export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = a => a[(Math.random() * a.length) | 0];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));
// tohumlu rastgele (mulberry32) ve metin karması: günün uçuşunda herkes aynı rotayı uçar
export function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hash = (...parts) => { let h = 2166136261; for (const ch of parts.join('|')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

// küçük, güvenli localStorage sarmalayıcısı (gizli sekmede patlamasın)
// a damaged save must never keep the game from opening: a value of another kind than the default (list, object, number) counts as missing
const sameKind = (v, d) => Array.isArray(d) ? Array.isArray(v) : typeof d === 'number' ? Number.isFinite(v) : d && typeof d === 'object' ? !!v && typeof v === 'object' && !Array.isArray(v) : true;
export const store = {
  get(k, d) { try { const s = localStorage.getItem(k), v = s === null ? d : JSON.parse(s); return sameKind(v, d) ? v : d; } catch (e) { return d; } },
  set(k, v) { if (store.locked) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  locked: false, // hesap taşınınca sayfa yenilenene dek kimse yazmasın (kapanırken eski bellek taşınan kaydı ezmesin)
};
// tek seferlik sıfırlama: işaret anahtarı yoksa bu cihazdaki bütün kayıtlar (cüzdan, rekor, görev, rozet...) silinir, ayarlar kalır.
// Herkesi yeniden sıfırdan başlatmak gerekirse RESET_MARK değiştirilir. util.js ilk yüklenen modül: main.js kayıtları okumadan çalışır.
const RESET_MARK = 'simit-martisi-reset-2026-10-31';
try {
  if (!localStorage.getItem(RESET_MARK)) {
    const keep = ['simit-martisi-settings'];
    for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.startsWith('simit-martisi') && !keep.includes(k)) localStorage.removeItem(k); }
    localStorage.setItem(RESET_MARK, '1');
  }
} catch (e) {}
// ikinci sıfırlama: yalnızca harcanabilir şeyler (simit cüzdanı, balık, kostümler, güç yükseltmeleri, günün indirimi); rekor ve sıralama kalır
const ECO_MARK = 'simit-martisi-eco-reset-2026-11-09';
try {
  if (!localStorage.getItem(ECO_MARK)) {
    for (const k of ['wallet', 'fish', 'look', 'upgrades', 'deal']) localStorage.removeItem('simit-martisi-' + k);
    localStorage.setItem(ECO_MARK, '1');
  }
} catch (e) {}

// başarımlar sıfırlanır (sayaçlar, alınan ödüller, rozetler); yalnızca rekor mesafe ve puan kalır (rekor şamandırası bundan okunur)
const ACH_MARK = 'simit-martisi-ach-reset-2026-11-09';
try {
  if (!localStorage.getItem(ACH_MARK)) {
    const a = JSON.parse(localStorage.getItem('simit-martisi-ach') || 'null'), st = (a && a.st) || {};
    if (a) localStorage.setItem('simit-martisi-ach', JSON.stringify({ st: { maxDist: st.maxDist || 0, maxScore: st.maxScore || 0 }, got: {} }));
    localStorage.setItem(ACH_MARK, '1');
  }
} catch (e) {}

// Kit: birçok parçayı tek bir vertex-renkli geometriye birleştirir → tek draw call
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const _c = new THREE.Color();
// sRGB kanal (0-255) → çalışma rengi (lineer): Color.setHex'in her köşede üç kez pow hesabı yerine tablo (sonuç birebir aynı)
export const LIN = new Float64Array(256);
for (let i = 0; i < 256; i++) LIN[i] = _c.setHex(i).b;
const setHexFast = (c, h) => { c.r = LIN[(h >> 16) & 255]; c.g = LIN[(h >> 8) & 255]; c.b = LIN[h & 255]; return c; };
// tembel kurulum: kitLazy(true) iken add() kopyalamaz, build() boş geometri döndürür; asıl iş kitJobs kuyruğuna girer ve kitStep(ms)
// her karede birkaç ms çalışarak bitirir. Menü manzarası telefonda tek seferde 1-3 sn donduruyordu (müzik de kesiliyordu).
let lazy = false;
const jobs = [];
export const kitLazy = on => { lazy = on; };
export const kitIdle = () => !jobs.length;
export const kitJob = it => { jobs.push(it); }; // dışarıdan iş: kuyrukta sırayla, kendi içinde yield ile bölünür
const jobRand = seeded(0x51a7); // kuyruktaki renk fonksiyonları zar atarsa uçuşun (günün uçuşu tohumlu) zarına dokunmasın
export function kitStep(ms) { // kuyruk bittiyse true
  const end = performance.now() + ms, R = Math.random;
  Math.random = jobRand;
  try {
    while (jobs.length) {
      if (jobs[0].next().done) jobs.shift();
      if (performance.now() > end) break;
    }
  } finally { Math.random = R; }
  return !jobs.length;
}
// uzun maketler (160 m'lik yol gövdeleri): kurucu bir üreteç (function*), döngü koşullarındaki `(yield, ...)` durak yeridir.
// Normal çağrı baştan sona kurar. steps() ile işaretli önceden kurulum işi stepJob ile karelere bölünür; bitmeden uçuşta lazım olursa kalanı o an tamamlanır.
let slicing = false, sliced = null;
export const steps = f => { f.steps = true; return f; };
export function onceSteps(cache, key, build) {
  let e = cache.get(key);
  if (e && !e.next) return e;
  if (!e) cache.set(key, e = build());
  if (slicing) { sliced = { cache, key, it: e }; return null; }
  let r; while (!(r = e.next()).done);
  cache.set(key, r.value); return r.value;
}
export function stepJob(f) { // bir adım atan fonksiyon döner (bitince true); maket zaten hazırsa null
  slicing = true; sliced = null;
  try { f(); } finally { slicing = false; }
  const s = sliced; if (!s) return null;
  return () => {
    if (s.cache.get(s.key) !== s.it) return true; // uçuş bu arada kendisi tamamladı
    const r = s.it.next(); if (r.done) s.cache.set(s.key, r.value);
    return r.done;
  };
}
// three.js'in toNonIndexed'i köşeleri tek tek iter (açılışın en pahalı işlerinden); Kit yalnız konum, normal ve rengi kullanır: doğrudan dizi kopyası
function flat(geo) {
  const ix = geo.index.array, n = ix.length, out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'color']) {
    const at = geo.attributes[name]; if (!at) continue;
    const s = at.itemSize, a = at.array, b = new Float32Array(n * s);
    for (let i = 0, o = 0; i < n; i++) for (let k = 0, j = ix[i] * s; k < s; k++) b[o++] = a[j++];
    out.setAttribute(name, new THREE.BufferAttribute(b, s));
  }
  return out;
}
// ekran boyutu: innerWidth okumak tarayıcıya sayfa düzenini o an hesaplatır (yazı eklendiyse yavaş telefonda ~30 ms). Uçuşta buradan okunur
export const view = { w: innerWidth, h: innerHeight };
export const readView = () => { view.w = innerWidth; view.h = innerHeight; };
addEventListener('resize', readView);
// Aynı düzlemde üst üste binen iki farklı renkli yüz aynı piksel için yarışır: uçarken kenarı tarak gibi titrer (tests/coplanar.cjs listeler).
// Parçaların eksenlere dik düz yüzleri (kutu yüzü, silindir tepesi) düzlemlerine göre toplanır; çakışanlardan küçük olan LIFT kadar öne alınır.
// Yüzün bütün köşeleri birlikte kayar: parça kapalı kalır, aralık açılmaz. Alt yüzlere bakılmaz (görünmez).
const LIFT = 0.012, LIFT_MAX = 3, SAME = 0.004;
function* liftFaces(parts) {
  const planes = new Map(); let seen = 0;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]; if (p.color === null) continue; // hazır gövde kendi içinde düzeltildi
    const a = p.g.attributes.position.array, m = a.length; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let j = 0; j < m; j += 3) { const x = a[j], y = a[j + 1], z = a[j + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    for (let e = 0; e < 5; e++) { // +y, -x, +x, -z, +z
      const k = e ? (e < 3 ? 0 : 2) : 1, s = e && e & 1 ? -1 : 1, d = e === 0 ? y1 : e === 1 ? x0 : e === 2 ? x1 : e === 3 ? z0 : z1, u = (k + 1) % 3 - k, w = (k + 2) % 3 - k, lo = d - 1e-4, hi = d + 1e-4;
      let n = 0, r0 = 1e9, r1 = -1e9, r2 = 1e9, r3 = -1e9;
      for (let j = k; j < m; j += 3) { const v = a[j]; if (v < lo || v > hi) continue; const x = a[j + u], y = a[j + w]; n++; if (x < r0) r0 = x; if (x > r1) r1 = x; if (y < r2) r2 = y; if (y > r3) r3 = y; }
      const area = (r1 - r0) * (r3 - r2); if (n < 3 || !(area > 1e-3)) continue;
      const f = { p, i, k, s, d, r: [r0, r1, r2, r3], lv: 0, area }, key = e * 1e6 + Math.round(d / 0.05), L = planes.get(key); if (L) L.push(f); else planes.set(key, [f]);
    }
    if ((seen += a.length) > 9000) { seen = 0; yield; }
  }
  for (const L of planes.values()) {
    if (L.length < 2) continue;
    L.sort((x, y) => y.area - x.area || x.i - y.i); // büyük yüz yerinde kalır, ayrıntı öne çıkar
    for (let i = 1; i < L.length; i++) {
      const f = L[i], r = f.r;
      for (let j = 0; j < i; j++) {
        const g = L[j], q = g.r; if (g.lv < f.lv || g.p.color === f.p.color || Math.abs(g.d - f.d) > SAME) continue;
        if (Math.min(r[1], q[1]) - Math.max(r[0], q[0]) > 0.01 && Math.min(r[3], q[3]) - Math.max(r[2], q[2]) > 0.01) f.lv = Math.min(LIFT_MAX, g.lv + 1);
      }
      if (f.lv) { const a = f.p.g.attributes.position.array; for (let j = f.k; j < a.length; j += 3) if (Math.abs(a[j] - f.d) < 1e-4) a[j] = f.d + f.s * f.lv * LIFT; }
    }
    yield;
  }
}
const partOf = p => { // tembel parça: geometri (make), kopya ve dönüşüm şimdi yapılır
  const geo = p.make ? p.make() : p.geo, g = geo.index ? flat(geo) : p.make ? geo : geo.clone();
  return p.m ? g.applyMatrix4(p.m) : g;
};
export class Kit {
  constructor() { this.parts = []; }
  // color: sayı ya da (yüzİndeksi, yüzMerkeziY) => sayı; fonksiyonda .vert varsa köşe başına çağrılır: (yüz, y, x, z) => sayı;
  // null: geometrinin kendi köşe renkleri (hazır bir Kit gövdesi başka bir Kit'e eklenir, ör. oyundaki feribot menü sahnesinde)
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
    if (lazy) { this.parts.push({ geo, m: _m.clone(), color }); return this; }
    const g = geo.index ? flat(geo) : geo.clone();
    g.applyMatrix4(_m);
    this.parts.push({ g, color });
    return this;
  }
  // make(): geometriyi kuran fonksiyon (arazi gibi pahalı olanlar): tembel kurulumda o da kuyrukta çalışır. Dönüşüm uygulanmaz.
  addMade(make, color) {
    if (lazy) { this.parts.push({ make, color }); return this; }
    const g = make();
    this.parts.push({ g: g.index ? flat(g) : g, color });
    return this;
  }
  // smooth: parçaların kendi normalleri korunur (küre, silindir yumuşak; kutu köşeli kalır). Yoksa her yüz düz gölgelenir.
  build(opts) {
    const out = new THREE.BufferGeometry(), it = this.steps(out, opts);
    if (lazy && opts && opts.lazy) { jobs.push(it); return out; } // yalnız kendini tembel diye işaretleyen (TSOFT): önbelleğe giren yardımcı modeller boş kalmasın
    while (!it.next().done);
    return out;
  }
  *buildSteps(opts) { // build() ile aynı sonuç, adım adım: ufuk kurucuları `yield*` ile çağırır, büyük gövde tek karede takılmaz
    const out = new THREE.BufferGeometry(), it = this.steps(out, opts);
    while (!it.next().done) yield;
    return out;
  }
  *steps(out, { smooth = false } = {}) { // her parçadan ve her ~1500 köşeden sonra durulabilir
    for (const p of this.parts) if (!p.g) { p.g = partOf(p); yield; } // eskisi gibi parça Kit'te kalır (aynı Kit yeniden build edilebilir)
    yield* liftFaces(this.parts);
    let n = 0;
    for (const p of this.parts) n += p.g.attributes.position.count;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), nor = smooth ? new Float32Array(n * 3) : null;
    let o = 0;
    for (const p of this.parts) {
      const { g, color } = p;
      const a = g.attributes.position.array, cnt = g.attributes.position.count;
      pos.set(a, o * 3);
      if (nor) nor.set(g.attributes.normal.array, o * 3);
      if (color === null) { col.set(g.attributes.color.array, o * 3); o += cnt; g.dispose(); yield; continue; }
      for (let v = 0; v < cnt; v += 3) {
        if (v && v % 1500 === 0) yield;
        const face = v / 3, cy = (a[v * 3 + 1] + a[v * 3 + 4] + a[v * 3 + 7]) / 3;
        if (color.vert) {
          for (let k = 0; k < 3; k++) { const j = (v + k) * 3, i = (o + v + k) * 3; setHexFast(_c, color(face, a[j + 1], a[j], a[j + 2])); col[i] = _c.r; col[i + 1] = _c.g; col[i + 2] = _c.b; }
          continue;
        }
        setHexFast(_c, typeof color === 'function' ? color(face, cy) : color);
        for (let k = 0; k < 3; k++) { const i = (o + v + k) * 3; col[i] = _c.r; col[i + 1] = _c.g; col[i + 2] = _c.b; }
      }
      o += cnt;
      g.dispose();
      yield;
    }
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (nor) out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    else { // computeVertexNormals ile aynı (dizinsiz gövde: yüz normali), ama parça parça
      const N = new Float32Array(n * 3);
      for (let i = 0, e = n * 3; i < e; i += 9) {
        if (i && i % 18000 === 0) yield;
        const ax = pos[i + 6] - pos[i + 3], ay = pos[i + 7] - pos[i + 4], az = pos[i + 8] - pos[i + 5], bx = pos[i] - pos[i + 3], by = pos[i + 1] - pos[i + 4], bz = pos[i + 2] - pos[i + 5];
        const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.sqrt(x * x + y * y + z * z) || 1;
        N[i] = N[i + 3] = N[i + 6] = x / l; N[i + 1] = N[i + 4] = N[i + 7] = y / l; N[i + 2] = N[i + 5] = N[i + 8] = z / l;
      }
      out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); yield;
    }
    out.computeBoundingSphere();
  }
}

// tüm modellerin ortak malzemesi: renk köşelerden gelir, düz gölgeleme low-poly görünüm verir
export const vcMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.8, metalness: 0 });
// ana menü manzarası: yumuşak gölgeli (Kit.build({ smooth: true }) normalleriyle), tepeler ve kubbeler köşeli durmaz
export const softMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });

// canvas'tan doku üret
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------------- Rize çay bardağı kulesi (oyun, ufuk, menü ve dünya haritası aynı biçimi ve LED dokusunu kullanır) ----------------
// ince belli bardak profili: dipte hafif şişkin, belde ince, ağza doğru açılır (yarıçap x, yükseklik y; dip y=0, ağız ~15,6). Noktalar yay boyunca eşit aralıklı:
// LatheGeometry'nin v'si nokta sırasıyla gider, LED satırları gövdede düzgün dizilsin
let teaProf = null;
export function teaGlassProfile() {
  if (teaProf) return teaProf;
  const ctl = [[1.55, 0], [2.05, 1.6], [2.2, 3.4], [1.85, 5.8], [1.5, 8.0], [1.62, 10.2], [2.25, 12.6], [2.85, 14.6], [3.05, 15.6]];
  return (teaProf = new THREE.SplineCurve(ctl.map(([r, y]) => new THREE.Vector2(r, y))).getSpacedPoints(48));
}
// LED dokusu: demli çay zemini üstünde şaşırtmalı nokta ızgarası. Canvas üstü = bardağın ağzı: en üstte kırmızı bant, ağızda beyaz, gövde demli çay kırmızısı.
// Zemin kara değil koyu çay: uzakta noktalar karışınca bardak kara-kızıl leke değil, içi çay dolu cam gibi okunur. GLINT sütunlarında noktalar beyaza çalar
// (camın dikey parıltısı; doku iki kez sarıldığı için gövdede karşılıklı iki parıltı). grey: dünya haritasında kilitli şehrin grileşmiş hâli (aynı desen, renksiz)
const GLINT = i => Math.max(0, 1 - Math.abs(i - 7) / 2.2) + 0.35 * Math.max(0, 1 - Math.abs(i - 11) / 1.2); // 40 sütunda parıltının gücü 0..1
export function teaGlassLedTex(grey = false) {
  const t = canvasTex(256, 512, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h); // zemin: ağızda açık camsı, gövdede koyu çay
    if (grey) bg.addColorStop(0, '#5d6066'), bg.addColorStop(1, '#5d6066'); else bg.addColorStop(0, '#6a2a22'), bg.addColorStop(0.17, '#8a5a52'), bg.addColorStop(0.2, '#5a120a'), bg.addColorStop(1, '#3e0904');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const cols = 40, rows = 64;
    for (let j = 0; j < rows; j++) {
      const v = 1 - (j + 0.5) / rows;
      for (let i = 0; i < cols; i++) {
        const x = (i + (j % 2) * 0.5 + 0.5) / cols * w, y = (j + 0.5) / rows * h, n = 0.75 + 0.25 * Math.sin(i * 12.9898 + j * 78.233) * Math.sin(i * 3.1 + j * 1.7);
        let col;
        if (grey) { const l = (v > 0.84 && v <= 0.955 ? 215 : 160) * n | 0; col = `rgb(${l},${l},${l + 6})`; }
        else if (v > 0.955) col = `rgb(${(255 * n) | 0},${(40 * n) | 0},${(30 * n) | 0})`;               // en üstte kırmızı bant
        else if (v > 0.84) col = `rgb(255,${(238 + 17 * n) | 0},${(214 + 30 * n) | 0})`;             // ağız: beyaz
        else if (v > 0.8) col = j % 2 ? 'rgb(255,226,200)' : `rgb(255,${(70 * n) | 0},${(50 * n) | 0})`;  // beyazdan kırmızıya geçiş
        else col = `rgb(${(200 + 55 * n) | 0},${(28 + 30 * n * (1 - v)) | 0},${(20 * n) | 0})`;      // demli çay
        const gl = grey ? 0 : GLINT(i) * (v > 0.955 ? 0.3 : 0.75);
        if (gl > 0) { const m = col.match(/\d+/g).map(Number); col = `rgb(${m.map(c => (c + (255 - c) * gl) | 0).join(',')})`; }
        g.fillStyle = col; g.beginPath(); g.arc(x, y, v > 0.955 ? 2.6 : 2.0, 0, Math.PI * 2); g.fill();
      }
    }
  });
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1);
  return t;
}
// ufuk bardağı: aynı renkler noktasız, yumuşak geçişli (ufukta nokta ızgarası titreşip kararıyordu); cam parıltısı yatay geçişle
export function teaGlassFarTex() {
  const t = canvasTex(64, 128, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, 0, h);
    v.addColorStop(0, '#ff3a2a'); v.addColorStop(0.04, '#ff3a2a'); v.addColorStop(0.05, '#fff2e4'); v.addColorStop(0.15, '#ffe9da'); v.addColorStop(0.2, '#ff5a40');
    v.addColorStop(0.24, '#e8261a'); v.addColorStop(0.7, '#c41d12'); v.addColorStop(1, '#8c120a');
    g.fillStyle = v; g.fillRect(0, 0, w, h);
    const s = g.createLinearGradient(0, 0, w, 0); // iki parıltı (doku iki kez sarılır: biri)
    s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(0.12, 'rgba(255,245,235,.65)'); s.addColorStop(0.2, 'rgba(255,255,255,0)'); s.addColorStop(0.27, 'rgba(255,245,235,.25)'); s.addColorStop(0.32, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = s; g.fillRect(0, h * 0.05, w, h * 0.95);
  });
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1);
  return t;
}
