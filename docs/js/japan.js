import * as THREE from 'three';
import { Kit, vcMat, canvasTex, onceSteps, steps } from './util.js';
import { stick, mixHex, batchMat, BRIDGE_Y, BR15_TX, kuleRingMat, KULE_QR } from './models.js';

// ---------------- Japonya modelleri (uzun yolculuklar) ----------------
// Hepsi önbellekli: aynı çeşit ikinci kez istenince aynı geometri döner (uzun uçuşta bellek büyümez). Rastgelelik çeşidin kendi tohumundan
// (Math.random'a dokunulmaz: günün uçuşu tohumlu). Malzeme vcMat; neon tabela yüzleri neonMat (ışıksız, sisli: bükülme project_vertex'te kalır).
// Yönler: araçların burnu -z'de (martıyla aynı yöne gider), yerel y=0 zemin. Uzun parçalar (ray, tünel, set) z=0'dan -len'e uzanır.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const hash = (n) => { n = (n ^ 61) ^ (n >>> 16); n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; };
const rng = (seed) => { let s = (seed * 2654435761 + 1013904223) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const cache = new Map();
const slow = (key, build) => onceSteps(cache, key, build); // uzun maket: boşta adım adım kurulur (util.js)
const once = (key, build) => { if (!cache.has(key)) cache.set(key, build()); return cache.get(key); };

export const neonMat = new THREE.MeshBasicMaterial({ vertexColors: true }); // fog: true (varsayılan) → dünya bükülmesi tabelalarda da işler
batchMat(neonMat); // tabelalar da geometri başına tek çizim
export const NEON_COLS = [0xff3d9a, 0x2ef2ff, 0xffe14a, 0xb04dff];

// ---------------- cadde araçları ----------------
export const TAXI = { len: 4.2, w: 1.9, top: 1.6 }, BUS = { len: 9, w: 2.5, top: 3.2 };
export const TAXI_COLS = [0xf5c518, 0x25262d, 0x2e8b57, 0xc8352e]; // sarı, siyah, yeşil, kırmızı
const wheels = (k, hw, zs, r = 0.32) => { for (const z of zs) for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(r, r, 0.26, 10), 0x1a1b20, s * hw, r, z, 0, 0, Math.PI / 2); };
export function taxiGeo(ci = 0) {
  return once('taxi' + ci, () => {
    const c = TAXI_COLS[ci % 4], { len: L, w: W } = TAXI, dk = mixHex(c, 0x000000, 0.3), trim = ci === 1 ? 0xd9b24a : 0xf3efe6;
    const k = new Kit()
      .add(new THREE.BoxGeometry(W, 0.72, L), c, 0, 0.66, 0)                                     // gövde
      .add(new THREE.BoxGeometry(W + 0.02, 0.1, L - 0.1), trim, 0, 0.82, 0)                      // yan şerit
      .add(new THREE.BoxGeometry(W - 0.2, 0.5, 2.2), c, 0, 1.26, 0.25)                           // kabin
      .add(new THREE.BoxGeometry(W - 0.16, 0.36, 2.0), 0x1d2a3a, 0, 1.24, 0.25)                  // camlar
      .add(new THREE.BoxGeometry(W - 0.3, 0.06, 2.1), dk, 0, 1.53, 0.25)                         // tavan
      .add(new THREE.BoxGeometry(0.5, 0.16, 0.28), 0xfff2c0, 0, 1.6, 0.1)                       // tepe lambası
      .add(new THREE.BoxGeometry(W - 0.1, 0.16, 0.1), 0x2b2c33, 0, 0.42, -L / 2)                 // tamponlar
      .add(new THREE.BoxGeometry(W - 0.1, 0.16, 0.1), 0x2b2c33, 0, 0.42, L / 2);
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(0.36, 0.16, 0.06), 0xfff6d8, s * 0.66, 0.72, -L / 2 - 0.02)   // farlar
        .add(new THREE.BoxGeometry(0.4, 0.18, 0.06), 0xff2a2a, s * 0.64, 0.74, L / 2 + 0.02);   // stop lambaları (martı arkadan görür)
    }
    wheels(k, W / 2 - 0.05, [-1.35, 1.35]);
    return k.build();
  });
}
export function busGeo() {
  return once('bus', () => {
    const { len: L, w: W, top: T } = BUS, low = 0x2e8b57, up = 0xf3efe6;
    const k = new Kit()
      .add(new THREE.BoxGeometry(W, 1.1, L), low, 0, 1.0, 0)
      .add(new THREE.BoxGeometry(W, 1.4, L), up, 0, 2.25, 0)
      .add(new THREE.BoxGeometry(W + 0.02, 0.75, L - 1.6), 0x1d2a3a, 0, 2.2, 0.3)                // yan camlar
      .add(new THREE.BoxGeometry(W - 0.2, 0.9, 0.04), 0x1d2a3a, 0, 2.1, -L / 2 - 0.01)           // ön cam
      .add(new THREE.BoxGeometry(W - 0.4, 0.5, 0.04), 0x1d2a3a, 0, 2.3, L / 2 + 0.01)            // arka cam
      .add(new THREE.BoxGeometry(W - 0.3, 0.25, L - 1), 0xd9d6cc, 0, T - 0.12, 0)                // tavan klima kutusu
      .add(new THREE.BoxGeometry(1.4, 0.24, 0.06), 0xffa53a, 0, 2.86, -L / 2 - 0.02);           // hat tabelası (yazısız)
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.4, 0.2, 0.06), 0xff2a2a, s * 0.95, 0.9, L / 2 + 0.02).add(new THREE.BoxGeometry(0.4, 0.2, 0.06), 0xfff6d8, s * 0.95, 0.8, -L / 2 - 0.02);
    wheels(k, W / 2 - 0.05, [-L / 2 + 1.6, L / 2 - 1.8], 0.45);
    return k.build();
  });
}

// ---------------- neon cadde binaları ----------------
// Kenar bloğu: x -8..8, z -10..10, yükseklik 18-34. Pencereler gece: çoğu karanlık, bir kısmı sıcak sarı. Tabela yüzleri ayrı (neonSignGeo, neonMat):
// aynı yere konur, iç yüz -x (sağ kenardaki blok). Sol kenarda blok y ekseninde 180° döndürülür.
export const NEON_BLOCK = { w: 16, len: 20 };
export const neonBlockH = (seed) => 18 + Math.round(hash(seed + 7) * 16);
export function neonBlockGeo(seed = 0) {
  return once('nblk' + seed, () => {
    const H = neonBlockH(seed), r = rng(seed + 11), wall = [0x2a2b3a, 0x33293a, 0x262f3a][seed % 3], lit = [0xffd98a, 0xfff0c8, 0x9fe6ff];
    const win = (f, y) => (y < 4.2 ? 0x1b1c24 : (hash((f >> 1) * 7 + seed * 131) < 0.3 ? lit[(f >> 1) % 3] : mixHex(wall, 0x000000, 0.25)));
    const k = new Kit()
      .add(new THREE.BoxGeometry(16, H, 20, 1, Math.round(H / 2.2), 8), win, 0, H / 2, 0)
      .add(new THREE.BoxGeometry(16.2, 0.5, 20.2), wall, 0, H + 0.25, 0)
      .add(new THREE.BoxGeometry(0.4, 3.6, 18), 0x14151b, -8.1, 1.8, 0);                         // zemin kat camekânı (iç yüz)
    for (let i = 0; i < 3; i++) k.add(new THREE.BoxGeometry(1.4 + r() * 2, 1 + r() * 1.6, 1.4 + r() * 2), 0x6d717c, -4 + r() * 8, H + 1, -7 + r() * 14); // çatı klimaları, su depoları
    k.add(new THREE.BoxGeometry(0.2, 3, 0.2), 0x6d717c, 4, H + 1.5, 6).add(new THREE.SphereGeometry(0.25, 6, 4), 0xff3a2a, 4, H + 3.1, 6); // anten, kırmızı ikaz
    return k.build();
  });
}
// tabelalar: dikey bayraklar ve yatay pano; zemin renk neon, üstünde harf benzeri koyu ya da beyaz çizgiler (gerçek yazı/marka yok)
export function neonSignGeo(seed = 0) {
  return once('nsign' + seed, () => {
    const H = neonBlockH(seed), r = rng(seed + 29), k = new Kit(), X = -8.25;
    const glyphs = (x, y0, z, w, h, col) => { // dikey pano üstünde harf benzeri kısa çubuklar
      for (let y = y0 + h - 0.6; y > y0 + 0.3; y -= 0.85) {
        const n = 1 + Math.floor(r() * 3);
        for (let i = 0; i < n; i++) k.add(new THREE.BoxGeometry(0.06, 0.12 + r() * 0.4, 0.15 + r() * (w - 0.5)), col, x - 0.06, y - r() * 0.3, z - w / 2 + 0.25 + r() * (w - 0.5));
      }
    };
    const n = 2 + (seed % 2);
    for (let i = 0; i < n; i++) {
      const c = NEON_COLS[(seed + i) % 4], w = 1.2 + r() * 0.6, h = 5 + r() * 5, y = 4.6 + r() * Math.max(1, H - h - 7), z = -8 + (16 / n) * (i + 0.5) + (r() - 0.5) * 2;
      k.add(new THREE.BoxGeometry(0.9, h + 0.3, w + 0.3), 0xf6f2ff, X - 0.45, y + h / 2, z)          // beyaz çerçeve tüpü
        .add(new THREE.BoxGeometry(0.92, h, w), c, X - 0.46, y + h / 2, z);
      glyphs(X - 0.92, y, z, w, h, r() < 0.5 ? 0x15131c : 0xffffff);
    }
    const c = NEON_COLS[(seed + 2) % 4], py = 3.9 + r() * 0.8; // giriş üstü yatay pano
    k.add(new THREE.BoxGeometry(0.2, 1.3, 9), c, X + 0.05, py, (r() - 0.5) * 6).add(new THREE.BoxGeometry(0.22, 0.12, 9.3), 0xf6f2ff, X + 0.04, py + 0.7, 0);
    return k.build();
  });
}

// cadde zemini (bir döşeme parçası): asfalt x ±STREET_HW, şerit çizgileri, bordür, kaldırım STREET_HW..BLOCK_X. Üstü y=0, z 0..-len
export const STREET_HW = 5.2, BLOCK_X = 10, STREET_LANES = [-3, 0, 3];
export function streetGeo(len = 160) {
  len = Math.round(len);
  return once('street' + len, () => {
    const k = new Kit(), zc = -len / 2;
    k.add(new THREE.BoxGeometry(STREET_HW * 2, 0.1, len), 0x2b2d35, 0, 0.05, zc);
    for (const x of [-1.5, 1.5]) for (let z = -2; z > -len + 2; z -= 6) k.add(new THREE.BoxGeometry(0.14, 0.03, 3), 0xe8e4d8, x, 0.11, z); // kesik şerit çizgileri
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(0.16, 0.03, len), 0xf2c94c, s * (STREET_HW - 0.35), 0.11, zc)                                      // kenar çizgisi
        .add(new THREE.BoxGeometry(0.3, 0.32, len), 0x9a9890, s * (STREET_HW + 0.15), 0.16, zc)                                       // bordür
        .add(new THREE.BoxGeometry(BLOCK_X - STREET_HW, 0.3, len, 1, 1, Math.round(len / 2)), (f) => ((f >> 1) % 2 ? 0x6e6a66 : 0x7a7570), s * (STREET_HW + BLOCK_X) / 2 + s * 0.15, 0.15, zc); // kaldırım taşları
      for (let z = -6; z > -len; z -= 14) k.add(new THREE.CylinderGeometry(0.1, 0.12, 6, 6), 0x3a3d44, s * (STREET_HW + 0.8), 3, z)   // sokak lambası
        .add(new THREE.BoxGeometry(1.2, 0.14, 0.4), 0x3a3d44, s * (STREET_HW + 0.3), 6, z).add(new THREE.BoxGeometry(0.6, 0.1, 0.3), 0xfff0c0, s * (STREET_HW + 0.0), 5.9, z);
    }
    return k.build();
  });
}
// yaya geçidi: z boyunca uzanan beyaz bantlar, yolun bir kenarından öbürüne; z 0..-8
export function zebraGeo() {
  return once('zebra', () => {
    const k = new Kit();
    for (let x = -STREET_HW + 0.6; x < STREET_HW - 0.3; x += 1.1) k.add(new THREE.BoxGeometry(0.6, 0.03, 7), 0xf3efe6, x, 0.12, -4);
    for (const z of [-0.2, -7.8]) k.add(new THREE.BoxGeometry(STREET_HW * 2, 0.03, 0.3), 0xf3efe6, 0, 0.12, z);
    return k.build();
  });
}
// sarkan tabela: orijin panonun ortası; pano x ±HANG.hw, y ±HANG.hh, ince (z ±0.2). Kol +x yönünde binaya (yerel x = BLOCK_X - HANG.x) uzanır.
// Sol kenarda y ekseninde 180° döndürülür. neonMat ile çizilir (kol da: ışıksız gri)
export const HANG = { hw: 1.9, hh: 1.3, x: 2.45 };
export function hangSignGeo(ci = 0) {
  return once('hang' + ci, () => {
    const k = new Kit(), c = NEON_COLS[ci % 4], r = rng(ci + 41), arm = BLOCK_X - HANG.x;
    k.add(new THREE.BoxGeometry(HANG.hw * 2 + 0.2, HANG.hh * 2 + 0.2, 0.36), 0xf6f2ff, 0, 0, 0)
      .add(new THREE.BoxGeometry(HANG.hw * 2, HANG.hh * 2, 0.4), c, 0, 0, 0);
    for (let x = -HANG.hw + 0.5; x < HANG.hw - 0.3; x += 0.8) { // harf benzeri işaretler (iki yüzde)
      const h = 0.4 + r() * 1.2, y = (r() - 0.5) * (HANG.hh * 2 - h - 0.4);
      for (const z of [-0.22, 0.22]) k.add(new THREE.BoxGeometry(0.16 + r() * 0.3, h, 0.04), 0x15131c, x, y, z);
    }
    k.add(new THREE.BoxGeometry(arm, 0.16, 0.16), 0x5c606a, arm / 2, HANG.hh + 0.4, 0);
    for (const x of [-HANG.hw + 0.3, HANG.hw - 0.3]) k.add(new THREE.BoxGeometry(0.06, 0.4, 0.06), 0x5c606a, x, HANG.hh + 0.2, 0);
    return k.build();
  });
}

// ---------------- Shibuya geçidi kalabalığı ----------------
// n kişi, x boyunca (yolun karşısına) dağılmış şerit: x 0..n*0.9, z ±1.6. Birleşik tek geometri; animasyonu şeridin kendisi kayarak yapılır
const SHIRTS = [0x2f6fb4, 0xc8352e, 0xf3efe6, 0x25262d, 0xe08a1a, 0x8e44ad, 0x2e8b57, 0x9aa0aa], SKINS = [0xf1c9a5, 0xe0ac7e, 0xc58c64], HAIRS = [0x1b1612, 0x3a2a1e, 0x6b4a2e];
export function crowdGeo(n = 16) {
  return once('crowd' + n, () => {
    const k = new Kit(), r = rng(n * 7 + 3);
    for (let i = 0; i < n; i++) {
      const x = i * 0.9 + r() * 0.5, z = (r() - 0.5) * 3.2, s = 0.9 + r() * 0.2, sh = SHIRTS[Math.floor(r() * SHIRTS.length)];
      k.add(new THREE.BoxGeometry(0.34, 0.8, 0.22), 0x2a2f3a, x, 0.4 * s, z, 0, 0, 0, s)                        // bacaklar
        .add(new THREE.CylinderGeometry(0.22, 0.2, 0.7, 6), sh, x, 1.15 * s, z, 0, 0, 0, s)                      // gövde
        .add(new THREE.SphereGeometry(0.16, 6, 5), SKINS[Math.floor(r() * 3)], x, 1.66 * s, z, 0, 0, 0, s)       // baş
        .add(new THREE.SphereGeometry(0.165, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), HAIRS[Math.floor(r() * 3)], x, 1.69 * s, z, 0, 0, 0, s);
      if (r() < 0.3) k.add(new THREE.ConeGeometry(0.6, 0.25, 8), [0xff3d9a, 0x2ef2ff, 0xf3efe6][Math.floor(r() * 3)], x, 2.05 * s, z).add(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 4), 0x2a2f3a, x, 1.82 * s, z); // şemsiye
    }
    return k.build();
  });
}

