import * as THREE from 'three';
import { Kit, onceSteps, steps } from './util.js';

// ---------------- İspanya modelleri (uzun yolculuklar ve kısa parçalar) ----------------
// france.js ile aynı kurallar: hepsi önbellekli, rastgelelik çeşidin kendi tohumundan, malzeme vcMat.
// Yönler: araçların burnu -z'de, yerel y=0 zemin. Uzun parçalar z=0'dan -len'e uzanır.
// Şeridi kesen her şey ya yerel 8,4'ün altında ya 12,5'in üstünde: kamera aradan geçer.
const rng = (seed) => { let s = (seed * 2654435761 + 1013904223) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const cache = new Map();
const slow = (key, build) => onceSteps(cache, key, build); // uzun maket: boşta adım adım kurulur (util.js)
const once = (key, build) => { if (!cache.has(key)) cache.set(key, build()); return cache.get(key); };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), tor = (r, q, a = 6, b = 16, arc = Math.PI * 2) => new THREE.TorusGeometry(r, q, a, b, arc);
const KIR = 0xe0362e, SARI = 0xffc42e, BEYAZ = 0xfdf6e8, KOYU = 0x2e2a36, KUM = 0xe8cfa0, TAS = 0xd8bc8c, SIMIT = 0xc8793a, ALTIN = 0xffc23a;
const MOZ = [0x2a8ad0, 0x38b8a8, 0xffc42e, 0xf0704a, 0xe85a8a, 0x7ac050, 0xfdf6e8]; // mozaik renkleri
const R3 = [0, 1, 2], R4 = [0, 1, 2, 3];

