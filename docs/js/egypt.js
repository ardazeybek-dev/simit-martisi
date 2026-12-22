import * as THREE from 'three';
import { Kit, onceSteps, steps } from './util.js';
import { stick, mixHex } from './models.js';

// ---------------- Mısır modelleri (uzun yolculuklar ve kısa parçalar) ----------------
// italy.js ile aynı kurallar: hepsi önbellekli (aynı çeşit aynı geometri), rastgelelik çeşidin kendi tohumundan, malzeme vcMat.
// Yönler: araçların burnu -z'de (martıyla aynı yöne gider), yerel y=0 zemin. Uzun parçalar z=0'dan -len'e uzanır.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rng = (seed) => { let s = (seed * 2654435761 + 1013904223) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const cache = new Map();
const slow = (key, build) => onceSteps(cache, key, build); // uzun maket: boşta adım adım kurulur (util.js)
const once = (key, build) => { if (!cache.has(key)) cache.set(key, build()); return cache.get(key); };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), rock = (r) => new THREE.DodecahedronGeometry(r, 0);

const SANDST = 0xdcb878, SANDST_D = 0xb8904e, LIME = 0xf2e6c8, LAPIS = 0x1f56b0, TURQ = 0x22a89c, GOLD = 0xe8b838, RED = 0xb8442e, DARK = 0x2a2430, WOOD = 0x7a4e2c, WOOD_D = 0x5a3820;

// ---------------- İskenderiye: Büyük kütüphane ----------------
// Salon: mermer zemin x ±KUT_HW, iki yanda papirüs rulolu ve kitaplı dev raflar (rafGeo), üstte kemer kirişler (kirisGeo, alt kenarı kameranın üstünde)
export const KUT_HW = 7.6, RAF_W = 14;
export function kutupGeo(len = 160) {
  len = Math.round(len);
  return once('kutup' + len, () => {
    const k = new Kit(), zc = -len / 2;
    k.add(box(KUT_HW * 2 + 1, 0.1, len), 0xe6d6b4, 0, -0.05, zc);
    for (let z = -2; z > -len; z -= 4) for (let i = -1; i <= 1; i += 2) { const o = (Math.round(-z / 4) % 2) * 1.9; k.add(box(1.85, 0.03, 1.85), 0xb88e5c, i * (2.9 + o), 0.015, z); } // dama taşları
    k.add(box(4.4, 0.05, len), 0x9a2f38, 0, 0.03, zc);                                                                        // halı
    for (const s of [-1, 1]) k.add(box(0.28, 0.06, len), GOLD, s * 2.1, 0.04, zc).add(box(0.5, 0.5, len), 0xc9a877, s * (KUT_HW + 0.1), 0.2, zc);
    for (let z = -5; z > -len; z -= 10) k.add(new THREE.CircleGeometry(0.75, 4).rotateX(-Math.PI / 2), GOLD, 0, 0.075, z).add(new THREE.CircleGeometry(0.42, 4).rotateX(-Math.PI / 2), LAPIS, 0, 0.09, z);
    return k.build();
  });
}
// raf duvarı (yan süs): ön yüzü +x, z boyu RAF_W. Köşede lotus başlı sütun, gözlerde papirüs ruloları, kitap sırtları, küp; kimi rafta merdiven
export function rafGeo(v = 0) {
  return once('raf' + v, () => {
    const k = new Kit(), r = rng(v * 29 + 3), H = 14.5, W = RAF_W, BK = [0xb8382e, 0x2a5a9a, 0x2f8a5a, 0xd8a038, 0x6a3a7a, 0xe8d8b0];
    k.add(box(3, H, W), WOOD_D, -1.6, H / 2, 0).add(box(3.6, 0.7, W), 0x8a5a34, -1.5, H + 0.2, 0).add(box(3.7, 0.22, W), GOLD, -1.5, H - 0.4, 0);
    for (let y = 0.4; y < H - 1; y += 2.3) {
      k.add(box(0.7, 0.22, W - 2), 0x9a6a3c, 0.1, y, 0);
      for (let z = -W / 2 + 1.8; z < W / 2 - 1.6; z += 2.5) {
        if (r() < 0.5) for (let i = 0; i < 5; i++) k.add(cyl(0.3, 0.3, 0.5, 7), i % 2 ? 0xf0e0b4 : 0xe2cc94, 0.2, y + (i < 3 ? 0.42 : 0.95), z - 0.62 + (i < 3 ? i * 0.62 : (i - 3) * 0.62 + 0.31), 0, 0, Math.PI / 2); // papirüs ruloları
        else for (let q = -0.95, i = 0; q < 0.9; i++) { const w = 0.26 + r() * 0.16, h = 1.2 + r() * 0.6; k.add(box(0.5, h, w), BK[Math.floor(r() * 6)], 0.14, y + 0.1 + h / 2, z + q + w / 2); q += w + 0.03; }
      }
    }
    for (const s of [-1, 1]) { // sütun: boyalı lotus başlık
      k.add(cyl(0.62, 0.74, H - 2.4, 10), LIME, 0.35, H / 2 - 0.9, s * (W / 2 - 0.5)).add(cyl(1.15, 0.6, 1.5, 10), TURQ, 0.35, H - 1.5, s * (W / 2 - 0.5)).add(cyl(0.8, 0.8, 0.5, 10), RED, 0.35, H - 2.8, s * (W / 2 - 0.5)).add(cyl(0.95, 1.05, 0.7, 10), 0xc8a064, 0.35, 0.35, s * (W / 2 - 0.5));
    }
    if (v % 3 === 1) { for (const q of [-0.5, 0.5]) k.add(stick(V(1.7, 0, q + 1), V(0.5, 10.4, q + 1), 0.09, 5), 0xc89a5a); for (let i = 1; i < 12; i++) k.add(box(0.12, 0.1, 1), 0xc89a5a, 1.7 - i * 0.1, i * 0.87, 1); } // merdiven
    if (v % 3 === 2) k.add(cyl(0.2, 0.5, 0.9, 8), WOOD, 1.2, 0.45, -2).add(ball(0.85, 12, 8), 0x3a8ac0, 1.2, 1.75, -2).add(new THREE.TorusGeometry(1, 0.07, 5, 16), GOLD, 1.2, 1.75, -2, 0, 0, 0.4).add(rock(0.5), 0x6aa85a, 1.6, 2.0, -1.6); // yer küre
    return k.build();
  });
}
export function kirisGeo() { // salonu enine geçen kemer: boyalı, ortada kanatlı güneş
  return once('kiris', () => {
    const k = new Kit(), Y = 14.4;
    k.add(box(19, 0.9, 1.4), 0xc8a064, 0, Y + 0.5, 0).add(box(19, 0.25, 1.6), LAPIS, 0, Y + 0.05, 0).add(box(19, 0.2, 1.6), GOLD, 0, Y + 1.0, 0);
    k.add(ball(0.75, 12, 8), 0xe8503a, 0, Y + 0.45, 0.75, 0, 0, 0, 1, 1, 0.5);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.add(box(0.55, 1.15 - i * 0.13, 0.14), [LAPIS, GOLD, TURQ][i % 3], s * (1.05 + i * 0.58), Y + 0.5 + i * 0.03, 0.78, 0, 0, -s * 0.16);
    for (const s of [-1, 1]) k.add(cyl(0.03, 0.03, 1.6, 4), DARK, s * 6.2, Y - 0.8, 0).add(cyl(0.2, 0.55, 0.7, 6), 0xffd870, s * 6.2, Y - 1.8, 0).add(ball(0.22, 6, 4), 0xfff4c0, s * 6.2, Y - 2.2, 0); // kandiller (şeridin dışında)
    return k.build();
  });
}
// dev kitap: ortada altın sırt direği (kitapSirtGeo, engel: KITAP.post), direğe menteşeli sayfa (kitapSayfaGeo: yerel x 0..R, +x yönünde açık). Tepesi KITAP.h: martıyı aşar, kameranın altında
export const KITAP = { R: 4.5, h: 7.4, t: 0.22, post: 0.4 };
export function kitapSirtGeo() {
  return once('kitapSirt', () => {
    const k = new Kit();
    k.add(cyl(0.36, 0.42, KITAP.h, 10), 0xa8322e, 0, KITAP.h / 2, 0).add(ball(0.5, 10, 6), GOLD, 0, KITAP.h + 0.2, 0).add(cyl(1.5, 1.8, 0.4, 12), 0xc8a064, 0, 0.2, 0).add(cyl(1.2, 1.4, 0.2, 12), GOLD, 0, 0.45, 0);
    for (const y of [1.4, 3.6, 5.8]) k.add(cyl(0.46, 0.46, 0.22, 10), GOLD, 0, y, 0);
    return k.build();
  });
}
export function kitapSayfaGeo(v = 0) {
  return once('kitapSayfa' + v, () => {
    const k = new Kit(), { R, h, t } = KITAP, c = [0x2a5a9a, 0x2f8a5a, 0x9a3a7a][v % 3], r = rng(v * 7 + 2), INK = [LAPIS, RED, 0x2f7a4a];
    k.add(box(R - 0.3, h - 0.5, t * 2), c, R / 2 + 0.15, h / 2 + 0.2, 0);                                                      // kapak kenarı
    for (const s of [-1, 1]) {
      const z = s * (t + 0.03);
      k.add(box(R - 0.7, h - 0.9, 0.06), 0xf8ecca, R / 2 + 0.15, h / 2 + 0.2, z).add(box(R - 1, 0.1, 0.04), GOLD, R / 2 + 0.15, h - 0.8, z + s * 0.04).add(box(R - 1, 0.1, 0.04), GOLD, R / 2 + 0.15, 1.0, z + s * 0.04);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { // hiyeroglif benzeri işaretler (uydurma şekiller)
        const x = 0.95 + i * 0.68, y = 1.8 + j * 1.25, q = Math.floor(r() * 4), col = INK[Math.floor(r() * 3)];
        if (q === 0) k.add(box(0.36, 0.14, 0.05), col, x, y, z + s * 0.04).add(box(0.12, 0.5, 0.05), col, x, y + 0.1, z + s * 0.04);
        else if (q === 1) k.add(new THREE.TorusGeometry(0.19, 0.06, 4, 10), col, x, y + 0.1, z + s * 0.04);
        else if (q === 2) k.add(new THREE.ConeGeometry(0.25, 0.45, 3), col, x, y + 0.08, z + s * 0.04, 0, 0, 0, 1, 1, 0.2);
        else k.add(box(0.46, 0.08, 0.05), col, x, y - 0.08, z + s * 0.04).add(box(0.46, 0.08, 0.05), col, x, y + 0.12, z + s * 0.04).add(box(0.46, 0.08, 0.05), col, x, y + 0.32, z + s * 0.04);
      }
    }
    return k.build();
  });
}
// kaideli dev amfora (engel)
export const AMFORA = { r: 1.1, h: 7.2 };
export function amforaGeo(v = 0) {
  return once('amfora' + v, () => {
    const k = new Kit(), c = [0xc8603a, 0x2f6ab0, 0xe0b058][v % 3], c2 = [0x2a2430, 0xf2e6c8, 0x9a3a2e][v % 3], pts = [[0.3, 0], [0.62, 0.5], [1.12, 2.2], [1.16, 3.2], [0.8, 4.3], [0.46, 4.8], [0.46, 5.5], [0.78, 5.8]].map(([x, y]) => new THREE.Vector2(x, y));
    k.add(box(1.9, 1.3, 1.9), LIME, 0, 0.65, 0).add(box(2.2, 0.25, 2.2), 0xc8a064, 0, 1.35, 0).add(new THREE.LatheGeometry(pts, 14), c, 0, 1.4, 0);
    k.add(cyl(1.19, 1.19, 0.32, 14), c2, 0, 4.35, 0).add(cyl(1.13, 1.0, 0.2, 14), c2, 0, 3.4, 0).add(cyl(0.8, 0.8, 0.18, 14), c2, 0, 7.2, 0);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; k.add(box(0.16, 0.5, 0.1), GOLD, Math.sin(a) * 1.17, 3.85, Math.cos(a) * 1.17, 0, a, 0); }
    for (const s of [-1, 1]) k.add(new THREE.TorusGeometry(0.62, 0.11, 5, 10, Math.PI), c, s * 0.62, 6.1, 0, 0, 0, -s * Math.PI / 2);
    return k.build();
  });
}
export function kitapArabaGeo(v = 0) { // kitap arabası (simit taşır, çarpmaz): rulolar ve kitaplar, arkada iten küçük kâtip yok, kendi gider
  return once('kitapAraba' + v, () => {
    const k = new Kit(), r = rng(v * 11 + 4), BK = [0xb8382e, 0x2a5a9a, 0x2f8a5a, 0xd8a038, 0x6a3a7a];
    for (const x of [-0.75, 0.75]) for (const z of [-1, 1]) k.add(cyl(0.36, 0.36, 0.16, 10), WOOD_D, x, 0.36, z, 0, 0, Math.PI / 2).add(cyl(0.12, 0.12, 0.2, 6), GOLD, x, 0.36, z, 0, 0, Math.PI / 2);
    k.add(box(1.5, 0.2, 2.8), 0x9a6a3c, 0, 0.75, 0).add(box(1.5, 0.7, 0.14), 0x8a5a34, 0, 1.15, 1.35).add(box(1.5, 0.7, 0.14), 0x8a5a34, 0, 1.15, -1.35);
    for (let z = -1.1; z < 1.1;) { const w = 0.2 + r() * 0.16, h = 0.8 + r() * 0.45; k.add(box(1.0, h, w), BK[Math.floor(r() * 5)], 0, 0.85 + h / 2, z + w / 2, 0, 0, (r() - 0.5) * 0.1); z += w + 0.03; }
    for (let i = 0; i < 3; i++) k.add(cyl(0.16, 0.16, 1.4, 7), 0xf0e0b4, -0.1 + i * 0.1, 2.15 + (i % 2) * 0.12, -0.6 + i * 0.6, 0, 0.3 * i, Math.PI / 2);
    return k.build();
  });
}
export function kutupGateGeo() { // girişte ve çıkışta: dört sütunlu cephe, üstünde kabartmalı lento
  return once('kutupGate', () => {
    const k = new Kit(), X = 9.4, H = 14.2;
    for (const s of [-1, 1]) for (const [x, c] of [[X, LIME], [X + 4, 0xe6d6b0]]) k.add(cyl(1.05, 1.25, H, 12), c, s * x, H / 2, 0).add(cyl(1.9, 1.0, 1.8, 12), TURQ, s * x, H - 0.9, 0).add(cyl(1.2, 1.2, 0.6, 12), RED, s * x, H - 2.4, 0).add(cyl(1.6, 1.7, 0.8, 12), 0xc8a064, s * x, 0.4, 0);
    k.add(box(31, 2.4, 3), LIME, 0, H + 1.2, 0).add(box(32, 0.6, 3.6), 0xc8a064, 0, H + 2.6, 0).add(box(31, 0.3, 3.1), LAPIS, 0, H + 0.2, 0);
    for (let i = 0; i < 13; i++) k.add(i % 3 ? box(0.5, 1.0, 0.2) : new THREE.TorusGeometry(0.4, 0.12, 4, 10), [LAPIS, RED, GOLD][i % 3], -9 + i * 1.5, H + 1.3, 1.55);
    return k.build();
  });
}

