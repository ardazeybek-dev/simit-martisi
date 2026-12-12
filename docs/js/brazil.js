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

// ---------------- Manaus: yağmur ormanı ----------------
export const ORM_HW = 6.6, ORM_W = 16;
const LEAF = [0x48a850, 0x62bc54, 0x349a4c, 0x8acc58, 0x3cb482];
export function ormanGeo(len = 160) {
  len = Math.round(len);
  return once('orman' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 5); k.add(box(16, 0.1, len), 0x8a6a42, 0, -0.05, zc);
    for (let z = 0; z > -len; z -= 2.6) for (const s of [-1, 1]) k.add(ball(0.9 + r() * 0.7, 6, 4), LEAF[Math.floor(r() * 5)], s * (6.1 + r() * 0.6), 0.1, z - r() * 1.5, 0, r() * 3, 0, 1, 0.6, 1.4);
    for (let i = 0; i < len * 1.5; i++) k.add(box(0.5, 0.03, 0.3), [0xc8902e, 0x9ab03a, 0x6a4a2a, 0xd86a2a, 0x3f8a3a][Math.floor(r() * 5)], (r() - 0.5) * 11, 0.03, -r() * len, 0, r() * 3, 0); // dökülmüş yapraklar
    for (let i = 0; i < len / 7; i++) { const z = -r() * len, s = r() < 0.5 ? -1 : 1; k.add(stick(V(s * 6.2, 0.1, z), V(s * (1.5 + r() * 3), 0.02, z - 2 + r() * 4), 0.16, 5), WOOD_D); } // yola uzanan kökler
    return k.build();
  });
}
export function agacDuvarGeo(v = 0) { // ağaç duvarı (yan süs): ön yüzü +x, z boyu ORM_W
  return once('agacDuvar' + v, () => {
    const k = new Kit(), r = rng(v * 13 + 7), W = ORM_W;
    for (let i = 0; i < 4; i++) { const z = -W / 2 + 2 + i * 4, x = -2 - r() * 2.4, R = 0.6 + r() * 0.5, h = 13 + r() * 3; k.add(cyl(R * 0.75, R, h, 7), [WOOD, 0x8a6a4a, WOOD_D][i % 3], x, h / 2, z); for (let j = 0; j < 4; j++) k.add(box(0.28, 2.6, 1.6), WOOD_D, x + Math.sin(j * 1.57) * R, 1.0, z + Math.cos(j * 1.57) * R, 0.4, j * 1.57, 0); }
    for (let i = 0; i < 26; i++) { const y = 1 + r() * 13.5, z = (r() - 0.5) * W, x = -1.2 - r() * 2.6 - (y < 8 ? 1.2 : 0); k.add(rock(1.3 + r() * 1.3), LEAF[Math.floor(r() * 5)], x, y, z, r(), r(), r(), 1, 0.75, 1.1); }
    for (let i = 0; i < 7; i++) { const z = (r() - 0.5) * W, y = 9 + r() * 4; k.add(stick(V(-0.6, y, z), V(-0.4, y - 4 - r() * 4, z + r() - 0.5), 0.09, 5), 0x5a8a3a); }
    for (let i = 0; i < 8; i++) { const z = (r() - 0.5) * W, y = 1.2 + r() * 7, c = [0xf0409a, 0xff7a28, 0xffd040, 0xd83a5a][Math.floor(r() * 4)]; for (let q = 0; q < 5; q++) k.add(ball(0.3, 5, 4), c, -0.55, y + Math.sin(q * 1.257) * 0.34, z + Math.cos(q * 1.257) * 0.34, 0, 0, 0, 0.5, 1, 1); k.add(ball(0.18, 5, 4), 0xfff0a0, -0.36, y, z); }
    for (let i = 0; i < 5; i++) { const z = (r() - 0.5) * W; for (let q = 0; q < 5; q++) k.add(box(0.5, 0.06, 2.4), LEAF[q % 5], -0.8 + Math.cos(q * 1.257) * 0.6, 1 + r() * 0.4, z + Math.sin(q * 1.257) * 0.8, 0.3, q * 1.257, 0.3); }
    k.add(box(1, 15, W), 0x1a5a34, -5.6, 7.5, 0);
    return k.build();
  });
}
export function dalGeo(v = 0) { // yolun üstündeki dal kavisi: yapraklar, sarmaşıklar, tünemiş papağan (altı kameranın üstünde)
  return once('dal' + v, () => {
    const k = new Kit(), r = rng(v + 31); k.add(stick(V(-11, 15.6, 0), V(0, 17.2, 0.6), 0.55, 7), WOOD).add(stick(V(0, 17.2, 0.6), V(11, 15.8, 0), 0.45, 7), WOOD);
    for (let i = 0; i < 16; i++) k.add(rock(1.3 + r() * 0.9), LEAF[Math.floor(r() * 5)], -10 + i * 1.33, 17.6 + r() * 1.4, (r() - 0.5) * 2.4, r(), r(), 0, 1.1, 0.7, 1);
    for (let i = 0; i < 6; i++) { const x = -8 + i * 3.2 + r(); k.add(stick(V(x, 16.6, 0), V(x + r() - 0.5, 13.8 + r() * 0.6, 0.2), 0.08, 5), 0x5a8a3a); }
    const x = v ? 3.4 : -3.8; k.add(ball(0.5, 8, 6), v ? 0x2a6ad8 : 0xe23a3a, x, 17.1, 1.2, 0, 0, 0, 0.8, 1.3, 0.8).add(box(0.3, 1.6, 0.2), v ? 0xffc928 : 0x2a6ad8, x, 15.9, 1.0).add(ball(0.36, 8, 6), v ? 0x2a6ad8 : 0xe23a3a, x, 17.9, 1.4).add(cone(0.16, 0.5, 6), DARK, x, 17.8, 1.8, 1.9);
    return k.build();
  });
}
export function ormanGateGeo() { // içi oyuk dev kütük halka: ormana kapı
  return once('ormanGate', () => {
    const k = new Kit(), r = rng(3); for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; k.add(box(4.2, 3.2, 5), i % 2 ? WOOD : 0x8a5e36, Math.cos(a) * 13.4, 1 + Math.sin(a) * 15.4, 0, 0, 0, a + Math.PI / 2).add(rock(1.4 + r()), LEAF[i % 5], Math.cos(a) * 14.6, 2.4 + Math.sin(a) * 16.2, r() * 3 - 1.5); if (i % 3 === 1) k.add(cyl(0.9, 0.5, 0.3, 9), 0xffa040, Math.cos(a) * 11.6, 1 + Math.sin(a) * 14.2, 2.7, 0.4).add(cyl(0.2, 0.2, 0.8, 6), 0xfff0d8, Math.cos(a) * 11.6, 0.5 + Math.sin(a) * 14.2, 2.7); }
    return k.build();
  });
}
// anakonda: alçak yatay kütük martının altında kalır, üstünde kayan yılan yolu keser (yarı boyu YILAN.hl, −x'e bakar)
export const YILAN = { hl: 3.3, y: 4.15 };
export function kutukGeo() {
  return once('kutuk', () => { const k = new Kit(); k.add(cyl(0.72, 0.8, 15, 9), WOOD, 0, 2.5, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) { k.add(cyl(1.0, 1.3, 2.4, 8), WOOD_D, s * 5.6, 1.1, 0); for (let i = 0; i < 4; i++) k.add(ball(0.5, 6, 4), LEAF[i], s * (2 + i * 1.3), 3.14, (i % 2 ? 0.3 : -0.3), 0, 0, 0, 1.3, 0.3, 0.8); } for (let i = 0; i < 4; i++) k.add(cyl(0.45, 0.2, 0.2, 8), 0xff8a3a, -4 + i * 2.6, 2.2, 0.85, 0.5); return k.build(); });
}
export function yilanGeo() {
  return once('yilan', () => {
    const k = new Kit(), N = 22, L = YILAN.hl * 2 - 0.9, G = 0xe8b030, p = u => V(-YILAN.hl + 0.9 + u * L, Math.sin(u * 13) * 0.16, Math.sin(u * 9.5) * 0.62), R = u => 0.86 * Math.min(1, 0.72 + u * 3) * (u > 0.72 ? 1 - (u - 0.72) * 3.0 : 1);
    for (let i = 0; i < N; i++) { const u = i / N, w = (i + 1) / N, a = p(u), b = p(w), d = b.clone().sub(a); k.add(ball(1, 9, 7), G, a.x, a.y, a.z, 0, -Math.atan2(d.z, d.x), 0, 0.46, R(u), R(u)); if (i % 2) k.add(ball(0.34, 7, 5), 0x5a2a1a, a.x, a.y + R(u) * 0.74, a.z + R(u) * 0.3, 0, 0, 0, 1, 0.6, 1.1).add(ball(0.16, 5, 4), 0xfff0b0, a.x, a.y + R(u) * 0.92, a.z + R(u) * 0.34, 0, 0, 0, 1, 0.5, 1); }
    const hx = -YILAN.hl + 0.5; k.add(ball(0.9, 10, 8), G, hx, 0.25, 0, 0, 0, 0, 1.15, 0.8, 1).add(ball(0.7, 8, 6), 0xf4c650, hx - 0.75, 0.12, 0, 0, 0, 0, 1, 0.6, 0.95).add(ball(0.66, 8, 5), 0xfff0c0, hx - 0.6, -0.14, 0, 0, 0, 0, 1.1, 0.4, 0.95);
    for (const s of [-1, 1]) k.add(ball(0.3, 8, 6), WHITE, hx - 0.25, 0.86, s * 0.5).add(ball(0.17, 6, 5), DARK, hx - 0.44, 0.92, s * 0.56); k.add(box(0.8, 0.06, 0.12), 0xe23a4a, hx - 1.7, 0.0, 0).add(box(0.4, 0.06, 0.1), 0xe23a4a, hx - 2.1, 0, 0.12, 0, -0.6, 0).add(box(0.4, 0.06, 0.1), 0xe23a4a, hx - 2.1, 0, -0.12, 0, 0.6, 0);
    return k.build();
  });
}
export const DIKIT = { r: 1.05, h: 7 };
export function dikitGeo(v = 0) { // kırık dev ağaç gövdesi (engel): tepesinde tukan, maymun ya da kurbağa
  return once('dikit' + v, () => {
    const k = new Kit(), r = rng(v + 11); k.add(cyl(0.8, 1.05, 5.4, 9), [WOOD, 0x8a6a4a, 0x6a4a34][v % 3], 0, 2.7, 0).add(cyl(0.6, 0.6, 0.1, 9), 0xd8b080, 0, 5.42, 0); for (let i = 0; i < 5; i++) k.add(box(0.3, 1.8, 1.2), WOOD_D, Math.sin(i * 1.257) * 0.85, 0.7, Math.cos(i * 1.257) * 0.85, 0.35, i * 1.257, 0).add(cyl(0.5, 0.28, 0.18, 8), [0xff8a3a, 0xf0d060, 0xe86a8a][i % 3], Math.sin(i * 2.1) * 0.85, 1.6 + i * 0.75, Math.cos(i * 2.1) * 0.85); for (let i = 0; i < 6; i++) k.add(ball(0.42, 6, 4), LEAF[i % 5], Math.sin(i * 2.6) * 0.8, 1 + i * 0.75, Math.cos(i * 2.6) * 0.8, 0, 0, 0, 1, 0.7, 1);
    if (v % 3 === 0) k.add(ball(0.6, 9, 7), DARK, 0, 6.1, 0, 0, 0, 0, 0.9, 1.2, 0.9).add(ball(0.42, 8, 6), WHITE, 0, 6.3, 0.3).add(ball(0.4, 8, 6), DARK, 0, 6.9, 0.1).add(box(0.24, 0.36, 1.2), 0xff9a1e, 0, 6.85, 0.85, 0.15).add(box(0.25, 0.2, 0.3), DARK, 0, 6.72, 1.45, 0.15);
    else if (v % 3 === 1) { k.add(ball(0.6, 9, 7), 0x9a6234, 0, 6.0, 0, 0, 0, 0, 0.9, 1.1, 0.8).add(ball(0.46, 9, 7), 0x9a6234, 0, 6.85, 0.1).add(ball(0.36, 8, 6), 0xe8c098, 0, 6.8, 0.32); for (const s of [-1, 1]) k.add(ball(0.18, 6, 5), 0xe8c098, s * 0.5, 6.95, 0).add(ball(0.07, 5, 4), DARK, s * 0.14, 6.9, 0.66).add(stick(V(s * 0.45, 6.2, 0), V(s * 0.8, 5.5, 0.3), 0.13, 6), 0x9a6234); k.add(tor(0.4, 0.09, 5, 10, 4), 0x9a6234, -0.8, 6.2, -0.2); }
    else { k.add(ball(0.7, 9, 7), 0x3ad05a, 0, 5.9, 0, 0, 0, 0, 1.1, 0.75, 1); for (const s of [-1, 1]) k.add(ball(0.28, 8, 6), 0xe83a2a, s * 0.4, 6.5, 0.3).add(ball(0.12, 5, 4), DARK, s * 0.42, 6.55, 0.54).add(ball(0.3, 6, 5), 0xff8a2a, s * 0.75, 5.55, 0.4).add(box(0.1, 0.12, 0.5), 0x2a6ad8, s * 0.62, 5.9, 0.4); k.add(box(0.7, 0.07, 0.07), DARK, 0, 5.95, 0.7); }
    return k.build();
  });
}
export function kapibaraGeo(v = 0) { // kapibara (simit taşır), başında mandalina ya da kuş
  return once('kapibara' + v, () => {
    const k = new Kit(), C = [0xa8744a, 0x9a6640, 0xb88454][v % 3]; k.add(ball(1, 10, 8), C, 0, 1.15, 0.2, 0, 0, 0, 0.82, 0.78, 1.45).add(box(0.95, 0.9, 1.1), C, 0, 1.6, -1.35).add(box(0.8, 0.6, 0.5), 0x7a5030, 0, 1.45, -1.95);
    for (const s of [-1, 1]) { k.add(ball(0.17, 6, 5), 0x7a5030, s * 0.42, 2.12, -1.0).add(ball(0.09, 5, 4), DARK, s * 0.49, 1.75, -1.6); for (const z of [-0.7, 0.95]) k.add(cyl(0.2, 0.22, 0.7, 6), 0x7a5030, s * 0.5, 0.35, z); }
    if (v % 3 === 0) k.add(ball(0.34, 8, 6), 0xff9420, 0, 2.35, -1.3).add(box(0.3, 0.05, 0.16), GRN, 0.1, 2.7, -1.3); else if (v % 3 === 1) k.add(ball(0.26, 7, 5), 0xffd83a, 0, 2.3, -1.25, 0, 0, 0, 0.8, 1, 1.2).add(ball(0.18, 6, 5), 0xffd83a, 0, 2.6, -1.4).add(cone(0.06, 0.2, 5), ORG, 0, 2.58, -1.6, -1.57); else for (let i = 0; i < 6; i++) k.add(ball(0.16, 5, 4), [PINK, WHITE, YEL][i % 3], Math.cos(i * 1.047) * 0.42, 2.15, -1.3 + Math.sin(i * 1.047) * 0.4);
    return k.build();
  });
}

