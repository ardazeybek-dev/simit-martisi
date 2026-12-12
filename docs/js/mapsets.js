// ---------------- dünya haritası dioramaları ----------------
// Her şehrin simgesi, oyunun kendi modellerinden küçük bir maket: duran parçalar tek Kit gövdesinde birleşir (tek çizim çağrısı),
// yalnız kıpırdayanlar ayrı mesh (değirmen kanadı, horoncular). Her biri oyun ölçüsünde kurulur, sonra fit() ile haritadaki boyuna küçülür.
// userData.tick(dt, t): canlılık. Ayar: H (maketin haritadaki yüksekliği).
import * as THREE from 'three';
import { Kit, vcMat, teaGlassProfile, teaGlassLedTex } from './util.js';
import { makeKemenceci, makeWindmill, makeFalls, truvaGeo, bandirmaGeo, horonDancerGeo, BEACH_COLS, ckClock, konakTower, ringTex, planeGeo, kaleGeo } from './models.js';

const cyl = (rt, rb, h, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const mesh = (geo, shadow = true) => { const m = new THREE.Mesh(geo, vcMat); m.castShadow = shadow; m.receiveShadow = true; return m; };

// maketi h yüksekliğe ölçekler ama taban genişliği w'yi geçmez (komşu şehre taşmasın); tabanı y=0'a oturtur
export function fit(obj, h, w = 1.75) {
  const b = new THREE.Box3().setFromObject(obj), s = new THREE.Vector3(); b.getSize(s);
  const k = Math.min(h / Math.max(s.y, 1e-3), w / Math.max(s.x, s.z, 1e-3));
  const g = new THREE.Group(); g.add(obj); obj.scale.multiplyScalar(k);
  const b2 = new THREE.Box3().setFromObject(g); obj.position.y -= b2.min.y; obj.position.x -= (b2.min.x + b2.max.x) / 2; obj.position.z -= (b2.min.z + b2.max.z) / 2;
  return g;
}
function houseRing(k, n, r0, r1, cols, roof = 0xc0573e, skip = () => false) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.3, r = r0 + ((i * 37) % 10) / 10 * (r1 - r0), x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (skip(x, z)) continue;
    const h = 3 + ((i * 53) % 7) / 3, w = 3.4 + ((i * 29) % 5) / 4;
    k.add(box(w, h, w), cols[i % cols.length], x, h / 2, z, 0, a);
    k.add(new THREE.ConeGeometry(w * 0.78, 1.8, 4), roof, x, h + 0.9, z, 0, a + Math.PI / 4);
  }
}
// harita Truva Atı: oyuncak gibi dolgun (kalın bacaklar, tombul gövde, iri baş, koyu yele), tekerlekli tahta platformda. Yandan görünür, baş +x
function toyHorse(k, x, y, z, s) {
  const W1 = 0xb07a40, W2 = 0x96632f, DARK = 0x5a3a1c, band = (f, yy) => (Math.floor(yy * 1.6) % 2 ? W1 : W2);
  k.add(box(11 * s, 0.7 * s, 5.2 * s), W2, x, y + 1.15 * s, z);                                                             // platform
  for (const [dx, dz] of [[-3.8, 2.7], [3.8, 2.7], [-3.8, -2.7], [3.8, -2.7]]) k.add(cyl(1.05 * s, 1.05 * s, 0.4 * s, 14), DARK, x + dx * s, y + 1.05 * s, z + dz * s, Math.PI / 2).add(cyl(0.3 * s, 0.3 * s, 0.5 * s, 8), W1, x + dx * s, y + 1.05 * s, z + dz * s, Math.PI / 2); // tekerlekler
  for (const [dx, dz] of [[2.6, 1.15], [2.6, -1.15], [-2.6, 1.15], [-2.6, -1.15]]) k.add(box(1.25 * s, 3.4 * s, 1.25 * s), band, x + dx * s, y + 3.2 * s, z + dz * s).add(box(1.45 * s, 0.55 * s, 1.45 * s), DARK, x + dx * s, y + 1.75 * s, z + dz * s); // bacaklar, toynaklar
  const by = y + 6.4 * s;
  k.add(new THREE.CapsuleGeometry(2.25 * s, 4.6 * s, 6, 14), (f, yy) => (Math.floor((yy + 9) * 0.9) % 2 ? W1 : W2), x, by, z, 0, 0, Math.PI / 2); // gövde
  for (const dx of [-1.6, 1.6]) k.add(cyl(2.3 * s, 2.3 * s, 0.35 * s, 16), DARK, x + dx * s, by, z, 0, 0, Math.PI / 2);     // demir kuşaklar
  k.add(box(2.1 * s, 4.6 * s, 1.9 * s), band, x + 4.1 * s, by + 2.6 * s, z, 0, 0, -0.45)                                    // boyun
    .add(box(3.4 * s, 2.0 * s, 1.9 * s), W1, x + 5.9 * s, by + 4.9 * s, z, 0, 0, -0.25)                                      // baş
    .add(box(1.5 * s, 1.4 * s, 1.75 * s), W2, x + 7.3 * s, by + 4.4 * s, z, 0, 0, -0.25)                                     // burun
    .add(box(1.0 * s, 4.8 * s, 0.6 * s), DARK, x + 3.6 * s, by + 3.4 * s, z, 0, 0, -0.45)                                    // yele
    .add(box(0.7 * s, 3.4 * s, 0.6 * s), DARK, x - 4.1 * s, by - 1.2 * s, z, 0, 0, 0.35);                                    // kuyruk
  for (const sd of [-1, 1]) {
    k.add(new THREE.ConeGeometry(0.35 * s, 1.1 * s, 4), W2, x + 5.2 * s, by + 6.2 * s, z + sd * 0.55 * s)                  // kulaklar
      .add(new THREE.SphereGeometry(0.3 * s, 8, 6), 0x1a1410, x + 6.3 * s, by + 5.2 * s, z + sd * 0.96 * s)                // gözler
      .add(new THREE.SphereGeometry(0.12 * s, 6, 4), 0xffffff, x + 6.4 * s, by + 5.3 * s, z + sd * 1.08 * s)
      .add(box(1.8 * s, 1.3 * s, 0.08 * s), DARK, x - 0.2 * s, by - 0.4 * s, z + sd * 2.28 * s);                            // gizli kapak
  }
}
// taban: arka yarı deniz (z<0), ön yarı kara (üstü top, yanı side); flat: kara alçak
function seaBack(k, r, top, side) {
  k.add(new THREE.CylinderGeometry(r, r + 0.4, 0.6, 32, 1, false, Math.PI / 2, Math.PI), (f, y) => (y > 0.25 ? 0x3f9fd0 : 0x2f7fb0), 0, 0.3, 0);
  k.add(new THREE.CylinderGeometry(r, r + 0.4, 0.9, 32, 1, false, -Math.PI / 2, Math.PI), (f, y) => (y > 0.4 ? top : side), 0, 0.45, 0);
}
function waves(k, pts) { for (const [x, z] of pts) k.add(box(1.6, 0.06, 0.25), 0xffffff, x, 0.63, z); } // dalga köpüğü çizgileri
// ahşap gulet: kahve gövde, beyaz bant, iki direk, sarılı yelken; yandan (boyu x)
function gulet(k, x, z, ry = 0, s = 1) {
  const c = Math.cos(ry), sn = Math.sin(ry), P = (lx, lz) => [x + (lx * c + lz * sn) * s, z + (-lx * sn + lz * c) * s];
  k.add(box(7 * s, 1.2 * s, 2.2 * s), 0x8a5a32, x, 0.75, z, 0, ry).add(box(7.1 * s, 0.25 * s, 2.3 * s), 0xf6f4ee, x, 1.35, z, 0, ry).add(box(3 * s, 1 * s, 1.7 * s), 0xb07a48, ...[P(0.8, 0)].flatMap(([a, b]) => [a, 1.9, b]), 0, ry);
  for (const lx of [-1.6, 1.8]) { const [a, b] = P(lx, 0); k.add(cyl(0.07 * s, 0.08 * s, 5 * s, 5), 0x6a4a2c, a, 1.4 + 2.5 * s, b).add(box(0.25 * s, 0.25 * s, 1.6 * s), 0xf2ead6, a, 1.6 + 2 * s, b, 0, ry); }
  const [bx, bz] = P(-4, 0); k.add(new THREE.ConeGeometry(0.9 * s, 1.6 * s, 4), 0x8a5a32, bx, 0.85, bz, 0, ry, Math.PI / 2, 0.7, 1, 0.9);
}
function cypress(k, x, z, h) { k.add(new THREE.ConeGeometry(h * 0.16, h, 7), 0x2f6b3a, x, h / 2, z); }
function palm(k, x, z, h) {
  k.add(cyl(0.25, 0.4, h, 6), 0x8a6a45, x, h / 2, z, 0, 0, 0.08);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.add(box(0.5, 0.12, 3.2), 0x3f9a4a, x + Math.sin(a) * 1.3, h - 0.2, z + Math.cos(a) * 1.3, 0.35, a, 0); }
}
const plain = parts => { const g = new THREE.Group(); parts.forEach(p => g.add(p)); return g; };

