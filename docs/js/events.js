import * as THREE from 'three';
import { Kit, vcMat } from './util.js';

// ---------------- Yolculuk olayları (Japonya dışı ülkeler): her uzun bölgede bir olay ----------------
// Hepsi önbellekli. Yerel y=0 zemin (yuvarlananlarda merkez). Ölçüler main.js'teki engel kutularıyla eşleşir: buradan değiştirince orayı da düzelt.
const cache = new Map();
const once = (key, build) => { if (!cache.has(key)) cache.set(key, build()); return cache.get(key); };
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), C = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), S = (r, w = 10, h = 8) => new THREE.SphereGeometry(r, w, h);
const IC = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
const SKIN = 0xf0c8a4, GOLD = 0xf2c23a, IRON = 0x34363c;

// ── inenler: yukarıdan şeride iner. Orijin dip ortası, boy ~1.9, en ≤ 1.9 ──
export const LANDER = { hw: 0.95, h: 1.9 };
const landers = {
  cocuk: () => new Kit().add(S(0.72), 0x2a7ad8, 0, 0.75, 0).add(S(0.42), SKIN, 0, 1.5, -0.15).add(S(0.44, 10, 5), 0x3a2418, 0, 1.62, -0.1, -0.4, 0, 0, 1, 0.6, 1) // top gibi kıvrılmış çocuk, saç
    .add(C(0.16, 0.16, 1.0, 6), SKIN, -0.6, 0.85, -0.2, 0.6, 0, 0.4).add(C(0.16, 0.16, 1.0, 6), SKIN, 0.6, 0.85, -0.2, 0.6, 0, -0.4).add(S(0.22, 6, 4), SKIN, 0, 0.3, -0.62),
  kaya: () => new Kit().add(IC(0.95, 1), (f) => (f % 5 === 0 ? 0x8a7a68 : f % 3 === 0 ? 0xa09080 : 0x968672), 0, 0.95, 0, 0.3, 0.5, 0, 1, 0.92, 1).add(IC(0.4, 0), 0x6a8a3a, 0.4, 1.7, 0.2),
  tas: () => new Kit().add(B(1.8, 1.7, 1.8), 0xd8b47a, 0, 0.85, 0).add(B(1.82, 0.22, 1.82), 0x2a6ab0, 0, 1.25, 0).add(B(1.82, 0.16, 1.82), 0xb83a2a, 0, 0.55, 0).add(B(0.3, 0.3, 1.84), 0x2a2a2a, -0.4, 0.9, 0).add(B(0.3, 0.3, 1.84), 0x2a2a2a, 0.4, 0.9, 0),
  avize: () => {
    const k = new Kit().add(new THREE.TorusGeometry(0.82, 0.08, 6, 16), GOLD, 0, 0.7, 0, Math.PI / 2).add(new THREE.ConeGeometry(0.5, 1.2, 8), 0xdff4ff, 0, 0.6, 0, Math.PI).add(S(0.25, 8, 6), GOLD, 0, 1.35, 0)
      .add(C(0.05, 0.05, 7, 4), 0x8a7a50, 0, 4.9, 0); // zincir
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = Math.cos(a) * 0.82, z = Math.sin(a) * 0.82; k.add(C(0.07, 0.07, 0.4, 5), 0xfff4dc, x, 0.95, z).add(new THREE.ConeGeometry(0.08, 0.2, 5), 0xffc04a, x, 1.25, z).add(new THREE.ConeGeometry(0.12, 0.35, 4), 0xbfe8ff, x, 0.45, z, Math.PI); }
    return k;
  },
  kiris: () => new Kit().add(B(1.9, 0.18, 0.7), 0xe87a1a, 0, 1.0, 0).add(B(1.9, 0.18, 0.7), 0xe87a1a, 0, 0.3, 0).add(B(1.9, 0.6, 0.16), 0xd0661a, 0, 0.65, 0)
    .add(C(0.03, 0.03, 2.6, 4), 0x2a2a2a, -0.7, 2.2, 0, 0, 0, -0.35).add(C(0.03, 0.03, 2.6, 4), 0x2a2a2a, 0.7, 2.2, 0, 0, 0, 0.35).add(B(0.3, 0.3, 0.3), 0xf2c23a, 0, 3.4, 0).add(C(0.04, 0.04, 6, 4), 0x2a2a2a, 0, 6.5, 0),
  volkan: () => new Kit().add(IC(0.92, 1), (f) => (f % 4 === 0 ? 0xff6a1a : f % 7 === 0 ? 0xffb02a : 0x2a2220), 0, 0.92, 0, 0.4, 0.2, 0.3),
  at: () => new Kit().add(C(0.8, 0.9, 0.35, 14), 0x2a2420, 0, 0.18, 0).add(C(0.55, 0.7, 0.5, 14), 0x2a2420, 0, 0.55, 0).add(B(0.7, 0.9, 0.9), 0x2a2420, 0, 1.15, 0.1, -0.3)
    .add(B(0.6, 0.45, 1.1), 0x2a2420, 0, 1.6, -0.25, 0.5).add(new THREE.ConeGeometry(0.14, 0.35, 4), 0x2a2420, 0.18, 1.95, 0.15).add(new THREE.ConeGeometry(0.14, 0.35, 4), 0x2a2420, -0.18, 1.95, 0.15)
    .add(S(0.08, 6, 4), 0xf4efe2, 0.31, 1.7, -0.3).add(S(0.08, 6, 4), 0xf4efe2, -0.31, 1.7, -0.3),
  domates: () => new Kit().add(S(0.92, 14, 10), (f) => (f % 6 === 0 ? 0xf04a3a : 0xd8261a), 0, 0.85, 0, 0, 0, 0, 1, 0.85, 1).add(C(0.06, 0.06, 0.3, 5), 0x3a8a2a, 0, 1.68, 0)
    .add(B(0.9, 0.05, 0.18), 0x4aa83a, 0, 1.6, 0, 0, 0.3).add(B(0.9, 0.05, 0.18), 0x4aa83a, 0, 1.6, 0, 0, 1.35).add(B(0.9, 0.05, 0.18), 0x4aa83a, 0, 1.6, 0, 0, 2.4),
};
export const landerGeo = (n) => once('L' + n, () => landers[n]().build());