// ---------------- Barselona: mozaik parkı ----------------
export const ES_HW = 6.6, ES_W = 14;
export function mozYolGeo(len = 160) { // kum rengi yol, mozaik çiçekler, dalgalı bank
  len = Math.round(len);
  return slow('mozYol' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 29); k.add(box(13.2, 0.1, len), KUM, 0, -0.06, zc);
    for (let j = 0, z = -5; (yield, z > -len + 3); z -= 8, j++) { const x = [-3, 0, 3][j % 3], c = MOZ[j % 6]; k.add(cyl(1.15, 1.15, 0.03, 16), BEYAZ, x, 0.01, z); for (let i = 0; i < 7; i++) k.add(cyl(0.34, 0.34, 0.03, 8), c, x + Math.cos(i * 0.898) * 0.75, 0.035, z + Math.sin(i * 0.898) * 0.75); k.add(cyl(0.34, 0.34, 0.03, 10), SARI, x, 0.04, z); }
    for (let i = 0; (yield, i < len * 0.5); i++) k.add(box(0.34 + r() * 0.2, 0.02, 0.34), [0xd8bc8c, 0xf2deb4][i % 2], -4.8 + r() * 9.6, 0.004, -r() * len, 0, r() * 3);
    for (const s of [-1, 1]) for (let i = 0, z = -0.5; (yield, z > -len); z -= 1, i++) { const x = s * (5.7 + Math.sin(z * 0.45) * 0.3); k.add(box(0.8, 0.8, 1.04), MOZ[(i * 3 + (s > 0 ? 2 : 0)) % 7], x, 0.35, z).add(box(0.36, 1.2, 1.04), MOZ[(i * 5 + 1) % 7], x + s * 0.5, 1, z); } return yield* k.buildSteps();
  });
}
export function sekerEvGeo(v = 0) { // yan: kremalı çatılı masal evi, eğik taş sütunlar, çamlar (ön yüzü +x)
  return once('sekerEv' + v, () => {
    const k = new Kit(), r = rng(v * 9 + 3); k.add(box(13, 0.6, 14), 0x8ab85a, -7, 0.15, 0); const C = [0xe8c49a, 0xf0d4b0, 0xd8a880, 0xf4dcc0][v % 4], Q = MOZ[v % 6];
    if (v % 2 === 0) { k.add(cyl(3.6, 4, 7, 14), C, -7, 3.6, 0).add(ball(4.3, 16, 9), Q, -7, 7.2, 0, 0, 0, 0, 1, 0.7, 1).add(tor(4, 0.5, 7, 24), BEYAZ, -7, 7, 0, Math.PI / 2).add(cyl(0.9, 1.4, 4, 10), BEYAZ, -7, 11.4, 0).add(ball(1, 10, 7), KIR, -7, 13.6, 0).add(cone(0.4, 1.4, 6), ALTIN, -7, 15, 0); for (let i = 0; i < 12; i++) { const a = -1.4 + i * 0.25; k.add(ball(0.34, 7, 5), MOZ[(i * 2 + v) % 7], -7 + Math.cos(a) * 3.9, 8.6 + (i % 3) * 0.5, Math.sin(a) * 3.9); } for (const z of [-2, 0, 2]) k.add(cyl(0.7, 0.7, 0.2, 12), 0x4a90b8, -3.2 - Math.abs(z) * 0.2, 4.4, z, 0, 0, Math.PI / 2).add(tor(0.75, 0.14, 6, 16), BEYAZ, -3.1 - Math.abs(z) * 0.2, 4.4, z, 0, Math.PI / 2); k.add(box(0.2, 2.6, 1.6), 0x7a4a30, -3.1, 1.7, 0); }
    else { for (let i = 0; i < 5; i++) { const z = -5.6 + i * 2.8; k.add(cyl(0.6, 0.85, 6.4, 8), TAS, -2.6, 3.4, z, 0, 0, 0.16).add(cyl(1.3, 0.6, 1.3, 8), 0xc8a874, -3.2, 7, z); for (let j = 0; j < 4; j++) k.add(ball(0.4, 6, 4), [0xc8a874, 0xe4cca0][j % 2], -2.1 - j * 0.24, 1.2 + j * 1.5, z + 0.4); } k.add(box(4.4, 1, 14), 0xc8a874, -4, 8, 0); for (let i = 0; i < 8; i++) k.add(box(0.5, 0.9, 1.6), MOZ[(i + v) % 7], -1.8, 8.5, -6 + i * 1.72); k.add(cyl(0.3, 0.4, 5, 6), 0x8a6444, -5, 10.5, 3).add(ball(2, 9, 6), 0x3f8a4a, -5, 13.4, 3, 0, 0, 0, 1.2, 0.7, 1.2).add(cyl(0.3, 0.4, 4, 6), 0x8a6444, -5, 10, -3).add(ball(1.8, 9, 6), 0x5aa050, -5, 12.6, -3, 0, 0, 0, 1.2, 0.7, 1.2); }
    for (let i = 0; i < 4; i++) k.add(ball(0.6, 7, 5), [0x5aa050, 0x3f8a4a][i % 2], -1.3, 0.7, -5.4 + i * 3.6 + r()).add(ball(0.18, 6, 4), MOZ[i], -0.9, 1.1, -5.2 + i * 3.6); return k.build();
  });
}
export function mozGateGeo() { // kapı: iki mozaik kule, arada dalgalı mozaik kiriş
  return once('mozGate', () => { const k = new Kit(); for (const s of [-1, 1]) { k.add(cyl(1.6, 2.4, 14, 12), 0xe8c49a, s * 8.8, 7, 0).add(ball(2.2, 14, 9), s < 0 ? 0x2a8ad0 : KIR, s * 8.8, 14.6, 0, 0, 0, 0, 1, 0.8, 1).add(cyl(0.7, 0.9, 3.4, 10), BEYAZ, s * 8.8, 17.6, 0).add(ball(0.7, 10, 7), SARI, s * 8.8, 19.5, 0); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1 + i * 0.5, R = 2.36 - y * 0.055; k.add(ball(0.32, 6, 5), MOZ[i % 7], s * 8.8 + Math.sin(a) * R, y, Math.cos(a) * R, 0, a, 0, 1, 1, 0.5); } } for (let i = 0; i < 15; i++) { const x = -7 + i, y = 15 + Math.sin(i * 0.9) * 0.5; k.add(box(1.06, 2.2, 1.8), MOZ[(i * 3) % 7], x, y, 0).add(ball(0.5, 7, 5), BEYAZ, x, y + 1.2, 0); } k.add(tor(1.15, 0.48, 8, 18), SIMIT, 0, 15, 1.2); return k.build(); });
}
export const YEL = { men: 4.4, r: 5.5 };
export const yelKolGeo = (v = 0) => once('yelKol' + v, () => { // yelpazenin tek kanadı: z ekseninde döner, boyu +y'ye uzanır
  const k = new Kit(), s = new THREE.Shape(); s.moveTo(-0.16, 0); s.lineTo(-1.0, YEL.r - 0.4); s.quadraticCurveTo(0, YEL.r + 0.5, 1.0, YEL.r - 0.4); s.lineTo(0.16, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }); k.add(g, v ? SARI : KIR, 0, 0, -0.05).add(box(1.5, 0.5, 0.18), v ? KIR : SARI, 0, YEL.r - 1, 0).add(box(0.2, YEL.r, 0.2), 0x7a4a30, 0, YEL.r / 2, 0.05).add(ball(0.3, 7, 5), BEYAZ, 0, YEL.r - 2.2, 0.06, 0, 0, 0, 1, 1, 0.4); return k.build();
});
export const yelAyakGeo = () => once('yelAyak', () => { const k = new Kit(); k.add(cyl(0.9, 1.2, 1.2, 12), 0x38b8a8, 0, 0.6, 0).add(tor(0.95, 0.16, 6, 18), SARI, 0, 1.1, 0, Math.PI / 2).add(ball(0.6, 12, 8), ALTIN, 0, 1.4, 0.2).add(cyl(0.2, 0.2, 1, 8), KIR, 0, 1.4, 0.3, Math.PI / 2); for (let i = 0; i < 8; i++) k.add(ball(0.2, 6, 5), MOZ[i % 7], Math.sin(i * 0.785) * 1.05, 0.5, Math.cos(i * 0.785) * 1.05); return k.build(); });
export const SUT = { r: 1.2, h: 7.6 };
export function mozSutunGeo(v = 0) { // mozaik baca-sütun (engel)
  return once('mozSutun' + v, () => { const k = new Kit(), c = [0xfdf6e8, 0xf4dcc0, 0xe8f0e8][v % 3]; k.add(cyl(0.85, 1.2, 4.8, 12), c, 0, 2.4, 0).add(cyl(1.2, 1.3, 0.5, 12), MOZ[v], 0, 0.25, 0); for (let i = 0; i < 22; i++) { const a = i * 2.4, y = 0.8 + i * 0.18, R = 1.2 - y * 0.07; k.add(ball(0.24, 6, 4), MOZ[(i + v) % 6], Math.sin(a) * R, y, Math.cos(a) * R, 0, a, 0, 1, 1, 0.45); } k.add(tor(0.95, 0.2, 6, 18), BEYAZ, 0, 4.9, 0, Math.PI / 2).add(cone(1.15, 2.2, 12), MOZ[(v + 3) % 6], 0, 6, 0).add(ball(0.42, 10, 7), ALTIN, 0, 7.2, 0); return k.build(); });
}
export function semenderGeo(v = 0) { // mozaik semender, sırtında simit tepsisi
  return once('semender' + v, () => { const k = new Kit(), c = [0x2a8ad0, 0x38b8a8, 0xf0704a][v % 3], d = [SARI, 0xf0704a, 0xfdf6e8][v % 3]; k.add(ball(0.9, 12, 8), c, 0, 0.95, 0, 0, 0, 0, 0.95, 0.65, 1.6).add(ball(0.6, 11, 8), c, 0, 1.2, -1.8, 0, 0, 0, 1, 0.8, 1.15); for (let i = 0; i < 4; i++) k.add(ball(0.44 - i * 0.08, 8, 6), i % 2 ? d : c, Math.sin(i * 0.8) * 0.3, 0.75 - i * 0.1, 1.5 + i * 0.5); for (let i = 0; i < 9; i++) k.add(ball(0.2, 6, 4), i % 2 ? d : BEYAZ, ((i % 3) - 1) * 0.5, 1.4 - Math.abs((i % 3) - 1) * 0.14, -0.9 + Math.floor(i / 3) * 0.8, 0, 0, 0, 1, 0.5, 1); for (const s of [-1, 1]) { k.add(ball(0.2, 8, 6), BEYAZ, s * 0.34, 1.6, -2.1).add(ball(0.1, 6, 4), KOYU, s * 0.36, 1.66, -2.26); for (const z of [-1, 0.9]) k.add(cyl(0.17, 0.2, 0.9, 7), c, s * 0.95, 0.55, z, 0, 0, s * 0.8).add(ball(0.26, 7, 5), d, s * 1.25, 0.2, z, 0, 0, 0, 1, 0.5, 1.2); } k.add(cyl(0.95, 0.85, 0.16, 16), 0xc89a5e, 0, 1.72, 0.1).add(tor(0.95, 0.08, 6, 20), 0xa87a48, 0, 1.8, 0.1, Math.PI / 2); return k.build(); });
}

