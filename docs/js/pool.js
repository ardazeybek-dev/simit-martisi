import * as THREE from 'three';
// ---------------- ortak model havuzu ----------------
// Eskiden her model türü ayrı bir InstancedMesh'ti: karede 50-70 çizim ve o kadar tampon gönderimi, çoğunda tek nesne.
// Burada bütün modellerin köşeleri birkaç büyük sayfada durur; karede tek küçük doku (matrisler) gider, sayfa + malzeme başına tek çizim yapılır.
// Köşe başına: konum (3 float) + renk ve yuva no (4 x 16 bit). Yuva no → dokudaki tablo → modelin ilk matrisi; gl_InstanceID onun üstüne eklenir.
// Kullanım: poolBegin() → poolAdd(geometri, malzeme, matris)... → poolEnd(scene). Aynalı (negatif ölçekli) parça ve gölge haritası buraya girmez (models.js syncBatches).
// Ayar: PAGE (sayfadaki köşe sayısı), SLOTS (sayfadaki model sayısı), IDLE (bu kadar kare çizilmeyen modelin yeri boşalır)
const PAGE = 160000, SLOTS = 256, IDLE = 600, TEX_W = 256, COL_MAX = 4; // COL_MAX: yolcu yüzleri aydınlatıldığı için köşe rengi 1'i aşabilir
const pages = [], recs = new Map(), meshes = new Map(), groups = new Map(), live = [];
let ext, tex = null, data = null;

function newPage(min) {
  const size = Math.max(PAGE, min), pos = new THREE.BufferAttribute(new Float32Array(size * 3), 3), col = new THREE.BufferAttribute(new Uint16Array(size * 4), 4, true);
  const p = { id: pages.length, pos, col, free: [[0, size]], slots: Array.from({ length: SLOTS }, (_, i) => SLOTS - 1 - i) };
  pages.push(p); return p;
}
function alloc(n) {
  for (const p of pages) {
    if (!p.slots.length) continue;
    const i = p.free.findIndex(f => f[1] >= n); if (i < 0) continue;
    const f = p.free[i], start = f[0]; f[0] += n; f[1] -= n; if (!f[1]) p.free.splice(i, 1);
    return { page: p, start, slot: p.slots.pop() };
  }
  newPage(n); return alloc(n);
}
function release(r) {
  const F = r.page.free; r.page.slots.push(r.slot);
  let i = F.findIndex(f => f[0] > r.start); if (i < 0) i = F.length;
  F.splice(i, 0, [r.start, r.count]);
  if (F[i + 1] && F[i][0] + F[i][1] === F[i + 1][0]) { F[i][1] += F[i + 1][1]; F.splice(i + 1, 1); }
  if (i && F[i - 1][0] + F[i - 1][1] === F[i][0]) { F[i - 1][1] += F[i][1]; F.splice(i, 1); }
}
const verOf = g => g.attributes.position.version + g.attributes.color.version;
function record(g) {
  let r = recs.get(g.id);
  if (r && r.g === g && r.ver === verOf(g)) return r;
  if (r) { release(r); recs.delete(g.id); }
  const P = g.attributes.position, C = g.attributes.color, ix = g.index, n = ix ? ix.count : P.count;
  const a = alloc(n), pos = a.page.pos.array, col = a.page.col.array, k = 65535 / COL_MAX;
  if (!ix && P.array.length === n * 3) pos.set(P.array, a.start * 3);
  for (let i = 0, o = a.start * 3, q = a.start * 4; i < n; i++, o += 3, q += 4) {
    const v = ix ? ix.getX(i) : i;
    if (ix || P.array.length !== n * 3) { pos[o] = P.getX(v); pos[o + 1] = P.getY(v); pos[o + 2] = P.getZ(v); }
    col[q] = Math.min(65535, C.getX(v) * k + 0.5); col[q + 1] = Math.min(65535, C.getY(v) * k + 0.5); col[q + 2] = Math.min(65535, C.getZ(v) * k + 0.5); col[q + 3] = a.slot;
  }
  a.page.pos.addUpdateRange(a.start * 3, n * 3); a.page.pos.needsUpdate = true;
  a.page.col.addUpdateRange(a.start * 4, n * 4); a.page.col.needsUpdate = true;
  r = { ...a, count: n, g, ver: verOf(g), idle: 0 };
  recs.set(g.id, r); return r;
}