// ── yuvarlananlar: karşıdan yuvarlanır. Orijin merkez, yarıçap ROLL.r, dönme ekseni x ──
export const ROLL = { r: 2.2 };
const rollers = {
  peynir: () => new Kit().add(C(2.2, 2.2, 1.5, 18), (f) => (f % 9 === 0 ? 0xe8b84a : 0xf4d45a), 0, 0, 0, 0, 0, Math.PI / 2).add(C(2.22, 2.22, 0.3, 18), 0xc8302a, 0, 0, 0, 0, 0, Math.PI / 2)
    .add(C(0.3, 0.3, 1.52, 8), 0xe8a83a, 0, 1.1, 0.6, 0, 0, Math.PI / 2).add(C(0.25, 0.25, 1.52, 8), 0xe8a83a, 0, -0.8, -1.1, 0, 0, Math.PI / 2),
  top: () => new Kit().add(IC(2.2, 1), (f) => (f % 4 === 0 ? 0x1a1a1a : 0xf8f8f8)),
  teker: () => {
    const k = new Kit().add(new THREE.TorusGeometry(1.85, 0.4, 8, 24), 0x1a1a1a, 0, 0, 0, 0, Math.PI / 2).add(new THREE.TorusGeometry(1.45, 0.12, 4, 24), 0xc8ccd4, 0, 0, 0, 0, Math.PI / 2)
      .add(C(0.35, 0.35, 0.9, 10), 0xd8352a, 0, 0, 0, 0, 0, Math.PI / 2); // kalın lastik: karşıdan gelirken yandan değil önden görünür
    for (let i = 0; i < 8; i++) k.add(B(0.08, 2.9, 0.08), 0xd8dce4, 0, 0, 0, i * Math.PI / 8);
    return k;
  },
};
export const rollerGeo = (n) => once('R' + n, () => rollers[n]().build());