// ---------------- İskenderiye: Batık şehir ----------------
// Su altı: kum zemin, iki yanda koyu mavi derinlik ve mercan kayalıkları, üstte ışıklı su yüzü (BAT_TOP). Her şey kendi sisinin mavisinde erir (main.js fog)
export const BAT_TOP = 17.5;
export function batikGeo(len = 160) {
  len = Math.round(len);
  return slow('batik' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 17), CO = [0xff7a6a, 0xffb050, 0xd86ad0, 0x5ae0c0, 0xffe070];
    k.add(box(52, 0.1, len), 0x9cc4b4, 0, -0.05, zc);
    for (let z = -1.5; (yield, z > -len); z -= 2.6) k.add(box(5 + r() * 7, 0.04, 0.4), r() < 0.5 ? 0xbfe0cc : 0x7eaea4, (r() - 0.5) * 22, 0.02, z, 0, (r() - 0.5) * 0.3); // kum dalgaları
    for (const s of [-1, 1]) {
      k.add(box(0.5, BAT_TOP + 4, len, 1, 5, 1), (f, y) => mixHex(0x0c3a6a, 0x2f9ac8, Math.max(0, Math.min(1, (y + 11) / 22))), s * 26, BAT_TOP / 2, zc);
      for (let z = -4; (yield, z > -len); z -= 6 + r() * 5) {
        const x = s * (10 + r() * 9), h = 1.4 + r() * 3.2;
        k.add(rock(h), r() < 0.5 ? 0x6a90a8 : 0x547c98, x, h * 0.25, z, r(), r() * 3, 0, 1.2, 0.9, 1);
        for (let i = 0; i < 4; i++) { const a = r() * 6.28, c = CO[Math.floor(r() * 5)], cx = x + Math.cos(a) * h * 0.8, cz = z + Math.sin(a) * h * 0.8; if (r() < 0.5) k.add(cyl(0.12, 0.2, 1.6, 5), c, cx, h * 0.7, cz, 0, 0, 0.3).add(cyl(0.08, 0.14, 1.1, 5), c, cx + 0.3, h * 0.7 + 0.5, cz, 0, 0, -0.7).add(ball(0.18, 5, 4), c, cx - 0.2, h * 0.7 + 0.9, cz); else k.add(ball(0.6, 7, 5), c, cx, h * 0.5, cz, 0, 0, 0, 1, 0.7, 1); }
      }
      for (let z = -9; (yield, z > -len); z -= 8 + r() * 6) { const x = s * (8.4 + r() * 3), n = 3 + Math.floor(r() * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) k.add(box(0.28, 1.35, 0.1), j % 2 ? 0x3aa060 : 0x2a8a50, x + i * 0.5 + Math.sin(j * 1.3 + i) * 0.22, 0.6 + j * 1.25, z + i * 0.3, 0, i, Math.cos(j * 1.3 + i) * 0.2); } // yosun
      for (let z = -22; (yield, z > -len); z -= 46) { const x = s * 13.5, h = 7 + r() * 4; k.add(cyl(1.1, 1.3, h, 10), 0xb8b48c, x, h / 2, z, 0, 0, s * 0.08).add(cyl(1.8, 1.1, 1.2, 10), 0xa8a47c, x - s * 0.5, h + 0.4, z, 0, 0, s * 0.08).add(cyl(1.1, 1.2, 5, 10), 0xa8a884, x - s * 2, 1.1, z - 7, Math.PI / 2, 0.5, 0); } // batık sütunlar
    }
    return yield* k.buildSteps();
  });
}
export function suYuzuGeo(len = 160) { // alttan görünen ışıklı su yüzü: açık mavi, üstünde kıpırdayan parlak lekeler (main.js tick ile yavaşça kayar)
  return once('suYuzu' + len, () => {
    const k = new Kit(), r = rng(91);
    k.add(new THREE.PlaneGeometry(54, len).rotateX(Math.PI / 2), 0x6ad0ea, 0, 0, -len / 2);
    for (let i = 0; i < 90; i++) { const s = 0.8 + r() * 2.4; k.add(new THREE.CircleGeometry(s, 6).rotateX(Math.PI / 2), r() < 0.5 ? 0xd8fbff : 0xa8ecf8, (r() - 0.5) * 50, -0.06 - r() * 0.04, -r() * len, 0, r() * 3, 0, 1.6, 1, 0.5); }
    return k.build();
  });
}
// ahtapot: kafa şeridin dışında (ahtapotGeo, +x yanında durur, gözleri şeride bakar), kol (kolGeo) x ekseninde uzanır: ucu yerel 0'da, gövdesi +x yönünde KOL.len boyunca
export const KOL = { len: 9.4, hd: 0.85, y: 3.9 };
export function ahtapotGeo(v = 0) {
  return once('ahtapot' + v, () => {
    const k = new Kit(), c = [0xc8508a, 0xe0703a, 0x7a5ac8][v % 3], d = mixHex(c, 0x000000, 0.25), l = mixHex(c, 0xffffff, 0.35), X = 11.6;
    k.add(ball(3.2, 14, 10), c, X, 5.4, 0, 0, 0, 0, 1, 1.25, 1).add(ball(2.6, 12, 8), c, X, 2.4, 0, 0, 0, 0, 1.2, 0.8, 1.2);
    for (const z of [-1.3, 1.3]) k.add(ball(0.85, 10, 8), 0xfdfdf4, X - 2.6, 4.6, z).add(ball(0.45, 8, 6), 0x1a1a22, X - 3.3, 4.6, z * 0.92).add(box(0.3, 0.3, 1.5), d, X - 2.8, 5.5, z, z > 0 ? -0.35 : 0.35, 0, 0);
    for (let i = 0; i < 7; i++) k.add(ball(0.42, 6, 5), l, X - 0.6 + Math.cos(i * 1.9) * 1.8, 8.0 + Math.sin(i * 2.3) * 0.7, Math.sin(i * 1.9) * 1.8, 0, 0, 0, 1, 0.5, 1);
    for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.6; let px = X, pz = 0, y = 1.4; for (let j = 0; j < 5; j++) { const nx = X + Math.cos(a) * (j + 1) * 1.25, nz = Math.sin(a) * (j + 1) * 1.5 * 1.6, ny = [0.7, 0.5, 0.8, 1.4, 2.2][j]; k.add(stick(V(px, y, pz), V(nx, ny, nz), 0.62 - j * 0.1, 6), j % 2 ? c : d); px = nx; pz = nz; y = ny; } } // yerdeki kollar dışarıya
    return k.build();
  });
}
export function kolGeo(v = 0) { // şeride uzanan kol: martı boyunda (KOL.y), altında açık renk vantuzlar, ucu yukarı kıvrık
  return once('kol' + v, () => {
    const k = new Kit(), c = [0xc8508a, 0xe0703a, 0x7a5ac8][v % 3], l = mixHex(c, 0xffffff, 0.55), n = 8, st = KOL.len / n;
    for (let i = 0; i < n; i++) {
      const x = st * (i + 0.5), r = 0.62 + i * 0.075, y = KOL.y + 0.55 + Math.sin(i * 0.9) * 0.16;
      k.add(cyl(r, r + 0.07, st + 0.25, 8), i % 2 ? c : mixHex(c, 0x000000, 0.12), x, y, 0, 0, 0, -Math.PI / 2);
      for (const z of [-0.3, 0.3]) k.add(cyl(0.22, 0.27, 0.14, 7), l, x, y - r * 0.5, r * 0.85, Math.PI / 2 + 0.5, 0, z * 0.2);
    }
    k.add(new THREE.TorusGeometry(0.62, 0.4, 7, 10, Math.PI * 1.35), c, 0.6, KOL.y + 1.15, 0, 0, 0, Math.PI * 0.7).add(ball(0.42, 7, 5), l, 1.05, KOL.y + 1.5, 0);
    return k.build();
  });
}
// batık heykel (engel): 0 firavun büstü, 1 mercanlı kırık sütun, 2 yan yatmış sfenks başı, 3 amfora yığını
export const BHEYKEL = { r: 1.15, h: 7.0 };
export function batikHeykelGeo(v = 0) {
  return once('batikHeykel' + v, () => {
    const k = new Kit(), r = rng(v * 19 + 6), S = [0xb8b890, 0xa0a884, 0xc8c098][v % 3], D = 0x7a8a78, CO = [0xff7a6a, 0xffb050, 0xd86ad0, 0x5ae0c0];
    if (v % 4 === 0 || v % 4 === 2) { // firavun büstü: çizgili başlık, altın alınlık
      k.add(box(2.2, 2.2, 2.0), D, 0, 1.0, 0).add(box(2.2, 1.6, 1.5), S, 0, 2.8, 0).add(ball(0.95, 10, 8), S, 0, 4.9, 0.15, 0, 0, 0, 0.9, 1.1, 0.9);
      k.add(ball(1.2, 10, 8), (f, y) => (Math.floor((y + 3) / 0.28) % 2 ? 0x3a6ab0 : 0xd8b850), 0, 5.4, -0.15, 0, 0, 0, 0.97, 1.1, 0.9);
      for (const s of [-1, 1]) k.add(box(0.5, 2.0, 0.9), (f, y) => (Math.floor((y + 3) / 0.28) % 2 ? 0x3a6ab0 : 0xd8b850), s * 0.9, 4.0, 0.1, 0, 0, s * 0.1).add(ball(0.16, 6, 4), 0x22303a, s * 0.34, 5.0, 1.0);
      k.add(box(0.2, 0.9, 0.24), 0xd8b850, 0, 3.8, 0.95).add(cyl(0.12, 0.16, 0.6, 6), 0xd8b850, 0, 6.3, 0.75);
    } else if (v % 4 === 1) { for (let i = 0; i < 5; i++) k.add(cyl(1.0, 1.06, 1.3, 10), i % 2 ? S : mixHex(S, 0x000000, 0.1), (r() - 0.5) * 0.14, 0.65 + i * 1.32, 0, 0, r(), 0); k.add(cyl(0.5, 1.0, 0.6, 7), D, 0.1, 6.8, 0, 0, 0, 0.3); }
    else { for (const [x, y, z, s] of [[-0.45, 1, 0.3, 1], [0.5, 1, -0.2, 1], [0, 2.9, 0.1, 0.95], [0.1, 4.9, 0, 0.85]]) k.add(ball(0.85 * s, 9, 7), [0xc8704a, 0xb85a3a, 0xd8905a, 0xc8704a][Math.round(y) % 4], x, y, z, 0, 0, 0, 0.8, 1.15, 0.8).add(cyl(0.3 * s, 0.36 * s, 0.7, 8), 0xa84a30, x, y + 1.15 * s, z); k.add(cyl(0.26, 0.3, 1.1, 8), 0xc8704a, 0.1, 6.3, 0); }
    for (let i = 0; i < 6; i++) { const a = r() * 6.28; k.add(ball(0.26 + r() * 0.16, 6, 4), CO[Math.floor(r() * 4)], Math.cos(a) * 0.95, 0.6 + r() * 4.4, Math.sin(a) * 0.95); }
    return k.build();
  });
}
// balık / kaplumbağa (simit taşır, çarpmaz): burun −z, sırtı martının altında
export function denizliGeo(v = 0) {
  return once('denizli' + v, () => {
    const k = new Kit();
    if (v % 3 === 2) { // deniz kaplumbağası
      k.add(ball(1.15, 12, 7), (f, y, x, z) => (Math.abs(((x * 2.1) % 1)) < 0.18 || Math.abs(((z * 1.9) % 1)) < 0.18 ? 0x3a6a3a : 0x6a9a4a), 0, 2.4, 0, 0, 0, 0, 1, 0.5, 1.25).add(ball(0.42, 8, 6), 0x9ac06a, 0, 2.45, -1.7).add(ball(0.08, 5, 4), 0x1a1a22, -0.26, 2.6, -1.95).add(ball(0.08, 5, 4), 0x1a1a22, 0.26, 2.6, -1.95);
      for (const s of [-1, 1]) k.add(box(1.6, 0.12, 0.6), 0x9ac06a, s * 1.5, 2.35, -0.7, 0, s * 0.5, s * 0.25).add(box(0.9, 0.1, 0.4), 0x9ac06a, s * 1.0, 2.3, 1.3, 0, -s * 0.6, s * 0.15);
    } else { // tombul papağan balığı
      const c = v % 3 ? 0xff9a3a : 0x3a9ae0, d = v % 3 ? 0xffffff : 0xffd84a;
      k.add(ball(0.85, 12, 8), (f, y, x, z) => (Math.abs(z + 0.5) < 0.22 || Math.abs(z - 0.7) < 0.2 ? d : c), 0, 2.4, 0, 0, 0, 0, 0.72, 1, 1.6).add(new THREE.ConeGeometry(0.8, 1.2, 4), c, 0, 2.4, 1.7, Math.PI / 2 + Math.PI, 0, 0, 0.22, 1, 1.1).add(box(0.1, 0.6, 1.3), d, 0, 3.25, 0.1);
      for (const s of [-1, 1]) k.add(ball(0.2, 7, 5), 0xfdfdf4, s * 0.48, 2.65, -0.85).add(ball(0.11, 6, 4), 0x1a1a22, s * 0.62, 2.65, -0.92).add(box(0.7, 0.08, 0.45), d, s * 0.85, 2.2, -0.1, 0, s * 0.5, s * 0.5);
    }
    return k.build();
  });
}
export function batikGateGeo() { // su altına giriş ve çıkış: kayalık kapı, arada dökülen su perdesi (yalnız üstte), iki yanda nöbetçi sfenks
  return once('batikGate', () => {
    const k = new Kit(), X = 10.2, r = rng(5);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) k.add(rock(2.3 + r() * 0.7), i % 2 ? 0x8aa4b4 : 0x728ea0, s * (X + r() * 1.2), 1 + i * 2.7, (r() - 0.5) * 2, r(), r(), 0);
      for (let i = 0; i < 5; i++) k.add(rock(2.8), 0x6a8698, s * (X + 5 + i * 4), 2 + (i % 2) * 5, -1, r(), r(), 0, 1.1, 2.2, 1);
      k.add(box(1.8, 1.4, 4.2), 0xd8c898, s * 7.7, 0.7, 3.4).add(box(1.4, 1.2, 3.4), SANDST, s * 7.7, 1.9, 3.2).add(ball(0.75, 9, 7), SANDST, s * 7.7, 3.3, 4.6).add(ball(0.95, 9, 7), (f, y) => (Math.floor((y + 3) / 0.24) % 2 ? LAPIS : GOLD), s * 7.7, 3.4, 4.35, 0, 0, 0, 1, 1, 0.8);
    }
    for (let i = 0; i < 9; i++) k.add(rock(2.1 + r() * 0.5), i % 2 ? 0x8aa4b4 : 0x728ea0, -9 + i * 2.25, 17.4 + Math.sin(i * 0.39) * 1.2, (r() - 0.5) * 1.4, r(), r(), 0);
    for (let x = -8.6; x < 8.8; x += 0.8) k.add(box(0.7, 2 + r() * 1.4, 0.14), r() < 0.5 ? 0xbfeeff : 0x8adcf4, x, 14.9 - r() * 0.3, 1.2);
    return k.build();
  });
}

// ---------------- İskenderiye: su hortumu (kısa parça) ----------------
// huni: yerel y=0 su yüzü, tepesi HORT.h. Gövde yarıçapı martı boyunda HORT.r (çarpma kutusu). Dönüşü gösteren sarmal şeritler; main.js y ekseninde döndürür
export const HORT = { r: 0.95, h: 24 };
export function hortumGeo() {
  return once('hortum', () => {
    const k = new Kit(), n = 16, rad = y => 0.62 + Math.pow(y / HORT.h, 1.9) * 3.1 + 0.8 * Math.exp(-y * 0.9), off = y => [Math.sin(y * 0.32) * 0.35 * (y / 8), Math.cos(y * 0.27) * 0.3 * (y / 8)];
    for (let i = 0; i < n; i++) { const y0 = i * HORT.h / n, y1 = y0 + HORT.h / n, ym = (y0 + y1) / 2, [x, z] = off(ym); k.add(new THREE.CylinderGeometry(rad(y1), rad(y0), y1 - y0 + 0.2, 16, 1, true), (f) => [0x9ad0e0, 0xb4e0ea, 0x86c2d6, 0xc8ecf2][((f >> 1) + i * 2) % 4], x, ym, z); }
    for (let a = 0; a < 4; a++) for (let i = 0; i < 46; i++) { const y = 0.3 + i * 0.5, th = a * 1.571 + y * 0.66, R = rad(y) + 0.03, [x, z] = off(y); k.add(box(0.72 + y * 0.045, 0.16 + (i % 3) * 0.04, 0.1), i % 3 ? 0xffffff : 0xe2f6fa, x + Math.sin(th) * R, y, z + Math.cos(th) * R, 0, th, 0.56); } // sarmal köpük
    return k.build();
  });
}
export function hortumKopukGeo() { return once('hortumKopuk', () => { const k = new Kit(), r = rng(8); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, R = 1.3 + r() * 1.3; k.add(ball(0.35 + r() * 0.35, 6, 4), r() < 0.6 ? 0xffffff : 0xd4eef6, Math.cos(a) * R, 0.2 + r() * 0.35, Math.sin(a) * R, 0, 0, 0, 1, 0.6, 1); } return k.build(); }); }

