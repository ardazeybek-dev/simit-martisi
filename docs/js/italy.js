import * as THREE from 'three';
import { Kit, onceSteps, steps } from './util.js';
import { stick, mixHex } from './models.js';

// ---------------- İtalya modelleri (uzun yolculuklar ve kısa parçalar) ----------------
// japan.js ile aynı kurallar: hepsi önbellekli (aynı çeşit aynı geometri), rastgelelik çeşidin kendi tohumundan, malzeme vcMat.
// Yönler: araçların burnu -z'de (martıyla aynı yöne gider), yerel y=0 zemin. Uzun parçalar z=0'dan -len'e uzanır.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rng = (seed) => { let s = (seed * 2654435761 + 1013904223) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const cache = new Map();
const slow = (key, build) => onceSteps(cache, key, build); // uzun maket: boşta adım adım kurulur (util.js)
const once = (key, build) => { if (!cache.has(key)) cache.set(key, build()); return cache.get(key); };

// Venedik renkleri: pastel sıva cepheler, beyaz taş süsler, kiremit çatılar, yeşil kanal suyu
const STUC = [0xe8a87c, 0xd9785a, 0xf2d49a, 0xe6c0a8, 0xc8664e, 0xf0e2c8, 0xd8a0a0, 0xe8c070];
const STONE = 0xf1eadb, STONE_D = 0xc9bea8, ROOF = 0xb5543a, SHUT = 0x3f6e4e, WIN = 0x2a3440, WATER = 0x2f6a64, WOOD = 0x6a4a30;

// ---------------- Venedik: Büyük Kanal ----------------
// Kanal: su x ±VCANAL_HW, iki yanda dar taş rıhtım (FOND_Y), ardında saray cepheleri (palazzoGeo). Üstü y=0
export const VCANAL_HW = 8, FOND_Y = 1.2;
export function vCanalGeo(len = 160) {
  len = Math.round(len);
  return once('vCanal' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 71);
    k.add(new THREE.BoxGeometry(VCANAL_HW * 2, 0.1, len), WATER, 0, -0.05, zc);
    for (let z = -3; z > -len; z -= 3 + r() * 3) k.add(new THREE.BoxGeometry(1.2 + r() * 2.6, 0.02, 0.12), 0x5c9890, (r() - 0.5) * 12, 0.02, z); // dalgacıklar
    for (let z = -6; z > -len; z -= 7 + r() * 6) k.add(new THREE.BoxGeometry(0.6, 0.02, 2 + r() * 3), STUC[Math.floor(r() * 8)], (r() < 0.5 ? -1 : 1) * (5 + r() * 2), 0.03, z); // cephe yansımaları
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(3, FOND_Y + 1, len), 0xb8ae9c, s * (VCANAL_HW + 1.5), (FOND_Y - 1) / 2, zc)                 // taş rıhtım
        .add(new THREE.BoxGeometry(3, 0.12, len, 1, 1, Math.round(len / 1.5)), (f) => ((f >> 1) % 2 ? STONE : STONE_D), s * (VCANAL_HW + 1.5), FOND_Y + 0.06, zc)
        .add(new THREE.BoxGeometry(0.3, 0.5, len), 0x3a5a50, s * (VCANAL_HW + 0.1), 0.05, zc);                              // yosunlu su çizgisi
      for (let z = -4; z > -len; z -= 9 + r() * 8) { // rıhtımda çizgili bağlama kazıkları (süs, suyun kenarında)
        const c = r() < 0.5 ? 0x2a4aa8 : 0xc8352e;
        for (let j = 0; j < 2; j++) k.add(new THREE.CylinderGeometry(0.16, 0.18, 4.2, 6), (f, y) => (Math.floor((y + 3) / 0.7) % 2 ? c : 0xf4f0e6), s * (VCANAL_HW - 0.5), 1.6, z - j * 0.6);
      }
    }
    return k.build();
  });
}
// saray cephesi (yan süs): v çeşit; 3-4 katlı, sivri kemerli pencereler, balkon, kiremit saçak, bacalar. Ön yüzü +x (kanala): sağda −x için döndürülür.
// Genişlik (z boyu) PAL_W, derinlik 10. Taban y=0 rıhtım üstünden
export const PAL_W = 17;
export function palazzoGeo(v = 0) {
  return once('palazzo' + v, () => {
    const k = new Kit(), r = rng(v * 17 + 5), c = STUC[v % 8], floors = 3 + (v % 2), fh = 3.6, H = floors * fh + 1, w = PAL_W - 1;
    k.add(new THREE.BoxGeometry(10, H, w), c, -5, H / 2, 0)                                                                    // gövde
      .add(new THREE.BoxGeometry(10.6, 0.5, w + 0.6), STONE, -5, H + 0.25, 0)                                                // saçak
      .add(new THREE.BoxGeometry(9, 2.2, w - 1), ROOF, -5.6, H + 1.4, 0, 0, 0, 0.0);                                          // çatı
    k.add(new THREE.BoxGeometry(0.4, 1.4, w), mixHex(c, 0x000000, 0.25), 0.15, 0.7, 0);                                       // su kapısı katı (koyu, yosunlu)
    for (let f = 0; f < floors; f++) {
      const y = 1.6 + f * fh, n = 4 + (v % 3), span = w - 3;
      k.add(new THREE.BoxGeometry(0.2, 0.18, w), STONE, 0.1, y - 0.2, 0);                                                     // kat silmesi
      for (let i = 0; i < n; i++) {
        const z = -span / 2 + (span * (i + 0.5)) / n, wh = f === 1 ? 2.4 : 1.9;
        k.add(new THREE.BoxGeometry(0.2, wh, 1.2), STONE, 0.08, y + 0.4 + wh / 2, z)                                          // pencere çerçevesi
          .add(new THREE.BoxGeometry(0.22, wh - 0.3, 0.85), WIN, 0.12, y + 0.3 + wh / 2, z)
          .add(new THREE.ConeGeometry(0.62, 0.7, 4), STONE, 0.08, y + 0.55 + wh, z, 0, Math.PI / 4, 0, 0.3, 1, 1);            // sivri kemer başı
        if (f !== 1 && r() < 0.5) k.add(new THREE.BoxGeometry(0.12, wh - 0.3, 0.42), SHUT, 0.2, y + 0.3 + wh / 2, z - 0.66).add(new THREE.BoxGeometry(0.12, wh - 0.3, 0.42), SHUT, 0.2, y + 0.3 + wh / 2, z + 0.66);
      }
      if (f === 1) k.add(new THREE.BoxGeometry(1.2, 0.2, span * 0.6), STONE, 0.6, y + 0.1, 0).add(new THREE.BoxGeometry(0.1, 0.8, span * 0.6), STONE, 1.15, y + 0.5, 0); // balkon
    }
    for (let j = 0; j < 2; j++) { const z = (r() - 0.5) * (w - 4), x = -2 - r() * 6; k.add(new THREE.CylinderGeometry(0.4, 0.3, 2, 6), 0xa8452e, x, H + 2.6, z).add(new THREE.ConeGeometry(0.7, 0.8, 6), 0xa8452e, x, H + 3.9, z, Math.PI); } // ters huni bacalar
    return k.build();
  });
}
// gondol (simit taşır, çarpmaz): uzun siyah tekne, kıvrık uçlar, kırmızı oturak, arkada ayakta küreğe dayanan gondolcu (çizgili tişört, hasır şapka).
// Burun −z; tepe GONDOLA.top martının altında
export const GONDOLA = { len: 10, w: 1.5, top: 3.1 };
export function gondolaGeo(v = 0) {
  return once('gondola' + v, () => {
    const k = new Kit(), { len: L, w: W } = GONDOLA, stripe = [0xc8352e, 0x2a4aa8, 0x2a2c34][v % 3];
    k.add(new THREE.BoxGeometry(W, 0.6, L - 2), 0x16171c, 0, 0.3, 0)
      .add(new THREE.BoxGeometry(W * 0.6, 0.4, 2.2), 0x16171c, 0, 0.6, -L / 2 + 0.4, 0.5).add(new THREE.BoxGeometry(W * 0.5, 0.3, 1.6), 0x16171c, 0, 0.55, L / 2 - 0.3, -0.45)
      .add(new THREE.BoxGeometry(0.1, 1.1, 0.7), 0xd8d8d8, 0, 1.2, -L / 2 - 0.2)                                              // ferro: pruvadaki çelik tarak
      .add(new THREE.BoxGeometry(W - 0.2, 0.18, 2.4), 0xb02a2e, 0, 0.66, -0.6).add(new THREE.BoxGeometry(W - 0.2, 0.6, 0.2), 0xb02a2e, 0, 0.9, 0.5) // oturak
      .add(new THREE.BoxGeometry(0.06, 0.08, L - 2.4), 0xc8a050, -W / 2 - 0.02, 0.5, 0).add(new THREE.BoxGeometry(0.06, 0.08, L - 2.4), 0xc8a050, W / 2 + 0.02, 0.5, 0); // altın süs çizgileri (iki yanda)
    const gz = L / 2 - 1.4;
    k.add(new THREE.BoxGeometry(0.22, 0.9, 0.26), 0x2a2c34, -0.14, 1.05, gz).add(new THREE.BoxGeometry(0.22, 0.9, 0.26), 0x2a2c34, 0.14, 1.05, gz) // bacaklar
      .add(new THREE.BoxGeometry(0.62, 0.9, 0.36), (f, y) => (Math.floor(y / 0.16) % 2 ? 0xf4f4f0 : stripe), 0, 1.95, gz)  // çizgili tişört
      .add(new THREE.SphereGeometry(0.24, 8, 6), 0xf0c8a4, 0, 2.62, gz)
      .add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 12), 0xe8d08a, 0, 2.8, gz).add(new THREE.CylinderGeometry(0.24, 0.26, 0.2, 10), 0xe8d08a, 0, 2.9, gz)
      .add(new THREE.CylinderGeometry(0.43, 0.43, 0.06, 12), stripe, 0, 2.84, gz);                                         // şapka kurdelesi
    k.add(stick(V(0.3, 2.1, gz), V(0.9, -0.2, gz - 1.6), 0.05, 4), 0x8a6a44);                                                // kürek
    return k.build();
  });
}
// vaporetto (karşıdan gelir, engel): kanal otobüsü, beyaz-sarı kabin, martı boyunu aşar. Burun −z (karşıdan gelirken çevrilir)
export const VAPOR = { len: 11, w: 3.0, tall: 6.2 };
export function vaporettoGeo() {
  return once('vaporetto', () => {
    const k = new Kit(), { len: L, w: W } = VAPOR;
    k.add(new THREE.BoxGeometry(W, 1.2, L), 0x2a2c30, 0, 0.4, 0).add(new THREE.BoxGeometry(W + 0.1, 0.3, L), 0xe8d64a, 0, 1.1, 0)
      .add(new THREE.ConeGeometry(W / 2, 2.4, 4).rotateX(-Math.PI / 2).rotateY(Math.PI / 4), 0x2a2c30, 0, 0.4, -L / 2 - 1.2, 0, 0, 0, 1, 0.6, 1)
      .add(new THREE.BoxGeometry(W - 0.2, 2.6, L - 3), 0xf4f2ea, 0, 2.6, 0.6)                                                // kabin
      .add(new THREE.BoxGeometry(W - 0.1, 1.0, L - 3.4), 0x2a3440, 0, 2.9, 0.6)                                              // camlar
      .add(new THREE.BoxGeometry(W + 0.2, 0.3, L - 2.6), 0xe8d64a, 0, 4.05, 0.6)
      .add(new THREE.BoxGeometry(1.8, 1.8, 2.2), 0xf4f2ea, 0, 5.1, -2.6).add(new THREE.BoxGeometry(1.9, 0.6, 2.3), 0x2a3440, 0, 5.3, -2.6) // kaptan köşkü
      .add(new THREE.BoxGeometry(0.1, 0.8, 1.6), 0xe8d64a, 0, 6.1, -2.6);
    for (const s of [-1, 1]) for (let z = -3; z < 4; z += 1.4) k.add(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 8), 0xff7a3a, s * (W / 2 + 0.05), 1.0, z, 0, 0, Math.PI / 2); // can simitleri
    return k.build();
  });
}
// bağlama kazığı öbeği (engel): üç kazık birbirine bağlı, tepeleri renkli. Yarıçap BRICC.r, tepe BRICC.h
export const BRICC = { r: 0.9, h: 7.2 };
export function bricolaGeo(v = 0) {
  return once('bricola' + v, () => {
    const k = new Kit(), c = [0xc8352e, 0x2a4aa8, 0x3a8a4a][v % 3];
    for (const [x, z, t] of [[-0.35, 0.2, -0.06], [0.35, 0.2, 0.06], [0, -0.4, 0]]) k.add(new THREE.CylinderGeometry(0.24, 0.3, BRICC.h, 6), (f, y) => (y > BRICC.h / 2 - 1.6 ? c : y < -BRICC.h / 2 + 1.2 ? 0x3a5a50 : WOOD), x, BRICC.h / 2, z, t, 0, t);
    k.add(new THREE.TorusGeometry(0.62, 0.08, 4, 10), 0x5a5048, 0, BRICC.h - 2.2, 0, Math.PI / 2).add(new THREE.TorusGeometry(0.62, 0.08, 4, 10), 0x5a5048, 0, 3.2, 0, Math.PI / 2);
    return k.build();
  });
}
// kanal kapısı (girişte ve çıkışta): taş sütunlar, üstte kemerli köprü-geçit, aslan heykelli sütun başları. Alt kenarı kameranın üstünde
export function canalGateGeo() {
  return once('canalGate', () => {
    const k = new Kit(), X = 9.4, H = 14.4;
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(2.4, H, 2.6), (f) => (f % 3 ? STONE : STONE_D), s * X, H / 2, 0).add(new THREE.BoxGeometry(3, 0.8, 3.2), STONE_D, s * X, H + 0.4, 0)
      .add(new THREE.BoxGeometry(1.2, 1.4, 2.2), 0xc8a050, s * X, H + 1.5, 0).add(new THREE.SphereGeometry(0.6, 8, 6), 0xc8a050, s * X, H + 2.5, -0.6); // altın aslan (yalınlaştırılmış)
    k.add(new THREE.BoxGeometry(X * 2 - 2, 2.6, 2.4), STUC[1], 0, H - 0.6, 0).add(new THREE.BoxGeometry(X * 2, 0.4, 2.8), STONE, 0, H + 0.9, 0);
    for (let i = 0; i < 7; i++) { const x = -6 + i * 2; k.add(new THREE.BoxGeometry(1.2, 1.6, 0.2), WIN, x, H - 0.6, 1.25).add(new THREE.ConeGeometry(0.62, 0.6, 4), STONE, x, H + 0.4, 1.25, 0, Math.PI / 4, 0, 1, 1, 0.3); }
    return k.build();
  });
}