// ── karşıdan gelen araçlar: orijin taban ortası, en VEH.w, boy VEH[n].len, burun +z (martıya bakar) ──
export const VEH = { w: 2.6, tram: { len: 6.4 }, metro: { len: 9 } };
const vehicles = {
  tram: () => new Kit().add(B(2.5, 1.4, 6.4), 0xa8322a, 0, 0.9, 0).add(B(2.5, 0.3, 6.4), 0xf2c23a, 0, 1.75, 0).add(B(2.6, 0.25, 6.8), 0x5a3a24, 0, 3.75, 0)
    .add(B(2.4, 1.7, 3.2), 0xe8dcc0, 0, 2.75, 0).add(B(2.42, 1.1, 2.6), 0x3a5a7a, 0, 2.85, 0).add(C(0.06, 0.06, 1.8, 4), 0x2a2a2a, -1.25, 2.75, 3.0).add(C(0.06, 0.06, 1.8, 4), 0x2a2a2a, 1.25, 2.75, 3.0)
    .add(C(0.06, 0.06, 1.8, 4), 0x2a2a2a, -1.25, 2.75, -3.0).add(C(0.06, 0.06, 1.8, 4), 0x2a2a2a, 1.25, 2.75, -3.0).add(S(0.22, 8, 6), 0xfff0b0, 0, 1.4, 3.25)
    .add(B(0.8, 0.5, 0.1), 0xf4efe2, 0, 3.4, 3.25).add(C(0.3, 0.3, 0.2, 8), IRON, -0.9, 0.2, 2.2, 0, 0, Math.PI / 2).add(C(0.3, 0.3, 0.2, 8), IRON, 0.9, 0.2, -2.2, 0, 0, Math.PI / 2)
    .add(C(0.04, 0.04, 2.0, 4), 0x2a2a2a, 0, 4.8, 0, 0.35),
  metro: () => new Kit().add(B(2.6, 2.4, 9), 0xe8e8ec, 0, 1.7, 0).add(B(2.62, 0.8, 9), 0xd8261a, 0, 0.6, 0).add(B(2.62, 0.25, 9), 0x2a4aa8, 0, 3.0, 0).add(C(1.3, 1.3, 9, 14, 1), 0xe8e8ec, 0, 3.1, 0, Math.PI / 2, 0, 0, 1, 1, 0.5)
    .add(B(2.64, 1.0, 1.2), 0x2a3a4a, 0, 2.2, -2.4).add(B(2.64, 1.0, 1.2), 0x2a3a4a, 0, 2.2, 0.6).add(B(2.0, 1.1, 0.12), 0x2a3a4a, 0, 2.4, 4.52).add(B(2.0, 0.5, 0.12), 0xd8261a, 0, 0.9, 4.52)
    .add(S(0.18, 8, 6), 0xfff4c0, -0.8, 1.2, 4.55).add(S(0.18, 8, 6), 0xfff4c0, 0.8, 1.2, 4.55).add(C(0.5, 0.5, 0.06, 14), 0xd8261a, 0, 3.4, 4.5, Math.PI / 2).add(B(1.2, 0.18, 0.08), 0x2a4aa8, 0, 3.4, 4.55),
};
export const vehicleGeo = (n) => once('V' + n, () => vehicles[n]().build());

