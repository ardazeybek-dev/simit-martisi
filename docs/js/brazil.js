import * as THREE from 'three';
import { Kit, onceSteps, steps } from './util.js';
import { stick } from './models.js';

// ---------------- Brezilya modelleri (uzun yolculuklar ve kısa parçalar) ----------------
// egypt.js ile aynı kurallar: hepsi önbellekli (aynı çeşit aynı geometri), rastgelelik çeşidin kendi tohumundan, malzeme vcMat.
// Yönler: araçların burnu -z'de (martıyla aynı yöne gider), yerel y=0 zemin. Uzun parçalar z=0'dan -len'e uzanır.
// Şeridi kesen her şey ya yerel 8,4'ün altında ya 12,5'in üstünde: kamera aradan geçer.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rng = (seed) => { let s = (seed * 2654435761 + 1013904223) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const cache = new Map();
const slow = (key, build) => onceSteps(cache, key, build); // uzun maket: boşta adım adım kurulur (util.js)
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
      for (let z = -W / 2 + 0.7; z < W / 2; z += 1.25) { if (r() < 0.1) continue; const c = C[Math.floor(r() * C.length)], h = r() * 0.3, dz = (r() - 0.5) * 0.3; k.add(box(0.7, 1.0, 0.75), c, x, y + 0.7 + h, z + dz).add(j < 2 ? ball(0.32, 6, 4) : new THREE.IcosahedronGeometry(0.34, 0), SKIN[Math.floor(r() * 4)], x, y + 1.5 + h, z + dz); if (r() < 0.3) k.add(box(0.16, 0.9, 0.16), SKIN[0], x + 0.2, y + 1.9 + h, z + dz + 0.42, 0, 0, 0.2); else if (r() < 0.12) k.add(box(0.06, 1.6, 0.06), WOOD, x, y + 2.3 + h, z + dz - 0.4).add(box(0.05, 0.7, 1.1), FEST[Math.floor(r() * 7)], x, y + 2.8 + h, z + dz + 0.1); }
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
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.17; k.add(ball(0.22, 5, 4), i % 2 ? A : B, Math.sin(a) * 0.95, 5.0 + Math.cos(a) * 1.2, -0.15, 0, 0, -a, 0.7, 3.3, 0.5); }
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