// ---------------- Venedik: San Marco meydanı ----------------
// Meydan zemini: x ±PIAZZA_HW taş döşeme (beyaz çizgili desen), iki yanda kemerli revaklar (arcadeGeo). Üstü y=0
export const PIAZZA_HW = 9;
export function piazzaGeo(len = 160) {
  len = Math.round(len);
  return once('piazza' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 83);
    k.add(new THREE.BoxGeometry(PIAZZA_HW * 2 + 30, 0.1, len), 0xa89a86, 0, -0.05, zc);
    for (let z = -4; z > -len; z -= 8) k.add(new THREE.BoxGeometry(PIAZZA_HW * 2 + 30, 0.08, 0.4), STONE, 0, 0.04, z); // beyaz taş şeritler
    for (const x of [-6, 0, 6]) k.add(new THREE.BoxGeometry(0.4, 0.08, len), STONE, x, 0.03, zc);
    for (let z = -3; z > -len; z -= 2 + r() * 3) k.add(new THREE.BoxGeometry(0.3, 0.02, 0.3), 0x8a7c6a, (r() - 0.5) * PIAZZA_HW * 2, 0.02, z); // eski taş lekeleri
    return k.build();
  });
}
// revak (yan süs): iki katlı, alt katta kemer sırası, üst katta pencere sırası. Ön yüzü +x; z boyu ARC_W. Taban y=0
export const ARC_W = 20;
export function arcadeGeo(v = 0) {
  return once('arcade' + v, () => {
    const k = new Kit(), H = 13, w = ARC_W;
    k.add(new THREE.BoxGeometry(8, H, w), 0xeee4d0, -4, H / 2, 0).add(new THREE.BoxGeometry(8.6, 0.6, w), STONE, -4, H + 0.3, 0)
      .add(new THREE.BoxGeometry(0.3, 4.6, w), 0x5a4a3a, 0.05, 2.3, 0);                                                     // revak gölgesi
    for (let z = -w / 2 + 1.25; z < w / 2; z += 2.5) {
      k.add(new THREE.BoxGeometry(0.6, 4.8, 0.5), STONE, 0.2, 2.4, z - 1.0)                                                  // sütunlar
        .add(new THREE.TorusGeometry(1.0, 0.22, 4, 10, Math.PI), STONE, 0.25, 4.6, z + 0.25, 0, Math.PI / 2, 0)              // kemer
        .add(new THREE.BoxGeometry(0.2, 2.2, 1.0), WIN, 0.08, 7.4, z + 0.25).add(new THREE.BoxGeometry(0.24, 2.4, 1.2), STONE, 0.05, 7.4, z + 0.25)
        .add(new THREE.BoxGeometry(0.2, 1.6, 0.9), WIN, 0.08, 10.8, z + 0.25);
    }
    if (v % 2) for (let z = -w / 2 + 3; z < w / 2; z += 6) k.add(new THREE.BoxGeometry(1.6, 0.2, 2.4), [0xc8352e, 0x2a6a4a, 0xe8c070][(z + 20) % 3 | 0], 1.0, 4.6, z, 0, 0, -0.3); // kafe tenteleri
    return k.build();
  });
}
// çan kulesi (girişte solda büyük süs): kırmızı tuğla gövde, beyaz çan katı, yeşil piramit külah, tepede altın melek
export function campanileGeo() {
  return once('campanile', () => {
    const k = new Kit(), B = 0xb05a40;
    k.add(new THREE.BoxGeometry(7, 36, 7), B, 0, 18, 0);
    for (const s of [-1, 1]) for (const a of [0, 1]) k.add(new THREE.BoxGeometry(a ? 0.4 : 7.2, 34, a ? 7.2 : 0.4), mixHex(B, 0xffffff, 0.12), a ? s * 3.5 : 0, 18, a ? 0 : s * 3.5); // dikey kabartmalar
    k.add(new THREE.BoxGeometry(7.6, 6, 7.6), 0xf1eadb, 0, 39, 0);
    for (const [x, z] of [[0, 3.82], [0, -3.82], [3.82, 0], [-3.82, 0]]) k.add(new THREE.BoxGeometry(x ? 0.1 : 4.4, 4, x ? 4.4 : 0.1), 0x2a2c30, x, 39, z); // çan açıklıkları
    k.add(new THREE.BoxGeometry(7.8, 0.6, 7.8), STONE_D, 0, 42.3, 0).add(new THREE.BoxGeometry(6.4, 5, 6.4), B, 0, 45.1, 0)
      .add(new THREE.ConeGeometry(5, 10, 4), 0x5a9a7a, 0, 52.6, 0, 0, Math.PI / 4, 0).add(new THREE.SphereGeometry(0.8, 8, 6), 0xe8c04a, 0, 58.2, 0)
      .add(new THREE.BoxGeometry(0.3, 1.8, 0.8), 0xe8c04a, 0, 59.4, 0);
    return k.build();
  });
}
// kafe masası (engel): yuvarlak masa, iki sandalye, büyük kare şemsiye. Şemsiye kenarı martı yüksekliğinde. Yarıçap CAFE.r, tepe CAFE.h
export const CAFE = { r: 1.3, h: 6.4 }; // r: çarpışma yarıçapı (şemsiye kenarı biraz taşar: aynı sırada iki şemsiye varken boş şerit kardan adamdaki kadar geniş kalsın)
export function cafeGeo(v = 0) {
  return once('cafe' + v, () => {
    const k = new Kit(), c = [0xf4f0e6, 0xc8352e, 0x2a6a4a][v % 3];
    k.add(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 12), STONE, 0, 1.1, 0).add(new THREE.CylinderGeometry(0.08, 0.2, 1.1, 6), 0x2a2c30, 0, 0.55, 0);
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.6, 0.08, 0.6), 0x2a2c30, s * 1.1, 0.7, 0).add(new THREE.BoxGeometry(0.08, 0.7, 0.6), 0x2a2c30, s * 1.4, 1.05, 0)
      .add(new THREE.BoxGeometry(0.06, 0.7, 0.06), 0x2a2c30, s * 1.1, 0.35, 0.25).add(new THREE.BoxGeometry(0.06, 0.7, 0.06), 0x2a2c30, s * 1.1, 0.35, -0.25);
    k.add(new THREE.CylinderGeometry(0.07, 0.07, CAFE.h - 0.6, 6), 0xe8e4d8, 0, (CAFE.h - 0.6) / 2, 0)
      .add(new THREE.ConeGeometry(2.1, 1.3, 4), (f) => (f % 2 ? c : mixHex(c, 0x000000, 0.12)), 0, CAFE.h - 0.4, 0, 0, Math.PI / 4, 0)
      .add(new THREE.BoxGeometry(2.9, 0.3, 2.9), c, 0, CAFE.h - 1.05, 0).add(new THREE.SphereGeometry(0.12, 6, 4), 0xc8a050, 0, CAFE.h + 0.3, 0)
      .add(new THREE.CylinderGeometry(0.2, 0.16, 0.3, 8), 0xf4f4f4, 0.3, 1.3, 0.2);                                         // fincan
    return k.build();
  });
}
// güvercin sürüsü (engel): meydandan havalanan kuş kümesi, martı boyunda. Yarıçap PIGEONS.r, tepe PIGEONS.h, taban PIGEONS.y
export const PIGEONS = { r: 1.3, h: 7.6, y: 2.6 };
export function pigeonsGeo(v = 0) {
  return once('pigeons' + v, () => {
    const k = new Kit(), r = rng(v * 23 + 9);
    for (let i = 0; i < 16; i++) {
      const x = (r() - 0.5) * 2.6, y = PIGEONS.y + r() * (PIGEONS.h - PIGEONS.y - 0.6), z = (r() - 0.5) * 2.6, a = r() * 6.28, w = 0.3 + r() * 0.5, c = r() < 0.2 ? 0xf2f0ea : r() < 0.5 ? 0x8a8e9a : 0x6a6e7a;
      k.add(new THREE.SphereGeometry(0.2, 6, 4), c, x, y, z, 0, a, 0, 1.4, 0.9, 1)
        .add(new THREE.BoxGeometry(0.9, 0.04, 0.3), c, x, y + 0.08, z, 0, a, w).add(new THREE.SphereGeometry(0.1, 5, 4), 0x5a7a6a, x + Math.cos(a) * 0.24, y + 0.12, z - Math.sin(a) * 0.24);
    }
    for (let i = 0; i < 6; i++) k.add(new THREE.SphereGeometry(0.18, 6, 4), 0x7a7e8a, (r() - 0.5) * 2.4, 0.18, (r() - 0.5) * 2.4, 0, 0, 0, 1.4, 0.9, 1); // yerde kalanlar
    return k.build();
  });
}
// bayrak direği (engel): bronz kaideli uzun direk, tepede kırmızı-altın sancak. Yarıçap MAST3.r, tepe MAST3.h
export const MAST3 = { r: 0.45, h: 12 };
export function piazzaMastGeo() {
  return once('piazzaMast', () => {
    const k = new Kit();
    k.add(new THREE.CylinderGeometry(1.0, 1.2, 1.6, 8), 0x8a6a3a, 0, 0.8, 0).add(new THREE.CylinderGeometry(0.6, 0.9, 0.8, 8), 0xa8824a, 0, 2.0, 0)
      .add(new THREE.CylinderGeometry(0.16, 0.24, MAST3.h - 2, 6), 0xc8b08a, 0, MAST3.h / 2 + 1, 0).add(new THREE.SphereGeometry(0.3, 6, 4), 0xe8c04a, 0, MAST3.h + 0.2, 0)
      .add(new THREE.BoxGeometry(0.08, 2.2, 3.2), 0xb02a2e, 0, MAST3.h - 1.4, -1.6).add(new THREE.BoxGeometry(0.1, 0.6, 1.2), 0xe8c04a, 0, MAST3.h - 1.4, -1.6);
    return k.build();
  });
}
// maskeli karnaval yürüyüşçüsü (simit taşır, çarpmaz): uzun pelerinli, üç köşeli şapkalı, beyaz maskeli; elinde tepsi. Burun −z; tepe MASKER_TOP martının altında
export const MASKER_TOP = 3.4;
export function maskerGeo(v = 0) {
  return once('masker' + v, () => {
    const k = new Kit(), c = [0x6a2a8a, 0xb02a2e, 0x2a4a8a, 0x1e1e24][v % 4], g = 0xe8c04a;
    k.add(new THREE.ConeGeometry(0.9, 2.4, 10), c, 0, 1.2, 0).add(new THREE.CylinderGeometry(0.34, 0.42, 0.8, 8), c, 0, 2.6, 0)
      .add(new THREE.BoxGeometry(0.9, 0.06, 1.8), g, 0, 0.1, 0)                                                              // pelerin altın kenar
      .add(new THREE.SphereGeometry(0.3, 8, 6), 0xf8f4ec, 0, 3.12, -0.06).add(new THREE.BoxGeometry(0.4, 0.06, 0.06), 0x1e1e24, 0, 3.18, -0.33) // maske, göz çizgisi
      .add(new THREE.ConeGeometry(0.55, 0.36, 3), 0x1e1e24, 0, 3.4, 0, 0, Math.PI, 0).add(new THREE.BoxGeometry(0.8, 0.04, 0.04), g, 0, 3.3, -0.3)
      .add(new THREE.BoxGeometry(0.2, 0.06, 0.12), 0xd84a8a, 0.28, 3.45, 0.1);                                               // tüy
    for (const s of [-1, 1]) k.add(stick(V(s * 0.3, 2.6, 0), V(s * 0.5, 2.2, -0.6), 0.09, 4), c);
    k.add(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 10), 0xc8c8cc, 0, 2.2, -0.75);                                         // tepsi
    return k.build();
  });
}
// meydan kapısı (girişte ve çıkışta): iki beyaz taş sütun, tepelerinde kanatlı aslan ve aziz heykeli (yalınlaştırılmış). Kemer yok: açık meydan
export function piazzaGateGeo() {
  return once('piazzaGate', () => {
    const k = new Kit(), X = 9.6, H = 15;
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(2.8, 2, 2.8), STONE_D, s * X, 1, 0).add(new THREE.CylinderGeometry(0.9, 1.0, H - 3, 12), 0xc8b8a8, s * X, H / 2 - 0.5, 0)
        .add(new THREE.BoxGeometry(2.4, 1, 2.4), STONE, s * X, H - 1.5, 0);
      if (s < 0) k.add(new THREE.BoxGeometry(1.0, 1.2, 2.4), 0x6a7a6a, -X, H - 0.4, 0).add(new THREE.SphereGeometry(0.5, 8, 6), 0x6a7a6a, -X, H + 0.4, -1.0)
        .add(new THREE.BoxGeometry(0.1, 1.2, 1.8), 0x6a7a6a, -X - 0.5, H + 0.2, 0.2, 0.4).add(new THREE.BoxGeometry(0.1, 1.2, 1.8), 0x6a7a6a, -X + 0.5, H + 0.2, 0.2, -0.4); // kanatlı aslan
      else k.add(new THREE.CylinderGeometry(0.3, 0.4, 1.8, 8), 0xe8e4d8, X, H, 0).add(new THREE.SphereGeometry(0.25, 8, 6), 0xe8e4d8, X, H + 1.1, 0); // aziz
    }
    return k.build();
  });
}

// ---------------- Venedik: taş köprü (kısa parça) ----------------
// Truva kalıbı (main.js spawnHorse, city.ponte): kanalın üstünden geçen beyaz taş kemer köprü, üstünde dükkân sırası. Dört ayak şeritte engel
// (PONTE_LEGS, yarıçap TRUVA_LEG_R kutusu), köprü gövdesi martının ve kameranın çok üstünde (PONTE_BY)
export const PONTE_LEGS = [[3.0, 1.3], [3.0, -1.3], [-3.0, 1.3], [-3.0, -1.3]], PONTE_BY = 13.4;
export function ponteGeo() {
  return once('ponte', () => {
    const k = new Kit(), by = PONTE_BY;
    k.add(new THREE.CylinderGeometry(7.2, 7.8, 1.4, 9), (f) => (f % 2 ? STONE_D : 0xb8ae9c), 0, 0.1, 0, 0, 0.3, 0, 1, 1, 0.75); // taş temel adacığı
    for (const [lx, lz] of PONTE_LEGS) k.add(new THREE.BoxGeometry(1.24, by - 0.6, 1.24), (f, y) => (Math.floor(y / 1.4) % 2 ? STONE : STONE_D), lx, 0.6 + (by - 0.6) / 2, lz)
      .add(new THREE.BoxGeometry(1.6, 0.5, 1.6), STONE_D, lx, 1.0, lz);
    k.add(new THREE.TorusGeometry(4.2, 0.6, 6, 16, Math.PI), STONE, 0, by - 0.8, 1.4).add(new THREE.TorusGeometry(4.2, 0.6, 6, 16, Math.PI), STONE, 0, by - 0.8, -1.4); // kemer kenarları
    k.add(new THREE.BoxGeometry(20, 1.4, 4.6), STONE, 0, by + 0.6, 0).add(new THREE.BoxGeometry(20, 0.3, 5), STONE_D, 0, by + 1.4, 0); // köprü güvertesi
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(7, 3, 4.4), STUC[s > 0 ? 2 : 0], s * 5.5, by + 3, 0).add(new THREE.BoxGeometry(7.6, 1.4, 4.8), ROOF, s * 5.5, by + 5.2, 0, 0, 0, s * 0.08); // dükkânlar
      for (let x = 3; x < 8; x += 1.6) k.add(new THREE.BoxGeometry(1.0, 1.6, 0.1), WIN, s * x, by + 2.8, 2.25);
    }
    k.add(new THREE.BoxGeometry(4, 5, 4.4), STONE, 0, by + 3.9, 0).add(new THREE.TorusGeometry(1.4, 0.3, 4, 10, Math.PI), STONE_D, 0, by + 3.4, 2.25)
      .add(new THREE.BoxGeometry(4.6, 0.6, 5), ROOF, 0, by + 6.6, 0).add(new THREE.ConeGeometry(2.6, 1.6, 4), ROOF, 0, by + 7.7, 0, 0, Math.PI / 4, 0); // orta kemerli köşk
    return k.build();
  });
}
// ---------------- Venedik: karnaval konfetisi (kısa parça) ----------------
// İmbat kalıbı (city.konfeti): rüzgârın geldiği kıyıda renkli balıkçı evli adacık (Burano gibi), üstünde karnaval bayrakları
export function buranoIsletGeo(v = 0) {
  return once('burano' + v, () => {
    const k = new Kit(), r = rng(v * 13 + 7), cs = [0xe8443a, 0x2a8ad8, 0xf2c83a, 0x3aaa5a, 0xd84a9a, 0xf08a2a];
    k.add(new THREE.CylinderGeometry(4.0, 4.6, 1.4, 8), 0xb8ae9c, 0, 0.2, 0).add(new THREE.CylinderGeometry(3.9, 4.0, 0.3, 8), STONE_D, 0, 1.0, 0);
    for (let j = 0; j < 3 + v % 2; j++) {
      const x = -2.4 + j * 1.8, z = (r() - 0.5) * 2, h = 3 + r() * 2.2, c = cs[(j + v * 2) % 6];
      k.add(new THREE.BoxGeometry(1.7, h, 2.4), c, x, 1.15 + h / 2, z).add(new THREE.BoxGeometry(1.9, 0.6, 2.6), ROOF, x, 1.45 + h, z, 0, 0, 0.1)
        .add(new THREE.BoxGeometry(0.1, 0.9, 0.6), WIN, x + 0.86, 1.15 + h * 0.6, z).add(new THREE.BoxGeometry(0.1, 1.2, 0.5), 0x4a3426, x + 0.86, 1.75, z + 0.5);
    }
    for (let i = 0; i < 9; i++) k.add(new THREE.ConeGeometry(0.22, 0.4, 3), cs[i % 6], -3.6 + i * 0.9, 6.4 - Math.sin((i / 8) * Math.PI) * 0.8, 0, Math.PI); // bayrak dizisi
    return k.build();
  });
}