// ── yarıyı kapatanlar: orijin zemin ortası, x ±2.4; düşenler (kepenk, kilim, parmaklık) 8 boyunda, sürü martı boyunda ──
export const HALF = { hw: 2.4, h: 8 };
const halves = {
  kepenk: () => {
    const k = new Kit().add(B(5.2, 0.9, 1.0), 0x5a5c64, 0, 7.6, 0);
    for (let i = 0; i < 14; i++) k.add(B(4.8, 0.5, 0.16), i % 2 ? 0x9a9ca4 : 0x84868e, 0, 0.3 + i * 0.52, 0);
    return k.add(B(0.6, 0.12, 0.2), 0x2a2a2a, 0, 0.6, 0.1).add(B(4.4, 0.7, 0.18), 0x2a6ab0, 0, 5.4, 0.05).add(B(3.6, 0.2, 0.2), 0xf4efe2, 0, 5.4, 0.1);
  },
  kilim: () => {
    const k = new Kit().add(C(0.1, 0.1, 5.4, 6), 0x6a4a2a, 0, 7.8, 0, 0, 0, Math.PI / 2).add(C(0.03, 0.03, 1.2, 4), 0x2a2a2a, -2.3, 8.4, 0).add(C(0.03, 0.03, 1.2, 4), 0x2a2a2a, 2.3, 8.4, 0);
    const cols = [0xc8302a, 0xf2c23a, 0x2a6ab0, 0xf4efe2, 0x2a8a5a, 0xc8302a, 0xe87a1a, 0x2a6ab0, 0xf2c23a, 0xc8302a];
    cols.forEach((c, i) => k.add(B(4.8, 0.6, 0.12), c, 0, 7.4 - i * 0.6, 0));
    for (let i = 0; i < 5; i++) k.add(B(0.5, 0.5, 0.14), 0x1a1a1a, -1.9 + i * 0.95, 4.4, 0, 0, 0, Math.PI / 4);
    for (let i = 0; i < 12; i++) k.add(B(0.06, 0.4, 0.06), 0xf4efe2, -2.2 + i * 0.4, 1.3, 0);
    return k;
  },
  parmaklik: () => {
    const k = new Kit().add(B(5.4, 0.8, 1.2), 0x7a7268, 0, 8.2, 0);
    for (let i = 0; i < 7; i++) { const x = -2.1 + i * 0.7; k.add(B(0.18, 7.6, 0.18), IRON, x, 4.2, 0).add(new THREE.ConeGeometry(0.14, 0.5, 4), IRON, x, 0.2, 0, Math.PI); }
    for (let j = 0; j < 6; j++) k.add(B(4.8, 0.16, 0.2), IRON, 0, 1.3 + j * 1.2, 0);
    return k;
  },
  kelebek: () => { // sürü: martı boyunda (FLY_Y - zemin ≈ 4.35) bir bulut
    const k = new Kit(), cols = [0x2a8af0, 0xf2a01a, 0xf04aa8, 0xffe03a, 0x8a3af0, 0x3ad0a0];
    for (let i = 0; i < 14; i++) { // kanatlar martıya dönük (arkadan da seçilsin)
      const x = -1.9 + ((i * 5) % 14) / 13 * 3.8, y = 2.9 + ((i * 3) % 7) / 6 * 3.0, z = ((i * 3) % 5 - 2) * 0.4, c = cols[i % 6], a = ((i % 5) - 2) * 0.25;
      k.add(B(0.85, 0.75, 0.04), c, x - 0.42, y + 0.1, z, 0, a, 0.35).add(B(0.85, 0.75, 0.04), c, x + 0.42, y + 0.1, z, 0, a, -0.35)
        .add(B(0.5, 0.45, 0.05), cols[(i + 3) % 6], x - 0.3, y - 0.45, z, 0, a, -0.3).add(B(0.5, 0.45, 0.05), cols[(i + 3) % 6], x + 0.3, y - 0.45, z, 0, a, 0.3).add(B(0.1, 0.8, 0.1), 0x1a1a1a, x, y, z);
    }
    return k;
  },
};
export const halfGeo = (n) => once('H' + n, () => halves[n]().build());

