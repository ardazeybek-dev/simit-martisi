import * as THREE from 'three';
import { Kit, onceSteps, steps } from './util.js';
import { stick } from './models.js';

// ---------------- Amerika modelleri (uzun yolculuklar ve kısa parçalar) ----------------
// brazil.js ile aynı kurallar: hepsi önbellekli, rastgelelik çeşidin kendi tohumundan, malzeme vcMat.
// Yönler: araçların burnu -z'de, yerel y=0 zemin. Uzun parçalar z=0'dan -len'e uzanır.
// Şeridi kesen her şey ya yerel 8,4'ün altında ya 12,5'in üstünde: kamera aradan geçer.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rng = (seed) => { let s = (seed * 2654435761 + 1013904223) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const cache = new Map();
const slow = (key, build) => onceSteps(cache, key, build); // uzun maket: boşta adım adım kurulur (util.js)
const once = (key, build) => { if (!cache.has(key)) cache.set(key, build()); return cache.get(key); };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), tor = (r, q, a = 6, b = 14, arc) => new THREE.TorusGeometry(r, q, a, b, arc);

const RED = 0xe2453a, TAXI = 0xffc21e, BLUE = 0x2a66d0, TEAL = 0x18b0b0, PINK = 0xf0509a, GRN = 0x2f9a56, ORG = 0xff8a2a, PUR = 0x7a48c8, WHITE = 0xfbf6ea, DARK = 0x24262e, STEEL = 0x8a94a4, GLASS = 0x9ad0ec, BRICK = 0xb4583e, SUS = 0xfff2c8, BAGEL = 0xc8793a;
const NEON = [PINK, TEAL, TAXI, BLUE, RED, GRN, PUR, ORG];

// ---------------- New York: ışıklı cadde ----------------
export const CAD_HW = 6.6, CAD_W = 16;
export function caddeGeo(len = 160) { // asfalt, sarı orta çizgi, yaya geçitleri, kaldırım
  len = Math.round(len);
  return once('cadde' + len, () => {
    const k = new Kit(), zc = -len / 2;
    k.add(box(13.2, 0.1, len), 0x4a4e5c, 0, -0.05, zc);
    for (const s of [-1, 1]) { k.add(box(0.16, 0.03, len), TAXI, s * 0.18, 0.015, zc).add(box(1.4, 0.34, len), 0xb8bcc6, s * 6.4, 0.1, zc).add(box(0.2, 0.36, len), 0xe6e8ee, s * 5.66, 0.1, zc); for (let z = -4; z > -len; z -= 8) k.add(box(0.2, 0.03, 3.6), WHITE, s * 1.9, 0.015, z); }
    for (let z = -20; z > -len; z -= 40) { for (let i = 0; i < 9; i++) k.add(box(0.66, 0.035, 3.2), WHITE, -4.6 + i * 1.15, 0.02, z); k.add(cyl(0.55, 0.55, 0.03, 12), 0x333844, 2.6, 0.02, z - 9); }
    return k.build();
  });
}
export function panoGeo(v = 0) { // cadde kenarı: gökdelen dibi, üst üste ışıklı panolar (ön yüzü +x)
  return once('pano' + v, () => {
    const k = new Kit(), r = rng(v * 23 + 5), W = CAD_W, B = [0x6a7086, 0x8a5a4a, 0x56688a, 0x7a7466][v % 4], H = [30, 24, 34, 27][v % 4];
    k.add(box(8, H, W - 0.3), B, -5, H / 2, 0); for (let y = 15; y < H - 1; y += 2.6) for (let i = 0; i < 6; i++) k.add(box(0.1, 1.5, 1.5), r() < 0.55 ? 0xffe6a0 : 0x3a4a66, -0.96, y, -6.3 + i * 2.5);
    k.add(box(0.5, 3.4, W - 0.8), 0x2a2e3c, -0.9, 1.7, 0); for (let i = 0; i < 4; i++) k.add(box(0.1, 2.3, 3), [0xffe6a0, GLASS, 0xffd0a0][(i + v) % 3], -0.6, 1.6, -5.7 + i * 3.8).add(box(0.1, 0.16, 3.2), DARK, -0.58, 2.8, -5.7 + i * 3.8);
    for (let i = 0; i < 10; i++) k.add(cone(0.8, 1.4, 4), i % 2 ? WHITE : NEON[v % 8], -0.2, 3.7, -7.2 + i * 1.6, 0, 0, -0.5, 0.5, 1, 1); // tente
    const P = (x, y, z, h, w, c, c2) => k.add(box(0.5, h + 0.5, w + 0.5), DARK, x, y, z).add(box(0.2, h, w), c, x + 0.24, y, z).add(box(0.1, h * 0.2, w * 0.86), c2, x + 0.36, y - h * 0.32, z);
    P(-0.5, 8.2, -3.6, 6.4, 7, NEON[(v * 3) % 8], WHITE); P(-0.5, 7.4, 4.2, 4.6, 6.4, NEON[(v * 3 + 2) % 8], TAXI); P(-0.5, 12.6, 4.2, 3.6, 6.4, NEON[(v * 3 + 5) % 8], WHITE); P(-0.5, 13.6, -3.6, 3, 7, NEON[(v * 3 + 4) % 8], TAXI);
    // panoların resimleri: dev simit, yıldız, martı, kalp
    if (v % 2 === 0) { k.add(tor(1.5, 0.6, 6, 16), BAGEL, 0, 8.9, -3.6, 0, Math.PI / 2); for (let i = 0; i < 8; i++) k.add(box(0.12, 0.14, 0.26), SUS, 0.52, 8.9 + Math.sin(i * 0.785) * 1.5, -3.6 + Math.cos(i * 0.785) * 1.5, i); }
    else for (const s of [-1, 1]) k.add(box(0.2, 0.5, 2.2), WHITE, 0, 9.3, -3.6 + s * 1.1, s * 0.4).add(ball(0.5, 7, 5), WHITE, 0, 8.9, -3.6);
    k.add(v % 2 ? tor(0.9, 0.34, 6, 14) : cone(1.2, 2, 5), v % 2 ? TAXI : WHITE, 0, 7.8, 4.2, 0, Math.PI / 2, 0, v % 2 ? 1 : 1, 1, v % 2 ? 1 : 0.2);
    for (let i = 0; i < 9; i++) k.add(ball(0.2, 5, 4), i % 2 ? 0xfff6c0 : TAXI, -0.2, 4.9, -7 + i * 0.87).add(ball(0.2, 5, 4), i % 2 ? TAXI : 0xfff6c0, -0.2, 10.2, 1.2 + i * 0.75);
    k.add(cyl(0.12, 0.16, 5, 6), 0x2f4a40, 1.3, 2.5, 7.4).add(ball(0.42, 8, 6), 0xfff2b8, 1.3, 5.2, 7.4).add(cyl(0.3, 0.36, 1, 8), RED, 1.3, 0.6, 2.2).add(ball(0.3, 7, 5), RED, 1.3, 1.15, 2.2).add(box(0.8, 0.24, 0.24), RED, 1.3, 0.8, 2.2); // sokak lambası, yangın musluğu
    return k.build();
  });
}
export function trafikGeo(v = 0) { // caddenin üstünde trafik ışıklı tel (kameranın üstünde)
  return once('trafik' + v, () => {
    const k = new Kit(); k.add(box(22, 0.1, 0.1), DARK, 0, 17.4, 0);
    for (const x of [-6, -2, 2, 6]) { k.add(box(1.1, 3, 0.9), TAXI, x, 15.6, 0).add(box(0.12, 0.8, 0.12), DARK, x, 17.2, 0); for (let i = 0; i < 3; i++) k.add(ball(0.36, 8, 6), [i === 0 ? 0xff3a30 : 0x6a2420, i === 1 ? 0xffc830 : 0x6a5420, i === 2 ? 0x4aff70 : 0x1e5a30][i], x, 16.5 - i * 0.92, 0.42, 0, 0, 0, 1, 1, 0.4); }
    k.add(box(3.4, 0.9, 0.16), v ? BLUE : GRN, 0, 18.2, 0).add(box(2.8, 0.14, 0.2), WHITE, 0, 18.2, 0.02);
    return k.build();
  });
}
export function cadGateGeo() { // girişte iki basamaklı gökdelen, aralarında dev simit tabelası (altı kameranın üstünde)
  return once('cadGate', () => {
    const k = new Kit();
    for (const s of [-1, 1]) { const x = s * 11.4; k.add(box(8, 22, 6), 0x9a8e7e, x, 11, 0).add(box(6, 8, 5), 0xa89a88, x, 26, 0).add(box(3.8, 5, 4), 0xb4a692, x, 32.4, 0).add(cone(1.7, 6, 4), 0x9ac0c4, x, 37.8, 0, 0, Math.PI / 4).add(cyl(0.1, 0.16, 5, 5), STEEL, x, 42.6, 0); for (let i = -2; i <= 2; i++) k.add(box(0.36, 21, 0.3), 0xc2b49e, x + i * 1.7, 11, 3); for (let y = 2.5; y < 21; y += 2.5) for (let i = 0; i < 4; i++) k.add(box(0.9, 1.4, 0.1), (i * 3 + y * 2) % 4 < 2 ? 0xffe6a0 : 0x4a5a72, x - 2.55 + i * 1.7, y, 3.04); }
    k.add(box(15.2, 3.6, 1), DARK, 0, 16.2, 2.2).add(box(14.4, 2.9, 0.3), PUR, 0, 16.2, 2.7); for (let i = 0; i < 19; i++) for (const y of [14.6, 17.8]) k.add(ball(0.2, 5, 4), i % 2 ? TAXI : WHITE, -7.2 + i * 0.8, y, 2.8);
    for (let i = -2; i <= 2; i++) { k.add(tor(0.78, 0.34, 6, 14), BAGEL, i * 2.7, 16.2, 2.95); for (let j = 0; j < 5; j++) k.add(box(0.1, 0.2, 0.1), SUS, i * 2.7 + Math.cos(j * 1.257) * 0.78, 16.2 + Math.sin(j * 1.257) * 0.78, 3.3, 0, 0, j); }
    return k.build();
  });
}
// dev taksi (engel): burnu -z'de; sinyal lambaları ayrı parça
export const TAKSI = { r: 1.45, len: 6.4, h: 7.2 };
export function taksiGeo(v = 0) {
  return once('taksi' + v, () => {
    const k = new Kit(), C = [TAXI, 0xffb400, 0xffd23e][v % 3];
    k.add(box(2.8, 2.5, 6.4), C, 0, 2.2, 0).add(box(2.6, 2.2, 3.7), C, 0, 4.5, 0.4).add(box(2.7, 1.3, 3.2), 0x2c3c54, 0, 4.5, 0.4).add(box(2.2, 1.4, 3.84), 0x3c5474, 0, 4.5, 0.4).add(box(2.9, 0.5, 6.6), DARK, 0, 1.1, 0);
    for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) k.add(box(0.06, 0.28, 0.27), i % 2 ? DARK : WHITE, s * 1.42, 2.4, -3 + i * 0.54).add(box(0.06, 0.28, 0.27), i % 2 ? WHITE : DARK, s * 1.42, 2.12, -3 + i * 0.54); for (const z of [-2, 2.1]) k.add(cyl(0.85, 0.85, 0.5, 14), 0x1c1e24, s * 1.3, 0.85, z, 0, 0, Math.PI / 2).add(cyl(0.42, 0.42, 0.54, 10), 0xd8dce4, s * 1.3, 0.85, z, 0, 0, Math.PI / 2); k.add(ball(0.3, 8, 6), 0xff4a3a, s * 0.95, 2.5, 3.2, 0, 0, 0, 1, 1, 0.4).add(ball(0.34, 8, 6), 0xfff4c4, s * 0.95, 2.5, -3.2, 0, 0, 0, 1, 1, 0.4); }
    k.add(box(1.4, 0.5, 0.1), WHITE, 0, 1.9, 3.24).add(box(1.0, 0.14, 0.12), DARK, 0, 1.9, 3.26).add(box(1.9, 1.0, 0.7), WHITE, 0, 6.2, 0.4).add(box(1.5, 0.5, 0.74), BLUE, 0, 6.2, 0.4).add(box(2.1, 0.16, 0.9), DARK, 0, 5.68, 0.4);
    return k.build();
  });
}
export const sinyalGeo = () => once('sinyal', () => new Kit().add(box(0.5, 0.9, 1), 0xff8a10, 0, 0, 0).add(cone(0.9, 1.6, 3), 0xffa020, 0.9, 0, 0, 0, 0, -Math.PI / 2, 1, 1, 0.4).build()); // ok biçimli sinyal (+x)
export const SOSIS = { r: 1.1, h: 7 };
export function sosisGeo(v = 0) { // sosisçi arabası (engel): tekerlekli tezgâh, kocaman şemsiye, üstünde dev sosisli
  return once('sosis' + v, () => {
    const k = new Kit(), A = [RED, BLUE, GRN][v % 3];
    k.add(box(1.8, 1.4, 1.5), 0xd8dde6, 0, 1.3, 0).add(box(1.9, 0.3, 1.6), A, 0, 1.9, 0).add(box(1.84, 0.5, 1.54), A, 0, 0.9, 0); for (const s of [-1, 1]) k.add(cyl(0.45, 0.45, 0.2, 12), DARK, s * 0.95, 0.45, 0, 0, 0, Math.PI / 2);
    k.add(cyl(0.09, 0.09, 3, 6), WHITE, 0, 3.2, 0); for (let i = 0; i < 8; i++) { const a = i * 0.785; k.add(cone(0.62, 1.5, 3), i % 2 ? WHITE : A, Math.sin(a) * 0.62, 4.5, Math.cos(a) * 0.62, 0.62, a, 0, 1, 1, 0.5); } k.add(cone(1.1, 0.9, 8), A, 0, 4.9, 0);
    k.add(new THREE.CapsuleGeometry(0.44, 1.5, 4, 10), 0xe8b060, 0, 5.9, 0, 0, 0, Math.PI / 2).add(new THREE.CapsuleGeometry(0.27, 1.9, 4, 10), 0xb83a26, 0, 6.24, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 6; i++) k.add(box(0.36, 0.1, 0.12), TAXI, -0.8 + i * 0.32, 6.52, 0, 0, i % 2 ? 0.8 : -0.8);
    return k.build();
  });
}
export function okulGeo(v = 0) { // sarı okul otobüsü (simit taşır)
  return once('okul' + v, () => {
    const k = new Kit(), C = [0xffb41e, 0xffc83a, 0xffa414][v % 3];
    k.add(box(2, 1.5, 4), C, 0, 1.3, 0.3).add(box(1.7, 0.8, 0.9), C, 0, 0.95, -2).add(box(2.06, 0.55, 3.4), 0x31425c, 0, 1.6, 0.4).add(box(2.1, 0.12, 4.06), DARK, 0, 1.0, 0.3).add(box(1.8, 0.16, 3.8), 0xfff4d8, 0, 2.1, 0.3);
    for (let i = 0; i < 5; i++) k.add(box(2.1, 0.6, 0.14), C, 0, 1.6, -1.1 + i * 0.76);
    for (const s of [-1, 1]) { for (const z of [-1.7, 1.5]) k.add(cyl(0.42, 0.42, 0.3, 12), 0x1c1e24, s * 0.95, 0.42, z, 0, 0, Math.PI / 2); k.add(ball(0.16, 6, 5), 0xfff4c4, s * 0.6, 1.0, -2.46).add(ball(0.14, 6, 5), RED, s * 0.7, 2.0, -1.72); }
    k.add(cyl(0.4, 0.4, 0.06, 8), RED, -1.16, 1.5, -0.9, 0, 0, Math.PI / 2);
    return k.build();
  });
}

