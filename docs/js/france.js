import * as THREE from 'three';
import { Kit } from './util.js';

// ---------------- Fransa modelleri (uzun yolculuklar ve kısa parçalar) ----------------
// usa.js ile aynı kurallar: hepsi önbellekli, rastgelelik çeşidin kendi tohumundan, malzeme vcMat.
// Yönler: araçların burnu -z'de, yerel y=0 zemin. Uzun parçalar z=0'dan -len'e uzanır.
// Şeridi kesen her şey ya yerel 8,4'ün altında ya 12,5'in üstünde: kamera aradan geçer.
const rng = (seed) => { let s = (seed * 2654435761 + 1013904223) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const cache = new Map();
const once = (key, build) => { if (!cache.has(key)) cache.set(key, build()); return cache.get(key); };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), tor = (R, r, a = 6, b = 16, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, a, b, arc);
const KREM = 0xf2e4c8, TAS = 0xdccaa8, CATI = 0x5a6a80, MAVI = 0x2a4fa0, KIR = 0xe2453a, BEYAZ = 0xfbf6ea, ALTIN = 0xffc23a, KOYU = 0x2a2a34, YES = 0x2f7a4a, PEMBE = 0xf48ab0, BAGET = 0xd89a4a, SIMIT = 0xc8793a, DEMIR = 0x8a6a50;
export const BOYA_C = [0xf0506a, 0xffb02e, 0x2ab8a8, 0x7a5ad8];

