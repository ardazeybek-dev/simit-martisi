import * as THREE from 'three';
import { rand, pick, canvasTex, Kit, teaGlassProfile, teaGlassLedTex, teaGlassFarTex } from './util.js';
import { planeGeo } from './models.js';

// ---------------- renk paleti (gün batımı İstanbul) ----------------
// Varsayılan yumuşak pastel; ?pal=old eski koyu, doygun gün batımı (karşılaştırma için)
const OLD_PAL = new URLSearchParams(location.search).get('pal') === 'old';
export const PAL = OLD_PAL ? {
  skyTop: 0x1c2456, skyMid: 0x6a3d7f, skyLow: 0xe0697a, horizon: 0xffc58c,
  fog: 0xf2a27e, sun: 0xfff0c8,
  seaDeep: 0x0d3550, seaShallow: 0x2c7b8f, seaSky: 0xf0a27c, seaFar: 0xb07a92,
  hillFar: 0xb46a86, hillNear: 0x8a4d7a, city: 0x5d3466, cityFar: 0x7b4775,
  bridge: 0x6c3c6e, tower: 0x7d4778, cloud: 0xffc6a0, cloud2: 0xd37c95, hemiSky: 0xffd9c2, hemiGround: 0x30496e, sunLight: 0xffb98a,
} : {
  skyTop: 0x6f7fbf, skyMid: 0xb196c8, skyLow: 0xf2b3b5, horizon: 0xffdcb4,
  fog: 0xf5c9b0, sun: 0xfff6de,
  seaDeep: 0x07607e, seaShallow: 0x33bcbc, seaSky: 0xc9ecef, seaFar: 0x9fcfd6, // berrak turkuaz Boğaz
  hillFar: 0xd2a7bb, hillNear: 0xb98fae, city: 0x9677a3, cityFar: 0xae90b6,
  bridge: 0x9a7aa6, tower: 0xa483ac, cloud: 0xffe0c8, cloud2: 0xe7b2c6, hemiSky: 0xffe6d4, hemiGround: 0x5a7394, sunLight: 0xffcaa2,
};
export const SUN_DIR = new THREE.Vector3(-0.17, 0.11, -0.98).normalize();

export const MOBILE = matchMedia('(pointer: coarse)').matches; // telefon/tablet: daha ucuz gölge, kalite merdiveni farklı (main.js)
// telefonda MSAA kapalı: yüksek piksel yoğunluğunda kenar zaten ince, MSAA ise dolum maliyetini katlar
// telefonda da MSAA: karo tabanlı telefon GPU'larında ucuz; kapalıyken hızlı virajlarda kenarlar titreşip pikselli görünüyordu
export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.type = MOBILE ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);

export const scene = new THREE.Scene();
scene.fog = new THREE.Fog(PAL.fog, 60, 260);
export const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 900);

// ---------------- kıvrılan Boğaz ----------------
// Oyun mantığı düz bir koridorda kalır. Çizimde martının ilerisindeki en fazla iki viraj gösterilir:
// [p, q] aralığı k eğrilikli bir yay, öncesi düz, sonrası yeni yönde düz. Makaslama değil gerçek yay:
// vapurlar yan yatmadan döner. Mesafe göz uzayı derinliğinden ölçülür, martının derinliğinde bükülme sıfırdır.
// Sisli malzemeler bükülür; gökyüzü, uzak siluet ve gölge geçişi bükülmez.
export const BEND = { value: new THREE.Vector4(0, 1e4, 1e4, 16) };  // x: eğrilik, y-z: virajın başı ve sonu, w: martının derinliği
export const BEND2 = { value: new THREE.Vector4(0, 1e4, 1e4, 0) }; // ilk virajdan sonraki viraj (S-viraj)
// Bükme dünya çerçevesinde yapılır (uLevel: göz uzayı → dünya eksenleri, yanal başlangıç şeridin ortası).
// Göz uzayında bükülse, aşağı bakan kamerada uzak su ufkun üstüne çıkar; kameranın yönünde bükülse direksiyonla her dönüşte uzak gemiler lastik gibi uzayıp kısalır.
export const LEVEL = { value: new THREE.Matrix3() };
const BEND_GLSL = `
#ifdef USE_FOG
  {
    vec3 lv = uLevel * mvPosition.xyz; // dünya eksenlerinde kameradan uzaklık
    if (-lv.z > uBend.w) {
      vec2 bxd = bendArc(bendArc(vec2(lv.x + uBend2.w, -lv.z - uBend.w), uBend2), uBend); // yanal: şeridin ortasından (uBend2.w = kameranın x'i)
      lv.x = bxd.x - uBend2.w; lv.z = -(bxd.y + uBend.w);
      mvPosition.xyz = lv * uLevel;
    }
  }
#endif
`;
THREE.ShaderChunk.fog_pars_vertex += `
#ifdef USE_FOG
  uniform vec4 uBend, uBend2;
  uniform mat3 uLevel;
  // xd: (yanal x, martıdan derinlik) → yay üzerindeki yeri; b: (k, p, q)
  vec2 bendArc(vec2 xd, vec4 b) {
    if (abs(b.x) < 1e-6 || xd.y <= b.y) return xd;
    float a = b.x * (min(xd.y, b.z) - b.y), c = cos(a), s = sin(a);
    vec2 o = vec2((1.0 - c) / b.x, b.y + s / b.x) + max(0.0, xd.y - b.z) * vec2(s, c);
    return o + xd.x * vec2(c, -s);
  }
#endif`;
// güverte lambaları: yağmurda vapur güvertesini gerçekten aydınlatan sahte nokta ışıklar (shiplights.js tickLamps doldurur).
// Gerçek PointLight eklemek ışık sayısını değiştirip bütün malzemeleri yeniden derletirdi; bu döngü uLampN = 0 iken hemen çıkar (açık havada bedava).
// Konum bükülmemiş göz uzayında (vLampP): lamba da gemiyle aynı çerçevede, virajda kaymaz.
export const LAMPS = { value: Array.from({ length: 10 }, () => new THREE.Vector4()) }, LAMP_N = { value: 0 }, LAMP_C = { value: new THREE.Color(0, 0, 0) };
THREE.ShaderChunk.fog_pars_vertex += `
#ifdef USE_FOG
  varying vec3 vLampP;
#endif`;
THREE.ShaderChunk.fog_pars_fragment += `
#ifdef USE_FOG
  varying vec3 vLampP;
  uniform vec4 uLamps[10];
  uniform float uLampN;
  uniform vec3 uLampC;
#endif`;
THREE.ShaderChunk.lights_fragment_end += `
#ifdef USE_FOG
  for (int i = 0; i < 10; i++) {
    if (float(i) >= uLampN) break;
    vec3 ld = uLamps[i].xyz - vLampP; float rr = uLamps[i].w, la = max(0.0, 1.0 - dot(ld, ld) / (rr * rr));
    reflectedLight.directDiffuse += diffuseColor.rgb * uLampC * (la * la) * (0.35 + 0.65 * max(dot(normal, normalize(ld)), 0.0));
  }
#endif`;
THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace('gl_Position', '#ifdef USE_FOG\n  vLampP = mvPosition.xyz;\n#endif\n' + BEND_GLSL + 'gl_Position');
THREE.ShaderLib.sprite.vertexShader = THREE.ShaderLib.sprite.vertexShader.replace('\tgl_Position', BEND_GLSL + '\tgl_Position');
THREE.Material.prototype.onBeforeCompile = function (shader) { shader.uniforms.uBend = BEND; shader.uniforms.uBend2 = BEND2; shader.uniforms.uLevel = LEVEL; shader.uniforms.uLamps = LAMPS; shader.uniforms.uLampN = LAMP_N; shader.uniforms.uLampC = LAMP_C; };

// ---------------- ışıklar ----------------
export const hemi = new THREE.HemisphereLight(PAL.hemiSky, PAL.hemiGround, 1.25);
scene.add(hemi);
export const sunLight = new THREE.DirectionalLight(PAL.sunLight, 2.4);
sunLight.shadow.mapSize.set(1024, 1024);
Object.assign(sunLight.shadow.camera, { left: -16, right: 16, top: 26, bottom: -26, near: 1, far: 90 });
sunLight.shadow.bias = -0.0006; sunLight.shadow.normalBias = 0.03;
scene.add(sunLight, sunLight.target);
// gölge kutusunu martının etrafında tut (ışık yönü sabit)
export function placeSun(x, z) {
  sunLight.position.set(x - 22, 34, z - 30);
  sunLight.target.position.set(x, 0, z - 8);
}

// ---------------- gökyüzü kubbesi ----------------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: {
    top: { value: new THREE.Color(PAL.skyTop) }, mid: { value: new THREE.Color(PAL.skyMid) },
    low: { value: new THREE.Color(PAL.skyLow) }, hor: { value: new THREE.Color(PAL.horizon) },
    sunCol: { value: new THREE.Color(PAL.sun) }, sunDir: { value: SUN_DIR },
  },
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform vec3 top, mid, low, hor, sunCol, sunDir; varying vec3 vDir;
    void main(){
      float y = vDir.y;
      vec3 c = mix(hor, low, smoothstep(-0.02, 0.10, y));
      c = mix(c, mid, smoothstep(0.08, 0.30, y));
      c = mix(c, top, smoothstep(0.28, 0.75, y));
      float d = max(dot(normalize(vDir), sunDir), 0.0);
      c += sunCol * (pow(d, 900.0) * 2.2 + pow(d, 40.0) * 0.35 + pow(d, 6.0) * 0.18);
      if (y < -0.02) c = mix(hor, vec3(0.95,0.55,0.45), smoothstep(-0.02,-0.3,y));
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
export const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), skyMat);
sky.renderOrder = -10;
scene.add(sky);

// ---------------- uzak dekor: kamerayla birlikte kayar ----------------
export const far = new THREE.Group();
scene.add(far);
const farMats = []; // hava değişince uzak dekor sis tonuna çekilir
export const farShips = [];
export const FAR_SHIP_W = 420; // ufuk gemileri ±bu kadar kayar, sonra ekran dışındayken öbür uca geçer // ufukta ağır ağır kayan gemi siluetleri (main.js kaydırır)
// uzak dekor yardımcıları: sissiz, hava tonu farMats üzerinden gelir. Köşe tonu (shade) rengi çarpar:
// su hizasında koyu, yukarı açılır; yandan vuran ışıkla kubbe ve kule yuvarlak görünür (düz karton kesik değil, 2.5D)
const basic = (c, o = {}) => { const m = new THREE.MeshBasicMaterial({ color: c, fog: false, vertexColors: true, ...o }); m.userData.base = c; farMats.push(m); return m; };
// boya: renk köşede durur, malzeme beyaz; renkli parçaların hepsi tek gövdede birleşir (telefonda tek çizim çağrısı).
// Hava bozunca renk tint'e solar (uWash), malzeme rengi değişmez
const paint = () => {
  const m = basic(0xffffff), wash = { value: new THREE.Vector4(1, 1, 1, 0) };
  m.userData.wash = wash; m.customProgramCacheKey = () => 'farPaint';
  m.onBeforeCompile = s => {
    s.uniforms.uWash = wash;
    s.fragmentShader = 'uniform vec4 uWash;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(uWash.rgb, 1.0)).rgb, uWash.a);');
  };
  return m;
};
// uzaklık pusu: arkadaki sıra sis rengine daha çok karışır (öndeki tatlı renkli, tepeler soluk)
const hazeAt = z => Math.min(0.6, Math.max(0.05, 0.08 + (-z - 380) * 0.004));
const _n = new THREE.Vector3(), _pc = new THREE.Color(), _fc = new THREE.Color(), SIDE_L = new THREE.Vector3(-0.7, 0.5, 0.3).normalize();
// col: boyalı malzemede renk (sayı ya da (x, y) => sayı); verilmezse Kit'in köşe renkleri kullanılır
function shade(geo, y0, m, col, z) {
  const p = geo.attributes.position, n = geo.attributes.normal, c = new Float32Array(p.count * 3);
  const base = m.userData.wash && col == null ? geo.attributes.color : null, painted = !!m.userData.wash, haze = hazeAt(z);
  _fc.setHex(PAL.fog);
  for (let i = 0; i < p.count; i++) {
    const h = Math.min(1, Math.max(0, (y0 + p.getY(i)) / 40)), lit = n ? Math.max(0, _n.fromBufferAttribute(n, i).dot(SIDE_L)) : 0.5;
    const f = (0.76 + 0.24 * h) * (0.84 + 0.24 * lit);
    if (!painted) { c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = f; continue; }
    if (base) _pc.fromBufferAttribute(base, i); else _pc.setHex(typeof col === 'function' ? col(p.getX(i), p.getY(i)) : col);
    _pc.lerp(_fc, haze).multiplyScalar(f);
    c[i * 3] = _pc.r; c[i * 3 + 1] = _pc.g; c[i * 3 + 2] = _pc.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
}
const add = (geo, m, x, y, z, parent = far, col) => { if (m.vertexColors) shade(geo, y, m, col, z); const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o; };
// su hizasında sis bandı: siluetlerin eteği ufka karışır, arka katman öndekinden soluk kalır
function farHaze(z, h, a = 0.85) {
  const tex = canvasTex(4, 64, (g) => { const r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, `rgba(255,255,255,${a})`); g.fillStyle = r; g.fillRect(0, 0, 4, 64); });
  add(new THREE.PlaneGeometry(1500, h), basic(PAL.fog, { map: tex, transparent: true, depthWrite: false, vertexColors: false }), 0, h / 2 - 1, z);
}
const ridge = (z, y0, amp, m, seed) => {
  const sh = new THREE.Shape(); sh.moveTo(-700, -10);
  for (let x = -700; x <= 700; x += 20) sh.lineTo(x, y0 + Math.sin(x * 0.011 + seed) * amp + Math.sin(x * 0.031 + seed * 2) * amp * 0.4);
  sh.lineTo(700, -10);
  return new THREE.ShapeGeometry(sh);
};
const glow = () => canvasTex(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,230,170,.8)'); r.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
// aynı malzemenin bulut şeritleri tek gövdede (her biri ayrı çizimdi). list: [x, y, en, boy]
function cloudBand(m, z, seg, list) {
  const pos = [], col = [];
  for (const [x, y, w, h] of list) {
    const g = new THREE.CircleGeometry(1, seg).toNonIndexed(); shade(g, y, m, undefined, z); g.scale(w, h, 1).translate(x, y, 0);
    pos.push(...g.attributes.position.array); col.push(...g.attributes.color.array);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const o = new THREE.Mesh(g, m); o.position.z = z; far.add(o);
}
function farClouds() {
  // güneşin önünden geçen ince bulut şeritleri
  const cloudMat = basic(PAL.cloud, { transparent: true, opacity: 0.55, depthWrite: false });
  const cloudMat2 = basic(PAL.cloud2, { transparent: true, opacity: 0.6, depthWrite: false });
  const strips = n => Array.from({ length: n }, () => [rand(-420, 300), rand(70, 190), rand(40, 110), rand(2.5, 6)]);
  cloudBand(cloudMat, -600, 7, strips(3)); cloudBand(cloudMat2, -600, 7, strips(6));
}
const SHIP_HULL = [0xb8434a, 0x2f4f7a, 0x2f6b5e, 0x3a3f52], BOXES = [0xd9573f, 0x3f7fc0, 0xe8a23a, 0x4f9a6a, 0xc94f7c, 0x3fa3a8];
function farShipsBuild(mPaint) {
  // ufukta gemiler: şilep, tanker, uzak vapur siluetleri; yavaşça yan yana kayar. mPaint verilirse renkli gövde, beyaz köprüüstü, rengârenk konteynerler
  const mShip = mPaint || basic(PAL.cityFar), mShipNear = mPaint || basic(PAL.city), WHITE = 0xf4f1ea;
  const silhouette = kind => {
    const k = new Kit(), hull = pick(SHIP_HULL);
    if (kind === 0) { // şilep: konteyner basamakları, kıçta köprüüstü
      k.add(new THREE.BoxGeometry(60, 4, 8), hull, 0, 2, 0);
      for (let x = -22; x < 20; x += 5) k.add(new THREE.BoxGeometry(4.6, rand(2, 6), 7), pick(BOXES), x, 5, 0);
      k.add(new THREE.BoxGeometry(7, 10, 7), WHITE, 25, 8, 0); k.add(new THREE.BoxGeometry(1.6, 4, 1.6), hull, 26, 14, 0);
    } else if (kind === 1) { // tanker: alçak uzun gövde, kıçta yüksek köprü
      k.add(new THREE.BoxGeometry(70, 3.5, 9), hull, 0, 1.75, 0);
      k.add(new THREE.BoxGeometry(50, 1, 3), 0x9aa0a8, -6, 4, 0);
      k.add(new THREE.BoxGeometry(8, 9, 8), WHITE, 29, 7, 0); k.add(new THREE.BoxGeometry(1.8, 5, 1.8), 0xd9573f, 31, 13.5, 0);
    } else if (kind === 2) { // vapur: beyaz gövde, ortada siyah-beyaz baca
      k.add(new THREE.BoxGeometry(26, 3, 6), WHITE, 0, 1.5, 0); k.add(new THREE.BoxGeometry(16, 2.4, 5), WHITE, 0, 4.2, 0);
      k.add(new THREE.CylinderGeometry(1, 1.1, 4, 8), 0x2b2d33, 0, 7, 0);
    } else { // yolcu gemisi: basamak basamak yükselen katlar, iki baca
      k.add(new THREE.BoxGeometry(80, 6, 11), WHITE, 0, 3, 0);
      for (let i = 0; i < 4; i++) k.add(new THREE.BoxGeometry(62 - i * 9, 2.4, 10), i % 2 ? 0x5d86b8 : WHITE, 4 - i * 2, 7.2 + i * 2.4, 0);
      for (const x of [-8, 4]) k.add(new THREE.CylinderGeometry(1.8, 2.1, 5, 8), 0xd9573f, x, 18.5, 0);
    }
    return k.build();
  };
  // sıralar: her sırada gemiler eşit aralıklı ve aynı hızda kayar, birbirine hiç girmez. İki sıra önde, birer gemi sağ ve sol ufukta.
  // [pivot dönüşü, z, gemi sayısı, hız, ölçek]
  let kind = (Math.random() * 4) | 0;
  for (const [ry, z, n, v, sc] of [[0, -240, 3, 2.4, 1.1], [0, -318, 3, -1.7, 0.85], [Math.PI / 2, -265, 1, 2, 1], [-Math.PI / 2, -265, 1, -2, 1]]) {
    let parent = far;
    if (ry) { parent = new THREE.Group(); parent.rotation.y = ry; far.add(parent); }
    const x0 = rand(-FAR_SHIP_W, FAR_SHIP_W);
    for (let i = 0; i < n; i++) {
      const x = ((x0 + i * 2 * FAR_SHIP_W / n + FAR_SHIP_W) % (2 * FAR_SHIP_W)) - FAR_SHIP_W;
      const s = add(silhouette(kind++ % 4), z > -300 ? mShipNear : mShip, x, 0, z + rand(-8, 8), parent);
      s.scale.setScalar(sc * rand(0.92, 1.08)); if (v < 0) s.rotation.y = Math.PI; // pruva gidiş yönüne
      s.userData.v = v;
      farShips.push(s);
    }
  }
}
// tepeler üç yandan sarar: virajda bakış dönünce silüet bitip çıplak deniz gökyüzüne yükselmesin. h: tepe yüksekliği
// cols: boyalı malzemede tepe renkleri { far, near }; yandaki evler de renkli mahalle olur
function* farRidges(mFar, mNear, mHouses, h = [18, 9, 8, 6], cols, town) {
  for (const [ry, seed] of [[0, 0], [Math.PI / 2, 2.7], [-Math.PI / 2, 5.1]]) {
    const pivot = new THREE.Group(); pivot.rotation.y = ry; far.add(pivot);
    add(ridge(-470, h[0], h[1], mFar, 1.3 + seed), mFar, 0, 0, -470, pivot, cols && cols.far); yield;
    add(ridge(-430, h[2], h[3], mNear, 4.1 + seed), mNear, 0, 0, -430, pivot, cols && cols.near); yield;
    if (ry && cols) yield* farTown(mHouses, -400, 3, 9, 0, -650, 650, pivot, 0.3, town);
    else if (ry) { // yanlarda alçak, seyrek kıyı evleri
      const sc = new THREE.Shape(); sc.moveTo(-650, -5);
      for (let x = -650; x < 650;) { const w = rand(6, 14), hh = Math.random() < 0.3 ? 0 : rand(3, 9); sc.lineTo(x, hh); sc.lineTo(x + w, hh); x += w; }
      sc.lineTo(650, -5);
      add(new THREE.ShapeGeometry(sc), mHouses, 0, 0, -400, pivot);
    }
  }
}
// kıyı şehri silüeti: tek ShapeGeometry'de binalar
function farSkyline(m, z, hMin, hMax, y = 0) {
  const city = new THREE.Shape(); city.moveTo(-600, -5);
  for (let x = -600; x < 600;) { const w = rand(5, 12), h = rand(hMin, hMax); city.lineTo(x, h); city.lineTo(x + w, h); x += w; }
  city.lineTo(600, -5);
  add(new THREE.ShapeGeometry(city), m, 0, y, z);
}
// renkli kıyı mahallesi: her bina kendi renginde cephe, çoğunun üstünde kiremit dam; gap: boş arsa olasılığı
const FACADES = [0xf3e4c4, 0xeab48a, 0xdc8a68, 0xf1cd82, 0xc4d4a8, 0xeaaeb0, 0xf7f0e4, 0xb3c8dc, 0xd99ca8, 0xa9d1c4], ROOFS = [0xb5523e, 0xc4643f, 0xa8473f];
// Aynı düzleme (aynı z) iki renk koyma: uzakta derinlik ~0,1 birim ayırt edilir, altında kalan yüzeyler yanıp söner; aralık en az 0,5
function* farTown(m, z, hMin, hMax, y = 0, x0 = -600, x1 = 600, parent = far, gap = 0, o = {}) {
  const k = new Kit(), fac = o.facades || FACADES, roofs = o.roofs || ROOFS, roofP = o.roofP ?? 0.65;
  for (let x = x0; x < x1;) {
    const w = rand(5, 12), h = rand(hMin, hMax);
    if (Math.random() >= gap) {
      k.add(new THREE.PlaneGeometry(w, h + 5), pick(fac), x + w / 2, (h - 5) / 2, 0);
      if (Math.random() < roofP) { // kırma dam: önden yamuk görünür
        const r = Math.min(2.4, w * 0.22), s = new THREE.Shape();
        s.moveTo(-w / 2 - 0.3, 0); s.lineTo(w / 2 + 0.3, 0); s.lineTo(w / 2 - r, r); s.lineTo(-w / 2 + r, r);
        k.add(new THREE.ShapeGeometry(s), pick(roofs), x + w / 2, h, 0.05);
      }
    }
    x += w; yield;
  }
  add(yield* k.buildSteps(), m, 0, y, z, parent);
}
// silüetin önünde rastgele pencere ışıkları
function farLights(n, x0, x1, y0, y1, z, tex) {
  const cl = [];
  for (let i = 0; i < n; i++) cl.push(rand(x0, x1), rand(y0, y1), z);
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cl, 3));
  far.add(new THREE.Points(cg, new THREE.PointsMaterial({ map: tex, color: 0xffc070, size: 3.2, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })));
}

function* buildIstanbul() {
  // her şey tek boyalı malzemede: renkler köşede, hepsi tek çizim çağrısında birleşir
  const mP = paint(); yield;
  const STONE = 0xeddcbc, LEAD = 0x8796b0, WHITE = 0xf5f0e6; yield;

  farClouds(); yield;

  // Anadolu yakası tepeleri: arkada pusa karışan mavi-yeşil, önde ağaçlı yeşil; aralarında ve eteklerinde sis
  yield* farRidges(mP, mP, mP, undefined, { far: 0x7896a6, near: 0x5f9466 }); yield;
  farHaze(-450, 16); farHaze(-415, 10, 0.7); yield;

  // tarihi yarımada: arkada yüksek, önde alçak sıra; rengârenk cepheler, kiremit damlar
  yield* farTown(mP, -404, 8, 22); yield;
  yield* farTown(mP, -390, 5, 16); yield;

  // cami: krem taş beden, kurşun kubbeler, şerefeli minareler
  const dome = (r, x, y, z) => add(new THREE.SphereGeometry(r, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), mP, x, y, z, far, LEAD); yield;
  const minaret = (x, y, z, s) => {
    add(new THREE.CylinderGeometry(0.9 * s, 1.1 * s, 40 * s, 8), mP, x, y + 20 * s, z, far, STONE);
    add(new THREE.CylinderGeometry(1.7 * s, 1.2 * s, 1.4 * s, 8), mP, x, y + 27 * s, z, far, STONE);
    add(new THREE.CylinderGeometry(1.5 * s, 1.1 * s, 1.2 * s, 8), mP, x, y + 35 * s, z, far, STONE);
    add(new THREE.ConeGeometry(1.15 * s, 9 * s, 8), mP, x, y + 44.5 * s, z, far, LEAD);
  }; yield;
  const mosque = (x, s, z) => {
    add(new THREE.BoxGeometry(36 * s, 12 * s, 16), mP, x, 6 * s, z, far, STONE);
    add(new THREE.CylinderGeometry(10 * s, 11 * s, 5 * s, 16), mP, x, 14 * s, z, far, STONE);
    dome(10.5 * s, x, 16 * s, z);
    add(new THREE.ConeGeometry(0.7 * s, 4 * s, 6), mP, x, 28.5 * s, z, far, 0xe2b65a); // alem
    for (const dx of [-11, 11]) dome(6.2 * s, x + dx * s, 12 * s, z);
    for (const dx of [-16, -6, 6, 16]) dome(2.4 * s, x + dx * s, 12 * s, z + 3);
    for (const dx of [-21, 21]) minaret(x + dx * s, 0, z, s);
  }; yield;
  mosque(70, 1.25, -385); yield;
  mosque(-250, 0.95, -405); yield;
  mosque(230, 0.8, -410); yield;

  // Galata Kulesi: taş gövde, koyu külah
  const gx = 150, gz = -380; yield;
  add(new THREE.CylinderGeometry(5.2, 6.2, 34, 14), mP, gx, 17, gz, far, 0xe3cba3); yield;
  add(new THREE.CylinderGeometry(6.6, 6.6, 1.6, 14), mP, gx, 34.8, gz, far, 0xd0b48a); yield;
  add(new THREE.CylinderGeometry(5.4, 5.4, 4, 14), mP, gx, 37.5, gz, far, 0xe3cba3); yield;
  add(new THREE.ConeGeometry(5.9, 13, 14), mP, gx, 46, gz, far, 0x55668a); yield;
  add(new THREE.CylinderGeometry(0.15, 0.15, 4, 4), mP, gx, 54, gz, far, 0x55668a); yield;
  // kulenin pencere ışıkları
  const winMat = basic(0xffd27a); yield;
  for (let i = 0; i < 10; i++) {
    const a = -0.6 + i * 0.13;
    const w = add(new THREE.PlaneGeometry(0.8, 1.3), winMat, gx + Math.sin(a) * 5.45, 37.5, gz + Math.cos(a) * 5.45);
    w.rotation.y = a;
  } yield;

  // Boğaz Köprüsü: açık gri ayaklar ve kablolar, koyu tabla
  const BR = 0xb4b8cc; yield;
  const bx0 = -170, bx1 = -60, bz = -360, top = 66, deck = 22; yield;
  for (const x of [bx0, bx1]) {
    for (const dz of [-1.6, 1.6]) add(new THREE.BoxGeometry(2.2, top, 1.4), mP, x, top / 2, bz + dz, far, BR);
    add(new THREE.BoxGeometry(2.4, 1.4, 4.6), mP, x, top - 4, bz, far, BR);
    add(new THREE.BoxGeometry(2.4, 1.4, 4.6), mP, x, deck + 14, bz, far, BR);
  } yield;
  add(new THREE.BoxGeometry(260, 1.6, 4), mP, -115, deck, bz, far, 0x7f829c); yield;
  const hangerGeo = new THREE.BoxGeometry(0.18, 1, 0.18); yield;
  for (const [a, b, ya, yb] of [[-245, bx0, deck, top], [bx0, bx1, top, top], [bx1, 15, top, deck]]) {
    const mid = (a + b) / 2, low = (a === bx0 ? deck + 3 : (ya + yb) / 2 - 6);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a, ya, bz), new THREE.Vector3(mid, a === bx0 ? 2 * low - top : low, bz), new THREE.Vector3(b, yb, bz));
    add(new THREE.TubeGeometry(curve, 30, 0.35, 4), mP, 0, 0, 0, far, BR);
    for (let k = 1; k < 14; k++) {
      const p = curve.getPoint(k / 14);
      if (p.y - deck < 1) continue;
      const h = add(hangerGeo.clone(), mP, p.x, (p.y + deck) / 2, bz, far, BR); h.scale.y = p.y - deck;
    }
  } yield;
  // köprü ışıkları
  const dots = []; yield;
  for (let x = -240; x < 12; x += 6) dots.push(x, deck + 1.2, bz + 2.2); yield;
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(dots, 3)); yield;
  const glowTex = glow(); yield;
  far.add(new THREE.Points(lg, new THREE.PointsMaterial({ map: glowTex, color: 0xffe2a0, size: 5, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }))); yield;


  farLights(260, -560, 560, 1, 12, -388, glowTex); yield; // şehir ışıkları
  farShipsBuild(mP); yield;

  // Kız Kulesi: kayalık adacıkta beyaz kule, kurşun külah
  const kx = 260, kz = -300; yield;
  add(new THREE.CylinderGeometry(9, 11, 2, 10), mP, kx, 0, kz, far, 0x9c9184); yield;
  add(new THREE.BoxGeometry(9, 6, 7), mP, kx - 1, 4, kz, far, WHITE); yield;
  add(new THREE.CylinderGeometry(2.2, 2.4, 13, 8), mP, kx + 2, 8.5, kz, far, WHITE); yield;
  add(new THREE.ConeGeometry(2.8, 5, 8), mP, kx + 2, 17.5, kz, far, LEAD); yield;
  add(new THREE.PlaneGeometry(0.9, 0.9), winMat, kx + 2, 13, kz + 2.45); yield;
}

// ---------------- İzmir: Kordon, Konak Saat Kulesi, Kadifekale, Bayraklı kuleleri ----------------
// Ege paleti: beyaz, krem, açık sarı apartmanlar (çoğu düz damlı), zeytin yeşili tepeler, mavi cam kuleler
const IZ_FAC = [0xf7f2e8, 0xf1e2c2, 0xf3d79a, 0xe9c9a8, 0xdfe7ea, 0xf0d2c8, 0xcfdcc0, 0xe6dccb], IZ_ROOF = [0xc2603f, 0xb5523e];
const PALM_TRUNK = 0x8a6a48, PALM_LEAF = [0x4f8a3e, 0x5d9a45, 0x447a38];
function palmRow(k, x, y0, h, lean) {
  const tx = x + Math.sin(lean) * h;
  k.add(new THREE.CylinderGeometry(0.28, 0.45, h, 5), PALM_TRUNK, x + Math.sin(lean) * h / 2, y0 + h / 2, 0, 0, 0, -lean);
  const leaf = pick(PALM_LEAF);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + rand(-0.3, 0.3);
    k.add(new THREE.ConeGeometry(0.5, 4.2, 3), leaf, tx + Math.cos(a) * 1.7, y0 + h - 0.5, Math.sin(a) * 1.7, Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9);
  }
}
function* buildIzmir() {
  const mP = paint(); yield;
  const MARBLE = 0xf2e9d6, LEAD = 0x8796b0, SANDSTONE = 0xcaa67a, OLIVE = 0x8f9a5a; yield;
  farClouds(); yield;
  // Yamanlar: arkada pusa karışan soluk zeytin, önde koyu zeytin; yanlarda Ege mahalleleri
  yield* farRidges(mP, mP, mP, [30, 13, 12, 7], { far: 0xb3ad8c, near: 0x8c9758 }, { facades: IZ_FAC, roofs: IZ_ROOF, roofP: 0.3 }); yield;
  farHaze(-450, 18); farHaze(-412, 10, 0.7); yield;
  // Kadifekale: şehrin arkasındaki zeytinlik tepede kumtaşı surlar
  const kx = -190, kz = -415; yield;
  const hill = new THREE.Shape(); hill.moveTo(-110, -5); yield;
  for (let x = -110; x <= 110; x += 10) hill.lineTo(x, 26 * Math.cos((x / 110) * Math.PI / 2) ** 1.4 + Math.sin(x * 0.2) * 0.8); yield;
  hill.lineTo(110, -5); yield;
  add(new THREE.ShapeGeometry(hill), mP, kx, 0, kz, far, OLIVE); yield;
  const wall = new Kit(); yield;
  for (let x = -34; x <= 34; x += 4) {
    const y = 26 * Math.cos((x / 110) * Math.PI / 2) ** 1.4;
    wall.add(new THREE.BoxGeometry(4.1, 4, 2), SANDSTONE, x, y + 1.5, 0);
    if (Math.abs(x) % 8 === 2) wall.add(new THREE.BoxGeometry(1.6, 1.4, 2), SANDSTONE, x - 1, y + 4.2, 0); // mazgal
  } yield;
  for (const x of [-34, -12, 14, 34]) { const y = 26 * Math.cos((x / 110) * Math.PI / 2) ** 1.4; wall.add(new THREE.BoxGeometry(5, 8, 4), 0xbf9a6c, x, y + 3.5, 0); } yield;
  add(yield* wall.buildSteps(), mP, kx, 0, kz + 3); yield;
  // kıyı şehri (Konak, Alsancak): arkada yüksek apartmanlar, önde Kordon'un alçak, bazısı kiremitli evleri
  yield* farTown(mP, -402, 6, 16, 0, -600, 600, far, 0, { facades: IZ_FAC, roofs: IZ_ROOF, roofP: 0.2 }); yield;
  yield* farTown(mP, -392, 3, 11, 0, -600, 600, far, 0.05, { facades: IZ_FAC, roofs: IZ_ROOF, roofP: 0.55 }); yield;
  // Bayraklı kuleleri: körfezin sağında mavi-yeşil cam gökdelenler, açık renk taçlar
  const bay = new Kit(), GLASS = [0x6f9cc0, 0x5d8fb5, 0x7fb0c8, 0x86a7c4]; yield;
  for (const [x, w, h] of [[95, 9, 46], [112, 11, 64], [128, 8, 38], [142, 12, 76], [160, 9, 52], [178, 10, 44], [194, 8, 58]]) {
    bay.add(new THREE.BoxGeometry(w, h, 9), pick(GLASS), x, h / 2, 0);
    bay.add(new THREE.BoxGeometry(w * 0.6, 3, 6), 0xdde6ee, x, h + 1.5, 0); // tepe
  } yield;
  bay.add(new THREE.CylinderGeometry(5.5, 6.5, 70, 10), 0x9cbdd4, 212, 35, 0); yield;
  bay.add(new THREE.CylinderGeometry(0.25, 0.25, 12, 4), 0x9aa0a8, 142, 84, 0); yield; // anten
  add(yield* bay.buildSteps(), mP, 0, 0, -398); yield;
  // Asansör: yokuşta tuğla kule
  add(new THREE.BoxGeometry(5, 24, 5), mP, -120, 12, -386, far, 0xb5694a); yield;
  add(new THREE.BoxGeometry(9, 4, 6), mP, -120, 26, -386, far, 0xa65a3e); yield;
  // Konak Saat Kulesi: beyaz mermer, sekizgen üç kat, tepede kurşun kubbe
  const tx = -25, tz = -372, S = 2.3; yield;
  const oct = (rt, rb, h, y, c = MARBLE) => add(new THREE.CylinderGeometry(rt * S, rb * S, h * S, 8), mP, tx, y * S, tz, far, c); yield;
  oct(4.6, 5.2, 1.6, 0.8, 0xd8ccb4); yield; // kaide
  oct(3.9, 4.1, 8, 5.6); yield; // 1. kat
  oct(4.5, 4.5, 0.8, 10, 0xe3d3b0); yield; // kat silmesi
  oct(3.2, 3.4, 7, 13.9); yield; // 2. kat
  oct(3.8, 3.8, 0.7, 17.7, 0xe3d3b0); yield;
  oct(2.6, 2.8, 5.4, 20.8); yield; // saat katı
  oct(3.1, 3.1, 0.6, 23.8, 0xe3d3b0); yield;
  oct(1.9, 2.1, 3.4, 25.8); yield; // fener
  add(new THREE.SphereGeometry(2.1 * S, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mP, tx, 27.5 * S, tz, far, LEAD); yield;
  add(new THREE.ConeGeometry(0.35 * S, 3 * S, 6), mP, tx, 30.3 * S, tz, far, 0xe2b65a); yield;
  const winMat = basic(0xfff4d6); yield;
  for (const a of [0, Math.PI / 2, -Math.PI / 2]) { // saat kadranları
    const c = add(new THREE.CircleGeometry(1.3 * S, 16), winMat, tx + Math.sin(a) * 2.75 * S, 20.8 * S, tz + Math.cos(a) * 2.75 * S); c.rotation.y = a;
  } yield;
  for (const dx of [-7, 7]) add(new THREE.CylinderGeometry(1.6, 2, 3, 8), mP, tx + dx * S, 1.5, tz + 2, far, MARBLE); yield; // çeşmeler
  // Konak Yalı Camii: çinili küçük sekizgen cami, kurşun kubbe, tek minare
  const cx = -70, cz = -378; yield;
  add(new THREE.CylinderGeometry(6, 6, 7, 8), mP, cx, 3.5, cz, far, 0xdfe9ee); yield;
  add(new THREE.CylinderGeometry(6.3, 6.3, 0.8, 8), mP, cx, 6.6, cz, far, 0x4f86b8); yield; // çini kuşak
  add(new THREE.SphereGeometry(6.2, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), mP, cx, 7, cz, far, LEAD); yield;
  add(new THREE.CylinderGeometry(0.9, 1.1, 26, 8), mP, cx + 9, 13, cz, far, MARBLE); yield;
  add(new THREE.CylinderGeometry(1.6, 1.1, 1.2, 8), mP, cx + 9, 21, cz, far, MARBLE); yield;
  add(new THREE.ConeGeometry(1.1, 6, 8), mP, cx + 9, 29, cz, far, LEAD); yield;
  // Kordon palmiyeleri: kıyı boyunca, eğik gövdeler, aralıkları düzensiz
  const palms = new Kit(); yield;
  for (let x = -420; x < 440; x += rand(9, 24)) {
    if (Math.abs(x - tx) < 16) continue;
    palmRow(palms, x, 0, rand(7, 11), rand(-0.12, 0.12));
  } yield;
  add(yield* palms.buildSteps(), mP, 0, 0, -366); yield;
  const glowTex = glow(); yield;
  farLights(200, -560, 560, 1, 9, -390, glowTex); yield;
  farShipsBuild(mP); yield;
}

// ---------------- Antalya: karlı Toroslar, falezler üstünde şehir, Kaleiçi limanı, Yivli Minare, Düden şelalesi, Konyaaltı ----------------
// Akdeniz paleti: bembeyaz oteller ve apartmanlar, krem ve açık turuncu cepheler, Kaleiçi'nde kırmızı kiremit
const AN_FAC = [0xfbfaf6, 0xf6f1e6, 0xf2e3c6, 0xf3cfa4, 0xe8eef2, 0xf4ddd0, 0xeadfc8], AN_ROOF = [0xc4553a, 0xb5483a, 0xd06a45];
function* buildAntalya() {
  const mP = paint(), LEAD = 0x8796b0, FOAM = 0xf2fbff; yield;
  farClouds(); yield;
  // sırtlar: arkada mavi-gri, önde koyu çam yeşili; yanlarda beyaz sahil kasabaları
  yield* farRidges(mP, mP, mP, [40, 14, 10, 5], { far: 0x9aaebf, near: 0x5f8a5a }, { facades: AN_FAC, roofs: AN_ROOF, roofP: 0.4 }); yield;
  // Toroslar: önceki sırtın ardından yükselen sivri, düzensiz zirveler; tepeleri karlı
  const peaks = []; yield;
  for (let x = -700, y = 70; x <= 700; x += rand(10, 22)) { y = Math.max(46, Math.min(104, y + rand(-13, 13) + (78 - y) * 0.15)); peaks.push([x, y]); } yield;
  const mtn = new THREE.Shape(); mtn.moveTo(-700, -5); for (const [x, y] of peaks) mtn.lineTo(x, y); mtn.lineTo(700, -5); yield;
  add(new THREE.ShapeGeometry(mtn), mP, 0, 0, -490, far, (x, y) => (y > 60 ? 0xb8c3d2 : 0x8fa0b6)); yield;
  // kar: zirve ile düzensiz kar sınırı arasında şerit; sınırın altında kalan zirvede alan sıfır (tek parça Shape üçgenlenemiyor, dörtgenler elle)
  const SNOW = 80, line = peaks.map(([, y]) => Math.min(y, SNOW + rand(-5, 5))), sv = []; yield;
  for (let i = 0; i < peaks.length - 1; i++) {
    const [x0, t0] = peaks[i], [x1, t1] = peaks[i + 1], b0 = line[i], b1 = line[i + 1];
    if (t0 <= b0 && t1 <= b1) continue;
    sv.push(x0, b0, 0, x1, b1, 0, x1, t1, 0, x0, b0, 0, x1, t1, 0, x0, t0, 0);
  } yield;
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sv, 3)); sg.computeVertexNormals(); yield;
  add(sg, mP, 0, 0, -489, far, 0xf8fafd); yield;
  farHaze(-480, 40, 0.75); farHaze(-450, 16); farHaze(-415, 10, 0.6); yield;
  // falez: şehrin oturduğu dik kayalık; solda Konyaaltı'na inip kumsala döner, Kaleiçi limanında çentik
  const cliffY = x => (x < -230 ? 1.2 : x < -180 ? 1.2 + (x + 230) / 50 * 11 : 12.2 + Math.sin(x * 0.07) * 0.6 + rand(-0.4, 0.4)) - (x > -30 && x < 50 ? 7 : 0); yield;
  const cl = new THREE.Shape(); cl.moveTo(-620, -5); yield;
  for (let x = -620; x <= 620; x += 4) cl.lineTo(x, cliffY(x)); yield;
  cl.lineTo(620, -5); yield;
  // falez katmanları: dipte koyu, ortada bal rengi, üstte krem (kireçtaşı)
  add(new THREE.ShapeGeometry(cl), mP, 0, 0, -384, far, (x, y) => (y < 3 ? 0xa97f55 : y < 8 ? 0xc99e6e : 0xdcbc8c)); yield;
  add(new THREE.BoxGeometry(420, 1.4, 2), mP, -420, 0.5, -383, far, 0xeedcb2); yield; // Konyaaltı kumsalı
  const dots = [], cols = []; yield;
  for (let x = -600; x < -240; x += rand(3, 7)) { dots.push(x, 2.4, -382); const c = new THREE.Color(pick([0xe5484d, 0x2f7fd6, 0xf2b22c, 0xffffff, 0x2e9c6a])); cols.push(c.r, c.g, c.b); } yield; // şemsiyeler
  const ug = new THREE.BufferGeometry(); ug.setAttribute('position', new THREE.Float32BufferAttribute(dots, 3)); ug.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); yield;
  far.add(new THREE.Points(ug, new THREE.PointsMaterial({ size: 2.6, vertexColors: true, fog: false, sizeAttenuation: true }))); yield;
  // falezin üstünde beyaz apartmanlar ve Lara otelleri (arkada yüksek), Kaleiçi'nde alçak kırmızı damlar; Konyaaltı'nda kumsal ardında alçak sıra
  yield* farTown(mP, -396, 8, 26, 10, -235, 600, far, 0.05, { facades: AN_FAC, roofs: AN_ROOF, roofP: 0.15 }); yield;
  yield* farTown(mP, -389, 3, 12, 10, -200, 600, far, 0.1, { facades: AN_FAC, roofs: AN_ROOF, roofP: 0.75 }); yield;
  yield* farTown(mP, -394, 4, 14, 0, -600, -235, far, 0.15, { facades: AN_FAC, roofs: AN_ROOF, roofP: 0.25 }); yield;
  // Yivli Minare: kırmızı tuğla yivli gövde, açık şerefe, kurşun külah
  const yx = 8, yb = cliffY(yx) + 2, BRICK = 0xb0573e; yield;
  add(new THREE.CylinderGeometry(1.7, 2.1, 30, 16), mP, yx, yb + 15, -386, far, x => (Math.round(x * 2.5) & 1 ? BRICK : 0xa04c36)); yield;
  add(new THREE.CylinderGeometry(2.6, 1.8, 1.4, 16), mP, yx, yb + 25, -386, far, 0xd8c4a4); yield;
  add(new THREE.CylinderGeometry(1.3, 1.5, 4, 12), mP, yx, yb + 32, -386, far, BRICK); yield;
  add(new THREE.ConeGeometry(1.5, 5, 12), mP, yx, yb + 36.5, -386, far, LEAD); yield;
  // Hıdırlık Kulesi: falez ucunda yuvarlak taş kule
  add(new THREE.CylinderGeometry(6, 6.6, 9, 18), mP, 64, cliffY(64) + 4.5, -383, far, 0xc8b59a); yield;
  add(new THREE.CylinderGeometry(4, 4.2, 6, 16), mP, 64, cliffY(64) + 12, -383, far, 0xbfa98c); yield;
  // Kaleiçi limanı: suda ahşap gulet gövdeleri ve direkleri
  for (let x = -24; x < 46; x += rand(5, 9)) {
    add(new THREE.BoxGeometry(6, 1.4, 2), mP, x, 0.7, -380, far, pick([0xf0ead8, 0xa8754a, 0xf6f4ee]));
    add(new THREE.CylinderGeometry(0.12, 0.12, rand(8, 12), 4), mP, x, 6, -380, far, 0x7a5a3c);
  } yield;
  // Düden şelalesi: falezden denize dökülen beyaz perde, dibinde köpük
  const dx = 190, dy = cliffY(dx); yield;
  add(new THREE.PlaneGeometry(14, dy), mP, dx, dy / 2, -382.5, far, FOAM); yield;
  for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(rand(2, 3.4), 10, 6), mP, dx + rand(-8, 8), 0.3, -381, far, FOAM); yield;
  // palmiyeler falez boyunca
  const palms = new Kit(); yield;
  for (let x = -420; x < 460; x += rand(10, 26)) palmRow(palms, x, cliffY(x), rand(6, 9), rand(-0.12, 0.12)); yield;
  add(yield* palms.buildSteps(), mP, 0, 0, -384.5); yield;
  const glowTex = glow(); yield;
  farLights(160, -300, 560, 12, 24, -390, glowTex); yield;
  farShipsBuild(mP); yield;
}

// ---------------- Muğla (Bodrum): kuru zeytinlik tepeler, yamaca tırmanan beyaz kübik evler, Bodrum Kalesi, sırtta yel değirmenleri, guletli marina, antik tiyatro ----------------
// Ege ikindisi: berrak koyu mavi gök, düz damlı bembeyaz evler (mavi pencere, pembe begonvil), bal rengi kale taşı
const MU_FAC = [0xfbfaf6, 0xf7f5ef, 0xf3f1ea, 0xfdfcf8, 0xeef0f2, 0xf6efe2], MU_ROOF = [0xf1ede4];
function* buildMugla() {
  const mP = paint(), STONE = 0xd6bd8c, STONE2 = 0xc4a877, WHITE = 0xfbfaf6, BLUE = 0x2f6fb4; yield;
  // sırtlar: arkada pusa karışan kuru toprak, önde zeytin; yanlarda düz damlı beyaz köyler
  yield* farRidges(mP, mP, mP, [34, 12, 12, 6], { far: 0xc7b38c, near: 0x9a9462 }, { facades: MU_FAC, roofs: MU_ROOF, roofP: 0 }); yield;
  farHaze(-450, 16); farHaze(-414, 9, 0.6); yield;
  // Bodrum tepeleri: şehrin ardında yumuşak, kuru yamaçlar (alçakta zeytin, yukarıda okra); sağdaki sırtta değirmenler
  const hillY = x => 16 + 16 * Math.exp(-(((x - 150) / 110) ** 2)) + 12 * Math.exp(-(((x + 170) / 120) ** 2)) + Math.sin(x * 0.045) * 2 + Math.sin(x * 0.13 + 1) * 0.8; yield;
  const hl = new THREE.Shape(); hl.moveTo(-620, -5); yield;
  for (let x = -620; x <= 620; x += 8) hl.lineTo(x, hillY(x)); yield;
  hl.lineTo(620, -5); yield;
  add(new THREE.ShapeGeometry(hl), mP, 0, 0, -404, far, (x, y) => (y < 9 ? 0x8f9058 : y < 18 ? 0xa9a066 : 0xc4a877)); yield;
  // yamaca tırmanan evler: alt sıralar önde, yukarı çıktıkça geride ve seyrek; tepeye yakın ev yok
  const town = new Kit(); let nh = 0; yield;
  for (let r = 0; r < 7; r++) for (let x = -560; x < 560;) {
    const w = rand(4, 8), h = rand(3, 5), y = r * 3.2, top = hillY(x + w / 2) * 0.82;
    if (y + h < top && Math.random() < 0.85 - r * 0.08) {
      const zz = -r * 0.9;
      town.add(new THREE.BoxGeometry(w, h + 2, 2), pick(MU_FAC), x + w / 2, y + (h - 2) / 2, zz);
      town.add(new THREE.BoxGeometry(w + 0.5, 0.4, 2.2), 0xf1ede4, x + w / 2, y + h, zz);
      if (Math.random() < 0.6) town.add(new THREE.PlaneGeometry(0.9, 1.3), Math.random() < 0.7 ? BLUE : 0x4d6684, x + w * rand(0.25, 0.75), y + h * 0.55, zz + 1.3);
      if (Math.random() < 0.18) town.add(new THREE.SphereGeometry(rand(1.1, 1.8), 6, 4), pick([0xd6337f, 0xe0559a, 0xc72a6e]), x + rand(0, w), y + rand(0.5, h), zz + 1.2, 0, 0, 0, 1, 0.75, 0.5); // begonvil
    }
    x += w + (Math.random() < 0.2 ? rand(2, 8) : rand(0, 1.2));
    if (++nh % 24 === 0) yield; // yüzlerce ev tek adımda telefonda ~60 ms tutuyordu
  } yield;
  { const g = new THREE.BufferGeometry(); yield* town.steps(g); add(g, mP, 0, 0, -398); } yield;
  // kıyı sırası: deniz kenarında alçak beyaz evler
  yield* farTown(mP, -391, 3, 7, 0, -600, 600, far, 0.12, { facades: MU_FAC, roofs: MU_ROOF, roofP: 0 }); yield;
  // Bodrum Kalesi: alçak kayalık burunda bal rengi surlar, mazgallı kare kuleler; Fransız Kulesi'nde Türk bayrağı
  const kx = -70, kz = -384; yield;
  const pen = new THREE.Shape(); pen.moveTo(-46, -5); yield;
  for (let x = -46; x <= 46; x += 4) pen.lineTo(x, 4.5 * Math.cos((x / 46) * Math.PI / 2) ** 0.6 + Math.sin(x * 0.5) * 0.4); yield;
  pen.lineTo(46, -5); yield;
  add(new THREE.ShapeGeometry(pen), mP, kx, 0, kz + 1, far, (x, y) => (y < 1.5 ? 0x8f7a58 : 0xb39a6c)); yield;
  const castle = new Kit(), crenel = (x, y, w, c) => { for (let t = -w / 2 + 0.5; t < w / 2; t += 1.6) castle.add(new THREE.BoxGeometry(0.9, 1, 1), c, x + t, y + 0.5, 0); }; yield;
  castle.add(new THREE.BoxGeometry(64, 7, 2), STONE2, 0, 4.5, 1); crenel(0, 8, 64, STONE2); yield; // dış sur
  castle.add(new THREE.BoxGeometry(44, 10, 2), STONE, 2, 7, -1.5); crenel(2, 12, 44, STONE); yield; // iç sur
  for (const [x, w, h, dz, c] of [[-26, 6, 15, 0, STONE2], [-10, 7, 19, -2, STONE], [2, 8, 26, -3, STONE], [15, 6.5, 20, -2, STONE2], [27, 6, 14, 0, STONE]]) {
    castle.add(new THREE.BoxGeometry(w, h, 3), c, x, h / 2 + 1, dz);
    castle.add(new THREE.BoxGeometry(w + 0.6, 0.5, 3.4), (c === STONE ? 0xe2cda2 : 0xd4bc8e), x, h + 1, dz);
    crenel(x, h + 1.2, w, c);
  } yield;
  castle.add(new THREE.CylinderGeometry(0.15, 0.15, 6, 4), 0xe8e4da, 2, 31, -3); yield;
  castle.add(new THREE.PlaneGeometry(4, 2.6), 0xe30a17, 4, 33, -2.8); yield; // Türk bayrağı
  castle.add(new THREE.CircleGeometry(0.75, 12), 0xffffff, 3.6, 33, -2.75); yield;
  add(yield* castle.buildSteps(), mP, kx, 0, kz); yield;
  // antik tiyatro: yamaçta yukarı doğru genişleyen taş basamaklar
  const th = new Kit(); yield;
  for (let i = 0; i < 7; i++) th.add(new THREE.BoxGeometry(14 + i * 3, 1.1, 1), i % 2 ? 0xcfc09d : 0xe4d8ba, 0, i * 1.15, -i * 0.3); yield;
  th.add(new THREE.BoxGeometry(12, 3, 1), 0xd9caa6, 0, -1.5, 0.6); yield;
  add(yield* th.buildSteps(), mP, -165, 12, -401); yield;
  // yel değirmenleri: sağdaki sırtın üstünde dizi, beyaz gövde, ahşap külah, çapraz kanatlar
  const mills = new Kit(); yield;
  for (let x = 70; x < 240; x += rand(17, 28)) {
    const y = hillY(x) - 1.2, a = rand(0, 1.5);
    mills.add(new THREE.CylinderGeometry(1.7, 2.1, 7, 10), WHITE, x, y + 3.5, 0);
    mills.add(new THREE.ConeGeometry(2.1, 2.8, 10), 0x6e4b30, x, y + 8.4, 0);
    for (let i = 0; i < 4; i++) { const b = a + i * Math.PI / 2; mills.add(new THREE.BoxGeometry(1, 5, 0.2), 0xf6f1e6, x + Math.sin(b) * 2.6, y + 6.8 + Math.cos(b) * 2.6, 2.3, 0, 0, -b); }
  } yield;
  add(yield* mills.buildSteps(), mP, 0, 0, -405.5); yield;
  // marina: suda gulet gövdeleri, ikişer direk
  const marina = new Kit(); yield;
  for (let x = -20; x < 150; x += rand(4, 7)) {
    marina.add(new THREE.BoxGeometry(5.5, 1.4, 2), pick([0xf0ead8, 0xa8754a, 0xf6f4ee, 0x9a6236]), x, 0.7, 0);
    marina.add(new THREE.CylinderGeometry(0.12, 0.12, rand(9, 13), 4), 0x7a5a3c, x - 1.2, 5.5, 0);
    if (Math.random() < 0.7) marina.add(new THREE.CylinderGeometry(0.1, 0.1, rand(6, 9), 4), 0x7a5a3c, x + 1.4, 4, 0);
  } yield;
  add(yield* marina.buildSteps(), mP, 0, 0, -381); yield;
  // kıyıda palmiyeler ve serviler
  const palms = new Kit(); yield;
  for (let x = -420; x < 460; x += rand(14, 32)) { if (Math.abs(x - kx) > 50) palmRow(palms, x, 0, rand(6, 8.5), rand(-0.12, 0.12)); yield; }
  { const g = new THREE.BufferGeometry(); yield* palms.steps(g); add(g, mP, 0, 0, -389); } yield;
  for (let x = -500; x < 500; x += rand(20, 45)) add(new THREE.ConeGeometry(1.1, rand(7, 11), 6), mP, x, hillY(x) * rand(0.3, 0.7) + 4, -402.5, far, 0x2f4a2a); yield;
  const glowTex = glow(); yield;
  farLights(170, -560, 560, 1, 20, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

// ---------------- Çanakkale (Boğaz): iki yakada yeşil-kahve Gelibolu tepeleri, uzakta 1915 Çanakkale Köprüsü (iki dev kırmızı kule, asma kablolar),
// kıyıda Kilitbahir Kalesi (yonca planlı iç kale), tepede Şehitler Abidesi silüeti, sağda kiremit damlı alçak Çanakkale ve Saat Kulesi, Boğaz'da şilepler ----------------
// Kuzey Ege ışığı: berrak, Muğla'dan serin ve rüzgârlı (ince bulut şeritleri), koyu mavi-yeşil su
const CK_FAC = [0xf1e6d2, 0xe8d6b8, 0xf4efe6, 0xdfd2bd, 0xe9c9a6, 0xd9e0e2, 0xf0dcc8], CK_ROOF = [0xb5523e, 0xa8473f, 0xc0603f];
function* buildCanakkale() {
  const mP = paint(), STONE = 0xc9b89a, STONE2 = 0xb3a283, RED = 0xc8202a, RED2 = 0xa3161e, CAB = 0xe2ddd4; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [30, 10, 10, 5], { far: 0x8c9a7c, near: 0x6c7d52 }, { facades: CK_FAC, roofs: CK_ROOF, roofP: 0.7 }); yield;
  farHaze(-450, 16); farHaze(-414, 9, 0.6); yield;
  // Gelibolu yakası: solda yükselen yumuşak sırtlar (zeytin, çam, kuru ot), sağa doğru alçalır
  const hillY = x => 8 + 24 * Math.exp(-(((x + 190) / 140) ** 2)) + 9 * Math.exp(-(((x - 230) / 150) ** 2)) + Math.sin(x * 0.05) * 1.6 + Math.sin(x * 0.14 + 2) * 0.7; yield;
  const hl = new THREE.Shape(); hl.moveTo(-620, -5); yield;
  for (let x = -620; x <= 620; x += 8) hl.lineTo(x, hillY(x)); yield;
  hl.lineTo(620, -5); yield;
  add(new THREE.ShapeGeometry(hl), mP, 0, 0, -404, far, (x, y) => (y < 8 ? 0x5c6d45 : y < 18 ? 0x72804e : 0x948f62)); yield;
  // Şehitler Abidesi: en yüksek sırtta dört ayak üstünde kare tabla (yalnız sade silüet)
  const ax = -190, ay = hillY(ax) - 1.5, MON = 0xb7b1a4; yield;
  for (const dx of [-7.5, 7.5]) add(new THREE.BoxGeometry(3, 30, 3), mP, ax + dx, ay + 15, -403.5, far, MON); yield;
  add(new THREE.BoxGeometry(20, 5, 3), mP, ax, ay + 32, -403.5, far, MON); yield;
  add(new THREE.BoxGeometry(24, 2, 3), mP, ax, ay + 0.5, -403.2, far, 0x9d978a); yield;
  // Kilitbahir Kalesi: kıyıda yonca planlı iç kale (üç yuvarlak yaprak, ortada yüksek kule), önünde kalp biçimli sur
  const kx = -95, kz = -386; yield;
  for (const dx of [-7, 0, 7]) add(new THREE.CylinderGeometry(5, 5.5, dx ? 12 : 14, 14), mP, kx + dx, (dx ? 12 : 14) / 2, kz - (dx ? 0 : 3), far, dx ? STONE : STONE2); yield;
  add(new THREE.BoxGeometry(8, 22, 6), mP, kx, 11, kz - 2, far, STONE2); yield;
  for (let t = -3; t <= 3; t += 2) add(new THREE.BoxGeometry(1, 1.4, 1), mP, kx + t, 22.7, kz + 1.2, far, STONE2); yield;
  add(new THREE.BoxGeometry(46, 6, 2), mP, kx, 3, kz + 2, far, STONE); yield;
  for (const dx of [-24, 24]) add(new THREE.CylinderGeometry(2.6, 2.9, 8, 10), mP, kx + dx, 4, kz + 2.5, far, STONE2); yield;
  for (let t = -21; t <= 21; t += 2.2) add(new THREE.BoxGeometry(1, 1, 1), mP, kx + t, 6.5, kz + 2.8, far, STONE); yield;
  // karşı yakanın kıyı köyleri (Kilitbahir, Eceabat): kiremit damlı alçak evler
  yield* farTown(mP, -393, 3, 7, 0, -560, -130, far, 0.25, { facades: CK_FAC, roofs: CK_ROOF, roofP: 0.85 }); yield;
  yield* farTown(mP, -393, 3, 7, 0, -60, 60, far, 0.35, { facades: CK_FAC, roofs: CK_ROOF, roofP: 0.85 }); yield;
  // Çanakkale: sağda alçak, kiremit damlı kent; Saat Kulesi rıhtımın arkasında
  yield* farTown(mP, -396, 5, 12, 0, 90, 600, far, 0.08, { facades: CK_FAC, roofs: CK_ROOF, roofP: 0.75 }); yield;
  yield* farTown(mP, -389, 3, 8, 0, 80, 600, far, 0.12, { facades: CK_FAC, roofs: CK_ROOF, roofP: 0.8 }); yield;
  const cx = 150, cz = -386; yield;
  add(new THREE.BoxGeometry(4.6, 22, 4.6), mP, cx, 11, cz, far, 0xeee4cf); yield;
  for (const y of [5, 10, 15, 20]) add(new THREE.BoxGeometry(5.4, 0.6, 5.4), mP, cx, y, cz, far, 0xa89a82); yield;
  add(new THREE.CircleGeometry(1.4, 14), mP, cx, 18, cz + 2.35, far, 0xfffdf6); yield;
  add(new THREE.ConeGeometry(3.4, 5, 4), mP, cx, 24.6, cz, far, 0x7f8c99).rotation.y = Math.PI / 4; yield;
  // 1915 Çanakkale Köprüsü: uzakta Boğaz'ı kesen ince tabla, iki dev kırmızı kule (iki bacak, kirişler), asma kablolar ve askılar
  const bx0 = 230, bx1 = 420, bz = -366, top = 96, deck = 20; yield;
  for (const x of [bx0, bx1]) {
    for (const dz of [-2, 2]) add(new THREE.BoxGeometry(2.6, top, 1.6), mP, x, top / 2, bz + dz, far, RED);
    for (const y of [deck - 2, 55, top - 3]) add(new THREE.BoxGeometry(2.8, 2.2, 5.2), mP, x, y, bz, far, RED2);
    add(new THREE.BoxGeometry(3, 1.2, 5.4), mP, x, top + 0.6, bz, far, 0xf2efe9);
  } yield;
  add(new THREE.BoxGeometry(520, 1.6, 4), mP, (bx0 + bx1) / 2, deck, bz, far, 0x8d949c); yield;
  const hangerGeo = new THREE.BoxGeometry(0.2, 1, 0.2); yield;
  for (const [a, b, ya, yb, low] of [[bx0 - 130, bx0, deck, top - 1, (deck + top) / 2 - 10], [bx0, bx1, top - 1, top - 1, deck + 3], [bx1, bx1 + 130, top - 1, deck, (deck + top) / 2 - 10]]) {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a, ya, bz), new THREE.Vector3((a + b) / 2, 2 * low - (ya + yb) / 2, bz), new THREE.Vector3(b, yb, bz));
    add(new THREE.TubeGeometry(curve, 36, 0.4, 4), mP, 0, 0, 0, far, CAB);
    for (let k = 1; k < 22; k++) { const p = curve.getPoint(k / 22); if (p.y - deck < 1.5) continue; const h = add(hangerGeo.clone(), mP, p.x, (p.y + deck) / 2, bz, far, CAB); h.scale.y = p.y - deck; }
  } yield;
  const glowTex = glow(), dots = []; yield;
  for (let x = bx0 - 120; x < bx1 + 120; x += 7) dots.push(x, deck + 1.2, bz + 2.2); yield;
  for (const x of [bx0, bx1]) dots.push(x, top + 2, bz + 1); yield;
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(dots, 3)); yield;
  far.add(new THREE.Points(lg, new THREE.PointsMaterial({ map: glowTex, color: 0xffe2a0, size: 5, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }))); yield;
  // kıyıda serviler ve çamlar
  for (let x = -520; x < 520; x += rand(18, 40)) add(new THREE.ConeGeometry(1.2, rand(7, 11), 6), mP, x, hillY(x) * rand(0.25, 0.6) + 4, -402.5, far, x < 0 ? 0x2f4a2a : 0x35512e); yield;
  farLights(150, -560, 560, 1, 14, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

// ---------------- Samsun (Orta Karadeniz): uzun düz kıyı boyunca geniş, modern kent (sık orta katlı apartman blokları), arkasında Trabzon'dan çok alçak ve yumuşak
// yeşil tepeler; solda Kızılırmak deltasının düz sazlık ovası ve bataklık gölleri, kentin batısında teleferikli Amisos tepesi ve tümülüsleri, sağda vinçli büyük liman
// ve yanaşık gemiler, kıyıda küçük Onur Anıtı (atlı Atatürk) silüeti. Karadeniz yaz günü: Trabzon'dan berrak, deniz mavi-yeşil ----------------
const SM_FAC = [0xf6f2ea, 0xefe6d6, 0xe8dcc6, 0xdfe6ea, 0xf2e2c6, 0xe6d2c0, 0xd8e2d6, 0xf0d8b8], SM_ROOF = [0xa8473f, 0x8a8f93];
const smStep = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function* buildSamsun() {
  const mP = paint(), GREEN = 0x5f9a4c, GREEN2 = 0x4f8a42, DELTA = 0x9aac5a; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [18, 6, 9, 4], { far: 0x86a878, near: 0x679a56 }, { facades: SM_FAC, roofs: SM_ROOF, roofP: 0.25 }); yield;
  farHaze(-450, 12, 0.6); yield;
  const row = (fy, z, col) => { // tek parça sırt silüeti
    const sh = new THREE.Shape(); sh.moveTo(-620, -5);
    for (let x = -620; x <= 620; x += 6) sh.lineTo(x, fy(x));
    sh.lineTo(620, -5);
    add(new THREE.ShapeGeometry(sh), mP, 0, 0, z, far, col);
  }; yield;
  const delta = x => smStep(40, 85, -x); yield; // solda delta: tepeler ovaya iner (dik ekranda da görünsün diye kente yakın)
  // arkada: alçak, yumuşak yeşil tepeler (Trabzon'un dağlarının yarısından da alçak)
  const backY = x => 4 + (20 + 7 * Math.sin(x * 0.008 + 0.7) + 3 * Math.sin(x * 0.023 + 2.1)) * (1 - 0.9 * delta(x)); yield;
  row(backY, -430, (x, y) => (y > 22 ? 0x7f9f76 : 0x6c9461)); yield;
  // ön sıra: kentin arkasında yeşil sırt; batıda yuvarlak Amisos tepesi
  const amX = 5, hillY = x => 3 + (10 + 2.5 * Math.sin(x * 0.03 + 1) + Math.sin(x * 0.11) * 0.8) * (1 - delta(x)) + 22 * Math.exp(-(((x - amX) / 55) ** 2)); yield;
  row(hillY, -410, (x, y) => (y < 8 ? GREEN : y < 20 ? GREEN2 : 0x5a9046)); yield;
  // Kızılırmak deltası: düz sazlık ova, bataklık gölleri, saz öbekleri
  add(new THREE.BoxGeometry(320, 3, 8), mP, -205, 0.6, -404, far, (x, y) => (y > 1.6 ? DELTA : 0x7a8a46)); yield;
  const lake = basic(PAL.seaFar, { transparent: true, opacity: 0.85, depthWrite: false, vertexColors: false }); yield;
  for (const [x, w] of [[-230, 30], [-150, 22], [-85, 26]]) { const m = add(new THREE.CircleGeometry(1, 14), lake, x, 2.15, -399.8); m.scale.set(w, 1.1, 1); m.renderOrder = 1; } yield;
  const reeds = new Kit(); yield;
  for (let x = -360; x < -45; x += rand(3, 7)) reeds.add(new THREE.ConeGeometry(rand(1, 1.8), rand(2.5, 4.5), 4), pick([0x8a9a46, 0xb8ac5a, 0x6f8a3a]), x, 3.2, rand(-1, 1)); yield;
  add(yield* reeds.buildSteps(), mP, 0, 0, -398); yield;
  // Amisos tepesi: tepede iki üç tümülüs (çimenli yuvarlak höyük), kıyıdan tepeye teleferik hattı, direkler, kırmızı kabinler
  const tum = new Kit(); yield;
  for (const [dx, r] of [[-12, 6], [2, 8], [15, 5]]) tum.add(new THREE.SphereGeometry(r, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0x86a45a, amX + dx, hillY(amX + dx) - 1.2, 0, 0, 0, 0, 1, 0.45, 1); yield;
  add(yield* tum.buildSteps(), mP, 0, 0, -409); yield;
  const tel = new Kit(), a = new THREE.Vector3(amX + 55, 4, 0), b = new THREE.Vector3(amX + 4, hillY(amX + 4) + 6, 0); yield;
  { const d = new THREE.Vector3().subVectors(b, a), g = new THREE.CylinderGeometry(0.25, 0.25, d.length(), 4); g.translate(0, d.length() / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate(a.x, a.y, a.z); tel.add(g, 0x3a3f48); } yield;
  for (const u of [0.18, 0.5, 0.8]) { const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u; tel.add(new THREE.BoxGeometry(0.9, y - hillY(x) * 0.6, 0.9), 0x9aa0a6, x, (y + hillY(x) * 0.6) / 2, 0); } yield;
  for (const u of [0.32, 0.66]) tel.add(new THREE.BoxGeometry(2.6, 2.2, 2), 0xd0312d, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - 2, 0); yield;
  tel.add(new THREE.BoxGeometry(6, 4, 4), 0xe8e4da, b.x, b.y - 4, 0).add(new THREE.BoxGeometry(6, 3.5, 4), 0xe8e4da, a.x, 1.75, 0); yield;
  add(yield* tel.buildSteps(), mP, 0, 0, -403); yield;
  // geniş modern kent: Amisos'tan limana kadar üç dört sıra orta katlı apartman bloğu (düz damlı, beyaz-krem-pastel), pencere bantları
  const city = new Kit(); yield;
  for (let r = 0; r < 4; r++) for (let x = -35 + rand(0, 8); x < 330;) {
    const w = rand(5, 10), h = rand(10, 22) * (1 - r * 0.12) + (Math.random() < 0.06 ? rand(8, 14) : 0), zz = -r * 3.2, c = pick(SM_FAC);
    if (Math.random() < 0.9) {
      city.add(new THREE.BoxGeometry(w, h + 2, 2.4), c, x + w / 2, (h - 2) / 2, zz);
      for (let y = 2.2; y < h - 1; y += 2.6) city.add(new THREE.PlaneGeometry(w * 0.82, 0.8), 0x5d7088, x + w / 2, y, zz + 1.5);
      city.add(new THREE.BoxGeometry(w + 0.3, 0.5, 2.6), 0xcfc8b8, x + w / 2, h + 0.25, zz);
    }
    x += w + rand(0.8, 2.6);
  } yield;
  add(yield* city.buildSteps(), mP, 0, 0, -398); yield;
  yield* farTown(mP, -391, 2.5, 6, 0, -40, 330, far, 0.1, { facades: SM_FAC, roofs: SM_ROOF, roofP: 0.35 }); yield;
  // Onur Anıtı: kıyıdaki meydanda yüksek kaide üstünde şaha kalkmış at ve süvari (küçük, sade silüet)
  const mon = new THREE.Group(), BR = 0x4a4038, PED = 0xd8d2c4; mon.position.set(40, 0, -388); mon.scale.setScalar(1.6); far.add(mon); yield; // uzaktan seçilsin diye biraz büyük
  add(new THREE.BoxGeometry(5, 7, 3), mP, 0, 3.5, 0, mon, PED); yield;
  add(new THREE.BoxGeometry(5.2, 2.2, 1.4), mP, 0, 9.6, 0, mon, BR).rotation.z = 0.35; yield;
  add(new THREE.BoxGeometry(1.2, 3.2, 1.2), mP, 2.6, 11.4, 0, mon, BR).rotation.z = -0.4; yield; // boyun ve baş
  for (const dx of [-1.8, -1.0]) add(new THREE.BoxGeometry(0.6, 2.6, 0.6), mP, dx, 8, 0, mon, BR); yield; // arka bacaklar yerde
  for (const dx of [1.6, 2.3]) add(new THREE.BoxGeometry(0.6, 2.2, 0.6), mP, dx, 10.4, 0, mon, BR).rotation.z = 1.0; yield; // ön bacaklar havada
  add(new THREE.BoxGeometry(1.2, 2.6, 1), mP, 0.1, 12, 0, mon, BR); yield; // süvari
  add(new THREE.BoxGeometry(0.9, 0.9, 0.9), mP, 0.1, 13.8, 0, mon, BR); yield;
  // büyük liman: dalgakıran, konteyner yığınları, gantri vinçler, yanaşık şilepler
  const port = new Kit(), RED = 0xd0312d, WHITE = 0xf2efe9; yield;
  port.add(new THREE.BoxGeometry(300, 1.6, 6), 0x9a9a92, 450, 0.8, 0).add(new THREE.BoxGeometry(220, 2.2, 3), 0xb0aca2, 430, 1.1, 8); yield;
  for (let x = 320; x < 590; x += rand(4.5, 6)) for (let i = 0, n = 1 + ((Math.random() * 4) | 0); i < n; i++) port.add(new THREE.BoxGeometry(4.2, 2.4, 3), pick([0xd9573f, 0x3f7fc0, 0xe8a23a, 0x4f9a6a, 0xc94f7c, 0x3fa3a8]), x, 2.8 + i * 2.4, rand(-1, 1)); yield;
  for (const x of [345, 400, 455, 510, 565]) {
    for (const dx of [-3.5, 3.5]) port.add(new THREE.BoxGeometry(1, 26, 1), (f, y) => (Math.floor(y / 4) % 2 ? RED : WHITE), x + dx, 13, 0);
    port.add(new THREE.BoxGeometry(9, 1.4, 1.4), RED, x, 26, 0).add(new THREE.BoxGeometry(1.2, 1.2, 28), WHITE, x, 28, 7).add(new THREE.BoxGeometry(4, 3, 3), RED, x, 29, -2);
  } yield;
  for (const [x, c] of [[380, 0x2f4f7a], [490, 0xb8434a]]) port.add(new THREE.BoxGeometry(60, 4.5, 8), c, x, 2.2, 7).add(new THREE.BoxGeometry(7, 9, 7), WHITE, x + 24, 9, 7).add(new THREE.BoxGeometry(1.6, 4, 1.6), 0x2b2d33, x + 25, 15, 7); yield;
  add(yield* port.buildSteps(), mP, 0, 0, -386); yield;
  const glowTex = glow(); yield;
  farLights(170, -35, 590, 1, 18, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

// ---------------- Trabzon (Doğu Karadeniz): kıyının hemen ardında yükselen dik, gür yeşil dağlar (katman katman sırtlar, doruklarda sis, alçak bulut bantları),
// yamaçlara basamak basamak dizilmiş evler, kentin üstünde Boztepe, kıyıda küçük kubbeli Ayasofya, vinçli liman, uzak yamaçlarda şerit şerit çay bahçeleri ----------------
// Karadeniz ışığı: serin, gri-mavi gök ve yumuşak bulutlar, koyu yeşil-mavi deniz; kasvetli değil, gür ve okunur
const TB_FAC = [0xf4f1e8, 0xf1e6d2, 0xe8d6b8, 0xf6eee0, 0xdfe4e6, 0xe9c9a6, 0xf0d58c], TB_ROOF = [0xa8473f, 0x8a8f93, 0xb5523e, 0x7d8388];
function mistBand(z, y, h, a = 0.7) { // dağ yamacında yatay sis bandı: ortası yoğun, alt ve üst kenarı saydam
  const tex = canvasTex(4, 64, (g) => { const r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.5, `rgba(255,255,255,${a})`); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 4, 64); });
  add(new THREE.PlaneGeometry(1500, h), basic(PAL.cloud2, { map: tex, transparent: true, depthWrite: false, vertexColors: false }), 0, y, z);
}
function* buildTrabzon() {
  const mP = paint(), ST = 0xe2d6bc, TILE = 0xb5634a; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [40, 14, 20, 8], { far: 0x5f7f6c, near: 0x3f6f45 }, { facades: TB_FAC, roofs: TB_ROOF, roofP: 0.8 }); yield;
  const row = (fy, z, col) => { // tek parça sırt silüeti
    const sh = new THREE.Shape(); sh.moveTo(-620, -5);
    for (let x = -620; x <= 620; x += 6) sh.lineTo(x, fy(x));
    sh.lineTo(620, -5);
    add(new THREE.ShapeGeometry(sh), mP, 0, 0, z, far, col);
  }; yield;
  // en arkada: sise karışan koyu yeşil-mavi dorukler (Kaçkarlara uzanan sıra)
  const backY = x => 66 + 20 * Math.sin(x * 0.009 + 1.2) + 11 * Math.sin(x * 0.027 + 0.4) + 5 * Math.sin(x * 0.071 + 2); yield;
  row(backY, -438, (x, y) => (y > 80 ? 0xb6c6c4 : y > 64 ? 0x7f9a90 : 0x5a7d6c)); yield;
  mistBand(-436, 60, 20, 0.8); yield;
  // orta sıra: çay bahçeli yamaçlar (eşyükselti şeritleri), üstü koyu orman
  const midY = x => 38 + 16 * Math.sin(x * 0.013 + 0.3) + 8 * Math.sin(x * 0.041 + 1.1) + 3 * Math.sin(x * 0.11); yield;
  const teaX = x => (x > -380 && x < -90) || (x > 200 && x < 470); yield;
  row(midY, -422, (x, y) => (teaX(x) && y > 10 && y < midY(x) - 7 ? (Math.floor(y / 2.2) % 2 ? 0x76ad48 : 0x427e36) : y > 34 ? 0x2f5f38 : 0x3a6e3e)); yield;
  mistBand(-419, 42, 12, 0.55); yield;
  // ön sıra: kıyının hemen ardında dik yeşil yamaç; sağda kentin üstünde yuvarlak Boztepe
  const hillY = x => 12 + 28 * Math.exp(-(((x - 110) / 70) ** 2)) + 14 * Math.exp(-(((x + 210) / 110) ** 2)) + Math.sin(x * 0.05) * 2 + Math.sin(x * 0.15 + 1) * 0.8; yield;
  row(hillY, -404, (x, y) => (y < 10 ? 0x4f8a42 : y < 24 ? 0x437d3b : 0x356c35)); yield;
  // yamaca basamak basamak tırmanan evler: alt sıralar önde, yukarı çıktıkça geride ve seyrek; Boztepe'nin sırtına kadar
  const town = new Kit(); yield;
  for (let r = 0; r < 9; r++) for (let x = -560; x < 560;) {
    const w = rand(4, 7.5), h = rand(3, 5), y = r * 3, top = hillY(x + w / 2) * 0.9;
    if (y + h < top && Math.random() < 0.9 - r * 0.07) {
      const zz = -r * 0.9;
      town.add(new THREE.BoxGeometry(w, h + 2, 2), pick(TB_FAC), x + w / 2, y + (h - 2) / 2, zz);
      town.add(new THREE.BoxGeometry(w + 0.6, 0.9, 2.2), pick(TB_ROOF), x + w / 2, y + h + 0.3, zz);
      if (Math.random() < 0.55) town.add(new THREE.PlaneGeometry(0.9, 1.2), 0x4d6684, x + w * rand(0.25, 0.75), y + h * 0.55, zz + 1.3);
    }
    x += w + (Math.random() < 0.25 ? rand(3, 10) : rand(0, 1.5));
  } yield;
  add(yield* town.buildSteps(), mP, 0, 0, -398); yield;
  // ormanlık: yamaçlarda koyu yeşil ağaç tepeleri
  const trees = new Kit(); yield;
  for (let x = -600; x < 600; x += rand(6, 14)) { const y = hillY(x) * rand(0.55, 0.95); trees.add(new THREE.SphereGeometry(rand(2.2, 3.6), 6, 4), pick([0x2f6a30, 0x3a7838, 0x2a5e2e]), x, y, rand(-2, 0), 0, 0, 0, 1, 0.8, 0.6); } yield;
  add(yield* trees.buildSteps(), mP, 0, 0, -401); yield;
  // alçak bulut bantları: Boztepe'nin ve dağların önünde yassı, yarı saydam bulutlar
  const lowCloud = basic(PAL.cloud, { transparent: true, opacity: 0.5, depthWrite: false }); yield;
  cloudBand(lowCloud, -410, 9, [[-330, 46], [-60, 52], [150, 40], [380, 48]].map(([x, y]) => [x, y, rand(60, 110), rand(3, 5)])); yield;
  // kıyı sırası ve liman: alçak evler, sağda vinçler ve konteyner yığınları
  yield* farTown(mP, -391, 3, 8, 0, -600, 120, far, 0.15, { facades: TB_FAC, roofs: TB_ROOF, roofP: 0.85 }); yield;
  const port = new Kit(), RED = 0xd0312d, WHITE = 0xf2efe9; yield;
  port.add(new THREE.BoxGeometry(240, 1.6, 6), 0x9a9a92, 270, 0.8, 0); yield;
  for (let x = 160; x < 380; x += rand(4.5, 6)) for (let i = 0, n = 1 + ((Math.random() * 3) | 0); i < n; i++) port.add(new THREE.BoxGeometry(4.2, 2.4, 3), pick([0xd9573f, 0x3f7fc0, 0xe8a23a, 0x4f9a6a, 0xc94f7c, 0x3fa3a8]), x, 2.8 + i * 2.4, rand(-1, 1)); yield;
  for (const x of [190, 250, 320]) { // gantri vinçler: iki ayak, kiriş, denize uzanan bumba
    for (const dx of [-3.5, 3.5]) port.add(new THREE.BoxGeometry(1, 24, 1), (f, y) => (Math.floor(y / 4) % 2 ? RED : WHITE), x + dx, 12, 0);
    port.add(new THREE.BoxGeometry(9, 1.4, 1.4), RED, x, 24, 0).add(new THREE.BoxGeometry(1.2, 1.2, 26), WHITE, x, 26, 6).add(new THREE.BoxGeometry(4, 3, 3), RED, x, 27, -2);
  } yield;
  add(yield* port.buildSteps(), mP, 0, 0, -388); yield;
  // Ayasofya: kıyıda alçak sette küçük Bizans kilisesi (haç planlı, ortada kasnaklı kubbe), batısında kare çan kulesi
  const ax = -130, az = -389; yield;
  add(new THREE.BoxGeometry(22, 2, 6), mP, ax, 1, az + 1, far, 0xcbbd9f); yield;
  add(new THREE.BoxGeometry(14, 7, 4), mP, ax, 5.5, az, far, ST); yield;
  add(new THREE.BoxGeometry(6, 9, 4.5), mP, ax, 6.5, az - 0.5, far, ST); yield;
  add(new THREE.CylinderGeometry(2.4, 2.4, 3, 12), mP, ax, 12, az, far, ST); yield;
  add(new THREE.SphereGeometry(2.45, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mP, ax, 13.5, az, far, TILE); yield;
  add(new THREE.ConeGeometry(8.5, 2.6, 4), mP, ax, 10.3, az, far, TILE).rotation.y = Math.PI / 4; yield;
  add(new THREE.BoxGeometry(3.2, 15, 3.2), mP, ax - 15, 7.5, az, far, ST); yield;
  add(new THREE.ConeGeometry(2.6, 3, 4), mP, ax - 15, 16.5, az, far, TILE).rotation.y = Math.PI / 4; yield;
  const glowTex = glow(); yield;
  farLights(160, -560, 560, 1, 26, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Kyoto (Tango kıyısı): ilkbahar sabahı. Arkada katman katman koyu yeşil, ormanlı dağlar; körfezin önünde ince uzun, çam ağaçlı kum dili
// (Amanohashidate); solda yamaçta beş katlı pagoda ve tapınak çatıları, kıyıda koyu kiremitli alçak ahşap evler ve sudaki kayık evleri; pembe kiraz öbekleri
const KY_FAC = [0x8a6a4a, 0x9a7a58, 0xd8cdb8, 0x7a5a3e, 0xc9bca4], KY_ROOF = [0x3c4048, 0x4a4e56, 0x34383e];
function* buildKyoto() {
  const mP = paint(); yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [34, 12, 10, 4], { far: 0x5f7f6a, near: 0x4f7a48 }, { facades: KY_FAC, roofs: KY_ROOF, roofP: 0.9 }); yield;
  // ormanlı dağlar: iki katman, yuvarlak sırtlar
  for (const [z, base, amp, col, step] of [[-492, 70, 26, 0x6a8a76, 30], [-466, 44, 18, 0x4a7a4a, 22]]) {
    const pts = []; for (let x = -720, y = base; x <= 720; x += rand(step * 0.6, step)) { y = Math.max(base - amp, Math.min(base + amp, y + rand(-10, 10) + (base - y) * 0.2)); pts.push([x, y]); }
    const sh = new THREE.Shape(); sh.moveTo(-720, -5); for (const [x, y] of pts) sh.lineTo(x, y); sh.lineTo(720, -5);
    add(new THREE.ShapeGeometry(sh, 2), mP, 0, 0, z, far, col); yield;
  }
  farHaze(-480, 40, 0.7); farHaze(-450, 16); yield;
  // kıyı kasabası: alçak ahşap evler, koyu kiremit
  add(new THREE.BoxGeometry(1300, 2, 3), mP, 0, 0.4, -386, far, 0x8a8a7a); yield;
  yield* farTown(mP, -394, 3, 8, 1, -600, 600, far, 0.25, { facades: KY_FAC, roofs: KY_ROOF, roofP: 0.95 }); yield;
  // beş katlı pagoda (solda, yamaçta) ve tapınak çatıları
  const px = -180, pz = -420, pk = new Kit(); yield;
  pk.add(new THREE.BoxGeometry(14, 4, 14), 0x8a8478, 0, 2, 0);
  for (let i = 0; i < 5; i++) { const w = 11 - i * 1.4, y = 4 + i * 8; pk.add(new THREE.BoxGeometry(w * 0.6, 6, w * 0.6), 0x8a3a2a, 0, y + 3, 0).add(new THREE.ConeGeometry(w * 0.85, 2.6, 4), 0x3a3e46, 0, y + 7, 0, 0, Math.PI / 4); }
  pk.add(new THREE.CylinderGeometry(0.4, 0.6, 10, 6), 0xc9a14a, 0, 49, 0); yield;
  for (const [x, w] of [[-150, 30], [-215, 22], [-120, 18]]) pk.add(new THREE.BoxGeometry(w, 7, 12), 0x9a7a58, x - px, 3.5, 6).add(new THREE.ConeGeometry(w * 0.78, 6, 4), 0x3a3e46, x - px, 10, 6, 0, Math.PI / 4, 0, 1, 1, 0.55); yield;
  add(yield* pk.buildSteps(), mP, px, 8, pz); yield;
  // Amanohashidate: körfezi boydan boya geçen ince kum dili, üstünde sık çamlar
  const ak = new Kit(); yield;
  ak.add(new THREE.BoxGeometry(520, 1.2, 6), 0xe6d8b0, 60, 0.3, 0);
  for (let x = -195; x < 315; x += rand(3, 6)) { const h = rand(4, 7.5); ak.add(new THREE.CylinderGeometry(0.25, 0.35, h * 0.5, 4), 0x5a4030, x, h * 0.25, rand(-1.5, 1.5)).add(new THREE.ConeGeometry(rand(1.8, 2.8), h * 0.7, 5), pick([0x2f5a34, 0x3a6a3a, 0x284e2e]), x, h * 0.6, rand(-1.5, 1.5), 0, 0, 0, 1, 0.6, 1); } yield;
  add(yield* ak.buildSteps(), mP, 0, 0, -372); yield;
  // kiraz öbekleri kıyıda
  const ck = new Kit(); yield;
  for (let x = -600; x < 600; x += rand(30, 70)) for (let i = 0; i < 3; i++) ck.add(new THREE.IcosahedronGeometry(rand(3, 5), 0), pick([0xf7b8cc, 0xffc8d8, 0xf0a8c0]), x + rand(-6, 6), rand(4, 8), rand(-2, 2), 0, 0, 0, 1, 0.7, 1); yield;
  add(yield* ck.buildSteps(), mP, 0, 0, -389); yield;
  const glowTex = glow(); yield;
  farLights(90, -600, 600, 2, 14, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Ishikari Körfezi kış ikindisi: berrak soğuk gök, arkada karlı dağ sırası (tepeleri beyaz), solda yamaçta beyaz şerit gibi kayak atlama rampası,
// ortada beyaz-gri kent ve kırmızı kafes TV kulesi (gözlem katı, saat kutusu), kıyıda Otaru'nun tuğla depoları; damlar karlı, az pencere ışığı
const SP_FAC = [0xd8dce2, 0xc4ccd6, 0xe8eaee, 0xa8b2c0, 0xb8a89a], SP_ROOF = [0xf2f6fa, 0x6a7280];
function* buildSapporo() {
  const mP = paint(), WH = 0xf4f8fc, RD = 0xd8452e; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [24, 8, 6, 3], { far: 0x9aa8c0, near: 0x7a8a98 }, { facades: SP_FAC, roofs: SP_ROOF, roofP: 0.6 }); yield;
  // karlı dağ sırası: koyu mavi-gri gövde, tepelerde düzensiz kar örtüsü
  const mt = new THREE.Shape(), peaks = [[-720, 20], [-560, 70], [-430, 40], [-300, 96], [-160, 58], [-40, 84], [90, 50], [230, 102], [380, 60], [520, 88], [720, 30]];
  mt.moveTo(-720, -5); for (const [x, y] of peaks) mt.lineTo(x, y); mt.lineTo(720, -5); yield;
  add(new THREE.ShapeGeometry(mt), mP, 0, 0, -500, far, 0x7c8aa6); yield;
  for (const [x, y] of peaks) if (y > 50) { const c = new THREE.Shape(), w = y * 0.42, d = y * 0.32; c.moveTo(x - w, y - d); c.lineTo(x, y); c.lineTo(x + w, y - d); for (let i = 5; i > 0; i--) c.lineTo(x - w + (2 * w * i) / 6, y - d + (i % 2 ? 4 : -3)); add(new THREE.ShapeGeometry(c), mP, 0, 0, -499, far, 0xf2f6fc); yield; }
  farHaze(-480, 40, 0.7); farHaze(-450, 18); yield;
  // Okurayama: solda ormanlı tepe, yamaçta beyaz rampa şeridi ve kule
  const ok = new THREE.Shape(); ok.moveTo(-420, -5); ok.quadraticCurveTo(-330, 70, -250, 62); ok.quadraticCurveTo(-200, 56, -150, -5); yield;
  add(new THREE.ShapeGeometry(ok), mP, 0, 0, -429, far, 0x5a6e70); yield;
  add(new THREE.BoxGeometry(9, 70, 1), mP, -262, 30, -428, far, WH).rotation.z = 0.95; yield;
  add(new THREE.BoxGeometry(5, 10, 4), mP, -232, 60, -428, far, 0x8a94a4); yield;
  yield* farTown(mP, -404, 14, 40, 0, -160, 300, far, 0.08, { facades: SP_FAC, roofs: SP_ROOF, roofP: 0.3 }); yield;
  yield* farTown(mP, -398, 6, 20, 0, -600, 600, far, 0.06, { facades: SP_FAC, roofs: SP_ROOF, roofP: 0.6 }); yield;
  farHaze(-394, 12, 0.6); yield;
  yield* farTown(mP, -388, 3, 9, 0, -600, 600, far, 0.1, { facades: SP_FAC, roofs: SP_ROOF, roofP: 0.8 }); yield;
  add(new THREE.BoxGeometry(1300, 2, 3), mP, 0, 0.4, -383, far, 0xe6ecf2); yield; // karlı kıyı
  // TV kulesi: dört ayaklı kırmızı kafes, ortada gözlem katı ve saat kutusu, tepede anten
  const tx = 60, tz = -402; yield;
  add(new THREE.CylinderGeometry(2, 9, 44, 4), mP, tx, 22, tz, far, RD).rotation.y = Math.PI / 4; yield;
  add(new THREE.BoxGeometry(7, 4, 7), mP, tx, 30, tz, far, 0xe8e4dc); yield;
  add(new THREE.BoxGeometry(5, 4.4, 0.6), mP, tx, 24, tz + 3.4, far, 0xf8f4e8); yield;
  add(new THREE.CylinderGeometry(0.4, 0.8, 18, 6), mP, tx, 53, tz, far, (x, y) => (Math.floor((y + 9) / 3) % 2 ? WH : RD)); yield;
  // Otaru depoları: kıyıda alçak tuğla sıra, karlı damlar
  const wk = new Kit(); yield;
  for (let i = 0; i < 9; i++) { const x = 180 + i * 16; wk.add(new THREE.BoxGeometry(14, 8, 10), i % 3 ? 0x8a4a34 : 0x9a5a3e, x, 4, 0).add(new THREE.ConeGeometry(10, 4, 4), 0xf2f6fa, x, 10, 0, 0, Math.PI / 4, 0, 1, 1, 0.72); }
  add(yield* wk.buildSteps(), mP, 0, 0, -386); yield;
  const glowTex = glow(); yield;
  farLights(110, -600, 600, 2, 30, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Venedik lagünü: altın ikindi. Arkada soluk karlı Alpler, önde alçak pastel kent (kiremit damlar), aralarda ince çan kuleleri;
// ortada kubbeli büyük kilise (Salute gibi, beyaz kubbe ve fener), solda beş kubbeli bazilika ve kırmızı çan kulesi; kıyıda gondol direkleri
const VE_FAC = [0xe8a87c, 0xd9785a, 0xf2d49a, 0xe6c0a8, 0xc8664e, 0xf0e2c8, 0xd8a0a0], VE_ROOF = [0xb5543a, 0xa8452e];
function* buildVenedik() {
  const mP = paint(), WH = 0xf1eadb, BR = 0xb05a40, GR = 0x6a9a8a; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [24, 8, 6, 3], { far: 0xb4a8b8, near: 0x9a9a8a }, { facades: VE_FAC, roofs: VE_ROOF, roofP: 0.9 }); yield;
  // uzakta soluk karlı Alpler
  const al = new THREE.Shape(), peaks = [[-720, 18], [-600, 52], [-480, 34], [-360, 64], [-220, 40], [-80, 58], [60, 36], [200, 66], [340, 44], [480, 60], [620, 30], [720, 20]];
  al.moveTo(-720, -5); for (const [x, y] of peaks) al.lineTo(x, y); al.lineTo(720, -5); yield;
  add(new THREE.ShapeGeometry(al), mP, 0, 0, -520, far, 0xb4b0c4); yield;
  for (const [x, y] of peaks) if (y > 40) { const c = new THREE.Shape(), w = y * 0.4, d = y * 0.28; c.moveTo(x - w, y - d); c.lineTo(x, y); c.lineTo(x + w, y - d); c.lineTo(x - w, y - d); add(new THREE.ShapeGeometry(c), mP, 0, 0, -519, far, 0xf4f2f6); }
  yield;
  farHaze(-490, 40, 0.75); farHaze(-450, 18); yield;
  yield* farTown(mP, -404, 8, 18, 0, -600, 600, far, 0.06, { facades: VE_FAC, roofs: VE_ROOF, roofP: 0.95 }); yield;
  farHaze(-396, 10, 0.5); yield;
  yield* farTown(mP, -390, 5, 12, 0, -600, 600, far, 0.1, { facades: VE_FAC, roofs: VE_ROOF, roofP: 0.95 }); yield;
  add(new THREE.BoxGeometry(1300, 2, 3), mP, 0, 0.4, -385, far, 0xcfc4ae); yield; // taş rıhtım
  // ince çan kuleleri kentin içinde
  for (const [x, h] of [[-420, 34], [-250, 30], [150, 28], [300, 36], [470, 26]]) {
    add(new THREE.BoxGeometry(5, h, 5), mP, x, h / 2, -398, far, BR); add(new THREE.BoxGeometry(5.6, 4, 5.6), mP, x, h + 2, -398, far, WH);
    add(new THREE.ConeGeometry(3.8, 7, 4), mP, x, h + 7.5, -398, far, GR).rotation.y = Math.PI / 4;
  }
  yield;
  // kubbeli büyük kilise (ortada, suya yakın): sekizgen beyaz gövde, büyük kubbe, fener, yanında küçük kubbe ve iki çan kulesi
  const cx = 40, cz = -394; yield;
  add(new THREE.CylinderGeometry(20, 22, 24, 8), mP, cx, 12, cz, far, WH); yield;
  add(new THREE.SphereGeometry(17, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mP, cx, 24, cz, far, 0xd8d4cc); yield;
  add(new THREE.CylinderGeometry(3, 3.4, 7, 8), mP, cx, 44, cz, far, WH); add(new THREE.ConeGeometry(3, 5, 8), mP, cx, 50, cz, far, 0xd8d4cc); yield;
  add(new THREE.SphereGeometry(9, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mP, cx + 30, 16, cz - 6, far, 0xd8d4cc); add(new THREE.CylinderGeometry(11, 11, 16, 8), mP, cx + 30, 8, cz - 6, far, WH); yield;
  for (const s of [-1, 1]) { add(new THREE.BoxGeometry(4, 36, 4), mP, cx + 30 + s * 14, 18, cz - 10, far, WH); add(new THREE.ConeGeometry(3, 6, 8), mP, cx + 30 + s * 14, 39, cz - 10, far, 0xd8d4cc); }
  yield;
  // bazilika (solda): beş yeşil-gri kubbe, önde kemerli cephe; yanında yüksek kırmızı çan kulesi
  const bx = -170, bz = -396; yield;
  add(new THREE.BoxGeometry(56, 22, 20), mP, bx, 11, bz, far, 0xe8dcc4); yield;
  for (const [dx, dz, r] of [[0, 0, 9], [-18, 0, 7], [18, 0, 7], [0, -9, 7], [0, 9, 6]]) { add(new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mP, bx + dx, 22, bz + dz, far, 0x9aaa9e); add(new THREE.SphereGeometry(r * 0.2, 6, 4), mP, bx + dx, 22 + r, bz + dz, far, 0xe8c04a); }
  yield;
  add(new THREE.BoxGeometry(9, 62, 9), mP, bx - 46, 31, bz + 6, far, BR); add(new THREE.BoxGeometry(10, 8, 10), mP, bx - 46, 66, bz + 6, far, WH); yield;
  add(new THREE.ConeGeometry(7, 16, 4), mP, bx - 46, 78, bz + 6, far, GR).rotation.y = Math.PI / 4; yield;
  // kıyıda çizgili gondol direkleri
  const pk = new Kit(); yield;
  for (let x = -560; x <= 560; x += 22 + ((x * 7) % 9)) pk.add(new THREE.BoxGeometry(1.2, 9, 1.2), (x / 22) % 2 ? 0x2a4aa8 : 0xc8352e, x, 4, 0);
  add(yield* pk.buildSteps(), mP, 0, 0, -382); yield;
  const glowTex = glow(); yield;
  farLights(70, -600, 600, 2, 16, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Roma: tozlu sıcak ikindi. Kuru okra tepeler (yedi tepe), önde kumsal ve fıstık çamları; ortada büyük oval arena (bir yanı yıkık, üç kat kemer),
// solda sütunlu tapınak ve zafer takı, sağda Pantheon kubbesi; uzakta tepelerden inen su kemeri. Kar yok, çan kulesi yok
const RO_FAC = [0xd8a868, 0xc8905a, 0xe0b880, 0xb8784a, 0xe8c898, 0xc89868], RO_ROOF = [0xb8603a, 0xa8583a];
function* buildRoma() {
  const mP = paint(), PN = 0x4a6a32, TR = 0xe0d0ac, MB = 0xf0e8d8; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [16, 7, 4, 3], { far: 0xc0a070, near: 0xa8884a }, { facades: RO_FAC, roofs: RO_ROOF, roofP: 0.5 }); yield;
  // su kemeri: uzakta tepelerden kente iner
  const aq = new Kit(); yield;
  for (let x = 180; x < 560; x += 9) { const h = 22 + (x - 180) * 0.05; aq.add(new THREE.BoxGeometry(2.4, h, 3), 0xb8784a, x, h / 2, 0).add(new THREE.BoxGeometry(9.2, 3, 3), 0xb8784a, x + 4.5, h + 1.5, 0); }
  add(yield* aq.buildSteps(), mP, 0, 0, -470, far, 0xb8784a); yield;
  farHaze(-480, 30, 0.6); farHaze(-450, 16); yield;
  yield* farTown(mP, -404, 4, 14, 0, -520, 520, far, 0.12, { facades: RO_FAC, roofs: RO_ROOF, roofP: 0.5 }); yield;
  // Pantheon: sütunlu giriş, silindir gövde, basık kubbe
  const px = 170, pz = -425; yield;
  add(new THREE.CylinderGeometry(22, 22, 22, 24), mP, px, 11, pz, far, 0xd8c8a0); add(new THREE.SphereGeometry(22, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), mP, px, 22, pz, far, 0xb8b0a0).scale.y = 0.55; yield;
  for (let i = 0; i < 8; i++) add(new THREE.CylinderGeometry(1.2, 1.3, 16, 8), mP, px - 14 + i * 4, 8, pz + 26, far, MB);
  add(new THREE.BoxGeometry(34, 3, 6), mP, px, 17.5, pz + 26, far, TR); add(new THREE.ConeGeometry(19, 7, 3, 1, false, Math.PI / 2), mP, px, 22, pz + 26, far, TR).scale.z = 0.2; yield;
  // büyük oval arena: üç kat kemerli dış duvar, sağ ucu yıkık ve alçak
  const ax = -40, az = -420; yield;
  for (let i = 0; i < 34; i++) {
    const a = Math.PI * (0.02 + (i / 33) * 0.96), x = ax + Math.cos(a) * 70, zz = az - Math.sin(a) * 16 + (i % 2) * 2.2, h = i < 9 ? 34 - (9 - i) * 2.4 : 48;
    add(new THREE.BoxGeometry(13.5, h, 5), mP, x, h / 2, zz, far, i % 2 ? 0xd8c8a0 : 0xe0d0ac);
    for (const y of [9, 22, 35]) if (y < h - 5) add(new THREE.BoxGeometry(5, 8, 0.6), mP, x, y, zz + 2.6, far, 0x7a6a50);
    if (i % 3 === 0) yield;
  }
  // solda sütunlu tapınak ve zafer takı
  const tx = -230, tz = -410; yield;
  add(new THREE.BoxGeometry(56, 6, 22), mP, tx, 3, tz, far, TR);
  for (let i = 0; i < 8; i++) { const h = i === 6 ? 14 : 26; add(new THREE.CylinderGeometry(1.8, 2, h, 10), mP, tx - 24 + i * 7, 6 + h / 2, tz + 8, far, MB); }
  add(new THREE.BoxGeometry(40, 4, 6), mP, tx - 6, 34, tz + 8, far, MB); add(new THREE.ConeGeometry(22, 9, 3, 1, false, Math.PI / 2), mP, tx - 6, 40, tz + 8, far, TR).scale.z = 0.2; yield;
  const kx = -340; add(new THREE.BoxGeometry(34, 30, 9), mP, kx, 15, -400, far, TR); add(new THREE.BoxGeometry(12, 20, 9.6), mP, kx, 10, -400, far, 0x6a5a48); add(new THREE.BoxGeometry(37, 5, 10), mP, kx, 32.5, -400, far, 0xd8c8a0); yield;
  farHaze(-396, 10, 0.5); yield;
  add(new THREE.BoxGeometry(1300, 1.6, 6), mP, 0, 0.3, -384, far, 0xe8d0a0); yield; // kumsal
  const pk = new Kit(); yield;
  for (let x = -560; x <= 560; x += 34 + ((x * 7) % 19)) { if (Math.abs(x + 40) < 90) continue; pk.add(new THREE.CylinderGeometry(0.8, 1.2, 14, 5), 0x6a4a30, x, 7, 0).add(new THREE.SphereGeometry(9, 8, 5), PN, x, 15, 0, 0, 0, 0, 1.3, 0.4, 1.1); }
  add(yield* pk.buildSteps(), mP, 0, 0, -383); yield;
  const glowTex = glow(); yield;
  farLights(40, -600, 600, 2, 20, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Napoli Körfezi: parlak öğleden sonra. Ortada iki tepeli Vezüv (koyu gövde, tepede ince duman), eteğinde okra ve pembe evlerle dolu kent,
// solda deniz kıyısında taş kale, kıyı boyunca fıstık çamları; uzakta sağda Capri'nin dik kayalıkları
const NA_FAC = [0xe0a050, 0xd88a4a, 0xe8c070, 0xc8704a, 0xf0d098, 0xe8b0a0], NA_ROOF = [0xe8e0d0, 0xb5543a];
function* buildNapoli() {
  const mP = paint(), PN = 0x3a6a32; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [24, 8, 6, 3], { far: 0x8a9aa8, near: 0x7a8a6a }, { facades: NA_FAC, roofs: NA_ROOF, roofP: 0.3 }); yield;
  // Vezüv: geniş koni, iki tepe (eski krater sırtı solda), tepede duman
  const ve = new THREE.Shape(); ve.moveTo(-420, -5); ve.lineTo(-150, 60); ve.lineTo(-110, 82); ve.lineTo(-70, 70); ve.lineTo(-40, 96); ve.lineTo(10, 100); ve.lineTo(40, 92); ve.lineTo(300, -5); yield;
  add(new THREE.ShapeGeometry(ve), mP, 0, 0, -500, far, 0x6a6070); yield;
  for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(14 + i * 5, 10, 6), mP, -10 + i * 14, 112 + i * 14, -502, far, i < 2 ? 0xd8d0cc : 0xe8e4e0).scale.set(1.6, 0.6, 0.3);
  yield;
  farHaze(-480, 40, 0.6); farHaze(-450, 18); yield;
  yield* farTown(mP, -404, 8, 26, 0, -500, 500, far, 0.05, { facades: NA_FAC, roofs: NA_ROOF, roofP: 0.25 }); yield;
  farHaze(-396, 10, 0.5); yield;
  yield* farTown(mP, -390, 4, 14, 0, -600, 600, far, 0.08, { facades: NA_FAC, roofs: NA_ROOF, roofP: 0.35 }); yield;
  add(new THREE.BoxGeometry(1300, 2, 3), mP, 0, 0.4, -385, far, 0xb8ae9c); yield;
  // kıyıda taş kale (adacık üstünde): kalın duvarlar, yuvarlak burç
  const kx = -300, kz = -388; yield;
  add(new THREE.BoxGeometry(60, 18, 16), mP, kx, 9, kz, far, 0xc8b898); add(new THREE.CylinderGeometry(12, 13, 24, 12), mP, kx - 30, 12, kz, far, 0xb8a888); yield;
  for (let i = 0; i < 8; i++) add(new THREE.BoxGeometry(3, 3, 3), mP, kx - 26 + i * 7, 19.5, kz + 6, far, 0xc8b898);
  yield;
  // Capri: sağda uzakta dik kayalık ada
  const ca = new THREE.Shape(); ca.moveTo(380, -5); ca.lineTo(400, 44); ca.lineTo(440, 52); ca.lineTo(470, 30); ca.lineTo(500, 48); ca.lineTo(540, -5); yield;
  add(new THREE.ShapeGeometry(ca), mP, 0, 0, -466, far, 0x7a8a7a); yield;
  // kıyı boyunca fıstık çamları
  const pk = new Kit(); yield;
  for (let x = -560; x <= 560; x += 34 + ((x * 13) % 17)) { if (Math.abs(x + 300) < 50) continue; pk.add(new THREE.CylinderGeometry(0.8, 1.2, 14, 5), 0x6a4a30, x, 7, 0).add(new THREE.SphereGeometry(9, 8, 5), PN, x, 15, 0, 0, 0, 0, 1.3, 0.4, 1.1); }
  add(yield* pk.buildSteps(), mP, 0, 0, -383); yield;
  const glowTex = glow(); yield;
  farLights(60, -600, 600, 2, 20, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Cinque Terre: denize dik inen yeşil yamaçlar, aralarındaki koylarda kayaya tırmanan rengârenk köyler, yamaçta taş teraslar, kıyıdan geçen tren yolu kemerleri, sağda burunda fener
const CT_FAC = [0xf0785a, 0xf8c24a, 0xf29ab0, 0x5ab8b0, 0xf4a05a, 0xb08ad0, 0xf6e0a8, 0xe85a5a], CT_ROOF = [0xc8683e, 0xa85a3a];
function* buildCinqueterre() {
  const mP = paint(); yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [40, 18, 4, 2], { far: 0x8aa0b0, near: 0x5a8a5a }, { facades: CT_FAC, roofs: CT_ROOF, roofP: 0.6 }); yield;
  farHaze(-480, 40, 0.5); yield;
  // dik burunlar: yeşil sırt, altta kahverengi kaya yüzü; aralardaki koylarda köy
  const cap = (x, w, h, z, c) => { const s = new THREE.Shape(); s.moveTo(x - w, -5); s.lineTo(x - w * 0.8, h * 0.45); s.lineTo(x - w * 0.45, h * 0.8); s.lineTo(x - w * 0.1, h); s.lineTo(x + w * 0.3, h * 0.86); s.lineTo(x + w * 0.62, h * 0.5); s.lineTo(x + w * 0.9, h * 0.22); s.lineTo(x + w, -5); add(new THREE.ShapeGeometry(s), mP, 0, 0, z, far, c); };
  for (const [x, w, h, z, c] of [[-470, 170, 92, -471, 0x5a8a4a], [-210, 150, 76, -466, 0x6a9a52], [40, 170, 104, -474, 0x548246], [290, 150, 82, -468, 0x639450], [520, 160, 96, -472, 0x5a8a4a]]) { cap(x, w, h, z, c); cap(x + 4, w * 0.98, h * 0.2, z + 6.5, 0x9a8468); yield; }
  // taş duvarlı teraslar (bağ ve zeytin)
  const tk = new Kit(); yield;
  for (const [x, w, h] of [[-210, 150, 76], [40, 170, 104], [290, 150, 82]]) for (let i = 0; i < 6; i++) tk.add(new THREE.BoxGeometry(w * (0.95 - i * 0.12), 1, 2), 0xb8ac84, x + 4, h * (0.24 + i * 0.09), -462);
  add(yield* tk.buildSteps(), mP, 0, 0, 0); yield;
  farHaze(-458, 14, 0.4); yield;
  // köyler: kayanın üstünde basamak basamak renkli evler, birinde çan kulesi
  for (const [vx, n, seed] of [[-350, 8, 1], [-80, 11, 2], [165, 9, 3], [410, 8, 4]]) {
    const k = new Kit(); let r = seed * 7; const rnd = () => { r = (r * 16807 + 11) % 2147483647; return (r % 1000) / 1000; };
    k.add(new THREE.BoxGeometry(n * 8 + 10, 9, 11), 0x8a7460, vx, 3, -400); yield;
    for (let j = 0; j < 4; j++) for (let i = 0; i < n - j * 2; i++) {
      const w = 7 + rnd() * 1.6, h = 13 + rnd() * 7, x = vx + (i - (n - j * 2 - 1) / 2) * 8 + (j % 2) * 2, y = 6 + j * 10, c = CT_FAC[Math.floor(rnd() * 8)], z = -396 - j * 4;
      k.add(new THREE.BoxGeometry(w, h, 4), c, x, y + h / 2, z).add(new THREE.BoxGeometry(w + 0.8, 1, 4.4), CT_ROOF[i % 2], x, y + h + 0.4, z);
      for (const q of [-1.8, 1.8]) for (let u = 4; u < h - 2; u += 5) k.add(new THREE.BoxGeometry(1.3, 2.1, 0.3), 0x4a5a62, x + q, y + u, z + 2.1);
    }
    k.add(new THREE.BoxGeometry(6, 34, 5), 0xf2e4c4, vx + 12, 46, -412).add(new THREE.ConeGeometry(5, 9, 4), 0xc8683e, vx + 12, 67, -412, 0, Math.PI / 4); yield;
    add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  }
  // kıyı boyunca tren yolu kemerleri
  const rk = new Kit(); yield;
  for (const [x0, x1] of [[-280, -140], [-20, 110], [225, 350]]) { rk.add(new THREE.BoxGeometry(x1 - x0, 2.4, 4), 0xc8b494, (x0 + x1) / 2, 12, -398); for (let x = x0 + 5; x < x1; x += 13) rk.add(new THREE.BoxGeometry(3, 12, 4), 0xb8a484, x, 5, -398); }
  rk.add(new THREE.CylinderGeometry(3, 4, 30, 10), 0xf4f0e8, 560, 30, -392).add(new THREE.CylinderGeometry(3.1, 3.4, 7, 10), 0xd8352a, 560, 30, -392).add(new THREE.ConeGeometry(3.6, 5, 10), 0xd8352a, 560, 48, -392).add(new THREE.DodecahedronGeometry(22, 0), 0x8a7460, 560, 4, -394, 0, 0, 0, 1.6, 0.6, 0.6);
  add(yield* rk.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(50, -400, 460, 8, 40, -390, glowTex); yield;
  farShipsBuild(mP); yield;
}

// İskenderiye: kıyı boyunca kavisli, krem cepheli kordon; ortada antik fener (üç kademe, tepesinde ateş), solda burunda Kayıtbay kalesi, sağda kütüphanenin eğik cam diski ve kırmızı-krem Montaza sarayı
const ALX_FAC = [0xf0e0bc, 0xe6d0a0, 0xf6ecd4, 0xd8bc8c, 0xf2d8b0, 0xe0c8b0], ALX_ROOF = [0xb89a70, 0x9a7a54];
function* buildIskenderiye() {
  const mP = paint(), LI = 0xf4e6c4, LD = 0xd2b684, DK = 0x5a4a3a; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [14, 6, 5, 3], { far: 0xd8c498, near: 0xc8b080 }, { facades: ALX_FAC, roofs: ALX_ROOF, roofP: 0.15 }); yield;
  farHaze(-480, 34, 0.5); yield;
  // kordon: yan yana balkonlu yapılar, kimi yerde kubbe
  for (const [x0, x1, seed] of [[-330, -120, 5], [90, 330, 9]]) {
    const k = new Kit(); let r = seed * 13; const rnd = () => { r = (r * 16807 + 11) % 2147483647; return (r % 1000) / 1000; };
    k.add(new THREE.BoxGeometry(x1 - x0 + 14, 7, 12), 0xc8b088, (x0 + x1) / 2, 2, -398); yield;
    for (let x = x0; x < x1; x += 13) {
      const w = 11 + rnd() * 1.6, h = 26 + rnd() * 24, c = ALX_FAC[Math.floor(rnd() * 6)], X = x + 6;
      k.add(new THREE.BoxGeometry(w, h, 6), c, X, 5 + h / 2, -402).add(new THREE.BoxGeometry(w + 1, 1.4, 6.6), ALX_ROOF[x & 1], X, 5.6 + h, -402);
      for (let u = 5; u < h - 3; u += 6) for (const q of [-3.2, 0, 3.2]) k.add(new THREE.BoxGeometry(1.7, 3, 0.3), 0x4a6a74, X + q, 5 + u, -398.8);
      if (rnd() < 0.22) k.add(new THREE.SphereGeometry(4.4, 10, 6), 0xe0c88c, X, 7 + h, -402, 0, 0, 0, 1, 1.15, 1);
      yield;
    }
    add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  }
  // antik fener: kare, sekizgen, yuvarlak kademeler; tepede ateş
  const f = new Kit(); yield;
  f.add(new THREE.BoxGeometry(62, 12, 20), LD, -18, 5, -412).add(new THREE.BoxGeometry(34, 66, 16), LI, -18, 44, -412).add(new THREE.BoxGeometry(38, 3, 18), LD, -18, 78, -412)
    .add(new THREE.CylinderGeometry(11, 12.5, 36, 8), LI, -18, 97, -412).add(new THREE.CylinderGeometry(13.5, 13.5, 2.6, 8), LD, -18, 116, -412)
    .add(new THREE.CylinderGeometry(6.6, 7.4, 18, 12), LI, -18, 126, -412).add(new THREE.CylinderGeometry(8, 8, 1.8, 12), LD, -18, 136, -412)
    .add(new THREE.SphereGeometry(4.4, 8, 6), 0xffa83a, -18, 141, -411).add(new THREE.ConeGeometry(8, 8, 12), 0xe0b048, -18, 150, -412); yield;
  for (let i = 0; i < 4; i++) f.add(new THREE.CylinderGeometry(0.7, 0.7, 9, 5), LD, -24 + i * 4, 141, -407);
  for (let y = 20; y < 74; y += 11) for (const q of [-9, 0, 9]) f.add(new THREE.BoxGeometry(2.6, 5.4, 0.4), DK, -18 + q, y, -403.8);
  for (let y = 86; y < 112; y += 10) for (const q of [-4, 4]) f.add(new THREE.BoxGeometry(2, 4.4, 0.4), DK, -18 + q, y, -399.8);
  add(yield* f.buildSteps(), mP, 0, 0, 0); yield;
  // solda burun: köşeleri kuleli kale
  const c = new Kit(); yield;
  c.add(new THREE.DodecahedronGeometry(40, 0), 0x9a8464, -430, -6, -396, 0, 0.3, 0, 2, 0.5, 0.5).add(new THREE.BoxGeometry(92, 20, 14), LD, -430, 22, -394).add(new THREE.BoxGeometry(44, 38, 14), LI, -430, 44, -400);
  for (const x of [-476, -384]) c.add(new THREE.CylinderGeometry(8, 9, 28, 12), LI, x, 26, -393).add(new THREE.CylinderGeometry(9, 8, 3, 12), LD, x, 41, -393);
  for (const x of [-453, -407]) c.add(new THREE.CylinderGeometry(6, 6.6, 44, 12), LI, x, 46, -396).add(new THREE.CylinderGeometry(7, 6, 3, 12), LD, x, 69, -396);
  for (let x = -448; x <= -412; x += 6) c.add(new THREE.BoxGeometry(3, 4, 3), LI, x, 65, -396);
  for (const q of [-12, 0, 12]) c.add(new THREE.BoxGeometry(4, 9, 0.4), DK, -430 + q, 46, -392.8);
  add(yield* c.buildSteps(), mP, 0, 0, 0); yield;
  // sağda kütüphanenin diski ve saray
  const m = new Kit(); yield;
  m.add(new THREE.CylinderGeometry(34, 34, 10, 30), 0xb8bcb4, 388, 12, -400, 0.5, 0, 0.12).add(new THREE.CylinderGeometry(31, 31, 10.6, 30), 0x7ab4cc, 388, 13, -399, 0.5, 0, 0.12); yield;
  for (let i = -4; i <= 4; i++) m.add(new THREE.BoxGeometry(1, 11, 56), 0xe8eef0, 388 + i * 6.6, 13.4, -398.6, 0.5, 0, 0.12);
  m.add(new THREE.BoxGeometry(80, 26, 10), 0xf2dcc0, 500, 17, -398).add(new THREE.BoxGeometry(12, 66, 10), 0xd87a5a, 524, 38, -398).add(new THREE.BoxGeometry(15, 4, 12), 0xf6ecd4, 524, 72, -398).add(new THREE.BoxGeometry(8, 14, 8), 0xd87a5a, 524, 80, -398).add(new THREE.ConeGeometry(7, 10, 4), 0xb8543a, 524, 92, -398, 0, Math.PI / 4);
  for (let x = 466; x < 538; x += 9) m.add(new THREE.BoxGeometry(9, 2, 10.4), x % 2 ? 0xd87a5a : 0xf2dcc0, x, 31, -398).add(new THREE.BoxGeometry(3.4, 9, 0.4), 0x7a5a4a, x, 16, -392.8);
  for (const x of [-250, -70, 60, 350, 446, 560]) { m.add(new THREE.CylinderGeometry(0.8, 1.3, 20, 5), 0x8a6a45, x, 16, -388); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; m.add(new THREE.BoxGeometry(11, 1, 2.6), 0x3f8a42, x + Math.cos(a) * 4.6, 25.4, -388 + Math.sin(a) * 4.6, 0, -a, -0.4); } } // hurmalar
  add(yield* m.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(60, -400, 540, 8, 40, -390, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Kahire: Nil üstünde gün batımına yakın altın ışık. Arkada üç dev piramit, önünde kubbeli ve kuleli eski kent, sağda lotus gövdeli ince kule, solda kıyı gökdelenleri, kıyı boyunca hurmalar
const KAH_FAC = [0xd8b07a, 0xc89a64, 0xe6c894, 0xb88a58, 0xdcb888, 0xeed8ac], KAH_ROOF = [0xa87c4c, 0x8a6238];
function* buildKahire() {
  const mP = paint(), S = 0xd8a860, S2 = 0xb8843e, DK = 0x5a4030; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [10, 5, 4, 3], { far: 0xd8b078, near: 0xc89c60 }, { facades: KAH_FAC, roofs: KAH_ROOF, roofP: 0.1 }); yield;
  // piramitler: ışık alan ve gölgede kalan iki yüz, belli belirsiz taş sıraları
  const tri = (x0, x1, x2, h, z, c) => { const p = new THREE.Shape(); p.moveTo(x0, 0); p.lineTo(x1, h); p.lineTo(x2, 0); add(new THREE.ShapeGeometry(p), mP, 0, 0, z, far, c); };
  for (const [x, w, h, z, cap] of [[-150, 120, 150, -474, 0], [60, 138, 168, -478, 1], [232, 84, 100, -470, 0]]) {
    tri(x - w, x, x + w * 0.42, h, z, S); tri(x + w * 0.42, x, x + w, h, z + 0.3, S2); yield;
    const k = new Kit(); for (let i = 1; i < 9; i++) { const u = i / 9, a = x - w * (1 - u), b = x + w * (1 - u); k.add(new THREE.BoxGeometry(b - a, 0.9, 0.5), 0xc08e4c, (a + b) / 2, h * u, z + 0.8); }
    if (cap) k.add(new THREE.ConeGeometry(w * 0.16, h * 0.16, 4), 0xf2e2bc, x, h * 0.93, z + 1, 0, Math.PI / 4, 0, 1, 1, 0.1);
    add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  }
  farHaze(-462, 40, 0.5); yield;
  // eski kent: düz damlı evler, kubbeler, ince kuleler
  for (const [x0, x1, seed] of [[-330, -90, 4], [-80, 130, 7], [150, 330, 11]]) {
    const k = new Kit(); let r = seed * 17; const rnd = () => { r = (r * 16807 + 11) % 2147483647; return (r % 1000) / 1000; };
    k.add(new THREE.BoxGeometry(x1 - x0 + 12, 7, 12), 0xb08a58, (x0 + x1) / 2, 2, -400); yield;
    for (let x = x0; x < x1; x += 11) {
      const w = 10 + rnd() * 2, h = 12 + rnd() * 18, X = x + 5, c = KAH_FAC[Math.floor(rnd() * 6)], q = rnd();
      k.add(new THREE.BoxGeometry(w, h, 6), c, X, 5 + h / 2, -403).add(new THREE.BoxGeometry(w + 0.6, 1, 6.4), KAH_ROOF[x & 1], X, 5.4 + h, -403);
      for (let u = 4; u < h - 2; u += 6) for (const p of [-2.6, 2.6]) k.add(new THREE.BoxGeometry(1.5, 2.6, 0.3), DK, X + p, 5 + u, -399.8);
      if (q < 0.2) k.add(new THREE.CylinderGeometry(4.6, 4.6, 4, 12), c, X, 8 + h, -404).add(new THREE.SphereGeometry(4.7, 12, 7), 0x5a9a8a, X, 10.5 + h, -404, 0, 0, 0, 1, 1.25, 1);
      else if (q < 0.34) k.add(new THREE.BoxGeometry(3.6, 24, 3.6), 0xeed8ac, X, 16 + h, -404).add(new THREE.BoxGeometry(5, 1.4, 5), 0xc89a64, X, 27 + h, -404).add(new THREE.CylinderGeometry(1.3, 1.5, 9, 8), 0xeed8ac, X, 32 + h, -404).add(new THREE.SphereGeometry(1.9, 8, 6), 0x5a9a8a, X, 38 + h, -404, 0, 0, 0, 1, 1.4, 1);
      yield;
    }
    add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  }
  // sağda kafes gövdeli kule, solda cam gökdelenler
  const m = new Kit(); yield;
  m.add(new THREE.CylinderGeometry(6, 8, 130, 14), 0xf0e0c0, 400, 68, -402).add(new THREE.CylinderGeometry(13, 6, 16, 14), 0xd89a58, 400, 138, -402).add(new THREE.CylinderGeometry(11, 13, 4, 14), 0xf6ecd4, 400, 148, -402).add(new THREE.CylinderGeometry(0.8, 1.6, 34, 6), 0xd8d8d0, 400, 166, -402);
  for (let y = 10; y < 128; y += 7) m.add(new THREE.TorusGeometry(7.4 - y * 0.012, 0.6, 4, 14), 0xc88a4a, 400, y, -402, Math.PI / 2 + 0.3).add(new THREE.TorusGeometry(7.4 - y * 0.012, 0.6, 4, 14), 0xc88a4a, 400, y, -402, Math.PI / 2 - 0.3);
  for (const [x, w, h, c] of [[-470, 30, 84, 0x9ab0b8], [-432, 24, 108, 0xb8a890], [-398, 28, 70, 0x8a9ca8], [-368, 20, 92, 0xd0bc98]]) { m.add(new THREE.BoxGeometry(w, h, 10), c, x, h / 2 + 3, -404); for (let y = 10; y < h - 4; y += 8) m.add(new THREE.BoxGeometry(w - 4, 3, 0.4), 0x4a6270, x, y + 3, -398.8); }
  for (const x of [-345, -290, -205, -84, 20, 138, 255, 342, 450, 520]) { m.add(new THREE.CylinderGeometry(0.8, 1.3, 19, 5), 0x7a5a3a, x, 15, -386); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; m.add(new THREE.BoxGeometry(10.5, 1, 2.6), 0x4a8a3e, x + Math.cos(a) * 4.4, 24, -386 + Math.sin(a) * 4.4, 0, -a, -0.4); } }
  add(yield* m.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(90, -440, 440, 8, 44, -390, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Luksor: gün doğumu. Arkada pembe-kızıl Teb yamaçları, ortada tapınak: pilon, dikilitaşlar, sıra sütunlar; solda oturan iki dev, sağda hurmalık köy; gökte renkli sıcak hava balonları
const LUK_FAC = [0xe0b888, 0xd0a070, 0xf0d0a0, 0xc08a60], LUK_ROOF = [0xa87850, 0x8a6040];
function* buildLuksor() {
  const mP = paint(), S = 0xe8bc88, D = 0xb8845a, DK = 0x6a4438; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [20, 8, 4, 2], { far: 0xd8a090, near: 0xc88a68 }, { facades: LUK_FAC, roofs: LUK_ROOF, roofP: 0.1 }); yield;
  // yamaçlar: düz tepeli, dik oluklu
  for (const [pts, z, c] of [[[[-620, 40], [-540, 92], [-470, 98], [-420, 70], [-340, 118], [-270, 124], [-210, 84], [-120, 102], [-40, 138], [30, 142], [90, 96], [170, 108], [250, 90], [330, 116], [420, 76], [520, 90], [620, 40]], -478, 0xd89484], [[[-620, 20], [-500, 52], [-400, 46], [-310, 76], [-220, 50], [-100, 64], [10, 84], [110, 56], [220, 66], [340, 44], [470, 60], [620, 20]], -468, 0xc87c60]]) {
    const p = new THREE.Shape(); p.moveTo(-620, 0); for (const [x, y] of pts) p.lineTo(x, y); p.lineTo(620, 0); add(new THREE.ShapeGeometry(p), mP, 0, 0, z, far, c); yield;
    const k = new Kit(); for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i]; k.add(new THREE.BoxGeometry(5, y * 0.7, 0.5), z < -470 ? 0xb87468 : 0xa8624a, x + 8, y * 0.42, z + 0.6, 0, 0, 0.1).add(new THREE.BoxGeometry(3, y * 0.5, 0.5), z < -470 ? 0xe8ac98 : 0xd88e70, x - 14, y * 0.36, z + 0.6, 0, 0, -0.08); } add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  }
  farHaze(-460, 36, 0.5); yield;
  // tapınak
  const m = new Kit(); yield;
  m.add(new THREE.BoxGeometry(330, 7, 14), D, 30, 2, -402);
  for (const x of [-52, 28]) m.add(new THREE.CylinderGeometry(27, 36, 72, 4), S, x, 41, -408, 0, Math.PI / 4, 0, 1, 1, 0.3).add(new THREE.BoxGeometry(44, 4, 12), D, x, 79, -406).add(new THREE.BoxGeometry(8, 22, 1), 0x2a62a8, x - 9, 42, -398, -0.05).add(new THREE.BoxGeometry(8, 22, 1), 0xb8442e, x + 9, 42, -398, -0.05);
  m.add(new THREE.BoxGeometry(24, 9, 10), S, -12, 54, -406).add(new THREE.BoxGeometry(27, 3, 12), 0xe0b048, -12, 60, -406); yield;
  for (const x of [-84, 60]) m.add(new THREE.CylinderGeometry(3.2, 5, 76, 4), 0xf2cc9c, x, 42, -396, 0, Math.PI / 4).add(new THREE.ConeGeometry(3.2, 7, 4), 0xe8b838, x, 83, -396, 0, Math.PI / 4);
  for (let i = 0; i < 9; i++) { const x = 86 + i * 13; m.add(new THREE.CylinderGeometry(3.4, 3.8, 36, 8), i % 2 ? S : 0xdcae7c, x, 24, -402).add(new THREE.CylinderGeometry(5.4, 3.2, 6, 8), 0x4a9a8a, x, 44, -402); } m.add(new THREE.BoxGeometry(120, 5, 9), S, 138, 49, -402); yield;
  // oturan iki dev
  for (const x of [-250, -206]) m.add(new THREE.BoxGeometry(26, 22, 12), D, x, 14, -398).add(new THREE.BoxGeometry(22, 30, 9), S, x, 36, -401).add(new THREE.SphereGeometry(7, 10, 8), S, x, 58, -398).add(new THREE.SphereGeometry(8.6, 10, 7), 0xd09a68, x, 60, -400, 0, 0, 0, 1, 1.05, 0.8).add(new THREE.BoxGeometry(8, 20, 5), S, x - 6.4, 13, -390).add(new THREE.BoxGeometry(8, 20, 5), S, x + 6.4, 13, -390);
  // köy ve hurmalar
  for (let i = 0; i < 13; i++) { const x = 262 + i * 17, h = 10 + (i * 7) % 9; m.add(new THREE.BoxGeometry(14, h, 7), LUK_FAC[i % 4], x, 4 + h / 2, -400).add(new THREE.BoxGeometry(2.4, 4, 0.4), DK, x - 2, 8, -396); if (i % 4 === 1) m.add(new THREE.SphereGeometry(5.6, 10, 6), 0xf0d8b0, x, 4 + h, -400); }
  for (const x of [-470, -420, -372, -330, -290, -150, 250, 300, 348, 402, 455, 505]) { m.add(new THREE.CylinderGeometry(0.8, 1.3, 20, 5), 0x7a5238, x, 15, -386); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; m.add(new THREE.BoxGeometry(11, 1, 2.6), 0x4a8a4a, x + Math.cos(a) * 4.6, 24.6, -386 + Math.sin(a) * 4.6, 0, -a, -0.4); } }
  add(yield* m.buildSteps(), mP, 0, 0, 0); yield;
  // balonlar
  const b = new Kit(); yield;
  for (const [x, y, r, c1, c2] of [[-330, 168, 17, 0xe0442a, 0xf6d04a], [-120, 206, 13, 0x2a7ac0, 0xf6f0e0], [150, 186, 19, 0xf29a2a, 0xb8324a], [286, 150, 12, 0x2a9a6a, 0xf6e07a], [420, 196, 15, 0x8a4ab0, 0xf2b0c0], [-480, 140, 11, 0xf2c030, 0x2a7ac0]]) {
    b.add(new THREE.SphereGeometry(r, 12, 9), (f) => ((f % 24) >> 1) % 4 < 2 ? c1 : c2, x, y, -455, 0, 0, 0, 1, 1.1, 1).add(new THREE.CylinderGeometry(r * 0.62, r * 0.2, r * 0.7, 10), c1, x, y - r * 1.15, -455).add(new THREE.BoxGeometry(r * 0.36, r * 0.3, r * 0.36), 0x6a4430, x, y - r * 1.75, -455); yield;
  }
  add(yield* b.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(40, -300, 480, 8, 30, -390, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Asvan: altın akşamüstü. Ortada kayaya oyulmuş dört oturan dev, solda kubbeli türbesiyle altın kumullar, sağda mavi-sarı-pembe Nubya köyü, önde granit adacıklar ve beyaz yelkenliler
const ASV_FAC = [0x3f90d8, 0xf2c05a, 0xf0a0a8, 0xfaf0e0, 0x4ab0a8], ASV_ROOF = [0xf6ecd8, 0xe0b060];
function* buildAsvan() {
  const mP = paint(), S = 0xe0a45c, D = 0xb87a40, G = [0xb87a6c, 0x9a6660, 0xc88e80]; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [16, 7, 3, 2], { far: 0xe0a878, near: 0xd09458 }, { facades: ASV_FAC, roofs: ASV_ROOF, roofP: 0.2 }); yield;
  const dune = (x0, w, h, z, c, c2) => { const a = new THREE.Shape(), b = new THREE.Shape(); a.moveTo(x0 - w, 0); a.quadraticCurveTo(x0 - w * 0.35, h * 0.35, x0, h); a.lineTo(x0 + w, 0); b.moveTo(x0, h); b.quadraticCurveTo(x0 + w * 0.12, h * 0.4, x0 - w * 0.1, 0); b.lineTo(x0 + w, 0); b.quadraticCurveTo(x0 + w * 0.45, h * 0.3, x0, h); add(new THREE.ShapeGeometry(a), mP, 0, 0, z, far, c); add(new THREE.ShapeGeometry(b), mP, 0, 0, z + 0.5, far, c2); };
  for (const [x, w, h, z] of [[-480, 170, 104, -478], [-300, 190, 138, -475], [-150, 130, 86, -470], [330, 180, 92, -476], [500, 170, 118, -473]]) { dune(x, w, h, z, 0xf0bc6c, 0xd0904a); yield; }
  farHaze(-462, 30, 0.45); yield;
  const m = new Kit(); yield;
  // kumulun tepesinde türbe
  m.add(new THREE.BoxGeometry(22, 16, 8), 0xe8c088, -300, 144, -470).add(new THREE.SphereGeometry(8, 12, 8), 0xf2d09a, -300, 154, -470, 0, 0, 0, 1, 1.2, 1).add(new THREE.BoxGeometry(4, 8, 0.5), 0x6a4430, -300, 141, -465.6);
  // kaya cephe ve dört dev
  m.add(new THREE.DodecahedronGeometry(90, 0), D, 40, 10, -440, 0, 0.5, 0, 1.75, 1.25, 0.3).add(new THREE.BoxGeometry(218, 104, 8), 0xd0904c, 40, 54, -412, -0.05).add(new THREE.BoxGeometry(226, 6, 11), S, 40, 107, -413).add(new THREE.BoxGeometry(16, 34, 2), 0x4a3024, 40, 22, -406); yield;
  for (let i = 0; i < 17; i++) m.add(new THREE.SphereGeometry(3.6, 6, 5), S, -60 + i * 12.5, 112, -410);
  for (const x of [-44, -4, 84, 124]) m.add(new THREE.BoxGeometry(34, 12, 14), D, x, 8, -400).add(new THREE.BoxGeometry(26, 42, 10), S, x, 46, -404).add(new THREE.BoxGeometry(9, 30, 7), S, x - 7, 26, -394).add(new THREE.BoxGeometry(9, 30, 7), S, x + 7, 26, -394).add(new THREE.BoxGeometry(27, 8, 13), S, x, 42, -398).add(new THREE.SphereGeometry(9.4, 12, 9), 0xf0b870, x, 76, -400).add(new THREE.SphereGeometry(12.4, 12, 8), D, x, 79, -404, 0, 0, 0, 1, 1.05, 0.8).add(new THREE.CylinderGeometry(7.5, 6.4, 13, 10), S, x, 95, -403).add(new THREE.BoxGeometry(5, 9, 4), D, x, 66, -393);
  yield;
  // Nubya köyü
  for (let i = 0; i < 17; i++) { const x = 205 + i * 17, h = 13 + (i * 7) % 11, c = ASV_FAC[(i * 3) % 5]; m.add(new THREE.BoxGeometry(15, h, 7), c, x, 4 + h / 2, -398).add(new THREE.BoxGeometry(15.6, 1.4, 7.4), 0xfaf0e0, x, 4.4 + h, -398).add(new THREE.BoxGeometry(3, 6, 0.4), 0x5a3c30, x - 3, 7.6, -394.2).add(new THREE.BoxGeometry(2.4, 2.8, 0.4), 0x3a5a7a, x + 3.4, 11, -394.2); if (i % 3 === 0) m.add(new THREE.SphereGeometry(6, 12, 7), ASV_FAC[(i * 3 + 2) % 5], x, 5 + h, -398); else if (i % 3 === 1) m.add(new THREE.CylinderGeometry(6, 6, 7, 12), 0xfaf0e0, x, 4 + h, -398, Math.PI / 2); }
  yield;
  // granit adacıklar, hurmalar, beyaz yelkenliler
  for (const [x, w] of [[-430, 30], [-366, 22], [-236, 34], [-150, 20], [176, 26], [470, 30], [540, 24]]) for (let i = 0; i < 4; i++) m.add(new THREE.DodecahedronGeometry(w * (0.42 - i * 0.05), 0), G[i % 3], x + (i - 1.5) * w * 0.62, 3 + (i % 2) * 5, -388, i, i * 2, 0, 1.2, 0.8, 0.5);
  for (const x of [-452, -400, -250, -222, -120, 182, 300, 372, 440, 505]) { m.add(new THREE.CylinderGeometry(0.8, 1.3, 21, 5), 0x7a5238, x, 18, -386); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; m.add(new THREE.BoxGeometry(11, 1, 2.6), 0x3f8a46, x + Math.cos(a) * 4.6, 28, -386 + Math.sin(a) * 4.6, 0, -a, -0.4); } }
  for (const [x, h] of [[-330, 40], [-196, 48], [-92, 36], [150, 46], [250, 38], [410, 50]]) m.add(new THREE.BoxGeometry(h * 0.5, 3, 4), 0x6a4430, x, 2.6, -378).add(new THREE.ConeGeometry(h * 0.3, h, 3), 0xfffaf0, x + 2, 6 + h / 2, -378, 0, 0.5, -0.16, 1, 1, 0.1);
  add(yield* m.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(50, 190, 490, 8, 24, -390, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Rio: parlak öğleden sonra. Sağda şeker somunu tepe ve teleferiği, ortada beyaz kıyı otelleri ve dalgalı kumsal, solda renkli tepe mahallesi, arkada yuvarlak yeşil dağlar
const RIO_FAC = [0xfbf6ea, 0xf2c8a0, 0x9ad8d0, 0xf8e0a0, 0xf0a8b0], RIO_ROOF = [0xd87850, 0xe8e0d0];
function* buildRio() {
  const mP = paint(), G1 = 0x7ac088, G2 = 0x4fa868, G3 = 0x358a50, R = 0x9aa08c; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [22, 8, 4, 2], { far: 0x9ad0a8, near: 0x5fae72 }, { facades: RIO_FAC, roofs: RIO_ROOF, roofP: 0.15 }); yield;
  const hump = (x, w, h, z, c, lean = 0) => { const p = new THREE.Shape(); p.moveTo(x - w, 0); p.bezierCurveTo(x - w * 0.8, h * 0.75, x - w * 0.45 + lean, h, x + lean, h); p.bezierCurveTo(x + w * 0.5 + lean, h, x + w * 0.72, h * 0.6, x + w, 0); add(new THREE.ShapeGeometry(p, 14), mP, 0, 0, z, far, c); };
  for (const [x, w, h, z, c, l] of [[-520, 150, 120, -482, G1, 10], [-360, 120, 158, -480, G1, -14], [-200, 110, 104, -478, G1, 0], [-40, 130, 186, -481, G1, 16], [150, 120, 112, -479, G1, 0], [520, 150, 134, -480, G1, -10], [-450, 140, 74, -470, G2, 0], [-130, 150, 70, -470, G2, 0], [110, 130, 60, -468, G2, 0], [470, 150, 78, -470, G2, 0]]) { hump(x, w, h, z, c, l); yield; }
  farHaze(-462, 30, 0.35); yield;
  // şeker somunu: dik kaya, eteği orman
  hump(310, 62, 168, -456, R, 6); hump(296, 22, 150, -455, 0xb4b8a4, 4); hump(236, 78, 62, -454, G3); hump(330, 110, 34, -452, G3); yield;
  const m = new Kit(); yield;
  for (const [ax, ay, bx, by] of [[236, 64, 308, 168], [150, 30, 236, 64]]) { const dx = bx - ax, dy = by - ay; m.add(new THREE.BoxGeometry(Math.hypot(dx, dy), 0.7, 0.5), 0x4a5058, (ax + bx) / 2, (ay + by) / 2, -450, 0, 0, Math.atan2(dy, dx)); } // teleferik teli
  for (const [x, y] of [[268, 106], [196, 44]]) m.add(new THREE.BoxGeometry(9, 7, 4), 0xffc928, x, y, -448).add(new THREE.BoxGeometry(9.4, 2.6, 4.2), 0x2a3a48, x, y + 1, -448).add(new THREE.BoxGeometry(0.8, 5, 0.8), 0x4a5058, x, y + 5.6, -448);
  m.add(new THREE.BoxGeometry(12, 6, 6), 0xfbf6ea, 312, 171, -452).add(new THREE.BoxGeometry(12, 6, 6), 0xfbf6ea, 238, 65, -450); yield;
  // kıyı otelleri ve kumsal
  m.add(new THREE.BoxGeometry(520, 5, 10), 0xf6e2a8, -10, 1.5, -388); for (let i = 0; i < 46; i++) m.add(new THREE.BoxGeometry(8, 1.2, 1), i % 2 ? 0x3a3a42 : 0xfbf6ea, -262 + i * 11.4, 4.6, -383.5, 0, 0, i % 2 ? 0.05 : -0.05);
  for (let i = 0; i < 24; i++) { const x = -150 + i * 13.6, h = 34 + (i * 17) % 34, c = RIO_FAC[(i * 2) % 5]; m.add(new THREE.BoxGeometry(12, h, 8), c, x, 4 + h / 2, -402); for (let y = 10; y < h - 2; y += 6) m.add(new THREE.BoxGeometry(10.4, 2.2, 0.4), 0x5a8aa0, x, 4 + y, -397.8); if (i % 4 === 0) m.add(new THREE.BoxGeometry(6, 4, 5), 0xd87850, x, 6 + h, -402); } yield;
  // tepe mahallesi: üst üste renkli evler
  for (let j = 0; j < 7; j++) for (let i = 0; i < 13 - j; i++) { const x = -480 + i * 20 + j * 10 + ((i * 7 + j * 3) % 5), y = 5 + j * 12, c = [0xf0708a, 0x3ab8b0, 0xf8c840, 0xfbf6ea, 0x6a8ae0, 0xf29050, 0x8ad080][(i * 3 + j * 2) % 7]; m.add(new THREE.BoxGeometry(17, 12, 7), c, x, y + 6, -410 - j * 4).add(new THREE.BoxGeometry(17.6, 1.4, 7.6), 0xb86a4a, x, y + 12.4, -410 - j * 4).add(new THREE.BoxGeometry(3.4, 4, 0.4), 0x3a4a5a, x - 3.6, y + 6, -406.2 - j * 4).add(new THREE.BoxGeometry(3.4, 4, 0.4), 0x3a4a5a, x + 3.6, y + 6, -406.2 - j * 4); } yield;
  // hurmalar, şemsiyeler, yelkenliler
  for (let i = 0; i < 18; i++) { const x = -250 + i * 29, h = 22 + (i * 5) % 7; m.add(new THREE.CylinderGeometry(0.7, 1.2, h, 5), 0x8a6a45, x, 4 + h / 2, -385); for (let q = 0; q < 7; q++) { const a = q / 7 * 6.283; m.add(new THREE.BoxGeometry(10, 1, 2.4), G3, x + Math.cos(a) * 4.2, 4 + h, -385 + Math.sin(a) * 4.2, 0, -a, -0.4); } }
  for (let i = 0; i < 22; i++) m.add(new THREE.ConeGeometry(4, 2.4, 8), [0xf0409a, 0xffc928, 0x18b8b0, 0x2a5cd0][i % 4], -236 + i * 21, 9, -379).add(new THREE.BoxGeometry(0.5, 6, 0.5), 0xffffff, -236 + i * 21, 5.6, -379);
  for (const [x, h, c] of [[-340, 30, 0xfffdf4], [330, 36, 0xfffdf4], [395, 26, 0xffc928], [-420, 24, 0xf0409a]]) m.add(new THREE.BoxGeometry(h * 0.5, 2.6, 4), 0xfbf6ea, x, 2.4, -376).add(new THREE.ConeGeometry(h * 0.3, h, 3), c, x + 2, 5 + h / 2, -376, 0, 0.5, -0.14, 1, 1, 0.1);
  add(yield* m.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(60, -470, 180, 8, 60, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Manaus: yağmur sonrası yeşil altın ışık. Ortada pembe opera binası ve çini kubbesi, iki yanda dev ağaçlı orman, kazıklı renkli evler, ırmak vapurları, sağda asma köprü
function* buildManaus() {
  const mP = paint(), G = [0x9ccfa0, 0x5fa86a, 0x3a8a4e, 0x246a3c]; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [8, 4, 2, 2], { far: 0xa8d4b0, near: 0x5fa86a }, { facades: RIO_FAC, roofs: RIO_ROOF, roofP: 0.15 }); yield;
  const r = rand, k = new Kit(); yield;
  for (const [n, z, h, c] of [[34, -478, 46, 0], [30, -462, 34, 1], [26, -440, 22, 2]]) { for (let i = 0; i < n; i++) { const x = -620 + i * (1240 / n) + r(-8, 8), q = h * r(0.75, 1.35); if (c > 0 && Math.abs(x) < 80) continue; k.add(new THREE.BoxGeometry(5, q, 2), c ? 0x7a5a3a : 0x8ab08a, x, q / 2, z - 2).add(new THREE.IcosahedronGeometry(24, 1), G[c], x, q, z, 0, i, 0, 1.15, 0.6, 0.2).add(new THREE.IcosahedronGeometry(16, 1), G[Math.min(3, c + (i % 2))], x + 12, q + 9, z - 1, 0, i, 0, 1.2, 0.6, 0.2); } k.add(new THREE.BoxGeometry(1300, h * 0.9, 3), G[c], 0, h * 0.42, z - 4); yield; }
  // opera binası
  const P = 0xe89a90, W = 0xfbf6ea; k.add(new THREE.BoxGeometry(128, 40, 14), P, 0, 22, -440).add(new THREE.BoxGeometry(134, 4, 16), W, 0, 43, -440).add(new THREE.BoxGeometry(134, 5, 20), 0xd8ccb8, 0, 2, -438).add(new THREE.BoxGeometry(50, 48, 16), P, 0, 26, -438).add(new THREE.BoxGeometry(54, 4, 18), W, 0, 51, -438).add(new THREE.ConeGeometry(34, 15, 4), W, 0, 60, -440, 0, Math.PI / 4, 0, 1.1, 1, 0.3).add(new THREE.CylinderGeometry(21, 22, 14, 18), W, 0, 66, -450);
  for (let i = 0; i < 9; i++) k.add(new THREE.BoxGeometry(2.6, 34, 3), W, -58 + i * 14.5, 22, -431).add(new THREE.BoxGeometry(6, 12, 1), 0x5a4a52, -51 + i * 14.5, 14, -432.4).add(new THREE.BoxGeometry(6, 10, 1), 0x5a4a52, -51 + i * 14.5, 32, -432.4); yield;
  k.add(new THREE.SphereGeometry(22, 20, 9, 0, 6.2832, 0, Math.PI / 2), (f) => [0x1f9a5a, 0xffc928, 0x2a5cd0, 0xffc928][(f >> 1) % 4], 0, 73, -450, 0, 0, 0, 1, 1.15, 0.7).add(new THREE.ConeGeometry(1.6, 12, 6), 0xf0c040, 0, 103, -450); yield;
  // kazıklı evler
  for (let i = 0; i < 30; i++) { const x = -420 + i * 28.4, c = [0xf0708a, 0x3ab8b0, 0xf8c840, 0xfbf6ea, 0x6a8ae0, 0xf29050][(i * 5) % 6], h = 9 + (i * 3) % 5; if (Math.abs(x) < 60 && i % 2) continue; k.add(new THREE.BoxGeometry(18, h, 8), c, x, 8 + h / 2, -398).add(new THREE.ConeGeometry(13.4, 6, 4), 0xa85a3a, x, 11 + h, -398, 0, Math.PI / 4, 0, 1, 1, 0.5).add(new THREE.BoxGeometry(22, 1, 10), 0x8a6a45, x, 7.6, -396).add(new THREE.BoxGeometry(4, 5, 0.5), 0x4a3a3a, x - 3, 11, -393.6); for (const s of [-8, 0, 8]) k.add(new THREE.BoxGeometry(1, 8, 1), 0x6a4a2c, x + s, 4, -392); } yield;
  // asma köprü
  k.add(new THREE.BoxGeometry(330, 2.6, 4), 0xe8e4da, 470, 24, -420); for (let i = 0; i < 7; i++) k.add(new THREE.BoxGeometry(3, 24, 3), 0xd8d2c4, 330 + i * 44, 12, -420); for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(3.4, 80, 4), 0xf4ecd8, 440 + s * 7, 58, -420, 0, 0, s * 0.17); for (let i = 1; i < 9; i++) for (const s of [-1, 1]) { const L = Math.hypot(i * 13, 66 - i * 0.5); k.add(new THREE.BoxGeometry(0.6, L, 0.6), 0xffe9a8, 440 + s * i * 6.5, 25 + 33, -419, 0, 0, s * Math.atan2(i * 13, 66)); } yield;
  // ırmak vapurları: üç katlı, hamaklı
  for (const [x, c, s] of [[-250, 0x2a6ad8, 1], [190, 0x1f9a5a, 1.1], [-60, 0xe23a3a, 0.8]]) k.add(new THREE.BoxGeometry(52 * s, 6 * s, 8), W, x, 3 * s, -380).add(new THREE.BoxGeometry(53 * s, 1.6 * s, 8.4), c, x, 5.6 * s, -380).add(new THREE.BoxGeometry(44 * s, 5 * s, 7), 0xf4e8c8, x, 9 * s, -380).add(new THREE.BoxGeometry(46 * s, 1 * s, 8), c, x, 12 * s, -380).add(new THREE.BoxGeometry(34 * s, 5 * s, 6), W, x, 15 * s, -380).add(new THREE.BoxGeometry(37 * s, 1 * s, 7), c, x, 18 * s, -380);
  add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  farHaze(-470, 34, 0.5); yield;
  const glowTex = glow(); yield;
  farLights(50, -420, 420, 8, 22, -391, glowTex); yield;
  farShipsBuild(mP); yield;
}

// İguazu: ufku baştan başa kaplayan şelaleler, üstünde gökkuşağı, kayaların tepesi orman, önde palmiyeler ve ahşap köprü
function* buildIguacu() {
  const mP = paint(), RA = [0xff8080, 0xffbe7a, 0xfff08a, 0x8ae09a, 0x8ac8f8, 0xc09af0]; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [8, 4, 2, 2], { far: 0xa8d8b8, near: 0x62b478 }, { facades: RIO_FAC, roofs: RIO_ROOF, roofP: 0.15 }); yield;
  const k = new Kit(), r = rand; yield;
  for (let i = 0; i < 46; i++) { // at nalı kayalık: iki kat, ortada en yüksek
    const x = -600 + i * 26.6, m = 1 - Math.min(1, Math.abs(x) / 420), h = 62 + m * 58 + r(-5, 5), z = -440 - m * 40, f = i % 5 !== 2, w = r(15, 24);
    k.add(new THREE.BoxGeometry(29, h, 14), i % 2 ? 0x7a7066 : 0x6c6258, x, h / 2, z).add(new THREE.BoxGeometry(31, h * 0.45, 12), i % 2 ? 0x6a6056 : 0x5e564e, x + 6, h * 0.22, z + 12);
    for (let q = 0; q < 2; q++) k.add(new THREE.IcosahedronGeometry(r(9, 14), 1), [0x3f9a50, 0x57b058, 0x2f8a4a][(i + q) % 3], x - 7 + q * 14, h + 4, z + 2, 0, i, 0, 1.2, 0.8, 0.5);
    if (f) { const n = 5; for (let q = 0; q < n; q++) { const c = [0xffffff, 0xd4f2f6, 0xf2feff, 0xbfe8f0, 0xffffff][q], dx = (q - 2) * w / n; k.add(new THREE.BoxGeometry(w / n + 0.2, h * 0.58, 1.4), c, x + dx, h * 0.73, z + 7.6 + (q % 2) * 0.4).add(new THREE.BoxGeometry(w / n + 1, h * 0.46, 1.4), c, x + dx * 1.2, h * 0.23, z + 19 + (q % 2) * 0.4); } k.add(new THREE.IcosahedronGeometry(w * 0.5, 1), 0xffffff, x, h * 0.45, z + 19, 0, 0, 0, 1.2, 0.3, 0.3).add(new THREE.IcosahedronGeometry(w * 0.8, 1), 0xf4ffff, x, 2, z + 24, 0, i, 0, 1.2, 0.5, 0.3); }
    if (i % 8 === 7) yield;
  }
  RA.forEach((c, i) => k.add(new THREE.TorusGeometry(250 - i * 5.4, 2.9, 4, 60, Math.PI), c, -60, 4, -408)); yield; // gökkuşağı
  for (let i = 0; i < 26; i++) { const x = -420 + i * 34 + r(-6, 6), h = 24 + (i * 7) % 14; k.add(new THREE.IcosahedronGeometry(14, 1), i % 2 ? 0x57b058 : 0x3f9a50, x + 14, 5, -392, 0, i, 0, 1.4, 0.8, 0.4); if (i % 2) continue; k.add(new THREE.CylinderGeometry(0.8, 1.3, h, 5), 0x8a6a45, x, h / 2, -388); for (let q = 0; q < 7; q++) { const a = q / 7 * 6.283; k.add(new THREE.BoxGeometry(11, 1, 2.6), 0x2f8a4a, x + Math.cos(a) * 4.6, h, -388 + Math.sin(a) * 4.6, 0, -a, -0.4); } } yield;
  k.add(new THREE.BoxGeometry(300, 2, 5), 0xb88a5a, 210, 13, -384).add(new THREE.BoxGeometry(300, 0.8, 0.8), 0x8a6238, 210, 18, -382); for (let i = 0; i < 21; i++) k.add(new THREE.BoxGeometry(1.2, 18, 1.2), 0x8a6238, 62 + i * 14.8, 9, -383); // ahşap gezi köprüsü
  k.add(new THREE.BoxGeometry(74, 24, 10), 0xf0a8a0, -330, 18, -398).add(new THREE.BoxGeometry(16, 40, 10), 0xf0a8a0, -330, 26, -397).add(new THREE.ConeGeometry(13, 9, 4), 0xc86a4a, -330, 50, -397, 0, Math.PI / 4, 0, 1, 1, 0.5).add(new THREE.BoxGeometry(78, 3, 12), 0xc86a4a, -330, 31, -398); for (let i = 0; i < 9; i++) k.add(new THREE.BoxGeometry(4, 7, 0.6), 0xfbf6ea, -362 + i * 8, 16, -392.6);
  add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  farHaze(-405, 26, 0.55); yield;
  const glowTex = glow(); yield;
  farLights(40, -330, 80, 10, 30, -391, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Salvador: altın akşamüstü. Aşağıda liman, kayalığın üstünde renkli eski mahalle, ortada asansör kulesi ve köprüsü, sağda çizgili fener, solda kale
function* buildSalvador() {
  const mP = paint(), C = [0xf2708a, 0x48b8d0, 0xffc83a, 0x6ac47a, 0xf58a4a, 0x9a7ae0, 0xf6f0e0, 0x3a8ae0]; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [16, 6, 4, 2], { far: 0xd8b4a8, near: 0xb09a78 }, { facades: RIO_FAC, roofs: RIO_ROOF, roofP: 0.4 }); yield;
  const k = new Kit(), r = rand; yield;
  for (let i = 0; i < 34; i++) { const x = -440 + i * 26.8, h = 46 + Math.sin(i * 0.7) * 5; k.add(new THREE.BoxGeometry(30, h, 22), i % 2 ? 0xb89878 : 0xa8886a, x, h / 2, -424).add(new THREE.IcosahedronGeometry(r(9, 14), 1), [0x5aa850, 0x6ab85a, 0x4a9848][i % 3], x + r(-8, 8), r(14, 34), -411, 0, i, 0, 1.2, 0.8, 0.4); } yield; // kayalık ve yeşilleri
  for (let j = 0; j < 2; j++) for (let i = 0; i < 42; i++) { const x = -440 + i * 21.4 + j * 9, h = 20 + ((i * 7 + j * 3) % 5) * 4, y = 48 + j * 16, z = -420 - j * 12, c = C[(i * 3 + j) % 8]; k.add(new THREE.BoxGeometry(20, h, 9), c, x, y + h / 2, z).add(new THREE.ConeGeometry(15, 6, 4), 0xc8643a, x, y + h + 3, z, 0, Math.PI / 4, 0, 1, 1, 0.5); if (!j) for (let q = 0; q < 2; q++) for (const s of [-4.6, 4.6]) k.add(new THREE.BoxGeometry(4, 5.4, 0.5), 0xfbf6ea, x + s, y + 6 + q * 9, z + 4.8).add(new THREE.BoxGeometry(2.6, 4.2, 0.6), 0x3a5a7a, x + s, y + 6 + q * 9, z + 5); if (i % 14 === 13) yield; }
  for (const x of [-250, -120, 210]) for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(11, 46, 9), 0xfbf0d8, x + s * 14, 72, -416).add(new THREE.BoxGeometry(18, 34, 8), 0xffe4a0, x, 66, -417).add(new THREE.SphereGeometry(5.6, 10, 6), 0xfbf6ea, x + s * 14, 96, -416).add(new THREE.BoxGeometry(3, 9, 0.6), 0x4a6a8a, x + s * 14, 84, -411); yield; // çift kuleli beyaz binalar
  // asansör: kule, köprü, tepedeki durak
  k.add(new THREE.BoxGeometry(22, 112, 14), 0xf6ead0, 40, 56, -392).add(new THREE.BoxGeometry(26, 5, 17), 0xfbf6ea, 40, 114, -392).add(new THREE.BoxGeometry(14, 12, 30), 0xf6ead0, 40, 74, -410).add(new THREE.BoxGeometry(64, 11, 8), 0xf6ead0, 2, 74, -398).add(new THREE.BoxGeometry(66, 2, 10), 0xfbf6ea, 2, 80.6, -398); for (let i = 0; i < 11; i++) k.add(new THREE.BoxGeometry(3, 6, 0.6), 0x3a6a8a, 34, 10 + i * 9.4, -384.6).add(new THREE.BoxGeometry(3, 6, 0.6), 0x3a6a8a, 46, 10 + i * 9.4, -384.6); for (let i = 0; i < 6; i++) k.add(new THREE.BoxGeometry(4, 5, 0.6), 0x3a6a8a, -24 + i * 9, 74, -393.6); yield;
  // liman dükkânları
  for (let i = 0; i < 24; i++) { const x = -400 + i * 34, c = [0xfbf6ea, 0xffd86a, 0x8ad0d8, 0xf6b0a0][i % 4]; if (Math.abs(x - 40) < 22) continue; k.add(new THREE.BoxGeometry(32, 17, 8), c, x, 10, -394).add(new THREE.BoxGeometry(33, 2, 9), 0xfbf6ea, x, 19, -394); for (let q = 0; q < 4; q++) k.add(new THREE.BoxGeometry(4.4, 9, 0.5), 0x3a6a7a, x - 11 + q * 7.4, 7.4, -389.8).add(new THREE.CylinderGeometry(2.2, 2.2, 0.5, 10), 0x3a6a7a, x - 11 + q * 7.4, 12, -389.8, Math.PI / 2); } yield;
  // yuvarlak deniz kalesi ve çizgili fener
  k.add(new THREE.CylinderGeometry(36, 39, 15, 18), 0xf4e4c0, -300, 7, -376, 0, 0, 0, 1, 1, 0.4).add(new THREE.CylinderGeometry(15, 15, 12, 14), 0xfbf6ea, -300, 20, -376, 0, 0, 0, 1, 1, 0.4); for (let i = 0; i < 9; i++) k.add(new THREE.BoxGeometry(4, 4, 3), 0xe0cca0, -332 + i * 8, 16, -362);
  for (let i = 0; i < 6; i++) k.add(new THREE.CylinderGeometry(10 - i, 11 - i, 14, 14), i % 2 ? 0xfbf6ea : 0x2a2430, 330, 20 + i * 14, -376); k.add(new THREE.CylinderGeometry(7.5, 6, 3, 14), 0x2a2430, 330, 99, -376).add(new THREE.CylinderGeometry(4, 4, 8, 10), 0xfff2a0, 330, 104, -376).add(new THREE.ConeGeometry(6, 6, 10), 0xe83a3a, 330, 111, -376).add(new THREE.BoxGeometry(76, 14, 10), 0xfbf0d8, 330, 7, -378); yield;
  for (const [x, h, c] of [[-190, 30, 0xe83a3a], [-90, 24, 0xffc83a], [140, 34, 0xfbf6ea], [236, 26, 0x2a8ae0]]) k.add(new THREE.BoxGeometry(h * 0.6, 2, 4), 0xb08048, x, 1.6, -370).add(new THREE.ConeGeometry(h * 0.32, h, 3), c, x + 2, 3 + h / 2, -370, 0, 0.5, -0.14, 1, 1, 0.1);
  add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(90, -420, 430, 8, 84, -386, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Osaka Körfezi: altın akşamüstü. Ortada sık gökdelenler (en uzunu ince, kademeli), solda tepede beyaz duvarlı, yeşil çatılı Osaka Kalesi,
// sağda kafes gövdeli eski gözetleme kulesi, kıyıda dev dönme dolap ve liman vinçleri; bol pencere ışığı
const OS_FAC = [0x9a8e88, 0xb8aca0, 0x8a96a8, 0xd2c8bc, 0x7a8294, 0xe0d4c4], OS_ROOF = [0x5a5a62];
function* buildOsaka() {
  const mP = paint(), WH = 0xf2efe8, GR = 0x5a9a86, GD = 0xd8b040; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [24, 8, 6, 3], { far: 0x8a8098, near: 0x6a7068 }, { facades: OS_FAC, roofs: OS_ROOF, roofP: 0.2 }); yield;
  // arkada alçak, uzun Ikoma dağları
  const ik = new THREE.Shape(); ik.moveTo(-720, -5); for (let x = -720; x <= 720; x += 40) ik.lineTo(x, 46 + Math.sin(x * 0.012) * 10 + Math.sin(x * 0.031) * 5); ik.lineTo(720, -5); yield;
  add(new THREE.ShapeGeometry(ik, 2), mP, 0, 0, -495, far, 0x8a7c94); yield;
  farHaze(-480, 40, 0.7); farHaze(-450, 18); yield;
  yield* farTown(mP, -404, 18, 52, 0, -200, 320, far, 0.12, { facades: OS_FAC, roofs: OS_ROOF, roofP: 0 }); yield;
  yield* farTown(mP, -398, 8, 26, 0, -600, 600, far, 0.08, { facades: OS_FAC, roofs: OS_ROOF, roofP: 0.2 }); yield;
  farHaze(-394, 12, 0.6); yield;
  yield* farTown(mP, -388, 3, 10, 0, -600, 600, far, 0.15, { facades: OS_FAC, roofs: OS_ROOF, roofP: 0.5 }); yield;
  add(new THREE.BoxGeometry(1300, 2, 3), mP, 0, 0.4, -383, far, 0x8a8a88); yield;
  // en uzun kule: üç kademeli ince cam gövde
  for (const [y, h, w] of [[0, 70, 16], [70, 50, 12], [120, 34, 8]]) { add(new THREE.BoxGeometry(w, h, w), mP, 120, y + h / 2, -405, far, 0x9aa6b8); yield; }
  // Osaka Kalesi: taş kaide, beyaz katlar, yeşil çatılar, altın süs
  const cx = -170, cz = -412, ck = new Kit(); yield;
  ck.add(new THREE.BoxGeometry(36, 12, 30), 0x8a8478, 0, 6, 0);
  for (let i = 0; i < 5; i++) { const w = 22 - i * 3.6, y = 12 + i * 7; ck.add(new THREE.BoxGeometry(w, 5, w * 0.8), WH, 0, y + 2.5, 0).add(new THREE.ConeGeometry(w * 0.78, 3, 4), GR, 0, y + 6, 0, 0, Math.PI / 4, 0, 1, 1, 0.8); }
  ck.add(new THREE.BoxGeometry(2, 2.4, 1.2), GD, -3, 50, 0).add(new THREE.BoxGeometry(2, 2.4, 1.2), GD, 3, 50, 0); yield;
  add(yield* ck.buildSteps(), mP, cx, 10, cz); yield;
  add(new THREE.BoxGeometry(110, 10, 34), mP, cx, 5, cz + 4, far, 0x4f7a48); yield; // kale tepesindeki koru
  // eski gözetleme kulesi: dört ayaklı kafes, üstte sekizgen gözlem katı
  const tx = 250, tz = -396; yield;
  add(new THREE.CylinderGeometry(2.2, 8, 40, 4), mP, tx, 20, tz, far, 0xb8b4ac).rotation.y = Math.PI / 4; yield;
  add(new THREE.CylinderGeometry(5, 5, 8, 8), mP, tx, 44, tz, far, 0xd8d0c4); yield;
  add(new THREE.CylinderGeometry(0.5, 0.7, 12, 6), mP, tx, 54, tz, far, 0xe8e4dc); yield;
  // kıyıda dev dönme dolap: renkli kabinler
  const wx = -60, wz = -386, wk = new Kit(), R = 34; yield;
  wk.add(new THREE.TorusGeometry(R, 0.9, 5, 40), 0xe8e4dc, 0, 0, 0);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; wk.add(new THREE.BoxGeometry(0.5, R, 0.5), 0xd8d4cc, Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0, 0, 0, a - Math.PI / 2).add(new THREE.BoxGeometry(3, 3, 3), [0xff5a5a, 0xffc24a, 0x5ab8ff, 0x7ad87a][i % 4], Math.cos(a) * R, Math.sin(a) * R - 2, 0); }
  wk.add(new THREE.CylinderGeometry(2, 8, R + 4, 4), 0xcac6be, 0, -(R + 4) / 2, -1); yield;
  add(yield* wk.buildSteps(), mP, wx, R + 4, wz); yield;
  // liman vinçleri
  for (const x of [330, 370, 410]) { add(new THREE.BoxGeometry(3, 34, 3), mP, x, 17, -385, far, 0xd8452e); add(new THREE.BoxGeometry(40, 3, 3), mP, x - 10, 34, -385, far, 0xd8452e); yield; }
  const glowTex = glow(); yield;
  farLights(240, -600, 600, 2, 48, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Tokyo: körfezde akşamüstü, mor-pembe gök. Solda uzakta tepesi karlı Fuji, ortada sık gökdelen ormanı (cam mavisi, gri, beyaz), solda kırmızı-beyaz kafes
// Tokyo Kulesi, sağda ince uzun Skytree; kıyıda alçak liman sırası, bol pencere ışığı
const TK_FAC = [0x8a9ab4, 0x6f86a8, 0xb8c0cc, 0xd4d8de, 0x9aa6b8, 0xe2e0dc, 0x7a8296], TK_ROOF = [0x5a6270];
function* buildTokyo() {
  const mP = paint(), OR = 0xff5a1f, WH = 0xf2f0ea; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [22, 7, 6, 3], { far: 0x8a86a8, near: 0x6a7a80 }, { facades: TK_FAC, roofs: TK_ROOF, roofP: 0 }); yield;
  // Fuji: geniş, iç bükey etekli koni; tepesi düz ve karlı
  const fj = new THREE.Shape(); fj.moveTo(-430, -5); fj.quadraticCurveTo(-300, 20, -242, 110); fj.lineTo(-218, 110); fj.quadraticCurveTo(-160, 20, -30, -5); yield;
  add(new THREE.ShapeGeometry(fj), mP, 0, 0, -500, far, 0x7c7fa8); yield;
  const sn = new THREE.Shape(); sn.moveTo(-264, 80); sn.lineTo(-242, 110); sn.lineTo(-218, 110); sn.lineTo(-196, 80);
  for (const [x, y] of [[-204, 73], [-213, 83], [-222, 71], [-231, 85], [-240, 72], [-249, 82], [-257, 74]]) sn.lineTo(x, y); yield;
  add(new THREE.ShapeGeometry(sn), mP, 0, 0, -499, far, 0xf6f4fa); yield;
  farHaze(-480, 40, 0.7); farHaze(-450, 18); yield;
  // gökdelenler: ortada yüksek küme, yanlarda orta boy, önde alçak liman sırası
  yield* farTown(mP, -404, 22, 62, 0, -260, 300, far, 0.12, { facades: TK_FAC, roofs: TK_ROOF, roofP: 0 }); yield;
  yield* farTown(mP, -398, 10, 30, 0, -600, 600, far, 0.06, { facades: TK_FAC, roofs: TK_ROOF, roofP: 0 }); yield;
  farHaze(-394, 12, 0.6); yield;
  yield* farTown(mP, -388, 3, 10, 0, -600, 600, far, 0.15, { facades: TK_FAC, roofs: TK_ROOF, roofP: 0 }); yield;
  add(new THREE.BoxGeometry(1300, 2, 3), mP, 0, 0.4, -383, far, 0x8a8a90); yield;
  // Tokyo Kulesi: dört yüzlü kafes piramit, üstte turuncu-beyaz bantlar, iki seyir katı ve anten
  const tx = -120, tz = -396; yield;
  add(new THREE.CylinderGeometry(1.4, 11, 62, 4), mP, tx, 31, tz, far, (x, y) => (y > 0 && Math.floor((y + 31) / 6.5) % 2 ? WH : OR)).rotation.y = Math.PI / 4; yield;
  add(new THREE.CylinderGeometry(5.2, 5.2, 3.4, 8), mP, tx, 30, tz, far, WH); yield;
  add(new THREE.CylinderGeometry(2.6, 2.6, 2.2, 8), mP, tx, 50, tz, far, WH); yield;
  add(new THREE.CylinderGeometry(0.5, 0.7, 20, 6), mP, tx, 72, tz, far, (x, y) => (Math.floor((y + 10) / 2.5) % 2 ? WH : OR)); yield;
  // Skytree: ince uzun beyaz-mavi gövde, iki seyir halkası, uzun anten
  const sx = 210, sz = -402; yield;
  add(new THREE.CylinderGeometry(2.4, 7, 130, 8), mP, sx, 65, sz, far, 0xdfe6f0); yield;
  add(new THREE.CylinderGeometry(6, 5, 5, 12), mP, sx, 92, sz, far, 0xb9c6d8); yield;
  add(new THREE.CylinderGeometry(4.2, 3.6, 3, 12), mP, sx, 116, sz, far, 0xb9c6d8); yield;
  add(new THREE.CylinderGeometry(0.6, 1.4, 34, 6), mP, sx, 147, sz, far, 0xe8ecf2); yield;
  const glowTex = glow(); yield;
  farLights(260, -600, 600, 2, 52, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

// ---------------- Rize (Doğu Karadeniz; Trabzon'dan yağmurlu ve daha yeşil): kıyıdan dimdik kalkan, baştan aşağı çay teraslı yamaçlar (sık yatay çay sıraları),
// arkada sise gömülü sivri Kaçkar dorukları (kayalık, karlı tepeler), ön tepede Rize Kalesi (dişli surlar, kare burç, bayrak), yamaca tırmanan beyaz kent;
// sağda kıyının önüne denize doldurulmuş Rize-Artvin Havalimanı: düz gri set, pist, apron ve LED'li çay bardağı kulesi (ayrı malzeme: yağmurda da parlar).
// Ara sıra pistten bir uçak kalkıp kentin üstünden tırmanarak uzaklaşır (tickFar) ----------------
const RZ_FAC = [0xf6f4ee, 0xf1ece0, 0xe6e2d6, 0xf4efe2, 0xdfe6e6, 0xefe2c8], RZ_ROOF = [0x8a8f93, 0xa8473f, 0x6f7a80, 0x9a4a3c];
let farPlane = null; // { g, t, wait }: ufukta kalkan uçak
// Mersin: Akdeniz'in sıcak, puslu ikindisi. Arkada uzun mavi-gri Toroslar (zirvelerde az kar), önde dümdüz kıyı ovası: sık, yüksek, beyaz apartmanlar;
// ortada Mersin Metropol kulesi; solda limanın kırmızı-beyaz konteyner vinçleri, sağda kıyıda Soli'nin sütunları; sağ açıkta adacığında Kızkalesi, kıyıda Korykos
const MS_FAC = [0xf7f4ec, 0xf1ece0, 0xeae2d0, 0xf4e9d4, 0xe6e2da, 0xdfe8ec], MS_ROOF = [0xd8d2c4, 0xc9c2b2, 0xa8473f];
function* buildMersin() {
  const mP = paint(), ST = 0xd8c6a0, ST2 = 0xbfa982; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [30, 10, 6, 3], { far: 0xa6b0bc, near: 0x9aa47e }, { facades: MS_FAC, roofs: MS_ROOF, roofP: 0.1 }); yield;
  // Toroslar: uzun, sırtlı, mavi-gri; yalnız en yüksek doruklarda kar
  const peaks = []; yield;
  for (let x = -700, y = 74; x <= 700; x += rand(12, 26)) { y = Math.max(52, Math.min(112, y + rand(-12, 12) + (80 - y) * 0.15)); peaks.push([x, y]); } yield;
  const mtn = new THREE.Shape(); mtn.moveTo(-700, -5); for (const [x, y] of peaks) mtn.lineTo(x, y); mtn.lineTo(700, -5); yield;
  add(new THREE.ShapeGeometry(mtn), mP, 0, 0, -490, far, (x, y) => (y > 64 ? 0xb4bccb : 0x96a2b4)); yield;
  const SNOW = 98, line = peaks.map(([, y]) => Math.min(y, SNOW + rand(-4, 4))), sv = []; yield;
  for (let i = 0; i < peaks.length - 1; i++) {
    const [x0, t0] = peaks[i], [x1, t1] = peaks[i + 1], b0 = line[i], b1 = line[i + 1];
    if (t0 <= b0 && t1 <= b1) continue;
    sv.push(x0, b0, 0, x1, b1, 0, x1, t1, 0, x0, b0, 0, x1, t1, 0, x0, t0, 0);
  } yield;
  if (sv.length) { const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sv, 3)); sg.computeVertexNormals(); add(sg, mP, 0, 0, -489, far, 0xf8fafd); } yield;
  farHaze(-480, 46, 0.8); farHaze(-450, 18); farHaze(-415, 10, 0.6); yield;
  // kıyı ovası: alçak, kumlu kıyı şeridi
  add(new THREE.BoxGeometry(1300, 2, 3), mP, 0, 0.4, -383, far, 0xe2d2aa); yield;
  // apartmanlar: arkada çok yüksek sıra, önde orta boy (düz damlı, beyaz)
  yield* farTown(mP, -398, 14, 34, 1, -600, 600, far, 0.04, { facades: MS_FAC, roofs: MS_ROOF, roofP: 0.05 }); yield;
  yield* farTown(mP, -392, 6, 18, 1, -600, 600, far, 0.08, { facades: MS_FAC, roofs: MS_ROOF, roofP: 0.1 }); yield;
  yield* farTown(mP, -387, 3, 8, 1, -600, 600, far, 0.2, { facades: MS_FAC, roofs: MS_ROOF, roofP: 0.25 }); yield;
  // kordon palmiyeleri
  const pk = new Kit(); yield;
  for (let x = -600; x < 600; x += rand(9, 16)) {
    if (x > -330 && x < -170) continue; // liman
    const h = rand(7, 10); pk.add(new THREE.CylinderGeometry(0.3, 0.45, h, 5), 0x8a6a48, x, h / 2, 0);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; pk.add(new THREE.BoxGeometry(4.2, 0.25, 0.9), 0x4f8a3e, x + Math.cos(a) * 1.8, h - 0.5, Math.sin(a) * 1.8, 0, -a, -0.35); }
  } yield;
  add(yield* pk.buildSteps(), mP, 0, 0, -384.5); yield;
  // Mersin Metropol: ince, yüksek cam kule; tepede taç ve sivri uç
  const mx = 30, mz = -394; yield;
  add(new THREE.CylinderGeometry(5, 5.8, 92, 8), mP, mx, 46, mz, far, (x, y) => (Math.floor((y + 46) / 3) % 2 ? 0x7b9cba : 0xd5dce2)); yield;
  add(new THREE.CylinderGeometry(6.4, 5.2, 5, 8), mP, mx, 94, mz, far, 0xe8ecef); yield;
  add(new THREE.ConeGeometry(1.4, 22, 8), mP, mx, 107, mz, far, 0xdfe4e8); yield;
  // liman: rıhtım, istif konteynerler, kırmızı-beyaz konteyner vinçleri
  const pt = new Kit(), CC = [0xc8352e, 0x2f6fb4, 0x2e8a52, 0xe0a030, 0x8a8f93]; yield;
  pt.add(new THREE.BoxGeometry(170, 2.4, 10), 0xa8a49a, -250, 0.6, 2); yield;
  for (let x = -330; x < -175; x += 4.2) for (let r = 0; r < 1 + ((Math.random() * 3) | 0); r++) pt.add(new THREE.BoxGeometry(3.8, 2.4, 2.4), pick(CC), x, 3 + r * 2.5, rand(-1, 4)); yield;
  for (const x of [-310, -270, -230, -195]) {
    for (const dz of [-2.5, 2.5]) for (const dx of [-3, 3]) pt.add(new THREE.BoxGeometry(0.8, 26, 0.8), 0xc8352e, x + dx, 14, dz + 3);
    pt.add(new THREE.BoxGeometry(7.6, 1.4, 6.6), 0xf2efe6, x, 26, 3).add(new THREE.BoxGeometry(1.4, 1.4, 40), (f, y) => 0xc8352e, x, 24, -6);
  } yield;
  add(yield* pt.buildSteps(), mP, 0, 0, -379); yield;
  // Soli: sağda kıyıda sütun sırası (kimi tam boy, kimi kırık)
  const sk = new Kit(); yield;
  for (let i = 0; i < 18; i++) { const x = 250 + i * 6.5, full = Math.random() < 0.7, h = full ? 15 : rand(4, 10); sk.add(new THREE.CylinderGeometry(1.1, 1.2, h, 8), 0xe8dcc4, x, h / 2 + 1, 0); if (full) sk.add(new THREE.BoxGeometry(3, 1.2, 3), 0xe8dcc4, x, h + 1.6, 0); } yield;
  add(yield* sk.buildSteps(), mP, 0, 0, -385); yield;
  // Kızkalesi: sağ açıkta kayalık adacıkta sur dörtgeni ve burçlar; kıyıda Korykos kalesinin surları
  const kk = new Kit(), KX = 470; yield;
  kk.add(new THREE.BoxGeometry(46, 2.4, 22), 0x8a8276, KX, 0.2, 0); yield;
  for (const [x, z, w, d] of [[0, 9, 40, 2], [0, -9, 40, 2], [-20, 0, 2, 18], [20, 0, 2, 18]]) kk.add(new THREE.BoxGeometry(w, 9, d), ST, KX + x, 5, z); yield;
  for (const [x, z] of [[-20, 9], [20, 9], [-20, -9], [20, -9], [0, 9]]) kk.add(new THREE.CylinderGeometry(3.4, 3.8, 13, 10), ST2, KX + x, 6.5, z); yield;
  for (let x = -19; x <= 19; x += 2.6) kk.add(new THREE.BoxGeometry(1.4, 1.4, 2), ST, KX + x, 10.2, 9); yield;
  add(yield* kk.buildSteps(), mP, 0, 0, -366); yield;
  add(new THREE.BoxGeometry(60, 7, 3), mP, 420, 4.5, -386, far, ST2); yield;
  for (const x of [392, 420, 448]) add(new THREE.BoxGeometry(6, 11, 4), mP, x, 6.5, -386, far, ST); yield;
  const glowTex = glow(); yield;
  farLights(170, -600, 600, 1, 34, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

function* buildRize() {
  const mP = paint(), ST = 0xb8ac94, ST2 = 0x9c9078; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [46, 16, 24, 9], { far: 0x557a68, near: 0x2f6a3c }, { facades: RZ_FAC, roofs: RZ_ROOF, roofP: 0.7 }); yield;
  const row = (fy, z, col) => { // tek parça sırt silüeti
    const sh = new THREE.Shape(); sh.moveTo(-620, -5);
    for (let x = -620; x <= 620; x += 5) sh.lineTo(x, fy(x));
    sh.lineTo(620, -5);
    add(new THREE.ShapeGeometry(sh), mP, 0, 0, z, far, col);
  }; yield;
  // Kaçkarlar: sivri, kayalık doruklar; tepeler karlı; eteği kalın sise gömülü
  const peak = x => Math.max(0, 1 - Math.abs(((x * 0.0105 + 0.4) % 2 + 2) % 2 - 1) * 1.6); yield;
  const backY = x => 64 + 34 * peak(x) ** 1.4 + 16 * peak(x * 1.9 + 70) ** 1.6 + 5 * Math.sin(x * 0.09) * peak(x); yield;
  row(backY, -442, (x, y) => (y > 96 ? 0xf2f5f4 : y > 86 ? 0x9aa29c : y > 74 ? 0x6f8478 : 0x4f7262)); yield;
  mistBand(-439, 66, 26, 0.9); yield;
  mistBand(-439, 88, 8, 0.45); yield;
  // orta sırt: baştan aşağı çay terasları (sık yatay sıralar, açık-koyu yeşil), sırtın üstü koyu orman
  const midY = x => 44 + 15 * Math.sin(x * 0.012 + 0.6) + 9 * Math.sin(x * 0.037 + 1.4) + 3 * Math.sin(x * 0.12); yield;
  row(midY, -423, (x, y) => (y > 30 ? 0x2a5a34 : 0x2f6a36)); yield;
  // çay sıraları: sırt silüeti tek parça (içinde köşe yok, renk çizgisi çizilemez); her sıra yamacın önünde ayrı ince şerit, eşyükselti boyunca
  const teaRows = (fy, z, ranges, y0, step, c1, c2) => {
    const k = new Kit();
    for (let y = y0, i = 0; ; y += step * rand(0.8, 1.2), i++) {
      let any = false;
      for (const [x0, x1] of ranges) for (let x = x0 + rand(0, 10); x < x1;) { // sıra parça parça: bahçeler arası boşluk, her parça biraz yukarı aşağı (cetvel çizgisi gibi durmasın)
        if (fy(x) - 3 < y) { x += 6; continue; }
        let e = x; const lim = Math.min(x1, x + rand(14, 46)); while (e < lim && fy(e) - 3 > y) e += 4;
        if (e - x > 6) { k.add(new THREE.BoxGeometry(e - x, step * rand(0.38, 0.5), 0.6), i % 3 ? c1 : c2, (x + e) / 2, y + rand(-0.5, 0.5), 0, 0, 0, rand(-0.012, 0.012)); any = true; }
        x = e + rand(1.5, 7);
      }
      if (!any) break;
    }
    add(k.build(), mP, 0, 0, z);
  }; yield;
  teaRows(midY, -421.5, [[-540, -300], [-210, -20], [70, 270], [370, 540]], 6, 2.8, 0x8fd056, 0x7cc44c); yield;
  mistBand(-420, 46, 14, 0.65); yield;
  // ön sıra: kıyıdan dik yamaç; ortada Rize Kalesi'nin tepesi, yamaçta da çay sıraları
  const kx = -40; yield;
  const hillY = x => 12 + 26 * Math.exp(-(((x - kx) / 46) ** 2)) + 16 * Math.exp(-(((x + 230) / 90) ** 2)) + 12 * Math.exp(-(((x - 250) / 120) ** 2)) + Math.sin(x * 0.06) * 1.6; yield;
  const tea = x => (x > -380 && x < -95) || (x > 10 && x < 230); yield;
  row(hillY, -405, (x, y) => (y < 9 ? 0x3f8236 : 0x2f6e32)); yield;
  teaRows(hillY, -403.6, [[-380, -95], [10, 230]], 9, 2.2, 0x96d65a, 0x84ca50); yield;
  // Rize Kalesi: tepede dişli sur, köşelerde kule, ortada kare burç ve bayrak
  const ky = hillY(kx) - 1.5, kz = -402; yield;
  add(new THREE.BoxGeometry(34, 6, 3), mP, kx, ky + 3, kz, far, ST); yield;
  for (let x = -16; x <= 16; x += 2.4) add(new THREE.BoxGeometry(1.3, 1.4, 3), mP, kx + x, ky + 6.7, kz, far, ST); yield;
  for (const dx of [-17, 17]) { add(new THREE.BoxGeometry(5, 10, 4), mP, kx + dx, ky + 5, kz, far, ST2); for (const d2 of [-1.6, 1.6]) add(new THREE.BoxGeometry(1.4, 1.4, 4), mP, kx + dx + d2, ky + 10.7, kz, far, ST2); } yield;
  add(new THREE.BoxGeometry(8, 15, 5), mP, kx + 2, ky + 7.5, kz - 1, far, ST); yield;
  for (let x = -3; x <= 3; x += 2) add(new THREE.BoxGeometry(1.3, 1.5, 5), mP, kx + 2 + x, ky + 15.7, kz - 1, far, ST); yield;
  add(new THREE.CylinderGeometry(0.2, 0.2, 6, 4), mP, kx + 2, ky + 19, kz - 1, far, 0xe8e4da); yield;
  add(new THREE.BoxGeometry(3.4, 2.2, 0.2), mP, kx + 3.8, ky + 21, kz - 1, far, 0xe30a17); yield;
  // kent: kıyıdan yamaca tırmanan beyaz-krem evler, gri ve kiremit damlar; kalenin eteğine kadar
  const town = new Kit(); yield;
  for (let r = 0; r < 8; r++) for (let x = -560; x < 70;) {
    const w = rand(4, 7), h = rand(3, 5.5), y = r * 3, top = hillY(x + w / 2) * 0.82;
    if (y + h < top && Math.random() < 0.88 - r * 0.08 && Math.abs(x - kx) > 22 - r) {
      const zz = -r * 0.9;
      town.add(new THREE.BoxGeometry(w, h + 2, 2), pick(RZ_FAC), x + w / 2, y + (h - 2) / 2, zz);
      town.add(new THREE.BoxGeometry(w + 0.6, 0.9, 2.2), pick(RZ_ROOF), x + w / 2, y + h + 0.3, zz);
      if (Math.random() < 0.6) town.add(new THREE.PlaneGeometry(0.9, 1.2), 0x4d6684, x + w * rand(0.25, 0.75), y + h * 0.55, zz + 1.3);
    }
    x += w + (Math.random() < 0.2 ? rand(3, 9) : rand(0, 1.4));
  } yield;
  add(yield* town.buildSteps(), mP, 0, 0, -398); yield;
  const trees = new Kit(); yield;
  for (let x = -600; x < 600; x += rand(5, 12)) { if (tea(x) && Math.random() < 0.7) continue; const y = hillY(x) * rand(0.6, 0.97); trees.add(new THREE.SphereGeometry(rand(2, 3.4), 6, 4), pick([0x2f6a30, 0x3a7838, 0x2a5e2e]), x, y, rand(-2, 0), 0, 0, 0, 1, 0.8, 0.6); } yield;
  add(yield* trees.buildSteps(), mP, 0, 0, -401); yield;
  // alçak bulut bantları: yağmurlu Rize, sırtların önünde yassı bulutlar
  const lowCloud = basic(PAL.cloud, { transparent: true, opacity: 0.55, depthWrite: false }); yield;
  cloudBand(lowCloud, -412, 9, [[-420, 50], [-200, 58], [-20, 44], [160, 54], [400, 48]].map(([x, y]) => [x, y, rand(60, 120), rand(3, 5.5)])); yield;
  yield* farTown(mP, -391, 3, 7, 0, -600, 60, far, 0.15, { facades: RZ_FAC, roofs: RZ_ROOF, roofP: 0.75 }); yield;
  // havalimanı: kıyının önüne denize doldurulmuş uzun gri set (taş kıyılı), pist ve çizgiler, apron, küçük terminal
  const ap = new Kit(), AX0 = 18, AX1 = 420, AZ = -381; yield;
  ap.add(new THREE.BoxGeometry(AX1 - AX0, 2.2, 12), 0x9a9890, (AX0 + AX1) / 2, 0.4, 0); yield;
  for (let x = AX0; x < AX1; x += rand(3, 5)) ap.add(new THREE.BoxGeometry(rand(2.5, 4), 1.6, 1.4), pick([0x6f6b62, 0x8a857a, 0x7a766c]), x, 0.2, 6.2); yield;
  ap.add(new THREE.BoxGeometry(AX1 - AX0 - 20, 0.1, 4), 0x3d4046, (AX0 + AX1) / 2, 1.55, 1); yield;
  for (let x = AX0 + 16; x < AX1 - 12; x += 9) ap.add(new THREE.BoxGeometry(4.5, 0.12, 0.4), 0xf4f4ee, x, 1.62, 1); yield;
  ap.add(new THREE.BoxGeometry(26, 4, 4), 0xe8e6e0, 110, 3.4, -3.5).add(new THREE.BoxGeometry(26.4, 0.6, 4.4), 0x3f6f9a, 110, 5.6, -3.5).add(new THREE.BoxGeometry(24, 1.6, 0.2), 0x4d6684, 110, 3.4, -1.4); yield;
  add(yield* ap.buildSteps(), mP, 0, 0, AZ); yield;
  // çay bardağı kule: LED dokulu tek gövde (ufukta yağmurda da kırmızı-beyaz parlar), kırmızı tabak
  const TX = 46, TS = 1.9; yield;
  add(new THREE.CylinderGeometry(4.2 * TS / 1.9, 3.6 * TS / 1.9, 0.8, 20), mP, TX, 1.9, AZ - 1, far, 0xc8241c); yield;
  const led = new THREE.MeshBasicMaterial({ map: teaGlassFarTex(), fog: false }); yield;
  const tw = new THREE.Mesh(new THREE.LatheGeometry(teaGlassProfile().map(p => new THREE.Vector2(p.x * TS, p.y * TS)), 24), led); tw.position.set(TX, 2.2, AZ - 1); tw.renderOrder = 1; far.add(tw); yield;
  // sis tülü: bardağın önünde havanın renginde yarı saydam kılıf (applyWeather: siste kalın, yağmurda ince, açıkta yok); bardak puslu ama yine ışıl ışıl
  teaMist = new THREE.Mesh(new THREE.LatheGeometry(teaGlassProfile().map(p => new THREE.Vector2(p.x * TS * 1.04 + 0.15, p.y * TS)), 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false })); yield;
  teaMist.position.copy(tw.position); teaMist.renderOrder = 2; far.add(teaMist); applyMist(); yield;
  // uçak: pistin doğu ucunda bekler, batıya koşar, kalkar, kentin üstünden tırmanıp kaybolur; sonra yeniden pistte belirir
  const pm = new THREE.Mesh(planeGeo().clone(), basic(0xffffff)); pm.renderOrder = 1; pm.rotation.y = Math.PI / 2; pm.scale.setScalar(1.6); pm.position.y = -1.6; yield; // oyundaki uçağın aynısı, burnu -x
  const pg = new THREE.Group(); pg.add(pm); pg.position.set(AX1 - 20, 1.6, AZ + 1); far.add(pg); yield;
  farPlane = { g: pg, t: 0, wait: rand(4, 10), x0: AX1 - 20, z: AZ + 1 }; yield;
  const glowTex = glow(); yield;
  farLights(150, -560, 60, 1, 24, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}
// ufuk uçağı: bekle → pistte hızlan → kalk → tırman (sola, kentin üstünden) → kaybol → yeniden bekle. Yalnız Rize ufkunda
export function tickFar(dt) {
  const p = farPlane;
  if (!p || farCity !== 'rize') return;
  if (p.wait > 0) { p.wait -= dt; p.g.position.set(p.x0, 1.6, p.z); p.g.rotation.z = 0; p.g.visible = true; p.v = 0; return; }
  p.v = Math.min(70, (p.v || 0) + dt * 9);
  const g = p.g;
  g.position.x -= p.v * dt;
  if (p.v > 34) { g.position.y += (p.v - 34) * 0.32 * dt; g.rotation.z = -Math.min(0.2, (p.v - 34) * 0.012); } // burun (-x) kalkar
  if (g.position.x < -700 || g.position.y > 220) { p.wait = rand(14, 30); g.visible = false; }
}

// Uzak dekor yüzlerce küçük parçadan kurulur (her biri ayrı çizim çağrısı: telefonu en çok yoran şey).
// Kurulduktan sonra aynı malzemeyi paylaşan opak, sabit parçalar tek gövdede birleşir; kayan gemiler (farShips) ayrı kalır.
// Malzeme grubu başına bir adım (Muğla'da tek seferde ~30 ms sürüyordu); araya başka şehir girerse yarım bırakılır.
function* mergeFar(id) {
  far.updateMatrixWorld(true);
  const inv = far.matrixWorld.clone().invert(), groups = new Map(), moving = new Set();
  for (const s of farShips) s.traverse(o => moving.add(o));
  far.traverse(o => {
    if (!o.isMesh || moving.has(o) || o.material.transparent || Array.isArray(o.material) || o.renderOrder) return;
    if (!groups.has(o.material)) groups.set(o.material, []);
    groups.get(o.material).push(o);
  });
  const m4 = new THREE.Matrix4();
  for (const [mat, list] of groups) {
    if (list.length < 2) continue;
    yield; if (farCity !== id) return;
    const names = mat.map ? ['position', 'uv'] : ['position'];
    if (mat.vertexColors) names.push('color');
    const parts = [];
    for (const o of list) {
      if (names.some(n => !o.geometry.attributes[n])) continue;
      const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld));
      parts.push({ o, g }); yield; if (farCity !== id) return; // her parçadan sonra durulabilir
    }
    if (parts.length < 2) continue;
    const merged = new THREE.BufferGeometry();
    for (const n of names) {
      const size = parts[0].g.attributes[n].itemSize, arr = new Float32Array(parts.reduce((t, p) => t + p.g.attributes[n].count * size, 0));
      let off = 0;
      for (const p of parts) { const a = p.g.attributes[n].array; arr.set(a, off); off += a.length; }
      merged.setAttribute(n, new THREE.BufferAttribute(arr, size)); yield; if (farCity !== id) return;
    }
    merged.computeBoundingSphere();
    for (const p of parts) { p.g.dispose(); p.o.geometry.dispose(); p.o.removeFromParent(); }
    far.add(new THREE.Mesh(merged, mat));
  }
}

// şehir değişince uzak dekor baştan kurulur (yalnız menüde, uçuşta asla). Renkler İstanbul'un üstüne yazılır.
const BASE_PAL = { ...PAL };
const CITY_PAL = {
  istanbul: {},
  izmir: { // Ege ikindisi: açık mavi gök, altın ufuk, lacivert körfez, sarı-zeytin tepeler
    skyTop: 0x5b8ccc, skyMid: 0x9fc3e3, skyLow: 0xf5d3a6, horizon: 0xffe4b4, fog: 0xf1dcc2, sun: 0xfff3d4,
    seaDeep: 0x0b4f84, seaShallow: 0x2e9cc0, seaSky: 0xcfe7f1, seaFar: 0xa7c9dd,
    hillFar: 0xcbb79c, hillNear: 0xab9877, city: 0x9a8e93, cityFar: 0xb4a9ab, bridge: 0x8fa2b8, tower: 0xa58a78,
    cloud: 0xfff2de, cloud2: 0xf2d8c4, hemiSky: 0xfff0dc, hemiGround: 0x587aa0, sunLight: 0xffd6a6,
  },
  antalya: { // Akdeniz öğleden sonrası: derin mavi gök, berrak açık turkuaz sığ su, mavi-gri Toroslar, krem falezler
    skyTop: 0x3f8ad6, skyMid: 0x8cc6ee, skyLow: 0xd9f0f5, horizon: 0xf6f1de, fog: 0xdcecf0, sun: 0xfffbe8,
    seaDeep: 0x0a78a6, seaShallow: 0x5fe6dc, seaSky: 0xdaf6f8, seaFar: 0xa9dfe8,
    hillFar: 0xa9b7c6, hillNear: 0x8b9c88, city: 0xa99e93, cityFar: 0xc4bdb6, bridge: 0x9fb6c6, tower: 0xa86a52,
    cloud: 0xffffff, cloud2: 0xeaf2f8, hemiSky: 0xf2f8ff, hemiGround: 0x4f8fa8, sunLight: 0xfff0d0,
  },
  mugla: { // Ege ikindisi (Bodrum): berrak koyu mavi gök, lacivertten turkuaza deniz, kuru okra-zeytin tepeler, bembeyaz evler
    skyTop: 0x2a6fcc, skyMid: 0x78b4ea, skyLow: 0xcfe7f6, horizon: 0xf2f1e2, fog: 0xd8e8f0, sun: 0xfffbea,
    seaDeep: 0x0a5a9c, seaShallow: 0x36c8d2, seaSky: 0xd3edf6, seaFar: 0x9cc8e4,
    hillFar: 0xc2b08c, hillNear: 0x9a9468, city: 0xb1a99a, cityFar: 0xcac2b6, bridge: 0x9fb6c6, tower: 0xc9ab7a,
    cloud: 0xffffff, cloud2: 0xeef4fa, hemiSky: 0xf4f8ff, hemiGround: 0x4a86b0, sunLight: 0xfff2d6,
  },
  canakkale: { // Kuzey Ege (Boğaz): berrak ve serin mavi gök, rüzgârlı beyaz bulutlar, koyu mavi-yeşil akıntılı su, yeşil-kahve Gelibolu tepeleri
    skyTop: 0x2f6cbc, skyMid: 0x7fb1de, skyLow: 0xd2e5f0, horizon: 0xeaf0ea, fog: 0xd0e0e8, sun: 0xfffaf0,
    seaDeep: 0x0b4766, seaShallow: 0x23908f, seaSky: 0xcde4ee, seaFar: 0x8fb7c6,
    hillFar: 0x9aa88a, hillNear: 0x6f8158, city: 0xa69c90, cityFar: 0xc0bab2, bridge: 0xc8202a, tower: 0xc8202a,
    cloud: 0xffffff, cloud2: 0xe4edf4, hemiSky: 0xeef6ff, hemiGround: 0x3f7c8a, sunLight: 0xfff4e0,
  },
  trabzon: { // Doğu Karadeniz: serin gri-mavi gök, yumuşak bulutlar, koyu yeşil-mavi deniz, gür yeşil dağlar; kasvetli değil, berrak
    skyTop: 0x5a82ad, skyMid: 0x9db8d0, skyLow: 0xd5e0e6, horizon: 0xe2e8e4, fog: 0xcbd8dc, sun: 0xfff6e8,
    seaDeep: 0x0c3e4e, seaShallow: 0x1f7a74, seaSky: 0xc2d4da, seaFar: 0x84a4aa,
    hillFar: 0x6f8f78, hillNear: 0x4a7a4f, city: 0x9a9a92, cityFar: 0xb6b8b2, bridge: 0x9aa8b2, tower: 0x8a8f8a,
    cloud: 0xf6f8f9, cloud2: 0xe2e8ec, hemiSky: 0xe8eff4, hemiGround: 0x3b6f6c, sunLight: 0xfff0dc,
  },
  rize: { // Doğu Karadeniz, yağmurlu: Trabzon'dan daha nemli, yeşile çalan gri gök, alçak bulutlar, koyu yeşil-mavi deniz; dağlar gür yeşil, çay terasları parlak
    skyTop: 0x587a96, skyMid: 0x9ab4c0, skyLow: 0xcfdcdc, horizon: 0xdfe6e0, fog: 0xc6d4d4, sun: 0xfff6ea,
    seaDeep: 0x0a4248, seaShallow: 0x1c7a68, seaSky: 0xc0d4d2, seaFar: 0x80a8a2,
    hillFar: 0x5f8670, hillNear: 0x3a7240, city: 0x9a9a92, cityFar: 0xb6b8b2, bridge: 0x9aa8b2, tower: 0x8a8f8a,
    cloud: 0xf2f5f5, cloud2: 0xdce4e6, hemiSky: 0xe4eef0, hemiGround: 0x356c58, sunLight: 0xfff0dc,
  },
  mersin: { // Akdeniz'in sıcak ikindisi: puslu açık mavi gök, kremsi sıcak ufuk, berrak turkuazdan laciverte deniz, mavi-gri Toroslar, bembeyaz kent
    skyTop: 0x3d84d0, skyMid: 0x92c2ea, skyLow: 0xe2ecee, horizon: 0xf6ecd4, fog: 0xe4e8e2, sun: 0xfffaea,
    seaDeep: 0x0a5f98, seaShallow: 0x3ccfd0, seaSky: 0xd8eef4, seaFar: 0xa2d0e0,
    hillFar: 0xa6b0bc, hillNear: 0x9aa47e, city: 0xb4ada0, cityFar: 0xccc6ba, bridge: 0x9fb6c6, tower: 0xc8b48c,
    cloud: 0xffffff, cloud2: 0xeef4f8, hemiSky: 0xf4f8ff, hemiGround: 0x4a9ab0, sunLight: 0xfff0d2,
  },
  kyoto: { // Kyoto Tango kıyısı ilkbahar sabahı: açık mavi gök, pembe-krem ufuk, derin mavi-yeşil deniz, koyu yeşil ormanlı dağlar, koyu kiremitli kasaba
    skyTop: 0x4a86c8, skyMid: 0x9cc4e6, skyLow: 0xf0d4dc, horizon: 0xfbe6e0, fog: 0xdfe4e8, sun: 0xfff6ec,
    seaDeep: 0x0e4a6a, seaShallow: 0x2f8a96, seaSky: 0xdce8f0, seaFar: 0x92b8c8,
    hillFar: 0x6a8a76, hillNear: 0x4f7a48, city: 0x8a8278, cityFar: 0xa8a49a, bridge: 0xe0452a, tower: 0x8a3a2a,
    cloud: 0xffffff, cloud2: 0xf4e8ee, hemiSky: 0xf2f6ff, hemiGround: 0x3f7a6a, sunLight: 0xfff0e2,
  },
  hamburg: { // kış sabahı: buz mavisi gök, şeftali ufuk, çelik mavisi deniz
    skyTop: 0x5a94c8, skyMid: 0xb4d4e8, skyLow: 0xf8e4d8, horizon: 0xfcd8c0, fog: 0xe8e4ec, sun: 0xfff4dc,
    seaDeep: 0x1f4e78, seaShallow: 0x3f8aa8, seaSky: 0xe0e4ec, seaFar: 0x9ab0c4,
    hillFar: 0xa8b8cc, hillNear: 0x7a9c88, city: 0xf4d8a8, cityFar: 0xe8d8cc, bridge: 0xc0c4cc, tower: 0xb0583e,
    cloud: 0xfdfaff, cloud2: 0xe4dce8, hemiSky: 0xf4f6ff, hemiGround: 0x8a8ca0, sunLight: 0xffecd4,
  },
  barselona: { // portakal altını akşamüstü: turkuaz gök, bal rengi ufuk, derin mavi Akdeniz
    skyTop: 0x3a8ac8, skyMid: 0x9acce0, skyLow: 0xfce0b0, horizon: 0xffc888, fog: 0xf4dcc0, sun: 0xfff0b0,
    seaDeep: 0x165a98, seaShallow: 0x34a8b8, seaSky: 0xf0dcc4, seaFar: 0x9ab0c0,
    hillFar: 0xb0a0b8, hillNear: 0x9aa868, city: 0xf4d09a, cityFar: 0xf8e4c4, bridge: 0xd8bc8c, tower: 0xe0bc8c,
    cloud: 0xfff6ea, cloud2: 0xfcd4b4, hemiSky: 0xfff4e4, hemiGround: 0x9a8464, sunLight: 0xffe2b0,
  },
  londra: { // gümüş bulutlu altın öğleden sonra: çelik mavisi gök, bal rengi ufuk, yeşilimsi ırmak
    skyTop: 0x5a7ea8, skyMid: 0xa8bccc, skyLow: 0xe8dcc4, horizon: 0xffe2a8, fog: 0xdcdcd4, sun: 0xfff0c0,
    seaDeep: 0x2c5a6c, seaShallow: 0x5a9498, seaSky: 0xdce0dc, seaFar: 0x9ab0b4,
    hillFar: 0xa0a8b8, hillNear: 0x86a478, city: 0xd8c4a8, cityFar: 0xe8dcc8, bridge: 0x5aa0c8, tower: 0xe0c890,
    cloud: 0xf4f2ee, cloud2: 0xc8ccd4, hemiSky: 0xf0f2f4, hemiGround: 0x8a8678, sunLight: 0xffe8c0,
  },
  nice: { // Akdeniz öğlesi: derin mavi gök, şeftali ufuk, turkuaz koy
    skyTop: 0x2a7ad8, skyMid: 0x82c0f0, skyLow: 0xe4f0f0, horizon: 0xffe8c8, fog: 0xe0ecf0, sun: 0xfffbe0,
    seaDeep: 0x1260b0, seaShallow: 0x2ab8cc, seaSky: 0xd4ecf4, seaFar: 0x88b4d4,
    hillFar: 0x9ab0cc, hillNear: 0x86a870, city: 0xf8d0b0, cityFar: 0xfbe8d0, bridge: 0xe0c8a8, tower: 0xe8cca0,
    cloud: 0xffffff, cloud2: 0xf4ecf0, hemiSky: 0xf0f8ff, hemiGround: 0x9a8c74, sunLight: 0xfff4d8,
  },
  saintmichel: { // inci sabahı: açık mavi gök, krem ufuk, gümüş yeşil deniz
    skyTop: 0x5a96cc, skyMid: 0xb4d4e8, skyLow: 0xf0ece0, horizon: 0xfff0d0, fog: 0xe8eae8, sun: 0xfff8dc,
    seaDeep: 0x2a6488, seaShallow: 0x6ab4b8, seaSky: 0xe4eeee, seaFar: 0xa8c0c8,
    hillFar: 0xa8b4c4, hillNear: 0x8ab07a, city: 0xf4e8d0, cityFar: 0xfbf4ea, bridge: 0xc8bca4, tower: 0xd8ccb4,
    cloud: 0xffffff, cloud2: 0xe8ecf0, hemiSky: 0xf6faff, hemiGround: 0x9a9484, sunLight: 0xfff2d8,
  },
  paris: { // lavanta akşamüstü: eflatun gök, gül pembesi ufuk, yumuşak mavi ırmak
    skyTop: 0x6a82c8, skyMid: 0xc0b0e0, skyLow: 0xf8ccd0, horizon: 0xffe0c0, fog: 0xf0d8dc, sun: 0xfff0c8,
    seaDeep: 0x2a5488, seaShallow: 0x5a9ab8, seaSky: 0xecd8e4, seaFar: 0xa8a8c8,
    hillFar: 0x9a94b8, hillNear: 0x8aa878, city: 0xf2e4c8, cityFar: 0xf6ecdc, bridge: 0xb8a88a, tower: 0x8a6a56,
    cloud: 0xfff4f0, cloud2: 0xf4c8d4, hemiSky: 0xf8eef4, hemiGround: 0x8a8090, sunLight: 0xffe4c0,
  },
  hawaii: { // ada gün batımı: mor tepe, mercan orta, şeftali ufuk, turkuaz deniz
    skyTop: 0x6a5ab8, skyMid: 0xf09a90, skyLow: 0xffc890, horizon: 0xffe09a, fog: 0xf6c4a0, sun: 0xffe890,
    seaDeep: 0x14588a, seaShallow: 0x2ac0b8, seaSky: 0xf6c8a8, seaFar: 0xc8a0a0,
    hillFar: 0x6a7a9a, hillNear: 0x4a9a68, city: 0xf8d8b0, cityFar: 0xf6ecd8, bridge: 0xb88a50, tower: 0xfbf2e0,
    cloud: 0xfff0e0, cloud2: 0xffb8a0, hemiSky: 0xfce8dc, hemiGround: 0x8a7078, sunLight: 0xffd8a8,
  },
  sanfrancisco: { // altın öğle sonrası: süt mavisi gök, ufukta ballı sis, lacivert yeşil körfez
    skyTop: 0x4a8ad0, skyMid: 0xa8d0e8, skyLow: 0xf4ecdc, horizon: 0xffe4b0, fog: 0xf0e6d6, sun: 0xfff0c0,
    seaDeep: 0x1a5a80, seaShallow: 0x3a9aa8, seaSky: 0xe0ece8, seaFar: 0x98bcc0,
    hillFar: 0xc8b48a, hillNear: 0xa8a868, city: 0xf6b8c0, cityFar: 0xfbf6ea, bridge: 0xe2553a, tower: 0xf2ece0,
    cloud: 0xffffff, cloud2: 0xf4ece4, hemiSky: 0xfaf8f4, hemiGround: 0x9a9078, sunLight: 0xffecc0,
  },
  neworleans: { // mor altın akşamüstü: leylak gök, ufukta altın, yeşil mavi nehir
    skyTop: 0x5a5ac8, skyMid: 0xb89ad8, skyLow: 0xf6c8c0, horizon: 0xffd080, fog: 0xecd0cc, sun: 0xffe0a0,
    seaDeep: 0x2a5a78, seaShallow: 0x4a9a8e, seaSky: 0xf0d0d4, seaFar: 0xa8a8b8,
    hillFar: 0xa898b8, hillNear: 0x7a9a88, city: 0xf08a6a, cityFar: 0xf6ecd8, bridge: 0x8a94ac, tower: 0xf6ecd8,
    cloud: 0xfff0e8, cloud2: 0xf0c8d4, hemiSky: 0xfaf0ff, hemiGround: 0x8a7a80, sunLight: 0xffe0b0,
  },
  newyork: { // berrak sabah: serin mavi gök, ufukta pembe şeftali, çelik mavisi su
    skyTop: 0x3a78d8, skyMid: 0x94c4f0, skyLow: 0xe8e4ee, horizon: 0xffd8c0, fog: 0xdfe2ea, sun: 0xfff0d0,
    seaDeep: 0x16508e, seaShallow: 0x2f96b8, seaSky: 0xd4e4f2, seaFar: 0x8ab4cc,
    hillFar: 0xb0c4dc, hillNear: 0x93acc8, city: 0xc89a7a, cityFar: 0xb8c4d4, bridge: 0xb89a7a, tower: 0xd8c8ac,
    cloud: 0xffffff, cloud2: 0xf0e4ea, hemiSky: 0xf0f6ff, hemiGround: 0x8a8e9a, sunLight: 0xffeed0,
  },
  salvador: { // altın akşamüstü: şeftali ve mercan gök, ılık turkuaz körfez
    skyTop: 0x4a8ad0, skyMid: 0xf4b8a0, skyLow: 0xffe0b0, horizon: 0xffd08a, fog: 0xfadcbc, sun: 0xffe0a0,
    seaDeep: 0x14548a, seaShallow: 0x28b0b4, seaSky: 0xffdcbc, seaFar: 0xc8a8a0,
    hillFar: 0xd8b4a8, hillNear: 0xb09a78, city: 0xf2c8a0, cityFar: 0xfbf6ea, bridge: 0xf6ead0, tower: 0xfbf6ea,
    cloud: 0xfff0e0, cloud2: 0xf8d0bc, hemiSky: 0xfff0e0, hemiGround: 0x9a8060, sunLight: 0xffe0ac,
  },
  iguacu: { // açık öğle: tertemiz mavi gök, sisli beyaz ufuk, cam göbeği su
    skyTop: 0x2f8ee0, skyMid: 0x8ed0f4, skyLow: 0xe2f6f4, horizon: 0xfff4d0, fog: 0xdcf2f0, sun: 0xfff8d8,
    seaDeep: 0x0f6a9a, seaShallow: 0x2ccaca, seaSky: 0xe0f8f6, seaFar: 0x8ad0d4,
    hillFar: 0xa8d8b8, hillNear: 0x62b478, city: 0xf0a8a0, cityFar: 0xfbf6ea, bridge: 0xb88a5a, tower: 0xfbf6ea,
    cloud: 0xffffff, cloud2: 0xe6f4f6, hemiSky: 0xf4fcff, hemiGround: 0x6a9a64, sunLight: 0xfff4d8,
  },
  manaus: { // yağmur sonrası: ılık yeşil altın gök, orman yeşili derin ırmak
    skyTop: 0x3f9ab8, skyMid: 0x9ad4cc, skyLow: 0xe4f2cc, horizon: 0xffe8a0, fog: 0xd2e8cc, sun: 0xfff0b0,
    seaDeep: 0x17544e, seaShallow: 0x3aa884, seaSky: 0xd8f0cc, seaFar: 0x84bca0,
    hillFar: 0xa8d4b0, hillNear: 0x5fa86a, city: 0xf2c8a0, cityFar: 0xfbf6ea, bridge: 0xe8e4da, tower: 0xe89a90,
    cloud: 0xfffdf0, cloud2: 0xe6ecd6, hemiSky: 0xf4fbe6, hemiGround: 0x5a8a50, sunLight: 0xffecb8,
  },
  rio: { // parlak öğleden sonra: canlı mavi gök, şeftali ufuk, turkuaz su, yemyeşil dağlar
    skyTop: 0x2a84e0, skyMid: 0x82c8f0, skyLow: 0xd8f0ea, horizon: 0xffe0a8, fog: 0xd4ece4, sun: 0xfff4cc,
    seaDeep: 0x0a5a9a, seaShallow: 0x1ec0c0, seaSky: 0xd4f0f0, seaFar: 0x7ac0cc,
    hillFar: 0x9ad0a8, hillNear: 0x5fae72, city: 0xf2c8a0, cityFar: 0xfbf6ea, bridge: 0x9aa08c, tower: 0xfbf6ea,
    cloud: 0xffffff, cloud2: 0xe4f2f4, hemiSky: 0xf2faff, hemiGround: 0x7a9a6a, sunLight: 0xfff0cc,
  },
  asvan: { // Nubya akşamüstü: derin mavi gök, turuncu ufuk, lacivert duru ırmak, altın kumul
    skyTop: 0x2a6ac0, skyMid: 0x8ab4d8, skyLow: 0xf8d09a, horizon: 0xffbe78, fog: 0xf0cc9c, sun: 0xffeab8,
    seaDeep: 0x0e4a86, seaShallow: 0x2a8cb0, seaSky: 0xe4dcc8, seaFar: 0x9aaab0,
    hillFar: 0xe0a878, hillNear: 0xd09458, city: 0xf0a0a8, cityFar: 0xf2c05a, bridge: 0xb87a40, tower: 0xe0a45c,
    cloud: 0xfff4e4, cloud2: 0xfadcb8, hemiSky: 0xf8f4ee, hemiGround: 0xa07a4a, sunLight: 0xffdcac,
  },
  luksor: { // Nil'de gün doğumu: mavi-eflatun gök, pembe-turuncu ufuk, gül rengi yamaçlar, duru yeşil-mavi ırmak
    skyTop: 0x5a86c8, skyMid: 0xb8b4d8, skyLow: 0xf8c8b4, horizon: 0xffd0a0, fog: 0xf2d2bc, sun: 0xfff0d0,
    seaDeep: 0x1a5a78, seaShallow: 0x3aa09a, seaSky: 0xf0d8d0, seaFar: 0xc0a8a4,
    hillFar: 0xd8a090, hillNear: 0xc88a68, city: 0xd0a070, cityFar: 0xf0d0a0, bridge: 0xb8845a, tower: 0xe8bc88,
    cloud: 0xfff0ea, cloud2: 0xf8d0c0, hemiSky: 0xfaf0f4, hemiGround: 0x9a745a, sunLight: 0xffe4c4,
  },
  kahire: { // Nil üstünde geç ikindi: bal rengi gök, şeftali ufuk, yeşil-mavi ırmak, altın kum
    skyTop: 0x4a7ab8, skyMid: 0xd0b89a, skyLow: 0xf8cf88, horizon: 0xffc068, fog: 0xf0cf98, sun: 0xffe6a8,
    seaDeep: 0x15596a, seaShallow: 0x3a9a88, seaSky: 0xecd8b0, seaFar: 0xc0ac84,
    hillFar: 0xd8b078, hillNear: 0xc89c60, city: 0xc89a64, cityFar: 0xe6c894, bridge: 0xb88a58, tower: 0xd8a860,
    cloud: 0xfff0d8, cloud2: 0xf6d8ac, hemiSky: 0xfdf0d8, hemiGround: 0x9a7a4a, sunLight: 0xffdca4,
  },
  iskenderiye: { // Akdeniz öğleden sonrası: duru mavi gök, krem-altın ufuk, derin lacivertten turkuaza deniz, kum rengi kent
    skyTop: 0x2a78c8, skyMid: 0x8cc4e8, skyLow: 0xf2e4bc, horizon: 0xffe6a8, fog: 0xeee2c4, sun: 0xfff2d0,
    seaDeep: 0x0a4a8a, seaShallow: 0x1fa8b0, seaSky: 0xe0ecec, seaFar: 0x84b4c0,
    hillFar: 0xd8c498, hillNear: 0xc8b080, city: 0xe6d0a0, cityFar: 0xf0e0c0, bridge: 0xd2b684, tower: 0xf4e6c4,
    cloud: 0xffffff, cloud2: 0xfaf0dc, hemiSky: 0xfaf8f0, hemiGround: 0x9a8a5a, sunLight: 0xffeccc,
  },
  cinqueterre: { // Ligurya yaz öğlesi: pırıl mavi gök, beyaza yakın ufuk, cam göbeği deniz, yeşil yamaçlar
    skyTop: 0x2f86dc, skyMid: 0x86c4f0, skyLow: 0xdcecec, horizon: 0xfdf0d4, fog: 0xdcebe8, sun: 0xfffaea,
    seaDeep: 0x0a5aa0, seaShallow: 0x22b0b8, seaSky: 0xd8eef4, seaFar: 0x7ab8cc,
    hillFar: 0x8aa0b0, hillNear: 0x5a8a5a, city: 0xf0a070, cityFar: 0xf0c8a0, bridge: 0xc8b494, tower: 0xf2e4c4,
    cloud: 0xffffff, cloud2: 0xf2f6f8, hemiSky: 0xf6faff, hemiGround: 0x5a9a7a, sunLight: 0xfff4dc,
  },
  roma: { // Ostia ikindisi: sıcak altın ışık, açık gök, yeşil-mavi deniz, sarı-turuncu kent
    skyTop: 0x6a92c0, skyMid: 0xc8c8c0, skyLow: 0xf0d098, horizon: 0xffd890, fog: 0xecd4a8, sun: 0xffe8b8,
    seaDeep: 0x1a5a7a, seaShallow: 0x3a90a0, seaSky: 0xe0d8c4, seaFar: 0xb0b0a0,
    hillFar: 0xc0a070, hillNear: 0xa8884a, city: 0xd8a868, cityFar: 0xe0c090, bridge: 0xd8c8a0, tower: 0xd8c8a0,
    cloud: 0xfff8ec, cloud2: 0xf4e4c8, hemiSky: 0xfff0d8, hemiGround: 0x8a7a4a, sunLight: 0xffe4b8,
  },
  napoli: { // Napoli Körfezi parlak öğleden sonra: koyu mavi gök, sıcak sarı ufuk, derin mavi körfez, okra kent, mor-gri Vezüv
    skyTop: 0x3a7ac8, skyMid: 0x8ab8e4, skyLow: 0xe8e0c0, horizon: 0xfff0c0, fog: 0xe8e0cc, sun: 0xfff8e0,
    seaDeep: 0x0e4a8a, seaShallow: 0x2a8ab8, seaSky: 0xd8e4ec, seaFar: 0x8aa8c0,
    hillFar: 0x8a9aa8, hillNear: 0x7a8a6a, city: 0xd8a070, cityFar: 0xe0c0a0, bridge: 0xc8b898, tower: 0xc8b898,
    cloud: 0xffffff, cloud2: 0xf0ece4, hemiSky: 0xfff6e4, hemiGround: 0x6a7a5a, sunLight: 0xfff0d8,
  },
  venedik: { // Venedik lagünü altın ikindi: açık mavi gök, bal rengi ufuk, yeşil-turkuaz lagün, pastel kent, soluk leylak Alpler
    skyTop: 0x5a8ac8, skyMid: 0xa8c4e0, skyLow: 0xf4dcb4, horizon: 0xffe4b0, fog: 0xf0dcc0, sun: 0xfff0d0,
    seaDeep: 0x1e5a5a, seaShallow: 0x3a8a80, seaSky: 0xf0dcc0, seaFar: 0xa8b8a8,
    hillFar: 0xb4a8b8, hillNear: 0x9a9a8a, city: 0xd8b49a, cityFar: 0xe4cab4, bridge: 0xc8a050, tower: 0xb05a40,
    cloud: 0xfff4e0, cloud2: 0xf4e0c8, hemiSky: 0xfff0dc, hemiGround: 0x6a7a6a, sunLight: 0xffe8c8,
  },
  sapporo: { // Ishikari Körfezi kış ikindisi: berrak buz mavisi gök, soluk pembe-krem ufuk, koyu soğuk lacivert deniz, karlı mavi-gri dağlar, açık kent
    skyTop: 0x3a6ab0, skyMid: 0x92b8e0, skyLow: 0xdce8f4, horizon: 0xf4ece8, fog: 0xdfe8f0, sun: 0xfff8f0,
    seaDeep: 0x0c3456, seaShallow: 0x2a6a8a, seaSky: 0xd8e6f2, seaFar: 0x9ab4cc,
    hillFar: 0x9aa8c0, hillNear: 0x7a8a98, city: 0xb4bcc8, cityFar: 0xccd4de, bridge: 0xd8452e, tower: 0xd8452e,
    cloud: 0xffffff, cloud2: 0xe8eef6, hemiSky: 0xf0f6ff, hemiGround: 0x5a7a9a, sunLight: 0xfff2e4,
  },
  osaka: { // Osaka Körfezi altın akşamüstü: lacivertten turuncuya inen gök, altın ufuk, bakır yansımalı lacivert deniz, mor-gri kent
    skyTop: 0x34508a, skyMid: 0xc08a7a, skyLow: 0xf6b87a, horizon: 0xffd89a, fog: 0xe6c4a8, sun: 0xffe2b0,
    seaDeep: 0x173a5e, seaShallow: 0x3a6e8a, seaSky: 0xf0c8a8, seaFar: 0xb09aa0,
    hillFar: 0x8a7c94, hillNear: 0x6a7068, city: 0x968c8a, cityFar: 0xb2a8a4, bridge: 0xd8452e, tower: 0xb8b4ac,
    cloud: 0xffe4c8, cloud2: 0xf4cdb4, hemiSky: 0xfbe8d8, hemiGround: 0x5a5a7a, sunLight: 0xffd8b0,
  },
  tokyo: { // Tokyo Körfezi akşamüstü: çivit tepeden lavanta ve pembeye inen gök, şeftali ufuk, mor-lacivert deniz, gri-mavi kent
    skyTop: 0x3a3f8a, skyMid: 0x9a7cc0, skyLow: 0xf0a8b8, horizon: 0xffc9a0, fog: 0xd9bccb, sun: 0xffe6c8,
    seaDeep: 0x1a3566, seaShallow: 0x3a76a0, seaSky: 0xe2c4d4, seaFar: 0x9c92ba,
    hillFar: 0x8a86a8, hillNear: 0x6a7a80, city: 0x8c8ca2, cityFar: 0xaaa4ba, bridge: 0xf2f2ee, tower: 0xff5a1f,
    cloud: 0xffdce8, cloud2: 0xf2cadc, hemiSky: 0xf2e2f0, hemiGround: 0x5a5a9a, sunLight: 0xffdcc4,
  },
  samsun: { // Orta Karadeniz yaz günü: Trabzon'dan berrak açık mavi gök, beyaz bulutlar, mavi-yeşil deniz, alçak yeşil tepeler, beyaz kent
    skyTop: 0x3f7fc8, skyMid: 0x8ebde6, skyLow: 0xd6eaf4, horizon: 0xeef2ea, fog: 0xd4e6ee, sun: 0xfffbea,
    seaDeep: 0x0d5a6e, seaShallow: 0x2a9a8e, seaSky: 0xcfe6ee, seaFar: 0x8fc0c8,
    hillFar: 0x86a878, hillNear: 0x5f9a4c, city: 0xa8a49a, cityFar: 0xc2c0b8, bridge: 0x9aa8b2, tower: 0x9a9a92,
    cloud: 0xffffff, cloud2: 0xe8f0f6, hemiSky: 0xeef6ff, hemiGround: 0x3f8a80, sunLight: 0xfff2d8,
  },
};
// New York: berrak sabah. Ortada gökdelen ormanı ve sivri kuleler, sağda taş kuleli asma köprü, solda adacığında meşaleli heykel
function* buildNewyork() {
  const mP = paint(), r = rand, W = [0x8fa8c4, 0xb8c4d4, 0xc89a7a, 0x7a94b4, 0xd8c4a4, 0x9ab8c8, 0xa87862]; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [10, 4, 2, 1], { far: 0xb0c4dc, near: 0x93acc8 }, { facades: W, roofs: [0x8a94a4, 0x6a7890], roofP: 0.1 }); yield;
  const k = new Kit(); yield;
  for (let j = 0; j < 3; j++) { for (let i = 0; i < 26; i++) { const x = -226 + i * 18 + j * 6, mid = Math.exp(-(((x + 20) / 150) ** 2)), h = (j === 0 ? 46 : j === 1 ? 32 : 18) + mid * (j === 0 ? 58 : 34) + ((i * 37 + j * 13) % 11) * 3, w = 13 + (i * 7) % 6, z = -468 + j * 26, c = j === 0 ? [0xa8bcd4, 0xb8c8dc, 0x9ab0cc][i % 3] : W[(i * 3 + j) % 7];
    k.add(new THREE.BoxGeometry(w, h, 10), c, x, h / 2, z); if ((i + j) % 3 === 0) k.add(new THREE.BoxGeometry(w * 0.6, 14, 8), c, x, h + 7, z); if ((i + j) % 5 === 0) k.add(new THREE.BoxGeometry(0.9, 18, 0.9), 0x5a6478, x, h + 18, z);
    if (j) for (let y = 8; y < h - 4; y += 7) for (let q = -1; q <= 1; q++) if ((i * 5 + y + q * 3) % 4) k.add(new THREE.BoxGeometry(w * 0.2, 3.6, 0.5), (i + y + q) % 3 ? 0x4a6484 : 0xffe6a8, x + q * w * 0.28, y, z + 5.2); } yield; }
  const spire = (x, z, h, w, c, tip) => { k.add(new THREE.BoxGeometry(w, h, 14), c, x, h / 2, z).add(new THREE.BoxGeometry(w * 0.72, h * 0.18, 12), c, x, h * 1.09, z).add(new THREE.BoxGeometry(w * 0.46, h * 0.12, 10), c, x, h * 1.24, z).add(new THREE.ConeGeometry(w * 0.26, h * 0.2, 6), tip, x, h * 1.4, z).add(new THREE.BoxGeometry(1, h * 0.14, 1), 0x5a6478, x, h * 1.56, z); for (let i = -2; i <= 2; i++) k.add(new THREE.BoxGeometry(w * 0.07, h * 0.94, 0.6), 0xf0e4cc, x + i * w * 0.19, h * 0.5, z + 7.2); };
  spire(-40, -440, 100, 28, 0xd8c8ac, 0x9ad0c8); yield; spire(64, -446, 86, 22, 0xb8c8d8, 0xe8eef4); yield;
  k.add(new THREE.BoxGeometry(24, 118, 12), 0x8ab8d8, 14, 59, -452).add(new THREE.BoxGeometry(24.4, 1, 12.4), 0xdff0fa, 14, 118, -452); for (let y = 10; y < 116; y += 9) k.add(new THREE.BoxGeometry(24.4, 0.9, 12.6), 0xcfe6f4, 14, y, -452); yield;
  // köprü
  const bx = 322, T = [bx - 92, bx + 92], S = 0xb89a7a; for (const x of T) { for (const q of [-9, 9]) k.add(new THREE.BoxGeometry(7, 92, 9), S, x + q, 46, -408); k.add(new THREE.BoxGeometry(25, 12, 10), S, x, 88, -408).add(new THREE.BoxGeometry(28, 4, 12), 0xd0b48e, x, 95, -408).add(new THREE.BoxGeometry(25, 6, 10), S, x, 34, -408).add(new THREE.ConeGeometry(8, 12, 4), S, x, 79, -408, 0, Math.PI / 4, 0, 1, 1, 0.5); } yield;
  k.add(new THREE.BoxGeometry(400, 3.4, 9), 0x6a7488, bx - 20, 38, -408); const cab = (x0, y0, x1, y1, sag, n) => { for (let i = 0; i < n; i++) { const f = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - sag * 4 * u * (1 - u)], [ax, ay] = f(i / n), [bx2, by] = f((i + 1) / n), dx = bx2 - ax, dy = by - ay; k.add(new THREE.BoxGeometry(Math.hypot(dx, dy) + 0.4, 1.3, 1), 0x7a8498, (ax + bx2) / 2, (ay + by) / 2, -403, 0, 0, Math.atan2(dy, dx)).add(new THREE.BoxGeometry(0.5, Math.max(1, ay - 38), 0.5), 0x93a0b4, ax, (ay + 38) / 2, -403); } };
  cab(T[0], 96, T[1], 96, 50, 18); cab(T[0] - 110, 40, T[0], 96, 10, 10); cab(T[1], 96, T[1] + 90, 44, 8, 8); yield;
  // adacık ve meşaleli heykel
  const sx = -290, G = 0x62b8a6, G2 = 0x4a9c8c; k.add(new THREE.CylinderGeometry(46, 52, 7, 16), 0x7ab86a, sx, 3, -398).add(new THREE.CylinderGeometry(28, 34, 10, 8), 0xc8b89c, sx, 11, -398).add(new THREE.BoxGeometry(24, 30, 20), 0xd8c8ac, sx, 30, -398).add(new THREE.BoxGeometry(28, 3, 24), 0xe8dcc4, sx, 46, -398);
  k.add(new THREE.CylinderGeometry(7, 12, 44, 12), G, sx, 69, -398); for (let i = -3; i <= 3; i++) k.add(new THREE.BoxGeometry(1.2, 42, 1.4), G2, sx + i * 2.7, 68, -387.6 - Math.abs(i) * 0.7, 0.1); k.add(new THREE.SphereGeometry(6.2, 12, 10), G, sx, 97, -398).add(new THREE.CylinderGeometry(6.8, 6.4, 2.6, 14), G2, sx, 101, -398); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.42; k.add(new THREE.ConeGeometry(1.1, 10, 5), G, sx + Math.sin(a) * 9.6, 101 + Math.cos(a) * 8.6, -398, 0, 0, -a); }
  k.add(new THREE.CylinderGeometry(2.6, 3.4, 30, 8), G, sx + 13, 104, -398, 0, 0, -0.26).add(new THREE.CylinderGeometry(4.6, 2.6, 5, 10), G2, sx + 17.4, 121, -398).add(new THREE.ConeGeometry(4, 10, 8), 0xffc21e, sx + 17.4, 128, -398).add(new THREE.BoxGeometry(9, 13, 3), G2, sx - 10, 80, -390, 0, 0.4, 0.2); yield;
  for (let i = 0; i < 26; i++) k.add(new THREE.SphereGeometry(6, 7, 5), [0x6ab05a, 0x4f9a4c, 0xd8944a][i % 3], -222 + i * 18, 4, -386, 0, i, 0, 1.2, 1, 0.6);
  for (const [x, c] of [[-190, 0xff8a2a], [110, 0xff8a2a], [230, 0xfbf6ea]]) k.add(new THREE.BoxGeometry(34, 5, 8), c, x, 3.4, -372).add(new THREE.BoxGeometry(26, 4.4, 7), 0xfbf6ea, x, 8, -372).add(new THREE.BoxGeometry(26.4, 1.4, 7.4), 0x2a3a5a, x, 8, -372).add(new THREE.BoxGeometry(4, 5, 4), c, x, 12, -372);
  add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(70, -300, 280, 10, 110, -430, glowTex); yield;
  farShipsBuild(mP); yield;
}

// New Orleans: mor altın akşamüstü. Ortada üç sivri kuleli katedral, iki yanında balkonlu renkli evler, önde çarklı nehir gemisi, kenarlarda yosunlu selviler, sağda çelik köprü
function* buildNeworleans() {
  const mP = paint(), r = rand, C = [0xf08a6a, 0x6ac0b0, 0xf6d070, 0xc88ad0, 0xf6ecd8, 0x8ab8e0]; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [10, 4, 2, 1], { far: 0xa898b8, near: 0x7a9a88 }, { facades: C, roofs: [0x6a5a64, 0x8a5a5a], roofP: 0.6 }); yield;
  const k = new Kit(); yield;
  for (let i = 0; i < 15; i++) { const x = -60 + i * 26, h = 46 + ((i * 13) % 7) * 9; k.add(new THREE.BoxGeometry(22, h, 10), [0xb8a8c4, 0xa898b8, 0xc8b4c4][i % 3], x, h / 2, -474); for (let y = 10; y < h - 4; y += 8) k.add(new THREE.BoxGeometry(17, 3, 0.6), (i + y) % 3 ? 0x7a7098 : 0xffe0a0, x, y, -468.6); } yield;
  // katedral
  const K = 0xf6ecd8, R = 0x5a5f78; k.add(new THREE.BoxGeometry(58, 46, 16), K, -20, 23, -432).add(new THREE.BoxGeometry(16, 74, 17), K, -20, 37, -430); for (const [x, h, w] of [[-20, 74, 16], [-44, 54, 14], [4, 54, 14]]) { if (w < 16) k.add(new THREE.BoxGeometry(w, h, 17), K, x, h / 2, -430); k.add(new THREE.ConeGeometry(w * 0.72, w * 2.6, 6), R, x, h + w * 1.3, -430).add(new THREE.BoxGeometry(0.9, 9, 0.9), 0xffc83a, x, h + w * 2.6 + 4, -430).add(new THREE.BoxGeometry(5, 0.9, 0.9), 0xffc83a, x, h + w * 2.6 + 5, -430).add(new THREE.BoxGeometry(w * 0.4, 9, 0.6), 0x4a5a7a, x, h - 10, -421.2).add(new THREE.BoxGeometry(w * 1.1, 2, 18), 0xe0d0b8, x, h * 0.6, -430); } k.add(new THREE.CylinderGeometry(4.4, 4.4, 0.8, 16), 0x3a4a6a, -20, 50, -421, Math.PI / 2).add(new THREE.BoxGeometry(9, 15, 0.8), 0x6a4a3a, -20, 7.5, -421); for (let i = 0; i < 4; i++) k.add(new THREE.BoxGeometry(5, 12, 0.6), 0x4a5a7a, [-50, -38, -2, 10][i], 22, -423.4); yield;
  // balkonlu evler
  for (let i = 0; i < 26; i++) { const x = -330 + i * 26 + (i > 10 ? 28 : 0); if (x > -62 && x < 24) continue; const h = 24 + ((i * 7) % 4) * 5, c = C[(i * 5) % 6]; k.add(new THREE.BoxGeometry(24, h, 10), c, x, h / 2, -410).add(new THREE.BoxGeometry(25.4, 2, 11.4), 0xf6ecd8, x, h + 1, -410).add(new THREE.BoxGeometry(25, 1, 5), 0x3a3a44, x, 13, -402.6).add(new THREE.BoxGeometry(25, 0.7, 0.7), 0x3a3a44, x, 17.4, -400.4); for (let q = 0; q < 9; q++) k.add(new THREE.BoxGeometry(0.5, 4.4, 0.5), 0x3a3a44, x - 12 + q * 3, 15.2, -400.4); for (const s of [-7, 0, 7]) k.add(new THREE.BoxGeometry(3.6, 7, 0.6), (i + s) % 2 ? 0xffe0a0 : 0x4a5a6a, x + s, 18, -404.6).add(new THREE.BoxGeometry(3.6, 8, 0.6), 0x4a3a4a, x + s, 5, -404.6); if (i % 3 === 0) k.add(new THREE.ConeGeometry(17, 8, 4), 0x7a5a64, x, h + 6, -410, 0, Math.PI / 4, 0, 1, 1, 0.5); if (i % 5 === 4) yield; } yield;
  // çelik köprü
  for (const x of [230, 340]) k.add(new THREE.ConeGeometry(34, 46, 4), 0x8a94ac, x, 54, -420, 0, Math.PI / 4, 0, 1, 1, 0.12).add(new THREE.BoxGeometry(5, 60, 8), 0x8a94ac, x, 30, -420); k.add(new THREE.BoxGeometry(330, 4, 8), 0x8a94ac, 300, 31, -420); for (let i = 0; i < 18; i++) k.add(new THREE.BoxGeometry(1.4, 17, 1), 0x8a94ac, 150 + i * 18, 39, -416, 0, 0, i % 2 ? 0.6 : -0.6); yield;
  // çarklı nehir gemisi
  const sx = 96, W = 0xfbf6ea; k.add(new THREE.BoxGeometry(84, 5, 12), 0xb83a34, sx, 3.4, -374); for (let j = 0; j < 3; j++) { k.add(new THREE.BoxGeometry(74 - j * 10, 6, 10), W, sx - 2, 9 + j * 8, -374).add(new THREE.BoxGeometry(80 - j * 10, 1, 12), 0xd8443a, sx - 2, 12.8 + j * 8, -374); for (let i = 0; i < 12 - j * 2; i++) k.add(new THREE.BoxGeometry(3, 3, 0.5), 0x4a6a8a, sx - 32 + j * 5 + i * 5.6, 9 + j * 8, -368.8); } for (const x of [-16, -8]) k.add(new THREE.CylinderGeometry(1.7, 2, 22, 8), 0x24262e, sx + x, 40, -374).add(new THREE.CylinderGeometry(2.6, 1.8, 3, 8), 0xffc83a, sx + x, 52, -374); k.add(new THREE.CylinderGeometry(13, 13, 9, 16), 0xd8443a, sx + 46, 12, -374, Math.PI / 2).add(new THREE.CylinderGeometry(10, 10, 9.4, 16), 0xfbf6ea, sx + 46, 12, -374, Math.PI / 2).add(new THREE.CylinderGeometry(8.6, 8.6, 9.8, 16), 0xd8443a, sx + 46, 12, -374, Math.PI / 2); for (let i = 0; i < 8; i++) k.add(new THREE.BoxGeometry(25, 1.3, 10.4), 0xfbf6ea, sx + 46, 12, -374, 0, 0, i * 0.393); yield;
  // yosunlu selviler
  for (const [x, h] of [[-250, 66], [-214, 52], [-290, 58], [-180, 44], [196, 50], [270, 62], [304, 48]]) { k.add(new THREE.CylinderGeometry(2.4, 6.4, h, 7), 0x7a6450, x, h / 2, -384); for (let i = 0; i < 4; i++) k.add(new THREE.SphereGeometry(13, 8, 6), [0x4f9a58, 0x6ab060, 0x3f8650][i % 3], x + r(-12, 12), h - 4 + i * 5, -384, 0, i, 0, 1.4, 0.5, 0.6); for (let i = 0; i < 9; i++) k.add(new THREE.ConeGeometry(1.5, r(12, 22), 5), i % 2 ? 0x9ab88a : 0x8aa87a, x - 18 + i * 4.5, h - 14, -380, Math.PI); } yield;
  add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(90, -330, 330, 8, 60, -396, glowTex); yield;
  farShipsBuild(mP); yield;
}

// San Francisco: altın öğle sonrası, alçak sis. Solda kızıl asma köprü ve tepeler, ortada tepelere tırmanan pastel evler, sağda sivri piramit kule ve gökdelenler, önde kayalık ada
function* buildSanfrancisco() {
  const mP = paint(), r = rand, C = [0xf6b8c0, 0xa8d8d0, 0xf8e0a0, 0xc0c0f0, 0xf8c8a0, 0xfbf6ea, 0xc8e8b0], RO = [0xb85a78, 0x2f7a78, 0xc8783a, 0x5a58a8], R = 0xe2553a; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [26, 12, 6, 3], { far: 0xc8b48a, near: 0xa8a868 }, { facades: C, roofs: RO, roofP: 0.6 }); yield;
  const k = new Kit(); yield;
  for (const [x, w, h, c] of [[-420, 110, 84, 0xb8a868], [-340, 80, 58, 0x9aa860], [20, 120, 46, 0x9ab070], [130, 110, 60, 0xa8b070], [-60, 90, 34, 0xa8b878]]) k.add(new THREE.SphereGeometry(1, 16, 9), c, x, 0, -446, 0, 0, 0, w, h, 14); yield;
  // evler tepelere tırmanır
  for (let j = 0; j < 4; j++) { for (let i = 0; i < 17; i++) { const x = -70 + i * 15.6 + j * 5, hill = 46 * Math.exp(-(((x - 20) / 80) ** 2)) + 56 * Math.exp(-(((x - 130) / 70) ** 2)), y = (3 - j) * 0.27 * hill + 2, h = 13 + ((i * 5 + j * 3) % 4) * 2.4, c = C[(i * 3 + j) % 7], z = -428 + j * 11; k.add(new THREE.BoxGeometry(13, h + 10, 8), c, x, y + h / 2 - 5, z).add(new THREE.ConeGeometry(9.6, 7, 4), RO[(i + j) % 4], x, y + h + 3.4, z, 0, Math.PI / 4, 0, 1, 1, 0.6); for (const q of [-3.4, 3.4]) k.add(new THREE.BoxGeometry(3, 4, 0.5), (i + q) % 3 > 1 ? 0xffe6a8 : 0x5a7a9a, x + q, y + h - 4, z + 4.2).add(new THREE.BoxGeometry(3, 4, 0.5), 0x5a7a9a, x + q, y + h - 10, z + 4.2); } yield; }
  // gökdelenler ve piramit
  for (let i = 0; i < 12; i++) { const x = 196 + i * 18, h = 44 + ((i * 7) % 5) * 13; k.add(new THREE.BoxGeometry(15, h, 10), [0xb8c4d4, 0xd8ccb8, 0x9ab0c8][i % 3], x, h / 2, -440); for (let y = 8; y < h - 3; y += 7) k.add(new THREE.BoxGeometry(12, 2.8, 0.5), (i + y) % 4 ? 0x6a88a8 : 0xffe6a8, x, y, -434.6); } k.add(new THREE.ConeGeometry(17, 136, 4), 0xf2ece0, 246, 68, -424, 0, Math.PI / 4); for (let y = 10; y < 100; y += 8) k.add(new THREE.BoxGeometry(23 * (1 - y / 136), 1.6, 1), 0x8a9ab0, 246, y, -424 + 12.4 * (1 - y / 136)); yield;
  // kızıl köprü
  const T = [-340, -170], Z = -402; for (const x of T) { for (const q of [-6, 6]) k.add(new THREE.BoxGeometry(5, 112, 6), R, x + q, 56, Z); for (const y of [34, 56, 78, 98, 110]) k.add(new THREE.BoxGeometry(16, 5, 6.4), 0xc8462e, x, y, Z); } k.add(new THREE.BoxGeometry(400, 3.6, 8), R, -250, 33, Z);
  const cab = (x0, y0, x1, y1, sag, n) => { for (let i = 0; i < n; i++) { const f = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - sag * 4 * u * (1 - u)], [ax, ay] = f(i / n), [bx, by] = f((i + 1) / n), dx = bx - ax, dy = by - ay; k.add(new THREE.BoxGeometry(Math.hypot(dx, dy) + 0.4, 1.5, 1.2), R, (ax + bx) / 2, (ay + by) / 2, Z + 4, 0, 0, Math.atan2(dy, dx)).add(new THREE.BoxGeometry(0.6, Math.max(1, ay - 33), 0.6), R, ax, (ay + 33) / 2, Z + 4); } };
  cab(T[0], 111, T[1], 111, 70, 20); cab(T[0] - 100, 38, T[0], 111, 10, 9); cab(T[1], 111, T[1] + 110, 36, 12, 10); yield;
  // alçak sis, kayalık ada ve feneri, iskele
  for (let i = 0; i < 26; i++) k.add(new THREE.SphereGeometry(r(9, 16), 9, 6), i % 3 ? 0xfaf6f2 : 0xeceaf0, -420 + i * 14 + r(-4, 4), r(8, 22), -394 + r(-3, 3), 0, 0, 0, 1.9, 0.5, 0.6); yield;
  k.add(new THREE.SphereGeometry(1, 12, 7), 0x9a8a70, 60, 0, -378, 0, 0, 0, 40, 13, 10).add(new THREE.BoxGeometry(34, 9, 7), 0xe8dcc0, 56, 15, -378).add(new THREE.BoxGeometry(35, 1.4, 8), 0xb8a888, 56, 20, -378).add(new THREE.CylinderGeometry(2, 2.6, 20, 9), 0xfbf6ea, 82, 18, -378).add(new THREE.CylinderGeometry(2.4, 2.4, 3, 9), 0xffd868, 82, 29, -378).add(new THREE.ConeGeometry(3, 3.4, 9), R, 82, 32, -378); for (let i = 0; i < 7; i++) k.add(new THREE.BoxGeometry(2, 3, 0.5), 0x5a5a68, 43 + i * 4.4, 15, -374.2); yield;
  for (const [x, h, c] of [[-100, 26, 0xfffdf4], [130, 32, 0xfffdf4], [200, 24, 0xffc83a], [-30, 20, 0xfffdf4]]) k.add(new THREE.BoxGeometry(h * 0.5, 2.4, 4), 0x2a4a7a, x, 2.4, -370).add(new THREE.ConeGeometry(h * 0.3, h, 3), c, x + 2, 5 + h / 2, -370, 0, 0.5, -0.12, 1, 1, 0.1);
  add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(70, -60, 400, 8, 70, -398, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Hawaii: gün batımı. Ortada tüten yanardağ ve lav dereleri, solda Diamond Head krateri ve oteller, sağda sivri yeşil dağlar, önde palmiyeli kumsal ve saz kulübeler
function* buildHawaii() {
  const mP = paint(), r = rand, G = [0x3f8a5a, 0x4a9a60, 0x5aaa68], L = 0xff6a24; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [22, 10, 6, 3], { far: 0x6a7a9a, near: 0x4a9a68 }, { facades: [0xf6ecd8, 0xf8d8b0, 0xe8f0f0], roofs: [0xc89a5e, 0xd8b060, 0xb0703a], roofP: 0.5 }); yield;
  const k = new Kit(); yield;
  // yanardağ
  k.add(new THREE.CylinderGeometry(20, 165, 168, 22), 0x6a5a72, 40, 84, -470, 0, 0, 0, 1, 1, 0.22).add(new THREE.CylinderGeometry(112, 172, 62, 22), 0x4a8a60, 40, 31, -466, 0, 0, 0, 1, 1, 0.22).add(new THREE.CylinderGeometry(18, 18, 2, 18), 0xffc23a, 40, 168.4, -470, 0, 0, 0, 1, 1, 0.22);
  for (const [a, n] of [[-0.5, 13], [0.08, 17], [0.62, 10]]) for (let i = 0; i < n; i++) { const q = i / 20, x = 40 + a * (20 + q * 145) + Math.sin(i * 1.4 + a) * 2.4, y = 166 - q * 168; k.add(new THREE.BoxGeometry(7 - q * 2, 10.4, 2), i % 3 ? L : 0xffb03a, x, y, -470 + (20 + q * 145) * 0.22 * Math.sqrt(Math.max(0, 1 - a * a)) + 1, -0.2, 0, a * 0.7); } yield;
  for (let i = 0; i < 15; i++) k.add(new THREE.SphereGeometry(13 + i * 1.5, 9, 7), [0xffc08a, 0xf0a8a0, 0xd8a0b4, 0xc8a0c0][Math.min(3, i >> 1)], 40 + i * 7 + Math.sin(i * 2) * 8, 180 + i * 9, -474, 0, 0, 0, 1, 0.8, 0.4); yield;
  // Diamond Head ve oteller
  k.add(new THREE.CylinderGeometry(58, 100, 62, 18), 0x8a9a62, -300, 31, -450, 0, 0, 0, 1, 1, 0.25); for (let i = 0; i < 12; i++) k.add(new THREE.ConeGeometry(13, 20 + (i % 3) * 8, 5), i % 2 ? 0x9aa868 : 0x7a8a58, -352 + i * 9.4, 64, -446, 0, i, 0, 1, 1, 0.5);
  for (let i = 0; i < 13; i++) { const x = -410 + i * 20, h = 26 + ((i * 5) % 4) * 11; k.add(new THREE.BoxGeometry(14, h, 8), [0xfbf2e0, 0xf8d0c0, 0xd8ecec][i % 3], x, h / 2, -418); for (let y = 6; y < h - 2; y += 6) k.add(new THREE.BoxGeometry(12, 2, 0.5), (i + y) % 3 ? 0xffdc90 : 0x6a8aa8, x, y, -413.6); } yield;
  // sivri yeşil dağlar
  for (let i = 0; i < 12; i++) { const x = 190 + i * 22, h = 62 + ((i * 7) % 5) * 15; k.add(new THREE.ConeGeometry(30, h, 6), G[i % 3], x, h / 2, -446 - (i % 2) * 8, 0, i, 0, 1, 1, 0.5); if (i % 4 === 1) k.add(new THREE.BoxGeometry(2.4, h * 0.5, 1), 0xf4fcff, x, h * 0.3, -429); } yield;
  // kumsal, kulübeler, palmiyeler
  k.add(new THREE.BoxGeometry(880, 4, 24), 0xf4d8a0, 0, 1, -398).add(new THREE.BoxGeometry(880, 1.6, 3), 0xffffff, 0, 1.4, -385); for (let i = 0; i < 10; i++) { const x = -150 + i * 46 + r(-5, 5); k.add(new THREE.BoxGeometry(15, 9, 7), 0xb88a50, x, 7, -398).add(new THREE.ConeGeometry(14, 11, 7), i % 2 ? 0xe0b868 : 0xcc9c4c, x, 16.6, -398, 0, 0.3, 0, 1, 1, 0.7).add(new THREE.BoxGeometry(4, 5, 0.5), 0xffe6a0, x, 6, -394); } yield;
  for (let i = 0; i < 26; i++) { const x = -420 + i * 33 + r(-8, 8), h = r(22, 34), b = r(-0.16, 0.16), tx = x - Math.sin(b) * h * 0.5; k.add(new THREE.CylinderGeometry(0.8, 1.4, h, 6), 0x7a5638, x, h / 2, -390, 0, 0, b); for (let j = 0; j < 7; j++) { const a = j * 0.9; k.add(new THREE.BoxGeometry(11, 0.9, 2.6), j % 2 ? 0x2f8a4a : 0x3fa052, tx + Math.cos(a) * 5, h + Math.sin(a) * 1.6, -389 + Math.sin(a) * 2, 0, 0, Math.cos(a) > 0 ? -0.35 : 0.35); } if (i % 8 === 7) yield; } yield;
  for (const [x, h, c] of [[-60, 28, 0xff7a4a], [110, 34, 0xfff4e0], [250, 26, 0xffc83a]]) k.add(new THREE.BoxGeometry(h * 0.6, 2, 3), 0x7a4a2a, x, 2.2, -372).add(new THREE.BoxGeometry(h * 0.5, 1.4, 2), 0x7a4a2a, x, 1.8, -366).add(new THREE.ConeGeometry(h * 0.34, h, 3), c, x + 2, 4 + h / 2, -372, 0, 0.5, -0.14, 1, 1, 0.1);
  add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(90, 0, 410, 6, 44, -392, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Paris: pembe lavanta akşamüstü. Ortada demir kule, solda tepede beyaz kubbeli kilise ve yel değirmeni, sağda iki kuleli katedral, altın kubbe ve zafer takı, önde krem apartmanlar
function* buildParis() {
  const mP = paint(), r = rand, K = [0xf2e4c8, 0xf6dcc4, 0xeae0d0, 0xf4e8d4, 0xe8d8c0], D = 0x8a6a56, D2 = 0xa8846a, C = [0x5a6a80, 0x66788c, 0x4e5e74]; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [16, 8, 5, 3], { far: 0x9a94b8, near: 0x8aa878 }, { facades: K, roofs: C, roofP: 0.9 }); yield;
  const k = new Kit(); yield;
  // apartman sıraları
  for (let j = 0; j < 3; j++) { for (let i = 0; i < 44; i++) { const x = -432 + i * 20 + j * 7, h = 22 + ((i * 7 + j * 3) % 4) * 4 + (2 - j) * 7, z = -436 + j * 15; k.add(new THREE.BoxGeometry(19, h, 9), K[(i * 3 + j) % 5], x, h / 2, z).add(new THREE.BoxGeometry(18, 6, 8), C[(i + j) % 3], x, h + 3, z).add(new THREE.BoxGeometry(2, 5, 2), 0xb8684a, x + 5, h + 7, z); for (let y = 6; y < h - 2; y += 6) for (const q of [-6, 0, 6]) k.add(new THREE.BoxGeometry(2.4, 3.4, 0.5), (i + q + y + 9) % 5 > 2 ? 0xffe0a0 : 0x5a7090, x + q, y, z + 4.7); if (i % 12 === 11) yield; } yield; }
  // demir kule
  const X = -10, Z = -424, W = y => 5 + 37 * Math.exp(-y / 46); for (let i = 0; i < 26; i++) { const y0 = i * 6, y1 = y0 + 6, a = W(y0), b = W(y1), L = Math.hypot(6, a - b) + 0.6; for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(y0 < 60 ? 8 - i * 0.4 : 4, L, 5), i % 2 ? D : D2, X + s * (a + b) / 2, y0 + 3, Z, 0, 0, s * Math.atan2(a - b, 6)); if (y0 > 24 && i % 2) k.add(new THREE.BoxGeometry(a + b, 1.2, 3), D2, X, y0 + 3, Z).add(new THREE.BoxGeometry(Math.hypot(a * 2, 10), 1, 2), D, X, y0 + 3, Z, 0, 0, Math.atan2(10, a * 2)).add(new THREE.BoxGeometry(Math.hypot(a * 2, 10), 1, 2), D, X, y0 + 3, Z, 0, 0, -Math.atan2(10, a * 2)); }
  for (const [y, w] of [[33, 48], [66, 30], [150, 15]]) k.add(new THREE.BoxGeometry(w, 5, 10), D2, X, y, Z).add(new THREE.BoxGeometry(w + 4, 1.4, 12), D, X, y + 3, Z); k.add(new THREE.TorusGeometry(25, 2, 6, 22, Math.PI), D2, X, 5, Z + 3).add(new THREE.BoxGeometry(7, 14, 6), D, X, 160, Z).add(new THREE.CylinderGeometry(0.6, 2.2, 18, 6), D2, X, 175, Z); for (let i = 0; i < 34; i++) { const y = r(6, 150), a = W(y); k.add(new THREE.BoxGeometry(1.4, 1.4, 1), 0xfff0b0, X + (i % 2 ? 1 : -1) * a, y, Z + 4.4); } yield;
  // tepe, beyaz kubbeler, yel değirmeni
  k.add(new THREE.SphereGeometry(1, 18, 9), 0x8ab070, -250, 0, -452, 0, 0, 0, 120, 62, 14); for (const [x, y, R, h] of [[-250, 92, 13, 22], [-272, 80, 7, 16], [-228, 80, 7, 16]]) k.add(new THREE.CylinderGeometry(R, R, h, 14), BEY, x, y - h / 2, -444).add(new THREE.SphereGeometry(R, 14, 10), BEY, x, y, -444, 0, 0, 0, 1, 1.7, 1).add(new THREE.CylinderGeometry(R * 0.2, R * 0.2, 6, 7), 0xe8dccc, x, y + R * 1.8, -444); k.add(new THREE.BoxGeometry(62, 22, 12), BEY, -250, 66, -440); for (let i = -2; i <= 2; i++) k.add(new THREE.BoxGeometry(5, 12, 0.6), 0x8a94a8, -250 + i * 11, 64, -433.6); yield;
  k.add(new THREE.CylinderGeometry(7, 10, 26, 9), 0xe2453a, -338, 50, -440).add(new THREE.ConeGeometry(9, 10, 9), C[0], -338, 68, -440); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.5; k.add(new THREE.BoxGeometry(5, 24, 0.8), BEY, -338 + Math.cos(a) * 14, 62 + Math.sin(a) * 14, -430, 0, 0, a - Math.PI / 2); } yield;
  // katedral, altın kubbe, zafer takı
  for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(17, 72, 12), 0xe4d4b8, 172 + s * 15, 36, -400).add(new THREE.BoxGeometry(5, 18, 0.6), 0x6a7088, 172 + s * 15, 58, -393.6).add(new THREE.BoxGeometry(19, 2, 13), K[0], 172 + s * 15, 72, -400); k.add(new THREE.BoxGeometry(15, 50, 10), 0xdccaa8, 172, 25, -400).add(new THREE.TorusGeometry(6, 1.4, 7, 20), K[0], 172, 36, -394).add(new THREE.CircleGeometry(5.4, 18), 0x5a70b0, 172, 36, -393.8).add(new THREE.ConeGeometry(3, 44, 7), C[0], 196, 84, -404); for (let i = -1; i <= 1; i++) k.add(new THREE.BoxGeometry(6, 13, 0.6), 0x5a4a44, 172 + i * 14, 7, -393.4); yield;
  k.add(new THREE.CylinderGeometry(17, 17, 26, 16), K[3], 272, 45, -420).add(new THREE.SphereGeometry(17.5, 16, 10), 0xffc23a, 272, 58, -420, 0, 0, 0, 1, 1.2, 1).add(new THREE.ConeGeometry(3, 18, 7), 0xffd868, 272, 86, -420).add(new THREE.BoxGeometry(74, 34, 12), K[0], 272, 17, -414); for (let i = 0; i < 7; i++) k.add(new THREE.BoxGeometry(4, 22, 0.8), BEY, 242 + i * 10, 14, -407.6);
  for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(13, 34, 12), 0xdccaa8, -128 + s * 15, 17, -398); k.add(new THREE.BoxGeometry(46, 15, 13), 0xdccaa8, -128, 40, -398).add(new THREE.BoxGeometry(50, 3, 14), K[0], -128, 48, -398); yield;
  // rıhtım ve çınarlar
  k.add(new THREE.BoxGeometry(900, 7, 12), 0xd8c8a8, 0, 2, -388); for (let i = 0; i < 40; i++) { const x = -420 + i * 21 + r(-4, 4); k.add(new THREE.CylinderGeometry(0.8, 1, 8, 5), 0x8a7458, x, 9, -386).add(new THREE.SphereGeometry(6.5, 8, 6), [0x6aa858, 0x86b860, 0xc8a850][i % 3], x, 17, -386, 0, 0, 0, 1, 0.9, 0.6); if (i % 14 === 13) yield; } yield;
  add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(110, 0, 420, 6, 60, -384, glowTex); yield;
  farShipsBuild(mP); yield;
}
const BEY = 0xfbf4ea;

// Mont Saint-Michel: inci grisi mavi sabah. Ortada surlu manastır adası ve sivri kulesi, solda kireçtaşı kemerli yarlar, sağda korsan limanı ve feneri, önde ıslak kum ve yansıması
function* buildSaintmichel() {
  const mP = paint(), r = rand, T = [0xd8ccb4, 0xc8bca4, 0xe4d8c0], C = [0x5a6a80, 0x6a7a90, 0x4e5e74], EV = [0xf4e8d0, 0xf0dcb8, 0xe8d4c0, 0xfbf4ea]; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [14, 7, 4, 2], { far: 0xa8b4c4, near: 0x8ab07a }, { facades: EV, roofs: C, roofP: 0.9 }); yield;
  const k = new Kit(); yield;
  // ada: kaya, surlar, kat kat evler, manastır
  const X = 10, Z = -430; k.add(new THREE.SphereGeometry(1, 20, 10), 0x7aa068, X, 0, Z - 8, 0, 0, 0, 92, 70, 16).add(new THREE.CylinderGeometry(102, 108, 16, 26), T[0], X, 8, Z, 0, 0, 0, 1, 1, 0.2).add(new THREE.CylinderGeometry(104, 104, 2.4, 26), T[1], X, 17, Z, 0, 0, 0, 1, 1, 0.2); for (let i = 0; i < 25; i++) k.add(new THREE.BoxGeometry(4.6, 4, 3), T[0], X - 100 + i * 8.3, 20, Z + 20); for (const x of [-92, -46, 0, 50, 94]) k.add(new THREE.CylinderGeometry(8, 9, 28, 10), T[2], X + x, 14, Z + 22).add(new THREE.ConeGeometry(10, 14, 10), C[0], X + x, 35, Z + 22); yield;
  for (let j = 0; j < 4; j++) { const n = 15 - j * 3, w = 88 - j * 17; for (let i = 0; i < n; i++) { const x = X - w + i * (2 * w / (n - 1)), y = 22 + j * 12, h = 13 + ((i * 5 + j) % 3) * 3; k.add(new THREE.BoxGeometry(11, h, 7), EV[(i + j) % 4], x, y + h / 2 - 5, Z + 12 - j * 4).add(new THREE.ConeGeometry(8.4, 8, 4), (i + j) % 4 ? C[(i + j) % 3] : 0xa8604a, x, y + h - 1, Z + 12 - j * 4, 0, Math.PI / 4, 0, 1, 1, 0.6); for (const q of [-2.6, 2.6]) k.add(new THREE.BoxGeometry(2.2, 3, 0.5), (i + j) % 3 ? 0xffe0a0 : 0x5a6a88, x + q, y + h / 2 - 2, Z + 15.8 - j * 4); } yield; }
  k.add(new THREE.BoxGeometry(74, 34, 14), T[0], X, 82, Z - 4).add(new THREE.BoxGeometry(50, 22, 12), T[2], X, 106, Z - 4).add(new THREE.ConeGeometry(38, 14, 4), C[0], X, 124, Z - 4, 0, Math.PI / 4, 0, 1, 1, 0.24).add(new THREE.BoxGeometry(17, 34, 11), T[2], X, 128, Z - 3).add(new THREE.ConeGeometry(11, 54, 8), C[2], X, 172, Z - 3).add(new THREE.SphereGeometry(2.6, 8, 6), 0xffc23a, X, 200, Z - 3); for (let i = 0; i < 9; i++) k.add(new THREE.BoxGeometry(3.6, 19, 0.6), 0x5a6a90, X - 32 + i * 8, 82, Z + 3.6).add(new THREE.ConeGeometry(2, 13, 6), T[1], X - 36 + i * 9, 103, Z + 3); for (let i = 0; i < 5; i++) k.add(new THREE.BoxGeometry(3.4, 13, 0.6), 0x5a6a90, X - 18 + i * 9, 106, Z + 2.6); yield;
  // kireçtaşı yarlar: doğal kemer ve iğne kaya
  for (let i = 0; i < 12; i++) { const x = -430 + i * 18, h = 58 - i * 1.6 + (i % 3) * 5; k.add(new THREE.BoxGeometry(19, h, 14), i % 2 ? 0xf4f0e4 : 0xe8e2d2, x, h / 2, -436).add(new THREE.BoxGeometry(19, 5, 15), 0x8ab86a, x, h + 2, -436); for (let y = 10; y < h - 4; y += 10) k.add(new THREE.BoxGeometry(19, 1.2, 0.6), 0xd0c8b4, x, y, -428.6); } k.add(new THREE.TorusGeometry(19, 6, 8, 18, Math.PI * 0.62), 0xf0eadc, -212, 14, -432, 0, 0, -0.1).add(new THREE.ConeGeometry(8, 46, 7), 0xf4f0e4, -166, 23, -430); yield;
  // korsan limanı: gri evler, sur, fener, direkli gemiler
  k.add(new THREE.BoxGeometry(230, 14, 12), T[1], 290, 7, -420); for (let i = 0; i < 15; i++) { const x = 186 + i * 15, h = 24 + ((i * 7) % 4) * 4; k.add(new THREE.BoxGeometry(14, h, 8), i % 3 ? 0xd0ccc4 : 0xbcb8b4, x, 12 + h / 2, -430).add(new THREE.BoxGeometry(13, 9, 7), C[i % 3], x, 12 + h + 4, -430).add(new THREE.BoxGeometry(2.6, 9, 2.6), 0xb8684a, x + 4, 12 + h + 11, -430); for (let y = 20; y < h + 8; y += 6) for (const q of [-3.6, 3.6]) k.add(new THREE.BoxGeometry(2.4, 3.4, 0.5), (i + y + q) % 4 > 1 ? 0xffe0a0 : 0x5a6a88, x + q, y, -425.8); } k.add(new THREE.ConeGeometry(6, 40, 7), C[2], 262, 82, -432); yield;
  k.add(new THREE.CylinderGeometry(4, 6, 44, 10), 0xfbf6ea, 158, 24, -404).add(new THREE.CylinderGeometry(4.6, 5.2, 9, 10), 0xe2453a, 158, 26, -404).add(new THREE.CylinderGeometry(4.4, 4.4, 6, 10), 0xffe890, 158, 49, -404).add(new THREE.ConeGeometry(5.4, 6, 10), 0xe2453a, 158, 55, -404).add(new THREE.BoxGeometry(70, 5, 8), T[1], 186, 3, -404);
  for (const [x, h] of [[226, 40], [330, 34], [-110, 30]]) { k.add(new THREE.BoxGeometry(h * 1.1, 6, 5), 0x6a4630, x, 4, -392).add(new THREE.BoxGeometry(h * 1.14, 1.4, 5.2), 0xffc23a, x, 6, -392); for (const q of [-0.32, 0, 0.32]) { k.add(new THREE.CylinderGeometry(0.5, 0.7, h, 5), 0x5a4030, x + q * h, h / 2 + 4, -392); for (const y of [0.45, 0.78]) k.add(new THREE.BoxGeometry(h * 0.27, h * 0.24, 1), 0xfff8e8, x + q * h, h * y + 6, -391); } } yield;
  // ıslak kum: açık şeritler
  k.add(new THREE.BoxGeometry(900, 2.6, 30), 0xe6d2a4, 0, 0.4, -396).add(new THREE.BoxGeometry(900, 1.4, 4), 0xfffaf0, 0, 1, -381); for (let i = 0; i < 22; i++) k.add(new THREE.BoxGeometry(r(14, 34), 0.4, r(2, 4)), 0xc4dce4, -420 + i * 40 + r(-9, 9), 1.9, -394 + r(-8, 8)); yield;
  add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(80, -90, 400, 8, 80, -404, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Nice: parlak Akdeniz öğlesi. Ortada pembe kubbeli beyaz otel, arkasında renkli eski şehir ve kuleli tepe, solda lavanta yamaçları ve balkon köyü, sağda yat limanı ve kızıl kayalar
function* buildNice() {
  const mP = paint(), r = rand, K = [0xf4b8a0, 0xfbe0a8, 0xf8d0c8, 0xe8b070, 0xf4c890], C = [0xc8704a, 0xd88058, 0xb8603c]; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [40, 26, 12, 6], { far: 0x9ab0cc, near: 0x86a870 }, { facades: K, roofs: C, roofP: 0.9 }); yield;
  const k = new Kit(); yield;
  // lavanta yamaçları
  for (const [x, w, h] of [[-330, 130, 66], [-200, 90, 46]]) { k.add(new THREE.SphereGeometry(1, 18, 9), 0x8aa868, x, 0, -456, 0, 0, 0, w, h, 14); for (let i = 0; i < 9; i++) { const q = i / 8 * 2 - 1, y = h * (0.25 + 0.07 * i); k.add(new THREE.BoxGeometry(w * 1.5 * Math.sqrt(Math.max(0.05, 1 - (y / h) ** 2)), 2.6, 1.6), [0x9a78d8, 0xb090e6][i % 2], x, y, -440 - q); } } yield;
  // balkon köyü: kaya üstünde üst üste evler
  k.add(new THREE.ConeGeometry(62, 84, 9), 0xc4b498, -262, 30, -440, 0, 0.4, 0, 1, 1, 0.2); for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) { const x = -262 - (5 - j) * 8 + i * 16, y = 34 + j * 13; k.add(new THREE.BoxGeometry(13, 14, 7), K[(i + j) % 5], x, y, -428).add(new THREE.BoxGeometry(14, 2.4, 8), C[(i + j) % 3], x, y + 8, -428).add(new THREE.BoxGeometry(2.6, 4, 0.5), 0x5a8a9a, x, y, -424.2); } k.add(new THREE.BoxGeometry(8, 26, 8), K[1], -262, 92, -430).add(new THREE.ConeGeometry(7, 10, 4), C[0], -262, 110, -430, 0, Math.PI / 4); yield;
  // eski şehir sıraları
  for (let j = 0; j < 3; j++) { for (let i = 0; i < 34; i++) { const x = -150 + i * 15 + j * 5, h = 22 + ((i * 7 + j * 3) % 4) * 5 + (2 - j) * 9, z = -436 + j * 13; k.add(new THREE.BoxGeometry(14, h, 8), K[(i * 3 + j) % 5], x, h / 2, z).add(new THREE.BoxGeometry(15, 2.6, 9), C[(i + j) % 3], x, h + 1, z); for (let y = 7; y < h - 2; y += 7) for (const q of [-4, 0, 4]) k.add(new THREE.BoxGeometry(2, 3.6, 0.5), (i + y + q) % 3 ? 0x5a9a8a : 0x4a7aa0, x + q, y, z + 4.2); if (i % 12 === 11) yield; } yield; }
  // tepe ve kule
  k.add(new THREE.SphereGeometry(1, 16, 8), 0x6a9a58, 130, 0, -450, 0, 0, 0, 74, 88, 12).add(new THREE.CylinderGeometry(13, 14, 34, 14), 0xe8cca0, 130, 92, -444).add(new THREE.CylinderGeometry(15, 15, 3, 14), 0xd0b088, 130, 109, -444); for (let i = 0; i < 7; i++) k.add(new THREE.BoxGeometry(2.8, 4, 2), 0xe8cca0, 119 + i * 3.7, 112, -432); for (let i = 0; i < 9; i++) k.add(new THREE.ConeGeometry(4, 22, 7), [0x2f6a44, 0x3a7a4c][i % 2], 78 + i * 13, 52 + Math.sin(i / 8 * Math.PI) * 26, -436); yield;
  // pembe kubbeli otel
  k.add(new THREE.BoxGeometry(128, 46, 14), BEY, -40, 23, -404).add(new THREE.BoxGeometry(124, 12, 12), 0x8ab0a0, -40, 52, -404).add(new THREE.BoxGeometry(132, 2.4, 15), 0xf4c8d0, -40, 46, -404).add(new THREE.CylinderGeometry(15, 15, 50, 16), BEY, 30, 25, -400).add(new THREE.SphereGeometry(16, 16, 10), 0xf48ab0, 30, 52, -400, 0, 0, 0, 1, 1.15, 1).add(new THREE.CylinderGeometry(3, 4, 9, 10), BEY, 30, 74, -400).add(new THREE.ConeGeometry(3.6, 10, 8), 0x5aa890, 30, 83, -400); for (let i = 0; i < 13; i++) for (let y = 8; y < 44; y += 9) k.add(new THREE.BoxGeometry(4, 5.6, 0.6), (i + y) % 4 ? 0x5a90b8 : 0xffe6a8, -99 + i * 9.2, y, -396.6).add(new THREE.BoxGeometry(5.4, 0.8, 1.4), 0xe8dcd0, -99 + i * 9.2, y - 3.4, -396.2); yield;
  // kızıl kayalar, yat limanı
  for (const [x, w, h] of [[330, 34, 54], [372, 40, 74], [416, 36, 48]]) k.add(new THREE.DodecahedronGeometry(1, 0), 0xc86a48, x, h * 0.35, -430, 0.2, x, 0, w, h, 14).add(new THREE.SphereGeometry(1, 10, 6), 0x5a8a50, x, h * 1.02, -428, 0, 0, 0, w * 0.5, 8, 8); for (let i = 0; i < 11; i++) { const x = 216 + i * 12, h = 16 + (i % 3) * 7; k.add(new THREE.BoxGeometry(10, 2.6, 4), i % 4 ? 0xfdfaf4 : 0x2a5a9a, x, 3.6, -388).add(new THREE.CylinderGeometry(0.3, 0.4, h, 5), 0xf4f0ea, x, h / 2 + 4, -388); if (i % 2) k.add(new THREE.ConeGeometry(4, h * 0.8, 3), 0xfdfaf4, x + 1.6, h * 0.5 + 5, -388, 0, 0.5, 0, 1, 1, 0.1); } yield;
  // gezinti yolu, palmiyeler, kumsal
  k.add(new THREE.BoxGeometry(900, 6, 10), 0xe8dcc4, 0, 2, -392).add(new THREE.BoxGeometry(900, 2, 12), 0xf0e0bc, 0, 0.6, -383); for (let i = 0; i < 38; i++) { const x = -410 + i * 22 + r(-3, 3); if (x > 206 && x < 350) continue; k.add(new THREE.CylinderGeometry(0.6, 0.9, 16, 5), 0xb08c64, x, 12, -387); for (let j = 0; j < 5; j++) { const a = j * 1.257; k.add(new THREE.SphereGeometry(5, 6, 4), j % 2 ? 0x3a9a50 : 0x4ab060, x + Math.cos(a) * 4, 20, -387 + Math.sin(a) * 2, 0, -a, -0.35, 1, 0.16, 0.4); } k.add(new THREE.ConeGeometry(4, 2.4, 7), [0x2a6ad0, 0xfdfaf4, 0xf4c030][i % 3], x + 10, 5, -380); if (i % 10 === 9) yield; } yield;
  add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(80, 60, 320, 6, 60, -384, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Londra: gümüş bulutlu altın öğleden sonra. Ortada saat kulesi ve parlamento, solda dönme dolap ve tuğla evler, sağda iki kuleli köprü, büyük kubbe, cam kuleler
function* buildLondra() {
  const mP = paint(), r = rand, T = [0xe0c890, 0xd0b47c, 0xecd8a8], C = [0x5a6a80, 0x66788c, 0x4e5e74], K = [0xb8604a, 0xc87a5c, 0xe8d8c0, 0xa8584a, 0xd8c4a8]; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [12, 6, 4, 2], { far: 0xa0a8b8, near: 0x86a478 }, { facades: K, roofs: C, roofP: 0.9 }); yield;
  const k = new Kit(); yield;
  for (let j = 0; j < 3; j++) { for (let i = 0; i < 44; i++) { const x = -432 + i * 20 + j * 7, h = 18 + ((i * 7 + j * 3) % 4) * 4 + (2 - j) * 8, z = -438 + j * 15; k.add(new THREE.BoxGeometry(18, h, 9), K[(i * 3 + j) % 5], x, h / 2, z).add(new THREE.ConeGeometry(13, 8, 4), C[(i + j) % 3], x, h + 4, z, 0, Math.PI / 4, 0, 1, 1, 0.5).add(new THREE.BoxGeometry(3, 8, 3), K[0], x + 5, h + 6, z); for (let y = 6; y < h - 2; y += 7) for (const q of [-5, 0, 5]) k.add(new THREE.BoxGeometry(2.6, 3.8, 0.5), (i + q + y + 9) % 5 > 1 ? 0xffe0a0 : 0x5a7090, x + q, y, z + 4.7); if (i % 12 === 11) yield; } yield; }
  // cam kuleler
  for (const [x, h, w, c] of [[236, 128, 22, 0x8ab4cc], [268, 104, 18, 0x7aa4c0], [300, 118, 20, 0x9ac4d8]]) { k.add(new THREE.BoxGeometry(w, h, 10), c, x, h / 2, -452); for (let y = 8; y < h; y += 8) k.add(new THREE.BoxGeometry(w + 0.6, 1, 10.6), 0xc8dce8, x, y, -452); } k.add(new THREE.SphereGeometry(1, 18, 16), 0x6a94b4, 206, 52, -448, 0, 0, 0, 17, 62, 9); for (let i = 0; i < 8; i++) k.add(new THREE.BoxGeometry(34 - Math.abs(i - 3) * 3, 1.2, 1), 0xc8dce8, 206, 14 + i * 12, -438.6, 0, 0, i % 2 ? 0.3 : -0.3); k.add(new THREE.ConeGeometry(21, 176, 4), 0xa8c8dc, 344, 88, -452, 0, Math.PI / 4, 0, 1, 1, 0.5); for (let y = 12; y < 150; y += 10) k.add(new THREE.BoxGeometry(30 * (1 - y / 176), 0.9, 1), 0xe0eef6, 344, y, -441 - y * 0.06); yield;
  // saat kulesi ve parlamento
  const X = 12; k.add(new THREE.BoxGeometry(24, 108, 14), T[0], X, 54, -408).add(new THREE.BoxGeometry(29, 30, 17), T[1], X, 122, -408).add(new THREE.BoxGeometry(31, 3, 18), T[2], X, 138, -408).add(new THREE.ConeGeometry(21, 22, 4), C[0], X, 150, -408, 0, Math.PI / 4, 0, 1, 1, 0.5).add(new THREE.BoxGeometry(12, 10, 8), T[2], X, 163, -408).add(new THREE.ConeGeometry(9, 28, 4), C[0], X, 182, -408, 0, Math.PI / 4, 0, 1, 1, 0.6).add(new THREE.SphereGeometry(2, 8, 6), 0xffc23a, X, 197, -408).add(new THREE.CylinderGeometry(11.6, 11.6, 1, 28), 0xffc23a, X, 122, -399.4, Math.PI / 2).add(new THREE.CylinderGeometry(10.4, 10.4, 1.2, 28), 0xfffbe8, X, 122, -399, Math.PI / 2).add(new THREE.BoxGeometry(1.2, 9, 0.5), 0x2a2a34, X, 126, -398).add(new THREE.BoxGeometry(6.6, 1.4, 0.5), 0x2a2a34, X + 3, 122, -398); for (let i = 0; i < 12; i++) k.add(new THREE.BoxGeometry(0.9, 1.8, 0.4), 0x2a2a34, X + Math.sin(i * 0.5236) * 8.8, 122 + Math.cos(i * 0.5236) * 8.8, -398.2, 0, 0, -i * 0.5236); for (const x of [-8, -4, 0, 4, 8]) k.add(new THREE.BoxGeometry(1.4, 98, 1), T[1], X + x, 54, -400.6); yield;
  k.add(new THREE.BoxGeometry(140, 36, 14), T[0], -74, 18, -410).add(new THREE.BoxGeometry(140, 8, 12), C[0], -74, 40, -410); for (let i = 0; i < 18; i++) k.add(new THREE.BoxGeometry(3.4, 20, 0.8), 0xffe2a0, -140 + i * 7.8, 18, -402.6).add(new THREE.ConeGeometry(1.5, 12, 5), T[1], -143.6 + i * 7.8, 46, -404); k.add(new THREE.BoxGeometry(26, 92, 15), T[1], -150, 46, -412); for (const q of [-1, 1]) k.add(new THREE.ConeGeometry(3, 18, 6), T[2], -150 + q * 11, 100, -406); for (let i = 0; i < 4; i++) k.add(new THREE.BoxGeometry(14, 10, 0.8), 0x6a6a7c, -150, 20 + i * 18, -404); yield;
  // dönme dolap
  const D = -262, Y = 74; k.add(new THREE.TorusGeometry(64, 1.5, 6, 54), 0xfbf8f0, D, Y, -404).add(new THREE.TorusGeometry(59, 0.8, 5, 48), 0xd8e0ea, D, Y, -404).add(new THREE.CylinderGeometry(4, 4, 5, 12), 0xfbf8f0, D, Y, -402, Math.PI / 2); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; k.add(new THREE.SphereGeometry(3.4, 8, 6), i % 2 ? 0x9ad8f0 : 0xc8ecf8, D + Math.cos(a) * 69, Y + Math.sin(a) * 69, -402, 0, 0, 0, 1.3, 1, 1); if (i < 14) k.add(new THREE.BoxGeometry(126, 0.4, 0.4), 0xe4ecf4, D, Y, -404, 0, 0, a); } for (const q of [-1, 1]) k.add(new THREE.BoxGeometry(3, 82, 3), 0xe4ecf4, D + q * 16, 37, -398, 0, 0, q * 0.4); yield;
  // büyük kubbe ve iki kuleli köprü
  k.add(new THREE.BoxGeometry(62, 30, 12), T[2], 118, 15, -418).add(new THREE.CylinderGeometry(19, 20, 26, 18), T[2], 118, 43, -418).add(new THREE.SphereGeometry(19, 18, 11), 0x8a9aac, 118, 56, -418, 0, 0, 0, 1, 1.15, 1).add(new THREE.CylinderGeometry(3, 4, 12, 10), T[2], 118, 82, -418).add(new THREE.ConeGeometry(2, 10, 6), 0xffc23a, 118, 93, -418); for (let i = 0; i < 9; i++) k.add(new THREE.BoxGeometry(2, 20, 1), BEY, 100 + i * 4.5, 43, -398.6); for (const q of [-1, 1]) k.add(new THREE.BoxGeometry(9, 22, 10), T[2], 118 + q * 26, 42, -414).add(new THREE.ConeGeometry(6, 12, 8), 0x8a9aac, 118 + q * 26, 58, -414); yield;
  const M = 0x5aa0c8; for (const x of [196, 256]) { k.add(new THREE.BoxGeometry(17, 66, 12), T[0], x, 33, -394).add(new THREE.ConeGeometry(12, 18, 4), C[0], x, 77, -394, 0, Math.PI / 4, 0, 1, 1, 0.7); for (const q of [-1, 1]) k.add(new THREE.ConeGeometry(2.4, 12, 6), C[0], x + q * 8, 72, -388).add(new THREE.BoxGeometry(3, 10, 0.6), 0x4a5a78, x + q * 3.4, 44, -387.6); k.add(new THREE.BoxGeometry(22, 9, 14), 0xb8b0a0, x, 3, -394); } k.add(new THREE.BoxGeometry(180, 4, 8), M, 226, 18, -392).add(new THREE.BoxGeometry(60, 3, 6), M, 226, 54, -392).add(new THREE.BoxGeometry(60, 3, 6), M, 226, 61, -392); for (let i = 0; i < 9; i++) for (const q of [-1, 1]) { const y = 54 - 34 * Math.sin((i + 0.5) / 9 * Math.PI / 2); k.add(new THREE.BoxGeometry(6.6, 2, 3), M, (q < 0 ? 188 : 264) + q * i * 6, y, -391, 0, 0, -q * 0.62 * (1 - i / 10)).add(new THREE.BoxGeometry(0.7, y - 18, 0.7), BEY, (q < 0 ? 188 : 264) + q * i * 6, (y + 18) / 2, -391); } yield;
  // rıhtım, çınarlar, kırmızı otobüsler
  k.add(new THREE.BoxGeometry(900, 7, 12), 0xc8c0b0, 0, 2, -388); for (let i = 0; i < 38; i++) { const x = -420 + i * 22 + r(-4, 4); if (x > 170 && x < 290) continue; k.add(new THREE.CylinderGeometry(0.8, 1, 8, 5), 0x8a7458, x, 9, -385).add(new THREE.SphereGeometry(6, 8, 6), [0x4a9a50, 0x6aa858, 0x3f8a4a][i % 3], x, 16, -385, 0, 0, 0, 1, 0.9, 0.6); if (i % 5 === 2) k.add(new THREE.BoxGeometry(13, 9, 4), 0xd8303a, x + 11, 10.4, -383).add(new THREE.BoxGeometry(12, 2, 4.4), 0x2a3a50, x + 11, 9, -383).add(new THREE.BoxGeometry(12, 2, 4.4), 0x2a3a50, x + 11, 12.6, -383); if (i % 12 === 11) yield; } yield;
  add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(120, 0, 420, 6, 60, -384, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Barselona: portakal altını akşamüstü. Ortada sivri kuleli bazilika, solda tepede masal sarayı ve kremalı evler, sağda renkli oval kule, yelken otel, kaleli tepe, önde palmiyeli kumsal
function* buildBarselona() {
  const mP = paint(), r = rand, K = [0xf4c48a, 0xf0a880, 0xf8e0b8, 0xe8b898, 0xf4d09a], C = [0xc8704a, 0xd88058, 0xb86040], M = [0x2a8ad0, 0x38b8a8, 0xffc42e, 0xf0704a, 0xe85a8a, 0x7ac050], T = [0xe0bc8c, 0xd0a878, 0xecd0a4]; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [34, 20, 10, 5], { far: 0xb0a0b8, near: 0x9aa868 }, { facades: K, roofs: C, roofP: 0.9 }); yield;
  const k = new Kit(); yield;
  for (let j = 0; j < 3; j++) { for (let i = 0; i < 44; i++) { const x = -432 + i * 20 + j * 7, h = 24 + ((i * 5 + j * 3) % 3) * 3 + (2 - j) * 8, z = -438 + j * 15; k.add(new THREE.BoxGeometry(19, h, 9), K[(i * 3 + j) % 5], x, h / 2, z).add(new THREE.BoxGeometry(20, 2.4, 10), C[(i + j) % 3], x, h + 1, z); if (i % 4 === 1) k.add(new THREE.CylinderGeometry(2.4, 2.8, 6, 8), 0xb88860, x, h + 5, z).add(new THREE.ConeGeometry(3, 3, 8), C[0], x, h + 9, z); for (let y = 6; y < h - 2; y += 7) for (const q of [-6, 0, 6]) k.add(new THREE.BoxGeometry(2.6, 4, 0.5), (i + q + y + 9) % 5 > 2 ? 0xffe0a0 : 0x6a8a90, x + q, y, z + 4.7).add(new THREE.BoxGeometry(4, 0.7, 1.2), 0x4a4048, x + q, y - 2.4, z + 5); if (i % 12 === 11) yield; } yield; }
  // bazilika: sekiz sivri kule
  const X = 8; k.add(new THREE.BoxGeometry(96, 46, 14), T[0], X, 23, -412).add(new THREE.ConeGeometry(34, 26, 4), T[1], X, 58, -412, 0, Math.PI / 4, 0, 1, 1, 0.3).add(new THREE.CylinderGeometry(9, 9, 1, 24), 0xfdf6e8, X, 40, -404, Math.PI / 2).add(new THREE.CylinderGeometry(7.6, 7.6, 1.2, 24), 0x4a90d0, X, 40, -403.8, Math.PI / 2).add(new THREE.BoxGeometry(13, 22, 1), 0x7a4a30, X, 11, -404.4); for (const q of [-28, 28]) k.add(new THREE.BoxGeometry(9, 16, 1), 0x7a4a30, X + q, 8, -404.4); for (let i = 0; i < 6; i++) k.add(new THREE.CylinderGeometry(3, 3, 0.8, 14), M[i], X + Math.cos(i * 1.047) * 13.5, 40 + Math.sin(i * 1.047) * 13.5, -404, Math.PI / 2); yield;
  for (const [x, h, w, z] of [[0, 176, 10, -418], [-19, 128, 7.4, -406], [19, 128, 7.4, -406], [-38, 108, 6.8, -404], [38, 108, 6.8, -404], [-11, 144, 7, -422], [11, 144, 7, -422], [-52, 84, 5.4, -410], [52, 84, 5.4, -410]]) { for (let i = 0; i < 8; i++) { const a = w * Math.cos(i / 8 * 1.42), b = w * Math.cos((i + 1) / 8 * 1.42); k.add(new THREE.CylinderGeometry(b, a, h / 8 + 0.2, 12), T[i % 3], X + x, h / 8 * (i + 0.5), z); if (i > 2) for (const q of [-0.45, 0.45]) k.add(new THREE.BoxGeometry(a * 0.22, h / 13, 0.8), 0x7a5a44, X + x + q * a, h / 8 * (i + 0.5), z + a * 0.88); } k.add(new THREE.SphereGeometry(w * 0.36, 10, 8), M[(x + 60) % 6 | 0], X + x, h + 2, z).add(new THREE.ConeGeometry(w * 0.2, w * 1.3, 6), 0xffc42e, X + x, h + w * 1.0, z); } yield;
  // tepe: masal sarayı
  k.add(new THREE.SphereGeometry(1, 18, 9), 0x8aa858, -250, 0, -454, 0, 0, 0, 110, 74, 12); for (const [x, y, w, h, c] of [[-250, 84, 30, 30, 0xf0704a], [-276, 78, 16, 22, 0xffc42e], [-226, 78, 18, 24, 0xe0525a]]) k.add(new THREE.BoxGeometry(w, h, 10), c, x, y, -446).add(new THREE.BoxGeometry(w + 2, 2, 11), 0xfdf6e8, x, y + h / 2, -446).add(new THREE.SphereGeometry(w * 0.34, 12, 8), [0xffc42e, 0xe0525a, 0x2a8ad0][(x + 276) / 25 | 0], x, y + h / 2 + 4, -446, 0, 0, 0, 1, 1.3, 1).add(new THREE.BoxGeometry(w * 0.3, h * 0.4, 0.6), 0x7a3a3a, x, y - 4, -440.6); k.add(new THREE.CylinderGeometry(4, 5, 46, 10), 0xf8dca0, -296, 84, -448).add(new THREE.ConeGeometry(6, 14, 10), 0x2a8ad0, -296, 114, -448); yield;
  for (const [x, c] of [[-168, 0xf0704a], [-136, 0x38b8a8]]) { k.add(new THREE.CylinderGeometry(12, 13, 26, 14), 0xf0d4b0, x, 13, -402).add(new THREE.SphereGeometry(15, 16, 9), c, x, 27, -402, 0, 0, 0, 1, 0.66, 1).add(new THREE.TorusGeometry(13.4, 2, 7, 24), 0xfdf6e8, x, 26, -402, Math.PI / 2).add(new THREE.CylinderGeometry(2.4, 4, 16, 10), 0xfdf6e8, x, 42, -402).add(new THREE.SphereGeometry(3.4, 10, 8), 0xe0362e, x, 52, -402); for (const q of [-5, 5]) k.add(new THREE.CylinderGeometry(2.6, 2.6, 0.6, 12), 0x4a90b8, x + q, 14, -389.4, Math.PI / 2); } yield;
  // oval kule, yelken otel, kaleli tepe
  k.add(new THREE.SphereGeometry(1, 20, 18), 0x4a78b8, 138, 58, -446, 0, 0, 0, 20, 82, 10); for (let i = 0; i < 70; i++) { const y = 6 + (i * 37) % 124, q = Math.sqrt(Math.max(0, 1 - ((y - 58) / 82) ** 2)), x = ((i * 0.618) % 1 * 2 - 1) * 17 * q; k.add(new THREE.BoxGeometry(3.4, 3, 0.8), [0xe0525a, 0xf0704a, 0x6ab0e0, 0xffc42e][i % 4], 138 + x, y, -435.4 - Math.abs(x) * 0.12); } yield;
  { const g = new THREE.CylinderGeometry(58, 58, 8, 22, 1, false, 0, Math.PI / 2); k.add(g, 0xb8d8e8, 356, 4, -408, -Math.PI / 2, 0, 0, 0.72, 1, 2.1); for (let i = 0; i < 12; i++) k.add(new THREE.BoxGeometry(40 * Math.sqrt(1 - (i / 12.6) ** 2), 1, 1), 0xf4fafc, 356 + 20 * Math.sqrt(1 - (i / 12.6) ** 2), 6 + i * 9.6, -399.6); }
  k.add(new THREE.SphereGeometry(1, 16, 8), 0x7a9a50, 262, 0, -450, 0, 0, 0, 80, 58, 12).add(new THREE.BoxGeometry(62, 14, 10), T[1], 262, 60, -444).add(new THREE.BoxGeometry(12, 26, 10), T[0], 262, 70, -442); for (let i = 0; i < 9; i++) k.add(new THREE.BoxGeometry(4, 4, 3), T[0], 234 + i * 7, 69, -438); yield;
  // kumsal, palmiyeler, şemsiyeler
  k.add(new THREE.BoxGeometry(900, 6, 10), 0xe0ccaa, 0, 2, -392).add(new THREE.BoxGeometry(900, 2, 12), 0xf4e0b4, 0, 0.6, -383); for (let i = 0; i < 40; i++) { const x = -420 + i * 21 + r(-3, 3); k.add(new THREE.CylinderGeometry(0.6, 0.9, 15, 5), 0xb08c64, x, 11, -387); for (let j = 0; j < 5; j++) { const a = j * 1.257; k.add(new THREE.SphereGeometry(5, 6, 4), j % 2 ? 0x3a9a50 : 0x4ab060, x + Math.cos(a) * 4, 19, -387 + Math.sin(a) * 2, 0, -a, -0.35, 1, 0.16, 0.4); } k.add(new THREE.ConeGeometry(4, 2.4, 7), [0xe0362e, 0xffc42e, 0xfdf6e8][i % 3], x + 10, 5, -380); if (i % 10 === 9) yield; } yield;
  add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(90, 0, 420, 6, 60, -384, glowTex); yield;
  farShipsBuild(mP); yield;
}

// Hamburg: karlı kış sabahı. Ortada yeşil kuleli kilise, solda tuğla ambarlar ve belediye sarayı, sağda dalga çatılı konser salonu, liman vinçleri, televizyon kulesi, önde karkaslı evler ve çamlar
function* buildHamburg() {
  const mP = paint(), r = rand, K = [0xf8ecd4, 0xf4d8a8, 0xf0c8b8, 0xdce8dc, 0xe8d0b8], C = [0xb8503c, 0x8a4a3a, 0xa85840], B = [0xa04a34, 0xb0583e, 0x8e4230], G = 0x4aa088; yield;
  farClouds(); yield;
  yield* farRidges(mP, mP, mP, [26, 14, 8, 4], { far: 0xa8b8cc, near: 0x7a9c88 }, { facades: K, roofs: C, roofP: 0.9 }); yield;
  const k = new Kit(); yield;
  for (let j = 0; j < 2; j++) { for (let i = 0; i < 48; i++) { const x = -436 + i * 18.4 + j * 8, h = 24 + ((i * 5 + j * 3) % 4) * 4 + (1 - j) * 10, z = -432 + j * 18, c = K[(i * 3 + j) % 5]; k.add(new THREE.BoxGeometry(16.6, h, 9), c, x, h / 2, z).add(new THREE.ConeGeometry(12.4, 15, 4), C[(i + j) % 3], x, h + 7.4, z, 0, Math.PI / 4, 0, 1, 1, 0.6).add(new THREE.ConeGeometry(7.4, 8.8, 4), 0xf4f8ff, x, h + 11, z, 0, Math.PI / 4, 0, 1, 1, 0.62); for (const q of [-7.4, 0, 7.4]) k.add(new THREE.BoxGeometry(0.9, h, 0.5), 0x5a3a28, x + q, h / 2, z + 4.7); for (let y = 7; y < h - 2; y += 8) { k.add(new THREE.BoxGeometry(16.4, 0.9, 0.5), 0x5a3a28, x, y + 4, z + 4.7); for (const q of [-3.8, 3.8]) k.add(new THREE.BoxGeometry(3.2, 4, 0.5), (i + q + y + 9) % 4 > 1 ? 0xffe0a0 : 0x6a8aa0, x + q, y, z + 4.8); } if (i % 12 === 11) yield; } yield; }
  // kilise: tuğla gövde, saatli kule, yeşil bakır külah
  const X = 4; k.add(new THREE.BoxGeometry(64, 50, 14), B[1], X - 24, 25, -412).add(new THREE.ConeGeometry(42, 24, 4), G, X - 24, 62, -412, 0, Math.PI / 4, 0, 1, 1, 0.3).add(new THREE.BoxGeometry(27, 98, 18), B[0], X + 20, 49, -408).add(new THREE.BoxGeometry(30, 3, 20), 0xfdf6e8, X + 20, 98, -408).add(new THREE.CylinderGeometry(9.4, 9.4, 1, 28), 0xfdf6e8, X + 20, 84, -398.6, Math.PI / 2).add(new THREE.BoxGeometry(1.4, 7, 0.6), 0x2e2a36, X + 20, 87, -397.8).add(new THREE.BoxGeometry(5, 1.4, 0.6), 0x2e2a36, X + 22, 84, -397.8).add(new THREE.CylinderGeometry(11, 14, 7, 14), G, X + 20, 103, -408).add(new THREE.CylinderGeometry(8, 8, 15, 14), 0x6ac0a8, X + 20, 113, -408).add(new THREE.SphereGeometry(11, 16, 10), G, X + 20, 122, -408, 0, 0, 0, 1, 0.8, 1).add(new THREE.ConeGeometry(4, 34, 10), G, X + 20, 146, -408).add(new THREE.SphereGeometry(2, 8, 6), 0xffc23a, X + 20, 163, -408); for (let i = 0; i < 8; i++) k.add(new THREE.BoxGeometry(1.6, 15, 1.6), 0xfdf6e8, X + 20 + Math.sin(i * 0.785) * 9, 113, -408 + Math.cos(i * 0.785) * 9); for (let i = 0; i < 5; i++) k.add(new THREE.BoxGeometry(5, 20, 0.8), 0x7ab0c8, X - 48 + i * 11, 22, -404.6).add(new THREE.CylinderGeometry(2.5, 2.5, 0.8, 12), 0x7ab0c8, X - 48 + i * 11, 32, -404.6, Math.PI / 2); for (const y of [26, 54]) k.add(new THREE.BoxGeometry(6, 14, 0.8), 0x7ab0c8, X + 20, y, -398.7); yield;
  // tuğla ambarlar: basamaklı çatılar
  for (let i = 0; i < 7; i++) { const x = -262 + i * 24, h = 42 + (i % 3) * 5; k.add(new THREE.BoxGeometry(23, h, 14), B[i % 3], x, h / 2, -406); for (let q = 0; q < 4; q++) k.add(new THREE.BoxGeometry(20 - q * 5, 4, 12), q === 3 ? G : B[i % 3], x, h + 2 + q * 4, -405).add(new THREE.BoxGeometry(5, 1, 12.4), 0xf4f8ff, x - 7.4 + q * 2.4, h + 4.2 + q * 4, -405).add(new THREE.BoxGeometry(5, 1, 12.4), 0xf4f8ff, x + 7.4 - q * 2.4, h + 4.2 + q * 4, -405); for (let y = 8; y < h; y += 9) for (const q of [-7, 0, 7]) k.add(new THREE.BoxGeometry(3.4, 5.4, 0.6), (y + q + i) % 4 > 1 ? 0xffe0a0 : 0xd8e8f0, x + q, y, -398.7); if (i === 3) yield; } yield;
  // televizyon kulesi ve belediye sarayı
  k.add(new THREE.CylinderGeometry(2, 5, 150, 12), 0xd8dce4, -318, 75, -448).add(new THREE.CylinderGeometry(14, 9, 8, 22), 0xf0f2f6, -318, 120, -448).add(new THREE.CylinderGeometry(9, 14, 5, 22), 0xc8d0dc, -318, 127, -448).add(new THREE.CylinderGeometry(8, 6, 5, 18), 0xf0f2f6, -318, 140, -448).add(new THREE.CylinderGeometry(0.7, 1.4, 46, 8), 0xd8303a, -318, 172, -448); for (const [x, w, h] of [[-366, 74, 44]]) { k.add(new THREE.BoxGeometry(w, h, 14), 0xe0d0b4, x, h / 2, -404).add(new THREE.ConeGeometry(w * 0.62, 20, 4), G, x, h + 10, -404, 0, Math.PI / 4, 0, 1, 1, 0.24).add(new THREE.BoxGeometry(14, 70, 14), 0xe0d0b4, x, 35, -401).add(new THREE.ConeGeometry(10, 36, 4), G, x, 88, -401, 0, Math.PI / 4).add(new THREE.CylinderGeometry(4.4, 4.4, 1, 18), 0xfdf6e8, x, 62, -393.6, Math.PI / 2); for (let i = 0; i < 7; i++) k.add(new THREE.BoxGeometry(5, 18, 0.8), 0x6a8aa0, x - 30 + i * 10, 20, -396.6); } yield;
  // konser salonu: tuğla taban, cam gövde, dalga çatı
  k.add(new THREE.BoxGeometry(92, 34, 16), B[2], 148, 17, -404).add(new THREE.BoxGeometry(92, 48, 16), 0xa8d4e8, 148, 60, -404); for (let i = 0; i < 9; i++) for (let y = 0; y < 5; y++) k.add(new THREE.BoxGeometry(8.6, 7.6, 0.8), [0xc4e4f2, 0x8cc0dc, 0xe4f4fa][(i * 2 + y) % 3], 108 + i * 10, 41 + y * 9.4, -395.7); for (let i = 0; i < 10; i++) for (const y of [8, 18, 28]) k.add(new THREE.BoxGeometry(3, 4, 0.6), 0x4a2a24, 107 + i * 9, y, -395.8); for (let i = 0; i < 24; i++) { const u = i / 23, h = 6 + Math.abs(Math.sin(u * Math.PI * 3.2 + 0.5)) * 20 + u * 10; k.add(new THREE.BoxGeometry(4.1, h, 16), 0xf4fafc, 104 + u * 88, 84 + h / 2, -404); } yield;
  // liman vinçleri ve konteynerler
  for (let i = 0; i < 5; i++) { const x = 226 + i * 42, c = [0xe8862e, 0x2a78c0, 0xd8303a][i % 3]; for (const q of [-8, 8]) k.add(new THREE.BoxGeometry(2, 62, 2), c, x + q, 31, -398).add(new THREE.BoxGeometry(1.2, 28, 1.2), c, x, 30 + q, -398, 0, 0, q > 0 ? 0.6 : -0.6); k.add(new THREE.BoxGeometry(56, 3, 3), c, x - 8, 62, -398).add(new THREE.BoxGeometry(2, 26, 2), c, x + 6, 75, -398).add(new THREE.BoxGeometry(42, 1, 1), c, x - 14, 75, -398, 0, 0, 0.56).add(new THREE.BoxGeometry(8, 5, 5), 0xfdf6e8, x + 12, 58, -396).add(new THREE.BoxGeometry(0.6, 20, 0.6), 0x2e2a36, x - 22, 51, -397).add(new THREE.BoxGeometry(11, 5, 5), [0x46a058, 0xffc42e, 0x2a8ac0][i % 3], x - 22, 39, -397); for (let j = 0; j < 8; j++) k.add(new THREE.BoxGeometry(11, 5, 6), [0xd8303a, 0x2a8ac0, 0x46a058, 0xffc42e][(i + j) % 4], x - 14 + (j % 4) * 11.4, 5 + (j >> 2) * 5.2, -388); } yield;
  // rıhtım, çamlar, ışıklı büyük Noel ağacı
  k.add(new THREE.BoxGeometry(900, 6, 10), 0xc0c4cc, 0, 2, -392).add(new THREE.BoxGeometry(900, 1.4, 11), 0xf4f8ff, 0, 5.4, -392); for (let i = 0; i < 46; i++) { const x = -424 + i * 18.4 + r(-4, 4), h = r(11, 17); if (x > 200) continue; for (let j = 0; j < 3; j++) k.add(new THREE.ConeGeometry(5 - j * 1.2, h * 0.5, 7), j % 2 ? 0x3f9058 : 0x2f7a4a, x, 8 + h * (0.2 + j * 0.26), -386).add(new THREE.ConeGeometry(3 - j * 0.7, h * 0.22, 7), 0xf4f8ff, x, 8 + h * (0.34 + j * 0.26), -385.8); if (i % 12 === 11) yield; }
  for (let j = 0; j < 6; j++) { k.add(new THREE.ConeGeometry(17 - j * 2.6, 17, 12), j % 2 ? 0x3f9058 : 0x2f7a4a, 74, 14 + j * 9, -384); for (let i = 0; i < 8; i++) k.add(new THREE.SphereGeometry(1.2, 6, 5), [0xd8303a, 0xffc42e, 0x7ac8f0, 0xf08ab0][(i + j) % 4], 74 + Math.sin(i * 0.4 - 1.4) * (15 - j * 2.4), 8 + j * 9, -384 + Math.cos(i * 0.4 - 1.4) * (15 - j * 2.4)); } k.add(new THREE.SphereGeometry(3.4, 10, 8), 0xffd84a, 74, 69, -384); yield;
  add(yield* k.buildSteps(), mP, 0, 0, 0); yield;
  const glowTex = glow(); yield;
  farLights(110, 0, 420, 6, 60, -384, glowTex); yield;
  farShipsBuild(mP); yield;
}

const FAR = { hamburg: buildHamburg, barselona: buildBarselona, londra: buildLondra, nice: buildNice, saintmichel: buildSaintmichel, paris: buildParis, hawaii: buildHawaii, sanfrancisco: buildSanfrancisco, neworleans: buildNeworleans, newyork: buildNewyork, salvador: buildSalvador, iguacu: buildIguacu, manaus: buildManaus, rio: buildRio, asvan: buildAsvan, luksor: buildLuksor, kahire: buildKahire, iskenderiye: buildIskenderiye, cinqueterre: buildCinqueterre, venedik: buildVenedik, napoli: buildNapoli, roma: buildRoma, istanbul: buildIstanbul, izmir: buildIzmir, antalya: buildAntalya, mugla: buildMugla, canakkale: buildCanakkale, trabzon: buildTrabzon, samsun: buildSamsun, rize: buildRize, mersin: buildMersin, tokyo: buildTokyo, kyoto: buildKyoto, osaka: buildOsaka, sapporo: buildSapporo };
let farCity = null;
// lazy: ufuk silüeti adım adım kurulur (dönen işi main.js kuyruğa koyar), bitene dek gizli; araya başka şehir girerse yarım iş bırakılır.
// Haritada şehre dokununca tek seferde kurmak telefonda yarım saniyeyi geçiyor, müzik kesiliyordu.
export function setCityLook(id, lazy = false) {
  if (id === farCity) return null;
  farCity = id;
  Object.assign(PAL, BASE_PAL, CITY_PAL[id]);
  far.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
  far.clear(); farMats.length = 0; farShips.length = 0; teaMist = null;
  hemi.groundColor.setHex(PAL.hemiGround); sunLight.color.setHex(PAL.sunLight);
  const it = (FAR[id] || FAR.istanbul)();
  const job = (function* () {
    for (;;) { if (farCity !== id) return; if (it.next().done) break; yield; }
    yield* mergeFar(id); if (farCity !== id) return;
    far.visible = true;
  })();
  far.visible = false;
  if (!lazy) { while (!job.next().done); return null; }
  return job;
}

// ---------------- deniz (GPU'da dalga, Fresnel + güneş parıltısı) ----------------
const WATER_W = 300, WATER_D = 420, SEG_X = MOBILE ? 60 : 90, SEG_Z = MOBILE ? 84 : 130; // telefonda daha seyrek su ağı
export const CELL = WATER_D / SEG_Z;
// Dalga argümanları küçük tutulur: p suyun merkezine göre yerel (uOrigin), fazlar (k·origin + ω·t) CPU'da 2π'ye sarılır.
// Dünya koordinatı Boğaz boyunca on binlere çıkar; telefon GPU'su o büyüklükte sin()'i bozuk hesaplar (su kumlanır).
const WAVE = `
  uniform vec2 uOrigin; uniform vec3 uPh; uniform vec4 uRp;
  float wave(vec2 p){
    return sin(p.x*0.16 + p.y*0.11 + uPh.x)*0.36
         + sin(p.x*0.33 - p.y*0.07 + uPh.y)*0.17
         + sin(p.x*0.71 + p.y*0.53 + uPh.z)*0.06;
  }
  // eğim türevden: dört kez wave() yerine üç cos (telefonda piksel başına ucuz)
  vec2 waveGrad(vec2 p){
    float c1 = cos(p.x*0.16 + p.y*0.11 + uPh.x)*0.36, c2 = cos(p.x*0.33 - p.y*0.07 + uPh.y)*0.17, c3 = cos(p.x*0.71 + p.y*0.53 + uPh.z)*0.06;
    return vec2(c1*0.16 + c2*0.33 + c3*0.71, c1*0.11 - c2*0.07 + c3*0.53);
  }`;
// [kx, kz, ω]: dalgalar (uPh) ve ince kırışıklar (uRp); CPU fazı ile shader aynı tabloyu kullanır
const WAVES = [[0.16, 0.11, 1.3], [0.33, -0.07, 2.0], [0.71, 0.53, 2.9]];
const RIPS = [[2.3, 0, 3.1], [0.7, 1.9, -2.4], [0, 2.7, 2.6], [1.3, 0.9, -3.3]];
const waterMat = new THREE.ShaderMaterial({
  fog: true,
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uOrigin: { value: new THREE.Vector2() }, uPh: { value: new THREE.Vector3() }, uRp: { value: new THREE.Vector4() },
    uDeep: { value: new THREE.Color(PAL.seaDeep) }, uShallow: { value: new THREE.Color(PAL.seaShallow) },
    uSky: { value: new THREE.Color(PAL.seaSky) }, uSun: { value: new THREE.Color(0xffe2b0) },
    uSunDir: { value: SUN_DIR.clone() }, uFar: { value: new THREE.Color(PAL.seaFar) },
  }]),
  vertexShader: `${WAVE}
    varying vec3 vWorld; varying float vH;
    #include <fog_pars_vertex>
    void main(){
      vec4 wp = modelMatrix * vec4(position, 1.0);
      // uzakta dalga söner: virajda bükülen ufuk kabarmaz, sakin bir çizgi kalır
      float h = wave(wp.xz - uOrigin) * (1.0 - smoothstep(90.0, 190.0, length(wp.xz - cameraPosition.xz)));
      #ifdef FLAT
        h = 0.0;
      #endif
      wp.y += h; vH = h; vWorld = wp.xyz;
      vec4 mvPosition = viewMatrix * wp;
      ${BEND_GLSL}
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: `${WAVE}
    uniform vec3 uDeep, uShallow, uSky, uSun, uSunDir, uFar;
    varying vec3 vWorld; varying float vH;
    #include <fog_pars_fragment>
    void main(){
      vec2 p = vWorld.xz - uOrigin, gr = waveGrad(p);
      float hx = gr.x, hz = gr.y;
      vec2 rip = vec2(sin(p.x*2.3 + uRp.x) + sin(p.y*1.9 + p.x*0.7 + uRp.y),
                      sin(p.y*2.7 + uRp.z) + sin(p.x*1.3 + p.y*0.9 + uRp.w)) * 0.07;
      vec3 n = normalize(vec3(-hx + rip.x, 1.0, -hz + rip.y));
      vec3 v = normalize(cameraPosition - vWorld);
      float fres = pow(1.0 - max(dot(n, v), 0.0), 4.0);
      vec3 col = mix(uDeep, uShallow, smoothstep(-0.45, 0.55, vH));
      col = mix(col, uSky, clamp(fres * 0.9, 0.0, 0.6)); // yansıma suyu boğmasın: turkuaz okunur
      vec3 r = reflect(-v, n);
      float s = max(dot(r, uSunDir), 0.0);
      col += uSun * (pow(s, 140.0) * 1.7 + pow(s, 12.0) * 0.14);
      float crest = smoothstep(0.42, 0.58, vH + rip.x * 0.6);
      col = mix(col, vec3(0.93, 1.0, 0.98), crest * 0.3);
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      // uzak su sis rengine (şeftali) değil puslu deniz rengine solar: siluetin dibine kadar su gibi okunur
      #ifdef USE_FOG
        gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(uFar, 1.0)).rgb, smoothstep(fogNear, fogFar, vFogDepth)); // renk çıktı uzayında: gökle aynı tonda
      #endif
    }`,
});
const waterGeo = new THREE.PlaneGeometry(WATER_W, WATER_D, SEG_X, SEG_Z);
waterGeo.rotateX(-Math.PI / 2);
export const water = new THREE.Mesh(waterGeo, waterMat);
water.frustumCulled = false;
scene.add(water);
// açık deniz: dalgalı suyun altında geniş, düz bir katman. Virajda dalgalı suyun yan kenarı görüşe döndüğünde
// arkasında gökyüzü değil deniz görünür. Aynı shader ve uniform'lar, yalnız dalgasız.
const seaMat = new THREE.ShaderMaterial({ fog: true, uniforms: waterMat.uniforms, vertexShader: waterMat.vertexShader, fragmentShader: waterMat.fragmentShader, defines: { FLAT: '' } });
const seaGeo = new THREE.PlaneGeometry(1600, 1600, 48, 48); seaGeo.rotateX(-Math.PI / 2);
const sea = new THREE.Mesh(seaGeo, seaMat);
sea.position.y = -0.65; sea.frustumCulled = false; sea.renderOrder = -1;
scene.add(sea);
// CPU tarafı aynı dalga (gölge ve sıçrama yüksekliği için)
export const waveAt = (x, z, t) => Math.sin(x * 0.16 + z * 0.11 + t * 1.3) * 0.36 + Math.sin(x * 0.33 - z * 0.07 + t * 2.0) * 0.17;
export function updateWater(t, cx, cz) {
  water.position.z = Math.round((cz - 150) / CELL) * CELL;
  water.position.x = Math.round(cx / CELL) * CELL;
  sea.position.x = water.position.x; sea.position.z = water.position.z - 300;
  const ox = water.position.x, oz = water.position.z, U = waterMat.uniforms, TAU = Math.PI * 2;
  const ph = ([kx, kz, w]) => (((kx * ox + kz * oz + w * t) % TAU) + TAU) % TAU;
  U.uOrigin.value.set(ox, oz);
  U.uPh.value.set(ph(WAVES[0]), ph(WAVES[1]), ph(WAVES[2]));
  U.uRp.value.set(ph(RIPS[0]), ph(RIPS[1]), ph(RIPS[2]), ph(RIPS[3]));
}

// virajda yön değişince güneş, gökyüzü ve sudaki parıltı birlikte döner (uzak siluet main.js'te)
const Y_AXIS = new THREE.Vector3(0, 1, 0);
export function setHeading(yaw) {
  sky.rotation.y = yaw;
  waterMat.uniforms.uSunDir.value.copy(SUN_DIR).applyAxisAngle(Y_AXIS, yaw);
}

// ---------------- hava tonu ----------------
// tint: hedef renk, amt: ne kadar karışır, sun: güneş/parıltı gücü; fog: [near, far]
const WEATHER = {
  clear: { farFog: 0, tint: 0xffffff, amt: 0, sun: 1, fog: [60, 260] },
  rain: { farFog: 0.55, tint: 0x5d6879, amt: 0.62, sun: 0.26, fog: [30, 185], sea: 1.05, light: 0.78, sky: 0.82 }, // bulutlu, kurşuni: belli olsun
  snow: { farFog: 0.5, tint: 0xd3e3f8, amt: 0.46, sun: 0.85, fog: [40, 220], farK: 0.8 }, // ayaz: serin mavi, parlak; siluet seçilir
  fog: { farFog: 1, tint: 0xece4e2, amt: 0.66, sun: 0.75, fog: [14, 135], glow: 0.4, farK: 1.25 }, // glow: sis şehrin ufuk renginden ışık alır (gri değil); görüş mesafesi aynı
};
const _t = new THREE.Color(), _hz = new THREE.Color();
const toned = (hex, w) => new THREE.Color(hex).lerp(_t, w.amt);
let teaMist = null, mistKind = 'clear';
const MIST = { clear: 0, rain: 0.22, snow: 0.3, fog: 0.5 };
function applyMist() { if (!teaMist) return; teaMist.material.opacity = MIST[mistKind] || 0; teaMist.visible = teaMist.material.opacity > 0; if (scene.fog) teaMist.material.color.copy(scene.fog.color); }
export function applyWeather(kind) {
  const w = WEATHER[kind] || WEATHER.clear; _t.setHex(w.tint); if (w.glow) _t.lerp(_hz.setHex(PAL.horizon), w.glow); mistKind = kind;
  const u = skyMat.uniforms, ws = { amt: w.sky || w.amt }; // yağmurda gök ayrıca koyulaşır: bulutlu, kurşuni
  u.top.value.copy(toned(PAL.skyTop, ws)); u.mid.value.copy(toned(PAL.skyMid, ws)); u.low.value.copy(toned(PAL.skyLow, ws)); u.hor.value.copy(toned(PAL.horizon, ws));
  u.sunCol.value.setHex(PAL.sun).multiplyScalar(w.sun);
  scene.fog.color.copy(toned(PAL.fog, w)); scene.fog.near = w.fog[0]; scene.fog.far = w.fog[1];
  const wu = waterMat.uniforms;
  wu.uSky.value.copy(toned(PAL.seaSky, w)); wu.uFar.value.copy(toned(PAL.seaFar, w)).lerp(scene.fog.color, w.farFog); wu.uSun.value.setHex(0xffe2b0).multiplyScalar(w.sun);
  wu.uDeep.value.copy(toned(PAL.seaDeep, { amt: w.amt * (w.sea || 0.4) })); wu.uShallow.value.copy(toned(PAL.seaShallow, { amt: w.amt * (w.sea || 0.4) }));
  sunLight.intensity = 2.4 * (0.5 + w.sun * 0.5) * (w.light || 1); hemi.color.copy(toned(PAL.hemiSky, w)); hemi.intensity = 1.25 * (w.light || 1);
  for (const m of farMats) {
    const amt = Math.min(0.85, w.amt * (w.farK || 1.1));
    if (m.userData.wash) m.userData.wash.value.set(_t.r, _t.g, _t.b, amt); else m.color.copy(toned(m.userData.base, { amt }));
  }
  applyMist();
}

// Kostüm podyumu akşamı: gök ve uzak siluet alacakaranlık tonuna çekilir (a: 0..1). duskLook(0) havanın kendi tonuna döndürür.
const DUSK = { top: 0x10163a, mid: 0x3a2d66, low: 0xc85e6a, hor: 0xff9660 }, _d = new THREE.Color();
export function duskLook(a) {
  if (!a) return applyWeather(mistKind);
  const u = skyMat.uniforms;
  for (const [k, p] of [['top', 'skyTop'], ['mid', 'skyMid'], ['low', 'skyLow'], ['hor', 'horizon']]) u[k].value.setHex(PAL[p]).lerp(_d.setHex(DUSK[k]), a);
  u.sunCol.value.setHex(0xff9a58).multiplyScalar(0.8);
  _d.setHex(0x2a2048);
  for (const m of farMats) { if (m.userData.wash) m.userData.wash.value.set(_d.r, _d.g, _d.b, 0.62 * a); else m.color.setHex(m.userData.base).lerp(_d, 0.62 * a); }
}