// ---------------- Manaus: opera ----------------
export const OPERA_HW = 6.6, LOCA_W = 16;
const CRE = 0xf8e8d0, ROSE = 0xe89a90, GOLD = 0xf0c040, RED = 0xc8283a, RED_D = 0x94182a;
export function operaGeo(len = 160) {
  len = Math.round(len);
  return once('opera' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len); k.add(box(16, 0.1, len), 0xb87a42, 0, -0.05, zc).add(box(4.6, 0.04, len), RED, 0, 0.02, zc); for (const s of [-1, 1]) k.add(box(0.2, 0.05, len), GOLD, s * 2.4, 0.03, zc);
    for (let i = 0; i < len; i++) k.add(box(1.3, 0.03, 0.08), 0x94602e, (i % 2 ? 1 : -1) * (3.2 + r() * 1.4), 0.01, -i); // parke
    for (const s of [-1, 1]) for (let z = -0.5; z > -len; z -= 1) { k.add(box(1.3, 0.16, 0.9), WHITE, s * 5.7, 0.08, z); if (Math.floor(-z) % 7 !== 2 && Math.floor(-z) % 7 !== 6) k.add(box(0.8, 0.2, 0.46), DARK, s * 5.95, 0.2, z - 0.5); } // iki kenarda piyano tuşları
    return k.build();
  });
}
export function locaGeo(v = 0) { // üç katlı localar (yan süs): ön yüzü +x, z boyu LOCA_W
  return once('loca' + v, () => {
    const k = new Kit(), r = rng(v * 7 + 2), W = LOCA_W; k.add(box(1, 17, W), v % 2 ? 0xd8584a : 0xc84a50, -3.6, 8.5, 0);
    for (let j = 0; j < 3; j++) { const y = 0.6 + j * 5; k.add(box(3.4, 0.5, W), CRE, -1.8, y, 0).add(box(0.4, 1.5, W), CRE, -0.2, y + 0.9, 0).add(box(0.5, 0.22, W), GOLD, -0.16, y + 1.7, 0);
      for (let i = 0; i < 4; i++) { const z = -W / 2 + 2 + i * 4; k.add(ball(0.5, 7, 5), GOLD, 0.02, y + 0.9, z, 0, 0, 0, 0.3, 0.8, 1.5).add(box(0.5, 4.6, 0.5), CRE, -0.5, y + 2.6, z - 2).add(ball(0.34, 6, 5), GOLD, -0.45, y + 4.4, z - 2); for (const s of [-1, 1]) k.add(cone(0.7, 3, 6), RED, -1.0, y + 3.4, z + s * 1.45, Math.PI, 0, 0, 0.5, 1, 1);
        k.add(box(0.4, 0.8, 3.6), RED_D, -0.8, y + 4.5, z); for (let q = 0; q < 2; q++) if (r() < 0.8) k.add(box(0.7, 1.1, 0.8), [0x3a3a52, 0x2a6a5a, 0xf0d080, 0x8a3ac8, WHITE][Math.floor(r() * 5)], -1.3, y + 1.7, z - 0.7 + q * 1.4).add(ball(0.36, 7, 5), SKIN[Math.floor(r() * 4)], -1.3, y + 2.6, z - 0.7 + q * 1.4); } }
    k.add(box(4, 0.8, W), GOLD, -1.8, 15.8, 0);
    return k.build();
  });
}
export function avizeGeo() { // kristal avize (altı kameranın üstünde)
  return once('avize', () => { const k = new Kit(); k.add(cyl(0.08, 0.08, 6, 5), GOLD, 0, 20, 0); for (let j = 0; j < 3; j++) { const R = [3.2, 2.2, 1.1][j], y = 14.6 + j * 1.3; k.add(tor(R, 0.14, 5, 20), GOLD, 0, y, 0, Math.PI / 2); for (let i = 0; i < [12, 9, 5][j]; i++) { const a = i / [12, 9, 5][j] * 6.283; k.add(ball(0.26, 6, 5), 0xfff6c8, Math.cos(a) * R, y + 0.4, Math.sin(a) * R).add(cone(0.14, 0.6, 5), 0xc8f0ff, Math.cos(a) * R, y - 0.45, Math.sin(a) * R, Math.PI); } } return k.build(); });
}
export function operaGateGeo() { // Teatro Amazonas cephesi: pembe beyaz, tepesinde renkli çini kubbe (altı kameranın üstünde)
  return once('operaGate', () => {
    const k = new Kit(); for (const s of [-1, 1]) { k.add(box(7, 17, 5), ROSE, s * 11, 8.5, 0); for (const x of [7.9, 10, 12, 14.1]) k.add(cyl(0.42, 0.5, 11, 9), WHITE, s * x, 6.5, 2.8).add(box(1.2, 0.6, 1.2), WHITE, s * x, 12.2, 2.8).add(box(1.2, 0.8, 1.2), WHITE, s * x, 0.6, 2.8); for (const y of [4, 9]) k.add(box(1.3, 2.6, 0.2), 0x5a3a3a, s * 11, y, 2.56); }
    k.add(box(29.5, 2.2, 5.6), CRE, 0, 14.8, 0).add(box(30, 0.6, 6), WHITE, 0, 16.2, 0).add(cone(9, 4, 4), CRE, 0, 18.4, 0, 0, Math.PI / 4, 0, 1.1, 1, 0.4).add(cyl(5.2, 5.4, 3, 16), WHITE, 0, 20.4, -2);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) { const a = i / 12 * 6.283, p = j / 5 * 1.45, R = 5.4; k.add(box(2.7 * Math.cos(p) + 0.3, 1.9, 0.3), [0x1f9a5a, YEL, 0x2a5cd0, YEL][(i + j) % 4], Math.sin(a) * Math.cos(p) * R, 21.8 + Math.sin(p + 0.14) * R, -2 + Math.cos(a) * Math.cos(p) * R, 0, a, 0); } k.add(ball(0.7, 8, 6), GOLD, 0, 27.6, -2).add(cone(0.3, 2, 6), GOLD, 0, 28.8, -2);
    return k.build();
  });
}
// perde: yarım kanat, x 0..−1 birim genişlik (main.js enini uzatır), boyu PERDE.h
export const PERDE = { h: 8.1, out: 6.5 };
export function perdeGeo() {
  return once('perde', () => { const k = new Kit(), N = 11, H = PERDE.h; for (let i = 0; i < N; i++) { const x = -(i + 0.5) / N; k.add(cyl(0.5 / N * 1.25, 0.5 / N * 1.5, H - 0.4, 7), i % 2 ? RED : 0xd8404a, x, H / 2, 0, 0, 0, 0, 1, 1, 6).add(box(1 / N, 0.4, 0.7), GOLD, x, 0.5, 0).add(box(1 / N * 0.7, 0.5, 0.6), GOLD, x, 0.15, 0); } k.add(box(1, 0.6, 0.75), RED_D, -0.5, H - 0.5, 0); return k.build(); });
}
export function sahneGeo() { // perdenin kirişi ve iki yan direği (üstü kameranın altında)
  return once('sahne', () => { const k = new Kit(); k.add(box(14, 0.4, 0.9), GOLD, 0, PERDE.h + 0.1, 0); for (const s of [-1, 1]) k.add(box(0.9, PERDE.h + 0.3, 1.2), CRE, s * 6.7, PERDE.h / 2, 0).add(ball(0.6, 8, 6), GOLD, s * 6.7, PERDE.h + 0.3, 0); for (let i = 0; i < 9; i++) k.add(ball(0.18, 6, 4), 0xfff0a0, -5.6 + i * 1.4, 0.15, 1.4); return k.build(); });
}
export function isikGeo() { return once('isik', () => { const k = new Kit(); k.add(cyl(1.75, 1.75, 0.06, 26), 0xffd850, 0, 0, 0, Math.PI / 2).add(cyl(1.5, 1.5, 0.08, 26), 0xfff6b8, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 5; i++) { const a = i * 1.257 + 1.571; k.add(cone(0.42, 1.0, 3), 0xffb020, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.02, 0, 0, a - 1.571, 1, 1, 0.2); } k.add(cyl(0.5, 0.5, 0.2, 5), 0xffb020, 0, 0, 0, Math.PI / 2, 0.63, 0); return k.build(); }); } // gezen spot ışığı, ortasında yıldız
export const KEMAN = { r: 1.1, h: 7 };
export function kemanGeo(v = 0) { // ayakta kontrbas (engel)
  return once('keman' + v, () => {
    const k = new Kit(), C = [0xc8702a, 0xa84a24, 0xd89038][v % 3]; k.add(box(1.8, 0.4, 1.2), DARK, 0, 0.2, 0).add(cyl(1.12, 1.12, 0.8, 16), C, 0, 1.7, 0, Math.PI / 2).add(cyl(0.88, 0.88, 0.8, 16), C, 0, 3.3, 0, Math.PI / 2).add(box(1.3, 1.2, 0.78), C, 0, 2.5, 0).add(cyl(0.98, 0.98, 0.84, 16), 0xe8a860, 0, 1.7, 0, Math.PI / 2).add(cyl(0.74, 0.74, 0.84, 16), 0xe8a860, 0, 3.3, 0, Math.PI / 2);
    k.add(box(0.34, 3.6, 0.3), DARK, 0, 4.7, 0.4).add(box(0.44, 0.9, 0.5), WOOD_D, 0, 6.5, 0.25).add(ball(0.34, 8, 6), WOOD_D, 0, 6.95, 0.3); for (const s of [-1, 1]) k.add(box(0.09, 0.9, 0.06), DARK, s * 0.5, 2.3, 0.44, 0, 0, s * 0.2).add(box(0.5, 0.14, 0.14), GOLD, s * 0.42, 6.4, 0.25).add(box(0.5, 0.14, 0.14), GOLD, s * 0.42, 6.7, 0.25).add(box(0.03, 4.6, 0.03), WHITE, s * 0.08, 3.8, 0.58); k.add(box(0.9, 0.16, 0.2), WHITE, 0, 2.0, 0.5);
    return k.build();
  });
}
export function piyanoGeo(v = 0) { // tekerlekli kuyruklu piyano (simit taşır)
  return once('piyano' + v, () => {
    const k = new Kit(), C = [DARK, 0xfbf6ea, RED][v % 3]; k.add(box(1.9, 0.6, 1.6), C, 0, 1.3, 0.7).add(cyl(0.95, 0.95, 0.6, 16), C, 0, 1.3, -0.3, 0, 0, 0, 1, 1, 1.5).add(box(1.7, 0.1, 0.5), WHITE, 0, 1.5, 1.6).add(box(1.9, 0.16, 0.6), C, 0, 1.4, 1.65); for (let i = 0; i < 6; i++) k.add(box(0.12, 0.08, 0.3), v % 3 ? DARK : 0x3a3a44, -0.65 + i * 0.26, 1.58, 1.5); k.add(tor(0.9, 0.06, 4, 18), GOLD, 0, 1.62, -0.3, Math.PI / 2, 0, 0, 1, 1.4, 1);
    for (const [x, z] of [[-0.7, 1.1], [0.7, 1.1], [0, -1.2]]) k.add(cyl(0.12, 0.09, 0.8, 6), C, x, 0.65, z).add(ball(0.17, 6, 5), GOLD, x, 0.17, z);
    return k.build();
  });
}