// ── devrilenler: orijin dip ortası, eksen +y, boy TOPPLE.len, yarıçap TOPPLE.r (yatınca martı boyunu aşar) ──
export const TOPPLE = { len: 6, r: 2.3 };
const topples = {
  sutun: () => {
    const k = new Kit().add(B(4.4, 0.5, 4.4), 0xd8d0c0, 0, 0.25, 0).add(C(1.9, 1.9, 4.8, 16), (f) => (f % 2 ? 0xe8e2d4 : 0xd4ccbc), 0, 2.9, 0).add(B(4.6, 0.6, 4.6), 0xd8d0c0, 0, 5.6, 0);
    return k.add(C(2.1, 1.9, 0.3, 16), 0xc8c0b0, 0, 5.15, 0);
  },
  kitap: () => {
    const k = new Kit(), cols = [0x8a2a2a, 0x2a4a8a, 0x2a6a3a, 0x8a6a2a, 0x5a2a6a, 0x2a2a2a];
    for (let i = 0; i < 6; i++) k.add(B(4.2 - (i % 3) * 0.3, 0.95, 3.4), cols[i], (i % 2 - 0.5) * 0.3, 0.5 + i * 1.0, 0, 0, (i % 3 - 1) * 0.12).add(B(4.0 - (i % 3) * 0.3, 0.8, 3.42), 0xf4ead4, (i % 2 - 0.5) * 0.3 + 0.08, 0.5 + i * 1.0, 0, 0, (i % 3 - 1) * 0.12);
    return k;
  },
  kova: () => {
    const k = new Kit(), cols = [0xf04a8a, 0x2ab0e8, 0xf2c23a];
    for (let i = 0; i < 3; i++) k.add(C(2.2, 1.9, 1.9, 14), cols[i], 0, 1.0 + i * 2.0, 0).add(C(2.25, 2.25, 0.2, 14), 0xc8ccd4, 0, 1.9 + i * 2.0, 0).add(B(0.3, 1.1, 0.2), cols[(i + 1) % 3], 1.6, 1.4 + i * 2.0, 1.2, 0, 0.6);
    return k;
  },
  tiki: () => new Kit().add(C(1.8, 2.0, 5.2, 10), 0x7a5230, 0, 2.6, 0).add(B(2.6, 0.7, 0.4), 0xf4efe2, 0, 4.3, -1.75).add(B(0.7, 0.7, 0.3), 0x1a1a1a, -0.7, 4.3, -1.92).add(B(0.7, 0.7, 0.3), 0x1a1a1a, 0.7, 4.3, -1.92)
    .add(B(2.2, 0.6, 0.4), 0xc8302a, 0, 2.8, -1.75).add(B(1.6, 0.2, 0.45), 0xf4efe2, 0, 2.8, -1.8).add(C(2.2, 1.9, 0.6, 10), 0x5a3a20, 0, 5.4, 0).add(new THREE.ConeGeometry(1.0, 1.4, 8), 0xff8a1a, 0, 6.1, 0),
  sovale: () => new Kit().add(B(0.3, 6, 0.3), 0x8a5a30, -1.6, 3, 0, 0, 0, -0.12).add(B(0.3, 6, 0.3), 0x8a5a30, 1.6, 3, 0, 0, 0, 0.12).add(B(0.3, 5.6, 0.3), 0x8a5a30, 0, 2.8, 1.4, 0.25)
    .add(B(4.6, 3.6, 0.2), 0xf8f4e8, 0, 3.8, -0.25).add(B(4.2, 0.8, 0.22), 0x6ab0e8, 0, 4.8, -0.26).add(B(1.6, 1.6, 0.22), 0xf2c23a, -1.0, 3.6, -0.27).add(B(2.0, 1.0, 0.22), 0x3a8a4a, 1.0, 2.8, -0.27).add(B(4.6, 0.3, 0.5), 0x8a5a30, 0, 1.9, 0),
  agac: () => new Kit().add(C(0.4, 0.5, 1.0, 8), 0x5a3a20, 0, 0.5, 0).add(new THREE.ConeGeometry(2.3, 2.6, 12), 0x1e6a3a, 0, 2.2, 0).add(new THREE.ConeGeometry(1.8, 2.2, 12), 0x24784a, 0, 3.6, 0)
    .add(new THREE.ConeGeometry(1.2, 1.8, 12), 0x2a8a52, 0, 4.9, 0).add(new THREE.OctahedronGeometry(0.4), 0xffd23a, 0, 6.0, 0)
    .add(S(0.22, 6, 4), 0xd8261a, 1.4, 1.8, 0.9).add(S(0.22, 6, 4), 0xf2c23a, -1.2, 2.3, 1.1).add(S(0.22, 6, 4), 0x2a6ae8, 0.6, 3.4, -1.2).add(S(0.22, 6, 4), 0xd8261a, -0.9, 4.2, -0.6).add(S(0.22, 6, 4), 0xf2c23a, 0.5, 4.8, 0.7),
};
export const toppleGeo = (n) => once('T' + n, () => topples[n]().build());

