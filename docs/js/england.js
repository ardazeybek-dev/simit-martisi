import * as THREE from 'three';
import { Kit } from './util.js';

// ---------------- İngiltere modelleri (uzun yolculuklar ve kısa parçalar) ----------------
// france.js ile aynı kurallar: hepsi önbellekli, rastgelelik çeşidin kendi tohumundan, malzeme vcMat.
// Yönler: araçların burnu -z'de, yerel y=0 zemin. Uzun parçalar z=0'dan -len'e uzanır.
// Şeridi kesen her şey ya yerel 8,4'ün altında ya 12,5'in üstünde: kamera aradan geçer.
const rng = (seed) => { let s = (seed * 2654435761 + 1013904223) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const cache = new Map();
const once = (key, build) => { if (!cache.has(key)) cache.set(key, build()); return cache.get(key); };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), tor = (r, q, a = 6, b = 16, arc = Math.PI * 2) => new THREE.TorusGeometry(r, q, a, b, arc);
const KIR = 0xd8303a, LAC = 0x24468a, BEYAZ = 0xfbf6ea, ALTIN = 0xffc23a, KOYU = 0x2a2a34, TUG = 0xb8604a, TUG2 = 0xa04e3c, CIM = 0x6ab058, CIT = 0x3f8a4a, SIMIT = 0xc8793a, GRI = 0xaab2bc, FILD = 0xf6ecd4, ABAN = 0x4a3a44;
const R3 = [0, 1, 2], R4 = [0, 1, 2, 3];