// ---------------- Manaus kısa parçaları: papağan sürüsü, pirana akını ----------------
export const PAPA = { hw: 1.43, hd: 0.8 };
export function papaganGeo(v = 0, wing = false) { // karşıdan gelen papağan (yüzü +z): gövde ve kanat ayrı (kanadı main.js çırpar)
  return once('papagan' + v + wing, () => {
    const k = new Kit(), [A, B, C] = [[0xe23a3a, YEL, 0x2a6ad8], [0x2a7ae0, YEL, YEL], [0x2ab04a, 0xe23a3a, 0x2a6ad8]][v % 3];
    if (wing) { for (const s of [-1, 1]) k.add(box(0.8, 0.12, 0.95), A, s * 0.6, 0.18, 0, 0, 0, s * 0.42).add(box(0.6, 0.11, 0.9), B, s * 1.15, 0.43, 0.02, 0, -s * 0.12, s * 0.42).add(box(0.62, 0.1, 0.7), C, s * 1.6, 0.62, 0.1, 0, -s * 0.3, s * 0.36); return k.build(); }
    k.add(ball(0.52, 9, 7), A, 0, 0, 0, 0, 0, 0, 0.85, 0.85, 1.7).add(ball(0.42, 9, 7), A, 0, 0.16, 0.95).add(ball(0.3, 8, 6), WHITE, 0, 0.14, 1.12).add(cone(0.2, 0.5, 7), DARK, 0, 0.06, 1.46, 1.9); for (const s of [-1, 1]) k.add(ball(0.09, 5, 4), DARK, s * 0.22, 0.28, 1.28).add(box(0.2, 0.08, 2.0), s > 0 ? C : B, s * 0.12, 0, -1.6, 0.06, s * 0.05, 0);
    return k.build();
  });
}
export const PIRANA = { r: 1.43 };
export function piranaGeo(v = 0) { // beş piranalık fışkıran küme: yerel y 0 ortası, boyu ~6
  return once('pirana' + v, () => {
    const k = new Kit(), r = rng(v + 21); for (let i = 0; i < 6; i++) { const y = -2.6 + i * 1.05, x = (i % 2 ? 0.62 : -0.62) + (r() - 0.5) * 0.3, z = (r() - 0.5) * 0.8, s = 0.82 + r() * 0.2, a = 1.2 + (i % 2 ? -0.35 : 0.35), f = i % 2 ? -1 : 1, q = (u, w) => [x + (u * Math.cos(a) * f - 0) * s, y + (u * Math.sin(a) + w * 0.2) * s];
      k.add(ball(0.75, 9, 7), [0x3a9ab0, 0x2a7a98, 0x4ab0a8][i % 3], x, y, z, 0, 0, a * f, s, s * 0.78, s * 0.45).add(ball(0.56, 8, 6), 0xff5a2e, x - Math.sin(a) * 0.2 * s * -f, y - 0.1, z + 0.08, 0, 0, a * f, s, s * 0.6, s * 0.48); const [hx, hy] = q(0.5, 0), [tx, ty] = q(-0.95, 0); k.add(ball(0.17, 7, 5), WHITE, hx, hy, z + 0.3).add(ball(0.09, 5, 4), DARK, hx, hy, z + 0.43).add(cone(0.42, 0.6, 4), 0xff5a2e, tx, ty, z, 0, 0, a * f - 1.571 * f, 1, 1, 0.3); const [mx, my] = q(0.72, 0); for (let j = -1; j < 2; j++) k.add(cone(0.06, 0.18, 4), WHITE, mx + j * 0.1, my + 0.02, z + 0.2); }
    return k.build();
  });
}
export function niluferGeo() { // dev nilüfer yaprağı ve çiçeği: açık şeridin işareti (alçak)
  return once('nilufer', () => { const k = new Kit(); k.add(cyl(1.55, 1.45, 0.16, 20), 0x3fae4a, 0, 0.1, 0).add(tor(1.5, 0.13, 5, 22), 0x7ad060, 0, 0.26, 0, Math.PI / 2); for (let i = 0; i < 8; i++) k.add(box(1.3, 0.04, 0.06), 0x8ae070, Math.cos(i * 0.785) * 0.7, 0.2, Math.sin(i * 0.785) * 0.7, 0, -i * 0.785, 0); for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) { const a = i * 0.785 + j * 0.4, q = 0.5 - j * 0.2; k.add(ball(0.34, 6, 5), j ? 0xffa0d0 : 0xff70b8, Math.cos(a) * q, 0.6 + j * 0.2, Math.sin(a) * q, 0, -a, 0.7 + j * 0.3, 1.5, 0.35, 0.8); } k.add(ball(0.22, 6, 5), YEL, 0, 0.9, 0); return k.build(); });
}