// ---------------- Shinkansen ----------------
// Vagon SHINK_CAR boyunda, gövde ray üstünden (y=0) çatıya SHINK_TOP. Baş ve son vagonun ucu uzun sivri burun. Orijin trenin ortası, baş -z'de.
export const SHINK_CAR = 12, SHINK_TOP = 3.4, SHINK_TALL = 5.0, SHINK_W = 2.6, SHINK_NOSE = 6;
const WHITE = 0xf6f6f2, BLUE = 0x1f4fa8, GREEN = 0x2e9a5a, SKIRT = 0x8c939e;
function shinkCar(k, z, end, tall = false) { // end: -1 baş (burun -z), 1 son (burun +z), 0 ara vagon; tall: iki katlı (çatı SHINK_TALL)
  const L = SHINK_CAR, body = end ? L - SHINK_NOSE : L - 0.4, bz = z + (end ? -end * SHINK_NOSE / 2 : 0), T = tall ? SHINK_TALL : SHINK_TOP, ST = tall ? GREEN : BLUE;
  const bh = T - 0.9, my = 0.3 + bh / 2; // gövde 0.3'ten çatının 0.6 altına; üstte daralan çatı
  k.add(new THREE.BoxGeometry(SHINK_W, bh, body), WHITE, 0, my, bz)
    .add(new THREE.BoxGeometry(SHINK_W - 0.5, 0.6, body), WHITE, 0, T - 0.35, bz)                 // yuvarlak çatı yerine daralan üst
    .add(new THREE.BoxGeometry(SHINK_W - 0.1, 0.5, body), SKIRT, 0, 0.45, bz)                     // etek
    .add(new THREE.BoxGeometry(SHINK_W + 0.02, 0.22, body), ST, 0, 1.25, bz)                      // renk şeridi
    .add(new THREE.BoxGeometry(SHINK_W + 0.02, 0.06, body), ST, 0, 1.45, bz)
    .add(new THREE.BoxGeometry(SHINK_W + 0.02, 0.42, body - 1.2), 0x1d2a3a, 0, 2.1, bz);          // pencere bandı
  if (tall) k.add(new THREE.BoxGeometry(SHINK_W + 0.02, 0.42, body - 1.2), 0x1d2a3a, 0, 3.6, bz).add(new THREE.BoxGeometry(SHINK_W + 0.02, 0.12, body), ST, 0, 2.85, bz); // üst kat pencereleri
  if (end) { // sivri burun: basık yarım küre uzunca çekilmiş; kokpit camı üstte
    const nz = z + end * (L / 2 - SHINK_NOSE / 2), nh = Math.min((T - 0.3) / 2, 1.55);
    k.add(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), WHITE, 0, 0.3 + nh, nz - end * SHINK_NOSE / 2 + end * 0.01, end * Math.PI / 2, 0, 0, SHINK_W / 2, SHINK_NOSE, nh)
      .add(new THREE.BoxGeometry(SHINK_W - 0.1, 0.5, SHINK_NOSE * 0.5), SKIRT, 0, 0.45, nz - end * SHINK_NOSE * 0.25)
      .add(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0x1d2a3a, 0, 0.3 + nh * 1.5, nz - end * (SHINK_NOSE / 2 - 0.3), end * Math.PI / 2, 0, 0, 0.8, 2.4, 0.6)
      .add(new THREE.BoxGeometry(0.8, 0.16, 0.1), end < 0 ? 0xfff6d8 : 0xff2a2a, 0, 0.75, nz + end * (SHINK_NOSE / 2 + 0.05));
    if (tall) k.add(new THREE.BoxGeometry(SHINK_W - 0.2, T - 0.3 - nh * 2 + 0.4, SHINK_NOSE * 0.45), WHITE, 0, (0.3 + nh * 2 - 0.4 + T) / 2, nz - end * SHINK_NOSE * 0.27, end * 0.35, 0, 0); // iki katlının yükseltilmiş kabini: burnun arkasında eğimli basamak
  } else k.add(new THREE.BoxGeometry(SHINK_W - 0.4, T - 0.8, 0.5), 0x2a2d33, 0, 0.3 + (T - 0.8) / 2, z + L / 2 - 0.15); // körük
}
export function shinkansenGeo(cars = 4) {
  cars = Math.max(1, Math.min(8, cars | 0));
  return once('shink' + cars, () => {
    const k = new Kit(), L0 = -cars * SHINK_CAR / 2 + SHINK_CAR / 2;
    for (let i = 0; i < cars; i++) {
      const z = L0 + i * SHINK_CAR;
      if (cars === 1) { shinkCar(k, z, -1); continue; }
      shinkCar(k, z, i === 0 ? -1 : i === cars - 1 ? 1 : 0);
      if (i === 1 || (i === 5 && cars > 6)) { // pantograf: çatıda katlanır kol
        k.add(new THREE.BoxGeometry(1.2, 0.18, 0.8), 0x5c636e, 0, SHINK_TOP + 0.05, z)
          .add(stick(V(0, SHINK_TOP + 0.1, z + 0.3), V(0, SHINK_TOP + 0.75, z - 0.4), 0.04, 4), 0x2a2d33)
          .add(new THREE.BoxGeometry(1.4, 0.06, 0.12), 0x2a2d33, 0, SHINK_TOP + 0.8, z - 0.4);
      }
    }
    return k.build();
  });
}

// iki katlı tren (karşı hattan gelen): çatısı martının üstünde, engel. Yeşil şerit, iki sıra pencere
export function maxTrainGeo(cars = 4) {
  cars = Math.max(2, Math.min(8, cars | 0));
  return once('max' + cars, () => {
    const k = new Kit(), L0 = -cars * SHINK_CAR / 2 + SHINK_CAR / 2;
    for (let i = 0; i < cars; i++) shinkCar(k, L0 + i * SHINK_CAR, i === 0 ? -1 : i === cars - 1 ? 1 : 0, true);
    return k.build();
  });
}

// ---------------- ray hattı, katener, tünel, kapılar, set ----------------
// İki hat x = ±SHINK_X; yatak x ±5, üstü y=0 (çağıran groundY'ye koyar). z 0..-len.
export const SHINK_X = 2, RAIL_HW = 5;
export function railBedGeo(len = 160) {
  len = Math.round(len);
  return once('rail' + len, () => {
    const k = new Kit().add(new THREE.BoxGeometry(RAIL_HW * 2, 0.5, len), 0x8a8478, 0, -0.25, -len / 2) // balast
      .add(new THREE.BoxGeometry(RAIL_HW * 2 + 0.6, 0.3, len), 0xb9b4a8, 0, -0.62, -len / 2);       // beton kenar
    for (const x of [-SHINK_X, SHINK_X]) {
      k.add(new THREE.BoxGeometry(2.4, 0.08, len), 0x6e685e, x, 0.02, -len / 2);                     // traversların altı (tek parça, ucuz)
      for (let z = -0.8; z > -len; z -= 2.4) k.add(new THREE.BoxGeometry(2.4, 0.1, 0.5), 0x9a8f80, x, 0.07, z); // traverslar
      for (const s of [-0.72, 0.72]) k.add(new THREE.BoxGeometry(0.12, 0.16, len), 0xcfd3d8, x + s, 0.16, -len / 2);
    }
    return k.build();
  });
}
export const CAT_MAST_X = 4.6, CAT_TOP = 8.2, CAT_WIRE = 4.6; // katener: direkler yatağın kenarında, tepe kirişi martının çok üstünde; teller iki hattın üstünde
export function catenaryGeo() {
  return once('cat', () => {
    const k = new Kit(), G = 0x7d848e;
    for (const s of [-1, 1]) { // direk ve hattın üstüne uzanan kol (tepe kirişi yok: kamera boyunda ekranı kesiyordu)
      k.add(new THREE.BoxGeometry(0.3, CAT_TOP, 0.3), G, s * CAT_MAST_X, CAT_TOP / 2, 0)
        .add(stick(V(s * CAT_MAST_X, CAT_TOP - 1.2, 0), V(s * (SHINK_X - 0.3), CAT_WIRE + 0.9, 0), 0.07, 4), G)
        .add(stick(V(s * (SHINK_X - 0.3), CAT_WIRE + 0.9, 0), V(s * SHINK_X, CAT_WIRE + 0.15, 0), 0.03, 3), 0x2a2d33)
        .add(new THREE.BoxGeometry(0.3, 0.14, 0.14), 0x3a3f48, s * SHINK_X, CAT_WIRE + 0.1, 0);
    }
    return k.build();
  });
}
// sinyal köprüsü: iki direk arasında martı boyunda iki kiriş, aralarında geçit (merkez GANTRY.gaps[gi], yarı en GANTRY.gw). Kiriş y0..y1 (ray üstünden)
export const GANTRY = { gaps: [-1.6, 0, 1.6], gw: 1.3, y0: 3.5, y1: 4.6 };
export function gantryGeo(gi = 1) {
  return once('gantry' + gi, () => {
    const k = new Kit(), gx = GANTRY.gaps[gi], { gw, y0, y1 } = GANTRY, G = 0x7d848e, hy = (y0 + y1) / 2, X = CAT_MAST_X;
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.4, y1 + 1.6, 0.4), G, s * X, (y1 + 1.6) / 2, 0).add(new THREE.BoxGeometry(0.7, 0.9, 0.5), 0x2a2d33, s * X, y1 + 1.2, 0.1); // direkler ve sinyal kutuları
    const stripes = (f) => ((f >> 2) % 2 ? 0xf3efe6 : 0xd8352a);
    for (const [a, b, e] of [[-X, gx - gw, gx - gw - 0.25], [gx + gw, X, gx + gw + 0.25]]) {
      k.add(new THREE.BoxGeometry(b - a, y1 - y0, 0.5, Math.max(1, Math.round((b - a) / 0.8)), 1, 1), stripes, (a + b) / 2, hy, 0);
      k.add(new THREE.SphereGeometry(0.2, 8, 6), 0xff3a2a, e, y1 + 0.25, 0.1);       // geçidin iki yanında kırmızı ışık
    }
    return k.build();
  });
}
// tünel: iç yarı genişlik 6.5, duvar 9, kemer tepesi 12 (kamera martının 5.4 üstünde ve içeride kalmalı). İçi koyu beton, tavanda iki lamba şeridi.
export const TUNNEL_HW = 6.5, TUNNEL_H = 12;
export function tunnelGeo(len = 120) {
  len = Math.round(len);
  return once('tun' + len, () => {
    const k = new Kit(), C = 0x3a3d44, zc = -len / 2;
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(1.2, 9, len), C, s * (TUNNEL_HW + 0.6), 4.5, zc)
        .add(new THREE.BoxGeometry(0.8, 6, len), C, s * (TUNNEL_HW - 1.8), 11.4, zc, 0, 0, s * 0.9);  // kemer omuzları
      k.add(new THREE.BoxGeometry(0.4, 0.6, len), 0x2a2c31, s * (TUNNEL_HW - 0.2), 0.3, zc);           // yürüme bandı
      for (let z = -3; z > -len; z -= 6) k.add(new THREE.BoxGeometry(0.25, 0.18, 3), 0xffe7a8, s * 3.4, TUNNEL_H - 0.6, z); // lambalar
    }
    k.add(new THREE.BoxGeometry(7.4, 1, len), C, 0, TUNNEL_H + 0.3, zc)
      .add(new THREE.BoxGeometry(TUNNEL_HW * 2 + 12, 4, len), 0x4f7a3a, 0, TUNNEL_H + 2.6, zc);     // üstü toprak ve çimen (dışarıdan görünürse)
    return k.build();
  });
}
// kapılar z=0'da, yüzü +z (gelen martıya). tunnel: dağ yüzünde beton ağız; neon: caddeye giriş kemeri (fenerler, boş pano)
export function portalGeo(kind = 'tunnel') {
  return once('portal' + kind, () => {
    const k = new Kit();
    if (kind === 'neon') {
      for (const s of [-1, 1]) {
        k.add(new THREE.BoxGeometry(1.2, 11, 1.2), 0xb8282e, s * 9, 5.5, 0).add(new THREE.BoxGeometry(1.6, 0.6, 1.6), 0x25262d, s * 9, 0.3, 0);
        for (let y = 3; y < 10; y += 1.6) k.add(new THREE.SphereGeometry(0.42, 8, 6), 0xff6a3a, s * 9.9, y, 0.2, 0, 0, 0, 1, 1.35, 1); // kırmızı fenerler
      }
      k.add(new THREE.BoxGeometry(21, 1, 1.4), 0xb8282e, 0, 11.3, 0).add(new THREE.BoxGeometry(23, 0.5, 1.8), 0x25262d, 0, 12.05, 0)
        .add(new THREE.BoxGeometry(9, 2.2, 0.3), 0xffe14a, 0, 9.6, 0.4).add(new THREE.BoxGeometry(9.4, 2.6, 0.2), 0xff3d9a, 0, 9.6, 0.3);
      for (let i = 0; i < 4; i++) k.add(new THREE.BoxGeometry(0.9, 0.5 + (i % 2) * 0.5, 0.1), 0x15131c, -3 + i * 2, 9.6, 0.6); // harf benzeri işaretler
    } else {
      const W = TUNNEL_HW + 1.2, C = 0x9a9890;
      for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(14, 16, 3), C, s * (W + 7), 8, -1.5);
      k.add(new THREE.BoxGeometry(W * 2, 16 - TUNNEL_H, 3), C, 0, TUNNEL_H + (16 - TUNNEL_H) / 2, -1.5)
        .add(new THREE.BoxGeometry(W * 2 + 28, 0.6, 3.4), 0x7d7b74, 0, 16.3, -1.5);
      for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(1.4, 4, 3.1), C, s * (TUNNEL_HW - 0.4), TUNNEL_H - 0.6, -1.5, 0, 0, s * 0.9);
      k.add(new THREE.ConeGeometry(26, 18, 7), 0x4f7a3a, 0, 22, -14, 0, 0.3, 0, 1, 1, 0.7);          // dağ
    }
    return k.build();
  });
}
// kıyı seti: rayların altında beton set, sağda (+x) taş tahkimat denize iner, solda (−x) yeşil şev ve çit. Üstü y=0, z 0..-len
export function seaWallGeo(len = 160) {
  len = Math.round(len);
  return once('sea' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len);
    k.add(new THREE.BoxGeometry(RAIL_HW * 2 + 1, 4, len), 0xb9b4a8, 0, -2.8, zc)
      .add(new THREE.BoxGeometry(8, 1, len), 0x8e8a80, RAIL_HW + 3.2, -3.4, zc, 0, 0, -0.45)          // sağ: taş şev denize
      .add(new THREE.BoxGeometry(10, 1, len), 0x5e8a44, -RAIL_HW - 4, -3, zc, 0, 0, 0.4);             // sol: çimenli şev
    for (let z = -2; z > -len; z -= 3.2) k.add(new THREE.TetrahedronGeometry(1.1, 0), 0xa9a69c, RAIL_HW + 5 + r() * 2.5, -5 + r() * 0.8, z + r(), r() * 3, r() * 3, 0); // dalgakıran blokları
    for (let z = -1; z > -len; z -= 4) k.add(new THREE.BoxGeometry(0.1, 1.2, 0.1), 0x6e737c, -RAIL_HW - 0.2, 0.6, z);
    k.add(new THREE.BoxGeometry(0.08, 0.08, len), 0x6e737c, -RAIL_HW - 0.2, 1.1, zc).add(new THREE.BoxGeometry(0.08, 0.08, len), 0x6e737c, -RAIL_HW - 0.2, 0.6, zc);
    return k.build();
  });
}