// ---------------- Paris: ressamlar yokuşu ----------------
export const FR_HW = 6.6, RES_W = 14;
export function resYolGeo(len = 160) { // arnavut kaldırımı, boya lekeleri, taş kaldırım
  len = Math.round(len);
  return once('resYol' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 11); k.add(box(13.2, 0.1, len), 0xa8a0a0, 0, -0.06, zc);
    for (let z = -0.8; z > -len; z -= 1.7) for (let i = 0; i < 6; i++) if (r() < 0.6) k.add(box(1.5, 0.02, 0.7), [0xb8b0ae, 0x9a9294, 0xc4bcb6][Math.floor(r() * 3)], -4.4 + i * 1.76 + (Math.round(z / 1.7) % 2) * 0.5, 0.005, z);
    for (const s of [-1, 1]) k.add(box(1.4, 0.34, len), 0xd8d0c0, s * 6.3, 0.1, zc).add(box(0.2, 0.36, len), BEYAZ, s * 5.6, 0.1, zc);
    for (let z = -5; z > -len + 3; z -= 8) { const s = r() < 0.5 ? -1 : 1, x = s * (4.6 + r() * 0.5), c = BOYA_C[Math.floor(r() * 4)]; k.add(cyl(0.6, 0.6, 0.03, 12), c, x, 0.04, z); for (let j = 0; j < 4; j++) k.add(cyl(0.16, 0.16, 0.03, 7), c, x + Math.cos(j * 1.7) * 0.85, 0.04, z + Math.sin(j * 1.7) * 0.85); }
    return k.build();
  });
}
export function parisEvGeo(v = 0) { // yan: krem taş apartman, demir balkon, arduvaz çatı; altında kafe, çiçekçi veya galeri (ön yüzü +x)
  return once('parisEv' + v, () => {
    const k = new Kit(), W = RES_W - 0.3, C = [KREM, 0xf6dcc4, 0xeae0d0, 0xf4e8d4][v % 4], A = [KIR, MAVI, YES, 0xe88a3a][v % 4], r = rng(v + 41); k.add(box(7, 13, W), C, -4.4, 6.5, 0).add(box(6, 3.2, W), CATI, -4.6, 14.4, 0).add(box(7.5, 0.5, W + 0.2), TAS, -4.3, 13, 0).add(box(7.3, 0.4, W + 0.1), TAS, -4.4, 4.3, 0);
    for (let i = 0; i < 4; i++) { const z = -5.1 + i * 3.4; for (const y of [6.6, 10.4]) { k.add(box(0.12, 2.3, 1.2), 0x4a6a8a, -0.88, y, z).add(box(0.16, 2.6, 0.2), BEYAZ, -0.86, y, z - 0.75).add(box(0.16, 2.6, 0.2), BEYAZ, -0.86, y, z + 0.75).add(box(0.7, 0.12, 2.2), TAS, -0.56, y - 1.3, z).add(box(0.06, 0.1, 2.2), KOYU, -0.24, y - 0.4, z); for (let j = 0; j < 6; j++) k.add(box(0.05, 0.85, 0.06), KOYU, -0.24, y - 0.82, z - 1 + j * 0.4); if ((i + v + (y > 8 ? 1 : 0)) % 2) for (let j = 0; j < 4; j++) k.add(ball(0.2, 6, 5), j % 2 ? PEMBE : KIR, -0.4, y - 1, z - 0.7 + j * 0.46); }
      k.add(box(1.4, 1.9, 1.4), BEYAZ, -1.7, 14.4, z).add(box(0.1, 1.2, 0.9), 0xffe6a8, -0.96, 14.4, z).add(cone(1.1, 0.8, 4), CATI, -1.7, 15.7, z, 0, Math.PI / 4); } for (let i = 0; i < 3; i++) k.add(box(0.8, 2, 1.4), 0xb8684a, -5, 16.8, -4.5 + i * 4.5).add(cyl(0.2, 0.2, 0.7, 6), 0x9a5238, -5, 18.1, -4.5 + i * 4.5);
    k.add(box(0.2, 3, W - 1), 0x3a2a24, -0.9, 2, 0).add(box(0.1, 2.2, W - 2.4), 0xffe2a0, -0.78, 2, 0); for (let i = 0; i < 8; i++) k.add(box(2, 0.16, (W - 0.8) / 8), i % 2 ? BEYAZ : A, 0.1, 3.7, -(W - 0.8) / 2 + (i + 0.5) * (W - 0.8) / 8, 0, 0, -0.3);
    if (v % 2) for (const z of [-4, 0, 4]) { k.add(cyl(0.7, 0.7, 0.1, 12), BEYAZ, 0.7, 1.35, z).add(cyl(0.08, 0.08, 1.2, 6), KOYU, 0.7, 0.75, z).add(tor(0.22, 0.09, 5, 10), SIMIT, 0.7, 1.46, z, Math.PI / 2); for (const s of [-1, 1]) k.add(cyl(0.34, 0.4, 0.9, 8), [MAVI, PEMBE, YES][(v + z + 8) % 3], 0.6, 1.1, z + s * 1.2).add(ball(0.3, 7, 5), 0xe0aa80, 0.6, 1.85, z + s * 1.2).add(cyl(0.36, 0.3, 0.14, 9), s > 0 ? KIR : KOYU, 0.56, 2.1, z + s * 1.2); }
    else for (let i = 0; i < 4; i++) { const z = -4.8 + i * 3.2; k.add(box(0.1, 1.9, 1.5), BEYAZ, 0.6, 1.6, z, 0, 0, 0.2).add(box(0.06, 1.5, 1.1), BOYA_C[(i + v) % 4], 0.68, 1.6, z, 0, 0, 0.2).add(ball(0.3, 7, 5), BOYA_C[(i + v + 2) % 4], 0.74, 1.7, z, 0, 0, 0, 0.3, 1, 1).add(box(0.1, 2.2, 0.1), 0x8a6440, 0.3, 1, z + 0.5, 0, 0, 0.3); }
    return k.build();
  });
}
export function resGateGeo() { // kapı: kırmızı yel değirmeni, kanatları kameranın üstünde
  return once('resGate', () => {
    const k = new Kit(); for (const s of [-1, 1]) { k.add(cyl(2, 2.5, 13, 10), KIR, s * 9, 6.5, 0).add(cone(2.5, 3, 10), CATI, s * 9, 14.5, 0); for (const y of [4, 8]) k.add(box(1.1, 1.7, 0.2), 0xffe2a0, s * 9, y, 2.35 - y * 0.03); k.add(cyl(2.3, 2.3, 0.4, 10), ALTIN, s * 9, 11, 0); }
    k.add(box(16, 2.4, 2), KIR, 0, 14.4, 0).add(box(14, 1.5, 0.3), BEYAZ, 0, 14.4, 1.05); for (let i = -2; i <= 2; i++) k.add(i ? ball(0.5, 9, 7) : tor(0.5, 0.2, 6, 14), i ? BOYA_C[i + 2 & 3] : SIMIT, i * 2.4, 14.4, 1.3, 0, 0, 0, 1, 1, i ? 0.4 : 1);
    k.add(cyl(1.6, 2, 5, 9), KIR, 0, 18, 0).add(cone(2.2, 2.4, 9), CATI, 0, 21.6, 0).add(ball(0.6, 8, 6), ALTIN, 0, 19, 2); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.6; k.add(box(0.3, 6, 0.2), 0x6a3a2a, Math.cos(a) * 3, 19 + Math.sin(a) * 3, 2, 0, 0, a - Math.PI / 2).add(box(1.4, 4.4, 0.12), BEYAZ, Math.cos(a) * 3.6 - Math.sin(a) * 0.6, 19 + Math.sin(a) * 3.6 + Math.cos(a) * 0.6, 2, 0, 0, a - Math.PI / 2); } return k.build();
  });
}
export function izGeo(dx = 0, c = 0) { // yere sürülen boya izi: z=0'dan -1'e (boyu ölçekle verilir), x 0'dan dx'e yumuşak kayar
  return once(`iz${dx}:${c}`, () => { const k = new Kit(), N = 14, S = u => dx * u * u * (3 - 2 * u); for (let i = 0; i < N; i++) { const x0 = S(i / N), x1 = S((i + 1) / N); k.add(box(2.5 + Math.sin(i * 2.1) * 0.16, 0.05, 1 / N + 0.012), BOYA_C[c], (x0 + x1) / 2, 0.06, -(i + 0.5) / N).add(box(0.5, 0.06, 1 / N + 0.012), BEYAZ, (x0 + x1) / 2 - 0.6, 0.065, -(i + 0.5) / N); } return k.build(); });
}
export function fircaGeo(c = 0) { // yolu boyayan dev fırça (ucu yerde, sapı ileri yatık)
  return once('firca' + c, () => { const k = new Kit(); k.add(cyl(0.42, 0.3, 5.4, 10), 0xe8a03a, 0, 4.9, -1.9, -0.5).add(ball(0.42, 8, 6), KIR, 0, 7.3, -3.2).add(cyl(0.62, 0.62, 1.2, 12), 0xd0d6de, 0, 2.2, -0.45, -0.5).add(cone(0.95, 2.2, 12), BOYA_C[c], 0, 0.95, 0.2, Math.PI - 0.5, 0, 0, 1.2, 1, 0.7).add(ball(0.9, 10, 6), BOYA_C[c], 0, 0.3, 0.5, 0, 0, 0, 1.3, 0.4, 1); return k.build(); });
}
export const TUVAL = { r: 1.43, hd: 0.9, h: 7.4 };
export function tuvalGeo(v = 0) { // dev ressam sehpası ve tablosu (engel; resim +z'de)
  return once('tuval' + v, () => {
    const k = new Kit(), O = 0xb07a44; for (const s of [-1, 1]) k.add(box(0.22, 7.4, 0.22), O, s * 0.8, 3.6, 0, -0.06, 0, -s * 0.1); k.add(box(0.2, 6.8, 0.2), O, 0, 3.3, -0.9, 0.2).add(box(2.8, 0.24, 0.6), O, 0, 2, 0.3).add(box(2.8, 4, 0.2), ALTIN, 0, 4.2, 0.24, -0.06).add(box(2.4, 3.6, 0.1), [0xaee0f4, 0x2a3a7a, 0xf6ecd0][v % 3], 0, 4.2, 0.36, -0.06);
    if (v % 3 === 0) k.add(box(2.4, 1.1, 0.04), 0x2a8ab8, 0, 2.95, 0.46, -0.06).add(ball(0.42, 10, 7), ALTIN, 0.6, 5.3, 0.4, 0, 0, 0, 1, 1, 0.3).add(cone(0.6, 1.6, 3), BEYAZ, -0.3, 4, 0.44, 0, 0, 0, 1, 1, 0.1).add(box(1.2, 0.2, 0.06), KIR, -0.3, 3.1, 0.48);
    else if (v % 3 === 1) { for (let i = 0; i < 5; i++) k.add(tor(0.3, 0.07, 5, 12), i % 2 ? 0x8ac0f0 : ALTIN, -0.7 + (i % 3) * 0.7, 5.3 - Math.floor(i / 3) * 0.9, 0.42, 0, 0, 0, 1, 1, 0.4); k.add(cone(0.3, 2.2, 6), YES, -0.8, 3.5, 0.48, 0, 0, 0, 1, 1, 0.2).add(box(2.4, 0.5, 0.04), 0x2a6a4a, 0, 2.65, 0.48, -0.06); }
    else { k.add(tor(0.75, 0.3, 8, 20), SIMIT, 0, 4.3, 0.46, 0, 0, 0, 1, 1, 0.4); for (let i = 0; i < 8; i++) k.add(ball(0.07, 5, 4), BEYAZ, Math.cos(i * 0.785) * 0.75, 4.3 + Math.sin(i * 0.785) * 0.75, 0.6); } return k.build();
  });
}
export const KAVANOZ = { r: 1.2, h: 7 };
export function kavanozGeo(v = 0) { // boya kavanozu, içinde fırçalar ve kalemler (engel)
  return once('kavanoz' + v, () => { const k = new Kit(), c = BOYA_C[v % 4]; k.add(cyl(1.15, 1.05, 3.6, 16), 0xd8ecf2, 0, 1.8, 0).add(cyl(1.18, 1.1, 1.6, 16), c, 0, 1.3, 0).add(tor(1.15, 0.14, 6, 18), BEYAZ, 0, 3.6, 0, Math.PI / 2); for (let i = 0; i < 5; i++) { const a = i * 1.257, x = Math.cos(a) * 0.5, z = Math.sin(a) * 0.5, t = 0.12; k.add(cyl(0.16, 0.16, 3.2, 7), [0xe8a03a, KIR, MAVI, YES, 0xb07a44][i], x * 1.3, 4.5, z * 1.3, z * t, 0, -x * t); i % 2 ? k.add(cone(0.18, 0.6, 7), [0xf0d0a0, KOYU][i > 2 ? 1 : 0], x * 1.45, 6.4, z * 1.45) : k.add(ball(0.32, 8, 6), BOYA_C[(i + v) % 4], x * 1.45, 6.5, z * 1.45, 0, 0, 0, 0.8, 1.5, 0.8); } for (let i = 0; i < 3; i++) k.add(ball(0.2, 6, 5), c, Math.cos(i * 2) * 1.14, 2.6 - i * 0.3, Math.sin(i * 2) * 1.14, 0, 0, 0, 0.6, 2, 0.6); return k.build(); });
}
export function kruvasanGeo(v = 0) { // kruvasan arabası (simit taşır)
  return once('kruvasan' + v, () => { const k = new Kit(), A = [MAVI, KIR, YES][v % 3]; k.add(box(1.9, 0.9, 3.2), A, 0, 0.95, 0).add(box(2, 0.14, 3.3), BEYAZ, 0, 1.45, 0); for (const s of [-1, 1]) for (const z of [-1, 1]) k.add(cyl(0.46, 0.46, 0.2, 12), KOYU, s * 0.98, 0.46, z, 0, 0, Math.PI / 2).add(cyl(0.2, 0.2, 0.24, 8), ALTIN, s * 0.98, 0.46, z, 0, 0, Math.PI / 2); for (const z of [-0.9, 0.1, 1]) for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.5; k.add(ball(0.34 - Math.abs(i - 2) * 0.07, 8, 6), i % 2 ? 0xe0a050 : 0xc8843a, Math.sin(a) * 0.75, 1.8, z - Math.cos(a) * 0.5 + 0.5, 0, 0, 0, 0.8, 1, 1); } return k.build(); });
}

