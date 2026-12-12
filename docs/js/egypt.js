import * as THREE from 'three';
import { Kit } from './util.js';
import { stick, mixHex } from './models.js';

// ---------------- Mısır modelleri (uzun yolculuklar ve kısa parçalar) ----------------
// italy.js ile aynı kurallar: hepsi önbellekli (aynı çeşit aynı geometri), rastgelelik çeşidin kendi tohumundan, malzeme vcMat.
// Yönler: araçların burnu -z'de (martıyla aynı yöne gider), yerel y=0 zemin. Uzun parçalar z=0'dan -len'e uzanır.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rng = (seed) => { let s = (seed * 2654435761 + 1013904223) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const cache = new Map();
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
  return once('batik' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 17), CO = [0xff7a6a, 0xffb050, 0xd86ad0, 0x5ae0c0, 0xffe070];
    k.add(box(52, 0.1, len), 0x9cc4b4, 0, -0.05, zc);
    for (let z = -1.5; z > -len; z -= 2.6) k.add(box(5 + r() * 7, 0.04, 0.4), r() < 0.5 ? 0xbfe0cc : 0x7eaea4, (r() - 0.5) * 22, 0.02, z, 0, (r() - 0.5) * 0.3); // kum dalgaları
    for (const s of [-1, 1]) {
      k.add(box(0.5, BAT_TOP + 4, len, 1, 5, 1), (f, y) => mixHex(0x0c3a6a, 0x2f9ac8, Math.max(0, Math.min(1, (y + 11) / 22))), s * 26, BAT_TOP / 2, zc);
      for (let z = -4; z > -len; z -= 6 + r() * 5) {
        const x = s * (10 + r() * 9), h = 1.4 + r() * 3.2;
        k.add(rock(h), r() < 0.5 ? 0x6a90a8 : 0x547c98, x, h * 0.25, z, r(), r() * 3, 0, 1.2, 0.9, 1);
        for (let i = 0; i < 4; i++) { const a = r() * 6.28, c = CO[Math.floor(r() * 5)], cx = x + Math.cos(a) * h * 0.8, cz = z + Math.sin(a) * h * 0.8; if (r() < 0.5) k.add(cyl(0.12, 0.2, 1.6, 5), c, cx, h * 0.7, cz, 0, 0, 0.3).add(cyl(0.08, 0.14, 1.1, 5), c, cx + 0.3, h * 0.7 + 0.5, cz, 0, 0, -0.7).add(ball(0.18, 5, 4), c, cx - 0.2, h * 0.7 + 0.9, cz); else k.add(ball(0.6, 7, 5), c, cx, h * 0.5, cz, 0, 0, 0, 1, 0.7, 1); }
      }
      for (let z = -9; z > -len; z -= 8 + r() * 6) { const x = s * (8.4 + r() * 3), n = 3 + Math.floor(r() * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) k.add(box(0.28, 1.35, 0.1), j % 2 ? 0x3aa060 : 0x2a8a50, x + i * 0.5 + Math.sin(j * 1.3 + i) * 0.22, 0.6 + j * 1.25, z + i * 0.3, 0, i, Math.cos(j * 1.3 + i) * 0.2); } // yosun
      for (let z = -22; z > -len; z -= 46) { const x = s * 13.5, h = 7 + r() * 4; k.add(cyl(1.1, 1.3, h, 10), 0xb8b48c, x, h / 2, z, 0, 0, s * 0.08).add(cyl(1.8, 1.1, 1.2, 10), 0xa8a47c, x - s * 0.5, h + 0.4, z, 0, 0, s * 0.08).add(cyl(1.1, 1.2, 5, 10), 0xa8a884, x - s * 2, 1.1, z - 7, Math.PI / 2, 0.5, 0); } // batık sütunlar
    }
    return k.build();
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

// önceden kurulacak çeşitler (main.js preBuild) ve ilk çizim ısıtması
const R4 = [0, 1, 2, 3], R3 = [0, 1, 2], R6 = [0, 1, 2, 3, 4, 5];
const iskenderJobs = () => [
  () => kutupGeo(160), ...R6.map(v => () => rafGeo(v)), () => kirisGeo(), () => kitapSirtGeo(), ...R3.map(v => () => kitapSayfaGeo(v)), ...R3.map(v => () => amforaGeo(v)), ...R3.map(v => () => kitapArabaGeo(v)), () => kutupGateGeo(),
  () => batikGeo(160), () => suYuzuGeo(160), ...R3.map(v => () => ahtapotGeo(v)), ...R3.map(v => () => kolGeo(v)), ...R4.map(v => () => batikHeykelGeo(v)), ...R3.map(v => () => denizliGeo(v)), () => batikGateGeo(),
  () => hortumGeo(), () => hortumKopukGeo(), () => limanKuleGeo(), () => zincirGeo(), () => dubaGeo(),
];
const JOBS = { iskenderiye: iskenderJobs };
export const egyptJobs = (id) => (JOBS[id] || iskenderJobs)();
export const egyptWarm = (vcMat, id) => egyptJobs(id).map(j => new THREE.Mesh(j(), vcMat));