// ---------------- Gökkuşağı Köprüsü (Tokyo kısa parçası) ----------------
// 1915 Köprüsü kalıbı (main.js spawnBridge, city.gokkusagi): aynı halat ve boyacı iskelesi sırası (BR15_RZ), başka gövde. Beyaz asma köprü, iki katlı:
// altta Yurikamome rayı ve yol, yanlarda beyaz kafes kiriş, üstte otoyol. Alt yüzü BRIDGE_Y'de (kamera altından geçer). Kuleler beyaz, ±BR15_TX'te,
// tepeleri RAINBOW_TOP. Ana kablolar boyunca gökkuşağı renginde lambalar (akşamüstü adını verir).
export const RAINBOW_TOP = 62;
const RAINBOW = [0xff4a4a, 0xff9a2e, 0xffe14a, 0x4fd36a, 0x3fa8ff, 0x8a5cff];
export function rainbowGeo() {
  return slow('rainbow', function* () {
    const k = new Kit(), Y = BRIDGE_Y, W = 300, HZ = 4.6, WH = 0xf2f2ee, WH2 = 0xd9dbd8, CAB = 0xf4f4f0;
    k.add(new THREE.BoxGeometry(W, 0.9, HZ * 2), (f, y) => (y < Y + 0.2 ? 0x8a9098 : WH2), 0, Y + 0.45, 0)          // alt kat (ray + yol)
      .add(new THREE.BoxGeometry(W, 0.8, HZ * 2 + 0.6), WH, 0, Y + 4.6, 0)                                        // üst kat otoyol
      .add(new THREE.BoxGeometry(W, 0.12, 0.3), 0x3a3f48, 0, Y + 0.95, 1.2).add(new THREE.BoxGeometry(W, 0.12, 0.3), 0x3a3f48, 0, Y + 0.95, -1.2); // Yurikamome rayı
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(W, 0.3, 0.3), WH, 0, Y + 0.95, s * (HZ - 0.1)).add(new THREE.BoxGeometry(W, 0.3, 0.3), WH, 0, Y + 4.15, s * (HZ - 0.1)); // kafes kirişin alt ve üst başlığı
      for (let x = -W / 2 + 2; (yield, x < W / 2); x += 4) {
        k.add(new THREE.BoxGeometry(0.22, 3.2, 0.22), WH, x, Y + 2.55, s * (HZ - 0.1));                              // dikme
        k.add(new THREE.BoxGeometry(0.16, 4.6, 0.16), WH2, x + 2, Y + 2.55, s * (HZ - 0.1), 0, 0, (x / 4) % 2 ? 0.9 : -0.9); // çapraz
      }
      k.add(new THREE.BoxGeometry(W, 0.5, 0.22), 0xf6f6f2, 0, Y + 5.3, s * (HZ + 0.1));                              // üst korkuluk
      for (let x = -W / 2 + 6; (yield, x < W / 2); x += 12) k.add(new THREE.CylinderGeometry(0.08, 0.1, 2.6, 5), 0x9aa3ad, x, Y + 6.3, s * (HZ - 0.4)); // fener direkleri
      k.add(new THREE.BoxGeometry(12, 9, 14), 0xc9c7c0, s * (W / 2 - 4), 2.5, 0);                                     // kablo ankrajı
    }
    for (const tx of [-BR15_TX, BR15_TX]) {
      k.add(new THREE.CylinderGeometry(5, 5.8, 4, 12), 0x9b998f, tx, 0.4, 0);                                         // keson temel
      for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(3, RAINBOW_TOP - 2, 2.4), WH, tx, RAINBOW_TOP / 2 + 1, s * 5.9);   // dimdik iki bacak
      for (const [y, h] of [[Y - 1.1, 1.8], [30, 2.2], [44, 2.2], [RAINBOW_TOP - 3, 4]]) k.add(new THREE.BoxGeometry(3.2, h, 11.4), WH2, tx, y, 0); // kirişler
      for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(3.4, 1.4, 3), 0xe6e6e2, tx, RAINBOW_TOP + 0.7, s * 5.9);           // bacak başlıkları
    }
    let li = 0;
    const cab = (x0, y0, x2, y2, low) => { // kuadratik kablo: askılar üst kata iner, kablo boyunca gökkuşağı lambaları
      const yc = 2 * low - (y0 + y2) / 2, yAt = x => { const u = (x - x0) / (x2 - x0); return (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * yc + u * u * y2; };
      const c = new THREE.QuadraticBezierCurve3(V(x0, y0, 0), V((x0 + x2) / 2, yc, 0), V(x2, y2, 0));
      for (const s of [-1, 1]) {
        k.add(new THREE.TubeGeometry(c, 48, 0.4, 5), CAB, 0, 0, s * 5.9);
        for (let x = x0 + 2.4; x < x2 - 1; x += 2.6) { const len = yAt(x) - (Y + 5); if (len > 0.6) k.add(new THREE.BoxGeometry(0.12, len, 0.12), CAB, x, Y + 5 + len / 2, s * 5.9); }
        for (let x = x0 + 3; x < x2 - 2; x += 6) k.add(new THREE.BoxGeometry(0.7, 0.7, 0.7), RAINBOW[(li++ >> 1) % 6], x, yAt(x) + 0.5, s * 5.9);
      }
    };
    yield; cab(-BR15_TX, RAINBOW_TOP - 1, BR15_TX, RAINBOW_TOP - 1, Y + 6.4);
    yield; cab(BR15_TX, RAINBOW_TOP - 1, W / 2 - 4, Y + 7.5, 32);
    yield; cab(-W / 2 + 4, Y + 7.5, -BR15_TX, RAINBOW_TOP - 1, 32);
    return yield* k.buildSteps();
  });
}

// ---------------- Tokyo Kulesi (Tokyo kısa parçası) ----------------
// Çay bardağı kule kalıbı (main.js spawnKule, city.tokyokule): şeridin yanında denize doldurulmuş yuvarlak rıhtımda (yarıçap KULE_QR) kırmızı-beyaz kafes kule.
// Gövde dört yüzlü tornadan (LatheGeometry, 4 dilim = kare kesit) ve tek kafes dokusundan: boşluklar saydam (alphaTest), dipte bacak kemerleri.
// Gövdeyi saran ikinci kılıfta çay kulesinin ışık halkası (kuleRingMat) tırmanır; halka tepeye varınca kulenin ışık sütunu martıyı kaldırır (main.js).
// Yerel: eksen x=0, y=0 deniz. TOWER_TOP: anten ucu
export const TOWER_TOP = 29.5;
const TOWER_Y0 = 0.7, TOWER_H = 23;
const towerProfile = (s = 1) => Array.from({ length: 24 }, (_, i) => { const y = (i / 23) * TOWER_H; return new THREE.Vector2((0.34 + 3.3 * Math.exp(-y / 6.2)) * s, y + TOWER_Y0); });
// kafes dokusu: bir yüzün deseni (dört yüze sarılır). Üstte turuncu-beyaz bantlar, altta turuncu; kenar dikmeleri, yatay kuşaklar, çaprazlar; dipte kemer boşluğu
export const towerMat = (() => {
  const t = canvasTex(128, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const band = y => { const v = 1 - y / h; if (v < 0.42) return '#ff5a1f'; return Math.floor((v - 0.42) / (0.58 / 7)) % 2 ? '#f4f2ee' : '#ff5a1f'; };
    const line = (x0, y0, x1, y1, lw) => { g.lineWidth = lw; const n = Math.ceil(Math.abs(y1 - y0) / 6) + 1; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, ya = y0 + (y1 - y0) * a; g.strokeStyle = band(ya); g.beginPath(); g.moveTo(x0 + (x1 - x0) * a, ya); g.lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b); g.stroke(); } };
    const archY = h * 0.84;
    for (const x of [5, w - 5]) line(x, 0, x, h, 10);                                          // köşe dikmeleri
    for (let y = 8; y < archY; y += 30) { line(0, y, w, y, 4); line(4, y, w - 4, y + 30, 2.5); line(w - 4, y, 4, y + 30, 2.5); } // kuşak ve çaprazlar
    g.lineWidth = 8; g.strokeStyle = '#ff5a1f'; g.beginPath(); g.moveTo(8, h); g.quadraticCurveTo(w / 2, archY - 60, w - 8, h); g.stroke(); // bacak kemeri
    g.beginPath(); g.moveTo(0, archY); g.lineTo(w, archY); g.stroke();
  });
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(4, 1);
  return new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide });
})();
export function towerGeo() { // { body: kafes gövde, ring: halka kılıfı, base: rıhtım + seyir katları + anten (vcMat) }
  return once('tower', () => {
    const k = new Kit(), r = rng(77), stone = 0x9a958a;
    k.add(new THREE.CylinderGeometry(KULE_QR, KULE_QR + 0.6, 1.4, 28), stone, 0, 0, 0)                             // dolgu rıhtım
      .add(new THREE.CylinderGeometry(KULE_QR - 0.3, KULE_QR - 0.3, 0.1, 28), 0x6f9a4e, 0, 0.72, 0);                 // çimen
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; k.add(new THREE.IcosahedronGeometry(0.6 + r() * 0.3, 0), 0x7a766c, Math.cos(a) * (KULE_QR + 0.45), -0.1 + r() * 0.3, Math.sin(a) * (KULE_QR + 0.45), r() * 3, r() * 3, 0); }
    k.add(new THREE.BoxGeometry(3.2, 1.6, 3.2), 0xe8e4dc, 0, 1.5, 0)                                                // ayaktaki bina
      .add(new THREE.CylinderGeometry(2.3, 2.3, 1.5, 8), 0xf2f0ea, 0, TOWER_Y0 + 9.6, 0, 0, Math.PI / 8, 0)          // ana seyir katı
      .add(new THREE.CylinderGeometry(2.35, 2.35, 0.6, 8), 0x5f86a8, 0, TOWER_Y0 + 9.75, 0, 0, Math.PI / 8, 0)       // camlar
      .add(new THREE.CylinderGeometry(1.1, 1.1, 0.9, 8), 0xf2f0ea, 0, TOWER_Y0 + 17.6, 0, 0, Math.PI / 8, 0)         // üst seyir katı
      .add(new THREE.CylinderGeometry(1.14, 1.14, 0.36, 8), 0x5f86a8, 0, TOWER_Y0 + 17.65, 0, 0, Math.PI / 8, 0);
    for (let y = TOWER_Y0 + TOWER_H - 0.4, i = 0; y < TOWER_TOP; y += 1.1, i++) k.add(new THREE.CylinderGeometry(0.16, 0.2, 1.1, 6), i % 2 ? 0xf4f2ee : 0xff5a1f, 0, y + 0.55, 0); // anten
    for (const [x, z] of [[3.6, 2.8], [-3.4, -3], [2.6, -3.8], [-3.8, 2.2]]) k.add(new THREE.ConeGeometry(0.7, 1.8, 6), 0x3f7a3a, x, 1.6, z).add(new THREE.CylinderGeometry(0.1, 0.12, 0.6, 4), 0x6a4a30, x, 0.95, z); // ağaçlar
    return { body: new THREE.LatheGeometry(towerProfile(1), 4), ring: new THREE.LatheGeometry(towerProfile(1.05), 4), base: k.build() };
  });
}
export function makeTokyoTower() {
  const g = new THREE.Group(), q = towerGeo();
  const base = new THREE.Mesh(q.base, vcMat); base.castShadow = true; base.receiveShadow = true; g.add(base);
  const body = new THREE.Mesh(q.body, towerMat); body.castShadow = true; g.add(body);
  const ring = new THREE.Mesh(q.ring, kuleRingMat); ring.renderOrder = 2; g.add(ring);
  g.userData.ring = ring; g.userData.mat = towerMat; g.userData.top = TOWER_TOP;
  return g;
}

// ---------------- Kyoto: Torii kapıları yolu ----------------
// Yol: taş döşeme x ±PATH_HW, iki yanda yükselen yeşil yamaç ve akçaağaç kümeleri. Üstü y=0, z 0..-len.
// Kapılar z=0'da, yüzü +z. Direkler şeridin dışında (x ±TORII_X); kirişler kameranın üstünde (martı tünelden geçer gibi).
export const PATH_HW = 6.2, TORII_X = 5.5, TORII_H = 12.4;
const VERM = 0xe0452a, VERM_D = 0xb53420, BLK = 0x242226, STONE = 0x9c978c;
export function toriiGeo(kind = 'path') {
  return once('torii' + kind, () => {
    const k = new Kit(), gr = kind === 'grand', X = gr ? 9.4 : TORII_X, H = gr ? 17 : TORII_H, r = gr ? 0.85 : 0.42;
    for (const s of [-1, 1]) {
      k.add(new THREE.CylinderGeometry(r * 0.9, r, H, 10), VERM, s * X, H / 2, 0)
        .add(new THREE.CylinderGeometry(r * 1.25, r * 1.35, 0.9, 10), BLK, s * X, 0.45, 0);                 // direk ayağı (siyah)
    }
    const W = X * 2 + (gr ? 5 : 2.4);
    k.add(new THREE.BoxGeometry(X * 2 + r * 2.4, gr ? 0.9 : 0.5, gr ? 0.9 : 0.46), VERM, 0, H - (gr ? 2.6 : 1.6), 0)   // nuki: alt kiriş
      .add(new THREE.BoxGeometry(W, gr ? 1.1 : 0.62, gr ? 1.3 : 0.7), VERM, 0, H - 0.2, 0)                        // kasagi altı
      .add(new THREE.BoxGeometry(W + 0.6, gr ? 0.6 : 0.34, gr ? 1.5 : 0.8), BLK, 0, H + (gr ? 0.6 : 0.3), 0);   // kasagi: siyah tepe
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(gr ? 2 : 1.1, gr ? 0.7 : 0.4, gr ? 1.52 : 0.82), BLK, s * (W / 2 + 0.1), H + (gr ? 0.85 : 0.44), 0, 0, 0, s * 0.16); // uçlar hafif kalkık
    k.add(new THREE.BoxGeometry(gr ? 0.7 : 0.36, gr ? 1.6 : 0.9, gr ? 0.95 : 0.5), BLK, 0, H - (gr ? 1.4 : 0.9), 0); // gakuzuka (ortadaki dikme)
    if (gr) k.add(new THREE.BoxGeometry(2.6, 3.4, 0.3), BLK, 0, H - 2.6, 0.6).add(new THREE.BoxGeometry(2.2, 3, 0.32), 0xd9b03a, 0, H - 2.6, 0.62); // yazısız levha
    return k.build();
  });
}
// dar kapının yanını kapatan ahşap çit (tamagaki): x 0..w (+x'e uzanır), yükseklik martının üstünde; taş kaideli
export const FENCE_H = 6.4;
export function fenceGeo(w = 4) {
  w = Math.round(w * 2) / 2;
  return once('fence' + w, () => {
    const k = new Kit();
    k.add(new THREE.BoxGeometry(w, 0.9, 0.9), STONE, w / 2, 0.45, 0)
      .add(new THREE.BoxGeometry(w, FENCE_H - 1.6, 0.36), VERM_D, w / 2, 0.9 + (FENCE_H - 1.6) / 2, 0)
      .add(new THREE.BoxGeometry(w + 0.3, 0.3, 0.6), BLK, w / 2, FENCE_H - 0.55, 0);
    for (let x = 0.25; x < w; x += 0.7) k.add(new THREE.BoxGeometry(0.12, FENCE_H - 1.8, 0.42), 0x8a2a1a, x, 0.9 + (FENCE_H - 1.8) / 2, 0);
    return k.build();
  });
}
// taş fener (tōrō): yolda engel. Kaide, gövde, ışık kutusu, çatı, tepe. Yarıçap LANTERN.r, yükseklik LANTERN.h
export const LANTERN = { r: 0.95, h: 6.6 };
export function stoneLanternGeo(v = 0) {
  return once('lantern' + v, () => {
    const k = new Kit(), c = v ? 0x8f8a80 : STONE, dk = mixHex(c, 0x000000, 0.25);
    k.add(new THREE.CylinderGeometry(0.95, 1.05, 0.7, 6), dk, 0, 0.35, 0)
      .add(new THREE.CylinderGeometry(0.42, 0.5, 2.6, 8), c, 0, 2.0, 0)
      .add(new THREE.CylinderGeometry(0.85, 0.7, 0.5, 6), c, 0, 3.5, 0)
      .add(new THREE.BoxGeometry(1.1, 1.0, 1.1), c, 0, 4.25, 0)
      .add(new THREE.BoxGeometry(0.7, 0.6, 1.14), 0xffd27a, 0, 4.25, 0).add(new THREE.BoxGeometry(1.14, 0.6, 0.7), 0xffd27a, 0, 4.25, 0) // ışık pencereleri
      .add(new THREE.ConeGeometry(1.25, 0.9, 6), dk, 0, 5.2, 0)
      .add(new THREE.SphereGeometry(0.3, 6, 5), c, 0, 5.85, 0).add(new THREE.ConeGeometry(0.18, 0.5, 6), c, 0, 6.3, 0);
    if (v) k.add(new THREE.BoxGeometry(1.3, 0.5, 0.06), 0xf4f0e6, 0, 2.6, 0.5); // kâğıt dilek şeridi
    return k.build();
  });
}
// yol döşemesi + yamaç: taş yol, basamak çizgileri, yanlarda yükselen çimen yamaç, akçaağaçlar, küçük dilek kapıları
const MAPLE = [0xd8452e, 0xe8782a, 0xc43a3a, 0x6a9a3a, 0xf0a030];
export function hillPathGeo(len = 160) {
  len = Math.round(len);
  return once('hill' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 5);
    k.add(new THREE.BoxGeometry(PATH_HW * 2, 0.1, len, 1, 1, Math.round(len / 3)), (f) => ((f >> 1) % 2 ? 0xa7a196 : 0xb3ada2), 0, 0.05, zc);
    for (let z = -1.5; z > -len; z -= 3) k.add(new THREE.BoxGeometry(PATH_HW * 2, 0.06, 0.16), 0x7d786e, 0, 0.12, z);  // basamak kenarları
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(0.5, 0.5, len), 0x6f6a60, s * (PATH_HW + 0.25), 0.25, zc)                           // kenar taşı
        .add(new THREE.BoxGeometry(26, 1, len), 0x4f7f3a, s * (PATH_HW + 13), 3.2, zc, 0, 0, s * 0.26)                  // yamaç
        .add(new THREE.BoxGeometry(30, 1, len), 0x3f6e32, s * (PATH_HW + 36), 9.6, zc, 0, 0, s * 0.12);
      for (let z = -4; z > -len; z -= 7 + r() * 5) {
        const x = s * (PATH_HW + 4 + r() * 16), y = 0.8 + (Math.abs(x) - PATH_HW) * 0.27, h = 3 + r() * 3, c = MAPLE[Math.floor(r() * MAPLE.length)];
        k.add(new THREE.CylinderGeometry(0.22, 0.32, h, 5), 0x5a3e2a, x, y + h / 2, z)
          .add(new THREE.IcosahedronGeometry(2 + r() * 1.6, 0), c, x, y + h + 1.2, z, r(), r(), 0, 1, 0.75, 1);
      }
      for (let z = -9; z > -len; z -= 22 + r() * 10) { // küçük dilek kapıları yamaç dibinde
        const x = s * (PATH_HW + 1.6);
        k.add(new THREE.BoxGeometry(0.16, 1.6, 0.16), VERM, x - 0.5, 1.0, z).add(new THREE.BoxGeometry(0.16, 1.6, 0.16), VERM, x + 0.5, 1.0, z)
          .add(new THREE.BoxGeometry(1.5, 0.16, 0.24), BLK, x, 1.85, z).add(new THREE.BoxGeometry(1.2, 0.1, 0.14), VERM, x, 1.55, z);
      }
    }
    return k.build();
  });
}