// ---------------- Barselona: fiesta sokağı ----------------
export function fieYolGeo(len = 160) { // dalga desenli yürüyüş yolu, konfeti
  len = Math.round(len);
  return once('fieYol' + len, () => { const k = new Kit(), zc = -len / 2, r = rng(len + 53); k.add(box(13.2, 0.1, len), 0xe4d4bc, 0, -0.06, zc); for (let z = -1; z > -len; z -= 2) for (let i = 0; i < 6; i++) k.add(box(1.7, 0.03, 0.5), [0xc8b094, 0xb89c80][i % 2], -4.4 + i * 1.76, 0.004, z + Math.sin(i * 1.05) * 0.5, 0, Math.cos(i * 1.05) * 0.3); for (let i = 0; i < len * 0.6; i++) k.add(box(0.2, 0.02, 0.14), MOZ[i % 7], -4.8 + r() * 9.6, 0.03, -r() * len, 0, r() * 3); for (const s of [-1, 1]) k.add(box(1.3, 0.4, len), 0xc8b094, s * 6.2, 0.12, zc).add(box(0.2, 0.44, len), KIR, s * 5.5, 0.12, zc); return k.build(); });
}
export function fieEvGeo(v = 0) { // yan: renkli apartman, demir balkonlar, çiçek ve kumaşlar, altta tezgâh; balkonda seyirci (ön yüzü +x)
  return once('fieEv' + v, () => {
    const k = new Kit(), C = [0xf4b860, 0xf09a78, 0xf8dca0, 0xe8d0b8][v % 4], A = [KIR, 0x2a8ad0, 0x38a868, 0xe85a8a][v % 4], r = rng(v + 91), T = [0xe0aa80, 0x8a5a3a, 0xf0c8a0]; k.add(box(7, 13, 13.7), C, -4.6, 6.5, 0).add(box(7.8, 0.6, 14), BEYAZ, -4.4, 13.2, 0); for (let i = 0; i < 7; i++) k.add(tor(0.8, 0.2, 6, 12, Math.PI), BEYAZ, -0.7, 13.5, -6 + i * 2, 0, Math.PI / 2);
    for (let i = 0; i < 4; i++) { const z = -5.1 + i * 3.4; for (const y of [6, 9.8]) { k.add(box(0.12, 2.5, 1.3), 0x5a8a7a, -1.06, y + 0.2, z).add(box(0.9, 0.16, 2.3), 0xd8c8b0, -0.7, y - 1.1, z).add(box(0.1, 0.9, 2.3), KOYU, -0.26, y - 0.6, z); if ((i + v + y | 0) % 3 === 0) k.add(box(0.08, 1.5, 1.7), (i + v) % 2 ? KIR : SARI, -0.18, y - 1.1, z).add(box(0.1, 0.5, 1.7), (i + v) % 2 ? SARI : KIR, -0.17, y - 1.1, z); else if ((i + v + y | 0) % 3 === 1) for (let j = -1; j <= 1; j++) k.add(ball(0.3, 6, 5), [KIR, 0xe85a8a, 0x3f9a4a][j + 1], -0.24, y - 0.3, z + j * 0.7); else k.add(cyl(0.3, 0.36, 1, 8), A, -0.6, y - 0.4, z).add(ball(0.3, 8, 6), T[Math.floor(r() * 3)], -0.6, y + 0.4, z); } k.add(box(0.14, 2.8, 2), 0xffe2a0, -1.06, 1.9, z); }
    for (const z of [-3.4, 3.4]) { for (let i = 0; i < 4; i++) k.add(box(2, 0.12, 1), i % 2 ? BEYAZ : A, -0.2, 3.7, z - 1.5 + i, 0, 0, -0.3); k.add(box(1.3, 1.1, 3.6), 0x9a6a40, 0.1, 0.8, z); for (let i = 0; i < 5; i++) k.add(ball(0.26, 7, 5), [0xff9a2e, KIR, 0x7ac050][(i + v) % 3], 0.2, 1.5, z - 1.3 + i * 0.65); } return k.build();
  });
}
export function fieGateGeo() { // kapı: iki tuğla kule ve zafer kemeri, sarı kırmızı flamalar
  return once('fieGate', () => { const k = new Kit(), T = 0xc8684a; for (const s of [-1, 1]) { k.add(box(5, 13, 3), T, s * 9.3, 6.5, 0).add(box(5.4, 0.6, 3.4), BEYAZ, s * 9.3, 12.6, 0).add(ball(1.2, 12, 8), 0x2a8ad0, s * 9.3, 19, 0).add(cyl(1.3, 1.5, 2, 10), T, s * 9.3, 17.4, 0); for (const y of [3, 7, 10.6]) k.add(box(1.7, 2, 0.2), y === 7 ? SARI : BEYAZ, s * 9.3, y, 1.55).add(ball(0.4, 8, 6), KIR, s * 9.3, y, 1.66, 0, 0, 0, 1, 1, 0.4); for (let i = 0; i < 3; i++) k.add(box(0.9, 3, 0.1), i === 1 ? SARI : KIR, s * 5.6 + (i - 1) * 0.9 * s, 12.2 + (i === 1 ? 0 : 0.2), 1.6); } k.add(box(23.6, 3, 3), T, 0, 15, 0).add(box(24, 0.6, 3.4), BEYAZ, 0, 16.7, 0).add(tor(1.05, 0.44, 8, 18), SIMIT, 0, 15, 1.7); for (let i = -4; i <= 4; i++) if (i) k.add(ball(0.55, 9, 6), MOZ[(i + 5) % 7], i * 1.5, 15, 1.55, 0, 0, 0, 1, 1, 0.3); return k.build(); });
}
export const BOGA = { r: 1.4, hd: 2.1 };
export function bogaGeo(v = 0) { // koşan sevimli boğa (yüzü +z'de, martıya doğru gelir), burnunda simit halka
  return once('boga' + v, () => { const k = new Kit(), c = [0x4a3a40, 0x7a4a34, 0x3a3440][v % 3]; k.add(ball(1.3, 14, 10), c, 0, 2.5, -0.5, 0, 0, 0, 0.95, 0.95, 1.5).add(ball(1.15, 13, 9), c, 0, 3.1, 0.5, 0, 0, 0, 1, 1, 1).add(ball(0.85, 13, 9), c, 0, 2.9, 1.75).add(ball(0.56, 11, 8), 0xe8b8a0, 0, 2.5, 2.4, 0, 0, 0, 1, 0.75, 0.7).add(tor(0.34, 0.12, 7, 16), SIMIT, 0, 2.15, 2.75).add(cyl(0.07, 0.05, 1.6, 5), c, 0, 3.4, -2.4, -0.9).add(ball(0.22, 7, 5), KOYU, 0, 4, -3); for (const s of [-1, 1]) { k.add(cyl(0.17, 0.24, 0.8, 8), BEYAZ, s * 0.85, 3.6, 1.6, 0, 0, -s * 1.1).add(cone(0.18, 0.8, 8), BEYAZ, s * 1.22, 4.1, 1.65, 0, 0, -s * 0.15).add(ball(0.26, 8, 6), BEYAZ, s * 0.36, 3.25, 2.38).add(ball(0.13, 7, 5), KOYU, s * 0.34, 3.22, 2.6).add(box(0.5, 0.12, 0.1), KOYU, s * 0.4, 3.56, 2.5, 0, 0, s * 0.35).add(ball(0.3, 7, 5), c, s * 0.98, 3.1, 1.5, 0, 0, 0, 1.2, 0.5, 0.7); for (const z of [-1.5, 0.6]) k.add(cyl(0.28, 0.22, 1.6, 8), c, s * 0.65, 0.95, z, z > 0 ? -0.4 : 0.4).add(cyl(0.25, 0.28, 0.3, 8), KOYU, s * 0.65, 0.2, z + (z > 0 ? 0.3 : -0.3)); } for (let i = 0; i < 5; i++) k.add(ball(0.26, 7, 5), MOZ[i], Math.sin(i - 2) * 0.95, 3.9 - Math.abs(i - 2) * 0.25, 0.9); return k.build(); });
}
export const pelerinGeo = () => once('pelerin', () => { const k = new Kit(); for (let i = 0; i < 6; i++) k.add(box(0.46, 3.2 + (i % 2) * 0.2, 0.14), i % 2 ? KIR : 0xc42a26, -1.1 + i * 0.44, 2.2, Math.sin(i * 1.4) * 0.14).add(box(0.46, 0.26, 0.18), SARI, -1.1 + i * 0.44, 0.65 - (i % 2) * 0.1, Math.sin(i * 1.4) * 0.14); k.add(cyl(0.09, 0.09, 3, 7), 0x8a5a34, 0, 3.9, 0, 0, 0, Math.PI / 2).add(box(0.2, 0.2, 0.3), ALTIN, 1.5, 3.9, 0).add(box(0.2, 0.2, 0.3), ALTIN, -1.5, 3.9, 0); for (const s of [-1, 1]) k.add(cyl(0.08, 0.12, 3.9, 6), 0x8a5a34, s * 1.35, 1.95, 0); return k.build(); }); // askıda kırmızı pelerin (üstü 4'te: üstünden uçulur)
export const ZIL = { r: 1.2, h: 7.4 };
export function dansciGeo(v = 0) { // dev flamenko dansçısı heykeli (engel)
  return once('dansci' + v, () => { const k = new Kit(), c = [KIR, 0xe85a8a, 0x2a8ad0][v % 3], T = [0xe0aa80, 0xc88a60, 0xf0c8a0][v % 3]; for (let i = 0; i < 4; i++) k.add(cone(1.25 - i * 0.2, 1.3, 14), i % 2 ? BEYAZ : c, 0, 0.75 + i * 0.75, 0).add(tor(1.16 - i * 0.2, 0.1, 5, 20), i % 2 ? c : BEYAZ, 0, 0.2 + i * 0.75, 0, Math.PI / 2); k.add(cyl(0.5, 0.42, 1.5, 11), c, 0, 4.2, 0).add(ball(0.5, 12, 9), T, 0, 5.6, 0).add(ball(0.54, 12, 8), KOYU, 0, 5.75, -0.12).add(ball(0.26, 8, 6), KOYU, 0, 6.2, -0.35).add(ball(0.24, 8, 6), KIR, 0.4, 6, 0.1); for (const s of [-1, 1]) k.add(ball(0.07, 6, 4), KOYU, s * 0.18, 5.62, 0.47).add(cyl(0.12, 0.12, 1.3, 7), T, s * 0.66, 5.2, 0, 0, 0, -s * 0.7).add(cyl(0.11, 0.11, 1.1, 7), T, s * 0.72, 6.2, 0, 0, 0, s * 0.6).add(ball(0.22, 8, 6), 0x8a3a2a, s * 0.4, 6.8, 0.06); return k.build(); });
}
export function churroGeo(v = 0) { // churro arabası (simit taşır)
  return once('churro' + v, () => { const k = new Kit(), c = [KIR, 0x38a868, 0x2a8ad0][v % 3]; k.add(box(1.9, 1, 2.8), c, 0, 1.1, 0).add(box(2, 0.2, 2.9), BEYAZ, 0, 1.68, 0).add(box(1.94, 0.2, 2.84), SARI, 0, 0.75, 0); for (let i = 0; i < 4; i++) k.add(cyl(0.1, 0.1, 1.1, 6), 0xd89a4a, -0.6 + i * 0.16, 2, 1.1, 0.2, 0, (i - 1.5) * 0.2); for (const s of [-1, 1]) for (const z of [-0.9, 0.9]) k.add(cyl(0.42, 0.42, 0.2, 14), KOYU, s * 1, 0.45, z, 0, 0, Math.PI / 2).add(cyl(0.2, 0.2, 0.24, 10), SARI, s * 1, 0.45, z, 0, 0, Math.PI / 2); return k.build(); });
}