// ---------------- New York: gökdelen şantiyesi ----------------
export const SAN_HW = 7.0, SAN_W = 16;
export function santiyeGeo(len = 160) { // çelik döşeme, ahşap kalaslar, uyarı şeritleri
  len = Math.round(len);
  return once('santiye' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 3);
    k.add(box(14, 0.1, len), 0x9aa2ae, 0, -0.05, zc);
    for (let z = -2; z > -len; z -= 4) k.add(box(11.4, 0.05, 3.4), [0xc89a5e, 0xb8884e, 0xd2a86c][Math.floor(r() * 3)], 0, 0.01, z);
    for (const x of [-1.5, 1.5]) k.add(box(0.14, 0.04, len), 0xf4efe2, x, 0.04, zc);
    for (const s of [-1, 1]) { k.add(box(0.7, 0.4, len), RED, s * 6.3, 0.14, zc); for (let z = -1; z > -len; z -= 2) k.add(box(0.72, 0.42, 0.9), TAXI, s * 6.3, 0.15, z); }
    return k.build();
  });
}
export function iskeletGeo(v = 0) { // yan: çelik iskelet, arkasında gökdelenler; kirişte oturan işçi
  return once('iskelet' + v, () => {
    const k = new Kit(), W = SAN_W, C = [0xd8643a, 0xc8563a, 0xe0744a, 0xd06040][v % 4];
    for (const z of [-7.6, 0, 7.6]) k.add(box(0.7, 24, 0.7), C, -1, 12, z).add(box(0.7, 24, 0.7), C, -7, 12, z);
    for (const y of [4.4, 9, 13.6, 18.2, 23]) { k.add(box(0.6, 0.8, W), C, -1, y, 0).add(box(0.6, 0.8, W), C, -7, y, 0); for (const z of [-7.6, 0, 7.6]) k.add(box(6, 0.6, 0.5), C, -4, y, z); }
    k.add(box(0.3, 9.4, 0.3), C, -1, 6.7, (v % 2 ? 3.8 : -3.8), (v % 2 ? 1 : -1) * 1.02).add(box(6, 0.3, W - 1), 0xc89a5e, -4, v % 2 ? 9.5 : 4.9, 0);
    for (const [x, h, c, z] of [[-13, 38, 0x7a9ab8, -4], [-14, 30, BRICK, 4.4], [-19, 50, 0x9ab0c4, 1]]) { k.add(box(8, h, 7.4), c, x, h / 2, z); for (let y = 8; y < h; y += 3) k.add(box(0.1, 1.5, 6.4), 0xffe6a8, x + 4.04, y, z); }
    const z = v % 2 ? -3.4 : 3.2, y = 9.6; // işçi: baretli, elinde simit
    k.add(box(0.9, 1.2, 0.8), ORG, -0.8, y + 0.5, z).add(box(0.94, 0.2, 0.84), TAXI, -0.8, y + 0.5, z).add(ball(0.44, 8, 6), 0xd8a074, -0.8, y + 1.5, z).add(ball(0.5, 9, 6), [TAXI, WHITE, RED, BLUE][v % 4], -0.8, y + 1.72, z, 0, 0, 0, 1, 0.7, 1).add(box(0.4, 1.3, 0.3), BLUE, -0.5, y - 0.6, z - 0.22).add(box(0.4, 1.3, 0.3), BLUE, -0.5, y - 0.6, z + 0.22).add(tor(0.26, 0.11, 5, 10), BAGEL, -0.1, y + 0.8, z, 0, Math.PI / 2);
    return k.build();
  });
}
export function vincGeo(v = 0) { // yolun üstünden geçen vinç kolu (kameranın üstünde)
  return once('vinc' + v, () => { const k = new Kit(), C = v ? TAXI : 0xf0f0ea; for (const y of [16, 18.2]) k.add(box(27, 0.4, 0.4), C, 0, y, 0); for (let i = 0; i < 11; i++) k.add(box(0.26, 3.2, 0.26), C, -12.4 + i * 2.48, 17.1, 0, 0, 0, i % 2 ? 0.8 : -0.8); k.add(box(1.6, 1, 1.4), RED, v ? 4 : -4, 15.4, 0); return k.build(); });
}
export function sanGateGeo() { // kapı: iki kule vinci ve üstte dev kiriş
  return once('sanGate', () => {
    const k = new Kit();
    for (const s of [-1, 1]) { const x = s * 10.6; for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(box(0.5, 26, 0.5), TAXI, x + a * 1.3, 13, b * 1.3); for (let y = 1.4; y < 26; y += 2.6) k.add(box(0.26, 3.6, 0.26), TAXI, x, y, 1.3, 0, 0, (y / 2.6) % 2 < 1 ? 0.8 : -0.8).add(box(3, 0.26, 3), TAXI, x, y + 1.2, 0); k.add(box(3.4, 3, 3.4), RED, x, 27.4, 0).add(box(2.4, 1.4, 0.1), GLASS, x, 27.6, 1.74).add(box(15, 0.8, 0.8), TAXI, x + s * 3, 29.6, 0).add(box(3, 2.4, 2), 0x6a7080, x + s * 9, 28.4, 0); }
    k.add(box(22, 0.5, 2), RED, 0, 14.3, 0).add(box(22, 0.5, 2), RED, 0, 17.3, 0).add(box(22, 2.8, 0.5), 0xc83a30, 0, 15.8, 0); for (let i = 0; i < 9; i++) k.add(box(0.8, 2.2, 0.1), i % 2 ? TAXI : DARK, -8 + i * 2, 15.8, 0.3, 0, 0, 0.5);
    return k.build();
  });
}
// vinçte sallanan çelik kiriş: boyu iki şeridi örter. Yerel y=0 kirişin ortası, x ortası
export const KIRIS = { hw: 3.05, hd: 0.8, y: 4.4 };
export function kirisGeo() {
  return once('kiris', () => {
    const k = new Kit(), W = KIRIS.hw * 2;
    for (const y of [-1.2, 1.2]) k.add(box(W, 0.4, 1.5), RED, 0, y, 0); k.add(box(W, 2.2, 0.4), 0xc83a30, 0, 0, 0); for (let i = 0; i < 7; i++) k.add(cyl(0.16, 0.16, 0.5, 6), 0xf0c0b0, -2.7 + i * 0.9, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) k.add(box(0.5, 2.9, 1.6), TAXI, s * (KIRIS.hw - 0.3), 0, 0).add(stick(V(s * 2.2, 1.4, 0), V(s * 0.2, 3.1, 0), 0.08, 5), DARK); k.add(tor(0.3, 0.1, 5, 10), STEEL, 0, 3.2, 0);
    for (const s of [-1, 1]) k.add(box(0.5, 0.7, 0.5), BLUE, s * 0.9, 1.75, 0).add(box(0.56, 0.7, 0.5), ORG, s * 0.9, 2.3, 0).add(ball(0.26, 7, 5), 0xd8a074, s * 0.9, 2.85, 0).add(ball(0.3, 7, 5), TAXI, s * 0.9, 2.98, 0, 0, 0, 0, 1, 0.7, 1); // kirişte oturan iki işçi
    return k.build();
  });
}
export const DEPO = { r: 1.2, h: 7.6 };
export function depoGeo(v = 0) { // çatı su deposu (engel): ayaklı ahşap fıçı, sivri külah
  return once('depo' + v, () => {
    const k = new Kit(), C = [0xa8683c, 0x8f5a38, 0xb87a48][v % 3];
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; k.add(box(0.22, 2.6, 0.22), 0x4a4a52, Math.cos(a) * 0.95, 1.3, Math.sin(a) * 0.95); } k.add(box(1.9, 0.14, 1.9), 0x4a4a52, 0, 1.3, 0).add(cyl(1.25, 1.25, 0.2, 12), 0x4a4a52, 0, 2.6, 0).add(cyl(1.1, 1.2, 3.2, 14), C, 0, 4.3, 0); for (const y of [3.2, 4.3, 5.4]) k.add(cyl(1.2, 1.22, 0.14, 14), 0x3c3a3e, 0, y, 0); for (let i = 0; i < 7; i++) { const a = i * 0.898; k.add(box(0.06, 3.1, 0.06), 0x6a4226, Math.cos(a) * 1.17, 4.3, Math.sin(a) * 1.17); } k.add(cone(1.4, 1.6, 12), [0x5a6a78, RED, GRN][v % 3], 0, 6.7, 0).add(ball(0.16, 6, 5), TAXI, 0, 7.5, 0);
    return k.build();
  });
}
export function yukGeo(v = 0) { // yük arabası (simit taşır): el arabası, alet kasası, tuğla istifi
  return once('yuk' + v, () => {
    const k = new Kit(), A = [TAXI, RED, BLUE][v % 3]; k.add(box(1.9, 0.4, 3.2), A, 0, 0.8, 0).add(box(2, 0.2, 3.3), DARK, 0, 0.56, 0); for (const s of [-1, 1]) for (const z of [-1.1, 1.1]) k.add(cyl(0.36, 0.36, 0.26, 10), 0x1c1e24, s * 0.9, 0.36, z, 0, 0, Math.PI / 2);
    if (v % 3 === 0) for (let i = 0; i < 12; i++) k.add(box(0.8, 0.3, 0.5), i % 2 ? BRICK : 0xc86a4c, -0.45 + (i % 2) * 0.9, 1.16 + Math.floor(i / 6) * 0.32, -0.9 + Math.floor((i % 6) / 2) * 0.62); else if (v % 3 === 1) k.add(box(1.5, 0.9, 1.6), 0xd8dde6, 0, 1.45, 0.3).add(box(1.56, 0.14, 1.66), DARK, 0, 1.5, 0.3).add(box(0.5, 0.3, 0.1), TAXI, 0, 1.5, 1.14); else for (let i = 0; i < 3; i++) k.add(cyl(0.3, 0.3, 2.8, 10), 0x9aa4b4, -0.55 + i * 0.55, 1.3, 0, Math.PI / 2);
    return k.build();
  });
}

// ---------------- New York: geçit balonları (kısa) ----------------
// yerel y=0 balonun ortası. Üç çeşit: simitçi martı, mavi balina, altın yıldız
export const SISME = { r: 1.7, half: 2.7, low: 5.6, high: 16.4 };
export function sismeGeo(v = 0) {
  return once('sisme' + v, () => {
    const k = new Kit();
    if (v % 4 === 0) { k.add(ball(1.9, 14, 11), WHITE, 0, -0.5, 0.3, 0, 0, 0, 0.95, 1.05, 1.3).add(ball(1.15, 12, 9), WHITE, 0, 1.6, -0.9).add(cone(0.36, 1, 8), ORG, 0, 1.5, -2.2, -Math.PI / 2); for (const s of [-1, 1]) k.add(ball(0.2, 7, 5), DARK, s * 0.62, 1.9, -1.8).add(ball(1.2, 10, 7), 0x9aa8ba, s * 1.55, -0.3, 0.5, 0, 0, s * -0.4, 0.32, 1.0, 1.4); k.add(tor(0.75, 0.3, 7, 14), BAGEL, 0, 2.75, -0.8, Math.PI / 2); }
    else if (v % 4 === 1) { k.add(ball(2, 14, 11), 0x3a86e0, 0, 0, 0, 0, 0, 0, 0.92, 1, 1.5).add(ball(1.85, 12, 9), 0xd8f0ff, 0, -0.55, -0.2, 0, 0, 0, 0.86, 0.9, 1.4); for (const s of [-1, 1]) k.add(ball(0.22, 7, 5), DARK, s * 1.2, 0.4, -2.0).add(ball(0.8, 8, 6), 0x2a6cc0, s * 1.6, -0.9, -0.3, 0, 0, s * 0.5, 0.9, 0.24, 0.6).add(ball(0.8, 8, 6), 0x2a6cc0, s * 0.8, 1.3, 2.9, 0, s * 0.5, s * 0.3, 1, 0.24, 0.6); k.add(ball(0.5, 8, 6), 0xd8f0ff, 0, 2.3, -0.6, 0, 0, 0, 1, 0.7, 1); }
    else if (v % 4 === 2) { for (let i = 0; i < 5; i++) k.add(cone(1.05, 2.4, 10), TAXI, Math.sin(i * 1.257) * 1.45, Math.cos(i * 1.257) * 1.45, 0, 0, 0, -i * 1.257, 1, 1, 0.8); k.add(ball(1.35, 12, 9), 0xffd65a, 0, 0, 0, 0, 0, 0, 1, 1, 0.9); for (const z of [-1.16, 1.16]) { for (const s of [-1, 1]) k.add(ball(0.17, 6, 5), DARK, s * 0.4, 0.3, z); k.add(tor(0.4, 0.09, 5, 8, Math.PI), DARK, 0, -0.1, z, 0, 0, Math.PI); } }
    else { k.add(tor(1.75, 0.92, 10, 22), BAGEL, 0, 0, 0); for (let i = 0; i < 26; i++) { const a = i * 2.4, s = i % 2 ? 1 : -1, R = 1.75 + Math.sin(i * 5) * 0.4; k.add(box(0.16, 0.34, 0.1), SUS, Math.cos(a) * R, Math.sin(a) * R, s * 0.86, 0, 0, a); } }
    for (const s of [-1, 1]) k.add(stick(V(s * 0.6, -2.1, 0), V(s * 0.25, -3.6, 0), 0.05, 4), 0xf4f4f4);
    return k.build();
  });
}
export function cekiciGeo(v = 0) { // balonun altındaki römorkör
  return once('cekici' + v, () => {
    const k = new Kit(), A = [RED, BLUE, GRN][v % 3]; k.add(box(2.4, 0.9, 4.2), A, 0, 0.4, 0.2).add(cone(1.2, 1.4, 4), A, 0, 0.4, -2.5, -Math.PI / 2, Math.PI / 4, 0, 1, 1, 0.6).add(box(2.6, 0.2, 4.3), WHITE, 0, 0.9, 0.2).add(box(1.4, 0.9, 1.5), WHITE, 0, 1.4, -0.5).add(box(1.44, 0.36, 1.54), 0x2c3c54, 0, 1.5, -0.5).add(cyl(0.24, 0.28, 0.9, 8), A, 0, 1.6, 1.0); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.add(tor(0.22, 0.09, 5, 10), DARK, s * 1.24, 0.4, -1.2 + i * 1, 0, Math.PI / 2);
    return k.build();
  });
}

// ---------------- New York: açılan köprü (kısa) ----------------
// iki yanda taş kule; kanatlar x=±BAS.x menteşesinden şeride uzanır. Kanat geometrisi menteşeden -x'e doğru, yerel y=0 tabliyenin ortası
export const BAS = { x: 8.6, y: 5.0, uzun: 9.9, kisa: 7.2, hd: 1.7 };
export function baskulKuleGeo() { // kule (+x yanı için; öbür yan döndürülür)
  return once('baskulKule', () => {
    const k = new Kit(), S = 0xc8b89c; k.add(box(5.4, 11, 6), S, 2.9, 5.5, 0).add(box(6, 0.8, 6.6), 0xdccdb0, 2.9, 11.2, 0).add(box(4, 4, 4.4), S, 2.9, 13.6, 0).add(cone(3.6, 3.4, 4), 0x4a8a80, 2.9, 17.3, 0, 0, Math.PI / 4).add(cyl(0.1, 0.1, 2.6, 5), STEEL, 2.9, 20, 0).add(box(1.4, 0.8, 0.08), BLUE, 3.6, 20.8, 0);
    for (let y = 1.2; y < 11; y += 1.6) k.add(box(5.5, 0.14, 6.1), 0xa89880, 2.9, y, 0); for (const z of [-1.4, 1.4]) k.add(box(0.1, 1.8, 1), 0xffe6a0, 0.86, 13.6, z); k.add(cyl(1.1, 1.1, 4.4, 14), STEEL, 0.3, 5, 0, Math.PI / 2).add(cyl(0.5, 0.5, 4.6, 10), RED, 0.3, 5, 0, Math.PI / 2);
    return k.build();
  });
}
export function kanatGeo(L) {
  return once('kanat' + L, () => {
    const k = new Kit(); k.add(box(L, 0.5, 3.4), 0x5a6070, -L / 2, 0, 0).add(box(L, 0.1, 2.6), 0x80889a, -L / 2, 0.28, 0).add(box(0.6, 1.0, 3.5), RED, -L + 0.3, 0, 0);
    for (const z of [-1.6, 1.6]) { k.add(box(L, 0.3, 0.24), 0x3a9a90, -L / 2, 1.9, z).add(box(L, 0.3, 0.24), 0x3a9a90, -L / 2, -1.2, z); const n = Math.round(L / 1.5); for (let i = 0; i < n; i++) k.add(box(0.2, 3.3, 0.2), 0x3a9a90, -L * (i + 0.5) / n, 0.35, z, 0, 0, i % 2 ? 0.42 : -0.42); }
    for (let i = 0; i < Math.floor(L); i++) k.add(box(0.5, 0.04, 0.2), TAXI, -0.6 - i, 0.35, 0); k.add(ball(0.3, 7, 5), 0xff5a30, -L + 0.4, 2.3, 1.6);
    return k.build();
  });
}