// ---------------- Kyoto: Bambu ormanı ----------------
// Orman yolu: toprak patika x ±PATH_HW, yanlarda alçak çit; duvar blokları (bambooWallGeo) iki yanda sık bambu, 20 birim boy.
const BAMBOO = [0x6f9a3a, 0x7fae46, 0x5d8a34, 0x8cb854], LEAF = [0x5e9a3c, 0x78b04a, 0x4d8634];
export function forestPathGeo(len = 160) {
  len = Math.round(len);
  return once('fpath' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 9);
    k.add(new THREE.BoxGeometry(PATH_HW * 2, 0.1, len), 0x9a8058, 0, 0.05, zc)
      .add(new THREE.BoxGeometry(60, 0.08, len), 0x4f6a34, 0, -0.03, zc);                                              // orman tabanı
    for (let z = -2; z > -len; z -= 2.6) k.add(new THREE.BoxGeometry(1.6 + r(), 0.06, 1 + r() * 0.6), 0x8a8478, (r() - 0.5) * 6, 0.12, z, 0, r(), 0); // basamak taşları
    for (const s of [-1, 1]) { // alçak bambu çit (kenar)
      k.add(new THREE.BoxGeometry(0.12, 0.12, len), 0xb89a5a, s * (PATH_HW + 0.3), 1.0, zc).add(new THREE.BoxGeometry(0.12, 0.12, len), 0xb89a5a, s * (PATH_HW + 0.3), 0.55, zc);
      for (let z = -1; z > -len; z -= 2) k.add(new THREE.CylinderGeometry(0.07, 0.07, 1.3, 4), 0xa88a4a, s * (PATH_HW + 0.3), 0.65, z);
    }
    return k.build();
  });
}
const stalk = (k, x, z, h, rad, c) => {
  k.add(new THREE.CylinderGeometry(rad, rad * 1.1, h, 5), c, x, h / 2, z);
  for (let y = 2.2; y < h - 1; y += 2.4) k.add(new THREE.CylinderGeometry(rad * 1.18, rad * 1.18, 0.12, 5), mixHex(c, 0xffffff, 0.2), x, y, z); // boğumlar
};
export function bambooWallGeo(seed = 0) {
  return slow('bwall' + seed, function* () {
    const k = new Kit(), r = rng(seed * 13 + 3);
    for (let i = 0; (yield, i < 46); i++) {
      const x = 1.2 + r() * 13, z = 10 - r() * 20, h = 17 + r() * 10, c = BAMBOO[Math.floor(r() * 4)];
      stalk(k, x, z, h, 0.14 + r() * 0.12, c);
      if (r() < 0.55) k.add(new THREE.IcosahedronGeometry(1.6 + r() * 1.4, 0), LEAF[Math.floor(r() * 3)], x - 0.6, h + 0.4, z, r(), r(), 0, 1, 0.55, 1);
    }
    k.add(new THREE.BoxGeometry(16, 10, 20), 0x2f4a24, 15.5, 5, 0); // arkası koyu yeşil (boşluktan deniz görünmesin)
    return yield* k.buildSteps();
  });
}
// yolun içindeki bambu öbeği: orijin öbeğin ortası, yarıçap CLUMP_R
export const CLUMP_R = 1.25;
export function bambooClumpGeo(seed = 0) {
  return once('bclump' + seed, () => {
    const k = new Kit(), r = rng(seed * 7 + 21);
    for (let i = 0; i < 7; i++) {
      const a = r() * 6.28, d = r() * (CLUMP_R - 0.25), h = 15 + r() * 8;
      stalk(k, Math.cos(a) * d, Math.sin(a) * d, h, 0.16 + r() * 0.08, BAMBOO[Math.floor(r() * 4)]);
      k.add(new THREE.IcosahedronGeometry(1.4 + r(), 0), LEAF[Math.floor(r() * 3)], Math.cos(a) * d, h + 0.3, Math.sin(a) * d, r(), r(), 0, 1, 0.6, 1);
    }
    k.add(new THREE.CylinderGeometry(CLUMP_R + 0.2, CLUMP_R + 0.4, 0.5, 7), 0x5a4a30, 0, 0.25, 0);
    return k.build();
  });
}
// devrilmiş bambu: x 0..len (+x'e uzanır), martı boyunda; ucunda yaprak, kökünde toprak
export const POLE_Y = 4.7;
export function bambooPoleGeo(len = 8) {
  len = Math.round(len);
  return once('bpole' + len, () => {
    const k = new Kit();
    k.add(new THREE.CylinderGeometry(0.3, 0.36, len, 6), 0x86ad48, len / 2, POLE_Y, 0, 0, 0, Math.PI / 2);
    for (let x = 1.6; x < len; x += 2.2) k.add(new THREE.CylinderGeometry(0.38, 0.38, 0.14, 6), 0xa6c86a, x, POLE_Y, 0, 0, 0, Math.PI / 2);
    k.add(new THREE.IcosahedronGeometry(1.2, 0), 0x6aa040, len + 0.3, POLE_Y + 0.2, 0, 0, 0, 0, 1.4, 0.6, 1)
      .add(new THREE.CylinderGeometry(0.2, 0.25, POLE_Y, 5), 0x7a5a3a, 0.4, POLE_Y / 2, 0);                              // kökteki dayanak
    return k.build();
  });
}
// çekçek: iki büyük tekerlek, kırmızı oturak, siyah körük, önde ok ve çeken kişi. Burun -z, boy RICK.len, tepe RICK.top
export const RICK = { len: 4.4, w: 1.7, top: 2.6 };
export function rickshawGeo() {
  return once('rick', () => {
    const k = new Kit(), W = RICK.w;
    for (const s of [-1, 1]) {
      k.add(new THREE.TorusGeometry(0.85, 0.08, 4, 14), 0x2a2622, s * (W / 2), 0.9, 0.6, 0, Math.PI / 2, 0)
        .add(new THREE.BoxGeometry(0.08, 0.08, 3.2), 0x3a2a22, s * 0.55, 0.95, -1.3);                                 // oklar
    }
    k.add(new THREE.CylinderGeometry(0.06, 0.06, W, 5), 0x2a2622, 0, 0.9, 0.6, 0, 0, Math.PI / 2)
      .add(new THREE.BoxGeometry(W - 0.2, 0.5, 1.1), 0xa8282a, 0, 1.4, 0.6).add(new THREE.BoxGeometry(W - 0.2, 0.9, 0.2), 0xa8282a, 0, 1.9, 1.1)
      .add(new THREE.CylinderGeometry(0.95, 0.95, W - 0.1, 8, 1, false, 0, Math.PI), 0x1c1a1e, 0, 1.95, 0.9, 0, 0, Math.PI / 2) // körük
      .add(new THREE.BoxGeometry(0.7, 0.8, 0.4), 0x2f3a5a, 0, 1.15, -2.2).add(new THREE.BoxGeometry(0.5, 0.9, 0.3), 0x1c1a1e, 0, 0.45, -2.2)  // çeken kişi
      .add(new THREE.SphereGeometry(0.2, 6, 5), 0xe0ac7e, 0, 1.75, -2.2).add(new THREE.ConeGeometry(0.42, 0.24, 8), 0xd8c08a, 0, 1.98, -2.2); // hasır şapka
    return k.build();
  });
}

// ---------------- Kyoto: Nara geyiği (kısa parça) ----------------
// Gövde orijini yerde, baş ayrı (deerHeadGeo, orijini boyun dibi: x ekseninde döndürülerek selam verir). Burun -z.
const DEER = 0xa8743e, DEER_L = 0xe8d8bc;
export const DEER_NECK = { y: 1.55, z: -0.75 };
export function deerGeo() {
  return once('deer', () => {
    const k = new Kit();
    k.add(new THREE.BoxGeometry(0.75, 0.7, 1.7), DEER, 0, 1.25, 0)
      .add(new THREE.BoxGeometry(0.6, 0.2, 1.4), DEER_L, 0, 0.92, 0)                                                   // açık karın
      .add(new THREE.SphereGeometry(0.18, 6, 5), 0xf6f0e6, 0, 1.5, 0.88);                                              // beyaz kuyruk
    for (const [x, z] of [[-0.25, -0.6], [0.25, -0.6], [-0.25, 0.6], [0.25, 0.6]]) k.add(new THREE.CylinderGeometry(0.08, 0.06, 0.95, 5), DEER, x, 0.48, z);
    for (let i = 0; i < 6; i++) k.add(new THREE.SphereGeometry(0.07, 4, 3), 0xf2e6cc, (i % 2 ? 0.3 : -0.3) + (i % 3 - 1) * 0.05, 1.45 + (i % 3) * 0.08, -0.4 + i * 0.16); // benekler
    return k.build();
  });
}
export function deerHeadGeo() {
  return once('deerHead', () => {
    const k = new Kit();
    k.add(new THREE.CylinderGeometry(0.17, 0.24, 0.85, 6), DEER, 0, 0.32, -0.12, -0.45, 0, 0)                          // boyun
      .add(new THREE.BoxGeometry(0.34, 0.34, 0.62), DEER, 0, 0.75, -0.45).add(new THREE.BoxGeometry(0.2, 0.2, 0.08), 0x2a1e16, 0, 0.7, -0.78) // baş, burun
      .add(new THREE.ConeGeometry(0.1, 0.3, 4), DEER, -0.2, 0.98, -0.3, 0, 0, 0.7).add(new THREE.ConeGeometry(0.1, 0.3, 4), DEER, 0.2, 0.98, -0.3, 0, 0, -0.7); // kulaklar
    for (const s of [-1, 1]) {
      k.add(new THREE.CylinderGeometry(0.04, 0.05, 0.6, 4), 0xe8dcc0, s * 0.12, 1.22, -0.36, 0, 0, -s * 0.3)            // boynuzlar
        .add(new THREE.CylinderGeometry(0.03, 0.04, 0.3, 4), 0xe8dcc0, s * 0.26, 1.38, -0.42, 0.6, 0, -s * 0.5);
      k.add(new THREE.SphereGeometry(0.05, 4, 3), 0x101010, s * 0.15, 0.82, -0.7);                                     // gözler
    }
    return k.build();
  });
}

// ---------------- Kyoto: kiraz ağacı (kiraz rüzgârı) ----------------
// Kayalık adacıkta çiçek açmış kiraz: eğri gövde, pembe çiçek kümeleri. Orijin adanın ortası, su yüzü y=0
const BLOSSOM = [0xffc4d6, 0xffb0c8, 0xffd8e4, 0xf7a0bc];
export function cherryTreeGeo(v = 0) {
  return once('cherry' + v, () => {
    const k = new Kit(), r = rng(v * 17 + 5);
    k.add(new THREE.CylinderGeometry(3.2, 4, 1.2, 8), 0x8a8478, 0, 0.2, 0).add(new THREE.DodecahedronGeometry(1.4, 0), 0x77726a, 2, 0.8, 1.2);
    k.add(new THREE.CylinderGeometry(0.35, 0.55, 4, 6), 0x4a3428, 0, 2.6, 0, 0, 0, 0.25).add(new THREE.CylinderGeometry(0.25, 0.35, 3, 6), 0x4a3428, -0.9, 5.2, 0, 0, 0, 0.6);
    for (let i = 0; i < 9; i++) k.add(new THREE.IcosahedronGeometry(1.3 + r() * 1.1, 0), BLOSSOM[Math.floor(r() * 4)], -1.2 + (r() - 0.4) * 4.6, 5.6 + r() * 2.4, (r() - 0.5) * 3.6, r(), r(), 0, 1, 0.8, 1);
    return k.build();
  });
}

// ---------------- Osaka: Dev sushi bandı ----------------
// Martı dev bir sushi restoranında döner bandın üstünde uçar. Bant x ±BELT_HW, iki yanda ahşap tezgâh (üstünde dev çay bardakları, soya kâseleri),
// tezgâhın ardında restoran duvarı (noren perdeler, kırmızı fenerler, yazısız menü tahtaları). Üstü y=0, z 0..-len.
export const BELT_HW = 5.2, COUNTER_Y = 1.4;
const HINOKI = 0xe2c48e, HINOKI_D = 0xc9a56a, STEEL = 0xc8ccd2;
export function beltGeo(len = 160) {
  len = Math.round(len);
  return slow('belt' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 13);
    k.add(new THREE.BoxGeometry(BELT_HW * 2, 0.2, len, 1, 1, Math.round(len / 2)), (f) => ((f >> 1) % 2 ? 0x3d4048 : 0x32353c), 0, 0.1, zc); // bant plakaları
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(0.5, 0.7, len), STEEL, s * (BELT_HW + 0.25), 0.35, zc)                                // paslanmaz kenar rayı
        .add(new THREE.BoxGeometry(9, COUNTER_Y, len), HINOKI, s * (BELT_HW + 5), COUNTER_Y / 2, zc)                    // tezgâh
        .add(new THREE.BoxGeometry(9.2, 0.12, len), HINOKI_D, s * (BELT_HW + 5), COUNTER_Y + 0.06, zc)
        .add(new THREE.BoxGeometry(1, 22, len), 0x7a4a2a, s * (BELT_HW + 16), 11, zc)                                  // restoran duvarı
        .add(new THREE.BoxGeometry(1.4, 0.8, len), 0x4a2a1a, s * (BELT_HW + 15.8), 21.6, zc);
      for (let z = -6; (yield, z > -len); z -= 12 + r() * 6) { // tezgâhta dev çay bardağı (yunomi) ya da soya kâsesi
        const x = s * (BELT_HW + 2.5 + r() * 4);
        if (r() < 0.55) k.add(new THREE.CylinderGeometry(1.3, 1.1, 3.4, 12), 0x5f7a4a, x, COUNTER_Y + 1.7, z).add(new THREE.CylinderGeometry(1.15, 1.15, 0.1, 12), 0x9ab85a, x, COUNTER_Y + 3.35, z);
        else k.add(new THREE.CylinderGeometry(1.4, 1.0, 0.5, 12), 0xf2efe8, x, COUNTER_Y + 0.25, z).add(new THREE.CylinderGeometry(1.25, 1.25, 0.06, 12), 0x3a1c10, x, COUNTER_Y + 0.5, z);
      }
      for (let z = -10; (yield, z > -len); z -= 20) { // duvarda noren perde, kırmızı fener, yazısız menü tahtası
        const x = s * (BELT_HW + 15.4);
        for (let i = 0; i < 3; i++) k.add(new THREE.BoxGeometry(0.1, 4, 1.6), 0x23406e, x, 15, z - 1.7 + i * 1.7);
        k.add(new THREE.SphereGeometry(1.1, 10, 8), 0xd8352a, x - s * 1.2, 11, z - 10, 0, 0, 0, 1, 1.35, 1)
          .add(new THREE.CylinderGeometry(0.75, 0.75, 0.3, 10), BLK, x - s * 1.2, 12.6, z - 10).add(new THREE.CylinderGeometry(0.75, 0.75, 0.3, 10), BLK, x - s * 1.2, 9.4, z - 10)
          .add(new THREE.BoxGeometry(0.12, 2.8, 4.4), 0xf4ecd8, x, 17.5, z - 10);
        for (let i = 0; i < 4; i++) k.add(new THREE.BoxGeometry(0.06, 2.0, 0.22), 0x2a1a12, x - s * 0.08, 17.5, z - 11.5 + i * 1.0); // harf benzeri çizgiler
      }
    }
    return yield* k.buildSteps();
  });
}
// tabak ve iki nigiri: orijin tabağın altı, tepe PLATE.top. Çeşit: somon, ton balığı, tamago (nori kuşaklı), karides
export const PLATE = { r: 1.55, top: 1.3 };
const PLATE_COLS = [0xd8352a, 0x2a5fb0, 0xe8b830, 0x2a2a2e];
export function plateGeo(v = 0) {
  return once('plate' + v, () => {
    const k = new Kit(), i = v % 4, fish = [0xf08a4a, 0xc8283a, 0xf2d040, 0xf6a08a][i];
    k.add(new THREE.CylinderGeometry(PLATE.r, PLATE.r * 0.7, 0.3, 16), PLATE_COLS[i], 0, 0.15, 0)
      .add(new THREE.CylinderGeometry(PLATE.r * 0.82, PLATE.r * 0.82, 0.04, 16), 0xf4f1ea, 0, 0.31, 0);
    for (const z of [-0.5, 0.5]) {
      k.add(new THREE.BoxGeometry(1.5, 0.55, 0.78), 0xf8f6f0, 0, 0.6, z)                                            // pirinç
        .add(new THREE.BoxGeometry(1.7, 0.26, 0.88), fish, 0, 1.0, z, 0, 0, 0.06);                                   // balık dilimi
      if (i === 0 || i === 3) for (const x of [-0.45, 0, 0.45]) k.add(new THREE.BoxGeometry(0.08, 0.28, 0.9), 0xfff0e0, x, 1.01, z, 0, 0, 0.06); // açık çizgiler
      if (i === 2) k.add(new THREE.BoxGeometry(0.32, 0.92, 0.9), 0x1a2a1a, 0, 0.78, z);                            // nori kuşağı
    }
    return k.build();
  });
}
// aşçı bıçağı: kesme tahtasına saplı, ağzı x 0..len (+x'e uzanır), sırtı KNIFE_H'de; sap dışa (−x) uzanır. Çağıran bandın kenarına koyar
export const KNIFE_H = 4.6;
export function knifeGeo(len = 6) {
  len = Math.round(len);
  return once('knife' + len, () => {
    const k = new Kit();
    k.add(new THREE.BoxGeometry(len + 2, 0.6, 2.6), 0xd9b98a, len / 2 - 0.4, 0.3, 0)                                    // kesme tahtası
      .add(new THREE.BoxGeometry(len, KNIFE_H - 0.5, 0.14), 0xd6dbe2, len / 2, 0.5 + (KNIFE_H - 0.5) / 2, 0)          // ağız (tahtaya saplı)
      .add(new THREE.BoxGeometry(len, 0.5, 0.22), 0xa4aab2, len / 2, KNIFE_H - 0.15, 0)                               // sırt
      .add(new THREE.BoxGeometry(len * 0.9, 0.14, 0.17), 0xf4f7fa, len / 2 + 0.1, 1.0, 0)                            // ağız parlaklığı
      .add(new THREE.BoxGeometry(1.0, KNIFE_H - 0.6, 0.15), 0xd6dbe2, len + 0.3, 0.6 + (KNIFE_H - 1.2) / 2, 0, 0, 0, 0.35) // sivri uç
      .add(new THREE.BoxGeometry(0.5, 1.1, 0.5), 0x2a2a2e, -0.25, KNIFE_H - 0.45, 0)                                  // bilezik
      .add(new THREE.CylinderGeometry(0.38, 0.44, 4, 8), 0x6a3e22, -2.5, KNIFE_H - 0.45, 0, 0, 0, Math.PI / 2);      // sap
    return k.build();
  });
}
// bantta wasabi yığını (v=0) ya da soya şişesi (v=1): yarıçap WASABI.r, tepe WASABI.h
export const WASABI = { r: 1.2, h: 4.2 };
export function wasabiGeo(v = 0) {
  return once('wasabi' + v, () => {
    const k = new Kit();
    if (v === 1) k.add(new THREE.CylinderGeometry(1.0, 1.1, 2.6, 12), 0x2a1810, 0, 1.3, 0).add(new THREE.CylinderGeometry(0.45, 1.0, 0.8, 12), 0x2a1810, 0, 3.0, 0)
      .add(new THREE.CylinderGeometry(0.5, 0.5, 0.6, 12), 0xd8282a, 0, 3.65, 0).add(new THREE.ConeGeometry(0.22, 0.4, 8), 0xd8282a, 0, 4.1, 0)
      .add(new THREE.BoxGeometry(1.3, 1.0, 0.1), 0xf4ecd8, 0, 1.5, 1.06);                                              // yazısız etiket
    else k.add(new THREE.CylinderGeometry(1.25, 1.35, 0.3, 12), 0xf4f1ea, 0, 0.15, 0)
      .add(new THREE.SphereGeometry(1.15, 10, 8), 0x8cc04a, 0, 1.0, 0, 0, 0, 0, 1, 0.75, 1).add(new THREE.SphereGeometry(0.85, 10, 8), 0x9ccc52, 0.1, 1.9, 0, 0, 0, 0, 1, 0.8, 1)
      .add(new THREE.SphereGeometry(0.55, 8, 6), 0x8cc04a, -0.05, 2.7, 0.05).add(new THREE.ConeGeometry(0.42, 1.2, 8), 0x9ccc52, 0.1, 3.5, 0, 0, 0, -0.3);
    return k.build();
  });
}
// noren kapısı (yolculuğun girişi ve çıkışı): iki ahşap direk, üstte kiriş, kirişten sarkan lacivert perdeler (alt ucu kameranın üstünde), yanlarda fener
export function norenGeo() {
  return once('noren', () => {
    const k = new Kit(), X = 9.6, H = 15;
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.9, H, 0.9), 0x6a4026, s * X, H / 2, 0)
      .add(new THREE.SphereGeometry(1.2, 10, 8), 0xd8352a, s * (X + 1.6), 9, 0.6, 0, 0, 0, 1, 1.4, 1)
      .add(new THREE.CylinderGeometry(0.8, 0.8, 0.3, 10), BLK, s * (X + 1.6), 10.75, 0.6).add(new THREE.CylinderGeometry(0.8, 0.8, 0.3, 10), BLK, s * (X + 1.6), 7.25, 0.6);
    k.add(new THREE.BoxGeometry(X * 2 + 3, 1.0, 1.2), 0x5a3420, 0, H, 0).add(new THREE.BoxGeometry(X * 2 + 4, 0.5, 1.6), 0x3a2416, 0, H + 0.7, 0);
    const n = 6, pw = (X * 2 - 0.6) / n;
    for (let i = 0; i < n; i++) k.add(new THREE.BoxGeometry(pw - 0.15, 2.6, 0.12), 0x1f3a66, -X + 0.3 + pw * (i + 0.5), H - 1.8, 0.5);
    k.add(new THREE.TorusGeometry(1.1, 0.22, 6, 18), 0xf4f1ea, 0, H - 1.7, 0.6);                                       // beyaz halka (yazısız işaret)
    return k.build();
  });
}