// ── fışkıranlar: sütun (1 birim boy, y ölçeğiyle uzar) + zeminde ipucu halkası; yükselenler (aslan, timsah) POP_H boyunda yerden çıkar ──
export const SPOUT = { r: 0.85 }, POP = { r: 0.95, h: 6.4 };
const spouts = {
  kum: 0xe0c080, su: 0x8ad0f0, mozaik: 0x8ad0f0,
};
const rings = {
  kum: () => new Kit().add(C(1.4, 1.7, 0.3, 12), (f) => (f % 3 ? 0xd8b878 : 0xc8a868), 0, 0.15, 0).add(C(0.6, 0.9, 0.32, 10), 0x8a6a3a, 0, 0.16, 0),
  su: () => new Kit().add(new THREE.TorusGeometry(1.15, 0.18, 4, 12), 0xf4fbff, 0, 0.05, 0, Math.PI / 2).add(C(0.85, 0.85, 0.06, 9), 0xc4ecfa, 0, 0.02, 0),
  mozaik: () => { const k = new Kit(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.add(B(0.5, 0.4, 0.5), [0x2a8af0, 0xf2c23a, 0xd8352a, 0x3ab06a][i % 4], Math.cos(a) * 1.3, 0.2, Math.sin(a) * 1.3, 0, -a); } return k.add(C(1.0, 1.0, 0.1, 12), 0x8ad0f0, 0, 0.3, 0); },
  kapak: () => new Kit().add(B(2.4, 0.1, 2.4), 0x2a2420, 0, 0.05, 0).add(B(2.6, 0.12, 0.2), 0x5a4a3a, 0, 0.06, 1.2).add(B(2.6, 0.12, 0.2), 0x5a4a3a, 0, 0.06, -1.2),
  dalga: () => new Kit().add(new THREE.TorusGeometry(1.2, 0.14, 4, 12), 0x8a9a5a, 0, 0.05, 0, Math.PI / 2).add(C(0.95, 0.95, 0.05, 10), 0x4a5a3a, 0, 0.02, 0),
};
export const spoutGeo = (n) => once('S' + n, () => new Kit().add(C(SPOUT.r * 0.8, SPOUT.r, 1, 9, 1, true), spouts[n], 0, 0.5, 0).add(C(0.01, SPOUT.r * 0.8, 0.08, 9), n === 'kum' ? 0xf4e0b0 : 0xf4fbff, 0, 1.04, 0).build());
export const ringGeo = (n) => once('G' + n, () => rings[n]().build());
const pops = {
  aslan: () => new Kit().add(B(1.8, 4.4, 1.8), 0xc8bca8, 0, 2.2, 0).add(B(2.0, 0.3, 2.0), 0xb8ac98, 0, 4.5, 0).add(B(1.0, 0.9, 1.7), 0xd8a84a, 0, 5.1, 0.1).add(S(0.7, 10, 8), 0xa8682a, 0, 5.7, -0.55)
    .add(S(0.42, 8, 6), 0xd8a84a, 0, 5.7, -0.95).add(B(0.24, 0.6, 0.24), 0xd8a84a, -0.3, 4.9, -0.6).add(B(0.24, 0.6, 0.24), 0xd8a84a, 0.3, 4.9, -0.6).add(S(0.07, 5, 4), 0x1a1a1a, -0.16, 5.85, -1.3).add(S(0.07, 5, 4), 0x1a1a1a, 0.16, 5.85, -1.3),
  timsah: () => {
    const k = new Kit().add(C(0.95, 1.05, 3.0, 10), 0x4a6a2a, 0, 1.5, 0).add(B(1.4, 3.4, 0.5), 0x5a7a32, 0, 4.4, 0.5, -0.3).add(B(1.4, 3.4, 0.5), 0x5a7a32, 0, 4.4, -0.5, 0.3)
      .add(S(0.2, 6, 4), 0xf2e04a, -0.45, 3.2, -0.75).add(S(0.2, 6, 4), 0xf2e04a, 0.45, 3.2, -0.75).add(B(1.2, 3.0, 0.3), 0xc84a3a, 0, 4.2, 0, 0, 0, 0);
    for (let i = 0; i < 5; i++) k.add(new THREE.ConeGeometry(0.1, 0.3, 4), 0xffffff, -0.5 + i * 0.25, 3.4 + i * 0.45, 0.32, -Math.PI / 2).add(new THREE.ConeGeometry(0.1, 0.3, 4), 0xffffff, -0.5 + i * 0.25, 3.4 + i * 0.45, -0.32, Math.PI / 2);
    return k;
  },
};
export const popGeo = (n) => once('P' + n, () => pops[n]().build());

// ── karanlıkta direkler: orijin zemin, boy 8, yarıçap DARKP.r; lamba ayrı (parlak malzeme, main.js) ──
export const DARKP = { r: 0.9 };
const posts = {
  mercan: () => new Kit().add(C(0.8, 1.0, 8, 8), (f) => (f % 3 ? 0x3a4a5a : 0x2a3a4a), 0, 4, 0).add(IC(0.5, 0), 0xd84a8a, 0.6, 2.4, 0.4).add(IC(0.4, 0), 0xf28a3a, -0.6, 6.2, -0.3),
  agac: () => new Kit().add(C(0.85, 1.1, 8, 8), 0x4a3424, 0, 4, 0).add(C(0.07, 0.07, 6, 4), 0x3a7a2a, 0.75, 3.5, 0.3, 0, 0, 0.1).add(C(0.07, 0.07, 6, 4), 0x3a7a2a, -0.8, 4.5, -0.2, 0, 0, -0.08).add(IC(0.5, 0), 0x2a6a2a, 0.9, 6.5, 0),
  isik: () => new Kit().add(C(0.25, 0.3, 8, 8), IRON, 0, 4, 0).add(B(1.6, 2.4, 1.2), 0x1a1a1a, 0, 4.9, 0).add(B(1.8, 0.2, 1.4), 0xf2c23a, 0, 6.15, 0),
  projektor: () => new Kit().add(C(0.2, 0.2, 4.2, 6), IRON, 0, 2.1, 0).add(C(0.6, 0.6, 1.8, 10), 0x2a2a2e, 0, 4.9, 0, Math.PI / 2 - 0.3).add(B(1.8, 0.15, 0.15), IRON, 0, 0.1, 0).add(B(0.15, 0.15, 1.8), IRON, 0, 0.1, 0)
    .add(C(0.2, 0.2, 8, 6), IRON, 0, 4, 0.0).add(C(0.85, 0.85, 0.3, 6), 0x2a2a2e, 0, 7.6, 0),
  ladin: () => new Kit().add(C(0.75, 0.95, 8, 8), 0x4a3424, 0, 4, 0).add(new THREE.ConeGeometry(1.6, 2.2, 8), 0x1e4a2e, 0, 7.6, 0).add(B(0.5, 0.6, 0.5), 0x2a2a2a, 0, 4.6, -0.9),
};
export const postGeo = (n) => once('D' + n, () => posts[n]().build());