// ---------------- Londra: satranç bahçesi ----------------
export const GB_HW = 6.6, GB_W = 14;
export function satYolGeo(len = 160) { // dev satranç tahtası, çim kenar
  len = Math.round(len);
  return once('satYol' + len, () => { const k = new Kit(), zc = -len / 2; k.add(box(13.2, 0.1, len), FILD, 0, -0.06, zc); for (let j = 0; j * 3 < len; j++) for (let i = 0; i < 3; i++) if ((i + j) % 2) k.add(box(3, 0.03, 3), 0x5a6a86, -3 + i * 3, 0.005, -1.5 - j * 3); for (const s of [-1, 1]) k.add(box(0.3, 0.12, len), ALTIN, s * 4.66, 0.03, zc).add(box(1.9, 0.24, len), CIM, s * 5.75, 0.06, zc); return k.build(); });
}
function tas(k, v, c, d, x = 0, z = 0, s = 1) { // satranç taşı: 0 piyon, 1 kale, 2 vezir, 3 fil (yerel boy ~7)
  const a = (g, col, px, py, pz, ...r) => k.add(g, col, x + px * s, py * s, z + pz * s, r[0] || 0, r[1] || 0, r[2] || 0, (r[3] || 1) * s, (r[4] || 1) * s, (r[5] || 1) * s);
  a(cyl(1.25, 1.4, 0.6, 18), c, 0, 0.3, 0); a(tor(1.22, 0.14, 6, 22), d, 0, 0.66, 0, Math.PI / 2); a(cyl(0.95, 1.2, 0.6, 16), c, 0, 0.95, 0); const h = [2.4, 2.9, 3.8, 3.5][v]; a(cyl(0.6, 0.92, h, 16), c, 0, 1.2 + h / 2, 0); a(tor(0.78, 0.15, 6, 20), d, 0, 1.2 + h, 0, Math.PI / 2);
  if (v === 0) a(ball(1.02, 16, 12), c, 0, 2.2 + h, 0); if (v === 1) { a(cyl(1.15, 0.8, 1.2, 16), c, 0, 1.9 + h, 0); a(cyl(0.86, 0.86, 0.1, 14), d, 0, 2.53 + h, 0); for (let i = 0; i < 6; i++) a(box(0.55, 0.6, 0.36), c, Math.sin(i * 1.047) * 0.95, 2.75 + h, Math.cos(i * 1.047) * 0.95, 0, i * 1.047); }
  if (v === 2) { a(cyl(1.1, 0.62, 1.3, 16), c, 0, 1.95 + h, 0); for (let i = 0; i < 8; i++) a(ball(0.22, 7, 5), ALTIN, Math.sin(i * 0.785) * 1.0, 2.75 + h, Math.cos(i * 0.785) * 1.0); a(ball(0.5, 10, 8), d, 0, 2.75 + h, 0); } if (v === 3) { a(ball(0.9, 14, 10), c, 0, 2.2 + h, 0, 0, 0, 0, 1, 1.4, 1); a(box(0.16, 1.1, 1.2), d, 0.4, 2.6 + h, 0.3, 0, 0, -0.6); a(ball(0.22, 7, 5), ALTIN, 0, 3.55 + h, 0); }
}
export const TAS = { r: 1.4, h: 7.2 };
export const tasGeo = (v = 0) => once('tas' + v, () => { const k = new Kit(), kara = v >= 4; tas(k, v % 4, kara ? ABAN : FILD, kara ? KIR : LAC); if (v % 4 === 0) for (const s of [-1, 1]) k.add(ball(0.15, 7, 5), kara ? BEYAZ : KOYU, s * 0.34, 4.9, 0.9); return k.build(); }); // 0-3 fildişi, 4-7 abanoz
export function atGeo(v = 0) { // at taşı: kaide üstünde at başı (yüzü +z'de)
  return once('at' + v, () => { const k = new Kit(), c = v ? ABAN : BEYAZ, d = v ? KIR : LAC; k.add(cyl(1.25, 1.4, 0.6, 18), c, 0, 0.3, 0).add(tor(1.22, 0.14, 6, 22), d, 0, 0.66, 0, Math.PI / 2).add(cyl(0.9, 1.2, 0.7, 16), c, 0, 1, 0).add(ball(1.0, 14, 10), c, 0, 2.6, -0.1, -0.15, 0, 0, 0.8, 1.7, 1).add(ball(0.85, 13, 9), c, 0, 4.4, 0.05, 0.3, 0, 0, 0.78, 1.6, 1).add(ball(0.75, 13, 9), c, 0, 5.5, 0.6, 0.5, 0, 0, 0.78, 0.9, 1.5).add(ball(0.5, 11, 8), c, 0, 5.0, 1.4, 0.5, 0, 0, 0.85, 0.85, 1.1); for (let i = 0; i < 6; i++) k.add(ball(0.42, 8, 6), d, 0, 6.1 - i * 0.66, -0.45 - Math.sin(i * 0.6) * 0.45, 0, 0, 0, 0.5, 1, 0.9); for (const s of [-1, 1]) k.add(cone(0.2, 0.75, 6), c, s * 0.32, 6.5, 0.25, 0, 0, -s * 0.15).add(ball(0.17, 8, 6), v ? BEYAZ : KOYU, s * 0.52, 5.7, 0.95).add(ball(0.08, 6, 4), KOYU, s * 0.2, 5.05, 1.95); k.add(tor(0.66, 0.1, 6, 18), ALTIN, 0, 5.1, 1.0, 0.6, 0, 0, 0.75, 0.85, 1); return k.build(); });
}
export const golgeGeo = () => once('golgeAt', () => { const k = new Kit(); k.add(cyl(1.35, 1.35, 0.05, 20), 0x3ac06a, 0, 0.05, 0).add(cyl(1, 1, 0.06, 20), 0xa0f0b4, 0, 0.06, 0); return k.build(); }); // atın bıraktığı kare: yeşil halka
export function bahceGeo(v = 0) { // yan: çit, budanmış şimşir taşlar, tuğla köşk, gül (ön yüzü +x)
  return once('bahce' + v, () => {
    const k = new Kit(), r = rng(v * 13 + 5); k.add(box(14, 0.5, 14), CIM, -6.8, 0.1, 0).add(box(1.3, 2.4, 13.6), CIT, -0.9, 1.3, 0).add(box(1.36, 0.3, 13.7), 0x58a45a, -0.9, 2.5, 0); for (let i = 0; i < 12; i++) k.add(ball(0.24, 7, 5), i % 3 ? KIR : 0xf8a0b8, -0.2, 0.8 + r() * 1.5, -6.2 + i * 1.1);
    if (v % 4 < 2) { tas(k, v % 2 ? 2 : 1, 0x4a9a50, 0x68b866, -4, -3.4, 0.95); tas(k, v % 2 ? 3 : 0, 0x3f8a4a, 0x68b866, -4, 3.4, 0.95); }
    if (v % 4 !== 0) { const z = v % 4 === 1 ? 0 : 0; k.add(box(5.6, 7.4, 9), v === 3 ? FILD : TUG, -10, 3.7, z); if (v === 3) for (let i = 0; i < 6; i++) k.add(box(0.12, 7.2, 0.3), KOYU, -7.16, 3.7, z - 4.2 + i * 1.68).add(box(0.12, 0.3, 8.8), KOYU, -7.16, 1 + i * 1.3, z); else for (let i = 0; i < 12; i++) k.add(box(0.1, 0.3, 0.9), TUG2, -7.17, 0.8 + (i % 6) * 1.2, z - 4 + ((i * 5) % 9)); k.add(cone(6, 4.6, 4), 0x5a6478, -10, 9.6, z, 0, Math.PI / 4, 0, 0.8, 1, 1.15).add(box(1, 3.4, 1), TUG2, -10, 11, z + 2.4); for (const y of [2.6, 5.6]) for (const q of [-2.8, 0, 2.8]) k.add(box(0.14, 1.5, 1.3), 0xffe6a8, -7.12, y, z + q).add(box(0.18, 0.14, 1.5), BEYAZ, -7.1, y, z + q).add(box(0.18, 1.5, 0.14), BEYAZ, -7.1, y, z + q); }
    if (v % 4 === 2) { k.add(cyl(1.6, 1.8, 0.7, 16), GRI, -4, 0.6, 0).add(cyl(1.35, 1.35, 0.1, 16), 0x6ac0e0, -4, 0.98, 0).add(cyl(0.3, 0.4, 1.8, 8), GRI, -4, 1.6, 0).add(ball(0.5, 9, 7), 0x9adcf0, -4, 2.7, 0); } return k.build();
  });
}
export function bahceGateGeo() { // kapı: iki dev kale taşı, arada budanmış kemer ve taç
  return once('bahceGate', () => { const k = new Kit(); for (const s of [-1, 1]) { k.add(cyl(1.9, 2.3, 14, 18), s < 0 ? FILD : ABAN, s * 8.8, 7, 0).add(cyl(2.8, 2.2, 1.8, 18), s < 0 ? FILD : ABAN, s * 8.8, 14.8, 0).add(tor(2.1, 0.24, 7, 24), s < 0 ? LAC : KIR, s * 8.8, 2.4, 0, Math.PI / 2); for (let i = 0; i < 8; i++) k.add(box(1, 1.2, 0.7), s < 0 ? FILD : ABAN, s * 8.8 + Math.sin(i * 0.785) * 2.3, 16.2, Math.cos(i * 0.785) * 2.3, 0, i * 0.785); } for (let i = 0; i < 13; i++) k.add(ball(1.15, 9, 7), i % 2 ? CIT : 0x58a45a, -6 + i, 14.8 + Math.sin(i / 12 * Math.PI) * 1.2, 0).add(ball(0.3, 7, 5), i % 3 ? KIR : 0xf8a0b8, -6 + i, 14.6 + Math.sin(i / 12 * Math.PI) * 1.2, 1.1); k.add(tor(1.1, 0.46, 8, 18), SIMIT, 0, 16.6, 0.9); for (let i = -1; i <= 1; i++) k.add(cone(0.4, 1.2, 6), ALTIN, i * 0.8, 18.4, 0.9).add(ball(0.2, 7, 5), KIR, i * 0.8, 19, 0.9); return k.build(); });
}
export function cayArabaGeo(v = 0) { // çay arabası: simit ve çaydanlık taşır
  return once('cayAraba' + v, () => { const k = new Kit(), c = [0xf8b8c8, 0xa8d8e8, 0xf4e0a0][v % 3]; k.add(box(1.9, 0.18, 3), BEYAZ, 0, 1.8, 0).add(box(1.8, 0.16, 2.9), c, 0, 0.9, 0).add(box(1.96, 0.3, 3.06), c, 0, 1.62, 0); for (const s of [-1, 1]) { for (const z of [-1.3, 1.3]) k.add(cyl(0.07, 0.07, 1.6, 6), ALTIN, s * 0.85, 1.1, z).add(tor(0.26, 0.09, 6, 12), KOYU, s * 0.85, 0.32, z, 0, Math.PI / 2); } k.add(ball(0.34, 9, 7), BEYAZ, 0.4, 1.35, -0.6).add(cone(0.1, 0.4, 5), BEYAZ, 0.75, 1.4, -0.6, 0, 0, -0.9).add(ball(0.26, 8, 6), LAC, -0.4, 1.2, 0.5); return k.build(); });
}