// ---------------- Osaka: Dotonbori kanalı ----------------
// Gece kanalı: su x ±CANAL_HW, iki yanda taş rıhtım, üstünde yürüyüş yolu (WALK_Y) ve korkuluk; neon bloklar (Tokyo maketleri) yolun ardında. Üstü y=0
export const CANAL_HW = 7, WALK_Y = 2.4;
export function canalGeo(len = 160) {
  len = Math.round(len);
  return once('canal' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 31);
    k.add(new THREE.BoxGeometry(CANAL_HW * 2, 0.1, len), 0x1c3a44, 0, -0.05, zc);
    for (let z = -3; z > -len; z -= 4 + r() * 3) k.add(new THREE.BoxGeometry(1.5 + r() * 3, 0.02, 0.12), 0x4a7a86, (r() - 0.5) * 10, 0.02, z); // dalgacıklar
    for (let z = -5; z > -len; z -= 8 + r() * 5) k.add(new THREE.BoxGeometry(0.5, 0.02, 2 + r() * 3), NEON_COLS[Math.floor(r() * 4)], (r() < 0.5 ? -1 : 1) * (4.5 + r() * 2), 0.03, z); // neon yansımaları
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(0.8, WALK_Y + 1, len), 0x6e6a64, s * (CANAL_HW + 0.4), (WALK_Y - 1) / 2 - 0.12, zc)                   // taş rıhtım
        .add(new THREE.BoxGeometry(BLOCK_X + 0.4 - CANAL_HW, 0.3, len, 1, 1, Math.round(len / 2)), (f) => ((f >> 1) % 2 ? 0x5e5a56 : 0x6a6560), s * (CANAL_HW + BLOCK_X + 0.4) / 2, WALK_Y - 0.15, zc) // yürüyüş yolu
        .add(new THREE.BoxGeometry(0.1, 0.1, len), 0x9aa0a8, s * (CANAL_HW + 0.3), WALK_Y + 1.0, zc);                         // korkuluk
      for (let z = -1; z > -len; z -= 2.5) k.add(new THREE.BoxGeometry(0.1, 1.0, 0.1), 0x9aa0a8, s * (CANAL_HW + 0.3), WALK_Y + 0.5, z);
    }
    return k.build();
  });
}
// gezi teknesi: alçak, camlı kabin (simit taşır, çarpmaz); tall: iki katlı fenerli tente teknesi (karşıdan gelir, martı boyunu aşar). Burun -z
export const CRUISE = { len: 9, w: 2.6, top: 2.1, tall: 6.0 };
export function cruiseGeo(tall = false) {
  return once('cruise' + tall, () => {
    const k = new Kit(), { len: L, w: W } = CRUISE, hull = tall ? 0x2a2a2e : 0xf2f2ee, trim = tall ? 0xd8352a : 0x2a6fb4;
    k.add(new THREE.BoxGeometry(W, 0.8, L), hull, 0, 0.2, 0)
      .add(new THREE.ConeGeometry(W / 2, 2.2, 4).rotateX(-Math.PI / 2).rotateY(Math.PI / 4), hull, 0, 0.2, -L / 2 - 1.1, 0, 0, 0, 1, 0.5, 1) // pruva
      .add(new THREE.BoxGeometry(W + 0.04, 0.16, L), trim, 0, 0.55, 0)
      .add(new THREE.BoxGeometry(0.5, 0.16, 0.06), 0xff2a2a, -0.6, 0.5, L / 2 + 0.02).add(new THREE.BoxGeometry(0.5, 0.16, 0.06), 0xff2a2a, 0.6, 0.5, L / 2 + 0.02);
    if (!tall) {
      k.add(new THREE.BoxGeometry(W - 0.4, 1.1, L - 2.4), 0x9ec8e0, 0, 1.15, 0.4).add(new THREE.BoxGeometry(W - 0.2, 0.2, L - 2.2), 0xf2f2ee, 0, 1.8, 0.4)
        .add(new THREE.BoxGeometry(1.4, 0.3, 0.5), trim, 0, 2.0, -L / 2 + 1.6);
      for (let z = -2.2; z < 3.4; z += 1.4) for (const x of [-0.5, 0.5]) k.add(new THREE.SphereGeometry(0.2, 6, 5), SKINS[(z * 3 + x * 4) & 1 ? 1 : 0], x, 1.25, z); // yolcular
    } else {
      k.add(new THREE.BoxGeometry(W - 0.2, 2.2, L - 1.6), 0x6a4026, 0, 1.7, 0.3).add(new THREE.BoxGeometry(W - 0.1, 0.5, L - 1.6), 0xffd98a, 0, 1.9, 0.3)
        .add(new THREE.BoxGeometry(W - 0.5, 2.0, L - 3), 0x6a4026, 0, 3.8, 0.3).add(new THREE.BoxGeometry(W - 0.4, 0.4, L - 3), 0xffd98a, 0, 3.9, 0.3)
        .add(new THREE.BoxGeometry(W + 0.5, 0.4, L - 1), 0x2a2a2e, 0, 5.0, 0.3);
      for (let z = -3; z <= 3.5; z += 1.6) k.add(new THREE.SphereGeometry(0.32, 8, 6), 0xff4a3a, 0, 5.55, z, 0, 0, 0, 1, 1.3, 1); // çatıda fenerler
    }
    return k.build();
  });
}
// dev kağıt fener (chōchin): orijin fenerin ortası (martı boyu), yarıçap CHOCHIN.r; ipi yukarı tele uzanır (CHOCHIN.wire: orijinden telin boyu)
export const CHOCHIN = { r: 1.15, hh: 1.55, wire: 7.2 };
export function chochinGeo(v = 0) {
  return once('chochin' + v, () => {
    const k = new Kit(), c = [0xd8352a, 0xf4ecd8, 0xe8a030][v % 3], { r, hh } = CHOCHIN;
    k.add(new THREE.SphereGeometry(r, 12, 9), (f, y) => (Math.abs(y * 4 % 1) < 0.12 ? mixHex(c, 0x000000, 0.25) : c), 0, 0, 0, 0, 0, 0, 1, hh / r, 1) // kâğıt, kaburgalar
      .add(new THREE.CylinderGeometry(r * 0.6, r * 0.6, 0.3, 10), BLK, 0, hh - 0.05, 0).add(new THREE.CylinderGeometry(r * 0.6, r * 0.6, 0.3, 10), BLK, 0, -hh + 0.05, 0)
      .add(new THREE.BoxGeometry(0.06, CHOCHIN.wire - hh, 0.06), 0x2a2a2e, 0, hh + (CHOCHIN.wire - hh) / 2, 0)
      .add(new THREE.BoxGeometry(0.5, 0.9, 0.06), v % 3 === 1 ? 0x2a1a12 : 0xf4ecd8, 0, 0.1, r * 0.98);               // yazısız işaret
    return k.build();
  });
}
// kanalın üstünden geçen tel: x ±(CANAL_HW + 3), y = martı boyu + CHOCHIN.wire; telde küçük flamalar
export function wireGeo() {
  return once('wire', () => {
    const k = new Kit(), y = CHOCHIN.wire;
    k.add(new THREE.BoxGeometry((CANAL_HW + 3) * 2, 0.08, 0.08), 0x2a2a2e, 0, y, 0);
    for (let x = -CANAL_HW - 2; x < CANAL_HW + 2.5; x += 1.4) k.add(new THREE.ConeGeometry(0.16, 0.36, 3), NEON_COLS[Math.round(x * 3) & 3], x, y - 0.22, 0, Math.PI, 0, 0);
    return k.build();
  });
}
// kanal köprüsü: tabliye kameranın üstünde (BRIDGE_DECK), ayaklar suda (BRIDGE_PIERS[v]: ayak x'leri, yarı en BPIER.hw, z ±BPIER.hd). Tabliyede korkuluk ve fenerler
export const BRIDGE_DECK = 12.6, BPIER = { hw: 0.5, hd: 1.8 }, BRIDGE_PIERS = [[-1.9, 1.9], [-2.6, 1.2], [-1.2, 2.6]];
export function canalBridgeGeo(v = 0) {
  return once('cbridge' + v, () => {
    const k = new Kit(), Y = BRIDGE_DECK, W = (CANAL_HW + 3.4) * 2, ST = 0xb9b0a0;
    k.add(new THREE.BoxGeometry(W, 1.2, 5), ST, 0, Y + 0.6, 0).add(new THREE.BoxGeometry(W, 0.4, 5.4), 0x8e877a, 0, Y + 1.3, 0);
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(W, 1.0, 0.3), 0x8e877a, 0, Y + 2.0, s * 2.55);                                        // korkuluk
      for (let x = -W / 2 + 2; x < W / 2; x += 6) k.add(new THREE.CylinderGeometry(0.1, 0.12, 2.4, 6), 0x3a3d44, x, Y + 2.7, s * 2.55).add(new THREE.SphereGeometry(0.35, 8, 6), 0xfff0c0, x, Y + 4.0, s * 2.55);
      k.add(new THREE.BoxGeometry(3.4, Y + 1.2, 6), ST, s * (CANAL_HW + 1.7), (Y + 1.2) / 2 - 0.6, 0);                // kıyı ayakları
    }
    for (const x of BRIDGE_PIERS[v % 3]) k.add(new THREE.BoxGeometry(BPIER.hw * 2, Y, BPIER.hd * 2), 0xa39a8a, x, Y / 2 - 0.4, 0).add(new THREE.BoxGeometry(BPIER.hw * 2 + 0.3, 0.5, BPIER.hd * 2 + 0.3), 0x6e6a64, x, 0.1, 0);
    return k.build();
  });
}

// ---------------- Osaka: dev yengeç tabelası (kısa parça) ----------------
// Truva kalıbı (main.js spawnHorse, city.yengec): salın üstünde markasız dev kırmızı yengeç. Gövde yerel x boyunca, yüzü +z (gelen martıya); bacak uçları
// şeritte engel (CRAB_LEGS, yarıçap TRUVA_LEG_R kutusu), karın martının ve kameranın çok üstünde. Bacak boyunca sarı ampuller (tabela ışığı). Kıskaçlar ayrı (crabClawGeo, sallanır)
export const CRAB_LEGS = [[3.0, 1.3], [3.0, -1.3], [-3.0, 1.3], [-3.0, -1.3], [4.4, 2.8], [4.4, -2.8], [-4.4, 2.8], [-4.4, -2.8]], CRAB_BY = 15.2, CRAB_CLAW = [2.6, CRAB_BY + 0.4, 2.0];
const CRAB = 0xe0402a, CRAB_L = 0xf6a070, BULB = 0xfff0a0;
export function crabGeo() {
  return once('crab', () => {
    const k = new Kit(), by = CRAB_BY, base = 0.9;
    k.add(new THREE.SphereGeometry(1, 16, 10), (f, y) => (y < by - 0.45 ? CRAB_L : CRAB), 0, by, 0, 0, 0, 0, 3.4, 1.5, 2.6)  // kabuk, açık karın
      .add(new THREE.SphereGeometry(0.5, 8, 6), CRAB, -1.4, by + 1.2, 0.4).add(new THREE.SphereGeometry(0.5, 8, 6), CRAB, 1.4, by + 1.2, 0.4); // kabukta kabartılar
    for (const s of [-1, 1]) { // göz sapları ve gözler
      k.add(new THREE.CylinderGeometry(0.16, 0.2, 1.4, 6), CRAB, s * 0.7, by + 1.6, 2.0).add(new THREE.SphereGeometry(0.36, 8, 6), 0xffffff, s * 0.7, by + 2.4, 2.05)
        .add(new THREE.SphereGeometry(0.2, 6, 5), 0x111111, s * 0.7, by + 2.45, 2.35);
    }
    for (const [lx, lz] of CRAB_LEGS) { // bacak: kalçadan dışa-yukarı dize, dizden yere
      const s = Math.sign(lx), hip = V(s * 2.6, by - 0.2, lz * 0.55), knee = V(lx + s * 1.6, by + 1.8, lz * 1.1), foot = V(lx, base, lz);
      k.add(stick(hip, knee, 0.34, 6), CRAB).add(stick(knee, foot, 0.3, 6), CRAB).add(new THREE.SphereGeometry(0.42, 8, 6), CRAB_L, knee.x, knee.y, knee.z);
      for (let u = 0.15; u < 0.95; u += 0.2) k.add(new THREE.SphereGeometry(0.17, 6, 4), BULB, knee.x + (foot.x - knee.x) * u + s * 0.3, knee.y + (foot.y - knee.y) * u, knee.z + (foot.z - knee.z) * u); // ampuller
    }
    k.add(new THREE.BoxGeometry(11.4, 0.5, 7.4), 0x3a3d44, 0, 0.65, 0);                                                // sal
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(11.6, 0.9, 1.2), 0xd8d4cc, 0, 0.2, s * 3.3).add(new THREE.BoxGeometry(11.6, 0.12, 0.12), 0xff3d9a, 0, 0.95, s * 3.72); // dubalar, neon kenar
    return k.build();
  });
}
// kıskaç: orijin omuz, öne (+z) ve yukarı uzanan kol, ucunda iri kıskaç. Sağ kıskaç; sol için x ölçeği −1
export function crabClawGeo() {
  return once('crabClaw', () => {
    const k = new Kit(), el = V(0.9, 1.4, 1.6), tip = V(1.4, 2.6, 3.4);
    k.add(stick(V(0, 0, 0), el, 0.36, 6), CRAB).add(stick(el, tip, 0.42, 6), CRAB)
      .add(new THREE.SphereGeometry(1, 10, 8), CRAB, tip.x, tip.y + 0.3, tip.z + 0.6, 0.5, 0, 0, 0.8, 1.1, 1.4)             // kıskaç gövdesi
      .add(new THREE.ConeGeometry(0.34, 1.6, 6), CRAB_L, tip.x - 0.2, tip.y + 1.3, tip.z + 1.6, 0.9, 0, 0.2)                // üst parmak
      .add(new THREE.ConeGeometry(0.3, 1.4, 6), CRAB_L, tip.x + 0.2, tip.y - 0.3, tip.z + 1.7, 1.9, 0, -0.2);              // alt parmak
    return k.build();
  });
}

