import * as THREE from 'three';
import { Kit } from './util.js';
import { stick } from './models.js';

// ---------------- Brezilya modelleri (uzun yolculuklar ve kısa parçalar) ----------------
// egypt.js ile aynı kurallar: hepsi önbellekli (aynı çeşit aynı geometri), rastgelelik çeşidin kendi tohumundan, malzeme vcMat.
// Yönler: araçların burnu -z'de (martıyla aynı yöne gider), yerel y=0 zemin. Uzun parçalar z=0'dan -len'e uzanır.
// Şeridi kesen her şey ya yerel 8,4'ün altında ya 12,5'in üstünde: kamera aradan geçer.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rng = (seed) => { let s = (seed * 2654435761 + 1013904223) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const cache = new Map();
const once = (key, build) => { if (!cache.has(key)) cache.set(key, build()); return cache.get(key); };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), rock = (r) => new THREE.DodecahedronGeometry(r, 0), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), tor = (r, q, a = 6, b = 14, arc) => new THREE.TorusGeometry(r, q, a, b, arc);

const PINK = 0xf0409a, TEAL = 0x18b8b0, YEL = 0xffc928, GRN = 0x1f9a4a, BLUE = 0x2a5cd0, ORG = 0xff7a28, PUR = 0x8a3ac8, WHITE = 0xfbf6ea, DARK = 0x2a2430, WOOD = 0x7a4e2c, WOOD_D = 0x5a3820;
const FEST = [PINK, TEAL, YEL, GRN, ORG, PUR, BLUE];
const SKIN = [0x8a5a3a, 0xc8905c, 0x6a422a, 0xe0b080];

// seyirci tribünü (yan süs): ön yüzü +x, z boyu TRIB_W, basamaklar dışa doğru yükselir
export const TRIB_W = 16;
export function tribunGeo(v = 0, stad = false) {
  return once('tribun' + v + stad, () => {
    const k = new Kit(), r = rng(v * 17 + (stad ? 91 : 3)), W = TRIB_W, C = stad ? [YEL, GRN, YEL, WHITE, BLUE] : FEST;
    k.add(box(0.5, 2.2, W), stad ? 0xe8e8ea : [PINK, TEAL, YEL, PUR][v % 4], 0, 1.1, 0);
    if (stad) for (let i = 0; i < 4; i++) k.add(box(0.1, 1.3, 3.2), [GRN, 0xe23a3a, BLUE, YEL][(i + v) % 4], 0.3, 1.1, -6 + i * 4).add(ball(0.3, 6, 5), WHITE, 0.36, 1.1, -6 + i * 4, 0, 0, 0, 0.3, 1, 1);
    else for (let i = 0; i < 8; i++) k.add(cone(0.5, 1.1, 4), i % 2 ? WHITE : YEL, 0.28, 1.1, -7 + i * 2, 0, 0, 0, 0.3, 1, 1);
    for (let j = 0; j < 6; j++) {
      const x = -1.6 - j * 1.9, y = 1.4 + j * 1.5; k.add(box(1.9, y + 0.2, W), j % 2 ? 0xd8d2c6 : 0xc8c0b2, x, y / 2, 0);
      for (let z = -W / 2 + 0.7; z < W / 2; z += 1.25) { if (r() < 0.1) continue; const c = C[Math.floor(r() * C.length)], h = r() * 0.3, dz = (r() - 0.5) * 0.3; k.add(box(0.7, 1.0, 0.75), c, x, y + 0.7 + h, z + dz).add(ball(0.32, 6, 5), SKIN[Math.floor(r() * 4)], x, y + 1.5 + h, z + dz); if (r() < 0.3) k.add(box(0.16, 0.9, 0.16), SKIN[0], x + 0.2, y + 1.9 + h, z + dz + 0.42, 0, 0, 0.2); else if (r() < 0.12) k.add(box(0.06, 1.6, 0.06), WOOD, x, y + 2.3 + h, z + dz - 0.4).add(box(0.05, 0.7, 1.1), FEST[Math.floor(r() * 7)], x, y + 2.8 + h, z + dz + 0.1); }
    }
    k.add(box(1, 11, W), stad ? 0x3a5a9a : PUR, -12.6, 5.5, 0);
    return k.build();
  });
}
export function flamaGeo(v = 0) { // yolun üstünde gerili bayrak dizisi (kameranın üstünde)
  return once('flama' + v, () => { const k = new Kit(); k.add(box(24, 0.07, 0.07), DARK, 0, 16, 0); for (let i = 0; i < 19; i++) k.add(cone(0.62, 1.5, 3), FEST[(i + v) % 7], -10.8 + i * 1.2, 15.2, 0, Math.PI, 0, 0, 1, 1, 0.16); return k.build(); });
}