// ---------------- İguazu: şelale vadisi ----------------
export const SEL_HW = 6.6, SEL_W = 16;
const RAIN = [0xff4a4a, 0xff9a2e, 0xffdc3a, 0x3ccc5a, 0x3aa0f0, 0x9a5ae8], BAS = [0x8a7c6c, 0x9c8c78, 0x786c60];
export function selaleGeo(len = 160) {
  len = Math.round(len);
  return slow('selale' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 3); k.add(box(16, 0.1, len), 0x4ac4d0, 0, -0.12, zc);
    for (let z = -0.6; (yield, z > -len); z -= 1.2) k.add(box(9.4, 0.14, 1.0), Math.floor(-z / 1.2) % 3 ? 0xb88a5a : 0xa87a4c, 0, 0.02, z); // ahşap yürüyüş yolu
    for (const s of [-1, 1]) { k.add(box(0.2, 0.16, len), 0x8a6238, s * 4.9, 0.9, zc); for (let z = -2; (yield, z > -len); z -= 4) k.add(box(0.26, 1.0, 0.26), 0x8a6238, s * 4.9, 0.45, z); for (let z = -1; (yield, z > -len); z -= 3.4) k.add(rock(0.5 + r() * 0.6), BAS[Math.floor(r() * 3)], s * (5.8 + r() * 0.5), 0, z, r(), r(), 0, 1.2, 0.7, 1).add(ball(0.5 + r() * 0.3, 6, 4), WHITE, s * (6.1 + r() * 0.4), 0.02, z - 1.6, 0, 0, 0, 1.2, 0.4, 1.4); }
    return yield* k.buildSteps();
  });
}
export function selaleDuvarGeo(v = 0) { // şelaleli kayalık (yan süs): ön yüzü +x, z boyu SEL_W
  return once('selaleDuvar' + v, () => {
    const k = new Kit(), r = rng(v * 19 + 5), W = SEL_W; k.add(box(2, 16, W), BAS[2], -5, 8, 0);
    for (let j = 0; j < 3; j++) { const h = [15.5, 10.4, 5.2][j], x = [-3.4, -2.2, -0.9][j]; for (let i = 0; i < 8; i++) k.add(box(2, h + (r() - 0.5) * 1.2, 2.3), BAS[Math.floor(r() * 3)], x - r() * 0.4, h / 2, -W / 2 + 1 + i * 2); }
    for (let i = 0; i < 2; i++) { const z = -W / 2 + 3.6 + i * 8 + r() * 1.2, w = 2.2 + r() * 1.4; for (const [x, y0, y1] of [[-1.9, 10.6, 16], [-0.8, 5.4, 10.9], [0.5, 0, 5.7]]) { for (let q = 0; q < 5; q++) k.add(box(0.5, y1 - y0, w / 5 + 0.02), [0xf4ffff, 0xc4f0f6, 0xe4fbfc, 0xa8e4f0, 0xf4ffff][(q + i) % 5], x + (q % 2) * 0.1, (y0 + y1) / 2, z - w / 2 + w / 10 + q * w / 5); for (let q = 0; q < 4; q++) k.add(ball(0.55 + r() * 0.35, 6, 5), WHITE, x + 0.4, y0 + 0.2, z - w / 2 + q * w / 3); } }
    for (let i = 0; i < 18; i++) { const j = Math.floor(r() * 3), x = [-2.6, -1.4, 0][j], y = [15.6, 10.6, 5.5][j], z = (r() - 0.5) * W; k.add(rock(0.7 + r() * 0.6), [0x4aa850, 0x6abc54, 0x3a9a5a][i % 3], x, y, z, r(), r(), 0, 1, 0.7, 1.2); }
    for (let i = 0; i < 3; i++) { const z = (r() - 0.5) * W; for (let q = 0; q < 6; q++) k.add(box(1.7, 0.08, 0.4), 0x58b04a, 0.1 + Math.cos(q * 1.047) * 0.7, 5.9, z + Math.sin(q * 1.047) * 0.7, 0, -q * 1.047, -0.5); }
    return k.build();
  });
}
export function gokKemerGeo() { // yolun üstünde gökkuşağı (altı kameranın üstünde); parlak malzemeyle çizilir
  return once('gokKemer', () => { const k = new Kit(); RAIN.forEach((c, i) => k.add(tor(17.2 - i * 0.55, 0.3, 4, 40, Math.PI), c, 0, 1, 0)); return k.build(); });
}
export function selaleGateGeo() { // iki kaya kule, aralarında yosunlu kaya köprü (altı kameranın üstünde)
  return once('selaleGate', () => {
    const k = new Kit(), r = rng(4); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.add(box(3.4, 12 + r() * 8, 3), BAS[i % 3], s * (9.5 + (i % 3) * 2.6), 7, -3 + (i / 3 | 0) * 2.6); for (let i = 0; i < 11; i++) k.add(box(2.4, 3 + r() * 1.4, 5), BAS[i % 3], -11 + i * 2.2, 15.6, 0).add(rock(1.2), [0x4aa850, 0x6abc54][i % 2], -11 + i * 2.2, 17.4, r() * 2 - 1, r(), r(), 0, 1.2, 0.6, 1.2);
    for (const s of [-1, 1]) for (let q = 0; q < 5; q++) k.add(box(0.7, 16, 0.5), [0xf4ffff, 0xc4f0f6][q % 2], s * (8.2 + q * 0.7), 8, 3.4 + (q % 2) * 0.15); return k.build();
  });
}
// su perdesi: kaya kemerden dökülen üç su; biri kesilince o şerit açılır
export const CAVLAN = { hw: 1.43, h: 13 };
export function kemerGeo() {
  return once('kemer', () => { const k = new Kit(), r = rng(9); for (let i = 0; i < 9; i++) k.add(box(2.1, 2.4 + r() * 1.2, 3.4), BAS[i % 3], -8 + i * 2, 14.2, 0).add(rock(1.0), [0x4aa850, 0x6abc54, 0x3a9a5a][i % 3], -8 + i * 2, 15.9, 0.4, r(), r(), 0, 1.2, 0.6, 1.4); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) k.add(box(2.6 - j * 0.1, 3.6, 3.2), BAS[j % 3], s * (6.9 + (j % 2) * 0.2), 1.6 + j * 3.4, 0); return k.build(); });
}
export function suGeo() { // (eni 3,06: yan yana üçü aralıksız) tek su sütunu: yerel y 0 (tepe) → −16; desen 2,6 birimde bir yinelenir (main.js kaydırır)
  return once('su', () => { const k = new Kit(), r = rng(6); for (let q = 0; q < 7; q++) { const x = -1.3 + q * 0.433; k.add(box(0.46, 15.6, 0.5), [0xbfeaf4, 0xe4fafc, 0xa4dcee, 0xf4ffff, 0xb4e4f2, 0xe4fafc, 0xa4dcee][q], x, -7.8, (q % 2) * 0.14); } for (let i = 0; i < 4; i++) { const x = -1.1 + r() * 2.2, y0 = r() * 2.6, h = 0.7 + r(); for (let j = 0; j < 6; j++) k.add(box(0.16, h, 0.3), 0xffffff, x, -y0 - j * 2.6 + 0.6, 0.32); } return k.build(); });
}
export const KAYA = { r: 1.1, h: 7 };
export function kayaGeo(v = 0) { // bazalt sütun demeti (engel), tepesinde koati, tukan yuvası ya da eğrelti
  return once('kaya' + v, () => {
    const k = new Kit(), r = rng(v + 41); for (let i = 0; i < 7; i++) { const a = i * 1.047, q = i ? 0.66 : 0; k.add(cyl(0.42, 0.44, 4.6 + r() * 1.2 + (i ? 0 : 0.8), 6), BAS[(i + v) % 3], Math.cos(a) * q, 2.6, Math.sin(a) * q); } for (let i = 0; i < 6; i++) k.add(ball(0.4, 6, 4), [0x4aa850, 0x6abc54][i % 2], Math.cos(i * 2.2) * 0.95, 0.7 + i * 0.8, Math.sin(i * 2.2) * 0.95, 0, 0, 0, 1, 0.6, 1); k.add(ball(0.9, 7, 5), 0x6abc54, 0, 5.4, 0, 0, 0, 0, 1.1, 0.35, 1.1);
    if (v % 3 === 0) { k.add(ball(0.5, 9, 7), 0xa86a3a, 0, 6.0, -0.1, 0, 0, 0, 0.9, 0.9, 1.1).add(ball(0.38, 8, 6), 0x8a5430, 0, 6.5, 0.4).add(cone(0.2, 0.7, 7), 0x5a3a28, 0, 6.42, 0.86, 1.57).add(ball(0.09, 5, 4), DARK, 0, 6.42, 1.2); for (const s of [-1, 1]) k.add(ball(0.15, 6, 5), 0xf0d8b0, s * 0.3, 6.85, 0.3).add(ball(0.07, 5, 4), DARK, s * 0.17, 6.62, 0.7); for (let i = 0; i < 6; i++) k.add(ball(0.2, 6, 5), i % 2 ? 0x5a3a28 : 0xc88a50, 0.1 * Math.sin(i), 6.0 + i * 0.26, -0.6 - Math.sin(i * 0.5) * 0.3); }
    else if (v % 3 === 1) { k.add(ball(0.55, 9, 7), DARK, 0, 6.1, 0, 0, 0, 0, 0.85, 1.1, 0.9).add(ball(0.36, 8, 6), WHITE, 0, 6.2, 0.3).add(ball(0.36, 8, 6), DARK, 0, 6.75, 0.1).add(box(0.22, 0.34, 1.1), 0xff9a1e, 0, 6.7, 0.8, 0.15); }
    else for (let q = 0; q < 9; q++) k.add(box(1.5, 0.08, 0.36), [0x58b04a, 0x8acc58][q % 2], Math.cos(q * 0.7) * 0.6, 6.0, Math.sin(q * 0.7) * 0.6, 0, -q * 0.7, 0.4);
    return k.build();
  });
}
export function botGeo(v = 0) { // şişme bot (simit taşır), içinde yağmurluklu gezginler
  return once('bot' + v, () => {
    const k = new Kit(), C = [0xff7a28, YEL, 0x2a8ae0][v % 3]; for (const s of [-1, 1]) k.add(cyl(0.36, 0.36, 2.7, 9), C, s * 0.75, 0.6, 0.2, Math.PI / 2).add(ball(0.36, 8, 6), DARK, s * 0.75, 0.6, 1.6); k.add(tor(0.75, 0.36, 7, 10, Math.PI), C, 0, 0.6, -1.1, -Math.PI / 2).add(box(1.3, 0.2, 2.8), 0x4a5058, 0, 0.45, 0.2).add(box(0.5, 0.8, 0.4), DARK, 0, 0.9, 1.7);
    for (let i = 0; i < 2; i++) { const z = -0.5 + i * 1.1, c = [0x3a9ae8, YEL, PINK, 0x3ccc8a][(v + i) % 4]; k.add(cone(0.5, 1.1, 8), c, 0, 1.1, z).add(ball(0.32, 8, 6), SKIN[(v + i) % 4], 0, 1.75, z - 0.04).add(ball(0.37, 8, 6), c, 0, 1.84, z + 0.08); }
    return k.build();
  });
}