// ---------------- Osaka: takoyaki teknesi (kısa parça) ----------------
// Hamsi kalıbı (main.js spawnHamsi, city.takoyaki): şeridin yanında takoyaki tezgâhlı geniş mavna. Yerel −x şeride bakar: iç kenarda uzun döküm takoyaki
// tavası (TAKO_PAN x, z ±12), martı yaklaşınca toplar tavadan şeridin üstüne kavis çizerek sıçrar. Dış yanda kırmızı çatılı tezgâh, fenerler, çatıda dev ahtapot
export const TAKO_PAN = -7;
export function takoBoatGeo() {
  return once('takoBoat', () => {
    const k = new Kit(), r = rng(91), RED = 0xc8352e;
    k.add(new THREE.BoxGeometry(11.5, 1.2, 27), RED, -3.25, -0.1, 0).add(new THREE.BoxGeometry(11.6, 0.3, 27.1), 0xf4f1ea, -3.25, 0.55, 0)
      .add(new THREE.BoxGeometry(11.3, 0.1, 26.8), 0xa8774a, -3.25, 0.72, 0);                                            // güverte
    k.add(new THREE.BoxGeometry(3, 0.9, 25), 0x2a2a2e, TAKO_PAN, 1.2, 0);                                                // döküm tava
    for (let z = -11.4; z <= 11.5; z += 1.2) for (const x of [-0.75, 0, 0.75]) k.add(new THREE.SphereGeometry(0.42, 7, 5), r() < 0.8 ? 0xc07a3a : 0xe0b070, TAKO_PAN + x, 1.62, z, 0, 0, 0, 1, 0.7, 1); // tavadaki toplar
    k.add(new THREE.BoxGeometry(3.2, 1.0, 24), 0xe8e2d2, 0.8, 1.2, 0)                                                   // tezgâh
      .add(new THREE.BoxGeometry(0.25, 3.2, 0.25), 0x6a4026, -0.6, 2.6, -11.8).add(new THREE.BoxGeometry(0.25, 3.2, 0.25), 0x6a4026, -0.6, 2.6, 11.8)
      .add(new THREE.BoxGeometry(4.6, 0.3, 26), RED, 0.6, 4.4, 0, 0, 0, 0.25).add(new THREE.BoxGeometry(4.6, 0.3, 26), 0xf4f1ea, 0.6, 4.25, 0, 0, 0, 0.25); // eğik çatı
    for (let z = -10; z <= 10.1; z += 4) {
      k.add(new THREE.SphereGeometry(0.55, 8, 6), 0xff4a3a, -1.4, 3.0, z, 0, 0, 0, 1, 1.35, 1)                           // çatı saçağında fenerler
        .add(new THREE.BoxGeometry(0.1, 1.4, 1.6), 0x23406e, -1.3, 3.5, z + 2);                                             // noren
    }
    for (const z of [-5, 3]) { // aşçılar: beyaz önlük, kafa bandı
      k.add(new THREE.BoxGeometry(0.7, 1.4, 0.6), 0xf4f1ea, -4.6, 1.5, z).add(new THREE.SphereGeometry(0.32, 8, 6), 0xe0ac7e, -4.6, 2.5, z)
        .add(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 8), 0xffffff, -4.6, 2.65, z).add(stick(V(-4.8, 1.9, z), V(-6.2, 1.8, z + 0.3), 0.04, 4), 0xc8c8c8);
    }
    const oy = 5.6, oz = 0; // çatıda dev ahtapot (gülen, markasız)
    k.add(new THREE.SphereGeometry(1.6, 12, 9), 0xe8503a, 0.8, oy + 1.4, oz, 0, 0, 0, 1, 1.2, 1)
      .add(new THREE.SphereGeometry(0.28, 6, 5), 0xffffff, -0.6, oy + 1.6, oz - 0.6).add(new THREE.SphereGeometry(0.28, 6, 5), 0xffffff, -0.6, oy + 1.6, oz + 0.6)
      .add(new THREE.SphereGeometry(0.14, 6, 4), 0x111111, -0.82, oy + 1.6, oz - 0.6).add(new THREE.SphereGeometry(0.14, 6, 4), 0x111111, -0.82, oy + 1.6, oz + 0.6)
      .add(new THREE.CylinderGeometry(0.4, 0.3, 0.5, 8), 0xe8503a, -0.8, oy + 0.9, oz, 0, 0, Math.PI / 2)
      .add(new THREE.TorusGeometry(1.6, 0.14, 4, 16), 0xf4f1ea, 0.8, oy + 2.0, oz, Math.PI / 2, 0, 0, 1, 1, 1);           // kafa bandı
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.add(stick(V(0.8, oy + 0.4, oz), V(0.8 + Math.cos(a) * 2.4, oy - 0.3, oz + Math.sin(a) * 2.4), 0.22, 5), 0xe8503a); } // kollar
    return k.build();
  });
}
// takoyaki topu: kahve top, üstünde sos, beyaz mayonez çizgileri, yeşil aonori
export function takoyakiGeo() {
  return once('tako', () => {
    const k = new Kit(), r = rng(7);
    k.add(new THREE.SphereGeometry(0.36, 10, 8), (f, y) => (y > 0.12 ? 0x5a2a14 : 0xc07a3a), 0, 0, 0);
    for (const x of [-0.14, 0.06]) k.add(new THREE.BoxGeometry(0.06, 0.04, 0.5), 0xfaf6ea, x, 0.33, 0, 0, 0.5, 0);
    for (let i = 0; i < 5; i++) k.add(new THREE.BoxGeometry(0.06, 0.04, 0.06), 0x4a8a2a, (r() - 0.5) * 0.4, 0.35, (r() - 0.5) * 0.4);
    return k.build();
  });
}

// ---------------- Sapporo: Kar festivali ----------------
// Martı karlı bir parkın ortasındaki yürüyüş yolunda uçar. Yol x ±AVE_HW (çiğnenmiş kar), iki yanda kar yığınları, sokak lambaları, alçak kar çitleri;
// yolun ardında dev kar heykelleri (snowSculptGeo, çağıran dizer). Üstü y=0, z 0..-len. Buz saydam değil: açık mavi tonlar (tek çizim)
export const AVE_HW = 6.2;
const SNOW = 0xf4f8fc, SNOW_S = 0xd6e2ee, SNOW_D = 0xb8c8da, ICE = 0xbfe6f6, ICE_D = 0x8cc8e4, ICE_L = 0xe6f7ff, LAMP = 0xffe2a0, COAL = 0x26262c;
export function snowAveGeo(len = 160) {
  len = Math.round(len);
  return slow('snowAve' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 47);
    k.add(new THREE.BoxGeometry(AVE_HW * 2, 0.1, len), 0xc6d2de, 0, -0.05, zc);                                         // çiğnenmiş yol
    for (let z = -2; (yield, z > -len); z -= 1.6 + r() * 1.4) k.add(new THREE.BoxGeometry(0.34, 0.02, 0.5), 0xa8b6c6, (r() - 0.5) * AVE_HW * 1.6, 0.01, z, 0, r() - 0.5, 0); // ayak izleri
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(14, 1.2, len), SNOW, s * (AVE_HW + 7), 0.6, zc)                                        // kar yığını
        .add(new THREE.BoxGeometry(1.4, 0.7, len), SNOW_S, s * (AVE_HW + 0.5), 0.35, zc);                               // yol kenarı küreme
      for (let z = -3; (yield, z > -len); z -= 2.2) k.add(new THREE.BoxGeometry(0.18, 1.1, 0.18), 0x6a4a34, s * (AVE_HW + 1.4), 1.6, z); // alçak çit kazıkları
      k.add(new THREE.BoxGeometry(0.1, 0.12, len), 0xd8352a, s * (AVE_HW + 1.4), 2.0, zc).add(new THREE.BoxGeometry(0.1, 0.12, len), 0xd8352a, s * (AVE_HW + 1.4), 1.5, zc);
      for (let z = -8; (yield, z > -len); z -= 16) { // sokak lambası: koyu direk, sıcak ışıklı fener
        const x = s * (AVE_HW + 3.2);
        k.add(new THREE.CylinderGeometry(0.16, 0.22, 7, 6), 0x2e3440, x, 4.7, z).add(new THREE.BoxGeometry(0.8, 1.0, 0.8), 0x2e3440, x, 8.5, z)
          .add(new THREE.BoxGeometry(0.62, 0.7, 0.62), LAMP, x, 8.45, z).add(new THREE.ConeGeometry(0.62, 0.5, 4), SNOW, x, 9.25, z, 0, Math.PI / 4, 0);
      }
      for (let z = -5; (yield, z > -len); z -= 5 + r() * 6) k.add(new THREE.SphereGeometry(0.8 + r() * 1.4, 8, 6), r() < 0.5 ? SNOW : SNOW_S, s * (AVE_HW + 4 + r() * 8), 1.1, z, 0, 0, 0, 1.4, 0.55, 1.2); // kar tümsekleri
    }
    return yield* k.buildSteps();
  });
}
// dev kar heykeli (yan süs, ~14-20 yüksek): v=0 kar kalesi, v=1 oturan kar ayısı, v=2 kar ejderi, v=3 buz kulesi. Ön yüzü +x (yola); sol yanda −x için döndürülür
export function snowSculptGeo(v = 0) {
  return once('snowSculpt' + v, () => {
    const k = new Kit(), i = v % 4;
    k.add(new THREE.BoxGeometry(16, 2.4, 16), SNOW_S, 0, 1.2, 0);                                                       // kaide
    if (i === 0) {
      k.add(new THREE.BoxGeometry(12, 9, 11), SNOW, 0, 6.9, 0);
      for (const [x, z] of [[-5.5, -5], [5.5, -5], [-5.5, 5], [5.5, 5]]) k.add(new THREE.CylinderGeometry(1.8, 2, 13, 10), SNOW, x, 8.9, z).add(new THREE.ConeGeometry(2.3, 4, 10), ICE, x, 17.4, z);
      for (let z = -4; z <= 4; z += 2) k.add(new THREE.BoxGeometry(1, 1.2, 1), SNOW, 6, 12, z);                          // mazgallar
      k.add(new THREE.BoxGeometry(0.3, 4.6, 3), SNOW_D, 6.05, 4.7, 0);
      k.add(new THREE.CylinderGeometry(2.4, 2.6, 6, 10), SNOW, 0, 14.4, 0).add(new THREE.ConeGeometry(3, 5, 10), ICE, 0, 19.9, 0);
    } else if (i === 1) {
      k.add(new THREE.SphereGeometry(5.4, 14, 10), SNOW, 0, 7.6, 0, 0, 0, 0, 1, 1.1, 1)                                   // gövde
        .add(new THREE.SphereGeometry(3.4, 12, 9), SNOW, 1.6, 14.6, 0).add(new THREE.SphereGeometry(1.2, 8, 6), SNOW, 1.6, 17.6, -2.2).add(new THREE.SphereGeometry(1.2, 8, 6), SNOW, 1.6, 17.6, 2.2)
        .add(new THREE.SphereGeometry(1.5, 8, 6), SNOW_S, 4.6, 13.9, 0, 0, 0, 0, 1, 0.8, 1).add(new THREE.SphereGeometry(0.42, 6, 5), COAL, 5.9, 14.2, 0)
        .add(new THREE.SphereGeometry(0.34, 6, 5), COAL, 4.4, 15.6, -1.2).add(new THREE.SphereGeometry(0.34, 6, 5), COAL, 4.4, 15.6, 1.2);
      for (const z of [-3, 3]) k.add(new THREE.SphereGeometry(2, 10, 8), SNOW, 3.4, 3.6, z, 0, 0, 0, 1.4, 0.9, 1).add(new THREE.SphereGeometry(1.6, 10, 8), SNOW, 2.8, 9.4, z * 1.35);
    } else if (i === 2) {
      const pts = [V(-6, 3.4, -5), V(-3, 6, -2), V(0, 4.6, 1), V(3, 7, 3), V(4.6, 11, 1.6)];
      for (let j = 0; j < pts.length - 1; j++) k.add(stick(pts[j], pts[j + 1], 2.1 - j * 0.15, 8), SNOW).add(new THREE.SphereGeometry(2.1 - j * 0.15, 8, 6), SNOW, pts[j].x, pts[j].y, pts[j].z);
      k.add(new THREE.BoxGeometry(4.6, 2.6, 3), SNOW, 6.2, 12.2, 1.6, 0, 0, -0.2).add(new THREE.ConeGeometry(0.5, 3, 6), ICE, 4.4, 14.2, 0.6, 0.3, 0, 0.3).add(new THREE.ConeGeometry(0.5, 3, 6), ICE, 4.4, 14.2, 2.6, -0.3, 0, 0.3)
        .add(new THREE.SphereGeometry(0.4, 6, 5), COAL, 7.4, 13, 0.6).add(new THREE.SphereGeometry(0.4, 6, 5), COAL, 7.4, 13, 2.6);
      for (let j = 0; j < 6; j++) k.add(new THREE.ConeGeometry(0.8, 2, 4), ICE, -4 + j * 1.6, 7.6 + Math.sin(j) * 1.2, -1 + j * 0.8);  // sırt dikenleri
    } else {
      for (let j = 0; j < 4; j++) { const w = 7 - j * 1.5; k.add(new THREE.BoxGeometry(w, 4, w), (f) => (f % 3 ? ICE : ICE_D), 0, 4.4 + j * 4, 0, 0, j * 0.4, 0); }
      k.add(new THREE.ConeGeometry(1.6, 5, 6), ICE_L, 0, 20.4, 0);
    }
    return k.build();
  });
}
// kardan adam (engel): yarıçap SNOWMAN.r, tepe SNOWMAN.h. Kömür gözler, havuç burun, atkı (v renk), kova şapka, dal kollar. Yüzü +z (gelen martıya)
export const SNOWMAN = { r: 1.35, h: 5.4 };
export function snowmanGeo(v = 0) {
  return once('snowman' + v, () => {
    const k = new Kit(), sc = [0xd8352a, 0x2a6ab8, 0x3a9a4a][v % 3];
    k.add(new THREE.SphereGeometry(1.35, 12, 9), SNOW, 0, 1.2, 0).add(new THREE.SphereGeometry(1.0, 12, 9), SNOW, 0, 2.9, 0).add(new THREE.SphereGeometry(0.72, 10, 8), SNOW, 0, 4.2, 0)
      .add(new THREE.TorusGeometry(0.78, 0.2, 6, 14), sc, 0, 3.6, 0, Math.PI / 2).add(new THREE.BoxGeometry(0.34, 0.9, 0.12), sc, 0.4, 3.1, 0.8, 0, 0, 0.15)
      .add(new THREE.ConeGeometry(0.13, 0.8, 6), 0xf08a2a, 0, 4.2, 1.05, Math.PI / 2)
      .add(new THREE.SphereGeometry(0.1, 5, 4), COAL, -0.26, 4.42, 0.62).add(new THREE.SphereGeometry(0.1, 5, 4), COAL, 0.26, 4.42, 0.62)
      .add(new THREE.CylinderGeometry(0.52, 0.62, 0.7, 10), v === 1 ? 0x2a2c34 : 0x8a4a2a, 0, 5.05, 0, -0.15);              // kova şapka
    for (const y of [2.6, 3.0, 3.3]) k.add(new THREE.SphereGeometry(0.1, 5, 4), COAL, 0, y, 0.98 - (y - 2.6) * 0.1);
    for (const s of [-1, 1]) k.add(stick(V(s * 0.9, 3.1, 0), V(s * 2.1, 3.9, 0.2), 0.07, 4), 0x5a3a24).add(stick(V(s * 1.8, 3.7, 0.1), V(s * 2.0, 4.3, 0.1), 0.05, 4), 0x5a3a24);
    return k.build();
  });
}
// kızak: ahşap kızak, üstünde sıkı giyinmiş iki çocuk, önde ipi çeken yetişkin. Burun −z, tepe SLED_TOP
export const SLED = { len: 4.2, w: 1.7 }, SLED_TOP = 2.6;
const COATS = [0xd8352a, 0x2a6ab8, 0xf2b81a, 0x3a9a4a, 0x8a4ab8];
const bundled = (k, x, y, z, c, hat) => k.add(new THREE.CylinderGeometry(0.42, 0.5, 1.1, 8), c, x, y + 0.55, z).add(new THREE.SphereGeometry(0.3, 8, 6), 0xf0c8a4, x, y + 1.35, z)
  .add(new THREE.SphereGeometry(0.33, 8, 6), hat, x, y + 1.5, z + 0.05, 0, 0, 0, 1, 0.8, 1).add(new THREE.SphereGeometry(0.13, 6, 4), SNOW, x, y + 1.82, z);