// ---------------- Paris: bisiklet yarışı ----------------
export function yarYolGeo(len = 160) { // geniş bulvar: asfalt, kesik çizgi, mavi beyaz kırmızı kenarlar
  len = Math.round(len);
  return once('yarYol' + len, () => { const k = new Kit(), zc = -len / 2; k.add(box(13.2, 0.1, len), 0x74788a, 0, -0.06, zc); for (const x of [-1.5, 1.5]) for (let z = -2.5; z > -len; z -= 6) k.add(box(0.2, 0.03, 3), BEYAZ, x, 0.02, z); for (const s of [-1, 1]) { k.add(box(1.3, 0.3, len), 0xe0d8c8, s * 6.3, 0.1, zc); [MAVI, BEYAZ, KIR].forEach((c, i) => k.add(box(0.3, 0.05, len), c, s * (4.7 + i * 0.3), 0.02, zc)); } for (let z = -20; z > -len + 4; z -= 40) for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) k.add(box(0.75, 0.03, 0.75), (i + j) % 2 ? KOYU : BEYAZ, -4.1 + i * 0.75, 0.025, z - j * 0.75); return k.build(); });
}
export function cinarGeo(v = 0) { // yan: budanmış çınarlar, seyirciler, yarış bariyeri, flamalar (ön yüzü +x)
  return once('cinar' + v, () => {
    const k = new Kit(), r = rng(v * 5 + 2), G = [0x5aa850, 0x6ab858, 0x4a9a48]; k.add(box(9, 0.24, 14), 0xe4d8bc, -3.6, 0, 0); for (const z of [-3.5, 3.5]) { k.add(cyl(0.4, 0.55, 6, 8), 0x9a8468, -1.6, 3, z).add(box(4.2, 4.6, 5), G[v % 3], -1.8, 8.2, z).add(box(3.6, 1.2, 4.4), G[(v + 1) % 3], -1.8, 11, z); for (let i = 0; i < 6; i++) k.add(ball(0.9, 7, 5), G[i % 3], -1.8 + (r() - 0.5) * 3.4, 6.4 + r() * 4, z + (r() - 0.5) * 4.6); }
    k.add(box(0.14, 1.1, 13.6), BEYAZ, 1.1, 0.75, 0); for (let i = 0; i < 7; i++) k.add(box(0.18, 0.7, 1.6), [MAVI, ALTIN, KIR][(i + v) % 3], 1.14, 0.8, -5.9 + i * 1.96); for (let i = 0; i < 8; i++) { const z = -6 + i * 1.7 + r() * 0.5, c = [KIR, MAVI, ALTIN, PEMBE, YES][Math.floor(r() * 5)], x = 0.2 - r() * 0.7; k.add(cyl(0.36, 0.42, 1.4, 8), c, x, 0.9, z).add(ball(0.32, 7, 5), [0xe0aa80, 0x8a5a3a, 0xf0c8a0][i % 3], x, 1.95, z); i % 2 ? k.add(box(0.16, 1, 0.16), c, x, 2.1, z + 0.4, 0.2).add(box(0.05, 0.6, 0.9), [MAVI, KIR][(i >> 1) % 2], x, 2.9, z + 0.7) : k.add(cyl(0.4, 0.34, 0.16, 9), KOYU, x, 2.2, z); }
    if (v === 2) k.add(box(4, 9, 10), KREM, -6.6, 4.5, 0).add(box(3.6, 2, 10), CATI, -6.6, 10, 0); return k.build();
  });
}
export const flamaGeo = (v = 0) => once('flama' + v, () => { const k = new Kit(); k.add(box(20, 0.08, 0.08), KOYU, 0, 16.6, 0); for (let i = 0; i < 15; i++) k.add(cone(0.6, 1.5, 3), [MAVI, BEYAZ, KIR, v ? ALTIN : BEYAZ][i % (v ? 4 : 3)], -9.1 + i * 1.3, 15.8, 0, Math.PI, 0, 0, 1, 1, 0.14); return k.build(); });
export function takGateGeo() { // kapı: zafer takı (kemerin altı kameranın üstünde)
  return once('takGate', () => {
    const k = new Kit(); for (const s of [-1, 1]) { k.add(box(5, 14, 5), TAS, s * 9.4, 7, 0).add(box(5.6, 1.2, 5.6), KREM, s * 9.4, 0.6, 0).add(box(5.5, 0.7, 5.5), KREM, s * 9.4, 10.6, 0).add(box(3, 5, 0.3), KREM, s * 9.4, 5, 2.55).add(ball(0.8, 8, 6), BEYAZ, s * 9.4, 6, 2.8).add(cyl(0.7, 1, 3, 8), BEYAZ, s * 9.4, 4, 2.8).add(cone(0.4, 2.2, 5), BEYAZ, s * 9.4 + 1, 6.4, 2.8, 0, 0, -0.5); for (let i = 1; i < 5; i++) { const a = i / 5 * Math.PI / 2; k.add(box(1.6, 1.6, 5), KREM, s * Math.cos(a) * 7.2, 12.8 + Math.sin(a) * 1.4, 0, 0, 0, s * a); } }
    k.add(box(24, 4.2, 5.2), TAS, 0, 16.4, 0).add(box(25, 0.8, 6), KREM, 0, 18.8, 0).add(box(22, 1.8, 4.6), TAS, 0, 20, 0).add(box(22.6, 0.5, 5.2), KREM, 0, 21.1, 0).add(tor(1.2, 0.48, 8, 18), SIMIT, 0, 16.4, 2.9); for (const x of [-8, -5.4, -2.8, 2.8, 5.4, 8]) k.add(box(1.6, 2, 0.3), KREM, x, 16.4, 2.65).add(ball(0.5, 8, 6), BEYAZ, x, 16.5, 2.8, 0, 0, 0, 1, 1.2, 0.5); [MAVI, BEYAZ, KIR].forEach((c, i) => k.add(box(1.1, 4.6, 0.1), c, -1.1 + i * 1.1, 23.4, 0)); return k.build();
  });
}
export const BISIKLET = { r: 1.43, hd: 2.2 };
export function bisikletGeo(v = 0) { // dev bisikletli, arkasından görünür (burnu -z'de)
  return once('bisiklet' + v, () => {
    const k = new Kit(), A = [ALTIN, KIR, 0x2a8ad0, YES][v % 4], T = [0xe0aa80, 0x9a6440, 0xf0c8a0][v % 3]; for (const z of [-1.7, 1.7]) { k.add(tor(1.15, 0.16, 7, 22), KOYU, 0, 1.3, z, 0, Math.PI / 2).add(cyl(0.2, 0.2, 0.36, 8), 0xd0d6de, 0, 1.3, z, 0, 0, Math.PI / 2); for (let i = 0; i < 6; i++) k.add(box(0.05, 2.1, 0.05), 0xd0d6de, 0, 1.3, z, i * 0.52); }
    k.add(box(0.2, 0.2, 2.4), A, 0, 2.6, 0.1).add(box(0.2, 2, 0.2), A, 0, 1.9, 0.75, -0.3).add(box(0.2, 2.2, 0.2), A, 0, 2, -0.6, 0.7).add(box(0.2, 1.7, 0.2), A, 0, 2.1, -1.4, 0.25).add(box(0.5, 0.24, 0.9), KOYU, 0, 3.05, 1).add(box(1.7, 0.16, 0.2), KOYU, 0, 3.1, -1.3);
    k.add(ball(0.72, 10, 8), KOYU, 0, 3.6, 0.9, 0, 0, 0, 1.15, 0.9, 1).add(ball(1, 12, 9), A, 0, 4.8, 0.1, -0.5, 0, 0, 1.15, 1.35, 0.85).add(box(1.1, 0.9, 0.1), BEYAZ, 0, 4.9, 0.95, -0.45).add(ball(0.62, 11, 8), T, 0, 6.2, -0.7).add(ball(0.72, 11, 7), A, 0, 6.5, -0.6, 0.1, 0, 0, 0.95, 0.8, 1.3).add(box(0.14, 0.1, 1.5), BEYAZ, 0, 7.08, -0.6, 0.1);
    for (const s of [-1, 1]) k.add(box(0.36, 1.9, 0.36), T, s * 0.9, 4.1, -0.8, 0.5, 0, s * 0.12).add(cyl(0.34, 0.26, 1.7, 8), KOYU, s * 0.5, 2.9, 0.2 + s * 0.3, 0.5 * s).add(cyl(0.22, 0.2, 1.4, 8), T, s * 0.5, 1.7, 0.1 + s * 0.6).add(box(0.36, 0.26, 0.8), BEYAZ, s * 0.5, 1.0, s * 0.6); return k.build();
  });
}
export const ILAN = { r: 1.2, h: 7.6 };
export function ilanGeo(v = 0) { // yeşil ilan sütunu (engel)
  return once('ilan' + v, () => { const k = new Kit(); k.add(cyl(1.15, 1.25, 0.7, 16), YES, 0, 0.35, 0).add(cyl(1, 1, 4.4, 16), KREM, 0, 2.9, 0).add(cyl(1.3, 1.3, 0.4, 16), YES, 0, 5.2, 0).add(ball(1.15, 16, 8), YES, 0, 5.4, 0, 0, 0, 0, 1, 0.9, 1).add(cone(0.3, 1.2, 8), ALTIN, 0, 6.9, 0); for (let i = 0; i < 5; i++) { const a = i * 1.257 + v; k.add(box(1.0, 2.6, 0.1), [KIR, ALTIN, MAVI, PEMBE, 0x2ab8a8][(i + v) % 5], Math.sin(a) * 0.96, 2.9, Math.cos(a) * 0.96, 0, a).add(i % 2 ? tor(0.28, 0.11, 5, 12) : ball(0.3, 8, 6), i % 2 ? SIMIT : BEYAZ, Math.sin(a) * 1.04, 3.2, Math.cos(a) * 1.04, 0, a, 0, 1, 1, 0.4).add(box(0.7, 0.16, 0.06), BEYAZ, Math.sin(a) * 1.03, 2.2, Math.cos(a) * 1.03, 0, a); } return k.build(); });
}
export function bagetGeo(v = 0) { // baget taşıyan küçük kamyonet (simit taşır)
  return once('baget' + v, () => { const k = new Kit(), A = [0x8ad0c8, 0xf4d070, 0xf0a0a8][v % 3]; k.add(box(1.8, 1, 3.6), A, 0, 1, 0).add(box(1.7, 0.9, 1.1), A, 0, 1.9, -0.9).add(box(1.5, 0.6, 0.08), 0x9ad0ec, 0, 1.95, -1.48).add(ball(0.5, 10, 6), A, 0, 1.05, -1.8, 0, 0, 0, 1.5, 0.8, 0.5); for (const s of [-1, 1]) { for (const z of [-1.2, 1.2]) k.add(cyl(0.45, 0.45, 0.26, 12), KOYU, s * 0.85, 0.45, z, 0, 0, Math.PI / 2).add(cyl(0.2, 0.2, 0.3, 8), BEYAZ, s * 0.85, 0.45, z, 0, 0, Math.PI / 2); k.add(ball(0.18, 7, 5), 0xfff4c4, s * 0.62, 1.2, -1.95); } for (let i = 0; i < 6; i++) k.add(ball(0.24, 8, 6), i % 2 ? BAGET : 0xc8843a, -0.6 + (i % 3) * 0.6, 1.75 + (i > 2 ? 0.34 : 0), 0.75, 0.12, 0, 0, 0.9, 0.9, 4.6); return k.build(); });
}