// ---------------- İguazu: kelebek bahçesi ----------------
export const KEL_HW = 6.6, KEL_W = 16;
export function bahceGeo(len = 160) {
  len = Math.round(len);
  return slow('bahce' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 9); k.add(box(16, 0.1, len), 0x7ccc5a, 0, -0.06, zc).add(box(8.6, 0.06, len), 0xf2deb0, 0, 0, zc);
    for (const s of [-1, 1]) for (let z = -0.6; (yield, z > -len); z -= 1.5) k.add(rock(0.42), [0xe8e0d0, 0xd0c8b8][Math.floor(-z) % 2], s * 4.5, 0.1, z, r(), r(), 0); for (let i = 0; (yield, i < len * 1.1); i++) { const c = [PINK, YEL, WHITE, 0xa070f0, 0xff7a28][Math.floor(r() * 5)]; k.add(ball(0.17, 5, 3), c, (r() < 0.5 ? -1 : 1) * (5 + r() * 1.4), 0.22, -r() * len).add(box(0.24, 0.02, 0.16), c, (r() - 0.5) * 8, 0.05, -r() * len, 0, r() * 3, 0); }
    return yield* k.buildSteps();
  });
}
function cicek(k, x, y, z, R, c, c2, rx = 0.5, ry = 0) { // dev çiçek: taç yapraklar ve göbek, yüzü +z'ye eğik
  const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0)), p = V(0, 0, 0); for (let i = 0; i < 8; i++) { const a = i * 0.785; p.set(Math.cos(a) * R * 0.66, Math.sin(a) * R * 0.66, 0).applyMatrix4(M); k.add(ball(R * 0.42, 7, 5), c, x + p.x, y + p.y, z + p.z, rx, ry, 0, 1, 1, 0.42); } p.set(0, 0, R * 0.12).applyMatrix4(M); k.add(ball(R * 0.42, 9, 6), c2, x + p.x, y + p.y, z + p.z, rx, ry, 0, 1, 1, 0.6);
}
export function cicekDuvarGeo(v = 0) { // dev çiçekli çit (yan süs): ön yüzü +x, z boyu KEL_W
  return once('cicekDuvar' + v, () => {
    const k = new Kit(), r = rng(v * 23 + 6), W = KEL_W, C = [[PINK, YEL], [0xff7a3a, 0x8a3a1a], [WHITE, YEL], [0x9a6af0, YEL], [0xffd83a, 0x8a5a1a], [0x4ab0f0, WHITE]]; k.add(box(1.6, 9, W), 0x3f9a4a, -4.4, 4.5, 0);
    for (let i = 0; i < 26; i++) k.add(rock(1.1 + r() * 0.8), [0x4fae4e, 0x6ac45a, 0x3f9a4a][i % 3], -3.4 + r() * 1.2, 1 + r() * 8, (r() - 0.5) * W, r(), r(), r());
    for (let i = 0; i < 6; i++) { const z = -W / 2 + 1.4 + i * 2.7, h = 2.6 + r() * 6.4, c = C[(i + v * 2) % 6], x = -1.2 - r() * 0.8; k.add(stick(V(x, 0, z), V(x, h, z), 0.18, 6), 0x3a9a44).add(ball(0.9, 7, 4), 0x58b84e, x + 0.3, h * 0.4, z + 0.7, 0.5, 0, 0, 0.35, 0.2, 1); cicek(k, x + 0.3, h, z, 1.5 + r() * 0.5, c[0], c[1], 0.0, 1.25); }
    for (let i = 0; i < 3; i++) { const z = (r() - 0.5) * (W - 2); k.add(cyl(0.3, 0.42, 1.7, 8), 0xfff4e0, 0, 0.85, z).add(new THREE.SphereGeometry(1.1, 10, 6, 0, 6.2832, 0, Math.PI / 2), [0xe84a4a, 0xff9a3a, PINK][i], 0, 1.5, z); for (let q = 0; q < 5; q++) k.add(ball(0.2, 6, 4), WHITE, Math.cos(q * 1.257) * 0.75, 2.1, z + Math.sin(q * 1.257) * 0.75, 0, 0, 0, 1, 0.6, 1); }
    return k.build();
  });
}
export function seraGeo() { // cam seranın beyaz demir kavisi (altı kameranın üstünde), sarkan çiçekler
  return once('sera', () => { const k = new Kit(); k.add(tor(15.6, 0.24, 5, 26, Math.PI), WHITE, 0, 1, 0); for (let i = 1; i < 8; i++) { const a = i / 8 * Math.PI; k.add(box(0.2, 0.2, 18), 0xe4f4ec, Math.cos(a) * 15.6, 1 + Math.sin(a) * 15.6, -9); } for (let i = 0; i < 7; i++) { const a = (i + 2) / 10 * Math.PI, x = Math.cos(a) * 15.3, y = 1 + Math.sin(a) * 15.3; k.add(ball(0.8, 7, 5), [PINK, 0x9a6af0, YEL, WHITE][i % 4], x, y - 0.4, 0.2, 0, 0, 0, 1.1, 0.7, 1).add(ball(0.5, 6, 4), 0x58b84e, x + 0.9, y - 0.2, 0.2); } return k.build(); });
}
export function bahceGateGeo() { // dev kelebek kapı: iki kanat iki yanda, gövde yukarıda
  return once('bahceGate', () => {
    const k = new Kit(); for (const s of [-1, 1]) { k.add(ball(6, 14, 10), 0xff8a2a, s * 12.6, 14, 0, 0, 0, s * -0.5, 1, 1.25, 0.12).add(ball(4.7, 14, 10), 0xffd040, s * 12.9, 14.2, 0.3, 0, 0, s * -0.5, 1, 1.25, 0.12).add(ball(4.4, 12, 9), 0xff6a3a, s * 11.6, 5.2, 0, 0, 0, s * 0.4, 1, 1.1, 0.14).add(ball(3.1, 12, 9), 0x6ad0f0, s * 11.8, 5.2, 0.3, 0, 0, s * 0.4, 1, 1.1, 0.14).add(ball(1.3, 9, 7), WHITE, s * 14, 16.6, 0.8, 0, 0, 0, 1, 1, 0.2).add(stick(V(s * 0.8, 20, 0), V(s * 3.6, 24, 0), 0.2, 6), DARK).add(ball(0.6, 8, 6), YEL, s * 3.6, 24, 0).add(stick(V(s * 1, 17.4, 0), V(s * 8, 15, 0), 0.5, 6), DARK); }
    k.add(ball(1.5, 10, 8), DARK, 0, 17, 0, 0, 0, 0, 1, 1.9, 1).add(ball(1.5, 10, 8), 0x4a3a52, 0, 19.8, 0); for (const s of [-1, 1]) k.add(ball(0.5, 8, 6), WHITE, s * 0.7, 20, 1.2).add(ball(0.26, 6, 5), DARK, s * 0.7, 20, 1.6); return k.build();
  });
}
// dev kelebek: gövde ve tek kanat ayrı (kanadı main.js çırpar). Kanat +x'e uzanır, boyu KELEB.w
export const KELEB = { w: 2.95 };
export function kelebekGeo(v = 0, wing = false) {
  return once('kelebek' + v + wing, () => {
    const k = new Kit(), [A, B, C] = [[0x2a7af0, 0x7ad4ff, WHITE], [0xff8a1e, 0xffd850, WHITE], [0xe83a9a, 0xffb0e0, YEL]][v % 3];
    if (wing) return k.add(ball(1, 12, 8), DARK, 1.6, 0.95, 0, 0, 0, 0.5, 1.5, 1.15, 0.08).add(ball(1, 12, 8), A, 1.55, 0.95, 0.05, 0, 0, 0.5, 1.34, 1.0, 0.1).add(ball(1, 12, 8), B, 1.3, 0.8, 0.12, 0, 0, 0.5, 0.8, 0.6, 0.1).add(ball(1, 12, 8), DARK, 1.25, -0.95, 0, 0, 0, -0.5, 1.1, 0.95, 0.08).add(ball(1, 12, 8), A, 1.2, -0.92, 0.05, 0, 0, -0.5, 0.95, 0.8, 0.1).add(ball(0.34, 8, 6), C, 1.35, -1.0, 0.14, 0, 0, 0, 1, 1, 0.3).add(ball(0.22, 7, 5), C, 2.5, 1.5, 0.1, 0, 0, 0, 1, 1, 0.4).add(ball(0.18, 7, 5), C, 2.65, 0.95, 0.1, 0, 0, 0, 1, 1, 0.4).build();
    k.add(ball(0.34, 9, 7), DARK, 0, -0.4, 0, 0, 0, 0, 1, 3, 1).add(ball(0.42, 9, 7), 0x4a3a52, 0, 0.85, 0.1); for (const s of [-1, 1]) k.add(ball(0.15, 7, 5), WHITE, s * 0.2, 0.95, 0.42).add(ball(0.08, 5, 4), DARK, s * 0.2, 0.95, 0.55).add(stick(V(s * 0.12, 1.2, 0.1), V(s * 0.6, 2.2, 0.2), 0.05, 5), DARK).add(ball(0.12, 6, 5), YEL, s * 0.6, 2.2, 0.2); k.add(box(0.2, 0.05, 0.05), 0xff8a8a, 0, 0.72, 0.5);
    return k.build();
  });
}
export const CICEK = { r: 1.1, h: 7 };
export function cicekDirekGeo(v = 0) { // dev çiçek (engel): kalın sap, yapraklar, tepede çiçek
  return once('cicekDirek' + v, () => { const k = new Kit(), [A, B] = [[PINK, YEL], [0xff7a2a, 0x7a3a1a], [0x8a6af0, YEL]][v % 3]; k.add(cyl(0.36, 0.5, 5, 8), 0x3a9a44, 0, 2.5, 0); for (let i = 0; i < 4; i++) k.add(ball(1, 8, 5), i % 2 ? 0x6ac45a : 0x4fae4e, Math.cos(i * 1.57) * 0.65, 1.0 + i * 0.85, Math.sin(i * 1.57) * 0.65, 0, -i * 1.57, 0.5, 0.85, 0.16, 0.5); cicek(k, 0, 5.4, 0.1, 1.55, A, B, -0.35, 0); for (const s of [-1, 1]) k.add(ball(0.09, 5, 4), DARK, s * 0.22, 5.75, 0.5); return k.build(); });
}
export function ugurGeo(v = 0) { // dev uğur böceği (simit taşır)
  return once('ugur' + v, () => { const k = new Kit(), C = [0xe83030, 0xff9a1e, 0xe84a8a][v % 3]; k.add(new THREE.SphereGeometry(1, 12, 8, 0, 6.2832, 0, Math.PI / 2), C, 0, 0.4, 0.2, 0, 0, 0, 0.95, 1.25, 1.3).add(cyl(0.9, 0.9, 0.24, 14), DARK, 0, 0.4, 0.2, 0, 0, 0, 1, 1, 1.35).add(box(0.07, 0.08, 2.3), DARK, 0, 1.5, 0.3, 0.0).add(ball(0.55, 9, 7), DARK, 0, 0.75, -1.2); for (const s of [-1, 1]) { k.add(ball(0.17, 7, 5), WHITE, s * 0.26, 1.0, -1.55).add(ball(0.09, 5, 4), DARK, s * 0.26, 1.02, -1.69).add(stick(V(s * 0.2, 1.2, -1.2), V(s * 0.45, 1.8, -1.5), 0.05, 5), DARK).add(ball(0.11, 6, 4), DARK, s * 0.45, 1.8, -1.5); for (const [x, y, z] of [[0.5, 1.32, -0.3], [0.62, 1.12, 0.5], [0.34, 1.42, 0.9]]) k.add(ball(0.22, 7, 5), DARK, s * x, y, z, 0, 0, 0, 1, 0.6, 1); for (let i = 0; i < 3; i++) k.add(box(0.5, 0.12, 0.14), DARK, s * 0.95, 0.2, -0.6 + i * 0.7, 0, 0, s * -0.5); } return k.build(); });
}