export const DIORAMA = {
  istanbul() { // Galata Kulesi yamacında evler ve serviler
    const k = new Kit();
    k.add(cyl(13, 14, 1.2, 28), 0xd9c9a8, 0, 0.6, 0);
    k.add(cyl(4.4, 4.9, 4, 24), 0xc9b79b, 0, 3.2, 0);
    k.add(cyl(3.6, 4, 22, 24), 0xd5c4a6, 0, 16.2, 0);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; for (const yy of [9, 15, 21]) k.add(new THREE.PlaneGeometry(0.8, 1.5), 0x3d4a5e, Math.sin(a) * 3.88, yy, Math.cos(a) * 3.88, 0, a); }
    k.add(cyl(4.3, 3.7, 1, 24), 0xb9a78b, 0, 27.6, 0);
    k.add(cyl(3.4, 3.4, 3.2, 24), 0xe6dccb, 0, 29.6, 0);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.add(new THREE.PlaneGeometry(1, 2), 0x2f3a4a, Math.sin(a) * 3.43, 29.6, Math.cos(a) * 3.43, 0, a); }
    k.add(new THREE.ConeGeometry(3.9, 7.5, 24), 0x56677a, 0, 35, 0);
    k.add(cyl(0.12, 0.12, 2, 6), 0xd8b24a, 0, 39.5, 0);
    houseRing(k, 9, 8, 11.5, [0xf1d9b5, 0xe8a87c, 0xf3e6c4, 0xd98c6a, 0xfff2d8]);
    cypress(k, -6, -6, 9); cypress(k, 6.5, -5, 8);
    const g = plain([mesh(k.build())]); return { g, h: 2.2 };
  },
  izmir() { // Konak Meydanı: ortada Saat Kulesi, solda çinili Yalı Camii, palmiyeler, banklar; arkada körfez, vapur ve yelkenli
    const k = new Kit();
    seaBack(k, 13, 0xe8dcc0, 0xc9b994);
    k.add(box(26, 0.5, 1.1), 0xbfb39a, 0, 0.65, 0.2); for (let x = -12; x <= 12; x += 1.5) k.add(cyl(0.07, 0.07, 1, 5), 0x3a3f48, x, 1.4, 0.4); // Kordon taşı, korkuluk
    for (let x = -11; x <= 11; x += 2.2) for (let z = 2; z <= 11; z += 2.2) if (Math.hypot(x, z) < 12) k.add(box(2.05, 0.04, 2.05), (Math.round(x / 2.2) + Math.round(z / 2.2)) % 2 ? 0xe8dcc0 : 0xd8c8a6, x, 0.92, z); // meydan taşları
    konakTower(k, 1.5, 0.9, 5.6);
    // Yalı Camii: sekizgen, çini bantlı gövde, kurşun kubbe, ince minare
    k.add(cyl(2.4, 2.5, 3.2, 8), (f, y) => (y > 0.5 && y < 1.2 ? 0x2f7fc4 : 0xf1e6cf), -7.4, 2.5, 6.2).add(new THREE.SphereGeometry(2.3, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0x8c9cad, -7.4, 4.1, 6.2)
      .add(cyl(0.38, 0.45, 7.5, 10), 0xf1e6cf, -4.6, 4.6, 4.7).add(cyl(0.6, 0.45, 0.4, 10), 0xd9c9a8, -4.6, 6.6, 4.7).add(new THREE.ConeGeometry(0.42, 1.6, 10), 0x7f90a3, -4.6, 9.1, 4.7);
    for (const [x, z, h] of [[-10.6, 2.4, 9], [9.6, 2.2, 10], [9.2, 8.6, 8.5], [-3.2, 10.6, 8], [5.4, 11, 7.5]]) palm(k, x, z, h);
    for (const [x, z, r] of [[5.4, 2.4, 0], [-1.8, 2.4, 0], [-9.6, 9.2, 1.1]]) k.add(box(2.4, 0.25, 0.7), 0x9a6a3c, x, 1.4, z, 0, r).add(box(2.4, 0.6, 0.12), 0x9a6a3c, x, 1.75, z - 0.3, 0, r); // banklar
    // körfez: İzmir vapuru (beyaz-lacivert) ve yelkenli
    k.add(box(7.5, 1.3, 2.6), 0xf6f4ee, -3, 0.9, -6.5).add(box(7.6, 0.35, 2.7), 0x1f4f8a, -3, 0.45, -6.5).add(box(3.6, 1.2, 2.2), 0xf6f4ee, -2.6, 2.1, -6.5).add(box(3.7, 0.4, 2.3), 0x2b4560, -2.6, 2.3, -6.5).add(cyl(0.3, 0.32, 1.4, 8), 0xe5484d, -4.6, 3.2, -6.5);
    k.add(box(3.4, 0.7, 1.2), 0xf6f4ee, 6.5, 0.6, -8).add(cyl(0.06, 0.06, 6, 5), 0xd8d2c4, 6.5, 3.9, -8).add(new THREE.ConeGeometry(1.4, 4.8, 3), 0xfdfbf4, 7.2, 3.8, -8, 0, Math.PI / 2, 0, 0.35, 1, 1);
    waves(k, [[-9, -4], [2, -10], [9, -4.5], [-8, -10]]);
    return { g: plain([mesh(k.build())]), h: 2.1 };
  },
  antalya() { // Düden: falezden denize dökülen şelale; falezin üstünde çamlar ve Yivli Minare, önde turkuaz deniz, gulet, kumsalda şemsiyeler
    const f = makeFalls(); f.rotation.y = Math.PI / 2; f.position.z = -4.5; // su perdesi kameraya (+z) baksın
    for (const q of f.userData.foam.slice(3)) q.m.visible = false; // maket küçük: köpüğün üçü yeter
    const k = new Kit();
    k.add(cyl(13, 13.4, 0.6, 32), (f, y) => (y > 0.25 ? 0x3fc4d0 : 0x2a8fb0), 0, 0.3, 0);                                             // turkuaz koy
    k.add(new THREE.CylinderGeometry(13, 13.4, 1, 32, 1, false, Math.PI * 0.62, Math.PI * 0.32), (f, y) => (y > 0.45 ? 0xeedcb2 : 0xc9a87a), 0, 0.5, 0); // sağda kumsal
    for (const [x, z, c] of [[9.4, 3.4, 0xe5484d], [10.6, 0.6, 0x2f7fd6], [8, 6, 0xf2b22c]]) k.add(cyl(0.08, 0.08, 2.6, 4), 0xf4f1e8, x, 2.2, z).add(new THREE.ConeGeometry(1.5, 0.7, 10), (f) => ((f >> 1) % 2 ? 0xf8f6f0 : c), x, 3.4, z);
    gulet(k, -4, 5.6, 0.3);
    k.add(cyl(0.9, 1.1, 6, 12), (f) => ((f >> 1) % 2 ? 0xa8553d : 0x93462f), -7, 15.5, -7).add(new THREE.ConeGeometry(1, 2.6, 12), 0x7f90a3, -7, 19.8, -7); // Yivli Minare (falezin üstünde)
    waves(k, [[2, 8], [-9, 2], [6, 10.5]]);
    const g = plain([f, mesh(k.build())]);
    g.userData.tick = (dt, t) => { for (const q of f.userData.foam) if (q.m.visible) q.m.scale.setScalar(q.s * (0.85 + 0.2 * Math.sin(t * 3 + q.ph))); };
    return { g, h: 1.9 };
  },
  mugla() { // Bodrum: tepede yel değirmeni, yamaçta mavi kapılı beyaz kübik evler ve begonviller, önde marina: gulet ve Bodrum Cup yelkenlisi
    const w = makeWindmill(); w.rotation.y = Math.PI / 2; w.position.set(-1.5, 2.7, -3.2); // kanatlar kameraya baksın; tepenin üstünde
    const k = new Kit();
    seaBack(k, 9, 0xe9dcc2, 0xc9b994);
    k.add(new THREE.CylinderGeometry(2.8, 4.2, 1.8, 14), (f, y) => (y > 0.8 ? 0xc9b98c : 0xb39f74), -1.5, 1.8, -3.2);                      // değirmen tepesi
    for (const [x, z, sc] of [[-6.2, 2, 1], [5.2, 2.6, 0.95], [5.6, -2.2, 0.85], [-6.4, -2.6, 0.8], [1.2, 5.2, 0.75], [-3.2, 5.6, 0.8]]) {
      const hh = 2.6 * sc; k.add(box(3 * sc, hh, 3 * sc), 0xfbfbf6, x, 0.9 + hh / 2, z).add(box(0.8 * sc, 1.4 * sc, 0.1), 0x2f6fb5, x, 0.9 + 0.7 * sc, z + 1.52 * sc).add(box(3.1 * sc, 0.18, 3.1 * sc), 0xeeeee6, x, 0.9 + hh + 0.09, z);
      k.add(new THREE.IcosahedronGeometry(0.7 * sc, 0), 0xd94a8c, x + 1.3 * sc, 0.9 + hh * 0.75, z + 1.4 * sc, 0, 0, 0, 1, 0.8, 0.6); // begonvil
    }
    k.add(box(18, 0.4, 1), 0xbfb39a, 0, 0.8, 7.2);                                                                                            // marina rıhtımı (önde)
    gulet(k, -3.5, 9.2, 0, 0.8); k.add(box(3, 0.6, 1), 0x8a5a32, 4, 0.55, 9.3).add(cyl(0.06, 0.06, 5.5, 5), 0xd8d2c4, 4, 3.4, 9.3).add(new THREE.ConeGeometry(1.2, 4.4, 3), 0xfdfbf4, 4.5, 3.4, 9.3, 0, Math.PI / 2, 0, 0.35, 1, 1);
    const g = plain([w, mesh(k.build())]); const sails = w.userData.sails;
    g.userData.tick = dt => { sails.rotation.x += dt * 1.6; };
    return { g, h: 2.2 };
  },
  canakkale() { // Truva Atı taş kaidesinde, yanında küçük Saat Kulesi
    // arkada Boğaz (yarım disk deniz, üstünde küçük feribot), önde Kordon: taş meydan, basamaklı kaidede Truva Atı, sağda Saat Kulesi, selviler ve fenerler
    const k = new Kit(), SEA = 0x3f9fd0, GRASS = 0x7cc95a, SOIL = 0xb08a5a, STONE = 0xd9cfba, STONE2 = 0xbfb39a;
    k.add(new THREE.CylinderGeometry(13, 13.4, 0.6, 32, 1, false, Math.PI / 2, Math.PI), (f, y) => (y > 0.25 ? SEA : 0x2f7fb0), 0, 0.3, 0);       // Boğaz (arka yarı)
    k.add(new THREE.CylinderGeometry(13, 13.4, 0.9, 32, 1, false, -Math.PI / 2, Math.PI), (f, y) => (y > 0.4 ? GRASS : SOIL), 0, 0.45, 0);     // kıyı (ön yarı)
    k.add(box(26, 0.5, 1.2), STONE2, 0, 0.75, 0.2);                                                                                            // rıhtım taşı
    k.add(box(18, 0.12, 8), STONE, 0, 0.96, 5.2);                                                                                              // Kordon meydanı
    for (const [w, d, y] of [[13.4, 8.2, 1.2], [12.2, 7.4, 1.6]]) k.add(box(w, 0.4, d), y > 1.4 ? STONE : STONE2, -2, y, 5.2);                 // basamaklı kaide
    toyHorse(k, -2, 1.8, 5.2, 1);
    ckClock(k, 7.6, 0.9, 7.6, 0.5);
    for (const [x, z, h] of [[-11, 4.5, 5], [-10, 8.5, 4.2], [11, 2.6, 4.6], [10.4, 9.6, 3.8]]) k.add(new THREE.ConeGeometry(h * 0.17, h, 7), 0x2f6b3a, x, 0.9 + h / 2, z); // selviler
    for (const x of [-8.4, 4.4]) { k.add(cyl(0.1, 0.12, 2.6, 6), 0x3a3f48, x, 2.2, 1.2); k.add(new THREE.SphereGeometry(0.32, 8, 6), 0xfff1c8, x, 3.6, 1.2); } // fenerler
    // feribot: beyaz gövde, kırmızı bant, köprüüstü
    k.add(box(7, 1.2, 2.4), 0xf6f4ee, 2, 0.9, -7).add(box(7.1, 0.3, 2.5), 0xc8352e, 2, 1.25, -7).add(box(3, 1.2, 2), 0xf6f4ee, 2.6, 2.1, -7).add(box(3.1, 0.35, 2.1), 0x2b4560, 2.6, 2.2, -7).add(cyl(0.25, 0.3, 1.2, 8), 0xc8352e, 1.2, 3, -7);
    for (const x of [-6, -9.5, 7.5]) k.add(box(1.6, 0.06, 0.25), 0xffffff, x, 0.62, -4 - Math.abs(x) * 0.3); // dalga köpüğü
    return { g: plain([mesh(k.build())]), h: 2.2 };
  },
  trabzon() { // yaylada horon: çimenli düzlükte el ele yedi oyuncu ritimle zıplar; çevrede ahşap yayla evi, kemençeci kütükte, çamlar, fındık çalıları, çit
    const g = new THREE.Group(), n = 7, list = [], R = 3.1, S = 1.45;
    const k = new Kit();
    k.add(cyl(6.6, 7, 0.8, 32), (f, y) => (y > 0.35 ? 0x6aa84f : 0x8a6a45), 0, 0.4, 0);
    k.add(cyl(R + 0.9, R + 0.9, 0.06, 28), 0x84bf5e, 0, 0.82, 0);                                                                                     // oyun alanı (açık çimen)
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; if (Math.abs(a - Math.PI) < 0.5) continue; k.add(cyl(0.07, 0.08, 0.9, 5), 0x7a5634, Math.sin(a) * 6.3, 1.2, Math.cos(a) * 6.3); } // çit direkleri
    k.add(box(3.4, 2, 2.6), 0x9a6a3c, -4.4, 1.8, -3.6).add(new THREE.ConeGeometry(2.7, 1.4, 4), 0x5a3a24, -4.4, 3.5, -3.6, 0, Math.PI / 4).add(box(0.7, 1.1, 0.06), 0x3a2618, -4.4, 1.35, -2.28); // yayla evi
    for (const [x, z, h] of [[4.6, -3.6, 3.6], [5.4, -1.2, 2.8], [3.2, -5.2, 3]]) k.add(new THREE.ConeGeometry(h * 0.28, h, 7), 0x2c6a36, x, 0.8 + h / 2, z); // çamlar
    for (const [x, z] of [[-5.6, 1.6], [-5, 3.6], [5.4, 2.8]]) k.add(new THREE.IcosahedronGeometry(0.55, 0), 0x4f8a3a, x, 1.1, z, 0, 0, 0, 1.3, 0.8, 1.2); // fındık çalıları
    k.add(cyl(0.45, 0.5, 0.6, 8), 0x7a5634, 0, 1.1, 5.4);                                                                                              // kemençecinin kütüğü
    g.add(mesh(k.build(), false));
    const km = makeKemenceci().mesh; km.scale.setScalar(S * 0.95); km.position.set(0, 1.4, 5.4); km.rotation.y = Math.PI; g.add(km); // kemençeci halkaya bakar
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, m = mesh(horonDancerGeo(i % BEACH_COLS.length)); m.scale.setScalar(S);
      m.position.set(Math.sin(a) * R, 0.85, Math.cos(a) * R); m.rotation.y = a + Math.PI / 2; // yüzü halkanın yönüne
      g.add(m); list.push({ m, a });
    }
    g.userData.tick = (dt, t) => {
      const spin = t * 0.35;
      list.forEach(({ m, a }, i) => { const b = a + spin; m.position.set(Math.sin(b) * R, 0.85 + Math.max(0, Math.sin(t * 7 + i * 0.9)) * 0.45, Math.cos(b) * R); m.rotation.y = b + Math.PI / 2; });
    };
    return { g, h: 1.4 };
  },
  samsun() { // Bandırma Vapuru limanda
    const ship = mesh(bandirmaGeo());
    const b = new THREE.Box3().setFromObject(ship), s = new THREE.Vector3(); b.getSize(s);
    if (s.z > s.x) ship.rotation.y = Math.PI / 2; // yandan görünsün
    const L = Math.max(s.x, s.z), k = new Kit();
    k.add(cyl(L * 0.62, L * 0.64, 0.6, 28), 0x48b4d8, 0, 0.3, 0);
    k.add(box(L * 1.05, 1.6, 3), 0xb8ad98, 0, 0.8, -L * 0.24); // rıhtım
    const g = plain([ship, mesh(k.build(), false)]); ship.position.y = 0.2;
    g.userData.tick = (dt, t) => { ship.rotation.z = Math.sin(t * 1.2) * 0.02; ship.position.y = 0.2 + Math.sin(t * 1.5) * 0.15; };
    return { g, h: 1.5 };
  },
  mersin() { // Kızkalesi: denizde kayalık adacık, köşeleri yuvarlak burçlu sur, iki kemerli kapı; kıyıda iki Soli sütunu
    const k = new Kit();
    k.add(cyl(13, 13.4, 0.6, 28), 0x48b4d8, 0, 0.3, 0);
    k.add(box(24, 1.4, 5), 0xe6d6ae, 0, 0.7, 8);
    for (const x of [-6, -3, 6]) k.add(cyl(0.45, 0.5, x === -3 ? 2.2 : 4.2, 10), 0xe8dcc4, x, 1.4 + (x === -3 ? 1.1 : 2.1), 8).add(box(1.2, 0.3, 1.2), 0xe8dcc4, x, x === -3 ? 3.5 : 5.6, 8);
    const q = kaleGeo(0, true);
    for (const g of [q.body, q.front, q.back]) k.add(g, null, 0, 0.5, -1.5, 0, 0.3, 0, 0.56);
    const g = plain([mesh(k.build())]);
    g.userData.tick = (dt, t) => { g.position.y = Math.sin(t * 1.1) * 0.03; };
    return { g, h: 3.4 };
  },
  rize() { // çay bardağı kule: LED'li ince belli bardak, kırmızı tabak, denize doldurulmuş sette pist ve kalkan minik uçak; ışık halkası bardağı tırmanır
    const k = new Kit();
    k.add(cyl(13, 13.4, 0.6, 28), (f, y) => (y > 0.25 ? 0x7cc95a : 0xb08a5a), 0, 0.3, 0);   // kara: havalimanı ve kule çimenin üstünde
    for (const [x0, x1] of [[-12, -7.4], [7.4, 12]]) for (let z = -7; z <= 1; z += 1.6) if (Math.hypot(x0 < 0 ? x0 + 1 : x1 - 1, z) < 12) k.add(box(x1 - x0, 0.5, 0.8), 0x3f8a36, (x0 + x1) / 2, 0.85, z); // kenarlarda çay sıraları
    k.add(box(24, 1.4, 6), 0x9a9890, 0, 0.7, 6.5).add(box(22, 0.1, 2.4), 0x3d4046, 0, 1.45, 6.5); // dolgu ve pist
    for (let x = -9; x <= 9; x += 3) k.add(box(1.4, 0.12, 0.3), 0xf4f4ee, x, 1.5, 6.5);
    k.add(cyl(6.2, 6.6, 1.6, 24), 0x9a9890, 0, 0.8, -2).add(cyl(4.6, 4, 0.6, 24), 0xc8241c, 0, 1.9, -2).add(new THREE.TorusGeometry(4.55, 0.16, 6, 28), 0xf6f2ea, 0, 2.2, -2, Math.PI / 2);
    const S = 1.25, led = new THREE.Mesh(new THREE.LatheGeometry(teaGlassProfile().map(p => new THREE.Vector2(p.x * S, p.y * S + 2.2)), 28), new THREE.MeshBasicMaterial({ map: teaGlassLedTex() }));
    { const pr = teaGlassProfile(), q = pr[pr.length - 4]; k.add(new THREE.CircleGeometry(q.x * S * 0.99, 28), 0x7a2412, 0, q.y * S + 2.2, -2, -Math.PI / 2); } // bardağın ağzında demli çay (üstten bakınca bardak boş görünmesin)
    led.position.z = -2; led.castShadow = true; led.userData.greyMat = new THREE.MeshBasicMaterial({ map: teaGlassLedTex(true) }); // kilitliyken gri (worldmap swapMat)
    const tex = ringTex(true); tex.repeat.y = 2;
    const ring = new THREE.Mesh(new THREE.LatheGeometry(teaGlassProfile().map(p => new THREE.Vector2(p.x * S * 1.03, p.y * S + 2.2)), 28), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.position.z = -2; ring.userData.greyHide = true;
    const plane = mesh(planeGeo()); plane.scale.setScalar(0.55); plane.rotation.y = -Math.PI / 2; // burun +x: pist boyunca
    const g = plain([mesh(k.build()), led, ring, plane]);
    let px = -10, wait = 1;
    g.userData.tick = (dt, t) => {
      tex.offset.y -= dt * 0.7; // halkalar bardağı tırmanır
      if ((wait -= dt) > 0) { plane.position.set(-10, 1.5, 6.5); plane.rotation.z = 0; return; }
      px += dt * (4 + (px + 10) * 0.9); plane.position.x = px; // pistte hızlanır, kalkar, tırmanır
      if (px > 0) { plane.position.y = 1.5 + (px * 0.35) ** 1.4; plane.rotation.z = 0.25; }
      if (px > 22) { px = -10; wait = 3 + Math.random() * 3; }
    };
    return { g, h: 2.3 };
  },
  tokyo() { // ortada kırmızı-beyaz Tokyo Kulesi, arkasında gökdelenler; çevresinde yükseltilmiş halka rayda dönen Shinkansen
    const k = new Kit();
    k.add(cyl(13, 13.4, 1, 32), 0x8f969e, 0, 0.5, 0).add(cyl(9.2, 9.2, 0.06, 32), 0x6fb85a, 0, 1.03, 0); // yol ve park
    for (const [x, z] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) k.add(box(1.1, 12, 1.1), 0xe2482f, x * 0.92, 6.6, z * 0.92, z > 0 ? -0.2 : 0.2, 0, x > 0 ? 0.2 : -0.2); // açık bacaklar (tepede birleşir)
    k.add(box(4.6, 0.9, 4.6), 0xf6f4ee, 0, 12.2, 0);
    for (let i = 0; i < 5; i++) { const y0 = 12.6 + i * 1.8, r0 = 2.4 - i * 0.26; k.add(new THREE.CylinderGeometry(r0 - 0.26, r0, 1.8, 4), i % 2 ? 0xf6f4ee : 0xe2482f, 0, y0 + 0.9, 0, 0, Math.PI / 4); } // turuncu-beyaz kuşaklar
    k.add(box(2.6, 1.2, 2.6), 0xf6f4ee, 0, 22.1, 0);
    for (let i = 0; i < 4; i++) { const y0 = 22.7 + i * 1.75, r0 = 1.0 - i * 0.15; k.add(new THREE.CylinderGeometry(r0 - 0.15, r0, 1.75, 4), i % 2 ? 0xf6f4ee : 0xe2482f, 0, y0 + 0.875, 0, 0, Math.PI / 4); }
    k.add(cyl(0.12, 0.16, 3.5, 6), 0xf6f4ee, 0, 31.4, 0);
    const towers = [[-6.5, -4, 3.2, 17, 0x9fb4c8], [-3.4, -7.2, 2.8, 22, 0x7f95ac], [3.8, -7, 3.4, 19, 0xb5c3d1], [6.8, -3.6, 2.6, 14, 0x8aa0b6], [-7.2, 1.6, 2.4, 10, 0xc9d3dc], [7, 2.2, 2.2, 9, 0xa9b9c9]];
    for (const [x, z, w, h, c] of towers) {
      k.add(box(w, h, w), c, x, 1 + h / 2, z);
      for (let y = 2.4; y < h; y += 1.6) k.add(box(w + 0.06, 0.5, w + 0.06), 0x2f3e52, x, 1 + y, z); // kat kat cam bantlar
      k.add(box(w * 0.6, 0.6, w * 0.6), 0xe6ebf0, x, 1.3 + h, z);
    }
    // yükseltilmiş halka ray: ayaklar + beton kiriş
    const R = 11;
    k.add(new THREE.TorusGeometry(R, 0.45, 4, 48), 0xd9dde2, 0, 3.1, 0, Math.PI / 2);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.add(box(0.5, 2.6, 0.5), 0xbfc5cc, Math.sin(a) * R, 1.8, Math.cos(a) * R); }
    // Shinkansen: üç vagon halkanın üstünde (önceden kavise dizilmiş), grup döner
    const tk = new Kit(), cars = 3, step = 0.36;
    for (let i = 0; i < cars; i++) {
      const a = i * step, x = Math.sin(a) * R, z = Math.cos(a) * R;
      tk.add(box(1.6, 1.4, 3.6), 0xfafafa, x, 4.1, z, 0, a + Math.PI / 2).add(box(1.64, 0.22, 3.64), 0x1d5fb4, x, 3.85, z, 0, a + Math.PI / 2); // mavi şerit
      for (const s of [-1, 1]) tk.add(box(0.05, 0.35, 2.8), 0x2a3646, x + Math.sin(a) * 0.81 * s, 4.45, z + Math.cos(a) * 0.81 * s, 0, a + Math.PI / 2); // pencere şeridi
    }
    { const a = -0.24, x = Math.sin(a) * R, z = Math.cos(a) * R; tk.add(new THREE.SphereGeometry(1, 10, 8), 0xfafafa, x, 4.0, z, 0, a + Math.PI / 2, 0, 0.8, 0.68, 1.5); } // uzun yuvarlak burun
    const train = mesh(tk.build());
    const g = plain([mesh(k.build()), train]);
    g.userData.tick = (dt, t) => { train.rotation.y = -t * 0.45; };
    return { g, h: 2.3 };
  },
  kyoto() { // beş katlı pagoda, kırmızı torii, akçaağaçlar
    const k = new Kit();
    k.add(cyl(13, 13.4, 1, 28), 0xcdbf9f, 0, 0.5, 0);
    k.add(box(7, 1.2, 7), 0x8f8a80, 0, 1.6, -1);
    for (let i = 0; i < 5; i++) {
      const w = 5.6 - i * 0.7, y = 2.2 + i * 4;
      k.add(box(w * 0.62, 3, w * 0.62), 0xa3382c, 0, y + 1.5, -1).add(new THREE.ConeGeometry(w * 0.78, 1.5, 4), 0x3b3f46, 0, y + 3.5, -1, 0, Math.PI / 4);
    }
    k.add(cyl(0.12, 0.2, 4.5, 6), 0xc9a14a, 0, 24.3, -1);
    k.add(cyl(0.4, 0.45, 7, 8), 0xe0412c, -3.6, 4.5, 8).add(cyl(0.4, 0.45, 7, 8), 0xe0412c, 3.6, 4.5, 8).add(box(10, 0.8, 0.9), 0x2b2b2b, 0, 8.4, 8).add(box(8.6, 0.5, 0.6), 0xe0412c, 0, 7.1, 8); // torii
    for (const [x, z] of [[-8, -4], [8, -5], [-8.5, 4], [8.5, 4.5]]) k.add(cyl(0.3, 0.4, 2.4, 5), 0x6a4a30, x, 2.2, z).add(new THREE.IcosahedronGeometry(2.4, 0), 0xd8452e, x, 4.6, z);
    return { g: plain([mesh(k.build())]), h: 2.2 };
  },
  osaka() { // taş kaide üstünde beyaz duvarlı, yeşil çatılı Osaka Kalesi
    const k = new Kit();
    k.add(cyl(13, 13.4, 1, 28), 0x4f9fd0, 0, 0.5, 0).add(cyl(10, 10, 0.2, 28), 0x7cbf62, 0, 1.1, 0); // hendek ve bahçe
    k.add(new THREE.CylinderGeometry(6, 7.6, 4.5, 4), 0x9b968c, 0, 3.4, 0, 0, Math.PI / 4);
    for (let i = 0; i < 4; i++) {
      const w = 7.4 - i * 1.4, y = 5.6 + i * 3.6;
      k.add(box(w, 2.6, w * 0.8), 0xf5f2ea, 0, y + 1.3, 0).add(new THREE.CylinderGeometry(w * 0.36, w * 0.82, 1.2, 4), 0x3f8f78, 0, y + 3.1, 0, 0, Math.PI / 4);
    }
    k.add(box(1.4, 0.6, 0.4), 0xd9b03a, -0.9, 20.3, 0).add(box(1.4, 0.6, 0.4), 0xd9b03a, 0.9, 20.3, 0); // altın balıklar
    for (const [x, z] of [[-8, 5], [8, 5.5], [-8.5, -5], [8, -6]]) k.add(new THREE.IcosahedronGeometry(1.8, 0), 0xf4b8c8, x, 3.2, z).add(cyl(0.25, 0.3, 1.6, 5), 0x6a4a30, x, 1.8, z); // kiraz ağaçları
    return { g: plain([mesh(k.build())]), h: 2.2 };
  },
  sapporo() { // karlı meydanda saat kulesi, kardan adam, karlı çamlar
    const k = new Kit();
    k.add(cyl(13, 13.4, 1.2, 28), 0xf4f8fc, 0, 0.6, 0);
    k.add(box(9, 6, 6), 0xf2efe6, 0, 4.2, -2).add(new THREE.ConeGeometry(6.6, 3, 4), 0xb7463a, 0, 8.7, -2, 0, Math.PI / 4, 0, 1, 1, 0.7);
    k.add(box(3, 7, 3), 0xf2efe6, 0, 11.5, -2).add(cyl(1.1, 1.1, 0.2, 16), 0xfdfdf8, 0, 12.5, -0.45, Math.PI / 2).add(new THREE.ConeGeometry(2.3, 3, 4), 0xb7463a, 0, 16.5, -2, 0, Math.PI / 4);
    k.add(new THREE.SphereGeometry(1.6, 10, 8), 0xffffff, 6, 2.6, 6).add(new THREE.SphereGeometry(1.1, 10, 8), 0xffffff, 6, 4.9, 6).add(new THREE.ConeGeometry(0.2, 0.9, 6), 0xf08a2a, 6, 4.9, 7.3, Math.PI / 2);
    for (const [x, z, h] of [[-8, 5, 7], [-9, -4, 8], [8.5, -5, 7.5]]) k.add(new THREE.ConeGeometry(h * 0.3, h, 7), 0x2f6b4a, x, 1.2 + h / 2, z).add(new THREE.ConeGeometry(h * 0.18, h * 0.4, 7), 0xffffff, x, 1.2 + h * 0.85, z);
    return { g: plain([mesh(k.build())]), h: 2.1 };
  },
  venedik() { // kanal kıyısında kırmızı çan kulesi, pastel saraylar, kanalda gondol
    const k = new Kit();
    k.add(cyl(13, 13.4, 1, 28), 0xd8cdb4, 0, 0.5, 0).add(box(26, 0.3, 6), 0x2f8a80, 0, 1.05, 6); // taş meydan, önde kanal
    k.add(box(3.4, 16, 3.4), 0xb05a40, -5, 9, -3).add(box(3.8, 3, 3.8), 0xf1eadb, -5, 18.5, -3).add(new THREE.ConeGeometry(2.8, 5, 4), 0x5a9a7a, -5, 22.5, -3, 0, Math.PI / 4).add(new THREE.SphereGeometry(0.4, 8, 6), 0xe8c04a, -5, 25.2, -3);
    for (const [x, c, h] of [[1, 0xe8a87c, 8], [5.5, 0xf2d49a, 7], [9.4, 0xd9785a, 6]]) k.add(box(4, h, 5), c, x, 1 + h / 2, -3).add(box(4.4, 0.8, 5.4), 0xb5543a, x, 1.4 + h, -3).add(box(0.1, 2, 1.2), 0x2a3440, x - 1, h - 1, -0.45).add(box(0.1, 2, 1.2), 0x2a3440, x + 1, h - 1, -0.45);
    k.add(box(1.4, 0.6, 7), 0x16171c, 2, 1.5, 6.5).add(box(0.7, 1.6, 0.5), 0xc8352e, 2, 2.6, 8.6).add(new THREE.SphereGeometry(0.35, 8, 6), 0xf0c8a4, 2, 3.7, 8.6); // gondol ve gondolcu
    return { g: plain([mesh(k.build())]), h: 2.3 };
  },
  napoli() { // tüten Vezüv, eteğinde renkli evler ve fıstık çamı, önde körfez
    const k = new Kit();
    k.add(cyl(13, 13.4, 1, 28), 0x8aaa5a, 0, 0.5, 0).add(box(26, 0.3, 6), 0x2f8ac0, 0, 1.05, 7);
    k.add(new THREE.ConeGeometry(9, 14, 10), 0x6a5a50, -1, 8, -4).add(cyl(2.6, 2.6, 0.4, 10), 0x3a3230, -1, 15.1, -4).add(new THREE.SphereGeometry(2.4, 8, 6), 0xd8d0c8, -0.4, 17.4, -4.4).add(new THREE.SphereGeometry(1.8, 8, 6), 0xe8e0d8, 0.8, 19.6, -4.8);
    for (const [x, c, h] of [[-6, 0xe0a050, 4], [-2.4, 0xd8704a, 5], [1.4, 0xf0d098, 4.4], [5, 0xe8c070, 3.6]]) k.add(box(3.2, h, 3.2), c, x, 1 + h / 2, 3.4).add(box(3.4, 0.4, 3.4), 0xf2ece0, x, 1.2 + h, 3.4);
    k.add(cyl(0.3, 0.4, 5, 6), 0x6a4a30, 8.5, 3.5, 1).add(new THREE.SphereGeometry(3, 8, 5), 0x3a6a32, 8.5, 6.6, 1, 0, 0, 0, 1.2, 0.45, 1.2); // fıstık çamı
    return { g: plain([mesh(k.build())]), h: 2.4 };
  },
  cinqueterre() { // kayalıkta üst üste renkli evler, çan kulesi, önde koyda tekne, yanda fener
    const k = new Kit(), C = [0xf0785a, 0xf8c24a, 0xf29ab0, 0x5ab8b0, 0xf4a05a, 0xb08ad0];
    k.add(cyl(13, 13.4, 1, 28), 0x7aa85a, 0, 0.5, 0).add(box(24, 0.3, 8), 0x22a0b8, 0, 1.05, 7.5);
    k.add(new THREE.DodecahedronGeometry(8, 0), 0x8a7460, 0, 2, -2, 0, 0.4, 0, 1.15, 0.6, 0.8).add(new THREE.DodecahedronGeometry(6, 0), 0x5a8a4a, -1, 6, -7, 0, 1, 0, 1.5, 1, 0.7);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) { const x = (i - (3 - j) / 2) * 3.7, y = 4 + j * 3.6, h = 4.6 + ((i * 3 + j) % 3) * 0.6; k.add(box(3.4, h, 3), C[(i * 2 + j) % 6], x, y + h / 2, 2 - j * 2.2).add(box(3.7, 0.5, 3.3), 0xc8683e, x, y + h + 0.2, 2 - j * 2.2).add(box(0.8, 1.3, 0.2), 0x2f5a4a, x - 0.7, y + h * 0.6, 3.55 - j * 2.2).add(box(0.8, 1.3, 0.2), 0x2f5a4a, x + 0.7, y + h * 0.6, 3.55 - j * 2.2); }
    k.add(box(2.2, 8, 2.2), 0xf2e4c4, 5.6, 9, -3, 0, 0, 0.08).add(new THREE.ConeGeometry(2, 2.6, 4), 0xc8683e, 5.2, 14.2, -3, 0, Math.PI / 4, 0);
    k.add(cyl(0.9, 1.2, 6, 10), 0xf6f2ea, -9, 4, 5).add(cyl(1.08, 1.12, 1.6, 10), 0xd8352a, -9, 4, 5).add(new THREE.ConeGeometry(1.2, 1.6, 10), 0xd8352a, -9, 7.8, 5);
    k.add(box(1.6, 0.8, 3.4), 0xe8443a, 5, 1.6, 8.5, 0, 0.9, 0).add(box(1.7, 0.2, 3.5), 0xf4f1ea, 5, 2, 8.5, 0, 0.9, 0);
    return { g: plain([mesh(k.build())]), h: 2.2 };
  },
  asvan() { // kayaya oyulmuş dört dev, önünde mavi Nubya evi, ırmakta beyaz yelkenli, granit kayalar
    const k = new Kit(), S = 0xd8a460, D = 0xb07c44;
    k.add(cyl(13, 13.4, 1, 28), 0xe6cf8e, 0, 0.5, 0).add(box(23, 0.3, 7), 0x2f8ac8, 0, 1.05, 8);
    k.add(new THREE.DodecahedronGeometry(9, 0), D, 0, 4, -6, 0, 0.4, 0, 1.25, 1.05, 0.6).add(box(17, 11, 2), 0xc89050, 0, 6, -2.4).add(box(2, 4, 0.5), 0x3a2a22, 0, 3, -1.2);
    for (const x of [-6.6, -3.2, 3.2, 6.6]) k.add(box(2.7, 1.2, 3), D, x, 1.6, -0.2).add(box(2.2, 4, 1.6), S, x, 4.2, -1).add(box(0.8, 2.8, 0.8), S, x - 0.6, 3, 0.8).add(box(0.8, 2.8, 0.8), S, x + 0.6, 3, 0.8).add(new THREE.SphereGeometry(1.0, 10, 8), 0xe8b878, x, 7.2, -0.6).add(new THREE.SphereGeometry(1.3, 10, 7), D, x, 7.5, -1.0).add(cyl(0.8, 0.7, 1.3, 8), S, x, 9.1, -1);
    k.add(box(3.6, 2.6, 2.8), 0x2f86d8, -8.4, 2.3, 4.2).add(new THREE.SphereGeometry(1.5, 10, 7), 0xfdf6e6, -8.4, 3.6, 4.2).add(box(0.9, 1.6, 0.2), 0xf2b02a, -8.4, 1.8, 5.65);
    k.add(box(1.4, 0.7, 4), 0x7a4e2c, 4, 1.6, 8.4, 0, 1, 0).add(new THREE.ConeGeometry(2.1, 7, 3), 0xffffff, 4, 5.6, 8.4, 0, 0.8, 0, 1, 1, 0.14).add(new THREE.DodecahedronGeometry(1.5, 0), 0xa87468, -2, 1.4, 9).add(new THREE.DodecahedronGeometry(1.0, 0), 0xc08a7a, -0.4, 1.3, 10);
    return { g: plain([mesh(k.build())]), h: 2.4 };
  },
  newyork() { // gökdelenler, heykel adacığı, taksi, köprü kulesi
    const k = new Kit();
    const cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n); k.add(cyl(13, 13.4, 1, 28), 0xb8c0cc, 0, 0.5, 0).add(box(22, 0.3, 7), 0x3a8ad0, 0, 1.05, 8).add(box(20, 0.2, 3), 0x4a4e5c, 0, 1.08, 2.6); for (let i = 0; i < 7; i++) k.add(box(1.4, 0.06, 0.3), 0xffc21e, -8 + i * 2.6, 1.2, 2.6);
    for (const [x, z, w, h, c] of [[-7, -4, 4, 9, 0xb4583e], [-2.6, -6, 4.2, 14, 0x9ab0c4], [2.2, -4.4, 3.6, 7, 0xd8b88a], [6.8, -5, 4, 11, 0x7a9ab8], [-9.4, 0, 3, 5.6, 0xa89a88]]) { k.add(box(w, h, w), c, x, 1 + h / 2, z); for (let y = 2.4; y < h; y += 1.5) for (let i = -1; i <= 1; i++) k.add(box(0.6, 0.8, 0.1), 0xffe6a0, x + i * w * 0.28, 1 + y, z + w / 2 + 0.04); }
    k.add(box(3, 3, 3), 0xb4a692, -2.6, 16.4, -6).add(cone(1.5, 4, 4), 0x9ac0c4, -2.6, 19.6, -6, 0, Math.PI / 4);
    k.add(cyl(2, 2.4, 1.4, 8), 0xc8b89c, 6.6, 1.7, 6).add(cyl(0.9, 1.3, 3.6, 9), 0x5ab0a0, 6.6, 4.2, 6).add(new THREE.SphereGeometry(0.75, 9, 7), 0x5ab0a0, 6.6, 6.5, 6).add(cyl(0.22, 0.28, 2.8, 6), 0x5ab0a0, 7.6, 6.8, 6, 0, 0, -0.25).add(cone(0.5, 1, 7), 0xffc21e, 8, 8.5, 6); for (let i = 0; i < 5; i++) k.add(cone(0.14, 1, 4), 0x5ab0a0, 6.6 + Math.sin((i - 2) * 0.5) * 1, 6.9 + Math.cos((i - 2) * 0.5) * 0.7, 6, 0, 0, -(i - 2) * 0.5);
    k.add(box(3.4, 1.2, 1.7), 0xffc21e, -3, 1.9, 3).add(box(1.8, 0.9, 1.5), 0x2c3c54, -3, 2.9, 3).add(box(1.9, 0.2, 1.56), 0xffc21e, -3, 3.4, 3).add(box(0.7, 0.4, 0.5), 0xffffff, -3, 3.7, 3); for (const x of [-4.1, -1.9]) k.add(cyl(0.45, 0.45, 1.9, 10), 0x1c1e24, x, 1.4, 3, Math.PI / 2);
    return { g: plain([mesh(k.build())]), h: 2.5 };
  },
  neworleans() { // demir balkonlu evler, dev saksofon, çarklı nehir gemisi, selvi
    const k = new Kit(), P = 0xf2b23a;
    k.add(cyl(13, 13.4, 1, 28), 0x8ab868, 0, 0.5, 0).add(box(23, 0.3, 8), 0x8a9a78, 0, 1.05, 7.4).add(box(20, 0.2, 3), 0x9a8a98, 0, 1.08, 1.4);
    for (const [x, c] of [[-8, 0xf08a6a], [-3.6, 0x6ac0b0], [0.8, 0xf6d070]]) { k.add(box(4.2, 7, 4), c, x, 4.5, -3).add(box(4.5, 0.5, 4.4), 0xf6ecd8, x, 8.2, -3).add(box(4.3, 0.2, 1.4), 0x2a3038, x, 4.6, -0.5); for (let i = 0; i < 7; i++) k.add(box(0.1, 1, 0.1), 0x2a3038, x - 2 + i * 0.66, 5.2, 0.1); for (const s of [-1, 1]) k.add(box(0.9, 2, 0.1), 0x2f6a4a, x + s, 6.2, -0.96).add(box(0.9, 2, 0.1), 0xffe6a0, x + s, 2.6, -0.96).add(new THREE.SphereGeometry(0.4, 6, 5), 0xf0509a, x + s, 4.4, 0.2); }
    for (let i = 0; i < 7; i++) k.add(cyl(0.9 - i * 0.08, 0.98 - i * 0.08, 1.2, 10), i % 2 ? 0xc8862a : P, 7.6, 3 + i * 1.15, -2.6); for (let i = 0; i < 5; i++) { const a = i / 4 * Math.PI; k.add(new THREE.SphereGeometry(0.95, 8, 6), P, 6.4 + Math.cos(a) * 1.2, 2.6 - Math.sin(a) * 0.9, -2.6); } k.add(new THREE.ConeGeometry(1.8, 4, 12), P, 5, 4.6, -2.6, Math.PI);
    k.add(box(9, 1.2, 3), 0xb83a34, 0, 1.7, 7).add(box(7.6, 1.4, 2.4), 0xfbf6ea, -0.4, 3, 7).add(box(6, 1.2, 2), 0xfbf6ea, -0.6, 4.4, 7).add(box(7.7, 0.5, 2.5), 0x3a5a7a, -0.4, 3, 7).add(cyl(1.7, 1.7, 2.4, 12), 0xd8443a, 4.8, 2.6, 7, Math.PI / 2).add(cyl(0.6, 0.6, 2.6, 8), 0xffc83a, 4.8, 2.6, 7, Math.PI / 2); for (const x of [-2.4, -1.2]) k.add(cyl(0.3, 0.34, 3, 8), 0x24262e, x, 6.4, 7);
    k.add(cyl(0.4, 1, 6, 7), 0x7a6450, -9.8, 4, 3.4); for (let i = 0; i < 3; i++) k.add(new THREE.SphereGeometry(1.8, 7, 5), [0x4f9a58, 0x6ab060, 0x3f8650][i], -9.8 + (i - 1) * 1.2, 7 + (i % 2), 3.4, 0, i, 0, 1.1, 0.6, 1.1); for (let i = 0; i < 4; i++) k.add(new THREE.ConeGeometry(0.2, 1.8, 5), 0x9ab88a, -11 + i * 0.8, 5.6, 3.8, Math.PI);
    return { g: plain([mesh(k.build())]), h: 2.5 };
  },
  sanfrancisco() { // kızıl köprü, sis, pastel evler, tramvay
    const k = new Kit(), R = 0xe2553a;
    k.add(cyl(13, 13.4, 1, 28), 0x9ac078, 0, 0.5, 0).add(box(24, 0.3, 9), 0x3a8ab8, 0, 1.05, -5.5);
    for (const x of [-5.6, 5.6]) { for (const z of [-7, -4.6]) k.add(box(0.8, 13, 0.8), R, x, 7, z); for (const y of [6.4, 9.6, 12.8]) k.add(box(0.7, 0.9, 2.6), R, x, y, -5.8); } k.add(box(24, 0.6, 2.6), R, 0, 4.4, -5.8).add(box(24, 0.1, 2), 0x6a6e7c, 0, 4.76, -5.8);
    for (let i = 0; i < 12; i++) { const a = i / 12, b = (i + 1) / 12, Y = q => 5.4 + 7.6 * (2 * q - 1) ** 2, dy = Y(b) - Y(a), dx = 11.2 / 12; for (const z of [-7, -4.6]) k.add(box(Math.hypot(dx, dy) + 0.05, 0.26, 0.26), R, -5.6 + (a + b) / 2 * 11.2, (Y(a) + Y(b)) / 2, z, 0, 0, Math.atan2(dy, dx)).add(box(0.1, Y(a) - 4.6, 0.1), R, -5.6 + a * 11.2, (Y(a) + 4.6) / 2, z); } for (const s of [-1, 1]) for (const z of [-7, -4.6]) k.add(box(9.4, 0.26, 0.26), R, s * 8.9, 9, z, 0, 0, -s * 0.95);
    for (let i = 0; i < 9; i++) k.add(new THREE.SphereGeometry(1.3 + (i % 3) * 0.35, 8, 6), 0xf4f7fb, -9 + i * 2.3, 2 + (i % 2) * 0.6, -7.4 + (i % 3) * 1.4, 0, 0, 0, 1.3, 0.7, 1);
    for (const [x, c, r] of [[-7.6, 0xf6b8c0, 0xb85a78], [-4, 0xa8d8d0, 0x2f7a78], [-0.4, 0xf8e0a0, 0xc8783a], [3.2, 0xc0c0f0, 0x5a58a8]]) { k.add(box(3.2, 5, 3.4), c, x, 3.5, 2.4).add(new THREE.ConeGeometry(2.5, 2.6, 4), r, x, 7.2, 2.4, 0, Math.PI / 4).add(cyl(0.8, 0.8, 3.4, 6), c, x - 0.6, 3.6, 4.2).add(box(0.8, 2, 0.1), r, x + 0.9, 2, 4.16); for (const y of [3, 4.8]) k.add(box(0.8, 0.9, 0.1), 0xffe6a8, x - 0.6, y, 5).add(box(0.7, 0.9, 0.1), 0x4a6a8a, x + 0.9, y + 0.6, 4.14); }
    k.add(box(18, 0.2, 2.6), 0xb0705a, -1, 1.1, 8).add(box(5, 1.5, 2), 0xa83038, 2.4, 2.2, 8).add(box(3, 1.5, 1.8), 0xf6e8c8, 2.4, 3.6, 8).add(box(5.2, 0.3, 2.2), 0xf6ecd8, 2.4, 4.5, 8); for (const x of [-0.1, 4.9]) k.add(box(0.14, 2, 0.14), 0xffc21e, x, 3.5, 8.8); for (let i = -1; i <= 1; i++) k.add(box(0.6, 0.8, 0.1), 0x4a6a8a, 2.4 + i, 3.8, 8.94);
    k.add(new THREE.SphereGeometry(2.4, 8, 6), 0x5a9a50, 9, 1.4, 3, 0, 0, 0, 1, 0.9, 1.2);
    return { g: plain([mesh(k.build())]), h: 2.5 };
  },
  hawaii() { // yanardağ, palmiyeler, tiki, dalga ve sörfçü
    const k = new Kit(), B = 0x5c5562, L = 0xff6a1a;
    k.add(cyl(13, 13.4, 1, 28), 0xf0d8a0, 0, 0.5, 0).add(cyl(10.5, 11, 0.6, 24), 0x5fb868, -0.6, 1.1, -1.6);
    k.add(cyl(2.2, 8, 10, 14), B, -1.6, 6, -4.6).add(cyl(5.9, 8.2, 3.4, 14), 0x3f9a52, -1.6, 2.8, -4.6).add(cyl(1.9, 1.9, 0.3, 14), L, -1.6, 11.05, -4.6); for (const [a, h] of [[0.5, 7], [1.5, 8.6], [2.5, 6]]) for (let i = 0; i < 6; i++) { const q = i / 6 * h / 10, R = 2.3 + q * 5.6; k.add(box(1, h / 5, 0.5), i % 2 ? L : 0xffc23a, -1.6 + Math.cos(a) * R, 11 - q * 9.6, -4.6 + Math.sin(a) * R, 0, Math.PI / 2 - a); }
    for (let i = 0; i < 7; i++) k.add(new THREE.SphereGeometry(1.1 + i * 0.16, 8, 6), i < 2 ? 0xffc890 : 0xf0eaf0, -1.6 + Math.sin(i * 1.3) * 0.9 + i * 0.35, 12.4 + i * 1, -4.6);
    for (const [x, z, h] of [[6.6, -2.6, 6], [8.8, 1.2, 5], [-9, 1.4, 5.6], [-6.4, 4.6, 4.6]]) { k.add(cyl(0.22, 0.34, h, 7), 0x9a7248, x, 1 + h / 2, z, 0, 0, 0.1); for (let i = 0; i < 7; i++) { const a = i * 0.9; k.add(box(2.2, 0.16, 0.7), i % 2 ? 0x3fa052 : 0x2f8a4a, x - h * 0.05 + Math.cos(a) * 1, 1.1 + h, z + Math.sin(a), 0, -a, -0.35); } }
    k.add(box(2.2, 3.4, 1.8), 0xb0703a, 1.6, 2.9, 4.6).add(box(2.5, 0.5, 2), 0x8a5228, 1.6, 4.6, 4.6).add(box(1.6, 0.6, 0.2), 0xfbf6ea, 1.6, 2.1, 5.5); for (const s of [-1, 1]) k.add(new THREE.SphereGeometry(0.34, 8, 6), 0xfbf6ea, 1.6 + s * 0.55, 3.6, 5.5).add(new THREE.SphereGeometry(0.17, 6, 5), 0x24262e, 1.6 + s * 0.55, 3.6, 5.8);
    k.add(box(13, 0.3, 4.4), 0x3ab8d6, -1.4, 1.1, 9).add(new THREE.TorusGeometry(1.7, 0.6, 8, 16, 4.4), 0x2290c0, -5, 2.5, 9, 0, 0, -0.5, 1, 1, 2.4).add(new THREE.TorusGeometry(1.9, 0.34, 6, 16, 4.2), 0xffffff, -5, 2.6, 10, 0, 0, -0.5); k.add(new THREE.SphereGeometry(0.5, 8, 5), 0xffc21e, -1, 1.7, 9.4, 0, 0, 0.15, 3, 0.3, 1).add(box(0.5, 1, 0.5), 0xf0506a, -1, 2.4, 9.4).add(new THREE.SphereGeometry(0.4, 7, 5), 0xc88a5a, -1, 3.2, 9.4);
    return { g: plain([mesh(k.build())]), h: 2.5 };
  },
  paris() { // demir kule, zafer takı, krem evler, kruvasanlı kafe
    const k = new Kit(), D = 0x9a7656, K = 0xf2e4c8, C = 0x5a6a80;
    k.add(cyl(13, 13.4, 1, 28), 0xe4d8bc, 0, 0.5, 0).add(cyl(7, 7.2, 0.4, 24), 0x86c262, -2, 1.1, -3).add(box(25, 0.3, 4.2), 0x3a8ab8, 0, 1.05, 8.6);
    for (const x of [-1, 1]) for (const z of [-1, 1]) for (let i = 0; i < 6; i++) { const q = 1 - i / 6, w = 4.2 * q ** 1.7 + 0.5; k.add(box(0.9 - i * 0.07, 2.4, 0.9 - i * 0.07), i % 2 ? D : 0xa88464, -2 + x * w, 2.2 + i * 2.2, -3.4 + z * w, z * 0.22 * q, 0, -x * -0.22 * q); } for (const [y, w] of [[4.6, 6.2], [8.4, 3.6]]) k.add(box(w, 0.6, w), 0xb89474, -2, y, -3.4); k.add(box(1.3, 5, 1.3), D, -2, 16, -3.4).add(box(1.8, 0.5, 1.8), 0xb89474, -2, 18.4, -3.4).add(cyl(0.1, 0.3, 3, 6), D, -2, 20, -3.4); for (const s of [-1, 1]) k.add(new THREE.TorusGeometry(2.6, 0.3, 6, 14, Math.PI), D, -2, 1.6, -3.4 + s * 3.8);
    for (const x of [-1, 1]) k.add(box(1.7, 4.6, 2.6), 0xdccaa8, 7.6 + x * 2, 3.3, 1.4); k.add(box(6, 2, 2.8), 0xdccaa8, 7.6, 6.4, 1.4).add(box(6.5, 0.5, 3.2), K, 7.6, 7.6, 1.4); ['0', '1', '2'].forEach((_, i) => k.add(box(0.5, 1.6, 0.1), [0x2a4fa0, 0xfbf6ea, 0xe2453a][i], 7.1 + i * 0.5, 8.6, 1.4));
    for (const [x, z, a] of [[-9.2, 1.6, 0xe2453a], [-5.4, 4.2, 0x2a4fa0], [-1.4, 4.6, 0x2f7a4a]]) { k.add(box(3.2, 4.4, 3), K, x, 3.2, z).add(box(2.9, 1.5, 2.7), C, x, 6.1, z).add(box(0.5, 1, 0.5), 0xb8684a, x + 0.9, 7.2, z).add(box(3.2, 0.2, 1.2), a, x, 2.7, z + 1.9, 0.35); for (const s of [-0.8, 0.8]) k.add(box(0.7, 1, 0.1), 0x4a6a8a, x + s, 4.2, z + 1.52).add(box(0.9, 0.16, 0.3), 0x2a2a34, x + s, 3.6, z + 1.6); }
    k.add(box(6, 0.7, 2), 0xfbf6ea, 2.6, 1.6, 8.6).add(box(4.6, 0.8, 1.6), 0x9ad0ec, 2.4, 2.3, 8.6).add(box(5, 0.2, 1.9), 0x2a4fa0, 2.4, 2.8, 8.6); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.5; k.add(new THREE.SphereGeometry(0.9 - Math.abs(i - 2) * 0.2, 8, 6), i % 2 ? 0xe0a050 : 0xc8843a, 4.4 + Math.sin(a) * 2, 1.8, 5.6 - Math.cos(a) * 1.2 + 1); }
    return { g: plain([mesh(k.build())]), h: 2.5 };
  },
  saintmichel() { // kumun ortasında sivri kuleli manastır adası, surlar, koyun
    const k = new Kit(), T = 0xd0c4ac, S2 = 0xa89c88, C = 0x5a6a80;
    k.add(cyl(13, 13.4, 1, 28), 0xe6cf9c, 0, 0.5, 0); for (const [x, z, r] of [[-8, 7, 2.4], [7.4, 7.6, 2], [9.4, -3, 1.8]]) k.add(cyl(r, r, 0.12, 16), 0x8ac4d8, x, 1.05, z, 0, 0, 0, 1, 1, 0.6);
    k.add(cyl(8, 8.8, 2.2, 18), T, 0, 2, -1).add(cyl(8.2, 8.2, 0.4, 18), S2, 0, 3.2, -1); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; k.add(box(1.2, 0.9, 0.7), T, Math.cos(a) * 7.9, 3.7, -1 + Math.sin(a) * 7.9, 0, -a + Math.PI / 2); } for (const a of [0.5, 1.57, 2.64]) k.add(cyl(1.3, 1.5, 5, 10), T, Math.cos(a) * 8, 3.4, -1 + Math.sin(a) * 8).add(new THREE.ConeGeometry(1.7, 2.4, 10), C, Math.cos(a) * 8, 7, -1 + Math.sin(a) * 8);
    k.add(new THREE.SphereGeometry(6.4, 14, 8), 0x7aa860, 0, 3, -1.4, 0, 0, 0, 1, 0.75, 1); for (let i = 0; i < 11; i++) { const a = 0.1 + i * 0.3, R = 5.6 - (i % 2) * 1.5, y = 4.6 + (i % 2) * 1.6; k.add(box(1.7, 2, 1.5), [0xf4e8d0, 0xf0dcb8, T][i % 3], Math.cos(a) * R, y, -1 + Math.sin(a) * R, 0, -a + Math.PI / 2).add(new THREE.ConeGeometry(1.4, 1.4, 4), i % 3 ? C : 0x9a5a44, Math.cos(a) * R, y + 1.6, -1 + Math.sin(a) * R, 0, -a + Math.PI / 4); }
    k.add(box(6, 4.6, 4), T, 0, 9, -2).add(new THREE.ConeGeometry(3.6, 2.4, 4), C, 0, 12.4, -2, 0, Math.PI / 4, 0, 1.1, 1, 0.8).add(box(2, 5.4, 2), T, 0, 13.4, -2).add(new THREE.ConeGeometry(1.5, 7, 6), C, 0, 19.4, -2).add(new THREE.SphereGeometry(0.4, 8, 6), 0xffc23a, 0, 23, -2); for (let i = -2; i <= 2; i++) k.add(box(0.5, 2.4, 0.1), 0x5a6a88, i * 1.1, 9, 0.05).add(new THREE.ConeGeometry(0.3, 1.4, 5), T, i * 1.4, 12, 0);
    for (const [x, z] of [[9.6, 4], [-10, 3.2]]) { k.add(new THREE.SphereGeometry(1.1, 9, 7), 0xfbf6ea, x, 2, z, 0, 0, 0, 1.3, 0.85, 0.9).add(new THREE.SphereGeometry(0.5, 7, 6), 0x2a2a34, x + 1.5, 2.3, z); for (const a of [-0.7, 0.7]) k.add(box(0.2, 0.9, 0.9), 0x2a2a34, x + a, 1.3, z); }
    return { g: plain([mesh(k.build())]), h: 2.5 };
  },
  nice() { // mavi koy, çakıl kumsal, pembe kubbeli otel, palmiyeler, lavanta
    const k = new Kit(), PA = [0xf4b8a0, 0xfbe0a8, 0xf8d0c8, 0xe8b070];
    k.add(cyl(13, 13.4, 1, 28), 0x3a9ad0, 0, 0.5, 0).add(cyl(12.4, 12.8, 1.5, 28), 0xe8d8b8, 0, 0.8, -3.4, 0, 0, 0, 1, 1, 0.72).add(cyl(11.6, 12, 1.9, 24), 0x92b866, 0, 1, -5, 0, 0, 0, 1, 1, 0.6);
    k.add(box(9, 6, 4.6), 0xfbf4ea, -3, 4.8, -2.6).add(box(9.4, 0.5, 5), 0xf4c8d0, -3, 7.9, -2.6).add(new THREE.SphereGeometry(2.1, 14, 9), 0xf48ab0, 1, 8.2, -1.4, 0, 0, 0, 1, 1.15, 1).add(cyl(0.12, 0.2, 2, 6), 0xffc23a, 1, 11.4, -1.4).add(box(8.6, 1.4, 4.2), 0x8ab0a0, -3.2, 8.6, -2.8); for (let i = 0; i < 5; i++) for (const y of [3.6, 6]) k.add(box(0.9, 1.3, 0.1), 0x5a90b8, -6.4 + i * 1.7, y, -0.25);
    for (const [x, z, h, i] of [[5.4, -3.4, 5, 0], [8.2, -2.4, 4, 1], [6.8, -6.6, 6, 2], [-9.4, -4, 4.4, 3]]) k.add(box(2.7, h, 2.7), PA[i], x, 1.9 + h / 2, z).add(box(3, 0.5, 3), 0xc8704a, x, 2.1 + h, z).add(box(0.6, 0.9, 0.1), 0x5a9a8a, x, 2 + h * 0.6, z + 1.4);
    for (const x of [-9, -4.4, 0.4, 5.2, 9]) { const z = 2 - Math.abs(x) * 0.12; k.add(cyl(0.2, 0.3, 4, 6), 0xb08c64, x, 3.4, z); for (let i = 0; i < 6; i++) { const a = i * 1.047; k.add(new THREE.SphereGeometry(1, 6, 4), i % 2 ? 0x3a9a50 : 0x4ab060, x + Math.cos(a) * 0.8, 5.4, z + Math.sin(a) * 0.8, 0, -a, -0.35, 1, 0.16, 0.4); } }
    for (let i = 0; i < 5; i++) k.add(new THREE.ConeGeometry(1.1, 0.7, 8), [0x2a6ad0, 0xfbf6ea, 0xe2453a][i % 3], -6 + i * 3, 2.7, 4.2).add(cyl(0.07, 0.07, 1.2, 5), 0xfbf6ea, -6 + i * 3, 2, 4.2); for (let i = 0; i < 8; i++) k.add(new THREE.SphereGeometry(0.7, 6, 5), [0x9a78d8, 0xb090e6][i % 2], -9.6 + (i % 4) * 1.2, 2.3, -7.4 + Math.floor(i / 4) * 1.4);
    k.add(box(3.6, 0.8, 1.4), 0xfbf6ea, 5, 1.4, 8.6).add(new THREE.ConeGeometry(1.3, 3.6, 3), 0xfbf6ea, 5, 3.8, 8.6, 0, 0.5, 0, 1, 1, 0.2);
    return { g: plain([mesh(k.build())]), h: 2.5 };
  },
  londra() { // saat kulesi, parlamento, dönme dolap, kırmızı otobüs, telefon kulübesi, ırmak
    const k = new Kit(), T = 0xe0c890, T2 = 0xc8ac74, C = 0x5a6a80, R = 0xd8303a, W = 0xfbf6ea;
    k.add(cyl(13, 13.4, 1, 28), 0x86c262, 0, 0.5, 0).add(box(25, 0.3, 4.4), 0x4a90b8, 0, 1.05, 6.4).add(box(25.2, 0.5, 0.5), 0xc8c0b0, 0, 1.2, 4);
    k.add(box(3.4, 14, 3.4), T, -4, 8, -1).add(box(4, 4, 4), T2, -4, 15.6, -1).add(box(4.3, 0.5, 4.3), T, -4, 17.8, -1).add(new THREE.ConeGeometry(2.9, 4.6, 4), C, -4, 20.2, -1, 0, Math.PI / 4).add(new THREE.SphereGeometry(0.35, 8, 6), 0xffc23a, -4, 22.7, -1).add(cyl(1.45, 1.45, 0.3, 22), W, -4, 15.6, 1.1, Math.PI / 2).add(box(0.2, 1.2, 0.1), 0x2a2a34, -4, 16, 1.3).add(box(0.9, 0.2, 0.1), 0x2a2a34, -3.6, 15.6, 1.3); for (const x of [-1, 0, 1]) k.add(box(0.4, 10, 0.2), T2, -4 + x, 7, 0.76);
    k.add(box(10, 5.4, 3.6), T, 3.4, 3.6, -1.6).add(box(10, 1.6, 3.2), C, 3.4, 7, -1.6); for (let i = 0; i < 6; i++) k.add(box(0.7, 2.8, 0.1), 0xffe2a0, -0.6 + i * 1.6, 3.8, 0.25).add(new THREE.ConeGeometry(0.34, 1.8, 5), T2, -1.2 + i * 1.8, 8.2, 0.1); k.add(box(2.2, 9, 2.2), T2, 8.6, 5.4, -1.6).add(new THREE.ConeGeometry(0.4, 1.6, 5), T, 7.7, 10.6, -0.7).add(new THREE.ConeGeometry(0.4, 1.6, 5), T, 9.5, 10.6, -0.7);
    k.add(new THREE.TorusGeometry(4.2, 0.22, 6, 30), W, 5, 6.4, -6.4).add(new THREE.TorusGeometry(3.8, 0.1, 5, 26), 0xc8d4e0, 5, 6.4, -6.4); for (let i = 0; i < 12; i++) { const a = i * 0.524; k.add(new THREE.SphereGeometry(0.42, 7, 5), 0x9ad8f0, 5 + Math.cos(a) * 4.6, 6.4 + Math.sin(a) * 4.6, -6.4); if (i < 6) k.add(box(8.2, 0.07, 0.07), 0xc8d4e0, 5, 6.4, -6.4, 0, 0, a); }
    k.add(box(4.6, 3, 1.9), R, 2.6, 3, 2.4).add(box(4.64, 0.8, 1.94), 0x2a3a50, 2.4, 2.6, 2.4).add(box(4.64, 0.8, 1.94), 0x2a3a50, 2.4, 3.8, 2.4).add(box(4.66, 0.16, 1.96), W, 2.6, 3.2, 2.4); for (const x of [1, 4.2]) k.add(cyl(0.5, 0.5, 2, 10), 0x2a2a34, x, 1.5, 2.4, Math.PI / 2);
    k.add(box(1.6, 3.4, 1.6), R, -8.6, 2.8, 2).add(box(1.8, 0.4, 1.8), R, -8.6, 4.6, 2).add(box(1, 2.4, 1.64), 0xa8d4e4, -8.6, 2.8, 2); for (const [x, z] of [[-9, -4], [-7, -7], [10.4, 2], [-10.6, 0]]) k.add(cyl(0.2, 0.3, 1.4, 6), 0x8a6a48, x, 1.6, z).add(new THREE.SphereGeometry(1.3, 9, 7), 0x4a9a48, x, 3.2, z);
    k.add(box(3.6, 0.7, 1.3), W, -3, 1.5, 6.6).add(box(2.4, 0.7, 1), R, -3.1, 2.1, 6.6);
    return { g: plain([mesh(k.build())]), h: 2.5 };
  },
  hamburg() { // yeşil kuleli kilise, dalga çatılı konser salonu, karkaslı evler, liman vinci, karlı çamlar
    const k = new Kit(), N = [0xf8ecd4, 0xf4d8a8, 0xf0c8b8], R = [0xb8503c, 0x2f8a58, 0x2a78c0];
    k.add(cyl(13, 13.4, 1, 28), 0xdfe8ec, 0, 0.5, 0).add(box(23, 0.3, 4.6), 0x2a78b0, 0, 1.05, 7.4);
    k.add(box(7, 6, 5), 0xb0583e, -3, 4, -4).add(new THREE.ConeGeometry(4, 2.6, 4), 0x4aa088, -3, 8.2, -4, 0, Math.PI / 4).add(box(3.4, 13, 3.4), 0xb0583e, -3, 7.5, -1.6).add(cyl(1.5, 1.8, 2.6, 10), 0x4aa088, -3, 15.2, -1.6).add(new THREE.SphereGeometry(1.6, 12, 8), 0x58b098, -3, 17, -1.6).add(new THREE.ConeGeometry(0.6, 4, 8), 0x4aa088, -3, 20, -1.6).add(cyl(1.2, 1.2, 0.2, 18), 0xfdf6e8, -3, 12, 0.2, Math.PI / 2).add(box(0.16, 0.9, 0.1), 0x2e2a36, -3, 12.3, 0.34);
    k.add(box(7, 4.4, 5), 0xa04a34, 6.4, 3.2, -2).add(box(7, 5, 5), 0xa8d4e8, 6.4, 7.9, -2); for (let i = 0; i < 4; i++) k.add(box(7.1, 0.16, 5.1), 0xf4fafc, 6.4, 6.2 + i * 1.2, -2); for (let i = 0; i < 5; i++) k.add(new THREE.ConeGeometry(1, 1.6 + (i % 2) * 1.2, 4), 0xf4fafc, 3.6 + i * 1.4, 11 + (i % 2) * 0.5, -2, 0, Math.PI / 4, 0, 1, 1, 2.4);
    [-9.4, -6.6, 1.6].forEach((x, i) => { const z = i === 2 ? 2 : 2.6; k.add(box(2.6, 3.4, 2.6), N[i], x, 2.7, z).add(new THREE.ConeGeometry(2.2, 2.4, 4), R[i % 2 * 0], x, 5.6, z, 0, Math.PI / 4).add(new THREE.ConeGeometry(1.2, 1.3, 4), 0xf4f8ff, x, 6.2, z, 0, Math.PI / 4); for (const q of [-0.6, 0.6]) k.add(box(0.7, 0.8, 0.1), 0xffe08a, x + q, 3, z + 1.34); for (const q of [-1.2, 0, 1.2]) k.add(box(0.16, 3.4, 0.12), 0x5a3a28, x + q, 2.7, z + 1.32); k.add(box(2.6, 0.16, 0.12), 0x5a3a28, x, 3.9, z + 1.32); });
    for (const x of [8, 10.4]) k.add(box(0.4, 7, 0.4), 0xe8862e, x, 4.4, 4.4); k.add(box(5.4, 0.5, 0.5), 0xe8862e, 8.6, 7.8, 4.4).add(box(1.3, 1.1, 1.1), 0xd8303a, 7, 4.6, 4.8).add(box(0.1, 2.6, 0.1), 0x2e2a36, 7, 6.4, 4.6);
    k.add(box(4, 0.8, 1.6), 0xd8303a, -1, 1.7, 7.6).add(box(2, 0.9, 1.2), 0xfdf6e8, -1.2, 2.5, 7.6).add(cyl(0.26, 0.26, 1, 8), 0x1f6a58, -0.6, 3.4, 7.6);
    for (const [x, z, s] of [[-11, -2, 1], [-8.6, -4.6, 1.3], [11, 1, 1], [1.6, -7, 1.2], [4.6, 3.6, 0.8]]) for (let i = 0; i < 3; i++) k.add(new THREE.ConeGeometry((1.6 - i * 0.4) * s, 2 * s, 8), i % 2 ? 0x3f9058 : 0x2f7a4a, x, 1.8 * s + i * 1.2 * s, z).add(new THREE.ConeGeometry((0.9 - i * 0.24) * s, 0.9 * s, 8), 0xf4f8ff, x, 2.4 * s + i * 1.2 * s, z);
    return { g: plain([mesh(k.build())]), h: 2.5 };
  },
  barselona() { // sivri kuleli bazilika, kremalı masal evi, mozaik semender, palmiyeli kumsal
    const k = new Kit(), T = 0xe0bc8c, T2 = 0xc8a070, M = [0x2a8ad0, 0x38b8a8, 0xffc42e, 0xf0704a, 0xe85a8a, 0x7ac050];
    k.add(cyl(13, 13.4, 1, 28), 0xa8b860, 0, 0.5, 0).add(box(22, 0.3, 4), 0xf0dcb0, 0, 1.05, 8).add(box(17, 0.32, 2), 0x3a9ad0, 0, 1.1, 10);
    k.add(box(9, 6, 6), T, -2.4, 4, -3).add(new THREE.ConeGeometry(3.4, 3, 4), T2, -2.4, 8.4, -3, 0, Math.PI / 4); [[-6, -0.4, 13], [-3.7, -0.2, 16], [-1.1, -0.2, 16], [1.2, -0.4, 13], [-4.6, -5.6, 12], [-0.2, -5.6, 12], [-2.4, -3, 20]].forEach(([x, z, h], i) => { k.add(cyl(0.5, 1.2, h, 10), i % 2 ? T : 0xe8c898, x, 1 + h / 2, z).add(new THREE.SphereGeometry(0.6, 8, 6), M[i % 6], x, 1.3 + h, z).add(new THREE.ConeGeometry(0.3, 1.4, 6), 0xffc42e, x, 2.5 + h, z); for (let j = 0; j < 4; j++) k.add(box(0.34, 1, 0.1), 0x7a5a40, x, h * 0.35 + j * h * 0.15, z + 1.05 - j * 0.14); }); k.add(new THREE.TorusGeometry(1, 0.25, 6, 16), 0xfdf6e8, -2.4, 6, 0.1).add(new THREE.CircleGeometry(0.9, 14), 0x4a90d0, -2.4, 6, 0.12).add(box(1.4, 2.4, 0.2), 0x7a4a30, -2.4, 2.2, 0.1);
    k.add(cyl(2.2, 2.5, 3.6, 14), 0xf0d4b0, 7.4, 2.8, -2).add(new THREE.SphereGeometry(2.7, 14, 8), 0xf0704a, 7.4, 4.8, -2, 0, 0, 0, 1, 0.65, 1).add(new THREE.TorusGeometry(2.4, 0.34, 6, 20), 0xfdf6e8, 7.4, 4.6, -2, Math.PI / 2).add(cyl(0.4, 0.7, 3, 8), 0xfdf6e8, 7.4, 7.6, -2).add(new THREE.SphereGeometry(0.6, 8, 6), 0x2a8ad0, 7.4, 9.3, -2); for (const x of [6.4, 8.4]) k.add(cyl(0.4, 0.4, 0.2, 10), 0x4a90b8, x, 3.2, 0.2, Math.PI / 2);
    k.add(new THREE.SphereGeometry(1.2, 10, 7), M[1], 5.2, 2, 4.2, 0, -0.6, 0, 0.8, 0.5, 1.7).add(new THREE.SphereGeometry(0.8, 9, 7), M[0], 4.2, 2.2, 5.8).add(new THREE.SphereGeometry(0.5, 8, 6), M[2], 6.4, 1.8, 2.4); for (const s of [-0.4, 0.4]) k.add(new THREE.SphereGeometry(0.2, 6, 5), 0xfdf6e8, 4.1 + s, 2.8, 6.3); for (let i = 0; i < 5; i++) k.add(new THREE.SphereGeometry(0.26, 6, 5), M[(i + 2) % 6], 4.8 + (i % 2) * 0.6, 2.6, 3.4 + i * 0.5);
    for (const x of [-10, -6.4, 9.6]) { const z = 5; k.add(cyl(0.2, 0.3, 4, 6), 0xb08c64, x, 3, z); for (let i = 0; i < 6; i++) { const a = i * 1.047; k.add(new THREE.SphereGeometry(1, 6, 4), i % 2 ? 0x3a9a50 : 0x4ab060, x + Math.cos(a) * 0.8, 5, z + Math.sin(a) * 0.8, 0, -a, -0.35, 1, 0.16, 0.4); } } for (let i = 0; i < 4; i++) k.add(new THREE.ConeGeometry(1, 0.6, 8), [0xe0362e, 0xffc42e][i % 2], -3.6 + i * 2.4, 2.6, 7.6).add(cyl(0.06, 0.06, 1.4, 5), 0xfdf6e8, -3.6 + i * 2.4, 1.9, 7.6);
    return { g: plain([mesh(k.build())]), h: 2.5 };
  },
  salvador() { // kayalığın üstünde renkli evler, asansör kulesi ve köprüsü, çizgili fener, yelkenli sal
    const k = new Kit(), C = [0xf2708a, 0x48b8d0, 0xffc83a, 0x6ac47a, 0xf58a4a, 0x9a7ae0];
    k.add(cyl(13, 13.4, 1, 28), 0xf0dca8, 0, 0.5, 0).add(box(23, 0.3, 8), 0x1fa8b8, 0, 1.05, 8).add(box(17, 4.4, 7), 0xb89878, -1.5, 3.2, -5.4);
    for (let i = 0; i < 6; i++) { const h = 3.2 + (i * 2) % 3, x = -8.6 + i * 2.7; k.add(box(2.6, h, 4), C[i], x, 5.4 + h / 2, -5.4).add(box(2.8, 0.7, 4.3), 0xc8643a, x, 5.7 + h, -5.4, 0.16).add(box(0.8, 1.2, 0.1), 0xfbf6ea, x, 6.8, -3.36); }
    k.add(box(2.4, 11, 2.4), 0xf6ead0, 5.2, 6.4, 0.4).add(box(2.9, 0.6, 2.9), 0xfbf6ea, 5.2, 12, 0.4).add(box(1.6, 1.2, 5), 0xf6ead0, 5.2, 8.6, -2.8); for (let i = 0; i < 4; i++) k.add(box(0.8, 1.3, 0.1), 0x3a6a8a, 5.2, 3 + i * 2.4, 1.65);
    for (let i = 0; i < 5; i++) k.add(cyl(1.1 - i * 0.12, 1.2 - i * 0.12, 1.5, 10), i % 2 ? 0xfbf6ea : 0x2a2430, 10, 1.7 + i * 1.5, 1.4); k.add(cyl(0.5, 0.5, 1, 8), 0xfff2a0, 10, 9.2, 1.4).add(new THREE.ConeGeometry(0.9, 1, 8), 0xe83a3a, 10, 10.1, 1.4);
    k.add(box(2, 0.5, 4), 0xb08048, -3.6, 1.6, 8, 0, 1.2, 0).add(new THREE.ConeGeometry(1.9, 6, 3), 0xe83a3a, -3.6, 4.9, 8, 0, 0.6, 0, 1, 1, 0.14); for (const [x, z] of [[-8.4, 2], [0.4, 3]]) { k.add(cyl(0.22, 0.34, 4.6, 6), 0x8a6a45, x, 3.2, z); for (let i = 0; i < 6; i++) k.add(box(2.2, 0.2, 0.6), 0x4aa850, x + Math.cos(i * 1.047), 5.5, z + Math.sin(i * 1.047), 0, -i * 1.047, -0.35); }
    return { g: plain([mesh(k.build())]), h: 2.4 };
  },
  iguacu() { // at nalı kayalıktan dökülen şelaleler, üstünde gökkuşağı, önde ahşap yol ve turuncu kelebek
    const k = new Kit(), R = [0xff4a4a, 0xff9a2e, 0xffdc3a, 0x3ccc5a, 0x3aa0f0, 0x9a5ae8];
    k.add(cyl(13, 13.4, 1, 28), 0x62b44e, 0, 0.5, 0).add(cyl(8.6, 8.6, 0.4, 24), 0x3cc0d4, 0, 1.0, 4);
    for (let i = 0; i < 13; i++) { const a = Math.PI * (0.02 + i / 12 * 0.96), x = Math.cos(a) * 9.4, z = 3 - Math.sin(a) * 9.4, h = 6.4 + (i * 5) % 3; k.add(box(3.2, h, 3), [0x5a5048, 0x6a5e52][i % 2], x, 1 + h / 2, z, 0, a + Math.PI / 2, 0).add(new THREE.DodecahedronGeometry(1.5, 0), i % 2 ? 0x4aa850 : 0x6abc54, x * 1.08, 1.4 + h, z - 0.6, i, 0, 0, 1.2, 0.7, 1.1); if (i % 2) k.add(box(2.3, h + 0.2, 0.6), 0xf4ffff, x * 0.82, 1.1 + h / 2, 3 + (z - 3) * 0.82, 0, a + Math.PI / 2, 0).add(box(0.6, h, 0.7), 0xa8e4f0, x * 0.81, 1 + h / 2, 3 + (z - 3) * 0.81, 0, a + Math.PI / 2, 0).add(new THREE.DodecahedronGeometry(1.2, 0), 0xffffff, x * 0.76, 1.3, 3 + (z - 3) * 0.76, 0, 0, 0, 1.2, 0.6, 1); }
    R.forEach((c, i) => k.add(new THREE.TorusGeometry(8.4 - i * 0.5, 0.28, 5, 24, Math.PI), c, 0, 3, -0.5));
    k.add(box(12, 0.4, 1.8), 0xb88a5a, 0, 1.9, 9.4); for (let i = 0; i < 5; i++) k.add(box(0.3, 1.6, 0.3), 0x8a6238, -5.6 + i * 2.8, 2, 10.2);
    for (const s of [-1, 1]) k.add(new THREE.SphereGeometry(1.5, 10, 8), 0xff8a1e, 5 + s * 1.2, 5.6, 8, 0, 0, s * -0.5, 1, 1.2, 0.2).add(new THREE.SphereGeometry(0.9, 10, 8), 0xffd850, 5 + s * 1.2, 5.6, 8.2, 0, 0, s * -0.5, 1, 1.2, 0.2); k.add(new THREE.SphereGeometry(0.4, 8, 6), 0x2a2430, 5, 5.2, 8.1, 0, 0, 0, 1, 3, 1);
    return { g: plain([mesh(k.build())]), h: 2.6 };
  },
  manaus() { // pembe opera binası ve çini kubbesi, dev ağaçlar, çay renkli ırmakta tekne ve nilüferler
    const k = new Kit();
    k.add(cyl(13, 13.4, 1, 28), 0x5aa84a, 0, 0.5, 0).add(box(23, 0.3, 8), 0x4a8a78, 0, 1.05, 8);
    k.add(box(11, 5, 6), 0xe89a90, 0.5, 3.5, -3.5).add(box(11.6, 0.6, 6.6), 0xfbf6ea, 0.5, 6.2, -3.5).add(new THREE.ConeGeometry(4, 1.8, 4), 0xf8e8d0, 0.5, 7.4, -1.4, 0, Math.PI / 4, 0, 1.2, 1, 0.5).add(cyl(2.8, 2.9, 1.6, 14), 0xfbf6ea, 0.5, 7.4, -4.4);
    for (let i = 0; i < 6; i++) k.add(box(0.6, 4, 0.6), 0xfbf6ea, -3.8 + i * 1.72, 3.2, 0);
    k.add(new THREE.SphereGeometry(3, 12, 8), (f) => [0x1f9a5a, 0xffc928, 0x2a5cd0][f % 3], 0.5, 8.2, -4.4, 0, 0, 0, 1, 1.1, 1).add(new THREE.ConeGeometry(0.3, 1.6, 6), 0xf0c040, 0.5, 12.2, -4.4);
    for (const [x, z, h] of [[-9, -3, 8], [9.6, -4, 9], [-7, -7, 10], [8.6, 1.6, 5.6], [-10, 1.6, 5]]) k.add(cyl(0.4, 0.7, h, 7), 0x7a4e2c, x, 1 + h / 2, z).add(new THREE.DodecahedronGeometry(2.3, 0), 0x2f8a3e, x, 1.4 + h, z, 0.3, 0, 0, 1.1, 0.8, 1).add(new THREE.DodecahedronGeometry(1.6, 0), 0x58b04a, x + 1.2, h, z + 1);
    k.add(box(2, 1, 5), 0xfbf6ea, -3.4, 1.7, 8, 0, 1.3, 0).add(box(1.7, 1, 3.6), 0x2a6ad8, -3.4, 2.6, 8, 0, 1.3, 0).add(box(2.1, 0.3, 4.4), 0xffc928, -3.4, 3.3, 8, 0, 1.3, 0);
    for (const [x, z, s] of [[4, 7.4, 1.3], [7, 9, 1], [1.6, 10, 0.9]]) k.add(cyl(s, s, 0.2, 12), 0x3fae4a, x, 1.3, z).add(new THREE.DodecahedronGeometry(s * 0.4, 0), 0xff70b8, x, 1.6, z);
    return { g: plain([mesh(k.build())]), h: 2.4 };
  },
  rio() { // şeker somunu tepe ve teleferiği, dalgalı kaldırımlı plaj, şemsiyeler, futbol topu
    const k = new Kit();
    k.add(cyl(13, 13.4, 1, 28), 0xf2dca0, 0, 0.5, 0).add(box(22, 0.3, 8), 0x22b0c0, 0, 1.05, 8);
    k.add(new THREE.SphereGeometry(5, 12, 10), 0x7a8a6a, 4, 2, -4, 0, 0, 0, 0.8, 2.3, 0.8).add(new THREE.SphereGeometry(5.2, 10, 8), 0x3f9a4a, 4, 0.4, -4, 0, 0, 0, 1.1, 0.8, 1.1).add(new THREE.SphereGeometry(3.6, 10, 8), 0x3f9a4a, -5, 1, -5, 0, 0, 0, 1.2, 1.3, 1);
    k.add(box(0.12, 0.12, 10.5), 0x3a3a40, -0.6, 9.4, -4.5, 0, Math.PI / 2 - 0.1, 0.6).add(box(1.6, 1.4, 1.2), 0xffc928, -0.8, 8.2, -4.4).add(box(1.7, 0.5, 1.3), 0x24303c, -0.8, 8.4, -4.4);
    for (let i = 0; i < 9; i++) k.add(box(2.1, 0.12, 1.4), i % 2 ? 0x2a2a30 : 0xfbf6ea, -8.6 + i * 2.15, 1.1, 2.6, 0, i % 2 ? 0.2 : -0.2, 0);
    for (const [x, c] of [[-7, 0xf0409a], [-3, 0xffc928], [7.4, 0x2a5cd0]]) k.add(cyl(0.12, 0.12, 3, 5), 0xffffff, x, 2.5, 5).add(new THREE.ConeGeometry(1.9, 1, 8), c, x, 4.2, 5);
    for (const [x, z, h] of [[-9.6, -1, 5.6], [9.4, 0.6, 5], [-6.4, 0, 4.4]]) { k.add(cyl(0.22, 0.34, h, 6), 0x8a6a45, x, 1 + h / 2, z); for (let i = 0; i < 6; i++) k.add(box(2.4, 0.2, 0.7), 0x2f9a4a, x + Math.cos(i * 1.047) * 1.05, 1 + h, z + Math.sin(i * 1.047) * 1.05, 0, -i * 1.047, -0.35); }
    k.add(new THREE.IcosahedronGeometry(1.5, 1), (f) => (f % 7 === 0 ? 0x24242c : 0xfbf6ea), 1.6, 2.5, 5.4);
    return { g: plain([mesh(k.build())]), h: 2.5 };
  },
  luksor() { // tapınak kapısı, önünde iki dikilitaş, boyalı sütunlar, gökte balon
    const k = new Kit(), S = 0xe0b87c, D = 0xc09454;
    k.add(cyl(13, 13.4, 1, 28), 0xe6cf8e, 0, 0.5, 0).add(box(22, 0.3, 4.6), 0x3a9ad0, 0, 1.05, 9.4);
    for (const s of [-1, 1]) { k.add(cyl(2.9, 3.9, 11, 4), S, s * 5.4, 6.5, -2, 0, Math.PI / 4, 0, 1, 1, 0.5).add(box(4.6, 0.7, 2.4), D, s * 5.4, 12.2, -2).add(box(1.2, 2.2, 0.3), 0x1f56b0, s * 5.4, 7, 0.1); k.add(cyl(0.55, 0.85, 9, 4), 0xeac48c, s * 3.2, 5.5, 3.4, 0, Math.PI / 4).add(new THREE.ConeGeometry(0.55, 1.2, 4), 0xe8b838, s * 3.2, 10.6, 3.4, 0, Math.PI / 4); for (const z of [-5.4, -8.4]) k.add(cyl(0.9, 1, 7, 10), S, s * 2.4, 4.5, z).add(cyl(1.5, 0.9, 1.3, 10), 0x2f9a8a, s * 2.4, 8.5, z).add(cyl(1.05, 1.05, 0.4, 10), 0xb8442e, s * 2.4, 6, z); k.add(box(1.2, 1.4, 3), D, s * 6.6, 1.7, 4.6).add(new THREE.SphereGeometry(0.8, 8, 6), S, s * 6.6, 3, 5.6); }
    k.add(box(4.6, 1.4, 1.6), S, 0, 9, -2).add(box(5, 0.5, 2), 0xe8b838, 0, 10, -2);
    k.add(new THREE.SphereGeometry(2.6, 12, 9), (f) => [0xe0442a, 0xf2c84a][(f >> 2) % 2], -9, 16, -5).add(box(1, 0.9, 1), 0x7a4e2c, -9, 11.8, -5).add(cyl(0.05, 0.05, 1.8, 4), 0x3a2a20, -9.5, 13, -5).add(cyl(0.05, 0.05, 1.8, 4), 0x3a2a20, -8.5, 13, -5);
    return { g: plain([mesh(k.build())]), h: 2.6 };
  },
  kahire() { // üç piramit, önde yatan sfenks, Nil kıyısında kule, hurma
    const k = new Kit(), S = 0xe0b870, D = 0xc49a54;
    k.add(cyl(13, 13.4, 1, 28), 0xe6cf8e, 0, 0.5, 0).add(box(5, 0.3, 22), 0x3a9ad0, 9.4, 1.05, 0);
    for (const [x, z, b, n] of [[-3.4, -3.4, 12, 9], [3.6, -5.6, 8.4, 7], [-9, 1.8, 5, 5]]) { for (let i = 0; i < n; i++) k.add(box(b * (1 - i / n), 1.25, b * (1 - i / n)), i % 2 ? S : D, x, 1.6 + i * 1.25, z); k.add(new THREE.ConeGeometry(b / n * 0.75, 1.1, 4), 0xf6ecd2, x, 1.5 + n * 1.25, z, 0, Math.PI / 4, 0); }
    k.add(box(3, 2, 7), S, -1, 2, 6.4, 0, 1.15, 0).add(box(1, 1, 3), S, 3.0, 1.6, 7.2, 0, 1.15, 0).add(box(1, 1, 3), S, 3.6, 1.6, 5.2, 0, 1.15, 0).add(new THREE.SphereGeometry(1.35, 10, 8), 0xeac482, 2.2, 5, 5.1).add(new THREE.SphereGeometry(1.7, 10, 7), 0x2a62a8, 1.9, 5.3, 5.2, 0, 0, 0, 1, 1, 0.9);
    k.add(cyl(0.9, 1.1, 14, 10), 0xf2e2c0, 9.2, 8, -6).add(cyl(1.7, 1.0, 1.6, 10), 0xe0a860, 9.2, 15.6, -6).add(cyl(0.1, 0.16, 3, 5), 0xd8d8d8, 9.2, 17.8, -6);
    k.add(cyl(0.2, 0.34, 4.4, 6), 0x8a6a45, 5.6, 3.2, 1.6); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; k.add(box(2.4, 0.16, 0.6), 0x3f9a4a, 5.6 + Math.cos(a), 5.4, 1.6 + Math.sin(a), 0, -a, -0.4); }
    return { g: plain([mesh(k.build())]), h: 2.6 };
  },
  iskenderiye() { // antik İskenderiye Feneri (üç kademe, tepesinde ateş), yanında kütüphanenin eğik diski, önde rıhtım ve yelkenli
    const k = new Kit(), LI = 0xf2e2bc, LD = 0xd8c090;
    k.add(cyl(13, 13.4, 1, 28), 0xe6cf8e, 0, 0.5, 0).add(box(25, 0.3, 8), 0x1f9ab8, 0, 1.05, 8);
    k.add(box(9, 1.6, 9), LD, -2.5, 1.8, -3).add(box(5.6, 10, 5.6), LI, -2.5, 7.4, -3).add(box(6.4, 0.6, 6.4), LD, -2.5, 12.5, -3).add(cyl(2.1, 2.3, 6, 8), LI, -2.5, 15.6, -3).add(cyl(2.6, 2.6, 0.5, 8), LD, -2.5, 18.7, -3).add(cyl(1.3, 1.4, 3, 10), LI, -2.5, 20.3, -3);
    for (let i = 0; i < 4; i++) k.add(cyl(0.16, 0.16, 1.8, 5), LD, -2.5 + (i % 2 ? 0.9 : -0.9), 22.6, -3 + (i > 1 ? 0.9 : -0.9));
    k.add(new THREE.SphereGeometry(0.95, 8, 6), 0xff9a2a, -2.5, 22.6, -3).add(new THREE.ConeGeometry(1.6, 1.4, 8), 0xe8b838, -2.5, 24.1, -3);
    for (let y = 4; y < 12; y += 2.4) for (const x of [-1.2, 1.2]) k.add(box(0.7, 1.1, 0.2), 0x5a4a3a, -2.5 + x, y, -0.15);
    k.add(cyl(4.2, 4.2, 1.2, 20), 0xc8d4d8, 7, 3.4, -1.5, 0.35, 0, -0.2).add(cyl(3.7, 3.7, 1.3, 20), 0x8ab8c8, 7, 3.5, -1.5, 0.35, 0, -0.2);
    for (const [x, z, h] of [[-9.6, 1, 3.6], [-8.8, -4, 4.6], [5, -7.6, 4.2], [9, -6.6, 3.4]]) k.add(box(3, h, 3), 0xf0dca8, x, 1 + h / 2, z).add(box(3.3, 0.4, 3.3), 0xc8944e, x, 1.2 + h, z);
    k.add(box(1.4, 0.7, 3.6), 0x7a4e2c, 5, 1.6, 8.4, 0, 1, 0).add(new THREE.ConeGeometry(1.7, 5.4, 3), 0xfdf8ea, 5, 4.8, 8.4, 0, 0.8, 0, 1, 1, 0.16);
    return { g: plain([mesh(k.build())]), h: 2.9 };
  },
  roma() { // oval arena (kemerli duvar, bir yanı yıkık), önde su kemeri, yanda fıstık çamı ve servi
    const k = new Kit(), TR = 0xe8dcc0;
    k.add(cyl(13, 13.4, 1, 28), 0x8aaa5a, 0, 0.5, 0);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2, h = i > 14 && i < 19 ? 5 : 9, x = Math.cos(a) * 6.5, z = Math.sin(a) * 4.6 - 2;
      k.add(box(1.8, h, 1.0), TR, x, 1 + h / 2, z, 0, -a + Math.PI / 2, 0).add(box(0.9, 1.6, 0.3), 0x7a6a58, x * 1.04, 3, z * 1.04 - 0.08, 0, -a + Math.PI / 2, 0);
    }
    k.add(cyl(4.4, 4.4, 0.3, 20), 0xe0c890, 0, 1.2, -2, 0, 0, 0, 1.4, 1, 1);
    for (let i = -3; i <= 3; i++) k.add(box(0.8, 4, 0.8), 0xb8704a, i * 2, 3, 7);
    k.add(box(14.6, 1.2, 1), 0xb8704a, 0, 5.4, 7).add(box(14.6, 0.2, 0.6), 0x4aa8d8, 0, 6.1, 7);
    k.add(cyl(0.3, 0.4, 5, 6), 0x6a4a30, 9.5, 3.5, 2).add(new THREE.SphereGeometry(3, 8, 5), 0x3a6a32, 9.5, 6.6, 2, 0, 0, 0, 1.2, 0.45, 1.2)
      .add(new THREE.ConeGeometry(0.9, 7, 7), 0x2a5a2e, -9.5, 4.5, 1);
    return { g: plain([mesh(k.build())]), h: 2.6 };
  },
};

