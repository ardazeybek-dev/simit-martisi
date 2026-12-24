import * as THREE from 'three';
import { MAT_MAX, poolBegin, poolAdd, poolEnd, poolHide, poolTest, poolWarm } from './pool.js';
import { Kit, vcMat, softMat, rand, pick, clamp, canvasTex, teaGlassProfile, teaGlassLedTex, LIN } from './util.js';
// önbelleğe giren geometri kurulurken dünya tohumuna dokunulmaz: günün uçuşunda önbellek dolu ya da boş olsa da rota aynı kalır
const RND0 = Math.random;
function pureCall(fn, a) { const r = Math.random; Math.random = RND0; try { return fn(...a); } finally { Math.random = r; } }

// ---------------- martı ----------------
// Gövde tek geometri; her kanat iki eklemli (kol + el) ki çırpış dalga gibi aksın.
function wingShape(rootChord, tipChord, len, sweep) {
  const s = new THREE.Shape();
  s.moveTo(0, -rootChord * 0.35); s.lineTo(len, -tipChord * 0.3 + sweep);
  s.lineTo(len, tipChord * 0.7 + sweep); s.lineTo(0, rootChord * 0.65); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
  g.rotateX(Math.PI / 2); // x = açıklık, z = kanat kirişi (arkaya doğru +)
  return g;
}
// uç tüyü (primary): sivri, ince; kanat ucunda yelpaze gibi açılıp "parmak" siluetini verir
function primary(len, w) {
  const s = new THREE.Shape();
  s.moveTo(0, -w * 0.5); s.lineTo(len * 0.7, -w * 0.45); s.lineTo(len, 0); s.lineTo(len * 0.7, w * 0.5); s.lineTo(0, w * 0.5); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false });
  g.rotateX(Math.PI / 2);
  return g;
}
// kanadın ön kenarı: kalın, yuvarlak kemik hattı; kanada kalınlık verir, arkadan bakınca da okunur
function edgeRoll(len, r0, r1) {
  const g = new THREE.CylinderGeometry(r1, r0, len, 7, 1);
  g.rotateZ(-Math.PI / 2); g.translate(len / 2, 0, 0); g.scale(1, 0.75, 1);
  return g;
}

// geometriler türe göre bir kez üretilir; her yeni martı aynı tamponları paylaşır (bellek sızmasın)
const gullGeoCache = {};
// tür = renk: player beyaz martı; grey/red/blue rakipler (renk davranışı söyler: gri süzülür, kırmızı dalar, mavi zikzak çizer);
// pink/night/golden oyuncunun kostüm dolabındaki tüy renkleri
const GULL_PAL = {
  player: { body: 0xfbfaf6, head: 0xffffff, wing: 0xaab4c0, tip: 0x1b1c22, beak: 0xf4b52a, eye: 0x111111 },
  grey: { body: 0x5b6270, head: 0x4b5260, wing: 0x343944, tip: 0x0c0d10, beak: 0xff9a2a, eye: 0xff4a3a }, // rakipler koyu ve doygun: açık denizde ve gökte seçilsin
  red: { body: 0xe03a34, head: 0xcc2f2a, wing: 0x8e1d1a, tip: 0x1e0808, beak: 0xffc23a, eye: 0xfff2b0 },
  blue: { body: 0x2f5fe0, head: 0x284fc4, wing: 0x16358f, tip: 0x060c24, beak: 0xffc23a, eye: 0xfff2b0 }, // deniz turkuazından ayrılan koyu lacivert
  pink: { body: 0xff9cc2, head: 0xffb6d3, wing: 0xe2407f, tip: 0x7d1342, beak: 0xffc23a, eye: 0x111111 }, // flamingo pembesi: beyazla karışmasın
  night: { body: 0x3a3f4c, head: 0x2c303a, wing: 0x1e2129, tip: 0x0a0a0c, beak: 0xffc23a, eye: 0xffe07a },
  golden: { body: 0xffd77a, head: 0xffe39c, wing: 0xe0a53a, tip: 0x8a5a12, beak: 0xff8a3a, eye: 0x111111 },
  sunset: { body: 0xffbb85, head: 0xffcf9e, wing: 0x9b5fc0, tip: 0x3d1f5c, beak: 0xffd34d, eye: 0x111111 },
  mint: { body: 0xdcfff2, head: 0xecfff8, wing: 0x5cc9a7, tip: 0x1f5e4e, beak: 0xf4b52a, eye: 0x111111 },
  ice: { body: 0xeaf6ff, head: 0xf6fbff, wing: 0x8fc9ef, tip: 0x2f6f9f, beak: 0xbfe6ff, eye: 0x2a6fd6 },
  kurye: { body: 0x22b33a, head: 0xeeeee8, wing: 0x1fa834, tip: 0x0f3d14, beak: 0x3cc650, eye: 0x111111 }, // kurye: yeşil, beyaz yüz (kask ayrı)
  taksi: { body: 0xffc81e, head: 0xffd84a, wing: 0xf5b800, tip: 0x15151a, beak: 0xf08a1a, eye: 0x111111 }, // sarı taksi
  cini: { body: 0xfbfaf4, head: 0xffffff, wing: 0x1f4fa8, tip: 0x0d2a66, beak: 0xd8352a, eye: 0x111111 }, // İznik çinisi: beyaz sır, kobalt kanat, mercan kırmızısı gaga
  durum: { body: 0xead6ad, head: 0x8e3f2c, wing: 0x7cc84a, tip: 0x6a1420, beak: 0xd9952a, eye: 0x111111 }, // dürüm: kafa et, kanat marul, uçlar sos
};
function gullGeos(...a) { return pureCall(gullGeos_, a); }
function gullGeos_(type) {
  if (gullGeoCache[type]) return gullGeoCache[type];
  const C = GULL_PAL[type] || GULL_PAL.player;
  const k = new Kit();
  // gövde: ileri (−z) doğru incelen damla
  // sırt (manto) kanat renginde: arkadan bakınca martı beyaz topak değil, gri sırtlı kuş okunur
  k.add(new THREE.SphereGeometry(0.42, 11, 8), (f, y) => (y > 0.2 ? C.wing : C.body), 0, 0, 0, 0, 0, 0, 0.95, 0.82, 1.85);
  k.add(new THREE.SphereGeometry(0.3, 9, 7), (f, y) => (y < -0.05 ? 0xe8e6e0 : C.head), 0, 0.2, -0.72);
  k.add(new THREE.ConeGeometry(0.085, 0.42, 6), C.beak, 0, 0.14, -1.12, -Math.PI / 2);
  k.add(new THREE.SphereGeometry(0.035, 5, 4), 0xd8352a, 0, 0.1, -1.18); // gagadaki kırmızı benek
  for (const s of [-1, 1]) k.add(new THREE.SphereGeometry(0.05, 6, 4), C.eye, s * 0.19, 0.28, -0.86);
  // kuyruk: siyah uçlu yelpaze
  const ts = new THREE.Shape(); ts.moveTo(-0.14, 0); ts.lineTo(0.14, 0); ts.lineTo(0.3, 0.62); ts.lineTo(-0.3, 0.62); ts.closePath();
  const tail = new THREE.ExtrudeGeometry(ts, { depth: 0.05, bevelEnabled: false }); tail.rotateX(Math.PI / 2);
  k.add(tail, (f, y) => C.wing, 0, 0.08, 0.7);
  k.add(new THREE.BoxGeometry(0.6, 0.05, 0.1), C.tip, 0, 0.06, 1.33);
  // toplanmış ayaklar
  for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.06, 0.06, 0.3), 0xf08a3a, s * 0.12, -0.3, 0.45);
  const bodyGeo = k.build();
  // kol: gri yüzey + kalın beyaz ön kenar + beyaz arka kenar şeridi
  const armKit = new Kit().add(wingShape(0.72, 0.62, 1.15, 0.08), C.wing)
    .add(edgeRoll(1.17, 0.085, 0.07), C.body, 0, -0.02, -0.25, 0, -0.126)
    .add(new THREE.BoxGeometry(1.1, 0.056, 0.09), C.body, 0.57, -0.025, 0.45, 0, -0.04);
  const handKit = new Kit().add(wingShape(0.62, 0.3, 0.95, 0.22), C.wing)
    .add(edgeRoll(0.98, 0.07, 0.035), C.body, 0, -0.02, -0.21, 0, -0.35);
  // uç tüyleri: dıştaki dümdüz açılır, içe doğru geriye yatar; ilk ikisinde beyaz "ayna" benek
  for (let i = 0; i < 5; i++) {
    const len = 0.78 - i * 0.08, ry = -0.08 - i * 0.17, bx = 0.6 + i * 0.03, bz = -0.04 + i * 0.075, by = -0.012 - i * 0.007;
    handKit.add(primary(len, 0.15), C.tip, bx, by, bz, 0, ry);
    if (i < 2) handKit.add(new THREE.SphereGeometry(0.045, 5, 3), 0xffffff, bx + Math.cos(ry) * len * 0.72, by + 0.012, bz - Math.sin(ry) * len * 0.72, 0, 0, 0, 1, 0.35, 1);
  }
  if (type === 'kurye') { // kurye kanadı: boydan beyaz şerit, uçlarda sarı-siyah ikaz
    armKit.add(new THREE.BoxGeometry(1.05, 0.02, 0.09), 0xffffff, 0.55, 0.012, 0.12);
    handKit.add(new THREE.BoxGeometry(0.8, 0.02, 0.08), 0xffffff, 0.4, 0.012, 0.12);
    for (let i = 0; i < 4; i++) handKit.add(new THREE.BoxGeometry(0.07, 0.022, 0.16), i % 2 ? 0x111111 : 0xffd21e, 0.62 + i * 0.07, 0.014, 0.18);
  }
  if (type === 'taksi') { // taksi kanadı: damalı şerit
    for (let i = 0; i < 10; i++) armKit.add(new THREE.BoxGeometry(0.11, 0.02, 0.08), i % 2 ? 0x15151a : 0xffffff, 0.06 + i * 0.11, 0.012, 0.12);
  }
  if (type === 'durum') { // dürüm kanadı: marul üstünde kıvrılan koyu sos şeridi
    for (let i = 0; i < 6; i++) armKit.add(new THREE.BoxGeometry(0.2, 0.02, 0.05), 0x6a1420, 0.1 + i * 0.18, 0.012, 0.08 + Math.sin(i * 1.7) * 0.07, 0, Math.sin(i * 1.7 + 0.8) * 0.5);
    for (let i = 0; i < 4; i++) handKit.add(new THREE.BoxGeometry(0.18, 0.02, 0.045), 0x6a1420, 0.08 + i * 0.17, 0.012, 0.1 + Math.sin(i * 2.1) * 0.06, 0, Math.sin(i * 2.1 + 0.5) * 0.5);
  }
  const armGeo = armKit.build();
  const handGeo = handKit.build();
  return (gullGeoCache[type] = { bodyGeo, armGeo, handGeo });
}
// rakip martı siste az kaybolur: yağmur/siste de uzaktan seçilsin.
// RIVAL_POP (0 açık hava → 1 yağmur/sis/kar, main.js yumuşak geçirir): renk doyar, açık gri koyulaşır (açık gri göğe karşı koyu siluet), sis payı %45 → %12.
export const RIVAL_POP = { value: 0 };
const rivalMat = vcMat.clone();
rivalMat.onBeforeCompile = function (sh) {
  THREE.Material.prototype.onBeforeCompile.call(this, sh);
  sh.uniforms.uRivalPop = RIVAL_POP;
  sh.fragmentShader = 'uniform float uRivalPop;\n' + sh.fragmentShader.replace('#include <fog_fragment>', `{
  vec3 c = gl_FragColor.rgb; float l = dot(c, vec3(0.299, 0.587, 0.114)), ch = length(c - vec3(l));
  c = clamp(mix(vec3(l), c, 1.0 + 0.9 * uRivalPop), 0.0, 1.0);
  c *= 1.0 - uRivalPop * 0.42 * smoothstep(0.3, 0.8, l) * (1.0 - smoothstep(0.06, 0.2, ch));
  gl_FragColor.rgb = c;
}
#ifdef USE_FOG
 gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, smoothstep(fogNear, fogFar, vFogDepth) * mix(0.45, 0.12, uRivalPop));
#endif`);
};
rivalMat.customProgramCacheKey = () => 'rival';
export function makeGull(type = 'player') {
  if (type === true) type = 'grey';
  const { bodyGeo, armGeo, handGeo } = gullGeos(type);
  const g = new THREE.Group();
  const gm = type === 'player' ? vcMat : rivalMat; // rakip sise karışmasın (yağmurda gri kuş gri göğe gömülüyordu)
  const body = new THREE.Mesh(bodyGeo, gm);
  body.castShadow = true;
  g.add(body);
  const wings = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 0.28, 0.14, -0.1); arm.scale.x = s; g.add(arm);
    const am = new THREE.Mesh(armGeo, gm); am.castShadow = true; arm.add(am);
    const hand = new THREE.Group(); hand.position.set(1.12, 0, 0.04); arm.add(hand);
    const hm = new THREE.Mesh(handGeo, gm); hm.castShadow = true; hand.add(hm);
    wings.push({ arm, hand, s });
  }
  g.userData.wings = wings;
  g.userData.body = body;
  return g;
}
// tüy rengini değiştirir: aynı ağ, önbellekteki başka geometri
export function paintGull(g, type) {
  const { bodyGeo, armGeo, handGeo } = gullGeos(type);
  g.userData.body.geometry = bodyGeo;
  for (const w of g.userData.wings) { w.arm.children[0].geometry = armGeo; w.hand.children[0].geometry = handGeo; }
}
// phase: çırpış açısı; power 0 = süzülme, 1 = tam çırpış
export function flapGull(g, phase, power, glide = 0.12) {
  for (const w of g.userData.wings) {
    const a = Math.sin(phase) * 0.75 * power;
    // kol dönüşü aynadan sonra uygulanır → sol kanatta işaret ters; el, kolun aynalı uzayında kalır
    w.arm.rotation.z = w.s * (glide + a);
    w.hand.rotation.z = glide * 0.6 + Math.sin(phase - 0.9) * 0.55 * power;
    w.arm.rotation.y = w.s * (-0.05 + Math.cos(phase) * 0.06 * power);
  }
}

// ---------------- simit ----------------
// yemin boyası: [halka yarıçapı, kalınlık, yüz rengi]. Dekor simitler de aynı boyayla kendi kalıplarına gömülür
const PAINT = {
  simit: [0.32, 0.13, () => { const r = Math.random(); return r < 0.2 ? 0xf6e2b3 : r < 0.55 ? 0xb8642a : r < 0.8 ? 0xc97835 : 0x9c4f1f; }], // susam, kızarmış, koyu
  gevrek: [0.34, 0.1, () => { const r = Math.random(); return r < 0.34 ? 0xf3dcaa : r < 0.6 ? 0x9a4a1c : r < 0.85 ? 0xb05a26 : 0x7c3814; }],
};
let baitKind = 'simit';
// Tek geometri: üst yüzler kızarmış, alt yüzler koyu, rastgele yüzler susam
function simitGeo() {
  const [r, t, col] = PAINT.simit;
  return new Kit().add(new THREE.TorusGeometry(r, t, 9, 22), col).build();
}
// simit parçası: halkanın üçte biri, kırık uçları içi açık hamur rengi
function pieceGeo() {
  const arc = new THREE.TorusGeometry(0.32, 0.13, 8, 8, Math.PI * 0.7);
  const k = new Kit().add(arc, () => { const r = Math.random(); return r < 0.2 ? 0xf6e2b3 : r < 0.6 ? 0xb8642a : 0xc97835; });
  for (const a of [0, Math.PI * 0.7]) {
    const cap = new THREE.CircleGeometry(0.13, 8).rotateX(a ? -Math.PI / 2 : Math.PI / 2).rotateZ(a); // halkanın teğetine dik, dışa bakar
    k.add(cap, 0xf3dcae, Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0);
  }
  return k.build();
}
// İzmir gevreği: daha ince, daha koyu, susamı bol
function gevrekGeo() {
  const [r, t, col] = PAINT.gevrek;
  return new Kit().add(new THREE.TorusGeometry(r, t, 9, 22), col).build();
}
function gevrekPieceGeo() {
  const arc = new THREE.TorusGeometry(0.34, 0.1, 8, 8, Math.PI * 0.7);
  const k = new Kit().add(arc, () => { const r = Math.random(); return r < 0.34 ? 0xf3dcaa : r < 0.65 ? 0x9a4a1c : 0xb05a26; });
  for (const a of [0, Math.PI * 0.7]) k.add(new THREE.CircleGeometry(0.1, 8).rotateX(a ? -Math.PI / 2 : Math.PI / 2).rotateZ(a), 0xf3dcae, Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0);
  return k.build();
}
const BAIT = { simit: [simitGeo(), pieceGeo()], gevrek: [gevrekGeo(), gevrekPieceGeo()] };
// şehrin yemi: bundan sonra yaratılan simitler bu geometriyi alır (dünya her uçuşta baştan kurulur)
export function setBait(kind) { baitKind = BAIT[kind] ? kind : 'simit'; [GEO.simit, GEO.piece] = BAIT[baitKind]; }
// ---------------- dekor simitleri (yenmez) ----------------
// Kalıba gömülü, hareketsiz simitler: simit arabasının camlı kasasında, simitçi tablasında, sırıkta.
// simits[]'e hiç girmezler; şeride düşenler uçuş yüksekliğinin altında kalır. Kalıplar şehrin yemine göre bir kez üretilir.
const decorCache = new Map();
const decorGeo = (name, build) => { const key = name + '|' + baitKind; if (!decorCache.has(key)) decorCache.set(key, pureCall(build, [])); return decorCache.get(key); };
const decorSimit = (k, x, y, z, rx = 0, ry = 0, rz = 0, s = 0.72) => { const [r, t, col] = PAINT[baitKind]; k.add(new THREE.TorusGeometry(r, t, 6, 14), col, x, y, z, rx, ry, rz, s); };
// simit arabası: kırmızı kasa, iki teker, itme kolu, tepesinde camlı vitrin (içinde dizili simitler), çizgili tente. Boy 1.9: vapur güvertesinde uçuş yüksekliğinin altında
function simitCartGeo() {
  const k = new Kit(), gk = new Kit(), red = 0xc8352e, wood = 0x8a6242;
  k.add(new THREE.BoxGeometry(1.0, 0.62, 1.6), red, 0, 0.66, 0);
  k.add(new THREE.BoxGeometry(1.06, 0.08, 1.66), 0xf3efe6, 0, 0.99, 0); // tezgâh kenarı
  for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.33, 0.33, 0.08, 12), 0x2a2a30, s * 0.55, 0.33, 0.3, 0, 0, Math.PI / 2);
  k.add(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 5), 0x3a3a40, 0, 0.18, -0.6); // ön ayak
  for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 5), wood, s * 0.35, 1.0, 1.05, -0.9); // itme kolu
  k.add(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 5), wood, 0, 1.33, 1.38, 0, 0, Math.PI / 2);
  // vitrin çerçevesi + cam
  for (const x of [-0.46, 0.46]) for (const z of [-0.74, 0.74]) k.add(new THREE.BoxGeometry(0.05, 0.62, 0.05), 0xf3efe6, x, 1.34, z);
  k.add(new THREE.BoxGeometry(0.98, 0.05, 1.54), 0xf3efe6, 0, 1.66, 0);
  gk.add(new THREE.BoxGeometry(0.92, 0.6, 1.48), 0xffffff, 0, 1.34, 0);
  // içerde: üç sütun halinde üst üste simit
  for (const z of [-0.45, 0, 0.45]) for (let i = 0; i < 4; i++) decorSimit(k, rand(-0.04, 0.04), 1.08 + i * 0.12, z + rand(-0.04, 0.04), -Math.PI / 2, 0, 0, 0.62);
  // çizgili tente
  for (let i = 0; i < 6; i++) k.add(new THREE.BoxGeometry(1.2, 0.05, 0.3), i % 2 ? 0xf3efe6 : red, 0, 1.86 - Math.abs(i - 2.5) * 0.03, -0.75 + i * 0.3);
  for (const x of [-0.5, 0.5]) k.add(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 4), 0xf3efe6, x, 1.76, 0);
  return { solid: k.build(), glass: gk.build() };
}
export function makeSimitCart() {
  const geo = decorGeo('cart', simitCartGeo), g = new THREE.Group();
  const s = new THREE.Mesh(geo.solid, vcMat); s.castShadow = true; g.add(s);
  const gl = new THREE.Mesh(geo.glass, glassMat); gl.renderOrder = 3; g.add(gl);
  return g;
}
// simitçi tablası: X ayaklı sehpa, yuvarlak tepsi, tepsinin ortasında simit dizili sırık
function simitStandGeo() {
  const k = new Kit(), wood = 0x8a6242;
  for (const ry of [Math.PI / 4, -Math.PI / 4]) for (const rz of [0.42, -0.42]) k.add(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 5), wood, 0, 0.45, 0, 0, ry, rz);
  k.add(new THREE.CylinderGeometry(0.62, 0.58, 0.07, 14), 0xc9a26a, 0, 0.92, 0);
  k.add(new THREE.TorusGeometry(0.6, 0.03, 4, 16), 0xa8743e, 0, 0.96, 0, Math.PI / 2);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; decorSimit(k, Math.sin(a) * 0.36, 1.0, Math.cos(a) * 0.36, -Math.PI / 2 + rand(-0.15, 0.15), 0, 0, 0.6); }
  k.add(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 5), wood, 0, 1.7, 0); // sırık
  for (let i = 0; i < 8; i++) decorSimit(k, 0, 1.08 + i * 0.13, 0, -Math.PI / 2 + rand(-0.12, 0.12), 0, rand(-0.12, 0.12), 0.56);
  return k.build();
}
export function makeSimitStand() { const m = new THREE.Mesh(decorGeo('stand', simitStandGeo), vcMat); m.castShadow = true; return m; }
export const GEO = {
  simit: BAIT.simit[0],
  piece: BAIT.simit[1],
  bubble: new THREE.IcosahedronGeometry(0.85, 2),
  blob: new THREE.CircleGeometry(1, 20),
};
// altın simit: düz sarı leke değil, simidin kendi dokusu (susam, kızarık yer) altın tonlarına çevrilir; az ışıma, biraz metal
export const goldMat = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0x8a5600, emissiveIntensity: 0.45, metalness: 0.35, roughness: 0.38, flatShading: true });
goldMat.onBeforeCompile = function (sh) {
  THREE.Material.prototype.onBeforeCompile.call(this, sh); // viraj bükmesi (uBend/uLevel): çağrılmazsa altın simit virajda yolla kıvrılmaz, dümdüz ileride ufukta belirir
  sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float gl = smoothstep(0.03, 0.75, dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)));
    diffuseColor.rgb = mix(vec3(0.80, 0.48, 0.06), vec3(1.0, 0.92, 0.55), gl);`);
};
goldMat.customProgramCacheKey = () => 'gold-simit';
export function makeSimitPiece(gold = false) {
  const m = new THREE.Mesh(GEO.piece, gold ? goldMat : vcMat);
  m.scale.setScalar(1.25);
  return batched(m);
}
export function makeSimit(gold = false) {
  const m = new THREE.Mesh(GEO.simit, gold ? goldMat : vcMat);
  m.castShadow = false;
  return batched(m);
}

// ---------------- toplu çizim (telefon akıcılığı) ----------------
// Telefonda kasmanın asıl sebebi karedeki çizim çağrısı sayısıydı: 100'den fazla simit, onlarca yolcu, tabela, tekne parçası
// her biri ayrı çiziliyordu (~300 çağrı). Nesneler oyunda aynen yaşar (konum, görünürlük, kime bağlı oldukları); ortak
// vcMat ya da altın malzemeyle çizilenler kameranın görmediği katmana alınır ve her kare syncBatches() görünür olanların
// dünya matrisini geometri+malzeme başına tek InstancedMesh'e yazar. Görüntü aynıdır, çağrı sayısı yarının altına iner.
// Malzemesi başka bir şeye değişen parça kendiliğinden normal çizime döner. Dünya matrisleri burada karede bir kez hesaplanır.
const BATCH_LAYER = 1, BATCH_MASK = 1 << BATCH_LAYER, batches = new Map(), instMats = new Map(), _frus = new THREE.Frustum(), _pv = new THREE.Matrix4(), _sph = new THREE.Sphere();
const BATCH_MATS = new Set([vcMat, goldMat]);
function batched(m) { return m; } // (eski kayıt; artık sahnede kendiliğinden bulunur)
const MAT_KEY = new Map([[vcMat, 0], [goldMat, 1]]);
export function batchMat(m) { if (!MAT_KEY.has(m)) { MAT_KEY.set(m, MAT_KEY.size); BATCH_MATS.add(m); } } // başka ortak malzeme de toplu çizilsin (Japonya neon tabelaları)
// aynı malzeme Mesh ve InstancedMesh'te ortak kullanılmasın (her geçişte shader yeniden seçilir): çoklanan için kopya
const instMat = mat => instMats.get(mat) || (instMats.set(mat, Object.assign(mat.clone(), { onBeforeCompile: mat.onBeforeCompile, customProgramCacheKey: mat.customProgramCacheKey })), instMats.get(mat));
// ortak havuz (pool.js): bütün modeller birkaç çizimde. Gölge haritası açıkken (en üst kalite) ve ?pool=0 ile model başına InstancedMesh yolu
const POOL_ON = new URLSearchParams(location.search).get('pool') !== '0'; let pooled = false, poolOk = null;
export function setPooled(on, renderer) {
  if (on && POOL_ON && poolOk === null && renderer) {
    poolOk = renderer.capabilities.isWebGL2 && renderer.capabilities.maxVertexTextures > 0;
    renderer.debug.onShaderError = (gl, prog, vs, fs) => { console.error('shader', gl.getProgramInfoLog(prog), gl.getShaderInfoLog(vs), gl.getShaderInfoLog(fs)); if (/uPool/.test(gl.getShaderSource(vs))) { poolOk = false; setPooled(false); } }; // telefon derleyemezse sonraki kare eski yolla
  }
  pooled = POOL_ON && on && !!poolOk; if (!pooled) poolHide();
}
export const isPooled = () => pooled;
export async function checkPool(renderer) { if (pooled && !(await poolTest(renderer))) { console.warn('pool: wrong picture, old path'); poolOk = false; setPooled(false); } } // sürücü yanlış çiziyorsa eski yola dön
const FOG_CUT = 90; // uzun yolculukta sisin bittiği yerden bu kadar ötesi çizilmez (bütünüyle sis rengindeydi, üçgenlerin yarısından çoğu oradaydı). Pay: virajda yolun ötesi göze daha yakın düşer
export function syncBatches(scene, camera) {
  const cutZ = camera && scene.fog ? camera.position.z - scene.fog.far - FOG_CUT : -Infinity;
  scene.matrixWorldAutoUpdate = false; // render bir daha hesaplamasın
  scene.updateMatrixWorld();
  if (camera) { camera.updateMatrixWorld(); _frus.setFromProjectionMatrix(_pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); }
  for (const b of batches.values()) b.n = 0;
  if (pooled) poolBegin();
  scene.traverseVisible(o => {
    if (o.isInstancedMesh) { if (o.userData.crowdMat) poolCrowd(o, camera); return; }
    if (!o.isMesh) return;
    // aynalanmış (negatif ölçekli) parça toplu çizimde ters yüzle görünmez olur: three.js onu tek başına çizerken düzeltir
    if (!BATCH_MATS.has(o.material) || o.matrixWorld.determinant() < 0) { if (o.layers.mask === BATCH_MASK) o.layers.set(0); return; }
    if (o.layers.mask !== BATCH_MASK) o.layers.set(BATCH_LAYER);
    if (camera) { // kamera dışı: çizme (gölge düşürebilsin diye küre biraz büyük)
      const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
      _sph.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); _sph.radius *= 1.3;
      if (!_frus.intersectsSphere(_sph) || (_sph.center.z + _sph.radius < cutZ && o.parent.userData.fogCut)) return;
    }
    if (pooled && o.geometry.attributes.color) { poolAdd(o.geometry, o.material, MAT_KEY.get(o.material), o.matrixWorld); return; } // köşe rengi olmayan (resimli: bayrak, ok levhası) model başına InstancedMesh'te kalır
    const key = o.geometry.id * MAT_MAX + MAT_KEY.get(o.material); // sayı anahtar: kare başına yüzlerce yazı üretip çöp toplamayı tetiklemesin
    let b = batches.get(key);
    if (!b || b.n >= b.cap) b = growBatch(scene, key, o, b);
    o.matrixWorld.toArray(b.im.instanceMatrix.array, b.n * 16); b.n++;
    if (o.castShadow) b.im.castShadow = true;
    if (o.receiveShadow) b.im.receiveShadow = true;
  });
  if (pooled) { if (camera) poolEnd(scene); else poolWarm(scene); } // kamera yoksa yalnız derleme hazırlığı (main.js)
  batches.forEach((b, key) => {
    b.im.count = b.n; b.im.visible = b.n > 0;
    if (b.n) { // yalnızca kullanılan kısım GPU'ya gider (tampon iki katına büyüyerek ayrılıyor)
      b.idle = 0; const im = b.im.instanceMatrix; im.clearUpdateRanges(); im.addUpdateRange(0, b.n * 16); im.needsUpdate = true;
      if (b.im.parent !== scene) scene.add(b.im);
    }
    else if (++b.idle > 600) { scene.remove(b.im); b.im.dispose(); batches.delete(key); } // uzun süre kullanılmayan
  });
}
// kalabalık (gemi, Kız Kulesi): altı görünüş altı ayrı çizimdi; havuz açıkken kişiler tek tek matris olarak havuza girer
function poolCrowd(im, camera) {
  if (!pooled) { if (im.layers.mask === BATCH_MASK) { im.layers.set(0); im.instanceMatrix.needsUpdate = true; } return; }
  if (im.layers.mask !== BATCH_MASK) im.layers.set(BATCH_LAYER);
  const g = im.geometry, mat = im.userData.crowdMat, key = MAT_KEY.get(mat), ms = im.userData.ms ||= Array.from({ length: im.count }, () => new THREE.Matrix4());
  if (!g.boundingSphere) g.computeBoundingSphere();
  for (let i = 0; i < im.count; i++) {
    const m = ms[i]; m.fromArray(im.instanceMatrix.array, i * 16).premultiply(im.matrixWorld);
    if (camera) { _sph.copy(g.boundingSphere).applyMatrix4(m); _sph.radius *= 1.3; if (!_frus.intersectsSphere(_sph)) continue; }
    poolAdd(g, mat, key, m);
  }
}
function growBatch(scene, key, m, old) {
  const cap = old ? old.cap * 2 : 16, im = new THREE.InstancedMesh(m.geometry, instMat(m.material), cap);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.userData.batch = true; // batch: tests/pool.cjs
  if (old) { im.instanceMatrix.array.set(old.im.instanceMatrix.array); scene.remove(old.im); old.im.dispose(); }
  const b = { im, cap, n: old ? old.n : 0, idle: 0 };
  batches.set(key, b); scene.add(im);
  return b;
}

// ---------------- yolcu ----------------
// Görünüm = gömlek, pantolon/etek, ten, saç, şapka, atkı, duruş. Değişkenler önceden birleştirilir (görünüm × simit var/yok × kızgın).
const SHIRTS = [0x3a6ea5, 0xd9544f, 0x4f9d69, 0xe3b23c, 0x7d5ba6, 0x2f3b4c, 0xe07a5f, 0x5fa8d3, 0xf2efe6, 0xe89bb0, 0x8fbf9f, 0xc98b5a];
const PANTS = [0x262c3a, 0x3b4a66, 0x5a4636, 0x4d5560, 0x2f4f6f, 0x8a7a64];
const SKINS = [0xf1c9a5, 0xe8b896, 0xd49b74, 0xb7785a, 0x8d5a3c];
const HAIRS = [0x2e211a, 0x5a3b26, 0x1a1a1a, 0xc9c3b8, 0xb5652e, 0xe0c27a];
const HATS = ['', 'kasket', 'bere', 'hasir', 'esarp', 'fes', 'kep'];
const HAT_COLS = [0x3b3b3b, 0xc8352e, 0x3a6ea5, 0xe8d8a8, 0x7d5ba6, 0x4f9d69, 0xe89bb0];
const personCache = new Map();
const _la = new THREE.Vector3(), _lb = new THREE.Vector3(), _ld = new THREE.Vector3(), _ly = new THREE.Vector3(0, 1, 0), _lq = new THREE.Quaternion(), _le = new THREE.Euler(), _lc = new THREE.Color();
const SKIN_LIFT = 1.55;
// mode: '' ayakta · 'sit' bankta oturur, denize bakar (elinde çay ya da boş) · 'feed' küpeşteye yaslanmış, simidi martıya uzatır
function personGeo(...a) { return pureCall(personGeo_, a); }
function personGeo_(L, hold, angry, mode = '') {
  const key = L.id + '|' + hold + '|' + angry + '|' + mode;
  if (personCache.has(key)) return personCache.get(key);
  const k = new Kit(), sit = mode === 'sit', dy = sit ? -0.32 : 0;
  const head = angry ? 0xe2584e : L.skin;
  const up = (geo, c, x, y, z, rx = 0, ry = 0, rz = 0, sx, sy, sz) => k.add(geo, c, x, y + dy, z, rx, ry, rz, sx, sy, sz); // gövdeden yukarısı oturunca alçalır
  // kafa takımı (kafa, saç, şapka, yüz) kafanın merkezine göre bir boy büyük: tatlı, iri kafalı yolcular, uzaktan da yüzleri okunur
  const HS = 1.25, HY = 1.95;
  const hd = (geo, c, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => up(geo, c, x * HS, HY + (y - HY) * HS, z * HS, rx, ry, rz, sx * HS, sy * HS, sz * HS);
  const cyl = (rt, rb, h, c, x, y, z, rz = 0, rx = 0) => up(new THREE.CylinderGeometry(rt, rb, h, 6), c, x, y, z, rx, 0, rz);
  // kol: omuzdan ele (dirsekli duruşta dirsekten geçer) noktadan noktaya; parçalar uç uca değer, eklemde küçük top, uçta ten renkli el.
  // Eski kollar eğimle yerleştiriliyordu: omuz ucu gövdeden dışarı açılıp havada asılı kalıyordu ("gövde kırık" görünüyordu)
  const limb = (pts, c, r = 0.062) => {
    for (let i = 1; i < pts.length; i++) {
      const a = _la.set(...pts[i - 1]), b = _lb.set(...pts[i]), len = a.distanceTo(b);
      _lq.setFromUnitVectors(_ly, _ld.subVectors(b, a).normalize()); _le.setFromQuaternion(_lq);
      up(new THREE.CylinderGeometry(r, r, len, 6), c, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, _le.x, _le.y, _le.z);
      if (i < pts.length - 1) up(new THREE.SphereGeometry(r, 6, 4), c, b.x, b.y, b.z); // dirsek
    }
    up(new THREE.SphereGeometry(r, 6, 4), c, ...pts[0]); // omuz
    const h = pts[pts.length - 1]; up(new THREE.SphereGeometry(0.078, 6, 5), L.skin, h[0], h[1], h[2]); // el
  };
  if (sit) { // uyluk öne, baldır aşağı
    for (const x of [-0.12, 0.12]) {
      k.add(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 6), L.pants, x, 0.5, 0.2, Math.PI / 2);
      k.add(new THREE.CylinderGeometry(L.skirt ? 0.06 : 0.1, L.skirt ? 0.06 : 0.1, 0.46, 6), L.skirt ? L.skin : L.pants, x, 0.25, 0.44);
      k.add(new THREE.BoxGeometry(0.2, 0.08, 0.3), 0x2a221c, x, 0.04, 0.52);
    }
  } else {
    if (L.skirt) {
      k.add(new THREE.CylinderGeometry(0.24, 0.4, 0.62, 8), L.pants, 0, 0.62, 0);
      for (const x of [-0.1, 0.1]) cyl(0.06, 0.06, 0.4, L.skin, x, 0.2, 0);
    } else for (const x of [-0.12, 0.12]) cyl(0.11, 0.12, 0.8, L.pants, x, 0.4, 0);
    for (const x of [-0.12, 0.12]) k.add(new THREE.BoxGeometry(0.2, 0.08, 0.3), 0x2a221c, x, 0.04, 0.04); // ayakkabı (yüzler +z'ye, gelen martıya bakar)
  }
  up(new THREE.CylinderGeometry(0.25, 0.32, 0.95, 8), L.shirt, 0, 1.25, 0);
  if (L.jacket) for (const x of [-0.17, 0.17]) up(new THREE.BoxGeometry(0.16, 0.9, 0.05), L.jacket, x, 1.27, 0.28);
  hd(new THREE.SphereGeometry(0.23, 12, 9), head, 0, 1.95, 0);
  // yüz: iki parlak göz, pembe yanaklar, gülümseme; kızgınken çatık kaş ve açık ağız
  for (const x of [-0.085, 0.085]) {
    hd(new THREE.SphereGeometry(0.042, 6, 5), 0x1a1a22, x, 1.94, 0.205, 0, 0, 0, 1, 1.25, 0.7);
    hd(new THREE.SphereGeometry(0.014, 4, 3), 0xffffff, x + 0.015, 1.955, 0.235);
    hd(new THREE.SphereGeometry(0.05, 6, 4), angry ? 0xb8322c : 0xf28c8c, x * 1.65, 1.885, 0.17, 0, 0, 0, 1, 0.7, 0.5);
    if (angry) hd(new THREE.BoxGeometry(0.09, 0.025, 0.03), 0x2a1a14, x, 2.0, 0.215, 0, 0, x > 0 ? 0.45 : -0.45);
  }
  if (angry) hd(new THREE.SphereGeometry(0.045, 6, 4), 0x5a1a1a, 0, 1.855, 0.21, 0, 0, 0, 1, 0.8, 0.6);
  else hd(new THREE.TorusGeometry(0.04, 0.012, 3, 8, Math.PI), 0x7a2e2a, 0, 1.88, 0.222, 0, 0, Math.PI);
  if (L.hair >= 0 && L.hat !== 'esarp') {
    hd(new THREE.SphereGeometry(0.245, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2.2), HAIRS[L.hair], 0, 1.99, -0.02);
    if (L.long) hd(new THREE.BoxGeometry(0.42, 0.42, 0.14), HAIRS[L.hair], 0, 1.82, -0.17);
  }
  // şapka ve aksesuarlar uzaktan, telefonda da seçilsin diye bir boy büyük ve doygun renkli
  const hc = L.hatCol;
  if (L.hat === 'kasket') { hd(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 10), hc, 0, 2.14, 0.01); hd(new THREE.BoxGeometry(0.34, 0.04, 0.22), hc, 0, 2.09, 0.3); }
  else if (L.hat === 'bere') { hd(new THREE.SphereGeometry(0.28, 9, 6, 0, Math.PI * 2, 0, Math.PI / 2), hc, 0, 2.0, 0); hd(new THREE.SphereGeometry(0.1, 5, 4), 0xf2efe6, 0, 2.3, 0); }
  else if (L.hat === 'hasir') { hd(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 12), 0xf0dc9c, 0, 2.12, 0); hd(new THREE.CylinderGeometry(0.2, 0.23, 0.2, 10), 0xf0dc9c, 0, 2.22, 0); hd(new THREE.CylinderGeometry(0.235, 0.235, 0.07, 10), hc, 0, 2.17, 0); }
  else if (L.hat === 'esarp') { hd(new THREE.SphereGeometry(0.27, 10, 7, Math.PI / 2 + 0.85, Math.PI * 2 - 1.7, 0, Math.PI * 0.62), hc, 0, 1.95, -0.03); hd(new THREE.TorusGeometry(0.235, 0.035, 4, 12, Math.PI * 1.1), hc, 0, 1.95, 0.12, 0, 0, -0.05 * Math.PI); hd(new THREE.ConeGeometry(0.2, 0.32, 8), hc, 0, 1.62, -0.12); }
  else if (L.hat === 'fes') { hd(new THREE.CylinderGeometry(0.17, 0.21, 0.3, 10), 0xd42a33, 0, 2.22, 0); hd(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 4), 0x1a1a1a, 0.12, 2.26, 0, 0, 0, 0.6); }
  else if (L.hat === 'kep') { hd(new THREE.SphereGeometry(0.26, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), hc, 0, 2.0, 0); hd(new THREE.BoxGeometry(0.3, 0.04, 0.26), hc, 0, 2.02, 0.32); }
  if (L.scarf) { up(new THREE.CylinderGeometry(0.22, 0.27, 0.17, 8), L.scarfCol, 0, 1.68, 0); up(new THREE.BoxGeometry(0.13, 0.42, 0.05), L.scarfCol, 0.1, 1.48, 0.28); }
  if (L.glasses) { // iki koyu cam, açık renk çerçeve: ten renginden ayrılsın
    hd(new THREE.BoxGeometry(0.46, 0.05, 0.04), L.glassFrame, 0, 2.01, 0.22);
    for (const x of [-0.1, 0.1]) hd(new THREE.BoxGeometry(0.17, 0.13, 0.05), 0x101218, x, 1.97, 0.23);
  }
  if (L.belly) hd(new THREE.SphereGeometry(0.3, 9, 7), L.shirt, 0, 1.08, 0.08, 0, 0, 0, 1, 0.9, 0.95); // amca göbeği
  if (L.beard) hd(new THREE.SphereGeometry(0.2, 8, 6, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), L.beard, 0, 1.9, 0.07, 0, 0, 0, 1, 1.1, 1);
  if (L.must) { // pala bıyık: iki yana sarkan, uzaktan seçilsin diye kalın
    for (const s of [-1, 1]) hd(new THREE.BoxGeometry(0.15, 0.06, 0.07), L.must, s * 0.08, 1.87, 0.22, 0, 0, s * 0.35);
  }
  if (L.bun) hd(new THREE.SphereGeometry(0.12, 7, 5), HAIRS[L.hair], 0, 2.14, -0.16);
  if (L.cane && !sit && mode !== 'feed' && L.pose === 'down') { // dedenin bastonu: sol elde, yere dayalı
    k.add(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 5), 0x5a3a22, -0.44, 0.47, 0.08);
    up(new THREE.BoxGeometry(0.16, 0.05, 0.05), 0x5a3a22, -0.4, 0.96, 0.08);
  }
  if (L.bag) { up(new THREE.BoxGeometry(0.16, 0.5, 0.44), L.bag, 0.38, 1.0, -0.05); up(new THREE.BoxGeometry(0.04, 0.6, 0.04), L.bag, 0.24, 1.55, 0.05, 0, 0, -0.5); }
  // kollar: sol duruşa göre (aşağı / belde / telefon), sağ simit tutuyorsa ya da kızgınsa havada
  const arm = L.shirt, SH = 1.6, sh = s => [s * 0.25, SH, 0]; // omuz: gövde silindirinin üst kenarı
  if (sit) { // iki el kucakta; çaycı ise kucakta ince belli çay bardağı
    for (const s of [-1, 1]) limb([sh(s), [s * 0.34, 1.22, 0.12], [s * 0.13, 1.0, 0.4]], arm);
    if (L.tea) { up(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 10), 0xf6f3ea, 0, 0.92, 0.42); up(new THREE.CylinderGeometry(0.075, 0.055, 0.2, 8), 0xb8401c, 0, 1.03, 0.42); }
  } else if (mode === 'feed') { // küpeşteye yaslanmış: sol el küpeştede, sağ kol simitle öne ve yukarı
    limb([sh(-1), [-0.36, 1.25, 0.2], [-0.3, 1.0, 0.5]], arm);
    limb([sh(1), [0.32, 1.9, 0.35], [0.3, 2.17, 0.62]], arm);
  } else {
    const cane = L.cane && L.pose === 'down';
    if (L.pose === 'hip') limb([sh(-1), [-0.5, 1.3, -0.02], [-0.3, 1.06, 0.06]], arm); // el belde, dirsek dışa
    else if (L.pose === 'phone') { limb([sh(-1), [-0.33, 1.24, 0.1], [-0.2, 1.58, 0.36]], arm); up(new THREE.BoxGeometry(0.13, 0.22, 0.03), 0x1b1c22, -0.2, 1.72, 0.4, -0.25); } // telefon elde, yüze dönük
    else limb([sh(-1), cane ? [-0.4, 0.98, 0.08] : [-0.36, 0.92, 0.03]], arm); // bastonlu dedenin eli bastonun sapında
    if (hold || angry) limb([sh(1), [0.34, 2.4, 0]], arm); // simit elin hemen üstünde (SIMIT_AT)
    else if (L.pose === 'wave') limb([sh(1), [0.42, 1.92, 0.02], [0.6, 2.25, 0.06]], arm);
    else limb([sh(1), [0.36, 0.92, 0.03]], arm);
  }
  const g = k.build();
  // güneş hep önde (SUN_DIR -z), yolcular martıya (+z) bakar: yüzler ters ışıkta yalnız gök ışığı alıp kahverengiye kayıyordu
  // ("herkes siyah tenli"). Ten köşeleri doğrusal renkte SKIN_LIFT kat parlatılır (köşe rengi 1'i aşabilir): malzeme ve çizim sayısı aynı
  {
    _lc.set(L.skin); const c = g.attributes.color.array, r = _lc.r, gg = _lc.g, b = _lc.b;
    for (let i = 0; i < c.length; i += 3) if (Math.abs(c[i] - r) < 1e-4 && Math.abs(c[i + 1] - gg) < 1e-4 && Math.abs(c[i + 2] - b) < 1e-4) { c[i] *= SKIN_LIFT; c[i + 1] *= SKIN_LIFT; c[i + 2] *= SKIN_LIFT; }
  }
  personCache.set(key, g);
  return g;
}
// sınırlı sayıda görünüm: önbellek en fazla 40 × birkaç geometride doyar.
// Tipler: amca (bıyık, göbek, kasket/fes), dede (beyaz saç, sakal, baston, gözlük), teyze (etek, eşarp ya da topuz, çanta),
// abla (uzun saç, telefon, güneş gözlüğü), genç (bere/kep). Tip, simidi kapılınca ne bağıracağını da belirler (main.js).
const KINDS = ['amca', 'amca', 'amca', 'dede', 'dede', 'teyze', 'teyze', 'teyze', 'abla', 'genc'];
const LOOKS = Array.from({ length: 40 }, (_, id) => {
  const kind = KINDS[id % KINDS.length], r = Math.random;
  const L = {
    id, kind, shirt: SHIRTS[(id * 7) % SHIRTS.length], pants: pick(PANTS), skin: pick(SKINS), skirt: false,
    hair: (r() * 3) | 0, long: false, hat: '', hatCol: pick(HAT_COLS), scarf: false, scarfCol: pick([0xd8352e, 0x2f7fd0, 0xf2b81c, 0xf2efe6, 0x2bb3a3]),
    jacket: 0, glasses: false, glassFrame: pick([0xf2efe6, 0xe3b23c, 0xd8352e, 0x1b1c22]),
    bag: 0, tea: r() < 0.8, pose: pick(['down', 'down', 'hip', 'phone', 'wave']),
  };
  const bag = () => pick([0xd8352e, 0xf2b81c, 0x2bb3a3, 0x8a5a32, 0x7d5ba6]);
  if (kind === 'amca') {
    Object.assign(L, { shirt: pick([0xf2efe6, 0x8fbf9f, 0x5fa8d3, 0xc98b5a, 0xe3b23c, 0x3a6ea5]), hair: pick([0, 2, 3]), must: pick([0x1a1a1a, 0x2e211a, 0x8a8178]),
      belly: r() < 0.55, hat: pick(['kasket', 'kasket', 'fes', 'hasir', '']), jacket: r() < 0.45 ? pick([0x2f3b4c, 0x5a4636, 0x6b7a5a]) : 0, glasses: r() < 0.45, pose: pick(['down', 'hip', 'hip', 'wave', 'phone']) });
  } else if (kind === 'dede') {
    Object.assign(L, { shirt: pick([0xf2efe6, 0xc9c3b8, 0x8fbf9f, 0xe8d8a8]), hair: 3, must: 0xece8e0, beard: r() < 0.55 ? 0xece8e0 : 0, cane: r() < 0.75,
      hat: pick(['kasket', 'kasket', 'fes', 'hasir', '']), hatCol: pick([0x3b3b3b, 0x5a4636, 0x2f3b4c]), jacket: pick([0x6b5a4a, 0x2f3b4c, 0x8a7a64, 0x5a6b5a]), glasses: r() < 0.7, pose: 'down' });
  } else if (kind === 'teyze') {
    const esarp = r() < 0.5;
    Object.assign(L, { skirt: r() < 0.8, hair: pick([0, 1, 4, 5]), long: !esarp && r() < 0.3, bun: !esarp && r() < 0.5, hat: esarp ? 'esarp' : r() < 0.2 ? 'hasir' : '',
      hatCol: pick([0xe89bb0, 0x7d5ba6, 0x2bb3a3, 0xd8352e, 0xe8d8a8, 0x3a6ea5]), shirt: pick([0xe89bb0, 0x7d5ba6, 0xd9544f, 0x4f9d69, 0xe07a5f, 0xe3b23c]),
      pants: pick([0x2f4f6f, 0x5a4636, 0x7d5ba6, 0x262c3a]), bag: r() < 0.6 ? bag() : 0, glasses: r() < 0.35, scarf: r() < 0.25, pose: pick(['down', 'hip', 'wave', 'down']) });
  } else if (kind === 'abla') {
    Object.assign(L, { skirt: r() < 0.5, hair: pick([0, 1, 2, 4, 5]), long: true, hat: r() < 0.25 ? pick(['hasir', 'bere']) : '', bag: r() < 0.5 ? bag() : 0,
      glasses: r() < 0.4, glassFrame: pick([0xe3b23c, 0xd8352e, 0x1b1c22]), scarf: r() < 0.2, pose: pick(['phone', 'phone', 'wave', 'down']) });
  } else {
    Object.assign(L, { hair: pick([0, 1, 2, 4]), hat: r() < 0.6 ? pick(['bere', 'kep', 'kep']) : '', scarf: r() < 0.3, glasses: r() < 0.25, pose: pick(['phone', 'wave', 'down']) });
  }
  return L;
});
export const SIMITCI_LOOK = { id: 'simitci', shirt: 0xf2efe6, pants: 0x262c3a, skin: 0xd49b74, hair: 1, hat: 'kasket', hatCol: 0x3b3b3b, scarf: true, scarfCol: 0xc8352e, pose: 'down' };
// simidin elde durduğu yer (yolcunun yerel ekseninde)
const SIMIT_AT = { '': [0.34, 2.56, 0], feed: [0.3, 2.3, 0.66] };
let heldK = 1; // elde tutulan simidin boyu (Dev simitler modunda 2)
export const setHeldSimit = k => { heldK = k; };
export function makePerson(hold, look = pick(LOOKS), mode = '') {
  const mesh = new THREE.Mesh(personGeo(look, hold, false, mode), vcMat);
  mesh.castShadow = true;
  mesh.rotation.y = rand(-0.6, 0.6);
  // simit tutanların boyu sabit (elindeki simidin yeri main.js'te hesaplanır); ötekiler biraz uzun/kısa, arada çocuk
  const kid = !hold && Math.random() < 0.08;
  if (!hold) mesh.scale.setScalar(kid ? 0.68 : rand(0.92, 1.08));
  let simit = null;
  if (hold) { simit = makeSimit(); simit.position.set(...SIMIT_AT[mode] || SIMIT_AT['']); if (heldK !== 1) simit.scale.multiplyScalar(heldK); mesh.add(simit); }
  const angryGeo = () => personGeo(look, false, true, mode === 'sit' ? 'sit' : '');
  return { mesh, simit, sy: simit ? simit.position.y : 0, angryGeo, calmGeo: mesh.geometry, angry: 0, ph: Math.random() * 6, feeder: mode === 'feed', sit: mode === 'sit', kind: kid ? 'cocuk' : look.kind || 'amca' };
}
// bütün yolcu kalıplarını boşta parça parça hazırla: simit kapıldığı an (kızgın yüz) ya da yeni vapur gelince üretim takılması olmasın
export function warmPeople() {
  const jobs = [];
  for (const L of LOOKS) for (const [h, a, m] of [[true, false, ''], [false, false, ''], [false, true, ''], [false, false, 'sit'], [false, true, 'sit'], [true, false, 'feed']]) jobs.push(() => personGeo(L, h, a, m));
  for (const [h, a] of [[true, false], [false, false], [false, true]]) jobs.push(() => personGeo(SIMITCI_LOOK, h, a, ''));
  const next = () => { for (let i = 0; i < 4 && jobs.length; i++) jobs.shift()(); if (jobs.length) setTimeout(next, 30); };
  setTimeout(next, 300);
}
// güverte bankı: küpeşte boyunca, sırtı içe dönük; oturanlar denize bakar
export const BENCH = new Kit()
  .add(new THREE.BoxGeometry(0.5, 0.07, 2.1), 0xa8743e, 0, 0.47, 0)
  .add(new THREE.BoxGeometry(0.06, 0.4, 2.1), 0xa8743e, -0.27, 0.78, 0, 0, 0, 0.12)
  .add(new THREE.BoxGeometry(0.42, 0.45, 0.06), 0x2b3a4c, 0, 0.22, -0.9)
  .add(new THREE.BoxGeometry(0.42, 0.45, 0.06), 0x2b3a4c, 0, 0.22, 0.9)
  .build();

// can simidi: turuncu-beyaz dilimli halka; tekne kenarlarına asılır (ry: yüzü dışa baksın)
const BUOY_RING = (f) => (f % 8 < 4 ? 0xff7a1a : 0xffffff);
const lifeRing = (k, r, x, y, z, ry = Math.PI / 2) => k.add(new THREE.TorusGeometry(r, r * 0.32, 5, 12), BUOY_RING, x, y, z, 0, ry);
// dekor teknelerinin tayfası: güvertede duran yolcular; main.js martı yakınken zıplatır, el sallatır (userData.crew)
function addCrew(g, spots) {
  g.userData.crew = spots.map(([x, y, z, ry, sit]) => {
    const p = makePerson(false, undefined, sit ? 'sit' : ''); p.mesh.position.set(x, y, z); p.mesh.rotation.y = ry; p.mesh.scale.setScalar(0.85);
    g.add(p.mesh);
    return { m: p.mesh, y, ph: Math.random() * 6, sit: !!sit };
  });
}

// ---------------- simitçi kayığı ----------------
// Kenarda sallanan sandal; simitçi tepsiden alıp martıya simit fırlatır. Tepsideki yığın atıldıkça azalır.
function boatHull(depth = 0.75) {
  const s = new THREE.Shape();
  s.moveTo(0, -2.4); s.quadraticCurveTo(1.05, -1.2, 1, 0.4); s.quadraticCurveTo(0.95, 1.8, 0, 2.3);
  s.quadraticCurveTo(-0.95, 1.8, -1, 0.4); s.quadraticCurveTo(-1.05, -1.2, 0, -2.4);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 5 });
  g.rotateX(-Math.PI / 2);
  return g;
}
// gövde renk şeritleri ayrı katmanlar (tek kalıpta yüz rengi testere dişi gibi kırılır); bands: [[kalınlık, renk], ...] alttan üste
function hullBands(k, bands, y0, sx = 1, sz = 1) {
  let y = y0;
  for (const [h, c] of bands) { k.add(boatHull(h), c, 0, y, 0, 0, 0, 0, sx, 1, sz); y += h; }
  return k;
}
const BOAT = hullBands(new Kit(), [[0.4, 0xf3efe6], [0.22, 0x3a7fc2], [0.13, 0xc8352e]], -0.25)
  .add(new THREE.BoxGeometry(1.75, 0.08, 4), 0x9c6a3e, 0, 0.32, 0)
  .add(new THREE.BoxGeometry(1.7, 0.1, 0.32), 0xa8774a, 0, 0.48, -1.1) // oturaklar: üstü gövde ağzından (0,50) yüksek (aynı düzlemde titriyordu), eni gövdenin o noktadaki eninden dar (kıçta dışarı taşıyordu)
  .add(new THREE.BoxGeometry(1.36, 0.1, 0.32), 0xa8774a, 0, 0.48, 1.2)
  .add(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 4), 0x8a5a32, 1.1, 0.55, 0.3, 0.4, 0, 1.35)
  .add(new THREE.CylinderGeometry(0.5, 0.42, 0.08, 10), 0x7a4a26, 0, 0.62, -1.1)
  .build();
const BOAT_TRAY = [[0, 0], [0.22, 0.14], [-0.2, 0.16], [0.02, -0.24], [0.1, 0.05, 1], [-0.12, -0.04, 1]];
// side: kayığın durduğu kenar (+1 sağ); simitçi koridora döner
export function makeSimitBoat(side) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(BOAT, vcMat); hull.castShadow = true; g.add(hull);
  const p = makePerson(true, SIMITCI_LOOK);
  p.mesh.position.set(0, 0.36, 0.25); p.mesh.rotation.y = side > 0 ? Math.PI : 0; g.add(p.mesh);
  const tray = BOAT_TRAY.map(([x, z, up]) => {
    const m = makeSimit(); m.position.set(x, 0.72 + (up ? 0.1 : 0), -1.1 + z); m.rotation.x = -Math.PI / 2 + rand(-0.2, 0.2); m.scale.setScalar(0.75);
    g.add(m); return m;
  });
  return { g, person: p, tray };
}

// ---------------- balıkçı teknesi ----------------
// Koridorun dışında demirli; kamaralı, direkli, oltalı balıkçı. Renk çiftleri pastel.
const FISH_COLS = [[0xf3efe6, 0x5fa8d3, 0xe07a5f], [0xf3efe6, 0x4f9d69, 0xe3b23c], [0x8fc3d9, 0xf3efe6, 0xd9544f], [0xf6e7c8, 0x3a6ea5, 0xc8352e]];
const fishCache = [];
function fishingBoatGeo(...a) { return pureCall(fishingBoatGeo_, a); }
function fishingBoatGeo_(ci) {
  if (fishCache[ci]) return fishCache[ci];
  const [hullC, band, roof] = FISH_COLS[ci];
  const k = hullBands(new Kit(), [[0.4, 0x2b3a4c], [0.5, hullC], [0.22, band]], -0.3, 1.7, 1.9)
    .add(new THREE.BoxGeometry(2.9, 0.08, 7), 0xa8774a, 0, 0.55, 0)
    .add(new THREE.BoxGeometry(1.7, 1.3, 1.8), 0xf3efe6, 0, 1.2, 1.3)
    .add(new THREE.BoxGeometry(1.74, 0.35, 1.84), band, 0, 1.35, 1.3)
    .add(new THREE.BoxGeometry(2, 0.12, 2.1), roof, 0, 1.92, 1.3)
    .add(new THREE.CylinderGeometry(0.07, 0.09, 4.2, 5), 0xf3efe6, 0, 2.6, -1)
    .add(new THREE.BoxGeometry(1.6, 0.05, 0.05), 0xf3efe6, 0, 3.6, -1)
    .add(new THREE.SphereGeometry(0.16, 6, 4), 0xffe07a, 0, 4.75, -1)
    .add(new THREE.SphereGeometry(0.55, 7, 5), 0x7d8f6a, 0.5, 0.65, -2.3, 0, 0, 0, 1.2, 0.45, 1) // ağ yığını
    ;
  for (const s of [-1, 1]) lifeRing(k, 0.36, s * 1.5, 0.85, 0.2);
  return (fishCache[ci] = k.build());
}
const ROD = new Kit().add(new THREE.CylinderGeometry(0.025, 0.04, 3.2, 4), 0x3a2a1c, 0, 1.6, 0).build();
const rodLineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
const ROD_LINE = new THREE.CylinderGeometry(0.008, 0.008, 3.4, 3);
// side: hangi kıyıda (+1 sağ); balıkçı koridora doğru olta sallar
export function makeFishingBoat(side) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(fishingBoatGeo((Math.random() * FISH_COLS.length) | 0), vcMat); hull.castShadow = true; g.add(hull);
  const p = makePerson(false); p.mesh.position.set(-side * 0.7, 0.58, -1.2); p.mesh.rotation.y = rand(-0.4, 0.4); g.add(p.mesh);
  addCrew(g, Math.random() < 0.6 ? [[side * 0.5, 0.58, 2.6, 0]] : []);
  const rod = new THREE.Mesh(ROD, vcMat); rod.position.set(-side * 0.95, 1.7, -1.2); rod.rotation.z = side * 0.9; g.add(rod);
  const line = new THREE.Mesh(ROD_LINE, rodLineMat); line.position.set(-side * 3.35, 2, -1.2); g.add(line);
  return g;
}

// ---------------- yelkenli ve küçük yat ----------------
// Yelken üçgeni direğin arkasına doğru uzanır; pruva -z. Renkler pastel, yelkenler kırık beyaz ya da çizgili.
const SAIL_COLS = [[0xf3efe6, 0x3a6ea5, 0xfdf7ec], [0x2b3a4c, 0xe07a5f, 0xf6e7c8], [0xf3efe6, 0x4f9d69, 0xfdf7ec], [0xf6e7c8, 0xc8352e, 0xf3efe6]];
const sailCache = [];
function sailTri(w, h) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }); g.rotateY(Math.PI / 2); // yelken y-z düzleminde, +z'ye uzanır
  return g;
}
// yelken motifleri: ana yelkenin iki yüzüne de (iskele ve sancaktan görünsün) düz şekiller. Yalnız görüntü: çarpışma kutusu (sailBox) değişmez.
// Merkez: yelken düzleminde (y 3.6, z -1.55), yarıçap ~0.6 — yelkenin o boydaki genişliğinin içinde kalır
const shapeOf = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return new THREE.ShapeGeometry(s); };
const starPts = (r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * 0.45 : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
const HEART = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.55); s.bezierCurveTo(-0.15, -0.35, -0.62, -0.1, -0.6, 0.2); s.bezierCurveTo(-0.58, 0.5, -0.2, 0.62, 0, 0.32); s.bezierCurveTo(0.2, 0.62, 0.58, 0.5, 0.6, 0.2); s.bezierCurveTo(0.62, -0.1, 0.15, -0.35, 0, -0.55); return new THREE.ShapeGeometry(s, 10); })();
const SAIL_MOTIFS = [
  [[new THREE.CircleGeometry(0.62, 22), 0x1f5fbf], [new THREE.CircleGeometry(0.44, 22), 0xffffff], [new THREE.CircleGeometry(0.27, 18), 0x7cc9f2], [new THREE.CircleGeometry(0.12, 14), 0x16161c]], // nazar boncuğu
  [[new THREE.RingGeometry(0.3, 0.62, 22), 0xb06a24], ...[0, 1, 2, 3, 4, 5, 6].map(i => [new THREE.CircleGeometry(0.045, 6).translate(Math.cos(i * 0.9) * 0.46, Math.sin(i * 0.9) * 0.46, 0), 0xfff3d6])], // simit (susamlı)
  [[HEART, 0xe2463b]], // kalp
  [[shapeOf(starPts(0.66)), 0xffa800]], // yıldız
  [[new THREE.CircleGeometry(0.36, 18), 0xffa800], ...Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return [shapeOf([[Math.cos(a - 0.17) * 0.44, Math.sin(a - 0.17) * 0.44], [Math.cos(a) * 0.7, Math.sin(a) * 0.7], [Math.cos(a + 0.17) * 0.44, Math.sin(a + 0.17) * 0.44]]), 0xff5e1a]; })], // güneş
  [[shapeOf([[-0.55, 0], [-0.3, 0.26], [0.1, 0.3], [0.38, 0.12], [0.38, -0.12], [0.1, -0.3], [-0.3, -0.26]]), 0xff8a3d], [shapeOf([[0.3, 0], [0.66, 0.3], [0.66, -0.3]]), 0xff8a3d], [new THREE.CircleGeometry(0.06, 8).translate(-0.33, 0.06, 0), 0x16161c]], // balık
];
const BUNTING = [0xe2463b, 0xffc23a, 0x2bb3a3, 0xff7eb6, 0xfdf7ec];
export function sailboatGeo(...a) { return pureCall(sailboatGeo_, a); }
function sailboatGeo_(ci, mo = 0) {
  const key = ci * 10 + mo;
  if (sailCache[key]) return sailCache[key];
  const [hullC, band, sail] = SAIL_COLS[ci];
  const k = hullBands(new Kit(), [[0.35, 0x2b3a4c], [0.45, hullC], [0.16, band]], -0.3, 1.25, 1.35)
    .add(new THREE.BoxGeometry(2.1, 0.07, 5.4), 0xb98a5a, 0, 0.62, 0)
    .add(new THREE.BoxGeometry(1.3, 0.55, 1.6), 0xf3efe6, 0, 0.9, 0.6)
    .add(new THREE.CylinderGeometry(0.07, 0.09, 8, 5), 0xf3efe6, 0, 4.6, -0.6)
    .add(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 4), 0xf3efe6, 0, 1.55, 1.2, Math.PI / 2)
    .add(sailTri(3.5, 7), (f, y) => (ci % 2 && y > 3 && y < 4.4 ? band : sail), 0, 1.25, -0.5)   // ana yelken
    .add(sailTri(2.4, 6.2), sail, 0, 1.0, -0.75, 0, Math.PI, 0)                                   // flok
    .add(new THREE.BoxGeometry(0.05, 0.4, 0.7), band, 0, 8.7, -0.3);                               // flama
  for (const s of [-1, 1]) lifeRing(k, 0.32, s * 1.12, 0.55, 1.6);
  // motif: katmanlar yelkenden azar azar uzaklaşır (üst üste titremesin); iki yüze ayna gibi. ×1,3: yarıçap ~0,8, yelkenin o boydaki eninde kalır
  // kontur: her parça koyu lacivert ve %15 büyük olarak en alta (açık yelkende renk kaybolmasın; iç katmanların konturu üsttekinin altında kalır)
  for (const [geo] of SAIL_MOTIFS[mo]) { k.add(geo, 0x1d2a44, 0.066, 3.7, -1.55, 0, Math.PI / 2, 0, 1.5); k.add(geo, 0x1d2a44, -0.006, 3.7, -1.55, 0, -Math.PI / 2, 0, 1.5); }
  SAIL_MOTIFS[mo].forEach(([geo, col], i) => { const d = 0.012 + i * 0.006; k.add(geo, col, 0.06 + d, 3.7, -1.55, 0, Math.PI / 2, 0, 1.3); k.add(geo, col, -d, 3.7, -1.55, 0, -Math.PI / 2, 0, 1.3); });
  // bayrak dizisi: direk tepesinden pruvaya, flokun önünde (x 0.14); her bayrak iki yüzlü küçük üçgen
  const top = new THREE.Vector3(0, 8.4, -0.6), bow = new THREE.Vector3(0, 1.05, 2.55), FLAG = shapeOf([[-0.16, 0], [0.16, 0], [0, -0.32]]);
  for (let i = 1; i <= 9; i++) {
    const u = i / 10, y = top.y + (bow.y - top.y) * u - Math.sin(u * Math.PI) * 0.35, z = top.z + (bow.z - top.z) * u, col = BUNTING[(i + ci) % BUNTING.length];
    for (const sd of [1, -1]) k.add(FLAG, col, sd * 0.14, y, z, 0, sd * Math.PI / 2, 0);
  }
  return (sailCache[key] = k.build());
}
// uçuşta ilk çıktığında kurulup kareyi düşüren ortak maketler: menüde boş anlarda birer birer kurulur (main.js preBuild)
export const commonGeoJobs = () => [...SAIL_COLS.flatMap((_, c) => SAIL_MOTIFS.map((_, m) => () => sailboatGeo(c, m))), ...FISH_COLS.map((_, i) => () => fishingBoatGeo(i)), ...KITE_COLS.map((_, i) => () => kiteAssets(i))];
export function makeSailboat(ci = (Math.random() * SAIL_COLS.length) | 0, mo = (Math.random() * SAIL_MOTIFS.length) | 0) {
  const g = new THREE.Group();
  const h = new THREE.Mesh(sailboatGeo(ci, mo), vcMat); h.castShadow = true; g.add(h);
  addCrew(g, [[0.35, 0.66, 2.0, 0], ...(Math.random() < 0.5 ? [[-0.4, 0.66, -1.8, 0.4]] : [])]);
  return g;
}
const YACHT_K = hullBands(new Kit(), [[0.35, 0x2b3a4c], [0.55, 0xfdf7ec], [0.12, 0x5fa8d3]], -0.3, 1.5, 1.6)
  .add(new THREE.BoxGeometry(2.6, 0.07, 6.6), 0xb98a5a, 0, 0.72, 0)
  .add(new THREE.BoxGeometry(2.1, 0.9, 3.2), 0xfdf7ec, 0, 1.2, 0.6)
  .add(new THREE.BoxGeometry(2.14, 0.32, 3.24), 0x2b3a4c, 0, 1.3, 0.6)
  .add(new THREE.BoxGeometry(1.6, 0.7, 1.8), 0xfdf7ec, 0, 2, 0.9)
  .add(new THREE.BoxGeometry(1.64, 0.26, 1.84), 0x2b3a4c, 0, 2.05, 0.9)
  .add(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 4), 0xfdf7ec, 0, 3, 1.2)
  .add(new THREE.BoxGeometry(0.04, 0.3, 0.5), 0xe30a17, 0, 3.5, 1.4);
for (const s of [-1, 1]) for (const z of [-1.4, 2.4]) lifeRing(YACHT_K, 0.34, s * 1.48, 0.6, z);
const YACHT = YACHT_K.build();
export function makeYacht() {
  const g = new THREE.Group(), h = new THREE.Mesh(YACHT, vcMat); h.castShadow = true; g.add(h);
  addCrew(g, [[-0.5, 0.76, -2.2, 0], [0.5, 0.76, -1.5, 0.3], ...(Math.random() < 0.6 ? [[0.3, 2.36, 0.4, 0, true]] : [])]);
  return g;
}

// ---------------- korsan teknesi (Antalya) ----------------
// Turist guleti korsan kılığında: kara gövde, altın bant, kara yelkenler, yüksek kıç köşkü, direkte kurukafa bayrağı. Pruva -z.
// PIRATE_GATE: yerel z'de engeller [merkez, yarı boy, yarı en, tepe]; ön yelkenle arka yelken arasındaki boşluk martının kapısı (PIRATE_GAP).
// martı boyunda ölçülen yelkenler: ön -4.64..-2.56, arka 1.08..2.82, köşk 3.95..6.65; kutulara her yana 0.25 m martı payı
export const PIRATE_GATE = [[-3.6, 1.29, 0.35, 11], [1.95, 1.12, 0.35, 9.6], [5.3, 1.3, 1.45, 6.4]], PIRATE_GAP = -0.74;
let pirateGeo = null;
function pirateShipGeo() {
  if (pirateGeo) return pirateGeo;
  const k = hullBands(new Kit(), [[0.5, 0x15100c], [0.75, 0x2a1d16], [0.2, 0xc9a227], [0.3, 0x2a1d16]], -0.4, 1.75, 3)
    .add(new THREE.BoxGeometry(3.2, 0.08, 12), 0x8a5a34, 0, 1.3, 0)
    .add(new THREE.BoxGeometry(3.1, 4.3, 2.5), (f, y) => (y > 5.2 ? 0xc9a227 : 0x2a1d16), 0, 3.4, 5.3)            // kıç köşkü, üstü altın kenarlı
    .add(new THREE.BoxGeometry(3.3, 0.18, 2.7), 0xc9a227, 0, 5.6, 5.3)
    .add(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 4), 0x2a1d16, 0, 6, 6.3)
    .add(new THREE.SphereGeometry(0.22, 8, 6), 0xffd27a, 0, 6.45, 6.3)                                          // fener
    .add(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 4), 0x5a4030, 0, 1.6, -8, -(Math.PI / 2 - 0.35))            // cıvadra
    .add(new THREE.CylinderGeometry(0.12, 0.16, 10, 6), 0x5a4030, 0, 6.2, -4.5)
    .add(new THREE.CylinderGeometry(0.1, 0.14, 8.6, 6), 0x5a4030, 0, 5.6, 1.2)
    .add(sailTri(2.9, 7.6), 0x1c1c1c, 0, 2.5, -4.45, 0, Math.PI, 0)                                              // kara yelkenler (direkten kıça uzanır)
    .add(sailTri(2.85, 6.2), 0x1c1c1c, 0, 2.4, 1.25, 0, Math.PI, 0)
    .add(new THREE.BoxGeometry(0.04, 1.1, 1.6), 0x111111, 0, 10.4, -3.65)                                       // kurukafa bayrağı
    ;
  for (const s of [-1, 1]) {
    k.add(new THREE.SphereGeometry(0.28, 8, 6), 0xf6f3ea, s * 0.04, 10.5, -3.6, 0, 0, 0, 0.3, 1, 1)
      .add(new THREE.BoxGeometry(0.05, 0.12, 0.8), 0xf6f3ea, s * 0.04, 10.1, -3.6, 0.6);
    for (const z of [-3, -0.5, 2]) k.add(new THREE.BoxGeometry(0.1, 0.32, 0.5), 0x0b0806, s * 1.72, 0.6, z);        // top lombozları
    for (const z of [4.6, 5.9]) k.add(new THREE.BoxGeometry(0.06, 0.6, 0.45), 0xffd27a, s * 1.56, 3.6, z);        // köşk pencereleri
  }
  return (pirateGeo = k.build());
}
// ---------------- Mavi Yolculuk guleti (Muğla) ----------------
// Korsan teknesiyle aynı kalıp (PIRATE_GATE ve PIRATE_GAP aynen geçerli): cilalı ahşap gövde, beyaz yelkenler, kıçta beyaz köşk üstünde mavi tente.
// Martı boyunda dolu kalan yerler korsanınkiyle aynı: ön yelken (-4.64..-2.56), arka yelken (1.08..2.82), köşk + tente (3.9..6.7, tepe 6.1)
let guletGeo = null;
function guletShipGeo() {
  if (guletGeo) return guletGeo;
  const WOOD = 0x9a6236, TEAK = 0xc49a6c, SAIL = 0xfbf8f0, BLUE = 0x2f6fb4, WHITE = 0xf6f3ea, MASTC = 0x8a5a34;
  const k = hullBands(new Kit(), [[0.5, 0x1f3550], [0.75, WOOD], [0.2, WHITE], [0.3, 0xb07a45]], -0.4, 1.75, 3)
    .add(new THREE.BoxGeometry(3.2, 0.08, 12), TEAK, 0, 1.3, 0)
    .add(new THREE.BoxGeometry(3.1, 2.9, 2.6), (f, y) => (y > 3.9 ? WOOD : WHITE), 0, 2.75, 5.3)                 // kıç köşkü: beyaz, ahşap saçak
    .add(new THREE.BoxGeometry(3.3, 1.75, 2.8), (f, y) => (y < 4.5 ? 0x24598f : BLUE), 0, 5.1, 5.3)             // mavi tente: yanları sarkık perde (martı boyunda dolu)
    .add(new THREE.BoxGeometry(3.5, 0.16, 3.0), 0xf4f1e8, 0, 6.05, 5.3)                                         // tentenin beyaz kenarı
    .add(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 4), MASTC, 0, 1.6, -8, -(Math.PI / 2 - 0.35))               // cıvadra
    .add(new THREE.CylinderGeometry(0.12, 0.16, 10, 6), MASTC, 0, 6.2, -4.5)
    .add(new THREE.CylinderGeometry(0.1, 0.14, 8.6, 6), MASTC, 0, 5.6, 1.2)
    .add(sailTri(2.9, 7.6), SAIL, 0, 2.5, -4.45, 0, Math.PI, 0)                                                 // beyaz yelkenler (direkten kıça uzanır)
    .add(sailTri(2.85, 6.2), SAIL, 0, 2.4, 1.25, 0, Math.PI, 0)
    .add(new THREE.BoxGeometry(0.1, 0.12, 2.9), 0x2f6fb4, 0, 2.5, -3.0)                                          // yelken altında mavi şerit (bumba)
    .add(new THREE.BoxGeometry(0.1, 0.12, 2.85), 0x2f6fb4, 0, 2.4, 2.67)
    .add(new THREE.BoxGeometry(0.04, 0.3, 1.1), 0xe2463b, 0, 11.1, -4.0)                                        // direk flaması
    .add(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 4), MASTC, 0, 7.2, 6.55)                                    // kıçta bayrak direği
    .add(new THREE.BoxGeometry(0.04, 0.85, 1.3), 0xe30a17, 0, 7.9, 7.2)                                          // Türk bayrağı
    ;
  for (const s of [-1, 1]) {
    k.add(new THREE.CircleGeometry(0.22, 10), 0xffffff, s * 0.03, 7.9, 7.0, 0, s * Math.PI / 2)                  // ay yıldız (uzaktan beyaz benek)
      .add(new THREE.CircleGeometry(0.1, 6), 0xffffff, s * 0.03, 7.9, 7.35, 0, s * Math.PI / 2);
    for (const z of [-3, -0.5, 2]) k.add(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 8), 0x2b2d33, s * 1.72, 0.6, z, 0, 0, Math.PI / 2); // lombozlar
    for (const z of [4.6, 5.9]) k.add(new THREE.BoxGeometry(0.06, 0.7, 0.5), 0x4d6684, s * 1.56, 3.2, z);       // köşk pencereleri
    lifeRing(k, 0.32, s * 1.62, 1.75, -1.7, 0);
  }
  return (guletGeo = k.build());
}
// tayfa: turistler küpeştede el sallar; throwers: güvertede simit tutan iki turist (main.js atış kalıbıyla simit fırlatır). gulet: Muğla'nın Mavi Yolculuk teknesi
export function makePirateShip(gulet = false) {
  const g = new THREE.Group();
  const h = new THREE.Mesh(gulet ? guletShipGeo() : pirateShipGeo(), vcMat); h.castShadow = true; g.add(h);
  addCrew(g, [[1.1, 1.34, -5.6, 0], [-1.1, 1.34, -2.3, 0.4], [1.0, 1.34, 3.6, -0.3], [-0.9, 1.34, 3.4, 0.2]]);
  const throwers = [[-1.0, -1.2], [1.0, 0.7]].map(([x, z]) => {
    const p = makePerson(true); p.mesh.position.set(x, 1.34, z); p.mesh.scale.setScalar(0.85); g.add(p.mesh);
    return p;
  });
  return { g, throwers };
}

// ---------------- Kilitbahir arabalı feribotu (Çanakkale) ----------------
// Korsan kalıbı (main.js spawnPirate, city.feribot): şeridi yandan keser. Pruva -z: açık pruva rampası suya iner. Martı boyunda dolu yerler:
// rampanın kaldırma portalı (iki direk + üst kiriş, -5.78..-5.42) ve kıçtaki yolcu salonu + köprüüstü (-1.4..6.0). Aradaki araba güvertesi kapı (FERRY_GAP):
// arabaların arasındaki yolcular simidi oraya atar. FERRY_GATE [merkez, yarı boy, yarı en, tepe] (yerel z), kutulara her yana 0.25 m martı payı.
export const FERRY_GATE = [[-5.6, 0.45, 2.65, 7.9], [2.3, 3.95, 2.65, 9.4]], FERRY_GAP = -3.4;
const CAR_COLS = [0xc8352e, 0xf2f2ee, 0x2f6fb4, 0x3a3f4a, 0xe0a030, 0x8fa3b2];
let carFerryG = null;
export function carFerryGeo() {
  if (carFerryG) return carFerryG;
  const WHITE = 0xf6f4ee, BLUE = 0x1f5fae, STEEL = 0x8c939b, WIN = 0x2c4660;
  const k = new Kit()
    .add(new THREE.BoxGeometry(4.8, 0.7, 13), 0x8a2626, 0, -0.25, 0)                                             // su altı: koyu kırmızı
    .add(new THREE.BoxGeometry(4.8, 0.75, 13), WHITE, 0, 0.47, 0)                                                // beyaz borda
    .add(new THREE.BoxGeometry(4.86, 0.34, 13.06), BLUE, 0, 0.96, 0)                                             // mavi bant
    .add(new THREE.BoxGeometry(4.4, 0.08, 12.6), 0x5b6068, 0, 1.15, 0)                                           // araba güvertesi
    .add(new THREE.BoxGeometry(4.0, 0.14, 2.43), (f, y) => (y > 0.9 ? 0xe0b030 : STEEL), 0, 0.76, -7.65, -0.33)  // açık pruva rampası (suya iner)
    .add(new THREE.BoxGeometry(4.8, 0.4, 0.45), BLUE, 0, 7.6, -5.6)                                              // rampa portalının üst kirişi
    .add(new THREE.BoxGeometry(4.0, 3.0, 0.16), (f, y) => (y > 3.8 ? 0xe0b030 : STEEL), 0, 2.65, 6.55)           // kıç rampası: kalkık
    .add(new THREE.BoxGeometry(4.8, 2.4, 7.4), WHITE, 0, 5.1, 2.3)                                               // yolcu salonu (araba güvertesinin üstünde)
    .add(new THREE.BoxGeometry(4.86, 0.75, 6.8), WIN, 0, 5.25, 2.3)                                              // salon pencere bandı
    .add(new THREE.BoxGeometry(4.92, 0.26, 7.5), BLUE, 0, 6.35, 2.3)                                             // salon çatısında mavi bant
    .add(new THREE.BoxGeometry(3.6, 1.9, 2.4), WHITE, 0, 7.4, 1.6)                                               // köprüüstü
    .add(new THREE.BoxGeometry(3.66, 0.6, 2.46), WIN, 0, 7.65, 1.6)
    .add(new THREE.BoxGeometry(5.2, 0.16, 1.2), WHITE, 0, 7.0, 1.0)                                              // köprüüstü kanatları
    .add(new THREE.BoxGeometry(3.9, 0.16, 2.7), BLUE, 0, 8.42, 1.6)
    .add(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 5), 0xe8ebee, 0, 9.8, 1.6)                                   // direk
    .add(new THREE.BoxGeometry(1.4, 0.08, 0.12), 0xe8ebee, 0, 10.4, 1.6)                                          // radar kolu
    .add(new THREE.CylinderGeometry(0.42, 0.5, 2.0, 10), (f, y) => (y > 7.7 ? BLUE : WHITE), 0, 7.35, 4.7)        // baca
    .add(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 4), 0xe8ebee, 0, 7.35, 6.2)                                  // kıçta bayrak direği
    .add(new THREE.BoxGeometry(0.04, 0.7, 1.05), 0xe30a17, 0, 7.9, 6.75);                                         // Türk bayrağı
  for (const s of [-1, 1]) {
    k.add(new THREE.BoxGeometry(0.6, 2.75, 7.4), WHITE, s * 2.1, 2.52, 2.3)                                       // salonun yan duvarları (altından arabalar geçer)
      .add(new THREE.BoxGeometry(0.36, 6.55, 0.36), (f, y) => (y > 6.6 ? BLUE : WHITE), s * 2.22, 4.43, -5.6)    // rampa portalının direkleri
      .add(new THREE.CylinderGeometry(0.035, 0.035, 7.66, 4), 0x2e3238, s * 1.95, 3.9, -7.15, 0.417)             // rampa halatları
      .add(new THREE.BoxGeometry(0.05, 0.05, 7.2), 0xe8ebee, s * 2.3, 7.15, 2.3)                                  // üst güverte korkuluğu
      .add(new THREE.BoxGeometry(0.06, 0.6, 12.4), 0xe8ebee, s * 2.36, 1.55, 0)                                   // güverte küpeştesi
      .add(new THREE.CircleGeometry(0.22, 10), 0xffffff, s * 0.03, 7.9, 6.6, 0, s * Math.PI / 2);                 // bayrakta ay yıldız
    for (let z = -1; z <= 5.6; z += 1.1) k.add(new THREE.BoxGeometry(0.05, 0.55, 0.05), 0xe8ebee, s * 2.3, 6.85, z);
    lifeRing(k, 0.3, s * 2.45, 3.0, -0.8, 0);
  }
  // arabalar: kapıdaki boşlukta ikisi (yolcuların arasında), salonun altında dört tane
  [[-1.1, -2.7], [1.1, -4.4], [-1.1, 0.6], [1.1, 0.9], [-1.1, 3.9], [1.1, 4.3]].forEach(([x, z], i) => {
    const c = CAR_COLS[i % CAR_COLS.length];
    k.add(new THREE.BoxGeometry(1.5, 0.55, 3.0), c, x, 1.47, z).add(new THREE.BoxGeometry(1.3, 0.48, 1.6), c, x, 1.98, z + 0.15)
      .add(new THREE.BoxGeometry(1.32, 0.32, 1.5), 0x34485c, x, 2.0, z + 0.15);
    for (const dz of [-0.95, 0.95]) k.add(new THREE.CylinderGeometry(0.3, 0.3, 1.56, 8), 0x1d1f24, x, 1.4, z + dz, 0, 0, Math.PI / 2);
  });
  return (carFerryG = k.build());
}
// tayfa: salonun üstündeki açık güvertede yolcular; throwers: araba güvertesinde simit tutan iki yolcu (main.js atış kalıbıyla simit fırlatır)
export function makeCarFerry() {
  const g = new THREE.Group();
  const h = new THREE.Mesh(carFerryGeo(), vcMat); h.castShadow = true; g.add(h);
  addCrew(g, [[1.5, 6.5, -0.7, 0], [-1.5, 6.5, -0.6, 0.3], [0.3, 6.5, 5.3, Math.PI], [-1.9, 1.2, -5.0, 0.4]]);
  const throwers = [[1.1, -2.2], [-1.1, -4.8]].map(([x, z]) => {
    const p = makePerson(true); p.mesh.position.set(x, 1.2, z); p.mesh.scale.setScalar(0.85); g.add(p.mesh);
    return p;
  });
  return { g, throwers };
}

// ---------------- Düden şelalesi (Antalya) ----------------
// Şeridin kıyısında traverten falez, tepesinden denize dökülen su perdesi, dibinde köpük. Yerel: su yüzü x=0'da, falez +x'e uzanır.
// main.js dir<0 için grubu y'de çevirir; fallsMat'in dokusunu kaydırarak suyu akıtır.
export const fallsMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, map: canvasTex(64, 256, (g) => {
  g.fillStyle = 'rgba(196,232,248,0.93)'; g.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 90; i++) { // akan köpük çizgileri: yumuşak uçlu, ince
    const x = Math.random() * 64, y = Math.random() * 256, h = 30 + Math.random() * 80, w = 1 + Math.random() * 2.5;
    const r = g.createLinearGradient(0, y, 0, y + h); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.5, `rgba(255,255,255,${0.5 + Math.random() * 0.5})`); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(x, y, w, h); if (y + h > 256) g.fillRect(x, y - 256, w, h);
  }
}) });
fallsMat.map.wrapT = THREE.RepeatWrapping; fallsMat.map.repeat.set(1, 1.5);
let fallsGeo = null;
function fallsCliffGeo() {
  if (fallsGeo) return fallsGeo;
  const k = new Kit(), rock = vert((f, y, x, z) => mixHex(mixHex(0xd4a46c, 0xa9774a, ramp(0.35, 0.7, fbm(z * 0.6, y * 0.15))), 0x8d6a48, ramp(3, -1, y)));
  for (const [z, h, dx] of [[-9, 9.5, 0.6], [-4.5, 11, 0.2], [0, 11.5, 0], [4.5, 10.8, 0.3], [9, 9, 0.8]]) {
    k.add(new THREE.BoxGeometry(9, h + 1, 4.8, 2, 4, 2), rock, 4.5 + dx, h / 2 - 1, z);
    for (let i = 0; i < 2; i++) k.add(new THREE.IcosahedronGeometry(rand(1.6, 2.3), 1), vert((f, y) => mixHex(0x3f6e2c, 0x6f9a4c, (y - h) / 2)), 3 + dx + rand(0, 4), h + 0.2, z + rand(-1.8, 1.8), 0, 0, 0, 1, 0.55, 1);
  }
  for (let z = -10; z <= 10; z += rand(1.6, 2.6)) k.add(new THREE.IcosahedronGeometry(rand(0.8, 1.5), 0), vert((f, y) => mixHex(0x6d5b48, 0xa48765, y)), rand(-0.6, 0.4), 0, z, rand(0, 3), rand(0, 3), 0, 1, 0.6, 1);
  return (fallsGeo = k.build());
}
const FALLS_SHEET = new THREE.PlaneGeometry(1, 1).rotateY(-Math.PI / 2); // -x'e (şeride) bakar
const FOAM = new THREE.SphereGeometry(1, 10, 6), foamMat = new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.85 });
export function makeFalls() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(fallsCliffGeo(), vcMat); c.castShadow = true; g.add(c);
  for (const [z, w, h] of [[-2.5, 3.2, 10.6], [1.2, 4.2, 11.2], [5.4, 2.4, 10]]) { // üç ayrı su perdesi
    const s = new THREE.Mesh(FALLS_SHEET, fallsMat); s.position.set(-0.25, h / 2, z); s.scale.set(1, h, w); s.renderOrder = 2; g.add(s);
  }
  const foam = [];
  for (let i = 0; i < 9; i++) {
    const f = new THREE.Mesh(FOAM, foamMat); f.position.set(rand(-2.4, -0.4), 0.1, rand(-4, 7)); f.scale.set(rand(0.9, 1.6), 0.45, rand(0.9, 1.6)); g.add(f);
    foam.push({ m: f, ph: Math.random() * 6, s: f.scale.x });
  }
  g.userData.foam = foam;
  return g;
}

// ---------------- sünger dalgıcı teknesi (Muğla) ----------------
// Düden şelalesinin yerini alır (aynı kaldırma kalıbı): şeridin yanında demirli küçük dalış teknesi, kıçta merdiven, güvertede tüpler ve sünger yığını,
// direkte kırmızı-beyaz dalgıç bayrağı. Suda bir dalgıç başı, şeridin o yarısında köpük lekeleri (kabarcıkları main.js puff ile çıkarır).
// Yerel: grubun x=0'ı şeridin dışında, şerit -x yönünde (reach: şerit ortasına uzaklık). userData.foam: nabız atan köpük, userData.boat: dalgada sallanan gövde
let diveGeo = null;
function diveBoatGeo() {
  if (diveGeo) return diveGeo;
  const k = hullBands(new Kit(), [[0.35, 0x1f3550], [0.5, 0xf4f1e8], [0.14, 0x2f7fd6]], -0.3, 1.35, 1.55)
    .add(new THREE.BoxGeometry(2.3, 0.08, 6), 0xc49a6c, 0, 0.7, 0)
    .add(new THREE.BoxGeometry(1.7, 1.3, 2), 0xf6f3ea, 0, 1.35, -0.9)                    // kamara
    .add(new THREE.BoxGeometry(1.95, 0.14, 2.3), 0x2f7fd6, 0, 2.06, -0.9)
    .add(new THREE.PlaneGeometry(1.3, 0.5), 0x4d6684, 0, 1.6, -1.91, 0, Math.PI)
    .add(new THREE.CylinderGeometry(0.06, 0.07, 3.6, 5), 0xe8e4da, 0, 3.9, -0.9)          // bayrak direği
    .add(new THREE.BoxGeometry(0.05, 1.0, 1.4), 0xd8262b, 0, 5.05, -0.15)                 // dalgıç bayrağı: kırmızı, çapraz beyaz şerit
    .add(new THREE.BoxGeometry(0.07, 0.2, 1.7), 0xffffff, 0, 5.05, -0.15, 0.62, 0, 0);
  for (const [x, z] of [[-0.55, 1.1], [-0.55, 1.55], [0.55, 1.2]]) k.add(new THREE.CylinderGeometry(0.17, 0.17, 0.95, 8), 0xffc23a, x, 1.2, z).add(new THREE.SphereGeometry(0.08, 6, 4), 0x2b2d33, x, 1.72, z); // tüpler
  for (const [x, y, z, r] of [[0.35, 0.95, 2.0, 0.26], [0.65, 0.95, 2.25, 0.22], [0.48, 1.25, 2.12, 0.2], [0.1, 0.93, 2.35, 0.2]]) k.add(new THREE.IcosahedronGeometry(r, 1), 0xc99a4a, x, y, z, 0, 0, 0, 1, 0.75, 1); // sünger yığını
  for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.04, 0.04, 1.9, 4), 0xc9ccd2, s * 0.3, 0.2, 2.75);  // kıç merdiveni
  for (let y = -0.5; y < 1; y += 0.45) k.add(new THREE.BoxGeometry(0.62, 0.05, 0.05), 0xc9ccd2, 0, y, 2.75);
  return (diveGeo = k.build());
}
let diverGeo = null;
const diverHeadGeo = () => diverGeo ||= new Kit().add(new THREE.SphereGeometry(0.3, 10, 8), 0x1d1f24, 0, 0.1, 0)
  .add(new THREE.BoxGeometry(0.42, 0.2, 0.08), 0x7fd0f0, 0, 0.16, -0.27).add(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 4), 0xffc23a, 0.2, 0.4, 0)
  .add(new THREE.CylinderGeometry(0.2, 0.2, 0.7, 8), 0xffc23a, 0, 0.05, 0.32, Math.PI / 2 - 0.3, 0, 0).build(); // maske, şnorkel, sırtta tüp
export function makeDiveSite(reach) {
  const g = new THREE.Group(), boat = new THREE.Group();
  const h = new THREE.Mesh(diveBoatGeo(), vcMat); h.castShadow = true; boat.add(h); boat.position.x = -2.2; boat.scale.setScalar(1.3); g.add(boat);
  addCrew(boat, [[0.45, 0.74, 0.3, -Math.PI / 2, true]]); // kaptan güvertede oturup şeride bakar
  const d = new THREE.Mesh(diverHeadGeo(), vcMat); d.position.set(-reach + rand(2.6, 3.6), 0, rand(-6, 6)); d.rotation.y = rand(-1, 1); g.add(d);
  const foam = [];
  for (let i = 0; i < 11; i++) {
    const f = new THREE.Mesh(FOAM, foamMat), sc = rand(0.55, 1.15); f.position.set(-reach + rand(0.6, 4.6), 0.1, rand(-12, 12)); f.scale.set(sc, 0.4, sc); g.add(f);
    foam.push({ m: f, ph: Math.random() * 6, s: sc });
  }
  g.userData.foam = foam; g.userData.boat = boat;
  return g;
}

// ---------------- plaj (Antalya) ----------------
// Şeride paralel uzanan kum dili; ön sırada renkli çizgili şemsiyeler (altındaki turist simit atar), arkada hasır şemsiyeler ve şezlonglar.
// Kum dili yassı elipsoit: uçları kendiliğinden incelir. Yerel: kıyı çizgisi x=0'a yakın, kum +x'e uzanır; boy z ekseninde.
export const BEACH_COLS = [0xe5484d, 0x2f7fd6, 0x2e9c6a];
const umbCache = new Map();
export function umbrellaGeo(...a) { return pureCall(umbrellaGeo_, a); }
function umbrellaGeo_(c) { // c: renk ya da 'straw' (hasır)
  if (umbCache.has(c)) return umbCache.get(c);
  const k = new Kit().add(new THREE.CylinderGeometry(0.07, 0.07, 3.1, 5), c === 'straw' ? 0x8a6a42 : 0xf4f1e8, 0, 1.55, 0);
  if (c === 'straw') k.add(new THREE.ConeGeometry(1.9, 1.1, 9), (f) => (f % 2 ? 0xd9b56a : 0xc9a159), 0, 3.25, 0).add(new THREE.CylinderGeometry(1.95, 2.05, 0.3, 9, 1, true), 0xb8904f, 0, 2.65, 0);
  else k.add(new THREE.ConeGeometry(1.75, 0.8, 12), (f) => ((f >> 1) % 2 ? 0xf8f6f0 : c), 0, 3.2, 0);
  const g = k.build(); umbCache.set(c, g); return g;
}
export const SUNBED = new Kit().add(new THREE.BoxGeometry(0.75, 0.1, 1.9), 0xf4f1e8, 0, 0.35, 0).add(new THREE.BoxGeometry(0.75, 0.1, 0.8), 0xf4f1e8, 0, 0.62, -1.0, -0.6)
  .add(new THREE.BoxGeometry(0.7, 0.3, 0.06), 0xcfcac0, 0, 0.15, 0.8).add(new THREE.BoxGeometry(0.7, 0.3, 0.06), 0xcfcac0, 0, 0.15, -0.6).build();
const sandCache = new Map();
export function makeBeach(...a) { return pureCall(makeBeach_, a); }
function makeBeach_(len) {
  if (!sandCache.has(len)) sandCache.set(len, new Kit()
    .add(new THREE.SphereGeometry(1, 28, 8), 0xcdb58a, 8, -0.12, 0, 0, 0, 0, 9.4, 0.5, len / 2 + 1)                // ıslak kum
    .add(new THREE.SphereGeometry(1, 28, 8), vert((f, y, x, z) => mixHex(0xf0dfb6, 0xe4cc98, fbm(x * 0.3, z * 0.3))), 8.6, -0.08, 0, 0, 0, 0, 8.4, 0.62, len / 2 - 1)
    .build());
  const m = new THREE.Mesh(sandCache.get(len), vcMat); m.receiveShadow = true;
  return m;
}

// iki nokta arası ince çubuk (ip, halat, askı): Kit'e dönüşümsüz eklenir
const _ya = new THREE.Vector3(0, 1, 0), _sq = new THREE.Quaternion();
export function stick(a, b, r = 0.03, seg = 4) {
  const d = new THREE.Vector3().subVectors(b, a), g = new THREE.CylinderGeometry(r, r, d.length(), seg, 1);
  g.translate(0, d.length() / 2, 0); g.applyQuaternion(_sq.setFromUnitVectors(_ya, d.clone().normalize())); g.translate(a.x, a.y, a.z);
  return g;
}

// ---------------- Karadeniz dalgası (Trabzon) ----------------
// Korsan kalıbı (main.js spawnPirate, city.dalga): kırılan büyük bir ölü dalga şeridi yandan keser. Tepesi iki yanda kırılmış köpük (martı boyunun çok üstünde, engel),
// ortada kırılmamış alçak bir sırt kalır: kapı orası (WAVE_GAP = 0, yerel x). Gövde yerel x boyunca uzanır, yüzü +z'ye (gelen martıya) bakar, dudak öne kıvrılır.
// Martı boyunda (FLY_Y) su |x| > 1.45'ten itibaren doludur (orada tepe ~4.1, martının altında); WAVE_GATE [merkez, yarı boy, yarı en, tepe] (yerel x)
export const WAVE_GATE = [[-6.2, 4.75, 1.35, 8.6], [6.2, 4.75, 1.35, 8.6]], WAVE_GAP = 0;
const WAVE_LO = 2.4, WAVE_HI = 8.1;
// dalganın x'teki tepe yüksekliği: ortada alçak sırt, iki yanda kırılan yüksek köpük; uçlar suya iner (yüksek kısımda düzensiz pürüz)
const waveH = x => { const d = Math.abs(x); return (WAVE_LO + (WAVE_HI - WAVE_LO) * ramp(0.9, 2.8, d) + 0.7 * ramp(3, 4, d) * (fbm(x * 0.55, 1.7) - 0.5)) * (1 - 0.96 * ramp(8.5, 17, d)); }; // uçlar yavaşça suya iner (kutu gibi dik kesilmez)
// kesit: arkadan yukarı, tepeden öne uzanan dudak, dudağın ucu aşağı kıvrılır ve altına (tüpe) döner, yüzden aşağı öndeki köpüğe. [z, y/H]
const WAVE_PROF = [[-4.6, 0], [-3.0, 0.3], [-1.7, 0.66], [-0.6, 0.92], [0.2, 1.0], [1.3, 0.9], [1.7, 0.66], [1.3, 0.62], [0.9, 0.55], [1.1, 0.3], [1.7, 0.08], [2.4, -0.08]];
let waveG = null;
export function waveGeo() { return waveG ||= waveGeo_(); }
// yumuşak dalga: kesit Catmull-Rom ile inceltilir (her aralık WAVE_SUB parça), ızgara indeksli, normaller köşelerde ortalanır (softMat): dudak ve tüp köşesiz kıvrılır.
// Dudağın öne uzanışı x boyunca hafifçe değişir (düz çekilmiş profil gibi durmaz). Renk kesit boyunca kontrol noktaları arasında kayarak geçer (bant bant değil). Biçim (waveH, WAVE_PROF) aynı: WAVE_GATE kutuları çizilenle örtüşür
const WAVE_SUB = 5;
function waveGeo_() {
  const NX = 128, NP = WAVE_PROF.length;
  const shade = (j, H, x) => { // kontrol noktası rengi: arka denizle aynı koyu yeşil-mavi, tepede ve dudakta köpük (yalnız kırılan yüksek kısımda), tüpün içi ışık alan açık yeşil, yüz saydam yeşil
    // v3.9.5: buz dağı gibi durmasın: tepe kar beyazı değil yarı köpüklü turkuaz, kameraya bakan yüz dikey akış çizgili açık turkuaz, tüpün içi ışıklı, dipte kırılan beyaz köpük
    const br = ramp(3.6, 6.0, H), n = fbm(x * 0.45, j * 1.3), st = fbm(x * 1.7, 3.1 + j * 0.2), foam = mixHex(0xf2fafb, 0xdaeef1, n);
    const v = j <= 2 ? mixHex(0x0e4a5a, 0x1d6a72, WAVE_PROF[j][1])
      : j === 3 ? mixHex(0x2f9a94, 0x4fb5ad, br)
      : j <= 6 ? mixHex(mixHex(0x5cc0b6, 0x8fd8cf, n), foam, br * (j === 5 ? 0.6 : 0.35)) // dudak: köpük yalnız ucunda
      : j === 7 ? mixHex(0x5fc6bb, 0xb6ece5, br)                                            // tüpün içi: ışık geçen su
      : j <= 9 ? mixHex(mixHex(0x2a9690, 0x5cc4ba, ramp(0.35, 0.75, st)), 0x7fd6cc, j === 8 ? 0.25 * br : 0) // yüz: aşağı akan açık çizgiler
      : mixHex(0x6fc9bf, foam, j === 10 ? 0.8 : 0.55);                                     // dipte kırılan köpük
    // güneş önde (-z): kameraya bakan köpük gölgede kalıp griye kayıyordu; köpük köşeleri doğrusal renkte biraz parlatılır (eskisinden yumuşak)
    return new THREE.Color().setHex(v).multiplyScalar((j >= 4 && j <= 6) || j >= 10 ? 1 + 0.3 * br : 1);
  };
  const S = []; // inceltilmiş kesit: [z, y/H, kesirli kontrol noktası]
  for (let j = 0; j < NP - 1; j++) for (let k = 0, n = j === NP - 2 ? WAVE_SUB + 1 : WAVE_SUB; k < n; k++) {
    const u = k / WAVE_SUB, p0 = WAVE_PROF[Math.max(0, j - 1)], p1 = WAVE_PROF[j], p2 = WAVE_PROF[j + 1], p3 = WAVE_PROF[Math.min(NP - 1, j + 2)];
    const cr = i => 0.5 * (2 * p1[i] + (p2[i] - p0[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u * u + (3 * p1[i] - p0[i] - 3 * p2[i] + p3[i]) * u * u * u);
    S.push([cr(0), cr(1), j + u]);
  }
  const NS = S.length, pos = new Float32Array((NX + 1) * NS * 3), col = new Float32Array((NX + 1) * NS * 3), idx = [], c = new THREE.Color();
  for (let i = 0, o = 0; i <= NX; i++) {
    const x = -17 + (34 * i) / NX, H = waveH(x), zs = 0.55 + 0.45 * (H / WAVE_HI), lip = 1 + 0.3 * (fbm(x * 0.3, 4.2) - 0.5), cs = WAVE_PROF.map((_, j) => shade(j, H, x));
    for (const [z, y, f] of S) {
      const j = Math.min(NP - 2, Math.floor(f)); c.copy(cs[j]).lerp(cs[j + 1], f - j);
      pos[o] = x; pos[o + 1] = y * H; pos[o + 2] = (z > 0 && f > 3 ? z * lip : z) * zs - 0.25; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; o += 3;
    }
  }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NS - 1; j++) {
    const a = i * NS + j, b = a + NS;
    idx.push(a, a + 1, b, b, a + 1, b + 1); // dış yüz kameraya dönük (sarım: kesit boyunca solda dış)
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}
export function makeWave() {
  const g = new THREE.Group(), m = new THREE.Mesh(waveGeo(), softMat); m.castShadow = true; g.add(m);
  g.userData.crew = [];
  return { g, throwers: [] };
}

// ---------------- Boztepe teleferiği (Trabzon) ----------------
// Paraşüt kalıbı (main.js spawnParasail → spawnTeleferik, city.teleferik): kıyıdaki kayalıkta A ayaklı direk, şeridin üstünden karşı kıyıya inen çelik halat.
// Kabin halata asılı kayar (orijin halatta, kabin altta). Kabindeki yolcunun sarkıttığı sepet ipi martı boyunu keser: engel o ip (ince, kabinle kayar).
// Yerel x: +x direğin kıyısına (şeritten dışa) doğru; halat direğe doğru yükselir: y = TEL_Y + TEL_SLOPE * x
export const TEL_Y = 16.4, TEL_SLOPE = 0.11, TEL_HANG = 5.4, TEL_PX = 11.5, BASKET_Y = 2.7; // halatın direkteki yüksekliği, eğimi, kabin altının halata uzaklığı, direğin şeritten uzaklığı, sepetin yüksekliği
let telLineG = null;
export function telLineGeo() { return telLineG ||= pureCall(telLineGeo_, []); }
function telLineGeo_() {
  const k = new Kit(), STEEL = 0x8a949e, RED = 0xc8302c, cy = x => TEL_Y + TEL_SLOPE * x, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const rocks = (x0, r) => { // yeşil tepeli kayalık ada
    for (let i = 0; i < 7; i++) k.add(new THREE.IcosahedronGeometry(rand(1.2, 2.2) * r, 0), vert((f, y) => mixHex(0x5c6066, 0x7d8a5a, ramp(0.4, 1.6, y))), x0 + rand(-2.2, 2.2) * r, rand(-0.6, 0.2), -3.3 + rand(-2.4, 1) * r, rand(0, 3), rand(0, 3), 0, 1, rand(0.6, 0.9), 1);
    k.add(new THREE.CylinderGeometry(2.2 * r, 2.8 * r, 1.2, 8), 0x9a9a92, x0, 0.4, -3.3); // beton kaide (direkle birlikte halatın arkasında)
  };
  // kafes direk halatın arkasında (-z) durur, tepedeki kol halatın üstüne uzanır: kabin ve sepet ipi direğin önünden geçer, hiçbir parçanın içinden geçmez
  const pylon = (x0, h) => {
    const zc = -3.3;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(stick(V(x0 + sx * 1.5, 0.8, zc + sz * 1.4), V(x0 + sx * 0.5, h, zc + sz * 0.5), 0.2, 5), (f, y) => (y > h - 2.4 ? RED : STEEL));
    for (const y of [h * 0.25, h * 0.5, h * 0.75]) { const w = 1.5 - (y - 0.8) / (h - 0.8), d = 1.4 - 0.9 * (y - 0.8) / (h - 0.8); k.add(new THREE.BoxGeometry(2 * w, 0.18, 0.18), STEEL, x0, y, zc - d).add(new THREE.BoxGeometry(2 * w, 0.18, 0.18), STEEL, x0, y, zc + d).add(new THREE.BoxGeometry(0.18, 0.18, 2 * d), STEEL, x0 - w, y, zc).add(new THREE.BoxGeometry(0.18, 0.18, 2 * d), STEEL, x0 + w, y, zc); }
    k.add(new THREE.BoxGeometry(1.4, 0.5, 1.4), RED, x0, h + 0.2, zc);
    k.add(new THREE.BoxGeometry(0.6, 0.45, 4.2), RED, x0, h + 0.75, zc + 2.0);                         // halatın üstüne uzanan kol
    for (const dx of [-0.45, 0.45]) k.add(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 10), 0x2b2f36, x0 + dx, h + 0.42, 0, Math.PI / 2, Math.PI / 2, 0); // makaralar halatın üstünde
  };
  rocks(0, 1); pylon(0, cy(0) - 0.15);
  rocks(-2 * TEL_PX, 0.8); pylon(-2 * TEL_PX, cy(-2 * TEL_PX) - 0.15);
  k.add(stick(V(-48, cy(-48), 0), V(55, cy(55), 0), 0.075, 5), 0x2a2f3a); // çelik taşıyıcı halat
  k.add(stick(V(-48, cy(-48) - 0.35, 0.3), V(55, cy(55) - 0.35, 0.3), 0.04, 4), 0x3a3f48); // çekme halatı
  return k.build();
}
let cabinG = null, basketG = null;
export function cabinGeo() { // orijin halatta; askı kolu, tekerlekli araba, kırmızı kabin, beyaz tavan, ön penceresi açık (yolcu oradan sepet sarkıtır, simit atar)
  if (cabinG) return cabinG;
  const RED = 0xd0312d, RED2 = 0xa82420, GL = 0x2b4a66, WHITE = 0xf2efe6, bot = -TEL_HANG, sill = bot + 0.7, lintel = bot + 1.95, top = bot + 2.35;
  const k = new Kit()
    .add(new THREE.BoxGeometry(1.1, 0.34, 0.5), 0x3a3f48, 0, -0.2, 0)
    .add(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 10), 0x22262e, -0.36, 0.05, 0, Math.PI / 2).add(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 10), 0x22262e, 0.36, 0.05, 0, Math.PI / 2)
    .add(new THREE.CylinderGeometry(0.08, 0.08, -top, 6), 0x3a3f48, 0, top / 2, 0)             // askı kolu
    .add(new THREE.BoxGeometry(1.6, 0.12, 0.12), 0x3a3f48, 0, top + 0.3, 0)
    .add(new THREE.BoxGeometry(2.3, 0.3, 2.0), WHITE, 0, top + 0.1, 0)                          // tavan
    .add(new THREE.BoxGeometry(2.2, 0.7, 1.9), (f, y) => (y < bot + 0.2 ? RED2 : RED), 0, bot + 0.35, 0) // alt gövde
    .add(new THREE.BoxGeometry(2.2, top - lintel, 1.9), RED, 0, (top + lintel) / 2, 0)          // pencerelerin üstü
    .add(new THREE.BoxGeometry(2.2, lintel - sill, 0.1), GL, 0, (sill + lintel) / 2, -0.9)      // arka cam
    .add(new THREE.BoxGeometry(0.1, lintel - sill, 1.9), GL, -1.05, (sill + lintel) / 2, 0).add(new THREE.BoxGeometry(0.1, lintel - sill, 1.9), GL, 1.05, (sill + lintel) / 2, 0)
    .add(new THREE.BoxGeometry(2.24, 0.1, 0.1), 0xffd23f, 0, sill, 0.95);                       // ön pencere pervazı (sarı)
  for (const x of [-1.05, 1.05]) k.add(new THREE.BoxGeometry(0.14, lintel - sill, 0.14), RED, x, (sill + lintel) / 2, 0.89); // ön pencere dikmeleri
  return (cabinG = k.build());
}
export function basketGeo() { // hasır sepet (orijin ipin ucunda, sepet altta), içinde simitler
  if (basketG) return basketG;
  const k = new Kit().add(new THREE.CylinderGeometry(0.5, 0.38, 0.55, 10), (f, y) => (Math.abs(y + 0.4) < 0.07 || Math.abs(y + 0.65) < 0.07 ? 0x8a5a2c : 0xc08a48), 0, -0.55, 0)
    .add(new THREE.TorusGeometry(0.48, 0.04, 4, 12, Math.PI), 0x8a5a2c, 0, -0.28, 0)
    .add(new THREE.TorusGeometry(0.17, 0.07, 5, 10), 0xc9762e, -0.14, -0.3, 0.05, Math.PI / 2 - 0.3).add(new THREE.TorusGeometry(0.17, 0.07, 5, 10), 0xc9762e, 0.16, -0.28, -0.06, Math.PI / 2 + 0.2);
  return (basketG = k.build());
}

// ---------------- horon teknesi (Trabzon) ----------------
// Plaj kalıbı (main.js spawnBeach, city.horon): şeridin yanında uzun, boyalı şenlik teknesi (HORON_LEN, pruva -z); güvertede kol kola horon halayı.
// Atıcının başörtüsü ve yeleği izlenecek renktir (BEACH_COLS); iki yanındaki oyuncu da aynı renkte, renk uzaktan blok blok okunur. Güverte HORON_DECK yüksekliğinde.
export const HORON_LEN = 72, HORON_DECK = 1.05;
let horonBoatG = null;
export function horonBoatGeo() { return horonBoatG ||= pureCall(horonBoatGeo_, []); }
function horonBoatGeo_() {
  const L = HORON_LEN, k = new Kit(), FLAGS = [0xe5484d, 0xffd23f, 0x2e9c6a, 0xf4f1e8, 0x2f7fd6];
  k.add(new THREE.BoxGeometry(3.8, 0.7, L), 0x2b2f38, 0, -0.3, 0)                    // su hattı
    .add(new THREE.BoxGeometry(3.8, 0.55, L), 0x2f6fb4, 0, 0.32, 0)                   // mavi borda
    .add(new THREE.BoxGeometry(3.86, 0.2, L + 0.06), 0xf4f1e8, 0, 0.68, 0)            // beyaz bant
    .add(new THREE.BoxGeometry(3.9, 0.14, L + 0.1), 0xc8352e, 0, 0.84, 0)             // kırmızı küpeşte şeridi
    .add(new THREE.BoxGeometry(3.6, 0.1, L - 0.2), 0xb98a52, 0, HORON_DECK - 0.05, 0)  // tahta güverte
    .add(new THREE.ConeGeometry(1.9, 5, 4).rotateX(-Math.PI / 2).rotateY(Math.PI / 4), 0x2f6fb4, 0, 0.45, -L / 2 - 2.3, 0, 0, 0, 1, 0.6, 1) // sivri pruva
    .add(new THREE.BoxGeometry(0.16, 2.4, 0.5), 0xc8352e, 0, 1.5, -L / 2 - 3.9, 0.35)  // pruva bodoslaması
    .add(new THREE.BoxGeometry(3.8, 1.2, 0.3), 0x2f6fb4, 0, 0.5, L / 2 + 0.1);          // kıç aynası
  for (const s of [-1, 1]) for (let z = -L / 2 + 0.6; z < L / 2; z += 1.4) k.add(new THREE.BoxGeometry(0.07, 0.5, 0.07), 0xf4f1e8, s * 1.8, HORON_DECK + 0.25, z);
  for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.08, 0.08, L - 0.4), 0xf4f1e8, s * 1.8, HORON_DECK + 0.5, 0);
  // bayrak direkleri dış kenarda, aralarında üçgen flamalı ip (uzaktan şenlik: düzensiz aralık)
  const poles = []; for (let z = -L / 2 + 2; z < L / 2; z += rand(7, 11)) poles.push(z);
  for (const z of poles) k.add(new THREE.CylinderGeometry(0.07, 0.09, 4.2, 5), 0xe8e2d2, 1.75, HORON_DECK + 2.1, z);
  for (let i = 0; i < poles.length - 1; i++) {
    const a = poles[i], b = poles[i + 1], n = Math.round((b - a) / 0.8);
    for (let j = 0; j < n; j++) { const u = (j + 0.5) / n, z = a + (b - a) * u, y = HORON_DECK + 4.0 - Math.sin(Math.PI * u) * 0.9; k.add(new THREE.ConeGeometry(0.2, 0.42, 3), FLAGS[(i * 3 + j) % FLAGS.length], 1.75, y - 0.22, z, Math.PI, 0, 0); }
    k.add(new THREE.BoxGeometry(0.03, 0.03, b - a), 0x3a3f48, 1.75, HORON_DECK + 3.7, (a + b) / 2);
  }
  for (const z of [-L / 2 + 6, L / 2 - 8]) for (const s of [-1, 1]) lifeRing(k, 0.32, s * 1.95, 0.55, z, 0);
  return k.build();
}
// halay oyuncusu: kollar iki yana açık, eller yandakinin eline değer (aralık ~0,95); yelek ve başörtüsü renkte, şalvar koyu, kuşak altın. +z'ye bakar
// free: halay başı (sıranın ucundaki oyuncu); o yandaki (yerel x işareti) kol çizilmez, yerine mendilli kol (MENDIL_ARM) ayrı sallanır
const horonCache = new Map();
export function horonDancerGeo(ci, free = 0) {
  const key = ci + ':' + free;
  if (horonCache.has(key)) return horonCache.get(key);
  const c = BEACH_COLS[ci], SKIN = 0xe8b896, k = new Kit(), HS = 1.25, HY = 1.95;
  const hd = (geo, col, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => k.add(geo, col, x * HS, HY + (y - HY) * HS, z * HS, rx, ry, rz, sx * HS, sy * HS, sz * HS);
  for (const x of [-0.12, 0.12]) { k.add(new THREE.CylinderGeometry(0.15, 0.1, 0.8, 6), 0x1d1f26, x, 0.4, 0); k.add(new THREE.BoxGeometry(0.2, 0.12, 0.3), 0x111214, x, 0.06, 0.04); }
  k.add(new THREE.CylinderGeometry(0.25, 0.32, 0.95, 8), c, 0, 1.25, 0)
    .add(new THREE.BoxGeometry(0.16, 0.7, 0.05), 0xf2efe6, 0, 1.32, 0.27)                        // yeleğin altında beyaz gömlek
    .add(new THREE.CylinderGeometry(0.33, 0.33, 0.14, 8), 0xe3b23c, 0, 0.86, 0);                  // kuşak
  for (const s of [-1, 1]) {
    if (s === free) continue;
    k.add(new THREE.CylinderGeometry(0.065, 0.065, 0.3, 6), 0xf2efe6, s * 0.36, 1.58, 0.02, 0, 0, Math.PI / 2 - s * 0.12);
    k.add(new THREE.SphereGeometry(0.075, 6, 4), SKIN, s * 0.52, 1.54, 0.03);
  }
  hd(new THREE.SphereGeometry(0.23, 12, 9), SKIN, 0, 1.95, 0);
  for (const x of [-0.085, 0.085]) { hd(new THREE.SphereGeometry(0.042, 6, 5), 0x1a1a22, x, 1.94, 0.205, 0, 0, 0, 1, 1.25, 0.7); hd(new THREE.SphereGeometry(0.05, 6, 4), 0xf28c8c, x * 1.65, 1.885, 0.17, 0, 0, 0, 1, 0.7, 0.5); }
  hd(new THREE.TorusGeometry(0.04, 0.012, 3, 8, Math.PI), 0x7a2e2a, 0, 1.88, 0.222, 0, 0, Math.PI);
  hd(new THREE.SphereGeometry(0.27, 10, 7, Math.PI / 2 + 0.85, Math.PI * 2 - 1.7, 0, Math.PI * 0.62), c, 0, 1.95, -0.03);   // başörtüsü (keşan)
  hd(new THREE.TorusGeometry(0.235, 0.035, 4, 12, Math.PI * 1.1), c, 0, 1.95, 0.12, 0, 0, -0.05 * Math.PI);
  hd(new THREE.ConeGeometry(0.2, 0.32, 8), c, 0, 1.62, -0.12);
  hd(new THREE.BoxGeometry(0.5, 0.05, 0.05), 0xf2efe6, 0, 2.12, 0.16);                          // başörtüsünün beyaz saçağı
  const g = k.build(); horonCache.set(key, g); return g;
}
// halay başının mendilli kolu: orijin omuzda, kol yukarı (+y), elde kırmızı mendil (köşesinden tutulmuş, beyaz oyalı kenar). main.js döndürüp sallar
const mendilTri = new THREE.Shape(); mendilTri.moveTo(0, 0); mendilTri.lineTo(0.72, 0.16); mendilTri.lineTo(0.16, 0.72); mendilTri.closePath(); // üçgen katlanmış mendil, sivri ucu elde
export const MENDIL_ARM = new Kit().add(new THREE.CylinderGeometry(0.07, 0.065, 0.72, 6), 0xf2efe6, 0, 0.36, 0).add(new THREE.SphereGeometry(0.085, 6, 4), 0xe8b896, 0, 0.76, 0)
  .add(new THREE.ExtrudeGeometry(mendilTri, { depth: 0.03, bevelEnabled: false }), 0xff2f3f, -0.02, 0.74, -0.015)
  .add(new THREE.BoxGeometry(0.8, 0.07, 0.05), 0xfff6e0, 0.44, 1.18, 0, 0, 0, -Math.PI / 4).build(); // uzun kenarda beyaz oya
// atıcı: simit tutan yolcu kalıbı, başörtüsü ve gömlek renkte (görünüm sabit: geometri önbellekte kalır)
const HORON_LOOKS = BEACH_COLS.map((c, i) => ({ id: 'horon' + i, kind: 'teyze', shirt: c, pants: 0x1d1f26, skin: 0xe8b896, skirt: false, hair: 0, hat: 'esarp', hatCol: c, scarf: true, scarfCol: 0xe3b23c, pose: 'down' }));
const KEMENCE_LOOK = { id: 'kemence', kind: 'amca', shirt: 0x1d1f26, pants: 0x1d1f26, skin: 0xd49b74, hair: 2, hat: 'kasket', hatCol: 0x1d1f26, scarf: true, scarfCol: 0xc8352e, must: 0x1a1a1a, pose: 'down' };
export const makeHoronThrower = ci => makePerson(true, HORON_LOOKS[ci]);
export const makeKemenceci = () => makePerson(false, KEMENCE_LOOK, 'sit');
export const KEMENCE = new Kit().add(new THREE.SphereGeometry(0.16, 8, 6), 0x7a3e1c, 0, 0, 0, 0, 0, 0, 0.8, 1.4, 0.5).add(new THREE.BoxGeometry(0.06, 0.4, 0.05), 0x3a1e0e, 0, 0.32, 0)
  .add(new THREE.CylinderGeometry(0.01, 0.01, 0.6, 3), 0xf2efe6, 0.18, 0.12, 0.08, 0, 0, 1.1).build();

// ---------------- gırgır teknesi ve hamsi (Trabzon) ----------------
// Hamsi avındaki gırgır: şeridin yanında, ağını şeride yakın bir halkaya çevirmiş (mantar dizisi suda). Halkanın içinde sürü kaynar; martı gelince
// hamsiler ağdan kaçıp şeridin üstünden kavis çizerek karşıya sıçrar (main.js fishes, hamsi: true). Yerel -x şeride bakar; halkanın merkezi GIRGIR_RING
export const GIRGIR_RING = [-5.2, 0, 3.6]; // [x, z, yarıçap]
const girgirC = [];
export function girgirGeo(ring = true) { return girgirC[+ring] ||= pureCall(girgirGeo_, [ring]); } // ring=false: menüdeki limanda ağsız
function girgirGeo_(ring) {
  const k = new Kit(), WHITE = 0xf4f1e8, BLUE = 0x1f5fae, RED = 0x9a2a26, YEL = 0xe0a030;
  k.add(new THREE.BoxGeometry(4.2, 0.8, 14), RED, 0, -0.2, 0)
    .add(new THREE.BoxGeometry(4.2, 0.9, 14), WHITE, 0, 0.65, 0)
    .add(new THREE.BoxGeometry(4.26, 0.3, 14.06), BLUE, 0, 1.0, 0)
    .add(new THREE.ConeGeometry(2.1, 4.4, 4).rotateX(-Math.PI / 2).rotateY(Math.PI / 4), WHITE, 0, 0.75, -9.1, -0.12, 0, 0, 1, 0.75, 1) // kalkık pruva
    .add(new THREE.BoxGeometry(4.0, 0.08, 13.8), 0xa8774a, 0, 1.15, 0)                       // güverte
    .add(new THREE.BoxGeometry(2.8, 2.2, 3.2), WHITE, 0.3, 2.35, 3.6)                         // kaptan köşkü
    .add(new THREE.BoxGeometry(2.86, 0.6, 3.26), 0x2c4660, 0.3, 2.85, 3.6)
    .add(new THREE.BoxGeometry(3.1, 0.2, 3.5), BLUE, 0.3, 3.55, 3.6)
    .add(new THREE.CylinderGeometry(0.1, 0.12, 4.6, 6), 0xe8e2d2, 0.3, 5.9, 3.6)               // köşk direği
    .add(new THREE.BoxGeometry(1.2, 0.08, 0.12), 0xe8e2d2, 0.3, 7.6, 3.6)
    .add(new THREE.CylinderGeometry(0.14, 0.18, 8.5, 6), 0xe8e2d2, 0.6, 5.4, -2.2)             // ana direk
    .add(stick(new THREE.Vector3(0.6, 2.2, -2.2), new THREE.Vector3(-4.4, 7.6, -1.6), 0.12, 6), YEL)   // bumba: ağa (şeride) doğru uzanır
    .add(new THREE.CylinderGeometry(0.55, 0.55, 0.7, 12), (f, y) => (Math.abs(y - 7.3) < 0.2 ? 0xff7a1a : 0x22262e), -4.4, 7.3, -1.6, 0, 0, Math.PI / 2) // ağ makarası (power block)
    .add(stick(new THREE.Vector3(-4.4, 6.9, -1.6), new THREE.Vector3(-5.0, 0.2, -0.6), 0.05, 4), 0x2b3a30) // makaradan suya inen ağ
    .add(new THREE.SphereGeometry(1.6, 9, 6), vert((f, y, x, z) => (hash(x * 3, z * 3) > 0.86 ? 0xff8a1a : mixHex(0x22302a, 0x34463c, hash(x, z)))), 0, 1.2, -5.2, 0, 0, 0, 1.15, 0.45, 1.6) // güvertede ağ yığını, arada mantarlar
    .add(new THREE.BoxGeometry(0.16, 1.6, 0.16), WHITE, 0, 1.9, -11.0)
    .add(new THREE.BoxGeometry(0.04, 0.7, 1.05), 0xe30a17, 0, 2.4, -10.5);                    // pruvada Türk bayrağı
  for (const s of [-1, 1]) k.add(new THREE.CircleGeometry(0.2, 10), 0xffffff, s * 0.03, 2.4, -10.65, 0, s * Math.PI / 2).add(new THREE.BoxGeometry(0.16, 0.22, 14.1), YEL, s * 2.08, 1.26, 0); // sarı küpeşte
  for (const s of [-1, 1]) for (const z of [-1, 6.4]) lifeRing(k, 0.3, s * 2.2, 1.6, z, 0);
  for (const z of [-3.6, 0.2, 2.2]) k.add(new THREE.BoxGeometry(0.9, 0.5, 0.65), (f, y) => (y > 1.62 ? 0xd5e2ea : z > 1 ? 0x2f7fd6 : 0xd9544f), 1.1, 1.45, z); // hamsi kasaları (üstü gümüş)
  // ağ halkası: suda mantar dizisi (sarı-turuncu), halkayı çizen ağ ipi
  const [rx, rz, R] = GIRGIR_RING;
  if (ring) for (let i = 0, n = 26; i < n; i++) { const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05), rr = R * rand(0.96, 1.04); k.add(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 8), i % 2 ? 0xffc23a : 0xff7a1a, rx + Math.cos(a) * rr * 0.85, 0.18, rz + Math.sin(a) * rr * 1.6); }
  if (ring) k.add(new THREE.TorusGeometry(1, 0.035, 3, 40), 0x2b3a30, rx, 0.12, rz, Math.PI / 2, 0, 0, R * 0.85, R * 1.6, 1);
  return k.build();
}
// hamsi: küçük, ince, gümüş; sırtı mavi-yeşil, yanda koyu çizgi. Uzunluğu +x boyunca (FISH gibi)
let hamsiG = null;
export function hamsiGeo() {
  if (hamsiG) return hamsiG;
  const k = new Kit();
  k.add(new THREE.SphereGeometry(0.3, 9, 6), (f, y) => (y > 0.07 ? 0x2c5f78 : y > 0.025 ? 0x6f8a9a : y > -0.07 ? 0xd5e2ea : 0xf4f7f8), 0, 0, 0, 0, 0, 0, 1.9, 0.5, 0.42);
  for (const s of [-1, 1]) k.add(new THREE.SphereGeometry(0.035, 5, 4), 0x111418, 0.45, 0.04, s * 0.09);
  const tl = new THREE.Shape(); tl.moveTo(0, 0); tl.lineTo(-0.26, 0.2); tl.lineTo(-0.16, 0); tl.lineTo(-0.26, -0.2); tl.closePath();
  const tlG = new THREE.ExtrudeGeometry(tl, { depth: 0.03, bevelEnabled: false }); tlG.translate(0, 0, -0.015);
  k.add(tlG, 0x2c5f78, -0.52, 0, 0);
  return (hamsiG = k.build());
}

// ---------------- yarış yelkenlisi (İzmir körfez regatası) ----------------
// Optimist gibi küçük tekne, dörtgen yelken: martı boyunda da geniş kalır (üçgen yelken o boyda direğe incelirdi).
// s: yelkenin açıldığı yan (+1 sağ). Yelken direkten kıça (+z) ve s yanına açılır. Pruva -z. REGATTA_BOX: çarpışma kutusu [x kayması, yarı en, z kayması, yarı boy]
export const REGATTA_COLS = [[0xfdf7ec, 0xe5484d], [0xffd23f, 0x2b3a4c], [0xe5484d, 0xfdf7ec], [0x3a8ee6, 0xffd23f]];
export const REGATTA_BOX = [0.94, 1.06, 0.4, 0.75]; // martı boyunda yelken: direk -0.12..+1.72 yana (yatma payıyla 2.0), kıça 1.37
const regCache = {};
export function regattaGeo(...a) { return pureCall(regattaGeo_, a); }
// Bodrum Cup (cup): ahşap gulet yatı, uzun direk, büyük ana yelken ve flok. Ana yelken Optimist'inkiyle aynı açıyla açılır ve martı boyunda
// daha dardır (1.66 < 2.2): REGATTA_BOX aynen geçerli. Flok direğin önünde kendi kutusunu ister: CUP_JIB [x kayması, yarı en, z kayması, yarı boy]
export const CUP_JIB = [0.3, 0.42, -1.25, 0.88];
function regattaGeo_(ci, s, cup = false) {
  const key = ci * 2 + (s > 0 ? 1 : 0) + (cup ? 8 : 0);
  if (regCache[key]) return regCache[key];
  if (cup) return (regCache[key] = cupGeo(ci, s));
  const [sail, band] = REGATTA_COLS[ci], ry = s * 0.9; // yelken iyice açık: arkadan gelen martı yelkeni yüzünden görsün
  const q = new THREE.Shape(); q.moveTo(0, 0); q.lineTo(2.4, 0); q.lineTo(2.15, 5.3); q.lineTo(0, 5.0); q.closePath();
  const sq = new THREE.ExtrudeGeometry(q, { depth: 0.05, bevelEnabled: false }); sq.rotateY(-Math.PI / 2); // y-z düzleminde, +z'ye (kıça) uzanır: ry ile s yanına açılır, bumba, numara ve REGATTA_BOX'la aynı yere (+π/2 pruvaya ve öbür yana açıyordu)
  const k = hullBands(new Kit(), [[0.22, 0x2b3a4c], [0.34, 0xfdf7ec], [0.08, band]], -0.2, 0.62, 0.66)
    .add(new THREE.BoxGeometry(1.1, 0.05, 2.6), 0xc49a6c, 0, 0.42, 0.1)
    .add(new THREE.CylinderGeometry(0.05, 0.06, 6.2, 5), 0xe8e4da, 0, 3.4, -0.3)
    .add(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 4), 0xe8e4da, Math.sin(ry) * 1.15, 1.0, -0.3 + Math.cos(ry) * 1.15, Math.PI / 2, 0, 0, 1, 1, 1)
    .add(sq, (f, y) => (y > 3.3 && y < 3.9 ? band : sail), 0, 0.9, -0.3, 0, ry, 0)
    .add(new THREE.BoxGeometry(0.04, 0.3, 0.55), band, 0, 6.6, -0.1);
  // yelken numarası: iki yüzde renkli daire (uzaktan hangi tekne olduğu okunsun)
  for (const sd of [1, -1]) k.add(new THREE.CircleGeometry(0.42, 12), band, Math.sin(ry) * 1.05 + sd * Math.cos(ry) * 0.05, 2.5, -0.3 + Math.cos(ry) * 1.05 - sd * Math.sin(ry) * 0.05, 0, ry + sd * Math.PI / 2, 0);
  return (regCache[key] = k.build());
}
function cupGeo(ci, s) {
  const [, band] = REGATTA_COLS[ci], ry = s * 0.9, SAIL = 0xfbf8f0, WOOD = 0x9a6236;
  const q = new THREE.Shape(); q.moveTo(0, 0); q.lineTo(2.6, 0); q.lineTo(0.35, 10.2); q.lineTo(0, 10.4); q.closePath();
  const sq = new THREE.ExtrudeGeometry(q, { depth: 0.05, bevelEnabled: false }); sq.rotateY(-Math.PI / 2); // +z'ye (kıça) uzanır: ry ile s yanına ve kıça açılır, REGATTA_BOX'un olduğu yere
  const k = hullBands(new Kit(), [[0.3, 0x1f3550], [0.45, WOOD], [0.1, 0xf4efe2]], -0.25, 1.05, 1.5)
    .add(new THREE.BoxGeometry(1.8, 0.06, 6.4), 0xc49a6c, 0, 0.62, 0)
    .add(new THREE.BoxGeometry(1.1, 0.5, 1.6), WOOD, 0, 0.85, 1.7)                                    // kamara kapağı
    .add(new THREE.CylinderGeometry(0.07, 0.09, 11.4, 6), 0x8a5a34, 0, 6.2, -0.3)
    .add(new THREE.CylinderGeometry(0.05, 0.05, 2.7, 4), 0x8a5a34, Math.sin(ry) * 1.3, 1.05, -0.3 + Math.cos(ry) * 1.3, Math.PI / 2, 0, 0, 1, 1, 1) // bumba
    .add(sq, (f, y) => (y > 6.4 && y < 6.9 ? band : SAIL), 0, 0.95, -0.3, 0, ry, 0)
    .add(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 4), 0x8a5a34, 0, 0.75, -4.2, Math.PI / 2 - 0.2, 0, 0) // cıvadra
    .add(new THREE.BoxGeometry(0.04, 0.32, 0.7), band, 0, 12.1, -0.05);
  // flok: baştan direk tepesine, yelken açıldığı yana hafif çekili
  const jib = new THREE.BufferGeometry(); jib.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.0, -3.4, s * 0.9, 1.3, -0.55, 0, 10.6, -0.4, 0, 1.0, -3.4, 0, 10.6, -0.4, s * 0.9, 1.3, -0.55], 3)); jib.computeVertexNormals();
  k.add(jib, SAIL);
  for (const sd of [1, -1]) k.add(new THREE.CircleGeometry(0.5, 12), band, Math.sin(ry) * 0.85 + sd * Math.cos(ry) * 0.05, 3.6, -0.3 + Math.cos(ry) * 0.85 - sd * Math.sin(ry) * 0.05, 0, ry + sd * Math.PI / 2, 0);
  return k.build();
}
export function makeRegattaBoat(ci, s, cup = false) {
  const g = new THREE.Group(), h = new THREE.Mesh(regattaGeo(ci, s, cup), vcMat); h.castShadow = true; g.add(h);
  addCrew(g, cup ? [[-s * 0.7, 0.66, 0.6, 0, true], [-s * 0.7, 0.66, -1.0, 0, true], [s * 0.2, 0.66, 2.4, Math.PI, true]] : [[-s * 0.45, 0.45, 0.9, 0, true]]); // denizci yelkenin karşı yanında oturur (tekneyi dengeler)
  return g;
}

// ---------------- yel değirmeni (Muğla, Bodrum sırtı) ----------------
// Kayalık burunda beyaz taş gövde, ahşap külah, mavi kapı; kanatlar ayrı parça (main.js rüzgârın gücüyle döndürür). Yerel: kanat göbeği -x'e (şeride) bakar.
let millG = null;
function millGeos() {
  if (millG) return millG;
  const rock = vert((f, y, x, z) => mixHex(mixHex(0x8f7a55, 0xc9b086, ramp(-0.5, 1.6, y)), 0x8c8a55, ramp(0.5, 0.7, fbm(x * 0.4 + 3, z * 0.4))));
  const tower = new Kit()
    .add(new THREE.SphereGeometry(1, 16, 8), rock, 0.4, -0.4, 0, 0, 0, 0, 4.4, 2.0, 4.8)               // kayalık burun
    .add(new THREE.CylinderGeometry(1.45, 1.75, 6.4, 16), 0xf6f3ec, 0, 4.4, 0)
    .add(new THREE.CylinderGeometry(1.85, 1.85, 0.3, 16), 0xd9d2c4, 0, 1.35, 0)
    .add(new THREE.CylinderGeometry(1.55, 1.5, 0.3, 16), 0xd9d2c4, 0, 7.55, 0)
    .add(new THREE.ConeGeometry(1.75, 2.3, 16), 0x6e4b30, 0, 8.8, 0)                                    // ahşap külah
    .add(new THREE.PlaneGeometry(0.8, 1.5), 0x2f6fb4, -1.72, 2.3, 0, 0, -Math.PI / 2)                   // mavi kapı, şeride bakar
    .add(new THREE.PlaneGeometry(0.5, 0.6), 0x2f6fb4, -1.57, 5.4, 0.4, 0, -Math.PI / 2)
    .add(new THREE.CylinderGeometry(0.13, 0.13, 1.2, 6), 0x5a4030, -1.6, 7.2, 0, 0, 0, Math.PI / 2);   // mil
  const sails = new Kit().add(new THREE.CylinderGeometry(0.3, 0.3, 0.45, 10), 0x5a4030, 0, 0, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, c = Math.cos(a), sn = Math.sin(a);
    sails.add(new THREE.BoxGeometry(0.12, 4.4, 0.14), 0x6b4a32, 0, c * 2.2, sn * 2.2, a, 0, 0);         // kol
    sails.add(new THREE.BoxGeometry(0.04, 3.2, 1.35), 0xfbf8f0, -0.04, c * 2.65 - sn * 0.72, sn * 2.65 + c * 0.72, a, 0, 0); // yelken bezi kolun bir yanında
  }
  return (millG = { tower: tower.build(SOFT), sails: sails.build() });
}
export function makeWindmill() {
  const { tower, sails } = millGeos(), g = new THREE.Group();
  const tm = new THREE.Mesh(tower, vcMat); tm.castShadow = true; g.add(tm);
  const sm = new THREE.Mesh(sails, vcMat); sm.position.set(-2.25, 7.2, 0); sm.rotation.x = Math.random() * 3; sm.castShadow = true; g.add(sm);
  g.userData.sails = sm;
  return g;
}
// yarış şamandırası: turuncu, bayraklı (start ve bitiş)
export const MARK = new Kit().add(new THREE.CylinderGeometry(0.42, 0.55, 1.4, 8), (f, y) => (y > 0.25 ? 0xff7a1a : 0xfdf7ec), 0, 0.3, 0)
  .add(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 4), 0x2b3a4c, 0, 1.6, 0).add(new THREE.BoxGeometry(0.04, 0.5, 0.8), 0xffd23f, 0, 2.6, 0.4).build();

// ---------------- Kordon balonları (İzmir) ----------------
// Balonun ipinin ucunda gevrek asılı: gevrek balonla süzülür, gevreği kapan balonu da patlatır. Yerel: gevrek (0,0,0), balon üstte.
export const BALLOON_COLS = [0xe5484d, 0xffc23a, 0x2f7fd6, 0x2e9c6a, 0xff7eb6, 0x9b5de5];
export const BALLOONS = BALLOON_COLS.map(c => new Kit()
  .add(new THREE.SphereGeometry(0.55, 10, 8), c, 0, 1.55, 0, 0, 0, 0, 1, 1.18, 1)
  .add(new THREE.SphereGeometry(0.12, 6, 4), 0xffffff, -0.22, 1.85, -0.38)
  .add(new THREE.ConeGeometry(0.1, 0.16, 5), c, 0, 0.9, 0, Math.PI)
  .add(new THREE.CylinderGeometry(0.012, 0.012, 0.75, 3), 0xf4f1e8, 0, 0.45, 0).build());
// Kordon rıhtımı: taş kenar, demir korkuluk, Kordon feneri, bank. Yerel: rıhtım kenarı x=0, kara +x'e
export const KORDON = (() => {
  const k = new Kit().add(new THREE.BoxGeometry(5, 1.4, 14), 0xcfc2a6, 2.5, 0.2, 0).add(new THREE.BoxGeometry(5, 0.08, 14), 0xb9ab8e, 2.5, 0.94, 0)
    .add(new THREE.BoxGeometry(0.06, 0.06, 14), 0x2b3a4c, 0.25, 1.9, 0);
  for (let z = -6.5; z <= 6.5; z += 1.3) k.add(new THREE.BoxGeometry(0.07, 1, 0.07), 0x2b3a4c, 0.25, 1.45, z);
  for (const z of [-4.5, 4.5]) k.add(new THREE.CylinderGeometry(0.08, 0.12, 4.6, 6), 0x23303f, 1.2, 3.2, z).add(new THREE.SphereGeometry(0.32, 8, 6), 0xfff1c4, 1.2, 5.6, z)
    .add(new THREE.ConeGeometry(0.36, 0.3, 6), 0x23303f, 1.2, 5.95, z);
  k.add(new THREE.BoxGeometry(0.5, 0.08, 1.8), 0x9c6a3e, 2.6, 1.4, 2).add(new THREE.BoxGeometry(0.08, 0.5, 1.8), 0x9c6a3e, 2.85, 1.7, 2);
  return k.build();
})();

// Bodrum marinası (Muğla balonları): KORDON'la aynı çerçeve. Beyaz badanalı taş rıhtım, mavi kenar bandı ve korkuluk, mor-pembe begonvil, beyaz duvar, mavi kapı
export const MARINA = (() => {
  const k = new Kit().add(new THREE.BoxGeometry(5, 1.4, 14), 0xf4f1ea, 2.5, 0.2, 0).add(new THREE.BoxGeometry(5, 0.08, 14), 0xe2dccf, 2.5, 0.94, 0)
    .add(new THREE.BoxGeometry(0.1, 0.22, 14), 0x2f6fb4, 0.05, 0.75, 0)
    .add(new THREE.BoxGeometry(0.06, 0.06, 14), 0x2f6fb4, 0.25, 1.9, 0);
  for (let z = -6.5; z <= 6.5; z += 1.3) k.add(new THREE.BoxGeometry(0.07, 1, 0.07), 0x2f6fb4, 0.25, 1.45, z);
  k.add(new THREE.BoxGeometry(0.5, 2.6, 14), 0xfbf9f4, 4.7, 2.2, 0).add(new THREE.BoxGeometry(0.06, 1.6, 0.9), 0x2f6fb4, 4.43, 1.75, -3);
  for (const [z, r] of [[-5.6, 1.1], [-4.6, 0.8], [3.4, 1.2], [4.6, 0.9], [5.8, 0.7]]) k.add(new THREE.IcosahedronGeometry(r, 1), (f, y) => (y > 0.3 ? 0xd9418f : 0xb8357a), 4.3, 3.3, z, 0, 0, 0, 1, 0.8, 1.1)
    .add(new THREE.IcosahedronGeometry(r * 0.5, 0), 0x3f7a3a, 4.1, 2.8, z + 0.3);
  k.add(new THREE.CylinderGeometry(0.06, 0.09, 3.2, 6), 0xfbf9f4, 1.2, 2.5, 0).add(new THREE.BoxGeometry(0.42, 0.5, 0.42), 0xfff1c4, 1.2, 4.3, 0).add(new THREE.ConeGeometry(0.36, 0.3, 4), 0x2f6fb4, 1.2, 4.7, 0, 0, Math.PI / 4, 0);
  return k.build();
})();

// ---------------- flamingo (İzmir Kuş Cenneti) ----------------
// Ayakta: ayaklar y=0'da, gövde göğüste, S boyun. Uçarken: boyun ileri, bacaklar geride uzanır; kanatlar ayrı parça (çırpar). Pruva -z.
const FL_P = 0xf7a1b5, FL_D = 0xec7c9b, FL_LEG = 0xe0688a;
// Oyunun büyük kafalı tarzı: tombul gövde, kalın boyun, iri kafa ve parlak iri göz, kısa kalın bacak.
const flHead = (k, x, y, z, down) => {
  const R = 0.24, dy = -Math.sin(down), dz = -Math.cos(down), rx = -Math.PI / 2 - down;
  k.add(new THREE.SphereGeometry(R, 10, 8), FL_P, x, y, z)
    .add(new THREE.ConeGeometry(0.1, 0.3, 6), 0xf3e3d3, x, y + dy * (R + 0.1), z + dz * (R + 0.1), rx, 0, 0)
    .add(new THREE.ConeGeometry(0.065, 0.14, 6), 0x1d1d1d, x, y + dy * (R + 0.27), z + dz * (R + 0.27), rx, 0, 0);
  for (const s of [-1, 1]) k.add(new THREE.SphereGeometry(0.085, 7, 5), 0xffffff, x + s * 0.17, y + 0.06, z - 0.1)
    .add(new THREE.SphereGeometry(0.055, 6, 4), 0x1d1d1d, x + s * 0.2, y + 0.06, z - 0.15)
    .add(new THREE.SphereGeometry(0.018, 4, 3), 0xffffff, x + s * 0.22, y + 0.09, z - 0.19);
  return k;
};
const tube = (pts, r = 0.06) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 10, r, 6);
export const FLAMINGO = (() => {
  const k = new Kit();
  for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.07, 0.06, 1.25, 6), FL_LEG, s * 0.15, 0.62, 0.08).add(new THREE.SphereGeometry(0.095, 6, 4), FL_LEG, s * 0.15, 0.66, 0.08)
    .add(new THREE.SphereGeometry(0.16, 6, 4), FL_LEG, s * 0.15, 0.03, -0.02, 0, 0, 0, 1, 0.3, 1.4);
  k.add(new THREE.SphereGeometry(0.6, 12, 9), (f, y) => (y > 1.7 ? FL_P : FL_D), 0, 1.7, 0.05, 0, 0, 0, 0.78, 0.7, 0.92)
    .add(new THREE.ConeGeometry(0.2, 0.36, 6), FL_D, 0, 1.82, 0.62, Math.PI / 2 + 0.35, 0, 0)
    .add(tube([[0, 1.95, -0.32], [0, 2.35, -0.5], [0, 2.65, -0.28], [0, 2.9, -0.35]], 0.12), FL_P);
  flHead(k, 0, 3.03, -0.45, 0.75);
  return k.build({ smooth: true });
})();
export const FLAMINGO_FLY = (() => {
  const k = new Kit();
  k.add(new THREE.SphereGeometry(0.6, 12, 9), (f, y) => (y > 0 ? FL_P : FL_D), 0, 0, 0, 0, 0, 0, 0.75, 0.68, 0.95)
    .add(tube([[0, 0.08, -0.5], [0, 0.1, -0.95], [0, 0.06, -1.3]], 0.11), FL_P)
    .add(new THREE.ConeGeometry(0.18, 0.4, 6), FL_D, 0, 0.04, 0.68, Math.PI / 2, 0, 0);
  for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.06, 0.05, 1.2, 6), FL_LEG, s * 0.12, -0.08, 1.1, Math.PI / 2 + 0.06, 0, 0)
    .add(new THREE.SphereGeometry(0.12, 6, 4), FL_LEG, s * 0.12, -0.12, 1.72, 0, 0, 0, 1, 0.4, 1.2);
  flHead(k, 0, 0.1, -1.45, 0.4);
  return k.build({ smooth: true });
})();
// kanat: kökü x=0'da; uçtaki kara uçuş tüyleri flamingonun uçarken en çok seçilen yeri
const flWing = s => { const q = new THREE.Shape(); q.moveTo(0, -0.32); q.lineTo(s * 1.25, -0.22); q.lineTo(s * 1.75, 0.02); q.lineTo(s * 1.55, 0.3); q.lineTo(0, 0.38); q.closePath();
  const g = new THREE.ExtrudeGeometry(q, { depth: 0.04, bevelEnabled: false }); g.rotateX(Math.PI / 2);
  return new Kit().add(g, vert((f, y, x) => (Math.abs(x) > 1.05 ? 0x1f1a1e : Math.abs(x) > 0.75 ? FL_D : FL_P))).build(); };
let flW = null;
export const flamingoWing = i => (flW ||= [flWing(-1), flWing(1)])[i]; // tembel: vert/mixHex dosyanın sonunda tanımlı
// sığlık: suyun hemen altında çamurlu kum lekesi (flamingolar üstünde durur)
let shoalG = null;
export const shoalGeo = () => shoalG ||= (new Kit().add(new THREE.SphereGeometry(1, 20, 6), vert((f, y, x, z) => mixHex(0xc9b48a, 0xa89a72, fbm(x * 2, z * 2))), 0, -0.12, 0, 0, 0, 0, 1, 0.2, 1).build());

// ---------------- paraşüt teknesi (Antalya) ----------------
// Sürat teknesi şeridi yandan keser, arkasında yüksekte paraşüt; paraşütte asılı turist simit atar. Pruva -z.
// Teknenin kıçındaki çekme direği (PARA_TOW) ile paraşüt askısı arasındaki ip engel (main.js ipi her karede yeniden kurar).
export const PARA_TOW = new THREE.Vector3(0, 1.7, 2.1);
export const SPEEDBOAT = (() => {
  const k = hullBands(new Kit(), [[0.3, 0x2b3a4c], [0.42, 0xfdf7ec], [0.12, 0xe5484d]], -0.25, 0.95, 1.05)
    .add(new THREE.BoxGeometry(1.75, 0.07, 4.2), 0xe8e2d4, 0, 0.62, 0.2)
    .add(new THREE.BoxGeometry(1.5, 0.5, 0.8), 0xfdf7ec, 0, 0.9, -0.6)
    .add(new THREE.BoxGeometry(1.45, 0.45, 0.06), 0x2b4a66, 0, 1.35, -0.95, -0.5, 0, 0)
    .add(new THREE.CylinderGeometry(0.06, 0.08, 1.2, 5), 0xc9ced6, 0, 1.15, 2.1)
    .add(new THREE.BoxGeometry(0.9, 0.5, 0.6), 0x2b3a4c, 0, 0.55, 2.55);
  return k.build();
})();
const CHUTE_COLS = [0xe5484d, 0xffd23f, 0xfdf7ec, 0x2f7fd6];
let chuteG = null;
export const chuteGeo = () => chuteG ||= (() => {
  const cap = new THREE.SphereGeometry(1, 16, 5, 0, Math.PI * 2, 0, Math.PI * 0.42);
  const col = vert((f, y, x, z) => CHUTE_COLS[((Math.atan2(x, z) / Math.PI + 1) * 4 | 0) % 4]);
  const k = new Kit().add(cap, col, 0, 3.0, 0, 0, 0, 0, 3.4, 1.3, 2.1).add(cap, col, 0, 3.0, 0, 0, 0, 0, -3.36, 1.27, 2.07); // iç yüz: aynalanmış kopya (alttan bakınca görünsün)
  const rimY = 3.0 + 1.3 * Math.cos(Math.PI * 0.42), rs = Math.sin(Math.PI * 0.42), o = new THREE.Vector3(0, 0.15, 0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; k.add(stick(new THREE.Vector3(Math.sin(a) * 3.4 * rs * 0.92, rimY, Math.cos(a) * 2.1 * rs * 0.92), o, 0.015, 3), 0xf4f1e8); }
  k.add(new THREE.BoxGeometry(0.7, 0.06, 0.06), 0x2b3a4c, 0, 0.15, 0);
  return k.build();
})();
export const ROPE_UNIT = new THREE.CylinderGeometry(0.09, 0.09, 1, 5, 1).translate(0, 0.5, 0);
export const ropeMat = new THREE.MeshBasicMaterial({ color: 0x2a2f3a }); // koyu: açık denizde ve gökte seçilsin (engel)
export const PENNANT = new Kit().add(new THREE.BoxGeometry(0.06, 0.55, 0.8), 0xff6a10, 0, -0.32, 0.3).build();

// ---------------- dev yolcu gemisi (uzakta, sağ kıyıda) ----------------
// Beyaz gövde, kat kat pencere bantları, balkon sıraları, iki kalın baca. Pruva -z.
// Uzakta olduğu için sis yarı güçte: yoksa ufkun rengine gömülüp şekilsiz bir bloğa döner.
export const cruiseMat = vcMat.clone();
cruiseMat.onBeforeCompile = function (sh) {
  THREE.Material.prototype.onBeforeCompile.call(this, sh);
  sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', `#ifdef USE_FOG
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, smoothstep(fogNear, fogFar, vFogDepth) * 0.5);
#endif`);
};
cruiseMat.customProgramCacheKey = () => 'cruise'; batchMat(cruiseMat);
// Aynı malzeme hem Mesh hem InstancedMesh'te kullanılınca three.js her geçişte shader'ı yeniden seçer (getParameters + anahtar
// dizgisi: her kare yüzlerce çağrı ve çöp → telefonda düzenli takılma). Çoklanan parçalar birebir aynı görünen kopyayı kullanır.
const cruiseInstMat = cruiseMat.clone(); cruiseInstMat.onBeforeCompile = cruiseMat.onBeforeCompile; cruiseInstMat.customProgramCacheKey = () => 'cruise-inst';
const vcInstMat = vcMat.clone();
export const CRUISE = (() => {
  const k = new Kit(), L = 96;
  const hull = new THREE.Shape(); hull.moveTo(-7, -L / 2 + 6); hull.quadraticCurveTo(-7, -L / 2 - 2, 0, -L / 2 - 6); hull.quadraticCurveTo(7, -L / 2 - 2, 7, -L / 2 + 6);
  hull.lineTo(7, L / 2 - 2); hull.quadraticCurveTo(7, L / 2, 5, L / 2); hull.lineTo(-5, L / 2); hull.quadraticCurveTo(-7, L / 2, -7, L / 2 - 2); hull.closePath();
  const band = (h) => { const g = new THREE.ExtrudeGeometry(hull, { depth: h, bevelEnabled: false, curveSegments: 4 }); g.rotateX(Math.PI / 2); g.translate(0, h, 0); return g; };
  let y = -1.5;
  for (const [h, c] of [[2.2, 0x22324a], [0.5, 0xc8352e], [4.2, 0xfdf9f2], [0.9, 0x2f5f8f], [1.3, 0xfdf9f2]]) { k.add(band(h), c, 0, y, 0); y += h; }
  // üst katlar: geriye doğru kısalan bloklar, her katta koyu cam şeridi
  for (let i = 0; i < 5; i++) {
    const w = 13 - i * 0.6, len = L - 22 - i * 8, z = 6 + i * 2.5, base = y + i * 2.2;
    k.add(new THREE.BoxGeometry(w, 2.2, len), 0xfdf9f2, 0, base + 1.1, z);
    k.add(new THREE.BoxGeometry(w + 0.08, 0.7, len - 2), i === 4 ? 0x5fa8d3 : 0x3b5578, 0, base + 1.25, z);
  }
  const top = y + 11;
  k.add(new THREE.BoxGeometry(9, 1.4, 12), 0xfdf9f2, 0, top + 0.7, -14);          // köprü üstü
  k.add(new THREE.BoxGeometry(9.1, 0.6, 12.1), 0x22324a, 0, top + 0.8, -14);
  for (const zf of [16, 28]) {
    k.add(new THREE.CylinderGeometry(1.9, 2.3, 6, 10), 0xfdf9f2, 0, top + 3, zf, 0, 0, 0, 1, 1, 1.5);
    k.add(new THREE.CylinderGeometry(1.95, 1.95, 1.4, 10), 0xc8352e, 0, top + 5, zf, 0, 0, 0, 1, 1, 1.5);
    k.add(new THREE.CylinderGeometry(1.85, 1.85, 0.5, 10), 0x22324a, 0, top + 6.1, zf, 0, 0, 0, 1, 1, 1.5);
  }
  // havuz güvertesi: mavi dikdörtgen ve şemsiyeler
  k.add(new THREE.BoxGeometry(5, 0.12, 8), 0x6fd3e8, 0, top + 0.06, 2);
  for (let i = 0; i < 4; i++) k.add(new THREE.ConeGeometry(0.9, 0.5, 6), i % 2 ? 0xffc23a : 0xe07a5f, (i % 2 ? 1 : -1) * 3.2, top + 1.6, -4 + i * 3);
  for (const s of [-1, 1]) for (let z = -34; z <= 42; z += 9) lifeRing(k, 0.75, s * 7.08, 3.4, z); // gövde boyunca turuncu can simitleri
  return k.build();
})();
// dev gemide yolcular: üst güvertede ve basamaklı teraslarda kalabalık; martı geçerken zıplayıp el sallarlar.
// Renk başına bir InstancedMesh (gemi başına birkaç draw call); konumlar CRUISE'un yerel ekseninde
const CROWD_COLS = [0xff5a5f, 0xffc23a, 0x2bb3a3, 0x5fa8d3, 0xf2efe6, 0xe89bb0];
const CROWD_GEOS = CROWD_COLS.map((c, i) => new Kit()
  .add(new THREE.CylinderGeometry(0.32, 0.4, 1.1, 6), c, 0, 0.75, 0)
  .add(new THREE.SphereGeometry(0.32, 7, 5), SKINS[i % SKINS.length], 0, 1.6, 0)
  .add(new THREE.SphereGeometry(0.33, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), HAIRS[i % 3], 0, 1.66, -0.03)
  .add(new THREE.CylinderGeometry(0.09, 0.09, 0.8, 4), c, 0.42, 1.55, 0, 0, 0, -0.5) // el sallayan kol
  .add(new THREE.CylinderGeometry(0.12, 0.12, 0.45, 4), 0x2b3a4c, 0, 0.1, 0).build().scale(1.5, 1.5, 1.5)); // uzaktan seçilsin diye iri
const CROWD_SPOTS = (() => {
  const out = [], y0 = 7.6;
  for (let i = 0; i < 26; i++) { // üst güverte (havuzun çevresi)
    const x = rand(-4.6, 4.6), z = rand(-4, 13);
    if (Math.abs(x) < 3 && z > -2.5 && z < 6.5) continue;
    out.push([x, y0 + 11, z]);
  }
  for (let i = 0; i < 4; i++) { // teraslar: her katın önünde açıkta kalan şerit
    const z0 = 6 + i * 2.5 - (74 - 8 * i) / 2, z1 = 6 + (i + 1) * 2.5 - (74 - 8 * (i + 1)) / 2;
    for (let n = 0; n < 5; n++) out.push([rand(-5.2, 5.2), y0 + 2.2 * (i + 1), rand(z0 + 0.6, z1 - 0.6)]);
  }
  return out;
})();
export function makeCruise() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(CRUISE, cruiseMat));
  const crowd = [];
  CROWD_GEOS.forEach((geo, c) => {
    const spots = CROWD_SPOTS.filter((_, i) => i % CROWD_GEOS.length === c);
    const im = new THREE.InstancedMesh(geo, cruiseInstMat, spots.length); im.userData.crowdMat = cruiseMat;
    im.frustumCulled = false; // örnekler gövdenin üstüne yayılıyor; sınır küresi tek kişilik kalır
    g.add(im);
    crowd.push({ im, spots: spots.map(([x, y, z]) => ({ x, y, z, ph: Math.random() * 6, ry: rand(-0.6, 0.6) })) });
  });
  g.userData.crowd = crowd;
  animCrowd(g, 0);
  return g;
}
const _cm = new THREE.Matrix4(), _cq = new THREE.Quaternion(), _ce = new THREE.Euler(), _cp = new THREE.Vector3(), _cs = new THREE.Vector3(1, 1, 1);
// kalabalık zıplar: her biri kendi ritminde, el sallarken hafifçe sallanır
export function animCrowd(g, t) {
  for (const { im, spots } of g.userData.crowd) {
    spots.forEach((s, i) => {
      const j = Math.max(0, Math.sin(t * 7 + s.ph * 3)) * 1.1;
      _cm.compose(_cp.set(s.x, s.y + j, s.z), _cq.setFromEuler(_ce.set(0, s.ry + (g.userData.face ?? -Math.PI / 2), Math.sin(t * 5 + s.ph) * 0.15)), _cs);
      im.setMatrixAt(i, _cm);
    });
    if (im.layers.mask !== BATCH_MASK) im.instanceMatrix.needsUpdate = true; // havuzdayken kendi tamponu çizilmez
  }
}

// ---------------- Kız Kulesi (yakın, kıyıdan geçerken) ----------------
// Kayalık adacık, korkuluklu teras (koridora bakan -x yakası), şemsiyeli masalar, küçük fener, sandallı ahşap iskele.
// Terastakiler yolcu gemisindeki gibi el sallayıp zıplar; köşede simit arabası ve simitçi (dekor, yenmez).
const MAIDEN_TOP = 1.45;
const MAIDEN = (() => {
  const k = new Kit(), rock = (f, y) => (y > 0.2 ? 0xb7a58f : 0x8d7f70), stone = 0xd8cdb8, rail = 0xf3efe6;
  k.add(new THREE.DodecahedronGeometry(9, 0), rock, -1, -3.5, 0, 0, 0, 0, 1.5, 0.5, 1.25);
  for (const [x, z, r, sy] of [[-13, -8, 2.6, 0.5], [-14, 7.5, 2, 0.45], [9, 9, 2.8, 0.55], [12, -2, 2.2, 0.5], [-4, 11, 2.4, 0.4], [3, -11, 2.2, 0.45], [10, -8, 3, 0.6]])
    k.add(new THREE.DodecahedronGeometry(r, 0), rock, x, -0.2, z, rand(0, 3), rand(0, 3), 0, 1.2, sy, 1);
  k.add(new THREE.BoxGeometry(20, 0.5, 13), stone, -2, 1.2, 0); // teras
  k.add(new THREE.BoxGeometry(20.3, 0.25, 13.3), 0xb9ad98, -2, 0.85, 0);
  // korkuluk: dikmeler ve iki kat lata
  const ex = [-11.85, 7.85], ez = 6.35;
  for (const x of ex) for (let z = -ez; z <= ez + 0.01; z += ez / 4.5) k.add(new THREE.BoxGeometry(0.1, 0.9, 0.1), rail, x, MAIDEN_TOP + 0.45, z);
  for (const z of [-ez, ez]) for (let x = ex[0]; x <= ex[1] + 0.01; x += (ex[1] - ex[0]) / 13) k.add(new THREE.BoxGeometry(0.1, 0.9, 0.1), rail, x, MAIDEN_TOP + 0.45, z);
  for (const y of [MAIDEN_TOP + 0.5, MAIDEN_TOP + 0.9]) {
    for (const x of ex) k.add(new THREE.BoxGeometry(0.08, 0.07, ez * 2), rail, x, y, 0);
    for (const z of [-ez, ez]) k.add(new THREE.BoxGeometry(ex[1] - ex[0], 0.07, 0.08), rail, (ex[0] + ex[1]) / 2, y, z);
  }
  // şemsiyeli masalar (kırmızı-beyaz dilimli)
  for (const z of [-4.6, -0.2, 4.4]) {
    const x = -9.6;
    k.add(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 5), 0xe8e2d6, x, MAIDEN_TOP + 1.25, z);
    k.add(new THREE.ConeGeometry(1.45, 0.65, 8), (f) => (f % 2 ? 0xf3efe6 : 0xc8352e), x, MAIDEN_TOP + 2.55, z);
    k.add(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 10), 0xf3efe6, x, MAIDEN_TOP + 0.75, z);
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.4, 0.45, 0.4), 0x8a6242, x + s * 0.85, MAIDEN_TOP + 0.22, z);
  }
  for (const z of [-ez + 0.35, ez - 0.35]) { // fener direkleri
    k.add(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 6), 0x2a2f38, -11.5, MAIDEN_TOP + 1.6, z);
    k.add(new THREE.SphereGeometry(0.28, 8, 6), 0xfff0b8, -11.5, MAIDEN_TOP + 3.3, z);
  }
  // küçük fener: kayalığın ucunda kırmızı bantlı beyaz kule
  k.add(new THREE.CylinderGeometry(1.1, 1.3, 1, 10), stone, 10, 1, -8);
  k.add(new THREE.CylinderGeometry(0.6, 0.78, 3.6, 10), (f, y) => (y > 3.6 && y < 4.3 ? 0xc8352e : 0xf6f3ea), 10, 3.3, -8);
  k.add(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 10), 0x2a2f38, 10, 5.15, -8);
  k.add(new THREE.CylinderGeometry(0.48, 0.48, 0.7, 8), 0xffe58a, 10, 5.55, -8);
  k.add(new THREE.ConeGeometry(0.62, 0.6, 8), 0xc8352e, 10, 6.2, -8);
  // ahşap iskele ve bağlı sandal
  k.add(new THREE.BoxGeometry(5.4, 0.22, 2), 0x8a6242, -14.6, 0.95, 4.4);
  for (const x of [-12.6, -14.6, -16.9]) for (const z of [3.5, 5.3]) k.add(new THREE.CylinderGeometry(0.16, 0.16, 2, 6), 0x5b4130, x, 0.1, z);
  k.add(new THREE.BoxGeometry(1.5, 0.55, 3.6), (f, y) => (y > 0.45 ? 0xf3efe6 : 0x3a7fc2), -15.2, 0.35, 7.1);
  k.add(new THREE.ConeGeometry(0.75, 1.2, 4), 0x3a7fc2, -15.2, 0.35, 5.0, -Math.PI / 2, Math.PI / 4, 0, 1, 1, 0.55);
  k.add(new THREE.BoxGeometry(1.2, 0.08, 2.8), 0xa8774a, -15.2, 0.6, 7.2);
  // bina
  k.add(new THREE.BoxGeometry(10, 4.5, 7), 0xf6eee0, -1.5, 3.6, 0.5);
  k.add(new THREE.BoxGeometry(10.3, 0.4, 7.3), 0xcfa58c, -1.5, 5.95, 0.5);
  for (let i = 0; i < 4; i++) k.add(new THREE.BoxGeometry(0.9, 1.4, 0.1), 0x5f7fa8, -5 + i * 2.3, 3.8, 4.06);
  for (const z of [-1.8, 2.8]) k.add(new THREE.BoxGeometry(0.1, 1.4, 0.9), 0x5f7fa8, -6.55, 3.8, z);
  k.add(new THREE.BoxGeometry(0.1, 2.2, 1.3), 0x6b4a33, -6.55, MAIDEN_TOP + 1.1, 0.5); // teras kapısı
  k.add(new THREE.CylinderGeometry(2, 2.2, 12, 10), 0xf6eee0, 3.5, 7, -0.5);
  k.add(new THREE.CylinderGeometry(2.35, 2.35, 0.5, 10), 0xcfa58c, 3.5, 10.5, -0.5);
  k.add(new THREE.CylinderGeometry(1.6, 1.6, 2.4, 10), 0xf6eee0, 3.5, 12.9, -0.5);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.add(new THREE.BoxGeometry(0.5, 1, 0.1), 0x5f7fa8, 3.5 + Math.sin(a) * 1.62, 12.9, -0.5 + Math.cos(a) * 1.62, 0, a); }
  k.add(new THREE.ConeGeometry(2, 3.4, 10), 0x8fa9c4, 3.5, 15.8, -0.5);
  k.add(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 4), 0xd9b24a, 3.5, 18.2, -0.5);
  k.add(new THREE.BoxGeometry(0.04, 0.6, 0.95), 0xe30a17, 3.5, 18.6, -0.02); // bayrak
  return k.build();
})();
const MAIDEN_SPOTS = (() => {
  const out = [];
  for (let n = 0; out.length < 13 && n < 200; n++) {
    const x = rand(-11.3, -7.1), z = rand(-5.9, 5.9);
    if ([-4.6, -0.2, 4.4].some(uz => Math.hypot(x + 9.6, z - uz) < 1.3) || (x > -9.3 && z < -4)) continue; // masalar, araba köşesi
    if (out.some(([ox, , oz]) => Math.hypot(ox - x, oz - z) < 1.1)) continue;
    out.push([x, MAIDEN_TOP + 0.15, z]);
  }
  out.push([-15.8, 1.2, 4.2], [-13.5, 1.2, 4.6]); // iskelede
  return out;
})();
export function makeMaiden() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(MAIDEN, vcMat); m.castShadow = true; g.add(m);
  const crowd = [];
  CROWD_GEOS.forEach((geo, c) => {
    const spots = MAIDEN_SPOTS.filter((_, i) => i % CROWD_GEOS.length === c);
    const im = new THREE.InstancedMesh(geo, vcInstMat, spots.length); im.userData.crowdMat = vcMat;
    im.frustumCulled = false;
    g.add(im);
    crowd.push({ im, spots: spots.map(([x, y, z]) => ({ x, y, z, ph: Math.random() * 6, ry: rand(-0.6, 0.6) })) });
  });
  g.userData.crowd = crowd;
  animCrowd(g, 0);
  const cart = makeSimitCart(); cart.position.set(-7.7, MAIDEN_TOP, -5.3); cart.rotation.y = Math.PI / 2; cart.scale.setScalar(1.4); g.add(cart);
  const v = makePerson(false, SIMITCI_LOOK); v.mesh.position.set(-6.3, MAIDEN_TOP, -5.3); v.mesh.rotation.y = -Math.PI / 2; v.mesh.scale.setScalar(1.4); g.add(v.mesh);
  return g;
}

// ---------------- hat iskeleleri ----------------
// İskele binası: krem duvar, kiremit çatı, saat kulesi, suya uzanan ahşap iskele. Ön yüz -x'e (koridora) bakar; sol kıyıda Math.PI döndürülür.
export const PIER = (() => {
  const k = new Kit(), cream = 0xf3e6cc, tile = 0xc0533a, wood = 0x8a6242, glassC = 0x5f7fa8;
  k.add(new THREE.BoxGeometry(6, 0.35, 12), wood, -6.2, 1.1, 0); // iskele tahtası
  for (let z = -5; z <= 5; z += 2.5) for (const x of [-8.8, -3.8]) k.add(new THREE.CylinderGeometry(0.22, 0.22, 2.4, 6), 0x5b4130, x, 0, z);
  k.add(new THREE.BoxGeometry(5.2, 0.18, 11), tile, -6, 4.3, 0, 0, 0, 0.08); // iskele saçağı
  for (const z of [-5, 0, 5]) k.add(new THREE.CylinderGeometry(0.1, 0.1, 3.1, 6), 0xe8e2d6, -8.4, 2.75, z);
  k.add(new THREE.BoxGeometry(7, 5, 15), cream, 0, 3.5, 0); // bina
  k.add(new THREE.BoxGeometry(7.3, 0.35, 15.3), 0xd9c7a5, 0, 3.6, 0); // kat silmesi
  for (let z = -6; z <= 6; z += 2) { k.add(new THREE.BoxGeometry(0.1, 1.3, 0.9), glassC, -3.52, 5, z); if (Math.abs(z) > 1) k.add(new THREE.BoxGeometry(0.1, 1.4, 0.9), glassC, -3.52, 2.3, z); }
  k.add(new THREE.BoxGeometry(0.1, 2, 2), 0x6b4a33, -3.52, 2.1, 0); // kapı
  k.add(new THREE.ConeGeometry(5.6, 2.6, 4), tile, 0, 7.3, 0, 0, Math.PI / 4, 0, 0.9, 1, 1.95); // kırma çatı
  k.add(new THREE.BoxGeometry(2.4, 4.2, 2.4), cream, -1.2, 9.4, 0); // saat kulesi
  k.add(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 16), 0xfdfaf2, -2.45, 10.3, 0, 0, 0, Math.PI / 2);
  k.add(new THREE.BoxGeometry(0.06, 0.55, 0.08), 0x222222, -2.53, 10.45, 0);
  k.add(new THREE.ConeGeometry(2, 1.8, 4), tile, -1.2, 12.4, 0, 0, Math.PI / 4);
  k.add(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 4), 0xd9b24a, -1.2, 13.9, 0);
  k.add(new THREE.BoxGeometry(0.05, 0.5, 0.75), 0xe30a17, -1.2, 14.3, 0.4); // bayrak
  return k.build();
})();
// Karadeniz ağzı: iskele yerine fener
export const LIGHTHOUSE = (() => {
  const k = new Kit();
  k.add(new THREE.DodecahedronGeometry(5, 0), (f, y) => (y > 0.3 ? 0x9d927f : 0x6f6a60), 0, -1.5, 0, 0, 0, 0, 1.3, 0.5, 1.2);
  k.add(new THREE.CylinderGeometry(1.5, 2, 11, 12), (f, y) => (Math.floor((y + 5.5) / 2.75) % 2 ? 0xd8423a : 0xfaf6ee), 0, 6.5, 0);
  k.add(new THREE.CylinderGeometry(2, 2, 0.3, 12), 0x333a44, 0, 12.1, 0);
  k.add(new THREE.CylinderGeometry(1.1, 1.1, 1.6, 10), 0xfff0a8, 0, 13, 0);
  k.add(new THREE.ConeGeometry(1.4, 1.4, 10), 0x333a44, 0, 14.5, 0);
  return k.build();
})();
// durak kapısı: koridorun iki yanında lacivert-beyaz direkler, tepede Şehir Hatları tabelası (kameranın üstünde, engel değil)
export const GATE_Y = 13;
export const GATE_POSTS = (() => {
  const k = new Kit();
  for (const s of [-1, 1]) {
    k.add(new THREE.CylinderGeometry(0.32, 0.38, GATE_Y + 1.6, 8), (f, y) => (Math.floor((y + 8) / 1.6) % 2 ? 0x1d3c78 : 0xf6f3ea), s * 8.6, (GATE_Y + 1.6) / 2, 0);
    k.add(new THREE.SphereGeometry(0.45, 8, 6), 0xffc23a, s * 8.6, GATE_Y + 1.8, 0);
  }
  return k.build();
})();
const BOARD = new THREE.PlaneGeometry(16.4, 2.6);
const gateMats = new Map(); // durak başına bir kez: tekrar varışta aynı doku
export function makeStopGate(...a) { return pureCall(makeStopGate_, a); }
// jp: Japonca ad (cities.js JP_NAMES). Japonya tabelası kırmızı-beyaz: solda iri Japonca harfler, sağda küçük Latin adı.
// Japonca harfler telefonun kendi yazı tipiyle çizilir (Android/iOS'ta hazır): pakete yazı tipi eklenmez
// loc: büyük harfin dili; İtalyan adı İ olmadan (CAPRI)
function makeStopGate_(name, jp, loc = 'tr') {
  const key = jp ? name + '|jp' : name;
  if (!gateMats.has(key)) gateMats.set(key, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: canvasTex(512, 82, (g, w, h) => {
    g.fillStyle = jp ? '#c8262e' : '#1d3c78'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f6f3ea'; g.lineWidth = 5; g.strokeRect(7, 7, w - 14, h - 14);
    g.fillStyle = '#f6f3ea'; g.textBaseline = 'middle';
    if (jp) {
      g.textAlign = 'right'; g.font = '900 54px "Hiragino Sans", "Noto Sans CJK JP", "Noto Sans JP", "Yu Gothic", "Meiryo", sans-serif';
      g.fillText(jp, w * 0.56, h / 2 + 2, w * 0.5);
      g.textAlign = 'left'; g.font = '800 26px "Baloo 2", Arial, sans-serif';
      g.fillText(name.toUpperCase(), w * 0.6, h / 2 + 2, w * 0.36);
    } else {
      g.textAlign = 'center'; g.font = '800 46px "Baloo 2", Arial, sans-serif';
      g.fillText(name.toLocaleUpperCase(loc), w / 2, h / 2 + 3, w - 50);
    }
  }) }));
  const g = new THREE.Group();
  const posts = new THREE.Mesh(GATE_POSTS, vcMat); posts.castShadow = true; g.add(posts);
  const b = new THREE.Mesh(BOARD, gateMats.get(jp ? name + '|jp' : name)); b.position.y = GATE_Y + 0.6; g.add(b);
  return g;
}

// ---------------- yunus ----------------
// Boğaz yunusu: burun +x yönünde; sırtı koyu gri-mavi, karnı açık. Tek geometri, bütün yunuslar paylaşır.
export const DOLPHIN = (() => { // balıktan ayırt edilsin: tombul gövde, yuvarlak alın (kavun), kısa küt gaga, gülen ağız, gri sırt / beyaz karın (balık mavi-turkuaz), kıvrık sırt yüzgeci, geniş kuyruk
  const k = new Kit(), back = 0x6b7f90, flank = 0xaab7c3, belly = 0xf2f4f5;
  const tone = Object.assign((f, y) => (y < -0.1 ? belly : y < 0.06 ? flank : back), { vert: true }); // köşe başına: karın çizgisi dişli değil düz geçer
  k.add(new THREE.SphereGeometry(0.5, 16, 10), tone, 0, 0, 0, 0, 0, 0, 2.3, 0.8, 0.72); // gövde
  k.add(new THREE.SphereGeometry(0.34, 14, 9), tone, 0.8, 0.08, 0, 0, 0, 0, 1.25, 0.92, 0.9); // yuvarlak alın (kavun)
  k.add(new THREE.CylinderGeometry(0.075, 0.13, 0.42, 10), (f, y) => (y < -0.06 ? belly : flank), 1.36, -0.08, 0, 0, 0, -Math.PI / 2); // kısa küt gaga
  k.add(new THREE.SphereGeometry(0.076, 8, 6), (f, y) => (y < -0.08 ? belly : flank), 1.57, -0.08, 0);
  k.add(new THREE.BoxGeometry(0.42, 0.024, 0.22), 0x2c333a, 1.3, -0.115, 0, 0, 0, 0.14); // gülen ağız çizgisi
  for (const z of [0.27, -0.27]) k.add(new THREE.SphereGeometry(0.045, 6, 4), 0x111418, 0.98, 0.06, z);
  const fin = new THREE.Shape(); fin.moveTo(-0.32, 0); fin.lineTo(0.14, 0); fin.quadraticCurveTo(-0.04, 0.28, -0.4, 0.5); fin.quadraticCurveTo(-0.26, 0.22, -0.32, 0);
  const finG = new THREE.ExtrudeGeometry(fin, { depth: 0.07, bevelEnabled: false }); finG.translate(0, 0, -0.035);
  k.add(finG, back, -0.1, 0.3, 0); // kıvrık sırt yüzgeci
  for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.42, 0.045, 0.2), back, 0.5, -0.26, s * 0.34, s * 0.5, 0.5 * s, -0.35); // yan yüzgeçler
  k.add(new THREE.ConeGeometry(0.3, 0.75, 10), tone, -1.36, 0.03, 0, 0, 0, Math.PI / 2, 1, 1, 0.75); // kuyruk sapı
  const fl = new THREE.Shape(); fl.moveTo(0, 0); fl.quadraticCurveTo(-0.18, 0.28, -0.4, 0.56); fl.lineTo(-0.16, 0); fl.lineTo(-0.4, -0.56); fl.quadraticCurveTo(-0.18, -0.28, 0, 0);
  const flG = new THREE.ExtrudeGeometry(fl, { depth: 0.05, bevelEnabled: false }); flG.rotateX(Math.PI / 2);
  k.add(flG, back, -1.68, 0.05, 0, 0, 0, 0.18); // geniş kuyruk (yatay, hafif kalkık: yandan da görünsün)
  return k.build();
})();

// ---------------- şilep: uzaktan geçen konteyner gemisi (yalnız manzara) ----------------
// Pruva +z; köprüüstü kıçta. Üç renk çeşidi, her biri bir kez üretilir.
const CARGO_COLS = [0x7a2a26, 0x24425e, 0x2f5d3a];
const BOX_COLS = [0xc8352e, 0x2f6f9f, 0xe0a53a, 0x4f9d69, 0xd9d4c8, 0x7a4a8f, 0xe07a5f];
const cargoCache = [];
export function cargoGeo(...a) { return pureCall(cargoGeo_, a); }
function cargoGeo_(ci) {
  if (cargoCache[ci]) return cargoCache[ci];
  const k = new Kit(), L = 46, W = 7.5;
  const sh = new THREE.Shape(); sh.moveTo(-W / 2, L / 2); sh.lineTo(-W / 2, -L / 2 + 7); sh.quadraticCurveTo(-W / 2, -L / 2, 0, -L / 2 - 2.5);
  sh.quadraticCurveTo(W / 2, -L / 2, W / 2, -L / 2 + 7); sh.lineTo(W / 2, L / 2); sh.closePath();
  const layer = (y0, h, col) => { const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 5 }); g.rotateX(-Math.PI / 2); k.add(g, col, 0, y0, 0); };
  layer(0, 1.6, 0x1b2738); layer(1.6, 2.4, CARGO_COLS[ci]);
  for (let z = -13; z < 20; z += 3.1) { // konteyner yığınları, düzensiz yükseklik
    const n = 1 + ((Math.random() * 3) | 0);
    for (let h = 0; h < n; h++) k.add(new THREE.BoxGeometry(6.6, 1.22, 2.9), BOX_COLS[(Math.random() * BOX_COLS.length) | 0], 0, 4.65 + h * 1.3, z);
  }
  k.add(new THREE.BoxGeometry(7, 6, 5), 0xf3efe6, 0, 7, -18);   // köprüüstü
  k.add(new THREE.BoxGeometry(7.1, 0.6, 5.1), 0x2b4560, 0, 9.2, -18);
  k.add(new THREE.BoxGeometry(8.6, 0.25, 2), 0xf3efe6, 0, 10, -16.6); // köprü kanatları
  k.add(new THREE.CylinderGeometry(0.9, 1.05, 3.2, 8), CARGO_COLS[ci], 0, 11.6, -20); // baca
  k.add(new THREE.CylinderGeometry(0.06, 0.06, 4, 4), 0xf3efe6, 0, 12, -16.5);       // anten direği
  return (cargoCache[ci] = k.build());
}
// tanker: alçak, uzun koyu gövde, güvertede boru hattı ve manifold, kıçta yüksek beyaz köprüüstü
const TANKER_COLS = [0x8a2f2a, 0x2a3f5a, 0x3d4a3a];
const tankerCache = [];
export function tankerGeo(...a) { return pureCall(tankerGeo_, a); }
function tankerGeo_(ci) {
  if (tankerCache[ci]) return tankerCache[ci];
  const k = new Kit(), L = 58, W = 8.5;
  const sh = new THREE.Shape(); sh.moveTo(-W / 2, L / 2); sh.lineTo(-W / 2, -L / 2 + 8); sh.quadraticCurveTo(-W / 2, -L / 2, 0, -L / 2 - 3);
  sh.quadraticCurveTo(W / 2, -L / 2, W / 2, -L / 2 + 8); sh.lineTo(W / 2, L / 2); sh.closePath();
  const layer = (y0, h, col) => { const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 5 }); g.rotateX(-Math.PI / 2); k.add(g, col, 0, y0, 0); };
  layer(0, 1.4, 0x5a1f1c); layer(1.4, 2.2, TANKER_COLS[ci]); layer(3.6, 0.15, 0xf3efe6);
  k.add(new THREE.BoxGeometry(W - 0.4, 0.1, L - 4), 0x6f7a6a, 0, 3.7, 0); // güverte
  for (const x of [-1.2, 0, 1.2]) k.add(new THREE.CylinderGeometry(0.22, 0.22, L - 18, 6), 0xb9b2a4, x, 4.1, -2, Math.PI / 2); // boru hattı
  for (let z = -16; z < 16; z += 8) k.add(new THREE.BoxGeometry(5.5, 1.2, 0.8), 0xd9d4c8, 0, 4.3, z); // geçitler
  k.add(new THREE.BoxGeometry(5, 0.8, 1.4), 0xe0a53a, 0, 4.4, 0); // manifold vinci
  k.add(new THREE.CylinderGeometry(0.15, 0.15, 5, 5), 0xe0a53a, 1.8, 6.4, 0, 0, 0, 0.5);
  k.add(new THREE.BoxGeometry(W - 0.6, 7, 7), 0xf3efe6, 0, 7.3, -L / 2 + 5); // köprüüstü (kıçta: pruva +z, sivri uç)
  for (const y of [5.6, 7.6, 9.6]) k.add(new THREE.BoxGeometry(W - 0.5, 0.5, 7.05), 0x2b4560, 0, y, -L / 2 + 5);
  k.add(new THREE.BoxGeometry(W + 2.4, 0.25, 2), 0xf3efe6, 0, 10.6, -L / 2 + 7.6); // köprü kanatları
  k.add(new THREE.CylinderGeometry(1.0, 1.15, 3.4, 8), TANKER_COLS[ci], 0, 12.3, -L / 2 + 3.2); // baca
  k.add(new THREE.CylinderGeometry(1.02, 1.02, 0.6, 8), 0x16171c, 0, 13.8, -L / 2 + 3.2);
  k.add(new THREE.CylinderGeometry(0.06, 0.06, 4, 4), 0xf3efe6, 0, 13, -L / 2 + 7);
  k.add(new THREE.CylinderGeometry(0.08, 0.08, 6, 4), 0xf3efe6, 0, 6.6, L / 2 - 2); // pruva direği
  return (tankerCache[ci] = k.build());
}

// ---------------- zıplayan balık ----------------
// Boğaz istavriti: burun +x, sırtı mavi-yeşil, yanları gümüş. Tek geometri, bütün balıklar paylaşır.
export const FISH = (() => {
  const k = new Kit(), back = 0x2f7f9a, side = 0xc9d8e0, belly = 0xf4f7f8;
  k.add(new THREE.SphereGeometry(0.3, 10, 7), (f, y) => (y > 0.05 ? back : y > -0.06 ? side : belly), 0, 0, 0, 0, 0, 0, 1.7, 0.75, 0.5);
  k.add(new THREE.SphereGeometry(0.045, 5, 4), 0x111418, 0.36, 0.06, 0.12);
  k.add(new THREE.SphereGeometry(0.045, 5, 4), 0x111418, 0.36, 0.06, -0.12);
  const tl = new THREE.Shape(); tl.moveTo(0, 0); tl.lineTo(-0.3, 0.26); tl.lineTo(-0.2, 0); tl.lineTo(-0.3, -0.26); tl.closePath();
  const tlG = new THREE.ExtrudeGeometry(tl, { depth: 0.04, bevelEnabled: false }); tlG.translate(0, 0, -0.02);
  k.add(tlG, back, -0.46, 0, 0); // kuyruk (dikey)
  k.add(new THREE.BoxGeometry(0.26, 0.12, 0.03), back, -0.02, 0.24, 0, 0, 0, 0.35); // sırt yüzgeci
  return k.build();
})();

// ---------------- güverte eşyaları ----------------
// çöp kutusu: gövde ve kapak ayrı (kapak fırlar, içinden simit kırığı zıplar); kasalar, halat kangalı, kasanın üstünde kedi
export const BIN = new Kit()
  .add(new THREE.CylinderGeometry(0.3, 0.25, 0.8, 10), 0x2f7d4a, 0, 0.4, 0)
  .add(new THREE.CylinderGeometry(0.305, 0.3, 0.12, 10), 0xf2efe6, 0, 0.55, 0)
  .add(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 10), 0x1f5a35, 0, 0.79, 0)
  .build();
export const BIN_LID = new Kit()
  .add(new THREE.CylinderGeometry(0.3, 0.33, 0.1, 10), 0x2f7d4a, 0, 0.05, 0)
  .add(new THREE.BoxGeometry(0.2, 0.06, 0.06), 0xf2efe6, 0, 0.13, 0)
  .build();
export const CRATES = (() => {
  const k = new Kit(), wood = 0xb98a52, dark = 0x8a6236;
  const crate = (x, y, z, ry) => {
    k.add(new THREE.BoxGeometry(0.7, 0.5, 0.55), (f, cy) => (Math.abs(cy - y - 0.25) < 0.08 ? dark : wood), x, y + 0.25, z, 0, ry);
    for (let i = 0; i < 3; i++) k.add(new THREE.TorusGeometry(0.12, 0.05, 5, 10), 0xc9762e, x - 0.2 + i * 0.2, y + 0.53, z, Math.PI / 2, 0, 0); // üstte simitler
  };
  crate(0, 0, 0, 0.1); crate(0.05, 0.5, 0.02, -0.15); crate(0.72, 0, 0.05, -0.05);
  return k.build();
})();
export const ROPE = (() => {
  const k = new Kit();
  for (let i = 0; i < 4; i++) k.add(new THREE.TorusGeometry(0.42 - i * 0.07, 0.07, 5, 14), i % 2 ? 0xd9c08a : 0xc9ad74, 0, 0.07 + i * 0.1, 0, Math.PI / 2);
  return k.build();
})();
export const CAT = (() => {
  const k = new Kit(), c = 0xe08a3a, w = 0xfff1de;
  k.add(new THREE.SphereGeometry(0.2, 8, 6), (f, y) => (y < 0.12 ? w : c), 0, 0.2, 0, 0, 0, 0, 1, 1, 1.35);
  k.add(new THREE.SphereGeometry(0.15, 8, 6), c, 0, 0.42, 0.22);
  for (const s of [-1, 1]) k.add(new THREE.ConeGeometry(0.06, 0.12, 4), c, s * 0.08, 0.56, 0.22);
  for (const s of [-1, 1]) k.add(new THREE.SphereGeometry(0.03, 4, 3), 0x2a4d1a, s * 0.06, 0.45, 0.35);
  k.add(new THREE.CylinderGeometry(0.035, 0.03, 0.5, 5), c, 0, 0.3, -0.36, -0.9);
  return k.build();
})();

// ---------------- Galata Köprüsü ----------------
// Koridoru boydan boya keser; tabliye kameranın üstünde (yakın kamera altından geçer). Ayaklar ve alt kattaki lokantalar şeridin dışında.
// Küpeşteden balıkçıların oltaları suya sarkar: ipler engel (main.js), her balıkçı + oltası tek geometri.
export const BRIDGE_Y = 12; // tabliyenin alt yüzü
export const bridgeMat = vcMat;
export const BRIDGE = (() => {
  const k = new Kit(), Y = BRIDGE_Y, W = 96, stone = 0xb9b0a0, steel = 0x6f8497, under = 0x4e5560;
  k.add(new THREE.BoxGeometry(W, 1, 6), (f, y) => (y < Y + 0.2 ? under : 0x9aa0a8), 0, Y + 0.5, 0);      // tabliye
  for (const s of [-1, 1]) {
    k.add(new THREE.BoxGeometry(W, 0.34, 0.24), steel, 0, Y + 0.85, s * 3.05);                             // yan kiriş
    k.add(new THREE.BoxGeometry(W, 0.08, 0.08), steel, 0, Y + 2.05, s * 2.9);                              // korkuluk
    for (let x = -W / 2; x <= W / 2; x += 1.4) k.add(new THREE.BoxGeometry(0.07, 1.05, 0.07), steel, x, Y + 1.55, s * 2.9);
    for (let x = -W / 2 + 4; x < W / 2; x += 11) {                                                        // fenerler
      k.add(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 6), 0x3c4652, x, Y + 2.6, s * 2.6);
      k.add(new THREE.SphereGeometry(0.26, 8, 6), 0xffe3a6, x, Y + 4.3, s * 2.6);
    }
  }
  for (const x of [-8.6, 8.6, -20, 20, -32, 32, -44, 44]) {                                                // ayaklar (sivri mahmuzlu)
    k.add(new THREE.BoxGeometry(2.2, Y + 1.5, 4.4), stone, x, (Y - 1.5) / 2, 0);
    for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(1.1, 1.1, Y + 1.5, 4, 1), stone, x, (Y - 1.5) / 2, s * 2.2, 0, Math.PI / 4, 0, 1, 1, 1);
  }
  for (const s of [-1, 1]) {                                                                               // alt kat lokantalar: kıyı tarafında
    const a = 9.8, b = W / 2, c = s * (a + b) / 2, w = b - a;
    k.add(new THREE.BoxGeometry(w, 2.8, 4.6), 0xe9e1d2, c, Y - 1.4, 0);
    for (const z of [-2.31, 2.31]) k.add(new THREE.BoxGeometry(w - 0.4, 1.1, 0.04), 0xffcf7e, c, Y - 1.3, z); // sıcak pencere şeridi
    k.add(new THREE.BoxGeometry(w, 0.18, 5.2), 0xc8352e, c, Y - 2.85, 0);                                  // tente
  }
  return k.build();
})();
// balıkçı: küpeştede durur, oltası dışarı (+z) uzanır. ROD_TIP: olta ucunun balıkçıya göre yeri
export const ROD_TIP = { y: 3.4, z: 2.2 };
const FISHER_COLS = [0x2f5d8a, 0x7a3b2e, 0x3d6b45, 0x5a4a7a];
export const FISHERS = FISHER_COLS.map((jacket, i) => {
  const k = new Kit(), skin = SKINS[i % SKINS.length];
  for (const x of [-0.11, 0.11]) k.add(new THREE.BoxGeometry(0.14, 0.62, 0.16), 0x2a2e36, x, 0.31, 0);
  k.add(new THREE.BoxGeometry(0.46, 0.62, 0.3), jacket, 0, 0.92, 0);
  k.add(new THREE.SphereGeometry(0.16, 8, 6), skin, 0, 1.38, 0);
  k.add(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 8), i % 2 ? 0x2b2b30 : 0xd9c9a0, 0, 1.52, 0); // kasket
  k.add(new THREE.BoxGeometry(0.1, 0.1, 0.36), jacket, 0.16, 1.0, 0.2); // uzanan kol
  const rodLen = Math.hypot(ROD_TIP.y - 1.0, ROD_TIP.z - 0.35);
  k.add(new THREE.CylinderGeometry(0.018, 0.035, rodLen, 5), 0x2c2620, 0.16, (1.0 + ROD_TIP.y) / 2, (0.35 + ROD_TIP.z) / 2, Math.atan2(ROD_TIP.z - 0.35, ROD_TIP.y - 1.0));
  k.add(new THREE.BoxGeometry(0.4, 0.3, 0.3), 0xd8d2c4, -0.45, 0.15, 0.05); // kova
  return k.build();
});
// misina: üstten sarkar (orijin tepede); boyu scale.y ile ayarlanır. Altta kırmızı-beyaz mantar (su yüzünde işaret)
export const FLINE = (() => { const g = new THREE.CylinderGeometry(0.035, 0.035, 1, 4, 1); g.translate(0, -0.5, 0); return g; })();
export const flineMat = new THREE.MeshBasicMaterial({ color: 0xfff6e0 });
// ---------------- 1915 Çanakkale Köprüsü (Çanakkale) ----------------
// Galata kalıbı (main.js spawnBridge, city.kopru): tabliye koridoru boydan boya keser, alt yüzü BRIDGE_Y'de (kamera altından geçer). İki dev kırmızı kule
// şeridin dışında (±BR15_TX), ana kablolar kule tepelerinden ortada tabliyeye iner, askılar dikey; kenar açıklıklarda kablo ankraja iner.
// Balıkçı yerine tabliyenin iki kenarından bakım halatları (ucunda boya kovası) ve boyacı iskeleleri sarkar: ikisi de engel (ROPE15_HW, CRADLE_HW).
export const BR15_TX = 34, BR15_TOP = 80, BR15_RZ = 4.3, CRADLE_HW = 0.85, ROPE15_HW = 0.08; // kule x'i, kule tepesi, halatların tabliye ortasına uzaklığı
let br15G = null;
export function bridge15Geo() {
  if (br15G) return br15G;
  const k = new Kit(), Y = BRIDGE_Y, W = 300, HZ = 4.6, RED = 0xc8202a, RED2 = 0xa3161e, STEEL = 0xdfe2e6, CAB = 0xe6e1d8;
  k.add(new THREE.BoxGeometry(W, 1.3, HZ * 2), (f, y) => (y < Y + 0.3 ? 0x7a828c : STEEL), 0, Y + 0.65, 0);            // kutu kesitli çelik tabliye
  for (const s of [-1, 1]) {
    k.add(new THREE.BoxGeometry(W, 0.55, 0.25), 0xf2f3f5, 0, Y + 1.55, s * (HZ - 0.15));                                // korkuluk
    k.add(new THREE.BoxGeometry(W, 0.22, 0.12), RED, 0, Y + 0.2, s * (HZ + 0.02));                                      // tabliye kenarında kırmızı şerit
    for (let x = -W / 2 + 6; x < W / 2; x += 12) k.add(new THREE.CylinderGeometry(0.08, 0.1, 3, 5), 0x9aa3ad, x, Y + 2.8, s * (HZ - 0.7)); // fener direkleri
    k.add(new THREE.BoxGeometry(12, 8, 14), 0x8f8d86, s * (W / 2 - 4), 2, 0);                                           // kablo ankrajı
  }
  for (const tx of [-BR15_TX, BR15_TX]) {
    k.add(new THREE.CylinderGeometry(5, 5.8, 4, 12), 0x9b998f, tx, 0.4, 0);                                              // keson temel
    for (const s of [-1, 1]) { const z0 = s * 6.4, z1 = s * 4.9, h = BR15_TOP - 2; k.add(new THREE.BoxGeometry(2.8, h, 2.6), RED, tx, 2 + h / 2, (z0 + z1) / 2, Math.atan2(z1 - z0, h)); } // bacaklar tepeye doğru içe yatar
    for (const [y, hh, w] of [[Y - 1.2, 1.8, 12.2], [46, 2.4, 11], [BR15_TOP - 2.5, 3.6, 10.4]]) k.add(new THREE.BoxGeometry(3, hh, w), RED2, tx, y, 0); // kirişler: tabliye altı, orta, tepe
    k.add(new THREE.BoxGeometry(3.4, 1.2, 11), 0xf2efe9, tx, BR15_TOP + 0.6, 0);                                          // tepe başlığı
  }
  const cab = (x0, y0, x2, y2, low) => { // kuadratik kablo: x doğrusal ilerler, ortası 'low' yüksekliğinde; askılar tabliyeye iner
    const yc = 2 * low - (y0 + y2) / 2, yAt = x => { const u = (x - x0) / (x2 - x0); return (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * yc + u * u * y2; };
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x0, y0, 0), new THREE.Vector3((x0 + x2) / 2, yc, 0), new THREE.Vector3(x2, y2, 0));
    for (const s of [-1, 1]) {
      k.add(new THREE.TubeGeometry(c, 48, 0.4, 5), CAB, 0, 0, s * 4.8);
      for (let x = x0 + 2.4; x < x2 - 1; x += 2.6) { const len = yAt(x) - (Y + 1.3); if (len > 0.6) k.add(new THREE.BoxGeometry(0.12, len, 0.12), CAB, x, Y + 1.3 + len / 2, s * 4.8); }
    }
  };
  cab(-BR15_TX, BR15_TOP - 1, BR15_TX, BR15_TOP - 1, Y + 2.4);
  cab(BR15_TX, BR15_TOP - 1, W / 2 - 4, Y + 4, 40);
  cab(-W / 2 + 4, Y + 4, -BR15_TX, BR15_TOP - 1, 40);
  return (br15G = k.build());
}
// boyacı iskelesi: tabliyeden iki halatla sarkan tahta platform ve korkuluk; turuncu tulumlu, baretli boyacı uzun saplı rulosuyla köprüyü kırmızıya boyar.
// Orijin tepede (tabliyenin alt yüzü): main.js bu noktadan sallar. Platform martının altında, korkuluk ve boyacı martı boyunda.
let cradleG = null, rope15G = null;
export function cradleGeo() {
  if (cradleG) return cradleG;
  const k = new Kit(), py = 3.3 - BRIDGE_Y, OR = 0xff7a1a, WOOD = 0xb07a45, RAIL = 0xd9d4c8, ROPE = 0x2e2a26, SKIN = SKINS[1];
  k.add(new THREE.BoxGeometry(1.6, 0.14, 0.75), WOOD, 0, py, 0);
  for (const sx of [-1, 1]) {
    k.add(new THREE.BoxGeometry(0.07, -py - 1.05, 0.07), ROPE, sx * 0.77, (py + 1.05) / 2, 0)                            // askı halatı
      .add(new THREE.BoxGeometry(0.06, 0.06, 0.72), RAIL, sx * 0.77, py + 1.05, 0)
      .add(new THREE.BoxGeometry(1.6, 0.06, 0.06), RAIL, 0, py + 1.05, sx * 0.34);
    for (const sz of [-1, 1]) k.add(new THREE.BoxGeometry(0.06, 1.0, 0.06), RAIL, sx * 0.77, py + 0.57, sz * 0.34);
  }
  const fy = py + 0.07;
  for (const x of [0.05, 0.27]) k.add(new THREE.BoxGeometry(0.15, 0.75, 0.17), 0x2b3346, x, fy + 0.38, 0);              // bacaklar
  k.add(new THREE.BoxGeometry(0.5, 0.64, 0.32), OR, 0.16, fy + 1.07, 0)                                                   // turuncu tulum
    .add(new THREE.BoxGeometry(0.52, 0.07, 0.34), 0xf2f2a0, 0.16, fy + 0.95, 0)                                           // reflektör şerit
    .add(new THREE.SphereGeometry(0.17, 8, 6), SKIN, 0.16, fy + 1.56, 0)
    .add(new THREE.SphereGeometry(0.21, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0xfbfaf4, 0.16, fy + 1.62, 0)               // baret
    .add(new THREE.BoxGeometry(0.1, 0.55, 0.1), OR, 0.44, fy + 1.45, 0, 0, 0, -0.35)                                      // kalkık kol
    .add(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 4), 0x77736c, 0.72, fy + 2.15, 0, 0, 0, -0.35)                     // rulonun sapı
    .add(new THREE.CylinderGeometry(0.09, 0.09, 0.42, 8), 0xc8202a, 0.98, fy + 2.85, 0, Math.PI / 2)                      // rulo: kırmızı boya
    .add(new THREE.CylinderGeometry(0.15, 0.14, 0.3, 8), (f, y) => (y > fy + 0.25 ? 0xc8202a : 0xf2f2ee), -0.5, fy + 0.15, 0.12); // boya kovası
  return (cradleG = k.build());
}
export function rope15Geo() { // bakım halatı: tabliyeden suya yakın sarkar, ucunda boya kovası. Orijin tepede
  if (rope15G) return rope15G;
  const len = BRIDGE_Y - 2.5;
  return (rope15G = new Kit().add(new THREE.CylinderGeometry(0.06, 0.06, len, 5), 0x2e2a26, 0, -len / 2, 0)
    .add(new THREE.CylinderGeometry(0.22, 0.19, 0.42, 10), (f, y) => (y > -len - 0.12 ? 0xc8202a : 0xf2f2ee), 0, -len - 0.21, 0)
    .add(new THREE.TorusGeometry(0.2, 0.025, 4, 10, Math.PI), 0x6a6a6a, 0, -len, 0).build());
}

// ---------------- Bandırma Vapuru (Samsun) ----------------
// Truva kalıbı (main.js spawnHorse → spawnBandirma, city.bandirma): Mustafa Kemal'i 1919'da Samsun'a getiren vapurun eşi demirde durur, boyu şeridi enine keser.
// Gövde yerel z boyunca (pruva -z); main.js ±90° çevirir. Kara gövde, kırmızı su altı, beyaz üst yapı, tek uzun kırmızı-kara baca, iki direk, kıçta Türk bayrağı.
// Gövde ve üst yapı martı boyunun altında kalır (tepe ~4,1). Martı boyunda dolu yerler: pruva istralyası, ön direk ve çarmıkları, baca, ana direk ve çarmıkları,
// kıç istralyası. BANDIRMA_GATE [yerel z merkez, yarı boy (z), yarı en (x), tepe]; aralarındaki dört boşluk kapı. Tayfa ön direkle baca arasındaki
// güvertede durur (BANDIRMA_GAP: o boşluğun ortası), simidi oraya atar.
export const BANDIRMA_GATE = [[-8.9, 0.75, 0.5, 7], [-4.4, 0.35, 1.3, 13.4], [0.6, 0.95, 0.95, 9.4], [4.2, 0.35, 1.3, 12.4], [7.15, 0.55, 0.5, 7]], BANDIRMA_GAP = -2.2, BANDIRMA_DECK = 1.8;
let bandirmaG = null;
export function bandirmaGeo() { return bandirmaG ||= bandirmaGeo_(); }
function bandirmaGeo_() {
  const BLACK = 0x17181c, RED = 0xb32a24, WHITE = 0xf4f1e8, WOOD = 0xa07c52, MASTC = 0x6b4a2c, STEEL = 0x2a2d33, GL = 0x2c4660, D = BANDIRMA_DECK, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const k = hullBands(new Kit(), [[0.5, 0x8a2622], [1.35, BLACK], [0.12, 0xe8dcb8], [0.2, BLACK]], -0.4, 1.7, 3.5)
    .add(boatHull(0.05), WOOD, 0, D - 0.04, 0, 0, 0, 0, 1.55, 1, 3.3)                                          // tahta güverte
    .add(new THREE.BoxGeometry(2.3, 1.25, 5.0), WHITE, 0, D + 0.62, 1.0)                                       // güverte köşkü
    .add(new THREE.BoxGeometry(2.0, 0.95, 1.5), WHITE, 0, D + 1.72, -0.9)                                      // kaptan köşkü
    .add(new THREE.BoxGeometry(2.02, 0.36, 1.52), GL, 0, D + 1.86, -0.9)
    .add(new THREE.BoxGeometry(2.7, 0.1, 1.7), WHITE, 0, D + 2.24, -0.9)                                       // köşk tavanı ve kanatları
    .add(new THREE.CylinderGeometry(0.62, 0.68, 6.2, 14), (f, y) => (y > 7.7 ? BLACK : RED), 0, D + 1.25 + 3.1, 0.6, 0.07) // baca: altı kırmızı, üstü kara
    .add(new THREE.CylinderGeometry(0.7, 0.7, 0.22, 14), BLACK, 0, D + 1.4, 0.6)
    .add(new THREE.CylinderGeometry(0.07, 0.07, 6.6, 5), 0xc9c3b4, 0, D + 4.5, 1.32, 0.07)                       // düdük borusu
    .add(new THREE.CylinderGeometry(0.11, 0.16, 11.6, 6), MASTC, 0, D + 5.8, -4.4)                               // ön direk
    .add(new THREE.BoxGeometry(2.8, 0.1, 0.1), MASTC, 0, D + 7.8, -4.4)                                          // seren
    .add(new THREE.CylinderGeometry(0.28, 0.24, 0.4, 8), MASTC, 0, D + 8.6, -4.4)                                // gözcü yeri
    .add(new THREE.CylinderGeometry(0.09, 0.14, 10.5, 6), MASTC, 0, D + 5.25, 4.2)                               // ana direk
    .add(stick(V(0, D + 6.4, 4.25), V(0, D + 7.3, 6.0), 0.06, 4), MASTC)                                          // gafta (yukarıda, martının üstünde)
    .add(stick(V(0, D + 0.2, -8.0), V(0, 3.0, -10.1), 0.1, 5), MASTC)                                            // cıvadra
    .add(stick(V(0, D + 11.4, -4.4), V(0, 3.0, -10.0), 0.03, 4), STEEL)                                          // pruva istralyası
    .add(stick(V(0, D + 10.3, 4.2), V(0, 2.6, 8.0), 0.03, 4), STEEL)                                             // kıç istralyası
    .add(stick(V(0, D + 11.2, -4.4), V(0, D + 10.2, 4.2), 0.02, 4), STEEL)                                       // direkler arası anten teli (bacanın çok üstünde)
    .add(new THREE.CylinderGeometry(0.04, 0.05, 2.6, 4), 0xe8e2d2, 0, D + 1.3, 8.0)                               // kıçta bayrak direği
    .add(new THREE.BoxGeometry(0.04, 0.42, 0.62), 0xe30a17, 0, D + 11.3, -4.08)                                  // direk başı flaması
    .add(stick(V(0.75, 1.3, -7.3), V(0.95, -0.3, -9.6), 0.05, 4), STEEL)                                         // demir zinciri
    .add(new THREE.BoxGeometry(0.12, 0.5, 0.42), STEEL, 0.86, 1.2, -7.0);
  for (const s of [-1, 1]) {
    for (const [mz, top] of [[-4.4, D + 10.4], [4.2, D + 9.4]]) for (const dz of [-0.35, 0.35]) k.add(stick(V(0, top, mz), V(s * 1.55, D + 0.1, mz + dz), 0.025, 3), STEEL); // çarmıklar
    for (let z = -0.8; z <= 3.2; z += 0.8) k.add(new THREE.CircleGeometry(0.13, 8), 0x2b3440, s * 1.16, D + 0.75, z, 0, s * Math.PI / 2); // köşk lombozları
    for (let z = -5; z <= 5; z += 1.25) k.add(new THREE.CircleGeometry(0.12, 8), 0xe8dcb8, s * 1.72, 1.05, z, 0, s * Math.PI / 2); // gövde lombozları
    k.add(new THREE.BoxGeometry(0.55, 0.42, 1.9), WHITE, s * 0.82, D + 1.48, 2.5)                                // filikalar
      .add(new THREE.BoxGeometry(0.06, 0.7, 0.06), STEEL, s * 1.1, D + 1.6, 1.7).add(new THREE.BoxGeometry(0.06, 0.7, 0.06), STEEL, s * 1.1, D + 1.6, 3.3)
      .add(new THREE.CylinderGeometry(0.12, 0.12, 1.1, 6), WHITE, s * 0.6, D + 0.55, -2.0)                       // vantilatörler
      .add(new THREE.SphereGeometry(0.22, 8, 5), (f, y) => (y > D + 1.2 ? WHITE : RED), s * 0.6, D + 1.15, -2.1, -0.6, 0, 0, 1, 1, 1.3);
    lifeRing(k, 0.26, s * 1.18, D + 0.95, 3.7, s * Math.PI / 2);
  }
  return k.build();
}
// kıçtaki dalgalanan Türk bayrağı ayrı (flagMat, main.js sallar); tayfa güvertede; throwers: ön direkle baca arasında simit tutan iki tayfa.
// fx: kameraya bakan yan (yerel x işareti; main.js dönüşe göre verir): atıcılar o küpeştede durur
const SAILOR = { id: 'tayfa', kind: 'genc', shirt: 0xf4f1e8, pants: 0x1f2a44, skin: 0xd49b74, hair: 2, hat: 'kep', hatCol: 0x1f2a44, scarf: true, scarfCol: 0x1f2a44, pose: 'down' };
export function makeBandirma(fx = 1) {
  const g = new THREE.Group(), h = new THREE.Mesh(bandirmaGeo(), vcMat); h.castShadow = true; g.add(h);
  const f = new THREE.Mesh(FLAG, flagMat); f.position.set(0, BANDIRMA_DECK + 2.05, 8.8); f.rotation.y = Math.PI / 2; f.scale.setScalar(1.15); g.add(f);
  addCrew(g, [[fx * 0.7, BANDIRMA_DECK, 5.6, fx * 0.3], [-fx * 0.6, BANDIRMA_DECK, -6.4, 0.2], [fx * 0.75, BANDIRMA_DECK, -6.0, -fx * 0.4]]);
  const throwers = [[fx * 0.85, -3.0], [fx * 0.4, -1.75]].map(([x, z]) => {
    const p = makePerson(true, SAILOR); p.mesh.position.set(x, BANDIRMA_DECK, z); p.mesh.scale.setScalar(0.85); g.add(p.mesh);
    return p;
  });
  return { g, flag: f, throwers };
}

// ---------------- Kızılırmak deltası kuşları (Samsun) ----------------
// Flamingo kalıbı (main.js spawnFlamingos, city.delta): sazlıkta leylekler ve gri balıkçıllar durur, martı yaklaşınca havalanır. Çerçeve FLAMINGO ile aynı
// (ayakta gövde ~1,6 m'de, uçarken orijinde). Leylek: beyaz gövde, kara uçuş tüyleri, uzun kırmızı gaga ve bacak; boynunu uzatır, süzülür, arada birkaç kez çırpar.
// Gri balıkçıl: gri gövde, kara tepe tüyü, sarı gaga; boynunu S gibi büker, ağır ve derin çırpar. DELTA_BIRDS[tür] = { stand, fly, wing(i) }
const ST_W = 0xf6f4ee, ST_K = 0x1c1c20, ST_R = 0xd8352a, HR_G = 0x8f969e, HR_D = 0x40464e, HR_Y = 0xe0b030, HR_N = 0xe6e9eb;
const birdHead = (k, x, y, z, down, R, col, bill, bl) => {
  const dy = -Math.sin(down), dz = -Math.cos(down), rx = -Math.PI / 2 - down;
  k.add(new THREE.SphereGeometry(R, 10, 8), col, x, y, z)
    .add(new THREE.ConeGeometry(0.065, bl, 6), bill, x, y + dy * (R + bl / 2 - 0.04), z + dz * (R + bl / 2 - 0.04), rx, 0, 0);
  for (const s of [-1, 1]) k.add(new THREE.SphereGeometry(0.075, 7, 5), 0xffffff, x + s * R * 0.72, y + 0.05, z - R * 0.4)
    .add(new THREE.SphereGeometry(0.05, 6, 4), 0x1d1d1d, x + s * R * 0.86, y + 0.05, z - R * 0.6)
    .add(new THREE.SphereGeometry(0.016, 4, 3), 0xffffff, x + s * R * 0.92, y + 0.08, z - R * 0.72);
  return k;
};
const birdLegs = (k, col, y0, h) => { for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.05, 0.045, h, 6), col, s * 0.13, y0 + h / 2, 0.08).add(new THREE.SphereGeometry(0.13, 6, 4), col, s * 0.13, y0 + 0.02, -0.04, 0, 0, 0, 1, 0.3, 1.5); return k; };
function storkStand() {
  const k = birdLegs(new Kit(), ST_R, 0, 1.25);
  k.add(new THREE.SphereGeometry(0.55, 12, 9), vert((f, y, x, z) => (z > 0.12 && y > 1.45 ? ST_K : ST_W)), 0, 1.62, 0.05, 0, 0, 0, 0.72, 0.62, 1.0) // sırtta katlı kara kanat
    .add(new THREE.ConeGeometry(0.18, 0.38, 6), ST_W, 0, 1.6, 0.62, Math.PI / 2 + 0.3, 0, 0)
    .add(tube([[0, 1.85, -0.32], [0, 2.2, -0.48], [0, 2.5, -0.46]], 0.1), ST_W);
  return birdHead(k, 0, 2.6, -0.5, 0.65, 0.2, ST_W, ST_R, 0.78).build({ smooth: true });
}
function storkFly() {
  const k = new Kit();
  k.add(new THREE.SphereGeometry(0.55, 12, 9), ST_W, 0, 0, 0, 0, 0, 0, 0.7, 0.6, 1.0)
    .add(tube([[0, 0.06, -0.48], [0, 0.07, -0.95], [0, 0.04, -1.32]], 0.09), ST_W)                               // boyun öne uzanır
    .add(new THREE.ConeGeometry(0.16, 0.36, 6), ST_W, 0, 0.02, 0.62, Math.PI / 2, 0, 0);
  for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.045, 0.04, 1.1, 6), ST_R, s * 0.1, -0.08, 1.05, Math.PI / 2 + 0.05, 0, 0); // bacaklar geride
  return birdHead(k, 0, 0.04, -1.45, 0.18, 0.19, ST_W, ST_R, 0.8).build({ smooth: true });
}
function heronStand() {
  const k = birdLegs(new Kit(), 0xb59a5a, 0, 1.1);
  k.add(new THREE.SphereGeometry(0.55, 12, 9), vert((f, y, x, z) => (y > 1.62 && z < 0 ? mixHex(HR_G, 0xb8bec4, 0.4) : HR_G)), 0, 1.5, 0.05, 0.25, 0, 0, 0.68, 0.6, 1.05) // kambur gri gövde
    .add(new THREE.ConeGeometry(0.17, 0.42, 6), HR_D, 0, 1.36, 0.66, Math.PI / 2 + 0.55, 0, 0)
    .add(tube([[0, 1.72, -0.34], [0, 1.95, -0.62], [0, 2.22, -0.44], [0, 2.45, -0.6]], 0.085), HR_N)          // S boyun
    .add(stick(new THREE.Vector3(0, 2.62, -0.58), new THREE.Vector3(0, 2.5, -0.08), 0.03, 4), ST_K);            // kara tepe tüyü
  return birdHead(k, 0, 2.55, -0.66, 0.25, 0.17, HR_N, HR_Y, 0.62).build({ smooth: true });
}
function heronFly() {
  const k = new Kit();
  k.add(new THREE.SphereGeometry(0.55, 12, 9), HR_G, 0, 0, 0, 0, 0, 0, 0.66, 0.58, 1.0)
    .add(tube([[0, 0.1, -0.42], [0, 0.34, -0.55], [0, 0.2, -0.75]], 0.09), HR_N)                                 // boyun içe çekik
    .add(new THREE.ConeGeometry(0.15, 0.34, 6), HR_D, 0, 0.02, 0.6, Math.PI / 2, 0, 0);
  for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.045, 0.04, 1.05, 6), 0xb59a5a, s * 0.1, -0.08, 1.02, Math.PI / 2 + 0.05, 0, 0);
  return birdHead(k, 0, 0.22, -0.86, 0.12, 0.16, HR_N, HR_Y, 0.6).build({ smooth: true });
}
// kanat: kökü x=0'da. Leylek: geniş, kara arka kenar ve parmaklı uç; balıkçıl: gri, koyu uç
const deltaWing = (sp, s) => {
  const q = new THREE.Shape(), L = sp ? 1.7 : 2.0;
  q.moveTo(0, -0.36); q.lineTo(s * L * 0.72, -0.3); q.lineTo(s * L, -0.08); q.lineTo(s * L * 0.96, 0.3); q.lineTo(s * L * 0.6, 0.44); q.lineTo(0, 0.46); q.closePath();
  const g = new THREE.ExtrudeGeometry(q, { depth: 0.04, bevelEnabled: false }); g.rotateX(Math.PI / 2);
  return new Kit().add(g, vert((f, y, x, z) => (sp ? (Math.abs(x) > L * 0.68 ? HR_D : HR_G) : (z > 0.06 || Math.abs(x) > L * 0.7 ? ST_K : ST_W)))).build();
};
let deltaB = null;
export const deltaBird = sp => (deltaB ||= [0, 1].map(i => ({ stand: i ? heronStand() : storkStand(), fly: i ? heronFly() : storkFly(), wing: [deltaWing(i, -1), deltaWing(i, 1)] })))[sp];
// sazlık: suyun hemen üstünde çamurlu yeşil leke, üstünde saz öbekleri ve kamışlar (kara kahve püsküllü). i=0 geniş, i=1 küçük (şerit içi)
const reedC = [];
export function reedbedGeo(i) { return reedC[i] ||= pureCall(reedbedGeo_, [i]); }
function reedbedGeo_(i) {
  const k = new Kit(), w = i ? 3.2 : 7, l = i ? 5.5 : 10;
  k.add(new THREE.CircleGeometry(1, 18), vert((f, y, x, z) => mixHex(0x6f7a3e, 0x8a7a4a, hash(x * 0.7, z * 0.7))), 0, 0.06, 0, -Math.PI / 2, 0, 0, w, l, 1);
  for (let n = 0, N = i ? 16 : 46; n < N; n++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.9, x = Math.cos(a) * r * w, z = Math.sin(a) * r * l;
    for (let j = 0, m = 3 + ((Math.random() * 4) | 0); j < m; j++) {
      const h = rand(1, 2.1), lean = rand(-0.25, 0.25), ry = rand(0, 6);
      k.add(new THREE.ConeGeometry(0.06, h, 3), vert((f, y) => mixHex(0x5f7a2e, 0xc9b860, (y - 0.06) / h)), x + rand(-0.3, 0.3), 0.06 + h / 2, z + rand(-0.3, 0.3), lean, ry, rand(-0.25, 0.25));
    }
    if (Math.random() < 0.35) k.add(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 5), 0x4a2e1a, x, rand(1.5, 1.9), z);  // kamış püskülü
  }
  return k.build();
}

// ---------------- Kızılırmak ağzı (Samsun) ----------------
// İmbat kalıbı (main.js spawnImbat, city.irmak): rüzgârüstü kıyıda delta kıyısı; ortasından ırmak denize açılır. Ağızdaki çamurlu kumsal, iki yanında sazlık.
// Yerel x: 0 iç kenar (şeride bakan), +x dışa. Ağız z=0'da (IRMAK_MOUTH yarı genişlik). Sürüklenen saz demeti ayrı (driftGeo)
export const IRMAK_LEN = 84, IRMAK_MOUTH = 7;
let riverBankG = null;
export function riverBankGeo() { return riverBankG ||= pureCall(riverBankGeo_, []); }
function riverBankGeo_() {
  const k = new Kit(), L = IRMAK_LEN + 24;
  // zemin dalga tepesinin (waveAt en çok 0,53, kızıl su +0,12) üstünde durur: eskiden tümsek tepeleri 0,22-0,25 m'deydi, dalga ve kızıl su sazlığın
  // içinden yanıp sönüyordu; üst üste binen tümseklerin tepeleri de aynı yükseklikteydi (iki renk titreşiyordu) → her tümsek kendi basamağında
  let mi = 0; const step = () => (mi++ % 4) * 0.045 + rand(0, 0.02);
  for (const s of [-1, 1]) { // ağzın iki yanında kum dili (uçları ağza doğru alçalır), üstünde sazlık
    const z0 = s * IRMAK_MOUTH, z1 = s * L / 2, zc = (z0 + z1) / 2, len = Math.abs(z1 - z0);
    for (let z = z0 + s * 1.5; Math.abs(z) < L / 2; z += s * rand(2.2, 3.4)) { // kıyı çizgisi düzensiz: üst üste binen alçak kum ve çamur tümsekleri, dışta yeşil bataklık
      const r = rand(2.2, 3.8), ts = 0.8 + step(), tm = 0.97 + step();
      k.add(new THREE.CylinderGeometry(r, r + 0.5, 1.3, 9), vert((f, y, x) => (y > ts - 0.15 ? mixHex(0xcdb98e, 0xa89a62, hash(x * 2, z)) : 0x7a6448)), rand(1.4, 3.6), ts - 0.65, z, 0, rand(0, 3), 0, 1, 1, 1.35);
      k.add(new THREE.CylinderGeometry(r + 1, r + 1.5, 1.3, 9), vert((f, y, x) => (y > tm - 0.15 ? mixHex(0x7f8f4a, 0x9a9a58, hash(x, z * 2)) : 0x6a5a40)), rand(6.5, 9), tm - 0.65, z + rand(-1, 1), 0, rand(0, 3), 0, 1, 1, 1.3);
    }
    k.add(new THREE.CylinderGeometry(2.2, 2.7, 1.3, 10), 0xc9b48a, 1.4, 0.75 - 0.65 + 0.01, z0 + s * 0.4, 0, 0, 0, 1, 1, 1.3); // ağız ucu: yuvarlak kum burnu
    for (let z = z0 + s * 3; Math.abs(z) < L / 2 - 2; z += s * rand(1.4, 2.6)) for (let j = 0, m = 2 + ((Math.random() * 4) | 0); j < m; j++) {
      const h = rand(1.2, 2.6), x = rand(2, 8.5);
      k.add(new THREE.ConeGeometry(0.07, h, 3), vert((f, y) => mixHex(0x5c7a2c, 0xcbb965, (y - 0.8) / h)), x + 1.5, 0.75 + h / 2, z + rand(-0.6, 0.6), rand(-0.2, 0.2), rand(0, 6), rand(-0.25, 0.25));
    }
    for (let n = 0; n < 3; n++) k.add(new THREE.CylinderGeometry(0.16, 0.12, rand(2, 3.4), 5), 0x6e5a42, rand(1.5, 3), 0.92, z0 + s * rand(4, 20), Math.PI / 2, rand(0, 3), 0); // karaya vurmuş kütükler
  }
  k.add(new THREE.BoxGeometry(12, 0.9, IRMAK_MOUTH * 2, 4, 1, 4), 0x8a5a36, 8, 0.17, 0); // ağızda ırmak yatağı: kızıl kahve su (tepesi 0,62: dalga içinden geçmez)
  return k.build();
}
// sürüklenen saz demeti: kırık kamışlar ve yapraklar (ırmağın denize taşıdığı)
let driftG = null;
export function driftGeo() { return driftG ||= pureCall(driftGeo_, []); }
function driftGeo_() {
  const k = new Kit();
  for (let i = 0; i < 6; i++) k.add(new THREE.CylinderGeometry(0.05, 0.04, rand(1.2, 2), 4), pick([0xc9b860, 0xa89a4a, 0x8a7a3a]), rand(-0.3, 0.3), 0.04, rand(-0.3, 0.3), Math.PI / 2, rand(0, 3.1), 0);
  for (let i = 0; i < 3; i++) k.add(new THREE.ConeGeometry(0.12, 0.9, 3), 0x6a8a34, rand(-0.4, 0.4), 0.08, rand(-0.4, 0.4), Math.PI / 2, rand(0, 6), 0, 1, 1, 0.3);
  return k.build();
}

// ---------------- liman vinci (Samsun) ----------------
// Paraşüt kalıbı (main.js spawnParasail → spawnVinc, city.vinc): şeridin yanında duba üstünde kafes kuleli liman vinci; yatay bumu şeridin üstünden
// karşıya uzanır. Araba (trolley) bumun altında kayar, halatın ucunda konteyner sallanır. Konteyner martının altında (üstü CONT_Y): martı boyunu yalnız
// halat keser (engel, ince). Konteynerin üstünde oturan liman işçisi halatın boş yanına simit atar.
// Yerel x: 0 kule, +x dışa (karşı ağırlık), -x şeride doğru (bum ucu -VINC_JIB). Araba yüksekliği VINC_Y, kanca CONT_Y + CONT_HOOK
export const VINC_PX = 12, VINC_Y = 15.05, VINC_JIB = 21, CONT_Y = 3.0, CONT_HOOK = 1.2;
let vincG = null;
export function vincGeo() { return vincG ||= pureCall(vincGeo_, []); }
function vincGeo_() {
  const k = new Kit(), Y = VINC_Y + 0.35, YEL = 0xf2b21c, YEL2 = 0xd8941a, WHITE = 0xf4f1e8, GREY = 0x9a9a92, V = (x, y, z) => new THREE.Vector3(x, y, z);
  // duba: koyu mavi gövde, kırmızı su altı, beyaz bant; iç yanda lastik usturmaçalar; güvertede konteyner yığını
  k.add(new THREE.BoxGeometry(9, 1.7, 11, 1, 2, 1), (f, y) => (y < -0.1 ? 0x9a2a26 : 0x2a4a6a), 1.5, 0.2, 0)
    .add(new THREE.BoxGeometry(9.06, 0.18, 11.06), WHITE, 1.5, 0.9, 0)
    .add(new THREE.BoxGeometry(8.8, 0.1, 10.8), 0x6e7378, 1.5, 1.1, 0);
  for (let z = -4.2; z <= 4.2; z += 2.1) k.add(new THREE.TorusGeometry(0.42, 0.16, 5, 10), 0x1d1f24, -3.08, 0.5, z, 0, Math.PI / 2, 0);
  [[3.4, -3.2, 0x2f6fb4], [3.4, -3.2 + 3.5, 0xc8352e], [3.4, -3.2, 0xe08a1a, 1]].forEach(([x, z, c, up]) => k.add(new THREE.BoxGeometry(1.4, 1.3, 3.4, 1, 1, 12), f => (f % 4 < 2 ? c : mixHex(c, 0x000000, 0.18)), x, 1.8 + (up ? 1.3 : 0), z));
  // kafes kule: dört ayak, her yüzde çapraz kirişler
  const legs = [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]];
  for (const [x, z] of legs) k.add(new THREE.BoxGeometry(0.22, Y - 1.2, 0.22), YEL, x, 1.2 + (Y - 1.2) / 2, z);
  for (let y = 1.4; y < Y - 1.5; y += 2.3) for (let i = 0; i < 4; i++) {
    const [ax, az] = legs[i], [bx, bz] = legs[(i + 1) % 4];
    k.add(stick(V(ax, y, az), V(bx, y + 2.3, bz), 0.07, 4), YEL2).add(stick(V(bx, y, bz), V(ax, y + 2.3, az), 0.07, 4), YEL2);
  }
  k.add(new THREE.CylinderGeometry(1.5, 1.5, 0.5, 12), 0x3a3f48, 0, Y - 0.9, 0);                                  // döner tabla
  k.add(new THREE.BoxGeometry(2.0, 1.7, 2.0), WHITE, -1.7, Y - 1.3, 0).add(new THREE.BoxGeometry(0.06, 0.9, 1.7), 0x2c4660, -2.72, Y - 1.1, 0); // operatör kabini, camı şeride bakar
  // bum: üçgen kesitli kafes (iki alt kiriş, bir üst kiriş, zikzak çaprazlar); karşı bum ve beton ağırlık
  const x0 = -VINC_JIB, x1 = 6.2, H = 1.3;
  for (const z of [-0.55, 0.55]) k.add(new THREE.BoxGeometry(x1 - x0, 0.2, 0.2), YEL, (x0 + x1) / 2, Y, z);
  k.add(new THREE.BoxGeometry(x1 - x0, 0.2, 0.2), YEL, (x0 + x1) / 2, Y + H, 0);
  for (let x = x0; x < x1 - 0.5; x += 1.5) {
    for (const z of [-0.55, 0.55]) k.add(stick(V(x, Y, z), V(x + 0.75, Y + H, 0), 0.06, 4), YEL2).add(stick(V(x + 0.75, Y + H, 0), V(x + 1.5, Y, z), 0.06, 4), YEL2);
    k.add(new THREE.BoxGeometry(0.08, 0.08, 1.1), YEL2, x, Y, 0);
  }
  k.add(new THREE.BoxGeometry(2.2, 2.0, 2.2), GREY, 5.2, Y - 0.6, 0)                                              // karşı ağırlık
    .add(new THREE.BoxGeometry(1.0, 0.5, 1.4), 0xc8302c, x0 + 0.4, Y + H + 0.1, 0);                                // bum ucunda kırmızı uyarı
  // tepe direği ve askı halatları: bumu ortasından ve ucundan, karşı bumu ucundan taşır
  k.add(new THREE.BoxGeometry(0.5, 4.2, 0.5), YEL, 0, Y + H + 2.1, 0).add(new THREE.SphereGeometry(0.28, 8, 6), 0xff3a2a, 0, Y + H + 4.4, 0);
  for (const x of [x0 + 0.6, -10.5, 5.8]) k.add(stick(V(0, Y + H + 4.1, 0), V(x, Y + H, 0), 0.04, 4), 0x2a2f3a);
  return k.build();
}
// araba: bumun alt kirişlerinde tekerlekli kutu, altında makara (orijin halatın çıktığı yer)
let trolleyG = null;
export function trolleyGeo() {
  if (trolleyG) return trolleyG;
  const k = new Kit().add(new THREE.BoxGeometry(1.3, 0.45, 1.3), 0x3a3f48, 0, 0.3, 0).add(new THREE.BoxGeometry(1.34, 0.12, 1.34), 0xf2b21c, 0, 0.55, 0)
    .add(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 10), 0x22262e, 0, 0.0, 0, Math.PI / 2);
  for (const x of [-0.5, 0.5]) for (const z of [-0.55, 0.55]) k.add(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 8), 0x1d1f24, x, 0.62, z, Math.PI / 2);
  return (trolleyG = k.build());
}
// konteyner: oluklu yan duvarlar (yüz sırası açık-koyu), köşe dökümleri, kapı ucunda kilit çubukları; dört sapan halatı kancaya. Orijin kancada, konteyner altta
export const CONT_COLS = [0xc8352e, 0x2f6fb4, 0x2e8b57, 0xe08a1a];
const contC = [];
export function containerGeo(ci) {
  if (contC[ci]) return contC[ci];
  const c = CONT_COLS[ci], dk = mixHex(c, 0x000000, 0.2), top = -CONT_HOOK, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const k = new Kit().add(new THREE.BoxGeometry(1.4, 1.3, 3.4, 1, 1, 14), f => (f % 4 < 2 ? c : dk), 0, top - 0.65, 0)
    .add(new THREE.BoxGeometry(0.5, 0.42, 0.34), 0xf2b21c, 0, 0.18, 0);                                              // kanca bloğu
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    k.add(new THREE.BoxGeometry(0.2, 0.2, 0.2), 0x2a2d33, sx * 0.62, top - 0.08, sz * 1.62).add(new THREE.BoxGeometry(0.2, 0.2, 0.2), 0x2a2d33, sx * 0.62, top - 1.22, sz * 1.62);
    k.add(stick(V(0, -0.05, 0), V(sx * 0.6, top, sz * 1.55), 0.03, 3), 0x2a2f3a);
  }
  for (const x of [-0.35, 0.35]) k.add(new THREE.BoxGeometry(0.05, 1.2, 0.05), 0xd8d8d0, x, top - 0.65, 1.72);
  return (contC[ci] = k.build());
}
const DOCKER = { id: 'liman', kind: 'amca', shirt: 0xff7a1a, pants: 0x2f3b4c, skin: 0xd49b74, hair: 0, hat: 'kep', hatCol: 0xffc21a, must: 0x2e211a, pose: 'down' };
export const makeDocker = () => makePerson(true, DOCKER);

// ---------------- Truva Atı (Çanakkale) ----------------
// "Truva" filminin dev tahta atı: salın üstünde, yandan görünür (gövde yerel x boyunca, baş +x). Dört bacak şeritte engel (TRUVA_LEGS, yarıçap kutusu TRUVA_LEG_R,
// tepesi TRUVA_TOP), karın BRIDGE_Y'nin üstünde: martı bacakların arasından karnın altından geçer, kamera da altından geçer. raft=false: menüdeki taş kaide
export const TRUVA_LEGS = [[3.0, 1.3], [3.0, -1.3], [-3.0, 1.3], [-3.0, -1.3]], TRUVA_LEG_R = 0.62, TRUVA_TOP = 13;
const truvaCache = {};
export function truvaGeo(raft = true) {
  if (truvaCache[raft]) return truvaCache[raft];
  const k = new Kit(), WOOD = 0xa8743c, WOOD2 = 0x8e5f2e, DARK = 0x5c3b1c, belly = 12.6, base = raft ? 0.9 : 1.2, by = belly + 2.4;
  const bands = (f, y) => (Math.floor(y * 1.4) % 2 ? WOOD : WOOD2), staves = f => (f % 4 < 2 ? WOOD : WOOD2);
  for (const [lx, lz] of TRUVA_LEGS) {
    const h = belly + 0.6 - base;
    k.add(new THREE.CylinderGeometry(0.47, 0.52, h, 8), bands, lx, base + h / 2, lz)                                       // bacak: yatay tahta bantları
      .add(new THREE.BoxGeometry(1.1, 0.7, 1.1), DARK, lx, base + 0.35, lz)                                                // toynak
      .add(new THREE.CylinderGeometry(0.56, 0.56, 0.35, 8), DARK, lx, belly - 3.4, lz);                                    // demir kuşak (diz)
  }
  k.add(new THREE.CylinderGeometry(2.4, 2.4, 8.6, 10), staves, 0, by, 0, 0, 0, Math.PI / 2)                                // gövde fıçısı: boyuna tahtalar
    .add(new THREE.SphereGeometry(2.4, 10, 6), WOOD2, 4.3, by, 0, 0, 0, 0, 0.6, 1, 1)                                      // göğüs
    .add(new THREE.SphereGeometry(2.4, 10, 6), WOOD2, -4.3, by, 0, 0, 0, 0, 0.55, 1, 1)                                    // sağrı
    .add(new THREE.BoxGeometry(2.3, 7.2, 2.1), bands, 5.9, by + 4.6, 0, 0, 0, -0.5)                                        // boyun
    .add(new THREE.BoxGeometry(4.4, 2.2, 1.9), WOOD, 8.9, by + 8.0, 0, 0, 0, -0.42)                                       // baş
    .add(new THREE.BoxGeometry(1.7, 1.6, 1.75), WOOD2, 10.8, by + 6.95, 0, 0, 0, -0.42)                                    // burun
    .add(new THREE.BoxGeometry(0.6, 5.2, 0.5), DARK, -5.4, by - 1.4, 0, 0, 0, 0.3);                                        // kuyruk
  for (const x of [-2, 2]) k.add(new THREE.CylinderGeometry(2.47, 2.47, 0.32, 10), DARK, x, by, 0, 0, 0, Math.PI / 2);     // gövde kuşakları
  for (const s of [-1, 1]) {
    k.add(new THREE.ConeGeometry(0.35, 1.3, 4), WOOD2, 7.5, by + 9.5, s * 0.55, 0, 0, -0.2)                                // kulaklar
      .add(new THREE.SphereGeometry(0.3, 8, 6), 0x1a1410, 8.6, by + 8.25, s * 0.96)                                        // göz
      .add(new THREE.BoxGeometry(2.0, 1.4, 0.08), DARK, 0.4, by - 0.5, s * 2.33)                                           // gizli kapak (askerlerin çıktığı)
      .add(new THREE.BoxGeometry(2.2, 0.12, 0.1), WOOD2, 0.4, by + 0.25, s * 2.36);
  }
  for (let t = -3; t <= 3; t += 1.2) k.add(new THREE.BoxGeometry(0.5, 1.3, 0.35), DARK, 5.9 + 0.48 * t - 0.88 * 1.25, by + 4.6 + 0.88 * t + 0.48 * 1.25, 0, 0, 0, -0.5); // yele: boynun arka kenarı
  if (raft) {
    k.add(new THREE.BoxGeometry(10.6, 0.5, 6.2), WOOD2, 0, 0.65, 0);                                                       // sal güvertesi
    for (let z = -2.8; z <= 2.81; z += 0.8) k.add(new THREE.CylinderGeometry(0.42, 0.42, 10.8, 8), f => (f % 4 < 2 ? 0x8a5a2c : 0x7a4e26), 0, 0.2, z, 0, 0, Math.PI / 2); // altında kütükler
    for (const [x, z] of [[-3.9, 3.2], [3.9, 3.2], [-3.9, -3.2], [3.9, -3.2]]) {                                           // salda tahta tekerlekler (filmdeki gibi)
      k.add(new THREE.CylinderGeometry(1.1, 1.1, 0.35, 12), DARK, x, 1.5, z, Math.PI / 2).add(new THREE.CylinderGeometry(0.28, 0.28, 0.5, 8), WOOD, x, 1.5, z, Math.PI / 2);
    }
  } else k.add(new THREE.BoxGeometry(11, 1.2, 6.6), 0xcfc6b4, 0, 0.6, 0).add(new THREE.BoxGeometry(11.6, 0.3, 7.2), 0xb9b09c, 0, 0.15, 0); // Kordon'daki taş kaide
  return (truvaCache[raft] = k.build());
}
export const BOBBER = new Kit().add(new THREE.SphereGeometry(0.2, 8, 6), (f, y) => (y > 0 ? 0xe23a2e : 0xffffff)).add(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 4), 0xffffff, 0, 0.3, 0).build();

// ---------------- vapur ----------------
export const DECK = 2.6;
// camlı salon: güvertede iki katlı kapalı salon, ortasından boydan boya geçit (martı içinden uçar).
// Geçidin iki yanı engel; tavanı cam, içeriden de görünür. tx: geçidin x'i (-0.6, 0, 0.6), SALON_LEN boyunca.
export const SALON_LEN = 14, SALON_GAP = 2.6, SALON_TOP = DECK + 4.3;
export const glassMat = new THREE.MeshStandardMaterial({ color: 0xa8dcf0, transparent: true, opacity: 0.32, roughness: 0.08, metalness: 0.4, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
// forceSinglePass: şeffaf çift yüzlü malzemeyi three.js iki geçişte çizip her geçişte needsUpdate yapıyor (her kare shader yeniden seçimi)
const salonCache = new Map();
export function salonGeo(...a) { return pureCall(salonGeo_, a); }
function salonGeo_(tx, gap = SALON_GAP) { // gap: geçidin yarı genişliği
  const key = tx + ':' + gap;
  if (salonCache.has(key)) return salonCache.get(key);
  const k = new Kit(), gk = new Kit(), Lz = SALON_LEN;
  for (const [a, b] of [[-3.9, tx - gap], [tx + gap, 3.9]]) {
    const w = b - a, c = (a + b) / 2;
    k.add(new THREE.BoxGeometry(w, 0.8, Lz), 0xf3efe6, c, DECK + 0.4, 0);                 // alt duvar
    k.add(new THREE.BoxGeometry(w + 0.06, 0.22, Lz + 0.06), 0x2b4560, c, DECK + 2.05, 0); // katlar arası bant
    k.add(new THREE.BoxGeometry(w + 0.3, 0.2, Lz + 0.3), 0xf6f1e6, c, SALON_TOP - 0.1, 0); // çatı
    k.add(new THREE.BoxGeometry(w + 0.34, 0.09, Lz + 0.34), 0xc8352e, c, SALON_TOP - 0.24, 0); // kırmızı saçak şeridi
    for (let z = -Lz / 2; z <= Lz / 2 + 0.01; z += 2) for (const x of [a, b]) k.add(new THREE.BoxGeometry(0.1, SALON_TOP - DECK - 0.8, 0.1), 0xf3efe6, x, (DECK + 0.8 + SALON_TOP) / 2, z); // pencere dikmeleri
    gk.add(new THREE.BoxGeometry(w, 1.15, Lz), 0xffffff, c, DECK + 1.37, 0);                // 1. kat camı
    gk.add(new THREE.BoxGeometry(w, SALON_TOP - DECK - 2.4, Lz), 0xffffff, c, (DECK + 2.16 + SALON_TOP - 0.2) / 2, 0); // 2. kat camı
  }
  for (let z = -Lz / 2; z <= Lz / 2 + 0.01; z += 3.5) k.add(new THREE.BoxGeometry(gap * 2 + 0.2, 0.12, 0.14), 0xf3efe6, tx, SALON_TOP - 0.1, z); // geçidin tavan kirişleri
  gk.add(new THREE.BoxGeometry(gap * 2, 0.05, Lz), 0xffffff, tx, SALON_TOP - 0.15, 0); // cam tavan
  const out = { solid: k.build(), glass: gk.build() };
  salonCache.set(key, out);
  return out;
}
// Vapur çeşitleri. Genişlik hep ±4: şerit = gövde, martı küpeşte içinde kalır (main.js EDGE). Boy, pruva/kıç, bantlar, pencere sırası, köşk ve baca değişir.
// Baş -z'de (vapur da martı da -z'ye gider); her tip gövdenin uçlarını aynı yerde bitirir: baş -L/2-1.2, kıç L/2+1.5.
const FERRY_STYLE = {
  hat: { bottom: [0.95, 0x1b2738], stripe: 0xc8352e },    // klasik hat vapuru: sivri yuvarlak kıç, tek pencere bandı
  motor: { bottom: [0.95, 0x22262e], stripe: 0x2f6fb4 },  // kısa motor: küt baş, ayna kıç, lomboz pencereler, mavi bant
  buyuk: { bottom: [0.7, 0x1b2738], stripe: 0xc8352e },   // büyük vapur: iki sıra pencere, altın yaldız şerit, köprü kanatları, filikalar
  // İtalya: lacivert altlı feribot, gövdede yeşil-beyaz-kırmızı şerit; beyaz-mavi deniz otobüsü (aliscafo)
  it_trag: { base: 'hat', bottom: [0.95, 0x16264a], body: 0x2a62b0, stripe: 0x1d5fae, tri: true, win: 0xf4f1ea },
  it_ali: { base: 'motor', bottom: [0.95, 0x1d5fae], stripe: 0xd8352e, win: 0x1e2a3a },
  // Mısır: turkuaz altlı krem Nil vapuru, altın şerit; sarı-lacivert nehir otobüsü
  br_hat: { base: 'hat', bottom: [0.95, 0x1f8a4a], body: 0xfbf6ea, stripe: 0xffc928, stripeH: 0.42, win: 0x24405a },
  br_barca: { base: 'motor', bottom: [0.95, 0x18a8a8], stripe: 0xffc928, win: 0x1e2a3a },
  us_hat: { base: 'hat', bottom: [0.95, 0x2a3a5a], body: 0xff8a2a, stripe: 0xfbf6ea, stripeH: 0.42, win: 0x24303c },
  us_tur: { base: 'motor', bottom: [0.95, 0x2a66d0], stripe: 0xe2453a, win: 0x1e2a3a },
  fr_hat: { base: 'hat', bottom: [0.95, 0x2a3f80], body: 0xfbf6ea, stripe: 0x2a4fa0, stripeH: 0.42, win: 0x24303c },
  fr_bot: { base: 'motor', bottom: [0.95, 0x2f7a4a], stripe: 0xe2453a, win: 0x1e2a3a },
  gb_hat: { base: 'hat', bottom: [0.95, 0x24468a], body: 0xfbf6ea, stripe: 0xd8303a, stripeH: 0.42, win: 0x24303c },
  gb_bot: { base: 'motor', bottom: [0.95, 0xd8303a], stripe: 0xfbf6ea, win: 0x1e2a3a },
  es_hat: { base: 'hat', bottom: [0.95, 0xe0362e], body: 0xfdf6e8, stripe: 0xffc42e, stripeH: 0.42, win: 0x24303c },
  es_bot: { base: 'motor', bottom: [0.95, 0x2a8ad0], stripe: 0xffc42e, win: 0x1e2a3a },
  de_hat: { base: 'hat', bottom: [0.95, 0x1f6a58], body: 0xfdf6e8, stripe: 0xd8303a, stripeH: 0.42, win: 0x24303c },
  de_bot: { base: 'motor', bottom: [0.95, 0xd8303a], stripe: 0xfdf6e8, win: 0x1e2a3a },
  eg_hat: { base: 'hat', bottom: [0.95, 0x12686a], body: 0xf6ead0, stripe: 0xd8a028, stripeH: 0.42, win: 0x2a3a44 },
  eg_bus: { base: 'motor', bottom: [0.95, 0x1c3f8a], stripe: 0xf2b824, win: 0x1e2a3a },
  // Japonya: kırmızı altlı büyük feribot, mavi şerit; lacivert altlı kıyı feribotu, kırmızı şerit
  jp_big: { base: 'buyuk', bottom: [0.7, 0xa8302a], body: 0xf6f6f2, stripe: 0x3a9ad8, stripeH: 0.42, gold: 0xf4f1ea },
  jp_hat: { base: 'hat', bottom: [0.95, 0x24408a], body: 0xeef2f6, stripe: 0x2a5fbf, stripeH: 0.42, win: 0x1e2a3a },
};
const ferryCache = new Map();
export function ferryGeo(...a) { return pureCall(ferryGeo_, a); }
function ferryGeo_(L, type = 'hat') {
  const key = type + L;
  if (ferryCache.has(key)) return ferryCache.get(key);
  const k = new Kit(), S = FERRY_STYLE[type], base = S.base || type, WINC = S.win || 0x2b4560;
  const sh = new THREE.Shape();
  if (base === 'motor') {
    sh.moveTo(-4, -L / 2 + 2); sh.quadraticCurveTo(-4, -L / 2 - 0.6, -2.2, -L / 2 - 1.2); sh.lineTo(2.2, -L / 2 - 1.2); sh.quadraticCurveTo(4, -L / 2 - 0.6, 4, -L / 2 + 2);
    sh.lineTo(4, L / 2 - 1.5); sh.quadraticCurveTo(4, L / 2 + 1.5, 2.6, L / 2 + 1.5); sh.lineTo(-2.6, L / 2 + 1.5); sh.quadraticCurveTo(-4, L / 2 + 1.5, -4, L / 2 - 1.5); sh.closePath();
  } else {
    sh.moveTo(-4, -L / 2 + 3); sh.quadraticCurveTo(-4, -L / 2, -1.5, -L / 2 - 1.2); sh.lineTo(1.5, -L / 2 - 1.2); sh.quadraticCurveTo(4, -L / 2, 4, -L / 2 + 3);
    sh.lineTo(4, L / 2 - 7); sh.quadraticCurveTo(3.4, L / 2 - 1, 0, L / 2 + 1.5); sh.quadraticCurveTo(-3.4, L / 2 - 1, -4, L / 2 - 7); sh.closePath();
  }
  // gövde katmanları: altı koyu, ortası beyaz, üstte renkli şerit (her biri ayrı kalıp → renk şeritleri düz)
  const layer = (y0, h, col, grow = 1) => {
    const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 6 });
    g.rotateX(-Math.PI / 2);
    k.add(g, col, 0, y0, 0, 0, 0, 0, grow, 1, 1 + (grow - 1) * 0.3);
  };
  const [bh, bc] = S.bottom;
  layer(0, bh, bc);
  layer(bh, DECK - bh, S.body || 0xf3efe6);
  if (S.tri) { layer(1.98, 0.1, 0x2a8a4a, 1.012); layer(2.08, 0.09, 0xf8f6f0, 1.012); layer(2.17, 0.1, 0xd8352e, 1.012); } // İtalyan şeridi
  else layer(2.27 - (S.stripeH || 0.22), S.stripeH || 0.22, S.stripe, 1.012);
  if (base === 'buyuk') layer(1.93, 0.07, S.gold || 0xd9b24a, 1.008);
  // pencereler: bant + dikmeler; motorda tek tek lomboz
  if (base === 'motor') {
    for (let z = -L / 2 + 6; z < L / 2 - 4; z += 1.9) for (const s of [-1, 1]) {
      k.add(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 10), 0xf3efe6, s * 4.01, 1.55, z, 0, 0, Math.PI / 2);
      k.add(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 10), WINC, s * 4.02, 1.55, z, 0, 0, Math.PI / 2);
    }
  } else {
    for (const y of base === 'buyuk' ? [1.07, 1.62] : [1.5]) {
      const h = base === 'buyuk' ? 0.36 : 0.5;
      k.add(new THREE.BoxGeometry(8.04, h, L - 16), WINC, 0, y, 1.5);
      for (let z = -L / 2 + 9; z < L / 2 - 8; z += 1.6) for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.02, h, 0.16), 0xf3efe6, s * 4.03, y, z);
    }
  }
  // güverte, korkuluk
  k.add(new THREE.BoxGeometry(7.6, 0.06, L - 7), 0xa8774a, 0, DECK + 0.02, 0.8);
  for (let z = -L / 2 + 5; z < L / 2 - 5; z += 1.2) k.add(new THREE.BoxGeometry(7.65, 0.04, 0.06), 0x94673e, 0, DECK + 0.055, z);
  for (const s of [-1, 1]) {
    k.add(new THREE.BoxGeometry(0.07, 0.07, L - 9), 0xf3efe6, s * 3.85, DECK + 0.75, 1.2);
    for (let z = -L / 2 + 5; z < L / 2 - 4; z += 2.2) k.add(new THREE.BoxGeometry(0.05, 0.75, 0.05), 0xf3efe6, s * 3.85, DECK + 0.38, z);
    // can simitleri korkuluğun dışına asılı, üstü hafif dışa yatık: üstten bakan kameradan da seçilir. Dört turuncu, dört beyaz dilim.
    for (let z = -L / 2 + 8; z <= L / 2 - 7; z += 8.5) k.add(new THREE.TorusGeometry(0.56, 0.16, 6, 16), (f) => ((Math.floor(f / 2) % 16) >> 2) % 2 ? 0xffffff : 0xf07b22, s * 4.02, DECK + 0.5, z, -Math.PI / 2, s * (Math.PI / 2 - 0.7), 0);
  }
  // kaptan köşkü (uçuş yüksekliğinin altında)
  if (base === 'motor') {
    const bz = -L / 2 + 5;
    k.add(new THREE.BoxGeometry(3.2, 1.3, 2.6), 0xf3efe6, 0, DECK + 0.65, bz);
    k.add(new THREE.BoxGeometry(3.24, 0.45, 2.64), 0x2b4560, 0, DECK + 0.95, bz);
    k.add(new THREE.BoxGeometry(3.5, 0.12, 2.9), S.stripe, 0, DECK + 1.36, bz);
    for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 8), 0xf3efe6, s * 3.2, DECK + 0.32, -L / 2 + 8.5, Math.PI / 2); // can salı kapları
  } else {
    const bz = -L / 2 + 6;
    k.add(new THREE.BoxGeometry(3.8, 1.5, 3.2), 0xf3efe6, 0, DECK + 0.75, bz);
    k.add(new THREE.BoxGeometry(3.84, 0.5, 3.24), 0x2b4560, 0, DECK + 1.05, bz);
    k.add(new THREE.BoxGeometry(4.2, 0.12, 3.6), S.stripe, 0, DECK + 1.56, bz);
    if (base === 'buyuk') {
      k.add(new THREE.BoxGeometry(8.4, 0.1, 1.1), 0xf3efe6, 0, DECK + 1.5, bz + 0.6); // köprü kanatları
      for (const s of [-1, 1]) {
        k.add(new THREE.BoxGeometry(0.06, 0.5, 1.1), 0xf3efe6, s * 4.15, DECK + 1.75, bz + 0.6);
        for (const z of [-L / 2 + 16, L / 2 - 14]) { // küpeştenin dışında asılı turuncu filikalar
          k.add(new THREE.BoxGeometry(0.9, 0.5, 3.6), (f, y) => (y > DECK + 1.05 ? 0xf3efe6 : 0xf07b22), s * 4.55, DECK + 0.85, z);
          for (const dz of [-1.4, 1.4]) k.add(new THREE.BoxGeometry(0.08, 1.4, 0.08), 0x8a8f99, s * 4.15, DECK + 1.0, z + dz, 0, 0, s * 0.35);
        }
      }
    }
  }
  const geo = k.build();
  ferryCache.set(key, geo);
  return geo;
}
// baca bantları gövdenin dışında: gövde yukarı daraldığı için bant ondan ince olursa içine girip çıkar, uzaktan siyah çizgi titrer
export function chimneyGeo() {
  return new Kit()
    .add(new THREE.CylinderGeometry(0.85, 1, 4.6, 14), 0xf3efe6, 0, 2.3, 0)
    .add(new THREE.CylinderGeometry(0.905, 0.92, 0.5, 14), 0xc8352e, 0, 3.4, 0)
    .add(new THREE.CylinderGeometry(0.885, 0.905, 0.8, 14), 0x16171c, 0, 4.25, 0)
    .add(new THREE.CylinderGeometry(0.7, 0.7, 0.1, 14), 0x050507, 0, 4.66, 0)
    .build();
}
export const CHIMNEY = chimneyGeo();
// tip tanımları: chim kalıbı ile çarpma kutusu (hw, hd, top) birebir eşleşir; salon: camlı salon gelebilir mi
export const FERRY_TYPES = [
  { id: 'hat', w: 0.55, lengths: [44, 49, 54, 58], chim: CHIMNEY, hw: 0.95, hd: 0.95, top: 4.7, salon: true },
  { id: 'motor', w: 0.25, lengths: [34, 38], hw: 0.75, hd: 1.15, top: 3.6, salon: false,
    chim: new Kit() // kısa, oval, kıça yatık baca
      .add(new THREE.CylinderGeometry(0.6, 0.7, 3.0, 12), 0xf3efe6, 0, 1.5, 0, 0.15, 0, 0, 1, 1, 1.3)
      .add(new THREE.CylinderGeometry(0.635, 0.65, 0.45, 12), 0x2f6fb4, 0, 2.55, 0.2, 0.15, 0, 0, 1, 1, 1.3)
      .add(new THREE.CylinderGeometry(0.61, 0.625, 0.5, 12), 0x16171c, 0, 3.15, 0.27, 0.15, 0, 0, 1, 1, 1.3).build() },
  { id: 'buyuk', w: 0.2, lengths: [60, 64], hw: 1.12, hd: 1.12, top: 5.1, salon: true,
    chim: new Kit() // geniş baca: lacivert bant, altın yaldız, siyah ağız
      .add(new THREE.CylinderGeometry(1.0, 1.12, 5.0, 16), 0xf3efe6, 0, 2.5, 0)
      .add(new THREE.CylinderGeometry(1.055, 1.07, 0.6, 16), 0x1d3c78, 0, 3.55, 0)
      .add(new THREE.CylinderGeometry(1.075, 1.075, 0.12, 16), 0xd9b24a, 0, 3.95, 0)
      .add(new THREE.CylinderGeometry(1.03, 1.05, 0.9, 16), 0x16171c, 0, 4.6, 0)
      .add(new THREE.CylinderGeometry(0.82, 0.82, 0.1, 16), 0x050507, 0, 5.06, 0).build() },
];
// ülkeye göre vapur takımı: gövde ve baca başka, çarpma kutuları (hw, hd, top) Türkiye'deki eşinin aynısı → oynanış değişmez
const chimKit = (body, band, band2) => new Kit()
  .add(new THREE.CylinderGeometry(0.85, 1, 4.6, 14), body, 0, 2.3, 0)
  .add(new THREE.CylinderGeometry(0.905, 0.92, 0.5, 14), band, 0, 3.4, 0)
  .add(new THREE.CylinderGeometry(0.9, 0.915, 0.16, 14), band2, 0, 3.05, 0)
  .add(new THREE.CylinderGeometry(0.885, 0.905, 0.8, 14), 0x16171c, 0, 4.25, 0)
  .add(new THREE.CylinderGeometry(0.7, 0.7, 0.1, 14), 0x050507, 0, 4.66, 0).build();
const IT_FERRIES = [
  { id: 'it_trag', base: 'hat', w: 0.65, lengths: [44, 49, 54, 58], chim: chimKit(0xf2c83a, 0x1d3c78, 0x1d3c78), hw: 0.95, hd: 0.95, top: 4.7, salon: true },
  { id: 'it_ali', base: 'motor', w: 0.35, lengths: [34, 38], hw: 0.75, hd: 1.15, top: 3.6, salon: false,
    chim: new Kit() // deniz otobüsünde baca yok: radar direği (aynı kutu)
      .add(new THREE.BoxGeometry(1.3, 1.6, 2.0), 0xf3efe6, 0, 0.8, 0).add(new THREE.BoxGeometry(1.34, 0.4, 2.04), 0x1d5fae, 0, 1.3, 0)
      .add(new THREE.CylinderGeometry(0.12, 0.16, 1.8, 6), 0xd8d8d8, 0, 2.5, 0).add(new THREE.BoxGeometry(1.4, 0.12, 0.3), 0x2a2c30, 0, 3.4, 0, 0, 0.6, 0).build() },
];
const JP_FERRIES = [
  { id: 'jp_big', base: 'buyuk', w: 0.45, lengths: [60, 64], hw: 1.12, hd: 1.12, top: 5.1, salon: true,
    chim: new Kit() // beyaz geniş baca, mavi bant, ortada kırmızı daire
      .add(new THREE.CylinderGeometry(1.0, 1.12, 5.0, 16), 0xf4f1ea, 0, 2.5, 0)
      .add(new THREE.CylinderGeometry(1.055, 1.07, 0.7, 16), 0x2a5fbf, 0, 3.7, 0)
      .add(new THREE.CylinderGeometry(0.5, 0.5, 2.3, 14), 0xd8352e, 0, 2.6, 0, 0, 0, Math.PI / 2, 1, 1, 1)
      .add(new THREE.CylinderGeometry(1.03, 1.05, 0.6, 16), 0x16171c, 0, 4.7, 0)
      .add(new THREE.CylinderGeometry(0.82, 0.82, 0.1, 16), 0x050507, 0, 5.06, 0).build() },
  { id: 'jp_hat', base: 'hat', w: 0.55, lengths: [44, 49, 54, 58], chim: chimKit(0xf4f1ea, 0x24408a, 0xd8352e), hw: 0.95, hd: 0.95, top: 4.7, salon: true },
];
const EG_FERRIES = [
  { id: 'eg_hat', base: 'hat', w: 0.65, lengths: [44, 49, 54, 58], chim: chimKit(0xf2e0b0, 0x12686a, 0xc8442e), hw: 0.95, hd: 0.95, top: 4.7, salon: true },
  { id: 'eg_bus', base: 'motor', w: 0.35, lengths: [34, 38], hw: 0.75, hd: 1.15, top: 3.6, salon: false,
    chim: new Kit() // nehir otobüsü: baca yerine sarı kaptan köşkü ve korna (aynı kutu)
      .add(new THREE.BoxGeometry(1.3, 1.7, 2.0), 0xf2b824, 0, 0.85, 0).add(new THREE.BoxGeometry(1.34, 0.55, 2.04), 0x24303c, 0, 1.2, 0).add(new THREE.BoxGeometry(1.5, 0.16, 2.2), 0xf6f2ea, 0, 1.78, 0)
      .add(new THREE.CylinderGeometry(0.1, 0.14, 1.5, 6), 0xd8d8d8, 0, 2.6, 0).add(new THREE.SphereGeometry(0.26, 8, 6), 0xe8443a, 0, 3.4, 0).build() },
];
const BR_FERRIES = [
  { id: 'br_hat', base: 'hat', w: 0.6, lengths: [44, 49, 54, 58], chim: chimKit(0xffc928, 0x1f8a4a, 0x2a5cd0), hw: 0.95, hd: 0.95, top: 4.7, salon: true },
  { id: 'br_barca', base: 'motor', w: 0.4, lengths: [34, 38], hw: 0.75, hd: 1.15, top: 3.6, salon: false,
    chim: new Kit() // körfez teknesi: baca yerine turkuaz köşk, üstünde sarı şemsiye direği (aynı kutu)
      .add(new THREE.BoxGeometry(1.3, 1.7, 2.0), 0x18a8a8, 0, 0.85, 0).add(new THREE.BoxGeometry(1.34, 0.55, 2.04), 0x24303c, 0, 1.2, 0).add(new THREE.BoxGeometry(1.5, 0.16, 2.2), 0xfbf6ea, 0, 1.78, 0)
      .add(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 6), 0xf4f4f4, 0, 2.6, 0).add(new THREE.ConeGeometry(0.7, 0.4, 10), 0xffc928, 0, 3.4, 0).build() },
];
const US_FERRIES = [
  { id: 'us_hat', base: 'hat', w: 0.6, lengths: [44, 49, 54, 58], chim: chimKit(0xff8a2a, 0x24303c, 0xfbf6ea), hw: 0.95, hd: 0.95, top: 4.7, salon: true },
  { id: 'us_tur', base: 'motor', w: 0.4, lengths: [34, 38], hw: 0.75, hd: 1.15, top: 3.6, salon: false,
    chim: new Kit() // gezi teknesi: baca yerine mavi köşk, üstünde beyaz yıldızlı top (aynı kutu)
      .add(new THREE.BoxGeometry(1.3, 1.7, 2.0), 0x2a66d0, 0, 0.85, 0).add(new THREE.BoxGeometry(1.34, 0.55, 2.04), 0x24303c, 0, 1.2, 0).add(new THREE.BoxGeometry(1.5, 0.16, 2.2), 0xfbf6ea, 0, 1.78, 0)
      .add(new THREE.CylinderGeometry(0.07, 0.07, 1.2, 6), 0xf4f4f4, 0, 2.4, 0).add(new THREE.SphereGeometry(0.45, 10, 8), 0xe2453a, 0, 3.1, 0).add(new THREE.TorusGeometry(0.46, 0.08, 6, 16), 0xfbf6ea, 0, 3.1, 0, Math.PI / 2).build() },
];
const FR_FERRIES = [
  { id: 'fr_hat', base: 'hat', w: 0.6, lengths: [44, 49, 54, 58], chim: chimKit(0x2a4fa0, 0xe2453a, 0xfbf6ea), hw: 0.95, hd: 0.95, top: 4.7, salon: true },
  { id: 'fr_bot', base: 'motor', w: 0.4, lengths: [34, 38], hw: 0.75, hd: 1.15, top: 3.6, salon: false,
    chim: new Kit() // gezi teknesi: baca yerine kafe köşkü, çizgili tente ve küçük demir kule (aynı kutu)
      .add(new THREE.BoxGeometry(1.3, 1.5, 2.0), 0xf2e4c8, 0, 0.75, 0).add(new THREE.BoxGeometry(1.34, 0.55, 2.04), 0x24303c, 0, 1.0, 0).add(new THREE.BoxGeometry(0.5, 0.2, 2.3), 0xe2453a, -0.5, 1.6, 0).add(new THREE.BoxGeometry(0.5, 0.2, 2.3), 0xfbf6ea, 0, 1.6, 0).add(new THREE.BoxGeometry(0.5, 0.2, 2.3), 0x2a4fa0, 0.5, 1.6, 0)
      .add(new THREE.ConeGeometry(0.42, 0.9, 4), 0x8a6a50, 0, 2.1, 0, 0, Math.PI / 4).add(new THREE.ConeGeometry(0.2, 1.3, 4), 0x8a6a50, 0, 2.9, 0, 0, Math.PI / 4).build() },
];
const GB_FERRIES = [
  { id: 'gb_hat', base: 'hat', w: 0.6, lengths: [44, 49, 54, 58], chim: chimKit(0xd8303a, 0x24468a, 0xfbf6ea), hw: 0.95, hd: 0.95, top: 4.7, salon: true },
  { id: 'gb_bot', base: 'motor', w: 0.4, lengths: [34, 38], hw: 0.75, hd: 1.15, top: 3.6, salon: false,
    chim: new Kit() // gezi teknesi: baca yerine iki katlı kırmızı otobüs köşkü (aynı kutu)
      .add(new THREE.BoxGeometry(1.3, 2.5, 2.1), 0xd8303a, 0, 1.35, 0).add(new THREE.BoxGeometry(1.34, 0.5, 1.9), 0x2a3a50, 0, 1.0, 0).add(new THREE.BoxGeometry(1.34, 0.5, 1.9), 0x2a3a50, 0, 2.05, 0).add(new THREE.BoxGeometry(1.34, 0.12, 2.12), 0xfbf6ea, 0, 1.5, 0).add(new THREE.BoxGeometry(1.2, 0.14, 2.0), 0xfbf6ea, 0, 2.66, 0)
      .add(new THREE.CylinderGeometry(0.2, 0.2, 0.9, 8), 0x24303c, 0, 3.1, 0.4).build() },
];
const ES_FERRIES = [
  { id: 'es_hat', base: 'hat', w: 0.6, lengths: [44, 49, 54, 58], chim: chimKit(0xe0362e, 0xffc42e, 0xfdf6e8), hw: 0.95, hd: 0.95, top: 4.7, salon: true },
  { id: 'es_bot', base: 'motor', w: 0.4, lengths: [34, 38], hw: 0.75, hd: 1.15, top: 3.6, salon: false,
    chim: new Kit() // gezi teknesi: baca yerine kremalı çatılı mozaik köşk (aynı kutu)
      .add(new THREE.BoxGeometry(1.2, 1.5, 2.0), 0xf0d4b0, 0, 0.75, 0).add(new THREE.BoxGeometry(1.24, 0.5, 1.6), 0x4a90b8, 0, 1.0, 0).add(new THREE.SphereGeometry(0.85, 12, 8), 0xf0704a, 0, 1.6, 0, 0, 0, 0, 0.8, 0.8, 1.2).add(new THREE.CylinderGeometry(0.2, 0.34, 1.1, 8), 0xfdf6e8, 0, 2.6, 0).add(new THREE.SphereGeometry(0.28, 8, 6), 0x2a8ad0, 0, 3.3, 0).build() },
];
const DE_FERRIES = [
  { id: 'de_hat', base: 'hat', w: 0.6, lengths: [44, 49, 54, 58], chim: chimKit(0x1f6a58, 0xd8303a, 0xfdf6e8), hw: 0.95, hd: 0.95, top: 4.7, salon: true },
  { id: 'de_bot', base: 'motor', w: 0.4, lengths: [34, 38], hw: 0.75, hd: 1.15, top: 3.6, salon: false,
    chim: new Kit() // liman teknesi: baca yerine karlı çatılı küçük ahşap ev (aynı kutu)
      .add(new THREE.BoxGeometry(1.2, 1.7, 2.0), 0xf8ecd4, 0, 0.85, 0).add(new THREE.BoxGeometry(1.24, 0.16, 2.04), 0x5a3a28, 0, 1.0, 0).add(new THREE.BoxGeometry(1.24, 0.6, 0.5), 0xffe08a, 0, 0.5, 0.4).add(new THREE.BoxGeometry(1.1, 0.16, 2.3), 0xb8503c, 0.36, 2.1, 0, 0, 0, -0.8).add(new THREE.BoxGeometry(1.1, 0.16, 2.3), 0xb8503c, -0.36, 2.1, 0, 0, 0, 0.8).add(new THREE.BoxGeometry(0.9, 0.12, 2.2), 0xf4f8ff, 0.4, 2.24, 0, 0, 0, -0.8).add(new THREE.BoxGeometry(0.9, 0.12, 2.2), 0xf4f8ff, -0.4, 2.24, 0, 0, 0, 0.8).add(new THREE.BoxGeometry(0.4, 1.2, 0.4), 0x9a5a48, 0.2, 2.8, 0.5).build() },
];
const FERRY_SETS = { de: DE_FERRIES, es: ES_FERRIES, gb: GB_FERRIES, fr: FR_FERRIES, us: US_FERRIES, it: IT_FERRIES, jp: JP_FERRIES, eg: EG_FERRIES, br: BR_FERRIES };
export const ferryTypesFor = (country) => FERRY_SETS[country] || FERRY_TYPES;
export function pickFerryType(country) { const ts = ferryTypesFor(country); let r = Math.random(); for (const t of ts) if ((r -= t.w) < 0) return t; return ts[0]; }
export const MAST = new Kit().add(new THREE.CylinderGeometry(0.1, 0.14, 6.8, 6), 0xf3efe6, 0, 3.4, 0).add(new THREE.SphereGeometry(0.16, 6, 4), 0xffd34d, 0, 6.85, 0).build();
const flagTex = canvasTex(96, 64, (g, w, h) => {
  g.fillStyle = '#e30a17'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(36, 32, 16, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e30a17'; g.beginPath(); g.arc(40, 32, 13, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.save(); g.translate(58, 32); g.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 3.4 : 8, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.fill(); g.restore();
});
export const flagMat = new THREE.MeshBasicMaterial({ map: flagTex, side: THREE.DoubleSide }); batchMat(flagMat);
export const FLAG = new THREE.PlaneGeometry(1.5, 1, 6, 1);

// ---------------- uçurtma ----------------
// renkler turkuaz denize karışmasın: doygun, açık/koyu karşıt çiftler; takım renkleri azınlıkta (sarı-kırmızı sekizde bir, sarı-lacivert ve bordo-mavi yok) (eski turkuaz-krem uçurtma suda kayboluyordu)
const KITE_COLS = [[0x1a1a22, 0xffffff], [0x12a150, 0xffffff], [0xff3d8b, 0xffffff], [0x7b2cbf, 0xff9a2e], [0xe8322e, 0xffffff], [0xff7a00, 0x3a1f5c], [0x7b2cbf, 0xffe14d], [0xf0222e, 0xffd21a]];
const kiteCache = [];
const KITE_BOW = new THREE.PlaneGeometry(0.34, 0.16);
const KITE_LINE = new THREE.CylinderGeometry(0.03, 0.03, 7, 4);
const kiteLineMat = new THREE.MeshBasicMaterial({ color: 0x2a2630 }); // koyu ve kalın: yağmurda gri göğe karışmasın
function kiteAssets(...a) { return pureCall(kiteAssets_, a); }
function kiteAssets_(ci) {
  if (kiteCache[ci]) return kiteCache[ci];
  const [a, b] = KITE_COLS[ci];
  const k = new Kit();
  const half = (sign, col, o = 0, z = 0) => { // o: dışa taşma payı (koyu kenar çizgisi için büyütülmüş arka yarım)
    const s = new THREE.Shape(); s.moveTo(0, 1.05 + o); s.lineTo(sign * (0.75 + o), 0.2); s.lineTo(0, -1.2 - o * 1.3); s.closePath();
    k.add(new THREE.ShapeGeometry(s), col, 0, 0, z);
  };
  half(1, 0x16141c, 0.11, -0.03); half(-1, 0x16141c, 0.11, -0.03); // koyu kontur: uçurtma parlak suyun üstünde de kenarıyla seçilir
  half(1, a); half(-1, b);
  k.add(new THREE.BoxGeometry(0.05, 2.25, 0.05), 0x5a3b26, 0, -0.07, 0.02);
  k.add(new THREE.BoxGeometry(1.5, 0.05, 0.05), 0x5a3b26, 0, 0.2, 0.02);
  return (kiteCache[ci] = {
    geo: k.build(),
    mat: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), // ışıksız: güneş karşıdayken de yüz kararıp denize karışmaz, renk hep tam doygun
    bows: [a, b].map(c => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })),
  });
}
// kötü havada uçurtmanın kendisi de parlar (yalnız kenar LED'i yetmiyordu): main.js her kare 0 → 1 verir
export function setKiteGlow(v) { for (const c of kiteCache) if (c) c.mat.color.setScalar(1 + v * 0.3); }
export function makeKite() {
  const A = kiteAssets((Math.random() * KITE_COLS.length) | 0);
  const g = new THREE.Group();
  g.add(new THREE.Mesh(A.geo, A.mat));
  // kuyruk fiyonkları
  const tail = [];
  for (let i = 0; i < 5; i++) {
    const bow = new THREE.Mesh(KITE_BOW, A.bows[i % 2 ? 0 : 1]);
    bow.position.set(0, -1.4 - i * 0.42, 0); g.add(bow); tail.push(bow);
  }
  // ip: aşağıya, denize
  const line = new THREE.Mesh(KITE_LINE, kiteLineMat);
  line.position.set(0, -4.2, 1.4); line.rotation.x = 0.35; g.add(line);
  g.userData.tail = tail; g.userData.line = line; // ip her kare main.js'te uçurtmanın ucundan denizdeki sabit noktaya gerilir
  return g;
}

// ---------------- şamandıra ----------------
export const BUOY = new Kit()
  .add(new THREE.CylinderGeometry(0.5, 0.65, 1.1, 8), (f, y) => (y > 0.1 ? 0xf3efe6 : 0xe2463b), 0, 0.2, 0)
  .add(new THREE.ConeGeometry(0.3, 0.6, 8), 0xe2463b, 0, 1.05, 0)
  .add(new THREE.SphereGeometry(0.14, 6, 4), 0xffe07a, 0, 1.45, 0)
  .build();

// ---------------- viraj tabelası: şamandıranın üstünde kırmızı-beyaz ok levhası ----------------
const CHEV_POST = new Kit()
  .add(new THREE.CylinderGeometry(0.55, 0.7, 1, 8), (f, y) => (y > 0.1 ? 0xf3efe6 : 0xe2463b), 0, 0.2, 0)
  .add(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 6), 0xf3efe6, 0, 1.6, 0)
  .build();
const CHEV_BOARD = new THREE.PlaneGeometry(2.2, 1.3), CHEV_BOARD_L = CHEV_BOARD.clone(); // sola bakan ok: resim ters okunur (aynalı parça toplu çizilemez)
{ const uv = CHEV_BOARD_L.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }
const chevMat = new THREE.MeshBasicMaterial({
  side: THREE.DoubleSide,
  map: canvasTex(128, 76, (g) => {
    g.fillStyle = '#e2463b'; g.fillRect(0, 0, 128, 76);
    g.fillStyle = '#fff4e2';
    for (const x of [14, 60]) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x + 24, 8); g.lineTo(x + 50, 38); g.lineTo(x + 24, 68); g.lineTo(x, 68); g.lineTo(x + 26, 38); g.closePath(); g.fill(); }
  }),
});
batchMat(chevMat);
// dir: virajın yönü (+1 sağ); ok o yönü gösterir
export function makeChevron(dir) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(CHEV_POST, vcMat));
  const b = new THREE.Mesh(dir < 0 ? CHEV_BOARD_L : CHEV_BOARD, chevMat); b.position.y = 3.2; g.add(b);
  return g;
}

// ---------------- güçlendirmeler ----------------
export const POWER = {
  magnet: { name: 'Mıknatıs', color: '#e5484d', dur: 7 },
  shield: { name: 'Kalkan', color: '#3aa7ff', dur: 7 }, // 11'di: her yerde kalkanla dolaşılıyordu
  double: { name: '2x Puan', color: '#ffc23a', dur: 8 },
  tea: { name: 'Çay Molası', color: '#d4502c', dur: 5 }, // dünya ağır çekime girer
};
// HUD ve 3D baloncuk aynı ikonları kullanır
export const ICON_SVG = {
  magnet: '<svg viewBox="0 0 24 24"><path d="M6 3h4v8a2 2 0 0 0 4 0V3h4v8a6 6 0 0 1-12 0z" fill="currentColor"/><path d="M6 3h4v3H6zM14 3h4v3h-4z" fill="#fff"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z" fill="currentColor"/><path d="M12 5.2l5 1.9V11c0 3.4-2.1 6.5-5 7.8z" fill="#fff" opacity=".45"/></svg>',
  double: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/><text x="12" y="16.2" text-anchor="middle" font-size="11" font-weight="900" font-family="Arial,sans-serif" fill="#5a3500">2x</text></svg>',
  tea: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="21" rx="9" ry="2.2" fill="#fff" opacity=".85"/><path d="M7 3h10c0 3-2.2 5.2-2.2 8s2.6 4.6 2.6 7.2c0 1.6-2.4 2.3-5.4 2.3s-5.4-.7-5.4-2.3C6.6 15.6 9.2 14 9.2 11S7 6 7 3z" fill="#fff" opacity=".55"/><path d="M8.2 7.2h7.6c-.5 1.5-1.4 2.6-1.4 3.8 0 2.6 2.4 4.2 2.4 7 0 1-2 1.6-4.8 1.6S7.2 19 7.2 18c0-2.8 2.4-4.4 2.4-7 0-1.2-.9-2.3-1.4-3.8z" fill="currentColor"/><path d="M7 3h10" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>',
};
function iconTexture(kind) {
  const tex = canvasTex(128, 128, () => {});
  const img = new Image();
  img.onload = () => {
    const g = tex.image.getContext('2d');
    g.clearRect(0, 0, 128, 128);
    g.drawImage(img, 14, 14, 100, 100);
    tex.needsUpdate = true;
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ICON_SVG[kind].replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" style="color:${POWER[kind].color}" `).replaceAll('currentColor', POWER[kind].color));
  return tex;
}
const iconMats = {}, bubbleMats = {};
export function makePowerUp(kind) {
  const g = new THREE.Group();
  const col = new THREE.Color(POWER[kind].color);
  bubbleMats[kind] ||= new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, transparent: true, opacity: 0.32, roughness: 0.15, metalness: 0.1, flatShading: true, depthWrite: false });
  const bubble = new THREE.Mesh(GEO.bubble, bubbleMats[kind]);
  g.add(bubble);
  iconMats[kind] ||= new THREE.SpriteMaterial({ map: iconTexture(kind), depthWrite: false });
  const icon = new THREE.Sprite(iconMats[kind]); icon.scale.setScalar(1.15); g.add(icon);
  return g;
}
// yılbaşı hediyesi: kurdeleli kutu (uçuştaki simitlerden birinin yerine geçer), ortası y=0
let _gift = null;
export function giftBoxGeo() {
  if (_gift) return _gift;
  const k = new Kit(), RED = 0xe0302f, GOLD = 0xffd84a;
  k.add(new THREE.BoxGeometry(1.0, 0.8, 1.0), RED, 0, -0.1, 0).add(new THREE.BoxGeometry(1.12, 0.24, 1.12), 0xf04a44, 0, 0.36, 0);
  k.add(new THREE.BoxGeometry(0.24, 1.08, 1.16), GOLD, 0, -0.04, 0).add(new THREE.BoxGeometry(1.16, 1.08, 0.24), GOLD, 0, -0.04, 0);
  for (const s of [-1, 1]) k.add(new THREE.TorusGeometry(0.2, 0.075, 6, 14), GOLD, s * 0.2, 0.66, 0, 0, 0, s * 0.5, 1.15, 0.8, 1);
  k.add(new THREE.SphereGeometry(0.12, 8, 6), GOLD, 0, 0.56, 0);
  return (_gift = k.build());
}
// martının etrafındaki kalkan küresi
export function makeShieldOrb() {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 2), new THREE.MeshBasicMaterial({ color: 0x6cc4ff, transparent: true, opacity: 0.22, depthWrite: false, wireframe: false }));
  const w = new THREE.Mesh(new THREE.IcosahedronGeometry(1.72, 1), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.22, wireframe: true, depthWrite: false }));
  m.add(w);
  return m;
}

// ---------------- kostümler ----------------
// Simit cüzdanıyla alınır; yalnızca oyuncunun martısına takılır. Her biri tek Kit geometrisi,
// bir kez üretilir ve görünürlüğü açılıp kapanır (giyip çıkarınca yeni tampon açılmaz).
export const COSTUMES = [
  { id: 'fes', name: 'Fes', slot: 'head', price: 365 },
  { id: 'glasses', name: 'Güneş gözlüğü', slot: 'eyes', price: 735 },
  { id: 'scarf', name: 'Atkı', slot: 'neck', price: 1085 },
  { id: 'captain', name: 'Kaptan şapkası', slot: 'head', price: 1815 },
  { id: 'crown', name: 'Altın taç', slot: 'head', price: 4540 },
  { id: 'mustache', name: 'Bıyık', slot: 'face', price: 545 },
  { id: 'pink', name: 'Pembe tüy', slot: 'body', price: 1330 },
  { id: 'night', name: 'Gece martısı', slot: 'body', price: 2360 },
  { id: 'golden', name: 'Altın martı', slot: 'body', price: 9075 },
  { id: 'beanie', name: 'Bere', slot: 'head', price: 845 },
  { id: 'tray', name: 'Simitçi tablası', slot: 'head', price: 3630 },
  { id: 'hearts', name: 'Kalpli gözlük', slot: 'eyes', price: 1215 },
  { id: 'bowtie', name: 'Papyon', slot: 'neck', price: 910 },
  { id: 'nazar', name: 'Nazar boncuğu', slot: 'neck', price: 2175 },
  { id: 'mint', name: 'Nane martı', slot: 'body', price: 1995 },
  { id: 'sunset', name: 'Gün batımı', slot: 'body', price: 3630 },
  { id: 'ice', name: 'Buz martısı', slot: 'body', price: 4540 },
  // komik, kuşu kapatan büyük parçalar
  { id: 'pacifier', name: 'Bebek emziği', slot: 'face', price: 615 },
  { id: 'bigglasses', name: 'Kocaman gözlük', slot: 'eyes', price: 965 },
  { id: 'chef', name: 'Aşçı şapkası', slot: 'head', price: 1270 },
  { id: 'tophat', name: 'Dev silindir', slot: 'head', price: 1635 },
  { id: 'simitcrown', name: 'Simit tacı', slot: 'head', price: 2720 },
  { id: 'durum', name: 'Dürüm martı', slot: 'body', price: 3418 },
  { id: 'kurye', name: 'Kurye martı', slot: 'body', price: 2905 },
  { id: 'taksi', name: 'Taksi martı', slot: 'body', price: 2905 },
  // her biri başka bir mekaniği iyileştirir (arı, zıplayan balık, rekor, 2x puan)
  { id: 'ari', name: 'Arıcı şapkası', slot: 'head', price: 1090 },
  { id: 'snorkel', name: 'Dalgıç maskesi', slot: 'eyes', price: 1180 },
  { id: 'medal', name: 'Altın madalya', slot: 'neck', price: 1995 },
  { id: 'cini', name: 'Çini martı', slot: 'body', price: 3270 },
  // ülke kostümleri: Japonya, İtalya, Mısır, Brezilya
  { id: 'samuray', name: 'Samuray miğferi', slot: 'head', price: 3290 },
  { id: 'can', name: 'Şans kedisi çanı', slot: 'neck', price: 1540 },
  { id: 'gondol', name: 'Gondolcu şapkası', slot: 'head', price: 1725 },
  { id: 'maske', name: 'Venedik maskesi', slot: 'eyes', price: 2085 },
  { id: 'firavun', name: 'Firavun başlığı', slot: 'head', price: 3990 },
  { id: 'yaka', name: 'Altın yaka', slot: 'neck', price: 1905 },
  { id: 'tuytac', name: 'Karnaval tacı', slot: 'head', price: 3085 },
  { id: 'cicekk', name: 'Çiçek kolye', slot: 'neck', price: 1265 },
  { id: 'kovboy', name: 'Kovboy şapkası', slot: 'head', price: 2890 }, // Amerika
  { id: 'fular', name: 'Kırmızı fular', slot: 'neck', price: 1390 },
  { id: 'ressamb', name: 'Ressam beresi', slot: 'head', price: 2690 }, // Fransa
  { id: 'baget', name: 'Baget askısı', slot: 'neck', price: 1450 },
  { id: 'melon', name: 'Melon şapka', slot: 'head', price: 2790 }, // İngiltere
  { id: 'monokl', name: 'Altın monokl', slot: 'eyes', price: 1190 },
  { id: 'montera', name: 'Matador şapkası', slot: 'head', price: 2890 }, // İspanya
  { id: 'gul', name: 'Kırmızı gül', slot: 'neck', price: 1340 },
  { id: 'tirol', name: 'Tüylü avcı şapkası', slot: 'head', price: 2890 }, // Almanya
  { id: 'kalpk', name: 'Kurabiye kalp', slot: 'neck', price: 1390 },
  // Martı Yolu'ndan açılır (lv), satılmaz
  { id: 'fisher', name: 'Balıkçı şapkası', slot: 'head', price: 0, lv: 5 },
  { id: 'buoy', name: 'Can simidi', slot: 'neck', price: 0, lv: 15 },
  { id: 'pirate', name: 'Korsan şapkası', slot: 'head', price: 0, lv: 25 },
  // yalnız etkinlikte kazanılır (ev), satılmaz: main.js yılbaşı hediyeleri
  { id: 'noelbaba', name: 'Yılbaşı şapkası', slot: 'head', price: 0, ev: true },
];
// kalp: gözlük camı ve simge için (x-y düzleminde, ortası 0)
function heartGeo(r) {
  const s = new THREE.Shape();
  s.moveTo(0, -r); s.bezierCurveTo(r * 0.2, -r * 0.6, r * 1.1, -r * 0.2, r * 1.0, r * 0.35);
  s.bezierCurveTo(r * 0.9, r * 0.95, r * 0.2, r * 0.95, 0, r * 0.45);
  s.bezierCurveTo(-r * 0.2, r * 0.95, -r * 0.9, r * 0.95, -r * 1.0, r * 0.35);
  s.bezierCurveTo(-r * 1.1, -r * 0.2, -r * 0.2, -r * 0.6, 0, -r);
  return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false, curveSegments: 6 });
}
// baş merkezi (0, 0.2, −0.72), yarıçap 0.3; gaga −z yönünde
// gözlük camının merkezi ve açısı: kafa yüzeyine teğet (normal yatayda −z'den 0.9 rad dışa), merkezden 0.36 uzakta
const EYE_X = 0.27, EYE_Y = 0.31, EYE_Z = -0.93, EYE_RY = 0.9;
// kostümler abartılı: martının kendi ölçüsüne göre büyütülür (dönme noktası yuvasına göre: şapka kafa tepesi, gözlük göz hizası...)
const COS_GROW = { tirol: 1.45, kalpk: 1.45, melon: 1.38, monokl: 1.6, montera: 1.5, gul: 1.45, ressamb: 1.5, baget: 1.45, kovboy: 1.5, fular: 1.5, samuray: 1.45, can: 1.6, gondol: 1.55, maske: 1.6, firavun: 1.4, yaka: 1.4, tuytac: 1.45, cicekk: 1.4, fes: 1.95, captain: 1.75, crown: 1.95, beanie: 1.45, noelbaba: 1.5, tray: 1.45, chef: 1.65, tophat: 1.15, simitcrown: 1.4, glasses: 1.6, hearts: 1.8, bigglasses: 1.15, mustache: 1.85, pacifier: 1.35, scarf: 1.45, bowtie: 2.1, nazar: 1.8, fisher: 1.45, buoy: 1.25, pirate: 1.3, ari: 1.3, snorkel: 1.5, medal: 1.7,
  pink: 1.2, night: 1.2, golden: 1.2, sunset: 1.2, mint: 1.2, ice: 1.2, cini: 1.2 }; // tüy süsleri sırtın ortasından büyür
const COS_PIVOT = { head: [0, 0.5, -0.72], eyes: [0, 0.3, -0.95], face: [0, 0.13, -1.05], neck: [0, -0.05, -0.6], body: [0, 0.25, 0.4] };
function costumeGeo(id) {
  const c = COSTUMES.find(x => x.id === id), g = c.slot === 'body' ? featherGeo(id) : costumeGeo_(id), s = COS_GROW[id];
  if (g && s) { const [x, y, z] = COS_PIVOT[c.slot]; g.translate(-x, -y, -z); g.scale(s, s, s); g.translate(x, y, z); }
  return g;
}
// tüy kostümleri yalnız renk değil: arkadan (uçuş kamerasından) da okunsun diye sırtta ve kuyrukta kendine has süs
// gövde: yarıçap ~0.4 × 0.34 × 0.78 (z ileri −), sırtın tepesi y≈0.34; kuyruk z 0.7…1.33, y≈0.08
const backY = z => 0.33 * Math.sqrt(Math.max(0, 1 - (z / 0.8) ** 2));
function plumes(k, n, len, w, col, spread = 0.38, rx = 1.05, y = 0.16, z = 1.0) { // kuyruktan geriye-yukarı açılan uzun tüyler (yelpaze)
  for (let i = 0; i < n; i++) {
    const rz = (i - (n - 1) / 2) * spread, dx = -Math.sin(rz), dy = Math.cos(rz) * Math.cos(rx), dz = Math.cos(rz) * Math.sin(rx);
    k.add(new THREE.ConeGeometry(w, len, 5), typeof col === 'function' ? col(i) : col, dx * len / 2, y + dy * len / 2, z + dz * len / 2, rx, 0, rz, 1, 1, 0.35);
  }
}
function featherGeo(id) {
  const k = new Kit();
  if (id === 'pink') { // flamingo: kocaman pembe kuyruk yelpazesi, sırtta kabarık tüy öbeği
    plumes(k, 5, 0.95, 0.13, i => (i % 2 ? 0xff5f9e : 0xe2407f));
    for (let i = 0; i < 4; i++) k.add(new THREE.SphereGeometry(0.15, 7, 5), i % 2 ? 0xff9cc2 : 0xffb6d3, (i % 2 ? 0.12 : -0.12), backY(0.1 + i * 0.12) + 0.04, 0.1 + i * 0.12);
  } else if (id === 'night') { // gece: sırtta hilal ay, etrafında parlak yıldızlar
    k.add(new THREE.TorusGeometry(0.2, 0.06, 6, 14, Math.PI * 1.25), 0xffe07a, 0, 0.52, 0.15, 0, 0, 0.5);
    for (const [x, z, sz] of [[-0.28, -0.1, 0.07], [0.3, 0.05, 0.06], [-0.18, 0.5, 0.05], [0.22, 0.6, 0.07], [0, 0.95, 0.06]])
      k.add(new THREE.OctahedronGeometry(sz), 0xfff3b0, x, backY(z) + 0.12 + (z > 0.7 ? 0.1 : 0), z, 0, 0.6, 0, 1, 1.6, 1);
    plumes(k, 3, 0.7, 0.1, 0x14161c);
  } else if (id === 'golden') { // altın: altın sırt dikenleri, uzun altın kuyruk, pırıltı taşları
    for (let i = 0; i < 5; i++) { const z = -0.25 + i * 0.17; k.add(new THREE.ConeGeometry(0.08, 0.3 - i * 0.03, 5), i % 2 ? 0xffcb45 : 0xf2b22c, 0, backY(z) + 0.12, z, 0.35); }
    plumes(k, 5, 1.05, 0.12, i => (i % 2 ? 0xffd35a : 0xe0a53a), 0.32);
    for (const s of [-1, 1]) k.add(new THREE.OctahedronGeometry(0.07), 0xff4f6a, s * 0.24, backY(0.2) + 0.03, 0.2);
  } else if (id === 'sunset') { // gün batımı: turuncu-mor şeritli geniş kuyruk, sırtta güneş diski
    plumes(k, 7, 0.9, 0.11, i => [0x9b5fc0, 0xff7a45, 0xffb347, 0xffd34d, 0xffb347, 0xff7a45, 0x9b5fc0][i], 0.26);
    k.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16), 0xffb347, 0, backY(0.15) + 0.03, 0.15);
    k.add(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 14), 0xffe08a, 0, backY(0.15) + 0.05, 0.15);
  } else if (id === 'cini') { // İznik çinisi: sırtta üç kırmızı lale (yeşil saplı), aralarında turkuaz benekler, kobalt-turkuaz kuyruk yelpazesi
    for (const [z, h] of [[-0.15, 0.3], [0.15, 0.36], [0.45, 0.28]]) {
      const y0 = backY(z);
      k.add(new THREE.CylinderGeometry(0.022, 0.026, h, 6), 0x2e9a4a, 0, y0 + h / 2, z); // sap
      for (const s of [-1, 1]) k.add(new THREE.SphereGeometry(0.09, 8, 5), 0x2e9a4a, s * 0.08, y0 + h * 0.35, z, 0, 0, s * 0.9, 0.35, 1, 0.2); // yaprak
      k.add(new THREE.SphereGeometry(0.1, 10, 7), 0xd8352a, 0, y0 + h + 0.06, z, 0, 0, 0, 1, 1.25, 1); // çanak
      for (const s of [-1, 0, 1]) k.add(new THREE.ConeGeometry(0.05, 0.16, 6), 0xe8463a, s * 0.06, y0 + h + 0.16, z, 0, 0, -s * 0.35); // uçlu taç yaprakları
    }
    for (const [x, z] of [[-0.22, 0.0], [0.22, 0.0], [-0.2, 0.3], [0.2, 0.3], [0, 0.65]])
      k.add(new THREE.SphereGeometry(0.06, 8, 6), 0x2bb3b1, x, backY(z) + 0.03, z, 0, 0, 0, 1, 0.6, 1);
    plumes(k, 5, 0.8, 0.12, i => (i % 2 ? 0x2bb3b1 : 0x1f4fa8));
  } else if (id === 'mint') { // nane: sırtta ve kuyrukta kocaman nane yaprakları
    const leaf = (x, y, z, rx, rz, s) => k.add(new THREE.SphereGeometry(0.2, 8, 5), (f, yy) => (f % 6 < 3 ? 0x3fbf8c : 0x5cd9a2), x, y, z, rx, 0, rz, 0.6 * s, 1.4 * s, 0.15 * s);
    leaf(-0.14, 0.52, 0.0, 0.4, 0.5, 1); leaf(0.14, 0.52, 0.0, 0.4, -0.5, 1); leaf(0, 0.55, 0.25, 0.6, 0, 1.1);
    plumes(k, 3, 0.75, 0.14, 0x3fbf8c, 0.45);
  } else if (id === 'ice') { // buz: sırtta buz kristalleri, kuyruktan sarkan buz sarkıtları, parlak buz kuyruğu
    for (const [x, z, h, rz] of [[0, -0.2, 0.42, 0], [-0.13, 0.05, 0.34, 0.35], [0.13, 0.08, 0.36, -0.35], [0, 0.32, 0.3, 0], [-0.1, 0.5, 0.22, 0.4], [0.1, 0.52, 0.24, -0.4]])
      k.add(new THREE.ConeGeometry(0.075, h, 4), (f) => (f % 2 ? 0xbfe6ff : 0xeaf8ff), x, backY(z) + h * 0.4, z, 0.25, 0, rz);
    for (let i = 0; i < 6; i++) { const x = -0.26 + i * 0.104, h = 0.16 + (i % 3) * 0.08;
      k.add(new THREE.ConeGeometry(0.035, h, 4), 0xd8f1ff, x, 0.03 - h / 2, 1.3 - Math.abs(x) * 0.2, Math.PI); }
    plumes(k, 3, 0.65, 0.1, 0x8fd3ff, 0.4);
  } else if (id === 'durum') { // dürüm: gövde öne doğru açılan lavaş rulosu, üstten sarılan ikinci kat, kafanın etrafında kıvırcık marul yakası,
    // arasından et, domates, limon; sırtta sos. Kanatlardaki sos şeridi gullGeos'ta
    const lavas = () => (Math.random() < 0.12 ? 0xc08a52 : Math.random() < 0.5 ? 0xf0dfb8 : 0xe8d3a6); // yanık benekli lavaş
    k.add(new THREE.CylinderGeometry(0.4, 0.52, 1.3, 32, 4), lavas, 0, 0.0, 0.1, Math.PI / 2, 0, 0, 1.05, 1, 0.92); // arkası dar, önü geniş
    k.add(new THREE.CylinderGeometry(0.43, 0.56, 1.0, 32, 2, true, -0.4, Math.PI * 1.1), lavas, 0, 0.0, 0.0, Math.PI / 2, 0, 0.5, 1.07, 1, 0.95); // üstten sarılan ikinci kat
    for (let i = 0; i < 16; i++) { // kıvırcık marul yakası: dışa ve öne açılan yapraklar
      const a = (i / 16) * Math.PI * 2, r = 0.5;
      k.add(new THREE.SphereGeometry(0.17, 10, 8), i % 3 ? 0x7cc84a : 0x5fae38, Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.9, -0.62, 0.3 * Math.sin(a), -0.3 * Math.cos(a), a, 1, 0.55, 0.25);
    }
    for (let i = 0; i < 12; i++) { // arka ağızdan taşan marul
      const a = (i / 12) * Math.PI * 2 + 0.2, r = 0.38;
      k.add(new THREE.SphereGeometry(0.13, 8, 6), i % 2 ? 0x7cc84a : 0x5fae38, Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.92, 0.78, 0, 0, a, 1, 0.5, 0.3);
    }
    for (const [x, y, c, sz] of [[-0.3, 0.16, 0x7a3020, 0.13], [0.32, 0.08, 0x7a3020, 0.12], [-0.24, -0.26, 0x8e3f2c, 0.12], [0.27, -0.25, 0xd62f2a, 0.11], [-0.38, -0.04, 0xd62f2a, 0.1], [0.08, -0.36, 0x7a3020, 0.11], [0.38, 0.3, 0xd62f2a, 0.09]])
      k.add(new THREE.DodecahedronGeometry(sz), c, x, y, -0.64); // et ve domates
    for (const [x, y] of [[-0.3, 0.32], [0.36, -0.1], [0.0, -0.4]]) {
      k.add(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 16), 0xffe14d, x, y, -0.69, Math.PI / 2 - 0.3, 0.4); // limon dilimi
      k.add(new THREE.CylinderGeometry(0.065, 0.065, 0.035, 16), 0xfff6c0, x, y, -0.695, Math.PI / 2 - 0.3, 0.4);
    }
    for (let i = 0; i < 8; i++) // sırtta zikzak sos
      k.add(new THREE.CapsuleGeometry(0.035, 0.2, 4, 8), 0x6a1420, (i % 2 ? 0.1 : -0.1), 0.47 - Math.abs(i - 3.5) * 0.02, -0.45 + i * 0.15, Math.PI / 2, 0, (i % 2 ? 0.7 : -0.7));
  } else if (id === 'kurye') { // kurye: yeşil kask, sırtta teslimat çantası (beyaz şeritli), çantanın kapağı koyu
    k.add(new THREE.SphereGeometry(0.34, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), 0x1fa834, 0, 0.22, -0.7, -0.55); // kask: tepe ve arka
    k.add(new THREE.TorusGeometry(0.31, 0.03, 8, 28, Math.PI), 0x0f3d14, 0, 0.26, -0.82, 0, 0, 0, 1, 1, 0.9); // kask kenarı
    k.add(new THREE.BoxGeometry(0.66, 0.44, 0.56), 0x178a2c, 0, backY(0.15) + 0.24, 0.15); // çanta
    k.add(new THREE.BoxGeometry(0.7, 0.07, 0.6), 0x0f5a1e, 0, backY(0.15) + 0.48, 0.15); // kapak
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.02, 0.07, 0.5), 0xffffff, s * 0.335, backY(0.15) + 0.22, 0.15); // yan şerit
    k.add(new THREE.BoxGeometry(0.5, 0.07, 0.02), 0xffffff, 0, backY(0.15) + 0.22, 0.435); // arka şerit
    k.add(new THREE.BoxGeometry(0.3, 0.05, 0.02), 0xffd21e, 0, backY(0.15) + 0.36, 0.435); // reflektör
  } else if (id === 'taksi') { // taksi: kafada taksi lambası, gövdenin iki yanında damalı şerit
    k.add(new THREE.BoxGeometry(0.4, 0.14, 0.2), 0xfff3b0, 0, 0.56, -0.7);
    k.add(new THREE.BoxGeometry(0.42, 0.04, 0.22), 0x15151a, 0, 0.49, -0.7);
    for (let i = 0; i < 6; i++) k.add(new THREE.BoxGeometry(0.06, 0.04, 0.012), i % 2 ? 0x15151a : 0xffffff, -0.15 + i * 0.06, 0.53, -0.812); // ön yüzde dama
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) for (let r = 0; r < 2; r++) {
      const z = -0.5 + i * 0.095, y = r ? 0.05 : -0.03, sx = 0.4 * Math.sqrt(Math.max(0, 1 - (z / 0.78) ** 2 - (y / 0.34) ** 2));
      k.add(new THREE.BoxGeometry(0.02, 0.08, 0.095), (i + r) % 2 ? 0x15151a : 0xffffff, s * (sx + 0.012), y, z);
    }
  } else return null;
  return k.build({ smooth: true });
}
function costumeGeo_(id) {
  const k = new Kit();
  if (id === 'fes') {
    k.add(new THREE.CylinderGeometry(0.15, 0.2, 0.27, 28), (f, y) => (y > 0.69 ? 0x9e1b24 : 0xc62a33), 0, 0.57, -0.74, -0.18);
    k.add(new THREE.BoxGeometry(0.025, 0.025, 0.2), 0x1a1a1a, 0, 0.7, -0.62, -0.5);
    k.add(new THREE.ConeGeometry(0.05, 0.16, 12), 0x1a1a1a, 0, 0.6, -0.53);
  } else if (id === 'captain') {
    k.add(new THREE.CylinderGeometry(0.25, 0.25, 0.07, 28), 0x1b2738, 0, 0.5, -0.72);
    k.add(new THREE.CylinderGeometry(0.27, 0.24, 0.13, 28), 0xf6f4ee, 0, 0.59, -0.72);
    k.add(new THREE.CylinderGeometry(0.32, 0.29, 0.06, 28), 0xffffff, 0, 0.67, -0.73, -0.08);
    k.add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 20, 1, false, Math.PI * 0.5, Math.PI), 0x111111, 0, 0.48, -0.86, 0.3);
    k.add(new THREE.OctahedronGeometry(0.055), 0xffc23a, 0, 0.6, -0.98, 0, 0, 0, 1, 1, 0.5);
  } else if (id === 'crown') {
    k.add(new THREE.CylinderGeometry(0.22, 0.21, 0.12, 28), 0xf2b22c, 0, 0.53, -0.72);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      k.add(new THREE.ConeGeometry(0.06, 0.16, 10), 0xffcb45, Math.sin(a) * 0.18, 0.66, -0.72 + Math.cos(a) * 0.18);
      k.add(new THREE.SphereGeometry(0.03, 8, 6), 0xfff2b0, Math.sin(a) * 0.18, 0.75, -0.72 + Math.cos(a) * 0.18);
    }
    k.add(new THREE.OctahedronGeometry(0.05), 0xe5484d, 0, 0.53, -0.94);
    for (const s of [-1, 1]) k.add(new THREE.OctahedronGeometry(0.04), 0x3aa7ff, s * 0.21, 0.53, -0.72);
  } else if (id === 'glasses') {
    // camlar gözlerin (±0.19, 0.28, −0.86) önünde, kafa küresine teğet ve ondan ~6 cm açıkta (EYE_* ortak); köprü gaganın üstünden geçer
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(0.17, 0.13, 0.035), 0x14161c, s * EYE_X, EYE_Y, EYE_Z, 0, -s * EYE_RY);
      k.add(new THREE.BoxGeometry(0.07, 0.022, 0.01), 0x8a97b4, s * (EYE_X + 0.006), EYE_Y + 0.035, EYE_Z - 0.03, 0, -s * EYE_RY, s * 0.35); // cam parıltısı
      k.add(new THREE.BoxGeometry(0.025, 0.025, 0.3), 0x14161c, s * 0.335, 0.32, -0.76);
    }
    k.add(new THREE.BoxGeometry(0.44, 0.03, 0.03), 0x14161c, 0, 0.32, -1.02);
  } else if (id === 'mustache') { // gaganın kökünde, iki yana sarkıp uçta yukarı kıvrılan pala bıyık; hepsi kafa küresinin dışında
    for (const s of [-1, 1]) {
      k.add(new THREE.CapsuleGeometry(0.05, 0.2, 6, 12), 0x2a1a12, s * 0.15, 0.12, -1.06, 0, 0, -s * 1.75);
      k.add(new THREE.CapsuleGeometry(0.04, 0.09, 6, 12), 0x2a1a12, s * 0.3, 0.13, -1.0, 0, -s * 0.5, -s * 0.45);
    }
  } else if (id === 'beanie') { // örgü bere: çizgili kubbe, beyaz ponpon
    k.add(new THREE.SphereGeometry(0.3, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), (f, y) => ((y * 30) % 2 < 1 ? 0x2f7fd0 : 0x3a93e8), 0, 0.3, -0.72, -0.12, 0, 0, 1.04, 1.05, 1.04);
    k.add(new THREE.TorusGeometry(0.29, 0.05, 10, 36), 0xf6f0e4, 0, 0.32, -0.72, Math.PI / 2 - 0.12);
    k.add(new THREE.SphereGeometry(0.085, 14, 10), 0xffffff, 0, 0.64, -0.68);
  } else if (id === 'noelbaba') { // yılbaşı şapkası: kırmızı külah, ucu yana kıvrılıp sarkar, beyaz tüylü bant ve ponpon
    const red = (f, y) => ((y * 26) % 2 < 1 ? 0xd8262c : 0xe5353a);
    k.add(new THREE.SphereGeometry(0.29, 26, 10, 0, Math.PI * 2, 0, Math.PI / 2), red, 0, 0.3, -0.72, 0, 0, 0, 1.02, 0.8, 1.02);
    const P = [[0, 0.4, 0.24], [0.03, 0.52, 0.2], [0.1, 0.63, 0.155], [0.2, 0.68, 0.115], [0.31, 0.65, 0.08], [0.38, 0.56, 0.055]];
    for (let i = 0; i < P.length - 1; i++) { // külahın kıvrımı: art arda daralan boğumlar
      const [x, y, r] = P[i], [x2, y2, r2] = P[i + 1], dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy);
      k.add(new THREE.CylinderGeometry(r2, r, L + 0.03, 18), 0xd8262c, (x + x2) / 2, (y + y2) / 2, -0.72, 0, 0, -Math.atan2(dx, dy)).add(new THREE.SphereGeometry(r2, 14, 8), 0xe5353a, x2, y2, -0.72);
    }
    k.add(new THREE.TorusGeometry(0.29, 0.07, 10, 34), 0xfaf6ee, 0, 0.32, -0.72, Math.PI / 2);
    k.add(new THREE.SphereGeometry(0.095, 14, 10), 0xffffff, 0.4, 0.47, -0.72);
  } else if (id === 'tray') { // simitçi tablası: başta tahta tepsi, üstünde simitler
    k.add(new THREE.TorusGeometry(0.16, 0.045, 8, 24), 0xf6f0e4, 0, 0.5, -0.72, Math.PI / 2); // altındaki bez simit (yastık)
    k.add(new THREE.CylinderGeometry(0.46, 0.44, 0.05, 36), 0xb57a3c, 0, 0.57, -0.72);
    k.add(new THREE.TorusGeometry(0.45, 0.025, 6, 44), 0x8a5626, 0, 0.6, -0.72, Math.PI / 2);
    const tor = new THREE.TorusGeometry(0.1, 0.04, 8, 20);
    for (const [x, z, ry] of [[0, 0, 0], [0.24, 0.1, 0.6], [-0.22, 0.14, 1.2], [0.1, -0.24, 2], [-0.16, -0.2, 2.6], [0.26, -0.14, 0.3]])
      k.add(tor, () => (Math.random() < 0.25 ? 0xf6e2b3 : 0xb8642a), x, 0.63, -0.72 + z, Math.PI / 2, ry);
  } else if (id === 'hearts') { // kalpli gözlük: pembe camlar gözlerin önünde
    for (const s of [-1, 1]) {
      k.add(heartGeo(0.095), 0xff4f8b, s * EYE_X, EYE_Y, EYE_Z, 0, Math.PI - s * EYE_RY);
      k.add(new THREE.BoxGeometry(0.025, 0.025, 0.3), 0xd12f6a, s * 0.335, 0.32, -0.76);
    }
    k.add(new THREE.BoxGeometry(0.44, 0.03, 0.03), 0xd12f6a, 0, 0.32, -1.02);
  } else if (id === 'bowtie') { // papyon: gerdanın önünde iki kanat ve düğüm
    for (const s of [-1, 1]) k.add(new THREE.ConeGeometry(0.1, 0.2, 4), 0xd62f3a, s * 0.1, -0.08, -0.84, 0, 0, s * Math.PI / 2, 1, 1, 0.5);
    k.add(new THREE.SphereGeometry(0.045, 10, 8), 0x9e1b24, 0, -0.08, -0.87);
  } else if (id === 'nazar') { // ince kolye, ucunda mavi nazar boncuğu
    k.add(new THREE.TorusGeometry(0.3, 0.014, 6, 36), 0xffc23a, 0, 0.07, -0.5, 0, 0, 0, 1, 0.9, 1);
    const disc = (r, c, dz) => k.add(new THREE.CylinderGeometry(r, r, 0.03, 28), c, 0, -0.24, -0.56 - dz, Math.PI / 2);
    disc(0.1, 0x1f4fbf, 0); disc(0.068, 0xffffff, 0.012); disc(0.045, 0x5fb4ff, 0.024); disc(0.022, 0x111111, 0.036);
  } else if (id === 'pacifier') { // gagaya geçmiş kocaman bebek emziği: mavi kalkan, beyaz düğme, sarkan halka
    k.add(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 32), 0x7fcfff, 0, 0.14, -1.18, Math.PI / 2, 0, 0, 1, 1, 0.78);
    k.add(new THREE.SphereGeometry(0.075, 14, 10), 0xffffff, 0, 0.14, -1.23);
    k.add(new THREE.TorusGeometry(0.13, 0.032, 10, 28), 0xff7fb0, 0, 0.02, -1.25);
  } else if (id === 'bigglasses') { // kocaman yuvarlak gözlük: kalın kemik çerçeve, büyüteç gibi kocaman görünen gözler
    for (const s of [-1, 1]) {
      const x = s * 0.21, y = 0.33, z = -1.1;
      k.add(new THREE.CylinderGeometry(0.19, 0.19, 0.015, 32), 0xeaf4ff, x, y, z, Math.PI / 2);
      k.add(new THREE.TorusGeometry(0.19, 0.035, 10, 36), 0x4a2a16, x, y, z);
      k.add(new THREE.CylinderGeometry(0.085, 0.085, 0.012, 24), 0x111111, x - s * 0.03, y - 0.02, z - 0.012, Math.PI / 2);
      k.add(new THREE.CylinderGeometry(0.028, 0.028, 0.008, 8), 0xffffff, x - s * 0.005, y + 0.015, z - 0.02, Math.PI / 2);
      k.add(new THREE.BoxGeometry(0.03, 0.03, 0.4), 0x4a2a16, s * 0.39, y, -0.9);
    }
    k.add(new THREE.BoxGeometry(0.06, 0.03, 0.03), 0x4a2a16, 0, 0.36, -1.1);
  } else if (id === 'chef') { // aşçı şapkası: bant ve üstte kabarık bulut
    k.add(new THREE.CylinderGeometry(0.28, 0.27, 0.24, 32), 0xf3f3ee, 0, 0.6, -0.72);
    k.add(new THREE.SphereGeometry(0.26, 20, 14), 0xffffff, 0, 0.92, -0.72);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.add(new THREE.SphereGeometry(0.16, 14, 10), 0xffffff, Math.sin(a) * 0.2, 0.82, -0.72 + Math.cos(a) * 0.2); }
  } else if (id === 'tophat') { // dev silindir: sihirbaz şapkası gibi dimdik ve uzun; geniş ince siperlik, kırmızı bant, tepesi düz
    k.add(new THREE.CylinderGeometry(0.47, 0.47, 0.03, 40), 0x121217, 0, 0.5, -0.72);
    k.add(new THREE.TorusGeometry(0.47, 0.022, 8, 40), 0x121217, 0, 0.51, -0.72, Math.PI / 2); // siperliğin yuvarlak kenarı
    k.add(new THREE.CylinderGeometry(0.285, 0.285, 1.12, 36), 0x1b1b23, 0, 1.07, -0.72);
    k.add(new THREE.CylinderGeometry(0.292, 0.292, 0.15, 36), 0xc8262f, 0, 0.6, -0.72); // bant
    k.add(new THREE.CylinderGeometry(0.288, 0.288, 0.02, 36), 0x2a2a35, 0, 1.635, -0.72); // tepe
  } else if (id === 'simitcrown') { // simit tacı: başın üstünde kocaman susamlı simit, üstünde altın sivri uçlar
    k.add(new THREE.TorusGeometry(0.36, 0.12, 14, 40), (f, y) => (y > 0.6 ? 0xa4531f : 0xc8793a), 0, 0.56, -0.72, Math.PI / 2);
    for (let i = 0; i < 28; i++) { const a = i * 2.39996, r = 0.36 + Math.sin(i * 7.3) * 0.06;
      k.add(new THREE.BoxGeometry(0.03, 0.012, 0.016), 0xfff2c8, Math.sin(a) * r, 0.675, -0.72 + Math.cos(a) * r, 0, a); }
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3;
      k.add(new THREE.ConeGeometry(0.05, 0.16, 10), 0xffcb45, Math.sin(a) * 0.36, 0.76, -0.72 + Math.cos(a) * 0.36);
      k.add(new THREE.SphereGeometry(0.028, 8, 6), 0xe5484d, Math.sin(a) * 0.36, 0.85, -0.72 + Math.cos(a) * 0.36); }
  } else if (id === 'ari') { // arıcı şapkası: krem hasır şapka, bal sarısı bant ve ondan sızan bal damlaları, önde petek, etrafında üç tombul arı
    k.add(new THREE.CylinderGeometry(0.5, 0.52, 0.035, 44), (f, y) => (f % 4 < 2 ? 0xf3e7c4 : 0xe8d8ad), 0, 0.5, -0.72); // hasır kenar
    k.add(new THREE.TorusGeometry(0.51, 0.022, 6, 44), 0xd9c38c, 0, 0.5, -0.72, Math.PI / 2); // kenar bordürü
    k.add(new THREE.CylinderGeometry(0.21, 0.27, 0.24, 32), 0xf7efd6, 0, 0.63, -0.72); // tepe
    k.add(new THREE.SphereGeometry(0.21, 28, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xf7efd6, 0, 0.75, -0.72, 0, 0, 0, 1, 0.3, 1);
    k.add(new THREE.CylinderGeometry(0.272, 0.272, 0.07, 32), 0xf2a81d, 0, 0.545, -0.72); // bal bandı
    for (let i = 0; i < 9; i++) { const ang = (i / 9) * Math.PI * 2 + 0.3, h = 0.05 + (i % 3) * 0.03; // banttan sızan damlalar
      k.add(new THREE.CapsuleGeometry(0.022, h, 4, 8), 0xf2a81d, Math.cos(ang) * 0.272, 0.51 - h / 2, -0.72 + Math.sin(ang) * 0.272); }
    for (const [dx, dy] of [[0, 0], [-0.07, 0.04], [0.07, 0.04], [-0.07, -0.04], [0.07, -0.04], [0, 0.08]]) // önde bal peteği
      k.add(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 6), (f) => (f < 6 ? 0xffc93a : 0xd88a10), dx, 0.65 + dy, -0.95, Math.PI / 2 - 0.15, 0, Math.PI / 2);
    for (const [x, y, z, ry] of [[0, 0.86, -0.72, 0.4], [-0.42, 0.57, -0.5, 1.2], [0.4, 0.57, -0.92, -0.9]]) {
      const cx = Math.cos(ry), sx = Math.sin(ry);
      for (let j = 0; j < 4; j++) // gövde: arkadan öne dört dilim, sarı-siyah
        k.add(new THREE.SphereGeometry(0.052 - Math.abs(j - 1.5) * 0.008, 12, 8), j % 2 ? 0x15151a : 0xffc21e, x + sx * (j - 1.5) * 0.04, y, z + cx * (j - 1.5) * 0.04);
      k.add(new THREE.SphereGeometry(0.035, 10, 8), 0x15151a, x - sx * 0.1, y + 0.01, z - cx * 0.1); // kafa
      k.add(new THREE.ConeGeometry(0.014, 0.05, 6), 0x15151a, x + sx * 0.1, y, z + cx * 0.1, Math.PI / 2, ry, 0); // iğne
      for (const s2 of [-1, 1]) k.add(new THREE.SphereGeometry(0.05, 8, 5), 0xeef8ff, x + cx * s2 * 0.045, y + 0.06, z - sx * s2 * 0.045, 0, ry, s2 * 0.5, 0.45, 1, 0.12); // kanatlar
    }
  } else if (id === 'snorkel') { // dalgıç maskesi: sarı çerçeveli açık mavi camlar, başı saran siyah kayış, yanda yukarı uzanan sarı şnorkel
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(0.21, 0.17, 0.04), 0xffc21e, s * EYE_X, EYE_Y, EYE_Z, 0, -s * EYE_RY); // çerçeve
      k.add(new THREE.BoxGeometry(0.16, 0.12, 0.02), 0x9fe3ff, s * (EYE_X + Math.sin(EYE_RY) * 0.02 * s * s), EYE_Y, EYE_Z - 0.02, 0, -s * EYE_RY); // cam
      k.add(new THREE.BoxGeometry(0.06, 0.02, 0.01), 0xffffff, s * (EYE_X + 0.006), EYE_Y + 0.035, EYE_Z - 0.035, 0, -s * EYE_RY, s * 0.35); // parıltı
    }
    k.add(new THREE.BoxGeometry(0.2, 0.06, 0.05), 0xffc21e, 0, EYE_Y + 0.01, -1.0); // köprü
    k.add(new THREE.TorusGeometry(0.315, 0.025, 6, 32), 0x15151a, 0, 0.31, -0.72, Math.PI / 2); // kayış
    k.add(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 10), 0xffc21e, 0.34, 0.45, -0.74); // şnorkel borusu
    k.add(new THREE.CylinderGeometry(0.05, 0.04, 0.08, 10), 0xff6a2a, 0.34, 0.73, -0.74); // turuncu ağız
    k.add(new THREE.CapsuleGeometry(0.03, 0.14, 4, 8), 0xffc21e, 0.25, 0.18, -0.95, 0, 0, 1.0); // gagaya giden ağızlık
  } else if (id === 'medal') { // altın madalya: boyundan inen kırmızı-beyaz kurdele, göğüste parlak altın madalya, üstünde yıldız
    for (const s of [-1, 1]) {
      k.add(new THREE.BoxGeometry(0.1, 0.34, 0.025), 0xd8352a, s * 0.1, -0.06, -0.55, 0.45, 0, s * 0.35); // kurdele kolu
      k.add(new THREE.BoxGeometry(0.03, 0.34, 0.028), 0xffffff, s * 0.1, -0.06, -0.552, 0.45, 0, s * 0.35); // beyaz şerit
    }
    k.add(new THREE.TorusGeometry(0.3, 0.02, 6, 36), 0xd8352a, 0, 0.07, -0.5, 0, 0, 0, 1, 0.9, 1); // ensedeki kurdele
    k.add(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 28), 0xffc23a, 0, -0.26, -0.6, Math.PI / 2 - 0.3); // madalya
    k.add(new THREE.TorusGeometry(0.115, 0.016, 6, 28), 0xe09a1a, 0, -0.26, -0.622, -0.3); // kenar
    const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.03 : 0.07, a = Math.PI / 2 + (i * Math.PI) / 5; i ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    k.add(new THREE.ExtrudeGeometry(st, { depth: 0.02, bevelEnabled: false }), 0xfff1b0, 0, -0.26, -0.625, -0.3, Math.PI); // yıldız
  } else if (id === 'fisher') { // balıkçı şapkası: haki kova şapka, aşağı eğik geniş kenar, bandın yanında turuncu balık yemi
    k.add(new THREE.CylinderGeometry(0.295, 0.5, 0.1, 40), 0x7b8248, 0, 0.47, -0.72); // aşağı eğik kenar
    k.add(new THREE.CylinderGeometry(0.22, 0.29, 0.26, 32), 0x8d9455, 0, 0.6, -0.72);
    k.add(new THREE.SphereGeometry(0.22, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x8d9455, 0, 0.73, -0.72, 0, 0, 0, 1, 0.35, 1); // tepe
    k.add(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 32), 0x5e4a2c, 0, 0.53, -0.72); // bant
    k.add(new THREE.SphereGeometry(0.07, 12, 8), 0xf08a2c, 0.31, 0.57, -0.74, 0, 0, 0, 0.45, 0.8, 1.6); // yem balığı
    k.add(new THREE.ConeGeometry(0.055, 0.09, 6), 0xd8691c, 0.31, 0.57, -0.59, -Math.PI / 2, 0, 0, 0.5, 1, 1);
    k.add(new THREE.SphereGeometry(0.014, 6, 4), 0x111111, 0.34, 0.59, -0.82);
  } else if (id === 'buoy') { // can simidi: boyna geçmiş kırmızı-beyaz dilimli kalın simit, dışından geçen halat
    for (let i = 0; i < 8; i++) k.add(new THREE.TorusGeometry(0.34, 0.12, 14, 10, Math.PI / 4 + 0.002), i % 2 ? 0xffffff : 0xe5484d, 0, 0.05, -0.5, 0, 0, i * Math.PI / 4 + Math.PI / 8);
    k.add(new THREE.TorusGeometry(0.46, 0.016, 6, 56), 0xe8d2a0, 0, 0.05, -0.5);
  } else if (id === 'pirate') { // korsan şapkası: yana açık iki köşeli siyah şapka, altın kenar, önde kurukafa
    k.add(new THREE.SphereGeometry(0.27, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0x1b1b22, 0, 0.44, -0.72); // başı saran kubbe
    k.add(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 40, 1, false, Math.PI / 2, Math.PI), 0x1b1b22, 0, 0.5, -0.72, Math.PI / 2, 0, 0, 1, 1, 0.75);
    for (const z of [-0.795, -0.645]) k.add(new THREE.TorusGeometry(0.49, 0.022, 6, 40, Math.PI), 0xffc23a, 0, 0.5, z, 0, 0, 0, 1, 0.75, 1);
    k.add(new THREE.SphereGeometry(0.075, 14, 10), 0xf6f0e4, 0, 0.67, -0.8, 0, 0, 0, 1, 1, 0.4); // kurukafa
    for (const x of [-0.026, 0.026]) k.add(new THREE.SphereGeometry(0.016, 6, 4), 0x111111, x, 0.675, -0.832);
    for (const r of [-0.6, 0.6]) k.add(new THREE.BoxGeometry(0.22, 0.032, 0.02), 0xf6f0e4, 0, 0.6, -0.8, 0, 0, r);
  } else if (id === 'samuray') { // samuray miğferi: lacivert kubbe, enseyi saran kırmızı bağcıklı plakalar, önde altın hilal
    k.add(new THREE.SphereGeometry(0.31, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), (f) => ((f < 28 ? f : (f - 28) >> 1) % 7 ? 0x24305a : 0xe8b838), 0, 0.4, -0.72, 0, 0, 0, 1, 0.95, 1.05).add(new THREE.SphereGeometry(0.05, 10, 8), 0xffc23a, 0, 0.71, -0.72);
    for (let j = 0; j < 3; j++) k.add(new THREE.CylinderGeometry(0.33 + j * 0.06, 0.37 + j * 0.06, 0.09, 24, 1, true, -1.95, 3.9), j % 2 ? 0xc8262f : 0x24305a, 0, 0.4 - j * 0.085, -0.7).add(new THREE.TorusGeometry(0.37 + j * 0.06, 0.016, 5, 24, 3.9), 0xffc23a, 0, 0.356 - j * 0.085, -0.7, Math.PI / 2, 0, -0.38);
    k.add(new THREE.BoxGeometry(0.4, 0.05, 0.14), 0x1b2444, 0, 0.42, -1.04, 0.2).add(new THREE.TorusGeometry(0.27, 0.035, 8, 26, Math.PI * 0.86), 0xffc23a, 0, 0.86, -1.04, 0, 0, Math.PI * 1.07).add(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 20), 0xe5484d, 0, 0.59, -1.06, Math.PI / 2);
  } else if (id === 'can') { // şans kedisi çanı: kırmızı tasma, önde kocaman altın çan
    k.add(new THREE.TorusGeometry(0.31, 0.05, 10, 36), 0xd8352a, 0, 0.07, -0.5, 0, 0, 0, 1, 0.9, 1);
    k.add(new THREE.SphereGeometry(0.135, 20, 14), 0xffc23a, 0, -0.27, -0.6).add(new THREE.TorusGeometry(0.137, 0.016, 6, 28), 0xe09a1a, 0, -0.27, -0.6, Math.PI / 2).add(new THREE.SphereGeometry(0.035, 10, 8), 0x3a2410, 0, -0.32, -0.715).add(new THREE.BoxGeometry(0.02, 0.09, 0.02), 0x3a2410, 0, -0.37, -0.69, 0.5).add(new THREE.TorusGeometry(0.04, 0.014, 6, 14), 0xe09a1a, 0, -0.12, -0.6);
    for (const s of [-1, 1]) k.add(new THREE.SphereGeometry(0.06, 12, 8), 0xf6f0e4, s * 0.14, -0.13, -0.58, 0, 0, s * 0.5, 1.2, 0.7, 0.5);
  } else if (id === 'gondol') { // gondolcu şapkası: düz hasır, kırmızı kurdele, arkadan sarkan uçları
    k.add(new THREE.CylinderGeometry(0.48, 0.48, 0.035, 40), (f) => (f % 4 < 2 ? 0xf6e2a4 : 0xecd48c), 0, 0.5, -0.72).add(new THREE.TorusGeometry(0.48, 0.02, 6, 40), 0xd9b968, 0, 0.5, -0.72, Math.PI / 2);
    k.add(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 32), 0xf6e2a4, 0, 0.61, -0.72).add(new THREE.CylinderGeometry(0.286, 0.286, 0.09, 32), 0xd8352a, 0, 0.565, -0.72).add(new THREE.CylinderGeometry(0.275, 0.275, 0.012, 32), 0xecd48c, 0, 0.715, -0.72);
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.09, 0.018, 0.46), 0xd8352a, s * 0.08, 0.5, -0.2, -0.22, s * 0.22, 0);
  } else if (id === 'maske') { // Venedik maskesi: mor altın göz maskesi, yanlarda tüyler
    for (const s of [-1, 1]) {
      k.add(new THREE.SphereGeometry(0.15, 18, 12), 0x7a3ac0, s * EYE_X, EYE_Y, EYE_Z + 0.02, 0, -s * EYE_RY, 0, 1.05, 0.72, 0.28).add(new THREE.TorusGeometry(0.085, 0.018, 8, 24), 0xffc23a, s * (EYE_X + 0.02), EYE_Y, EYE_Z - 0.03, 0, -s * EYE_RY, 0, 1.15, 0.75, 1).add(new THREE.SphereGeometry(0.06, 12, 8), 0x14161c, s * (EYE_X + 0.018), EYE_Y, EYE_Z - 0.022, 0, -s * EYE_RY, 0, 1.2, 0.7, 0.3);
      for (let i = 0; i < 3; i++) k.add(new THREE.ConeGeometry(0.055, 0.42 - i * 0.06, 8), [0xff5aa8, 0xffc23a, 0x2ac0b8][i], s * (0.4 + i * 0.05), 0.5 - i * 0.07, -0.74 + i * 0.05, 0.25, 0, -s * (0.35 + i * 0.4), 1, 1, 0.35);
      k.add(new THREE.BoxGeometry(0.02, 0.03, 0.3), 0xffc23a, s * 0.335, 0.31, -0.74);
    }
    k.add(new THREE.BoxGeometry(0.2, 0.07, 0.04), 0x7a3ac0, 0, EYE_Y + 0.02, -1.02).add(new THREE.OctahedronGeometry(0.05), 0xff3a6a, 0, EYE_Y + 0.1, -1.03);
  } else if (id === 'firavun') { // firavun başlığı: altın mavi çizgili örtü, omuza inen iki kanat, alında kobra
    const C2 = [0xffc23a, 0x2a5cc8], st = (f) => C2[(f < 30 ? 0 : 1 + Math.floor((f - 30) / 60)) % 2], sb = (f) => { const i = f >> 1; return C2[(i < 16 ? i : i < 18 ? 0 : i - 18) % 8 % 2]; }; k.add(new THREE.SphereGeometry(0.34, 30, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), st, 0, 0.32, -0.68, 0, 0, 0, 1.04, 1, 1).add(new THREE.TorusGeometry(0.32, 0.035, 8, 30, Math.PI), 0xffd868, 0, 0.42, -0.73, -Math.PI / 2 + 0.1, 0, 0);
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.17, 0.56, 0.1, 1, 8, 1), sb, s * 0.38, 0.1, -0.6, 0.05, 0, s * 0.16).add(new THREE.BoxGeometry(0.18, 0.05, 0.11), 0xffd868, s * 0.425, -0.18, -0.585, 0.05, 0, s * 0.16);
    k.add(new THREE.CapsuleGeometry(0.1, 0.36, 6, 12), 0xffc23a, 0, 0.1, -0.3, 0.5).add(new THREE.CapsuleGeometry(0.028, 0.18, 6, 10), 0xffc23a, 0, 0.56, -1.07, 0.15).add(new THREE.SphereGeometry(0.06, 12, 8), 0xffc23a, 0, 0.68, -1.08, 0, 0, 0, 1.2, 1, 0.6).add(new THREE.SphereGeometry(0.024, 8, 6), 0xe5484d, 0, 0.69, -1.12);
  } else if (id === 'yaka') { // altın yaka: boynu saran altın, turkuaz ve kırmızı boncuk halkaları
    [[0.3, 0.032, 0xffc23a], [0.355, 0.03, 0x1fb0a8], [0.41, 0.03, 0xffc23a], [0.465, 0.03, 0xd8352a]].forEach(([R, q, c], i) => k.add(new THREE.TorusGeometry(R, q, 8, 40), c, 0, 0.05 - i * 0.012, -0.56 + i * 0.05, 0, 0, 0, 1, 0.9, 1)); for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; k.add(new THREE.SphereGeometry(0.034, 8, 6), i % 2 ? 0xffd868 : 0x2a5cc8, Math.cos(a) * 0.52, 0.01 + Math.sin(a) * 0.47, -0.37); }
  } else if (id === 'tuytac') { // karnaval tacı: altın bant, önde taş, arkadan yelpaze gibi açılan renkli tüyler
    k.add(new THREE.TorusGeometry(0.29, 0.045, 10, 36), 0xffc23a, 0, 0.44, -0.72, Math.PI / 2 - 0.12).add(new THREE.OctahedronGeometry(0.075), 0x18c8c0, 0, 0.52, -1.02, 0, 0, 0, 1, 1.4, 0.6);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.3, L = 0.78 - Math.abs(i - 4) * 0.05, c = [0xf0409a, 0xffc928, 0x18b8b0, 0xff7a28, 0x8a3ac8][(i + 1) % 5]; k.add(new THREE.SphereGeometry(0.085, 10, 8), c, Math.sin(a) * L * 0.62, 0.48 + Math.cos(a) * L * 0.62, -0.64, 0.12, 0, -a, 1, L * 5.6, 0.45).add(new THREE.SphereGeometry(0.05, 8, 6), i % 2 ? 0xffc928 : 0x2a5cd0, Math.sin(a) * L * 1.06, 0.48 + Math.cos(a) * L * 1.06, -0.67, 0, 0, 0, 1, 1, 0.5); }
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.42; k.add(new THREE.SphereGeometry(0.035, 8, 6), i % 2 ? 0xff5a8a : 0xffffff, Math.sin(a) * 0.3, 0.46, -0.72 - Math.cos(a) * 0.3); }
  } else if (id === 'tirol') { // yeşil avcı şapkası: kordon bant, yanda tüy ve fırça
    const P = (x, y) => new THREE.Vector2(x, y); k.add(new THREE.LatheGeometry([P(0.24, 0), P(0.33, -0.02), P(0.42, 0.02), P(0.43, 0.05), P(0.33, 0.02), P(0.24, 0.035)], 36), 0x2f6a48, 0, 0.475, -0.7, 0, 0, 0, 0.96, 1, 1.12).add(new THREE.CylinderGeometry(0.15, 0.28, 0.36, 28), 0x3a7c56, 0, 0.66, -0.7, 0, 0, 0, 1, 1, 1.12).add(new THREE.SphereGeometry(0.152, 18, 8), 0x3a7c56, 0, 0.83, -0.7, 0, 0, 0, 1, 0.4, 1.12); for (let i = 0; i < 3; i++) k.add(new THREE.CylinderGeometry(0.262 - i * 0.012, 0.272 - i * 0.012, 0.03, 28), [0xffc23a, 0xd8303a, 0xffc23a][i], 0, 0.53 + i * 0.035, -0.7, 0, 0, 0, 1, 1, 1.12);
    k.add(new THREE.SphereGeometry(0.075, 12, 8), 0xffc23a, -0.25, 0.6, -0.72, 0, 0, 0, 0.5, 1, 1).add(new THREE.ConeGeometry(0.075, 0.62, 10), 0xfdf6e8, -0.27, 0.9, -0.64, 0.35, 0, 0.12, 0.45, 1, 1).add(new THREE.ConeGeometry(0.06, 0.46, 10), 0xd8303a, -0.28, 0.82, -0.58, 0.6, 0, 0.16, 0.45, 1, 1);
  } else if (id === 'kalpk') { // kurdeleli zencefilli kurabiye kalp
    k.add(new THREE.TorusGeometry(0.32, 0.028, 8, 36), 0xd8303a, 0, 0.06, -0.5, 0, 0, 0, 1, 0.92, 1); const s = new THREE.Shape(); s.moveTo(0, -0.2); s.bezierCurveTo(-0.3, 0.02, -0.2, 0.24, 0, 0.1); s.bezierCurveTo(0.2, 0.24, 0.3, 0.02, 0, -0.2); const h = (d, b) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 10 });
    k.add(h(0.04, 0.03), 0x9a5a2c, 0, -0.13, -0.74, -0.25, 0, 0, 0.85).add(h(0.02, 0), 0xc07a40, 0, -0.12, -0.768, -0.25, 0, 0, 0.7, 0.7, 1); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = 0.2 * Math.pow(Math.sin(a), 3), y = 0.163 * Math.cos(a) - 0.063 * Math.cos(2 * a) - 0.025 * Math.cos(3 * a); k.add(new THREE.SphereGeometry(0.02, 8, 6), i % 2 ? 0xffffff : 0xf8b0c8, x * 0.92, y * 0.92 - 0.12, -0.785 - y * 0.24); } k.add(new THREE.SphereGeometry(0.04, 10, 8), 0xd8303a, 0, -0.1, -0.795, 0, 0, 0, 1, 1, 0.5);
  } else if (id === 'melon') { // melon şapka: yuvarlak tepe, kıvrık kenar, saten bant
    const P = (x, y) => new THREE.Vector2(x, y); k.add(new THREE.LatheGeometry([P(0.24, 0), P(0.33, -0.015), P(0.4, 0), P(0.435, 0.045), P(0.42, 0.07), P(0.385, 0.045), P(0.32, 0.03), P(0.24, 0.035)], 40), 0x20222c, 0, 0.475, -0.7, 0, 0, 0, 0.96, 1, 1.14).add(new THREE.SphereGeometry(0.285, 30, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0x2a2d3a, 0, 0.515, -0.7, 0, 0, 0, 1, 1.08, 1.1).add(new THREE.CylinderGeometry(0.287, 0.29, 0.075, 34), 0xb02838, 0, 0.54, -0.7, 0, 0, 0, 1, 1, 1.1).add(new THREE.SphereGeometry(0.05, 10, 8), 0xb02838, 0.28, 0.545, -0.72, 0, 0, 0, 0.5, 1, 1.4);
  } else if (id === 'monokl') { // altın monokl: tek gözde çerçeve ve cam, boyna inen zincir
    k.add(new THREE.TorusGeometry(0.115, 0.022, 10, 30), 0xffc23a, -EYE_X, EYE_Y, EYE_Z - 0.01, 0, EYE_RY, 0).add(new THREE.SphereGeometry(0.108, 16, 10), 0xbfe8f8, -EYE_X, EYE_Y, EYE_Z + 0.012, 0, EYE_RY, 0, 1, 1, 0.16).add(new THREE.SphereGeometry(0.06, 12, 8), 0x14161c, -EYE_X + 0.004, EYE_Y, EYE_Z - 0.004, 0, EYE_RY, 0, 1, 1, 0.2).add(new THREE.SphereGeometry(0.02, 8, 6), 0xffffff, -EYE_X + 0.03, EYE_Y + 0.035, EYE_Z - 0.018);
    for (let i = 0; i < 9; i++) { const u = i / 8; k.add(new THREE.SphereGeometry(0.017, 8, 6), i % 2 ? 0xffd870 : 0xe0a020, -EYE_X - 0.07 - Math.sin(u * 3) * 0.06, EYE_Y - 0.12 - u * 0.28, EYE_Z + 0.02 + u * 0.2); }
  } else if (id === 'montera') { // matador şapkası: kadife tepe, iki yanda ponpon, altın işleme
    k.add(new THREE.CylinderGeometry(0.25, 0.3, 0.26, 32), 0x1c1a22, 0, 0.6, -0.72, 0, 0, 0, 1, 1, 1.08).add(new THREE.SphereGeometry(0.25, 24, 12), 0x26232e, 0, 0.72, -0.72, 0, 0, 0, 1, 0.42, 1.08); for (const s of [-1, 1]) { k.add(new THREE.SphereGeometry(0.125, 16, 12), 0x1c1a22, s * 0.33, 0.6, -0.72).add(new THREE.SphereGeometry(0.05, 10, 8), 0xd8303a, s * 0.43, 0.6, -0.74); for (let i = 0; i < 7; i++) k.add(new THREE.SphereGeometry(0.022, 8, 6), 0xffc23a, s * 0.33 + Math.cos(i * 0.9) * 0.08, 0.6 + Math.sin(i * 0.9) * 0.08, -0.828); }
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; k.add(new THREE.SphereGeometry(0.024, 8, 6), i % 2 ? 0xffc23a : 0xd8303a, Math.sin(a) * 0.298, 0.5 + (i % 2) * 0.03, -0.72 + Math.cos(a) * 0.322); }
  } else if (id === 'gul') { // yeşil saplı kolye, önde büyük kırmızı gül
    k.add(new THREE.TorusGeometry(0.32, 0.03, 8, 36), 0x3a8a44, 0, 0.06, -0.5, 0, 0, 0, 1, 0.92, 1); for (const s of [-1, 1]) k.add(new THREE.SphereGeometry(0.1, 12, 8), 0x4aa050, s * 0.17, -0.28, -0.7, 0, 0, s * 0.5, 1.3, 0.55, 0.3); for (let j = 0; j < 3; j++) { const n = 7 - j * 2, R = 0.125 - j * 0.045; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + j; k.add(new THREE.SphereGeometry(0.08 - j * 0.012, 12, 8), [0xd8202e, 0xe83a44, 0xf05a60][j], Math.cos(a) * R, -0.24 + Math.sin(a) * R, -0.72 - j * 0.03, 0, 0, a, 0.7, 1, 0.5); } } k.add(new THREE.SphereGeometry(0.04, 10, 8), 0xb0141e, 0, -0.24, -0.82);
  } else if (id === 'ressamb') { // ressam beresi: yana yatık yumuşak disk, deri bant, tepede sap, boya lekeleri
    const P = (x, y) => new THREE.Vector2(x, y); k.add(new THREE.LatheGeometry([P(0.2, 0), P(0.3, 0.02), P(0.4, 0.07), P(0.43, 0.13), P(0.4, 0.19), P(0.3, 0.235), P(0.16, 0.255), P(0.0001, 0.26)], 40), 0x2a3a7a, 0.06, 0.5, -0.7, 0.06, 0, -0.2, 1, 1, 1.05);
    k.add(new THREE.CylinderGeometry(0.262, 0.272, 0.08, 36), 0x1c2650, 0, 0.5, -0.7, 0, 0, 0, 1, 1, 1.08).add(new THREE.CylinderGeometry(0.018, 0.03, 0.09, 8), 0x1c2650, 0.11, 0.8, -0.69, 0, 0, -0.4);
    for (const [a, q, c, w] of [[2.6, 0.33, 0xf0506a, 0.06], [3.5, 0.36, 0xffb02e, 0.05], [4.3, 0.3, 0x2ab8a8, 0.055], [0.4, 0.34, 0x7ad05a, 0.05]]) k.add(new THREE.SphereGeometry(w, 12, 8), c, 0.06 + Math.sin(a) * q, 0.7 - Math.sin(a) * q * 0.2, -0.7 + Math.cos(a) * q, 0, 0, 0, 1, 0.5, 1);
  } else if (id === 'baget') { // çizgili atkı bandı, önde çapraz iki kurdeleli baget
    for (let i = 0; i < 3; i++) k.add(new THREE.TorusGeometry(0.325 - i * 0.005, 0.034, 8, 36), [0x2a4fa0, 0xfbf6ea, 0xe2453a][i], 0, 0.07, -0.46 - i * 0.05, 0, 0, 0, 1, 0.92, 1);
    k.add(new THREE.SphereGeometry(0.1, 18, 12), 0xd89a4a, 0, -0.3, -0.64, 0, 0, 0.6, 4.2, 1, 0.9); for (let i = -2; i <= 2; i++) k.add(new THREE.SphereGeometry(0.035, 10, 7), 0xf6d89a, i * 0.115, -0.3 + i * 0.079, -0.715 + Math.abs(i) * 0.012, 0, 0, 1.15, 2, 0.7, 0.6);
    for (const s of [-1, 1]) k.add(new THREE.TorusGeometry(0.095, 0.017, 7, 18), 0xe2453a, s * 0.2, -0.3 + s * 0.137, -0.64, 0, Math.PI / 2, 0, 1, 1, 1);
  } else if (id === 'kovboy') { // kovboy şapkası: iki yanı yukarı kıvrık geniş kenar, ortası çökük tepe, bantta yıldız
    const P = (x, y) => new THREE.Vector2(x, y), warp = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i), p.getY(i), p.getZ(i))); g.computeVertexNormals(); return g; };
    const kenar = warp(new THREE.LatheGeometry([P(0.2, 0), P(0.3, 0), P(0.38, 0), P(0.45, 0), P(0.5, 0.005), P(0.5, 0.03), P(0.45, 0.035), P(0.38, 0.035), P(0.3, 0.035), P(0.2, 0.035)], 44), (x, y, z) => y + (Math.abs(x) / 0.5) ** 2.4 * 0.24 - (Math.abs(z) / 0.5) ** 3 * 0.05); // yanlar yukarı, ön ve arka hafif aşağı
    const tepe = warp(new THREE.LatheGeometry([P(0.285, 0), P(0.275, 0.1), P(0.25, 0.22), P(0.22, 0.31), P(0.16, 0.35), P(0.08, 0.36), P(0.0001, 0.36)], 36), (x, y, z) => y - (y > 0.28 ? 0.11 * Math.exp(-((x / 0.09) ** 2)) : 0)); // ortası çökük
    k.add(kenar, 0xa8683a, 0, 0.47, -0.72, 0, 0, 0, 0.98, 1, 1.2).add(tepe, 0xc07e44, 0, 0.49, -0.72, 0, 0, 0, 0.95, 1, 1.12).add(new THREE.CylinderGeometry(0.287, 0.292, 0.07, 36), 0x4a2812, 0, 0.53, -0.72, 0, 0, 0, 0.96, 1, 1.13);
    for (let i = 0; i < 5; i++) k.add(new THREE.ConeGeometry(0.034, 0.08, 4), 0xffc23a, Math.sin(i * 1.257) * 0.042, 0.525 + Math.cos(i * 1.257) * 0.042, -1.055, 0, 0, -i * 1.257, 1, 1, 0.5); k.add(new THREE.SphereGeometry(0.036, 10, 8), 0xffe08a, 0, 0.525, -1.06, 0, 0, 0, 1, 1, 0.5);
  } else if (id === 'fular') { // kırmızı fular: boyna dolanan bant, önde beyaz benekli üçgen, arkada düğüm
    k.add(new THREE.TorusGeometry(0.31, 0.065, 10, 36), 0xd8352a, 0, 0.07, -0.5, 0, 0, 0, 1, 0.9, 1); k.add(new THREE.ConeGeometry(0.29, 0.5, 24), 0xd8352a, 0, -0.35, -0.58, Math.PI + 0.1, 0, 0, 1, 1, 0.2).add(new THREE.SphereGeometry(0.29, 20, 10), 0xd8352a, 0, -0.1, -0.56, 0, 0, 0, 1, 0.35, 0.26);
    for (const [x, y] of [[-0.14, -0.21], [0.14, -0.21], [0, -0.27], [-0.08, -0.36], [0.08, -0.36], [0, -0.46]]) k.add(new THREE.SphereGeometry(0.026, 8, 6), 0xffffff, x, y, -0.632 - y * 0.02, 0, 0, 0, 1, 1, 0.5); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.add(new THREE.SphereGeometry(0.024, 8, 6), 0xffffff, Math.cos(a) * 0.36, 0.07 + Math.sin(a) * 0.325, -0.53); }
    k.add(new THREE.SphereGeometry(0.07, 12, 8), 0xc42c24, 0, 0.32, -0.4); for (const s of [-1, 1]) k.add(new THREE.ConeGeometry(0.07, 0.24, 10), 0xd8352a, s * 0.13, 0.3, -0.34, -0.5, 0, s * 2.1, 1, 1, 0.4);
  } else if (id === 'cicekk') { // çiçek kolye: boynu saran on üç çiçek
    k.add(new THREE.TorusGeometry(0.34, 0.04, 8, 36), 0x3fae4a, 0, 0.05, -0.5, 0, 0, 0, 1, 0.92, 1); for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2 + Math.PI / 2, x = Math.cos(a) * 0.35, y = 0.05 + Math.sin(a) * 0.33, c = [0xff5aa8, 0xffc928, 0xffffff, 0xff7a3a][i % 4]; for (let j = 0; j < 5; j++) k.add(new THREE.SphereGeometry(0.046, 8, 6), c, x + Math.cos(j * 1.257) * 0.058, y + Math.sin(j * 1.257) * 0.058, -0.555, 0, 0, 0, 1, 1, 0.6); k.add(new THREE.SphereGeometry(0.034, 8, 6), c === 0xffc928 ? 0xd8582a : 0xffc928, x, y, -0.585); }
  } else if (id === 'scarf') {
    const ring = new THREE.TorusGeometry(0.3, 0.075, 10, 32);
    k.add(ring, (f) => (f % 8 < 4 ? 0xd23a33 : 0xf6f0e4), 0, 0.07, -0.5, 0, 0, 0, 1, 0.9, 1);
    const tail = (x, z, ry) => k.add(new THREE.BoxGeometry(0.13, 0.035, 0.42, 1, 1, 4), (f, y) => (f % 8 < 4 ? 0xd23a33 : 0xf6f0e4), x, 0.12, z, -0.25, ry);
    tail(0.2, -0.22, 0.25); tail(0.28, -0.2, 0.5);
  }
  return k.build({ smooth: true });
}
// martıya bütün kostümleri gizli olarak takar; { id: mesh } döner
export function dressGull(gull) {
  const out = {};
  for (const c of COSTUMES) {
    const geo = costumeGeo(c.id); if (!geo) continue; // tüy rengi ayrı (paintGull); süsü varsa o da takılır
    const m = new THREE.Mesh(geo, softMat); // yumuşak gölge: şapkalar, simitler köşeli durmaz
    m.castShadow = true; m.visible = false;
    gull.add(m); out[c.id] = m;
  }
  return out;
}
export const COSTUME_SVG = {
  samuray: '<svg viewBox="0 0 48 48"><path d="M6 36q2-8 6-10h24q4 2 6 10z" fill="#c8262f"/><path d="M11 28a13 13 0 0 1 26 0z" fill="#24305a"/><path d="M9 28h30v4H9z" fill="#1b2444"/><path d="M12 4q0 15 12 15T36 4q-3 10-12 10T12 4z" fill="#ffc23a"/><circle cx="24" cy="22" r="3.4" fill="#e5484d"/></svg>',
  can: '<svg viewBox="0 0 48 48"><path d="M6 8q18 14 36 0" fill="none" stroke="#d8352a" stroke-width="6"/><circle cx="24" cy="29" r="13" fill="#ffc23a"/><path d="M11 27h26" stroke="#e09a1a" stroke-width="3"/><circle cx="24" cy="33" r="3" fill="#3a2410"/><path d="M24 34v8" stroke="#3a2410" stroke-width="2.4"/></svg>',
  gondol: '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="31" rx="21" ry="6.5" fill="#ecd48c"/><path d="M13 30V17q11-4 22 0v13q-11 4-22 0z" fill="#f6e2a4"/><path d="M13 30v-7q11 4 22 0v7q-11 4-22 0z" fill="#d8352a"/><path d="M33 30l9 12-6-1-2 4-5-13z" fill="#d8352a"/></svg>',
  maske: '<svg viewBox="0 0 48 48"><path d="M6 20L2 5l9 9zM42 20l4-15-9 9z" fill="#ff5aa8"/><path d="M9 18l1-14 6 12zM39 18L38 4l-6 12z" fill="#2ac0b8"/><path d="M4 22q10-7 20-1 10-6 20 1 0 14-12 13-5 0-8-6-3 6-8 6Q4 36 4 22z" fill="#7a3ac0" stroke="#ffc23a" stroke-width="2"/><ellipse cx="14" cy="26" rx="5" ry="3.4" fill="#14161c"/><ellipse cx="34" cy="26" rx="5" ry="3.4" fill="#14161c"/></svg>',
  firavun: '<svg viewBox="0 0 48 48"><path d="M24 6q13 0 14 14l5 22H32l-2-17H18l-2 17H5l5-22Q11 6 24 6z" fill="#ffc23a"/><path d="M9 26l-1 5h9l.6-5zM39 26l1 5h-9l-.6-5zM7 35l-1 5h10l.6-5zM41 35l1 5H32l-.6-5zM13 13q11-5 22 0l2 5q-13-5-26 0z" fill="#2a5cc8"/><path d="M24 4v9" stroke="#e09a1a" stroke-width="3.4" stroke-linecap="round"/><circle cx="24" cy="5" r="2" fill="#e5484d"/></svg>',
  yaka: '<svg viewBox="0 0 48 48"><path d="M5 10q19 44 38 0" fill="none" stroke="#d8352a" stroke-width="7"/><path d="M10 9q14 33 28 0" fill="none" stroke="#ffc23a" stroke-width="5"/><path d="M14 8q10 24 20 0" fill="none" stroke="#1fb0a8" stroke-width="5"/><g fill="#ffd868"><circle cx="8" cy="20" r="2.4"/><circle cx="14" cy="30" r="2.4"/><circle cx="24" cy="35" r="2.4"/><circle cx="34" cy="30" r="2.4"/><circle cx="40" cy="20" r="2.4"/></g></svg>',
  tuytac: '<svg viewBox="0 0 48 48"><path d="M24 34Q18 14 24 3q6 11 0 31z" fill="#ff7a28"/><path d="M22 34Q8 20 10 7q10 8 12 27zM26 34Q40 20 38 7 28 15 26 34z" fill="#f0409a"/><path d="M20 35Q4 30 2 17q13 3 18 18zM28 35q16-5 18-18-13 3-18 18z" fill="#18b8b0"/><path d="M10 34q14 7 28 0v7q-14 6-28 0z" fill="#ffc23a"/><path d="M24 33l4 5-4 5-4-5z" fill="#2a5cd0"/></svg>',
  tirol: '<svg viewBox="0 0 48 48"><path d="M31 25q-2-14 8-21 4 12-4 22z" fill="#fdf6e8"/><path d="M33 26q2-10 10-12 0 9-7 13z" fill="#d8303a"/><path d="M12 33l5-18q7-5 12 0l6 18z" fill="#3a7c56"/><path d="M12.500 29h21.500l1 5H11.500z" fill="#d8303a"/><path d="M12.500 29h21.500M11.500 34H35" stroke="#ffc23a" stroke-width="1.800"/><path d="M3 34q20 7 41-1 1 8-20 8T3 34z" fill="#2f6a48"/></svg>',
  kalpk: '<svg viewBox="0 0 48 48"><path d="M14 4l10 12L34 4" fill="none" stroke="#d8303a" stroke-width="3"/><path d="M24 44C4 30 6 13 16 13q6 0 8 6 2-6 8-6c10 0 12 17-8 31z" fill="#9a5a2c"/><path d="M24 39C9 28 10 17 17 17q5 0 7 6 2-6 7-6c7 0 8 11-7 22z" fill="#c07a40" stroke="#fff" stroke-width="2" stroke-dasharray="1 4" stroke-linecap="round"/><circle cx="24" cy="28" r="3" fill="#d8303a"/></svg>',
  melon: '<svg viewBox="0 0 48 48"><path d="M10 30q0-20 14-20t14 20z" fill="#2a2d3a"/><path d="M10 25q14 5 28 0v6H10z" fill="#b02838"/><path d="M3 30q21 8 42 0 1 8-21 8T3 30z" fill="#20222c"/><path d="M16 17q3-4 7-4" stroke="#5a6078" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  monokl: '<svg viewBox="0 0 48 48"><circle cx="20" cy="19" r="12" fill="#bfe8f8" stroke="#ffc23a" stroke-width="4"/><path d="M14 15q3-4 7-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M31 24q10 4 5 11t2 10" fill="none" stroke="#e0a020" stroke-width="2.600" stroke-dasharray="1 4" stroke-linecap="round"/></svg>',
  montera: '<svg viewBox="0 0 48 48"><path d="M13 34V20q0-9 11-9t11 9v14z" fill="#2c2936"/><circle cx="10" cy="26" r="7" fill="#1c1a22"/><circle cx="38" cy="26" r="7" fill="#1c1a22"/><circle cx="10" cy="26" r="3" fill="#d8303a"/><circle cx="38" cy="26" r="3" fill="#d8303a"/><path d="M13 32h22v5q-11 3-22 0z" fill="#d8303a"/><path d="M14 34.500h20" stroke="#ffc23a" stroke-width="2.600" stroke-dasharray="1 4" stroke-linecap="round"/></svg>',
  gul: '<svg viewBox="0 0 48 48"><path d="M24 26v18" stroke="#3a8a44" stroke-width="3"/><path d="M24 40q-10 1-12-8 10-1 12 8zM24 37q10 0 12-9-10 0-12 9z" fill="#4aa050"/><circle cx="24" cy="17" r="13" fill="#d8202e"/><path d="M15 15q4-8 13-6 8 3 5 11-4 6-12 4-7-3-3-9 4-4 8-1 4 4-1 6" fill="none" stroke="#f88a8a" stroke-width="2.400" stroke-linecap="round"/></svg>',
  ressamb: '<svg viewBox="0 0 48 48"><path d="M25 12l2-6 3 1-2 6z" fill="#1c2650"/><path d="M4 24q2-13 22-13 18 0 18 11 0 8-8 10H14Q3 32 4 24z" fill="#2a3a7a"/><path d="M13 29q11 5 23 0v6q-11 5-23 0z" fill="#1c2650"/><circle cx="14" cy="22" r="3.4" fill="#f0506a"/><circle cx="24" cy="17" r="2.6" fill="#ffb02e"/><circle cx="34" cy="22" r="3" fill="#2ab8a8"/><circle cx="25" cy="26" r="2" fill="#7ad05a"/></svg>',
  baget: '<svg viewBox="0 0 48 48"><path d="M6 8q18 14 36 0v5q-18 14-36 0z" fill="#2a4fa0"/><path d="M6 13q18 14 36 0v4q-18 14-36 0z" fill="#fbf6ea"/><path d="M6 17q18 14 36 0v4q-18 14-36 0z" fill="#e2453a"/><path d="M6 40q-3-5 4-9l25-12q7-2 8 3t-5 8L14 42q-6 2-8-2z" fill="#d89a4a"/><path d="M13 32l5 4M20 28.500l5 4M27 25l5 4M34 21.500l4 4" stroke="#f6d89a" stroke-width="2.600" stroke-linecap="round"/></svg>',
  kovboy: '<svg viewBox="0 0 48 48"><path d="M2 25q6 5 11 3 11 5 22 0 5 2 11-3-3 14-22 14T2 25z" fill="#a8683a"/><path d="M12 30q0-20 7-20 3 0 5 3 2-3 5-3 7 0 7 20-12 6-24 0z" fill="#b8763f"/><path d="M12 25q12 5 24 0v5q-12 6-24 0z" fill="#5a3218"/><path d="M24 24l1.5 3 3.4.4-2.5 2.3.7 3.3-3.1-1.6-3.1 1.6.7-3.3-2.5-2.3 3.4-.4z" fill="#ffc23a"/></svg>',
  fular: '<svg viewBox="0 0 48 48"><path d="M5 9q19 13 38 0v9q-4 4-8 5L24 43 13 23q-4-1-8-5z" fill="#d8352a"/><path d="M5 14q19 14 38 0" fill="none" stroke="#a8221a" stroke-width="2"/><g fill="#fff"><circle cx="18" cy="26" r="2"/><circle cx="30" cy="26" r="2"/><circle cx="24" cy="31" r="2"/><circle cx="24" cy="38" r="1.6"/><circle cx="11" cy="15" r="1.6"/><circle cx="37" cy="15" r="1.6"/><circle cx="24" cy="17" r="1.8"/></g></svg>',
  cicekk: '<svg viewBox="0 0 48 48"><path d="M7 9q17 46 34 0" fill="none" stroke="#3fae4a" stroke-width="4"/><g fill="#ff5aa8"><circle cx="8" cy="14" r="5.4"/><circle cx="24" cy="35" r="5.8"/><circle cx="40" cy="14" r="5.4"/></g><g fill="#ffc928"><circle cx="13" cy="26" r="5.4"/><circle cx="35" cy="26" r="5.4"/></g><g fill="#fff"><circle cx="8" cy="14" r="2"/><circle cx="24" cy="35" r="2.2"/><circle cx="40" cy="14" r="2"/><circle cx="13" cy="26" r="2"/><circle cx="35" cy="26" r="2"/></g></svg>',
  ari: '<svg viewBox="0 0 48 48"><path d="M5 27h38" stroke="#e6dcbc" stroke-width="4" stroke-linecap="round"/><path d="M15 26q0-12 9-12t9 12z" fill="#f7f1de"/><rect x="15" y="22" width="18" height="4" fill="#c9a64a"/><path d="M8 29v12M13 29v13M18 29v13M23 29v13M28 29v13M33 29v13M38 29v12" stroke="#3a3f36" stroke-width="1.6"/><ellipse cx="24" cy="10" rx="5" ry="3.6" fill="#ffc21e"/><path d="M22 7v6M26 7v6" stroke="#15151a" stroke-width="1.6"/><ellipse cx="21" cy="5.5" rx="2.6" ry="1.6" fill="#e9f6ff"/><ellipse cx="27" cy="5.5" rx="2.6" ry="1.6" fill="#e9f6ff"/></svg>',
  snorkel: '<svg viewBox="0 0 48 48"><path d="M3 24h42" stroke="#15151a" stroke-width="3"/><rect x="5" y="17" width="17" height="14" rx="4" fill="#ffc21e"/><rect x="26" y="17" width="17" height="14" rx="4" fill="#ffc21e"/><rect x="8" y="20" width="11" height="8" rx="2.5" fill="#9fe3ff"/><rect x="29" y="20" width="11" height="8" rx="2.5" fill="#9fe3ff"/><path d="M10 22h4M31 22h4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M44 30V7" stroke="#ffc21e" stroke-width="4" stroke-linecap="round"/><rect x="41.5" y="3" width="5" height="4" rx="1" fill="#ff6a2a"/></svg>',
  medal: '<svg viewBox="0 0 48 48"><path d="M12 3l9 20h6l9-20h-7l-5 11-5-11z" fill="#d8352a"/><path d="M15.5 3l7 17M32.5 3l-7 17" stroke="#fff" stroke-width="2"/><circle cx="24" cy="32" r="12" fill="#ffc23a"/><circle cx="24" cy="32" r="9.5" fill="none" stroke="#e09a1a" stroke-width="2"/><path d="M24 25.5l2 4.4 4.7.5-3.5 3.2 1 4.7-4.2-2.4-4.2 2.4 1-4.7-3.5-3.2 4.7-.5z" fill="#fff1b0"/></svg>',
  cini: '<svg viewBox="0 0 48 48"><path d="M4 22q10-8 20 2 10-10 20-2-9 0-14 6l-6 4-6-4q-5-6-14-6z" fill="#1f4fa8"/><ellipse cx="24" cy="30" rx="7" ry="9" fill="#fbfaf4"/><circle cx="24" cy="21" r="5" fill="#fbfaf4"/><path d="M24 23l3 4h-6z" fill="#d8352a"/><path d="M24 38v-7" stroke="#2e9a4a" stroke-width="1.6"/><path d="M20.5 31q0-5 3.5-6 3.5 1 3.5 6l-1.7-2-1.8 2.4-1.8-2.4z" fill="#d8352a"/><circle cx="19" cy="35" r="1.4" fill="#2bb3b1"/><circle cx="29" cy="35" r="1.4" fill="#2bb3b1"/></svg>',
  fisher: '<svg viewBox="0 0 48 48"><path d="M14 26q0-14 10-14t10 14z" fill="#8d9455"/><rect x="14" y="22" width="20" height="5" fill="#5e4a2c"/><path d="M4 33q20-12 40 0-20 6-40 0z" fill="#7b8248"/><ellipse cx="32" cy="24" rx="4" ry="2.4" fill="#f08a2c"/><path d="M36 24l4-3v6z" fill="#d8691c"/></svg>',
  buoy: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="none" stroke="#fff" stroke-width="10"/><circle cx="24" cy="24" r="15" fill="none" stroke="#e5484d" stroke-width="10" stroke-dasharray="11.78 11.78" transform="rotate(-22.5 24 24)"/><circle cx="24" cy="24" r="20.5" fill="none" stroke="#e8d2a0" stroke-width="1.6"/></svg>',
  pirate: '<svg viewBox="0 0 48 48"><path d="M4 32q20-28 40 0z" fill="#1b1b22"/><path d="M5 31q19-26 38 0" fill="none" stroke="#ffc23a" stroke-width="2"/><circle cx="24" cy="22" r="4.5" fill="#f6f0e4"/><circle cx="22.4" cy="21.6" r="1" fill="#111"/><circle cx="25.6" cy="21.6" r="1" fill="#111"/><path d="M18 30l12-4M18 26l12 4" stroke="#f6f0e4" stroke-width="2.2" stroke-linecap="round"/></svg>',
  kurye: '<svg viewBox="0 0 48 48"><path d="M4 22q10-8 20 2 10-10 20-2-9 0-14 6l-6 4-6-4q-5-6-14-6z" fill="#1fa834"/><path d="M8 21l14 3M40 21l-14 3" stroke="#fff" stroke-width="2"/><rect x="15" y="24" width="18" height="14" rx="2" fill="#178a2c"/><rect x="15" y="30" width="18" height="2.4" fill="#fff"/><path d="M17 18a7 7 0 0 1 14 0z" fill="#1fa834"/><path d="M41 20l3-2M38 19l3-3" stroke="#ffd21e" stroke-width="2"/></svg>',
  taksi: '<svg viewBox="0 0 48 48"><path d="M4 22q10-8 20 2 10-10 20-2-9 0-14 6l-6 4-6-4q-5-6-14-6z" fill="#f5b800"/><ellipse cx="24" cy="30" rx="8" ry="9" fill="#ffc81e"/><g fill="#15151a"><rect x="16" y="29" width="4" height="3"/><rect x="24" y="29" width="4" height="3"/><rect x="20" y="32" width="4" height="3"/><rect x="28" y="32" width="4" height="3"/></g><rect x="18" y="10" width="12" height="6" rx="1.5" fill="#fff3b0" stroke="#15151a" stroke-width="1.4"/></svg>',
  durum: '<svg viewBox="0 0 48 48"><path d="M6 30l28-14 8 10-28 14z" fill="#ecd9b0"/><path d="M34 16l8 10 3-4-6-9z" fill="#7cc84a"/><circle cx="38" cy="20" r="3" fill="#d62f2a"/><circle cx="41" cy="16" r="2.4" fill="#ffe14d"/><path d="M10 29q6-1 9-5t9-5" stroke="#6a1420" stroke-width="2.4" fill="none"/><path d="M4 31l4-3 2 6z" fill="#5fae38"/><circle cx="18" cy="34" r="1.4" fill="#b5814a"/><circle cx="26" cy="30" r="1.4" fill="#b5814a"/></svg>',
  pacifier: '<svg viewBox="0 0 48 48"><circle cx="24" cy="34" r="9" fill="none" stroke="#ff7fb0" stroke-width="4"/><ellipse cx="24" cy="20" rx="18" ry="11" fill="#7fcfff"/><circle cx="24" cy="20" r="6" fill="#fff"/></svg>',
  bigglasses: '<svg viewBox="0 0 48 48"><circle cx="13" cy="24" r="10" fill="#eaf4ff" stroke="#4a2a16" stroke-width="3.5"/><circle cx="35" cy="24" r="10" fill="#eaf4ff" stroke="#4a2a16" stroke-width="3.5"/><path d="M22 22h4" stroke="#4a2a16" stroke-width="3"/><circle cx="15" cy="25" r="4.5" fill="#111"/><circle cx="33" cy="25" r="4.5" fill="#111"/><circle cx="16" cy="23" r="1.5" fill="#fff"/><circle cx="34" cy="23" r="1.5" fill="#fff"/></svg>',
  chef: '<svg viewBox="0 0 48 48"><rect x="13" y="28" width="22" height="12" rx="2" fill="#e9e9e2"/><circle cx="15" cy="20" r="8" fill="#fff"/><circle cx="33" cy="20" r="8" fill="#fff"/><circle cx="24" cy="15" r="10" fill="#fff"/><path d="M13 28h22" stroke="#d0d0c8" stroke-width="2"/></svg>',
  tophat: '<svg viewBox="0 0 48 48"><path d="M15 6h18l-1 30H16z" fill="#1f1f27"/><rect x="15.6" y="28" width="16.8" height="6" fill="#d23a33"/><ellipse cx="24" cy="38" rx="20" ry="5" fill="#16161c"/></svg>',
  simitcrown: '<svg viewBox="0 0 48 48"><path d="M10 24l3-12 6 8 5-12 5 12 6-8 3 12z" fill="#ffcb45"/><ellipse cx="24" cy="32" rx="19" ry="10" fill="#c8793a"/><ellipse cx="24" cy="31" rx="8" ry="3.5" fill="#5a2f14"/><g fill="#fff2c8"><rect x="10" y="28" width="3" height="1.4"/><rect x="16" y="25" width="3" height="1.4"/><rect x="31" y="25" width="3" height="1.4"/><rect x="36" y="30" width="3" height="1.4"/><rect x="22" y="38" width="3" height="1.4"/><rect x="13" y="35" width="3" height="1.4"/><rect x="31" y="36" width="3" height="1.4"/></g></svg>',
  noelbaba: '<svg viewBox="0 0 48 48"><path d="M9 32C10 16 22 6 33 11c7 3 9 10 8 17l-5-1c0-4-1-6-3-7 3 4 5 8 5 12z" fill="#e0302f"/><rect x="5" y="30" width="36" height="9" rx="4.5" fill="#faf6ee"/><circle cx="39" cy="28" r="5" fill="#fff"/></svg>',
  beanie: '<svg viewBox="0 0 48 48"><path d="M8 32a16 16 0 0 1 32 0z" fill="#2f7fd0"/><path d="M12 22h24M9.5 27h29" stroke="#3a93e8" stroke-width="3"/><rect x="6" y="30" width="36" height="8" rx="4" fill="#f6f0e4"/><circle cx="24" cy="12" r="5" fill="#fff"/></svg>',
  tray: '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="30" rx="21" ry="7" fill="#8a5626"/><ellipse cx="24" cy="28" rx="20" ry="6" fill="#b57a3c"/><g fill="none" stroke="#b8642a" stroke-width="3.4"><ellipse cx="15" cy="24" rx="5" ry="3"/><ellipse cx="25" cy="22" rx="5" ry="3"/><ellipse cx="34" cy="25" rx="5" ry="3"/><ellipse cx="22" cy="28" rx="5" ry="3"/></g><path d="M18 36h12l-2 6h-8z" fill="#f6f0e4"/></svg>',
  hearts: '<svg viewBox="0 0 48 48"><path d="M4 19h40" stroke="#d12f6a" stroke-width="3"/><path d="M13 33l-8-8a4.6 4.6 0 0 1 8-5 4.6 4.6 0 0 1 8 5z" fill="#ff4f8b"/><path d="M35 33l-8-8a4.6 4.6 0 0 1 8-5 4.6 4.6 0 0 1 8 5z" fill="#ff4f8b"/></svg>',
  bowtie: '<svg viewBox="0 0 48 48"><path d="M24 24L6 13v22zM24 24l18-11v22z" fill="#d62f3a"/><rect x="19" y="19" width="10" height="10" rx="3" fill="#9e1b24"/></svg>',
  nazar: '<svg viewBox="0 0 48 48"><path d="M8 6q16 22 32 0" fill="none" stroke="#ffc23a" stroke-width="2"/><circle cx="24" cy="29" r="13" fill="#1f4fbf"/><circle cx="24" cy="29" r="9" fill="#fff"/><circle cx="24" cy="29" r="6" fill="#5fb4ff"/><circle cx="24" cy="29" r="3" fill="#111"/></svg>',
  mint: '<svg viewBox="0 0 48 48"><path d="M4 22q10-8 20 2 10-10 20-2-9 0-14 6l-6 4-6-4q-5-6-14-6z" fill="#5cc9a7"/><ellipse cx="24" cy="29" rx="7" ry="9" fill="#dcfff2"/><circle cx="24" cy="21" r="5" fill="#dcfff2"/><path d="M24 23l3 4h-6z" fill="#f4b52a"/></svg>',
  sunset: '<svg viewBox="0 0 48 48"><path d="M4 22q10-8 20 2 10-10 20-2-9 0-14 6l-6 4-6-4q-5-6-14-6z" fill="#9b5fc0"/><ellipse cx="24" cy="29" rx="7" ry="9" fill="#ffbb85"/><circle cx="24" cy="21" r="5" fill="#ffcf9e"/><path d="M24 23l3 4h-6z" fill="#ffd34d"/></svg>',
  ice: '<svg viewBox="0 0 48 48"><path d="M4 22q10-8 20 2 10-10 20-2-9 0-14 6l-6 4-6-4q-5-6-14-6z" fill="#8fc9ef"/><ellipse cx="24" cy="29" rx="7" ry="9" fill="#eaf6ff"/><circle cx="24" cy="21" r="5" fill="#f6fbff"/><path d="M24 23l3 4h-6z" fill="#bfe6ff"/><path d="M38 34v8M34 38h8M35.2 35.2l5.6 5.6M40.8 35.2l-5.6 5.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
  mustache: '<svg viewBox="0 0 48 48"><path d="M24 22q-6-4-12 0-5 4-9 1 2 8 10 7 7-1 11-6 4 5 11 6 8 1 10-7-4 3-9-1-6-4-12 0z" fill="#2a1a12"/></svg>',
  pink: '<svg viewBox="0 0 48 48"><path d="M4 22q10-8 20 2 10-10 20-2-9 0-14 6l-6 4-6-4q-5-6-14-6z" fill="#e2407f"/><ellipse cx="24" cy="29" rx="7" ry="9" fill="#ff9cc2"/><circle cx="24" cy="21" r="5" fill="#ffb6d3"/><path d="M24 23l3 4h-6z" fill="#f4b52a"/></svg>',
  night: '<svg viewBox="0 0 48 48"><path d="M4 22q10-8 20 2 10-10 20-2-9 0-14 6l-6 4-6-4q-5-6-14-6z" fill="#1e2129"/><ellipse cx="24" cy="29" rx="7" ry="9" fill="#3a3f4c"/><circle cx="24" cy="21" r="5" fill="#3a3f4c"/><path d="M24 23l3 4h-6z" fill="#f4b52a"/></svg>',
  golden: '<svg viewBox="0 0 48 48"><path d="M4 22q10-8 20 2 10-10 20-2-9 0-14 6l-6 4-6-4q-5-6-14-6z" fill="#e0a53a"/><ellipse cx="24" cy="29" rx="7" ry="9" fill="#ffd77a"/><circle cx="24" cy="21" r="5" fill="#ffd77a"/><path d="M24 23l3 4h-6z" fill="#f4b52a"/></svg>',
  fes: '<svg viewBox="0 0 48 48"><path d="M14 40l4-26h12l4 26z" fill="#c62a33"/><path d="M18 14h12l.6 4H17.4z" fill="#9e1b24"/><path d="M24 14q8-2 9 10" stroke="#1a1a1a" stroke-width="2" fill="none"/><path d="M31 23l4 9h-6z" fill="#1a1a1a"/><rect x="11" y="38" width="26" height="4" rx="2" fill="#7a141b"/></svg>',
  glasses: '<svg viewBox="0 0 48 48"><path d="M4 18h40" stroke="#14161c" stroke-width="3"/><rect x="5" y="17" width="16" height="13" rx="5" fill="#14161c"/><rect x="27" y="17" width="16" height="13" rx="5" fill="#14161c"/><path d="M8 20l5 0M30 20l5 0" stroke="#5d6b86" stroke-width="2" stroke-linecap="round"/></svg>',
  scarf: '<svg viewBox="0 0 48 48"><path d="M8 14q16 8 32 0v8q-16 8-32 0z" fill="#d23a33"/><path d="M15 18.5v8M24 20v8M33 18.5v8" stroke="#f6f0e4" stroke-width="3"/><path d="M28 24l6 18h-8l-3-16z" fill="#d23a33"/><path d="M26.6 31h6.4M27.8 36h6.6" stroke="#f6f0e4" stroke-width="3"/></svg>',
  captain: '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="17" rx="19" ry="7" fill="#fff"/><path d="M9 18h30v9H9z" fill="#f6f4ee"/><rect x="9" y="25" width="30" height="6" fill="#1b2738"/><path d="M10 31q14 9 28 0z" fill="#111"/><path d="M24 19l3 3-3 3-3-3z" fill="#ffc23a"/></svg>',
  crown: '<svg viewBox="0 0 48 48"><path d="M8 36l-2-22 10 9 8-14 8 14 10-9-2 22z" fill="#f2b22c"/><rect x="8" y="34" width="32" height="6" rx="2" fill="#d99a1c"/><circle cx="24" cy="29" r="3.2" fill="#e5484d"/><circle cx="14" cy="30" r="2.2" fill="#3aa7ff"/><circle cx="34" cy="30" r="2.2" fill="#3aa7ff"/></svg>',
};

// ---------------- ana menü arka sahnesi: şehri tanıtan yakın manzara ----------------
// Vitrin kamerası martının önünde durup geriye bakar; bu sahne martının gerisinde (+z) onunla birlikte ilerler, yalnız başlık ekranında görünür.
// Üç katman ayrı mesh: ön (kıyı, rıhtım, tekneler), orta (yamaç evleri, simge yapılar), arka (karşı kıyı, dağlar). Kamera salınınca
// farklı hızda kayarlar (main.js TITLE_LAYERS): derinlik hissi. Koordinatlar: x=0 ortası, z=0 suya bakan ön kenar, +z içeri doğru.
// softMat ile çizilir: tepeler, kubbeler, ağaçlar yumuşak gölgeli; kutu evler köşeli kalır.
const vert = fn => Object.assign(fn, { vert: true }); // köşe başına renk: (yüz, y, x, z) => renk; tepe ve ağaçta yumuşak geçiş
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, z) => {
  const xi = Math.floor(x), zi = Math.floor(z), u = x - xi, v = z - zi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const n0 = hash(xi, zi) + (hash(xi + 1, zi) - hash(xi, zi)) * a, n1 = hash(xi, zi + 1) + (hash(xi + 1, zi + 1) - hash(xi, zi + 1)) * a;
  return n0 + (n1 - n0) * b;
};
const fbm = (x, z) => vnoise(x, z) * 0.6 + vnoise(x * 2.3 + 5, z * 2.3) * 0.3 + vnoise(x * 5.1, z * 5.1 + 9) * 0.1;
const _ca = new THREE.Color(), _cb = new THREE.Color();
export const mixHex = (a, b, t) => { // Color.setHex(a).lerp(setHex(b), t).getHex() ile birebir aynı; sRGB → lineer çevrimi tablodan (menü manzarası kurulumu hızlansın)
  t = Math.min(1, Math.max(0, t));
  const ar = LIN[(a >> 16) & 255], ag = LIN[(a >> 8) & 255], ab = LIN[a & 255];
  _ca.r = ar + (LIN[(b >> 16) & 255] - ar) * t; _ca.g = ag + (LIN[(b >> 8) & 255] - ag) * t; _ca.b = ab + (LIN[b & 255] - ab) * t;
  return _ca.getHex();
};
const bump = (x, z, cx, cz, rx, rz) => Math.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2));
const ramp = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function terrain(k, x0, x1, z0, z1, nx, nz, hAt, colAt) { // yükseklik alanı: yumuşak normaller, renk yükseklik ve gürültüden
  k.addMade(() => { // tembel kurulumda yükseklik hesabı da kuyrukta çalışır
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, hAt(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, vert((f, y, x, z) => colAt(x, y, z)));
}
function scatter(x0, x1, z0, z1, step, keep) { // düzensiz ızgara: sıralar kayar, aralıklar oynar
  const out = [];
  for (let z = z0; z < z1; z += step * rand(0.8, 1.15)) for (let x = x0 + rand(0, step); x < x1; x += step * rand(0.7, 1.4)) {
    const px = x + rand(-0.3, 0.3) * step, pz = z + rand(-0.3, 0.3) * step;
    if (!keep || keep(px, pz)) out.push([px, pz]);
  }
  return out;
}
const HOUSE_COLS = [0xf1e3c8, 0xe9c9a6, 0xf3d9d0, 0xd9e1d0, 0xf6eee0, 0xe7b98f, 0xcfd8e3, 0xf0d58c, 0xe8a98a, 0xf4e6b8, 0xdcc6e0];
const ROOF_COLS = [0xc0533a, 0xb4482f, 0xcf6a45, 0xa9503c, 0xd27a52];
const ROOF = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4); // tabanı 1×1 kare, kutuyla hizalı
// yamaç evleri: temel toprağa gömülür, kırma çatı ya da düz dam, kıyıya bakan cephede pencereler (bazıları yanık)
function houses(k, pts, hAt, o = {}) {
  const [h0, h1] = o.h || [3.2, 7.5], flat = o.flat ?? 0.3, haze = o.haze || 0, hz = c => (haze ? mixHex(c, o.hazeCol, haze) : c);
  for (const [x, z] of pts) {
    const y = hAt(x, z), w = rand(2.8, 5.2) * (o.s || 1), d = rand(2.8, 4.6) * (o.s || 1), h = rand(h0, h1), ry = rand(-0.2, 0.2);
    k.add(new THREE.BoxGeometry(w, h + 2.5, d), hz(pick(o.cols || HOUSE_COLS)), x, y + h / 2 - 1.25, z, 0, ry);
    if (Math.random() > flat) k.add(ROOF, hz(pick(o.roofs || ROOF_COLS)), x, y + h + 0.75, z, 0, ry, 0, w + 0.5, rand(1.2, 2), d + 0.5);
    else k.add(new THREE.BoxGeometry(w + 0.3, 0.35, d + 0.3), hz(o.slab ?? 0xd9c7a5), x, y + h - 0.05, z, 0, ry);
    if (o.win === false) continue;
    const c = Math.cos(ry), s = Math.sin(ry), nw = Math.max(1, Math.floor(w / 1.7)), nf = Math.max(1, Math.floor(h / 2.3));
    for (let f = 0; f < nf; f++) for (let i = 0; i < nw; i++) {
      const lx = (i - (nw - 1) / 2) * (w / nw), lz = -d / 2 - 0.04, lit = Math.random() < (o.lit || 0.12);
      k.add(new THREE.PlaneGeometry(0.75, 1.05), hz(lit ? 0xf6d78e : 0x4d6684), x + lx * c + lz * s, y + 1.2 + f * 2.2, z - lx * s + lz * c, 0, ry + Math.PI);
    }
  }
}
function tree(k, x, y, z, s = 1, haze = 0, hc = 0) { // yuvarlak taç: iki üç top, alt yüzü gölgede koyu
  k.add(new THREE.CylinderGeometry(0.25 * s, 0.35 * s, 2.2 * s, 5), 0x6b5038, x, y + 1.1 * s, z);
  const c = pick([0x4f7d3a, 0x5b8a41, 0x467334, 0x6a9046]);
  for (let i = 0; i < 3; i++) k.add(new THREE.IcosahedronGeometry(rand(1.3, 1.9) * s, 1), vert((f, yy) => mixHex(mixHex(0x2c4a24, c, (yy - y - 1.6 * s) / (2.6 * s)), hc, haze)), x + rand(-1, 1) * s, y + rand(2.6, 3.6) * s, z + rand(-1, 1) * s);
}
const cypress = (k, x, y, z, h) => k.add(new THREE.ConeGeometry(h * 0.15, h, 8), vert((f, yy) => mixHex(0x1f3a22, 0x416e3c, (yy - y) / h)), x, y + h / 2 - 0.3, z);
function mosque(k, x, y, z, s = 1, o = {}) { // kare gövde, kasnaklı ana kubbe, yarım kubbeler, şerefeli kurşun külahlı minareler
  const wall = o.wall || 0xe9e2d4, lead = o.lead || 0x8c9cad, cone = o.cone || 0x7f90a3;
  k.add(new THREE.BoxGeometry(18 * s, 7 * s, 16 * s), wall, x, y + 3.5 * s, z);
  k.add(new THREE.BoxGeometry(14 * s, 3 * s, 12 * s), wall, x, y + 8 * s, z);
  k.add(new THREE.CylinderGeometry(6.4 * s, 6.8 * s, 2.4 * s, 24), mixHex(wall, 0x000000, 0.05), x, y + 10.2 * s, z);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; k.add(new THREE.PlaneGeometry(0.7 * s, 1.2 * s), 0x55657a, x + Math.sin(a) * 6.62 * s, y + 10.2 * s, z + Math.cos(a) * 6.62 * s, 0, a); }
  k.add(new THREE.SphereGeometry(6.3 * s, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), lead, x, y + 11.3 * s, z);
  k.add(new THREE.CylinderGeometry(0.12 * s, 0.12 * s, 2.4 * s, 4), 0xd9b24a, x, y + 18.6 * s, z);
  for (const [dx, dz] of [[-6, 0], [6, 0], [0, -6], [0, 6]]) k.add(new THREE.SphereGeometry(3 * s, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), lead, x + dx * s, y + 9 * s, z + dz * s);
  for (const [dx, dz] of [[-7, -6], [7, -6], [-7, 6], [7, 6]]) k.add(new THREE.SphereGeometry(1.6 * s, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), lead, x + dx * s, y + 7 * s, z + dz * s);
  for (const [dx, dz, h] of o.minarets || [[-11, -9, 30], [11, -9, 30], [-11, 9, 26], [11, 9, 26]]) {
    const mx = x + dx * s, mz = z + dz * s;
    k.add(new THREE.CylinderGeometry(0.62 * s, 0.85 * s, h * s, 12), 0xf1ebdf, mx, y + h * s / 2, mz);
    for (const f of h > 28 ? [0.62, 0.8] : [0.76]) k.add(new THREE.CylinderGeometry(1.15 * s, 0.75 * s, 0.6 * s, 12), 0xd9cfbc, mx, y + h * s * f, mz);
    k.add(new THREE.ConeGeometry(0.72 * s, 4.6 * s, 12), cone, mx, y + (h + 2.3) * s, mz);
  }
}
const palm = (k, x, y, z, h) => { // eğik gövde, sarkık yapraklar
  const lean = rand(-0.12, 0.12), tx = x + Math.sin(lean) * h;
  k.add(new THREE.CylinderGeometry(0.26, 0.42, h, 7), vert((f, yy) => mixHex(0x7a5b3e, 0x9c7b55, (yy - y) / h)), x + Math.sin(lean) * h / 2, y + h / 2, z, 0, 0, -lean);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + rand(-0.3, 0.3); k.add(new THREE.ConeGeometry(0.55, 4.4, 4), (i % 2 ? 0x4f8a3c : 0x3f7a33), tx + Math.sin(a) * 1.8, y + h - 0.4, z + Math.cos(a) * 1.8, Math.cos(a) * 1.95, 0, -Math.sin(a) * 1.95, 1, 1, 0.25); }
};
function boat(k, x, z, ry) { // rıhtıma bağlı kayık: renkli gövde, beyaz kamara, kısa direk
  const c = pick([0x2f6fa8, 0xc0392b, 0x2e8b6a, 0xe0a030, 0xf4f1e8, 0x3d5a8a]), L = rand(4.5, 7);
  k.add(new THREE.BoxGeometry(2.1, 1.1, L, 1, 2, 1), (f, y) => (y < 0.15 ? 0x2a2e36 : c), x, 0.15, z, 0, ry);
  k.add(new THREE.BoxGeometry(1.6, 1, L * 0.35), 0xf4f1e8, x - Math.sin(ry) * L * 0.12, 1.2, z - Math.cos(ry) * L * 0.12, 0, ry);
  if (Math.random() < 0.6) k.add(new THREE.CylinderGeometry(0.06, 0.08, 4, 4), 0xe8e2d2, x + Math.sin(ry) * L * 0.2, 2.6, z + Math.cos(ry) * L * 0.2);
}
function gulet(k, x, z, ry, s = 1, sail = 0xf2ead8, hull = 0x8a5a34, tente = 0) { // ahşap gövde, beyaz bant, iki direk, toplu yelken; tente: kıçta renkli gölgelik
  k.add(new THREE.BoxGeometry(3.2 * s, 1.6 * s, 13 * s, 1, 2, 1), (f, y) => (y < 0.3 ? 0x5c3a22 : hull), x, 0.3, z, 0, ry);
  k.add(new THREE.ConeGeometry(1.6 * s, 4 * s, 4).rotateX(-Math.PI / 2).rotateY(Math.PI / 4), hull, x - Math.sin(ry) * 8.4 * s, 0.6, z - Math.cos(ry) * 8.4 * s, 0, ry, 0, 1, 0.5, 1);
  k.add(new THREE.BoxGeometry(2.4 * s, 1.2 * s, 5 * s), 0xf4efe2, x + Math.sin(ry) * 2.5 * s, 1.6, z + Math.cos(ry) * 2.5 * s, 0, ry);
  if (tente) {
    k.add(new THREE.BoxGeometry(3 * s, 0.25 * s, 4.6 * s), tente, x + Math.sin(ry) * 3.6 * s, 3.9 * s, z + Math.cos(ry) * 3.6 * s, 0, ry);
    for (const [a, b] of [[-1.3, 1.6], [1.3, 1.6], [-1.3, 5.6], [1.3, 5.6]]) k.add(new THREE.CylinderGeometry(0.06 * s, 0.06 * s, 2.2 * s, 4), 0xe8e4da, x + (Math.cos(ry) * a + Math.sin(ry) * b) * s, 2.8 * s, z + (-Math.sin(ry) * a + Math.cos(ry) * b) * s);
  }
  for (const [o, h] of [[-2.8, 11], [2, 8]]) {
    k.add(new THREE.CylinderGeometry(0.1 * s, 0.14 * s, h * s, 6), 0x5a4030, x + Math.sin(ry) * o * s, 1 + h * s / 2, z + Math.cos(ry) * o * s);
    k.add(new THREE.CylinderGeometry(0.4 * s, 0.4 * s, h * 0.55 * s, 8), sail, x + Math.sin(ry) * (o + 0.3) * s, 2.6 + h * s * 0.3, z + Math.cos(ry) * (o + 0.3) * s, 0, 0, 0);
  }
}
function millK(k, x, y, z, s, a) { // uzak sırtta yel değirmeni: beyaz gövde, ahşap külah, kanatlar kameraya (-z) bakar
  k.add(new THREE.CylinderGeometry(1.45 * s, 1.75 * s, 6.4 * s, 12), 0xf6f3ec, x, y + 3.2 * s, z);
  k.add(new THREE.ConeGeometry(1.75 * s, 2.3 * s, 12), 0x6e4b30, x, y + 7.55 * s, z);
  k.add(new THREE.SphereGeometry(0.35 * s, 8, 6), 0x5a4030, x, y + 6.2 * s, z - 1.9 * s);
  for (let i = 0; i < 4; i++) { const b = a + i * Math.PI / 2; k.add(new THREE.BoxGeometry(0.9 * s, 4.4 * s, 0.1 * s), 0xfbf8f0, x + Math.sin(b) * 2.3 * s, y + 6.2 * s + Math.cos(b) * 2.3 * s, z - 2 * s, 0, 0, -b); }
}
function ckClock(k, x, y, z, s = 1) { // Çanakkale Saat Kulesi: kare gövde, beş kat, köşe taşları ve kat silmeleri, en üst katta dört kadran, dört yüzlü kurşun külah
  const STONE = 0xeee4cf, BAND = 0xa89a82;
  k.add(new THREE.BoxGeometry(5.8 * s, 1.6 * s, 5.8 * s), 0xcfc4ae, x, y + 0.6 * s, z);
  let yy = y + 1.4 * s;
  [[4.2, 5], [3.9, 4.2], [3.7, 4.2], [3.5, 4.2], [3.6, 3.6]].forEach(([w, h], i) => {
    k.add(new THREE.BoxGeometry(w * s, h * s, w * s), STONE, x, yy + h * s / 2, z);
    k.add(new THREE.BoxGeometry((w + 0.5) * s, 0.35 * s, (w + 0.5) * s), BAND, x, yy + h * s, z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(new THREE.BoxGeometry(0.42 * s, h * s, 0.42 * s), BAND, x + sx * w / 2 * s, yy + h * s / 2, z + sz * w / 2 * s);
    for (let a = 0; a < 4; a++) {
      const ang = a * Math.PI / 2, d = (w / 2 + 0.04) * s, px = Math.sin(ang), pz = Math.cos(ang);
      if (i < 4) k.add(archShape(0.9 * s, 1.9 * s), 0x5a4a3a, x + px * d, yy + h * 0.28 * s, z + pz * d, 0, ang);
      else { k.add(new THREE.CircleGeometry(1.3 * s, 20), 0x2e2926, x + px * d, yy + h * 0.5 * s, z + pz * d, 0, ang); k.add(new THREE.CircleGeometry(1.1 * s, 20), 0xfffdf6, x + px * (d + 0.04 * s), yy + h * 0.5 * s, z + pz * (d + 0.04 * s), 0, ang); }
    }
    yy += h * s;
  });
  k.add(new THREE.ConeGeometry(3 * s, 4.6 * s, 4), 0x7f8c99, x, yy + 2.6 * s, z, 0, Math.PI / 4);
  k.add(new THREE.CylinderGeometry(0.08 * s, 0.1 * s, 1.8 * s, 5), 0xd9b24a, x, yy + 5.6 * s, z);
}
function kilitbahir(k, x, y, z, s, c1, c2) { // Kilitbahir Kalesi: yonca planlı iç kale (üç yuvarlak yaprak, ortada yüksek kule), dışta kalp biçimli sur (sivri ucu denize)
  for (let i = 0; i < 3; i++) { const a = Math.PI + i * 2 * Math.PI / 3; k.add(new THREE.CylinderGeometry(5.2 * s, 5.8 * s, 13 * s, 16), c1, x + Math.sin(a) * 4.6 * s, y + 6.5 * s, z + Math.cos(a) * 4.6 * s); }
  k.add(new THREE.BoxGeometry(8 * s, 22 * s, 8 * s), c2, x, y + 11 * s, z);
  for (let t = -3; t <= 3; t += 2) for (const sd of [-1, 1]) { k.add(new THREE.BoxGeometry(1 * s, 1.2 * s, 0.7 * s), c2, x + t * s, y + 22.6 * s, z + sd * 3.7 * s); k.add(new THREE.BoxGeometry(0.7 * s, 1.2 * s, 1 * s), c2, x + sd * 3.7 * s, y + 22.6 * s, z + t * s); }
  const hp = t => [x + 1.45 * s * 16 * Math.sin(t) ** 3, z + 1.45 * s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
  for (let i = 0; i < 16; i++) {
    const [ax, az] = hp(i / 16 * Math.PI * 2), [bx, bz] = hp((i + 1) / 16 * Math.PI * 2), L = Math.hypot(bx - ax, bz - az);
    k.add(new THREE.BoxGeometry(L + 0.6 * s, 7 * s, 1.8 * s), c1, (ax + bx) / 2, y + 3.5 * s, (az + bz) / 2, 0, -Math.atan2(bz - az, bx - ax));
    if (i % 4 === 2) k.add(new THREE.CylinderGeometry(2.6 * s, 2.9 * s, 9 * s, 12), c2, ax, y + 4.5 * s, az);
  }
}
function abide(k, x, y, z, s, c) { // Şehitler Abidesi: dört kare ayak üstünde kare tabla (yalnız sade silüet)
  k.add(new THREE.BoxGeometry(30 * s, 2.4 * s, 30 * s), mixHex(c, 0x000000, 0.1), x, y + 0.8 * s, z);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add(new THREE.BoxGeometry(3.8 * s, 36 * s, 3.8 * s), c, x + a * 9.4 * s, y + 20 * s, z + b * 9.4 * s);
  k.add(new THREE.BoxGeometry(24 * s, 6 * s, 24 * s), c, x, y + 41 * s, z);
}
function br15Towers(k, x0, z0, x1, z1, deck, top, c, haze) { // menüde uzak 1915 Köprüsü: iki kırmızı kule (iki bacak, kirişler), tabliye ve asma kablolar
  const col = cc => mixHex(cc, haze, 0.1), dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ry = -Math.atan2(dz, dx);
  for (const [tx, tz] of [[x0, z0], [x1, z1]]) {
    for (const sd of [-1, 1]) k.add(new THREE.BoxGeometry(2.6, top, 2.6), col(c), tx - uz * sd * 6, top / 2 - 1, tz + ux * sd * 6);
    for (const y of [deck - 1.5, top * 0.55, top - 3]) k.add(new THREE.BoxGeometry(2.4, 2.6, 14), col(mixHex(c, 0x000000, 0.15)), tx, y, tz, 0, ry);
  }
  const ext = 150;
  k.add(new THREE.BoxGeometry(L + 2 * ext, 1.6, 9), col(0xc8ccd2), (x0 + x1) / 2, deck, (z0 + z1) / 2, 0, ry);
  for (const sd of [-1, 1]) {
    const ox = -uz * sd * 5, oz = ux * sd * 5;
    for (const [ax, az, ay, bx, bz, by, low] of [[x0, z0, top - 1, x1, z1, top - 1, deck + 2], [x0 - ux * ext, z0 - uz * ext, deck, x0, z0, top - 1, (deck + top) / 2 - 8], [x1, z1, top - 1, x1 + ux * ext, z1 + uz * ext, deck, (deck + top) / 2 - 8]]) {
      const c3 = new THREE.QuadraticBezierCurve3(new THREE.Vector3(ax + ox, ay, az + oz), new THREE.Vector3((ax + bx) / 2 + ox, 2 * low - (ay + by) / 2, (az + bz) / 2 + oz), new THREE.Vector3(bx + ox, by, bz + oz));
      k.add(new THREE.TubeGeometry(c3, 30, 0.5, 4), col(0xe6e1d8));
      for (let i = 1; i < 16; i++) { const p = c3.getPoint(i / 16); if (p.y - deck > 1.5) k.add(new THREE.BoxGeometry(0.25, p.y - deck, 0.25), col(0xe6e1d8), p.x, (p.y + deck) / 2, p.z); }
    }
  }
}
function quay(k, x0, x1, top, wet, stone) { // taş rıhtım: suya inen ıslak bant, kenar taşı, babalar, fenerler
  const w = x1 - x0, cx = (x0 + x1) / 2;
  k.add(new THREE.BoxGeometry(w, 2.4, 9, 1, 2, 1), (f, y) => (y < -0.2 ? wet : stone), cx, -0.2, 4.5);
  k.add(new THREE.BoxGeometry(w, 0.35, 0.9), mixHex(stone, 0xffffff, 0.25), cx, 1.15, 0.45);
  k.add(new THREE.BoxGeometry(w, 0.3, 18), top, cx, 1.05, 9); // gezinti yolu yamacın eteğinin altına girer: katmanlar kayınca aralık görünmez
  for (let x = x0 + 3; x < x1; x += rand(5, 9)) k.add(new THREE.CylinderGeometry(0.3, 0.34, 1, 8), 0x2c2f38, x, 1.5, 1.1);
  for (let x = x0 + 8; x < x1; x += rand(16, 24)) {
    k.add(new THREE.CylinderGeometry(0.14, 0.2, 5, 6), 0x2d3240, x, 3.5, 2.2);
    k.add(new THREE.SphereGeometry(0.5, 10, 8), 0xfff1c8, x, 6.2, 2.2);
  }
}
const ferryAt = (k, x, z, ry) => { // iskeleye yanaşmış vapur: beyaz gövde, siyah-kırmızı bant, baca
  k.add(new THREE.BoxGeometry(5.6, 2.4, 22), (f, y) => (y < 0.7 ? 0x22262e : y < 1.2 ? 0xc0392b : 0xf6f3ea), x, 0.6, z, 0, ry);
  k.add(new THREE.BoxGeometry(4.6, 2.6, 14), 0xf6f3ea, x, 3.1, z, 0, ry);
  for (let i = -5; i <= 5; i++) k.add(new THREE.PlaneGeometry(0.9, 0.9), 0x41556e, x + Math.sin(ry) * i * 1.2 + Math.cos(ry) * 2.33, 3.3, z + Math.cos(ry) * i * 1.2 - Math.sin(ry) * 2.33, 0, ry + Math.PI / 2);
  k.add(new THREE.CylinderGeometry(0.8, 0.9, 3.2, 14), (f, y) => (y > 5.6 ? 0x22262e : 0xf6f3ea), x, 5.6, z);
};
const SOFT = { smooth: true };
const chunks = (a, n) => { const out = []; for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); return out; }; // menü manzarası: ev dizisi parça parça kurulur (arada durulur)
const TSOFT = { smooth: true, lazy: true }; // menü manzarasının üç katmanı: tembel kurulumda kuyrukta biter (iç yardımcılar ve önbelleğe girenler hemen kurulur)
// Konak Saat Kulesi: krem mermer sekizgen dört kat, köşelerde ince sütunlar, her yüzde kemerli pencere (çerçeveli),
// üçüncü katta dört saat kadranı, açık fener katı, kurşun kubbe ve hilalli alem; basamaklı kaide ve dört köşede kubbeli çeşme.
// Sekizgenler düz gölgeli: yumuşak normal onları yuvarlak silindir gibi gösteriyordu. Başlık sahnesinde 0.4 ölçekle uzaktan okunur.
function octPrism(rTop, rBot, h) { const g = new THREE.CylinderGeometry(rTop, rBot, h, 8).toNonIndexed(); g.computeVertexNormals(); return g; }
function archShape(w, h) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0);
  return new THREE.ShapeGeometry(s, 6);
}
function konakTower(k, cx, cy, cz) {
  const BODY = 0xf4e6c8, TRIM = 0xfffaf0, FRAME = 0xd6b07a, HOLE = 0x5a4434, COL = 0xfff4e2, DARK = 0x2e2926;
  k.add(octPrism(5.4, 5.9, 0.8), 0xd9ccb0, cx, cy + 0.4, cz, 0, Math.PI / 8);   // basamaklı kaide
  k.add(octPrism(4.3, 4.6, 0.7), 0xe6dac0, cx, cy + 1.15, cz, 0, Math.PI / 8);
  const floors = [[3.3, 7, 1.5], [2.8, 6, 9.0], [2.35, 5, 15.6], [1.8, 3.4, 21.2]];
  floors.forEach(([r, h, y0], fi) => {
    k.add(octPrism(r * 0.97, r, h), BODY, cx, cy + y0 + h / 2, cz);
    k.add(octPrism(r + 0.42, r + 0.28, 0.5), TRIM, cx, cy + y0 + h + 0.25, cz);            // kat silmesi
    k.add(octPrism(r + 0.12, r + 0.12, 0.25), FRAME, cx, cy + y0 + 0.12, cz);             // taban bandı
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.add(new THREE.CylinderGeometry(0.15, 0.17, h, 6), COL, cx + Math.sin(a) * r, cy + y0 + h / 2, cz + Math.cos(a) * r); } // köşe sütunları
    const fw = 2 * r * Math.sin(Math.PI / 8), d = r * Math.cos(Math.PI / 8);
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + (i / 8) * Math.PI * 2, sx = Math.sin(a), sz = Math.cos(a);
      if (fi === 2 && i % 2 === 0) { // saat kadranı
        const rc = fw * 0.4, y = cy + y0 + h * 0.52;
        k.add(new THREE.CircleGeometry(rc + 0.16, 20), DARK, cx + sx * (d + 0.03), y, cz + sz * (d + 0.03), 0, a);
        k.add(new THREE.CircleGeometry(rc, 20), 0xfffdf6, cx + sx * (d + 0.06), y, cz + sz * (d + 0.06), 0, a);
        k.add(new THREE.BoxGeometry(0.09, rc * 0.75, 0.02), DARK, cx + sx * (d + 0.08), y + rc * 0.3, cz + sz * (d + 0.08), 0, a);
        k.add(new THREE.BoxGeometry(0.09, rc * 0.55, 0.02), DARK, cx + sx * (d + 0.08) + Math.cos(a) * rc * 0.2, y - rc * 0.1, cz + sz * (d + 0.08) - Math.sin(a) * rc * 0.2, 0, a, 1.1);
        continue;
      }
      const w = fw * (fi === 3 ? 0.66 : 0.5), ah = h * (fi === 3 ? 0.7 : 0.6), y = cy + y0 + h * (fi === 3 ? 0.12 : 0.2);
      k.add(archShape(w + 0.3, ah + 0.22), FRAME, cx + sx * (d + 0.03), y - 0.08, cz + sz * (d + 0.03), 0, a);  // kemer çerçevesi
      k.add(archShape(w, ah), HOLE, cx + sx * (d + 0.06), y, cz + sz * (d + 0.06), 0, a);
    }
  });
  const top = cy + 24.6 + 0.5;
  k.add(octPrism(1.95, 1.95, 0.5), TRIM, cx, top + 0.25, cz);
  k.add(new THREE.SphereGeometry(1.75, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x7d8b9a, cx, top + 0.5, cz, 0, 0, 0, 1, 1.15, 1); // kurşun kubbe
  k.add(new THREE.CylinderGeometry(0.07, 0.1, 1.2, 6), 0xd9b24a, cx, top + 2.7, cz);
  k.add(new THREE.SphereGeometry(0.2, 8, 6), 0xd9b24a, cx, top + 2.6, cz);
  k.add(new THREE.TorusGeometry(0.34, 0.08, 6, 14, Math.PI * 1.35), 0xd9b24a, cx, top + 3.55, cz, 0, Math.PI / 2, Math.PI * 0.82); // hilal
  for (let i = 0; i < 4; i++) { // köşelerde çeşmeler: sekizgen havuz, ince sütun, küçük kubbe
    const a = Math.PI / 4 + (i / 4) * Math.PI * 2, x = cx + Math.sin(a) * 5.3, z = cz + Math.cos(a) * 5.3;
    k.add(octPrism(1.05, 1.15, 0.9), 0xe6dac0, x, cy + 0.45, z);
    k.add(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 12), 0x7fb6c9, x, cy + 0.92, z);
    k.add(new THREE.CylinderGeometry(0.14, 0.18, 2.2, 6), COL, x, cy + 1.9, z);
    k.add(new THREE.SphereGeometry(0.55, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0x8d9aa7, x, cy + 3.0, z);
  }
}
export const TITLE_SETS = {
  *istanbul() { // ön: Karaköy rıhtımı, iskele, vapur, kayıklar · orta: Galata yamacı ve kulesi · arka: tarihi yarımada, Süleymaniye, Ayasofya
    const near = new Kit(), mid = new Kit(), far = new Kit(); yield;
    quay(near, -330, 330, 0xcfc4ae, 0x5f5a50, 0xb9ad98); yield;
    for (let x = -320; x < 320; x += rand(10, 18)) { if (Math.abs(x + 22) > 18) tree(near, x, 1.2, rand(10, 13), rand(0.85, 1.15)); yield; }
    // Karaköy iskelesi: krem bina, kurşun çatı, saat kulesi, suya uzanan iskele
    near.add(new THREE.BoxGeometry(24, 6, 9), 0xf0e4cc, -22, 4, 8); yield;
    near.add(new THREE.BoxGeometry(25, 0.6, 10), 0xd2c3a6, -22, 7.2, 8); yield;
    near.add(ROOF, 0x7d8b9a, -22, 9, 8, 0, 0, 0, 24.5, 3, 9.5); yield;
    near.add(new THREE.BoxGeometry(3, 6, 3), 0xf0e4cc, -22, 12, 6); yield;
    near.add(new THREE.CircleGeometry(0.9, 16), 0xfdfaf2, -22, 13, 4.48, 0, Math.PI); yield;
    near.add(ROOF, 0x7d8b9a, -22, 16, 6, 0, 0, 0, 3.6, 2.4, 3.6); yield;
    for (let i = -4; i <= 4; i++) near.add(new THREE.PlaneGeometry(1.6, 2.6), 0x4d6684, -22 + i * 2.6, 3.4, 3.46, 0, Math.PI); yield;
    near.add(new THREE.BoxGeometry(10, 0.8, 12), 0xb0a48e, -22, 0.6, -5); yield;
    ferryAt(near, -22, -14.5, Math.PI / 2 - 0.05); yield;
    for (const [x0, n] of [[-120, 5], [40, 6], [150, 4]]) for (let i = 0; i < n; i++) boat(near, x0 + i * rand(3.2, 4.4), -3.4, rand(-0.12, 0.12)); yield;
    // Galata yamacı: kıyıdan yükselen tepe, sık evler, ağaç kümeleri, servi
    const hM = (x, z) => -1 + ramp(12, 26, z) * ramp(40, 5, x) * (30 * bump(x, z, -70, 75, 110, 48) + 16 * bump(x, z, -240, 85, 95, 55) + fbm(x * 0.035, z * 0.035) * 6); yield;
    terrain(mid, -340, 45, 10, 130, 96, 40, hM, (x, y, z) => { const n = fbm(x * 0.05 + 3, z * 0.05); return mixHex(mixHex(0xb9a684, 0xa79c78, y / 30), 0x6d8a4c, ramp(0.55, 0.7, n)); }); yield;
    const gx = -58, gz = 62, gy = hM(gx, gz); yield;
    for (const c of chunks(scatter(-335, 32, 16, 118, 7.2, (x, z) => hM(x, z) > 0.6 && Math.hypot(x - gx, z - gz) > 9 && fbm(x * 0.05 + 3, z * 0.05) < 0.6), 24)) { houses(mid, c, hM, { lit: 0.16 }); yield; }
    for (const [x, z] of scatter(-330, 30, 20, 115, 13, (x, z) => hM(x, z) > 1 && fbm(x * 0.05 + 3, z * 0.05) > 0.56)) { Math.random() < 0.35 ? cypress(mid, x, hM(x, z), z, rand(6, 9)) : tree(mid, x, hM(x, z), z, rand(0.9, 1.3)); yield; }
    // Galata Kulesi: taş gövde, pencereler, seyir şerefesi, kurşun külah
    mid.add(new THREE.CylinderGeometry(4.4, 4.9, 4, 24), 0xc9b79b, gx, gy + 2, gz); yield;
    mid.add(new THREE.CylinderGeometry(3.6, 4, 22, 24), 0xd5c4a6, gx, gy + 15, gz); yield;
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; for (const yy of [8, 14, 20]) mid.add(new THREE.PlaneGeometry(0.7, 1.4), 0x3d4a5e, gx + Math.sin(a) * 3.86, gy + yy, gz + Math.cos(a) * 3.86, 0, a); } yield;
    mid.add(new THREE.CylinderGeometry(4.3, 3.7, 1, 24), 0xb9a78b, gx, gy + 26.4, gz); yield;
    mid.add(new THREE.CylinderGeometry(3.4, 3.4, 3.2, 24), 0xe6dccb, gx, gy + 28.4, gz); yield;
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; mid.add(new THREE.PlaneGeometry(1, 2), 0x2f3a4a, gx + Math.sin(a) * 3.42, gy + 28.4, gz + Math.cos(a) * 3.42, 0, a); } yield;
    mid.add(new THREE.ConeGeometry(3.9, 9, 24), 0x56708c, gx, gy + 34.5, gz); yield;
    mid.add(new THREE.SphereGeometry(0.45, 10, 8), 0xd9b24a, gx, gy + 39.3, gz); yield;
    // tarihi yarımada: Haliç'in ardında, sise karışan tepe; Yeni Cami kıyıda, Süleymaniye tepede, Ayasofya burunda
    const HZ = 0xe2cbd0, hz = c => mixHex(c, HZ, 0.3); yield;
    const hF = (x, z) => -1 + ramp(80, 100, z) * ramp(10, 45, x) * (20 * bump(x, z, 130, 140, 80, 50) + 15 * bump(x, z, 270, 150, 70, 50) + fbm(x * 0.03, z * 0.03) * 6); yield;
    terrain(far, 0, 420, 78, 240, 84, 32, hF, (x, y) => hz(mixHex(0xc0ab8c, 0xa9a27e, y / 22))); yield;
    for (const c of chunks(scatter(25, 410, 92, 220, 9, (x, z) => hF(x, z) > 0.6 && Math.hypot(x - 130, z - 140) > 18 && Math.hypot(x - 72, z - 104) > 12 && Math.hypot(x - 270, z - 150) > 18), 24)) { houses(far, c, hF, { win: false, haze: 0.3, hazeCol: HZ }); yield; }
    mosque(far, 72, hF(72, 104), 104, 0.9, { wall: hz(0xe9e2d4), lead: hz(0x8c9cad), cone: hz(0x7f90a3) }); yield;
    mosque(far, 130, hF(130, 140), 140, 1.35, { wall: hz(0xece6d8), lead: hz(0x8c9cad), cone: hz(0x7f90a3) }); yield;
    mosque(far, 270, hF(270, 150), 150, 1.4, { wall: hz(0xd9a48a), lead: hz(0x8f9aa6), cone: hz(0x7f90a3), minarets: [[-12, -10, 27], [12, -10, 27], [-12, 10, 27], [12, 10, 27]] }); yield;
    for (const [x, z] of scatter(20, 410, 95, 220, 16, (x, z) => hF(x, z) > 1)) cypress(far, x, hF(x, z), z, rand(6, 10)); yield;
    // arkada uzanan tepeler (Beyoğlu'nun ardı), sise karışır
    const hR = (x, z) => -1 + ramp(150, 190, z) * (10 + 26 * fbm(x * 0.012, z * 0.02) + 14 * bump(x, z, -300, 230, 90, 50)); yield;
    terrain(far, -440, 40, 140, 280, 70, 20, hR, (x, y, z) => mixHex(mixHex(0xa49c84, 0x7f8f66, ramp(0.5, 0.65, fbm(x * 0.04, z * 0.04))), HZ, 0.2 + y / 160)); yield;
    for (const c of chunks(scatter(-430, 20, 160, 215, 10, (x, z) => hR(x, z) > 4 && fbm(x * 0.04, z * 0.04) < 0.55), 24)) { houses(far, c, hR, { win: false, haze: 0.3, hazeCol: HZ, h: [5, 14], flat: 0.75 }); yield; }
    return { near: near.build(TSOFT), mid: mid.build(TSOFT), far: far.build(TSOFT) };
  },
  *izmir() { // ön: Kordon palmiyeleri, Saat Kulesi, Yalı Camii, fayton, Konak Pier · orta: Kadifekale yamacı, Asansör · arka: Bayraklı kuleleri, Yamanlar
    const near = new Kit(), mid = new Kit(), far = new Kit(); yield;
    quay(near, -330, 330, 0xddd2ba, 0x56604f, 0xc8bc9f); yield;
    near.add(new THREE.BoxGeometry(660, 0.25, 6), 0x7fa05a, 0, 1.25, 12); yield; // Kordon çimeni
    for (let x = -325; x < 325; x += rand(7, 13)) if (Math.abs(x + 8) > 12 && Math.abs(x - 14) > 8 && Math.abs(x - 70) > 26) palm(near, x, 1.2, rand(9.5, 12.5), rand(7, 10.5)); yield;
    const cx = -8, cz = 9, cy = 1.2; yield; // Konak Saat Kulesi
    konakTower(near, cx, cy, cz); yield;
    const my = 14, mz = 10; yield; // Yalı Camii: çinili sekizgen, tek kubbe, tek minare
    near.add(new THREE.CylinderGeometry(4, 4, 5, 8, 4), (f, y) => (y > 4.9 ? 0x5c8fb0 : 0xf3e9d6), my, cy + 2.5, mz); yield;
    near.add(new THREE.SphereGeometry(3.9, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x9aaabb, my, cy + 5, mz); yield;
    near.add(new THREE.CylinderGeometry(0.5, 0.6, 15, 10), 0xf3e9d6, my + 4.6, cy + 7.5, mz + 1); yield;
    near.add(new THREE.CylinderGeometry(0.95, 0.6, 0.5, 10), 0xd9cfbc, my + 4.6, cy + 12, mz + 1); yield;
    near.add(new THREE.ConeGeometry(0.65, 3, 10), 0x7f90a3, my + 4.6, cy + 16.5, mz + 1); yield;
    // fayton: kırmızı araba, siyah körük, dört tekerlek, kahverengi at
    const fx = -40, fz = 5; yield;
    near.add(new THREE.BoxGeometry(2.4, 1.3, 3), 0x8e2a2a, fx, cy + 1.6, fz); yield;
    near.add(new THREE.SphereGeometry(1.4, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0x222222, fx, cy + 2.2, fz + 0.6, 0, 0, 0, 0.9, 1, 0.8); yield;
    for (const [dx, dz, r] of [[-1.3, -1, 0.6], [1.3, -1, 0.6], [-1.3, 1.1, 0.85], [1.3, 1.1, 0.85]]) near.add(new THREE.CylinderGeometry(r, r, 0.15, 14), 0x3a2a1c, fx + dx, cy + r, fz + dz, 0, 0, Math.PI / 2); yield;
    near.add(new THREE.BoxGeometry(1, 1.1, 2.6), 0x6e4a2e, fx, cy + 2, fz - 3.4); yield;
    near.add(new THREE.BoxGeometry(0.5, 1.3, 0.6), 0x6e4a2e, fx, cy + 2.9, fz - 4.6, -0.5); yield;
    near.add(new THREE.BoxGeometry(0.5, 0.5, 1.1), 0x6e4a2e, fx, cy + 3.4, fz - 5.1); yield;
    for (const [dx, dz] of [[-0.3, -4.4], [0.3, -4.4], [-0.3, -2.4], [0.3, -2.4]]) near.add(new THREE.BoxGeometry(0.22, 1.5, 0.22), 0x5a3a22, fx + dx, cy + 0.75, fz + dz); yield;
    // Konak Pier: suya uzanan uzun bina, kemerli cam çatı
    near.add(new THREE.BoxGeometry(40, 4, 10), 0xeee6d6, 70, 2, -5); yield;
    near.add(new THREE.CylinderGeometry(5, 5, 40, 20, 1, false, 0, Math.PI), 0xa9c0cf, 70, 4, -5, 0, 0, Math.PI / 2); yield;
    for (let i = -8; i <= 8; i++) near.add(new THREE.PlaneGeometry(1.6, 2.4), 0x4d6684, 70 + i * 2.3, 2.2, -10.04, 0, Math.PI); yield;
    for (const [x0, n] of [[-150, 5], [-90, 3], [130, 6]]) for (let i = 0; i < n; i++) boat(near, x0 + i * rand(3.2, 4.4), -3.4, rand(-0.12, 0.12)); yield;
    // yamaç: Kadifekale'ye çıkan sık, düz damlı evler; tepede surlar; Asansör kulesi
    const hM = (x, z) => -1 + ramp(14, 30, z) * ramp(70, 25, x) * (40 * bump(x, z, -90, 90, 120, 55) + 18 * bump(x, z, -260, 80, 90, 60) + fbm(x * 0.03, z * 0.03) * 7); yield;
    terrain(mid, -340, 75, 12, 140, 96, 40, hM, (x, y, z) => mixHex(mixHex(0xc2ad7c, 0xb39d62, y / 40), 0x7f8f4e, ramp(0.55, 0.72, fbm(x * 0.05 + 7, z * 0.05)))); yield;
    for (const c of chunks(scatter(-335, 60, 18, 120, 6.6, (x, z) => { const h = hM(x, z); return h > 0.6 && h < 34 && fbm(x * 0.05 + 7, z * 0.05) < 0.62; }), 24)) { houses(mid, c, hM, { flat: 0.65, h: [3.5, 9], lit: 0.08 }); yield; }
    for (const [x, z] of scatter(-330, 60, 20, 125, 14, (x, z) => hM(x, z) > 1 && fbm(x * 0.05 + 7, z * 0.05) > 0.58)) { tree(mid, x, hM(x, z), z, rand(0.9, 1.25)); yield; }
    for (let x = -118; x < -62; x += 3.6) { const z = 92 + Math.sin(x * 0.11) * 3, y = hM(x, z); mid.add(new THREE.BoxGeometry(3.7, 4.5, 2.2), 0xa48e6c, x, y + 1.8, z); if (Math.random() < 0.5) mid.add(new THREE.BoxGeometry(1.4, 1.3, 2.2), 0xa48e6c, x, y + 4.6, z); } yield;
    for (const x of [-116, -92, -64]) { const z = 92 + Math.sin(x * 0.11) * 3; mid.add(new THREE.BoxGeometry(5.5, 9, 5), 0x9c8664, x, hM(x, z) + 3.5, z); } yield;
    const ax = -150, az = 36, ay = hM(ax, az + 14); yield; // Asansör: tuğla kule, tepede köşk, yamaca köprü
    mid.add(new THREE.BoxGeometry(5, ay + 6, 5, 1, Math.ceil((ay + 6) / 2.5), 1), (f, y) => (Math.floor(y / 2.5) % 2 ? 0xb5603f : 0xa8573a), ax, (ay + 6) / 2 - 1, az); yield;
    mid.add(new THREE.BoxGeometry(7, 4, 7), 0xe9dcc5, ax, ay + 7, az); yield;
    mid.add(ROOF, 0xb4482f, ax, ay + 9.8, az, 0, 0, 0, 7.6, 1.8, 7.6); yield;
    mid.add(new THREE.BoxGeometry(3, 1, 14), 0x6f6a62, ax, ay + 5.2, az + 9); yield;
    // arka: Bayraklı'nın cam kuleleri (aşağıdan yukarı gökyüzü yansıması, kat bantları) ve Yamanlar dağı
    const HZ = 0xeedcc6; yield;
    for (const [x, z, h, w] of [[120, 150, 92, 10], [136, 156, 86, 10], [165, 140, 70, 12], [190, 165, 58, 11], [214, 150, 76, 9], [100, 175, 50, 12], [240, 170, 44, 12]]) {
      far.add(new THREE.BoxGeometry(w, h, w), vert((f, y) => mixHex(mixHex(0x5f7f9c, 0xc6dbe8, y / h), HZ, 0.2)), x, h / 2, z);
      for (let y = 3; y < h - 1; y += 3.2) far.add(new THREE.BoxGeometry(w + 0.12, 0.35, w + 0.12), 0x55708a, x, y, z); // kat bantları
      far.add(new THREE.BoxGeometry(w * 0.7, 3, w * 0.7), 0xd9e3ea, x, h + 1.5, z);
    } yield;
    far.add(new THREE.CylinderGeometry(5.5, 6.5, 66, 20), vert((f, y) => mixHex(0x6d8ba5, 0xcfe0ea, y / 66)), 262, 33, 150); yield;
    for (let y = 3; y < 65; y += 3.2) far.add(new THREE.CylinderGeometry(5.6 + (66 - y) / 66, 5.6 + (66 - y) / 66, 0.35, 20), 0x55708a, 262, y, 150); yield;
    far.add(new THREE.CylinderGeometry(0.25, 0.25, 12, 4), 0xd9e3ea, 120, 98, 150); yield;
    const hL = (x, z) => -1 + ramp(95, 115, z) * ramp(70, 110, x) * (6 + fbm(x * 0.04, z * 0.04) * 5); yield;
    terrain(far, 60, 440, 92, 210, 60, 20, hL, (x, y) => mixHex(0xc7b48e, HZ, 0.3)); yield;
    for (const c of chunks(scatter(100, 430, 105, 200, 10, (x, z) => hL(x, z) > 0.5 && !(x < 280 && z < 185)), 24)) { houses(far, c, hL, { win: false, haze: 0.3, hazeCol: HZ, flat: 0.8, h: [4, 10] }); yield; }
    const ridged = (x, z) => 1 - Math.abs(fbm(x, z) * 2 - 1); yield; // sırtlı dağ: yumuşak tepe değil, keskin bel
    const hY = (x, z) => -1 + ramp(175, 225, z) * (22 + 60 * ridged(x * 0.009, z * 0.012) * (0.6 + 0.4 * bump(x, z, -80, 270, 220, 80))); yield;
    terrain(far, -460, 460, 165, 330, 110, 28, hY, (x, y, z) => mixHex(mixHex(0x8d8a68, 0x6f8456, ramp(0.45, 0.65, fbm(x * 0.03 + 2, z * 0.03))), 0xd8cbbf, 0.18 + y / 200)); yield;
    return { near: near.build(TSOFT), mid: mid.build(TSOFT), far: far.build(TSOFT) };
  },
  *antalya() { // ön: Kaleiçi limanı, guletler, korsan teknesi, Konyaaltı şemsiyeleri · orta: falez, Yivli Minare, Hıdırlık, Hadrian Kapısı, Düden · arka: karlı Toroslar
    const near = new Kit(), mid = new Kit(), far = new Kit(); yield;
    const coveZ = x => 16 + 26 * Math.exp(-(((x - 4) / 46) ** 2)); yield; // falez Kaleiçi limanında içeri kıvrılır
    const beach = x => ramp(-120, -165, x); yield; // solda falez biter, Konyaaltı kumsalı başlar
    const hM = (x, z) => {
      const cz = coveZ(x), up = ramp(cz, cz + 3.5, z);
      const cliff = -1 + 25 * up + 9 * ramp(cz + 4, cz + 70, z) + fbm(x * 0.04, z * 0.04) * 3 * up;
      const sand = -1 + 1.8 * ramp(3, 16, z) + 12 * ramp(40, 120, z) + fbm(x * 0.03, z * 0.03) * 3 * ramp(40, 80, z);
      const b = beach(x); return cliff * (1 - b) + sand * b;
    }; yield;
    const slope = (x, z) => Math.abs(hM(x, z + 1) - hM(x, z - 1)) / 2; yield;
    terrain(mid, -340, 340, 2, 150, 136, 74, hM, (x, y, z) => {
      if (slope(x, z) > 1.2) return mixHex(mixHex(0xd4a46c, 0xa9774a, ramp(0.35, 0.7, fbm(x * 0.25, y * 0.12))), 0x8d6a48, ramp(4, -1, y)); // falez yüzü: dikey damarlı traverten
      if (y < 1.2 && beach(x) > 0.5) return 0xeedcb2; // kumsal
      return mixHex(mixHex(0xcbb995, 0xb7aa82, y / 34), 0x6f9a4c, ramp(0.52, 0.66, fbm(x * 0.05 + 4, z * 0.05)));
    }); yield;
    // falez dibinde kayalar
    for (let x = -160; x < 330; x += rand(3, 7)) if (Math.abs(x - 4) > 50) near.add(new THREE.IcosahedronGeometry(rand(1.2, 2.6), 1), vert((f, y) => mixHex(0x7d6a55, 0xb39573, (y + 1) / 3)), x, -0.4, coveZ(x) - rand(0.5, 2), 0, rand(0, 3), 0, 1, rand(0.5, 0.9), 1); yield;
    // Kaleiçi limanı: iki kolu olan mendirek, ucunda fener; içeride guletler ve bir korsan teknesi
    near.add(new THREE.BoxGeometry(44, 2.4, 4), 0xb9ad98, -26, 0, 3); yield;
    near.add(new THREE.BoxGeometry(36, 2.4, 4), 0xb9ad98, 42, 0, 3); yield;
    near.add(new THREE.BoxGeometry(4, 2.4, 22), 0xb9ad98, -46, 0, 14); yield;
    near.add(new THREE.BoxGeometry(4, 2.4, 22), 0xb9ad98, 58, 0, 14); yield;
    near.add(new THREE.CylinderGeometry(1.2, 1.4, 7, 14), (f, y) => (y > 5 ? 0xd23a33 : 0xf6f3ea), 24, 4.6, 3, 0, 0, 0); yield;
    near.add(new THREE.SphereGeometry(0.7, 10, 8), 0xfff1c8, 24, 8.4, 3); yield;
    for (const [x, z, ry] of [[-30, 14, 1.5], [-14, 22, 1.6], [6, 30, 1.45], [30, 20, 1.65], [44, 11, 1.5]]) gulet(near, x, z, ry, rand(0.9, 1.1)); yield;
    gulet(near, -8, 9, Math.PI / 2 + 0.1, 1.25, 0x1c1c1c, 0x2a1d16); yield; // korsan teknesi: kara gövde, kara yelken
    const px = -8 + Math.sin(Math.PI / 2 + 0.1) * -3.5, pz = 9 + Math.cos(Math.PI / 2 + 0.1) * -3.5 - 0.3; yield; // ana direğin tepesinde korsan bayrağı
    near.add(new THREE.PlaneGeometry(1.8, 1.2), 0x111111, px - 1, 14.2, pz, 0, Math.PI); near.add(new THREE.CircleGeometry(0.32, 10), 0xf6f3ea, px - 1, 14.3, pz - 0.02, 0, Math.PI); yield;
    // Konyaaltı: renkli çizgili şemsiyeler, şezlonglar
    for (let x = -330; x < -175; x += rand(6, 9)) for (const z of [7, 13]) {
      const zz = z + rand(-1, 1), y = hM(x, zz), c = pick([0xe5484d, 0x2f7fd6, 0xf2b22c, 0x2e9c6a, 0xf28c38]);
      near.add(new THREE.CylinderGeometry(0.08, 0.08, 3, 4), 0xf4f1e8, x, y + 1.5, zz);
      near.add(new THREE.ConeGeometry(2, 0.9, 10), (f) => ((f >> 1) % 2 ? 0xf8f6f0 : c), x, y + 3.2, zz);
      near.add(new THREE.BoxGeometry(1, 0.3, 2.2), 0xf8f6f0, x + 1.3, y + 0.3, zz - 0.4);
    } yield;
    // falezin üstü: kıyıda palmiye sırası, Kaleiçi'nde kırmızı damlı eski evler, gerisinde beyaz apartmanlar
    for (let x = -330; x < 330; x += rand(7, 13)) { const z = beach(x) > 0.5 ? rand(18, 24) : coveZ(x) + rand(4.5, 7); palm(mid, x, hM(x, z), z, rand(6.5, 10)); } yield;
    const old = (x, z) => Math.abs(x - 4) < 70 && z < coveZ(x) + 32; yield;
    for (const c of chunks(scatter(-60, 75, 22, 80, 6.2, (x, z) => hM(x, z) > 20 && old(x, z) && Math.hypot(x - 2, z - 46) > 9 && Math.hypot(x - 46, z - 20) > 8), 24)) { houses(mid, c, hM, { flat: 0.15, h: [3, 6] }); yield; }
    for (const c of chunks(scatter(-330, 330, 22, 140, 8.5, (x, z) => hM(x, z) > (beach(x) > 0.5 ? 3 : 20) && !old(x, z) && slope(x, z) < 0.8 && Math.abs(x - 200) > 18), 24)) { houses(mid, c, hM, { flat: 0.85, h: [6, 15], cols: [0xf7f4ec, 0xf1ece0, 0xeae6dc, 0xf4e9d4, 0xdfe8ec], lit: 0.06, s: 1.3 }); yield; }
    for (const [x, z] of scatter(-330, 330, 30, 140, 15, (x, z) => hM(x, z) > 3 && slope(x, z) < 0.8 && fbm(x * 0.05 + 4, z * 0.05) > 0.55)) { tree(mid, x, hM(x, z), z, rand(0.9, 1.2)); yield; }
    // Yivli Minare: yivli tuğla gövde (yüzler sırayla iki tonda), şerefe, kurşun külah; yanında altı kubbeli cami
    const yx = 2, yz = 46, yy = hM(yx, yz); yield;
    mid.add(new THREE.BoxGeometry(5, 4, 5), 0xd9cbb0, yx, yy + 2, yz); yield;
    mid.add(new THREE.CylinderGeometry(1.7, 2.1, 26, 16), (f) => ((f >> 1) % 2 ? 0xa8553d : 0x93462f), yx, yy + 17, yz); yield;
    mid.add(new THREE.CylinderGeometry(2.7, 1.9, 1.2, 16), 0xb7654a, yx, yy + 27, yz); yield;
    mid.add(new THREE.CylinderGeometry(1.3, 1.5, 3.6, 14), 0x9e4f38, yx, yy + 30, yz); yield;
    mid.add(new THREE.ConeGeometry(1.55, 4.6, 14), 0x7f90a3, yx, yy + 34.1, yz); yield;
    mid.add(new THREE.BoxGeometry(14, 5, 10), 0xe4d8c0, yx + 9, yy + 2.5, yz + 2); yield;
    for (const dx of [-4, 0, 4]) for (const dz of [-2.4, 2.4]) mid.add(new THREE.SphereGeometry(2, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0x8c9cad, yx + 9 + dx, yy + 5, yz + 2 + dz); yield;
    // Hıdırlık Kulesi: falezin ucunda kare kaide üstünde yuvarlak taş kule
    const hx = 46, hz = 20, hy = hM(hx, hz); yield;
    mid.add(new THREE.BoxGeometry(13, 6, 13), 0xc8b08a, hx, hy + 1, hz); yield;
    mid.add(new THREE.CylinderGeometry(5.6, 5.9, 9, 24), 0xcdb592, hx, hy + 8.5, hz); yield;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; if (i % 2) mid.add(new THREE.BoxGeometry(1.4, 1.2, 1), 0xcdb592, hx + Math.sin(a) * 5.4, hy + 13.6, hz + Math.cos(a) * 5.4, 0, a); } yield;
    // Hadrian Kapısı: üç kemerli mermer kapı, iki yanında kule
    const gx = -38, gz = 62, gy = hM(gx, gz); yield;
    mid.add(new THREE.BoxGeometry(20, 9, 3), 0xefe8da, gx, gy + 4.5, gz); yield;
    for (const dx of [-6, 0, 6]) { mid.add(new THREE.PlaneGeometry(3.4, 5.6), 0x4a4038, gx + dx, gy + 2.8, gz - 1.52, 0, Math.PI); mid.add(new THREE.CircleGeometry(1.7, 12, 0, Math.PI), 0x4a4038, gx + dx, gy + 5.6, gz - 1.52, 0, Math.PI); } yield;
    for (const dx of [-12.5, 12.5]) mid.add(new THREE.BoxGeometry(5, 13, 5), 0xc9b08a, gx + dx, gy + 6.5, gz); yield;
    // Düden şelalesi: falezden dökülen köpüklü perde, dibinde serpinti
    const dx = 200, dz = coveZ(dx) + 0.4, dt = hM(dx, dz + 3); yield;
    mid.add(new THREE.PlaneGeometry(16, dt + 1.5, 1, 6), vert((f, y) => mixHex(0xbfe6f0, 0xffffff, (dt - y) / dt)), dx, dt / 2 - 0.6, dz - 0.6, 0.08, Math.PI); yield;
    for (let i = 0; i < 9; i++) mid.add(new THREE.IcosahedronGeometry(rand(1.6, 3), 1), 0xf4fbff, dx + rand(-9, 9), rand(-0.6, 1.2), dz - rand(1, 4), 0, 0, 0, 1, 0.55, 1); yield;
    mid.add(new THREE.BoxGeometry(18, 1.2, 16), 0x6aa0c0, dx, dt - 0.1, dz + 8); yield; // şelaleyi besleyen çay
    // arka: karlı Toroslar (sırtlı dağ, kar sınırı gürültülü), solda denize dik inen Beydağları
    const HZ = 0xd9e8f0, ridged = (x, z) => 1 - Math.abs(fbm(x, z) * 2 - 1); yield;
    const hT = (x, z) => -1 + ramp(170, 220, z) * (30 + 100 * ridged(x * 0.006, z * 0.011) * (0.55 + 0.45 * bump(x, z, 80, 290, 260, 70))); yield;
    terrain(far, -500, 500, 160, 340, 140, 30, hT, (x, y, z) => {
      const sn = ramp(96, 104, y + (fbm(x * 0.05, z * 0.05) - 0.5) * 20); // kar yalnız zirvelerde
      return mixHex(mixHex(mixHex(0x6f8468, 0x8590a0, ramp(25, 75, y)), HZ, 0.22), 0xf6f9fc, sn);
    }); yield;
    const hB = (x, z) => -1 + ramp(-170, -250, x) * ramp(60, 110, z) * (50 + 40 * ridged(x * 0.01 + 3, z * 0.012)); yield;
    terrain(far, -520, -150, 50, 200, 50, 24, hB, (x, y, z) => mixHex(mixHex(0x5f7a55, 0x8b9483, ramp(30, 80, y)), HZ, 0.22)); yield;
    return { near: near.build(TSOFT), mid: mid.build(TSOFT), far: far.build(TSOFT) };
  },
  *mersin() { // ön: Mersin kordonu, rıhtımda narenciye teknesi ve kasa yığınları, palmiyeler; solda denizde Kızkalesi · orta: düz kıyı ovası, sık yüksek apartmanlar,
    // Mersin Metropol kulesi, kıyıda Soli'nin sütunlu caddesi · arka: mavi-gri Toroslar, zirvede az kar
    const near = new Kit(), mid = new Kit(), far = new Kit(); yield;
    const shore = x => 14 + 1.5 * Math.sin(x * 0.015); yield;
    const hM = (x, z) => { const d = z - shore(x); return -1 + 2.6 * ramp(-0.5, 3, d) + (5 + 7 * fbm(x * 0.02, z * 0.03)) * ramp(30, 150, d) + 0.8 * fbm(x * 0.06, z * 0.06) * ramp(2, 20, d); }; yield;
    terrain(mid, -340, 340, -2, 150, 136, 60, hM, (x, y, z) => (y < 1 && x < -120 ? 0xe6d6ae : mixHex(mixHex(0xcfc4a0, 0xb8b088, ramp(2, 10, y)), 0x7fa058, ramp(0.5, 0.66, fbm(x * 0.05 + 3, z * 0.05))))); yield;
    // kordon: taş rıhtım, yanaşık narenciye teknesi, rıhtımda renk renk kasa yığınları, palmiye sırası
    quay(near, -120, 330, 0xd8d2c2, 0x55524a, 0xc2baa8); yield;
    near.add(narBoatGeo(), null, 80, 0, -5.4, 0, Math.PI / 2, 0, 0.8); yield;
    for (let x = 40; x < 125; x += rand(5, 8)) near.add(crateStackGeo((Math.random() * 3) | 0), null, x, 1.2, rand(5, 7.5), 0, rand(-0.3, 0.3), 0, 1.7); yield;
    for (const [x0, n] of [[-100, 4], [150, 5], [230, 4]]) for (let i = 0; i < n; i++) boat(near, x0 + i * rand(3.2, 4.4), -3.4, rand(-0.12, 0.12)); yield;
    for (let x = -330; x < 330; x += rand(8, 13)) { const z = x < -120 ? rand(16, 22) : rand(10, 13); palm(x < -120 ? mid : near, x, x < -120 ? hM(x, z) : 1.2, z, rand(7.5, 11)); } yield;
    // Kızkalesi: solda kumsalın açığında, kayalık adacıkta sur dörtgeni
    const q = kaleGeo(0, true); yield;
    for (const g of [q.body, q.front, q.back]) near.add(g, null, -205, -0.4, -6, 0, 0.35, 0, 1.25); yield;
    // Soli: kıyıda sütunlu cadde, kimi tam boy (başlıklı), kimi kırık
    for (let x = -112; x < -36; x += 6.5) for (const z of [24, 34]) { const y = hM(x, z) - 0.2; mid.add(new THREE.BoxGeometry(1.7, 0.5, 1.7), 0xc0ad89, x, y + 0.25, z); colShaft(mid, x, y + 0.5, z, Math.random() < 0.65 ? 9.5 : rand(2.5, 6), Math.random() < 0.65); } yield;
    // kent: düz ovada sık, yüksek, beyaz-krem apartmanlar
    for (const c of chunks(scatter(-330, 330, 30, 150, 8, (x, z) => hM(x, z) > 1.2 && !(x > -120 && x < -28 && z < 46) && Math.hypot(x - 40, z - 70) > 12), 24)) { houses(mid, c, hM, { flat: 0.95, h: [8, 26], s: 1.3, cols: [0xf7f4ec, 0xf1ece0, 0xeae2d0, 0xf4e9d4, 0xe6e2da, 0xdfe8ec], lit: 0.06 }); yield; }
    for (const [x, z] of scatter(-330, 330, 26, 150, 14, (x, z) => hM(x, z) > 1.5 && fbm(x * 0.05 + 4, z * 0.05) > 0.58)) { tree(mid, x, hM(x, z), z, rand(0.8, 1.1)); yield; }
    // Mersin Metropol: kentin üstünde yükselen ince cam kule, tepede taç ve sivri uç
    const mx = 40, mz = 70, my = hM(mx, mz); yield;
    mid.add(new THREE.CylinderGeometry(4.2, 4.8, 70, 8), (f, y) => (Math.floor((y + 40) / 2.4) % 2 ? 0x6f93b4 : 0xd9dfe4), mx, my + 35, mz, 0, Math.PI / 8, 0)
      .add(new THREE.CylinderGeometry(5.2, 4.4, 4, 8), 0xe8ecef, mx, my + 72, mz, 0, Math.PI / 8, 0)
      .add(new THREE.ConeGeometry(1.2, 16, 8), 0xdfe4e8, mx, my + 82, mz);
    // arka: Toroslar (sırtlı, mavi-gri, zirvelerde az kar)
    const HZ = 0xdde8ee, ridged = (x, z) => 1 - Math.abs(fbm(x, z) * 2 - 1); yield;
    const hT = (x, z) => -1 + ramp(165, 220, z) * (40 + 95 * ridged(x * 0.006 + 2, z * 0.011)); yield;
    terrain(far, -520, 520, 160, 340, 140, 30, hT, (x, y, z) => mixHex(mixHex(mixHex(0x8a8466, 0x8a96a8, ramp(25, 80, y)), HZ, 0.25), 0xf6f9fc, ramp(104, 112, y + (fbm(x * 0.05, z * 0.05) - 0.5) * 20))); yield;
    return { near: near.build(TSOFT), mid: mid.build(TSOFT), far: far.build(TSOFT) };
  },
  *mugla() { // ön: Bodrum limanı, kıçtan rıhtıma bağlı guletler, balıkçı kayıkları · orta: burunda Bodrum Kalesi, yamaca tırmanan beyaz kübik evler, begonviller, antik tiyatro · arka: yel değirmenli sırt
    const near = new Kit(), mid = new Kit(), far = new Kit(); yield;
    const pen = x => Math.exp(-(((x + 30) / 24) ** 2)); yield; // kale burnu
    const shore = x => 15 - 12 * pen(x) + 5 * ramp(60, 180, x); yield;
    const hM = (x, z) => {
      const d = z - shore(x), p = pen(x);
      return -1 + (3.2 + 4.5 * p) * ramp(-0.5, 3, d) + (34 + 14 * fbm(x * 0.02, z * 0.03)) * ramp(14 + 22 * p, 125, d) + 2 * fbm(x * 0.06, z * 0.06) * ramp(2, 20, d);
    }; yield;
    const slope = (x, z) => Math.abs(hM(x, z + 1) - hM(x, z - 1)) / 2; yield;
    terrain(mid, -340, 340, -2, 150, 136, 76, hM, (x, y, z) => {
      if (y < 0.7) return 0xa9926a; // ıslak kaya
      if (slope(x, z) > 1.1) return mixHex(0xb0925f, 0x8f7550, fbm(x * 0.2, y * 0.2)); // kayalık
      return mixHex(mixHex(0xc9ad78, 0xd8c08c, ramp(10, 40, y)), 0x7f8a4c, ramp(0.5, 0.68, fbm(x * 0.05 + 2, z * 0.05)) * 0.85); // kuru yamaç, zeytinlik lekeleri
    }); yield;
    // liman: iki yanda taş rıhtım (burunda kale), rıhtıma kıçtan bağlı guletler (mavi-beyaz tenteler), aralarda balıkçı kayıkları
    quay(near, -330, -62, 0xd8cfbf, 0x6a6458, 0xcbbd9f); yield;
    quay(near, 4, 330, 0xd8cfbf, 0x6a6458, 0xcbbd9f); yield;
    for (let x = 14; x < 190; x += rand(7.5, 9.5)) gulet(near, x, -10, rand(-0.05, 0.05), rand(1.3, 1.5), 0xf2ead8, pick([0x8a5a34, 0x9a6236, 0xf4f1e8]), pick([0x2f6fb4, 0x2f6fb4, 0xf4f1e8, 0x3a8ee6])); yield;
    for (const [x, z, ry] of [[-120, -16, 1.5], [-88, -24, 1.62], [-150, -26, 1.45]]) gulet(near, x, z, ry, rand(1.3, 1.5), 0xf2ead8, 0x9a6236, 0x2f6fb4); yield;
    for (const [x0, n] of [[-320, 5], [-240, 6], [190, 5], [260, 4]]) for (let i = 0; i < n; i++) boat(near, x0 + i * rand(3.2, 4.4), -3.4, rand(-0.12, 0.12)); yield;
    // kale burnunun dibinde kayalar
    for (let x = -58; x < -2; x += rand(2.5, 5)) near.add(new THREE.IcosahedronGeometry(rand(1.2, 2.4), 1), vert((f, y) => mixHex(0x7d6a55, 0xb39573, (y + 1) / 3)), x, -0.4, shore(x) - rand(0.3, 1.8), 0, rand(0, 3), 0, 1, rand(0.5, 0.9), 1); yield;
    // Bodrum Kalesi (St. Peter): bal rengi taş surlar, mazgallı kare kuleler; en yüksek kulede Türk bayrağı
    const STONE = 0xd2b98a, STONE2 = 0xc2a674; yield;
    const crenel = (x, y, z, w, d, c) => {
      for (let t = -w / 2 + 0.45; t < w / 2; t += 1.5) for (const sd of [-1, 1]) mid.add(new THREE.BoxGeometry(0.8, 0.9, 0.55), c, x + t, y + 0.45, z + sd * (d / 2 - 0.27));
      for (let t = -d / 2 + 1.2; t < d / 2 - 0.8; t += 1.5) for (const sd of [-1, 1]) mid.add(new THREE.BoxGeometry(0.55, 0.9, 0.8), c, x + sd * (w / 2 - 0.27), y + 0.45, z + t);
    }; yield;
    const tower = (x, z, w, h, c = STONE) => { const y = hM(x, z) - 1.5; mid.add(new THREE.BoxGeometry(w, h + 1.5, w), c, x, y + (h + 1.5) / 2, z); mid.add(new THREE.BoxGeometry(w + 0.4, 0.35, w + 0.4), mixHex(c, 0xffffff, 0.15), x, y + h + 1.3, z); crenel(x, y + h + 1.5, z, w, w, c); return y + h + 1.5; }; yield;
    const ring = [[-50, 9], [-12, 6], [-7, 16], [-19, 25], [-47, 23], [-50, 9]]; yield;
    for (let i = 0; i < ring.length - 1; i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[i + 1], L = Math.hypot(bx - ax, bz - az), ry = -Math.atan2(bz - az, bx - ax), y = Math.min(hM(ax, az), hM(bx, bz)) - 1.5;
      mid.add(new THREE.BoxGeometry(L, 8, 1.4), STONE2, (ax + bx) / 2, y + 4, (az + bz) / 2, 0, ry);
      for (let t = 0.6; t < L - 0.4; t += 1.5) mid.add(new THREE.BoxGeometry(0.8, 0.9, 1.4), STONE2, ax + (bx - ax) * t / L, y + 8.45, az + (bz - az) * t / L, 0, ry);
    } yield;
    const top = tower(-30, 15, 7.5, 21); yield;
    tower(-14, 9, 6.5, 15); tower(-44, 12, 6, 14, STONE2); tower(-23, 22, 6, 12); tower(-47, 21, 5.5, 11, STONE2); yield;
    mid.add(new THREE.CylinderGeometry(0.1, 0.1, 5, 4), 0xe8e4da, -30, top + 2.5, 15); yield;
    mid.add(new THREE.PlaneGeometry(3, 2), 0xe30a17, -28.5, top + 4, 14.9, 0, Math.PI); yield;
    mid.add(new THREE.CircleGeometry(0.55, 12), 0xffffff, -28.7, top + 4, 14.85, 0, Math.PI); yield;
    // kıyı palmiyeleri (kalenin dışında, seyrek)
    for (let x = -330; x < 330; x += rand(12, 24)) if (pen(x) < 0.2) { const z = shore(x) + rand(4, 6.5); palm(mid, x, hM(x, z), z, rand(6, 9)); } yield;
    // beyaz kübik evler: düz damlı, yamaca tırmanır (aşağıda sık, yukarıda seyrek); kapı önlerinde begonviller
    const castle = (x, z) => pen(x) > 0.2 && z < 34, theater = (x, z) => Math.hypot(x - 90, z - 78) < 17; yield;
    const WHITE_H = [0xfbfaf6, 0xf7f5ef, 0xf3f1ea, 0xfdfcf8, 0xeef0f2, 0xf9f3e6]; yield;
    const pts = scatter(-330, 330, 20, 140, 6.2, (x, z) => hM(x, z) > 3.5 && slope(x, z) < 1 && !castle(x, z) && !theater(x, z) && Math.random() < 1 - 0.85 * ramp(45, 115, z)); yield;
    for (const c of chunks(pts, 24)) { houses(mid, c, hM, { flat: 1, h: [2.4, 4.6], s: 0.85, cols: WHITE_H, slab: 0xf1efe8, lit: 0.04 }); yield; }
    for (const [x, z] of pts) if (Math.random() < 0.3) mid.add(new THREE.IcosahedronGeometry(rand(0.9, 1.4), 0), pick([0xd6337f, 0xe0559a, 0xc72a6e, 0xb5287a]), x + rand(-1.8, 1.8), hM(x, z) + rand(0.6, 2.2), z - rand(1.8, 2.6), 0, rand(0, 3), 0, 1.2, 0.8, 0.6); yield;
    for (const [x, z] of scatter(-330, 330, 24, 150, 13, (x, z) => hM(x, z) > 4 && slope(x, z) < 1 && !castle(x, z) && !theater(x, z) && fbm(x * 0.05 + 2, z * 0.05) > 0.52)) {
      if (Math.random() < 0.25) cypress(mid, x, hM(x, z), z, rand(6, 9)); else tree(mid, x, hM(x, z), z, rand(0.7, 0.95));
      yield;
    }
    // antik tiyatro: yamaca oyulmuş, yukarı doğru genişleyen taş basamaklar, önünde sahne binası
    const tx = 90, ty = hM(tx, 68); yield;
    for (let i = 0; i < 8; i++) { const h = i * 1.1 + 3.1; mid.add(new THREE.BoxGeometry(16 + i * 3.2, h, 2.4), i % 2 ? 0xcfc09d : 0xe2d6b8, tx, ty - 2 + h / 2, 70 + i * 2.2); } yield;
    mid.add(new THREE.BoxGeometry(15, 3.2, 2.2), 0xd9caa6, tx, ty + 0.6, 66.5); yield;
    for (let i = -3; i <= 3; i++) mid.add(new THREE.PlaneGeometry(1, 1.8), 0x6a5a48, tx + i * 2, ty + 0.9, 65.38, 0, Math.PI); yield;
    // arka: yel değirmenli sırt (beyaz gövdeler, ahşap külahlar, kanatlar bize bakar), eteklerinde beyaz köyler
    const HZ = 0xd6e6ee; yield;
    const hR = (x, z) => -1 + (42 + 12 * fbm(x * 0.01, 3)) * ramp(150, 215, z) * (1 - 0.3 * ramp(235, 300, z)); yield;
    terrain(far, -520, 520, 150, 330, 140, 30, hR, (x, y, z) => mixHex(mixHex(mixHex(0x8a8a55, 0xc4a877, ramp(8, 36, y)), 0xb59c6c, ramp(0.55, 0.7, fbm(x * 0.04, z * 0.04))), HZ, 0.22)); yield;
    for (let x = -70; x < 230; x += rand(20, 34)) { const z = 214 + rand(-3, 3); millK(far, x, hR(x, z) - 0.6, z, 2.6, rand(0, 1.5)); } yield;
    for (const c of chunks(scatter(-500, 500, 158, 196, 9, (x, z) => hR(x, z) > 3 && Math.random() < 0.55), 24)) { houses(far, c, hR, { flat: 1, h: [2.4, 4], s: 1.1, cols: WHITE_H, slab: 0xf1efe8, win: false, haze: 0.22, hazeCol: HZ }); yield; }
    return { near: near.build(TSOFT), mid: mid.build(TSOFT), far: far.build(TSOFT) };
  },
  *canakkale() { // ön: Kordon rıhtımı, Truva Atı (filmin tahta atı) taş kaidesinde, iskelede rampası açık arabalı feribot, balıkçı kayıkları · orta: Saat Kulesi, kiremit damlı alçak evler · arka: Boğaz'ın karşı yakası, Kilitbahir Kalesi, Gelibolu tepeleri ve Şehitler Abidesi, sağda uzakta 1915 Köprüsü
    const near = new Kit(), mid = new Kit(), far = new Kit(); yield;
    const shore = x => 16 + 3 * Math.sin(x * 0.012); yield;
    const hM = (x, z) => { const d = z - shore(x); return -1 + (3.2 * ramp(-0.5, 3, d) + (3 + 4 * fbm(x * 0.02, z * 0.03)) * ramp(18, 140, d) + 1.5 * fbm(x * 0.06, z * 0.06) * ramp(2, 20, d)) * (1 - ramp(92, 112, d)) - 2 * ramp(100, 115, d); }; yield; // kent düzlüğü; arkası Boğaz'a iner
    const slope = (x, z) => Math.abs(hM(x, z + 1) - hM(x, z - 1)) / 2; yield;
    terrain(mid, -340, 340, -2, 150, 136, 76, hM, (x, y, z) => {
      if (y < 0.7) return 0x8f8a78;
      return mixHex(mixHex(0x9a9a62, 0x7d8a4e, ramp(6, 26, y)), 0x6f7f45, ramp(0.5, 0.68, fbm(x * 0.05 + 2, z * 0.05)) * 0.8); // zeytin ve çam lekeli yeşil-kahve yamaç
    }); yield;
    // Kordon: taş rıhtım ve gezinti yolu; ağaçlar, kayıklar
    quay(near, -330, 330, 0xd6cdbd, 0x5f5a50, 0xc2b69c); yield;
    const horseX = 46, ferryX = -46; yield;
    for (let x = -320; x < 320; x += rand(11, 16)) { if (Math.abs(x - horseX) > 12 && Math.abs(x - ferryX) > 10) tree(near, x, 1.05, rand(14.5, 16.5), rand(0.75, 0.95)); yield; }
    for (const [x0, n] of [[-300, 5], [-230, 4], [-150, 5], [110, 4], [190, 6], [262, 4]]) for (let i = 0; i < n; i++) boat(near, x0 + i * rand(3.2, 4.4), -3.4, rand(-0.12, 0.12)); yield;
    // Truva Atı: filmden kalan dev tahta at, Kordon'da taş kaidesinde (baş kente dönük)
    near.add(truvaGeo(false), null, horseX, 1.05, 10.5, 0, Math.PI + 0.28, 0, 1.05); yield;
    // arabalı feribot: iskeleye pruvadan yanaşmış, rampası rıhtıma inmiş; önünde beton rampa
    near.add(new THREE.BoxGeometry(9, 1.6, 7), 0xb9b4a8, ferryX, 0.2, -2.6); yield;
    near.add(carFerryGeo(), null, ferryX, 0, -16.6, 0, Math.PI, 0, 1.4); yield;
    // Saat Kulesi meydanda, iskelenin arkasında; kiremit damlı alçak evler yamaca yayılır
    const tw = (x, z) => Math.hypot(x + 30, z - 27) < 9; yield;
    ckClock(mid, -30, hM(-30, 27) - 0.5, 27, 0.95); yield;
    const CK_H = [0xf1e6d2, 0xe8d6b8, 0xf4efe6, 0xdfd2bd, 0xe9c9a6, 0xd9e0e2, 0xf0dcc8, 0xcfd8c0]; yield;
    const pts = scatter(-330, 330, 22, 140, 6.4, (x, z) => hM(x, z) > 3 && slope(x, z) < 1 && !tw(x, z) && Math.random() < 1 - ramp(45, 95, z)); yield;
    for (const c of chunks(pts, 24)) { houses(mid, c, hM, { flat: 0.12, h: [3, 6.5], s: 0.9, cols: CK_H, lit: 0.06 }); yield; }
    for (const [x, z] of scatter(-330, 330, 26, 150, 12, (x, z) => hM(x, z) > 4 && !tw(x, z) && fbm(x * 0.05 + 2, z * 0.05) > 0.5)) {
      if (Math.random() < 0.3) cypress(mid, x, hM(x, z), z, rand(6, 9)); else tree(mid, x, hM(x, z), z, rand(0.75, 1));
    } yield;
    // arka: Boğaz'ın karşı yakası; sağda tepeler denize iner, Boğaz kuzeye uzar (1915 Köprüsü orada)
    const HZ = 0xd4e4ea; yield;
    const hR = (x, z) => -1 + (30 + 14 * fbm(x * 0.01, 3) + 16 * Math.exp(-(((x - 140) / 110) ** 2))) * ramp(158, 232, z) * (1 - 0.3 * ramp(250, 320, z)) * (1 - ramp(150, 215, -x)) + 3 * ramp(150, 162, z) * (1 - ramp(170, 210, -x)); yield;
    terrain(far, -520, 520, 145, 330, 140, 30, hR, (x, y, z) => mixHex(mixHex(mixHex(0x46622e, 0x857f44, ramp(6, 40, y)), 0x4f7234, ramp(0.55, 0.7, fbm(x * 0.04, z * 0.04))), HZ, 0.1)); yield;
    kilitbahir(far, 100, hR(100, 164) - 1, 164, 1.3, 0x9a8466, 0x7a6850); yield;
    abide(far, 200, hR(200, 238) - 1.5, 238, 0.55, 0x9a958a); yield;
    br15Towers(far, -235, 175, -270, 300, 16, 92, 0xc8202a, HZ); yield;
    return { near: near.build(TSOFT), mid: mid.build(TSOFT), far: far.build(TSOFT) };
  },
  *trabzon() { // ön: balıkçı limanı, rengârenk gırgır ve hamsi kayıkları, balık kasası yığınları, taş mendirek · orta: kıyıda Ayasofya, yeşil yamaca tırmanan evler, Boztepe · arka: dik yeşil dağlar, sis bantları, çay teraslı yamaçlar, uçurumda Sümela'yı andıran krem bina
    const near = new Kit(), mid = new Kit(), far = new Kit(); yield;
    const shore = x => 15 + 2 * Math.sin(x * 0.015); yield;
    const boz = (x, z) => bump(x, z, 80, 92, 55, 30); yield; // Boztepe: kentin üstünde yuvarlak tepe
    const hM = (x, z) => { const d = z - shore(x); return -1 + 3.2 * ramp(-0.5, 3, d) + (44 + 16 * fbm(x * 0.02, z * 0.03)) * ramp(8, 125, d) ** 1.25 + 12 * boz(x, z) * ramp(20, 50, d) + 1.5 * fbm(x * 0.06, z * 0.06) * ramp(2, 20, d); }; yield;
    const slope = (x, z) => Math.abs(hM(x, z + 1) - hM(x, z - 1)) / 2; yield;
    terrain(mid, -340, 340, -2, 150, 136, 76, hM, (x, y, z) => {
      if (y < 0.7) return 0x6d6a5e; // ıslak taş
      if (slope(x, z) > 1.2) return mixHex(0x5f6a52, 0x4c5a40, fbm(x * 0.2, y * 0.2)); // dik yamaçta kaya ve çalı
      const g = mixHex(mixHex(0x5c9a42, 0x3f7a35, ramp(6, 34, y)), 0x2f6a30, ramp(0.5, 0.68, fbm(x * 0.05 + 2, z * 0.05)) * 0.8); // gür yeşil yamaç, fındıklık lekeleri
      const tea = ramp(0.44, 0.5, fbm(x * 0.025 + 7, z * 0.04)) * ramp(66, 86, z); // evlerin üstündeki yamaçta çay bahçeleri: eşyükselti şeritleri
      return mixHex(g, Math.floor(y / 1.7) % 2 ? 0x8cc455 : 0x356e2c, tea);
    }); yield;
    // liman: taş rıhtım, önünde rengârenk kayıklar ve rıhtıma bağlı gırgırlar; solda kayalardan mendirek ve kırmızı fener
    quay(near, -330, 330, 0xcfc9bb, 0x55524a, 0xb9b2a2); yield;
    for (const [x, ry, s] of [[-40, 0.08, 1.05], [-18, -0.05, 1.0], [150, 0.06, 1.1], [175, -0.04, 1.0]]) near.add(girgirGeo(false), null, x, 0, -7.5, 0, ry, 0, s); yield;
    for (const [x0, n] of [[-300, 4], [-110, 5], [20, 6], [210, 5], [270, 4]]) for (let i = 0; i < n; i++) boat(near, x0 + i * rand(3.2, 4.4), -3.4, rand(-0.12, 0.12)); yield;
    for (let x = -330; x < -150; x += rand(2.6, 4)) near.add(new THREE.IcosahedronGeometry(rand(1.4, 2.4), 0), vert((f, y) => mixHex(0x5f5d58, 0x9a978e, (y + 1) / 3)), x, -0.3, -16 + rand(-1, 1), rand(0, 3), rand(0, 3), 0, 1, rand(0.6, 0.9), 1); yield;
    near.add(new THREE.CylinderGeometry(1.1, 1.4, 7, 10), (f, y) => (Math.floor(y / 1.4) % 2 ? 0xf4f1e8 : 0xc8302c), -150, 3.5, -16).add(new THREE.CylinderGeometry(1.25, 1.25, 1, 10), 0x2b2f36, -150, 7.4, -16)
      .add(new THREE.ConeGeometry(1.4, 1.2, 10), 0xc8302c, -150, 8.5, -16);
    // rıhtımda balık kasası yığınları (mavi, kırmızı; üstleri gümüş hamsi), ağ yığınları
    for (let x = -300; x < 300; x += rand(9, 16)) {
      if (Math.random() < 0.3) { near.add(new THREE.SphereGeometry(1.2, 8, 5), vert((f, y, xx, zz) => (hash(xx * 3, zz * 3) > 0.85 ? 0xff8a1a : 0x2b3a30)), x, 1.2, rand(4, 7), 0, 0, 0, 1.3, 0.45, 1); continue; }
      const c = pick([0x2f7fd6, 0xd9544f, 0x2f7fd6, 0xe0a030]), z0 = rand(3.5, 7.5);
      for (let i = 0, n = 2 + ((Math.random() * 4) | 0); i < n; i++) near.add(new THREE.BoxGeometry(0.9, 0.5, 0.65), (f, y) => (y > 1.2 + (i + 1) * 0.5 - 0.06 && i === n - 1 ? 0xd5e2ea : c), x + rand(-0.06, 0.06), 1.45 + i * 0.5, z0, 0, rand(-0.2, 0.2));
      if (Math.random() < 0.6) near.add(new THREE.BoxGeometry(0.9, 0.5, 0.65), (f, y) => (y > 1.64 ? 0xd5e2ea : c), x + 1.0, 1.45, z0 + rand(-0.3, 0.3), 0, rand(-0.3, 0.3));
    } yield;
    // Ayasofya: kıyıda alçak bir setin üstünde haç planlı küçük Bizans kilisesi: kiremit damlı kollar, ortada kasnak ve kubbe, üç yanda revak; batısında kare çan kulesi
    const ax = -70, az = 26, ay = hM(ax, az) - 0.4, ST = 0xe2d6bc, ST2 = 0xcbbd9f, TILE = 0xb5634a; yield;
    mid.add(new THREE.BoxGeometry(26, 1.4, 22), ST2, ax, ay + 0.3, az); yield;
    mid.add(new THREE.BoxGeometry(7, 6, 15), ST, ax, ay + 4, az).add(new THREE.BoxGeometry(15, 6, 6.5), ST, ax, ay + 4, az); yield;
    mid.add(ROOF, TILE, ax, ay + 7.6, az, 0, 0, 0, 7.4, 2.4, 15.4).add(ROOF, TILE, ax, ay + 7.6, az, 0, Math.PI / 2, 0, 6.9, 2.4, 15.4); yield;
    mid.add(new THREE.CylinderGeometry(2.4, 2.4, 3, 12), ST, ax, ay + 9.6, az).add(new THREE.SphereGeometry(2.45, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), TILE, ax, ay + 11.1, az); yield;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; mid.add(new THREE.PlaneGeometry(0.5, 1.3), 0x55657a, ax + Math.sin(a) * 2.42, ay + 9.6, az + Math.cos(a) * 2.42, 0, a); } yield;
    for (const [dx, dz, w, d] of [[0, -8.6, 6, 2.2], [-8.6, 0, 2.2, 5.4], [8.6, 0, 2.2, 5.4]]) mid.add(new THREE.BoxGeometry(w, 3.6, d), ST2, ax + dx, ay + 2.8, az + dz); yield;
    for (const x of [-2, 0, 2]) mid.add(new THREE.PlaneGeometry(1.2, 2.2), 0x4a4038, ax + x, ay + 2.4, az - 9.72, 0, Math.PI); yield;
    mid.add(new THREE.BoxGeometry(3.4, 13, 3.4), ST, ax - 17, ay + 6.5, az + 4).add(ROOF, TILE, ax - 17, ay + 13.9, az + 4, 0, 0, 0, 3.9, 2.6, 3.9); yield;
    for (const y of [7.5, 10.5]) mid.add(new THREE.PlaneGeometry(0.9, 1.6), 0x3a3530, ax - 17, ay + y, az + 2.28, 0, Math.PI); yield;
    // evler: yeşil yamaca basamak basamak tırmanır (aşağıda sık), Boztepe'nin sırtına kadar; aralarda fındık bahçeleri ve ağaçlar
    const church = (x, z) => Math.hypot(x - ax + 6, z - az) < 18; yield;
    const BK_H = [0xf4f1e8, 0xf1e6d2, 0xe8d6b8, 0xf6eee0, 0xdfe4e6, 0xe9c9a6, 0xf0d58c]; yield;
    const pts = scatter(-330, 330, 20, 140, 6.4, (x, z) => hM(x, z) > 2.5 && slope(x, z) < 1.25 && !church(x, z) && Math.random() < 0.75 - 0.7 * ramp(35, 110, z) + 0.5 * boz(x, z)); yield;
    for (const c of chunks(pts, 24)) { houses(mid, c, hM, { flat: 0.08, h: [3.2, 6.5], s: 0.85, cols: BK_H, roofs: [0x8a8f93, 0x7d8388, 0xa8473f, 0x9aa0a4, 0xb5523e], lit: 0.05 }); yield; }
    for (const [x, z] of scatter(-330, 330, 22, 150, 9, (x, z) => hM(x, z) > 3 && !church(x, z) && fbm(x * 0.05 + 2, z * 0.05) > 0.42)) { tree(mid, x, hM(x, z), z, rand(0.7, 1.05)); yield; }
    // arka: dik yeşil Karadeniz dağları, çay terasları şerit şerit, tepelerde sis; uçurumda Sümela'yı andıran krem bina
    const HZ = 0xcfdcdf; yield;
    const hR = (x, z) => -1 + (118 + 46 * fbm(x * 0.012, 3) + 30 * Math.exp(-(((x + 180) / 90) ** 2))) * ramp(140, 225, z) ** 1.1 * (1 - 0.2 * ramp(260, 320, z)); yield;
    terrain(far, -520, 520, 145, 330, 150, 34, hR, (x, y, z) => {
      const tea = ramp(0.42, 0.5, fbm(x * 0.03 + 7, z * 0.03)) * ramp(10, 18, y) * (1 - ramp(62, 75, y)); // çay bahçeleri: eşyükselti şeritleri
      const band = Math.floor(y / 2.6) % 2 ? 0x86c04e : 0x2f6a2a;
      const g = mixHex(mixHex(0x2a6e2a, 0x1c4a22, ramp(10, 90, y)), band, tea);
      return mixHex(mixHex(g, 0xe4eaec, ramp(105, 135, y) * 0.8), HZ, 0.12); // tepeler sise karışır
    }); yield;
        const sx = -150, sz = 180, sy = hR(sx, sz) + 6;
    far.add(new THREE.BoxGeometry(20, 40, 16), vert((f, y) => mixHex(0x4a4f4a, 0x6e726c, fbm(y * 0.2, 3))), sx, sy - 18, sz + 1, 0, 0.15, 0); yield; // yamaçtan fırlayan dik kaya yüzü
    for (const [dx, dy, w, h] of [[-5, 6, 8, 6], [2, 9, 8, 7]]) {
      far.add(new THREE.BoxGeometry(w, h, 3), 0xeee2c8, sx + dx, sy - 22 + dy, sz - 7.5);
      for (let i = 0; i < Math.floor(w / 2.2); i++) far.add(new THREE.PlaneGeometry(0.8, 1.2), 0x4a4038, sx + dx - w / 2 + 1.4 + i * 2.2, sy - 22 + dy + 0.6, sz - 9.05, 0, Math.PI);
      far.add(new THREE.BoxGeometry(w + 0.6, 0.6, 3.6), 0x9a6a4a, sx + dx, sy - 22 + dy + h / 2 + 0.3, sz - 7.5);
    } yield;
    return { near: near.build(TSOFT), mid: mid.build(TSOFT), far: far.build(TSOFT) };
  },
  *samsun() { // ön: rıhtıma yanaşık Bandırma Vapuru (kara gövde, beyaz üst yapı, kırmızı-kara baca, iki direk, kıçta Türk bayrağı), balıkçı kayıkları · orta: düz ve geniş kentte orta katlı apartman blokları, meydanda taş Saathane saat kulesi · arka: alçak yeşil tepeler, Amisos tepesine çıkan teleferik hattı ve tepede tümülüsler
    const near = new Kit(), mid = new Kit(), far = new Kit(); yield;
    const shore = x => 15 + 1.5 * Math.sin(x * 0.011); yield;
    const hM = (x, z) => { const d = z - shore(x); return -1 + 3.0 * ramp(-0.5, 3, d) + (1.5 + 2.5 * fbm(x * 0.02, z * 0.03)) * ramp(40, 140, d) + 0.6 * fbm(x * 0.06, z * 0.06) * ramp(2, 20, d); }; yield; // geniş düz kent
    const park = (x, z) => fbm(x * 0.04 + 2, z * 0.05); yield;
    terrain(mid, -340, 340, -2, 150, 136, 60, hM, (x, y, z) => (y < 0.7 ? 0x8f8a78 : mixHex(0xc4bcaa, 0x6f9a4e, ramp(0.55, 0.66, park(x, z))))); yield; // kent zemini, arada park yeşili
    // rıhtım: taş kordon, kayıklar; Bandırma Vapuru boyu rıhtım boyunca yanaşık (pruva batıya), kıçta bayrak
    quay(near, -330, 330, 0xd6cdbd, 0x5f5a50, 0xc2b69c); yield;
    const vx = 50, vz = -5.4, vs = 2.3; yield;
    near.add(bandirmaGeo(), null, vx, 0, vz, 0, Math.PI / 2, 0, vs); yield;
    const fx = vx + 8.8 * vs, fy = (BANDIRMA_DECK + 2.05) * vs; yield;
    near.add(new THREE.BoxGeometry(1.75, 1.15, 0.04), 0xe30a17, fx + 0.1, fy, vz).add(new THREE.CircleGeometry(0.3, 12), 0xffffff, fx - 0.22, fy, vz - 0.03, 0, Math.PI)
      .add(new THREE.CircleGeometry(0.24, 12), 0xe30a17, fx - 0.12, fy, vz - 0.04, 0, Math.PI).add(new THREE.CircleGeometry(0.11, 5), 0xffffff, fx + 0.18, fy, vz - 0.04, 0, Math.PI);
    for (const x of [vx - 12, vx + 10]) near.add(stick(new THREE.Vector3(x, 1.3, 0.6), new THREE.Vector3(x + (x < vx ? -2 : 2), 3.6, vz + 3.75), 0.05, 4), 0xd9c8a0); yield; // halatlar babalara
    for (const [x0, n] of [[-300, 5], [-210, 4], [-120, 6], [-60, 4], [80, 5], [190, 6], [262, 4]]) for (let i = 0; i < n; i++) boat(near, x0 + i * rand(3.2, 4.4), -3.4, rand(-0.12, 0.12)); yield;
    for (let x = -320; x < 320; x += rand(10, 15)) { if (Math.abs(x - vx) > 16) tree(near, x, 1.05, rand(14.5, 16.5), rand(0.7, 0.9)); yield; }
    // Saathane: meydanda taş saat kulesi (kare gövde, kat silmeleri, dört kadran, kurşun külah); çevresi açık meydan
    const cx = -34, cz = 30, cy = hM(cx, cz) - 0.4, ST = 0xe6dcc4, BAND = 0xb4a688; yield;
    mid.add(new THREE.BoxGeometry(22, 0.5, 18), 0xd2c8b2, cx, cy + 0.2, cz); yield;
    mid.add(new THREE.BoxGeometry(4.6, 1.6, 4.6), BAND, cx, cy + 0.8, cz); yield;
    let yy = cy + 1.6; yield;
    for (const [w, h] of [[3.6, 6], [3.3, 5], [3.1, 4.4]]) {
      mid.add(new THREE.BoxGeometry(w, h, w), ST, cx, yy + h / 2, cz).add(new THREE.BoxGeometry(w + 0.5, 0.35, w + 0.5), BAND, cx, yy + h, cz);
      for (let a = 0; a < 4; a++) { const g = a * Math.PI / 2; mid.add(archShape(0.8, 1.8), 0x5a4a3a, cx + Math.sin(g) * (w / 2 + 0.03), yy + h * 0.3, cz + Math.cos(g) * (w / 2 + 0.03), 0, g); }
      yy += h;
    } yield;
    mid.add(new THREE.BoxGeometry(3.4, 3.2, 3.4), ST, cx, yy + 1.6, cz); yield;
    for (let a = 0; a < 4; a++) {
      const g = a * Math.PI / 2, d = 1.74, px = Math.sin(g), pz = Math.cos(g);
      mid.add(new THREE.CircleGeometry(1.2, 20), 0x2e2926, cx + px * d, yy + 1.6, cz + pz * d, 0, g).add(new THREE.CircleGeometry(1.0, 20), 0xfffdf6, cx + px * (d + 0.04), yy + 1.6, cz + pz * (d + 0.04), 0, g);
    } yield;
    mid.add(new THREE.BoxGeometry(3.9, 0.4, 3.9), BAND, cx, yy + 3.4, cz).add(new THREE.ConeGeometry(2.6, 4.2, 4), 0x7f8c99, cx, yy + 5.7, cz, 0, Math.PI / 4)
      .add(new THREE.CylinderGeometry(0.07, 0.09, 1.6, 5), 0xd9b24a, cx, yy + 8.5, cz);
    // apartman blokları: geniş düz kentte orta katlı, düz damlı, beyaz-krem-pastel; arada park ağaçları
    const plaza = (x, z) => Math.hypot(x - cx, z - cz) < 13 || Math.abs(x - vx) < 14 && z < 26; yield;
    const SM_H = [0xf6f2ea, 0xefe6d6, 0xe8dcc6, 0xdfe6ea, 0xf2e2c6, 0xe6d2c0, 0xd8e2d6, 0xf0d8b8, 0xcfdde6]; yield;
    const pts = scatter(-330, 330, 22, 140, 7.6, (x, z) => hM(x, z) > 1.5 && !plaza(x, z) && park(x, z) < 0.56 && Math.random() < 0.9 - 0.4 * ramp(80, 140, z)); yield;
    for (const c of chunks(pts, 24)) { houses(mid, c, hM, { flat: 0.9, h: [7, 15], s: 1.35, cols: SM_H, roofs: [0xa8473f, 0x8a8f93], slab: 0xcfc8b8, lit: 0.07 }); yield; }
    for (const [x, z] of scatter(-330, 330, 22, 150, 8, (x, z) => hM(x, z) > 1.5 && !plaza(x, z) && park(x, z) > 0.58)) { tree(mid, x, hM(x, z), z, rand(0.8, 1.05)); yield; }
    // arka: alçak, yumuşak yeşil tepeler; solda yuvarlak Amisos tepesi, tepede tümülüsler, kentten tepeye teleferik hattı (direkler, kırmızı kabinler)
    const HZ = 0xd2e2ea, amx = -110, amz = 186; yield;
    const hR = (x, z) => -1 + (26 + 10 * fbm(x * 0.012, 3) + 26 * bump(x, z, amx, amz, 70, 40)) * ramp(140, 215, z) * (1 - 0.25 * ramp(260, 320, z)); yield;
    terrain(far, -520, 520, 145, 330, 140, 30, hR, (x, y, z) => mixHex(mixHex(mixHex(0x6fa34e, 0x4f8a3e, ramp(10, 40, y)), 0x3f7a36, ramp(0.55, 0.7, fbm(x * 0.04, z * 0.04)) * 0.7), HZ, 0.1)); yield;
    for (const [dx, dz, r] of [[-16, 4, 7], [4, -2, 9], [20, 6, 6]]) far.add(new THREE.SphereGeometry(r, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), mixHex(0x8fae5c, HZ, 0.1), amx + dx, hR(amx + dx, amz + dz) - 1, amz + dz, 0, 0, 0, 1, 0.42, 1); yield;
    const ta = new THREE.Vector3(amx - 80, hM(amx - 80, 120) + 9, 120), tb = new THREE.Vector3(amx + 2, hR(amx + 2, amz - 14) + 7, amz - 14); yield;
    far.add(stick(ta, tb, 0.22, 4), 0x3a3f48); yield;
    for (const u of [0.25, 0.55, 0.82]) { const p = ta.clone().lerp(tb, u), gy = u < 0.3 ? hM(p.x, p.z) : hR(p.x, p.z); far.add(new THREE.BoxGeometry(0.8, p.y - gy + 1, 0.8), 0x9aa0a6, p.x, (p.y + gy) / 2, p.z); } yield;
    for (const u of [0.38, 0.7]) { const p = ta.clone().lerp(tb, u); far.add(new THREE.BoxGeometry(2.6, 2.2, 2), 0xd0312d, p.x, p.y - 2.2, p.z).add(new THREE.BoxGeometry(0.15, 1.1, 0.15), 0x3a3f48, p.x, p.y - 0.6, p.z); } yield;
    far.add(new THREE.BoxGeometry(7, 4, 5), 0xe8e4da, tb.x, tb.y - 5, tb.z); yield;
    return { near: near.build(TSOFT), mid: mid.build(TSOFT), far: far.build(TSOFT) };
  },
  *rize() { // ön: Rize limanında rıhtıma bağlı çay mavnası, rıhtımda çay çuvalı yığınları, kayıklar · orta: kıyıdan dimdik kalkan, baştan aşağı çay teraslı yamaç, yamaca tırmanan beyaz evler, tepede Rize Kalesi (surlar, burç, bayrak); sağda denize doldurulmuş yuvarlak sette LED'li çay bardağı kule (led: ayrı malzeme) · arka: sise gömülü sivri, karlı Kaçkar dorukları
    const near = new Kit(), mid = new Kit(), far = new Kit(); yield;
    const shore = x => 15 + 2 * Math.sin(x * 0.013); yield;
    const kale = (x, z) => bump(x, z, -95, 70, 40, 26); yield; // kale tepesi
    const hM = (x, z) => { const d = z - shore(x); return -1 + 3.2 * ramp(-0.5, 3, d) + (52 + 18 * fbm(x * 0.02, z * 0.03)) * ramp(6, 120, d) ** 1.15 + 16 * kale(x, z) * ramp(18, 45, d) + 1.5 * fbm(x * 0.06, z * 0.06) * ramp(2, 20, d); }; yield;
    const slope = (x, z) => Math.abs(hM(x, z + 1) - hM(x, z - 1)) / 2; yield;
    terrain(mid, -340, 340, -2, 150, 136, 80, hM, (x, y, z) => {
      if (y < 0.7) return 0x6d6a5e; // ıslak taş
      const g = mixHex(mixHex(0x4f9a3e, 0x2f7232, ramp(6, 40, y)), 0x245a2a, ramp(0.55, 0.7, fbm(x * 0.05 + 2, z * 0.05)) * 0.7);
      const tea = ramp(0.36, 0.44, fbm(x * 0.022 + 7, z * 0.035)) * ramp(30, 52, z) * (1 - kale(x, z)); // evlerin üstü baştan aşağı çay bahçesi: eşyükselti sıraları
      return mixHex(g, Math.floor(y / 1.5) % 2 ? 0x96d65a : 0x2a6a2a, tea);
    }); yield;
    // liman: taş rıhtım, rıhtıma yanaşık çay mavnası, kayıklar; rıhtımda çay çuvalı yığınları
    quay(near, -330, 330, 0xcfc9bb, 0x55524a, 0xb9b2a2); yield;
    near.add(mavnaGeo(), null, 70, 0, -6.4, 0, Math.PI / 2, 0, 2.1); yield;
    for (const [x0, n] of [[-300, 5], [-200, 4], [-130, 5], [110, 6], [230, 5]]) for (let i = 0; i < n; i++) boat(near, x0 + i * rand(3.2, 4.4), -3.4, rand(-0.12, 0.12)); yield;
    for (const x0 of [-110, 20, 108, 160]) for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) { // çuval yığını: piramit, krem çuvallar yeşil bantlı
      const yy = 1.7 + r * 0.95, c = pick([0xf1ead8, 0xe8dfc6, 0xf4efe2]);
      near.add(new THREE.SphereGeometry(1, 8, 5), (f, cy) => (Math.abs(cy - yy) < 0.13 ? 0x2f7a3a : c), x0 + (i - (4 - r) / 2) * 1.5 + rand(-0.1, 0.1), yy, 6 + rand(-0.2, 0.2), 0, rand(-0.2, 0.2), 0, 0.78, 0.5, 0.62);
    } yield;
    for (let x = -320; x < 320; x += rand(10, 15)) { if (Math.abs(x - 70) > 20) tree(near, x, 1.05, rand(14.5, 16.5), rand(0.7, 0.9)); yield; }
    // Rize Kalesi: tepede dişli sur, köşe kuleleri, kare burç, bayrak
    const kx = -95, kz = 70, ky = hM(kx, kz) - 0.6, ST = 0xc9bea6, ST2 = 0xa89c84; yield;
    mid.add(new THREE.BoxGeometry(24, 4.5, 2), ST, kx, ky + 2.2, kz - 7).add(new THREE.BoxGeometry(2, 4.5, 14), ST, kx - 12, ky + 2.2, kz).add(new THREE.BoxGeometry(2, 4.5, 14), ST, kx + 12, ky + 2.2, kz); yield;
    for (let x = -11; x <= 11; x += 2) mid.add(new THREE.BoxGeometry(1, 1, 2), ST, kx + x, ky + 4.9, kz - 7); yield;
    for (const dx of [-12, 12]) { mid.add(new THREE.CylinderGeometry(2.2, 2.4, 7, 10), ST2, kx + dx, ky + 3.5, kz - 7); for (let a = 0; a < 6; a++) mid.add(new THREE.BoxGeometry(0.9, 0.9, 0.9), ST2, kx + dx + Math.sin(a) * 2, ky + 7.4, kz - 7 + Math.cos(a) * 2); } yield;
    mid.add(new THREE.BoxGeometry(7, 11, 7), ST, kx, ky + 5.5, kz); yield;
    for (let a = 0; a < 4; a++) for (const d of [-2.4, 0, 2.4]) mid.add(new THREE.BoxGeometry(1, 1.1, 1), ST, kx + (a % 2 ? d : (a ? 3 : -3)), ky + 11.5, kz + (a % 2 ? (a > 2 ? 3 : -3) : d)); yield;
    mid.add(new THREE.CylinderGeometry(0.12, 0.12, 5, 5), 0xe8e4da, kx, ky + 13.5, kz).add(new THREE.BoxGeometry(0.06, 1.5, 2.4), 0xe30a17, kx, ky + 15.2, kz + 1.25)
      .add(new THREE.CircleGeometry(0.4, 12), 0xffffff, kx + 0.04, ky + 15.2, kz + 0.9, 0, Math.PI / 2);
    // evler: kıyıdan yamaca basamak basamak; yukarıda seyrelir, kale tepesinin eteğinde kesilir
    const BK_H = [0xf6f4ee, 0xf1ece0, 0xe6e2d6, 0xf4efe2, 0xdfe6e6, 0xefe2c8], tx = -12, tz = 6; yield;
    const pts = scatter(-330, 300, 20, 120, 6.2, (x, z) => hM(x, z) > 2.5 && slope(x, z) < 1.4 && kale(x, z) < 0.35 && Math.hypot(x - tx, z - tz) > 22 && Math.random() < 0.85 - 0.8 * ramp(28, 80, z)); yield;
    for (const c of chunks(pts, 24)) { houses(mid, c, hM, { flat: 0.15, h: [3.2, 6.8], s: 0.85, cols: BK_H, roofs: [0x8a8f93, 0x7d8388, 0xa8473f, 0x9aa0a4], lit: 0.05 }); yield; }
    for (const [x, z] of scatter(-330, 330, 22, 150, 9, (x, z) => hM(x, z) > 3 && kale(x, z) < 0.3 && fbm(x * 0.05 + 2, z * 0.05) > 0.5)) { tree(mid, x, hM(x, z), z, rand(0.7, 1.05)); yield; }
    // çay bardağı kulenin seti: kıyının önüne doldurulmuş yuvarlak taş set, kırmızı tabak (bardak led olarak ayrı çizilir)
    mid.add(new THREE.CylinderGeometry(15, 16, 3, 28), 0x9a9890, tx, 0.3, tz).add(new THREE.CylinderGeometry(9.5, 8.5, 1.2, 28), 0xc8241c, tx, 2.2, tz)
      .add(new THREE.TorusGeometry(9.4, 0.3, 6, 32), 0xf6f2ea, tx, 2.8, tz, Math.PI / 2);
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; mid.add(new THREE.IcosahedronGeometry(rand(1.2, 1.8), 0), vert((f, y) => mixHex(0x5e5a52, 0x9a958a, y + 0.6)), tx + Math.cos(a) * 15.5, 0, tz + Math.sin(a) * 15.5, rand(0, 3), rand(0, 3)); } yield;
    // arka: sise gömülü sivri Kaçkar dorukları: yamaçta orman, üstte kaya, tepelerde kar
    const HZ = 0xcfdcdc; yield;
    const hR = (x, z) => -1 + (130 + 50 * fbm(x * 0.014, 3) + 40 * Math.abs(Math.sin(x * 0.011 + 0.6))) * ramp(140, 230, z) ** 1.2 * (1 - 0.15 * ramp(270, 320, z)); yield;
    terrain(far, -520, 520, 145, 330, 150, 34, hR, (x, y, z) => {
      const tea = ramp(0.4, 0.48, fbm(x * 0.03 + 7, z * 0.03)) * ramp(8, 16, y) * (1 - ramp(50, 62, y));
      const g = mixHex(mixHex(0x2a6e2a, 0x1c4a22, ramp(10, 80, y)), Math.floor(y / 2.4) % 2 ? 0x86c04e : 0x2f6a2a, tea);
      const rock = mixHex(0x7d8580, 0x9aa29c, fbm(x * 0.05, y * 0.05));
      return mixHex(mixHex(mixHex(g, rock, ramp(95, 120, y)), 0xf2f5f4, ramp(135, 155, y)), HZ, 0.14 + 0.2 * ramp(60, 100, y) * (1 - ramp(120, 150, y))); // ortası sise gömülü
    }); yield;
    return { near: near.build(TSOFT), mid: mid.build(TSOFT), far: far.build(TSOFT), led: { layer: 'mid', geo: new THREE.LatheGeometry(teaGlassProfile().map(p => new THREE.Vector2(p.x * 2.3, p.y * 2.3 + 2.6)), 32), x: tx, y: 0, z: tz } };
  },
};

// ---------------- Rize: çay mavnası, çay bardağı kule, kalkan uçak ----------------
// Çay işçileri: başörtülü çaycı kadın (yeşil önlük) ve kasketli çaycı amca. Mavnadaki atıcılar ve kulenin rıhtımındakiler bunlar
export const TEA_LOOKS = [
  { id: 'cayci1', kind: 'teyze', shirt: 0x3f8a46, pants: 0x2f3b4c, skin: 0xd49b74, hair: 0, skirt: true, hat: 'esarp', hatCol: 0xe8d8a8, pose: 'down' },
  { id: 'cayci2', kind: 'amca', shirt: 0xf2efe6, pants: 0x3a3f4a, skin: 0xc98d68, hair: 2, hat: 'kasket', hatCol: 0x3b3b3b, must: 0x2e211a, jacket: 0x2f6a3a, pose: 'down' },
];

// ---------------- çay mavnası (Rize) ----------------
// Korsan kalıbı (main.js spawnPirate, city.mavna): Rize limanından çay çuvalı taşıyan düz güverteli mavna şeridi yandan keser. Pruva -z.
// Martı boyunda dolu yerler (MAVNA_GATE [merkez, yarı boy, yarı en, tepe], yerel z, kutulara her yana 0.25 m pay): pruvadaki yüksek çuval yığını (-6.9..-4.1),
// ortadaki yüksek yığın (-0.6..2.4) ve kıçtaki kaptan köşkü (4.9..7.5, direk ve baca dahil). Aradaki güverte kapı (MAVNA_GAP): iki çay işçisi simidi oraya atar.
// Köşkün önündeki alçak yığının (2.6..4.6) tepesi martının altında kalır: üstünden geçilir (kutusu var, tepesi alçak).
export const MAVNA_DECK = 1.1;
export const MAVNA_GATE = [[-5.5, 1.65, 2.5, 7.7], [0.9, 1.75, 2.5, 7.15], [3.6, 1.25, 2.5, 3.7], [6.2, 1.55, 1.85, 9.2]], MAVNA_GAP = -2.35;
const SACK = [0xf1ead8, 0xe8dfc6, 0xf4efe2, 0xe2d6b8], SACK_G = 0x2f7a3a, SACK_GEO = new THREE.SphereGeometry(1, 7, 4); // çuval: yassı yastık (komşusuna hafif biner, aralarda kara boşluk kalmaz)
// çuval yığını: krem dokuma çuvallar, arada yeşil baskılı; sıra sıra şaşırtmalı (tuğla gibi), her biri hafif yamuk. Üstte bağlama kayışları
function sackStack(k, z0, z1, top) {
  const L = 0.9, H = 0.55, W = 1.38, n = Math.round((z1 - z0) / L);
  let row = 0;
  for (let y = MAVNA_DECK + H / 2; y + H / 2 <= top + 0.02; y += H, row++) {
    const sh = row % 2 ? L / 2 : 0, last = y + H * 1.5 > top + 0.02;
    for (let i = 0; i < n - (sh ? 1 : 0); i++) for (const x of [-1.4, 0, 1.4]) {
      if (last && Math.random() < 0.12) continue; // tepede birkaç çuval eksik: düz duvar gibi durmasın
      const c = pick(SACK), plain = Math.random() < 0.25, yy = y + rand(-0.03, 0.03); // çoğu krem çuvalın ortasında yeşil baskı bandı; arada düz çuval
      k.add(SACK_GEO, plain ? c : (f, cy) => (Math.abs(cy - yy) < H * 0.13 ? SACK_G : c), x + rand(-0.06, 0.06), yy, z0 + L / 2 + sh + i * L, rand(-0.05, 0.05), rand(-0.1, 0.1), rand(-0.05, 0.05), W * 0.56, H * 0.62, L * 0.6);
    }
  }
  const zc = (z0 + z1) / 2;
  for (const x of [-2.12, 2.12]) for (const dz of [-(z1 - z0) / 3, (z1 - z0) / 3]) k.add(new THREE.BoxGeometry(0.05, top - MAVNA_DECK, 0.12), 0xc8352e, x, (top + MAVNA_DECK) / 2, zc + dz); // kırmızı kayışlar
  k.add(new THREE.BoxGeometry(4.3, 0.06, 0.12), 0xc8352e, 0, top + 0.02, zc - (z1 - z0) / 3).add(new THREE.BoxGeometry(4.3, 0.06, 0.12), 0xc8352e, 0, top + 0.02, zc + (z1 - z0) / 3);
}
let mavnaG = null;
export function mavnaGeo() {
  if (mavnaG) return mavnaG;
  const D = MAVNA_DECK, WHITE = 0xf2efe9, RED = 0xc8352e, WIN = 0x34485c;
  const k = new Kit()
    .add(new THREE.BoxGeometry(4.6, 0.9, 15.6), 0x7a2a22, 0, -0.1, 0)                                            // su altı: pas kırmızısı
    .add(new THREE.BoxGeometry(4.66, 0.55, 15.7), 0x1d1f24, 0, 0.62, 0)                                          // kara borda
    .add(new THREE.BoxGeometry(4.7, 0.12, 15.8), 0xe0b030, 0, 0.92, 0)                                           // sarı yaka bandı
    .add(new THREE.BoxGeometry(4.4, 0.08, 15.4), 0x6d6a62, 0, D - 0.02, 0)                                       // güverte
    .add(new THREE.BoxGeometry(4.5, 0.9, 1.6), 0x1d1f24, 0, 0.55, -8.2, -0.45)                                    // pruva: kalkık rampa burnu
    .add(new THREE.BoxGeometry(4.0, 0.12, 1.5), 0xe0b030, 0, 1.0, -8.45, -0.45);
  for (const s of [-1, 1]) {
    k.add(new THREE.BoxGeometry(0.08, 0.45, 15.2), 0x1d1f24, s * 2.3, D + 0.2, 0);                                // küpeşte
    for (const z of [-7.2, -3.6, 0.3, 4.8]) k.add(new THREE.CylinderGeometry(0.24, 0.24, 0.4, 8), 0x2a2d33, s * 2.36, 0.62, z, 0, 0, Math.PI / 2); // borda lastikleri
    lifeRing(k, 0.3, s * 2.42, D + 0.9, 5.3, 0);
  }
  sackStack(k, -6.9, -4.1, 7.6);
  sackStack(k, -0.6, 2.4, 7.0);
  sackStack(k, 2.65, 4.6, 3.55);
  for (const [z0, z1, top] of [[-6.9, -4.1, 7.6], [-0.6, 2.4, 7.0]]) k.add(new THREE.BoxGeometry(4.35, 0.1, z1 - z0 + 0.1), 0x3f8a46, 0, top + 0.08, (z0 + z1) / 2); // üstte yeşil branda
  // kaptan köşkü: beyaz, pencere bandı, kırmızı saçak; üstte küçük köprüüstü, direkte Türk bayrağı, kara-kırmızı baca
  k.add(new THREE.BoxGeometry(3.0, 2.5, 2.7), WHITE, 0, D + 1.25, 6.2)
    .add(new THREE.BoxGeometry(3.06, 0.6, 2.4), WIN, 0, D + 1.85, 6.1)
    .add(new THREE.BoxGeometry(3.3, 0.18, 3.0), RED, 0, D + 2.6, 6.2)
    .add(new THREE.BoxGeometry(2.1, 1.3, 1.7), WHITE, 0, D + 3.35, 6.0)
    .add(new THREE.BoxGeometry(2.16, 0.5, 1.5), WIN, 0, D + 3.5, 5.95)
    .add(new THREE.BoxGeometry(2.3, 0.14, 1.9), RED, 0, D + 4.05, 6.0)
    .add(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 5), 0xe8ebee, 0, D + 5.6, 5.8)
    .add(new THREE.BoxGeometry(0.04, 0.7, 1.05), 0xe30a17, 0, D + 6.8, 6.35)
    .add(new THREE.CircleGeometry(0.22, 10), 0xffffff, 0.03, D + 6.8, 6.2, 0, Math.PI / 2).add(new THREE.CircleGeometry(0.22, 10), 0xffffff, -0.03, D + 6.8, 6.2, 0, -Math.PI / 2)
    .add(new THREE.CylinderGeometry(0.34, 0.38, 2.2, 10), (f, y) => (y > D + 4.3 ? RED : 0x1d1f24), 0, D + 3.5, 7.3);
  return (mavnaG = k.build());
}
// tayfa: kaptan köşkün kapısında, bir işçi pruvada; throwers: kapıdaki güvertede simit tutan iki çay işçisi (main.js atış kalıbıyla fırlatır)
export function makeMavna() {
  const g = new THREE.Group();
  const h = new THREE.Mesh(mavnaGeo(), vcMat); h.castShadow = true; g.add(h);
  addCrew(g, [[1.9, MAVNA_DECK, 4.85, 0.3], [-0.4, MAVNA_DECK, -7.4, 0]]);
  const throwers = [[-0.9, -3.0], [0.9, -1.7]].map(([x, z], i) => {
    const p = makePerson(true, TEA_LOOKS[i]); p.mesh.position.set(x, MAVNA_DECK, z); p.mesh.scale.setScalar(0.85); g.add(p.mesh);
    return p;
  });
  return { g, throwers };
}

// ---------------- çay bardağı kule (Rize) ----------------
// Düden kalıbı (main.js spawnFalls, city.kule): Rize-Artvin Havalimanı'nın ince belli çay bardağı biçimli kulesi. Şeridin yanında denize doldurulmuş yuvarlak
// rıhtımda, kırmızı tabağın üstünde durur. Gövde tek parça (LatheGeometry), üstü tek canvas dokusuyla kaplı LED noktalar: çoğu kırmızı (demli çay),
// ağza doğru beyaz, en üstte kırmızı bant. Üstüne geçen ikinci kılıfta (kuleRingMat) parlak bir ışık halkası doku kaydırılarak bardağı tırmanır:
// halka ağza varınca çaydan buhar fışkırır (main.js). Yerel: kule ekseni x=0, y=0 deniz; rıhtım her yöne KULE_QR. KULE_H: bardağın ağzı
export const KULE_H = 17.2, KULE_QR = 5.0;
const KULE_BASE = 1.55; // bardağın dibi (tabağın üstü)
function kuleLathe(s = 1) { return new THREE.LatheGeometry(teaGlassProfile().map(p => new THREE.Vector2(p.x * s, p.y + KULE_BASE)), 40); }
// LED dokusu (util.js teaGlassLedTex): kara-kızıl zemin üstünde nokta ızgarası; altta demli çay kırmızısı, ağza yakın beyaz, en üstte kırmızı bant
export const kuleLedMat = new THREE.MeshBasicMaterial({ map: teaGlassLedTex() });
// halka dokusu: ortada parlak, yumuşak kenarlı ince bant (yalnız ortası dolu, uçlar boş: kaydırınca tek halka görünür)
export const ringTex = (wrap) => { const t = canvasTex(4, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, 'rgba(255,240,200,0)'); r.addColorStop(0.4, 'rgba(255,240,200,0)'); r.addColorStop(0.47, 'rgba(255,250,235,1)'); r.addColorStop(0.53, 'rgba(255,250,235,1)'); r.addColorStop(0.6, 'rgba(255,240,200,0)'); r.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }); if (wrap) t.wrapT = THREE.RepeatWrapping; return t; };
export const KULE_RING_TEX = ringTex(false), KULE_CHASE_TEX = ringTex(true); // tek halka (işaret) ve art arda halkalar (buhar fışkırırken)
export const kuleRingMat = new THREE.MeshBasicMaterial({ map: KULE_RING_TEX, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
let kuleG = null;
export function kuleGeo() { // { body: LED'li bardak, ring: halka kılıfı, base: rıhtım + tabak + çay yüzü (vcMat) }
  if (kuleG) return kuleG;
  const k = new Kit(), stone = vert((f, y, x, z) => mixHex(0x7d786e, 0xa8a296, ramp(-0.6, 1.4, y)));
  k.add(new THREE.CylinderGeometry(KULE_QR, KULE_QR + 0.6, 1.4, 28), stone, 0, 0.0, 0);                          // dolgu rıhtım
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + rand(-0.08, 0.08); k.add(new THREE.IcosahedronGeometry(rand(0.55, 0.85), 0), vert((f, y) => mixHex(0x5e5a52, 0x9a958a, y + 0.4)), Math.cos(a) * (KULE_QR + 0.45), rand(-0.3, 0.1), Math.sin(a) * (KULE_QR + 0.45), rand(0, 3), rand(0, 3), 0, 1, 0.7, 1); } // kıyı taşları
  k.add(new THREE.CylinderGeometry(3.9, 3.3, 0.45, 32), 0xc8241c, 0, 0.92, 0)                                    // kırmızı tabak
    .add(new THREE.TorusGeometry(3.85, 0.12, 6, 32), 0xf6f2ea, 0, 1.15, 0, Math.PI / 2)                          // tabağın beyaz yaldızlı kenarı
    .add(new THREE.CylinderGeometry(1.75, 1.75, 0.42, 24), 0xf6f2ea, 0, 1.34, 0)                                  // bardağın oturduğu halka
    .add(new THREE.CircleGeometry(2.96, 32), 0x7a1208, 0, KULE_BASE + 15.35, 0, -Math.PI / 2)                    // çayın yüzü
    .add(new THREE.TorusGeometry(3.04, 0.09, 6, 40), 0xfff4e6, 0, KULE_BASE + 15.6, 0, Math.PI / 2)              // ağzın beyaz kenarı
    .add(new THREE.BoxGeometry(0.9, 1.4, 0.12), 0x3a3f48, 0, 2.3, 2.2)                                            // kapı
    .add(new THREE.BoxGeometry(1.4, 0.12, 0.8), 0xd8d2c4, 0, 1.58, 2.6);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.4; k.add(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 4), 0xe8ebee, Math.cos(a) * 3.0, 1.65, Math.sin(a) * 3.0); } // korkuluk dikmeleri
  return (kuleG = { body: kuleLathe(1), ring: kuleLathe(1.02), base: k.build() });
}
export function makeKule() {
  const g = new THREE.Group(), q = kuleGeo();
  const base = new THREE.Mesh(q.base, vcMat); base.castShadow = true; base.receiveShadow = true; g.add(base);
  const body = new THREE.Mesh(q.body, kuleLedMat); g.add(body);
  const ring = new THREE.Mesh(q.ring, kuleRingMat); ring.renderOrder = 2; g.add(ring);
  g.userData.ring = ring;
  return g;
}

// ---------------- kalkan uçak ve deniz dolgusu pist (Rize) ----------------
// İmbat kalıbı (main.js spawnImbat, city.ucak): Rize-Artvin Havalimanı denize doldurulmuş: şeridin yanında taş kıyılı geniş dolgu, üstünde apron, taksi yolu ve pist.
// Yerel: dolgunun şeride bakan kenarı x=0, dolgu +x'e uzanır, boyu z (RUNWAY_LEN). Pistin ekseni x=RUNWAY_X
export const RUNWAY_LEN = 220, RUNWAY_W = 30, RUNWAY_X = 17;
let runwayG = null;
export function runwayGeo() {
  if (runwayG) return runwayG;
  const k = new Kit(), H = 0.55;
  k.add(new THREE.BoxGeometry(RUNWAY_W, 1.3, RUNWAY_LEN), 0x9a9890, RUNWAY_W / 2, H - 0.65, 0)                   // dolgu
    .add(new THREE.BoxGeometry(9, 0.06, RUNWAY_LEN - 6), 0x3a3d42, RUNWAY_X, H + 0.02, 0)                        // pist
    .add(new THREE.BoxGeometry(8, 0.05, RUNWAY_LEN - 10), 0x55585e, 5.5, H + 0.01, 0);                            // şeride yakın apron / taksi yolu
  for (let z = -RUNWAY_LEN / 2 + 8; z < RUNWAY_LEN / 2 - 8; z += 9) k.add(new THREE.BoxGeometry(0.35, 0.05, 4.5), 0xf4f4ee, RUNWAY_X, H + 0.06, z); // orta çizgi
  for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.22, 0.05, RUNWAY_LEN - 8), 0xf4f4ee, RUNWAY_X + s * 4.1, H + 0.06, 0);           // pist kenar çizgileri
  for (let z = -RUNWAY_LEN / 2 + 4; z < RUNWAY_LEN / 2 - 4; z += 4.5) k.add(new THREE.BoxGeometry(0.18, 0.05, 1.6), 0xe8c33a, 5.5, H + 0.05, z); // taksi yolu sarı çizgisi
  for (let z = -RUNWAY_LEN / 2; z <= RUNWAY_LEN / 2; z += rand(1.3, 2.1)) k.add(new THREE.IcosahedronGeometry(rand(0.6, 0.95), 0), vert((f, y) => mixHex(0x5e5a52, 0xa8a296, y + 0.5)), rand(-0.3, 0.3), rand(-0.2, 0.2), z, rand(0, 3), rand(0, 3), 0, 1, 0.75, 1); // şerit kenarında kıyı taşları
  for (let z = -RUNWAY_LEN / 2 + 20; z < RUNWAY_LEN / 2; z += 30) k.add(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 5), 0x9aa0a6, 1.2, H + 1.1, z).add(new THREE.BoxGeometry(0.5, 0.3, 0.5), 0xffe7a0, 1.2, H + 2.25, z); // apron lambaları
  return (runwayG = k.build());
}
// uçak: dar gövdeli yolcu jeti. Gövde torna profili (yuvarlak burun, kuyrukta yukarı kalkan incelen koni), ok açılı incelen kanatlar (hafif dihedral,
// uçta kırmızı winglet), kanat altında askılı iki motor (gri ağız halkası, koyu fan), ok açılı yatay kuyruk, kırmızı dikey kuyruk, karında açık gri.
// Burun -z, yerel y=0 tekerlek altı. PLANE_EXH: motorların arkası (jet çıkışı)
export const PLANE_LEN = 11, PLANE_EXH = [[-2.25, 0.85, 1.3], [2.25, 0.85, 1.3]];
let planeG = null;
// düzlem şekli (plan: [yan, boy] noktaları) → kalınlık th ile katı levha; yan = x, boy = z (kanat) ya da yan = z, boy = y (dikey kuyruk)
const slab = (pts, th) => { const sh = new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v))); const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); g.translate(0, 0, -th / 2); return g; };
export function planeGeo() {
  if (planeG) return planeG;
  const W = 0xf6f6f2, BELLY = 0xd9dde2, RED = 0xd0202a, GREY = 0xb8bec6, DARK = 0x2c3a4c, Y = 1.55;
  // gövde: profil burundan (t=0) kuyruğa (t=10.7); z = t - 5.1. Kuyruk konisi yukarı kalkar
  const prof = [[0, 0], [0.32, 0.1], [0.56, 0.4], [0.72, 0.95], [0.79, 1.7], [0.8, 2.6], [0.8, 7.0], [0.74, 8.0], [0.58, 9.0], [0.36, 9.9], [0.16, 10.5], [0.02, 10.7]];
  const fus = new THREE.LatheGeometry(prof.map(([r, t]) => new THREE.Vector2(r, t - 5.1)), 16); fus.rotateX(Math.PI / 2); fus.computeVertexNormals();
  { const p = fus.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > 1.9) p.setY(i, p.getY(i) * (1 - 0.12 * ramp(1.9, 5.6, z)) + 0.62 * ramp(1.9, 5.6, z) ** 1.4); } fus.computeVertexNormals(); }
  const k = new Kit()
    .add(fus, vert((f, y) => (y < Y - 0.38 ? BELLY : W)), 0, Y, 0)                                                         // gövde (karın açık gri)
    .add(new THREE.BoxGeometry(0.5, 0.2, 0.36), DARK, 0, Y + 0.42, -4.1, -0.55).add(new THREE.BoxGeometry(0.42, 0.2, 0.3), DARK, 0.42, Y + 0.32, -4.0, -0.5, 0.5).add(new THREE.BoxGeometry(0.42, 0.2, 0.3), DARK, -0.42, Y + 0.32, -4.0, -0.5, -0.5) // kokpit camları
    .add(new THREE.BoxGeometry(0.05, 0.16, 6.2), DARK, 0.79, Y + 0.22, 0.1).add(new THREE.BoxGeometry(0.05, 0.16, 6.2), DARK, -0.79, Y + 0.22, 0.1)      // pencere sırası
    .add(new THREE.BoxGeometry(0.05, 0.1, 7.6), RED, 0.795, Y - 0.08, -0.2).add(new THREE.BoxGeometry(0.05, 0.1, 7.6), RED, -0.795, Y - 0.08, -0.2)     // kırmızı yan çizgi
    .add(slab([[3.4, 0.55], [5.8, 0.55], [6.05, 3.0], [5.3, 3.0]], 0.16), RED, 0, Y, 0, 0, -Math.PI / 2, 0)                        // dikey kuyruk (ok açılı)
    .add(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 6), 0x2a2d33, 0, 0.45, -3.2).add(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 8), 0x1d1f24, 0, 0.22, -3.2, 0, 0, Math.PI / 2); // burun tekeri
  for (const s of [-1, 1]) {
    const wing = slab([[0.5, -0.5], [5.7, 1.95], [5.7, 2.6], [0.5, 1.9]].map(([u, v]) => [s * u, v]), 0.14); wing.rotateX(Math.PI / 2);
    const tail = slab([[0.2, 4.2], [2.5, 5.45], [2.5, 5.9], [0.2, 5.4]].map(([u, v]) => [s * u, v]), 0.1); tail.rotateX(Math.PI / 2);
    k.add(wing, W, 0, Y - 0.32, 0, 0, 0, s * 0.07)                                                                       // kanat (ok açılı, dihedral)
      .add(new THREE.BoxGeometry(0.1, 0.75, 0.6), RED, s * 5.68, Y + 0.32, 2.35, 0.35, 0, -s * 0.15)                     // winglet
      .add(tail, W, 0, Y + 0.5, 0, 0, 0, s * 0.1)                                                                       // yatay kuyruk
      .add(new THREE.BoxGeometry(0.14, 0.32, 1.0), GREY, s * 2.25, 1.2, 0.35)                                            // motor askısı
      .add(new THREE.CylinderGeometry(0.44, 0.36, 1.8, 14), W, s * 2.25, 0.85, 0.4, Math.PI / 2)                         // motor kaportası
      .add(new THREE.TorusGeometry(0.4, 0.07, 6, 14), GREY, s * 2.25, 0.85, -0.5)                                       // ağız halkası
      .add(new THREE.CircleGeometry(0.4, 14), 0x23262c, s * 2.25, 0.85, -0.47, 0, Math.PI)                              // fan
      .add(new THREE.ConeGeometry(0.22, 0.5, 10), 0x55595f, s * 2.25, 0.85, 1.35, Math.PI / 2)                          // egzoz konisi
      .add(new THREE.CylinderGeometry(0.11, 0.11, 0.9, 6), 0x2a2d33, s * 0.95, 0.45, 0.9).add(new THREE.CylinderGeometry(0.26, 0.26, 0.24, 8), 0x1d1f24, s * 0.95, 0.22, 0.9, 0, 0, Math.PI / 2); // ana teker
  }
  return (planeG = k.build({ smooth: true }));
}
// motor alevi: iki motorun arkasında turuncu-sarı ışık diski (toplanır parlaklık; main.js gaz verildikçe büyütür). Tek geometri, tek malzeme
export const planeGlowMat = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
export const PLANE_GLOW = (() => { const k = new Kit(); for (const [x, y, z] of PLANE_EXH) k.add(new THREE.CircleGeometry(0.36, 12), 0xffffff, x, y, z, 0, 0, 0).add(new THREE.ConeGeometry(0.3, 1.4, 10, 1, true), 0xffffff, x, y, z + 0.7, -Math.PI / 2); return k.build(); })();

// ---------------- Muğla: Caretta caretta, çam balı kovanları, Ölüdeniz yamaç paraşütü ----------------
// Caretta (Dalyan/İztuzu): turuncu kahve plakalı kabuk, sarımsı kafa ve yüzgeçler, iri göz. Pruva -z, su çizgisi y=0. Ön yüzgeçler ayrı parça (main.js kürek çektirir).
// TURTLE_FLIP: sağ ön yüzgeç, kökü (0,0,0); sol için scale.x = -1
let turtleG = null;
export function turtleGeo() {
  if (turtleG) return turtleG;
  const SH = 0x8a5226, SH2 = 0xb06a30, SKIN = 0xd9b26a;
  const k = new Kit()
    .add(new THREE.SphereGeometry(0.75, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), vert((f, y, x, z) => ((Math.floor((x + 2) * 2.2) + Math.floor((z + 2) * 2.2)) % 2 ? SH : SH2)), 0, 0.02, 0, 0, 0, 0, 1, 0.42, 1.25)
    .add(new THREE.CylinderGeometry(0.78, 0.74, 0.08, 14), 0xe2c47e, 0, 0.0, 0, 0, 0, 0, 1, 1, 1.25)
    .add(new THREE.SphereGeometry(0.3, 10, 7), SKIN, 0, 0.12, -1.05, 0, 0, 0, 1, 0.85, 1.15)
    .add(new THREE.SphereGeometry(0.2, 8, 5), 0xa87a3e, 0, 0.27, -1.08, 0, 0, 0, 1, 0.5, 1.1);
  for (const s of [-1, 1]) {
    k.add(new THREE.SphereGeometry(0.075, 7, 5), 0xffffff, s * 0.2, 0.2, -1.22).add(new THREE.SphereGeometry(0.045, 6, 4), 0x111111, s * 0.23, 0.21, -1.26)
      .add(new THREE.SphereGeometry(0.15, 6, 4), SKIN, s * 0.48, -0.02, 0.85, 0, 0, 0, 1, 0.35, 1.5); // arka yüzgeç
  }
  k.add(new THREE.ConeGeometry(0.1, 0.35, 5), SKIN, 0, -0.02, 1.0, Math.PI / 2, 0, 0);
  return (turtleG = k.build());
}
export const TURTLE_FLIP = new Kit().add(new THREE.SphereGeometry(0.2, 7, 5), 0xd9b26a, 0.5, -0.03, 0.12, 0, -0.5, 0, 2.4, 0.3, 0.9).build();

// Çam balı kovanları: kayalık burunda iki çam, renk renk boyalı kutu kovanlar. Yerel: kıyı kenarı x=0, kara +x'e
let hiveG = null;
export function hivesGeo() {
  if (hiveG) return hiveG;
  const rock = vert((f, y, x, z) => mixHex(0x8f7a55, 0xc9b086, ramp(-0.4, 1.4, y)));
  const k = new Kit().add(new THREE.SphereGeometry(1, 14, 7), rock, 3.2, -0.5, 0, 0, 0, 0, 4, 1.9, 7.5);
  const COLS = [0x2f7fd6, 0xfbf8f0, 0xffc23a, 0x3fa36a, 0xe5484d, 0x7fc8e8];
  let i = 0;
  for (const z of [-4.5, -2.5, -0.5, 1.5, 3.5]) for (const x of [1.6, 3.1]) {
    const c = COLS[i++ % COLS.length], y = 1.15 + (x > 2 ? 0.25 : 0);
    k.add(new THREE.BoxGeometry(0.9, 0.85, 0.9), c, x, y, z).add(new THREE.BoxGeometry(1.05, 0.12, 1.05), 0xd7d2c6, x, y + 0.48, z)
      .add(new THREE.BoxGeometry(0.05, 0.08, 0.35), 0x3a2a14, x - 0.46, y - 0.3, z);
  }
  for (const [x, z, h] of [[4.4, -3.2, 5.2], [4.6, 2.6, 6.2]]) k.add(new THREE.CylinderGeometry(0.16, 0.22, h, 6), 0x6b4a32, x, 1 + h / 2, z)
    .add(new THREE.SphereGeometry(1.6, 9, 6), 0x3f6e34, x, 1 + h + 0.3, z, 0, 0, 0, 1.4, 0.55, 1.4).add(new THREE.SphereGeometry(1.1, 8, 5), 0x4f8a42, x - 0.3, 1 + h + 0.9, z + 0.2, 0, 0, 0, 1.3, 0.5, 1.3);
  return (hiveG = k.build());
}
// bal kavanozu: amber bal, kareli bez kapak, etiket. Yerel merkez gövdenin ortası
export const HONEY = new Kit().add(new THREE.CylinderGeometry(0.34, 0.36, 0.62, 12), 0xf0a21a, 0, 0, 0).add(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 12), 0xffd56a, 0, 0.33, 0)
  .add(new THREE.CylinderGeometry(0.4, 0.42, 0.14, 12), (f, y) => (f % 4 < 2 ? 0xe5484d : 0xfbf8f0), 0, 0.4, 0).add(new THREE.BoxGeometry(0.5, 0.26, 0.04), 0xfbf3dc, 0, -0.02, -0.34)
  .add(new THREE.BoxGeometry(0.5, 0.26, 0.04), 0xfbf3dc, 0, -0.02, 0.34).build({ smooth: true });
// arı: sarı-siyah bantlı tombul gövde, iki beyaz kanat (sürü main.js'te titrer)
export const BEE = new Kit().add(new THREE.SphereGeometry(0.11, 7, 5), vert((f, y, x, z) => (Math.abs(z) < 0.03 || Math.abs(z) > 0.1 ? 0x1d1a14 : 0xffc21a)), 0, 0, 0, Math.PI / 2, 0, 0, 1, 1.45, 1)
  .add(new THREE.SphereGeometry(0.06, 5, 3), 0xffffff, 0.07, 0.09, 0, 0, 0, 0.5, 1.4, 0.3, 1).add(new THREE.SphereGeometry(0.06, 5, 3), 0xffffff, -0.07, 0.09, 0, 0, 0, -0.5, 1.4, 0.3, 1).build();

// Ölüdeniz yamaç paraşütü (tandem): kavisli kanat (hücre hücre renkli), askı ipleri, kanat altta ortada (0,0,0) olan koşum çubuğu. Kanat açıklığı x, uçuş -z.
// Pilot arkada, yolcu önde oturur (main.js makePerson ekler). GLIDER_UP: koşumdan kanada yükseklik
export const GLIDER_UP = 4.4;
let gliderG = {};
export function gliderGeo(ci) {
  if (gliderG[ci]) return gliderG[ci];
  const SETS = [[0xe5484d, 0xffd23f, 0xfbf8f0], [0x2f7fd6, 0xfbf8f0, 0xff7eb6], [0x3fa36a, 0xffd23f, 0x2b3a4c], [0x9b5de5, 0xff8a3d, 0xfbf8f0]], C = SETS[ci % SETS.length];
  const k = new Kit(), R = 4.2, N = 11;
  for (let i = 0; i < N; i++) {
    const a = (i - (N - 1) / 2) * 0.12, x = Math.sin(a) * R, y = GLIDER_UP + Math.cos(a) * R - R;
    k.add(new THREE.BoxGeometry(0.78, 0.3, 1.7), C[i % 3], x, y, 0, 0, 0, -a, 1, 1, 1)
      .add(new THREE.BoxGeometry(0.78, 0.12, 0.4), C[(i + 1) % 3], x, y + 0.05, -0.95, 0.3, 0, -a);
  }
  const o = new THREE.Vector3(0, 0.1, 0);
  for (const i of [0, 2, 4, 6, 8, 10]) { const a = (i - (N - 1) / 2) * 0.12; k.add(stick(new THREE.Vector3(Math.sin(a) * R, GLIDER_UP + Math.cos(a) * R - R - 0.15, 0), o, 0.012, 3), 0xf4f1e8); }
  k.add(new THREE.BoxGeometry(0.9, 0.06, 0.06), 0x2b3a4c, 0, 0.1, 0);
  return (gliderG[ci] = k.build());
}

// ---------------- Kızkalesi (Mersin) ----------------
// Truva kalıbı (main.js spawnKale, city.kale): denizdeki kale, kayalık adacığın üstünde köşeleri yuvarlak burçlu sur dörtgeni. Ön ve arka surun ortasında kemerli kapı;
// martı ön kapıdan avluya girer, arka kapıdan çıkar. Yerel: ön sur z=+KALE_HZ (kapı x=0), arka sur z=-KALE_HZ (kapı x=off). Surlar KALE_TOP (mazgallar KALE_MERLON üstte),
// kapı yarı genişliği KALE_GATE, kemer KALE_SPRING'de başlar (tepesi martı boyunun epey üstünde). Avluda yıkık şapel, sarnıç, çalı.
export const KALE_HZ = 9, KALE_W = 10, KALE_TOP = 7.4, KALE_MERLON = 0.7, KALE_GATE = 1.5, KALE_SPRING = 5.4, KALE_T = 1.2, KALE_FLOOR = 0.9;
const kaleCache = {};
export function kaleGeo(...a) { return pureCall(kaleGeo_, a); }
function kaleGeo_(off = 0, mini = false) {
  const key = off + (mini ? 'm' : '');
  if (kaleCache[key]) return kaleCache[key];
  const k = new Kit(), S1 = 0xdcc8a2, S2 = 0xcdb78f, S3 = 0xb29a72, ROCK = 0x8a8276, ROCK2 = 0x6c665c, GRASS = 0x97a356, DARK = 0x2b2620, W = KALE_W, HZ = KALE_HZ, T = KALE_T, G = KALE_GATE, F = KALE_FLOOR;
  const courses = (f, y) => (Math.floor(y * 1.7) % 2 ? S1 : S2);
  // ön ve arka sur: tek parça duvar, kemerli kapı deliği (ExtrudeGeometry deliği), kemer taşları iki yüzde, mazgallar
  const kw = { [HZ]: new Kit(), [-HZ]: new Kit() };
  for (const [z, gx] of [[HZ, 0], [-HZ, off]]) {
    const k = kw[z], s = new THREE.Shape(); s.moveTo(-W, 0); s.lineTo(W, 0); s.lineTo(W, KALE_TOP); s.lineTo(-W, KALE_TOP); s.closePath();
    const h = new THREE.Path(); h.moveTo(gx - G, F); h.lineTo(gx + G, F); h.lineTo(gx + G, KALE_SPRING); h.absarc(gx, KALE_SPRING, G, 0, Math.PI, false); h.lineTo(gx - G, F); s.holes.push(h);
    const wg = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 10 }); wg.translate(0, 0, -T / 2);
    k.add(wg, courses, 0, 0, z);
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; k.add(new THREE.BoxGeometry(0.34, 0.5, T + 0.14), i % 2 ? S3 : S2, gx + Math.cos(a) * (G + 0.2), KALE_SPRING + Math.sin(a) * (G + 0.2), z, 0, 0, a); } // kemer taşları
    for (const sx of [-1, 1]) k.add(new THREE.BoxGeometry(0.36, KALE_SPRING - F, T + 0.12), S3, gx + sx * (G + 0.18), (KALE_SPRING + F) / 2, z); // söveler
    for (let x = -W + 0.5; x <= W - 0.4; x += 1.15) k.add(new THREE.BoxGeometry(0.62, KALE_MERLON, T * 0.55), S1, x, KALE_TOP + KALE_MERLON / 2, z + (z > 0 ? 1 : -1) * T * 0.22);
    k.add(new THREE.BoxGeometry(2 * W, 0.18, T + 0.2), S3, 0, KALE_TOP - 0.05, z); // mazgal altı silmesi
  }
  // yan surlar ve burçlar (şeridin dışında)
  for (const sx of [-1, 1]) {
    k.add(new THREE.BoxGeometry(T, KALE_TOP, 2 * HZ), courses, sx * W, KALE_TOP / 2, 0);
    for (let z = -HZ + 0.6; z <= HZ - 0.5; z += 1.15) k.add(new THREE.BoxGeometry(T * 0.55, KALE_MERLON, 0.62), S1, sx * (W + T * 0.22), KALE_TOP + KALE_MERLON / 2, z);
    for (const [tz, r, h] of [[HZ, 2.0, KALE_TOP + 2.6], [-HZ, 2.0, KALE_TOP + 2.6], [0, 1.6, KALE_TOP + 1.7]]) {
      k.add(new THREE.CylinderGeometry(r, r + 0.25, h, 14), courses, sx * W, h / 2, tz);
      k.add(new THREE.CylinderGeometry(r + 0.12, r + 0.12, 0.2, 14), S3, sx * W, h - 0.05, tz);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; k.add(new THREE.BoxGeometry(0.55, 0.65, 0.4), S1, sx * W + Math.cos(a) * (r - 0.1), h + 0.32, tz + Math.sin(a) * (r - 0.1), 0, -a, 0); }
      for (const y of [h * 0.45, h * 0.72]) { const a = sx > 0 ? 0.5 : Math.PI - 0.5; k.add(new THREE.BoxGeometry(0.16, 0.9, 0.3), DARK, sx * W + Math.cos(a) * (r + 0.05), y, tz + Math.sin(a) * (r + 0.05), 0, -a, 0); } // mazgal pencereleri (kameraya dönük)
    }
  }
  // adacık: kaya kaide, avlu taşlığı, çevrede dalgaya giren kayalar
  k.add(new THREE.BoxGeometry(2 * W + 3.4, F + 0.7, 2 * HZ + 3.4), ROCK, 0, (F - 0.7) / 2, 0)
    .add(new THREE.BoxGeometry(2 * W - T, 0.06, 2 * HZ - T), 0xc2ae88, 0, F + 0.03, 0);
  if (!mini) for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2 + rand(-0.05, 0.05), ex = Math.cos(a) * (W + 2.2), ez = Math.sin(a) * (HZ + 2.2), r = rand(0.8, 1.6);
    k.add(new THREE.DodecahedronGeometry(r, 0), i % 3 ? ROCK : ROCK2, clamp(ex * 1.15, -W - 2.4, W + 2.4), rand(-0.2, 0.3), clamp(ez * 1.2, -HZ - 2.4, HZ + 2.4), rand(0, 3), rand(0, 3), 0, 1, rand(0.45, 0.7), 1);
  }
  // avlu: yıkık şapel (yarım apsis), sarnıç ağzı, yıkık iç duvar parçaları, çalı ve ot öbekleri (şeridin dışına yakın, simit yolunu kapatmaz)
  const ax = -6.6;
  k.add(new THREE.CylinderGeometry(1.8, 1.8, 2.6, 12, 1, true, 0, Math.PI), S2, ax, F + 1.3, -2.2)
    .add(new THREE.BoxGeometry(0.5, 2.0, 3.4), S2, ax - 1.6, F + 1.0, 0)
    .add(new THREE.BoxGeometry(0.5, 1.3, 3.4), S2, ax + 1.6, F + 0.65, 0)
    .add(new THREE.BoxGeometry(1.8, 0.35, 1.8), S3, 6.4, F + 0.17, 3.5)
    .add(new THREE.BoxGeometry(1.2, 0.08, 1.2), DARK, 6.4, F + 0.36, 3.5)
    .add(new THREE.BoxGeometry(3.2, 1.4, 0.5), S2, 6.8, F + 0.7, -4.6)
    .add(new THREE.BoxGeometry(0.5, 0.9, 2.2), S3, 8.2, F + 0.45, -3.4);
  for (const [x, z, s] of [[-8.2, 6.5, 1], [7.8, 6.8, 0.8], [-8.4, -6.8, 0.9], [8.3, -1.2, 0.7], [-4.6, 4.2, 0.6], [4.8, -7.4, 0.7], [-3.8, -7.8, 0.5]])
    k.add(new THREE.IcosahedronGeometry(0.7 * s, 0), GRASS, x, F + 0.35 * s, z, 0, 0, 0, 1.2, 0.7, 1.2);
  for (const [x, z] of [[-1.5, 5.4], [2.6, -2.2], [-3.4, -0.8], [3.4, 6.2]]) k.add(new THREE.BoxGeometry(rand(1.2, 2.2), 0.03, rand(1, 1.8)), 0x8f9b52, x, F + 0.07, z, 0, rand(0, 3), 0);
  return (kaleCache[key] = { body: k.build(), front: kw[HZ].build(), back: kw[-HZ].build() });
}
// sur kamerayla martının arasına girince saydamlaşır (avluda martı görünsün): ön ve arka sur ayrı malzeme, yalnız o sırada takılır
export const kaleFadeMats = [0, 1].map(() => Object.assign(vcMat.clone(), { transparent: true, opacity: 1, depthWrite: false }));

// ---------------- Soli sütunları (Mersin) ----------------
// Soli Pompeiopolis'in sütunlu caddesi denize taşmış: şeridin iki yanında taş temel (stylobat) üstünde yivli Korint sütunları, kimi tam boy (başlıklı,
// arada bir arşitrav kirişi), kimi kırık. Devrilecek sütunlar ayrı (colGeo: kaidesiz, dönme noktası gövdenin dibinde); onların kaidesi sırada kalır.
// colonnadeGeo(pat): COL_FALL[pat] yuvalarında yalnız kaide. Yuvalar COL_SLOT aralıkla, yerel z = -yuva * COL_SLOT. Yerel x: sütun ekseni ±COL_X
export const COL_L = 11.5, COL_R = 0.6, COL_X = 5.8, COL_Y = 0.6, COL_SLOT = 7.5, COL_SLOTS = 16;
export const COL_FALL = [[[1, 4], [-1, 8], [1, 12]], [[-1, 4], [1, 8], [-1, 12]], [[1, 4], [1, 8], [-1, 12]], [[-1, 4], [-1, 8], [1, 12]], [[1, 4], [-1, 8], [-1, 12]]];
const MARB = 0xe8dcc4, MARB2 = 0xd6c6a6, MARB3 = 0xc0ad89;
const flutes = f => ((f >> 1) % 2 ? MARB : MARB2);
function colShaft(k, x, y, z, h, cap) { // gövde (yivli), başlık (yapraklı çan + abaküs); y: gövdenin dibi
  k.add(new THREE.CylinderGeometry(COL_R * 0.9, COL_R, h, 16, 1, !cap), flutes, x, y + h / 2, z);
  if (!cap) { k.add(new THREE.CylinderGeometry(COL_R * 0.92, COL_R * 0.92, 0.5, 16), MARB3, x, y + h - 0.2, z, rand(-0.3, 0.3), 0, rand(-0.3, 0.3)); return; } // kırık ağız
  const t = y + h;
  k.add(new THREE.CylinderGeometry(COL_R * 1.02, COL_R * 1.02, 0.14, 16), MARB3, x, t + 0.07, z)
    .add(new THREE.CylinderGeometry(0.88, COL_R * 0.92, 0.8, 8), f => (f % 4 < 2 ? MARB : 0xcabb98), x, t + 0.5, z, 0, Math.PI / 8, 0) // akantus çanı
    .add(new THREE.BoxGeometry(1.9, 0.3, 1.9), MARB, x, t + 1.05, z);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; k.add(new THREE.BoxGeometry(0.28, 0.32, 0.28), MARB2, x + Math.cos(a) * 0.82, t + 0.78, z + Math.sin(a) * 0.82, 0, -a, 0); } // köşe sarmalları
}
function colBase(k, x, z) { k.add(new THREE.BoxGeometry(1.7, 0.36, 1.7), MARB3, x, COL_Y + 0.18, z).add(new THREE.CylinderGeometry(0.82, 0.86, 0.26, 16), MARB2, x, COL_Y + 0.49, z); }
const COL_CAPH = 1.2, COL_BASEH = 0.62;
export const COL_PIV = COL_Y + COL_BASEH, COL_FL = COL_L - COL_BASEH;
let colG = null;
export function colGeo() { // devrilen sütun: dibi (0,0,0) kaidenin üstünde (COL_PIV), boyu COL_FL (başlık dahil)
  if (colG) return colG;
  const k = new Kit(); colShaft(k, 0, 0, 0, COL_L - COL_CAPH - COL_BASEH, true);
  return (colG = k.build());
}
const colonCache = {};
export function colonnadeGeo(...a) { return pureCall(colonnadeGeo_, a); }
function colonnadeGeo_(pat) {
  if (colonCache[pat]) return colonCache[pat];
  const k = new Kit(), fall = COL_FALL[pat] || [], len = COL_SLOTS * COL_SLOT;
  for (const sd of [-1, 1]) {
    const x = sd * COL_X;
    k.add(new THREE.BoxGeometry(2.6, 1.0, len + 6), (f, y) => (y > 0.3 ? MARB3 : 0x9d927e), x + sd * 0.2, COL_Y - 0.5, -len / 2); // taş temel (dalgaya oturur)
    let prevFull = false;
    for (let i = 0; i <= COL_SLOTS; i++) {
      const z = -i * COL_SLOT; colBase(k, x, z);
      if (fall.some(([s, j]) => s === sd && j === i)) { prevFull = false; continue; }
      const r = Math.random();
      if (r < 0.58) { colShaft(k, x, COL_Y + COL_BASEH, z, COL_L - COL_CAPH - COL_BASEH, true); if (prevFull && Math.random() < 0.55) k.add(new THREE.BoxGeometry(1.5, 0.9, COL_SLOT + 1.2), (f, y) => (y > COL_L + 0.9 ? MARB : MARB2), x, COL_Y + COL_L + 0.45, z + COL_SLOT / 2); prevFull = true; } // arşitrav
      else if (r < 0.88) { colShaft(k, x, COL_Y + COL_BASEH, z, rand(2.2, 6.5), false); prevFull = false; } // kırık
      else { k.add(new THREE.CylinderGeometry(COL_R, COL_R, 1.1, 16), MARB2, x - sd * 1.6, 0.9, z + rand(-1.5, 1.5), Math.PI / 2, rand(-0.5, 0.5), 0); prevFull = false; } // devrik tambur (temelin yanında)
    }
  }
  return (colonCache[pat] = k.build());
}

// ---------------- narenciye teknesi (Mersin) ----------------
// Plaj kalıbı (main.js spawnBeach, city.narenciye): şeridin yanında kasa kasa narenciye yüklü uzun yük teknesi (HORON_LEN boyu, güverte HORON_DECK, pruva -z).
// Her atıcının yanında kendi renginde kasa yığını (portakal, limon, mandalina: NAR_COLS); atıcının önlüğü ve şapkası aynı renk. Atılan simit parçasının çevresinde
// o rengin kabuk halkası (citrusRingGeo): renk havada da okunur. Mandalina kasalarında yeşil yaprak (portakaldan ayrılsın)
export const NAR_COLS = [0xff9a1a, 0xf6d92c, 0xe4421b];
const NAR_LEAF = 0x3f8a3a, CRATE = 0xb98a52, CRATE2 = 0x9a6f3e;
let narBoatG = null;
export function narBoatGeo() { return narBoatG ||= pureCall(narBoatGeo_, []); }
function narBoatGeo_() {
  const L = HORON_LEN, k = new Kit();
  k.add(new THREE.BoxGeometry(3.8, 0.7, L), 0x23302c, 0, -0.3, 0)                     // su hattı
    .add(new THREE.BoxGeometry(3.8, 0.55, L), 0xf2efe6, 0, 0.32, 0)                   // beyaz borda
    .add(new THREE.BoxGeometry(3.86, 0.18, L + 0.06), 0x2e8a52, 0, 0.66, 0)           // yeşil bant
    .add(new THREE.BoxGeometry(3.9, 0.14, L + 0.1), 0xff9a1a, 0, 0.84, 0)             // turuncu küpeşte şeridi
    .add(new THREE.BoxGeometry(3.6, 0.1, L - 0.2), 0x9d7a52, 0, HORON_DECK - 0.05, 0)  // güverte
    .add(new THREE.ConeGeometry(1.9, 5, 4).rotateX(-Math.PI / 2).rotateY(Math.PI / 4), 0xf2efe6, 0, 0.45, -L / 2 - 2.3, 0, 0, 0, 1, 0.6, 1) // pruva
    .add(new THREE.BoxGeometry(3.8, 1.2, 0.3), 0xf2efe6, 0, 0.5, L / 2 + 0.1)          // kıç aynası
    .add(new THREE.BoxGeometry(2.6, 2.2, 3.2), 0xf2efe6, 0.4, HORON_DECK + 1.1, L / 2 - 2.4) // kaptan köşkü
    .add(new THREE.BoxGeometry(2.7, 0.5, 3.3), 0x2b4560, 0.4, HORON_DECK + 1.6, L / 2 - 2.4) // pencere bandı
    .add(new THREE.BoxGeometry(3.0, 0.16, 3.6), 0x2e8a52, 0.4, HORON_DECK + 2.28, L / 2 - 2.4);
  for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.08, 0.08, L - 0.4), 0xf2efe6, s * 1.8, HORON_DECK + 0.5, 0);
  for (const s of [-1, 1]) for (let z = -L / 2 + 0.6; z < L / 2; z += 1.4) k.add(new THREE.BoxGeometry(0.07, 0.5, 0.07), 0xf2efe6, s * 1.8, HORON_DECK + 0.25, z);
  // güvertenin dış yarısında karışık kasa sıraları (yük)
  for (let z = -L / 2 + 1.5; z < L / 2 - 5; z += 1.05) for (const x of [0.75, 1.4]) {
    if (Math.random() < 0.15) continue;
    const h = 1 + ((Math.random() * 3) | 0), c = NAR_COLS[(Math.random() * 3) | 0];
    for (let i = 0; i < h; i++) k.add(new THREE.BoxGeometry(0.62, 0.42, 0.95), i % 2 ? CRATE : CRATE2, x, HORON_DECK + 0.21 + i * 0.44, z);
    k.add(new THREE.BoxGeometry(0.54, 0.1, 0.86), c, x, HORON_DECK + h * 0.44 + 0.02, z);
  }
  return k.build();
}
// atıcının yanındaki kasa yığını: üç kasa, üstleri meyve dolu (küçük küreler), mandalinada yaprak
const crateCache = {};
export function crateStackGeo(ci) {
  if (crateCache[ci]) return crateCache[ci];
  const k = new Kit(), c = NAR_COLS[ci];
  for (const [x, y, z] of [[0, 0, -0.5], [0, 0, 0.5], [0, 0.46, 0]]) {
    k.add(new THREE.BoxGeometry(0.7, 0.44, 0.95), y ? CRATE : CRATE2, x, 0.22 + y, z);
    for (const [fx, fz] of [[-0.17, -0.26], [0.17, -0.26], [-0.17, 0.02], [0.17, 0.02], [-0.17, 0.3], [0.17, 0.3]]) k.add(new THREE.SphereGeometry(0.15, 6, 4), c, x + fx, 0.47 + y, z + fz);
    if (ci === 2) for (const fz of [-0.2, 0.25]) k.add(new THREE.BoxGeometry(0.22, 0.03, 0.1), NAR_LEAF, x + 0.05, 0.6 + y, z + fz, 0, 0.6, 0.3);
  }
  return (crateCache[ci] = k.build());
}
// atılan parçanın kabuk halkası
const ringCacheN = {};
export function citrusRingGeo(ci) { return (ringCacheN[ci] ||= new Kit().add(new THREE.TorusGeometry(0.42, 0.07, 6, 16), NAR_COLS[ci]).build()); }
export const NAR_LOOKS = NAR_COLS.map((c, i) => ({ id: 'nar' + i, kind: 'amca', shirt: c, pants: 0x2f3b4c, skin: 0xc98f64, hair: 0, hat: 'kep', hatCol: c, must: 0x2e211a }));

// dünya haritası dioramaları (mapsets.js) bu menü parçalarını kullanır
export { tree as mapTree, ckClock, konakTower };