// ---------------- Napoli: Pizzacılar sokağı ----------------
// Dar taş sokak: x ±VICO_HW arnavut kaldırımı, iki yanda yüksek okra binalar (vicoBlockGeo). Üstü y=0
export const VICO_HW = 7;
const OCHRE = [0xe0a050, 0xd88a4a, 0xe8c070, 0xc8704a, 0xf0d098, 0xd8b088];
export function vicoGeo(len = 160) {
  len = Math.round(len);
  return once('vico' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 97);
    k.add(new THREE.BoxGeometry(VICO_HW * 2 + 6, 0.1, len, 1, 1, Math.round(len / 1.2)), (f) => ((f >> 1) % 3 ? 0x5a5650 : 0x4a4642), 0, -0.05, zc); // bazalt taşlar
    for (let z = -2; z > -len; z -= 2 + r() * 3) k.add(new THREE.BoxGeometry(0.5, 0.02, 0.4), 0x6a665e, (r() - 0.5) * VICO_HW * 1.8, 0.01, z);
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(1.6, 0.25, len), 0x8a8478, s * (VICO_HW + 0.8), 0.12, zc); // kaldırım
    return k.build();
  });
}
// sokak binası (yan süs): 4-5 katlı okra cephe, yeşil panjurlar, küçük balkonlar, zemin katta dükkân (tente, fırın ağzı ışığı). Ön yüzü +x; z boyu VICO_W
export const VICO_W = 12;
export function vicoBlockGeo(v = 0) {
  return once('vicoBlock' + v, () => {
    const k = new Kit(), r = rng(v * 29 + 3), c = OCHRE[v % 6], floors = 4 + (v % 2), fh = 3.4, H = floors * fh + 3.6, w = VICO_W - 0.6;
    k.add(new THREE.BoxGeometry(9, H, w), c, -4.5, H / 2, 0).add(new THREE.BoxGeometry(9.4, 0.5, w + 0.4), mixHex(c, 0xffffff, 0.3), -4.5, H + 0.25, 0);
    k.add(new THREE.BoxGeometry(0.2, 2.8, w - 2), 0x3a2a22, 0.05, 1.6, 0)                                                    // dükkân camı
      .add(new THREE.BoxGeometry(1.6, 0.2, w - 1.4), [0xc8352e, 0x2a6a4a, 0xf2f0e6][v % 3], 0.8, 3.4, 0, 0, 0, -0.35)          // tente
      .add(new THREE.BoxGeometry(0.22, 1.0, 1.6), 0xffa040, 0.1, 1.2, (r() - 0.5) * 3);                                       // fırın ağzı ışığı
    for (let f = 0; f < floors; f++) {
      const y = 4.2 + f * fh;
      for (const z of [-3.3, 0, 3.3]) {
        k.add(new THREE.BoxGeometry(0.2, 2.0, 1.1), WIN, 0.08, y + 1.0, z)
          .add(new THREE.BoxGeometry(0.14, 2.0, 0.5), 0x3a6e4a, 0.18, y + 1.0, z - 0.8).add(new THREE.BoxGeometry(0.14, 2.0, 0.5), 0x3a6e4a, 0.18, y + 1.0, z + 0.8);
        if (r() < 0.45) k.add(new THREE.BoxGeometry(0.9, 0.14, 1.8), 0xd8d0c0, 0.45, y, z).add(new THREE.BoxGeometry(0.06, 0.7, 1.8), 0x2a2c30, 0.88, y + 0.4, z); // balkon
      }
    }
    return k.build();
  });
}
// çamaşır ipi (engel): sokağı boydan boya geçen ip, sırada bir ya da iki şeritte sarkan çamaşır öbeği (gömlek, çarşaf). Martı boyunda.
// İp ayrı (laundryLineGeo), öbek CLOTHES.r yarıçapında, CLOTHES.hh yarı yükseklik (ip FLY_Y'de, öbek altına sarkar)
export const CLOTHES = { r: 1.25, hh: 1.4 };
export function laundryLineGeo() {
  return once('laundryLine', () => new Kit().add(new THREE.BoxGeometry(VICO_HW * 2 + 4, 0.05, 0.05), 0xe8e4d8, 0, 0.9, 0).build());
}
export function clothesGeo(v = 0) {
  return once('clothes' + v, () => {
    const k = new Kit(), r = rng(v * 7 + 2), cs = [0xf4f4f0, 0x3a7ad8, 0xe8443a, 0xf2c83a, 0x6ad89a, 0xd88ad8];
    for (let i = 0; i < 3; i++) {
      const x = -0.9 + i * 0.9, c = cs[Math.floor(r() * 6)], h = 1.2 + r() * 1.0;
      k.add(new THREE.BoxGeometry(0.8, h, 0.06), c, x, 0.9 - h / 2, 0, 0, 0, (r() - 0.5) * 0.1);
      if (r() < 0.5) k.add(new THREE.BoxGeometry(0.3, 0.5, 0.06), c, x - 0.5, 0.65, 0, 0, 0, 0.6).add(new THREE.BoxGeometry(0.3, 0.5, 0.06), c, x + 0.5, 0.65, 0, 0, 0, -0.6); // gömlek kolları
      k.add(new THREE.BoxGeometry(0.08, 0.16, 0.08), 0xb08a5a, x - 0.3, 0.92, 0).add(new THREE.BoxGeometry(0.08, 0.16, 0.08), 0xb08a5a, x + 0.3, 0.92, 0); // mandallar
    }
    return k.build();
  });
}
// odun fırını (engel): tuğla kubbe, ağzında ateş, üstte baca. Yarıçap OVEN.r, tepe OVEN.h
export const OVEN = { r: 1.35, h: 6.6 };
export function ovenGeo(v = 0) {
  return once('oven' + v, () => {
    const k = new Kit(), B = [0xb8603a, 0xc8704a, 0xa85a3a][v % 3];
    k.add(new THREE.CylinderGeometry(1.5, 1.6, 1.4, 12), 0xd8d0c0, 0, 0.7, 0)                                                  // taş kaide
      .add(new THREE.SphereGeometry(1.35, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), B, 0, 1.4, 0, 0, 0, 0, 1, 1.1, 1)
      .add(new THREE.BoxGeometry(0.8, 0.6, 0.3), 0x1e1612, 0, 1.75, 1.3).add(new THREE.BoxGeometry(0.6, 0.36, 0.1), 0xff7a2a, 0, 1.7, 1.42) // fırın ağzı ve ateş
      .add(new THREE.CylinderGeometry(0.3, 0.36, 3.6, 8), 0x8a4a2e, 0, 4.4, -0.3).add(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 8), 0x5a3a26, 0, 6.3, -0.3)
      .add(new THREE.CylinderGeometry(1.0, 1.0, 0.06, 12), 0xe8c070, 0.9, 1.5, 1.2).add(new THREE.CylinderGeometry(0.8, 0.8, 0.04, 12), 0xd8352a, 0.9, 1.55, 1.2); // pizza küreği önünde pizza
    k.add(stick(V(0.9, 1.5, 1.2), V(1.6, 1.0, 2.6), 0.05, 4), 0x8a6a44);
    return k.build();
  });
}
// scooter (simit taşır, çarpmaz): sürücüsüyle küçük motor, arkada pizza kutuları. Burun −z, tepe SCOOT_TOP
export const SCOOT_TOP = 2.6;
export function scooterGeo(v = 0) {
  return once('scooter' + v, () => {
    const k = new Kit(), c = [0x5ab8a8, 0xe8443a, 0xf2e8c8, 0x3a6ad8][v % 4], sh = [0xe8e4d8, 0x2a2c34, 0xd8352a][v % 3];
    for (const z of [-0.75, 0.75]) k.add(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 12), 0x1e1e22, 0, 0.32, z, 0, 0, Math.PI / 2);
    k.add(new THREE.BoxGeometry(0.6, 0.5, 1.4), c, 0, 0.7, 0.2).add(new THREE.BoxGeometry(0.66, 0.9, 0.3), c, 0, 0.95, -0.7, -0.2) // gövde, ön kalkan
      .add(new THREE.BoxGeometry(0.9, 0.06, 0.06), 0x2a2c30, 0, 1.45, -0.8).add(new THREE.SphereGeometry(0.12, 6, 4), 0xfff4c8, 0, 1.2, -0.88)
      .add(new THREE.BoxGeometry(0.5, 0.16, 0.8), 0x3a2a22, 0, 1.0, 0.35);                                                    // sele
    k.add(new THREE.BoxGeometry(0.55, 0.8, 0.4), sh, 0, 1.55, 0.3).add(new THREE.SphereGeometry(0.28, 8, 6), 0xf0c8a4, 0, 2.15, 0.25)
      .add(new THREE.SphereGeometry(0.32, 8, 6), c, 0, 2.28, 0.25, 0, 0, 0, 1, 0.85, 1);                                     // sürücü, kask
    for (const s of [-1, 1]) k.add(stick(V(s * 0.25, 1.8, 0.2), V(s * 0.4, 1.45, -0.75), 0.07, 4), sh);
    for (let i = 0; i < 3; i++) k.add(new THREE.BoxGeometry(0.9, 0.12, 0.9), 0xf2ece0, 0, 1.1 + i * 0.13, 1.25);              // pizza kutuları
    return k.build();
  });
}
// sokak kapısı (girişte ve çıkışta): iki okra sütun, üstte ampul dizili kemer, ortada simit-pizza süsü (yazısız)
export function vicoGateGeo() {
  return once('vicoGate', () => {
    const k = new Kit(), X = 9.4, H = 14;
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(2.2, H, 2.2), OCHRE[0], s * X, H / 2, 0).add(new THREE.BoxGeometry(2.6, 0.6, 2.6), 0xf0e2c8, s * X, H + 0.3, 0);
    k.add(new THREE.TorusGeometry(X, 0.4, 6, 24, Math.PI), 0xf0e2c8, 0, H, 0);
    for (let i = 1; i < 16; i++) { const a = (i / 16) * Math.PI; k.add(new THREE.SphereGeometry(0.28, 6, 4), i % 2 ? 0xfff0a0 : 0xff8a5a, Math.cos(a) * X, H + Math.sin(a) * X, 0.5); }
    k.add(new THREE.CylinderGeometry(1.8, 1.8, 0.2, 16), 0xe8c070, 0, H + X - 1.6, 0.6, Math.PI / 2).add(new THREE.CylinderGeometry(1.5, 1.5, 0.22, 16), 0xd8352a, 0, H + X - 1.6, 0.65, Math.PI / 2)
      .add(new THREE.SphereGeometry(0.3, 6, 4), 0xf4f4f0, -0.6, H + X - 1.3, 0.8).add(new THREE.SphereGeometry(0.3, 6, 4), 0xf4f4f0, 0.5, H + X - 2.0, 0.8).add(new THREE.SphereGeometry(0.22, 6, 4), 0x3a8a3a, 0.2, H + X - 1.0, 0.8);
    return k.build();
  });
}