// ada süsü: ağaçlar, karlı tepeler (hepsi tek gövde). avoid: [x, z, r] şehir yerleri
export const HILLS = [[0.4, 2.2, 1.0], [0.1, -1.9, 1.15], [-2.7, -3.6, 0.75], [2.9, 1.6, 0.7], [-0.2, -6.4, 0.8], [2.9, -8.2, 0.55]]; // adadaki tepeler [x, z, yarıçap]: yol taşları bunların üstünden geçmez
// rx/rz: süs alanının yarı boyları, zc: alanın ortası (ada kuzeye uzadıkça kayar)
export function islandDecor(rx, rz, avoid, seed = 1, zc = 0, o = {}) { // o: { xc: alanın x ortası, hills, fuji: tepeler Fuji gibi, inside(x, z): ada şekli, n: ağaç denemesi, cols: ağaç renkleri }
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const k = new Kit(), GY = 0.95, ok = (x, z, r) => !avoid.some(([ax, az, ar]) => Math.hypot(ax - x, az - z) < ar + r);
  const hills = o.hills || HILLS, xc = o.xc || 0, cols = o.cols || [0x2f8a3e, 0x3c9b48];
  for (const [x, z, r] of hills) if (ok(x, z, r * 0.6)) {
    if (o.fuji) { k.add(new THREE.ConeGeometry(r, r * 1.3, 9), 0x7189ab, x, GY + r * 0.65, z).add(new THREE.ConeGeometry(r * 0.5, r * 0.66, 9), 0xffffff, x, GY + r * 0.98, z); continue; } // Fuji: mavi-gri, geniş kar başlığı
    k.add(new THREE.ConeGeometry(r, r * 1.05, 7), 0x5aa84a, x, GY + r * 0.52, z);
    k.add(new THREE.ConeGeometry(r * 0.36, r * 0.38, 7), 0xffffff, x, GY + r * 0.88, z);
  }
  for (let i = 0; i < (o.n || 90); i++) {
    const x = xc + (rnd() - 0.5) * rx * 2, z = zc + (rnd() - 0.5) * rz * 2;
    if ((o.inside ? !o.inside(x, z) : Math.abs(x - xc) / rx + Math.abs(z - zc) / rz > 1.45 || Math.hypot((x - xc) / rx, (z - zc) / rz) > 0.92) || !ok(x, z, 0.35) || hills.some(([hx, hz, hr]) => Math.hypot(hx - x, hz - z) < hr)) continue;
    const h = 0.45 + rnd() * 0.3;
    k.add(cyl(0.04, 0.05, 0.16, 5), 0x7a5634, x, GY + 0.08, z);
    k.add(new THREE.ConeGeometry(h * 0.38, h, 6), cols[Math.floor(rnd() * cols.length)], x, GY + 0.14 + h / 2, z);
  }
  const m = mesh(k.build()); return m;
}