// ---------------- Londra: metro ----------------
export function metYolGeo(len = 160) { // üç ray hattı, çakıl, peron kenarı ve sarı çizgi
  len = Math.round(len);
  return once('metYol' + len, () => { const k = new Kit(), zc = -len / 2; k.add(box(13.2, 0.1, len), 0x6a6670, 0, -0.06, zc); for (let z = -0.8; z > -len; z -= 1.6) for (const x of [-3, 0, 3]) k.add(box(2.3, 0.08, 0.5), 0x9a7a5a, x, 0.02, z); for (const x of [-3, 0, 3]) for (const s of [-0.75, 0.75]) k.add(box(0.14, 0.16, len), 0xd0d8e0, x + s, 0.12, zc); for (const s of [-1, 1]) k.add(box(1.7, 1.1, len), 0xc8c0b4, s * 5.9, 0.45, zc).add(box(0.3, 0.06, len), ALTIN, s * 5.3, 1.03, zc); return k.build(); });
}
export function peronGeo(v = 0) { // yan: çinili duvar, yuvarlak tabela, afişler, bekleyen yolcular; tavana kıvrılan kaburga (üst kısım 12,6'nın üstünde)
  return once('peron' + v, () => {
    const k = new Kit(), C = [0x2a8a7a, KIR, LAC, 0xe8a030][v % 4], r = rng(v + 61), T = [0xe0aa80, 0x8a5a3a, 0xf0c8a0]; k.add(box(0.8, 9.4, 14), BEYAZ, -2.2, 4.7, 0); for (const y of [1.6, 8.6]) k.add(box(0.86, 0.5, 14), C, -2.18, y, 0); for (let i = 0; i < 7; i++) k.add(box(0.84, 6.4, 0.08), 0xd8d4c8, -2.19, 5, -6.5 + i * 2.15);
    k.add(box(0.8, 5.6, 14), 0xf0ece0, -1.1, 11.6, 0, 0, 0, -0.42).add(box(7.9, 0.8, 14), 0xe4e0d4, 3.4, 14.6, 0, 0, 0, 0.08); for (const z of [-7, 0]) k.add(box(1.1, 9.4, 0.7), C, -2, 4.7, z).add(box(1.1, 5.9, 0.7), C, -0.95, 11.5, z, 0, 0, -0.42).add(box(7.8, 0.9, 0.7), C, 3.4, 14.3, z, 0, 0, 0.08); for (const z of [-3.5, 3.5]) k.add(box(1, 0.24, 3.6), 0xfff6d0, 2.6, 14.05, z);
    k.add(tor(1.25, 0.34, 8, 24), KIR, -1.7, 5.4, -3.4, 0, Math.PI / 2).add(box(0.3, 0.8, 4), LAC, -1.62, 5.4, -3.4).add(box(0.32, 0.2, 2.8), BEYAZ, -1.58, 5.4, -3.4); k.add(box(0.2, 3.2, 2.4), [0xf8c8d0, 0xa8d8e8, 0xf4e0a0, 0xc8e8b8][v % 4], -1.74, 4.8, 3.4).add(tor(0.7, 0.28, 7, 16), SIMIT, -1.6, 5, 3.4, 0, Math.PI / 2).add(box(0.24, 0.3, 1.8), C, -1.7, 3.6, 3.4);
    for (let i = 0; i < 4; i++) { const z = -5.6 + i * 3.4 + r(), c = [LAC, 0x5a4a5a, KIR, 0x4a7a5a][(i + v) % 4]; k.add(cyl(0.36, 0.46, 1.4, 8), c, -0.3, 1.7, z).add(ball(0.34, 8, 6), T[Math.floor(r() * 3)], -0.3, 2.7, z); if (i % 2) k.add(cyl(0.3, 0.34, 0.5, 10), KOYU, -0.3, 3.1, z).add(cyl(0.48, 0.48, 0.06, 12), KOYU, -0.3, 2.9, z); else k.add(cyl(0.04, 0.04, 1.4, 5), KOYU, 0.2, 1.6, z, 0.2); } return k.build();
  });
}
export function metGateGeo() { // kapı: tuğla istasyon cephesi, dev yuvarlak tabela
  return once('metGate', () => { const k = new Kit(); for (const s of [-1, 1]) { k.add(box(5, 16, 2.4), 0x9a3038, s * 9.6, 8, 0).add(box(5.4, 0.7, 2.8), BEYAZ, s * 9.6, 16, 0); for (const y of [3.4, 8, 12.4]) k.add(box(2.2, 2.6, 0.2), 0xffe6a8, s * 9.6, y, 1.24).add(box(2.6, 0.3, 0.4), BEYAZ, s * 9.6, y + 1.5, 1.3).add(box(0.16, 2.6, 0.26), BEYAZ, s * 9.6, y, 1.26); k.add(cyl(0.12, 0.12, 2.6, 6), KOYU, s * 9.6, 17.6, 0).add(box(1.8, 1.1, 0.08), s < 0 ? LAC : KIR, s * 9.6 + 0.9, 18.3, 0); } k.add(box(14.6, 3.4, 2.2), 0x9a3038, 0, 14.9, 0).add(box(15, 0.5, 2.6), BEYAZ, 0, 16.8, 0).add(tor(2, 0.55, 9, 30), KIR, 0, 17, 1.4).add(box(6.4, 1.2, 0.5), LAC, 0, 17, 1.6).add(tor(0.4, 0.17, 7, 14), SIMIT, 0, 17, 1.95); for (const x of [-2, -1, 1, 2]) k.add(box(0.5, 0.6, 0.1), BEYAZ, x, 17, 1.9); return k.build(); });
}
export const TREN = { r: 1.45, hd: 8 };
export function trenGeo(v = 0) { // metro treni: ön yüzü +z'de (martıya doğru gelir), merkezi ortada, boyu 16
  return once('trenGb' + v, () => { const k = new Kit(), c = [KIR, KIR, LAC][v % 3]; k.add(box(2.7, 4.4, 15.6), BEYAZ, 0, 2.9, 0).add(box(2.76, 1.3, 15.7), LAC, 0, 1.3, 0).add(cyl(1.35, 1.35, 15.5, 18), GRI, 0, 4.9, 0, Math.PI / 2, 0, 0, 1, 1, 0.62).add(box(2.74, 4.2, 0.6), c, 0, 2.9, 7.8).add(box(2, 1.5, 0.2), 0x2a3a50, 0, 3.9, 8.1).add(box(0.14, 1.5, 0.24), c, 0, 3.9, 8.12).add(box(1.4, 0.36, 0.2), 0xffd860, 0, 5, 8.1).add(tor(0.36, 0.12, 6, 16), BEYAZ, 0, 2.5, 8.14); for (const s of [-1, 1]) { k.add(ball(0.26, 9, 7), 0xfff6c0, s * 0.95, 1.7, 8.1).add(ball(0.16, 7, 5), KIR, s * 0.95, 2.3, 8.1); for (let i = 0; i < 5; i++) k.add(box(0.1, 1.4, 1.8), 0x3a5068, s * 1.36, 3.7, -5.8 + i * 2.8).add(box(0.12, 3.2, 0.7), c, s * 1.36, 2.9, -4.4 + i * 2.8); for (const z of [-5.6, 5.6]) k.add(cyl(0.5, 0.5, 0.3, 12), KOYU, s * 0.95, 0.5, z, 0, 0, Math.PI / 2); } return k.build(); });
}
export const isikGeo = (ok = true) => once('isik' + ok, () => { const k = new Kit(), c = ok ? 0x40e070 : 0xff4030, d = ok ? 0xc0ffd0 : 0xffc0a8; k.add(box(2.2, 0.08, 2.2), KOYU, 0, 0.22, 0).add(cyl(0.9, 0.9, 0.06, 20), c, 0, 0.3, 0); if (ok) for (const s of [-1, 1]) k.add(box(0.28, 0.05, 1), d, s * 0.3, 0.36, 0, 0, s * 0.7); else k.add(box(1.3, 0.05, 0.34), d, 0, 0.36, 0); k.add(box(2.2, 1, 0.5), KOYU, 0, 13.4, 0).add(ball(0.42, 12, 8), c, 0, 13.4, 0.3).add(tor(0.48, 0.08, 6, 16), d, 0, 13.4, 0.32).add(cyl(0.1, 0.1, 1.2, 6), KOYU, 0, 14.4, 0); return k.build(); }); // ray ışığı: zeminde ve tavanda (yeşil: boş ray)
export const DIREK = { r: 1.2, h: 7.6 };
export function tabelaGeo(v = 0) { // duran engel: yuvarlak metro tabelası, posta kutusu veya telefon kulübesi
  return once('tabelaGb' + v, () => { const k = new Kit(); if (v === 0) k.add(cyl(0.9, 1.1, 0.6, 14), KOYU, 0, 0.3, 0).add(cyl(0.2, 0.24, 4, 8), BEYAZ, 0, 2.4, 0).add(tor(1.15, 0.36, 9, 26), KIR, 0, 5.6, 0).add(box(3, 0.8, 0.5), LAC, 0, 5.6, 0).add(box(2, 0.22, 0.56), BEYAZ, 0, 5.6, 0); else if (v === 1) k.add(cyl(1.15, 1.2, 0.7, 18), KOYU, 0, 0.35, 0).add(cyl(1, 1, 5, 18), KIR, 0, 3.2, 0).add(cyl(1.2, 1.2, 0.34, 18), KIR, 0, 5.8, 0).add(ball(1.1, 16, 8), KIR, 0, 5.9, 0, 0, 0, 0, 1, 0.5, 1).add(box(1.1, 0.22, 0.2), KOYU, 0, 4.8, 0.96).add(box(0.9, 1.1, 0.1), BEYAZ, 0, 3.6, 0.98).add(box(0.5, 0.5, 0.14), ALTIN, 0, 2.3, 0.98);
    else { k.add(box(2.3, 6.4, 2.3), KIR, 0, 3.3, 0).add(box(2.5, 0.5, 2.5), KIR, 0, 6.5, 0).add(ball(1.3, 12, 6), KIR, 0, 6.7, 0, 0, 0, 0, 0.9, 0.5, 0.9).add(box(2.6, 0.3, 2.6), KOYU, 0, 0.15, 0).add(box(1.8, 0.4, 2.56), BEYAZ, 0, 6.1, 0); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) k.add(box(0.5, 1, 2.36), 0xa8d4e4, -0.62 + i * 0.62, 1.5 + j * 1.15, 0); } return k.build(); });
}
export function bavulGeo(v = 0) { // bavul arabası (simit taşır)
  return once('bavul' + v, () => { const k = new Kit(), c = [TUG, 0x3a7a8a, 0x8a5a9a][v % 3]; k.add(box(1.8, 0.2, 3), GRI, 0, 0.7, 0).add(box(1.6, 0.9, 1.3), c, 0, 1.25, -0.7).add(box(1.5, 0.7, 1.2), 0xd8a860, 0, 1.15, 0.75).add(box(0.2, 0.94, 1.34), ALTIN, 0.4, 1.25, -0.7).add(box(0.2, 0.94, 1.34), ALTIN, -0.4, 1.25, -0.7).add(box(0.5, 0.1, 0.16), KOYU, 0, 1.76, -0.7); for (const s of [-1, 1]) { k.add(cyl(0.06, 0.06, 1.6, 6), GRI, s * 0.8, 1.5, 1.45).add(tor(0.26, 0.1, 6, 12), KOYU, s * 0.85, 0.36, -1, 0, Math.PI / 2).add(tor(0.26, 0.1, 6, 12), KOYU, s * 0.85, 0.36, 1, 0, Math.PI / 2); } k.add(cyl(0.07, 0.07, 1.7, 6), GRI, 0, 2.3, 1.45, 0, 0, Math.PI / 2); return k.build(); });
}