// ---------------- İskenderiye: liman zinciri (kısa parça) ----------------
// limanKuleGeo: şeridin +x yanında taş kule (makaralı). zincirGeo: x 0..ZINC.len arasında, martı boyunda (ZINC.y) sarkan iri halkalar. dubaGeo: zincirin boş ucundaki duba direği
export const ZINC = { len: 9.2, y: 5.0, hh: 0.75, x: 1.55 }; // x: zincirin ucu ortadan bu kadar öte yanda: kalan dar geçit zincirsiz yanda
export function limanKuleGeo() {
  return once('limanKule', () => {
    const k = new Kit(), X = 9.2;
    k.add(rock(3.6), 0x8a7a60, X + 0.5, -1, 0, 0, 1, 0, 1.2, 0.7, 1.1).add(cyl(2.0, 2.5, 9.5, 12), SANDST, X, 4.7, 0).add(cyl(2.5, 2.2, 0.9, 12), SANDST_D, X, 9.8, 0);
    for (let i = 0; i < 8; i++) { const a = i * 0.785; k.add(box(0.8, 1.0, 0.8), SANDST, X + Math.cos(a) * 2, 10.7, Math.sin(a) * 2, 0, -a, 0); }
    for (const y of [3, 6.4]) k.add(cyl(2.28 - y * 0.03, 2.3 - y * 0.03, 0.3, 12), SANDST_D, X, y, 0);
    k.add(box(0.6, 1.6, 1.0), DARK, X - 2.05, 5.2, 0).add(cyl(0.75, 0.75, 0.5, 12), 0x5a6068, X - 2.2, 5.4, 0, Math.PI / 2).add(cyl(0.2, 0.2, 0.7, 8), GOLD, X - 2.2, 5.4, 0, Math.PI / 2);
    k.add(cyl(0.07, 0.07, 3.4, 5), WOOD, X, 12.4, 0).add(box(1.7, 0.9, 0.06), TURQ, X + 0.85, 13.5, 0);
    return k.build();
  });
}
export function zincirGeo() {
  return once('zincir', () => {
    const k = new Kit(), n = 13, st = ZINC.len / n;
    for (let i = 0; i < n; i++) { const x = st * (i + 0.5), u = x / ZINC.len, y = ZINC.y - Math.sin(u * Math.PI) * 0.45; k.add(new THREE.TorusGeometry(0.5, 0.17, 6, 12), i % 2 ? 0x8a929c : 0xb4bcc6, x, y, 0, i % 2 ? Math.PI / 2 : 0, 0, 0, 1.15, 1, 1); if (i % 3 === 1) k.add(box(0.7, 0.9, 0.06), i % 2 ? 0xe8443a : 0xffd24a, x, y - 1.0, 0.1); } // halkalar ve uyarı bezleri
    return k.build();
  });
}
export function dubaGeo() { return once('duba', () => new Kit().add(cyl(1.0, 1.15, 0.9, 12), 0xe8443a, 0, 0.35, 0).add(cyl(0.95, 0.95, 0.3, 12), 0xf6f2ea, 0, 0.95, 0).add(cyl(0.2, 0.28, 5.2, 8), 0x5a6068, 0, 3.4, 0).add(ball(0.42, 8, 6), 0xffd24a, 0, 6.2, 0).build()); }

// ---------------- Kahire: Han çarşısı ----------------
// Taş döşeli çarşı sokağı: iki yanda kemerli dükkânlar (dukkanGeo), üstte gölgelik bezler ve kandiller (golgelikGeo, alt kenarı kameranın üstünde)
export const CAR_HW = 7.2, DUK_W = 11;
export function carsiGeo(len = 160) {
  len = Math.round(len);
  return slow('carsi' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 3);
    k.add(box(CAR_HW * 2 + 2, 0.1, len), 0xb89870, 0, -0.05, zc);
    for (let z = -1; (yield, z > -len); z -= 2) for (let i = 0; i < 7; i++) if (r() < 0.62) k.add(box(1.9, 0.03, 1.75), [0xcdb088, 0xa88a64, 0xc2a27a][Math.floor(r() * 3)], -6 + i * 2 + ((z / 2) % 2) * 0.5, 0.015, z);
    for (let z = -12; (yield, z > -len); z -= 24) { const C = [[0xb8342a, 0xf2c84a, 0x1f5aa8], [0x1f7a6a, 0xf2e2c0, 0xb8342a], [0x7a2a6a, 0xf2a83a, 0xf2e2c0]][Math.round(-z / 24) % 3]; k.add(box(5.4, 0.05, 11), C[0], 0, 0.04, z).add(box(4.6, 0.05, 10.2), C[1], 0, 0.06, z).add(box(4.0, 0.05, 9.6), C[0], 0, 0.08, z); for (let i = -1; i <= 1; i++) k.add(box(1.7, 0.05, 1.7), C[2], 0, 0.1, z + i * 3, 0, Math.PI / 4, 0).add(box(0.8, 0.05, 0.8), C[1], 0, 0.12, z + i * 3, 0, Math.PI / 4, 0); } // yere serili halılar
    return yield* k.buildSteps();
  });
}
export function dukkanGeo(v = 0) { // dükkân (yan süs): ön yüzü +x; kimi bakırcı, kimi baharatçı, kimi halıcı. Üst katta ahşap kafesli cumba
  return once('dukkan' + v, () => {
    const k = new Kit(), r = rng(v * 23 + 9), W = DUK_W, H = 11 + (v % 3) * 1.6, wall = [0xe0c090, 0xd2a874, 0xecd4a8, 0xc89a6c][v % 4], AW = [[0xc8382e, 0xf6ead0], [0x1f6ab0, 0xf6ead0], [0x2a8a5a, 0xf6d860], [0x8a3a8a, 0xf6ead0]][v % 4];
    k.add(box(4, H, W), wall, -2.2, H / 2, 0).add(box(4.5, 0.5, W + 0.3), mixHex(wall, 0x000000, 0.2), -2, H + 0.2, 0);
    for (let i = 0; i < 7; i++) k.add(box(0.6, 0.9, 0.9), wall, 0, H + 0.8, -W / 2 + 0.8 + i * 1.57);                                    // mazgallı saçak
    k.add(box(0.4, 4.2, 6.4), 0x3a2a22, -0.3, 2.6, 0).add(cyl(3.2, 3.2, 0.4, 16, 1), 0x3a2a22, -0.3, 4.6, 0, 0, 0, Math.PI / 2);       // karanlık kemer
    for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; k.add(box(0.5, 0.8, 1.15), i % 2 ? 0xa8482e : 0xf2e2c0, 0, 4.6 + Math.sin(a) * 3.5, Math.cos(a) * 3.5, -a + Math.PI / 2, 0, 0); } // iki renkli kemer taşı
    for (let i = 0; i < 8; i++) k.add(box(2.6, 0.1, 0.86), AW[i % 2], 1.1, 4.7, -3 + i * 0.86, 0, 0, -0.3);                               // tente
    k.add(box(1.5, 0.9, 6), WOOD, 0.8, 0.5, 0);                                                                                       // tezgâh
    if (v % 4 === 0) for (let i = 0; i < 6; i++) { const z = -2.4 + i * 0.95; k.add(new THREE.LatheGeometry([[0.1, 0], [0.4, 0.2], [0.32, 0.7], [0.14, 0.95], [0.2, 1.15]].map(([a, b]) => new THREE.Vector2(a, b)), 8), i % 2 ? 0xe08a3a : 0xf2c040, 0.9, 1, z); } // bakırlar
    else if (v % 4 === 1) for (let i = 0; i < 5; i++) k.add(cyl(0.5, 0.42, 0.5, 8), 0xc8a878, 0.9, 1.15, -2.4 + i * 1.2).add(new THREE.ConeGeometry(0.46, 0.6, 8), [0xe0442a, 0xf2b020, 0x6a9a3a, 0xc8642a, 0xf2d860][i], 0.9, 1.65, -2.4 + i * 1.2); // baharat
    else if (v % 4 === 2) for (let i = 0; i < 6; i++) k.add(cyl(0.34, 0.34, 2.4, 8), [0xb8342a, 0x1f5aa8, 0xf2b83a, 0x2a8a5a, 0x8a3a8a, 0xe0d0a8][i], 1.0 - (i % 2) * 0.3, 1.2 + (i % 2) * 0.1 + 0.9, -2.3 + i * 0.9, 0, 0, -0.1); // rulo halılar
    else for (let i = 0; i < 5; i++) k.add(ball(0.42, 8, 6), [0xf2a02a, 0xd8362a, 0xf2c84a, 0x8ac04a, 0xe86a2a][i], 0.9, 1.3, -2.2 + i * 1.1).add(ball(0.36, 8, 6), [0xf2a02a, 0xd8362a, 0xf2c84a, 0x8ac04a, 0xe86a2a][i], 0.8, 1.8, -2 + i * 1.1); // meyve
    k.add(box(1.5, 3.0, 3.4), 0x7a4a2a, 0.5, H - 2.5, 1.6).add(box(1.8, 0.25, 3.8), 0x5a3620, 0.5, H - 0.9, 1.6).add(box(1.8, 0.25, 3.8), 0x5a3620, 0.5, H - 4.1, 1.6); // cumba
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.add(box(0.08, 0.5, 0.5), (i + j) % 2 ? 0xc8925a : 0x9a6236, 1.28, H - 3.5 + j * 0.95, 0.4 + i * 0.8, Math.PI / 4, 0, 0);
    k.add(box(0.3, 2.2, 1.2), 0x3a2a22, 0, H - 2.4, -2.8).add(box(0.2, 1.0, 1.5), AW[0], 0.2, H - 4, -2.8);                              // pencere, asılı halı
    return k.build();
  });
}
export function golgelikGeo(v = 0) { // sokağı enine geçen renkli gölgelik bez ve iki kandil
  return once('golgelik' + v, () => {
    const k = new Kit(), C = [[0xd8442e, 0xf2c84a], [0x1f7ab0, 0xf6ead0], [0xe08a2a, 0x8a3a6a]][v % 3];
    for (let i = 0; i < 9; i++) { const x = -7.2 + i * 1.8, y = 15.2 - Math.sin(i / 8 * Math.PI) * 1.0; k.add(box(1.86, 0.12, 6), C[i % 2], x, y, 0, 0, 0, (i - 4) * 0.07); }
    for (const s of [-1, 1]) k.add(cyl(0.03, 0.03, 2, 4), DARK, s * 6.3, 13.8, 0).add(cyl(0.16, 0.5, 0.6, 8), GOLD, s * 6.3, 12.6, 0).add(ball(0.52, 8, 6), [0xff7a3a, 0x4ac8d8, 0xf25a8a][v % 3], s * 6.3, 12.0, 0).add(new THREE.ConeGeometry(0.3, 0.5, 8), GOLD, s * 6.3, 11.4, 0, Math.PI);
    return k.build();
  });
}
export function carsiGateGeo() { // çarşının kapısı: iki renkli taş kemer, üstünde kubbecikler
  return once('carsiGate', () => {
    const k = new Kit(), X = 9.6;
    for (const s of [-1, 1]) k.add(box(5, 17, 4), 0xe0c090, s * (X + 1.6), 8.5, 0).add(box(5.5, 0.8, 4.5), 0xa8482e, s * (X + 1.6), 12.4, 0).add(cyl(1.6, 1.6, 5, 10), 0xecd4a8, s * (X + 1.6), 19.4, 0).add(ball(1.9, 10, 7), 0x2f9a8a, s * (X + 1.6), 22.2, 0, 0, 0, 0, 1, 1.25, 1).add(box(2.2, 4.4, 0.3), 0x7a4a2a, s * (X + 1.6), 7, 2.1);
    for (let i = 0; i < 15; i++) { const a = i / 14 * Math.PI; k.add(box(1.9, 2.1, 4), i % 2 ? 0xa8482e : 0xf2e2c0, Math.cos(a) * 8.2, 12.8 + Math.sin(a) * 4.8, 0, 0, 0, a - Math.PI / 2); }
    k.add(box(20, 1.6, 3.6), 0xe0c090, 0, 19.3, 0); for (let i = 0; i < 9; i++) k.add(box(1.1, 1.3, 3.6), 0xecd4a8, -8.6 + i * 2.15, 20.7, 0);
    return k.build();
  });
}
// uçan halı (engel): ortası 0, üstünde bağdaş kurmuş satıcı; martı boyunda (HALI.y). Dalgalanması main.js'te eğimle
export const HALI = { hw: 1.75, hd: 1.2, y: 4.5 };
export function ucanHaliGeo(v = 0) {
  return once('ucanHali' + v, () => {
    const k = new Kit(), C = [[0xb8242a, 0xf2c84a, 0x1f5aa8], [0x1f6a9a, 0xf2e2c0, 0xd8442e], [0x6a2a7a, 0xf2b03a, 0x2aa08a]][v % 3], n = 7, w = HALI.hw * 2 / n;
    for (let i = 0; i < n; i++) { const x = -HALI.hw + w * (i + 0.5), y = HALI.y + Math.sin(i * 1.1) * 0.16; k.add(box(w + 0.06, 0.14, 2.2), i % (n - 1) ? C[0] : C[1], x, y, 0, 0, 0, Math.cos(i * 1.1) * 0.2).add(box(w * 0.7, 0.16, 1.1), i % 2 ? C[1] : C[2], x, y + 0.02, 0, 0, 0, Math.cos(i * 1.1) * 0.2); for (const s of [-1, 1]) k.add(box(w * 0.5, 0.07, 0.34), GOLD, x, y - 0.06, s * 1.2, s * 0.4, 0, 0); } // püsküller
    k.add(cyl(0.5, 0.72, 0.5, 10), 0xf2ead8, 0, HALI.y + 0.5, 0).add(cyl(0.36, 0.5, 0.75, 10), 0x2a7a9a, 0, HALI.y + 1.05, 0).add(ball(0.36, 10, 8), 0xc8885a, 0, HALI.y + 1.75, 0).add(cyl(0.3, 0.36, 0.34, 10), 0xc8242a, 0, HALI.y + 2.16, 0).add(cyl(0.02, 0.02, 0.3, 4), DARK, 0.2, HALI.y + 2.34, 0, 0, 0, -0.9); // satıcı, fesi
    for (const s of [-1, 1]) k.add(stick(V(s * 0.4, HALI.y + 1.3, 0), V(s * 0.95, HALI.y + 0.95, 0.2), 0.12, 6), 0x2a7a9a).add(ball(0.14, 6, 4), 0xc8885a, s * 1.0, HALI.y + 0.95, 0.22).add(ball(0.05, 5, 4), 0x1a1a22, s * 0.13, HALI.y + 1.8, 0.33);
    return k.build();
  });
}
// yer değiştiren küp (bul simidi): hepsi aynı görünür, içinde simit olanın ağzı altın parlar (kupIsikGeo) sonra kapanır
export const KUP = { r: 1.15, h: 7.2 };
export function kupGeo() {
  return once('kup', () => {
    const k = new Kit(), pts = [[0.5, 0], [1.0, 0.9], [1.2, 2.6], [1.12, 4.2], [0.7, 5.5], [0.62, 6.1], [0.95, 6.5]].map(([x, y]) => new THREE.Vector2(x, y));
    k.add(new THREE.LatheGeometry(pts, 16), (f, y) => (y > 2.2 && y < 3.5 ? (Math.floor(y * 4) % 2 ? 0x1f5aa8 : 0xf2e2c0) : y > 4.6 && y < 4.95 ? 0xf2c84a : 0xc8663a), 0, 0.1, 0).add(cyl(0.9, 0.9, 0.2, 14), 0x8a4226, 0, 6.6, 0);
    for (let i = 0; i < 8; i++) { const a = i * 0.785; k.add(box(0.5, 0.5, 0.14), 0xe0442a, Math.sin(a) * 1.2, 2.95, Math.cos(a) * 1.2, 0, a, Math.PI / 4); }
    for (const s of [-1, 1]) k.add(new THREE.TorusGeometry(0.5, 0.12, 5, 9, Math.PI), 0x8a4226, s * 0.95, 5.0, 0, 0, 0, -s * Math.PI / 2);
    return k.build();
  });
}
export function altinHalkaGeo() { return once('altinHalka', () => new Kit().add(new THREE.TorusGeometry(0.62, 0.24, 7, 14), 0xffc81e).add(ball(0.2, 6, 4), 0xfff2b0, 0, 0.62, 0.2).build()); } // simitli küpün üstündeki altın simit
export function tezgahGeo(v = 0) { // tekerlekli baharat tezgâhı (simit taşır)
  return once('tezgah' + v, () => {
    const k = new Kit(), AW = [[0xd8442e, 0xf6ead0], [0x1f7ab0, 0xf6ead0], [0x2a8a5a, 0xf2c84a]][v % 3];
    for (const x of [-0.85, 0.85]) k.add(cyl(0.55, 0.55, 0.16, 12), WOOD_D, x, 0.55, 0.3, 0, 0, Math.PI / 2).add(cyl(0.14, 0.14, 0.2, 6), GOLD, x, 0.55, 0.3, 0, 0, Math.PI / 2);
    k.add(box(1.6, 0.5, 2.8), WOOD, 0, 1.0, 0).add(box(1.7, 0.12, 2.9), 0x9a6a3c, 0, 1.28, 0);
    for (let i = 0; i < 6; i++) k.add(new THREE.ConeGeometry(0.36, 0.55, 8), [0xe0442a, 0xf2b020, 0x6a9a3a, 0xc8642a, 0xf2d860, 0x8a4a2a][(i + v) % 6], i % 2 ? 0.4 : -0.4, 1.6, -0.9 + Math.floor(i / 2) * 0.85);
    for (const x of [-0.72, 0.72]) for (const z of [-1.2, 1.2]) k.add(cyl(0.05, 0.05, 1.5, 5), WOOD_D, x, 2.0, z);
    for (let i = 0; i < 5; i++) k.add(box(1.9, 0.1, 0.6), AW[i % 2], 0, 2.8, -1.2 + i * 0.6);
    return k.build();
  });
}