// önceden kurulacak çeşitler (main.js preBuild)
const R3 = [0, 1, 2], R4 = [0, 1, 2, 3];
const rioJobs = () => [
  () => sambaGeo(160), ...R4.map(v => () => tribunGeo(v)), ...R3.map(v => () => flamaGeo(v)), () => sambaGateGeo(), ...[0, 1, 2, 3, 4, 5, 6].map(v => () => dansGeo(v)), ...R3.map(v => () => davulGeo(v)), ...R3.map(v => () => samArabaGeo(v)),
  () => stadGeo(160), ...R4.map(v => () => tribunGeo(v, true)), () => stadGateGeo(), () => kaleGeo(), () => kaleciGeo(), () => futbolTopGeo(), ...R3.map(v => () => oyuncuGeo(v)), ...R3.map(v => () => sahaArabaGeo(v)),
  () => dalgaGeo(), ...R3.map(v => () => sorfcuGeo(v)), ...R3.map(v => () => mavnaGeo(v)), () => fisekGeo(), () => uyariGeo(true), () => uyariGeo(false),
];
const manausJobs = () => [
  () => ormanGeo(160), ...R4.map(v => () => agacDuvarGeo(v)), () => dalGeo(0), () => dalGeo(1), () => ormanGateGeo(), () => kutukGeo(), () => yilanGeo(), ...R3.map(v => () => dikitGeo(v)), ...R3.map(v => () => kapibaraGeo(v)),
  () => operaGeo(160), ...R4.map(v => () => locaGeo(v)), () => avizeGeo(), () => operaGateGeo(), () => perdeGeo(), () => sahneGeo(), () => isikGeo(), ...R3.map(v => () => kemanGeo(v)), ...R3.map(v => () => piyanoGeo(v)),
  ...R3.map(v => () => papaganGeo(v)), ...R3.map(v => () => papaganGeo(v, true)), ...R3.map(v => () => piranaGeo(v)), () => niluferGeo(),
];
const JOBS = { rio: rioJobs, manaus: manausJobs };
export const brazilJobs = (id) => (JOBS[id] || rioJobs)();
export const brazilWarm = (vcMat, id) => brazilJobs(id).map(j => new THREE.Mesh(j(), vcMat));