export function sledGeo(v = 0) {
  return once('sled' + v, () => {
    const k = new Kit(), r = rng(v * 13 + 3), { len: L, w: W } = SLED;
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.12, 0.12, L), 0xa8acb4, s * (W / 2 - 0.1), 0.06, 0).add(new THREE.BoxGeometry(0.12, 0.5, 0.12), 0xa8acb4, s * (W / 2 - 0.1), 0.3, -L / 2 + 0.1, -0.6);
    k.add(new THREE.BoxGeometry(W, 0.14, L - 0.6), 0xb07a46, 0, 0.42, 0.2);                                             // tahta oturak
    bundled(k, 0, 0.5, 0.9, COATS[Math.floor(r() * 5)], COATS[Math.floor(r() * 5)]);
    bundled(k, 0, 0.5, -0.4, COATS[Math.floor(r() * 5)], COATS[Math.floor(r() * 5)]);
    const ax = 0, az = -L / 2 - 1.6, c = COATS[Math.floor(r() * 5)];                                                    // ipi çeken yetişkin
    k.add(new THREE.BoxGeometry(0.7, 1.4, 0.5), c, ax, 1.5, az).add(new THREE.SphereGeometry(0.32, 8, 6), 0xf0c8a4, ax, 2.45, az).add(new THREE.SphereGeometry(0.34, 8, 6), COAL, ax, 2.58, az + 0.04, 0, 0, 0, 1, 0.7, 1)
      .add(new THREE.BoxGeometry(0.24, 0.8, 0.26), 0x2a2c34, ax - 0.2, 0.4, az).add(new THREE.BoxGeometry(0.24, 0.8, 0.26), 0x2a2c34, ax + 0.2, 0.4, az)
      .add(stick(V(ax + 0.3, 1.5, az + 0.2), V(0, 0.45, -L / 2 + 0.1), 0.03, 4), 0xe8e0c8);
    return k.build();
  });
}
// buz duvarı: x 0..w (0,5'lik genişlikler), yükseklik ICE_WALL_H, kalınlık 1. Buz blokları, açık kenarlı derzler
export const ICE_WALL_H = 6.2;
export function iceWallGeo(w = 4) {
  w = Math.round(w * 2) / 2;
  return once('iceWall' + w, () => {
    const k = new Kit(), r = rng(Math.round(w * 10) + 9), rows = 5, bh = ICE_WALL_H / rows;
    for (let j = 0; j < rows; j++) {
      let x = j % 2 ? -0.5 : 0;
      while (x < w) { const bw = Math.min(1.4 + r() * 0.6, w - Math.max(0, x)), x0 = Math.max(0, x); if (bw > 0.1) k.add(new THREE.BoxGeometry(bw - 0.06, bh - 0.06, 1), r() < 0.5 ? ICE : (r() < 0.5 ? ICE_D : ICE_L), x0 + bw / 2, bh * (j + 0.5), 0); x = x0 + bw; }
    }
    k.add(new THREE.BoxGeometry(w + 0.1, 0.3, 1.2), SNOW, w / 2, ICE_WALL_H + 0.15, 0);                                  // tepede kar
    for (let x = 0.4; x < w; x += 0.7 + r() * 0.5) k.add(new THREE.ConeGeometry(0.12, 0.5 + r() * 0.5, 5), ICE_L, x, ICE_WALL_H - 0.3, 0.55, Math.PI); // buz sarkıtları
    return k.build();
  });
}
// kar kapısı (yolculuğun girişi ve çıkışı): iki buz sütun, üstte kar kemeri (alt kenarı kameranın üstünde), sarkıtlar, sıcak fenerler
export function snowGateGeo() {
  return once('snowGate', () => {
    const k = new Kit(), X = 9.6, H = 14.5;
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(2.2, H, 2.2), (f) => (f % 3 ? ICE : ICE_D), s * X, H / 2, 0).add(new THREE.ConeGeometry(1.7, 3, 4), SNOW, s * X, H + 1.6, 0, 0, Math.PI / 4, 0)
      .add(new THREE.BoxGeometry(0.9, 1.2, 0.9), LAMP, s * (X - 1.5), 8.5, 1.2);
    k.add(new THREE.BoxGeometry(X * 2 + 2, 2.2, 2.4), SNOW, 0, H, 0).add(new THREE.BoxGeometry(X * 2 + 2.6, 0.5, 2.8), SNOW_S, 0, H - 1.2, 0);
    for (let x = -X + 1; x < X; x += 0.9) k.add(new THREE.ConeGeometry(0.2, 0.8 + ((x * 7) % 1 + 1) * 0.4, 5), ICE_L, x, H - 1.9, 0.9, Math.PI);
    k.add(new THREE.OctahedronGeometry(1.2, 0), ICE_L, 0, H + 2.2, 0);                                                    // tepede buz kristali
    return k.build();
  });
}

// ---------------- Sapporo: Kayak atlama ----------------
// İniş pisti: geniş karlı yamaç, ortada pist x ±PISTE_HW (mavi oluk çizgileri, kırmızı mesafe çizgileri), iki yanda mavi seyirci panoları, ardında karlı çam ormanı.
// Üstü y=0 (zemin düz: oyun hep aynı yükseklikte). Rampa yolculuğun başında ayrı süs (jumpRampGeo)
export const PISTE_HW = 7.5;
export function skiHillGeo(len = 160) {
  len = Math.round(len);
  return slow('skiHill' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 59);
    k.add(new THREE.BoxGeometry(PISTE_HW * 2, 0.1, len), 0xeef4fa, 0, -0.05, zc);
    for (const x of [-4.4, -1.5, 1.5, 4.4]) k.add(new THREE.BoxGeometry(0.16, 0.02, len), 0xa8c4de, x, 0.01, zc);          // oluklar
    for (let z = -10; (yield, z > -len); z -= 20) k.add(new THREE.BoxGeometry(PISTE_HW * 2, 0.02, 0.3), z % 40 ? 0x3a7ad8 : 0xd8352a, 0, 0.02, z); // mesafe çizgileri
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(30, 1.0, len), SNOW, s * (PISTE_HW + 15), 0.5, zc)
        .add(new THREE.BoxGeometry(0.2, 1.2, len), 0x2a5aa8, s * (PISTE_HW + 0.3), 0.6, zc).add(new THREE.BoxGeometry(0.24, 0.16, len), 0xf4f8fc, s * (PISTE_HW + 0.3), 1.25, zc); // seyirci panosu
      for (let z = -2; (yield, z > -len); z -= 1.5 + r() * 2) { const x = s * (PISTE_HW + 1.4 + r() * 2.6), c = COATS[Math.floor(r() * 5)]; k.add(new THREE.CylinderGeometry(0.24, 0.3, 1.2, 6), c, x, 1.6, z).add(new THREE.SphereGeometry(0.22, 6, 5), 0xf0c8a4, x, 2.4, z).add(new THREE.SphereGeometry(0.235, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), c, x, 2.45, z); } // seyirciler: gövde, baş ve aynı renk bere tek x'te (baş eskiden ayrı x çekiyordu, gövdeden kopuk yerde top gibi duruyordu)
      for (let z = -4; (yield, z > -len); z -= 3.5 + r() * 3) { // karlı çamlar
        const x = s * (PISTE_HW + 7 + r() * 20), h = 6 + r() * 6;
        k.add(new THREE.CylinderGeometry(0.3, 0.4, 1.6, 5), 0x4a3426, x, 1.8, z).add(new THREE.ConeGeometry(h * 0.3, h, 7), 0x2f5a3e, x, 2.4 + h / 2, z).add(new THREE.ConeGeometry(h * 0.2, h * 0.45, 7), SNOW, x, 2.4 + h * 0.8, z);
      }
    }
    return yield* k.buildSteps();
  });
}
// atlama rampası (girişte, solda büyük süs): yüksek iniş kulesi, −z'ye inen rampa (kar ve iz kanalları), kalkış masası, ardından iniş yamacı;
// orijin kalkış masasının ucu, rampa +z'ye ve yukarı uzanır. Yanında hakem kulesi
export function jumpRampGeo() {
  return once('jumpRamp', () => {
    const k = new Kit(), top = V(0, 46, 70), lip = V(0, 9, 0), dz = top.z - lip.z, dy = top.y - lip.y, L = Math.hypot(dz, dy), a = Math.atan2(dy, dz);
    k.add(new THREE.BoxGeometry(6, 1.2, L), SNOW, 0, (top.y + lip.y) / 2, (top.z + lip.z) / 2, -a)                          // rampa yüzü (+z ucu yukarıda)
      .add(new THREE.BoxGeometry(6.6, 0.8, L), 0x8a96a8, 0, (top.y + lip.y) / 2 - 1, (top.z + lip.z) / 2, -a);
    for (const x of [-1.1, 1.1]) k.add(new THREE.BoxGeometry(0.3, 0.1, L), 0x9ab8d8, x, (top.y + lip.y) / 2 + 0.62, (top.z + lip.z) / 2, -a);
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.2, 1.2, L), 0xd8352a, s * 3.1, (top.y + lip.y) / 2 + 1, (top.z + lip.z) / 2, -a);
    for (let u = 0.15; u < 1; u += 0.2) { const y = lip.y + dy * u, z = lip.z + dz * u; k.add(new THREE.BoxGeometry(5, y, 1.6), 0x6a7484, 0, y / 2, z); } // ayaklar
    k.add(new THREE.BoxGeometry(9, 12, 9), 0x7a8496, 0, top.y + 4, top.z + 3).add(new THREE.BoxGeometry(10, 1.6, 10), 0xd8352a, 0, top.y + 10.6, top.z + 3) // başlangıç kulesi
      .add(new THREE.BoxGeometry(8, 3, 0.2), 0x2a3a4e, 0, top.y + 6, top.z - 1.5);
    k.add(new THREE.BoxGeometry(6, 1.2, 6), SNOW, 0, lip.y - 0.6, -3, -0.2);                                                // kalkış masası
    const hy = lip.y - 2, ly = 0.5, hz = -6, lz = -120; // iniş yamacı: kalkışın altından aşağı
    k.add(new THREE.BoxGeometry(26, 2, Math.hypot(hy - ly, hz - lz)), SNOW, 0, (hy + ly) / 2 - 1, (hz + lz) / 2, -Math.atan2(hy - ly, hz - lz));
    k.add(new THREE.BoxGeometry(4, 18, 4), 0x9aa4b4, 16, 9, -40).add(new THREE.BoxGeometry(7, 4, 6), 0x2a3a4e, 16, 20, -40).add(new THREE.BoxGeometry(8, 0.8, 7), 0xd8352a, 16, 22.4, -40); // hakem kulesi
    return k.build();
  });
}
// uçan kayakçı (V duruşu, öne eğik): burun −z, orijin kayakların altı, tepe JUMPER_TOP. v: tulum rengi
export const JUMPER_TOP = 1.5;
export function jumperGeo(v = 0) {
  return once('jumper' + v, () => {
    const k = new Kit(), c = COATS[v % 5], c2 = mixHex(c, 0xffffff, 0.45);
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.16, 0.06, 2.9), (f) => (f % 2 ? 0xf2f2f2 : c), s * 0.32, 0.1, -0.6, 0, s * 0.22, 0); // V açık kayaklar
    k.add(new THREE.BoxGeometry(0.5, 0.36, 1.7), c, 0, 0.55, -0.1, -0.35).add(new THREE.BoxGeometry(0.52, 0.12, 1.2), c2, 0, 0.74, -0.2, -0.35) // gövde öne eğik
      .add(new THREE.SphereGeometry(0.26, 8, 6), c, 0, 1.1, -1.05).add(new THREE.BoxGeometry(0.36, 0.14, 0.12), 0x2a2c34, 0, 1.1, -1.3); // kask, gözlük
    for (const s of [-1, 1]) k.add(stick(V(s * 0.22, 0.6, 0.5), V(s * 0.3, 0.2, 0.9), 0.1, 4), c).add(stick(V(s * 0.24, 0.62, -0.6), V(s * 0.36, 0.44, 0.5), 0.07, 4), c); // bacaklar, yanda kollar
    return k.build();
  });
}
// slalom bayrağı (engel): ince direk, tepede bayrak (v=0 kırmızı, v=1 mavi). Yarıçap FLAG_POLE.r, tepe FLAG_POLE.h
export const FLAG_POLE = { r: 0.35, h: 7.4 };
export function flagPoleGeo(v = 0) {
  return once('flagPole' + v, () => {
    const k = new Kit(), c = v ? 0x2a6ab8 : 0xd8352a;
    k.add(new THREE.CylinderGeometry(0.11, 0.13, FLAG_POLE.h, 6), (f, y) => (Math.floor((y + 4) / 0.8) % 2 ? c : 0xf4f4f4), 0, FLAG_POLE.h / 2, 0)
      .add(new THREE.BoxGeometry(0.08, 1.8, 1.6), c, 0, FLAG_POLE.h - 1.1, -0.85).add(new THREE.BoxGeometry(0.1, 0.4, 1.6), 0xf4f4f4, 0, FLAG_POLE.h - 1.3, -0.85)
      .add(new THREE.CylinderGeometry(0.5, 0.5, 0.2, 8), SNOW_S, 0, 0.1, 0);
    return k.build();
  });
}
// pistte karlı çam (engel): yarıçap PINE.r, tepe PINE.h. v: biçim
export const PINE = { r: 1.3, h: 9.5 };
export function snowPineGeo(v = 0) {
  return once('snowPine' + v, () => {
    const k = new Kit(), r = rng(v * 7 + 21), n = 3 + (v % 2);
    k.add(new THREE.CylinderGeometry(0.28, 0.36, 1.8, 6), 0x4a3426, 0, 0.9, 0).add(new THREE.SphereGeometry(1.4, 8, 5), SNOW, 0, 0.1, 0, 0, 0, 0, 1, 0.4, 1);
    for (let j = 0; j < n; j++) {
      const y = 1.6 + j * (7.6 / n), rr = 1.5 - j * (0.8 / n), h = 3.6 - j * 0.4; // dallar çarpma kutusu kadar (eskiden 2,3: boşluk varken kapalı görünüyordu)
      k.add(new THREE.ConeGeometry(rr, h, 8), 0x2a5238, 0, y + h / 2, 0, 0, r(), 0).add(new THREE.ConeGeometry(rr * 0.82, h * 0.35, 8), SNOW, 0, y + h * 0.78, 0, 0, r(), 0);
    }
    k.add(new THREE.ConeGeometry(0.4, 1.1, 6), SNOW, 0, PINE.h - 0.5, 0);
    return k.build();
  });
}