// ---------------- Napoli: Limon bahçeleri ----------------
// Teras yolu: x ±GROVE_HW toprak yol, iki yanda basamak basamak yükselen taş teraslar, üstlerinde limon ağaçları ve renkli evler. Üstü y=0
export const GROVE_HW = 7.5;
const LEMON = 0xf6d83a, LEAF = 0x3a7a32, LEAF2 = 0x4a8a3a;
export function terraceGeo(len = 160) {
  len = Math.round(len);
  return slow('terrace' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 113);
    k.add(new THREE.BoxGeometry(GROVE_HW * 2, 0.1, len), 0xb89a6a, 0, -0.05, zc);
    for (let z = -2; (yield, z > -len); z -= 1.5 + r() * 2) k.add(new THREE.BoxGeometry(0.3, 0.02, 0.3), LEMON, (r() - 0.5) * GROVE_HW * 1.8, 0.01, z); // düşmüş limonlar
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) {
      const x = s * (GROVE_HW + 3 + j * 6), h = 1.6 + j * 2.4;
      k.add(new THREE.BoxGeometry(6, h, len), (f) => (f % 3 ? 0xc8b898 : 0xb0a080), x, h / 2, zc).add(new THREE.BoxGeometry(6, 0.2, len), 0x6a8a3a, x, h + 0.1, zc);
      for (let z = -3; (yield, z > -len); z -= 4 + r() * 3) {
        const tx = x + (r() - 0.5) * 3, th = 2 + r() * 1.2;
        k.add(new THREE.CylinderGeometry(0.16, 0.22, th, 5), 0x6a4a30, tx, h + th / 2, z).add(new THREE.IcosahedronGeometry(1.4 + r() * 0.5, 0), r() < 0.5 ? LEAF : LEAF2, tx, h + th + 0.8, z);
        for (let i = 0; i < 3; i++) k.add(new THREE.SphereGeometry(0.2, 5, 4), LEMON, tx + (r() - 0.5) * 2, h + th + 0.4 + r(), z + (r() - 0.5) * 2);
      }
      if (j === 2) for (let z = -10; (yield, z > -len); z -= 26 + r() * 20) k.add(new THREE.BoxGeometry(4, 4 + r() * 3, 5), OCHRE[Math.floor(r() * 6)], x + s * 1.5, h + 2.4, z).add(new THREE.BoxGeometry(4.4, 0.4, 5.4), 0xe8e0d0, x + s * 1.5, h + 5.2, z); // renkli evler, düz dam
    }
    return yield* k.buildSteps();
  });
}
// limon ağacı (engel): kısa gövde, yuvarlak yeşil taç, sarı limonlar. Yarıçap LTREE.r, tepe LTREE.h
export const LTREE = { r: 1.3, h: 7.2 };
export function lemonTreeGeo(v = 0) {
  return once('lemonTree' + v, () => {
    const k = new Kit(), r = rng(v * 19 + 6);
    k.add(new THREE.CylinderGeometry(0.22, 0.3, 3.2, 6), 0x6a4a30, 0, 1.6, 0).add(new THREE.CylinderGeometry(0.9, 1.0, 0.4, 8), 0x8a6a4a, 0, 0.2, 0);
    k.add(new THREE.IcosahedronGeometry(1.7, 1), LEAF, 0, 4.8, 0, 0, 0, 0, 1, 1.15, 1).add(new THREE.IcosahedronGeometry(1.0, 0), LEAF2, 0.6, 6.2, 0.3);
    for (let i = 0; i < 12; i++) { const a = r() * 6.28, y = 3.8 + r() * 2.6, rr = 1.5 + r() * 0.3; k.add(new THREE.SphereGeometry(0.24, 6, 4), LEMON, Math.cos(a) * rr, y, Math.sin(a) * rr, 0, 0, 0, 1, 1.3, 1); }
    return k.build();
  });
}
// çardak direği (engel): taş sütun, tepesinde ahşap kiriş ve asma. Yarıçap PERG.r, tepe PERG.h
export const PERG = { r: 0.45, h: 8.4 };
export function pergolaPostGeo() {
  return once('pergPost', () => {
    const k = new Kit();
    k.add(new THREE.BoxGeometry(0.8, PERG.h - 0.6, 0.8), 0xe8e0cc, 0, (PERG.h - 0.6) / 2, 0).add(new THREE.BoxGeometry(1.0, 0.4, 1.0), 0xc8b898, 0, 0.2, 0)
      .add(new THREE.BoxGeometry(0.3, 0.3, 3.4), 0x6a4a30, 0, PERG.h - 0.4, 0).add(new THREE.IcosahedronGeometry(0.9, 0), LEAF2, 0, PERG.h, 0.8)
      .add(new THREE.SphereGeometry(0.22, 5, 4), LEMON, 0.3, PERG.h - 0.7, 0.9).add(new THREE.SphereGeometry(0.22, 5, 4), LEMON, -0.3, PERG.h - 0.8, 1.3);
    return k.build();
  });
}
// üç tekerlekli kamyonet (simit taşır, çarpmaz): kasası limon dolu. Burun −z, tepe APE_TOP
export const APE_TOP = 2.7;
export function apeGeo(v = 0) {
  return once('ape' + v, () => {
    const k = new Kit(), r = rng(v * 3 + 1), c = [0x6ab8d8, 0xe8e0c8, 0xd8443a][v % 3];
    k.add(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 10), 0x1e1e22, 0, 0.3, -1.3, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 10), 0x1e1e22, s * 0.7, 0.3, 0.9, 0, 0, Math.PI / 2);
    k.add(new THREE.BoxGeometry(1.3, 1.5, 1.2), c, 0, 1.25, -0.9).add(new THREE.BoxGeometry(1.2, 0.6, 0.1), WIN, 0, 1.6, -1.52)         // kabin
      .add(new THREE.BoxGeometry(1.36, 0.2, 1.3), mixHex(c, 0x000000, 0.2), 0, 2.05, -0.9)
      .add(new THREE.BoxGeometry(1.6, 0.6, 2.0), 0x8a6a44, 0, 0.9, 0.85);                                                     // kasa
    for (let i = 0; i < 14; i++) k.add(new THREE.SphereGeometry(0.26, 6, 4), LEMON, (r() - 0.5) * 1.2, 1.3 + r() * 0.4, 0.85 + (r() - 0.5) * 1.6, 0, 0, 0, 1, 1.25, 1);
    return k.build();
  });
}
// bahçe kapısı (girişte ve çıkışta): iki taş sütun, üstte asmalı ahşap çardak kirişi, limon sepetleri
export function groveGateGeo() {
  return once('groveGate', () => {
    const k = new Kit(), X = 9.4, H = 13.5;
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(2, H, 2), 0xe8e0cc, s * X, H / 2, 0).add(new THREE.CylinderGeometry(1.0, 0.8, 1.2, 8), 0x8a6a44, s * X, H + 0.6, 0)
      .add(new THREE.SphereGeometry(0.4, 6, 4), LEMON, s * X - 0.3, H + 1.4, 0).add(new THREE.SphereGeometry(0.4, 6, 4), LEMON, s * X + 0.3, H + 1.3, 0.3);
    for (const z of [-1.2, 1.2]) k.add(new THREE.BoxGeometry(X * 2 + 2, 0.4, 0.4), 0x6a4a30, 0, H - 0.4, z);
    for (let x = -X; x <= X; x += 1.4) k.add(new THREE.BoxGeometry(0.25, 0.25, 3.2), 0x6a4a30, x, H - 0.1, 0).add(new THREE.IcosahedronGeometry(0.7, 0), x % 2.8 ? LEAF : LEAF2, x, H + 0.4, (x * 3) % 1.2);
    return k.build();
  });
}

// ---------------- Napoli: Vezüv taşları (kısa parça) ----------------
// main.js spawnLav (city.lav): şeridin iki yanında tüten küçük volkanik adacıklar, gökten düşen kor damarlı lav taşı (yarıçap LAVA.r)
export function ashIsletGeo(v = 0) {
  return once('ashIslet' + v, () => {
    const k = new Kit(), r = rng(v * 17 + 8);
    k.add(new THREE.CylinderGeometry(3.6, 4.4, 1.4, 8), 0x3a3634, 0, 0.2, 0).add(new THREE.ConeGeometry(3.0, 4.2 + v, 8), 0x4a4440, 0, 2.9 + v / 2, 0)
      .add(new THREE.CylinderGeometry(0.9, 0.9, 0.3, 8), 0xd8502a, 0, 5.0 + v, 0);                 // ağzından duman main.js'te tüter
    for (let i = 0; i < 4; i++) k.add(new THREE.DodecahedronGeometry(0.6 + r() * 0.5, 0), 0x2a2624, (r() - 0.5) * 6, 0.9, (r() - 0.5) * 6);
    return k.build();
  });
}
export const LAVA = { r: 1.35 };
export function lavaRockGeo(v = 0) {
  return once('lavaRock' + v, () => {
    const k = new Kit(), r = rng(v * 23 + 4);
    k.add(new THREE.DodecahedronGeometry(LAVA.r, 0), (f) => (f % 5 === 1 ? 0xff7a2a : f % 7 === 2 ? 0xffb03a : f % 2 ? 0x3a302c : 0x2a2220), 0, 0, 0, v, v * 2, 0);
    for (let i = 0; i < 5; i++) { const a = r() * 6.28, b = (r() - 0.5) * 2.4, c = Math.cos(b); k.add(new THREE.DodecahedronGeometry(0.42 + r() * 0.25, 0), i % 2 ? 0x4a3c34 : 0xe8562a, Math.cos(a) * c * 1.05, Math.sin(b) * 1.05, Math.sin(a) * c * 1.05, a, b, 0); }
    return k.build();
  });
}

// ---------------- Napoli: Mavi Mağara (kısa parça) ----------------
// main.js spawnGrotta (city.grotta): Capri'nin deniz mağarası. Kıvrılan dar su yolu (grottaC: yolun ortası, GROTTA.hw: yarı genişlik), iki yanda martı boyunu aşan
// kaya set (tepe GROTTA.top), üstte sarkıtlı geniş kubbe. Set alçak: kamera üstünden yolun kıvrımını önceden görür. Giriş z=0, çıkış -GROTTA.len, y=0 su
export const GROTTA = { len: 190, hw: 1.85, top: 6.7, n: 3 };
export function grottaC(v, d) { // d: girişten uzaklık; iki uçta yol ortada
  const u = Math.max(0, Math.min(1, d / GROTTA.len)), e = Math.min(1, u / 0.14, (1 - u) / 0.14), k = e * e * (3 - 2 * e);
  const w = [[2.4, 0, 0.35], [2.0, 2.2, 0.5], [2.7, 3.6, 0.2]][v % 3];
  return k * Math.max(-1.9, Math.min(1.9, 1.75 * Math.sin(u * w[0] * 6.283 + w[1]) + w[2] * Math.sin(u * 4.1 * 6.283 + 1)));
}
export const grottaHW = d => { const e = Math.max(0, 1 - Math.min(d, GROTTA.len - d) / 16); return GROTTA.hw + 4.2 * e * e; }; // yarı genişlik: iki ağızda huni gibi açılır
function gridGeo(rows) { // nokta ızgarası → yüzey: rows[i][j] = [x, y, z]
  const n = rows.length, m = rows[0].length, pos = new Float32Array(n * m * 3), idx = [];
  rows.forEach((r, i) => r.forEach((q, j) => pos.set(q, (i * m + j) * 3)));
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + 1, c = a + m, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const GROT = [0x7894bc, 0x6a86b0, 0x88a4ca, 0x5e7aa4], GLOW_R = [0x3ab0f0, 0x5ac8ff, 0x329ce0];
export function grottaGeo(v = 0) { // kaya: set + kubbe + ağızlar (malzeme çift yüzlü)
  return once('grotta' + v, () => {
    const k = new Kit(), r = rng(v * 31 + 12), L = GROTTA.len;
    const rock = (f, y) => (y < 1.6 ? GLOW_R[f % 3] : y < 3.2 ? mixHex(GLOW_R[f % 3], GROT[f % 4], 0.6) : GROT[(f * 7) % 4]); // suya yakın yerde mavi ışık
    for (const s of [-1, 1]) {
      const rows = [];
      for (let d = 0; d <= L; d += 2.5) {
        const x = grottaC(v, d) + s * grottaHW(d), j = () => r() * 0.5; // pürüz hep dışa doğru: yol göründüğünden dar olmasın
        rows.push([[x + s * j() * 0.3, -0.6, -d], [x + s * j() * 0.6, 2.6 + j(), -d], [x + s * (0.1 + j() * 0.6), GROTTA.top - 0.9, -d], [x + s * (0.7 + j()), GROTTA.top + j() * 0.4, -d], [x + s * (3 + j()), GROTTA.top - 0.2 + j(), -d], [s * 15.5, 8 + j() * 2, -d]]);
      }
      k.add(gridGeo(rows), rock);
      for (const e of [rows[0], rows[rows.length - 1]]) k.add(gridGeo([e, e.map(q => [q[0], -0.8, q[2]])]), rock); // setin ön ve arka yüzü
    }
    const vault = [];
    for (let d = 0; d <= L; d += 6) { const row = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI, q = 14 + r() * 2.4; row.push([Math.cos(a) * (q + 1.5), Math.sin(a) * q + 2, -d]); } vault.push(row); }
    k.add(gridGeo(vault), (f) => GROT[(f * 5) % 4]);
    for (let d = 10; d < L - 6; d += 5 + r() * 5) { // sarkıtlar: kubbeden iner, kameranın epey üstünde biter
      const x = (r() - 0.5) * 18, h = 2 + r() * 3, y = 2 + Math.sqrt(Math.max(0, 196 - x * x * 0.8));
      k.add(new THREE.ConeGeometry(0.7 + r() * 0.5, h, 5), r() < 0.5 ? 0x7a90a8 : 0x586c84, x, y - h / 2 + 0.6, -d, Math.PI);
    }
    for (let d = 8; d < L - 6; d += 9 + r() * 8) { // setin üstünde parlayan mavi kristaller
      const s = r() < 0.5 ? -1 : 1, x = grottaC(v, d) + s * (grottaHW(d) + 1.6 + r() * 2.6);
      for (let i = 0; i < 3; i++) k.add(new THREE.ConeGeometry(0.28, 1.2 + r() * 1.2, 4), i % 2 ? 0x9af0ff : 0x5ad0ff, x + (i - 1) * 0.5, GROTTA.top + 0.8, -d + r(), 0, 0, (i - 1) * 0.35);
    }
    for (const [z, o] of [[0, 1], [-L, -1]]) { // ağızlar: beyaz-gri kayalık yamaç, üstünde çalılar
      const face = [];
      for (const [q, dz] of [[13.2, -5], [14, 0.4], [17.5, 1.8], [22, 0.4], [28, -4], [33, -13], [35, -36]]) { const row = []; for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI; row.push([Math.cos(a) * (q + 1.5 + r()), Math.sin(a) * (q + r() * 2) * (q > 20 ? 0.9 : 1) + 2 - (i === 0 || i === 14 ? 3.5 : 0), z + o * (dz + r())]); } face.push(row); }
      k.add(gridGeo(face), (f) => [0xd8d0bc, 0xc8bea8, 0xe4dccb, 0xb8ae98][(f * 5) % 4]);
      for (let i = 0; i < 12; i++) { const a = 0.35 + r() * 2.45; k.add(new THREE.IcosahedronGeometry(1.1 + r() * 0.9, 0), r() < 0.5 ? 0x5a8a3e : 0x4a7636, Math.cos(a) * 22, Math.sin(a) * 19.5 + 2.4, z - o * 3, 0, 0, 0, 1.3, 0.7, 1); }
    }
    return k.build();
  });
}
export function grottaWaterGeo(v = 0) { // parlayan mavi su: ortası açık
  return once('grottaWater' + v, () => {
    const k = new Kit(), r = rng(v + 3), L = GROTTA.len, w = d => grottaHW(d) + 0.5;
    const strip = (a, b, y) => { const rows = []; for (let d = 2; d <= L - 2; d += 4) { const c = grottaC(v, d); const q = w(d); rows.push([[c + a * q, y, -d], [c + b * q, y, -d]]); } return gridGeo(rows); };
    k.add(strip(-1, -0.45, 0), 0x1a8ee4).add(strip(-0.45, 0.45, 0), 0x44ccfc).add(strip(0.45, 1, 0), 0x1a8ee4);
    for (let d = 5; d < L - 5; d += 2 + r() * 3) k.add(new THREE.BoxGeometry(0.5 + r() * 1.3, 0.02, 0.14), 0xb8f4ff, grottaC(v, d) + (r() - 0.5) * 2.6, 0.03, -d); // pırıltılar
    return k.build();
  });
}