// ---------------- New Orleans: caz sokağı ----------------
export const CAZ_HW = 6.6, CAZ_W = 16;
const MOR = 0x7a3ac0, ALTIN = 0xffc83a, YESIL = 0x2aa05a, MARDI = [MOR, ALTIN, YESIL], PIRINC = 0xf2b23a, PIRINC_D = 0xc8862a;
export function cazGeo(len = 160) { // sıcak taş döşeme, ortada tramvay rayı, yerde boncuklar
  len = Math.round(len);
  return once('caz' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 11);
    k.add(box(13.2, 0.1, len), 0x8a7a88, 0, -0.05, zc);
    for (let z = -1; z > -len; z -= 2) for (let i = 0; i < 6; i++) if ((i + z) % 3) k.add(box(1.7, 0.03, 0.9), [0x9a8a98, 0x7c6c7c, 0xa89aa6][Math.floor(r() * 3)], -4.6 + i * 1.85 + (z % 4 ? 0.5 : 0), 0.005, z);
    for (const s of [-1, 1]) k.add(box(0.14, 0.05, len), 0xc8ccd4, s * 1.1, 0.02, zc).add(box(1.3, 0.34, len), 0xc8a890, s * 6.4, 0.1, zc).add(box(0.2, 0.38, len), 0xe8d8c4, s * 5.7, 0.1, zc);
    for (let i = 0; i < len * 1.1; i++) k.add(ball(0.12, 5, 4), MARDI[i % 3], (r() - 0.5) * 10.8, 0.08, -r() * len);
    return k.build();
  });
}
export function balkonGeo(v = 0) { // yan: renkli evler, dövme demir balkon, sarkan çiçekler ve boncuklar (ön yüzü +x)
  return once('balkon' + v, () => {
    const k = new Kit(), W = CAZ_W, C = [0xf08a6a, 0x6ac0b0, 0xf6d070, 0xc88ad0][v % 4], T = [0x2f6a4a, 0x7a3a5a, 0x3a5a8a, 0x2f6a4a][v % 4], D = 0x2a3038;
    k.add(box(7, 15, W - 0.3), C, -5, 7.5, 0).add(box(8, 1, W), 0xf6ecd8, -5, 15.2, 0).add(box(6.4, 3, W - 1), 0x6a5a64, -5.2, 16.8, 0, 0, 0, 0.12);
    for (let i = 0; i < 4; i++) { const z = -5.8 + i * 3.9; for (const y of [2.4, 7.6, 12]) { k.add(box(0.1, y < 3 ? 4 : 3, 1.6), (i + v + y) % 2 < 1 ? 0xffe6a0 : 0x4a5a6a, -1.45, y, z); for (const s of [-1, 1]) k.add(box(0.2, y < 3 ? 4 : 3, 0.55), T, -1.4, y, z + s * 1.08); } }
    for (const y of [5.1, 10.1]) { k.add(box(3, 0.24, W), 0xe8dcc8, 0, y, 0).add(box(0.12, 0.14, W), D, 1.4, y + 1.5, 0); for (let i = 0; i < 20; i++) k.add(box(0.08, 1.4, 0.08), D, 1.4, y + 0.8, -7.8 + i * 0.82); for (let i = 0; i < 5; i++) { k.add(cyl(0.12, 0.12, 5, 5), D, 1.4, y - 2.5, -7.6 + i * 3.8); k.add(tor(0.6, 0.07, 4, 8, Math.PI), D, 1.4, y - 0.7, -5.7 + i * 3.8, 0, Math.PI / 2); } }
    for (let i = 0; i < 8; i++) { const z = -7 + i * 2; k.add(ball(0.6, 7, 5), i % 2 ? GRN : 0x4ab05a, 1.5, 5.6, z, 0, 0, 0, 0.7, 0.9, 1.1).add(ball(0.24, 5, 4), [PINK, RED, WHITE][i % 3], 1.9, 5.7, z + 0.3).add(ball(0.24, 5, 4), [PINK, RED, WHITE][(i + 1) % 3], 1.9, 5.3, z - 0.4); k.add(tor(0.75, 0.1, 5, 12, Math.PI), MARDI[i % 3], 1.5, 11.4, z, 0, Math.PI / 2, Math.PI); }
    k.add(box(0.1, 1.5, 3), [MOR, RED, BLUE, YESIL][v % 4], -1.2, 4.2, 1.9).add(tor(0.4, 0.16, 5, 10), BAGEL, -1.1, 4.2, 1.2, 0, Math.PI / 2).add(tor(0.4, 0.16, 5, 10), BAGEL, -1.1, 4.2, 2.6, 0, Math.PI / 2);
    k.add(cyl(0.12, 0.2, 4.4, 6), D, 2.1, 2.2, 7.6).add(box(0.6, 0.9, 0.6), 0xffe8a8, 2.1, 4.8, 7.6).add(cone(0.55, 0.5, 4), D, 2.1, 5.5, 7.6, 0, Math.PI / 4);
    return k.build();
  });
}
export function boncukGeo(v = 0) { // yolun üstünde boncuk dizileri (kameranın üstünde)
  return once('boncuk' + v, () => { const k = new Kit(); for (let j = 0; j < 2; j++) for (let i = 0; i <= 26; i++) { const u = i / 13 - 1; k.add(ball(0.32, 6, 5), MARDI[(i + j + v) % 3], u * 11, 14 + j * 1.9 + u * u * 2.6, j * 0.6); } k.add(cone(1, 1.6, 4), MARDI[v % 3], 0, 13.6, 0, Math.PI, 0, 0, 1, 1, 0.2); return k.build(); });
}
export function cazGateGeo() { // kapı: iki yanda dev saksofon, üstte dev maske
  return once('cazGate', () => {
    const k = new Kit();
    for (const s of [-1, 1]) { const x = s * 10.2; k.add(box(5, 1.4, 5), MOR, x, 0.7, 0).add(box(5.4, 0.4, 5.4), ALTIN, x, 1.5, 0); for (let i = 0; i < 10; i++) k.add(cyl(1.5 - i * 0.1, 1.6 - i * 0.1, 1.5, 12), i % 3 === 2 ? PIRINC_D : PIRINC, x + s * 1.2, 3.6 + i * 1.4, 0); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; k.add(ball(1.5 - i * 0.05, 9, 7), PIRINC, x + s * 1.2 - s * (1.9 - Math.cos(a) * 1.9), 3.4 - Math.sin(a) * 1.2, 0); } k.add(cone(2.6, 4.6, 14), PIRINC, x - s * 3, 6, 0, Math.PI, 0, s * 0.14).add(cyl(2.6, 2.6, 0.3, 14), PIRINC_D, x - s * 3.3, 8.3, 0, 0, 0, s * 0.14); for (let i = 0; i < 5; i++) k.add(cyl(0.46, 0.46, 0.3, 9), WHITE, x + s * 1.2, 5.6 + i * 1.9, 1.4, Math.PI / 2); k.add(stick(V(x + s * 1.2, 17, 0), V(x - s * 2, 19, 0), 0.5, 7), PIRINC).add(ball(0.8, 8, 6), DARK, x - s * 2.2, 19.1, 0); }
    k.add(ball(3.4, 14, 10), WHITE, 0, 17.4, 0, 0, 0, 0, 1.5, 0.9, 0.5).add(ball(3.5, 14, 10), MOR, 0, 18, -0.2, 0, 0, 0, 1.55, 0.8, 0.5); for (const s of [-1, 1]) k.add(ball(0.95, 9, 7), DARK, s * 1.9, 17.6, 1.5, 0, 0, s * 0.3, 1.2, 0.7, 0.4).add(tor(1.1, 0.16, 5, 14), ALTIN, s * 1.9, 17.6, 1.6, 0, 0, s * 0.3, 1.2, 0.75, 1); for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.3; k.add(ball(0.7, 7, 5), MARDI[i % 3], Math.sin(a) * 5, 18.4 + Math.cos(a) * 3.4, -0.4, 0, 0, -a, 0.7, 3.2, 0.5); }
    return k.build();
  });
}
// dev trombon: kolu şeride uzar. +x yanından -x'e uzanır; yerel x=0 kolun ucu, kol +x'e doğru
export const TROM = { y: 4.4, hd: 0.75, tip: [6.0, 1.55, -1.45], L: 8.4 };
export function trombonGeo() { // kayan kol: ikiz pirinç boru ve tampon
  return once('trombon', () => {
    const k = new Kit(), L = TROM.L; for (const y of [-1.5, 1.5]) k.add(cyl(0.42, 0.42, L, 12), PIRINC, L / 2 + 0.6, y, 0, 0, 0, Math.PI / 2); k.add(tor(1.5, 0.42, 9, 16, Math.PI), PIRINC, 0.9, 0, 0, 0, 0, Math.PI / 2).add(ball(0.5, 8, 6), RED, -0.65, 0, 0); for (let i = 0; i < 4; i++) for (const y of [-1.5, 1.5]) k.add(cyl(0.55, 0.55, 0.3, 12), PIRINC_D, 1.6 + i * 2, y, 0, 0, 0, Math.PI / 2); k.add(cyl(0.16, 0.16, 3, 7), 0xd8dde6, 2.2, 0, 0);
    return k.build();
  });
}
export function cazciGeo(v = 0) { // trombonu çalan müzisyen (+x yanında durur, yüzü -x'e) ve trombonun çanı
  return once('cazci' + v, () => {
    const k = new Kit(), A = [MOR, 0x2a4a8a, 0xa83040][v % 3], S = [0x7a4e32, 0xd8a074, 0x5a3826][v % 3];
    k.add(cyl(0.9, 1.15, 3.6, 10), 0x24262e, 0, 1.8, 0).add(cyl(1.1, 1.0, 2.8, 10), A, 0, 4.8, 0).add(box(0.1, 2.4, 0.5), WHITE, -1.06, 4.9, 0).add(box(0.14, 0.36, 0.8), RED, -1.1, 5.9, 0).add(ball(0.95, 11, 8), S, 0, 7.1, 0).add(cyl(1.5, 1.5, 0.16, 16), 0x2a2230, 0, 7.8, 0).add(cyl(0.9, 1.0, 1, 14), 0x2a2230, 0, 8.3, 0).add(cyl(1.02, 1.02, 0.3, 14), ALTIN, 0, 8.0, 0);
    for (const s of [-1, 1]) k.add(ball(0.13, 6, 5), DARK, -0.88, 7.3, s * 0.34).add(ball(0.34, 7, 5), S, -0.7, 6.9, s * 0.62).add(stick(V(0, 5.8, s * 1.1), V(-1.5, 5.2, s * 0.5), 0.3, 7), A);
    k.add(cone(1.5, 2.6, 16), PIRINC, 0.6, 7.2, 2.2, 0, 0, -Math.PI / 2 + Math.PI).add(cyl(0.34, 0.34, 3.4, 9), PIRINC, 0.2, 5.8, 1.6, 0, 0, Math.PI / 2);
    return k.build();
  });
}
export const SAKSO = { r: 1.1, h: 7.4 };
export function saksoGeo(v = 0) { // dikili dev saksofon / kontrbas (engel)
  return once('sakso' + v, () => {
    const k = new Kit(); k.add(cyl(1.1, 1.25, 0.5, 14), MARDI[v % 3], 0, 0.25, 0);
    if (v % 3 === 2) { k.add(ball(1.15, 12, 9), 0xb8642e, 0, 1.7, 0, 0, 0, 0, 1, 1.05, 0.6).add(ball(0.92, 12, 9), 0xb8642e, 0, 3.3, 0, 0, 0, 0, 1, 1, 0.6).add(box(0.34, 3.4, 0.3), 0x3a2418, 0, 5.2, 0.3).add(ball(0.36, 7, 6), 0x7a3e1c, 0, 7.0, 0.2).add(box(0.9, 0.14, 0.2), 0x3a2418, 0, 2.2, 0.75); for (const x of [-0.12, 0, 0.12]) k.add(box(0.03, 5, 0.03), 0xf4efe2, x, 4.4, 0.82, -0.06); for (const s of [-1, 1]) k.add(box(0.1, 0.9, 0.06), 0x3a2418, s * 0.5, 2.6, 0.66); }
    else { const C = v % 3 ? 0xd8dde6 : PIRINC, D = v % 3 ? 0x9aa4b4 : PIRINC_D; for (let i = 0; i < 6; i++) k.add(cyl(0.62 - i * 0.06, 0.68 - i * 0.06, 0.95, 10), i % 2 ? D : C, 0.45, 1.8 + i * 0.9, 0); for (let i = 0; i < 6; i++) { const a = i / 5 * Math.PI; k.add(ball(0.66, 8, 6), C, -0.1 + Math.cos(a) * 0.55, 1.4 - Math.sin(a) * 0.5, 0); } k.add(cone(1.0, 2.6, 13), C, -0.65, 2.7, 0, Math.PI).add(cyl(1.02, 1.02, 0.16, 13), D, -0.65, 4.0, 0); for (let i = 0; i < 4; i++) k.add(cyl(0.24, 0.24, 0.2, 8), WHITE, 0.45, 2.4 + i * 0.95, 0.62, Math.PI / 2); k.add(stick(V(0.45, 6.8, 0), V(-0.5, 7.3, 0), 0.2, 6), D).add(ball(0.28, 6, 5), DARK, -0.6, 7.3, 0); }
    return k.build();
  });
}
export function caddeTramGeo(v = 0) { // eski usul tramvay (simit taşır)
  return once('caddeTram' + v, () => {
    const k = new Kit(), A = [0x2a7a4e, 0xb83a34, 0x7a3ac0][v % 3]; k.add(box(1.9, 0.9, 4.2), A, 0, 0.9, 0).add(box(1.94, 0.2, 4.26), ALTIN, 0, 1.3, 0).add(box(1.7, 0.7, 3.8), 0xffe6a8, 0, 1.75, 0).add(box(2.0, 0.22, 4.4), 0xf6ecd8, 0, 2.16, 0); for (let i = 0; i < 5; i++) k.add(box(1.8, 0.74, 0.16), A, 0, 1.75, -1.8 + i * 0.9); for (const s of [-1, 1]) for (const z of [-1.2, 1.2]) k.add(cyl(0.36, 0.36, 0.2, 10), DARK, s * 0.8, 0.36, z, 0, 0, Math.PI / 2); k.add(ball(0.24, 7, 5), 0xfff4c4, 0, 1.2, -2.14).add(box(1.3, 0.3, 0.1), WHITE, 0, 1.0, 2.14);
    return k.build();
  });
}