// ---------------- Paris: devrilen makaron kulesi (kısa) ----------------
export const MAKARON = { r: 1.43, lean: 0.36 };
const PASTEL = [0xf4a0c0, 0xa8dcc0, 0xfad890, 0xb8a0e0, 0xf0a888, 0x9ad0ec];
export function makaronGeo(v = 0) { // üst üste yedi makaron (tabanı y=0, oradan devrilir)
  return once('makaron' + v, () => { const k = new Kit(); for (let i = 0; i < 7; i++) { const y = 0.6 + i * 1.18, c = PASTEL[(i + v) % 6], q = 1.36 - i * 0.04, x = Math.sin(i * 2.2) * 0.08; k.add(cyl(q, q, 0.4, 18), c, x, y - 0.26, 0).add(cyl(q, q, 0.4, 18), c, x, y + 0.28, 0).add(ball(q, 18, 6), c, x, y + 0.46, 0, 0, 0, 0, 1, 0.2, 1).add(cyl(q * 0.95, q * 0.95, 0.2, 18), BEYAZ, x, y + 0.01, 0); for (let j = 0; j < 14; j++) k.add(ball(0.1, 5, 4), c, x + Math.cos(j * 0.449) * q, y + 0.1, Math.sin(j * 0.449) * q); } k.add(ball(0.3, 8, 6), KIR, 0, 8.6, 0); return k.build(); });
}
export const tabakGeo = () => once('tabak', () => { const k = new Kit(); k.add(cyl(4.4, 3, 0.7, 28), BEYAZ, 0, 0.1, 0).add(tor(4.4, 0.16, 6, 36), ALTIN, 0, 0.44, 0, Math.PI / 2).add(cyl(3.2, 3.2, 0.06, 28), 0xe4eef6, 0, 0.46, 0); for (let i = 0; i < 10; i++) k.add(ball(0.22, 6, 5), i % 2 ? PEMBE : MAVI, Math.cos(i * 0.628) * 3.8, 0.5, Math.sin(i * 0.628) * 3.8, 0, 0, 0, 1, 0.3, 1); return k.build(); });

// ---------------- Paris: aşk kilitleri (kısa) ----------------
export const KILIT = { r: 1.46, hd: 0.9, up: 0, down: -8.6 };
export function kilitGeo(v = 0) { // kalpli dev asma kilit gövdesi
  return once('kilit' + v, () => { const k = new Kit(), A = [0xe2556a, ALTIN, 0x4a8ad8][v % 3]; k.add(box(2.7, 3.3, 1.2), A, 0, 2.9, 0).add(cyl(1.35, 1.35, 1.2, 20), A, 0, 2, 0, Math.PI / 2).add(box(2.5, 0.2, 1.3), BEYAZ, 0, 4.1, 0); for (const s of [-1, 1]) k.add(ball(0.5, 10, 8), BEYAZ, s * 0.34, 3.2, 0.62, 0, 0, 0, 1, 1, 0.3); k.add(cone(0.74, 1, 4), BEYAZ, 0, 2.55, 0.6, Math.PI, 0, 0, 1, 1, 0.22).add(cyl(0.16, 0.16, 0.1, 10), KOYU, 0, 1.6, 1.0 - 0.36, Math.PI / 2).add(box(0.12, 0.5, 0.08), KOYU, 0, 1.3, 0.64); return k.build(); });
}
export const halkaGeo = () => once('halka', () => { const k = new Kit(); k.add(tor(0.85, 0.24, 9, 20, Math.PI), 0xc8ced8, 0.85, 1.4, 0); for (const x of [0, 1.7]) k.add(cyl(0.24, 0.24, 1.4, 9), 0xc8ced8, x, 0.7, 0); return k.build(); }); // kilidin kolu: menteşesi x=0'da, açılınca döner
export const korkulukGeo = () => once('korkuluk', () => { const k = new Kit(); k.add(box(11, 0.6, 1.4), YES, 0, 0.2, 0); for (const s of [-1, 1]) k.add(cyl(0.5, 0.6, 2.6, 10), YES, s * 5.3, 1.2, 0).add(ball(0.5, 9, 7), ALTIN, s * 5.3, 2.8, 0); for (let i = 0; i < 14; i++) k.add(ball(0.26, 6, 5), [KIR, ALTIN, MAVI, PEMBE][i % 4], -4.6 + i * 0.7, 0.6, 0.74, 0, 0, 0, 1, 1.2, 0.5); return k.build(); });