// ---------------- Roma: Antik yol ----------------
// Büyük çokgen bazalt taşlı eski yol: x ±VIA_HW, iki yanda çimen, fıstık çamları, serviler, yıkık duvar ve mezar kalıntıları. Üstü y=0
export const VIA_HW = 6.5;
const PINE = 0x3a6a32, CYPR = 0x2a5a2e, TRAV = 0xe8dcc0, BRICK = 0xb8704a;
export function viaGeo(len = 160) {
  len = Math.round(len);
  return slow('via' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 131), DIRT = 0xc8a46a, DRY = 0xb89a5a, MARB = 0xf0e8d8;
    k.add(new THREE.BoxGeometry(VIA_HW * 2, 0.1, len, 1, 1, Math.round(len / 1.6)), (f) => ((f >> 1) % 2 ? 0x6a6258 : 0x7a7064), 0, -0.05, zc); // eski bazalt taşlar, tozlu
    for (let z = -1; (yield, z > -len); z -= 1.2 + r() * 1.4) k.add(new THREE.BoxGeometry(0.1, 0.02, 0.9 + r()), 0x4a443c, (r() - 0.5) * VIA_HW * 1.8, 0.01, z, 0, r() * 3, 0);
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(0.8, 0.35, len), 0xb8ac94, s * (VIA_HW + 0.4), 0.17, zc).add(new THREE.BoxGeometry(44, 0.1, len), DIRT, s * (VIA_HW + 22.8), -0.04, zc); // kuru toprak
      for (let z = -2; (yield, z > -len); z -= 2 + r() * 3) k.add(new THREE.ConeGeometry(0.4 + r() * 0.3, 0.6 + r() * 0.5, 5), r() < 0.6 ? DRY : 0x9a8a4a, s * (VIA_HW + 1.5 + r() * 20), 0.3, z); // sarı ot tutamları
      // yol boyunca dikili kalan sütun sırası: bazıları tam boy başlıklı, bazıları kırık; aralarda düşmüş sütun parçaları
      for (let z = -3; (yield, z > -len); z -= 5) {
        const x = s * (VIA_HW + 2.6), q = r();
        if (q < 0.55) { const h = q < 0.3 ? 9 : 3 + r() * 4; k.add(new THREE.CylinderGeometry(0.55, 0.62, h, 10), MARB, x, h / 2 + 0.5, z).add(new THREE.BoxGeometry(1.6, 0.5, 1.6), 0xd8ccb0, x, 0.25, z); if (h > 8) k.add(new THREE.BoxGeometry(1.5, 0.5, 1.5), MARB, x, h + 0.75, z); }
        else if (q < 0.75) k.add(new THREE.CylinderGeometry(0.58, 0.58, 1.4 + r(), 10), MARB, x + s * r() * 1.5, 0.6, z, 0, r() * 3, Math.PI / 2); // devrik sütun parçası
      }
      for (let z = -8; (yield, z > -len); z -= 14 + r() * 18) {
        const x = s * (VIA_HW + 9 + r() * 12), q = r();
        if (q < 0.3) { // çatısı yıkık tapınak: podyum, dört sütun, yarım alınlık
          k.add(new THREE.BoxGeometry(8, 1.4, 6), 0xd8ccb0, x, 0.7, z);
          for (const cx of [-3, -1, 1, 3]) { const h = cx === 3 ? 4 : 8; k.add(new THREE.CylinderGeometry(0.42, 0.48, h, 10), MARB, x + cx, 1.4 + h / 2, z + 2.2); }
          k.add(new THREE.BoxGeometry(6.6, 0.8, 1.2), MARB, x - 1, 9.8, z + 2.2).add(new THREE.ConeGeometry(3.6, 1.6, 3, 1, false, Math.PI / 2), 0xe8dcc0, x - 1.6, 11, z + 2.2, 0, 0, 0, 1, 1, 0.3);
        } else if (q < 0.5) k.add(new THREE.CylinderGeometry(3, 3.2, 3.6, 16), 0xd8ccb0, x, 1.8, z).add(new THREE.CylinderGeometry(2.4, 3, 1.6, 16), BRICK, x, 4.4, z).add(new THREE.ConeGeometry(2.4, 1.4, 12), 0x8a9a4a, x, 5.9, z); // yuvarlak mezar
        else if (q < 0.72) k.add(new THREE.CylinderGeometry(0.3, 0.45, 7, 6), 0x6a4a30, x, 3.5, z).add(new THREE.SphereGeometry(4.2, 10, 6), PINE, x, 7.6, z, 0, 0, 0, 1.25, 0.38, 1.25); // fıstık çamı
        else if (q < 0.85) k.add(new THREE.ConeGeometry(0.8, 8 + r() * 2, 7), CYPR, x, 4.5, z); // tek tük servi
        else k.add(new THREE.BoxGeometry(2.4, 2 + r() * 4, 5 + r() * 4), r() < 0.6 ? BRICK : TRAV, x, 1.6, z, 0, r(), 0); // yıkık tuğla duvar
      }
    }
    return yield* k.buildSteps();
  });
}
// antik sütun (engel, yolun üstünde dikili): mermer gövde, kaide, başlık; bazısı kırık. Yarıçap OLDCOL.r, tepe OLDCOL.h
export const OLDCOL = { r: 0.75, h: 9.6 };
export function oldColGeo(v = 0) {
  return once('oldCol' + v, () => {
    const k = new Kit(), M = 0xf0e8d8, h = v === 2 ? 7.4 : OLDCOL.h - 1.2;
    k.add(new THREE.BoxGeometry(1.7, 0.6, 1.7), 0xd8ccb0, 0, 0.3, 0).add(new THREE.CylinderGeometry(0.62, 0.7, h, 12), M, 0, 0.6 + h / 2, 0);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.add(new THREE.BoxGeometry(0.08, h * 0.95, 0.08), 0xd8d0c0, Math.cos(a) * 0.63, 0.6 + h / 2, Math.sin(a) * 0.63); } // yivler
    if (v === 2) k.add(new THREE.DodecahedronGeometry(0.62, 0), M, 0.1, 0.6 + h, 0); // kırık tepe
    else k.add(new THREE.BoxGeometry(1.6, 0.5, 1.6), M, 0, 0.85 + h, 0).add(new THREE.CylinderGeometry(0.85, 0.65, 0.5, 10), M, 0, 0.45 + h, 0)
      .add(new THREE.BoxGeometry(1.2, 0.2, 1.2), 0xd8ccb0, 0, 1.2 + h, 0);
    if (v === 1) k.add(new THREE.IcosahedronGeometry(0.45, 0), 0x6a8a3a, 0.5, 2, 0.5); // dibinde ot
    return k.build();
  });
}
// servi (engel): ince uzun koyu yeşil koni. Yarıçap CYP.r, tepe CYP.h
export const CYP = { r: 0.95, h: 9.6 };
export function cypressGeo(v = 0) {
  return once('cypress' + v, () => new Kit().add(new THREE.CylinderGeometry(0.2, 0.26, 1.2, 6), 0x6a4a30, 0, 0.6, 0)
    .add(new THREE.ConeGeometry(1.0, CYP.h - 1 - v * 0.4, 8), v % 2 ? CYPR : 0x335f2a, 0, 1 + (CYP.h - 1 - v * 0.4) / 2, 0).add(new THREE.SphereGeometry(0.95, 8, 6), CYPR, 0, 2.2, 0, 0, 0, 0, 1, 1.4, 1).build());
}
// yıkık kemer (iki ayak engel, kemer başın üstünde): tuğla ayaklar, travertin kemer. Ayak yarıçapı RUIN.r, tepe RUIN.h; ayaklar ±RUIN.hw
export const RUIN = { r: 0.55, h: 9.4, hw: 2.25 };
export function ruinArchGeo(v = 0) {
  return once('ruinArch' + v, () => {
    const k = new Kit(), X = RUIN.hw, H = RUIN.h - 1.6;
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(1.1, H, 1.4), BRICK, s * X, H / 2, 0).add(new THREE.BoxGeometry(1.4, 0.4, 1.7), TRAV, s * X, H + 0.2, 0);
    k.add(new THREE.TorusGeometry(X, 0.5, 6, 14, Math.PI), TRAV, 0, H + 0.3, 0, 0, 0, 0, 1, 0.7, 1.2);
    if (v === 1) k.add(new THREE.BoxGeometry(1.2, 0.8, 1.2), TRAV, 2.6, 0.4, 1.4).add(new THREE.BoxGeometry(0.9, 0.6, 0.9), BRICK, -3, 0.3, -1.2); // düşmüş taşlar
    else k.add(new THREE.BoxGeometry(2 * X + 1.4, 0.6, 1.5), TRAV, 0, H + 1.4, 0);                                    // üst kiriş
    k.add(new THREE.IcosahedronGeometry(0.6, 0), 0x4a7a32, -X, H + 0.7, 0.5).add(new THREE.IcosahedronGeometry(0.5, 0), 0x5a8a3a, X + 0.3, H * 0.6, 0.6); // sarmaşık
    return k.build();
  });
}
// eşek arabası (simit taşır, çarpmaz): iki tekerlekli ahşap araba, önde eşek, kasada amforalar. Burun −z, tepe CART_TOP
export const CART_TOP = 2.6;
export function cartGeo(v = 0) {
  return once('cart' + v, () => {
    const k = new Kit(), wood = [0x8a6040, 0x9a7050, 0x7a5232][v % 3];
    for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.75, 0.75, 0.14, 12), 0x5a3a22, s * 0.85, 0.75, 0.6, 0, 0, Math.PI / 2).add(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 8), 0x3a2a1a, s * 0.86, 0.75, 0.6, 0, 0, Math.PI / 2);
    k.add(new THREE.BoxGeometry(1.5, 0.5, 2.2), wood, 0, 1.2, 0.6).add(new THREE.BoxGeometry(1.6, 0.1, 2.3), mixHex(wood, 0x000000, 0.25), 0, 0.96, 0.6);
    for (const s of [-1, 1]) k.add(stick(V(s * 0.4, 1.0, -0.4), V(s * 0.35, 1.1, -2.4), 0.06, 4), wood);                // oklar
    for (const [x, z] of [[-0.4, 0.2], [0.4, 0.3], [0, 1.1]]) k.add(new THREE.SphereGeometry(0.34, 8, 6), 0xc0703a, x, 1.75, z, 0, 0, 0, 1, 1.3, 1).add(new THREE.CylinderGeometry(0.1, 0.14, 0.3, 6), 0xc0703a, x, 2.2, z); // amforalar
    const dz = -2.6; // eşek
    k.add(new THREE.BoxGeometry(0.7, 0.75, 1.6), 0x8a8078, 0, 1.25, dz).add(new THREE.BoxGeometry(0.4, 0.45, 0.8), 0x8a8078, 0, 1.75, dz - 0.95, -0.6)
      .add(new THREE.BoxGeometry(0.1, 0.45, 0.14), 0x6a625a, -0.14, 2.15, dz - 0.8).add(new THREE.BoxGeometry(0.1, 0.45, 0.14), 0x6a625a, 0.14, 2.15, dz - 0.8);
    for (const [x, z] of [[-0.24, -0.6], [0.24, -0.6], [-0.24, 0.6], [0.24, 0.6]]) k.add(new THREE.BoxGeometry(0.16, 0.9, 0.16), 0x6a625a, x, 0.45, dz + z);
    return k.build();
  });
}
// yol kapısı (girişte ve çıkışta): iki travertin ayak, üstte düz alınlık, kenarlarda defne çelengi (yazısız)
export function viaGateGeo() {
  return once('viaGate', () => {
    const k = new Kit(), X = 9.2, H = 13;
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(2.6, H, 2.6), TRAV, s * X, H / 2, 0).add(new THREE.BoxGeometry(3, 0.6, 3), 0xd8ccb0, s * X, 0.3, 0)
      .add(new THREE.TorusGeometry(0.8, 0.18, 5, 12), 0x4a7a32, s * X, H - 3, 1.35);
    k.add(new THREE.BoxGeometry(2 * X + 3.4, 2.4, 3), TRAV, 0, H + 1.2, 0).add(new THREE.BoxGeometry(2 * X + 3.8, 0.5, 3.4), 0xd8ccb0, 0, H + 2.6, 0)
      .add(new THREE.BoxGeometry(8, 1.2, 0.2), 0xc8bca0, 0, H + 1.2, 1.55);
    return k.build();
  });
}

// ---------------- Roma: Arena ----------------
// Oval taş arena: ortada kum, iki yanda basamaklı tribünler (renkli kalabalık), dışta kemerli dış duvar. Üstü y=0
export const ARENA_HW = 9;
export function arenaGeo(len = 160) {
  len = Math.round(len);
  return slow('arena' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 149), CROWD = [0xe8443a, 0xf2e8d8, 0x3a6ad8, 0xf2c83a, 0x6a9a4a, 0x8a5aa8, 0xe8a070];
    k.add(new THREE.BoxGeometry(ARENA_HW * 2, 0.1, len), 0xe0c890, 0, -0.05, zc);
    for (let z = -2; (yield, z > -len); z -= 2 + r() * 3) k.add(new THREE.BoxGeometry(1.2 + r(), 0.02, 0.8 + r()), 0xd0b478, (r() - 0.5) * ARENA_HW * 1.8, 0.01, z); // kum izleri
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(0.8, 2.6, len), 0xd8ccb0, s * (ARENA_HW + 0.4), 1.3, zc).add(new THREE.BoxGeometry(1, 0.3, len), 0xb8352a, s * (ARENA_HW + 0.4), 2.75, zc); // podyum duvarı
      for (let i = 0; i < 6; i++) {
        const x = s * (ARENA_HW + 1.6 + i * 2.2), y = 3 + i * 1.6;
        k.add(new THREE.BoxGeometry(2.2, 0.5, len), (f) => (f % 2 ? 0xc8bca0 : 0xb8ac90), x, y, zc);
        for (let z = -1.2; (yield, z > -len); z -= 1.3 + r() * 1.6) if (r() < 0.75) k.add(new THREE.BoxGeometry(0.6, 0.9, 0.6), CROWD[Math.floor(r() * 7)], x + (r() - 0.5) * 0.8, y + 0.7, z); // seyirciler
      }
      const wx = s * (ARENA_HW + 15.6);
      k.add(new THREE.BoxGeometry(2.4, 20, len), TRAV, wx, 10, zc);
      for (let z = -3; (yield, z > -len); z -= 6) for (const y of [4, 10, 16]) k.add(new THREE.BoxGeometry(0.3, 3.2, 3), 0x7a6a58, wx - s * 1.25, y, z);   // dış duvarda kemer gözleri
      for (let z = -12; (yield, z > -len); z -= 24) k.add(new THREE.CylinderGeometry(0.08, 0.08, 6, 4), 0x6a4a30, wx - s * 0.6, 23, z).add(new THREE.BoxGeometry(0.1, 2, 2.6), [0xb8352a, 0xf2c83a, 0x6a2a8a][Math.floor(r() * 3)], wx - s * 0.6, 24.6, z + 1.4); // flamalar
    }
    return yield* k.buildSteps();
  });
}
// yarış arabası: iki at, iki tekerlekli araba, arabacı. Karşıdan gelen engel (tepe CHAR.tall) ya da aynı yöne giden simitli araba
export const CHAR = { len: 6.4, w: 2.4, tall: 6.4 };
export function chariotGeo(v = 0) {
  return once('chariot' + v, () => {
    const k = new Kit(), body = [0xc8a040, 0xb8352a, 0x3a6ad8, 0xe8e0d0][v % 4], horse = [0xf2ece0, 0x5a3a26, 0x8a5a3a][v % 3];
    for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.85, 0.85, 0.16, 14), 0x5a3a22, s * 1.05, 0.85, 1.9, 0, 0, Math.PI / 2);
    k.add(new THREE.BoxGeometry(1.9, 1.1, 1.3), body, 0, 1.55, 1.9).add(new THREE.BoxGeometry(2.0, 0.2, 1.4), 0xf2d060, 0, 2.15, 1.9)
      .add(new THREE.BoxGeometry(0.6, 1.3, 0.5), 0xf2ece0, 0, 2.6, 2.1).add(new THREE.SphereGeometry(0.3, 8, 6), 0xe0ac7e, 0, 3.5, 2.1)
      .add(new THREE.BoxGeometry(0.7, 0.2, 0.7), body, 0, 3.85, 2.1);                                                      // arabacı, başlık
    k.add(stick(V(0, 1.3, 1.3), V(0, 1.9, -1.6), 0.09, 4), 0x6a4a30);
    for (const s of [-0.55, 0.55]) {
      const x = s, z = -1.6;
      k.add(new THREE.BoxGeometry(0.7, 0.85, 2.0), horse, x, 2.0, z).add(new THREE.BoxGeometry(0.42, 0.95, 0.5), horse, x, 2.75, z - 1.05, -0.5)
        .add(new THREE.BoxGeometry(0.38, 0.4, 0.75), horse, x, 3.1, z - 1.45).add(new THREE.BoxGeometry(0.12, 0.6, 0.5), 0xb8352a, x, 3.4, z - 0.95); // gövde, boyun, baş, sorguç
      for (const [lx, lz] of [[-0.22, -0.75], [0.22, -0.75], [-0.22, 0.75], [0.22, 0.75]]) k.add(new THREE.BoxGeometry(0.16, 1.6, 0.16), horse, x + lx, 0.8, z + lz);
    }
    return k.build();
  });
}
// heykel kaidesi (engel): mermer kaide, üstte toga giymiş heykel. Yarıçap STAT.r, tepe STAT.h
export const STAT = { r: 1.25, h: 7.8 };
export function statueGeo(v = 0) {
  return once('statue' + v, () => {
    const k = new Kit(), M = 0xf0ece4;
    k.add(new THREE.BoxGeometry(2.2, 2.4, 2.2), 0xd8ccb0, 0, 1.2, 0).add(new THREE.BoxGeometry(2.5, 0.3, 2.5), TRAV, 0, 2.55, 0)
      .add(new THREE.CylinderGeometry(0.55, 0.85, 3.2, 8), M, 0, 4.3, 0).add(new THREE.BoxGeometry(1.2, 1.1, 0.7), M, 0, 5.9, 0)
      .add(new THREE.SphereGeometry(0.42, 8, 6), M, 0, 6.85, 0);
    if (v === 0) k.add(stick(V(0.6, 6.1, 0), V(1.0, 7.6, 0.2), 0.14, 5), M).add(new THREE.TorusGeometry(0.42, 0.08, 4, 10), 0x5a8a3a, 0, 7.05, 0, Math.PI / 2, 0, 0); // kaldırılmış kol, defne
    else k.add(stick(V(-0.6, 6.0, 0), V(-1.1, 4.9, 0.4), 0.14, 5), M).add(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 10), M, -1.2, 4.7, 0.4, Math.PI / 2, 0, 0); // kalkan
    return k.build();
  });
}
// mangal ayağı (engel, ikişer kapı yapar): bronz üç ayaklı yüksek mangal, tepede ateş. Yarıçap BRAZ.r, tepe BRAZ.h
export const BRAZ = { r: 0.5, h: 8.6 };
export function brazierGeo() {
  return once('brazier', () => {
    const k = new Kit(), BR = 0x8a6a3a;
    k.add(new THREE.CylinderGeometry(0.22, 0.4, 7, 6), BR, 0, 3.5, 0).add(new THREE.CylinderGeometry(0.9, 0.3, 0.8, 10), BR, 0, 7.4, 0);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; k.add(stick(V(0, 1.2, 0), V(Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9), 0.08, 4), BR); }
    k.add(new THREE.ConeGeometry(0.6, 1.2, 7), 0xffa030, 0, 8.3, 0).add(new THREE.ConeGeometry(0.35, 0.8, 6), 0xffe070, 0, 8.3, 0);
    return k.build();
  });
}
// arena kapısı (girişte ve çıkışta): kemerli taş kapı, üstte kırmızı örtü
export function arenaGateGeo() {
  return once('arenaGate', () => {
    const k = new Kit(), X = 9.6, H = 12;
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(2.4, H, 2.6), TRAV, s * X, H / 2, 0);
    k.add(new THREE.TorusGeometry(X, 1.1, 6, 24, Math.PI), TRAV, 0, H, 0).add(new THREE.BoxGeometry(2 * X + 4, 3, 2.8), 0xd8ccb0, 0, H + X + 0.6, 0)
      .add(new THREE.BoxGeometry(6, 2.4, 0.2), 0xb8352a, 0, H + X - 2, 1.4).add(new THREE.BoxGeometry(6.2, 0.3, 0.3), 0xf2d060, 0, H + X - 0.8, 1.45);
    return k.build();
  });
}