// ---------------- New Orleans: ateş böcekli bataklık ----------------
export const BAT_HW = 6.8, BAT_W = 16;
const YOSUN = 0x7aa868, KABUK = 0x7a6450;
export function bataklikGeo(len = 160) { // yeşil durgun su, yosun adacıkları, ahşap kazıklar
  len = Math.round(len);
  return once('bataklik' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 19); k.add(box(14, 0.1, len), 0x3f8a74, 0, -0.05, zc);
    for (let i = 0; i < len * 0.7; i++) { const x = (r() - 0.5) * 12.4, z = -r() * len, q = 0.4 + r() * 0.8; k.add(cyl(q, q, 0.03, 9), [0x55a86a, 0x6ac070, 0x3f9a60][i % 3], x, 0.01 + (i % 5) * 0.004, z); if (i % 9 === 0) k.add(ball(0.24, 6, 5), i % 2 ? PINK : WHITE, x, 0.16, z, 0, 0, 0, 1, 0.7, 1); }
    for (let i = 0; i < len * 0.3; i++) k.add(box(1.6 + r() * 2, 0.02, 0.14), 0x7ac8b0, (r() - 0.5) * 11, 0.035, -r() * len);
    for (const s of [-1, 1]) for (let z = -1; z > -len; z -= 2.6) k.add(ball(1, 7, 5), [0x4a8a4a, 0x5a9a50, 0x3f7a44][Math.floor(r() * 3)], s * (6.5 + r() * 0.5), 0.1, z, 0, r() * 3, 0, 1.1, 0.6, 1.5);
    return k.build();
  });
}
export function selviGeo(v = 0) { // yan: gövdesi şişkin selviler, dallardan sarkan gri yosun, kazıklı kulübe
  return once('selvi' + v, () => {
    const k = new Kit(), r = rng(v * 29 + 7), W = BAT_W;
    for (let i = 0; i < 4; i++) { const z = -6.2 + i * 4 + (r() - 0.5), x = -1.4 - (i % 2) * 3.6, h = 15 + r() * 5; k.add(cyl(0.55, 1.5, h, 8), [KABUK, 0x8a7460][i % 2], x, h / 2, z); for (let j = 0; j < 4; j++) { const a = j * 1.571 + i; k.add(cone(0.5, 2.2, 5), KABUK, x + Math.cos(a) * 1.5, 0.9, z + Math.sin(a) * 1.5); } for (let j = 0; j < 3; j++) k.add(ball(2.6, 8, 6), [0x4f9a58, 0x6ab060, 0x3f8650][(i + j) % 3], x + (r() - 0.5) * 3, h - 1.5 + j * 1.2, z + (r() - 0.5) * 3, 0, j, 0, 1.2, 0.55, 1.2); for (let j = 0; j < 7; j++) k.add(cone(0.28, 2.4 + r() * 2.2, 5), [YOSUN, 0x9ab88a, 0x8aa87a][j % 3], x + (r() - 0.5) * 4.6, h - 3.6 - r(), z + (r() - 0.5) * 4.6, Math.PI); }
    for (let i = 0; i < 10; i++) k.add(box(0.09, 2 + r(), 0.09), 0x6ab060, 0.6 + r(), 1, -7.4 + i * 1.6, 0, 0, (r() - 0.5) * 0.2).add(cyl(0.16, 0.16, 0.7, 6), 0x8a5a36, 0.6 + r(), 2.1, -7.4 + i * 1.6);
    if (v % 2 === 0) { k.add(box(4.6, 3.4, 5), 0xa8744a, -9, 4.2, 1).add(cone(4.4, 2.6, 4), 0x6a4a5a, -9, 7.2, 1, 0, Math.PI / 4).add(box(0.1, 1.3, 1.3), 0xffe08a, -6.66, 4.4, 2).add(box(0.1, 2.2, 1.1), 0x5a3a28, -6.66, 3.7, 0); for (const q of [-1, 1]) for (const s of [-1, 1]) k.add(cyl(0.2, 0.2, 3, 5), KABUK, -9 + q * 2, 1.4, 1 + s * 2.2); }
    k.add(box(1, 13, W), 0x3a6a58, -12.5, 6.5, 0);
    return k.build();
  });
}
export function yosunGeo(v = 0) { // yolun üstünde dal ve sarkan yosun (kameranın üstünde)
  return once('yosun' + v, () => { const k = new Kit(), r = rng(v * 7 + 2); k.add(cyl(0.4, 0.55, 25, 7), KABUK, 0, 17.6, 0, 0, 0, Math.PI / 2 + (v ? 0.05 : -0.05)); for (let i = 0; i < 15; i++) k.add(cone(0.42, 2.6 + r() * 1.2, 5), [YOSUN, 0x9ab88a, 0x6a9a60][i % 3], -10.5 + i * 1.5, 15.8, (r() - 0.5) * 0.8, Math.PI); for (let i = 0; i < 6; i++) k.add(ball(0.26, 6, 5), 0xfff0a0, -8 + i * 3.2, 14 + r(), 0.8); return k.build(); });
}
export function batGateGeo() { // kapı: birbirine eğilen iki dev selvi, ortada fener
  return once('batGate', () => {
    const k = new Kit(), r = rng(77);
    for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) { const u = i / 8; k.add(cyl(1.7 - u * 0.9, 2 - u * 0.9, 3, 9), i % 2 ? KABUK : 0x8a7460, s * (11 - u * u * 6.4), 1.4 + i * 2.1, 0, 0, 0, s * u * 0.75); } for (let j = 0; j < 5; j++) k.add(cone(0.8, 3.4, 5), KABUK, s * 11 + Math.cos(j * 1.257) * 2.2, 1.4, Math.sin(j * 1.257) * 2.2); for (let j = 0; j < 6; j++) k.add(ball(3, 9, 7), [0x4f9a58, 0x6ab060, 0x3f8650][j % 3], s * (3 + j * 2), 19.4 + (j % 2) * 1.6, (r() - 0.5) * 3, 0, j, 0, 1.1, 0.6, 1.1); for (let j = 0; j < 8; j++) k.add(cone(0.36, 3.4, 5), [YOSUN, 0x9ab88a][j % 2], s * (1.6 + j * 1.2), 16, 0.6, Math.PI); }
    k.add(box(0.1, 2, 0.1), DARK, 0, 16.6, 0.8).add(box(1.5, 2, 1.5), 0xffe08a, 0, 14.8, 0.8).add(cone(1.3, 0.9, 4), DARK, 0, 16.2, 0.8, 0, Math.PI / 4).add(box(1.7, 0.2, 1.7), DARK, 0, 13.7, 0.8);
    return k.build();
  });
}
export const KURB = { r: 1.43, hd: 1.5, h: 5.6 };
export function kurbagaGeo(v = 0) { // dev kurbağa (burnu +z'de: martıya bakar)
  return once('kurbaga' + v, () => {
    const k = new Kit(), C = [0x58c050, 0x3ab0a0, 0xf08a3a][v % 3], D = [0x3a9a3c, 0x24887c, 0xd0682a][v % 3], B = 0xf4f0c0;
    k.add(ball(1.75, 13, 10), C, 0, 2.5, -0.2, 0.35, 0, 0, 1, 1.05, 1.05).add(ball(1.5, 12, 9), B, 0, 2.2, 0.45, 0.35, 0, 0, 0.9, 1, 0.9).add(ball(1.45, 12, 9), C, 0, 4.1, 0.35, 0, 0, 0, 1.1, 0.8, 0.95).add(ball(1.3, 12, 8), B, 0, 3.8, 0.55, 0, 0, 0, 1.05, 0.55, 0.95);
    for (const s of [-1, 1]) { k.add(ball(0.6, 10, 8), C, s * 0.8, 5.1, 0.4).add(ball(0.44, 9, 7), WHITE, s * 0.84, 5.2, 0.72).add(ball(0.22, 7, 6), DARK, s * 0.84, 5.2, 1.08).add(ball(1.05, 9, 7), D, s * 1.35, 1.3, -0.6, 0, 0, s * 0.3, 0.75, 1, 1.4).add(ball(0.7, 8, 5), D, s * 1.3, 0.35, 0.7, 0, 0, 0, 0.8, 0.35, 1.5).add(cyl(0.3, 0.36, 1.9, 8), C, s * 0.85, 1.1, 1.1).add(ball(0.5, 8, 5), C, s * 0.95, 0.25, 1.5, 0, 0, 0, 1, 0.4, 1.2); for (let i = 0; i < 3; i++) k.add(ball(0.24, 6, 5), D, s * (0.5 + i * 0.35), 3.6 - i * 0.6, -1.5 + i * 0.1, 0, 0, 0, 1, 1, 0.5); }
    k.add(tor(0.9, 0.08, 5, 14, Math.PI), 0x8a3a3a, 0, 4.15, 1.62, 0.1, 0, Math.PI, 1, 0.35, 1);
    return k.build();
  });
}
export const padGeo = () => once('pad', () => { const k = new Kit(); k.add(cyl(1.75, 1.6, 0.3, 16), 0x3f9a50, 0, 0.18, 0).add(cyl(1.5, 1.5, 0.1, 16), 0x6ac868, 0, 0.35, 0); for (let i = 0; i < 6; i++) k.add(box(1.4, 0.04, 0.08), 0x9ae08a, Math.cos(i * 1.047) * 0.75, 0.42, Math.sin(i * 1.047) * 0.75, 0, -i * 1.047); k.add(cone(0.4, 0.9, 6), PINK, 1.3, 0.8, 1.0).add(cone(0.3, 0.8, 6), WHITE, 1.3, 1.0, 1.0); return k.build(); });
export const KUTUK = { r: 1.1, h: 7.2 };
export function mantarGeo(v = 0) { // mantarlı selvi kütüğü (engel)
  return once('mantar' + v, () => {
    const k = new Kit(), M = [RED, 0xf0a03a, MOR][v % 3]; k.add(cyl(0.7, 1.25, 5.4, 9), [KABUK, 0x8a7460, 0x6a5644][v % 3], 0, 2.7, 0).add(cyl(0.72, 0.72, 0.12, 9), 0xd8b88a, 0, 5.4, 0); for (let j = 0; j < 5; j++) k.add(cone(0.36, 1.5, 5), KABUK, Math.cos(j * 1.257) * 1.05, 0.7, Math.sin(j * 1.257) * 1.05);
    k.add(cyl(0.24, 0.32, 1.1, 8), B_(), 0, 5.9, 0).add(new THREE.SphereGeometry(0.95, 12, 7, 0, 6.2832, 0, 1.5708), M, 0, 6.35, 0); for (let i = 0; i < 6; i++) k.add(ball(0.14, 5, 4), WHITE, Math.cos(i * 1.047) * 0.62, 6.98, Math.sin(i * 1.047) * 0.62); for (const [y, a] of [[2.6, 0.4], [3.9, 2.6], [1.8, 4.4]]) k.add(ball(0.6, 8, 5), M, Math.cos(a) * 0.9, y, Math.sin(a) * 0.9, 0, 0, 0, 1, 0.34, 1); k.add(cone(0.3, 1.8, 5), YOSUN, 0.6, 4.3, 0.4, Math.PI).add(cone(0.26, 1.4, 5), YOSUN, -0.5, 4.5, 0.5, Math.PI);
    return k.build();
  });
}
const B_ = () => 0xf6ecd0;
export function pervaneGeo(v = 0) { // pervaneli bataklık teknesi (simit taşır)
  return once('pervane' + v, () => {
    const k = new Kit(), A = [RED, 0x2a66d0, 0xffc83a][v % 3]; k.add(box(1.9, 0.5, 3.6), A, 0, 0.45, 0).add(box(1.7, 0.5, 1), A, 0, 0.62, -2, -0.4).add(box(1.94, 0.14, 3.64), WHITE, 0, 0.72, 0).add(box(0.9, 0.8, 0.7), DARK, 0, 1.1, -0.1).add(tor(0.95, 0.09, 6, 18), 0xd8dde6, 0, 1.8, 1.5).add(ball(0.2, 6, 5), DARK, 0, 1.8, 1.5); for (let i = 0; i < 3; i++) k.add(box(0.2, 0.9, 0.06), 0x8a94a4, Math.sin(i * 2.094) * 0.45, 1.8 + Math.cos(i * 2.094) * 0.45, 1.5, 0, 0, -i * 2.094); for (const s of [-1, 1]) k.add(box(0.1, 1.4, 0.1), 0x8a94a4, s * 0.7, 1.2, 1.6);
    return k.build();
  });
}

// ---------------- New Orleans: karnaval maskeleri (kısa) ----------------
// mavna üstünde üç dev maske. Gülenin ağzı açıktır: içinden geçilir. Yerel y=0 su; ağzın ortası martının boyunda
export const MASKE = { r: 1.46, agiz: 5.15 };
export function maskeGeo(gulen = true, v = 0) {
  return once('maske' + gulen + v, () => {
    const k = new Kit(), C = gulen ? ALTIN : [MOR, YESIL, 0x3a66c8][v % 3], D = gulen ? MOR : ALTIN, M = MASKE.agiz;
    const sh = new THREE.Shape(); sh.absellipse(0, 0.55, 1.5, 3.1, 0, Math.PI * 2, false, 0); if (gulen) { const h = new THREE.Path(); h.absellipse(0, 0, 1.22, 1.5, 0, Math.PI * 2, true, 0); sh.holes.push(h); }
    k.add(new THREE.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: false, curveSegments: 20 }), C, 0, M, -0.35);
    if (gulen) k.add(tor(1.28, 0.2, 7, 24), RED, 0, M, 0.4, 0, 0, 0, 1, 1.22, 1); else k.add(tor(0.75, 0.2, 6, 14, Math.PI), DARK, 0, M - 1.2, 0.42).add(box(0.3, 0.9, 0.1), 0x8ad8f0, 0.7, M - 0.1, 0.42);
    const ey = gulen ? M + 2.1 : M + 1.1; for (const s of [-1, 1]) k.add(ball(0.36, 8, 6), DARK, s * 0.62, ey, 0.4, 0, 0, s * (gulen ? -0.3 : 0.3), 1.25, 0.6, 0.4).add(box(0.8, 0.16, 0.1), D, s * 0.64, ey + 0.5, 0.42, 0, 0, s * (gulen ? -0.25 : 0.35)).add(ball(0.26, 7, 5), gulen ? PINK : WHITE, s * 1.15, ey - 0.6, 0.36, 0, 0, 0, 1, 1, 0.3);
    for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.34; k.add(ball(0.3, 6, 5), MARDI[(i + v) % 3], Math.sin(a) * 1.5, M + 2.7 + Math.cos(a) * 0.7, -0.1, 0, 0, -a, 0.8, 2.4, 0.5); }
    k.add(cyl(0.3, 0.36, 2.2, 8), WHITE, 0, 1.4, 0).add(cyl(0.34, 0.34, 0.3, 8), ALTIN, 0, 2.3, 0);
    return k.build();
  });
}
export const sahneMavnaGeo = () => once('sahneMavna', () => { const k = new Kit(); k.add(box(9.6, 0.9, 3.6), MOR, 0, 0.1, 0).add(box(9.8, 0.2, 3.8), ALTIN, 0, 0.6, 0); for (let i = 0; i < 9; i++) k.add(ball(0.26, 6, 5), MARDI[i % 3], -4.4 + i * 1.1, 0.3, 1.9).add(cone(0.4, 0.7, 4), MARDI[(i + 1) % 3], -4.4 + i * 1.1, -0.1, 1.86, Math.PI, 0, 0, 1, 1, 0.2); return k.build(); });

// ---------------- New Orleans: yandan çark (kısa) ----------------
// nehir gemisinin dev çarkı yüzünü martıya döner: tekerde tek boşluk var, sağda ya da solda durur. Yerel merkez çarkın göbeği, boşluk +x'te
export const CARK = { r: 4.35, y: 5.1 };
export function carkGeo() {
  return once('cark', () => {
    const k = new Kit(), R = CARK.r, a0 = 0.92, sh = new THREE.Shape(); sh.moveTo(Math.cos(a0) * R, Math.sin(a0) * R); sh.absarc(0, 0, R, a0, Math.PI * 2 - a0, false); sh.lineTo(1.2, -0.9); sh.lineTo(1.2, 0.9); sh.closePath();
    k.add(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false, curveSegments: 22 }), 0xd8443a, 0, 0, -0.25).add(new THREE.TorusGeometry(R - 0.1, 0.22, 6, 30, Math.PI * 2 - a0 * 2), WHITE, 0, 0, 0.3, 0, 0, a0).add(new THREE.TorusGeometry(R * 0.6, 0.14, 5, 26, Math.PI * 2 - a0 * 2.3), WHITE, 0, 0, 0.32, 0, 0, a0 * 1.15);
    for (let i = 0; i < 7; i++) { const a = a0 + 0.2 + i * (Math.PI * 2 - a0 * 2 - 0.4) / 6; k.add(box(R - 0.8, 0.28, 0.4), WHITE, Math.cos(a) * R * 0.55, Math.sin(a) * R * 0.55, 0.36, 0, 0, a).add(box(0.5, 1.3, 1.4), 0xa8302a, Math.cos(a) * (R - 0.3), Math.sin(a) * (R - 0.3), 0, 0, 0, a); }
    for (const s of [-1, 1]) k.add(box(R - 1.3, 0.24, 0.5), ALTIN, 2.2, s * 2.0, 0.34, 0, 0, s * 0.82); k.add(cyl(0.95, 0.95, 0.9, 14), ALTIN, 0, 0, 0.2, Math.PI / 2).add(cyl(0.4, 0.4, 1.1, 10), DARK, 0, 0, 0.25, Math.PI / 2);
    return k.build();
  });
}
export function nehirGemisiGeo(v = 0) { // çarkın yanında duran iki katlı nehir gemisi gövdesi (+x yanı için)
  return once('nehirGemisi' + v, () => {
    const k = new Kit(), W = 0xfbf6ea; k.add(box(5, 1.6, 15), v ? 0x2a7a4e : 0xb83a34, 0, 0.5, 0).add(box(5.2, 0.3, 15.2), ALTIN, 0, 1.4, 0); for (const y of [2.8, 5.6]) { k.add(box(4, 2.2, 12.6), W, 0.2, y, 0).add(box(5.2, 0.3, 14.4), W, 0, y + 1.3, 0); for (let i = 0; i < 6; i++) k.add(box(4.1, 1, 1), 0x3a5a7a, 0.2, y, -5 + i * 2).add(cyl(0.09, 0.09, 2.6, 5), W, -2.4, y, -6.4 + i * 2.5); } k.add(box(2.6, 2, 3.4), W, 0.2, 8, -3).add(box(2.7, 0.8, 3.5), 0x3a5a7a, 0.2, 8.2, -3); for (const z of [0, 1.8]) { k.add(cyl(0.42, 0.5, 5, 10), DARK, 0.2, 9.4, z); for (let i = 0; i < 8; i++) k.add(cone(0.18, 0.5, 4), ALTIN, 0.2 + Math.cos(i * 0.785) * 0.46, 12, z + Math.sin(i * 0.785) * 0.46); }
    return k.build();
  });
}