// ---------------- Londra: açılan köprü ve fincanlar (kısa) ----------------
export function kopruGeo() { // iki kuleli köprü: kuleler yolun dışında, üst geçit 13'ün üstünde
  return once('kopruGb', () => { const k = new Kit(), T = 0xe0d4b8, D = 0xc8b898, M = 0x5aa0c8; for (const s of [-1, 1]) { const x = s * 8.6; k.add(cyl(3.4, 3.8, 2.4, 10), D, x, 0.6, 0).add(box(4, 15, 4), T, x, 9, 0).add(box(4.4, 0.5, 4.4), D, x, 8, 0).add(box(4.4, 0.6, 4.4), D, x, 16.4, 0).add(cone(2.9, 5, 4), 0x5a6a80, x, 19.2, 0, 0, Math.PI / 4).add(ball(0.3, 8, 6), ALTIN, x, 21.9, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(cyl(0.5, 0.5, 16, 8), D, x + a * 1.95, 9, b * 1.95).add(cone(0.65, 2.2, 8), 0x5a6a80, x + a * 1.95, 18, b * 1.95); for (const y of [5.4, 11.4]) k.add(box(1.5, 2.6, 0.2), 0x4a5a78, x, y, 2.05).add(box(0.2, 2.6, 0.26), BEYAZ, x, y, 2.08); for (let i = 0; i < 4; i++) k.add(box(0.36, 5.4, 0.36), M, x + s * (3.4 + i * 1.6), 5.8 - i * 0.7, 0, 0, 0, s * 0.3); } for (const z of [-1.2, 1.2]) k.add(box(13.4, 0.5, 0.4), M, 0, 13.6, z).add(box(13.4, 0.5, 0.4), M, 0, 15.8, z); for (let i = 0; i < 9; i++) k.add(box(0.24, 2.7, 0.3), BEYAZ, -5.6 + i * 1.4, 14.7, 1.2, 0, 0, i % 2 ? 0.5 : -0.5); k.add(tor(0.9, 0.36, 8, 18), SIMIT, 0, 14.7, 1.5); return k.build(); });
}
export const KANAT = { len: 6.5, y: 4.6 };
export const yolKanatGeo = () => once('yolKanat', () => { const k = new Kit(), L = KANAT.len; k.add(box(L, 0.8, 3.2), 0x5aa0c8, L / 2, 0, 0).add(box(L, 0.16, 2.8), 0x6a6e78, L / 2, 0.46, 0); for (const z of [-1.5, 1.5]) { k.add(box(L, 0.2, 0.2), BEYAZ, L / 2, 1.3, z); for (let i = 0; i < 6; i++) k.add(box(0.16, 1, 0.16), 0x5aa0c8, 0.5 + i * 1.1, 0.9, z); } for (let i = 0; i < 4; i++) k.add(box(0.8, 0.5, 0.12), i % 2 ? BEYAZ : KIR, 0.9 + i * 1.5, 0, 1.66).add(box(0.7, 0.06, 0.2), BEYAZ, 0.9 + i * 1.5, 0.57, 0); k.add(box(0.3, 1.1, 3.3), KIR, L - 0.1, 0, 0); return k.build(); }); // köprü kanadı: x=0'dan menteşeli, +x'e uzanır
export const FINC = { r: 1.45, down: -9 };
export function fincanGeo(v = 0) { // dev fincan ve tabağı, üstünde çay ve kaşık (üstü 7'de)
  return once('fincanGb' + v, () => { const k = new Kit(), c = [0xf8b8c8, 0xa8d8e8, 0xd8c0f0][v % 3], P = (x, y) => new THREE.Vector2(x, y); k.add(new THREE.LatheGeometry([P(0.0001, 0.9), P(0.75, 0.9), P(0.85, 1.3), P(1.15, 2.4), P(1.36, 4), P(1.42, 5.6), P(1.46, 5.7), P(1.3, 5.7), P(1.2, 5.3), P(0.0001, 5.3)], 26), BEYAZ, 0, 0, 0).add(tor(1.4, 0.12, 6, 28), ALTIN, 0, 5.7, 0, Math.PI / 2).add(tor(1.27, 0.14, 6, 28), c, 0, 3, 0, Math.PI / 2).add(cyl(1.24, 1.24, 0.1, 22), 0x9a4a20, 0, 5.36, 0).add(cyl(1.46, 0.9, 0.5, 26), c, 0, 0.6, 0); for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3; k.add(ball(0.32, 8, 6), c, Math.sin(a) * 1.28, 4.1, Math.cos(a) * 1.28, 0, a, 0, 1, 1, 0.35).add(ball(0.14, 6, 5), ALTIN, Math.sin(a) * 1.36, 4.1, Math.cos(a) * 1.36); } k.add(cyl(0.07, 0.07, 2, 6), GRI, 0.5, 6.1, 0.2, 0, 0, -0.45).add(ball(0.24, 8, 6), GRI, 0.95, 7, 0.2, 0, 0, 0, 0.7, 1, 0.4).add(tor(0.62, 0.15, 7, 18, Math.PI), BEYAZ, 1.2, 4, 0, 0, 0, -Math.PI / 2, 1.2, 1, 1); return k.build(); });
}

// önceden kurulacak çeşitler (main.js preBuild)
const loJobs = () => [
  () => satYolGeo(160), ...R4.map(v => () => bahceGeo(v)), () => bahceGateGeo(), ...[...R4, 4, 5, 6, 7].map(v => () => tasGeo(v)), () => atGeo(0), () => atGeo(1), () => golgeGeo(), ...R3.map(v => () => cayArabaGeo(v)),
  () => metYolGeo(160), ...R4.map(v => () => peronGeo(v)), () => metGateGeo(), ...R3.map(v => () => trenGeo(v)), () => isikGeo(true), () => isikGeo(false), ...R3.map(v => () => tabelaGeo(v)), ...R3.map(v => () => bavulGeo(v)),
  () => kopruGeo(), () => yolKanatGeo(), ...R3.map(v => () => fincanGeo(v)),
];
const JOBS = { londra: loJobs };
export const englandJobs = id => (JOBS[id] || (() => []))();
export const englandWarm = (vcMat, id) => englandJobs(id).map(j => new THREE.Mesh(j(), vcMat));