// ---------------- Mont Saint-Michel: gelgit kumsalı ----------------
const KUM = 0xe6cf9c, KUM_K = 0xcdb27e, SURT = 0xc8bca4, SURK = 0xa89c88, GRI = 0x8a94a4;
export function gelYolGeo(len = 160) { // ıslak kum: dalga izleri, su birikintileri, deniz kabukları
  len = Math.round(len);
  return once('gelYol' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 83); k.add(box(13.2, 0.1, len), KUM, 0, -0.06, zc);
    for (let z = -1; z > -len; z -= 2.1) { const x = Math.sin(z * 0.4) * 0.8; k.add(box(8.6, 0.03, 0.34), KUM_K, x, 0.01, z).add(box(3, 0.03, 0.3), 0xf2e0b4, x * -2, 0.015, z + 0.9); }
    for (let z = -6; z > -len + 3; z -= 9) { const s = r() < 0.5 ? -1 : 1, x = s * (3.6 + r()); k.add(cyl(1.3, 1.3, 0.03, 14), 0x8ac4d8, x, 0.03, z, 0, 0, 0, 1, 1, 0.7).add(cyl(0.9, 0.9, 0.03, 12), 0xb4e0ea, x + 0.3, 0.045, z, 0, 0, 0, 1, 1, 0.6).add(ball(0.2, 6, 4), [0xf4a0a8, BEYAZ, 0xf0b070][Math.floor(r() * 3)], -x * 0.9, 0.08, z - 3, 0, r() * 3, 0, 1.2, 0.5, 1); }
    for (const s of [-1, 1]) for (let z = -1.5; z > -len; z -= 3) k.add(ball(0.5 + r() * 0.3, 7, 5), [0x8a8c84, 0xa4a49a, 0x6e7a6a][Math.floor(r() * 3)], s * 6 + (r() - 0.5) * 0.5, 0.1, z, 0, r() * 3, 0, 1.2, 0.6, 1);
    return k.build();
  });
}
export function cayirGeo(v = 0) { // yan: tuzlu çayır, koyunlar, kazıklı çit, küçük taş ev veya kayık (ön yüzü +x)
  return once('cayir' + v, () => {
    const k = new Kit(), r = rng(v * 11 + 6), G = [0x7ab860, 0x8ac46a, 0x6aa858]; k.add(box(14, 0.7, 14), G[v % 3], -6.6, 0.2, 0).add(box(0.6, 0.5, 14), 0xa8c878, 0.5, 0.2, 0); for (let i = 0; i < 16; i++) k.add(cone(0.16, 0.9, 4), [0xa8c878, 0x9ab468, 0xc8b878][i % 3], 0.1 - r() * 5, 0.9, -6.5 + r() * 13, 0, 0, (r() - 0.5) * 0.4);
    for (let i = 0; i < 5; i++) k.add(box(0.24, 1.8, 0.24), 0x9a7a58, 0.2, 1.2, -5.8 + i * 2.9); for (const y of [1.1, 1.7]) k.add(box(0.12, 0.14, 13.6), 0xb08c64, 0.2, y, 0);
    for (let i = 0; i < 3; i++) { const x = -2.6 - r() * 3, z = -4.6 + i * 4.4; k.add(ball(0.95, 9, 7), BEYAZ, x, 1.7, z, 0, 0, 0, 0.9, 0.85, 1.2); for (let j = 0; j < 6; j++) k.add(ball(0.4, 6, 5), 0xf0ece0, x + Math.cos(j) * 0.6, 1.9 + (j % 2) * 0.4, z + Math.sin(j) * 0.8); k.add(ball(0.42, 8, 6), KOYU, x + 0.2, 1.9, z + 1.3, 0, 0, 0, 0.8, 1, 1.1); for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(box(0.16, 0.7, 0.16), KOYU, x + a * 0.4, 0.8, z + b * 0.6); }
    if (v === 1) { k.add(box(5, 4.4, 7), SURT, -8.6, 2.6, 0).add(cone(5.6, 3.6, 4), CATI, -8.6, 6.6, 0, 0, Math.PI / 4, 0, 0.8, 1, 1).add(box(0.9, 2.6, 0.9), SURK, -8.6, 8, 2).add(box(0.1, 2, 1.2), MAVI, -6.05, 1.8, 0); for (const z of [-2.2, 2.2]) k.add(box(0.1, 1.1, 1), 0xffe2a0, -6.05, 3, z); }
    if (v === 2) { k.add(ball(2, 12, 7), 0x2a6aa0, -7.4, 1.5, 1, 0, 0.5, 0.25, 0.75, 0.5, 2).add(box(2.2, 0.16, 5), BEYAZ, -7.5, 2.2, 1, 0, 0.5, 0.25).add(cyl(0.12, 0.14, 7, 6), 0x9a7a58, -7.8, 5, 1.4, 0, 0, 0.25); } return k.build();
  });
}
export function gelGateGeo() { // kapı: iki taş kule, arada mazgallı köprü (altı kameranın üstünde)
  return once('gelGate', () => {
    const k = new Kit(); for (const s of [-1, 1]) { k.add(cyl(2.6, 3, 15, 12), SURT, s * 9.4, 7.5, 0).add(cyl(3.1, 3.1, 1.6, 12), SURK, s * 9.4, 15.4, 0).add(cone(3.3, 5.4, 12), CATI, s * 9.4, 18.9, 0).add(cyl(0.08, 0.08, 2.4, 5), KOYU, s * 9.4, 22.6, 0).add(box(1.5, 0.9, 0.08), s < 0 ? KIR : MAVI, s * 9.4 + 0.8, 23.2, 0); for (const y of [4, 8, 12]) k.add(box(0.6, 1.5, 0.2), 0x4a4a58, s * 9.4, y, 2.95 - y * 0.024); for (let i = 0; i < 9; i++) k.add(box(1.1, 0.5, 0.2), i % 2 ? SURK : 0xd8ccb4, s * 9.4 + Math.sin(i * 2.4) * 1.6, 1.6 + i * 1.4, 2.6); }
    k.add(box(14, 2.8, 2.6), SURT, 0, 14.4, 0).add(box(14, 0.4, 3), SURK, 0, 15.8, 0); for (let i = -3; i <= 3; i++) k.add(box(1.1, 1.2, 2.8), SURT, i * 2, 16.5, 0); k.add(tor(0.95, 0.4, 8, 18), SIMIT, 0, 14.4, 1.5); for (const x of [-4.4, 4.4]) k.add(box(1.8, 2.2, 0.16), x < 0 ? MAVI : KIR, x, 14.2, 1.4).add(cone(0.9, 0.9, 4), x < 0 ? MAVI : KIR, x, 12.8, 1.4, Math.PI, Math.PI / 4, 0, 1, 1, 0.13).add(ball(0.4, 8, 6), ALTIN, x, 14.4, 1.5, 0, 0, 0, 1, 1, 0.3); return k.build();
  });
}
export const ATLI = { r: 1.43, hd: 2.3 };
export function atliGeo(v = 0) { // dört nala atlı şövalye (burnu -z'de), arkadan gelir
  return once('atli' + v, () => {
    const k = new Kit(), A = [MAVI, KIR, YES][v % 3], H = [0xf4f0e8, 0x8a5a38, 0x4a4450][v % 3]; k.add(ball(1.05, 12, 9), H, 0, 2.7, 0, 0, 0, 0, 0.95, 0.95, 1.9).add(ball(1.1, 12, 8), A, 0, 2.75, 0.3, 0, 0, 0, 1.0, 1, 1.35).add(ball(0.6, 9, 7), H, 0, 3.9, -1.9, 0.7, 0, 0, 0.8, 1.8, 0.9).add(ball(0.55, 9, 7), H, 0, 4.9, -2.7, 0.5, 0, 0, 0.8, 0.8, 1.6).add(box(0.2, 1.8, 0.6), KOYU, 0, 4.4, -1.4, 0.7).add(cone(0.4, 2.2, 6), KOYU, 0, 2.6, 2.4, -0.7); for (const s of [-1, 1]) k.add(cone(0.16, 0.5, 4), H, s * 0.25, 5.5, -2.5).add(cyl(0.22, 0.16, 2, 7), H, s * 0.5, 1.4, -1.4, -0.9).add(cyl(0.22, 0.16, 2, 7), H, s * 0.5, 1.4, 1.5, 0.9).add(box(0.12, 1.6, 2.6), A, s * 1.02, 2.2, 0.3).add(box(0.14, 0.24, 2.6), ALTIN, s * 1.03, 1.4, 0.3);
    k.add(cyl(0.62, 0.8, 1.8, 10), 0xc4ccd8, 0, 4.5, 0.2).add(ball(0.56, 11, 8), 0xd4dce6, 0, 5.9, 0.1).add(box(0.8, 0.14, 0.2), KOYU, 0, 5.95, -0.42).add(cone(0.24, 1.3, 7), A, 0, 6.9, 0.2, 0.4).add(box(1.3, 1.7, 0.1), A, 0, 4.5, 0.95, 0.2).add(ball(0.3, 8, 6), ALTIN, 0, 4.7, 1.02, 0, 0, 0, 1, 1, 0.3).add(cyl(0.1, 0.16, 5.6, 7), BEYAZ, 0.95, 4.4, -1.8, Math.PI / 2 - 0.1).add(box(0.7, 0.5, 0.06), A, 0.95, 5, -3.4).add(ball(0.75, 10, 7), A, -0.9, 4.2, -0.3, 0, 0, 0, 0.3, 1.2, 1); return k.build();
  });
}
export const nalGeo = () => once('nal', () => { const k = new Kit(); for (let i = 0; i < 4; i++) { const z = -i * 3.6; k.add(box(0.5, 0.05, 2), 0xff5a3a, -0.6, 0.07, z, 0, -0.7).add(box(0.5, 0.05, 2), 0xff5a3a, 0.6, 0.07, z, 0, 0.7); } return k.build(); }); // "buradan atlı gelecek" okları (uçları -z'de)
export const KUMK = { r: 1.2, h: 7 };
export function kumKaleGeo(v = 0) { // dev kumdan kale (engel)
  return once('kumKale' + v, () => { const k = new Kit(); k.add(cyl(1.15, 1.3, 2.6, 12), KUM, 0, 1.3, 0).add(cyl(0.95, 1.05, 2, 12), 0xf0dcac, 0, 3.5, 0).add(cyl(0.68, 0.78, 1.5, 10), KUM, 0, 5.2, 0); for (const [R, y, n] of [[1.05, 2.8, 8], [0.85, 4.65, 7], [0.58, 6.1, 5]]) for (let i = 0; i < n; i++) k.add(box(0.36, 0.5, 0.36), KUM_K, Math.cos(i / n * 6.283) * R, y, Math.sin(i / n * 6.283) * R, 0, -i / n * 6.283); k.add(cyl(0.05, 0.05, 1.4, 5), KOYU, 0, 6.7, 0).add(box(0.8, 0.5, 0.05), [KIR, MAVI, YES][v % 3], 0.4, 7.1, 0).add(box(0.6, 1, 0.1), 0x8a744c, 0, 0.7, 1.24).add(ball(0.26, 7, 5), 0xf4a0a8, 0.6, 2, 1, 0, 0, 0, 1, 1, 0.5).add(cone(0.3, 0.3, 5), 0xff8a5a, -0.55, 3.4, 0.9, Math.PI / 2); return k.build(); });
}
export function koyunGeo(v = 0) { // sırtında simit sepeti taşıyan koyun
  return once('koyun' + v, () => { const k = new Kit(), W = [BEYAZ, 0xf4e6d0, 0xd8d4d0][v % 3]; k.add(ball(1, 12, 9), W, 0, 1.5, 0, 0, 0, 0, 0.9, 0.8, 1.4); for (let i = 0; i < 12; i++) k.add(ball(0.42, 7, 5), i % 2 ? W : 0xeee8dc, Math.cos(i * 1.05) * 0.7, 1.5 + Math.sin(i * 2.1) * 0.35, Math.sin(i * 1.05) * 1.2); k.add(ball(0.5, 10, 8), KOYU, 0, 1.9, -1.6, 0.3, 0, 0, 0.8, 0.9, 1.2).add(ball(0.36, 7, 5), W, 0, 2.3, -1.4); for (const s of [-1, 1]) { k.add(ball(0.2, 6, 5), KOYU, s * 0.5, 2, -1.4, 0, 0, s * 0.4, 1.4, 0.5, 0.8).add(ball(0.09, 5, 4), BEYAZ, s * 0.2, 2, -2.05); for (const z of [-0.8, 0.8]) k.add(cyl(0.14, 0.12, 0.8, 6), KOYU, s * 0.45, 0.4, z); } k.add(box(1.5, 0.4, 1.2), 0xa87a48, 0, 2.15, 0.2).add(box(1.6, 0.12, 1.3), 0xc89a5e, 0, 2.36, 0.2); return k.build(); });
}

