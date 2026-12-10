import * as THREE from 'three';
import { Kit } from './util.js';
import { stick, mixHex } from './models.js';

// ---------------- İtalya modelleri (uzun yolculuklar ve kısa parçalar) ----------------
// japan.js ile aynı kurallar: hepsi önbellekli (aynı çeşit aynı geometri), rastgelelik çeşidin kendi tohumundan, malzeme vcMat.
// Yönler: araçların burnu -z'de (martıyla aynı yöne gider), yerel y=0 zemin. Uzun parçalar z=0'dan -len'e uzanır.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rng = (seed) => { let s = (seed * 2654435761 + 1013904223) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const cache = new Map();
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
    for (let z = -4; z > -len; z -= 8) k.add(new THREE.BoxGeometry(PIAZZA_HW * 2 + 30, 0.02, 0.4), STONE, 0, 0.01, z); // beyaz taş şeritler
    for (const x of [-6, 0, 6]) k.add(new THREE.BoxGeometry(0.4, 0.02, len), STONE, x, 0.01, zc);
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
const JOBS = { venedik: veniceJobs }, WARM = { venedik: veniceWarm };
export const italyJobs = (id) => (JOBS[id] || veniceJobs)();
export const italyWarm = (vcMat, id) => (WARM[id] || veniceWarm)(vcMat);