// ---------------- Kahire: Piramitler ----------------
// Kum düzlük: iki yanda kumullar, uzakta değil hemen yanda dev piramitler (piramitGeo) ve sfenks (sfenksGeo)
export function colGeo(len = 160) {
  len = Math.round(len);
  return once('col' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 41);
    k.add(box(14, 0.1, len), 0xe6c684, 0, -0.05, zc);
    for (let z = -2; z > -len; z -= 3.2) k.add(box(4 + r() * 7, 0.04, 0.34), r() < 0.5 ? 0xf2d698 : 0xd2ac68, (r() - 0.5) * 12, 0.02, z, 0, 0.25 + r() * 0.2);
    for (let z = -3; z > -len; z -= 5) for (const s of [-1, 1]) if (r() < 0.75) k.add(box(1.5, 0.12, 1.1), 0xc8a064, s * 6.1, 0.05, z, 0, (r() - 0.5) * 0.4); // yol kenarı taşları
    for (const s of [-1, 1]) for (let z = -6; z > -len; z -= 12) k.add(ball(1, 8, 5), r() < 0.5 ? 0xe2bf7a : 0xd8b068, s * (15 + r() * 8), -0.6, z, 0, r(), 0, 7 + r() * 4, 2.2 + r() * 1.6, 8 + r() * 5); // kumullar
    for (const s of [-1, 1]) for (let z = -20; z > -len; z -= 40) { const x = s * (8.2 + r() * 1.5); k.add(cyl(0.22, 0.34, 5, 6), 0x8a6a45, x, 2.4, z, 0, 0, s * -0.06); for (let i = 0; i < 8; i++) { const a = i * 0.785; k.add(box(2.6, 0.1, 0.6), i % 2 ? 0x3f9a4a : 0x2f8a3e, x + Math.cos(a) * 1.15, 5.0, z + Math.sin(a) * 1.15, 0, -a, -0.45); } }
    return k.build();
  });
}
export function piramitGeo(v = 0) { // basamaklı taş dizileri, kimi tepesinde beyaz kaplama
  return once('piramit' + v, () => {
    const k = new Kit(), n = 15, B = 34 + v * 5, st = 1.75 + v * 0.2;
    for (let i = 0; i < n; i++) { const w = B * (1 - i / n); k.add(box(w, st, w), v === 1 && i > 10 ? 0xf6ecd2 : i % 2 ? 0xd8b46e : 0xcca662, 0, st * (i + 0.5), 0); }
    k.add(new THREE.ConeGeometry(B / n * 0.75, st * 1.3, 4), v === 1 ? 0xf6ecd2 : 0xe2c080, 0, st * (n + 0.6), 0, 0, Math.PI / 4).add(box(3, 4.4, 0.6), 0x4a3826, 0, 2.2, B / 2 + 0.1).add(box(4.4, 0.8, 1), 0xb8904e, 0, 4.8, B / 2 + 0.1);
    return k.build();
  });
}
export function sfenksGeo() { // yatan sfenks: yüzü +z (martıya bakar)
  return once('sfenks', () => {
    const k = new Kit(), S = 0xd8b06a, D = 0xb88e4c;
    k.add(box(9, 1.2, 24), D, 0, 0.6, -2).add(box(6, 5, 16), S, 0, 3.6, -4).add(ball(3.2, 10, 7), S, 0, 4.4, -11, 0, 0, 0, 1.05, 1.1, 0.9);
    for (const s of [-1, 1]) k.add(box(1.9, 1.9, 9), S, s * 2.7, 2.1, 7).add(ball(1.05, 8, 5), S, s * 2.7, 2.1, 11.4, 0, 0, 0, 1, 0.9, 0.8);
    k.add(box(5, 5.4, 3), S, 0, 5.4, 4.6).add(ball(2.1, 12, 9), 0xe2bc78, 0, 10, 5.2, 0, 0, 0, 0.95, 1.1, 0.95);
    k.add(ball(2.7, 12, 8), (f, y) => (Math.floor((y + 4) / 0.5) % 2 ? 0x2a62a8 : 0xe8c050), 0, 10.6, 4.3, 0, 0, 0, 1, 1.05, 0.85);
    for (const s of [-1, 1]) k.add(box(1.2, 5, 1.8), (f, y) => (Math.floor((y + 4) / 0.5) % 2 ? 0x2a62a8 : 0xe8c050), s * 2.35, 8.2, 4.9, 0, 0, s * 0.16).add(ball(0.3, 7, 5), 0x2a2430, s * 0.75, 10.3, 7.05).add(box(0.9, 0.16, 0.2), 0x2a2430, s * 0.8, 10.8, 7.0, 0, 0, s * 0.1);
    k.add(box(0.5, 0.9, 0.5), D, 0, 9.6, 7.2).add(box(1.2, 0.22, 0.3), 0x9a5a3a, 0, 8.8, 7.0).add(cyl(0.2, 0.34, 1.6, 6), 0xe8c050, 0, 12.9, 6.0);
    return k.build();
  });
}
// sfenksin bilmecesi: işaretler (0 güneş, 1 yıldız, 2 dalga): levha (bilmeceLevhaGeo: yol kenarında iri) ve üç kapılı duvar (bilmeceDuvarGeo), kapı perdesi (perdeGeo) ve inen taş (kapiTasGeo)
export const SIGN_C = [0xf2a81e, 0x2a6ad8, 0x1fa088];
const signOn = (k, v, x, y, z, s) => {
  const c = SIGN_C[v];
  if (v === 0) { k.add(cyl(0.5 * s, 0.5 * s, 0.16, 14), c, x, y, z, Math.PI / 2); for (let i = 0; i < 8; i++) { const a = i * 0.785; k.add(box(0.16 * s, 0.42 * s, 0.14), c, x + Math.sin(a) * 0.85 * s, y + Math.cos(a) * 0.85 * s, z, 0, 0, -a); } }
  else if (v === 1) { for (let i = 0; i < 5; i++) { const a = i * 1.2566; k.add(new THREE.ConeGeometry(0.36 * s, 0.95 * s, 4), c, x + Math.sin(a) * 0.5 * s, y + Math.cos(a) * 0.5 * s, z, 0, 0, -a, 1, 1, 0.22); } k.add(cyl(0.36 * s, 0.36 * s, 0.16, 5), c, x, y, z, Math.PI / 2); }
  else for (let j = -1; j <= 1; j++) for (let i = 0; i < 4; i++) k.add(box(0.56 * s, 0.17 * s, 0.14), c, x + (i - 1.5) * 0.42 * s, y + j * 0.5 * s, z, 0, 0, (i % 2 ? -1 : 1) * 0.62);
};
export function bilmeceLevhaGeo(v = 0) { // yolun üstünde iki direk arası asılı iri levha (alt kenarı kameranın üstünde) ve yolun iki yanında aynı işaret
  return once('bilmeceLevha' + v, () => {
    const k = new Kit();
    for (const s of [-1, 1]) { k.add(box(1.1, 10, 1.1), 0xc8a064, s * 6.4, 5, 0).add(box(3.6, 4.4, 0.5), 0xf6ecd2, s * 6.4, 5.4, 0.7).add(box(4, 4.8, 0.4), 0x8a5a34, s * 6.4, 5.4, 0.5).add(new THREE.ConeGeometry(1, 1.4, 4), GOLD, s * 6.4, 10.7, 0, 0, Math.PI / 4); signOn(k, v, s * 6.4, 5.4, 1.0, 1.35); }
    return k.build();
  });
}
export const KAPI = { h: 6.2 }; // duvar alçak: kamera (yerel ~9,7) üstünden geçer
export function bilmeceDuvarGeo(a, b, c) { // sıra: soldan sağa işaretler
  return once(`duvar${a}${b}${c}`, () => {
    const k = new Kit(), S = 0xd8b472, D = 0xb48c4c;
    for (const x of [-1.5, 1.5]) k.add(box(0.36, 6.2, 1.4), D, x, 3.1, 0);
    for (const s of [-1, 1]) k.add(box(4.5, 8.2, 2), S, s * 6.85, 4.1, 0).add(box(4.9, 0.4, 2.4), D, s * 6.85, 8.3, 0).add(box(1.6, 3.4, 0.3), LAPIS, s * 6.85, 4, 0.95).add(cyl(0.6, 0.6, 0.2, 12), GOLD, s * 6.85, 4.6, 1.1, Math.PI / 2);
    k.add(box(9.4, 2.1, 1.8), S, 0, 7.2, 0).add(box(9.4, 0.3, 2.2), GOLD, 0, 8.35, 0);
    [a, b, c].forEach((v, i) => { const x = (i - 1) * 3; k.add(box(2.5, 1.9, 0.24), 0xf6ecd2, x, 7.2, 0.95); signOn(k, v, x, 7.2, 1.12, 0.74); });
    return k.build();
  });
}
export function perdeGeo(v = 0) { return once('perde' + v, () => { const k = new Kit(), c = SIGN_C[v], d = mixHex(c, 0x000000, 0.22); for (let i = 0; i < 6; i++) k.add(box(0.46, 6.1, 0.14 + (i % 2) * 0.1), i % 2 ? c : d, -1.15 + i * 0.46, 3.1, 0); k.add(cyl(0.95, 0.95, 0.1, 16), 0xf6ecd2, 0, 3.7, 0.2, Math.PI / 2); signOn(k, v, 0, 3.7, 0.3, 0.62); return k.build(); }); }
export function kapiTasGeo() { return once('kapiTas', () => { const k = new Kit(); k.add(box(2.64, 6.1, 0.7), 0x8a6a42, 0, 3.05, 0); for (let y = 1; y < 6; y += 1.6) k.add(box(2.66, 0.14, 0.74), 0x5a4228, 0, y, 0); k.add(box(1.8, 0.44, 0.2), 0xe03a2a, 0, 3.8, 0.42, 0, 0, 0.785).add(box(1.8, 0.44, 0.2), 0xe03a2a, 0, 3.8, 0.42, 0, 0, -0.785); return k.build(); }); }
// çöl engeli: 0 dikilitaş, 1 taş blok yığını, 2 kırık kral başı
export const COLTAS = { r: 1.1, h: 7.6 };
export function colTasGeo(v = 0) {
  return once('colTas' + v, () => {
    const k = new Kit(), S = 0xdcb46c, D = 0xb48a48, r = rng(v + 70), INK = [0x1f56b0, 0xb8442e, 0x2a7a5a];
    if (v % 3 === 0) { k.add(box(2.1, 0.8, 2.1), D, 0, 0.4, 0).add(cyl(0.95, 1.3, 6.6, 4), S, 0, 4.1, 0, 0, Math.PI / 4).add(new THREE.ConeGeometry(0.95, 1.3, 4), GOLD, 0, 8, 0, 0, Math.PI / 4); for (let j = 0; j < 6; j++) k.add(box(0.5, 0.34, 0.1), INK[j % 3], 0, 1.8 + j * 0.85, 0.98 - j * 0.035, -0.04, 0, j % 2 ? 0.785 : 0); }
    else if (v % 3 === 1) { let y = 0; for (let i = 0; i < 5; i++) { const w = 2.15 - i * 0.16; k.add(box(w, 1.5, w), i % 2 ? S : D, (r() - 0.5) * 0.1, y + 0.75, 0, 0, (r() - 0.5) * 0.35, 0); y += 1.5; } }
    else { k.add(box(2.1, 2.4, 2), D, 0, 1.2, 0).add(ball(1.1, 12, 9), S, 0, 4.4, 0.1, 0, 0, 0, 0.9, 1.15, 0.9).add(ball(1.3, 12, 8), (f, y) => (Math.floor((y + 3) / 0.3) % 2 ? LAPIS : GOLD), 0, 5.0, -0.3, 0, 0, 0, 0.9, 1.2, 0.85); for (const s of [-1, 1]) k.add(box(0.5, 2.4, 1), (f, y) => (Math.floor((y + 3) / 0.3) % 2 ? LAPIS : GOLD), s * 0.9, 3.6, 0).add(ball(0.15, 6, 4), DARK, s * 0.38, 4.6, 1.0); k.add(cyl(0.6, 0.9, 1.3, 10), GOLD, 0, 6.9, -0.2); }
    return k.build();
  });
}
export function deveGeo(v = 0) { // kervan devesi (simit taşır): burun −z, sırtı martının altında; main.js yürüyüşü yaylandırır
  return once('deve' + v, () => {
    const k = new Kit(), C = [0xd8a058, 0xc88a48, 0xe6b870][v % 3], D = mixHex(C, 0x000000, 0.22), R = [[0xb8242a, 0xf2c84a], [0x1f5aa8, 0xf2e2c0], [0x2a8a5a, 0xf2a83a]][v % 3];
    k.add(ball(0.95, 10, 7), C, 0, 2.2, 0.1, 0, 0, 0, 0.85, 0.75, 1.5).add(ball(0.55, 8, 6), C, 0, 2.85, 0.1, 0, 0, 0, 1, 0.9, 1);
    for (const x of [-0.4, 0.4]) for (const z of [-0.85, 0.95]) k.add(stick(V(x, 1.9, z), V(x * 1.1, 0.1, z + (x * z > 0 ? 0.18 : -0.18)), 0.15, 5), D).add(ball(0.2, 6, 4), DARK, x * 1.1, 0.1, z + (x * z > 0 ? 0.18 : -0.18), 0, 0, 0, 1, 0.6, 1.2);
    k.add(stick(V(0, 2.2, -1.1), V(0, 2.0, -1.8), 0.28, 7), C).add(stick(V(0, 2.0, -1.8), V(0, 3.3, -2.2), 0.24, 7), C).add(ball(0.34, 8, 6), C, 0, 3.45, -2.45, 0, 0, 0, 0.85, 0.85, 1.4).add(ball(0.22, 7, 5), D, 0, 3.35, -2.9);
    for (const s of [-1, 1]) k.add(ball(0.07, 5, 4), 0x1a1a22, s * 0.26, 3.6, -2.55).add(new THREE.ConeGeometry(0.1, 0.26, 5), D, s * 0.22, 3.78, -2.2);
    k.add(box(1.75, 0.12, 1.5), R[0], 0, 2.95, 0.1).add(box(0.12, 1.0, 1.5), R[0], 0.86, 2.45, 0.1).add(box(0.12, 1.0, 1.5), R[0], -0.86, 2.45, 0.1).add(box(0.14, 0.2, 1.52), R[1], 0.87, 2.15, 0.1).add(box(0.14, 0.2, 1.52), R[1], -0.87, 2.15, 0.1).add(stick(V(0, 2.3, 1.5), V(0, 1.3, 1.75), 0.07, 5), D);
    return k.build();
  });
}