// ---------------- Mont Saint-Michel: sur içi ----------------
export function surYolGeo(len = 160) { // taş döşeli kale sokağı
  len = Math.round(len);
  return once('surYol' + len, () => { const k = new Kit(), zc = -len / 2, r = rng(len + 19); k.add(box(13.2, 0.1, len), 0xb4a890, 0, -0.06, zc); for (let z = -0.9; z > -len; z -= 1.9) for (let i = 0; i < 6; i++) if (r() < 0.62) k.add(box(1.7, 0.03, 1.4), [0xc8bca4, 0xa49880, 0xd2c8b2][Math.floor(r() * 3)], -4.6 + i * 1.85 + (Math.round(z / 1.9) % 2) * 0.4, 0.006, z); for (const s of [-1, 1]) { k.add(box(1.2, 0.5, len), SURK, s * 6.4, 0.15, zc); for (let z = -7; z > -len; z -= 14) k.add(box(1.1, 0.04, 5), s < 0 ? KIR : MAVI, s * 4.6, 0.03, z); } return k.build(); });
}
export function surEvGeo(v = 0) { // yan: ahşap iskeletli orta çağ evi veya sur kulesi, tabelalar, sancaklar (ön yüzü +x)
  return once('surEv' + v, () => {
    const k = new Kit(), AH = 0x6a4630, A = [KIR, MAVI, YES, ALTIN][v % 4];
    if (v % 4 === 3) { k.add(box(6, 12, 13.8), SURT, -4.2, 6, 0).add(cyl(2.6, 2.9, 16, 12), SURT, -1.6, 8, 0).add(cyl(3, 3, 1.2, 12), SURK, -1.6, 15.6, 0).add(cone(3.2, 5, 12), CATI, -1.6, 18.6, 0); for (let i = 0; i < 6; i++) k.add(box(1.4, 1.3, 1.3), SURT, -1.8, 12.6, -6 + i * 2.4); for (const y of [4, 8, 12]) k.add(box(0.2, 1.5, 0.6), 0x4a4a58, 1.15, y, 0); for (const z of [-4.8, 4.8]) k.add(box(0.1, 5, 1.8), z < 0 ? KIR : MAVI, -1.1, 8, z).add(ball(0.5, 8, 6), ALTIN, -1.04, 8.6, z, 0, 0, 0, 0.2, 1, 1); for (let i = 0; i < 14; i++) k.add(box(0.14, 0.6, 1.3), i % 2 ? SURK : 0xd8ccb4, -1.16, 1.4 + (i % 7) * 1.5, -5.6 + ((i * 5) % 14) * 0.85); return k.build(); }
    for (const q of [-1, 1]) { const z = q * 3.5, C = q > 0 ? 0xf4e8d0 : 0xf0dcb8; k.add(box(5.6, 4.2, 6.8), SURT, -4.2, 2.1, z).add(box(6.6, 7, 6.8), C, -3.9, 7.6, z).add(cone(5.4, 5.4, 4), q > 0 ? CATI : 0x9a5a44, -3.6, 13.8, z, 0, Math.PI / 4, 0, 0.9, 1, 0.92); for (const y of [4.3, 7.4, 10.9]) k.add(box(0.2, 0.36, 6.8), AH, -0.55, y, z); for (let i = 0; i < 5; i++) k.add(box(0.2, 6.6, 0.3), AH, -0.55, 7.6, z - 3.2 + i * 1.6); k.add(box(0.2, 0.3, 3.8), AH, -0.54, 9.1, z - 1.6, 0.9).add(box(0.2, 0.3, 3.8), AH, -0.54, 9.1, z + 1.6, -0.9); for (const s of [-0.8, 0.8]) k.add(box(0.16, 1.5, 1.2), 0xffdc90, -0.5, 5.9, z + s); k.add(box(0.2, 3, 1.6), AH, -1.3, 1.5, z - 1.5).add(box(0.2, 1.6, 2.2), 0xffe2a0, -1.3, 2.2, z + 1.5).add(box(1.4, 0.16, 2.8), q > 0 ? A : BEYAZ, -0.7, 3.5, z + 1.5, 0, 0, -0.3); }
    k.add(box(1.8, 0.14, 0.14), KOYU, 0.3, 5.6, 0).add(cyl(0.8, 0.8, 0.16, 16), A, 0.6, 4.6, 0, Math.PI / 2).add(tor(0.4, 0.16, 6, 14), SIMIT, 0.6, 4.6, 0.12).add(tor(0.4, 0.16, 6, 14), SIMIT, 0.6, 4.6, -0.12); return k.build();
  });
}
export const sancakGeo = (v = 0) => once('sancak' + v, () => { const k = new Kit(); k.add(box(18, 0.1, 0.1), KOYU, 0, 17.2, 0); for (let i = 0; i < 6; i++) { const x = -6.5 + i * 2.6, c = [MAVI, KIR, ALTIN, YES][(i + v) % 4]; k.add(box(1.5, 2.2, 0.08), c, x, 16, 0).add(cone(0.76, 0.8, 4), c, x, 14.55, 0, Math.PI, Math.PI / 4, 0, 1, 1, 0.08).add(ball(0.36, 8, 6), BEYAZ, x, 16.1, 0.04, 0, 0, 0, 1, 1, 0.3); } return k.build(); });
export const KORI = { len: 34, hw: 0.75 };
export function bolmeGeo() { // yolu ikiye ayıran mazgallı taş duvar (z=0'dan -34'e), ucu yuvarlak kuleli
  return once('bolme', () => { const k = new Kit(), L = KORI.len; k.add(box(1.3, 6.4, L), SURT, 0, 3.2, -L / 2).add(box(1.6, 0.4, L), SURK, 0, 6.3, -L / 2); for (let z = -1; z > -L; z -= 2.2) k.add(box(1.3, 0.9, 1.1), SURT, 0, 6.9, z); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) k.add(box(0.12, 0.7, 1.5), i % 2 ? SURK : 0xd8ccb4, s * 0.66, 1 + (i % 4) * 1.3, -2 - i * 2.6); k.add(cyl(1.1, 1.3, 7.6, 12), SURT, 0, 3.8, 0).add(cone(1.4, 1.5, 12), KIR, 0, 8.2, 0).add(box(0.9, 2, 0.1), ALTIN, 0, 4.6, 1.2); return k.build(); });
}
export function kanatGeo(acik = true) { // koridorun ucundaki kapı: kapalıysa kırmızı sürgülü tahta, açıksa yeşil flamalı kapı direkleri
  return once('kanat' + acik, () => { const k = new Kit(); for (const x of [-2.1, 2.1]) k.add(box(0.7, 8, 1.2), SURK, x, 4, 0).add(box(0.9, 0.4, 1.4), SURT, x, 8.1, 0); if (!acik) { k.add(box(3.6, 7.6, 0.6), 0x8a5430, 0, 3.8, 0); for (let i = 0; i < 4; i++) k.add(box(0.1, 7.6, 0.66), 0x6a3c20, -1.2 + i * 0.8, 3.8, 0); for (const a of [0.9, -0.9]) k.add(box(5, 0.8, 0.2), KIR, 0, 4, 0.4, 0, 0, a); k.add(ball(0.5, 9, 7), ALTIN, 0, 4, 0.5, 0, 0, 0, 1, 1, 0.5); } else for (const x of [-2.1, 2.1]) k.add(cyl(0.06, 0.06, 2.6, 5), KOYU, x, 9.2 - 0.6, 0.5).add(box(0.1, 1.4, 1.2), 0x3ac06a, x, 7.6, 1.1).add(ball(0.42, 9, 7), 0x70f090, x, 6, 0.75); return k.build(); });
}
export const ZIRH = { r: 1.15, h: 7.4 };
export function zirhGeo(v = 0) { // kaide üstünde dev şövalye zırhı (engel)
  return once('zirh' + v, () => { const k = new Kit(), G = 0xc8d0dc, D = 0x98a2b2, A = [KIR, MAVI, YES][v % 3]; k.add(cyl(1.1, 1.25, 0.8, 8), SURK, 0, 0.4, 0); for (const s of [-1, 1]) k.add(cyl(0.34, 0.3, 2.2, 9), G, s * 0.42, 1.9, 0).add(ball(0.34, 8, 6), D, s * 0.42, 2.1, 0.16).add(box(0.5, 0.3, 0.9), D, s * 0.42, 0.9, 0.2).add(ball(0.48, 9, 7), D, s * 1.0, 4.9, 0).add(cyl(0.25, 0.22, 1.6, 8), G, s * 1.08, 4, 0.2, -0.3); k.add(cone(0.95, 1.2, 10), D, 0, 3.3, 0).add(cyl(0.85, 0.62, 1.8, 10), G, 0, 4.4, 0).add(box(0.9, 1.1, 0.1), A, 0, 4.4, 0.8).add(ball(0.2, 7, 5), ALTIN, 0, 4.5, 0.86).add(ball(0.6, 11, 8), G, 0, 5.9, 0).add(box(0.8, 0.12, 0.2), KOYU, 0, 5.95, 0.52).add(cone(0.22, 1.2, 7), A, 0, 6.9, -0.1, -0.3).add(cyl(0.08, 0.08, 6, 6), 0x8a6440, 1.15, 3.6, 0.6).add(cone(0.2, 0.8, 4), G, 1.15, 6.9, 0.6); return k.build(); });
}
export function ficiGeo(v = 0) { // fıçı arabası (simit taşır)
  return once('fici' + v, () => { const k = new Kit(), A = [0xb07040, 0x9a5a34, 0xc08850][v % 3]; k.add(box(1.9, 0.3, 3.6), 0x8a6440, 0, 0.9, 0); for (const s of [-1, 1]) for (const z of [-1.1, 1.1]) k.add(tor(0.55, 0.12, 6, 14), KOYU, s * 1.02, 0.6, z, 0, Math.PI / 2).add(box(0.1, 1, 0.1), 0xb08c64, s * 1.02, 0.6, z).add(box(0.1, 0.1, 1), 0xb08c64, s * 1.02, 0.6, z); for (const z of [-0.9, 0.9]) { k.add(cyl(0.62, 0.62, 1.4, 12), A, 0, 1.6, z, Math.PI / 2).add(ball(0.72, 12, 8), A, 0, 1.6, z, 0, 0, 0, 1, 1, 0.8); for (const q of [-0.45, 0.45]) k.add(tor(0.66, 0.06, 5, 16), D_, 0, 1.6, z + q); } return k.build(); });
}
const D_ = 0x5a6270;