// ---------------- Roma: su kemeri (kısa parça) ----------------
// Truva kalıbı (city.kemer): şeridi eğik kesen uzun su kemeri. Ayaklar AQ_STEP aralıkla dizilir (kutular AQ_R), kemerler martının ve kameranın çok üstünde (AQ_BY):
// martı ayakların arasından geçer, üstte su kanalı. Yerel x boyunca uzanır, ayaklar x = k*AQ_STEP (k = -AQ_N..AQ_N)
export const AQ_STEP = 4.6, AQ_N = 4, AQ_R = 0.75, AQ_BY = 11.2;
export function aqueductGeo() {
  return once('aqueduct', () => {
    const k = new Kit(), W = AQ_STEP * AQ_N + 3, by = AQ_BY;
    for (let i = -AQ_N; i <= AQ_N; i++) {
      const x = i * AQ_STEP;
      k.add(new THREE.BoxGeometry(1.5, by - 1.6, 1.8), (f) => (f % 3 ? BRICK : 0xa8603a), x, (by - 1.6) / 2 - 0.4, 0).add(new THREE.BoxGeometry(2.0, 0.8, 2.2), TRAV, x, 0, 0);
      if (i < AQ_N) k.add(new THREE.TorusGeometry(AQ_STEP / 2 - 0.75, 0.55, 5, 10, Math.PI), BRICK, x + AQ_STEP / 2, by - 2.0, 0, 0, 0, 0, 1, 0.85, 1.6);
    }
    k.add(new THREE.BoxGeometry(2 * W, 3.0, 1.9), BRICK, 0, by + 1.1, 0).add(new THREE.BoxGeometry(2 * W, 0.5, 2.3), TRAV, 0, by + 2.8, 0)
      .add(new THREE.BoxGeometry(2 * W, 0.12, 1.1), 0x4aa8d8, 0, by + 3.08, 0);                                            // üstte su kanalı
    for (let i = 0; i < 10; i++) k.add(new THREE.IcosahedronGeometry(0.5 + (i % 3) * 0.2, 0), 0x4a7a32, -W + i * W / 5 + 1, by + 3.1, (i % 2) * 0.6 - 0.3); // kanalda otlar
    return k.build();
  });
}

// ---------------- Roma: fıskiye meydanı (kısa parça) ----------------
// Denizde iki uzun mermer havuz kenarı arasında fıskiye sıraları (main.js spawnFiskiye, city.fiskiye). Her sırada üç fıskiye ağzı; martı yaklaşınca
// ikisi yükselir (engel), biri köpürür (açık şerit, simit). Kenar FOUNT_LEN boyunda, ağız fountMouthGeo, su sütunu jetGeo (saydam, boyu ölçeklenir)
export const FOUNT_LEN = 96;
export function fountRimGeo() {
  return once('fountRim', () => {
    const k = new Kit(), L = FOUNT_LEN;
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(1.4, 1.2, L), 0xf0ece4, s * 6.4, 0.35, -L / 2).add(new THREE.BoxGeometry(1.8, 0.25, L + 0.4), 0xd8ccb0, s * 6.4, 1.05, -L / 2);
      for (let z = -6; z > -L; z -= 18) { // kenarda deniz atı, istiridye kabuğu heykelleri
        k.add(new THREE.BoxGeometry(1.6, 1.4, 1.6), 0xd8ccb0, s * 6.6, 1.8, z).add(new THREE.SphereGeometry(0.7, 8, 6), 0xf0ece4, s * 6.6, 3.1, z, 0, 0, 0, 1, 1.3, 0.8)
          .add(new THREE.CylinderGeometry(1.2, 0.2, 0.6, 10, 1, false, 0, Math.PI), 0xf0ece4, s * 6.6, 3.9, z + 0.3, Math.PI / 2, 0, 0)
          .add(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 5), 0x8ac8e8, s * 6.0, 2.4, z, 0, 0, s * 1.0);
      }
    }
    for (const z of [0, -L]) k.add(new THREE.BoxGeometry(14.2, 1.2, 1.4), 0xf0ece4, 0, 0.35, z).add(new THREE.BoxGeometry(14.2, 0.1, 0.6), 0x8ac8e8, 0, 0.9, z); // uç kenarlar (alçak, martı üstünden geçer)
    return k.build();
  });
}
export function fountMouthGeo() {
  return once('fountMouth', () => new Kit().add(new THREE.CylinderGeometry(1.0, 1.25, 0.7, 12), 0xf0ece4, 0, 0.3, 0).add(new THREE.CylinderGeometry(0.8, 0.8, 0.06, 12), 0x8ac8e8, 0, 0.68, 0)
    .add(new THREE.CylinderGeometry(0.22, 0.3, 0.5, 8), 0xc8a040, 0, 0.9, 0).build());
}
export const JET = { r: 0.85, h: 11.5 };
export function jetGeo() {
  return once('jet', () => {
    const g = new THREE.CylinderGeometry(0.35, 0.7, 1, 10, 1, true); g.translate(0, 0.5, 0);
    return g;
  });
}
export function jetCapGeo() {
  return once('jetCap', () => { const g = new THREE.SphereGeometry(1.0, 10, 6); g.scale(1, 0.55, 1); return g; });
}