// ---------------- İguazu kısa parçaları: gökkuşağı yolu, fırtına bulutları ----------------
export const GOK = { len: 165, W: 110, A: 2.15 };
export const gokX = (u) => GOK.A * Math.sin(u / GOK.W * Math.PI * 2) * Math.min(1, Math.max(0, u / 16));
export function gokYolGeo() { // kıvrılan gökkuşağı şeridi: yerel z 0 → −GOK.len
  return once('gokYol', () => {
    const pos = [], col = [], C = new THREE.Color(), n = 66, w = 0.5, st = GOK.len / n; for (let q = 0; q < n; q++) { const u = q * st, u2 = u + st, a = gokX(u), b = gokX(u2), e = Math.min(1, u / 12, (GOK.len - u) / 12), e2 = Math.min(1, u2 / 12, (GOK.len - u2) / 12), y = (p) => -1.6 * (1 - p); for (let i = 0; i < 6; i++) { const x = (i - 3) * w, x2 = x + w; C.setHex(RAIN[i]); for (const p of [[a + x, y(e), -u], [a + x2, y(e), -u], [b + x, y(e2), -u2], [b + x, y(e2), -u2], [a + x2, y(e), -u], [b + x2, y(e2), -u2]]) { pos.push(...p); col.push(C.r, C.g, C.b); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  });
}
export const BULUT = { r: 1.2 };
export function bulutGeo(v = 0) { // asık suratlı fırtına bulutu (engel): yerel y=0 ortası
  return once('bulut' + v, () => { const k = new Kit(), C = [0x8a86a8, 0x7a7898, 0x9a96b4][v % 3]; for (const [x, y, z, r] of [[0, 0.1, 0, 0.95], [-0.75, -0.1, 0, 0.68], [0.78, -0.12, 0.05, 0.66], [-0.3, 0.6, -0.1, 0.62], [0.42, 0.55, 0, 0.56]]) k.add(ball(r, 9, 7), C, x, y, z, 0, 0, 0, 1, 0.9, 0.9); k.add(ball(0.8, 8, 5), 0x5e5c7a, 0, -0.5, 0, 0, 0, 0, 1.5, 0.4, 0.9); for (const s of [-1, 1]) k.add(ball(0.15, 7, 5), WHITE, s * 0.3, 0.2, 0.84).add(ball(0.08, 5, 4), DARK, s * 0.28, 0.18, 0.97).add(box(0.36, 0.09, 0.08), DARK, s * 0.32, 0.43, 0.88, 0, 0, s * 0.45); k.add(tor(0.18, 0.04, 4, 8, Math.PI), DARK, 0, -0.22, 0.88); k.add(box(0.2, 0.7, 0.1), 0xffe040, 0.2, -0.95, 0.1, 0, 0, 0.4).add(box(0.2, 0.7, 0.1), 0xffe040, 0.16, -1.4, 0.1, 0, 0, 0.4).add(box(0.36, 0.14, 0.1), 0xffe040, 0.2, -1.16, 0.1); return k.build(); });
}
export const SIMSEK = { r: 1.43 };
export function tavanBulutGeo(sun = false) { // yüksekte duran bulut (altı kameranın üstünde) ya da gülen güneş
  return once('tavan' + sun, () => {
    const k = new Kit(); if (sun) { k.add(ball(1.2, 12, 9), 0xffd83a, 0, 0.6, 0); for (let i = 0; i < 12; i++) k.add(cone(0.24, 0.8, 5), 0xffa820, Math.cos(i * 0.5236) * 1.65, 0.6 + Math.sin(i * 0.5236) * 1.65, 0, 0, 0, i * 0.5236 - 1.571); for (const s of [-1, 1]) k.add(ball(0.14, 6, 5), DARK, s * 0.38, 0.8, 1.08).add(ball(0.18, 6, 4), 0xff8a5a, s * 0.68, 0.45, 0.95); k.add(tor(0.36, 0.07, 4, 10, Math.PI), DARK, 0, 0.5, 1.08, 0, 0, Math.PI); return k.build(); }
    for (const [x, y, r] of [[0, 0.5, 1.2], [-1.0, 0.2, 0.85], [1.0, 0.2, 0.85], [-0.4, 1.2, 0.85], [0.55, 1.1, 0.75]]) k.add(ball(r, 9, 7), 0x6e6c8c, x, y, 0, 0, 0, 0, 1, 0.85, 0.9); k.add(ball(1.2, 8, 5), 0x4c4a66, 0, -0.35, 0, 0, 0, 0, 1.2, 0.3, 0.9); for (const s of [-1, 1]) k.add(ball(0.18, 7, 5), WHITE, s * 0.42, 0.6, 1.0).add(ball(0.1, 5, 4), DARK, s * 0.4, 0.58, 1.16).add(box(0.46, 0.11, 0.1), DARK, s * 0.44, 0.9, 1.04, 0, 0, s * 0.45); return k.build();
  });
}
export function simsekGeo(v = 0) { // yıldırım: yerel y 0 (dip) → 13; parlak malzemeyle çizilir
  return once('simsek' + v, () => { const k = new Kit(), r = rng(v + 51); let x = 0, y = 13; for (let i = 0; i < 9; i++) { const nx = i === 8 ? 0 : (i % 2 ? 1 : -1) * (0.45 + r() * 0.6), ny = y - 1.45; k.add(stick(V(x, y, 0), V(nx, ny, 0), 0.34, 5), 0xfff4a0).add(stick(V(x, y, 0.2), V(nx, ny, 0.2), 0.17, 5), 0xffffff); if (i % 3 === 1) k.add(stick(V(nx, ny, 0), V(nx + (nx > 0 ? 0.9 : -0.9), ny - 1.3, 0), 0.12, 4), 0xffe060); x = nx; y = ny; } for (let i = 0; i < 8; i++) k.add(cone(0.16, 1.0, 4), 0xfff090, Math.cos(i * 0.785) * 0.8, 0.5, Math.sin(i * 0.785) * 0.8, 0, 0, Math.cos(i * 0.785) * -0.8); return k.build(); });
}

// ---------------- Salvador: renkli yokuş ----------------
export const PEL_HW = 6.6, PEL_W = 16;
const SEV = [0xf2708a, 0x48b8d0, 0xffc83a, 0x6ac47a, 0xf58a4a, 0x9a7ae0, 0xf6f0e0, 0x3a8ae0];
export function yokusGeo(len = 160) {
  len = Math.round(len);
  return once('yokus' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 13); k.add(box(16, 0.1, len), 0xa89a8a, 0, -0.06, zc); for (const s of [-1, 1]) k.add(box(1.3, 0.3, len), 0xd8ccb8, s * 5.95, 0.12, zc);
    for (let z = -0.7; z > -len; z -= 1.5) for (let i = 0; i < 6; i++) if (r() < 0.62) k.add(box(1.4, 0.05, 1.2), [0xb8aa98, 0x988a7a, 0xc4b8a4][Math.floor(r() * 3)], -4.3 + i * 1.7 + (r() - 0.5) * 0.2, 0, z, 0, (r() - 0.5) * 0.16, 0); // arnavut kaldırımı
    for (let i = 0; i < len / 3; i++) k.add(box(0.2, 0.02, 0.5), SEV[Math.floor(r() * 8)], (r() - 0.5) * 9, 0.05, -r() * len, 0, r() * 3, 0); // renkli kurdeleler
    return k.build();
  });
}
export function evGeo(v = 0) { // renkli eski evler (yan süs): ön yüzü +x, z boyu PEL_W, üç ev
  return once('ev' + v, () => {
    const k = new Kit(), r = rng(v * 29 + 8), W = PEL_W; for (let i = 0; i < 3; i++) {
      const z = -W / 2 + W / 6 + i * W / 3, d = W / 3 - 0.1, h = 9 + ((i * 3 + v * 2) % 4) * 1.4, c = SEV[(i * 3 + v * 2) % 8]; k.add(box(5, h, d), c, -2.9, h / 2, z).add(box(5.5, 0.4, d + 0.1), WHITE, -2.8, h, z).add(box(4.4, 1.5, d), 0xc8643a, -3.2, h + 0.8, z, 0, 0, 0.28).add(box(0.3, h, 0.36), WHITE, -0.35, h / 2, z - d / 2 + 0.2).add(box(0.16, 0.9, d), 0x8a7a6a, -0.36, 0.45, z);
      for (let f = 0; f < 3; f++) for (const s of [-1, 1]) { const y = 2 + f * 3.1, zz = z + s * 1.25; if (y > h - 1) continue; k.add(box(0.2, f ? 1.8 : 2.6, 1.2), WHITE, -0.34, y, zz).add(box(0.22, f ? 1.5 : 2.4, 0.9), [0x2a5a8a, 0x1f6a4a, 0x7a3a2a][(i + v + f) % 3], -0.3, y, zz); if (f) k.add(box(0.7, 0.12, 1.5), WHITE, -0.1, y - 1.1, zz).add(box(0.06, 0.7, 1.5), 0x2a2a34, 0.22, y - 0.7, zz); if (f && r() < 0.6) for (let q = 0; q < 3; q++) k.add(ball(0.2, 5, 4), [PINK, YEL, 0xff5a3a][q], 0.2, y - 0.35, zz - 0.4 + q * 0.4); }
      if (r() < 0.6) k.add(box(1.4, 0.1, 3.0), [PINK, YEL, TEAL][i], 0.4, 3.5, z, 0, 0, -0.25);
    }
    k.add(stick(V(0.1, 0, W / 2 - 0.4), V(0.1, 5, W / 2 - 0.4), 0.12, 6), DARK).add(ball(0.4, 7, 5), 0xfff0b0, 0.1, 5.3, W / 2 - 0.4);
    return k.build();
  });
}
export function kurdeleGeo(v = 0) { // yolun üstünde renkli fener ve kurdele dizisi (altı kameranın üstünde)
  return once('kurdele' + v, () => { const k = new Kit(); k.add(box(26, 0.07, 0.07), DARK, 0, 16.4, 0); for (let i = 0; i < 26; i++) { const x = -11.2 + i * 0.9, c = SEV[(i + v * 3) % 8]; if (i % 5 === 2) k.add(ball(0.62, 8, 6), c, x, 15.6, 0).add(cyl(0.2, 0.2, 0.2, 6), DARK, x, 16.2, 0); else k.add(box(0.34, 1.7 + (i % 3) * 0.3, 0.05), c, x, 15.5 - (i % 3) * 0.15, 0, 0, 0, (i % 2 ? 0.06 : -0.06)); } return k.build(); });
}
export function pelGateGeo() { // yokuşun kapısı: iki sarı kule, aralarında dev berimbau (tek telli yay; altı kameranın üstünde)
  return once('pelGate', () => {
    const k = new Kit(); for (const s of [-1, 1]) { k.add(box(5.4, 17, 4), s > 0 ? 0x48b8d0 : 0xffc83a, s * 10.8, 8.5, 0).add(box(6, 0.8, 4.6), WHITE, s * 10.8, 17, 0).add(box(4, 5, 3.4), s > 0 ? 0x48b8d0 : 0xffc83a, s * 10.8, 19.6, 0).add(new THREE.SphereGeometry(2, 10, 6, 0, 6.2832, 0, Math.PI / 2), WHITE, s * 10.8, 22, 0).add(ball(0.4, 6, 5), YEL, s * 10.8, 24.2, 0); for (const y of [4, 8.6, 13]) k.add(box(1.7, 2.8, 0.2), WHITE, s * 10.8, y, 2.06).add(box(1.2, 2.3, 0.2), 0x2a5a8a, s * 10.8, y, 2.14); }
    for (let i = 0; i < 14; i++) { const a = (i / 13 - 0.5) * 2, b = ((i + 1) / 13 - 0.5) * 2; if (i < 13) k.add(stick(V(a * 8, 19.6 - a * a * 4, 1), V(b * 8, 19.6 - b * b * 4, 1), 0.26, 6), i % 3 ? 0x8a5a2a : YEL); } k.add(stick(V(-8, 15.6, 1), V(8, 15.6, 1), 0.07, 4), 0xe8e8ee).add(ball(1.5, 12, 9), 0xc87a3a, -4.6, 16.6, 1.6, 0, 0, 0, 1, 0.9, 1).add(ball(0.9, 10, 7), 0x5a3418, -4.6, 16.8, 2.6, 0, 0, 0, 1, 0.9, 0.4);
    return k.build();
  });
}
// capoeira ustası: ortada döner, bacağı yatay uzanır (+x). Yerel y=0 zemin, bacak boyu TEKME.l, yüksekliği TEKME.y
export const TEKME = { l: 4.3, y: 4.3 };
export function capoeiraGeo(v = 0) {
  return once('capoeira' + v, () => {
    const k = new Kit(), S = SKIN[[0, 2, 1][v % 3]], T = WHITE, B = [YEL, GRN, BLUE][v % 3];
    k.add(stick(V(0, 0.2, 0), V(-0.15, 2.4, 0), 0.42, 8), T).add(box(0.7, 0.36, 1.1), S, 0, 0.2, 0.2).add(ball(0.75, 10, 8), T, 0, 3.2, 0).add(tor(0.66, 0.13, 5, 14), B, 0, 3.6, 0, Math.PI / 2).add(box(0.2, 0.9, 0.1), B, 0.1, 3.0, 0.7);
    k.add(stick(V(0, 3.7, 0), V(-0.9, 5.2, 0), 0.58, 9), S).add(ball(0.62, 10, 8), S, -1.45, 6.0, 0).add(ball(0.66, 10, 6), DARK, -1.55, 6.15, 0, 0, 0, 0, 1, 0.9, 1); for (const s of [-1, 1]) k.add(ball(0.1, 5, 4), WHITE, -0.95, 6.1, s * 0.24).add(stick(V(-0.9, 5.1, s * 0.5), V(0.1, 5.5, s * 1.3), 0.2, 7), S).add(ball(0.26, 7, 5), S, 0.15, 5.6, s * 1.35);
    k.add(stick(V(0.1, 3.3, 0), V(2.1, 4.1, 0), 0.46, 8), T).add(stick(V(2.0, 4.05, 0), V(3.7, 4.5, 0), 0.38, 8), T).add(ball(0.42, 8, 6), B, 3.7, 4.5, 0).add(box(0.5, 1.2, 0.6), S, 4.05, 4.9, 0, 0, 0, -0.2);
    return k.build();
  });
}
export function halkaGeo() { return once('halka', () => { const k = new Kit(); k.add(cyl(4.6, 4.6, 0.06, 30), 0xffd86a, 0, 0.05, 0).add(cyl(4.2, 4.2, 0.08, 30), 0xe8703a, 0, 0.06, 0).add(cyl(3.2, 3.2, 0.1, 28), 0xffd86a, 0, 0.07, 0).add(cyl(2.9, 2.9, 0.12, 28), 0x48b8d0, 0, 0.08, 0); return k.build(); }); } // gösteri halkası (yerde)
export const KOKO = { r: 1.1, h: 7 };
export function kokoGeo(v = 0) { // meyve kulesi (engel): hindistancevizi, ananas, karpuz
  return once('koko' + v, () => {
    const k = new Kit(), w = v % 3; k.add(cyl(1.15, 0.95, 1.0, 12), 0xc8904a, 0, 0.5, 0).add(tor(1.1, 0.12, 5, 16), 0x8a5a2a, 0, 0.95, 0, Math.PI / 2);
    for (let j = 0; j < 4; j++) { const y = 1.5 + j * 1.4; if (w === 0) for (let i = 0; i < 3; i++) { const a = i * 2.094 + j * 1.05; k.add(ball(0.66, 9, 7), j % 2 ? 0x6ab84a : 0x8a5a34, Math.cos(a) * 0.52, y, Math.sin(a) * 0.52); } else if (w === 1) k.add(ball(0.92, 9, 8), 0xf0a82a, 0, y, 0, 0, j, 0, 1, 0.86, 1).add(cone(0.5, 0.5, 6), 0x4aa84a, 0, y + 0.75, 0); else k.add(ball(1.0, 12, 8), (f) => (f >> 1) % 3 ? 0x2f8a3a : 0x8ad05a, 0, y, 0, 0, j, 0, 1, 0.78, 1); }
    if (w === 0) k.add(ball(0.75, 10, 8), 0x6ab84a, 0, 6.5, 0).add(cyl(0.05, 0.05, 1.2, 5), PINK, 0.2, 7.3, 0.1, 0, 0, -0.3).add(cone(0.6, 0.3, 8), YEL, -0.2, 7.5, 0); else if (w === 1) for (let i = 0; i < 8; i++) k.add(cone(0.2, 1.3, 4), 0x4aa84a, Math.cos(i * 0.785) * 0.3, 6.9, Math.sin(i * 0.785) * 0.3, Math.sin(i * 0.785) * 0.4, 0, -Math.cos(i * 0.785) * 0.4); else k.add(cyl(0.95, 0.95, 0.4, 14, 1), 0xff5a5a, 0, 6.6, 0, Math.PI / 2).add(cyl(1.05, 1.05, 0.3, 14), 0x2f8a3a, 0, 6.6, -0.1, Math.PI / 2);
    return k.build();
  });
}
export function tezgahGeo(v = 0) { // tekerlekli tezgâh (simit taşır)
  return once('tezgah' + v, () => { const k = new Kit(), A = SEV[v % 3], B = [WHITE, YEL, PINK][v % 3]; k.add(box(1.8, 0.8, 2.8), A, 0, 1.0, 0).add(box(1.95, 0.14, 3.0), WHITE, 0, 1.45, 0); for (const s of [-1, 1]) k.add(cyl(0.5, 0.5, 0.16, 12), DARK, s * 1.0, 0.5, 0.3, 0, 0, Math.PI / 2).add(cyl(0.2, 0.2, 0.2, 8), YEL, s * 1.02, 0.5, 0.3, 0, 0, Math.PI / 2); for (let i = 0; i < 6; i++) k.add(ball(0.3, 7, 5), [0xff9a2a, 0x6ab84a, 0xe83a3a][(i + v) % 3], -0.5 + (i % 3) * 0.5, 1.7, i < 3 ? -0.8 : -0.2); for (let i = 0; i < 5; i++) k.add(box(0.36, 0.5, 0.06), i % 2 ? B : WHITE, -0.72 + i * 0.36, 1.05, 1.44); return k.build(); });
}

// ---------------- Salvador: asansörlü liman ----------------
export const ASN_HW = 6.6, ASN_W = 16;
export function rihtimGeo(len = 160) {
  len = Math.round(len);
  return once('rihtim' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 17); k.add(box(16, 0.1, len), 0xe6d8bc, 0, -0.06, zc); for (const s of [-1, 1]) k.add(box(0.5, 0.36, len), 0xfbf6ea, s * 6.2, 0.14, zc);
    for (let z = -2; z > -len; z -= 4) { for (let i = 0; i < 5; i++) k.add(box(1.5, 0.04, 1.0), i % 2 ? 0x3a3a44 : 0xfbf6ea, -4 + i * 2 + Math.sin(z) * 0.2, 0, z, 0, (i % 2 ? 0.3 : -0.3), 0); } // siyah beyaz dalga deseni
    return k.build();
  });
}
export function limanEvGeo(v = 0) { // kayalık üstü renkli mahalle ve alt liman dükkânları (yan süs): ön yüzü +x
  return once('limanEv' + v, () => {
    const k = new Kit(), r = rng(v * 31 + 4), W = ASN_W; k.add(box(3.4, 9, W), 0xb89878, -4.4, 4.5, 0); for (let i = 0; i < 10; i++) k.add(rock(1.2 + r() * 0.7), [0xa88a6a, 0xc8a884, 0x5aa850][i % 3], -3 + r() * 0.5, 5.4 + r() * 3.4, (r() - 0.5) * W, r(), r(), 0);
    for (let i = 0; i < 2; i++) { const z = -W / 2 + 4 + i * 8, c = [0xfbf6ea, 0xffd86a, 0x8ad0d8, 0xf6b0a0][(i + v) % 4]; k.add(box(3, 5, 7.6), c, -1.7, 2.5, z).add(box(3.4, 0.4, 7.9), WHITE, -1.6, 5.1, z); for (let q = 0; q < 3; q++) k.add(box(0.2, 3, 1.5), WHITE, -0.16, 1.8, z - 2.4 + q * 2.4).add(box(0.22, 2.7, 1.2), [0x2a6a8a, 0x8a3a2a, 0x2a7a5a][(q + v) % 3], -0.12, 1.6, z - 2.4 + q * 2.4).add(cyl(0.75, 0.75, 0.2, 12), WHITE, -0.16, 3.4, z - 2.4 + q * 2.4, 0, 0, Math.PI / 2); }
    for (let i = 0; i < 4; i++) { const z = -W / 2 + 2 + i * 4, h = 4 + (i * 3 + v) % 3, c = SEV[(i * 3 + v) % 8]; k.add(box(3, h, 3.7), c, -4.2, 9 + h / 2, z).add(box(3.4, 0.9, 3.9), 0xc8643a, -4.2, 9.3 + h, z, 0, 0, 0.16).add(box(0.2, 1.6, 0.9), WHITE, -2.66, 9.4 + h / 2, z - 0.8).add(box(0.2, 1.6, 0.9), WHITE, -2.66, 9.4 + h / 2, z + 0.8); }
    const z = (r() - 0.5) * 10; k.add(cyl(0.24, 0.36, 8, 7), 0x8a6a45, 0.1, 4, z); for (let q = 0; q < 7; q++) k.add(box(2.6, 0.1, 0.7), 0x4aa850, 0.1 + Math.cos(q * 0.9) * 1.1, 8.1, z + Math.sin(q * 0.9) * 1.1, 0, -q * 0.9, -0.35);
    return k.build();
  });
}
export function asnGateGeo() { // Lacerda asansörü: iki kule, yukarıda köprü (altı kameranın üstünde)
  return once('asnGate', () => { const k = new Kit(), C = 0xf6ead0; for (const s of [-1, 1]) { k.add(box(5, 30, 5), C, s * 10.6, 15, 0); for (let i = 0; i < 4; i++) k.add(box(0.5, 29, 0.3), 0xd8c8a4, s * 10.6 - 1.8 + i * 1.2, 14.5, 2.6); for (let y = 3; y < 28; y += 3.4) k.add(box(1.0, 1.9, 0.2), 0x3a6a8a, s * 10.6, y, 2.7); k.add(box(5.8, 1, 5.8), 0xfbf6ea, s * 10.6, 30.2, 0); } k.add(box(17, 4, 4), C, 0, 16.4, 0).add(box(17.4, 0.6, 4.6), 0xfbf6ea, 0, 18.6, 0).add(box(17.4, 0.6, 4.6), 0xfbf6ea, 0, 14.2, 0); for (let i = 0; i < 8; i++) k.add(box(1.2, 2, 0.2), 0x3a6a8a, -6.3 + i * 1.8, 16.4, 2.05); return k.build(); });
}
// asansör: şerit başına iki ray, aşağı yukarı gidip gelen kabin (yerel y=0 kabinin ortası, boyu KABIN.h)
export const KABIN = { hw: 1.43, h: 4.2 };
export function rayGeo() { return once('ray', () => { const k = new Kit(); for (const s of [-1, 1]) { k.add(box(1.0, 15.4, 1.6), 0xf6ead0, s * 5.9, 7.6, 0).add(box(1.3, 0.6, 2), WHITE, s * 5.9, 0.3, 0); for (let y = 2; y < 14; y += 2.4) k.add(box(0.5, 1.3, 0.1), 0x3a6a8a, s * 5.9, y, 0.84); } for (const x of [-4.5, -1.5, 1.5, 4.5]) k.add(box(0.14, 13.4, 0.14), 0x6a7078, x, 6.7, -0.3); k.add(box(13.4, 2.4, 2.4), 0xf6ead0, 0, 14.2, 0).add(box(13.8, 0.5, 2.8), WHITE, 0, 15.5, 0); for (let i = 0; i < 3; i++) k.add(cyl(0.6, 0.6, 0.3, 14), YEL, -3 + i * 3, 14.2, 1.25, Math.PI / 2); return k.build(); }); }
export function kabinGeo(v = 0) { return once('kabin' + v, () => { const k = new Kit(), C = [0xe83a3a, 0x2a8ae0, 0xf0a01e][v % 3]; k.add(box(2.7, 4.2, 1.5), C, 0, 0, 0).add(box(2.85, 0.4, 1.7), YEL, 0, 2.0, 0).add(box(2.85, 0.4, 1.7), YEL, 0, -2.0, 0).add(box(1.9, 2.0, 0.1), 0xbfeaf4, 0, 0.5, 0.76); for (const s of [-1, 1]) k.add(box(0.5, 0.7, 0.2), SEV[v % 3 + 1], s * 0.5, -0.1, 0.8).add(ball(0.3, 7, 5), SKIN[(v + (s > 0 ? 1 : 0)) % 4], s * 0.5, 0.55, 0.82); k.add(box(0.1, 2.0, 0.14), C, 0, 0.5, 0.78).add(box(1.0, 0.4, 0.12), WHITE, 0, -1.1, 0.78); return k.build(); }); }
export const FENER_D = { r: 1.1, h: 7 };
export function fenerDirekGeo(v = 0) { // çizgili küçük deniz feneri (engel)
  return once('fenerDirek' + v, () => { const k = new Kit(), C = [DARK, 0xe83a3a, 0x2a6ad8][v % 3]; for (let i = 0; i < 5; i++) k.add(cyl(0.98 - i * 0.08 - 0.08, 1.06 - i * 0.08, 1.0, 12), i % 2 ? WHITE : C, 0, 0.5 + i, 0); k.add(cyl(0.95, 0.8, 0.3, 12), DARK, 0, 5.1, 0).add(cyl(0.5, 0.5, 1.0, 10), 0xfff2a0, 0, 5.7, 0); for (let i = 0; i < 6; i++) k.add(box(0.08, 1, 0.08), DARK, Math.cos(i * 1.047) * 0.55, 5.7, Math.sin(i * 1.047) * 0.55); k.add(cone(0.8, 0.8, 10), C, 0, 6.55, 0).add(ball(0.14, 6, 4), YEL, 0, 7.0, 0); return k.build(); });
}
export function kakaoGeo(v = 0) { // kakao çuvallı el arabası (simit taşır)
  return once('kakao' + v, () => { const k = new Kit(), C = [0x3aa0b0, 0xe8703a, 0x6ab84a][v % 3]; k.add(box(1.8, 0.2, 3.0), WOOD, 0, 0.75, 0); for (const s of [-1, 1]) k.add(box(0.12, 0.4, 3.0), C, s * 0.86, 0.98, 0).add(cyl(0.42, 0.42, 0.2, 12), DARK, s * 0.96, 0.42, 0.2, 0, 0, Math.PI / 2); for (const [x, z, y] of [[-0.42, -0.8, 1.3], [0.42, -0.8, 1.3], [-0.42, 0.3, 1.3], [0.42, 0.3, 1.3], [0, -0.25, 1.95]]) k.add(ball(0.5, 8, 6), 0xe0c08a, x, y, z, 0, 0, 0, 0.85, 0.85, 1.1).add(ball(0.2, 6, 4), 0x8a4a24, x, y + 0.36, z); for (let i = 0; i < 3; i++) k.add(ball(0.28, 8, 6), [0xd8582a, 0xe8a02a, 0x8a3a2a][i], -0.5 + i * 0.5, 1.15, 1.15, 0, 0, 0, 0.8, 0.8, 1.5); return k.build(); });
}