// ---------------- San Francisco: kızıl köprü ----------------
export const KIZ_HW = 6.6, KIZ_W = 16, KIZ_N = 8;
const KIZIL = 0xe2553a, KIZIL_D = 0xb83e2a;
export function kizilGeo(len = 160) { // köprü yolu: asfalt, şeritler, kızıl korkuluk kirişi
  len = Math.round(len);
  return once('kizil' + len, () => {
    const k = new Kit(), zc = -len / 2; k.add(box(13.4, 0.12, len), 0x6a6e7c, 0, -0.05, zc);
    for (const x of [-1.5, 1.5]) for (let z = -3; z > -len; z -= 7) k.add(box(0.2, 0.03, 3.6), WHITE, x, 0.03, z);
    for (const s of [-1, 1]) k.add(box(0.2, 0.03, len), TAXI, s * 4.7, 0.03, zc).add(box(1.3, 0.3, len), 0xb8bcc6, s * 6.0, 0.1, zc).add(box(0.5, 2.2, len), KIZIL_D, s * 7.0, -0.9, zc);
    for (let z = -8; z > -len; z -= 16) k.add(box(13.4, 0.04, 0.3), 0x50545f, 0, 0.02, z);
    return k.build();
  });
}
export function askiGeo(i = 0) { // yan: korkuluk, askı halatları ve ana halatın bu parçası. i: kuleden kuleye 8 parçadan kaçıncısı
  return once('aski' + i, () => {
    const k = new Kit(), W = KIZ_W, Y = q => 6 + 24 * ((q - 4) / 4) ** 2, y0 = Y(i), y1 = Y(i + 1), a = Math.atan2(y1 - y0, W);
    k.add(cyl(0.42, 0.42, Math.hypot(W, y1 - y0) + 0.2, 9), KIZIL, 0, (y0 + y1) / 2, 0, Math.PI / 2 + a); // ana halat: +z ucu y0, -z ucu y1
    for (let j = 0; j < 4; j++) { const u = (j + 0.5) / 4, h = y0 + (y1 - y0) * u; k.add(box(0.12, h, 0.12), KIZIL, 0, h / 2, W / 2 - u * W); }
    k.add(box(0.3, 0.24, W), KIZIL, 0, 1.9, 0).add(box(0.24, 0.2, W), KIZIL, 0, 0.5, 0); for (let j = 0; j < 16; j++) k.add(box(0.12, 1.5, 0.12), KIZIL, 0, 1.2, -7.5 + j);
    k.add(box(0.2, 5, 0.2), KIZIL_D, -0.8, 2.5, 4).add(box(1, 0.3, 0.6), KIZIL_D, -0.4, 5.1, 4).add(box(0.7, 0.2, 0.4), 0xffe8a0, -0.3, 4.9, 4);
    return k.build();
  });
}
export function kizKuleGeo() { // köprü kulesi: iki bacak, üst üste yatay bağlar (altı kameranın üstünde). Kapı olarak da kullanılır
  return once('kizKule', () => {
    const k = new Kit(); for (const s of [-1, 1]) { let y = 0; for (const [h, w] of [[13, 3.6], [11, 3.0], [9, 2.5], [6, 2]]) { k.add(box(w, h, w * 1.1), KIZIL, s * 8.6, y + h / 2, 0).add(box(w * 0.3, h, w * 1.16), KIZIL_D, s * 8.6, y + h / 2, 0); y += h; k.add(box(w + 0.5, 0.5, w * 1.1 + 0.5), KIZIL, s * 8.6, y, 0); } }
    for (const [y, h] of [[15.2, 3], [24.8, 2.6], [33.6, 2.2], [39, 1.6]]) { k.add(box(15.4, h, 2), KIZIL, 0, y, 0); for (let i = 0; i < 9; i++) k.add(box(0.5, h * 0.7, 2.1), KIZIL_D, -6 + i * 1.5, y, 0); } k.add(ball(0.5, 8, 6), 0xff3a2a, -8.6, 39.8, 0).add(ball(0.5, 8, 6), 0xff3a2a, 8.6, 39.8, 0);
    return k.build();
  });
}
export const BOYA = { r: 1.43, hd: 1.2, h: 7 };
export function boyaGeo(v = 0) { // boyacı iskelesi (engel): tekerlekli çelik iskele, kızıl boya kovaları, boyacı
  return once('boya' + v, () => {
    const k = new Kit(), C = [TAXI, 0x3a86e0, 0xf6f0e4][v % 3]; for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(box(0.18, 6, 0.18), C, a * 1.2, 3.2, b * 1.0).add(cyl(0.3, 0.3, 0.2, 9), DARK, a * 1.2, 0.3, b * 1.0, 0, 0, Math.PI / 2); for (const y of [1.2, 3.6, 6]) k.add(box(2.7, 0.2, 2.3), 0xc89a5e, 0, y, 0); for (const s of [-1, 1]) for (const y of [2.4, 4.8]) k.add(box(0.12, 3.1, 0.12), C, 0, y, s * 1.02, 0, 0, s * 0.84);
    k.add(box(2.5, 2.1, 0.2), KIZIL, 0, 2.4, 0.4).add(box(2.5, 2.1, 0.2), 0xd8d4cc, 0, 4.8, 0.4).add(box(1.4, 2.1, 0.22), KIZIL, -0.55, 4.8, 0.41); for (const x of [-0.8, 0.7]) k.add(cyl(0.34, 0.3, 0.6, 10), 0xd8dde6, x, 6.4, 0.4).add(cyl(0.3, 0.3, 0.08, 10), KIZIL, x, 6.72, 0.4);
    k.add(cyl(0.4, 0.45, 1, 8), 0xf6f0e4, 0, 6.6, -0.5).add(ball(0.36, 8, 6), 0xd8a074, 0, 7.3, -0.5).add(ball(0.4, 8, 6), TAXI, 0, 7.46, -0.5, 0, 0, 0, 1, 0.6, 1);
    return k.build();
  });
}
export const lambaGeo = (kirmizi = true) => once('lamba' + kirmizi, () => new Kit().add(ball(0.85, 12, 9), kirmizi ? 0xff3a2a : 0x50f080).add(tor(1.05, 0.12, 6, 18), WHITE, 0, 0, 0).build());
export function sisGeo(v = 0) { // sis topu
  return once('sis' + v, () => { const k = new Kit(), r = rng(v * 13 + 4); for (let i = 0; i < 13; i++) { const a = i * 2.4, R = 0.4 + r() * 1.1; k.add(ball(1.1 + r() * 0.7, 9, 7), i % 3 ? 0xf4f7fb : 0xe2e8f0, Math.cos(a) * R, 0.8 + i * 0.5, Math.sin(a) * 0.9, 0, 0, 0, 1.1, 0.85, 1); } return k.build(); });
}
export const DUBA = { r: 1.15, h: 7 };
export function dubaGeo(v = 0) { // dev trafik hunisi (engel)
  return once('duba' + v, () => {
    const k = new Kit(), C = [ORG, 0xff6a2a, 0xffa030][v % 3]; k.add(box(2.6, 0.4, 2.6), DARK, 0, 0.2, 0); for (let i = 0; i < 6; i++) k.add(cyl(1.1 - (i + 1) * 0.15, 1.1 - i * 0.15, 1.02, 16), i % 2 ? WHITE : C, 0, 0.9 + i * 1.02, 0); k.add(ball(0.42, 9, 7), v ? 0xffe070 : 0xff4a3a, 0, 6.7, 0); return k.build();
  });
}
export function cabrioGeo(v = 0) { // üstü açık araba (simit taşır)
  return once('cabrio' + v, () => {
    const k = new Kit(), A = [0xf0506a, 0x30b8b0, 0xffd24a][v % 3]; k.add(box(1.9, 0.7, 4.2), A, 0, 0.85, 0).add(box(1.8, 0.36, 1.2), A, 0, 1.26, -1.3).add(box(1.8, 0.4, 0.9), A, 0, 1.26, 1.6).add(box(1.94, 0.12, 4.24), WHITE, 0, 0.9, 0).add(box(1.6, 0.7, 0.08), GLASS, 0, 1.7, -0.66, 0.4).add(box(1.5, 0.5, 0.36), WHITE, 0, 1.4, 0.9); for (const s of [-1, 1]) { for (const z of [-1.4, 1.4]) k.add(cyl(0.42, 0.42, 0.3, 12), DARK, s * 0.86, 0.42, z, 0, 0, Math.PI / 2).add(cyl(0.24, 0.24, 0.34, 8), WHITE, s * 0.86, 0.42, z, 0, 0, Math.PI / 2); k.add(ball(0.18, 7, 5), 0xfff4c4, s * 0.64, 0.95, -2.1).add(cone(0.2, 0.7, 4), A, s * 0.8, 1.6, 2.0, 0.5); } return k.build();
  });
}