// ---------------- Barselona: dondurma ve plaj topları (kısa) ----------------
export const DOND = { r: 1.43 };
export function kulahGeo(v = 0) { // dev dondurma: kupada üç top (yerel boy 8)
  return once('kulahB' + v, () => { const k = new Kit(), P = [[0xf8a0b8, 0xfdf6e8, 0x8a5a3a], [0xa8e0c0, 0xf8dc80, 0xf0704a], [0xc8a8f0, 0xf8a0b8, 0xfdf6e8]][v % 3]; k.add(cyl(1.35, 0.9, 2.4, 16), 0xe0a860, 0, 1.2, 0); for (let i = 0; i < 8; i++) k.add(box(0.1, 2.4, 0.1), 0xb87a3c, Math.sin(i * 0.785) * 1.16, 1.2, Math.cos(i * 0.785) * 1.16, 0.19 * Math.cos(i * 0.785), 0, -0.19 * Math.sin(i * 0.785)); k.add(tor(1.36, 0.14, 6, 24), 0xb87a3c, 0, 2.4, 0, Math.PI / 2).add(ball(1.42, 16, 11), P[0], 0, 3.2, 0).add(ball(1.22, 15, 10), P[1], 0.1, 4.8, 0).add(ball(0.98, 14, 10), P[2], -0.06, 6.2, 0); for (let i = 0; i < 8; i++) k.add(ball(0.3, 7, 5), P[0], Math.sin(i * 0.785) * 1.22, 2.6 - (i % 2) * 0.24, Math.cos(i * 0.785) * 1.22); for (let i = 0; i < 12; i++) k.add(box(0.1, 0.3, 0.1), MOZ[i % 7], Math.sin(i * 2.4) * 0.9, 5 + (i % 4) * 0.42, Math.cos(i * 2.4) * 0.95, i, i); k.add(ball(0.34, 10, 8), KIR, 0, 7.3, 0).add(cyl(0.04, 0.04, 0.7, 5), 0x4a8a44, 0.08, 7.7, 0, 0, 0, -0.3); for (const s of [-1, 1]) k.add(ball(0.16, 8, 6), KOYU, s * 0.4, 4.95, 1.14); k.add(tor(0.3, 0.07, 5, 12, Math.PI), KOYU, 0.05, 4.6, 1.2, 0, 0, Math.PI); return k.build(); });
}
export const birikintiGeo = (v = 0) => once('birikinti' + v, () => { const k = new Kit(), c = [0xf8a0b8, 0xa8e0c0, 0xc8a8f0][v % 3]; k.add(cyl(1.7, 1.7, 0.16, 20), c, 0, 0.1, 0, 0, 0, 0, 1, 1, 0.9); for (let i = 0; i < 6; i++) k.add(cyl(0.5, 0.5, 0.15, 12), c, Math.sin(i * 1.05) * 1.6, 0.09, Math.cos(i * 1.05) * 1.5); return k.build(); });
export const TOPB = { r: 1.43 };
export function plajTopGeo(v = 0) { // dev plaj topu (merkezi 0)
  return once('plajTop' + v, () => { const k = new Kit(), C = [[KIR, BEYAZ, 0x2a8ad0, SARI], [0xf0704a, BEYAZ, 0x38b8a8, 0xe85a8a], [0x7ac050, BEYAZ, 0xe85a8a, 0x2a8ad0]][v % 3]; for (let i = 0; i < 8; i++) k.add(new THREE.SphereGeometry(1.43, 4, 14, i * Math.PI / 4, Math.PI / 4), C[i % 4], 0, 0, 0); for (const s of [-1, 1]) k.add(cyl(0.34, 0.34, 0.1, 14), BEYAZ, 0, s * 1.4, 0); return k.build(); });
}
export const trambolinGeo = (v = 0) => once('trambolin' + v, () => { const k = new Kit(), c = [KIR, 0x2a8ad0, 0x38a868][v % 3]; k.add(tor(1.3, 0.24, 8, 24), c, 0, 0.5, 0, Math.PI / 2).add(cyl(1.25, 1.25, 0.1, 20), KOYU, 0, 0.56, 0); for (let i = 0; i < 8; i++) k.add(ball(0.18, 6, 5), i % 2 ? BEYAZ : SARI, Math.sin(i * 0.785) * 1.4, 0.62, Math.cos(i * 0.785) * 1.4); return k.build(); });

// önceden kurulacak çeşitler (main.js preBuild)
const baJobs = () => [
  steps(() => mozYolGeo(160)), ...R4.map(v => () => sekerEvGeo(v)), () => mozGateGeo(), ...[0, 1].map(v => () => yelKolGeo(v)), () => yelAyakGeo(), ...R3.map(v => () => mozSutunGeo(v)), ...R3.map(v => () => semenderGeo(v)),
  () => fieYolGeo(160), ...R4.map(v => () => fieEvGeo(v)), () => fieGateGeo(), ...R3.map(v => () => bogaGeo(v)), () => pelerinGeo(), ...R3.map(v => () => dansciGeo(v)), ...R3.map(v => () => churroGeo(v)),
  ...R3.map(v => () => kulahGeo(v)), ...R3.map(v => () => birikintiGeo(v)), ...R3.map(v => () => plajTopGeo(v)), ...R3.map(v => () => trambolinGeo(v)),
];
const JOBS = { barselona: baJobs };
export const spainJobs = id => (JOBS[id] || (() => []))();
export const spainWarm = (vcMat, id) => spainJobs(id).map(j => new THREE.Mesh(j(), vcMat));