// ---------------- Cinque Terre: Uçurum köyü ----------------
// Dar köy sokağı: x ±BORGO_HW taş yol, iki yanda yamaca kat kat dizilen parlak renkli evler. Sokağı yandan tren keser (iki yandaki tünellerden çıkar). Üstü y=0
export const BORGO_HW = 7.6, BORGO_W = 12;
const BORGO = [0xff9a80, 0xffd87a, 0xffb8cc, 0x8ad8d0, 0xffc088, 0xccb0ea, 0xfff0c8, 0xff8484], SHUT_G = 0x4a9a74;
export function borgoGeo(len = 160) {
  len = Math.round(len);
  return slow('borgo' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 211);
    k.add(new THREE.BoxGeometry(BORGO_HW * 2, 0.1, len), 0xc4a890, 0, -0.05, zc);
    for (let z = -2; (yield, z > -len); z -= 4) k.add(new THREE.BoxGeometry(BORGO_HW * 2, 0.03, 0.35), 0xa88c78, 0, 0.01, z); // basamak çizgileri
    for (let z = -1; (yield, z > -len); z -= 1.6) k.add(new THREE.BoxGeometry(0.8 + r() * 1.2, 0.02, 0.9), r() < 0.5 ? 0xd2b8a0 : 0xb89c86, (r() - 0.5) * 13, 0.015, z);
    for (const s of [-1, 1]) for (let z = -5; (yield, z > -len); z -= 7 + r() * 6) { // kapı önü saksıları
      const x = s * (BORGO_HW - 0.7), c = [0xe8345a, 0xf2c83a, 0xd86ad8, 0xff7a3a][Math.floor(r() * 4)];
      k.add(new THREE.CylinderGeometry(0.45, 0.32, 0.7, 8), 0xc8683e, x, 0.35, z).add(new THREE.IcosahedronGeometry(0.6, 0), 0x4a8a3e, x, 1.0, z).add(new THREE.IcosahedronGeometry(0.3, 0), c, x - s * 0.3, 1.3, z + 0.2).add(new THREE.IcosahedronGeometry(0.28, 0), c, x, 1.4, z - 0.3);
    }
    return yield* k.buildSteps();
  });
}
// köy evi (yan süs): önde 3-4 katlı ev, arkasında yamaçta daha yüksek iki ev daha. Ön yüzü +x, z boyu BORGO_W
export function borgoBlockGeo(v = 0) {
  return once('borgoBlock' + v, () => {
    const k = new Kit(), r = rng(v * 37 + 9);
    for (const [j, x0, y0] of [[0, 0, 0], [1, -8, 7], [2, -16, 14]]) {
      const n = j === 0 ? 2 : 2, w = BORGO_W / n;
      for (let i = 0; i < n; i++) {
        const c = BORGO[(v * 3 + j * 5 + i * 2) % 8], H = 8.5 + r() * 4, z = (i - (n - 1) / 2) * w;
        k.add(new THREE.BoxGeometry(8, H + y0, w - 0.1), c, x0 - 4, (H + y0) / 2, z).add(new THREE.BoxGeometry(8.5, 0.4, w + 0.1), 0xc8683e, x0 - 4, H + y0 + 0.2, z, 0, 0, r() < 0.5 ? 0.05 : -0.05);
        for (let y = y0 + (j ? 1.5 : 3.6); y < y0 + H - 2; y += 3) for (const q of [-1.4, 1.4]) {
          k.add(new THREE.BoxGeometry(0.16, 1.7, 0.9), WIN, x0 + 0.06, y + 0.9, z + q).add(new THREE.BoxGeometry(0.2, 1.7, 0.4), SHUT_G, x0 + 0.14, y + 0.9, z + q - 0.66).add(new THREE.BoxGeometry(0.2, 1.7, 0.4), SHUT_G, x0 + 0.14, y + 0.9, z + q + 0.66);
          if (!j && r() < 0.4) k.add(new THREE.BoxGeometry(0.5, 0.35, 1.3), 0x8a5a3a, x0 + 0.35, y - 0.1, z + q).add(new THREE.IcosahedronGeometry(0.4, 0), r() < 0.5 ? 0xe8345a : 0xf2c83a, x0 + 0.45, y + 0.2, z + q, 0, 0, 0, 0.9, 0.7, 1.6); // çiçekli pencere
        }
        if (!j) k.add(new THREE.BoxGeometry(0.2, 2.5, 1.3), [0x3a6a9a, 0x2f7a56, 0x8a4a2e][(v + i) % 3], x0 + 0.06, 1.25, z); // kapı
      }
    }
    return k.build();
  });
}
// çıkma ev (engel): sokağın bir yanından ortaya taşan alçak renkli ev; iç yüzü yerel x=0, +x yönüne uzanır. Damı kameranın altında (CUMBA.h): sokağın devamı görünür
export const CUMBA = { hd: 3, h: 7.3 };
export function cumbaGeo(v = 0) {
  return once('cumba' + v, () => {
    const k = new Kit(), c = BORGO[(v * 3 + 1) % 8], c2 = mixHex(c, 0xffffff, 0.35), D = CUMBA.hd * 2, H = CUMBA.h;
    k.add(new THREE.BoxGeometry(9, H - 0.5, D), c, 4.5, (H - 0.5) / 2, 0).add(new THREE.BoxGeometry(9.3, 0.5, D + 0.4), 0xc8683e, 4.55, H - 0.25, 0).add(new THREE.BoxGeometry(0.12, 0.3, D), c2, -0.02, 3.4, 0);
    for (const x of [1.4, 4, 6.4]) k.add(new THREE.BoxGeometry(1.0, 1.7, 0.16), WIN, x, 5, D / 2 + 0.04).add(new THREE.BoxGeometry(0.42, 1.8, 0.2), SHUT_G, x - 0.72, 5, D / 2 + 0.08).add(new THREE.BoxGeometry(0.42, 1.8, 0.2), SHUT_G, x + 0.72, 5, D / 2 + 0.08);
    k.add(new THREE.BoxGeometry(1.3, 2.6, 0.16), 0x3a6a9a, 2.6, 1.3, D / 2 + 0.04).add(new THREE.BoxGeometry(2.2, 0.16, 1.2), 0xf4f1ea, 2.6, 2.9, D / 2 + 0.5, 0.3).add(new THREE.BoxGeometry(1.6, 0.3, 0.5), 0x8a5a3a, 1.4, 3.9, D / 2 + 0.3);
    for (let i = 0; i < 4; i++) k.add(new THREE.IcosahedronGeometry(0.28, 0), i % 2 ? 0xe8345a : 0x4a8a3e, 0.8 + i * 0.4, 4.2, D / 2 + 0.35);
    return k.build();
  });
}
// tren: vagon boyu x ekseninde (sokağı enine keser), alçak açık vagon aradaki boşluk. Tepesi martının üstünde, açık vagonunki altında
export const TRENO = { gap: 2.35, wag: 8.4, step: 8.9, hd: 1.5 };
export function trenoGeo(loco = 0) {
  return once('treno' + loco, () => {
    const k = new Kit(), W = TRENO.wag, G = 0x2f8a5a, WH = 0xf4f1ea;
    k.add(new THREE.BoxGeometry(W, 0.6, 2.6), 0x3a3e46, 0, 0.8, 0).add(new THREE.BoxGeometry(W, 4.6, 3), WH, 0, 3.4, 0).add(new THREE.BoxGeometry(W + 0.04, 1.3, 3.06), G, 0, 1.9, 0).add(new THREE.BoxGeometry(W + 0.04, 0.3, 3.06), 0xd8352a, 0, 2.7, 0)
      .add(new THREE.BoxGeometry(W - 0.2, 0.5, 2.6), 0xb8bcc4, 0, 5.9, 0);
    for (let x = -W / 2 + 1.1; x < W / 2 - 0.6; x += 1.5) for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(1.05, 1.3, 0.1), WIN, x, 4.1, s * 1.52);
    for (const x of [-W / 2 + 1.4, W / 2 - 1.4]) for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.5, 0.5, 0.2, 10), 0x22252b, x, 0.5, s * 1.1, Math.PI / 2);
    if (loco) k.add(new THREE.BoxGeometry(0.5, 2, 2.4), 0x2a3440, W / 2 + 0.05, 4.2, 0).add(new THREE.BoxGeometry(0.5, 1.6, 3), 0xd8352a, W / 2 + 0.1, 2, 0).add(new THREE.SphereGeometry(0.3, 6, 4), 0xfff4b0, W / 2 + 0.4, 2, 0.9).add(new THREE.SphereGeometry(0.3, 6, 4), 0xfff4b0, W / 2 + 0.4, 2, -0.9);
    return k.build();
  });
}
export function flatcarGeo() { // açık vagon: limon ve üzüm kasaları (alçak)
  return once('flatcar', () => {
    const k = new Kit(), w = TRENO.gap * 2;
    k.add(new THREE.BoxGeometry(w, 0.5, 2.6), 0x6a4a30, 0, 0.9, 0).add(new THREE.BoxGeometry(w + 0.6, 0.2, 0.4), 0x3a3e46, 0, 0.7, 0);
    for (const [x, c] of [[-1.5, 0xf6d83a], [0, 0x7a4a9a], [1.5, 0xf6d83a]]) { k.add(new THREE.BoxGeometry(1.2, 0.6, 1.6), 0xa8774a, x, 1.4, 0); for (let i = 0; i < 4; i++) k.add(new THREE.SphereGeometry(0.28, 6, 4), c, x + (i % 2 ? 0.28 : -0.28), 1.8, i < 2 ? -0.35 : 0.35); }
    return k.build();
  });
}
// hemzemin geçit: raylar, iki yanda tünel ağzı (taş kemer, içi karanlık), kalkık bariyerler ve uyarı lambaları
export function crossingGeo() {
  return once('crossing', () => {
    const k = new Kit(), X = BORGO_HW;
    k.add(new THREE.BoxGeometry(X * 2 + 2, 0.06, 4.4), 0x8a7a6a, 0, 0.03, 0);
    for (let x = -X; x <= X; x += 1) k.add(new THREE.BoxGeometry(0.35, 0.08, 3.2), 0x5a4030, x, 0.07, 0);
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(X * 2 + 2, 0.16, 0.14), 0xb8c0c8, 0, 0.16, s * 0.9);
      k.add(new THREE.BoxGeometry(1.4, 9.4, 7.4), 0xd8ccb4, s * (X + 0.5), 4.7, 0).add(new THREE.BoxGeometry(1.7, 0.6, 7.8), 0xb8a88c, s * (X + 0.5), 9.5, 0).add(new THREE.BoxGeometry(0.3, 6.6, 4.2), 0x15181e, s * (X - 0.25), 3.3, 0).add(new THREE.CylinderGeometry(2.1, 2.1, 0.3, 14), 0x15181e, s * (X - 0.25), 6.4, 0, 0, 0, Math.PI / 2);
      for (const z of [-4.6, 4.6]) k.add(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 6), 0xf4f4f0, s * (X - 1.2), 1.6, z).add(new THREE.BoxGeometry(0.9, 0.5, 0.2), 0x22252b, s * (X - 1.2), 3.3, z).add(new THREE.SphereGeometry(0.2, 6, 4), 0xff3a2a, s * (X - 1.2) - 0.24, 3.3, z + 0.14).add(new THREE.SphereGeometry(0.2, 6, 4), 0xff3a2a, s * (X - 1.2) + 0.24, 3.3, z + 0.14);
      for (let i = 0; i < 5; i++) k.add(new THREE.BoxGeometry(0.16, 0.95, 0.16), i % 2 ? 0xf4f4f0 : 0xd8352a, s * (X - 1.9), 1.2 + i * 0.95, 4.6, 0, 0, -s * 0.04); // kalkık bariyer
    }
    return k.build();
  });
}
// kızaklı balıkçı teknesi (simit taşır, çarpmaz): burun −z
export function barcaGeo(v = 0) {
  return once('barca' + v, () => {
    const k = new Kit(), c = [0x2a7ac8, 0xe8443a, 0x2f9a7a][v % 3];
    for (const z of [-1.1, 1.1]) k.add(new THREE.CylinderGeometry(0.32, 0.32, 1.9, 8), 0x2a2c30, 0, 0.32, z, 0, 0, Math.PI / 2);
    k.add(new THREE.BoxGeometry(0.5, 0.2, 3.4), 0x8a6a44, 0, 0.62, 0).add(new THREE.BoxGeometry(1.7, 0.75, 3.2), c, 0, 1.1, 0.3).add(new THREE.ConeGeometry(0.86, 1.5, 4), c, 0, 1.1, -2.0, -Math.PI / 2, Math.PI / 4, 0, 1, 1, 0.62)
      .add(new THREE.BoxGeometry(1.8, 0.16, 3.3), 0xf4f1ea, 0, 1.5, 0.3).add(new THREE.BoxGeometry(1.3, 0.1, 2.8), 0xa8774a, 0, 1.56, 0.3);
    for (const z of [-0.4, 0.9]) k.add(new THREE.BoxGeometry(1.5, 0.14, 0.4), 0xc89a64, 0, 1.75, z);
    k.add(new THREE.SphereGeometry(0.5, 7, 5), 0xd8a03a, 0.2, 1.8, 1.4, 0, 0, 0, 1, 0.6, 1); // ağ yığını
    return k.build();
  });
}
export function borgoGateGeo() { // girişte ve çıkışta: iki yuvarlak taş kule, arada kemer, üstünde rengârenk flamalar
  return once('borgoGate', () => {
    const k = new Kit(), X = 9.4, H = 14;
    for (const s of [-1, 1]) { k.add(new THREE.CylinderGeometry(1.7, 2.1, H, 12), 0xd2c2a4, s * X, H / 2, 0).add(new THREE.CylinderGeometry(2.1, 2.1, 0.8, 12), 0xb8a484, s * X, H + 0.3, 0); for (let i = 0; i < 6; i++) k.add(new THREE.BoxGeometry(0.7, 0.8, 0.7), 0xd2c2a4, s * X + Math.cos(i * 1.047) * 1.7, H + 1.1, Math.sin(i * 1.047) * 1.7); }
    k.add(new THREE.BoxGeometry(X * 2 - 2, 1.6, 1.8), 0xd2c2a4, 0, H - 1.2, 0);
    for (let i = 0; i < 14; i++) k.add(new THREE.ConeGeometry(0.5, 1.2, 3), BORGO[i % 8], -7.2 + i * 1.1, H - 2.7, 0.9, Math.PI, 0, 0, 1, 1, 0.2);
    return k.build();
  });
}

// ---------------- Cinque Terre: Zeytinlik ----------------
// Deniz kıyısında yamaç yolu: solda alçak taş duvar ve deniz, sağda kuru taş duvarlı zeytin terasları. Üstü y=0. ULI_L: zeminin sol kenarı (ötesi deniz)
export const ULI_L = -10.5;
const OLV = [0x8a9c6a, 0x9cac7c, 0x74885a, 0xa8b68a], DRY = 0xc2b49a;
export function uliGeo(len = 160) {
  len = Math.round(len);
  return slow('uli' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 307);
    k.add(new THREE.BoxGeometry(17, 0.1, len), 0xd0b080, -0.5, -0.05, zc);
    for (let z = -2; (yield, z > -len); z -= 2 + r() * 2) k.add(new THREE.BoxGeometry(0.8 + r(), 0.02, 0.5), r() < 0.5 ? 0xb89a6a : 0xe0c498, (r() - 0.5) * 14, 0.015, z);
    for (let z = -1.5; (yield, z > -len); z -= 3) k.add(new THREE.BoxGeometry(1, 0.9 + r() * 0.35, 2.9), r() < 0.5 ? DRY : 0xaea084, ULI_L + 1.4, 0.5, z); // deniz yanında alçak taş duvar
    for (let z = -8; (yield, z > -len); z -= 11 + r() * 9) k.add(new THREE.DodecahedronGeometry(1.2 + r() * 1.6, 0), r() < 0.5 ? 0x8a7a68 : 0x6e6256, ULI_L - 2 - r() * 7, -0.5, z); // kıyı kayaları
    for (let j = 0; j < 3; j++) {
      const x = 11.4 + j * 6.4, h = 2 + j * 3.2;
      k.add(new THREE.BoxGeometry(6.4, h, len), (f) => (f % 3 ? DRY : 0xa89a80), x, h / 2, zc).add(new THREE.BoxGeometry(6.2, 0.2, len), 0x9aa060, x, h + 0.1, zc);
      for (let z = -4; (yield, z > -len); z -= 6 + r() * 4) {
        const tx = x + (r() - 0.5) * 2.4, th = 1.4 + r() * 0.8;
        k.add(new THREE.CylinderGeometry(0.2, 0.34, th, 5), 0x7a6a58, tx, h + th / 2, z, 0, 0, (r() - 0.5) * 0.4).add(new THREE.IcosahedronGeometry(1.4 + r() * 0.5, 0), OLV[Math.floor(r() * 4)], tx, h + th + 0.8, z, 0, r(), 0, 1.2, 0.85, 1.1);
      }
    }
    for (let z = -30; (yield, z > -len); z -= 52) k.add(new THREE.BoxGeometry(5, 5, 6), BORGO[Math.floor(r() * 8)], 25, 12, z).add(new THREE.ConeGeometry(4.6, 2, 4), 0xc8683e, 25, 15.5, z, 0, Math.PI / 4); // terasta renkli ev
    return yield* k.buildSteps();
  });
}
export const OLIVE = { r: 1.2, h: 7.0 };
export function oliveGeo(v = 0) { // zeytin ağacı (engel): burgulu kalın gövde, gümüş yeşili taç
  return once('olive' + v, () => {
    const k = new Kit(), r = rng(v * 13 + 5);
    k.add(new THREE.CylinderGeometry(0.42, 0.75, 1.9, 7), 0x7a6a58, 0, 0.95, 0, 0, 0, 0.1).add(new THREE.CylinderGeometry(0.28, 0.42, 1.9, 6), 0x6a5a4a, -0.25, 2.5, 0, 0, 0, 0.3).add(new THREE.CylinderGeometry(0.2, 0.34, 1.7, 6), 0x7a6a58, 0.3, 2.6, 0.1, 0, 0, -0.4);
    k.add(new THREE.IcosahedronGeometry(1.35, 1), OLV[v % 4], 0, 4.5, 0, 0, v, 0, 1, 1.05, 1).add(new THREE.IcosahedronGeometry(0.95, 0), OLV[(v + 1) % 4], 0.35, 5.9, 0.2).add(new THREE.IcosahedronGeometry(0.8, 0), OLV[(v + 2) % 4], -0.45, 5.6, -0.2);
    for (let i = 0; i < 9; i++) { const a = r() * 6.28; k.add(new THREE.SphereGeometry(0.13, 5, 3), 0x3a3a4a, Math.cos(a) * 1.32, 3.9 + r() * 1.5, Math.sin(a) * 1.32); }
    return k.build();
  });
}
// dağ treni (bağ rayı): kıvrılan tek ray RAILO.len boyunda; railX: girişten d uzaklıkta rayın x'i. Vagonlar simit taşır
export const RAILO = { len: 104, n: 4 };
export function railX(v, d) {
  const u = Math.max(0, Math.min(1, d / RAILO.len)), e = Math.min(1, u / 0.12, (1 - u) / 0.12), s = v % 2 ? -1 : 1;
  return e * e * (3 - 2 * e) * s * (v < 2 ? 2.1 * Math.sin(u * 7.6) : 1.6 * Math.sin(u * 8.6) + 0.6 * Math.sin(u * 4));
}
export function railoGeo(v = 0) {
  return once('railo' + v, () => {
    const k = new Kit();
    for (let d = 0; d < RAILO.len; d += 2) {
      const a = railX(v, d), b = railX(v, d + 2);
      k.add(stick(V(a, 0.75, -d), V(b, 0.75, -d - 2.05), 0.13, 4), 0xd8dce2).add(stick(V(a, 0.5, -d), V(b, 0.5, -d - 2.05), 0.07, 4), 0x8a9098);
      if (d % 4 === 0) k.add(new THREE.BoxGeometry(0.16, 0.8, 0.16), 0x6a7078, a, 0.36, -d).add(new THREE.BoxGeometry(1.1, 0.06, 0.4), 0x8a8a84, a, 0.04, -d);
    }
    return k.build();
  });
}
export function cremaGeo(v = 0) { // 0: çekici (sürücülü), 1-2: üzüm / zeytin kasalı vagon
  return once('crema' + v, () => {
    const k = new Kit();
    if (!v) k.add(new THREE.BoxGeometry(1.1, 0.9, 1.9), 0xe8443a, 0, 1.35, 0).add(new THREE.BoxGeometry(0.9, 0.5, 0.6), 0x2a2c30, 0, 1.9, -0.6).add(new THREE.BoxGeometry(0.6, 0.75, 0.4), 0xf2d04a, 0, 2.15, 0.3).add(new THREE.SphereGeometry(0.27, 8, 6), 0xe0ac7e, 0, 2.75, 0.3).add(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 10), 0xe8d08a, 0, 2.95, 0.3);
    else {
      k.add(new THREE.BoxGeometry(1.4, 0.16, 2.3), 0x6a7078, 0, 0.98, 0).add(new THREE.BoxGeometry(1.4, 0.7, 2.2), 0xa8774a, 0, 1.4, 0);
      for (let i = 0; i < 10; i++) k.add(new THREE.SphereGeometry(0.28, 6, 4), v === 1 ? (i % 3 ? 0x6a3a8a : 0x8a5aa8) : (i % 3 ? 0x5a6a3a : 0x3a3a4a), ((i % 2) - 0.5) * 0.7, 1.85, -0.9 + Math.floor(i / 2) * 0.45);
    }
    return k.build();
  });
}
// zeytin değirmeni: yuvarlak taş tekne ve ortada direk (macinaGeo), kolun ucunda dönen dev taş teker (macinaArmGeo: dönme ekseni yerel y, kol +x yönünde).
// Taş MAC.y yüksekte, yarıçapı MAC.w: tepesi martının üstünde. Kol boyu MAC.R
export const MAC = { R: 2.65, w: 2.75, t: 0.5, y: 2.85, post: 0.5 };
export function macinaGeo() {
  return once('macina', () => {
    const k = new Kit();
    k.add(new THREE.CylinderGeometry(4.3, 4.6, 0.5, 20), 0xc2b49a, 0, 0.2, 0).add(new THREE.CylinderGeometry(3.7, 3.7, 0.1, 20), 0x5a6a3a, 0, 0.46, 0).add(new THREE.CylinderGeometry(0.42, 0.5, 6.6, 8), 0x6a4a30, 0, 3.3, 0).add(new THREE.CylinderGeometry(0.6, 0.6, 0.4, 8), 0x3a3e46, 0, 6.7, 0);
    for (let i = 0; i < 10; i++) k.add(new THREE.SphereGeometry(0.22, 5, 4), i % 2 ? 0x3a3a4a : 0x6a7a3a, Math.cos(i * 0.63) * 3, 0.6, Math.sin(i * 0.63) * 3);
    return k.build();
  });
}
export function macinaArmGeo() { return once('macinaArm', () => new Kit().add(new THREE.BoxGeometry(MAC.R + 1.1, 0.35, 0.35), 0x8a6a44, (MAC.R + 1.1) / 2, MAC.y, 0).build()); }
export function macinaStoneGeo() {
  return once('macinaStone', () => {
    const k = new Kit(), a = Math.PI / 2;
    k.add(new THREE.CylinderGeometry(MAC.w, MAC.w, MAC.t * 2, 20), (f) => (f % 4 ? 0xd8ccb4 : 0xc4b69c), 0, 0, 0, 0, 0, a).add(new THREE.CylinderGeometry(0.5, 0.5, MAC.t * 2 + 0.1, 8), 0x6a4a30, 0, 0, 0, 0, 0, a);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.06, 1.5, 0.2), 0x9a8c74, s * (MAC.t + 0.02), Math.cos(i * 1.047) * 1.6, Math.sin(i * 1.047) * 1.6, i * 1.047); // dönüşü gösteren çentikler
    return k.build();
  });
}
export function uliGateGeo() { // girişte ve çıkışta: iki taş sütun, üstünde kütük kiriş ve zeytin dalları
  return once('uliGate', () => {
    const k = new Kit(), X = 9.4, H = 13;
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(2.2, H, 2.2), DRY, s * X, H / 2, 0).add(new THREE.BoxGeometry(2.6, 0.6, 2.6), 0xa89a80, s * X, H + 0.3, 0);
    k.add(new THREE.CylinderGeometry(0.5, 0.5, X * 2 + 3, 8), 0x7a5a3c, 0, H - 0.6, 0, 0, 0, Math.PI / 2);
    for (let x = -X; x <= X; x += 1.5) k.add(new THREE.IcosahedronGeometry(0.85, 0), OLV[Math.abs(Math.round(x * 2)) % 4], x, H + 0.1, (x * 5) % 0.8, 0, 0, 0, 1.2, 0.6, 1).add(new THREE.SphereGeometry(0.2, 5, 4), 0x3a3a4a, x + 0.4, H - 0.8, 0.6);
    return k.build();
  });
}