// ── kapı zinciri: iç açıklık ±GATE.in, direk yarıçapı GATE.r, boy GATE.h (orijin zemin) ──
export const GATE = { in: 1.6, r: 0.22, h: 6.6 };
const gates = {
  bayrak: () => { const k = gatePoles(0xf4efe2, 0xc8302a); for (let i = 0; i < 7; i++) k.add(new THREE.ConeGeometry(0.22, 0.6, 3), [0x2a8a3a, 0xf4efe2, 0xc8302a][i % 3], -1.5 + i * 0.5, GATE.h - 0.55, 0, Math.PI); return k.add(B(2 * GATE.in + 0.9, 0.12, 0.12), 0x2a2a2a, 0, GATE.h - 0.2, 0); },
  ag: () => { const k = gatePoles(0x8a5a30, 0x6a4424).add(B(2 * GATE.in + 0.9, 0.2, 0.2), 0x8a5a30, 0, GATE.h, 0); for (let i = 0; i < 6; i++) k.add(B(0.04, 1.2, 0.04), 0x2a2a2a, -1.4 + i * 0.56, GATE.h - 0.6, 0).add(S(0.13, 5, 4), 0x3a4a2a, -1.4 + i * 0.56, GATE.h - 1.25, 0); return k.add(B(2 * GATE.in, 0.04, 0.04), 0x2a2a2a, 0, GATE.h - 0.9, 0); },
  gunes: () => gatePoles(0xd8a84a, 0xc8983a).add(B(2 * GATE.in + 1.0, 0.4, 0.5), 0xd8a84a, 0, GATE.h, 0).add(C(0.8, 0.8, 0.2, 14), 0xffc83a, 0, GATE.h + 0.9, 0, Math.PI / 2).add(B(0.5, 0.5, 0.25), 0x2a6ab0, 0, GATE.h + 0.9, 0.08),
  samba: () => { const k = gatePoles(0xf04aa8, 0xf2c23a), cols = [0xf04aa8, 0xf2c23a, 0x2ab0e8, 0x3ad06a, 0xff6a2a]; for (let i = 0; i < 9; i++) { const a = Math.PI * i / 8, x = Math.cos(a) * (GATE.in + GATE.r), y = GATE.h - 0.4 + Math.sin(a) * 1.4; k.add(S(0.32, 6, 4), cols[i % 5], x, y, 0).add(new THREE.ConeGeometry(0.12, 0.8, 4), cols[(i + 2) % 5], x, y + 0.45, 0); } return k; },
  semsiye: () => { const k = gatePoles(0x2a2a2a, 0x1a1a1a); for (const s of [-1, 1]) k.add(new THREE.ConeGeometry(1.1, 0.6, 10), s > 0 ? 0xf04aa8 : 0x8a3af0, s * (GATE.in + GATE.r), GATE.h + 0.3, 0).add(S(0.08, 5, 4), 0xf2c23a, s * (GATE.in + GATE.r), GATE.h + 0.65, 0); return k.add(B(2 * GATE.in, 0.1, 0.1), 0xf2c23a, 0, GATE.h - 0.3, 0); },
  balya: () => { const k = new Kit(); for (const s of [-1, 1]) { const x = s * (GATE.in + GATE.r); for (let j = 0; j < 4; j++) k.add(B(0.44, 1.6, 0.9), j % 2 ? 0xe0c060 : 0xd4b450, x, 0.8 + j * 1.65, 0); } return k.add(B(2 * GATE.in + 1.0, 0.35, 0.3), 0x8a5ac8, 0, GATE.h, 0).add(B(0.6, 0.5, 0.32), 0x8a5ac8, 0, GATE.h - 0.4, 0); },
};
function gatePoles(c1, c2) { const k = new Kit(), x = GATE.in + GATE.r; for (const s of [-1, 1]) for (let j = 0; j < 6; j++) k.add(C(GATE.r, GATE.r, GATE.h / 6, 8), j % 2 ? c2 : c1, s * x, GATE.h / 12 + j * GATE.h / 6, 0); return k; }
export const gateGeo = (n) => once('K' + n, () => gates[n]().build());