// ---------------- Rio: samba geçidi ----------------
export const SAM_HW = 6.6;
export function sambaGeo(len = 160) {
  len = Math.round(len);
  return once('samba' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 7);
    k.add(box(15, 0.1, len), 0x6a6478, 0, -0.05, zc);
    for (const s of [-1, 1]) k.add(box(0.5, 0.06, len), WHITE, s * 5.1, 0.02, zc).add(box(1.0, 0.3, len), TEAL, s * 6.2, 0.1, zc);
    for (let z = -5; z > -len; z -= 10) for (let i = -2; i <= 2; i++) k.add(box(1.3, 0.03, 1.3), [PINK, YEL, TEAL, YEL, PINK][i + 2], i * 1.9, 0.015, z, 0, Math.PI / 4, 0); // zemindeki renkli eşkenarlar
    for (let i = 0; i < len * 1.4; i++) k.add(box(0.26, 0.02, 0.16), FEST[Math.floor(r() * 7)], (r() - 0.5) * 11.6, 0.045, -r() * len, 0, r() * 3, 0); // konfeti
    return k.build();
  });
}
export function sambaGateGeo() { // geçidin kapısı: ikiz dev kavis, ortada tüylü maske (altı kameranın üstünde)
  return once('sambaGate', () => {
    const k = new Kit();
    for (const s of [-1, 1]) { for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; k.add(box(2.2, 2.0, 3), i % 2 ? WHITE : 0xece2d0, s * 8 + Math.cos(a) * 6.4, 13.4 + Math.sin(a) * 7, 0, 0, 0, a - Math.PI / 2); } k.add(box(2.2, 14, 3), WHITE, s * 14.4, 7, 0).add(box(3, 1.2, 3.6), PINK, s * 14.4, 0.6, 0); }
    k.add(ball(2.1, 12, 9), YEL, 0, 16.4, 0.6, 0, 0, 0, 1.1, 1.25, 0.5); for (const s of [-1, 1]) k.add(ball(0.5, 8, 6), DARK, s * 0.8, 16.8, 1.6, 0, 0, s * 0.3, 1.2, 0.7, 0.4);
    k.add(box(1.4, 0.3, 0.3), 0xe23a5a, 0, 15.4, 1.6); for (let i = 0; i < 11; i++) { const a = (i - 5) * 0.26; k.add(cone(0.5, 3.8, 5), FEST[i % 7], Math.sin(a) * 4.2, 17.2 + Math.cos(a) * 3.2, 0.2, 0, 0, -a); }
    return k.build();
  });
}
// samba dansçısı kuklası (kıvrılan sıranın parçası): tüylü başlık, kabarık etek. Boyu 7,4
export const DANS = { r: 0.95, h: 7.4 };
export function dansGeo(v = 0) {
  return once('dans' + v, () => {
    const k = new Kit(), A = FEST[v % 7], B = FEST[(v * 2 + 3) % 7], S = SKIN[v % 4];
    k.add(cone(1.05, 2.4, 10), A, 0, 1.2, 0).add(cone(0.85, 1.6, 10), B, 0, 2.2, 0).add(cyl(0.42, 0.5, 1.3, 8), B, 0, 3.4, 0).add(ball(0.46, 9, 7), S, 0, 4.5, 0).add(box(0.34, 0.1, 0.1), 0xe23a5a, 0, 4.3, 0.42);
    for (const s of [-1, 1]) k.add(ball(0.08, 5, 4), DARK, s * 0.17, 4.6, 0.41).add(stick(V(s * 0.4, 3.8, 0), V(s * 0.85, 4.7, 0.2), 0.13, 6), S).add(ball(0.2, 6, 5), YEL, s * 0.85, 4.8, 0.2);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.17; k.add(ball(0.22, 6, 5), i % 2 ? A : B, Math.sin(a) * 0.95, 5.0 + Math.cos(a) * 1.2, -0.15, 0, 0, -a, 0.7, 3.3, 0.5); }
    k.add(tor(0.48, 0.09, 5, 12), YEL, 0, 4.85, 0, Math.PI / 2);
    return k.build();
  });
}
export const DAVUL = { r: 1.1, h: 7 };
export function davulGeo(v = 0) { // davul kulesi (engel)
  return once('davul' + v, () => {
    const k = new Kit(); let y = 0;
    for (let i = 0; i < 3; i++) { const h = [2.6, 2.3, 2.0][i], R = [1.1, 1.04, 0.98][i], c = FEST[(v * 2 + i * 2) % 7]; k.add(cyl(R, R, h, 14), c, 0, y + h / 2, 0); for (const q of [0.14, h - 0.14]) k.add(cyl(R + 0.06, R + 0.06, 0.24, 14), 0xe8e8ee, 0, y + q, 0); for (let j = 0; j < 8; j++) { const a = j * 0.785; k.add(box(0.08, h - 0.3, 0.08), WHITE, Math.sin(a) * (R + 0.03), y + h / 2, Math.cos(a) * (R + 0.03), 0, a, j % 2 ? 0.16 : -0.16); } y += h; }
    k.add(cyl(0.98, 0.98, 0.1, 14), WHITE, 0, y + 0.03, 0);
    return k.build();
  });
}
export function samArabaGeo(v = 0) { // geçit arabası (simit taşır)
  return once('samAraba' + v, () => {
    const k = new Kit(), A = FEST[(v * 2) % 7], B = FEST[(v * 2 + 3) % 7]; k.add(box(1.9, 0.8, 3.4), A, 0, 0.7, 0).add(box(2.04, 0.2, 3.5), YEL, 0, 1.1, 0);
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) k.add(ball(0.14, 5, 4), i % 2 ? WHITE : YEL, s * 1.0, 0.7, -1.4 + i * 0.47);
    if (v % 3 === 0) { k.add(ball(0.8, 10, 8), GRN, 0, 1.9, 0.2, 0, 0, 0, 1, 0.9, 1.2); for (const s of [-1, 1]) k.add(ball(0.34, 8, 6), GRN, s * 0.45, 2.5, -0.5).add(ball(0.2, 6, 5), WHITE, s * 0.45, 2.6, -0.75).add(ball(0.1, 5, 4), DARK, s * 0.45, 2.62, -0.92); }
    else if (v % 3 === 1) { for (let i = 0; i < 5; i++) { const a = i * 1.257; k.add(ball(0.5, 7, 5), B, Math.sin(a) * 0.55, 1.6, Math.cos(a) * 0.7, 0, a, 0, 0.6, 0.35, 1.2); } k.add(cone(0.4, 1.1, 7), YEL, 0, 1.9, 0); }
    else { k.add(cyl(0.25, 0.4, 1.2, 8), WOOD, 0, 1.7, 0); for (let i = 0; i < 6; i++) k.add(box(1.3, 0.08, 0.36), GRN, Math.sin(i * 1.047) * 0.45, 2.35, Math.cos(i * 1.047) * 0.45, 0, i * 1.047 + Math.PI / 2, -0.35); }
    return k.build();
  });
}