// ---------------- Kahire kısa parçaları: kedi patisi, şahin ----------------
// dev kedi heykeli: şeridin +x yanında oturur, yüzü −x'e (şeride). Patisi (patiGeo) ayrı: ucu yerel x=0'da, gövdesi +x yönünde PATI.len boyunca, martı boyunda
export const PATI = { len: 8.4, hd: 1.05, y: 4.5 };
export function kediGeo(v = 0) {
  return once('kedi' + v, () => {
    const k = new Kit(), C = v % 2 ? 0x3a3440 : 0x2a6a74, D = mixHex(C, 0x000000, 0.25), X = 11.4;
    k.add(box(9, 2, 8), LIME, X + 0.6, 0.6, 0).add(box(9.6, 0.5, 8.6), GOLD, X + 0.6, 1.7, 0);
    k.add(ball(3.2, 12, 9), C, X + 1.2, 4.8, 0, 0, 0, 0, 1, 1.1, 0.95).add(ball(2.3, 12, 9), C, X - 0.2, 8, 0, 0, 0, 0, 0.95, 1.25, 0.95).add(ball(2.15, 14, 10), C, X - 1, 11.6, 0, 0, 0, 0, 1, 0.92, 1.08);
    for (const s of [-1, 1]) {
      k.add(new THREE.ConeGeometry(0.85, 2.3, 5), C, X - 0.6, 14, s * 1.35, s * 0.2, 0, 0.05).add(new THREE.ConeGeometry(0.5, 1.5, 5), 0xf2a8b0, X - 0.95, 13.85, s * 1.35, s * 0.2, 0, 0.05).add(new THREE.TorusGeometry(0.3, 0.07, 5, 10), GOLD, X - 0.6, 13.6, s * 2.1);
      k.add(ball(0.62, 10, 8), 0xffd83a, X - 2.75, 12, s * 0.95, 0, 0, 0, 0.5, 1, 0.9).add(ball(0.34, 8, 6), 0x14141a, X - 3.05, 12, s * 0.95, 0, 0, 0, 0.5, 1.3, 0.5).add(box(0.1, 0.1, 2), 0xf6f2ea, X - 3, 10.9, s * 1.9, s * 0.1, 0, 0).add(box(0.1, 0.1, 1.8), 0xf6f2ea, X - 3, 10.6, s * 1.8, -s * 0.12, 0, 0);
      k.add(box(1.4, 5, 1.3), C, X - 1.6, 3.8, s * 1.7).add(ball(0.95, 8, 6), D, X - 2.3, 2.3, s * 1.7, 0, 0, 0, 1.2, 0.6, 1);
    }
    k.add(ball(0.3, 7, 5), 0xf2909a, X - 3.15, 11.2, 0, 0, 0, 0, 0.6, 0.8, 1.1).add(cyl(1.75, 2.0, 0.8, 14), GOLD, X - 0.5, 9.5, 0, 0, 0, 0.15).add(ball(0.45, 8, 6), 0xe0342a, X - 2.4, 9.2, 0);
    return k.build();
  });
}
export function patiGeo(v = 0) {
  return once('pati' + v, () => {
    const k = new Kit(), C = v % 2 ? 0x3a3440 : 0x2a6a74, n = 5, st = (PATI.len - 1.4) / n;
    for (let i = 0; i < n; i++) k.add(cyl(0.82 + i * 0.07, 0.75 + i * 0.07, st + 0.2, 10), C, 1.4 + st * (i + 0.5), PATI.y + 0.55 + i * 0.12, 0, 0, 0, -Math.PI / 2 + 0.06);
    k.add(ball(1.15, 12, 9), C, 1.15, PATI.y + 0.5, 0, 0, 0, 0, 1, 0.9, 0.95).add(cyl(0.95, 0.95, 0.4, 12), GOLD, 2.7, PATI.y + 0.6, 0, 0, 0, Math.PI / 2);
    for (const z of [-0.6, 0, 0.6]) k.add(ball(0.42, 8, 6), mixHex(C, 0xffffff, 0.12), 0.4, PATI.y + 0.35, z).add(ball(0.24, 7, 5), 0xf2a0a8, 0.14, PATI.y + 0.2, z);
    k.add(ball(0.5, 8, 6), 0xf2a0a8, 0.35, PATI.y - 0.12, 0, 0, 0, 0, 0.7, 0.6, 1.1);
    return k.build();
  });
}
export function dikiliGeo() { // sudan yükselen dikilitaş (engel, sabit)
  return once('dikili', () => { const k = new Kit(); k.add(box(2.5, 1.2, 2.5), 0xb48a48, 0, 0.2, 0).add(box(2.0, 0.6, 2.0), LIME, 0, 1.1, 0).add(cyl(0.95, 1.3, 4.9, 4), 0xe0b874, 0, 3.8, 0, 0, Math.PI / 4).add(new THREE.ConeGeometry(0.95, 1.2, 4), GOLD, 0, 6.85, 0, 0, Math.PI / 4); for (let j = 0; j < 4; j++) k.add(box(0.46, 0.3, 0.1), [0x1f56b0, 0xb8442e, 0x2a7a5a][j % 3], 0, 2.2 + j * 0.95, 0.94 - j * 0.045, -0.05, 0, j % 2 ? 0.785 : 0); return k.build(); });
}
export const DIKILI = { r: 1.0 };
export function sahinGeo(part = 0) { // 0 gövde, 1 sağ kanat, 2 sol kanat (kanat omuzda menteşeli). Burun −z
  return once('sahin' + part, () => {
    const k = new Kit(), B = 0x8a5a34, L = 0xf2e0c0, D = 0x4a3222;
    if (!part) { k.add(ball(0.6, 10, 8), (f, y) => (y < 0 ? L : B), 0, 0, 0, 0, 0, 0, 0.85, 0.8, 1.9).add(ball(0.42, 10, 8), B, 0, 0.25, -1.15).add(new THREE.ConeGeometry(0.16, 0.42, 6), 0xf2b020, 0, 0.16, -1.62, -Math.PI / 2 - 0.35, 0, 0); for (const s of [-1, 1]) k.add(ball(0.09, 6, 4), 0x14141a, s * 0.3, 0.34, -1.36).add(box(0.3, 0.06, 1.3), s > 0 ? D : B, s * 0.18, 0, 1.6, 0, s * 0.16, 0).add(cyl(0.05, 0.05, 0.5, 5), 0xf2b020, s * 0.2, -0.55, 0.3); k.add(cyl(0.44, 0.44, 0.14, 10), GOLD, 0, 0.12, -0.8, Math.PI / 2); return k.build(); }
    const s = part === 1 ? 1 : -1; for (let i = 0; i < 6; i++) k.add(box(0.62, 0.08, 1.25 - i * 0.1), i > 3 ? D : i % 2 ? B : 0xa87040, s * (0.6 + i * 0.5), 0.06 * i, 0.1 + i * 0.1, 0, -s * 0.1 * i, 0).add(box(0.5, 0.09, 0.2), L, s * (0.6 + i * 0.5), 0.06 * i + 0.01, 0.62 + i * 0.04);
    return k.build();
  });
}

// ---------------- Luksor: Karnak salonu ----------------
// Dev sütunların arasında taş yol: iki yanda boyalı, papirüs başlıklı sütunlar (karSutunGeo) ve koç başlı sfenksler (kocGeo), üstte boyalı kirişler (karKirisGeo)
export const KAR_HW = 7.0;
export function karnakGeo(len = 160) {
  len = Math.round(len);
  return once('karnak' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 29);
    k.add(box(34, 0.1, len), 0xd6b07a, 0, -0.05, zc).add(box(9.6, 0.05, len), 0xe6c894, 0, 0.02, zc);
    for (let z = -2; z > -len; z -= 4) for (let i = -1; i <= 1; i++) if (r() < 0.8) k.add(box(3.0, 0.03, 3.8), r() < 0.5 ? 0xdcbc86 : 0xeed2a0, i * 3.15, 0.05, z);
    for (const s of [-1, 1]) { k.add(box(0.5, 0.35, len), 0xb88a50, s * 4.9, 0.15, zc); for (let z = -3; z > -len; z -= 6) k.add(box(0.54, 0.2, 2.6), [LAPIS, RED, TURQ][Math.round(-z / 6) % 3], s * 4.9, 0.36, z); }
    return k.build();
  });
}
export function karSutunGeo(v = 0) { // boyalı dev sütun (yan süs)
  return once('karSutun' + v, () => {
    const k = new Kit(), r = rng(v * 13 + 5), S = 0xdcb67e, H = 15, INK = [LAPIS, RED, 0x2f7a4a, GOLD];
    k.add(cyl(2.5, 2.7, 0.9, 14), 0xb88a50, 0, 0.45, 0).add(cyl(1.8, 2.0, H - 3, 14), S, 0, H / 2 - 0.6, 0).add(cyl(2.9, 1.7, 2.6, 14), v % 2 ? 0x2f9a8a : 0x3a7ab8, 0, H - 1, 0).add(cyl(2.95, 2.95, 0.35, 14), GOLD, 0, H + 0.4, 0).add(box(3.4, 1, 3.4), S, 0, H + 1, 0);
    for (const y of [2.2, 5.6, 9, 11.4]) k.add(cyl(1.95 - y * 0.008, 1.97 - y * 0.008, 0.3, 14), INK[Math.floor(y) % 4], 0, y, 0);
    for (let a = 0; a < 8; a++) for (const y of [3.4, 6.9, 10.1]) { const t = a * 0.785, q = Math.floor(r() * 3), c = INK[Math.floor(r() * 4)]; k.add(q ? box(0.5, q > 1 ? 1.3 : 0.6, 0.1) : new THREE.TorusGeometry(0.3, 0.1, 4, 9), c, Math.sin(t) * 1.95, y + 0.6, Math.cos(t) * 1.95, 0, t, 0); }
    return k.build();
  });
}
export function karKirisGeo() { // sütunları bağlayan boyalı kiriş ve yıldızlı tavan şeridi (üst açık kalır)
  return once('karKiris', () => { const k = new Kit(); k.add(box(24, 1.6, 3), 0xdcb67e, 0, 17, 0).add(box(24, 0.3, 3.2), LAPIS, 0, 16.1, 0).add(box(24, 0.3, 3.2), GOLD, 0, 17.9, 0); for (let i = 0; i < 15; i++) k.add(i % 2 ? box(0.6, 0.9, 0.1) : new THREE.TorusGeometry(0.34, 0.1, 4, 9), [RED, GOLD, TURQ][i % 3], -10.5 + i * 1.5, 17, 1.55); return k.build(); });
}
export function kocGeo() { // koç başlı sfenks (yan süs): yüzü +z
  return once('koc', () => {
    const k = new Kit(), S = 0xd8b070;
    k.add(box(2.4, 1.6, 5.4), 0xb88a50, 0, 0.8, 0).add(box(1.6, 1.4, 3.8), S, 0, 2.3, -0.4).add(ball(0.95, 9, 7), S, 0, 2.5, -2.1);
    for (const s of [-1, 1]) k.add(box(0.5, 0.6, 2.2), S, s * 0.6, 1.9, 2).add(new THREE.TorusGeometry(0.52, 0.2, 6, 12, 4.6), 0xb88a50, s * 0.8, 3.7, 1.3, 0, Math.PI / 2, 0.6).add(ball(0.1, 5, 4), DARK, s * 0.4, 3.95, 2.0);
    k.add(ball(0.8, 10, 8), S, 0, 3.7, 1.3).add(ball(0.5, 8, 6), S, 0, 3.4, 2.1, 0, 0, 0, 0.9, 0.8, 1.2).add(box(0.9, 1.4, 0.8), S, 0, 2.9, 1.3);
    return k.build();
  });
}
export function pilonGeo() { // giriş ve çıkış: iki yanda eğik yüzlü pilon, önünde bayrak direkleri, tepede kanatlı güneş
  return once('pilon', () => {
    const k = new Kit(), S = 0xdcb67e;
    for (const s of [-1, 1]) {
      k.add(cyl(7.6, 10, 22, 4), S, s * 17.4, 11, 0, 0, Math.PI / 4, 0, 1, 1, 0.34).add(box(11.6, 1, 4.4), 0xb88a50, s * 17.4, 22.4, 0);
      for (let j = 0; j < 3; j++) k.add(box(1.5, 2.6, 0.2), [LAPIS, RED, TURQ][j], s * (14.4 + j * 2.8), 12, 2.3, -0.06).add(ball(0.75, 8, 6), 0xc8885a, s * (14.4 + j * 2.8), 14.2, 2.2, 0, 0, 0, 1, 1, 0.4).add(cyl(0.12, 0.12, 24, 5), WOOD, s * (12.6 + j * 3.6), 12, 3.4).add(box(1.9, 1, 0.06), [RED, GOLD, LAPIS][j], s * (12.6 + j * 3.6) + 1, 23.4, 3.4);
    }
    k.add(box(17, 2.6, 3), S, 0, 16.6, 0).add(box(17.6, 0.5, 3.4), GOLD, 0, 18.1, 0).add(ball(0.95, 12, 8), 0xe8503a, 0, 16.6, 1.5, 0, 0, 0, 1, 1, 0.5);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.add(box(0.6, 1.4 - i * 0.15, 0.14), [LAPIS, GOLD, TURQ][i % 3], s * (1.3 + i * 0.64), 16.6, 1.6, 0, 0, -s * 0.14);
    return k.build();
  });
}
// ayakta lahit (engel): yüzü +z. Kapağı (lahitKapakGeo) iç kenarından menteşeli: yerel x 0..LAHIT.lid, +x yönünde. İçinde el sallayan sevimli mumya (mumyaGeo)
export const LAHIT = { hw: 0.95, hd: 0.8, lid: 2.1, x: 3.05 };
export function lahitGeo() {
  return once('lahit', () => {
    const k = new Kit();
    k.add(box(2.1, 0.8, 1.9), 0xb88a50, 0, 0.4, 0).add(box(1.9, 6.0, 1.2), 0x6a4a2a, 0, 3.8, -0.2).add(box(1.55, 5.5, 0.3), 0x1c1a2a, 0, 3.8, 0.32).add(ball(0.95, 10, 7), 0x6a4a2a, 0, 6.7, -0.2, 0, 0, 0, 1, 0.8, 0.65);
    for (const s of [-1, 1]) k.add(box(0.2, 6, 0.4), GOLD, s * 0.86, 3.8, 0.4);
    return k.build();
  });
}
export function lahitKapakGeo() {
  return once('lahitKapak', () => {
    const k = new Kit(), L = LAHIT.lid, st = (f, y) => (Math.floor((y + 5) / 0.34) % 2 ? LAPIS : GOLD);
    k.add(box(L, 5.6, 0.3), GOLD, L / 2, 3.8, 0);
    for (const s of [-1, 1]) { const z = s * 0.2; k.add(ball(0.78, 10, 8), st, L / 2, 5.7, z, 0, 0, 0, 1, 1.15, 0.4).add(ball(0.55, 10, 8), 0xe0a868, L / 2, 5.6, z * 1.9, 0, 0, 0, 0.95, 1.1, 0.45).add(box(L - 0.3, 2.9, 0.1), st, L / 2, 3.2, z * 1.1).add(box(1.5, 0.3, 0.2), RED, L / 2, 4.4, z * 1.5, 0, 0, 0.4).add(box(1.5, 0.3, 0.2), RED, L / 2, 4.4, z * 1.5, 0, 0, -0.4); for (const e of [-1, 1]) k.add(ball(0.09, 5, 4), 0x14141a, L / 2 + e * 0.22, 5.7, z * 3); }
    return k.build();
  });
}
export function mumyaGeo() {
  return once('mumya', () => {
    const k = new Kit(), B = 0xf2ead2, D = 0xd6c8a4;
    for (let i = 0; i < 11; i++) k.add(cyl(0.5 - Math.abs(i - 6) * 0.02, 0.5 - Math.abs(i - 6) * 0.02, 0.3, 9), i % 2 ? B : D, 0, 1.5 + i * 0.27, 0, 0, 0, (i % 3 - 1) * 0.07);
    for (let i = 0; i < 4; i++) k.add(cyl(0.46 - Math.abs(i - 1.5) * 0.08, 0.46 - Math.abs(i - 1.5) * 0.08, 0.24, 9), i % 2 ? B : D, 0, 4.7 + i * 0.22, 0, 0, 0, (i % 2 - 0.5) * 0.12);
    k.add(box(0.7, 0.24, 0.1), 0x2a2430, 0, 5.1, 0.42); for (const s of [-1, 1]) k.add(ball(0.13, 7, 5), 0xfff27a, s * 0.18, 5.1, 0.48).add(stick(V(s * 0.4, 4.1, 0.1), V(s * 0.8, 4.4 + (s > 0 ? 0.9 : -0.6), 0.7), 0.15, 6), B).add(ball(0.2, 6, 5), D, s * 0.82, 4.5 + (s > 0 ? 0.9 : -0.7), 0.75);
    k.add(box(0.1, 0.8, 0.05), D, 0.4, 4.6, 0.3, 0, 0, 0.5);
    return k.build();
  });
}
export const PAPSUT = { r: 1.1, h: 7.6 };
export function papSutunGeo(v = 0) { // kırık papirüs sütunu (engel)
  return once('papSutun' + v, () => {
    const k = new Kit(), S = 0xe0bc84, r = rng(v + 31);
    k.add(cyl(1.15, 1.25, 0.8, 12), 0xb88a50, 0, 0.4, 0); for (let i = 0; i < 7; i++) { const a = i * 0.898; k.add(cyl(0.34, 0.36, 5.2, 6), i % 2 ? S : 0xd0a86c, Math.cos(a) * 0.62, 3.4, Math.sin(a) * 0.62); }
    for (const y of [1.6, 4.9]) k.add(cyl(1.06, 1.06, 0.34, 12), [LAPIS, RED, TURQ][(v + (y > 3 ? 1 : 0)) % 3], 0, y, 0);
    if (v % 3 === 2) k.add(cyl(0.6, 1.0, 1, 7), S, 0.1, 6.3, 0, 0.2, 0, 0.2); else k.add(cyl(1.2, 0.85, 1.3, 12), v % 3 ? 0x3a8a5a : 0x3a7ab8, 0, 6.6, 0).add(cyl(1.24, 1.24, 0.24, 12), GOLD, 0, 7.3, 0);
    for (let i = 0; i < 3; i++) k.add(rock(0.3 + r() * 0.2), 0xc8a064, (r() - 0.5) * 2, 0.2, (r() - 0.5) * 2, r(), r(), 0);
    return k.build();
  });
}
export function kizakGeo(v = 0) { // adak kızağı (simit taşır): ekmek sepeti, küpler, renkli sandık
  return once('kizak' + v, () => {
    const k = new Kit(); for (const s of [-1, 1]) k.add(box(0.2, 0.3, 3.6), WOOD_D, s * 0.7, 0.25, 0).add(cyl(0.1, 0.12, 0.8, 5), WOOD_D, s * 0.7, 0.5, -1.95, -0.8, 0, 0);
    k.add(box(1.7, 0.16, 3.2), 0x9a6a3c, 0, 0.5, 0);
    if (v % 3 === 0) { k.add(box(1.4, 1.2, 1.8), LAPIS, 0, 1.2, 0.2).add(box(1.5, 0.2, 1.9), GOLD, 0, 1.9, 0.2).add(box(0.4, 0.5, 0.1), GOLD, 0, 1.3, 1.15).add(ball(0.5, 8, 6), 0xc8a064, 0, 2.2, 0.2, 0, 0, 0, 1.2, 0.7, 1.4); }
    else if (v % 3 === 1) { k.add(cyl(0.85, 0.65, 0.9, 10), 0xc8a064, 0, 1.0, 0.3); for (let i = 0; i < 7; i++) k.add(ball(0.32, 7, 5), i % 2 ? 0xd8944a : 0xe8b060, Math.cos(i * 0.9) * 0.45, 1.6 + (i % 3) * 0.2, 0.3 + Math.sin(i * 0.9) * 0.45, 0, i, 0, 1.4, 0.7, 0.8); k.add(cyl(0.3, 0.2, 1, 8), 0xc8603a, 0, 1.1, -1.1); }
    else for (let i = 0; i < 4; i++) { const x = i % 2 ? 0.42 : -0.42, z = i < 2 ? -0.7 : 0.7; k.add(cyl(0.34, 0.22, 1.1, 9), [0xc8603a, 0x2a8a7a, 0xe0b058, 0x2f6ab0][i], x, 1.1, z).add(cyl(0.22, 0.3, 0.3, 9), [0xc8603a, 0x2a8a7a, 0xe0b058, 0x2f6ab0][i], x, 1.75, z).add(cyl(0.26, 0.26, 0.1, 9), 0xf2e6c8, x, 1.92, z); }
    return k.build();
  });
}