// ── rüzgâr bölgesinin direkleri: orijin zemin, boy 6, yarıçap ~0.9 (main.js zPost POST_R'ye büyütür) ──
export const GUSTP = { r: 0.9, h: 6 };
const gposts = {
  limon: () => { const k = new Kit(); for (let j = 0; j < 5; j++) k.add(B(1.7, 1.1, 1.7), 0xb8884a, 0, 0.55 + j * 1.15, 0, 0, j * 0.2).add(S(0.3, 6, 4), 0xf4e04a, 0.3, 1.15 + j * 1.15, 0.3).add(S(0.3, 6, 4), 0xf4e04a, -0.35, 1.15 + j * 1.15, -0.2); return k; },
  kaya: () => new Kit().add(C(0.7, 1.0, 6, 7), (f) => (f % 3 ? 0xc8a070 : 0xb08a5a), 0, 3, 0).add(IC(0.7, 0), 0xc8a070, 0.2, 6.1, 0),
  yosun: () => new Kit().add(C(0.75, 1.0, 6, 7), (f) => (f % 3 ? 0x4a5a54 : 0x3a4a44), 0, 3, 0).add(C(0.8, 0.85, 1.6, 7), 0x3a7a3a, 0, 5.4, 0),
  duba: () => new Kit().add(C(0.6, 0.9, 6, 10), 0xe8501a, 0, 3, 0).add(C(0.92, 0.92, 0.5, 10), 0xf4efe2, 0, 2.2, 0).add(C(0.75, 0.75, 0.5, 10), 0xf4efe2, 0, 4.2, 0).add(S(0.35, 8, 6), 0xfff4a0, 0, 6.2, 0),
  kazik: () => new Kit().add(C(0.8, 0.9, 6, 8), 0x6a4a30, 0, 3, 0).add(C(0.86, 0.86, 1.2, 8), 0x2a5a3a, 0, 1.4, 0).add(C(0.82, 0.82, 0.3, 8), 0x8a6a4a, 0, 6.0, 0),
};
export const gustPostGeo = (n) => once('W' + n, () => gposts[n]().build());

// ülkeye göre önceden kurulacak olay maketleri (main.js preBuild / ısınma)
const BY = {
  it: [['L', 'cocuk'], ['L', 'kaya'], ['K', 'bayrak'], ['K', 'ag'], ['R', 'peynir'], ['W', 'limon'], ['T', 'sutun'], ['P', 'aslan'], ['G', 'kapak']],
  eg: [['T', 'kitap'], ['D', 'mercan'], ['H', 'kepenk'], ['W', 'kaya'], ['S', 'kum'], ['G', 'kum'], ['L', 'tas'], ['K', 'gunes'], ['H', 'kilim']],
  br: [['K', 'samba'], ['R', 'top'], ['D', 'agac'], ['L', 'avize'], ['H', 'kelebek'], ['W', 'yosun'], ['T', 'kova'], ['S', 'su'], ['G', 'su']],
  us: [['D', 'isik'], ['L', 'kiris'], ['K', 'semsiye'], ['P', 'timsah'], ['G', 'dalga'], ['W', 'duba'], ['V', 'tram'], ['L', 'volkan'], ['T', 'tiki']],
  fr: [['T', 'sovale'], ['R', 'teker'], ['W', 'kazik'], ['H', 'parmaklik'], ['K', 'balya'], ['D', 'projektor']],
  gb: [['L', 'at'], ['V', 'metro']],
  es: [['S', 'mozaik'], ['G', 'mozaik'], ['L', 'domates']],
  de: [['T', 'agac'], ['D', 'ladin']],
};
const MAKE = { L: landerGeo, R: rollerGeo, V: vehicleGeo, H: halfGeo, T: toppleGeo, S: spoutGeo, G: ringGeo, P: popGeo, D: postGeo, K: gateGeo, W: gustPostGeo };
export const eventJobs = (country) => (BY[country] || []).map(([t, n]) => () => MAKE[t](n));
export const eventWarm = (mat, country) => (BY[country] || []).map(([t, n]) => new THREE.Mesh(MAKE[t](n), mat || vcMat));
