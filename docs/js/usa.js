import * as THREE from 'three';
import { Kit } from './util.js';
import { stick } from './models.js';

// ---------------- Amerika modelleri (uzun yolculuklar ve kısa parçalar) ----------------
// brazil.js ile aynı kurallar: hepsi önbellekli, rastgelelik çeşidin kendi tohumundan, malzeme vcMat.
// Yönler: araçların burnu -z'de, yerel y=0 zemin. Uzun parçalar z=0'dan -len'e uzanır.
// Şeridi kesen her şey ya yerel 8,4'ün altında ya 12,5'in üstünde: kamera aradan geçer.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rng = (seed) => { let s = (seed * 2654435761 + 1013904223) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const cache = new Map();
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

// önceden kurulacak çeşitler (main.js preBuild)
const R3 = [0, 1, 2], R4 = [0, 1, 2, 3];
const nyJobs = () => [
  () => caddeGeo(160), ...R4.map(v => () => panoGeo(v)), () => trafikGeo(0), () => trafikGeo(1), () => cadGateGeo(), ...R3.map(v => () => taksiGeo(v)), () => sinyalGeo(), ...R3.map(v => () => sosisGeo(v)), ...R3.map(v => () => okulGeo(v)),
  () => santiyeGeo(160), ...R4.map(v => () => iskeletGeo(v)), () => vincGeo(0), () => vincGeo(1), () => sanGateGeo(), () => kirisGeo(), ...R3.map(v => () => depoGeo(v)), ...R3.map(v => () => yukGeo(v)),
  ...R4.map(v => () => sismeGeo(v)), ...R3.map(v => () => cekiciGeo(v)), () => baskulKuleGeo(), () => kanatGeo(BAS.uzun), () => kanatGeo(BAS.kisa),
];
const JOBS = { newyork: nyJobs };
export const usaJobs = (id) => (JOBS[id] || nyJobs)();
export const usaWarm = (vcMat, id) => usaJobs(id).map(j => new THREE.Mesh(j(), vcMat));