// ---------------- Luksor: Krallar Vadisi ----------------
// İki yanda katmanlı kızıl kaya duvarlar (vadiGeo), aralarında kum yol; duvarda mezar kapıları. Yuvarlanan dev taş (TOP) duvardan duvara seker
export const VADI_HW = 5.6, TOP = { r: 1.65, wall: 3.7, k: 1.52 }; // k: taşın ekrandaki büyütmesi (martı boyunu aşsın); kutu r: martı boyundaki kesit yarıçapı
export function vadiGeo(len = 160) {
  len = Math.round(len);
  return slow('vadi' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 53), C = [0xd89a5c, 0xc8844a, 0xe0ac70, 0xb87440, 0xe8bc84];
    k.add(box(16, 0.1, len), 0xe2bc80, 0, -0.05, zc);
    for (let z = -2; (yield, z > -len); z -= 3) k.add(box(3 + r() * 5, 0.04, 0.4), r() < 0.5 ? 0xf0d09a : 0xcca266, (r() - 0.5) * 8, 0.02, z, 0, (r() - 0.5) * 0.5);
    for (const s of [-1, 1]) for (let z = -4; (yield, z > -len); z -= 8) { let x = VADI_HW + 0.4 + r() * 0.6; for (let j = 0; j < 6; j++) { const h = 2.1 + r() * 1.3, w = 8; k.add(box(w, h, 8.6), C[(j + Math.floor(r() * 2)) % 5], s * (x + w / 2), 1.1 + j * 2.6, z, 0, (r() - 0.5) * 0.09, 0); x += 0.35 + r() * 0.85; } if (r() < 0.5) k.add(rock(0.6 + r() * 0.5), C[3], s * (VADI_HW - 0.1), 0.3, z + 2, r(), r(), 0); }
    for (const s of [-1, 1]) for (let z = s > 0 ? -30 : -70; (yield, z > -len + 10); z -= 80) k.add(box(1.2, 5.4, 4.6), LIME, s * (VADI_HW + 0.6), 2.7, z).add(box(1.3, 3.8, 2.6), 0x241c20, s * (VADI_HW + 0.5), 1.9, z).add(box(1.5, 0.7, 5.2), GOLD, s * (VADI_HW + 0.5), 5.6, z).add(ball(0.5, 8, 6), 0xe8503a, s * (VADI_HW - 0.1), 4.7, z).add(box(0.3, 0.3, 2.8), LAPIS, s * (VADI_HW - 0.1), 4.6, z); // mezar kapısı
    return yield* k.buildSteps();
  });
}
export function tasTopGeo() { // yuvarlanan dev taş: merkezi yerel 0, kabartma çizgileri dönüşü gösterir
  return once('tasTop', () => { const k = new Kit(); k.add(new THREE.IcosahedronGeometry(TOP.r, 2), (f) => [0xb88a58, 0xa87a4a, 0xc89a66][f % 3]); for (let i = 0; i < 3; i++) k.add(new THREE.TorusGeometry(TOP.r + 0.02, 0.1, 4, 22), [GOLD, LAPIS, GOLD][i], 0, 0, 0, i === 1 ? Math.PI / 2 : 0, i === 2 ? Math.PI / 2 : 0, 0); for (const s of [-1, 1]) k.add(cyl(0.6, 0.6, 0.1, 12), RED, s * TOP.r, 0, 0, 0, 0, Math.PI / 2); return k.build(); });
}
export const VADITAS = { r: 1.1, h: 7 };
export function vadiTasGeo(v = 0) { // vadi engeli: 0 kazı iskelesi, 1 denge taşı, 2 kızıl kaya sütunu
  return once('vadiTas' + v, () => {
    const k = new Kit(), r = rng(v + 77), C = [0xd89a5c, 0xc8844a, 0xe0ac70, 0xb87440];
    if (v % 3 === 0) { for (const x of [-0.85, 0.85]) for (const z of [-0.85, 0.85]) k.add(cyl(0.12, 0.14, 7, 6), WOOD, x, 3.5, z); for (const y of [2, 4.4, 6.8]) k.add(box(2.1, 0.16, 2.1), 0xb88a50, 0, y, 0); k.add(stick(V(-0.85, 0, 0.9), V(0.85, 4.4, 0.9), 0.08, 5), WOOD).add(cyl(0.36, 0.26, 0.6, 9), 0xc8603a, 0.3, 7.2, 0).add(box(1.9, 0.9, 0.06), 0xf2ead2, 0, 5.4, 0.95).add(cyl(0.3, 0.3, 0.5, 8), 0x6a5a4a, -0.4, 2.4, 0.3); }
    else if (v % 3 === 1) { let y = 0; for (let i = 0; i < 5; i++) { const s = 1.15 - i * 0.12; k.add(rock(s), C[i % 4], (r() - 0.5) * 0.25, y + s * 0.8, 0, r(), r() * 3, r() * 0.3, 1, 0.9, 1); y += s * 1.5; } }
    else for (let i = 0; i < 5; i++) k.add(cyl(0.8 + r() * 0.3, 0.9 + r() * 0.25, 1.5, 8), C[i % 4], (r() - 0.5) * 0.2, 0.75 + i * 1.45, 0, 0, r(), 0);
    return k.build();
  });
}
export function kazArabaGeo(v = 0) { // kazı vagonu (simit taşır): altın eşyalar
  return once('kazAraba' + v, () => {
    const k = new Kit(); for (const x of [-0.7, 0.7]) for (const z of [-0.9, 0.9]) k.add(cyl(0.34, 0.34, 0.18, 10), 0x4a4a52, x, 0.34, z, 0, 0, Math.PI / 2);
    k.add(cyl(1.15, 0.8, 1.1, 4), [0x6a7078, 0x8a5a34, 0x4a6a8a][v % 3], 0, 1.15, 0, 0, Math.PI / 4, 0, 1, 1, 1.45);
    if (v % 3 === 0) for (let i = 0; i < 12; i++) k.add(cyl(0.22, 0.22, 0.08, 8), GOLD, Math.cos(i * 2.1) * 0.45, 1.75 + (i % 4) * 0.1, Math.sin(i * 2.1) * 0.75, 0.3 * (i % 3), 0, 0.2);
    else if (v % 3 === 1) k.add(cyl(0.3, 0.22, 1.1, 8), GOLD, -0.35, 2.0, 0.4, 0.3).add(ball(0.4, 8, 6), LAPIS, 0.35, 2.0, 0.3).add(box(0.5, 0.7, 0.4), GOLD, 0.1, 2, -0.6, 0.3, 0.5, 0);
    else k.add(rock(0.6), 0xc8844a, -0.2, 1.9, 0.4).add(rock(0.5), 0xe0ac70, 0.3, 1.9, -0.4).add(box(0.1, 1.5, 0.1), WOOD, 0.5, 2.1, 0.3, 0.6, 0, 0.3);
    return k.build();
  });
}
export function vadiGateGeo() { // vadi ağzı: iki yanda oturan dev heykel, üstünde doğal kaya kemeri
  return once('vadiGate', () => {
    const k = new Kit(), r = rng(21), S = 0xd8a468;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) k.add(rock(5), [0xd89a5c, 0xc8844a, 0xb87440][i % 3], s * (17 + i * 4), 4 + (i % 2) * 5, -4, r(), r(), 0, 1, 2, 1);
      k.add(box(5, 7, 5), S, s * 10.4, 3.5, 0).add(box(4.4, 5, 3), S, s * 10.4, 9, -0.6).add(box(1.5, 5.6, 1.5), 0xc8904e, s * 9.3, 3.6, 2.9).add(box(1.5, 5.6, 1.5), 0xc8904e, s * 11.5, 3.6, 2.9).add(box(1.4, 0.8, 4), S, s * 9.2, 7.2, 1.4).add(box(1.4, 0.8, 4), S, s * 11.6, 7.2, 1.4);
      k.add(ball(1.5, 10, 8), 0xe2b47c, s * 10.4, 13, 0.2).add(ball(1.95, 10, 8), (f, y) => (Math.floor((y + 5) / 0.42) % 2 ? LAPIS : GOLD), s * 10.4, 13.4, -0.4, 0, 0, 0, 1, 1.05, 0.85); for (const e of [-1, 1]) k.add(ball(0.2, 6, 4), DARK, s * 10.4 + e * 0.5, 13.2, 1.55);
    }
    for (let i = 0; i < 9; i++) k.add(rock(2.6 + r() * 0.6), [0xd89a5c, 0xc8844a, 0xe0ac70][i % 3], -11 + i * 2.75, 18 + Math.sin(i / 8 * Math.PI) * 2.4, -1 + (r() - 0.5) * 2, r(), r(), 0);
    return k.build();
  });
}

// ---------------- Luksor kısa parçaları: terazi, timsahlı sazlık ----------------
// teraziAyakGeo: ortadaki sütun; teraziKolGeo: yatay kol (ortası 0, uçları ±TERAZI.x); kefeGeo: kol ucundan sarkan kefe, dolu taş yüküyle martı boyunda (asıldığı yer yerel y=0)
export const TERAZI = { x: 2.9, y: 6.4, hang: 3.6, hw: 1.5, hd: 1.2 };
export function teraziAyakGeo() { return once('teraziAyak', () => { const k = new Kit(); k.add(cyl(1.5, 1.9, 1.2, 12), LIME, 0, 0.3, 0).add(cyl(0.9, 1.2, 0.5, 12), GOLD, 0, 1.1, 0).add(cyl(0.3, 0.42, 5.4, 10), LAPIS, 0, 3.8, 0); for (const y of [2.2, 3.8, 5.4]) k.add(cyl(0.48, 0.48, 0.3, 10), GOLD, 0, y, 0); k.add(ball(0.55, 10, 8), GOLD, 0, TERAZI.y + 0.3, 0); return k.build(); }); }
export function teraziKolGeo() { return once('teraziKol', () => { const k = new Kit(); k.add(box(TERAZI.x * 2 + 0.6, 0.3, 0.4), GOLD, 0, 0, 0).add(box(TERAZI.x * 2, 0.14, 0.44), RED, 0, 0.1, 0); for (const s of [-1, 1]) k.add(ball(0.3, 8, 6), LAPIS, s * TERAZI.x, 0, 0); return k.build(); }); }
export function kefeGeo() {
  return once('kefe', () => {
    const k = new Kit(), H = TERAZI.hang; for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; k.add(stick(V(0, 0, 0), V(Math.cos(a) * 1.3, -H, Math.sin(a) * 1.0), 0.04, 4), 0xb89030); }
    k.add(cyl(1.5, 1.1, 0.5, 14), GOLD, 0, -H - 0.1, 0, 0, 0, 0, 1, 1, 0.8).add(cyl(1.56, 1.56, 0.14, 14), 0xf6d860, 0, -H + 0.14, 0, 0, 0, 0, 1, 1, 0.8);
    k.add(box(1.5, 1.1, 1.1), 0xb88a50, 0, -H + 0.75, 0, 0, 0.2, 0).add(box(1.1, 0.8, 0.9), 0xd0a468, 0.1, -H + 1.65, 0, 0, -0.3, 0).add(cyl(0.3, 0.3, 0.3, 10), RED, 0, -H + 0.8, 0.6, Math.PI / 2, 0, 0);
    return k.build();
  });
}
// saz adası: ırmağı ikiye bölen uzun sazlık (z 0 → −SAZ.len), yarı genişliği SAZ.hw
export const SAZ = { len: 46, hw: 0.95 };
export function sazAdaGeo() {
  return slow('sazAda', function* () {
    const k = new Kit(), r = rng(12); for (let z = -1; (yield, z > -SAZ.len); z -= 3) k.add(ball(1, 8, 4), r() < 0.5 ? 0x8a7a4a : 0x7a6a40, 0, 0, z, 0, r(), 0, 1.25, 0.6, 2.2);
    for (let i = 0; (yield, i < 120); i++) { const z = -0.6 - r() * (SAZ.len - 1.2), x = (r() - 0.5) * 1.5, h = 5 + r() * 1.7, c = [0x4a9a42, 0x3a8a3a, 0x6ab04a][Math.floor(r() * 3)]; k.add(cyl(0.05, 0.08, h, 4), c, x, h / 2, z, (r() - 0.5) * 0.1, 0, (r() - 0.5) * 0.12); if (i % 2) for (let j = 0; j < 4; j++) k.add(box(0.75, 0.05, 0.09), 0x8ac05a, x, h, z, 0, j * 0.785, 0.2); else k.add(cyl(0.12, 0.12, 0.7, 6), 0x7a4a2a, x, h - 0.2, z); } // papirüs şemsiyeleri ve sazlar
    for (let i = 0; i < 5; i++) { const z = -5 - i * 9; k.add(cyl(0.75, 0.75, 0.06, 10), 0x3a9a5a, (i % 2 ? 1 : -1) * 1.7, 0.5, z).add(new THREE.ConeGeometry(0.34, 0.5, 6), 0xf28ac0, (i % 2 ? 1 : -1) * 1.7, 0.8, z, Math.PI); } // nilüfer
    return yield* k.buildSteps();
  });
}
// timsah: ağzı açık, burnu yukarı; gövdesi suda. timsahGeo 0 alt gövde ve alt çene, 1 üst çene (menteşe yerel 0, main.js açıp kapar). Yüzü +z (martıya)
export const TIMSAH = { hw: 1.35, hd: 1.7 };
export function timsahGeo(part = 0) {
  return once('timsah' + part, () => {
    const k = new Kit(), G = 0x5a8a3a, D = 0x3f6a2c, Y = 0xe8e0a0;
    if (!part) {
      k.add(ball(1.5, 10, 7), G, 0, 0.6, -2.4, 0, 0, 0, 0.95, 0.75, 2.1); for (let i = 0; i < 6; i++) k.add(new THREE.ConeGeometry(0.28, 0.6, 4), D, 0, 1.75 - Math.abs(i - 2) * 0.12, -4.6 + i * 0.75);
      k.add(box(1.9, 0.6, 3.6), G, 0, 3.4, 0.5, -0.35).add(box(1.6, 0.2, 3.2), 0xe0707a, 0, 3.75, 0.5, -0.35).add(cyl(1.1, 1.5, 4, 8), G, 0, 1.8, -0.9, -0.25);
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.add(new THREE.ConeGeometry(0.15, 0.5, 4), 0xfdfdf0, s * 0.85, 4.15 + i * 0.22, -0.6 + i * 0.62);
      return k.build();
    }
    k.add(box(1.9, 0.6, 3.8), G, 0, 0.3, 1.8).add(box(1.6, 0.1, 3.4), 0xe0707a, 0, -0.03, 1.8).add(box(1.2, 0.3, 0.7), D, 0, 0.65, 3.3);
    for (const s of [-1, 1]) { k.add(ball(0.48, 9, 7), Y, s * 0.6, 0.95, 0.4).add(ball(0.2, 6, 5), 0x14141a, s * 0.62, 1.05, 0.82, 0, 0, 0, 0.6, 1.3, 0.6).add(ball(0.5, 8, 5), D, s * 0.6, 1.15, 0.25, 0, 0, 0, 1, 0.7, 1).add(ball(0.12, 5, 4), 0x2a3a20, s * 0.3, 0.8, 3.5); for (let i = 0; i < 6; i++) k.add(new THREE.ConeGeometry(0.15, 0.5, 4), 0xfdfdf0, s * 0.85, -0.2, 0.6 + i * 0.56, Math.PI); }
    return k.build();
  });
}