// malzemenin kopyası: viraj, sis ve lamba kodu aynen kalır; yalnız köşenin yeri matris dokusundan, rengi ortak tampondan gelir
function poolMat(mat, uni) {
  const m = mat.clone(), key = 'pool|' + mat.customProgramCacheKey();
  m.onBeforeCompile = function (sh, r) {
    mat.onBeforeCompile.call(m, sh, r);
    sh.uniforms.uPool = uni.tex; sh.uniforms.uTab = uni.tab;
    sh.vertexShader = `uniform highp sampler2D uPool; uniform int uTab; attribute vec4 aCol;
vec4 poolAt(int i) { return texelFetch(uPool, ivec2(i & ${TEX_W - 1}, i >> ${Math.log2(TEX_W)}), 0); }
` + sh.vertexShader.replace('#include <color_vertex>', `vColor = aCol.rgb * ${COL_MAX.toFixed(1)};`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  { int s = int(aCol.a * 65535.0 + 0.5), b = int(poolAt(uTab + (s >> 2))[s & 3] + 0.5) + gl_InstanceID * 3;
    vec4 v = vec4(transformed, 1.0); transformed = vec3(dot(poolAt(b), v), dot(poolAt(b + 1), v), dot(poolAt(b + 2), v)); }`);
  };
  m.customProgramCacheKey = () => key;
  return m;
}
const uTex = { value: null };
function meshOf(scene, page, mat) {
  const key = page.id + '|' + mat.id; let e = meshes.get(key);
  if (!e) {
    const g = new THREE.InstancedBufferGeometry(), tab = { value: 0 };
    g.setAttribute('position', page.pos); g.setAttribute('aCol', page.col);
    const mesh = new THREE.Mesh(g, poolMat(mat, { tex: uTex, tab }));
    mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
    e = { mesh, g, tab, starts: new Int32Array(SLOTS), counts: new Int32Array(SLOTS), inst: new Int32Array(SLOTS), n: 0 };
    // ilk modeli three.js çizer; program ve tamponlar hâlâ bağlıyken kalanı tek komutla eklenir
    mesh.onAfterRender = r => {
      if (e.n < 2) return;
      const gl = r.getContext(); if (ext === undefined) ext = gl.getExtension('WEBGL_multi_draw');
      if (ext) ext.multiDrawArraysInstancedWEBGL(gl.TRIANGLES, e.starts, 1, e.counts, 1, e.inst, 1, e.n - 1);
      else for (let i = 1; i < e.n; i++) gl.drawArraysInstanced(gl.TRIANGLES, e.starts[i], e.counts[i], e.inst[i]);
    };
    meshes.set(key, e); scene.add(mesh);
  }
  return e;
}

export function poolBegin() { for (const q of live) q.n = 0; live.length = 0; }
export function poolAdd(g, mat, matKey, matrix) {
  const key = g.id * 8 + matKey; let q = groups.get(key);
  if (!q) groups.set(key, q = { g, mat, n: 0, m: [] });
  if (!q.n) live.push(q);
  q.m[q.n++] = matrix;
}
export function poolEnd(scene) {
  for (const e of meshes.values()) e.n = 0;
  let total = 0; for (const q of live) total += q.n;
  // yer: bütün matrisler (3'er piksel), ardından çizilen her sayfa + malzeme için bir tablo (piksel başına 4 yuva)
  const need = total * 3 + (pages.length + 2) * 8 * (SLOTS >> 2);
  if (!tex || data.length < need * 4) {
    let h = tex ? tex.image.height : 8; while (h * TEX_W < need) h *= 2;
    if (tex) tex.dispose();
    data = new Float32Array(TEX_W * h * 4); tex = new THREE.DataTexture(data, TEX_W, h, THREE.RGBAFormat, THREE.FloatType); uTex.value = tex;
  }
  let at = 0, tabs = total * 3;
  for (const q of live) {
    const r = record(q.g), e = meshOf(scene, r.page, q.mat); r.idle = 0;
    if (!e.n) { e.tab.value = tabs; tabs += SLOTS >> 2; }
    if (tabs * 4 > data.length) { at = -1; break; } // olmaz: 8 malzeme ve 2 yeni sayfa payı var
    data[e.tab.value * 4 + r.slot] = at;
    e.starts[e.n] = r.start; e.counts[e.n] = r.count; e.inst[e.n] = q.n; e.n++;
    for (let i = 0; i < q.n; i++, at += 3) {
      const m = q.m[i].elements, o = at * 4;
      data[o] = m[0]; data[o + 1] = m[4]; data[o + 2] = m[8]; data[o + 3] = m[12];
      data[o + 4] = m[1]; data[o + 5] = m[5]; data[o + 6] = m[9]; data[o + 7] = m[13];
      data[o + 8] = m[2]; data[o + 9] = m[6]; data[o + 10] = m[10]; data[o + 11] = m[14];
    }
  }
  tex.needsUpdate = true;
  for (const e of meshes.values()) { e.mesh.visible = e.n > 0; if (e.n) { e.g.setDrawRange(e.starts[0], e.counts[0]); e.g.instanceCount = e.inst[0]; } }
  for (const [id, r] of recs) if (++r.idle > IDLE) { release(r); recs.delete(id); }
  for (const [k, q] of groups) if (!q.n && !recs.has(q.g.id)) groups.delete(k); // silinen nesnenin matrisi bellekte tutulmasın
}
export function poolHide() { for (const e of meshes.values()) e.mesh.visible = false; }
export const poolInfo = () => ({ pages: pages.length, models: recs.size, used: pages.map(p => p.pos.count - p.free.reduce((a, f) => a + f[1], 0)), draws: [...meshes.values()].filter(e => e.mesh.visible).map(e => e.n) });