// ---------------- San Francisco: tramvay yokuşu ----------------
export const TYK_HW = 6.6, TYK_W = 14;
export function tyokusGeo(len = 160) { // tuğla yol, iki tramvay rayı, ortada halat yuvası
  len = Math.round(len);
  return once('tyokus' + len, () => {
    const k = new Kit(), zc = -len / 2, r = rng(len + 31); k.add(box(13.2, 0.1, len), 0xb0705a, 0, -0.05, zc); for (let z = -0.6; z > -len; z -= 1.6) for (let i = 0; i < 6; i++) if (r() < 0.5) k.add(box(1.5, 0.02, 0.6), [0xc07e66, 0xa4644e, 0xca8a70][Math.floor(r() * 3)], -4.4 + i * 1.76 + (Math.round(z / 1.6) % 2) * 0.5, 0.005, z);
    for (const x of [-3.8, -2.2, 2.2, 3.8]) k.add(box(0.12, 0.05, len), 0xc8ccd4, x, 0.03, zc); for (const x of [-3, 3]) k.add(box(0.16, 0.04, len), 0x50545f, x, 0.03, zc);
    for (const s of [-1, 1]) k.add(box(1.4, 0.34, len), 0xd0ccc4, s * 6.4, 0.1, zc).add(box(0.2, 0.36, len), 0xf0ece4, s * 5.7, 0.1, zc); return k.build();
  });
}
export function viktoryaGeo(v = 0) { // yan: cumbalı, sivri çatılı pastel evler ve merdivenleri (ön yüzü +x)
  return once('viktorya' + v, () => {
    const k = new Kit(), A = [[0xf6b8c0, 0xb85a78], [0xa8d8d0, 0x2f7a78], [0xf8e0a0, 0xc8783a], [0xc0c0f0, 0x5a58a8]][v % 4], B = [[0xa8d0f0, 0x3a6a9a], [0xf8c8a0, 0xb0583a], [0xc8e8b0, 0x4a8a50], [0xf0c0e0, 0x9a4a88]][v % 4], W = TYK_W;
    [A, B].forEach(([c, d], j) => { const z = -W / 4 + j * W / 2, w = W / 2 - 0.2; k.add(box(7, 13, w), c, -4.6, 6.5, z).add(cone(w * 0.72, 4.6, 4), d, -3.2, 15.2, z, 0, Math.PI / 4, 0, 0.9, 1, 1).add(box(0.5, 0.5, w + 0.3), WHITE, -1.0, 13, z).add(box(0.4, 0.4, w + 0.2), WHITE, -1.0, 8.8, z).add(box(0.4, 0.4, w + 0.2), WHITE, -1.0, 4.6, z);
      k.add(cyl(1.5, 1.5, 7.6, 6), c, -1.0, 8.6, z - 1.2).add(cone(1.8, 1.6, 6), d, -1.0, 13.2, z - 1.2); for (const y of [6.8, 10.8]) { for (const q of [-0.8, 0, 0.8]) k.add(box(0.1, 2, 0.66), 0xffe6a8, 0.32 - Math.abs(q) * 0.5, y, z - 1.2 + q, 0, -q * 0.9).add(box(0.14, 0.2, 0.9), WHITE, 0.36 - Math.abs(q) * 0.5, y - 1.1, z - 1.2 + q, 0, -q * 0.9); k.add(box(0.1, 2, 1.1), 0x4a6a8a, -1.04, y, z + 2).add(box(0.16, 2.3, 0.2), WHITE, -1.02, y, z + 1.35).add(box(0.16, 2.3, 0.2), WHITE, -1.02, y, z + 2.65); }
      k.add(box(0.1, 3, 1.5), d, -1.0, 3.3, z + 1.8).add(ball(0.14, 5, 4), TAXI, -0.9, 3.2, z + 2.3); for (let q = 0; q < 4; q++) k.add(box(0.7, 0.5 + q * 0.5, 1.9), 0xe8e0d4, 1.2 - q * 0.6, 0.25 + q * 0.25, z + 1.8); k.add(box(1.2, 2.2, 2.2), 0xd8d0c4, -0.6, 1.1, z - 1.4).add(box(0.1, 1.7, 1.7), 0x6a5a50, 0.04, 1, z - 1.4); k.add(ball(0.5, 7, 5), GRN, 0.7, 0.7, z - 3).add(ball(0.18, 5, 4), PINK, 1.0, 1.0, z - 2.9).add(ball(0.18, 5, 4), WHITE, 0.9, 1.0, z - 3.3); });
    return k.build();
  });
}
export function telGeo(v = 0) { // yolun üstünde fenerli tel (kameranın üstünde)
  return once('tel' + v, () => { const k = new Kit(); k.add(box(22, 0.08, 0.08), DARK, 0, 16.8, 0); for (let i = 0; i < 7; i++) { const x = -7.8 + i * 2.6, c = v ? [0xe8382e, 0xffb82e][i % 2] : [PINK, TEAL, TAXI][i % 3]; k.add(ball(0.75, 10, 7), c, x, 15.4, 0, 0, 0, 0, 1, 0.85, 1).add(cyl(0.36, 0.36, 0.2, 8), TAXI, x, 16.1, 0).add(cyl(0.3, 0.3, 0.16, 8), TAXI, x, 14.8, 0).add(box(0.06, 0.6, 0.06), DARK, x, 16.5, 0).add(cone(0.16, 0.7, 5), RED, x, 14.4, 0, Math.PI); } return k.build(); });
}
export function tykGateGeo() { // kapı: iki ejderhalı kırmızı kapı (altı kameranın üstünde)
  return once('tykGate', () => {
    const k = new Kit(), G = 0x2f8a6a; for (const s of [-1, 1]) { k.add(box(2, 14, 2), 0xd8382e, s * 8.6, 7, 0).add(box(2.8, 1.4, 2.8), 0xe8e0d0, s * 8.6, 0.7, 0).add(box(2.3, 0.6, 2.3), TAXI, s * 8.6, 12.4, 0).add(box(4, 1, 3), 0xd8382e, s * 12, 11.6, 0).add(cyl(0.7, 0.8, 11, 9), 0xd8382e, s * 13.2, 5.5, 0); const R = (x, y, w, d) => { k.add(box(w, 0.7, d), G, x, y, 0).add(box(w * 0.86, 0.9, d * 0.7), G, x, y + 0.7, 0).add(box(w * 0.7, 0.8, d * 0.4), 0x3fa07c, x, y + 1.4, 0); for (const q of [-1, 1]) k.add(cone(0.6, 2.2, 5), G, x + q * (w / 2 + 0.3), y + 0.7, 0, 0, 0, -q * 0.8); }; R(s * 12, 13, 6, 4.4); if (s > 0) R(0, 18.4, 20, 5); }
    k.add(box(19, 2.6, 1.6), 0xd8382e, 0, 15.4, 0).add(box(8, 1.9, 0.3), 0x2a4ab0, 0, 15.5, 0.9).add(box(8.4, 2.3, 0.2), TAXI, 0, 15.5, 0.76); for (let i = -1; i <= 1; i++) k.add(tor(0.62, 0.26, 6, 14), BAGEL, i * 2.2, 15.5, 1.1); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) k.add(ball(0.55 - i * 0.06, 8, 6), i % 2 ? TAXI : 0x3fc08a, s * (2 + i * 0.95), 21 + Math.sin(i * 1.3) * 0.5, 0); k.add(ball(0.8, 9, 7), TAXI, s * 1.2, 21.4, 0).add(ball(0.16, 5, 4), DARK, s * 0.9, 21.6, 0.65); }
    return k.build();
  });
}
// yan sokaktan geçen tramvay konvoyu: vagon x boyunca gider
export const VAGON = { half: 2.5, hd: 1.4, gap: 4.5, pitch: 5.4 };
export function vagonGeo(v = 0) {
  return once('vagon' + v, () => {
    const k = new Kit(), A = [0xa83038, 0x2a6a50, 0x2a4a8a][v % 3], L = VAGON.half * 2; k.add(box(L, 1.7, 2.6), A, 0, 1.5, 0).add(box(L + 0.1, 0.2, 2.7), TAXI, 0, 2.3, 0).add(box(L * 0.62, 2.6, 2.4), 0xf6e8c8, 0, 3.8, 0).add(box(L + 0.3, 0.3, 2.9), 0xf6ecd8, 0, 5.6, 0).add(box(L * 0.7, 0.7, 1.6), A, 0, 6.1, 0).add(box(L * 0.76, 0.16, 1.9), 0xf6ecd8, 0, 6.5, 0);
    for (const s of [-1, 1]) { for (let i = -1; i <= 1; i++) k.add(box(0.8, 1.5, 0.1), 0x4a6a8a, i * 1.02, 4.2, s * 1.22); for (const x of [-2.3, 2.3]) k.add(cyl(0.08, 0.08, 3.2, 6), TAXI, x, 4, s * 1.1); for (const x of [-1.5, 1.5]) k.add(cyl(0.6, 0.6, 0.24, 12), DARK, x, 0.62, s * 1.1, Math.PI / 2); k.add(box(2.4, 0.5, 0.1), TAXI, 0, 1.6, s * 1.33); for (const x of [-1.9, 1.9]) k.add(cyl(0.3, 0.34, 1, 8), [BLUE, PINK, GRN][(v + (x > 0 ? 1 : 0)) % 3], x, 3, s * 0.9).add(ball(0.28, 7, 5), [0xd8a074, 0x8a5a3a][(v + (s > 0 ? 1 : 0)) % 2], x, 3.8, s * 0.9); }
    k.add(ball(0.3, 8, 6), TAXI, 0, 6.8, 0); return k.build();
  });
}
export function tunelGeo() { // konvoyun girip çıktığı tünel ağzı (+x yanı için, ağzı -x'e bakar)
  return once('tunel', () => { const k = new Kit(); k.add(box(4.6, 9.4, 8.4), 0x8a5a4a, 3.1, 4.7, 0).add(box(4.8, 0.7, 8.8), 0xe8dcc8, 3.1, 9.5, 0).add(box(0.3, 6.9, 4.4), 0x1e2028, 0.72, 3.5, 0); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; k.add(box(0.5, 0.9, 1.1), i % 2 ? 0xe8dcc8 : 0xd0c0a8, 0.7, 6.3 + Math.sin(a) * 2, Math.cos(a) * 2.6, a); } for (const s of [-1, 1]) k.add(box(0.5, 6.6, 0.9), 0xe8dcc8, 0.7, 3.3, s * 2.6); k.add(ball(0.4, 8, 6), 0xffe070, 0.4, 8.6, 0); return k.build(); });
}
export const POSTA = { r: 1.15, h: 7 };
export function postaGeo(v = 0) { // dev posta kutusu / yangın musluğu (engel)
  return once('posta' + v, () => {
    const k = new Kit(); if (v % 3 < 2) { const C = v % 3 ? 0x2a9a6a : 0x2a5cc8; k.add(box(2, 3.9, 1.8), C, 0, 3.1, 0).add(cyl(1, 1, 1.8, 16), C, 0, 5.05, 0, Math.PI / 2).add(box(1.5, 0.5, 0.2), DARK, 0, 5, 0.92).add(box(1.7, 0.2, 0.4), 0xd8dde6, 0, 4.7, 1).add(box(1.4, 1.2, 0.1), WHITE, 0, 3, 0.94).add(tor(0.34, 0.14, 5, 12), BAGEL, 0, 3, 1.02); for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(box(0.3, 1.3, 0.3), C, a * 0.8, 0.65, b * 0.7); k.add(box(1, 0.7, 0.06), WHITE, 0.3, 6.3, 0, 0, 0.4, 0.3); }
    else { k.add(cyl(1.15, 1.25, 0.5, 14), TAXI, 0, 0.25, 0).add(cyl(0.8, 0.9, 3.8, 14), TAXI, 0, 2.4, 0).add(cyl(1.05, 1.05, 0.4, 14), 0xe0a010, 0, 4.4, 0).add(ball(0.9, 12, 8), TAXI, 0, 4.7, 0).add(cyl(0.3, 0.34, 0.8, 6), 0xe0a010, 0, 5.8, 0); for (const s of [-1, 1]) k.add(cyl(0.42, 0.42, 0.6, 10), 0xe0a010, s * 1.0, 3, 0, 0, 0, Math.PI / 2); k.add(cyl(0.55, 0.55, 0.7, 10), 0xe0a010, 0, 2.9, 0.95, Math.PI / 2); for (let i = 0; i < 5; i++) k.add(ball(0.3, 6, 5), 0x9adcf8, Math.cos(i * 1.257) * 0.5, 6.5, Math.sin(i * 1.257) * 0.5); }
    return k.build();
  });
}
export function miniTramGeo(v = 0) { // küçük halatlı tramvay (simit taşır)
  return once('miniTram' + v, () => { const k = new Kit(), A = [0xa83038, 0x2a4a8a, 0x2a6a50][v % 3]; k.add(box(1.9, 0.8, 3.8), A, 0, 0.8, 0).add(box(1.95, 0.14, 3.86), TAXI, 0, 1.16, 0).add(box(1.5, 0.7, 1.9), 0xf6e8c8, 0, 1.6, 0).add(box(2, 0.16, 4), 0xf6ecd8, 0, 2.05, 0); for (const s of [-1, 1]) { for (const z of [-1.8, 1.8]) k.add(cyl(0.05, 0.05, 0.9, 5), TAXI, s * 0.85, 1.6, z); for (const z of [-1.1, 1.1]) k.add(cyl(0.3, 0.3, 0.2, 10), DARK, s * 0.8, 0.3, z, 0, 0, Math.PI / 2); k.add(box(0.06, 0.4, 1.4), 0x4a6a8a, s * 0.76, 1.65, 0); } k.add(ball(0.2, 6, 5), 0xfff4c4, 0, 0.95, -1.95); return k.build(); });
}

// ---------------- San Francisco: iskeledeki foklar (kısa) ----------------
export const FOK = { r: 1.46, hd: 1.4, up: 0.9, down: -6.8 };
export function fokGeo(v = 0) { // dikilmiş dev fok (yüzü +z'de), burnunda top
  return once('fok' + v, () => {
    const k = new Kit(), C = [0x8a6a58, 0x6a7890, 0xa88464][v % 3], D = [0x6a4e40, 0x505c74, 0x88684c][v % 3]; k.add(ball(1.6, 13, 10), C, 0, 1.5, -0.3, 0, 0, 0, 1, 1, 1.25).add(ball(1.25, 12, 9), C, 0, 3.3, 0, 0, 0, 0, 1, 1.35, 1).add(ball(0.98, 12, 9), C, 0, 4.95, 0.25).add(ball(0.62, 10, 7), 0xd8c0a8, 0, 4.75, 0.95, 0, 0, 0, 1.1, 0.75, 0.8).add(ball(0.24, 7, 6), DARK, 0, 4.98, 1.45).add(ball(1.0, 11, 8), 0xd8c0a8, 0, 2.9, 0.55, 0, 0, 0, 0.8, 1.35, 0.8);
    for (const s of [-1, 1]) { k.add(ball(0.2, 7, 6), DARK, s * 0.46, 5.3, 1.0).add(ball(0.07, 5, 4), WHITE, s * 0.42, 5.38, 1.17).add(ball(0.8, 8, 6), D, s * 1.45, 1.9, 0.4, 0.5, 0, s * 0.7, 0.34, 1.15, 0.7); for (let i = 0; i < 2; i++) k.add(box(0.8, 0.03, 0.03), WHITE, s * 0.75, 4.7 - i * 0.14, 1.3, 0, s * 0.4, s * (0.1 - i * 0.2)); k.add(ball(0.7, 8, 5), D, s * 0.6, 0.6, -2.3, 0, s * 0.5, 0, 0.8, 0.3, 1.2); }
    for (let i = 0; i < 6; i++) k.add(ball(0.72, 9, 6), i % 2 ? WHITE : [RED, BLUE, TAXI][v % 3], 0, 6.55, 0.7, 0, i * 1.047, 0, 0.3, 1, 1); return k.build();
  });
}
export const iskelePadGeo = () => once('iskelePad', () => { const k = new Kit(); for (let i = 0; i < 6; i++) k.add(box(0.46, 0.3, 3.4), i % 2 ? 0xb8885a : 0xa8784c, -1.25 + i * 0.5, 0.75, 0); for (const z of [-1.2, 1.2]) k.add(box(3.1, 0.3, 0.4), 0x7a5638, 0, 0.5, z); for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(cyl(0.2, 0.2, 1.6, 7), 0x6a4a30, a * 1.45, 0.3, b * 1.6).add(cyl(0.24, 0.24, 0.12, 7), WHITE, a * 1.45, 1.1, b * 1.6); return k.build(); });

// ---------------- San Francisco: su ejderhası (kısa) ----------------
// gövde sudan kemer çizerek çıkar; her kemer iki şeridi örter. Yerel y=0 su, kemer z boyunca uzanır
export const EJDER = { hw: 2.6, half: 6.5 };
export function ejderKemerGeo(v = 0) {
  return once('ejderKemer' + v, () => {
    const k = new Kit(), N = 9; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI, y = -2.4 + Math.sin(a) * 8.2, z = Math.cos(a) * 6.2; k.add(ball(2.15, 12, 8), i % 2 ? 0xe0382e : 0xf04a34, 0, y, z, 0, 0, 0, 1.2, 0.92, 0.8).add(ball(1.5, 10, 7), 0xffd468, 0, y - 0.8 * Math.sin(a), z - 0.6 * Math.cos(a), 0, 0, 0, 1.1, 0.9, 0.9).add(cone(0.7, 1.7, 4), 0xffc21e, 0, y + Math.sin(a) * 1.7, z + Math.cos(a) * 1.9, Math.cos(a) * 1.4, 0, 0, 0.3, 1, 1); for (const s of [-1, 1]) k.add(ball(0.46, 7, 5), 0xffc21e, s * 2.3, y + 0.5, z, 0, 0, 0, 0.5, 1, 1); } return k.build();
  });
}
export function ejderBasGeo() { // ejderhanın başı (yüzü +z'de: martıya bakar)
  return once('ejderBas', () => {
    const k = new Kit(), R = 0xe0382e, Y = 0xffc21e; for (let i = 0; i < 5; i++) k.add(ball(1.5 - i * 0.04, 11, 8), i % 2 ? R : 0xf04a34, 0, -0.8 + i * 1.25, -1.6 + i * 0.42, 0, 0, 0, 1, 0.8, 1); k.add(ball(1.75, 13, 10), R, 0, 5.4, 0.4, 0, 0, 0, 1.05, 0.9, 1.15).add(ball(1.25, 11, 8), 0xf04a34, 0, 5.0, 2.0, 0, 0, 0, 1.05, 0.62, 1.1).add(box(1.9, 0.24, 1.5), 0x8a1a1a, 0, 4.5, 2.1).add(ball(1.05, 10, 7), Y, 0, 4.15, 1.8, 0, 0, 0, 1.05, 0.3, 1.1);
    for (const s of [-1, 1]) { k.add(ball(0.52, 9, 7), WHITE, s * 0.85, 6.4, 1.5).add(ball(0.26, 7, 5), DARK, s * 0.88, 6.4, 1.95).add(box(0.9, 0.24, 0.4), Y, s * 0.9, 6.95, 1.6, 0, 0, s * 0.4).add(cone(0.3, 2.2, 6), Y, s * 0.9, 7.4, -0.4, -0.5, 0, -s * 0.4).add(ball(0.24, 6, 5), DARK, s * 0.4, 5.5, 3.1).add(stick(V(s * 0.8, 5, 2.9), V(s * 2.4, 4.2, 3.4), 0.09, 5), Y); for (let i = 0; i < 4; i++) k.add(cone(0.16, 0.5, 4), WHITE, s * (0.3 + i * 0.2), 4.35, 3.1 - i * 0.5, Math.PI).add(cone(0.5, 1.8, 4), i % 2 ? Y : TEAL, s * 1.7, 5.8 - i * 0.6, -0.3 - i * 0.2, 0, 0, -s * 1.3, 1, 1, 0.3); } return k.build();
  });
}