// ---------------- Asvan: Abu Simbel ----------------
// Kayaya oyulmuş tapınağın uzun yolu: iki yanda oturan dev heykeller (devGeo) ve kabartmalı kaya duvarı; yerde güneş ışığı şeridi
export const ABU_HW = 6.4;
export function abuGeo(len = 160) {
  len = Math.round(len);
  return once('abu' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 61), INK = [0x8a5434, 0x2f6a8a, 0xb8442e, GOLD];
    k.add(box(40, 0.1, len), 0xd8a868, 0, -0.05, zc).add(box(3.4, 0.05, len), 0xffe2a0, 0, 0.03, zc);
    for (let z = -2.5; z > -len; z -= 5) for (const s of [-1, 1]) k.add(box(3.6, 0.04, 4.7), r() < 0.5 ? 0xe2b678 : 0xcc9c5c, s * 3.7, 0.02, z);
    for (const s of [-1, 1]) {
      k.add(box(0.6, 0.6, len), 0xb07c44, s * 5.9, 0.3, zc);
      for (let z = -8; z > -len; z -= 16) { const c = r() < 0.5 ? 0xc48e54 : 0xd09c60; k.add(box(5, 12 + r() * 3, 15.8), c, s * 15.5, 6, z, 0, 0, s * 0.06); for (let j = 0; j < 7; j++) k.add(box(0.14, 0.5 + r() * 1.1, 0.7), INK[Math.floor(r() * 4)], s * 12.86, 3 + (j % 3) * 2.6, z - 6 + j * 2, 0, 0, s * 0.06); }
    }
    return k.build();
  });
}
export function devGeo(v = 0) { // oturan dev (yan süs): yüzü +x, dizleri yola dönük
  return once('dev' + v, () => {
    const k = new Kit(), S = v % 2 ? 0xdcac6c : 0xd09c5c, D = 0xa87844, st = (f, y) => (Math.floor((y + 6) / 0.5) % 2 ? D : S);
    k.add(box(6.4, 2.4, 6.6), D, 0, 1.2, 0).add(box(3, 6, 5.6), S, -1.6, 5.2, 0).add(box(3, 6.4, 5), S, -0.9, 10.6, 0).add(box(3.6, 1.8, 5.8), S, -0.9, 13, 0);
    for (const z of [-1.4, 1.4]) k.add(box(3.6, 1.9, 1.9), S, 1, 6.8, z).add(box(1.7, 5.2, 1.7), S, 2.1, 4.4, z).add(box(2.2, 0.8, 1.6), S, 2.7, 2.7, z).add(box(2.6, 0.9, 1.1), S, 1.2, 8, z * 1.2);
    k.add(ball(1.75, 12, 9), S, -0.4, 15.7, 0).add(ball(2.25, 12, 8), st, -0.9, 16.1, 0, 0, 0, 0, 0.9, 1.05, 1.05); for (const z of [-1.8, 1.8]) k.add(box(1.4, 3.4, 1), st, -0.5, 14.2, z); k.add(box(0.5, 1.6, 0.8), D, 1.1, 13.9, 0);
    for (const z of [-0.6, 0.6]) k.add(ball(0.2, 6, 4), DARK, 1.2, 16, z); k.add(box(0.14, 0.2, 0.9), 0x8a5434, 1.3, 15, 0);
    if (v % 4 !== 3) k.add(cyl(1.5, 1.15, 2.4, 12), v % 2 ? 0xb8442e : D, -0.7, 18.9, 0).add(cyl(0.4, 0.8, 1.8, 10), LIME, -0.7, 20.8, 0);
    return k.build();
  });
}
export function abuGateGeo() { // giriş ve çıkış: kayaya oyulmuş geniş kapı, üstünde güneş diski ve maymun dizisi
  return once('abuGate', () => {
    const k = new Kit(), S = 0xd09c5c, r = rng(44);
    for (const s of [-1, 1]) { k.add(box(16, 26, 5), S, s * 16.4, 13, 0, 0, 0, s * 0.05).add(box(1.4, 15.4, 5.6), 0xe2b678, s * 8.4, 7.7, 0); for (let i = 0; i < 4; i++) k.add(rock(5), [0xc48e54, 0xb07c44][i % 2], s * (24 + i * 3), 4 + i * 4, -2, r(), r(), 0); }
    k.add(box(24, 9, 5), S, 0, 20.4, 0).add(box(17.6, 1.2, 5.8), 0xe2b678, 0, 15.6, 0).add(cyl(2, 2, 0.6, 18), GOLD, 0, 20.2, 2.6, Math.PI / 2).add(cyl(1.4, 1.4, 0.7, 18), 0xe8503a, 0, 20.2, 2.7, Math.PI / 2);
    for (let i = 0; i < 13; i++) k.add(box(1.1, 1.5, 1), 0xe2b678, -11.4 + i * 1.9, 25.5, 1.8).add(ball(0.55, 7, 5), 0xe2b678, -11.4 + i * 1.9, 26.6, 2);
    return k.build();
  });
}
// yürüyen dev ayak (engel): kırık heykelin ayağı ve baldırı, tepesinde altın bilezik. Boyu kameranın altında. Parmaklar +z (martıya)
export const AYAK = { r: 1.43, k: 1.2, h: 8 }; // r: yan yana iki ayağın arasından geçilemesin (şerit 3); k: modelin yatay büyütmesi
export function ayakGeo(v = 0) {
  return once('ayak' + v, () => {
    const k = new Kit(), S = v % 2 ? 0xe2b678 : 0xd4a264, D = 0xa87844;
    k.add(box(2.2, 1.2, 3.4), S, 0, 0.6, 0.3).add(cyl(0.95, 1.1, 5.8, 10), S, 0, 4, -0.2).add(cyl(1.18, 1.12, 0.8, 12), GOLD, 0, 7.2, -0.2).add(cyl(0.7, 0.95, 0.5, 9), D, 0.08, 7.8, -0.2, 0.1, 0, 0.1).add(cyl(1.2, 1.2, 0.4, 12), LAPIS, 0, 1.9, -0.2);
    for (let i = 0; i < 5; i++) k.add(ball(0.28 + (i ? 0 : 0.08), 7, 5), S, -0.84 + i * 0.42, 0.5, 2.05 - i * 0.06, 0, 0, 0, 0.9, 0.95, 1.1).add(box(0.24, 0.08, 0.2), LIME, -0.84 + i * 0.42, 0.78, 2.15 - i * 0.06);
    for (const y of [3.2, 5.6]) k.add(cyl(1.08, 1.1, 0.12, 10), D, 0, y, -0.2, 0.06);
    return k.build();
  });
}
export const HEYKEL = { r: 1.1, h: 7.3 };
export function abuTasGeo(v = 0) { // Abu Simbel engeli: 0 şahin heykeli, 1 ayakta kral, 2 kartuşlu taş direk
  return once('abuTas' + v, () => {
    const k = new Kit(), S = 0xdcac6c, D = 0xa87844;
    k.add(box(2.15, 1.4, 2.15), D, 0, 0.7, 0);
    if (v % 3 === 0) { k.add(ball(1.1, 10, 8), S, 0, 3.6, -0.1, 0.15, 0, 0, 0.9, 1.75, 0.9).add(ball(0.75, 10, 8), S, 0, 5.8, 0.15).add(new THREE.ConeGeometry(0.22, 0.6, 6), GOLD, 0, 5.65, 0.95, Math.PI / 2 + 0.4).add(cyl(0.7, 0.5, 1, 10), RED, 0, 6.8, 0).add(box(1.5, 2.4, 0.3), D, 0, 2.8, -0.95, 0.2); for (const s of [-1, 1]) k.add(ball(0.17, 7, 5), DARK, s * 0.42, 5.95, 0.68).add(box(0.3, 2.6, 1.2), D, s * 0.85, 3.5, -0.2, 0.15).add(cyl(0.14, 0.14, 0.6, 5), GOLD, s * 0.35, 1.6, 0.5); }
    else if (v % 3 === 1) { k.add(box(1.5, 2.4, 1), LIME, 0, 2.6, 0).add(box(1.7, 2, 1), S, 0, 4.6, 0).add(ball(0.62, 10, 8), S, 0, 6.2, 0.1).add(ball(0.85, 10, 7), (f, y) => (Math.floor((y + 4) / 0.26) % 2 ? LAPIS : GOLD), 0, 6.4, -0.15).add(box(1.3, 0.2, 0.2), GOLD, 0, 4.6, 0.6, 0, 0, 0.6).add(box(1.3, 0.2, 0.2), GOLD, 0, 4.6, 0.6, 0, 0, -0.6).add(box(0.2, 0.7, 0.2), D, 0, 5.4, 0.6); for (const s of [-1, 1]) k.add(box(0.45, 2, 0.6), S, s * 1.0, 4.4, 0.1).add(ball(0.08, 5, 4), DARK, s * 0.22, 6.25, 0.66); }
    else { k.add(cyl(0.85, 1.05, 5.4, 4), S, 0, 4.1, 0, 0, Math.PI / 4); for (let j = 0; j < 4; j++) k.add(new THREE.TorusGeometry(0.34, 0.1, 5, 10), [LAPIS, RED, TURQ, RED][j], 0, 2.3 + j * 1.15, 0.8 - j * 0.035, 0, 0, 0, 1.2, 0.8, 1); k.add(ball(0.7, 10, 8), GOLD, 0, 7.1, 0); }
    return k.build();
  });
}
export function gunesArabaGeo(v = 0) { // güneş arabası (simit taşır): iki tekerlekli, üstünde altın disk yatık
  return once('gunesAraba' + v, () => {
    const k = new Kit(), C = [LAPIS, RED, TURQ][v % 3];
    for (const x of [-0.95, 0.95]) { k.add(new THREE.TorusGeometry(0.62, 0.1, 5, 14), GOLD, x, 0.7, 0.2, 0, Math.PI / 2, 0); for (let i = 0; i < 3; i++) k.add(box(0.08, 1.2, 0.1), GOLD, x, 0.7, 0.2, i * 1.047, 0, 0); }
    k.add(box(1.6, 0.2, 2.2), WOOD, 0, 0.9, 0.1).add(box(1.6, 1.1, 0.16), C, 0, 1.5, -0.95, -0.2).add(box(0.14, 0.8, 1.9), C, 0.78, 1.35, 0).add(box(0.14, 0.8, 1.9), C, -0.78, 1.35, 0).add(box(0.16, 0.14, 2.2), WOOD_D, 0, 0.8, -1.9);
    k.add(cyl(0.95, 0.95, 0.18, 16), GOLD, 0, 1.95, 0.1, 0.12).add(cyl(0.55, 0.55, 0.22, 16), 0xe8503a, 0, 1.98, 0.1, 0.12);
    return k.build();
  });
}