// ---------------- Rio: stat ----------------
export const STAD_HW = 7.0;
export function stadGeo(len = 160) {
  len = Math.round(len);
  return once('stad' + len, () => {
    const k = new Kit(), zc = -len / 2; k.add(box(16, 0.1, len), 0x3fae48, 0, -0.05, zc);
    for (let z = -5; z > -len; z -= 20) k.add(box(15.6, 0.03, 10), 0x55c25a, 0, 0.01, z); // biçilmiş çim şeritleri
    for (const s of [-1, 1]) k.add(box(0.28, 0.04, len), WHITE, s * 5.2, 0.04, zc);
    for (let z = -40; z > -len + 10; z -= 80) k.add(new THREE.RingGeometry(3.5, 3.75, 28).rotateX(-Math.PI / 2), WHITE, 0, 0.06, z).add(box(10.4, 0.04, 0.28), WHITE, 0, 0.04, z);
    return k.build();
  });
}
export function stadGateGeo() { // tünel ağzı: skor tabelası (altı kameranın üstünde), iki yanda ışık direkleri
  return once('stadGate', () => {
    const k = new Kit(); for (const s of [-1, 1]) { k.add(box(7, 16, 5), 0xe8e4da, s * 12, 8, 0).add(box(7.4, 1, 5.4), BLUE, s * 12, 16.2, 0); for (let i = 0; i < 3; i++) k.add(box(5.4, 1.6, 0.2), [YEL, GRN, YEL][i], s * 12, 4 + i * 4, 2.6); k.add(cyl(0.4, 0.5, 14, 8), 0x8a8f98, s * 14, 23, -1).add(box(6, 3.4, 0.6), 0x3a4250, s * 13, 31, -1); for (let i = 0; i < 8; i++) k.add(ball(0.55, 7, 5), 0xfffbe0, s * 13 - 2.2 + (i % 4) * 1.46, 30.2 + (i >> 2) * 1.5, -0.5); }
    k.add(box(18, 5, 2), 0x1c2430, 0, 16.4, 0).add(box(18.6, 0.5, 2.4), YEL, 0, 19, 0).add(box(18.6, 0.5, 2.4), YEL, 0, 13.8, 0); for (const s of [-1, 1]) k.add(box(1.8, 0.4, 0.2), 0xffd83a, s * 4, 17.6, 1.1).add(box(1.8, 0.4, 0.2), 0xffd83a, s * 4, 15.2, 1.1).add(box(0.4, 2.6, 0.2), 0xffd83a, s * 4 - 0.8, 16.4, 1.1).add(box(0.4, 2.6, 0.2), 0xffd83a, s * 4 + 0.8, 16.4, 1.1); k.add(ball(1.0, 10, 8), WHITE, 0, 16.4, 1.0, 0, 0, 0, 1, 1, 0.4);
    return k.build();
  });
}
// kale: direkler dışta, üst direk kameranın altında; ağ yalnız yanlarda ve tepede
export function kaleGeo() {
  return once('kale', () => {
    const k = new Kit(); for (const s of [-1, 1]) { k.add(cyl(0.22, 0.22, 8.2, 8), WHITE, s * 5.2, 4.1, 0).add(stick(V(s * 5.2, 8.1, 0), V(s * 5.2, 0, -4), 0.1, 5), 0xd8d8dc); for (let i = 1; i < 6; i++) k.add(box(0.05, 0.05, 4 * (1 - i / 6.4)), 0xf4f4f8, s * 5.2, i * 1.3, -2 * (1 - i / 6.4)); }
    k.add(cyl(0.22, 0.22, 10.6, 8), WHITE, 0, 8.2, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 9; i++) k.add(box(0.05, 0.05, 1.5), 0xf4f4f8, -4.4 + i * 1.1, 8.0, -0.75, 0.2);
    k.add(box(10.4, 0.04, 0.3), WHITE, 0, 0.06, 0);
    return k.build();
  });
}
// kaleci: ayakta, kolları yukarıda; yerel y=0 gövdenin ortası (yatınca döner). Boyu 5,2
export const KALECI = { half: 2.6, hw: 0.85 };
export function kaleciGeo() {
  return once('kaleci', () => {
    const k = new Kit(), S = SKIN[1], F = 0xff8a1e; k.add(box(1.5, 1.7, 0.9), F, 0, 0.4, 0).add(box(1.52, 0.3, 0.92), DARK, 0, 0.1, 0).add(box(1.3, 0.7, 0.86), DARK, 0, -0.75, 0).add(ball(0.5, 10, 8), S, 0, 1.7, 0).add(ball(0.52, 10, 6), 0x3a2418, 0, 1.85, -0.08, 0, 0, 0, 1, 0.85, 1);
    for (const s of [-1, 1]) k.add(ball(0.08, 5, 4), DARK, s * 0.18, 1.72, 0.46).add(stick(V(s * 0.7, 1.0, 0), V(s * 0.75, 2.2, 0.1), 0.24, 7), F).add(ball(0.42, 8, 6), 0x2ad06a, s * 0.75, 2.45, 0.1).add(stick(V(s * 0.38, -1.0, 0), V(s * 0.5, -2.2, 0), 0.25, 7), S).add(box(0.46, 0.5, 0.5), WHITE, s * 0.5, -1.95, 0).add(box(0.46, 0.34, 0.8), DARK, s * 0.5, -2.4, 0.12);
    k.add(box(0.5, 0.7, 0.06), WHITE, 0, 0.5, 0.48);
    return k.build();
  });
}
export const FTOP = { r: 1.0 };
export function futbolTopGeo() { return once('futbolTop', () => { const k = new Kit(), R = FTOP.r; k.add(new THREE.IcosahedronGeometry(R, 2), WHITE); const P = new THREE.IcosahedronGeometry(1, 0).getAttribute('position'), seen = []; for (let i = 0; i < P.count; i++) { const p = V(P.getX(i), P.getY(i), P.getZ(i)); if (seen.some(q => q.distanceTo(p) < 0.1)) continue; seen.push(p); k.add(ball(0.34, 6, 5), 0x24242c, p.x * R * 0.86, p.y * R * 0.86, p.z * R * 0.86); } return k.build(); }); }
export const BARAJ_O = { r: 1.0, h: 7 };
export function oyuncuGeo(v = 0) { // karton defans oyuncusu (engel): kolları göğsünde çapraz
  return once('oyuncu' + v, () => {
    const k = new Kit(), J = [0xe23a3a, 0x2a6ad8, 0xf4f4f8][v % 3], S = SKIN[(v + 1) % 4], P = v % 3 === 2 ? 0x24242c : WHITE;
    k.add(box(2.0, 0.4, 1.4), 0x5a5a64, 0, 0.2, 0); for (const s of [-1, 1]) k.add(box(0.62, 2.0, 0.6), S, s * 0.45, 1.4, 0).add(box(0.66, 0.9, 0.64), J, s * 0.45, 0.9, 0).add(box(0.5, 1.4, 0.5), J, s * 0.92, 4.4, 0.1, 0, 0, s * 0.1);
    k.add(box(1.7, 0.9, 0.8), P, 0, 2.8, 0).add(box(1.7, 2.1, 0.8), J, 0, 4.2, 0).add(box(1.7, 0.42, 0.42), S, 0, 4.2, 0.55, 0, 0, 0.12).add(ball(0.68, 10, 8), S, 0, 6.0, 0).add(ball(0.71, 10, 6), [0x2a1a14, 0xd8a038, 0x4a2a1a][v % 3], 0, 6.22, -0.1, 0, 0, 0, 1, 0.8, 1).add(box(0.5, 0.1, 0.1), DARK, 0, 5.75, 0.64);
    for (const s of [-1, 1]) k.add(ball(0.1, 5, 4), DARK, s * 0.25, 6.05, 0.62).add(box(0.34, 0.1, 0.08), DARK, s * 0.25, 6.28, 0.62, 0, 0, -s * 0.4);
    return k.build();
  });
}
export function sahaArabaGeo(v = 0) { // saha arabası (simit taşır): toplar, su şişeleri, kupa
  return once('sahaAraba' + v, () => {
    const k = new Kit(); for (const x of [-0.75, 0.75]) for (const z of [-1, 1]) k.add(cyl(0.34, 0.34, 0.24, 10), 0x24242c, x, 0.34, z, 0, 0, Math.PI / 2);
    k.add(box(1.7, 0.5, 3.0), [GRN, YEL, BLUE][v % 3], 0, 0.75, 0).add(box(1.74, 0.12, 3.04), WHITE, 0, 1.02, 0);
    if (v % 3 === 0) for (let i = 0; i < 5; i++) k.add(ball(0.44, 8, 6), i % 2 ? WHITE : 0xf2f2e2, [-0.4, 0.4, -0.4, 0.4, 0][i], i > 3 ? 2.0 : 1.45, [-0.7, -0.7, 0.4, 0.4, -0.15][i]).add(ball(0.18, 5, 4), DARK, [-0.4, 0.4, -0.4, 0.4, 0][i], (i > 3 ? 2.0 : 1.45) + 0.32, [-0.7, -0.7, 0.4, 0.4, -0.15][i]);
    else if (v % 3 === 1) { k.add(cyl(0.2, 0.5, 0.5, 10), 0xe8b838, 0, 1.3, 0).add(cyl(0.6, 0.25, 1.0, 12), 0xf6d860, 0, 2.0, 0); for (const s of [-1, 1]) k.add(tor(0.32, 0.08, 5, 10), 0xe8b838, s * 0.62, 2.05, 0); }
    else for (let i = 0; i < 8; i++) k.add(cyl(0.18, 0.18, 0.8, 7), i % 2 ? 0x7ad0f0 : 0xf2f8fa, -0.5 + (i % 4) * 0.33, 1.45, i < 4 ? -0.4 : 0.4).add(cyl(0.09, 0.09, 0.2, 6), 0xe23a3a, -0.5 + (i % 4) * 0.33, 1.95, i < 4 ? -0.4 : 0.4);
    return k.build();
  });
}