// ---------------- Hawaii: yanardağ yolu ----------------
export const LAV_HW = 6.6, LAV_W = 14;
const BAZALT = 0x4a4450, BAZALT_D = 0x35303c, LAV = 0xff6a1a, LAV_A = 0xffc23a, EGRELTI = 0x3fa052;
export function lavYolGeo(len = 160) { // koyu taş yol, iki yanda akan lav, taşların arasında ince lav çatlakları
  len = Math.round(len);
  return slow('lavYol' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 57); k.add(box(11, 0.14, len), 0x5c5562, 0, -0.06, zc);
    for (let z = -2; (yield, z > -len + 1); z -= 3.2) for (let i = 0; i < 4; i++) k.add(cyl(1 + r() * 0.6, 1.2 + r() * 0.6, 0.06, 6), [0x6a6270, 0x554e5c, 0x746c7a][Math.floor(r() * 3)], -4 + i * 2.6 + r(), 0.02, z + r(), 0, r() * 3);
    for (let z = -6; (yield, z > -len + 4); z -= 9) { let x = -4.8, q = z; for (let i = 0; i < 5; i++) { const a = r() * 0.9 - 0.45; k.add(box(2.1, 0.05, 0.16), LAV, x + 0.9, 0.05, q, 0, a); x += 1.9; q -= Math.sin(a) * 1.9; } }
    for (const s of [-1, 1]) { k.add(box(1.9, 0.1, len), LAV, s * 6.3, 0, zc); for (let z = -1.5; (yield, z > -len); z -= 3) k.add(box(0.7 + r() * 0.7, 0.06, 1.7), LAV_A, s * (6 + r() * 0.6), 0.05, z).add(ico(0.5 + r() * 0.35), BAZALT, s * (5.3 + r() * 0.2), 0.12, z + 1.2, r() * 3, r() * 3); }
    return yield* k.buildSteps();
  });
}
const ico = r => new THREE.IcosahedronGeometry(r, 0);
export function lavYanGeo(v = 0) { // yan: bazalt yar, üstünden dökülen lav, eğreltiler (ön yüzü +x)
  return once('lavYan' + v, () => {
    const k = new Kit(), r = rng(v * 17 + 5); for (let i = 0; i < 7; i++) { const z = -6 + i * 2, h = 8 + r() * 7 + (v % 2 ? 2 : 0); k.add(cyl(1.5, 1.9, h, 6), i % 2 ? BAZALT : BAZALT_D, -2 - r() * 1.2, h / 2, z, 0, r()).add(cyl(1.2, 1.5, h * 0.6, 6), 0x5a5362, -0.4, h * 0.3, z + 0.9, 0, r()); if (v !== 1) k.add(ball(1.5, 7, 5), i % 3 ? EGRELTI : 0x2f8a4a, -2.4, h + 0.2, z, 0, 0, 0, 1, 0.5, 1); }
    if (v % 2 === 0) { const z = v ? 3 : -2; k.add(box(0.5, 9.6, 2.2), LAV, 0.9, 4.8, z).add(box(0.2, 9.4, 0.7), LAV_A, 1.2, 4.7, z + 0.4).add(ball(1.5, 8, 6), LAV, 0.6, 9.5, z, 0, 0, 0, 1, 0.6, 1).add(ball(1.7, 9, 5), LAV_A, 1.4, 0.2, z, 0, 0, 0, 1, 0.3, 1.2); }
    for (let i = 0; i < 3; i++) { const z = -4.6 + i * 4.4 + r(); for (let j = 0; j < 6; j++) { const a = j * 1.047; k.add(cone(0.24, 2, 4), j % 2 ? EGRELTI : 0x5fc06a, 0.7 + Math.cos(a) * 0.7, 0.9, z + Math.sin(a) * 0.7, Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); } if (i === v % 3) k.add(ball(0.34, 6, 5), 0xff5a8a, 1.1, 1.6, z); }
    return k.build();
  });
}
function tikiYuz(k, x, y, z, s, c = 0xb0703a) { // tiki yüzü: kaşlar, gözler, dişli ağız (yüzü +z'de)
  k.add(box(2.2 * s, 3.2 * s, 1.7 * s), c, x, y, z).add(box(2.4 * s, 0.4 * s, 1.9 * s), 0x8a5228, x, y + 1.5 * s, z).add(box(0.5 * s, 1.1 * s, 0.6 * s), 0xd89a5a, x, y + 0.2 * s, z + 0.95 * s).add(box(1.7 * s, 0.75 * s, 0.2 * s), 0x5a1a1a, x, y - 0.9 * s, z + 0.86 * s);
  for (const q of [-1, 1]) k.add(ball(0.36 * s, 8, 6), WHITE, x + q * 0.6 * s, y + 0.65 * s, z + 0.84 * s).add(ball(0.17 * s, 6, 5), DARK, x + q * 0.58 * s, y + 0.62 * s, z + 1.13 * s).add(box(0.85 * s, 0.24 * s, 0.4 * s), 0x6a3a1c, x + q * 0.6 * s, y + 1.12 * s, z + 0.9 * s, 0, 0, q * 0.35); for (let i = -2; i <= 2; i++) k.add(box(0.24 * s, 0.26 * s, 0.1 * s), WHITE, x + i * 0.32 * s, y - 0.68 * s, z + 0.98 * s).add(box(0.24 * s, 0.22 * s, 0.1 * s), WHITE, x + i * 0.32 * s, y - 1.14 * s, z + 0.98 * s);
}
export function lavGateGeo() { // kapı: iki yanda tiki sütunu, üstte köprü taşı (altı kameranın üstünde)
  return once('lavGate', () => {
    const k = new Kit(); for (const s of [-1, 1]) { k.add(box(4, 1.2, 3.6), BAZALT_D, s * 8.8, 0.6, 0); tikiYuz(k, s * 8.8, 3.8, 0, 1.4); tikiYuz(k, s * 8.8, 8.5, 0, 1.4, 0xc88048); k.add(cyl(1.5, 1.8, 4.6, 7), BAZALT, s * 8.8, 13, 0).add(cyl(1.7, 1, 1.2, 9), 0x8a5228, s * 11.4, 10.6, 0).add(cyl(0.3, 0.3, 10, 6), 0x8a5228, s * 11.4, 5, 0).add(cone(1.2, 2.6, 7), LAV, s * 11.4, 12.4, 0).add(cone(0.7, 1.8, 6), LAV_A, s * 11.4, 12.2, 0.4); }
    k.add(box(22, 2.8, 3), BAZALT, 0, 15.8, 0).add(box(20, 1.4, 2.4), BAZALT_D, 0, 17.8, 0).add(tor(1.15, 0.5, 8, 18), BAGEL, 0, 15.8, 1.6); for (let i = -4; i <= 4; i++) if (i) k.add(box(0.24, 1.9, 0.2), LAV, i * 2.1, 15.8, 1.52, 0, 0, i * 0.3).add(ball(0.9, 7, 5), EGRELTI, i * 2.3, 18.6, 0);
    return k.build();
  });
}
export const FISK = { r: 1.43, up: 0, down: -9.2 };
export function fiskGeo(v = 0) { // lav fıskiyesi: yerden fışkıran lav sütunu
  return once('fisk' + v, () => {
    const k = new Kit(), r = rng(v * 7 + 3); for (let i = 0; i < 6; i++) k.add(cyl(1.0 - i * 0.07, 1.1 - i * 0.07, 1.3, 9), i % 2 ? LAV : 0xff8a24, Math.sin(i * 1.7) * 0.12, 0.6 + i * 1.2, 0); k.add(cyl(0.5, 0.6, 7.6, 8), LAV_A, 0, 3.9, 0.62);
    for (let i = 0; i < 12; i++) { const a = i * 2.4, R = 0.7 + r() * 0.5; k.add(ball(0.34 + r() * 0.22, 7, 5), [LAV, LAV_A, 0xfff0a0][i % 3], Math.cos(a) * R, 6.6 + r() * 1.6, Math.sin(a) * R); } k.add(ball(1.15, 10, 7), LAV_A, 0, 7.5, 0, 0, 0, 0, 1, 0.8, 1); return k.build();
  });
}
export const agizGeo = () => once('agiz', () => { const k = new Kit(); k.add(cyl(1.3, 2.1, 0.8, 9), BAZALT, 0, 0.36, 0).add(cyl(1.12, 1.12, 0.12, 9), LAV, 0, 0.76, 0).add(cyl(0.6, 0.6, 0.14, 8), LAV_A, 0, 0.78, 0); for (let i = 0; i < 7; i++) k.add(ico(0.4), i % 2 ? BAZALT_D : 0x6a6270, Math.cos(i * 0.9) * 1.6, 0.5, Math.sin(i * 0.9) * 1.6); return k.build(); });
export const BAZ = { r: 1.2, h: 7.2 };
export function bazaltGeo(v = 0) { // lav çatlaklı bazalt sütunu (engel)
  return once('bazalt' + v, () => {
    const k = new Kit(); for (const [x, z, h] of [[0, 0, 7.1], [-0.75, 0.35, 5.6], [0.7, 0.45, 4.6], [0.35, -0.75, 6.2], [-0.5, -0.65, 4]]) k.add(cyl(0.62, 0.7, h, 6), [BAZALT, 0x5c5566, 0x6c6476][(v + Math.round(h)) % 3], x, h / 2, z, 0, v); for (let i = 0; i < 4; i++) k.add(box(0.13, 1.3, 0.1), i % 2 ? LAV : LAV_A, -0.1 + Math.sin(i * 2) * 0.16, 1.2 + i * 1.3, 0.95 - i * 0.1, 0, 0, i % 2 ? 0.5 : -0.5); k.add(ball(0.6, 7, 5), EGRELTI, 0, 7.1, 0, 0, 0, 0, 1, 0.5, 1); if (v) k.add(ball(0.24, 6, 5), [0xff5a8a, WHITE][v - 1], 0.3, 7.4, 0.3); return k.build();
  });
}
export function cipGeo(v = 0) { // tepesinde sörf tahtası olan cip (simit taşır)
  return once('cip' + v, () => {
    const k = new Kit(), A = [0x2ab0a8, 0xff8a3a, 0xf0506a][v % 3]; k.add(box(1.9, 0.8, 3.8), A, 0, 1, 0).add(box(1.7, 0.4, 1.1), A, 0, 1.55, -1.3).add(box(1.6, 0.5, 0.07), GLASS, 0, 1.95, -0.7, 0.25).add(box(1.8, 0.12, 2.3), WHITE, 0, 2.4, 0.5).add(ball(0.5, 12, 6), TAXI, 0, 2.6, 0.2, 0, 0, 0, 0.8, 0.16, 4).add(box(0.1, 0.05, 3.4), RED, 0, 2.7, 0.2); for (const s of [-1, 1]) { for (const z of [-1.25, 1.25]) k.add(cyl(0.5, 0.5, 0.36, 12), DARK, s * 0.92, 0.5, z, 0, 0, Math.PI / 2).add(cyl(0.22, 0.22, 0.4, 8), WHITE, s * 0.92, 0.5, z, 0, 0, Math.PI / 2); for (const z of [-0.55, 1.5]) k.add(box(0.1, 1.1, 0.1), WHITE, s * 0.82, 1.9, z); k.add(ball(0.2, 7, 5), 0xfff4c4, s * 0.6, 1.1, -1.95); } return k.build();
  });
}

// ---------------- Hawaii: ateşli luau gecesi ----------------
export const LUAU_W = 14;
export function luauYolGeo(len = 160) { // kumsal yolu: hasır serili orta, deniz kabuğu ve çiçek kenarlar
  len = Math.round(len);
  return slow('luauYol' + len, function* () {
    const k = new Kit(), zc = -len / 2, r = rng(len + 71); k.add(box(13.4, 0.1, len), 0xe8cc94, 0, -0.06, zc).add(box(9.6, 0.06, len), 0xc89a5e, 0, 0.01, zc); for (let z = -1; (yield, z > -len + 1); z -= 2) k.add(box(9.6, 0.03, 0.9), 0xd8ae70, 0, 0.04, z); for (const s of [-1, 1]) k.add(box(0.3, 0.06, len), 0xe2453a, s * 4.5, 0.05, zc).add(box(0.2, 0.06, len), 0xffc21e, s * 4.1, 0.05, zc);
    for (const s of [-1, 1]) for (let z = -1; (yield, z > -len); z -= 1.9) { const c = [0xff5a8a, 0xfff4e0, 0xffc21e, 0xff8a3a][Math.floor(r() * 4)]; for (let j = 0; j < 4; j++) k.add(ball(0.2, 5, 4), c, s * 5.7 + Math.cos(j * 1.57) * 0.24, 0.12, z + Math.sin(j * 1.57) * 0.24); k.add(ball(0.13, 5, 4), 0xffe070, s * 5.7, 0.24, z); }
    return yield* k.buildSteps();
  });
}
function palm(k, x, z, h, b = 0.1) { let px = x, py = 0; for (let i = 0; i < 6; i++) { k.add(cyl(0.3 - i * 0.02, 0.36 - i * 0.02, h / 6 + 0.1, 7), i % 2 ? 0x9a7248 : 0x8a6440, px, py + h / 12, z, 0, 0, -b * i * 0.3); px += b * i * 0.5; py += h / 6; } for (let i = 0; i < 8; i++) { const a = i * 0.785; for (let j = 0; j < 3; j++) k.add(box(1.5, 0.1, 0.9 - j * 0.2), i % 2 ? 0x3fa052 : 0x2f8a4a, px + Math.cos(a) * (0.7 + j * 1.2), py + 0.35 - j * j * 0.45, z + Math.sin(a) * (0.7 + j * 1.2), 0, -a, -0.15 - j * 0.35); } for (let i = 0; i < 3; i++) k.add(ball(0.34, 7, 5), 0x6a4426, px + Math.cos(i * 2.1) * 0.4, py - 0.2, z + Math.sin(i * 2.1) * 0.4); }
function hula(k, x, y, z, c, v = 0) { // hulacı: çimen etek, çiçek kolye (yüzü +x'te)
  const T = [0xc88a5a, 0xa86a42][v % 2]; k.add(cone(0.75, 1.3, 10), 0x9ac04a, x, y + 0.75, z).add(cyl(0.3, 0.34, 0.8, 8), T, x, y + 1.7, z).add(box(0.5, 0.26, 0.72), c, x, y + 1.85, z).add(ball(0.34, 8, 6), T, x, y + 2.45, z).add(ball(0.37, 8, 6), 0x2a1a14, x - 0.08, y + 2.55, z).add(tor(0.36, 0.1, 5, 12), c, x, y + 2.72, z, Math.PI / 2).add(tor(0.36, 0.11, 5, 12), 0xfff4e0, x + 0.05, y + 2.08, z, Math.PI / 2); for (const s of [-1, 1]) k.add(box(0.16, 0.16, 0.95), T, x + 0.1, y + 2.0 + s * 0.22, z + s * 0.72, -s * (0.5 * s + 0.1));
}
export function luauYanGeo(v = 0) { // yan: palmiye, meşale, saz kulübe veya hulacılar (ön yüzü +x)
  return once('luauYan' + v, () => {
    const k = new Kit(), C = [0xff5a8a, 0xffc21e, 0xff8a3a, 0xf6f0e4]; k.add(box(9, 0.2, 14), 0xe8cc94, -3.4, 0, 0); palm(k, -1.6, -5.2, 10 + v, 0.5); palm(k, -4.4, 5.4, 13, -0.4);
    for (const z of [-3.4, 3.4]) k.add(cyl(0.12, 0.14, 4.2, 6), 0x9a7248, 0.9, 2.1, z).add(cone(0.42, 0.9, 7), 0x8a5228, 0.9, 4.2, z, Math.PI).add(cone(0.36, 1.2, 6), LAV, 0.9, 5.2, z).add(cone(0.2, 0.8, 5), LAV_A, 1.05, 5.1, z);
    if (v % 2) { k.add(box(4.4, 3.4, 5), 0xc89a5e, -3.4, 1.7, 0); for (let i = 0; i < 6; i++) k.add(box(0.1, 3.4, 0.2), 0x9a7248, -1.16, 1.7, -2.3 + i * 0.92); k.add(cone(4.6, 3.4, 8), 0xd8b060, -3.4, 5, 0).add(cone(3.4, 2.6, 8), 0xc89a4a, -3.4, 6.2, 0).add(box(0.2, 1.3, 2.2), 0xffe6a0, -1.12, 1.9, 0).add(box(0.9, 0.2, 2.8), 0x9a7248, -0.8, 1.1, 0); for (let i = -1; i <= 1; i++) k.add(ball(0.3, 7, 5), 0x6a4426, -0.7, 1.4, i * 0.8).add(box(0.05, 0.5, 0.05), [RED, TAXI, TEAL][i + 1], -0.62, 1.8, i * 0.8, 0, 0, 0.3); }
    else { k.add(cyl(2.6, 2.8, 0.7, 14), 0x9a7248, -2.2, 0.35, 0); for (let i = 0; i < 3; i++) hula(k, -1.5 - Math.abs(i - 1) * 0.8, 0.7, (i - 1) * 1.8, C[(v + i) % 4], i + v); k.add(cyl(0.6, 0.5, 1.5, 10), 0x8a5228, -3.8, 1.4, 0).add(cyl(0.62, 0.62, 0.12, 10), 0xf6ecd0, -3.8, 2.2, 0); }
    return k.build();
  });
}
export const cicekTelGeo = (v = 0) => once('cicekTel' + v, () => { const k = new Kit(), C = v ? [0xff5a8a, 0xfff4e0] : [0xffc21e, 0xff8a3a]; k.add(box(20, 0.1, 0.1), EGRELTI, 0, 17, 0); for (let i = 0; i < 25; i++) { const x = -9 + i * 0.75, y = 16.9 - Math.abs(Math.sin(i * 0.5236)) * 1.7; k.add(ball(0.42, 6, 5), C[i % 2], x, y, 0).add(ball(0.18, 5, 4), 0xffe070, x, y, 0.36); } return k.build(); });
export function luauGateGeo() { // kapı: bambu direkler, saz çatı ve dev çiçekler (altı kameranın üstünde)
  return once('luauGate', () => {
    const k = new Kit(); for (const s of [-1, 1]) { for (const [x, z] of [[8, 0.7], [9.2, -0.6], [8.6, 0]]) { k.add(cyl(0.45, 0.5, 15, 8), 0xd8b45a, s * x, 7.5, z); for (let y = 2; y < 15; y += 2.6) k.add(cyl(0.54, 0.54, 0.2, 8), 0xa8843a, s * x, y, z); } tikiYuz(k, s * 11.4, 2.5, 0.6, 1.5, 0xb0703a); }
    k.add(box(22, 0.8, 1), 0xd8b45a, 0, 14.6, 0).add(box(22, 0.8, 1), 0xd8b45a, 0, 17.4, 0); for (let i = 0; i < 12; i++) k.add(box(1.9, 2.8, 3.4), i % 2 ? 0xd8b060 : 0xc89a4a, -10.5 + i * 1.9, 18.8, 0, 0.12); k.add(tor(1.1, 0.46, 8, 18), BAGEL, 0, 16, 0.6); for (const x of [-7, -4.6, -2.4, 2.4, 4.6, 7]) { const c = Math.abs(x) === 4.6 ? 0xfff4e0 : Math.abs(x) === 7 ? 0xffc21e : 0xff5a8a; for (let j = 0; j < 5; j++) k.add(ball(0.55, 7, 5), c, x + Math.cos(j * 1.257) * 0.66, 16 + Math.sin(j * 1.257) * 0.66, 0.7, 0, 0, 0, 1, 1, 0.5); k.add(ball(0.36, 6, 5), 0xffe070, x, 16, 1.05); }
    return k.build();
  });
}
export const DANS = { r: 1.43, R: 3, ball: 1.43 };
export function dansciGeo(v = 0) { // ateş dansçısı, yüksek davulun üstünde (yüzü +z'de)
  return once('dansci' + v, () => {
    const k = new Kit(), T = [0xc88a5a, 0xa86a42, 0xb87848][v % 3]; k.add(cyl(1.35, 1.1, 3, 14), 0x9a5228, 0, 1.5, 0).add(cyl(1.42, 1.42, 0.24, 14), 0xf6ecd0, 0, 3.05, 0); for (let i = 0; i < 8; i++) k.add(box(0.5, 0.5, 0.1), i % 2 ? TAXI : RED, Math.sin(i * 0.785) * 1.26, 1.6, Math.cos(i * 0.785) * 1.26, 0, i * 0.785, 0.785);
    for (const s of [-1, 1]) k.add(cyl(0.26, 0.24, 1.3, 7), T, s * 0.36, 3.8, 0).add(box(0.3, 1.5, 0.3), T, s * 0.85, 6.3, 0, 0, 0, -s * 0.5); k.add(cone(1, 1.3, 10), 0x9ac04a, 0, 4.5, 0).add(cyl(0.6, 0.46, 1.4, 9), T, 0, 5.6, 0).add(tor(0.5, 0.16, 5, 12), [0xff5a8a, 0xffc21e, 0xfff4e0][v % 3], 0, 6.1, 0.1, Math.PI / 2).add(ball(0.52, 9, 7), T, 0, 6.9, 0).add(ball(0.56, 9, 7), 0x2a1a14, 0, 7.05, -0.12); for (let i = 0; i < 5; i++) k.add(cone(0.16, 0.8, 5), i % 2 ? RED : TAXI, (i - 2) * 0.24, 7.7, 0, 0, 0, -(i - 2) * 0.25); for (const s of [-1, 1]) k.add(ball(0.08, 5, 4), WHITE, s * 0.2, 6.98, 0.48); k.add(box(0.3, 0.08, 0.06), WHITE, 0, 6.72, 0.5); return k.build();
  });
}
export function alevGeo() { // dönen ateş topu
  return once('alev', () => { const k = new Kit(); k.add(ball(1.2, 12, 9), LAV).add(ball(0.9, 10, 7), LAV_A, 0, 0.2, 0.5); for (let i = 0; i < 9; i++) { const a = i * 2.4; k.add(cone(0.42, 1.5, 6), i % 3 ? 0xff8a24 : LAV_A, Math.cos(a) * 0.8, 0.9 + (i % 3) * 0.3, Math.sin(a) * 0.7, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); } return k.build(); });
}
export const TIKI = { r: 1.2, h: 7 };
export function tikiGeo(v = 0) { // üst üste iki tiki yüzü (engel)
  return once('tiki' + v, () => { const k = new Kit(); k.add(cyl(1.3, 1.4, 0.4, 10), BAZALT, 0, 0.2, 0); tikiYuz(k, 0, 1.9, 0, 0.95, [0xb0703a, 0xc88048, 0x9a6a4a][v % 3]); tikiYuz(k, 0, 4.9, 0, 0.95, [0xc88048, 0x9a6a4a, 0xb0703a][v % 3]); for (let i = 0; i < 5; i++) k.add(cone(0.26, 1, 5), [RED, TAXI, TEAL][(v + i) % 3], (i - 2) * 0.42, 6.8 - Math.abs(i - 2) * 0.14, 0, 0, 0, -(i - 2) * 0.2); return k.build(); });
}
export function ananasGeo(v = 0) { // tekerlekli ananas arabası (simit taşır)
  return once('ananas' + v, () => { const k = new Kit(), A = [TEAL, RED, 0xff8a3a][v % 3]; k.add(box(1.9, 0.5, 3.2), 0x9a7248, 0, 0.8, 0).add(box(2, 0.2, 3.3), A, 0, 1.1, 0); for (const s of [-1, 1]) for (const z of [-1, 1]) k.add(cyl(0.45, 0.45, 0.24, 12), 0x8a5228, s * 1, 0.45, z, 0, 0, Math.PI / 2); for (const z of [-0.95, 0, 0.95]) { k.add(ball(0.52, 9, 7), 0xf0b02a, 0, 1.6, z, 0, 0, 0, 1, 1.1, 0.85); for (let i = 0; i < 4; i++) k.add(cone(0.14, 0.7, 4), 0x3fa052, Math.cos(i * 1.57) * 0.16, 2.3, z + Math.sin(i * 1.57) * 0.16, Math.sin(i * 1.57) * 0.4, 0, -Math.cos(i * 1.57) * 0.4); } return k.build(); });
}