// ---------------- Sapporo: buz heykeli (kısa parça) ----------------
// Truva kalıbı (main.js spawnHorse, city.buz): yüzen buz kütlesinin üstünde dev buz sarayı kapısı. Dört sütun şeritte engel (ICE_LEGS, yarıçap TRUVA_LEG_R kutusu),
// kemer ve saray martının ve kameranın çok üstünde (ICE_BY). Sütunlar açık mavi, katmanlı; tepede kuleler, sarkıtlar, kar kuşu
export const ICE_LEGS = [[3.0, 1.3], [3.0, -1.3], [-3.0, 1.3], [-3.0, -1.3]], ICE_BY = 13.4;
export function iceArchGeo() {
  return once('iceArch', () => {
    const k = new Kit(), by = ICE_BY;
    k.add(new THREE.CylinderGeometry(7.4, 8, 1.6, 9), (f) => (f % 2 ? SNOW : SNOW_S), 0, 0.2, 0, 0, 0.3, 0, 1, 1, 0.75);     // yüzen buz kütlesi
    for (const [lx, lz] of ICE_LEGS) {
      k.add(new THREE.CylinderGeometry(0.62, 0.72, by - 0.8, 8), (f, y) => (Math.floor(y / 1.6) % 2 ? ICE : ICE_L), lx, 0.8 + (by - 0.8) / 2, lz)
        .add(new THREE.BoxGeometry(1.7, 0.7, 1.7), ICE_D, lx, 1.2, lz).add(new THREE.BoxGeometry(1.7, 0.7, 1.7), ICE_D, lx, by - 0.3, lz);
    }
    k.add(new THREE.BoxGeometry(9.4, 2.2, 4.4), ICE, 0, by + 1.1, 0).add(new THREE.BoxGeometry(6.4, 0.6, 4.6), ICE_L, 0, by - 0.1, 0); // kemer
    for (let x = -4.2; x <= 4.3; x += 0.7) k.add(new THREE.ConeGeometry(0.16, 0.7 + Math.abs(Math.sin(x * 3)) * 0.8, 5), ICE_L, x, by - 0.4, 2.25, Math.PI); // sarkıtlar
    k.add(new THREE.BoxGeometry(7, 3.4, 3.6), (f) => (f % 3 ? ICE : ICE_D), 0, by + 3.9, 0);                                  // saray gövdesi
    for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(1.1, 1.2, 6, 8), ICE, s * 3.9, by + 4.2, 0).add(new THREE.ConeGeometry(1.4, 3, 8), ICE_L, s * 3.9, by + 8.7, 0);
    k.add(new THREE.CylinderGeometry(1.5, 1.6, 5, 8), ICE, 0, by + 8, 0).add(new THREE.ConeGeometry(1.9, 3.6, 8), ICE_L, 0, by + 12.3, 0)
      .add(new THREE.OctahedronGeometry(0.8, 0), 0xffffff, 0, by + 14.6, 0);
    for (let x = -3; x <= 3.1; x += 1.5) k.add(new THREE.BoxGeometry(0.7, 1.4, 0.12), ICE_D, x, by + 4, 1.85);                // buz pencereler
    return k.build();
  });
}
// kar fırtınası kıyısı (kısa parça, kiraz rüzgârı kalıbı): karlı kayalık adacıkta iki-üç çam
export function snowIsletGeo(v = 0) {
  return once('snowIslet' + v, () => {
    const k = new Kit(), r = rng(v * 11 + 4);
    k.add(new THREE.CylinderGeometry(3.4, 4.2, 1.4, 8), 0x6a6e78, 0, 0.2, 0).add(new THREE.CylinderGeometry(3.3, 3.5, 0.5, 8), SNOW, 0, 1.1, 0).add(new THREE.DodecahedronGeometry(1.4, 0), SNOW_S, 2.2, 1, 1.2);
    for (let j = 0; j < 2 + v % 2; j++) {
      const x = (r() - 0.5) * 3.4, z = (r() - 0.5) * 3, h = 5 + r() * 3;
      k.add(new THREE.CylinderGeometry(0.2, 0.3, 1.2, 5), 0x4a3426, x, 1.8, z).add(new THREE.ConeGeometry(h * 0.28, h, 7), 0x2a5238, x, 2.3 + h / 2, z).add(new THREE.ConeGeometry(h * 0.19, h * 0.42, 7), SNOW, x, 2.3 + h * 0.8, z);
    }
    return k.build();
  });
}

// ── Japonya yolculuk olayları (her uzun bölgede bir tane) ──
// Tokyo: festival ejderhası (direklerle taşınır, caddeyi enine geçer). Gövde x boyunca ±DRAGON.hw, orijin cadde zemini, gövde ortası DRAGON.y; baş +x ucunda
export const DRAGON = { hw: 2.1, y: 2.6 };
export function dragonGeo() {
  return once('dragon', () => {
    const k = new Kit(), n = 6, w = 2 * DRAGON.hw / n;
    for (let i = 0; i < n; i++) {
      const x = -DRAGON.hw + w * (i + 0.5), dy = Math.sin(i * 1.1) * 0.22, c = i % 2 ? 0xf2b81a : 0xd8352a;
      k.add(new THREE.BoxGeometry(w * 0.92, 1.0, 1.0), c, x, DRAGON.y + dy, 0).add(new THREE.BoxGeometry(w * 0.5, 0.3, 0.2), 0xf2b81a, x, DRAGON.y + dy + 0.62, 0) // sırt yelesi
        .add(new THREE.CylinderGeometry(0.05, 0.05, DRAGON.y + dy - 0.5, 4), 0x6a4a2a, x, (DRAGON.y + dy - 0.5) / 2, 0) // taşıma direği
        .add(new THREE.CylinderGeometry(0.2, 0.22, 0.75, 6), COATS[i % 5], x, 0.4, 0.15).add(new THREE.SphereGeometry(0.16, 6, 5), 0xf0c8a4, x, 0.92, 0.15); // taşıyıcı
    }
    const hx = DRAGON.hw + 0.35;
    k.add(new THREE.BoxGeometry(0.9, 1.2, 1.2), 0xd8352a, hx, DRAGON.y + 0.1, 0).add(new THREE.BoxGeometry(0.5, 0.35, 0.9), 0xf2b81a, hx + 0.6, DRAGON.y - 0.2, 0) // baş, çene
      .add(new THREE.SphereGeometry(0.16, 6, 5), 0xffffff, hx + 0.3, DRAGON.y + 0.4, 0.5).add(new THREE.SphereGeometry(0.16, 6, 5), 0xffffff, hx + 0.3, DRAGON.y + 0.4, -0.5) // gözler
      .add(new THREE.ConeGeometry(0.12, 0.6, 4), 0xf2b81a, hx - 0.1, DRAGON.y + 0.95, 0.35, 0, 0, -0.5).add(new THREE.ConeGeometry(0.12, 0.6, 4), 0xf2b81a, hx - 0.1, DRAGON.y + 0.95, -0.35, 0, 0, -0.5); // boynuzlar
    return k.build();
  });
}
// Tokyo tüneli: tavandan sarkan sinyal kutusu (ışığı ayrı malzemeyle yanar). Orijin kutunun ortası, yarıçap SIGNAL.r
export const SIGNAL = { r: 0.6 };
export function signalBoxGeo() {
  return once('signalBox', () => new Kit().add(new THREE.BoxGeometry(1.1, 1.3, 0.6), 0x2a2c34, 0, 0, 0).add(new THREE.CylinderGeometry(0.06, 0.06, 5, 4), 0x4a4c54, 0, 3.1, 0).build());
}
// Kyoto: küçük torii (zincir kapısı). İç açıklık ±MINI_TORII.in, direk yarıçapı MINI_TORII.r, boy MINI_TORII.h
export const MINI_TORII = { in: 1.6, r: 0.22, h: 6.4 };
export function miniToriiGeo() {
  return once('miniTorii', () => {
    const k = new Kit(), x = MINI_TORII.in + MINI_TORII.r, H = MINI_TORII.h;
    for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(MINI_TORII.r, MINI_TORII.r + 0.04, H, 8), 0xd8352a, s * x, H / 2, 0).add(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 8), 0x2a2a2a, s * x, 0.15, 0);
    k.add(new THREE.BoxGeometry(2 * x + 1.4, 0.32, 0.42), 0x2a2a2a, 0, H + 0.1, 0).add(new THREE.BoxGeometry(2 * x + 1.0, 0.26, 0.36), 0xd8352a, 0, H - 0.2, 0).add(new THREE.BoxGeometry(2 * x + 0.4, 0.22, 0.26), 0xd8352a, 0, H - 1.0, 0);
    return k.build();
  });
}
// Osaka: dev soya şişesi (bandın kenarında dikilir, devrilince bandın üstüne yatar). Orijin dip ortası, eksen +y, yarıçap BOTTLE.r, boy BOTTLE.len
export const BOTTLE = { r: 1.5, len: 6 };
export function bottleGeo() {
  return once('bottle', () => new Kit().add(new THREE.CylinderGeometry(BOTTLE.r, BOTTLE.r, 4.4, 10), 0x2a1a14, 0, 2.2, 0).add(new THREE.CylinderGeometry(BOTTLE.r + 0.02, BOTTLE.r + 0.02, 1.4, 10), 0xf4efe2, 0, 2.3, 0) // etiket
    .add(new THREE.CylinderGeometry(0.7, BOTTLE.r, 0.7, 10), 0x2a1a14, 0, 4.75, 0).add(new THREE.CylinderGeometry(0.62, 0.62, 0.55, 10), 0xd8352a, 0, 5.4, 0).add(new THREE.CylinderGeometry(0.2, 0.2, 0.25, 6), 0xd8352a, 0, 5.8, 0).build());
}
// Osaka kanalı: fışkıran su sütunu (boyu y ölçeğiyle büyür, orijin su yüzü, 1 birim boy) ve suyun üstündeki köpük halkası
export const GEYSER = { r: 0.85 };
export function geyserGeo() {
  return once('geyser', () => new Kit().add(new THREE.CylinderGeometry(GEYSER.r * 0.8, GEYSER.r, 1, 9, 1, true), 0x8ad0f0, 0, 0.5, 0).add(new THREE.CylinderGeometry(0.01, GEYSER.r * 0.8, 0.08, 9), 0xf4fbff, 0, 1.04, 0).build());
}
export function foamGeo() {
  return once('foam', () => new Kit().add(new THREE.TorusGeometry(GEYSER.r + 0.3, 0.18, 4, 12), 0xf4fbff, 0, 0.05, 0, Math.PI / 2).add(new THREE.CylinderGeometry(GEYSER.r, GEYSER.r, 0.06, 9), 0xc4ecfa, 0, 0.02, 0).build());
}
// Sapporo: dev kartopu (yuvarlanarak karşıdan gelir). Orijin merkez, yarıçap SNOWBALL.r
export const SNOWBALL = { r: 2.2 };
export function snowballGeo() {
  return once('snowball', () => new Kit().add(new THREE.IcosahedronGeometry(SNOWBALL.r, 1), (f) => (f % 7 === 0 ? 0xd6e6f4 : f % 5 === 0 ? 0xe8f0f8 : 0xffffff), 0, 0, 0).build());
}

// önceden kurulacak çeşitler (main.js preBuild): Tokyo seçilince boşta birer birer
const tokyoJobs = () => [
  ...TAXI_COLS.map((_, i) => () => taxiGeo(i)), () => busGeo(),
  ...[0, 1, 2, 3, 4, 5].flatMap(s => [() => neonBlockGeo(s), () => neonSignGeo(s)]), () => crowdGeo(16),
  ...[4, 6, 8].map(n => () => shinkansenGeo(n)), ...[4, 6].map(n => () => maxTrainGeo(n)), ...[0, 1, 2].map(i => () => gantryGeo(i)), () => railBedGeo(160), () => catenaryGeo(), () => tunnelGeo(120),
  () => portalGeo('tunnel'), () => portalGeo('neon'), () => seaWallGeo(160), () => streetGeo(160), () => zebraGeo(), ...[0, 1, 2, 3].map(c => () => hangSignGeo(c)), steps(() => rainbowGeo()), () => towerGeo(), () => dragonGeo(), () => signalBoxGeo(),
];
// ısınma bloğu için: her maketten bir tane, kendi malzemesiyle
const tokyoWarm = (vcMat) => [
  ...TAXI_COLS.map((_, i) => taxiGeo(i)), busGeo(), ...[0, 1, 2, 3, 4, 5].map(neonBlockGeo), crowdGeo(16), ...[4, 6, 8].map(shinkansenGeo), ...[4, 6].map(maxTrainGeo), ...[0, 1, 2].map(gantryGeo), railBedGeo(160), catenaryGeo(), tunnelGeo(120),
  portalGeo('tunnel'), portalGeo('neon'), seaWallGeo(160), streetGeo(160), zebraGeo(), dragonGeo(), signalBoxGeo(),
].map(g => new THREE.Mesh(g, vcMat)).concat([0, 1, 2, 3, 4, 5].map(s => new THREE.Mesh(neonSignGeo(s), neonMat)), [0, 1, 2, 3].map(c => new THREE.Mesh(hangSignGeo(c), neonMat)), new THREE.Mesh(rainbowGeo(), vcMat), makeTokyoTower());
// Kyoto: torii yolu, bambu ormanı, geyikler
const kyotoJobs = () => [
  () => toriiGeo('path'), () => toriiGeo('grand'), ...[2, 2.5, 4.5, 6.5].map(w => () => fenceGeo(w)), () => stoneLanternGeo(0), () => stoneLanternGeo(1), () => hillPathGeo(160), () => forestPathGeo(160),
  ...[0, 1, 2, 3, 4, 5].map(s => steps(() => bambooWallGeo(s))), ...[0, 1, 2].map(s => () => bambooClumpGeo(s)), ...[5, 6, 7].map(n => () => bambooPoleGeo(n)), () => rickshawGeo(), () => miniToriiGeo(), () => deerGeo(), () => deerHeadGeo(), () => cherryTreeGeo(0), () => cherryTreeGeo(1),
];
const kyotoWarm = (vcMat) => [
  toriiGeo('path'), toriiGeo('grand'), fenceGeo(2), fenceGeo(4.5), fenceGeo(6.5), stoneLanternGeo(0), stoneLanternGeo(1), hillPathGeo(160), forestPathGeo(160), ...[0, 1, 2, 3, 4, 5].map(bambooWallGeo), ...[0, 1, 2].map(bambooClumpGeo), bambooPoleGeo(7), rickshawGeo(), miniToriiGeo(), deerGeo(), deerHeadGeo(), cherryTreeGeo(0), cherryTreeGeo(1),
].map(g => new THREE.Mesh(g, vcMat));
// Osaka: sushi bandı, Dotonbori kanalı (neon bloklar Tokyo'dan), yengeç, takoyaki
const osakaJobs = () => [
  steps(() => beltGeo(160)), ...[0, 1, 2, 3].map(v => () => plateGeo(v)), ...[5, 6, 7].map(n => () => knifeGeo(n)), () => wasabiGeo(0), () => wasabiGeo(1), () => norenGeo(),
  () => canalGeo(160), () => cruiseGeo(false), () => cruiseGeo(true), ...[0, 1, 2].map(v => () => chochinGeo(v)), () => wireGeo(), ...[0, 1, 2].map(v => () => canalBridgeGeo(v)), () => crowdGeo(16),
  ...[0, 1, 2, 3, 4, 5].flatMap(s => [() => neonBlockGeo(s), () => neonSignGeo(s)]), () => crabGeo(), () => crabClawGeo(), () => takoBoatGeo(), () => takoyakiGeo(), () => bottleGeo(), () => geyserGeo(), () => foamGeo(),
];
const osakaWarm = (vcMat) => [
  beltGeo(160), ...[0, 1, 2, 3].map(plateGeo), knifeGeo(6), wasabiGeo(0), wasabiGeo(1), norenGeo(), canalGeo(160), cruiseGeo(false), cruiseGeo(true), ...[0, 1, 2].map(chochinGeo), wireGeo(),
  ...[0, 1, 2].map(canalBridgeGeo), crowdGeo(16), ...[0, 1, 2, 3, 4, 5].map(neonBlockGeo), crabGeo(), crabClawGeo(), takoBoatGeo(), takoyakiGeo(), bottleGeo(), geyserGeo(), foamGeo(),
].map(g => new THREE.Mesh(g, vcMat)).concat([0, 1, 2, 3, 4, 5].map(s => new THREE.Mesh(neonSignGeo(s), neonMat)));
// Sapporo: kar festivali, kayak atlama, buz heykeli, kar fırtınası kıyısı
const sapporoJobs = () => [
  steps(() => snowAveGeo(160)), ...[0, 1, 2, 3].map(v => () => snowSculptGeo(v)), ...[0, 1, 2].map(v => () => snowmanGeo(v)), ...[0, 1, 2].map(v => () => sledGeo(v)),
  ...[1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7].map(w => () => iceWallGeo(w)), () => snowGateGeo(),
  steps(() => skiHillGeo(160)), () => jumpRampGeo(), ...[0, 1, 2, 3, 4].map(v => () => jumperGeo(v)), () => flagPoleGeo(0), () => flagPoleGeo(1), ...[0, 1, 2].map(v => () => snowPineGeo(v)),
  () => iceArchGeo(), () => snowIsletGeo(0), () => snowIsletGeo(1), () => snowballGeo(),
];
const sapporoWarm = (vcMat) => [
  snowAveGeo(160), ...[0, 1, 2, 3].map(snowSculptGeo), ...[0, 1, 2].map(snowmanGeo), ...[0, 1, 2].map(sledGeo), iceWallGeo(3), iceWallGeo(5), snowGateGeo(),
  skiHillGeo(160), jumpRampGeo(), ...[0, 1, 2, 3, 4].map(jumperGeo), flagPoleGeo(0), flagPoleGeo(1), ...[0, 1, 2].map(snowPineGeo), iceArchGeo(), snowIsletGeo(0), snowIsletGeo(1), snowballGeo(),
].map(g => new THREE.Mesh(g, vcMat));
// şehre göre: yalnız o şehrin maketleri kurulur ve ısıtılır
const JOBS = { tokyo: tokyoJobs, kyoto: kyotoJobs, osaka: osakaJobs, sapporo: sapporoJobs }, WARM = { tokyo: tokyoWarm, kyoto: kyotoWarm, osaka: osakaWarm, sapporo: sapporoWarm };
export const japanJobs = (id) => (JOBS[id] || tokyoJobs)();
export const japanWarm = (vcMat, id) => (WARM[id] || tokyoWarm)(vcMat);