// ---------------- Rio kısa parçaları: sörf dalgası, havai fişek ----------------
// dalga: +x yanından şeride sokulan dev kıvrık dalga, z 0 → −DALGA.len; martı boyunda ucu x = DALGA.tip
export const DALGA = { len: 22, tip: -0.95 };
export function dalgaGeo() {
  return once('dalga', () => {
    const k = new Kit(), L = DALGA.len, P = [[17, -1.2], [17, 5.0], [13, 7.0], [9, 8.0], [5.5, 8.4], [2.6, 8.1], [0.6, 7.3], [-0.7, 6.3], [-1.2, 5.2], [-0.7, 5.2], [0.1, 5.9], [1.1, 6.0], [1.7, 5.0], [1.6, 3.6], [0.9, 2.2], [-0.3, 0.9], [-1.8, -0.2], [-2.4, -1.2]];
    const N = 12, pos = [], at = (q, i) => { const u = q / N, e = Math.min(1, Math.sin(Math.min(u * 3.2, 1) * 1.571), Math.sin(Math.min((1 - u) * 3.2, 1) * 1.571)), [x, y] = P[i]; return [17 - (17 - x) * (0.82 + 0.18 * e), -1.2 + (y + 1.2) * (0.12 + 0.88 * e), -u * L]; }; // iki ucu alçalan sırt
    for (let q = 0; q < N; q++) for (let i = 0; i < P.length - 1; i++) { const a = at(q, i), c = at(q, i + 1), d = at(q + 1, i), f = at(q + 1, i + 1); pos.push(...a, ...d, ...c, ...c, ...d, ...f); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    k.add(g, (f, y) => (y > 7.2 ? 0xd8fbfa : y > 5.6 ? 0x8eeaea : y > 3.4 ? 0x4fd2de : y > 1.2 ? 0x2cb4d0 : 0x1a94c0));
    const r = rng(8); for (let q = 1; q < N; q += 0.34) { const [x, y, z] = at(q, 8), [x2, y2] = at(q, 5); k.add(ball(0.3 + r() * 0.22, 6, 4), 0xffffff, x + r() * 0.3, y + 0.1 + r() * 0.5, z, 0, 0, 0, 1, 0.8, 1.5).add(ball(0.26 + r() * 0.2, 6, 4), 0xf4ffff, x2 - 0.6 - r() * 1.6, y2 - 0.2 - r() * 0.3, z, 0, 0, 0.4, 1.8, 0.35, 1.6); if (r() < 0.8) k.add(ball(0.5 + r() * 0.5, 6, 4), 0xffffff, -1.5 - r() * 0.9, 0.05, z, 0, 0, 0, 1.5, 0.4, 1.4); }
    for (let i = 0; i < 4; i++) for (let q = 2; q < N - 1; q += 2) { const [x, y, z] = at(q, 3 - (i >> 1)); k.add(box(0.14, 0.06, 2.4), 0xe8ffff, x + (i % 2) * 2, y + 0.03 + (i % 2) * 0.1, z, 0, 0.12, 0); }
    return k.build();
  });
}
export function sorfcuGeo(v = 0) { // dalganın sırtında sörfçü (süs)
  return once('sorfcu' + v, () => {
    const k = new Kit(), S = SKIN[v % 4], A = FEST[(v * 3 + 1) % 7]; k.add(ball(1, 10, 6), YEL, 0, 0.1, 0, 0, 0, 0, 0.5, 0.1, 2.1).add(box(0.12, 0.05, 3.4), PINK, 0, 0.2, 0);
    k.add(stick(V(0, 0.2, 0.6), V(0.1, 1.1, 0.3), 0.16, 6), S).add(stick(V(0, 0.2, -0.6), V(0.1, 1.1, -0.1), 0.16, 6), S).add(box(0.5, 0.45, 0.7), A, 0.1, 1.25, 0.1).add(box(0.42, 0.9, 0.6), S, 0.2, 1.85, 0.1, 0, 0, -0.2).add(ball(0.32, 8, 6), S, 0.4, 2.6, 0.1).add(ball(0.34, 8, 5), 0xe0b050, 0.36, 2.74, 0.08, 0, 0, 0, 1, 0.8, 1).add(stick(V(0.3, 2.1, 0.3), V(0.1, 2.3, 1.4), 0.12, 6), S).add(stick(V(0.3, 2.1, -0.2), V(0.5, 2.4, -1.2), 0.12, 6), S);
    return k.build();
  });
}
// havai fişek mavnası: alçak; fitili yanan mavnadan kıvılcım sütunu (fisekGeo) yükselir
export const FISEK = { r: 1.43, h: 8.4 };
export function mavnaGeo(v = 0) {
  return once('mavna' + v, () => {
    const k = new Kit(); k.add(box(2.7, 0.9, 4.2), [0x8a3a2a, 0x2a5a8a, 0x3a7a5a][v % 3], 0, 0.45, 0).add(box(2.9, 0.2, 4.4), WHITE, 0, 0.95, 0).add(box(1.5, 0.8, 1.5), WOOD, 0, 1.4, 0);
    for (let i = 0; i < 4; i++) k.add(cyl(0.24, 0.24, 1.2, 8), FEST[(i + v) % 7], i % 2 ? 0.34 : -0.34, 2.0, i < 2 ? -0.34 : 0.34).add(cone(0.3, 0.5, 8), YEL, i % 2 ? 0.34 : -0.34, 2.8, i < 2 ? -0.34 : 0.34);
    for (const s of [-1, 1]) k.add(tor(0.4, 0.14, 5, 10), ORG, s * 1.42, 0.6, 1.2, 0, Math.PI / 2, 0);
    return k.build();
  });
}
export function fisekGeo() { // kıvılcım sütunu (main.js parlayan malzemeyle çizer): yerel y 0..FISEK.h, dipten yukarı açılır, tepesinde patlama
  return once('fisek', () => {
    const k = new Kit(), r = rng(5), C = [0xffd040, 0xff5aa8, 0x40e0d8, 0xffa030, 0xb080ff]; k.add(cone(0.34, 6.4, 8), 0x8a6a20, 0, 3.2, 0, Math.PI);
    for (let i = 0; i < 120; i++) { const u = r(), y = 0.6 + u * 6.4, a = r() * 6.28, q = (0.15 + u * 0.95) * (0.4 + r() * 0.6), s = 0.07 + r() * 0.07; k.add(box(s, 0.5 + r() * 0.5, s), C[i % 5], Math.cos(a) * q, y, Math.sin(a) * q, Math.sin(a) * 0.35 * u, 0, -Math.cos(a) * 0.35 * u); }
    for (let i = 0; i < 70; i++) { const a = r() * 6.28, p = Math.acos(r() * 2 - 1), dx = Math.sin(p) * Math.cos(a), dy = Math.cos(p), dz = Math.sin(p) * Math.sin(a), q = 0.7 + (i % 3) * 0.38; k.add(ball(0.09 + (i % 3) * 0.03, 5, 4), C[i % 5], dx * q, 7.2 + dy * q * 0.8, dz * q); }
    return k.build();
  });
}
export function uyariGeo(on) { return once('uyari' + on, () => { const k = new Kit(); if (on) k.add(cone(1.1, 2.0, 4), 0xff3a2a, 0, 0, 0, Math.PI, 0, 0, 1, 1, 0.3).add(box(0.26, 0.8, 0.5), WHITE, 0, 0.3, 0).add(box(0.26, 0.26, 0.5), WHITE, 0, -0.35, 0); else k.add(cyl(0.95, 0.95, 0.24, 18), 0x28c060, 0, 0, 0, Math.PI / 2).add(box(0.24, 0.6, 0.4), WHITE, -0.28, -0.12, 0.02, 0, 0, 0.75).add(box(0.24, 1.1, 0.4), WHITE, 0.2, 0.05, 0.02, 0, 0, -0.6); return k.build(); }); }

// önceden kurulacak çeşitler (main.js preBuild)
const R3 = [0, 1, 2], R4 = [0, 1, 2, 3];
const rioJobs = () => [
  () => sambaGeo(160), ...R4.map(v => () => tribunGeo(v)), ...R3.map(v => () => flamaGeo(v)), () => sambaGateGeo(), ...[0, 1, 2, 3, 4, 5, 6].map(v => () => dansGeo(v)), ...R3.map(v => () => davulGeo(v)), ...R3.map(v => () => samArabaGeo(v)),
  () => stadGeo(160), ...R4.map(v => () => tribunGeo(v, true)), () => stadGateGeo(), () => kaleGeo(), () => kaleciGeo(), () => futbolTopGeo(), ...R3.map(v => () => oyuncuGeo(v)), ...R3.map(v => () => sahaArabaGeo(v)),
  () => dalgaGeo(), ...R3.map(v => () => sorfcuGeo(v)), ...R3.map(v => () => mavnaGeo(v)), () => fisekGeo(), () => uyariGeo(true), () => uyariGeo(false),
];
const JOBS = { rio: rioJobs };
export const brazilJobs = (id) => (JOBS[id] || rioJobs)();
export const brazilWarm = (vcMat, id) => brazilJobs(id).map(j => new THREE.Mesh(j(), vcMat));