// ---------------- Hawaii: dalga tüneli (kısa) ----------------
export const DALGA = { r: 1.46, hd: 1.3, up: 0, down: -9.5 };
export function dalgaGeo(v = 0) { // kabaran dalga parçası: martıya doğru kıvrılan köpüklü tepe, üstünde sörfçü
  return once('dalga' + v, () => {
    const k = new Kit(), C = [0x1670a8, 0x1a80b4, 0x2090c0, 0x2aa2ca, 0x3ab4d4, 0x56c6de, 0x7ad6e6]; for (let i = 0; i < 7; i++) k.add(ball(1.5, 14, 8), C[i], 0, 0.1 + i * 0.86, -1.3 + i * i * 0.035, 0, 0, 0, 1.12 - i * 0.015, 0.62, 1.15 - i * 0.07);
    for (let i = 0; i < 5; i++) { const q = i * 0.42; k.add(ball(0.78 - i * 0.06, 10, 7), i > 2 ? 0xffffff : 0x9ae2ee, 0, 5.9 + Math.sin(q + 0.6) * 0.95, 0.2 + i * 0.4, 0, 0, 0, 2.0, 0.8, 1); } for (let i = 0; i < 7; i++) k.add(ball(0.42 + (i % 2) * 0.12, 8, 6), i % 2 ? 0xffffff : 0xe6f8fc, -1.35 + i * 0.45, 6.0 - (i % 3) * 0.24, 1.9).add(ball(0.5, 8, 5), 0xf2fbfe, -1.35 + i * 0.45, 0.2, 1.2 + (i % 2) * 0.3); for (const x of [-0.95, 0, 0.95]) k.add(ball(0.16, 6, 5), 0xd0f2f8, x, 2.6, 0.2, 0, 0, 0, 1, 9, 1);
    const A = [RED, TAXI, PUR][v % 3], T = [0xc88a5a, 0xd8a074, 0x8a5a3a][v % 3]; k.add(ball(0.5, 10, 6), A, 0, 4.2, 1.7, 0.5, 0, 0.3, 0.8, 0.2, 2.2).add(box(0.5, 0.8, 0.4), [TEAL, RED, ORG][v % 3], 0, 4.8, 1.6).add(ball(0.3, 7, 5), T, 0, 5.5, 1.7).add(box(1.5, 0.16, 0.16), T, 0, 5, 1.7, 0, 0, 0.25); return k.build();
  });
}
export const kabartiGeo = () => once('kabarti', () => { const k = new Kit(); k.add(ball(1, 26, 9), 0x2296c4, 0, -0.2, -0.9, 0, 0, 0, 11, 2.1, 3.4).add(ball(1, 26, 9), 0x3ab0d2, 0, 0, -0.2, 0, 0, 0, 9.4, 1.7, 2.6); for (let i = 0; i < 26; i++) { const x = -9.4 + i * 0.75, e = Math.sqrt(Math.max(0, 1 - (x / 10) ** 2)); k.add(ball(0.5 + (i % 3) * 0.14, 8, 5), i % 2 ? 0xffffff : 0xe6f8fc, x, 0.3, e * 2.5 - 0.1, 0, 0, 0, 1.2, 0.7, 1); } return k.build(); }); // dalganın iki yana sönen eteği
export function tupGeo() { // dalganın tüneli: içinden geçilen su halkası
  return once('tup', () => { const k = new Kit(); k.add(tor(2.25, 0.62, 10, 28), 0x2aa2ca, 0, FLY, -0.5, 0, 0, 0, 1, 1.1, 2).add(tor(2.1, 0.42, 8, 28), 0x7ad6e6, 0, FLY, 0.7, 0, 0, 0, 1, 1.1, 1.4); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; k.add(ball(0.34 + (i % 3) * 0.08, 8, 6), 0xffffff, Math.cos(a) * 2.5, FLY + Math.sin(a) * 2.8, 0.8); } k.add(box(1.6, 2.8, 2), 0x2290c0, 0, 1, -0.2).add(ball(1.1, 8, 5), 0xeefafe, 0, 0, 0.4, 0, 0, 0, 1.4, 0.4, 1); return k.build(); });
}
const FLY = 5.15;

// ---------------- Hawaii: zıplayan balina (kısa) ----------------
export const KAMBUR = { hw: 2.6, hd: 2.6, x: 1.9 };
export function kamburGeo() { // kambur balina: boyu x ekseninde, başı +x'te
  return once('kambur', () => {
    const k = new Kit(), M = 0x3a6a9a, B = 0xe8f2f6; k.add(ball(2, 16, 11), M, 0, 0, 0, 0, 0, 0, 1.5, 1, 0.95).add(ball(1.85, 14, 9), B, 0.35, -0.45, 0, 0, 0, 0, 1.36, 0.82, 0.92).add(ball(1.2, 11, 8), M, -2.7, 0.35, 0, 0, 0, 0.2, 1.3, 0.7, 0.75).add(ball(0.7, 9, 6), M, -4, 0.9, 0, 0, 0, 0.4, 1.4, 0.6, 0.6).add(cone(0.5, 1.1, 5), M, -1.2, 2.1, 0, 0, 0, 0.5);
    for (const s of [-1, 1]) { k.add(ball(0.9, 9, 5), M, -5.0, 1.5, s * 0.95, 0, s * 0.6, 0.3, 0.75, 0.16, 1.2).add(ball(0.9, 9, 5), B, 0.4, -1.1, s * 2.2, s * 0.5, 0, 0.2, 0.7, 0.16, 1.5).add(ball(0.26, 8, 6), WHITE, 1.9, 0.5, s * 1.42).add(ball(0.14, 6, 5), DARK, 1.96, 0.52, s * 1.62).add(box(1.4, 0.12, 0.1), 0x24506e, 2.1, -0.1, s * 1.36, 0, s * 0.35, 0.2); for (let i = 0; i < 3; i++) k.add(box(2.6, 0.07, 0.1), 0xb8ccd8, 0.6, -1.0 - i * 0.28, s * (1.5 - i * 0.3)); } return k.build();
  });
}

export const ipGeo = () => once('ip', () => { const k = new Kit(); for (let i = 0; i < 6; i++) k.add(ball(0.13, 5, 4), i % 2 ? 0xf6ecd0 : 0xffc21e, 0, 0, 0.6 + i * 0.36); return k.build(); }); // ateş topunun zinciri (+z boyunca)

// önceden kurulacak çeşitler (main.js preBuild)
const R3 = [0, 1, 2], R4 = [0, 1, 2, 3];
const nyJobs = () => [
  () => caddeGeo(160), ...R4.map(v => () => panoGeo(v)), () => trafikGeo(0), () => trafikGeo(1), () => cadGateGeo(), ...R3.map(v => () => taksiGeo(v)), () => sinyalGeo(), ...R3.map(v => () => sosisGeo(v)), ...R3.map(v => () => okulGeo(v)),
  () => santiyeGeo(160), ...R4.map(v => () => iskeletGeo(v)), () => vincGeo(0), () => vincGeo(1), () => sanGateGeo(), () => kirisGeo(), ...R3.map(v => () => depoGeo(v)), ...R3.map(v => () => yukGeo(v)),
  ...R4.map(v => () => sismeGeo(v)), ...R3.map(v => () => cekiciGeo(v)), () => baskulKuleGeo(), () => kanatGeo(BAS.uzun), () => kanatGeo(BAS.kisa),
];
const noJobs = () => [
  () => cazGeo(160), ...R4.map(v => () => balkonGeo(v)), ...R3.map(v => () => boncukGeo(v)), () => cazGateGeo(), () => trombonGeo(), ...R3.map(v => () => cazciGeo(v)), ...R3.map(v => () => saksoGeo(v)), ...R3.map(v => () => caddeTramGeo(v)),
  () => bataklikGeo(160), ...R4.map(v => () => selviGeo(v)), () => yosunGeo(0), () => yosunGeo(1), () => batGateGeo(), ...R3.map(v => () => kurbagaGeo(v)), () => padGeo(), ...R3.map(v => () => mantarGeo(v)), ...R3.map(v => () => pervaneGeo(v)),
  () => maskeGeo(true), ...R3.map(v => () => maskeGeo(false, v)), () => sahneMavnaGeo(), () => carkGeo(), () => nehirGemisiGeo(0), () => nehirGemisiGeo(1),
];
const sfJobs = () => [
  () => kizilGeo(160), ...[0, 1, 2, 3, 4, 5, 6, 7].map(v => () => askiGeo(v)), () => kizKuleGeo(), ...R3.map(v => () => boyaGeo(v)), () => lambaGeo(true), () => lambaGeo(false), ...R3.map(v => () => sisGeo(v)), ...R3.map(v => () => dubaGeo(v)), ...R3.map(v => () => cabrioGeo(v)),
  () => tyokusGeo(160), ...R4.map(v => () => viktoryaGeo(v)), () => telGeo(0), () => telGeo(1), () => tykGateGeo(), ...R3.map(v => () => vagonGeo(v)), () => tunelGeo(), ...R3.map(v => () => postaGeo(v)), ...R3.map(v => () => miniTramGeo(v)),
  ...R3.map(v => () => fokGeo(v)), () => iskelePadGeo(), () => ejderKemerGeo(), () => ejderBasGeo(),
];
const hwJobs = () => [
  steps(() => lavYolGeo(160)), ...R3.map(v => () => lavYanGeo(v)), () => lavGateGeo(), ...R3.map(v => () => fiskGeo(v)), () => agizGeo(), ...R3.map(v => () => bazaltGeo(v)), ...R3.map(v => () => cipGeo(v)),
  steps(() => luauYolGeo(160)), ...R4.map(v => () => luauYanGeo(v)), () => cicekTelGeo(0), () => cicekTelGeo(1), () => luauGateGeo(), ...R3.map(v => () => dansciGeo(v)), () => alevGeo(), () => ipGeo(), ...R3.map(v => () => tikiGeo(v)), ...R3.map(v => () => ananasGeo(v)),
  ...R3.map(v => () => dalgaGeo(v)), () => tupGeo(), () => kabartiGeo(), () => kamburGeo(),
];
const JOBS = { newyork: nyJobs, neworleans: noJobs, sanfrancisco: sfJobs, hawaii: hwJobs };
export const usaJobs = (id) => (JOBS[id] || nyJobs)();
export const usaWarm = (vcMat, id) => usaJobs(id).map(j => new THREE.Mesh(j(), vcMat));