// ---------------- Mont Saint-Michel: uçurtmalar ve ıstakoz (kısa) ----------------
export const UCURT = { r: 1.46, hd: 0.8 };
export function ucurtmaGeo(v = 0) { // baklava biçimli dev uçurtma (ortası y=0'da), fiyonklu kuyruğu
  return once('ucurtma' + v, () => { const k = new Kit(), [A, B] = [[KIR, ALTIN], [MAVI, 0x8ad0f0], [YES, 0xd8f090]][v % 3]; for (const s of [-1, 1]) k.add(tri([[0, 2.6], [s * 1.9, 0.5], [0, 0.5]]), A, 0, 0, 0).add(tri([[0, -2.9], [s * 1.9, 0.5], [0, 0.5]]), B, 0, 0, 0); k.add(box(0.14, 5.6, 0.2), 0x8a6440, 0, -0.15, 0).add(box(3.9, 0.14, 0.2), 0x8a6440, 0, 0.5, 0); for (const s of [-1, 1]) k.add(ball(0.26, 8, 6), BEYAZ, s * 0.55, 1, 0.16, 0, 0, 0, 1, 1, 0.4).add(ball(0.13, 6, 5), KOYU, s * 0.55, 0.98, 0.26); k.add(tor(0.5, 0.1, 5, 12, Math.PI), KOYU, 0, 0.1, 0.16, Math.PI); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.add(cone(0.24, 0.6, 6), [A, B, BEYAZ][i], s * 0.3 + Math.sin(i * 1.6) * 0.3, -3.3 - i * 0.6, 0, 0, 0, s * 1.57); return k.build(); });
}
function tri(p, d = 0.16) { const s = new THREE.Shape(); s.moveTo(p[0][0], p[0][1]); s.lineTo(p[1][0], p[1][1]); s.lineTo(p[2][0], p[2][1]); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
export const ipSalGeo = () => once('ipSal', () => { const k = new Kit(); k.add(box(7, 0.6, 3.4), 0xa87a48, 0, 0.2, 0); for (let i = 0; i < 7; i++) k.add(box(0.9, 0.1, 3.4), i % 2 ? 0xc89a5e : 0xb88a50, -3 + i, 0.54, 0); for (const x of [-2.4, 0, 2.4]) k.add(cyl(0.34, 0.4, 1, 8), [KIR, MAVI, YES][(x + 2.4) / 2.4], x, 1, 0).add(ball(0.32, 8, 6), [0xe0aa80, 0x8a5a3a, 0xf0c8a0][(x + 2.4) / 2.4], x, 1.8, 0).add(box(0.14, 0.9, 0.14), 0xe0aa80, x + 0.3, 2, 0, 0, 0, -0.4); return k.build(); });
export const ISTAKOZ = { r: 1.43, up: 0, down: -8.4 };
export function istakozGeo() { // dev ıstakoz: gövdesi ortada sudan çıkar (yüzü +z'de)
  return once('istakoz', () => { const k = new Kit(), R = 0xe04a34, D = 0xb83424; k.add(ball(1.4, 14, 10), R, 0, 2.2, 0, 0, 0, 0, 0.95, 1.9, 0.9).add(ball(1.0, 12, 8), 0xf0684a, 0, 2, 0.6, 0, 0, 0, 0.9, 1.8, 0.7).add(ball(1.15, 12, 9), R, 0, 5.2, 0.1, 0, 0, 0, 1.05, 0.95, 1); for (let i = 0; i < 4; i++) k.add(tor(1.0 - i * 0.03, 0.12, 6, 18, Math.PI), D, 0, 1 + i * 0.85, 0.5, Math.PI / 2 - 0.2, 0, Math.PI, 1.1, 0.9, 1); for (const s of [-1, 1]) { k.add(cyl(0.12, 0.12, 0.8, 6), R, s * 0.5, 6.3, 0.5).add(ball(0.34, 9, 7), BEYAZ, s * 0.5, 6.8, 0.55).add(ball(0.17, 7, 5), KOYU, s * 0.5, 6.82, 0.85).add(cyl(0.05, 0.1, 2.6, 5), D, s * 0.9, 7, 0.1, 0.2, 0, -s * 0.7); for (let i = 0; i < 2; i++) k.add(cyl(0.12, 0.08, 1.4, 5), D, s * 1.3, 1.6 + i * 1, 0.4, 0, 0, s * 1); } k.add(tor(0.5, 0.1, 5, 12, Math.PI), KOYU, 0, 4.9, 1.15, 0, 0, Math.PI); return k.build(); });
}
export function kiskacGeo() { // ıstakozun kıskacı (kolu aşağıda, ağzı yukarıda)
  return once('kiskac', () => { const k = new Kit(), R = 0xe04a34, D = 0xb83424; k.add(cyl(0.45, 0.55, 3.4, 9), D, 0, 1.4, 0).add(ball(0.7, 9, 7), R, 0, 3.1, 0).add(ball(1.4, 13, 9), R, 0, 4.9, 0, 0, 0, 0, 1, 1.15, 0.6); for (const s of [-1, 1]) { k.add(ball(0.75, 10, 8), R, s * 0.78, 6.5, 0, 0, 0, s * 0.16, 0.75, 1.9, 0.7); for (let i = 0; i < 3; i++) k.add(cone(0.16, 0.4, 5), BEYAZ, s * 0.3, 6 + i * 0.6, 0, 0, 0, s * 1.57); } k.add(ball(0.5, 8, 6), 0xff8a6a, -0.4, 5.1, 0.6, 0, 0, 0, 1, 1.2, 0.5); return k.build(); });
}

// önceden kurulacak çeşitler (main.js preBuild)
const R3 = [0, 1, 2], R4 = [0, 1, 2, 3];
const paJobs = () => [
  () => resYolGeo(160), ...R4.map(v => () => parisEvGeo(v)), () => resGateGeo(), ...[-6, -3, 0, 3, 6].flatMap(d => R4.map(c => () => izGeo(d, c))), ...R4.map(c => () => fircaGeo(c)), ...R3.map(v => () => tuvalGeo(v)), ...R4.map(v => () => kavanozGeo(v)), ...R3.map(v => () => kruvasanGeo(v)),
  () => yarYolGeo(160), ...R3.map(v => () => cinarGeo(v)), () => flamaGeo(0), () => flamaGeo(1), () => takGateGeo(), ...R4.map(v => () => bisikletGeo(v)), ...R3.map(v => () => ilanGeo(v)), ...R3.map(v => () => bagetGeo(v)),
  ...R3.map(v => () => makaronGeo(v)), () => tabakGeo(), ...R3.map(v => () => kilitGeo(v)), () => halkaGeo(), () => korkulukGeo(),
];
const smJobs = () => [
  () => gelYolGeo(160), ...R3.map(v => () => cayirGeo(v)), () => gelGateGeo(), ...R3.map(v => () => atliGeo(v)), () => nalGeo(), ...R3.map(v => () => kumKaleGeo(v)), ...R3.map(v => () => koyunGeo(v)),
  () => surYolGeo(160), ...R4.map(v => () => surEvGeo(v)), ...[0, 1].map(v => () => sancakGeo(v)), () => bolmeGeo(), () => kanatGeo(true), () => kanatGeo(false), ...R3.map(v => () => zirhGeo(v)), ...R3.map(v => () => ficiGeo(v)),
  ...R3.map(v => () => ucurtmaGeo(v)), () => ipSalGeo(), () => istakozGeo(), () => kiskacGeo(),
];
const JOBS = { paris: paJobs, saintmichel: smJobs };
export const franceJobs = id => (JOBS[id] || (() => []))();
export const franceWarm = (vcMat, id) => franceJobs(id).map(j => new THREE.Mesh(j(), vcMat));