// ---------------- Salvador kısa parçaları: yer değiştiren yelkenliler, balinalar ----------------
export const SAL = { hw: 1.43 };
export function salGeo(v = 0) { // jangada: alçak kütük sal. v 0–2 büyük yelkenli (engel), 3 şemsiyeli boş sal (geçit)
  return once('sal' + v, () => {
    const k = new Kit(); for (let i = 0; i < 5; i++) k.add(cyl(0.26, 0.26, 4.4, 7), i % 2 ? 0xc8985a : 0xb08048, -1.04 + i * 0.52, 0.5, 0, Math.PI / 2); for (const z of [-1.4, 1.4]) k.add(box(2.8, 0.14, 0.2), WOOD_D, 0, 0.8, z);
    if (v === 3) return k.add(cyl(0.06, 0.06, 1.8, 5), WHITE, 0.7, 1.6, 1.2).add(cone(0.95, 0.5, 10), YEL, 0.7, 2.6, 1.2).add(tor(0.5, 0.18, 6, 14), 0xc8803a, 0, 0.95, -0.4, Math.PI / 2).add(box(1.0, 0.3, 0.6), GRN, -0.6, 0.95, 1.2).build();
    const C = [0xe83a3a, 0xffc83a, 0x2a8ae0][v], sh = new THREE.Shape(); sh.moveTo(-1.45, 1.4); sh.quadraticCurveTo(0.4, 1.0, 1.45, 1.6); sh.quadraticCurveTo(1.3, 5.2, 0.1, 8.4); sh.quadraticCurveTo(-1.2, 5, -1.45, 1.4); k.add(new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false, curveSegments: 6 }), C, 0, 0, 0).add(box(2.3, 0.5, 0.06), WHITE, 0, 3.6, 0.2).add(cyl(0.55, 0.55, 0.08, 16), WHITE, 0, 4.9, 0.2, Math.PI / 2).add(cyl(0.34, 0.34, 0.1, 5), C, 0, 4.9, 0.22, Math.PI / 2);
    k.add(stick(V(0, 0.6, -0.1), V(0.1, 8.5, -0.1), 0.12, 6), WOOD).add(stick(V(-1.6, 1.35, 0), V(1.6, 1.5, 0), 0.1, 6), WOOD); k.add(box(0.5, 0.9, 0.4), WHITE, 0.6, 1.3, 1.3).add(ball(0.3, 7, 5), SKIN[v], 0.6, 2.05, 1.3).add(cone(0.5, 0.3, 9), 0xf0d890, 0.6, 2.35, 1.3);
    return k.build();
  });
}
export const KUYRUK = { hw: 2.93 };
export function kuyrukGeo() { // dev balina kuyruğu: yerel y 0 (su) → 8
  return once('kuyruk', () => { const k = new Kit(), C = 0x3a5a7a; k.add(cyl(0.6, 1.5, 5.4, 10), C, 0, 2.2, 0, 0, 0, 0, 1, 1, 0.7).add(ball(0.9, 9, 6), C, 0, 5, 0, 0, 0, 0, 1.1, 0.9, 0.6); for (const s of [-1, 1]) { k.add(ball(1, 12, 8), C, s * 1.4, 5.8, 0, 0, 0, s * 0.55, 1.75, 0.8, 0.26).add(ball(0.7, 10, 7), C, s * 2.4, 6.7, 0, 0, 0, s * 0.95, 1.1, 0.5, 0.2).add(ball(0.8, 10, 7), 0xdcecf4, s * 1.5, 5.7, 0.14, 0, 0, s * 0.55, 1.3, 0.5, 0.2); } for (let i = 0; i < 8; i++) k.add(ball(0.6, 6, 5), 0xf4feff, Math.cos(i * 0.785) * 1.7, 0.2, Math.sin(i * 0.785) * 1.2, 0, 0, 0, 1.2, 0.6, 1); return k.build(); });
}
export function balinaGeo() { // sıçrayan balina (süs; hep yukarıda): başı −x
  return once('balina', () => { const k = new Kit(), C = 0x3a5a7a, W = 0xe4f0f6; k.add(ball(3, 16, 12), C, 0, 0, 0, 0, 0, 0, 2.5, 0.95, 1).add(ball(2.7, 14, 10), W, -1.2, -0.75, 0, 0, 0, 0, 2.2, 0.8, 0.95).add(ball(1.4, 10, 8), C, 6.6, 0.6, 0, 0, 0, 0.2, 2.0, 0.7, 0.7); for (let i = -3; i < 4; i++) k.add(box(8, 0.1, 0.14), 0xa8bccc, -3, -2.5 + Math.abs(i) * 0.16, i * 0.55); for (const s of [-1, 1]) k.add(ball(1, 10, 7), C, 9.6, 1.5, s * 1.5, 0, s * 0.5, 0.3, 1.0, 0.2, 1.8).add(ball(1, 10, 7), C, -1.6, -1.4, s * 3.4, s * 0.5, s * -0.3, 0, 0.9, 0.22, 2.2).add(ball(0.32, 8, 6), WHITE, -5.4, 0.3, s * 2.0).add(ball(0.18, 6, 5), DARK, -5.6, 0.3, s * 2.22); k.add(cone(0.7, 1.4, 5), C, 3, 2.9, 0, 0, 0, -0.5); return k.build(); });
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
const iguJobs = () => [
  steps(() => selaleGeo(160)), ...R4.map(v => () => selaleDuvarGeo(v)), () => gokKemerGeo(), () => selaleGateGeo(), () => kemerGeo(), () => suGeo(), ...R3.map(v => () => kayaGeo(v)), ...R3.map(v => () => botGeo(v)),
  steps(() => bahceGeo(160)), ...R4.map(v => () => cicekDuvarGeo(v)), () => seraGeo(), () => bahceGateGeo(), ...R3.map(v => () => kelebekGeo(v)), ...R3.map(v => () => kelebekGeo(v, true)), ...R3.map(v => () => cicekDirekGeo(v)), ...R3.map(v => () => ugurGeo(v)),
  () => gokYolGeo(), ...R3.map(v => () => bulutGeo(v)), () => tavanBulutGeo(), () => tavanBulutGeo(true), () => simsekGeo(0), () => simsekGeo(1),
];
const salJobs = () => [
  () => yokusGeo(160), ...R4.map(v => () => evGeo(v)), () => kurdeleGeo(0), () => kurdeleGeo(1), () => pelGateGeo(), ...R3.map(v => () => capoeiraGeo(v)), () => halkaGeo(), ...R3.map(v => () => kokoGeo(v)), ...R3.map(v => () => tezgahGeo(v)),
  () => rihtimGeo(160), ...R4.map(v => () => limanEvGeo(v)), () => asnGateGeo(), () => rayGeo(), ...R3.map(v => () => kabinGeo(v)), ...R3.map(v => () => fenerDirekGeo(v)), ...R3.map(v => () => kakaoGeo(v)),
  ...R4.map(v => () => salGeo(v)), () => kuyrukGeo(), () => balinaGeo(),
];
const JOBS = { salvador: salJobs, rio: rioJobs, manaus: manausJobs, iguacu: iguJobs };
export const brazilJobs = (id) => (JOBS[id] || rioJobs)();
export const brazilWarm = (vcMat, id) => brazilJobs(id).map(j => new THREE.Mesh(j(), vcMat));