// ---------------- Asvan: Nubya köyü ----------------
// Mavi, sarı, pembe boyalı kubbeli evler (nubEvGeo), kum sokak, duvarlarda üçgen desenler, ipte kurutulan renkli kilimler (nubIpGeo, kameranın üstünde)
export const NUB_HW = 6.6, NUB_W = 12;
export function nubyaGeo(len = 160) {
  len = Math.round(len);
  return once('nubya' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 83);
    k.add(box(18, 0.1, len), 0xe8c896, 0, -0.05, zc);
    for (let z = -1.5; z > -len; z -= 3) k.add(box(2 + r() * 5, 0.03, 0.6), r() < 0.5 ? 0xf4dab0 : 0xd8b47c, (r() - 0.5) * 10, 0.015, z, 0, (r() - 0.5) * 0.6);
    for (const s of [-1, 1]) { k.add(box(0.5, 0.5, len), 0x3a8ad0, s * (NUB_HW - 0.2), 0.2, zc); for (let z = -2; z > -len; z -= 4) k.add(box(0.54, 0.3, 1.8), 0xfdf6e6, s * (NUB_HW - 0.2), 0.4, z); }
    for (let z = -14; z > -len; z -= 28) for (let i = -2; i <= 2; i++) k.add(box(1.2, 0.04, 1.2), [0x3a8ad0, 0xf2b02a, 0xe8607a, 0xf2b02a, 0x3a8ad0][i + 2], i * 1.75, 0.04, z, 0, Math.PI / 4, 0); // boyalı eşkenarlar
    return k.build();
  });
}
export function nubEvGeo(v = 0) { // ev (yan süs): ön yüzü +x
  return once('nubEv' + v, () => {
    const k = new Kit(), r = rng(v * 31 + 7), W = NUB_W, C = [[0x2f86d8, 0xfdf6e6, 0xf2b02a], [0xf2b63a, 0x2f86d8, 0xfdf6e6], [0xf08a9a, 0xfdf6e6, 0x2f86d8], [0xfdf6e6, 0x2f86d8, 0xe8604a], [0x3ab0a8, 0xfdf6e6, 0xf2b02a]][v % 5], H = 6.6 + (v % 3) * 1.3;
    k.add(box(5, H, W - 0.5), C[0], -2.6, H / 2, 0).add(box(5.2, 0.5, W - 0.2), C[1], -2.6, H + 0.1, 0);
    for (let i = 0; i < 9; i++) k.add(new THREE.ConeGeometry(0.42, 0.9, 4), C[i % 2 ? 1 : 2], -0.3, H + 0.7, -W / 2 + 1 + i * 1.25, 0, Math.PI / 4);
    if (v % 2 === 0) k.add(cyl(2.3, 2.3, 1, 14), C[1], -2.8, H + 0.6, 1.4).add(ball(2.35, 14, 9), C[0], -2.8, H + 1.1, 1.4, 0, 0, 0, 1, 1.15, 1).add(ball(0.3, 7, 5), C[2], -2.8, H + 4.1, 1.4);
    else k.add(cyl(2.4, 2.4, 4.6, 14), C[1], -2.6, H + 0.2, 0, 0, 0, Math.PI / 2);
    k.add(box(0.3, 4, 2.2), 0x6a4430, 0, 2, 1.2).add(cyl(1.1, 1.1, 0.3, 12), 0x6a4430, 0, 4, 1.2, 0, 0, Math.PI / 2).add(box(0.2, 4.4, 0.35), C[1], 0.1, 2.2, -0.1).add(box(0.2, 4.4, 0.35), C[1], 0.1, 2.2, 2.5); // kapı
    for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; k.add(new THREE.ConeGeometry(0.3, 0.6, 4), C[2], 0.1, 4.1 + Math.sin(a) * 1.6, 1.2 + Math.cos(a) * 1.6, a + Math.PI / 2, 0, 0); }
    for (const z of [-2.6, -4.6]) k.add(box(0.3, 1.5, 1.1), 0x2a4a6a, 0, 4, z).add(box(0.2, 0.25, 1.5), C[1], 0.1, 4.9, z).add(box(0.2, 0.25, 1.5), C[1], 0.1, 3.1, z);
    for (let i = 0; i < 5; i++) { const z = -5 + i * 0.95; k.add(i % 2 ? cyl(0.28, 0.28, 0.1, 10) : new THREE.ConeGeometry(0.34, 0.6, 3), [C[1], C[2]][Math.floor(r() * 2)], 0.06, 1.6, z, 0, 0, i % 2 ? Math.PI / 2 : 0); }
    k.add(box(1.4, 0.6, 3), C[1], 0.6, 0.3, -3.6).add(cyl(0.4, 0.28, 0.8, 9), 0xc8603a, 0.7, 1, -3.0).add(cyl(0.3, 0.36, 0.9, 9), C[2], 0.7, 1.05, -4.2);
    return k.build();
  });
}
export function nubIpGeo(v = 0) { return once('nubIp' + v, () => { const k = new Kit(), C = [0xe8604a, 0x2f86d8, 0xf2b02a, 0x3ab0a8, 0xf08a9a, 0x8a5ac0]; k.add(box(16, 0.07, 0.07), DARK, 0, 15.6, 0); for (let i = 0; i < 8; i++) { const x = -6.6 + i * 1.9, h = 1.5 + ((i + v) % 3) * 0.35; k.add(box(1.5, h, 0.08), C[(i + v) % 6], x, 15.5 - h / 2, 0).add(box(1.5, 0.2, 0.1), 0xfdf6e6, x, 15.5 - h * 0.35, 0).add(box(1.5, 0.2, 0.1), 0xfdf6e6, x, 15.5 - h * 0.7, 0); } return k.build(); }); }
export function nubGateGeo() { // köy kapısı: mavi kemer, iki yanda kubbeli kule
  return once('nubGate', () => {
    const k = new Kit();
    for (const s of [-1, 1]) { k.add(box(4.6, 15, 4), 0x2f86d8, s * 10.6, 7.5, 0).add(box(5, 0.7, 4.4), 0xfdf6e6, s * 10.6, 15.2, 0).add(ball(2.3, 12, 8), 0xf2b02a, s * 10.6, 16.6, 0, 0, 0, 0, 1, 1.2, 1); for (let i = 0; i < 5; i++) k.add(new THREE.ConeGeometry(0.8, 1.3, 3), [0xfdf6e6, 0xf2b02a][i % 2], s * 10.6, 2.6 + i * 2.5, 2.1); }
    for (let i = 0; i < 13; i++) { const a = i / 12 * Math.PI; k.add(box(1.9, 1.9, 3.6), i % 2 ? 0xfdf6e6 : 0xe8604a, Math.cos(a) * 8.6, 14 + Math.sin(a) * 4.2, 0, 0, 0, a - Math.PI / 2); }
    return k.build();
  });
}
// renkli kapılar: alçak duvarda üç kapı (renkDuvarGeo: sıra), kanadı (renkKapiGeo) aynı renkli halkalı simit alınınca iner
export const RENK = [0x2f86ff, 0xffb81e, 0xff4a7a], RENK_D = [0x1c5cc0, 0xd08c08, 0xc42a58];
export function renkDuvarGeo(a, b, c) {
  return once(`renkDuvar${a}${b}${c}`, () => {
    const k = new Kit(), W = 0xfdf6e6;
    for (const x of [-1.5, 1.5]) k.add(box(0.36, 6.2, 1.4), W, x, 3.1, 0);
    for (const s of [-1, 1]) { k.add(box(4.5, 8, 2), 0x2f86d8, s * 6.85, 4, 0).add(box(4.8, 0.5, 2.4), W, s * 6.85, 8.1, 0); for (let i = 0; i < 3; i++) k.add(new THREE.ConeGeometry(0.6, 1.1, 3), [W, 0xf2b02a, W][i], s * 6.85, 2.4 + i * 1.9, 1.05); }
    k.add(box(9.4, 2.0, 1.8), W, 0, 7.2, 0);
    [a, b, c].forEach((v, i) => { const x = (i - 1) * 3; k.add(box(2.5, 1.6, 0.3), RENK[v], x, 7.2, 0.9); for (let j = 0; j < 3; j++) k.add(new THREE.ConeGeometry(0.36, 0.7, 3), W, x - 0.75 + j * 0.75, 7.15, 1.08); });
    return k.build();
  });
}
export function renkKapiGeo(v = 0) { return once('renkKapi' + v, () => { const k = new Kit(), c = RENK[v], d = RENK_D[v]; k.add(box(2.64, 6.1, 0.5), c, 0, 3.05, 0); for (const x of [-0.66, 0.66]) for (const y of [1.6, 4.4]) k.add(box(1.0, 2.2, 0.12), d, x, y, 0.28).add(cyl(0.3, 0.3, 0.14, 10), 0xfdf6e6, x, y, 0.32, Math.PI / 2); k.add(new THREE.TorusGeometry(0.34, 0.1, 5, 12), GOLD, 0, 3.1, 0.4); return k.build(); }); }
export function renkHalkaGeo(v = 0) { return once('renkHalka' + v, () => { const k = new Kit(); k.add(new THREE.TorusGeometry(1.25, 0.17, 6, 20), RENK[v]); for (let i = 0; i < 6; i++) { const a = i * 1.047; k.add(ball(0.2, 6, 4), 0xffffff, Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0.1); } return k.build(); }); }
export const COMLEK = { r: 1.1, h: 7.2 };
export function comlekGeo(v = 0) { // köy engeli: 0 çömlek kulesi, 1 güvercinlik, 2 sepet yığını
  return once('comlek' + v, () => {
    const k = new Kit(), C = [0xc8603a, 0x2f86d8, 0xf2b02a, 0xe8604a, 0x3ab0a8], r = rng(v + 15);
    if (v % 3 === 0) { let y = 0; for (let i = 0; i < 4; i++) { const s = 1.1 - i * 0.1; k.add(new THREE.LatheGeometry([[0.5, 0], [1.0, 0.5], [1.05, 1.0], [0.6, 1.55], [0.7, 1.8]].map(([x, q]) => new THREE.Vector2(x * s, q)), 12), C[i], 0, y, 0, 0, 0, (r() - 0.5) * 0.06).add(cyl(1.07 * s, 1.07 * s, 0.2, 12), 0xfdf6e6, 0, y + 0.8, 0); y += 1.75; } }
    else if (v % 3 === 1) { k.add(cyl(0.95, 1.15, 5.6, 10), 0xfdf6e6, 0, 2.8, 0).add(ball(0.98, 10, 8), 0x2f86d8, 0, 5.6, 0, 0, 0, 0, 1, 1.5, 1); for (let i = 0; i < 12; i++) { const a = i * 1.047 + (i > 5 ? 0.5 : 0); k.add(cyl(0.16, 0.16, 0.2, 6), DARK, Math.sin(a) * 1.02, 3 + (i > 5 ? 1.3 : 0), Math.cos(a) * 1.02, Math.PI / 2, a, 0); } k.add(cyl(1.18, 1.18, 0.3, 10), 0xf2b02a, 0, 1.4, 0); }
    else for (let i = 0; i < 5; i++) k.add(cyl(1.05 - i * 0.05, 0.85 - i * 0.05, 1.2, 12), i % 2 ? 0xd8a858 : 0xc08a42, (r() - 0.5) * 0.14, 0.6 + i * 1.35, 0).add(cyl(1.08 - i * 0.05, 1.08 - i * 0.05, 0.22, 12), C[i], 0, 1.22 + i * 1.35, 0);
    return k.build();
  });
}
export function esekGeo(v = 0) { // sepetli eşek (simit taşır): burun −z
  return once('esek' + v, () => {
    const k = new Kit(), C = [0x9a928a, 0xb8a894, 0x7a706a][v % 3], D = [0x746e68, 0x8a7e70, 0x5c5450][v % 3], B = [0xe8604a, 0x2f86d8, 0xf2b02a][v % 3];
    k.add(ball(0.75, 10, 7), C, 0, 1.75, 0, 0, 0, 0, 0.85, 0.85, 1.5); for (const x of [-0.36, 0.36]) for (const z of [-0.75, 0.75]) k.add(cyl(0.13, 0.11, 1.3, 6), D, x, 0.65, z);
    k.add(stick(V(0, 1.9, -0.9), V(0, 2.5, -1.5), 0.28, 7), C).add(ball(0.36, 8, 6), C, 0, 2.6, -1.75, 0, 0, 0, 0.85, 0.85, 1.3).add(ball(0.25, 7, 5), 0xf0e8dc, 0, 2.45, -2.15); for (const s of [-1, 1]) k.add(new THREE.ConeGeometry(0.12, 0.7, 5), D, s * 0.2, 3.1, -1.6, 0, 0, -s * 0.25).add(ball(0.07, 5, 4), 0x14141a, s * 0.27, 2.7, -1.95);
    k.add(box(1.5, 0.12, 1.3), B, 0, 2.36, 0); for (const s of [-1, 1]) { k.add(cyl(0.5, 0.38, 0.8, 10), 0xc8944a, s * 0.95, 1.85, 0.05); for (let i = 0; i < 4; i++) k.add(ball(0.2, 6, 5), [0xf2a02a, 0xd8362a, 0x8ac04a][(i + v) % 3], s * 0.95 + Math.cos(i * 1.57) * 0.22, 2.35, 0.05 + Math.sin(i * 1.57) * 0.22); } k.add(stick(V(0, 1.9, 1.0), V(0, 1.1, 1.3), 0.05, 4), D);
    return k.build();
  });
}

// ---------------- Asvan kısa parçaları: baraj, filler ----------------
// baraj: iki yanda sabit kule (barajKuleGeo, +x yanı); sürgü kapaklar (barajKapakGeo: yerel x 0..BARAJ.w) aradaki geçidi (yarı genişlik BARAJ.g) adım adım kaydırır
export const BARAJ = { w: 11, g: 1.55, hd: 0.9 };
export function barajKuleGeo() { return once('barajKule', () => { const k = new Kit(), X = 11.2; k.add(box(6.6, 11, 5), 0xc8c0b0, X, 4.6, 0).add(box(7.2, 0.8, 5.6), 0x8a8278, X, 10.4, 0).add(box(4, 2.6, 3), 0xf6f0e2, X, 12, 0).add(box(4.4, 0.4, 3.4), 0xe8604a, X, 13.5, 0); for (const s of [-1, 1]) { k.add(box(2.6, 1, 0.2), 0x3a5a70, X, 12.2, s * 1.5).add(cyl(0.9, 0.9, 0.4, 14), 0xf2b824, X - 1, 6.4, s * 2.6, Math.PI / 2).add(box(0.2, 1.7, 0.3), 0x8a8278, X - 1, 6.4, s * 2.8, 0, 0, 0.6); for (let i = 0; i < 5; i++) k.add(box(1.3, 0.8, 0.1), i % 2 ? 0x24242c : 0xf2b824, X - 2.6 + i * 1.3, 1.6, s * 2.55); } return k.build(); }); }
export function barajKapakGeo() { return once('barajKapak', () => { const k = new Kit(), W = BARAJ.w; k.add(box(W, 7.4, 1.2), 0x5a7a8a, W / 2, 3.4, 0).add(box(W, 0.5, 1.6), 0x3a5260, W / 2, 7.2, 0).add(box(W, 0.4, 1.5), 0x3a5260, W / 2, 3.6, 0); for (let x = 1.2; x < W; x += 1.9) k.add(box(0.3, 7, 1.5), 0x46626f, x, 3.4, 0); for (let i = 0; i < 4; i++) k.add(box(0.5, 1.0, 1.7), i % 2 ? 0x24242c : 0xf2b824, 0.25, 1.3 + i * 1.5, 0); for (let x = 2.2; x < W; x += 3.8) k.add(cyl(0.4, 0.4, 1.7, 10), 0xe8443a, x, 5.4, 0, Math.PI / 2); return k.build(); }); }
export function filGeo() { // yıkanan fil: şeridin +x yanında, hortumu −x'e (şeride) uzanır, su püskürtür
  return once('fil', () => {
    const k = new Kit(), C = 0x8a94a0, D = 0x6a7480, X = 9.6;
    k.add(ball(2.9, 14, 10), C, X + 1.6, 4, 0, 0, 0, 0, 1.25, 0.95, 0.9).add(ball(1.9, 12, 9), C, X - 1.6, 5.6, 0).add(box(3, 0.3, 3.6), 0xe8443a, X + 1.8, 6.7, 0).add(box(2.4, 0.34, 2.6), GOLD, X + 1.8, 6.74, 0);
    for (const z of [-1.5, 1.5]) { k.add(cyl(0.85, 0.95, 3.4, 9), D, X + 0.2, 1.4, z).add(cyl(0.85, 0.95, 3.4, 9), D, X + 3.4, 1.4, z); k.add(cyl(1.7, 1.5, 0.25, 12), D, X - 1.2, 5.8, z * 1.45, Math.PI / 2, 0, 0.1).add(cyl(1.2, 1.0, 0.28, 12), 0xd8a0a0, X - 1.25, 5.8, z * 1.47, Math.PI / 2, 0, 0.1).add(ball(0.2, 7, 5), 0x14141a, X - 3.2, 6.2, z * 0.5).add(stick(V(X - 3, 4.7, z * 0.5), V(X - 4.4, 4.9, z * 0.6), 0.16, 6), LIME); }
    const P = [[X - 3.2, 5.3], [X - 4.2, 4.6], [X - 4.8, 5.2], [X - 5.0, 6.4], [X - 5.6, 7.1]]; for (let i = 0; i < 4; i++) k.add(stick(V(P[i][0], P[i][1], 0), V(P[i + 1][0], P[i + 1][1], 0), 0.5 - i * 0.07, 8), i % 2 ? C : D).add(ball(0.5 - i * 0.07, 7, 5), C, P[i][0], P[i][1], 0);
    k.add(ball(0.9, 10, 6), GOLD, X - 2.4, 7.2, 0, 0, 0, 0, 0.9, 0.4, 1);
    return k.build();
  });
}
export const FIL_AGIZ = { x: 4.0, y: 7.2 }; // hortumun ucu (+x yanındaki filde)
export const GRANIT = { r: 1.15 };
export function granitGeo(v = 0) { return once('granit' + v, () => { const k = new Kit(), r = rng(v + 91), C = [0xc08a7a, 0xa87468, 0x8a6a64]; k.add(rock(1.5), C[2], 0, 0.6, 0, r(), r(), 0).add(rock(1.3), C[v % 3], 0.05, 2.5, 0, r(), r() * 3, 0, 0.95, 1.2, 0.95).add(rock(1.2), C[(v + 1) % 3], -0.05, 4.4, 0, r(), r() * 3, 0, 0.98, 1.15, 0.98).add(rock(0.8), C[2], 0.05, 6.0, 0, r(), r(), 0); for (let i = 0; i < 4; i++) k.add(box(0.5, 0.1, 0.4), 0x5a9a4a, (r() - 0.5) * 1.2, 1.4 + r() * 0.5, 1 + r() * 0.2, 0.5, r(), 0); return k.build(); }); }

// önceden kurulacak çeşitler (main.js preBuild) ve ilk çizim ısıtması
const R4 = [0, 1, 2, 3], R3 = [0, 1, 2], R6 = [0, 1, 2, 3, 4, 5];
const iskenderJobs = () => [
  () => kutupGeo(160), ...R6.map(v => () => rafGeo(v)), () => kirisGeo(), () => kitapSirtGeo(), ...R3.map(v => () => kitapSayfaGeo(v)), ...R3.map(v => () => amforaGeo(v)), ...R3.map(v => () => kitapArabaGeo(v)), () => kutupGateGeo(),
  steps(() => batikGeo(160)), () => suYuzuGeo(160), ...R3.map(v => () => ahtapotGeo(v)), ...R3.map(v => () => kolGeo(v)), ...R4.map(v => () => batikHeykelGeo(v)), ...R3.map(v => () => denizliGeo(v)), () => batikGateGeo(),
  () => hortumGeo(), () => hortumKopukGeo(), () => limanKuleGeo(), () => zincirGeo(), () => dubaGeo(),
];
const kahireJobs = () => [
  steps(() => carsiGeo(160)), ...R4.map(v => () => dukkanGeo(v)), ...R3.map(v => () => golgelikGeo(v)), () => carsiGateGeo(), ...R3.map(v => () => ucanHaliGeo(v)), () => kupGeo(), () => altinHalkaGeo(), ...R3.map(v => () => tezgahGeo(v)),
  () => colGeo(160), ...R3.map(v => () => piramitGeo(v)), () => sfenksGeo(), ...R3.map(v => () => bilmeceLevhaGeo(v)), ...[[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(p => () => bilmeceDuvarGeo(...p)), ...R3.map(v => () => perdeGeo(v)), () => kapiTasGeo(), ...R3.map(v => () => colTasGeo(v)), ...R3.map(v => () => deveGeo(v)),
  ...[0, 1].flatMap(v => [() => kediGeo(v), () => patiGeo(v)]), () => dikiliGeo(), ...R3.map(v => () => sahinGeo(v)),
];
const luksorJobs = () => [
  () => karnakGeo(160), ...R4.map(v => () => karSutunGeo(v)), () => karKirisGeo(), () => kocGeo(), () => pilonGeo(), () => lahitGeo(), () => lahitKapakGeo(), () => mumyaGeo(), ...R3.map(v => () => papSutunGeo(v)), ...R3.map(v => () => kizakGeo(v)),
  steps(() => vadiGeo(160)), () => tasTopGeo(), ...R3.map(v => () => vadiTasGeo(v)), ...R3.map(v => () => kazArabaGeo(v)), () => vadiGateGeo(),
  () => teraziAyakGeo(), () => teraziKolGeo(), () => kefeGeo(), steps(() => sazAdaGeo()), () => timsahGeo(0), () => timsahGeo(1),
];
const asvanJobs = () => [
  () => abuGeo(160), ...R4.map(v => () => devGeo(v)), () => abuGateGeo(), () => ayakGeo(0), () => ayakGeo(1), ...R3.map(v => () => abuTasGeo(v)), ...R3.map(v => () => gunesArabaGeo(v)),
  () => nubyaGeo(160), ...[0, 1, 2, 3, 4].map(v => () => nubEvGeo(v)), ...R3.map(v => () => nubIpGeo(v)), () => nubGateGeo(), ...[[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(p => () => renkDuvarGeo(...p)), ...R3.flatMap(v => [() => renkKapiGeo(v), () => renkHalkaGeo(v), () => comlekGeo(v), () => esekGeo(v), () => granitGeo(v)]),
  () => barajKuleGeo(), () => barajKapakGeo(), () => filGeo(),
];
const JOBS = { iskenderiye: iskenderJobs, kahire: kahireJobs, luksor: luksorJobs, asvan: asvanJobs };
export const egyptJobs = (id) => (JOBS[id] || iskenderJobs)();
export const egyptWarm = (vcMat, id) => egyptJobs(id).map(j => new THREE.Mesh(j(), vcMat));