// ---------------- Cinque Terre: eğik çan kuleleri (kısa parça) ----------------
// torreGeo: şeridin +x yanında kayalıkta içe eğik kule, tepesinden şeridin ortasına uzanan kol. Çan (bellGeo) kolun ucunda BELL.y'de asılı, BELL.L uzunlukta sarkaç (yerel üst nokta 0)
export const BELL = { y: 14.4, L: 8.9, r: 1.1, A: 3.0 };
export function torreGeo(v = 0) {
  return once('torre' + v, () => {
    const k = new Kit(), c = [0xf2d8a0, 0xf0b8a0, 0xe8e0cc][v % 3], lean = 0.13, X = 8.6, at = y => X - Math.tan(lean) * y;
    k.add(new THREE.DodecahedronGeometry(3.8, 0), 0x8a7a68, X + 0.4, -0.8, 0, 0, v, 0, 1.15, 0.8, 1.1).add(new THREE.DodecahedronGeometry(2, 0), 0x6e6256, X - 1.6, -0.5, 2.6);
    k.add(new THREE.BoxGeometry(3.2, 12.4, 3.2), c, at(7.2), 7.2, 0, 0, 0, lean).add(new THREE.BoxGeometry(3.6, 0.4, 3.6), 0xf4f1ea, at(9.6), 9.6, 0, 0, 0, lean).add(new THREE.BoxGeometry(3.7, 0.5, 3.7), 0xf4f1ea, at(13.4), 13.4, 0, 0, 0, lean);
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.add(new THREE.BoxGeometry(0.6, 3, 0.6), c, at(15) + s * 1.2, 15, q * 1.2, 0, 0, lean);
    k.add(new THREE.BoxGeometry(3.7, 0.4, 3.7), 0xf4f1ea, at(16.6), 16.6, 0, 0, 0, lean).add(new THREE.ConeGeometry(2.6, 3, 4), 0xc8683e, at(18.2), 18.2, 0, 0, Math.PI / 4, 0);
    for (const y of [4.5, 7.5, 11.4]) k.add(new THREE.BoxGeometry(1, 1.5, 0.12), WIN, at(y), y, 1.66, 0, 0, lean);
    k.add(new THREE.CylinderGeometry(1, 1, 0.14, 14), 0xfffaf0, at(11.6), 11.6, 1.7, Math.PI / 2).add(new THREE.BoxGeometry(0.1, 0.8, 0.1), 0x2a2c30, at(11.6), 11.9, 1.82);
    k.add(new THREE.BoxGeometry(at(14) + 0.8, 0.5, 0.6), 0x6a4a30, (at(14) - 0.8) / 2, BELL.y + 0.25, 0).add(stick(V(at(11), 11, 0), V(2.6, BELL.y, 0), 0.2, 5), 0x6a4a30); // kol ve payanda
    return k.build();
  });
}
export function bellGeo() {
  return once('bell', () => {
    const k = new Kit(), L = BELL.L, B = 0xd8a03a, D = 0xa87428;
    k.add(new THREE.BoxGeometry(0.09, L - 1.3, 0.09), 0xb89868, 0, -(L - 1.3) / 2, 0).add(new THREE.TorusGeometry(0.3, 0.1, 5, 10), D, 0, -L + 1.25, 0)
      .add(new THREE.SphereGeometry(0.72, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), B, 0, -L + 0.45, 0).add(new THREE.CylinderGeometry(0.72, 0.95, 0.9, 14), B, 0, -L, 0).add(new THREE.CylinderGeometry(0.95, 1.28, 0.5, 14), B, 0, -L - 0.68, 0)
      .add(new THREE.CylinderGeometry(1.3, 1.3, 0.14, 14), D, 0, -L - 0.96, 0).add(new THREE.CylinderGeometry(0.98, 0.98, 0.12, 14), D, 0, -L - 0.4, 0).add(new THREE.SphereGeometry(0.32, 8, 6), 0x4a3a2a, 0, -L - 1.15, 0);
    return k.build();
  });
}
// ---------------- Cinque Terre: deniz feneri (kısa parça) ----------------
// stackGeo: ışıksız kayalık (engel), yarıçap STACK.r. fanaleGeo: kayalıkta kırmızı-beyaz fener, lambası FANALE_Y'de
export const STACK = { r: 1.15, h: 7.6 };
export function stackGeo(v = 0) {
  return once('stack' + v, () => {
    const k = new Kit(), r = rng(v * 41 + 8);
    k.add(new THREE.CylinderGeometry(0.85, 1.3, 5.2, 6), 0x7a7484, 0, 2.2, 0, 0, v, 0).add(new THREE.ConeGeometry(1.1, 3.2, 6), 0x8e889a, 0.05, 6.1, 0, 0, v * 2, 0.05).add(new THREE.CylinderGeometry(1.5, 1.8, 0.5, 8), 0xdfe8ee, 0, 0.35, 0);
    for (let i = 0; i < 4; i++) { const a = r() * 6.28; k.add(new THREE.DodecahedronGeometry(0.55 + r() * 0.3, 0), 0x686274, Math.cos(a) * 0.7, 1.5 + r() * 3.5, Math.sin(a) * 0.7); }
    return k.build();
  });
}
export const FANALE_Y = 17.2;
export function fanaleGeo() {
  return once('fanale', () => {
    const k = new Kit();
    k.add(new THREE.DodecahedronGeometry(5.5, 0), 0x6e6256, 0, -1.2, 0, 0, 1, 0, 1.3, 0.7, 1.1).add(new THREE.DodecahedronGeometry(3, 0), 0x8a7a68, -3.6, 0, 2.4);
    for (let i = 0; i < 5; i++) k.add(new THREE.CylinderGeometry(1.9 - i * 0.16, 2.06 - i * 0.16, 2.6, 12), i % 2 ? 0xd8352a : 0xf6f2ea, 0, 3.6 + i * 2.6, 0);
    k.add(new THREE.CylinderGeometry(1.9, 1.9, 0.4, 12), 0x3a3e46, 0, 15.5, 0).add(new THREE.CylinderGeometry(0.95, 0.95, 2.2, 10), 0xfff2a0, 0, FANALE_Y - 0.4, 0).add(new THREE.ConeGeometry(1.5, 1.5, 12), 0xd8352a, 0, FANALE_Y + 1.5, 0);
    return k.build();
  });
}

// önceden kurulacak çeşitler (main.js preBuild): Venedik seçilince boşta birer birer
const veniceJobs = () => [
  () => vCanalGeo(160), ...[0, 1, 2, 3, 4, 5, 6, 7].map(v => () => palazzoGeo(v)), ...[0, 1, 2].map(v => () => gondolaGeo(v)), () => vaporettoGeo(), ...[0, 1, 2].map(v => () => bricolaGeo(v)), () => canalGateGeo(),
  () => piazzaGeo(160), () => arcadeGeo(0), () => arcadeGeo(1), () => campanileGeo(), ...[0, 1, 2].map(v => () => cafeGeo(v)), ...[0, 1, 2].map(v => () => pigeonsGeo(v)), () => piazzaMastGeo(),
  ...[0, 1, 2, 3].map(v => () => maskerGeo(v)), () => piazzaGateGeo(), () => ponteGeo(), () => buranoIsletGeo(0), () => buranoIsletGeo(1),
];
const veniceWarm = (vcMat) => [
  vCanalGeo(160), ...[0, 1, 2, 3, 4, 5, 6, 7].map(palazzoGeo), ...[0, 1, 2].map(gondolaGeo), vaporettoGeo(), ...[0, 1, 2].map(bricolaGeo), canalGateGeo(),
  piazzaGeo(160), arcadeGeo(0), arcadeGeo(1), campanileGeo(), ...[0, 1, 2].map(cafeGeo), ...[0, 1, 2].map(pigeonsGeo), piazzaMastGeo(), ...[0, 1, 2, 3].map(maskerGeo), piazzaGateGeo(),
  ponteGeo(), buranoIsletGeo(0), buranoIsletGeo(1),
].map(g => new THREE.Mesh(g, vcMat));
// Napoli: pizzacılar sokağı, limon bahçeleri, Vezüv taşları, Mavi Mağara
const napoliJobs = () => [
  () => vicoGeo(160), ...[0, 1, 2, 3, 4, 5].map(v => () => vicoBlockGeo(v)), () => laundryLineGeo(), ...[0, 1, 2, 3].map(v => () => clothesGeo(v)), ...[0, 1, 2].map(v => () => ovenGeo(v)),
  ...[0, 1, 2, 3].map(v => () => scooterGeo(v)), () => vicoGateGeo(), steps(() => terraceGeo(160)), ...[0, 1, 2].map(v => () => lemonTreeGeo(v)), () => pergolaPostGeo(), ...[0, 1, 2].map(v => () => apeGeo(v)),
  () => groveGateGeo(), () => ashIsletGeo(0), () => ashIsletGeo(1), () => lavaRockGeo(0), () => lavaRockGeo(1), ...[0, 1, 2].flatMap(v => [() => grottaGeo(v), () => grottaWaterGeo(v)]),
];
const napoliWarm = (vcMat) => [
  vicoGeo(160), ...[0, 1, 2, 3, 4, 5].map(vicoBlockGeo), laundryLineGeo(), ...[0, 1, 2, 3].map(clothesGeo), ...[0, 1, 2].map(ovenGeo), ...[0, 1, 2, 3].map(scooterGeo), vicoGateGeo(),
  terraceGeo(160), ...[0, 1, 2].map(lemonTreeGeo), pergolaPostGeo(), ...[0, 1, 2].map(apeGeo), groveGateGeo(), ashIsletGeo(0), ashIsletGeo(1), lavaRockGeo(0), lavaRockGeo(1),
].map(g => new THREE.Mesh(g, vcMat));
// Roma: antik yol, arena, su kemeri, fıskiye meydanı
const romaGeos = () => [
  viaGeo(160), ...[0, 1, 2].map(cypressGeo), ...[0, 1, 2].map(oldColGeo), ruinArchGeo(0), ruinArchGeo(1), ...[0, 1, 2].map(cartGeo), viaGateGeo(), arenaGeo(160), ...[0, 1, 2, 3].map(chariotGeo),
  statueGeo(0), statueGeo(1), brazierGeo(), arenaGateGeo(), aqueductGeo(), fountRimGeo(), fountMouthGeo(),
];
const romaJobs = () => [
  steps(() => viaGeo(160)), ...[0, 1, 2].map(v => () => cypressGeo(v)), ...[0, 1, 2].map(v => () => oldColGeo(v)), () => ruinArchGeo(0), () => ruinArchGeo(1), ...[0, 1, 2].map(v => () => cartGeo(v)), () => viaGateGeo(),
  steps(() => arenaGeo(160)), ...[0, 1, 2, 3].map(v => () => chariotGeo(v)), () => statueGeo(0), () => statueGeo(1), () => brazierGeo(), () => arenaGateGeo(),
  () => aqueductGeo(), () => fountRimGeo(), () => fountMouthGeo(), () => jetGeo(), () => jetCapGeo(),
];
const romaWarm = (vcMat) => romaGeos().map(g => new THREE.Mesh(g, vcMat));
// Cinque Terre: uçurum köyü, zeytinlik, çan kuleleri, deniz feneri
const cinqueJobs = () => [
  steps(() => borgoGeo(160)), ...[0, 1, 2, 3, 4, 5].map(v => () => borgoBlockGeo(v)), ...[0, 1, 2, 3].map(v => () => cumbaGeo(v)), () => trenoGeo(0), () => trenoGeo(1), () => flatcarGeo(), () => crossingGeo(), ...[0, 1, 2].map(v => () => barcaGeo(v)), () => borgoGateGeo(),
  steps(() => uliGeo(160)), ...[0, 1, 2, 3].map(v => () => oliveGeo(v)), ...[0, 1, 2, 3].map(v => () => railoGeo(v)), ...[0, 1, 2].map(v => () => cremaGeo(v)), () => macinaGeo(), () => macinaArmGeo(), () => macinaStoneGeo(), () => uliGateGeo(),
  ...[0, 1, 2].map(v => () => torreGeo(v)), () => bellGeo(), ...[0, 1, 2].map(v => () => stackGeo(v)), () => fanaleGeo(),
];
const cinqueWarm = (vcMat) => cinqueJobs().map(j => new THREE.Mesh(j(), vcMat));
const JOBS = { venedik: veniceJobs, napoli: napoliJobs, roma: romaJobs, cinqueterre: cinqueJobs }, WARM = { venedik: veniceWarm, napoli: napoliWarm, roma: romaWarm, cinqueterre: cinqueWarm };
export const italyJobs = (id) => (JOBS[id] || veniceJobs)();
export const italyWarm = (vcMat, id) => (WARM[id] || veniceWarm)(vcMat);
