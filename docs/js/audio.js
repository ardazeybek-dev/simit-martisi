// Bütün sesler koddan üretilir: dosya yok, indirme yok.
let AC = null, master, sfxBus, musicBus, strBus, ambBus, musicFilter, noiseBuf, seaGain, seaFilter;
const opts = { sfx: true, music: true, sfxVol: 1, musicVol: 0.8 };
let nextNote = 0, step = 0, musicOn = false;
// telefonda ses iş parçacığı çabuk boğulur: daha büyük tampon, daha uzun planlama payı, daha az düğüm
const MOBILE = matchMedia('(pointer: coarse)').matches;
const AHEAD = MOBILE ? 0.5 : 0.25;

export const audio = {
  get ctx() { return AC; },
  // ses grafiği açılışta boşta kurulur (bağlam askıda başlar): ilk dokunuşta kurmak kalkış karesini ~150 ms donduruyordu
  prepare() { if (!AC) build(); },
  // ilk dokunuşun İÇİNDE çağrılmalı (iOS kilidi): askıdaki bağlamı açar; iOS için sessiz bir tampon çalar
  unlock() {
    if (!AC) build();
    if (!AC || AC.state === 'running') return;
    try { AC.resume(); const s = AC.createBufferSource(); s.buffer = AC.createBuffer(1, 1, 22050); s.connect(AC.destination); s.start(0); } catch (e) {}
  },
  suspend() { if (AC && AC.state === 'running') AC.suspend(); },
  resume() { if (AC && AC.state !== 'running') AC.resume(); nextNote = 0; },
  set(o) { Object.assign(opts, o); apply(); },
  get opts() { return { ...opts }; },
  setSpeed(k) { intensity = Math.max(0, Math.min(1, k / 1.2)); if (seaFilter) seaFilter.frequency.setTargetAtTime(420 + k * 500, AC.currentTime, 0.4); },
  music(on) { musicOn = on; apply(); },
  duck(low) { if (musicFilter) musicFilter.frequency.setTargetAtTime(low ? 500 : 9000, AC.currentTime, low ? 0.08 : 0.6); },
  tick() { if (AC && musicOn && opts.music) scheduleMusic(); },
  style(id) { setStyle(id || 'tr'); }, // şehir seçilince: ülke kodu (Türkiye boş)
  get ksCount() { return ksCache.size; }, // deneme: bellekteki tel notası sayısı
  get musicOut() { return musicFilter; }, // deneme: müzik çıkışı (seviye ölçümü)
  get musicInfo() { return { id: ST.id, next: stNext && stNext.id, step, bar: Math.floor(step / ST.spb), total: ST.total, secs: ST.total * ST.spb * ST.step }; },
};
function build() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      try { AC = new Ctx({ latencyHint: MOBILE ? 'playback' : 'interactive' }); } catch (e) { AC = new Ctx(); }
      const comp = AC.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      master = AC.createGain(); master.gain.value = 0.65; // genel ses: telefonda yüksek ve yorucuydu
      master.connect(comp); comp.connect(AC.destination);
      sfxBus = AC.createGain(); sfxBus.connect(master);
      musicFilter = AC.createBiquadFilter(); musicFilter.type = 'lowpass'; musicFilter.frequency.value = 9000;
      musicBus = AC.createGain(); musicBus.gain.value = 0; musicBus.connect(musicFilter); musicFilter.connect(master);
      // teller (saz) tek bir yumuşak süzgeçten geçer: telin sert tizi kırpılır, nota başına düğüm eklenmez
      { const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; lp.Q.value = 0.5; strBus = AC.createGain(); strBus.connect(lp); lp.connect(musicBus); }
      ambBus = AC.createGain(); ambBus.gain.value = 0.9; ambBus.connect(master);
      noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
      const d = noiseBuf.getChannelData(0);
      let b = 0;
      for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = 0.97 * b + 0.03 * w; d[i] = w * 0.6 + b * 3; }
      // dalga ambiyansı: yavaşça kabarıp sönen alçak gürültü
      const src = AC.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      seaFilter = AC.createBiquadFilter(); seaFilter.type = 'lowpass'; seaFilter.frequency.value = 500;
      seaGain = AC.createGain(); seaGain.gain.value = 0.05;
      const lfo = AC.createOscillator(), lfoG = AC.createGain(); lfo.frequency.value = 0.13; lfoG.gain.value = 0.035;
      lfo.connect(lfoG); lfoG.connect(seaGain.gain); lfo.start();
      src.connect(seaFilter); seaFilter.connect(seaGain); seaGain.connect(ambBus); src.start();
      apply();
      warmStyle(ST);
    } catch (e) { AC = null; }
}
function apply() {
  if (!AC) return;
  const t = AC.currentTime;
  const sv = opts.sfx ? opts.sfxVol * opts.sfxVol : 0, mv = opts.music && musicOn ? opts.musicVol * opts.musicVol : 0; // kare: kulak daha doğal duyar
  sfxBus.gain.setTargetAtTime(sv, t, 0.02);
  ambBus.gain.setTargetAtTime(0.9 * sv, t, 0.2);
  musicBus.gain.setTargetAtTime(0.3 * mv, t, 0.15); // müzik arka planda kalsın (eskiden 0.5)
}

function env(g, t, a, peak, dec) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
}
function tone(type, f0, dur, vol, { when = 0, f1 = 0, bus = sfxBus, attack = 0.008, filter = 0, detune = 0 } = {}) {
  if (!AC || REC) return;
  const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.detune.value = detune;
  if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(g, t, attack, vol, dur);
  let n = o;
  if (filter) { const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filter; o.connect(f); n = f; }
  n.connect(g); g.connect(bus); o.start(t); o.stop(t + attack + dur + 0.05);
}
function hiss(dur, vol, freq, type = 'bandpass', when = 0, q = 1, bus = sfxBus) {
  if (!AC || REC) return;
  const t = AC.currentTime + when, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
  env(g, t, 0.005, vol, dur);
  s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
}
// süzgeci kayan rüzgâr: viraja girişte ve sapan fırlatmada
function sweep(dur, vol, f0, f1, when = 0, q = 1.2) {
  if (!AC) return;
  const t = AC.currentTime + when, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.05);
}

export const sfx = {
  cry(vol = 0.13, when = 0) { // martı: kırık, üç heceli çığlık
    if (!AC || !opts.sfx) return;
    for (let k = 0; k < 3; k++) {
      const t = AC.currentTime + when + k * 0.19, o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
      o.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 3;
      const base = 1300 - k * 60;
      o.frequency.setValueAtTime(base, t); o.frequency.linearRampToValueAtTime(base * 1.6, t + 0.05); o.frequency.linearRampToValueAtTime(base * 0.75, t + 0.18);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      o.connect(f); f.connect(g); g.connect(ambBus); o.start(t); o.stop(t + 0.24);
    }
  },
  trainHorn() { tone('square', 660, 0.6, 0.035, { f1: 640 }); tone('square', 830, 0.6, 0.028, { f1: 805 }); sweep(1.1, 0.12, 300, 1400, 0, 1.2); }, // hızlı tren: iki perdeli kısa korna ve yaklaşan uğultu
  horn() { // vapur düdüğü
    if (!AC) return;
    const t = AC.currentTime, g = AC.createGain(), f = AC.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 700;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.11, t + 0.1); g.gain.setValueAtTime(0.11, t + 1.0); g.gain.linearRampToValueAtTime(0, t + 1.5);
    for (const fr of [110, 165, 220.5]) { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(t); o.stop(t + 1.6); }
    f.connect(g); g.connect(sfxBus);
  },
  catch(n, tier = 0) { // simit "tın"ı: n = art arda kaç simit. Perde her simitte sırayla ama yavaş yükselir (karekök eğrisi,
    // yarım tonlarla): ilk simitlerde adım adım, sonra seyrekleşir; en tiz nota (+12) ancak 180'de, x5'te. Kaçırınca n=1: baştan.
    // tier verilmezse (oyun sonu sayacı gibi) kısa merdiven.
    const step = tier ? Math.round(12 * Math.sqrt(Math.min(Math.max(n, 1), 180) / 180)) : [0, 2, 4, 5, 7, 9, 12][Math.min(n - 1, 6)];
    const f = 392 * Math.pow(2, step / 12);
    tone('sine', f, 0.14, 0.12);
    tone('triangle', f * 2, 0.06, 0.018, { when: 0.01 });
    hiss(0.03, 0.025, 2400, 'highpass');
  },
  gold() {
    [0, 4, 7, 12, 16].forEach((s, i) => tone('triangle', 880 * Math.pow(2, s / 12), 0.22, 0.12, { when: i * 0.045 }));
    hiss(0.3, 0.06, 6000, 'highpass', 0.05);
  },
  power() {
    tone('sawtooth', 300, 0.35, 0.08, { f1: 1200, filter: 2400 });
    [0, 7, 12].forEach((s, i) => tone('triangle', 520 * Math.pow(2, s / 12), 0.2, 0.1, { when: 0.12 + i * 0.07 }));
  },
  shieldBreak() { hiss(0.4, 0.3, 3800, 'bandpass', 0, 2); tone('square', 900, 0.25, 0.05, { f1: 200, filter: 3000 }); },
  near() { hiss(0.22, 0.12, 1400, 'bandpass', 0, 0.8); tone('sine', 900, 0.12, 0.05, { f1: 1500, when: 0.02 }); },
  cough() { for (let i = 0; i < 2; i++) hiss(0.12, 0.25, 500, 'bandpass', i * 0.16, 1.5); },
  crash() { hiss(0.6, 0.55, 700, 'lowpass'); tone('sine', 170, 0.5, 0.4, { f1: 40 }); hiss(0.25, 0.25, 2500, 'bandpass', 0.02); },
  bell(k = 1) { for (const [m, v, d] of [[1, 0.09, 1.5], [2.4, 0.05, 0.9], [2.98, 0.035, 0.6]]) tone('sine', 330 * m, d, v * k, { attack: 0.004 }); }, // kule çanı
  page() { hiss(0.16, 0.16, 2600, 'bandpass', 0, 0.7); hiss(0.12, 0.2, 900, 'bandpass', 0.1, 0.8); }, // dönen dev sayfa
  stone() { tone('sine', 70, 0.35, 0.4, { attack: 0.004 }); hiss(0.22, 0.3, 300, 'lowpass', 0, 0.7); }, // yere inen taş kapı
  splash() { hiss(0.7, 0.35, 1200, 'lowpass', 0, 0.7); hiss(0.4, 0.12, 4000, 'highpass', 0.05); },
  whoosh() { sweep(1.2, 0.2, 240, 1500, 0, 1.4); },
  sling() { sweep(0.8, 0.28, 500, 3400, 0, 1); tone('triangle', 520, 0.35, 0.07, { f1: 1240 }); tone('triangle', 780, 0.3, 0.05, { f1: 1860, when: 0.07 }); },
  thunder() { hiss(2.2, 0.5, 160, 'lowpass', 0.3, 0.7); hiss(0.5, 0.25, 700, 'lowpass', 0.25); },
  gust() { sweep(1.6, 0.16, 250, 900, 0, 1.4); },
  jet() { sweep(2.4, 0.2, 160, 1300, 0, 1.6); tone('sawtooth', 180, 2.2, 0.03, { f1: 760, attack: 0.5, filter: 1400 }); }, // jet: gaz açılan motorun uğultusu yükselir
  steam() { hiss(0.9, 0.24, 3200, 'highpass', 0, 0.7); hiss(0.6, 0.14, 700, 'bandpass', 0.05, 1); }, // çaydanlık gibi fışkıran buhar
  chime() { tone('sine', 1568, 0.22, 0.045); tone('sine', 2093, 0.3, 0.035, { when: 0.07 }); }, // kulenin ışık halkası tırmanmaya başladı
  crack() { hiss(0.22, 0.32, 2600, 'bandpass', 0, 0.8); tone('square', 110, 0.25, 0.04, { f1: 55, filter: 600 }); hiss(0.8, 0.14, 400, 'lowpass', 0.12, 0.7); }, // sütunun dibi çatırdar
  topple() { hiss(1.3, 0.22, 260, 'lowpass', 0, 0.8); tone('sine', 70, 1.1, 0.06, { f1: 40 }); }, // devrilen taşın uğultusu
  shiver() { for (let i = 0; i < 3; i++) tone('triangle', 520 - i * 40, 0.06, 0.04, { when: i * 0.07 }); },
  click() { tone('triangle', 1200, 0.05, 0.07); },
  // kostüm giyme: parçanın türüne göre kısa ses (şapka "pop", gözlük parıltı, boyun/yüz zil, tüy ışıltı); birkaç parçanın kendi sesi var
  wear(slot, id) {
    if (id === 'ari') { tone('sawtooth', 205, 0.45, 0.035, { f1: 245, filter: 900 }); tone('sawtooth', 212, 0.4, 0.025, { f1: 236, filter: 800, when: 0.03 }); } // vızz
    else if (id === 'medal') { tone('sine', 2637, 0.3, 0.05); tone('sine', 3951, 0.22, 0.025, { when: 0.01 }); } // madalya çınlaması
    else if (id === 'crown' || id === 'golden' || id === 'simitcrown') { [0, 4, 7, 12].forEach((k, i) => tone('triangle', 880 * Math.pow(2, k / 12), 0.2, 0.07, { when: i * 0.05 })); hiss(0.25, 0.04, 6000, 'highpass', 0.05); }
    else if (slot === 'head') { tone('sine', 520, 0.12, 0.1, { f1: 900 }); tone('triangle', 1320, 0.1, 0.04, { when: 0.07 }); }
    else if (slot === 'eyes') { tone('sine', 2093, 0.16, 0.05); tone('sine', 2637, 0.14, 0.035, { when: 0.06 }); hiss(0.06, 0.03, 8000, 'highpass', 0.04); }
    else if (slot === 'body') { sweep(0.55, 0.08, 900, 5200, 0, 1.6); [0, 5, 9, 12].forEach((k, i) => tone('sine', 660 * Math.pow(2, k / 12), 0.18, 0.05, { when: 0.05 + i * 0.06 })); }
    else [0, 4, 7].forEach((k, i) => tone('triangle', 1046 * Math.pow(2, k / 12), 0.12, 0.05, { when: i * 0.045 })); // boyun, yüz
  },
  setDone() { [0, 4, 7, 12, 16, 19].forEach((k, i) => tone('triangle', 659 * Math.pow(2, k / 12), 0.24, 0.06, { when: i * 0.06 })); hiss(0.4, 0.05, 6500, 'highpass', 0.1); }, // set tamamlandı
  record() { [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => tone('square', 523 * Math.pow(2, s / 12), 0.16, 0.05, { when: i * 0.09, filter: 2600 })); },
  count() { tone('triangle', 740, 0.08, 0.08); },
  go() { tone('triangle', 1110, 0.18, 0.1); },
};

// ---------------- müzik: her ülkenin kendi havası ----------------
// Stil = veri: tempo, ölçüdeki adım sayısı, bölümler (ezgi + ölçü başına akor), form ve çalış biçimi (play).
// Şehir seçilince audio.style(ülke) çağrılır, geçiş ölçü başında olur. ?muzik=jp gibi bir anahtar stili sabitler (dinleme denemesi).
// Uzunluk: her formun bir turu 70-125 sn; ikinci turda çalgılar yer değiştirir (pass), birebir tekrar 2,5 dk'dan sonra gelir.
// Bilinen şarkı alıntısı yok: hepsi o yörenin dizisinde ve ritminde özgün motifler.
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
let intensity = 0;
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const CH = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11] };
// nota adı: D4, Bb4, F#5; 'd' çeyrek ton pes (Ed4 = yarım bemol Mi, Arap makamları); sonundaki ek akor türü (m, 7, m7, M7)
function nn(tk) {
  const r = /^([A-G])([#bd]?)(\d)(.*)$/.exec(tk);
  if (!r) throw new Error('müzik notası: ' + tk);
  return [12 * (+r[3] + 1) + NOTE[r[1]] + ({ '#': 1, b: -1, d: -0.5 }[r[2]] || 0), r[4]];
}
// "D5/2 C5/1 r/4 | ..." → ölçü ölçü [adım, nota, uzunluk]; uzunluk yazılmazsa 2
const mel = str => str.split('|').map(b => {
  let st = 0; const out = [];
  for (const tk of b.trim().split(/\s+/)) { if (!tk) continue; const [n, l] = tk.split('/'), len = l ? +l : 2; if (n !== 'r') out.push([st, nn(n)[0], len]); st += len; }
  out.len = st; return out;
});
// "F2M7 G2m7 C27" → ölçü ölçü { r: kök, ch: akorun aralıkları }
const roots = str => str.trim().split(/\s+/).map(tk => { const [r, q] = nn(tk); return { r, ch: CH[q] || CH[''] }; });
function mk(id, o) {
  const S = { id, spb: 16, swing: 0, ...o };
  S.step = o.step || 60 / o.bpm / 4;
  for (const k in S.secs) { const x = S.secs[k]; if (typeof x.mel === 'string') x.mel = mel(x.mel); if (typeof x.root === 'string') x.root = roots(x.root); }
  S.bars = S.form.map(([k]) => S.secs[k].root.length);
  S.total = S.bars.reduce((a, b) => a + b, 0);
  return S;
}
// n. adımın yeri: hangi bölüm, bölümün kaçıncı ölçüsü, kaçıncı tur. İkinci turda bölümlerin çeşidi (v) yer değiştirir.
function at(S, n, t, hot) {
  const bar = Math.floor(n / S.spb), s = n % S.spb, pass = Math.floor(bar / S.total);
  let b = bar % S.total, k = 0;
  while (b >= S.bars[k]) { b -= S.bars[k]; k++; }
  const [sec, v0 = 0] = S.form[k], X = S.secs[sec];
  return { S, s, bar, pass, sec, i: b, v: pass % 2 ? (v0 ? 0 : 1) : v0, t: t + (S.swing && s % 4 === 2 ? S.swing * S.step : 0), hot, R: X.root[b], notes: (X.mel[b] || []).filter(x => x[0] === s) };
}

// Karplus-Strong: gürültüyle dolu bir halka, her turda ortalanıp söner → telli çalgı. Nota+tını başına bir kez üretilir.
// soft: halkayı baştan yumuşatma sayısı (naylon tel, ud, bas daha boğuk); dec: tiz / orta / pes sönme
const TIM = {
  saz: { id: 's', soft: 2, dec: [0.988, 0.993, 0.996] },
  koto: { id: 'k', soft: 1, dec: [0.982, 0.989, 0.994] },
  mand: { id: 'm', soft: 2, dec: [0.985, 0.99, 0.993] },
  ud: { id: 'u', soft: 2, dec: [0.988, 0.993, 0.996] },
  nyl: { id: 'n', soft: 3, dec: [0.99, 0.994, 0.996] },
  bas: { id: 'b', soft: 3, dec: [0.995, 0.996, 0.997] },
};
const ksCache = new Map();
function ksBuf(m, T = TIM.saz) {
  const key = T.id + m;
  if (ksCache.has(key)) return ksCache.get(key);
  const sr = AC.sampleRate, n = Math.round(sr * 1.3), N = Math.max(2, Math.round(sr / mtof(m) - 0.5));
  const buf = AC.createBuffer(1, n, sr), d = buf.getChannelData(0), ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
  for (let k = 0; k < T.soft; k++) { const f0 = ring[0]; for (let i = 0; i < N - 1; i++) ring[i] = (ring[i] + ring[i + 1]) * 0.5; ring[N - 1] = (ring[N - 1] + f0) * 0.5; }
  const decay = T.dec[m > 70 ? 0 : m > 60 ? 1 : 2]; // tiz teller çabuk söner (uzun çınlama kulağı yoruyordu)
  let idx = 0, peak = 0;
  for (let i = 0; i < n; i++) {
    const a = ring[idx], b = ring[(idx + 1) % N];
    d[i] = a; peak = Math.max(peak, Math.abs(a));
    ring[idx] = (a + b) * 0.5 * decay; // eşit ortalama: tel yumuşak tınlar (eğik ortalama "zınk" diye batıyordu)
    idx = (idx + 1) % N;
  }
  for (let i = 0; i < n; i++) d[i] /= peak;
  ksCache.set(key, buf);
  return buf;
}
// Teller çalarken değil önceden, parça parça üretilir (üretim anında ana iş parçacığı takılıp notalar gecikmesin).
// Hangi notaların gerekeceğini bulmak için stil sessizce iki tur "çalınır": REC açıkken sesler düğüm kurmaz, yalnız tel notası yazılır.
let REC = null;
const warmQ = [];
function warmStyle(S) {
  if (!S.keys) { REC = new Map(); try { const n = S.total * S.spb * 2; for (const hot of [0, 1]) for (let k = 0; k < n; k++) S.play(at(S, k, 0, hot)); } catch (e) {} S.keys = REC; REC = null; }
  if (!AC || SOFT_DEC) return; // yumuşak tonda tampon yok
  const idle = !warmQ.length;
  for (const x of S.keys.values()) if (!ksCache.has(x[1].id + x[0]) && !warmQ.includes(x)) warmQ.push(x);
  const next = () => { const x = warmQ.shift(); if (!x) return; ksBuf(x[0], x[1]); setTimeout(next, 16); };
  if (idle && warmQ.length) setTimeout(next, 50);
}
// stil değişince önceki ülkenin telleri bellekten çıkar (her biri ~250 KB; bütün ülkeler gezilince 30 MB'ı geçiyordu)
function keepOnly(S) {
  if (!S.keys) return;
  for (const k of [...ksCache.keys()]) if (!S.keys.has(k)) ksCache.delete(k);
  for (let i = warmQ.length - 1; i >= 0; i--) if (!S.keys.has(warmQ[i][1].id + warmQ[i][0])) warmQ.splice(i, 1);
}
// Tel sesi (Karplus-Strong) Arda'ya "zınk zınk" batıyordu, yumuşatmak da yetmedi: teller artık vuruşsuz, yavaş açılıp sönen yumuşak bir ton.
// T yalnız sönme süresini seçer (koto/mandolin kısa, bas/naylon uzun). Tampon üretimi yok → ısıtma da yok.
const SOFT_DEC = { s: 0.32, k: 0.25, m: 0.22, u: 0.32, n: 0.36, b: 0.45 };
function pluck(m, when, vol, dur = 1, pan = 0, T = TIM.saz) {
  if (REC) { REC.set(T.id + m, [m, T]); return; }
  const t = AC.currentTime + when, f = mtof(m), o = AC.createOscillator(), g = AC.createGain();
  o.type = 'sine'; o.frequency.value = f;
  const v = vol * (f < 200 ? 0.6 : 0.42);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.035); g.gain.setTargetAtTime(0.0001, t + 0.05, Math.min(dur, 1) * SOFT_DEC[T.id]);
  let out = g;
  if (pan && !MOBILE && AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
  o.connect(g); out.connect(strBus); o.start(t); o.stop(t + dur + 0.6);
}
// akoru 18 ms arayla tel tel çalmak (gitar vuruşu) / akorun üst sesleri bir arada (eşlik)
function strum(R, when, vol, T, up = 12) { [0, ...R.ch.slice(1)].forEach((x, k) => pluck(R.r + up + x, when + k * 0.018, vol, 0.9, 0.1, T)); }
function comp(R, when, vol, T, dur = 0.35) { for (const x of R.ch.slice(1)) pluck(R.r + 12 + x, when, vol, dur, 0.1, T); }
// üflemeli: nefesli, yavaş açılan, sonradan titreyen ses. Ney, şakuhaçi, flüt, düdük aynı sesin ayarı.
const NEY = { vib: 5.2, dep: 0.006, br: 0.35, h2: 0.18 }, SHAKU = { vib: 4.2, dep: 0.009, br: 0.6, h2: 0.12 }, FLUTE = { vib: 5, dep: 0.004, br: 0.22, h2: 0.1 }, WHISTLE = { vib: 6, dep: 0.004, br: 0.18, h2: 0.08 };
function ney(m, when, dur, vol, P = NEY) {
  if (REC) return;
  const t = AC.currentTime + when, f = mtof(m), g = AC.createGain(), o = AC.createOscillator(), o2 = AC.createOscillator();
  const vib = AC.createOscillator(), vg = AC.createGain(), lp = AC.createBiquadFilter(), g2 = AC.createGain();
  o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2;
  vib.frequency.value = P.vib; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * P.dep, t + Math.min(dur, 0.5));
  vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
  lp.type = 'lowpass'; lp.frequency.value = 2400; g2.gain.value = P.h2;
  o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.12);
  g.gain.setValueAtTime(vol, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.15);
  g.connect(musicBus);
  for (const x of [o, o2, vib]) { x.start(t); x.stop(t + dur + 0.2); }
  hiss(Math.min(dur, 0.4), vol * P.br, f * 2, 'bandpass', when, 2, musicBus); // nefes
}
// akordeon / armonika: biraz akortsuz iki testere dişi (musette titreşimi), yumuşak süzgeç
function reed(m, when, dur, vol) {
  if (REC) return;
  const t = AC.currentTime + when, f = mtof(m), o = AC.createOscillator(), o2 = AC.createOscillator(), lp = AC.createBiquadFilter(), g = AC.createGain();
  o.type = o2.type = 'sawtooth'; o.frequency.value = f; o2.frequency.value = f * 1.0045;
  lp.type = 'lowpass'; lp.frequency.value = Math.min(2200, f * 3.5); lp.Q.value = 0.6;
  o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(musicBus);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.05);
  g.gain.setValueAtTime(vol, t + Math.max(0.06, dur - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.1);
  for (const x of [o, o2]) { x.start(t); x.stop(t + dur + 0.15); }
}
// elektrik piyano / vibrafon: yumuşak sinüs + çabuk sönen çan tınısı
function ep(m, when, dur, vol) {
  if (REC) return;
  const t = AC.currentTime + when, f = mtof(m), o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(), g2 = AC.createGain();
  o.type = o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 3;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.setTargetAtTime(0.0001, t + 0.02, Math.max(0.15, dur * 0.45));
  g2.gain.setValueAtTime(vol * 0.3, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  o.connect(g); o2.connect(g2); g.connect(musicBus); g2.connect(musicBus);
  o.start(t); o2.start(t); o.stop(t + dur * 2 + 0.3); o2.stop(t + 0.2);
}
function pad(c, vol = 0.035) { tone('sine', mtof(c.R.r + 12), c.S.step * (c.S.spb - 1), vol, { when: c.t, attack: 0.4, bus: musicBus }); } // altta sabit dem
function dum(when, v = 1) { tone('sine', 98, 0.2, 0.32 * v, { when, f1: 52, bus: musicBus, attack: 0.003 }); hiss(0.06, 0.08 * v, 260, 'lowpass', when, 1, musicBus); }
function tek(when, v = 1) { hiss(0.05, 0.16 * v, 3400, 'bandpass', when, 1.4, musicBus); tone('triangle', 1650, 0.03, 0.035 * v, { when, bus: musicBus, attack: 0.002 }); }
function zil(when, v = 1) { hiss(0.14, 0.05 * v, 9000, 'highpass', when, 1, musicBus); }
function taiko(when, v = 1) { tone('sine', 74, 0.45, 0.34 * v, { when, f1: 40, bus: musicBus, attack: 0.003 }); hiss(0.08, 0.09 * v, 220, 'lowpass', when, 1, musicBus); }
function wood(when, v = 1) { tone('triangle', 1180, 0.04, 0.05 * v, { when, bus: musicBus, attack: 0.001 }); }
function shaker(when, v = 1) { hiss(0.05, 0.045 * v, 7000, 'highpass', when, 1, musicBus); }
function kick(when, v = 1) { tone('sine', 110, 0.22, 0.3 * v, { when, f1: 45, bus: musicBus, attack: 0.002 }); }
function surdo(when, v = 1) { tone('sine', 82, 0.32, 0.26 * v, { when, f1: 55, bus: musicBus, attack: 0.004 }); }
function brush(when, v = 1) { hiss(0.12, 0.07 * v, 1800, 'bandpass', when, 0.8, musicBus); }
function clap(when, v = 1) { hiss(0.04, 0.11 * v, 1500, 'bandpass', when, 1.2, musicBus); hiss(0.06, 0.07 * v, 1500, 'bandpass', when + 0.012, 1.2, musicBus); }
function ride(when, v = 1) { hiss(0.16, 0.03 * v, 8000, 'highpass', when, 1, musicBus); }
const len = (c, l) => l * c.S.step;

const STYLES = {};
// Türkiye: Hicaz makamında İstanbul havası. Saz (tel), ney, darbukada maksum (düm . tek . . . tek . düm . . . tek . . .)
// Re Hicaz: Re Mi♭ Fa# Sol La Si♭ Do Re. A, A' (ney), B (ney), A, ara, C (tizde saz), C' (ney), D (nefes: dem, seyrek darbuka, uzun ney), B, A', ara
const toR = a => a.map(r => ({ r, ch: CH[''] }));
STYLES.tr = mk('tr', {
  bpm: 104,
  secs: {
    A: { mel: [
      [[0, 74, 2], [2, 72, 1], [3, 70, 1], [4, 69, 3], [7, 70, 1], [8, 69, 1], [9, 67, 1], [10, 66, 1], [11, 67, 1], [12, 69, 4]],
      [[0, 67, 1], [1, 69, 1], [2, 70, 1], [3, 72, 1], [4, 70, 1], [5, 69, 1], [6, 67, 1], [7, 66, 1], [8, 67, 2], [10, 66, 1], [11, 63, 1], [12, 62, 4]],
      [[0, 62, 1], [1, 66, 1], [2, 69, 1], [3, 74, 1], [4, 72, 2], [6, 70, 1], [7, 69, 1], [8, 70, 1], [9, 72, 1], [10, 74, 1], [11, 75, 1], [12, 74, 4]],
      [[0, 72, 1], [1, 70, 1], [2, 69, 1], [3, 67, 1], [4, 66, 1], [5, 67, 1], [6, 69, 2], [8, 67, 1], [9, 66, 1], [10, 63, 1], [11, 66, 1], [12, 62, 4]],
    ], root: toR([38, 43, 38, 45]) },
    B: { mel: [
      [[0, 69, 3], [3, 74, 3], [6, 75, 2], [8, 74, 2], [10, 72, 2], [12, 70, 4]],
      [[0, 69, 1], [1, 70, 1], [2, 72, 2], [4, 70, 1], [5, 69, 1], [6, 67, 2], [8, 69, 8]],
      [[0, 67, 2], [2, 70, 2], [4, 74, 2], [6, 79, 2], [8, 78, 2], [10, 75, 2], [12, 74, 4]],
      [[0, 72, 1], [1, 70, 1], [2, 69, 1], [3, 67, 1], [4, 69, 2], [6, 70, 1], [7, 69, 1], [8, 67, 1], [9, 66, 1], [10, 63, 1], [11, 66, 1], [12, 62, 4]],
    ], root: toR([45, 43, 43, 38]) },
    C: { mel: 'A4/1 Bb4/1 C5 D5 Eb5 D5/4 C5 Bb4 | A4 G4 F#4 G4 A4/6 r | G4/1 A4/1 Bb4 C5 Bb4 A4 G4 F#4 Eb4 | D4 F#4 G4 A4 D4/8', root: 'G2 D2 C2 D2' },
    D: { mel: 'D5/8 C5/4 Bb4/4 | A4/12 r/4 | G4/4 A4/4 Bb4/4 C5/4 | D5/12 r/4', root: 'D2 D2 G2 D2' },
    brk: { mel: '', root: 'D2' },
  },
  form: [['A'], ['A', 1], ['B'], ['A'], ['brk'], ['C'], ['C', 1], ['D'], ['B'], ['A', 1], ['brk']],
  play(c) {
    const { s, t, hot, sec, bar, R } = c;
    if (sec === 'D') { if (s === 0) dum(t, 0.8); else if (s === 8 || (s === 12 && hot > 0.3)) tek(t, 0.5); }
    else {
      if (s === 0 || s === 8) dum(t, s === 0 ? 1 : 0.8);
      else if (s === 2 || s === 6 || s === 12) tek(t);
      else if (sec === 'brk' ? s % 2 === 1 : (s === 14 || s === 15) && (hot > 0.3 || bar % 2 || c.pass % 2)) tek(t, 0.45);
      else if (hot > 0.55 && s % 2 === 1 && Math.random() < hot * 0.5) tek(t, 0.25);
      if (hot > 0.35 && (s === 4 || s === 12)) zil(t, 0.6 + hot * 0.4);
    }
    if (sec === 'brk') { if (s === 0) pluck(c.pass % 2 ? 45 : 50, t, 0.18, 1.6); return; }
    // bas (ud gibi): kök, beşli, kök, oktav; altında sabit dem
    if (s === 0) { pluck(R.r, t, sec === 'D' ? 0.22 : 0.34, 1.1, -0.15); pad(c); }
    else if (sec !== 'D') {
      if (s === 6) pluck(R.r + 7, t, 0.2, 0.6, -0.15);
      else if (s === 8) pluck(R.r, t, 0.26, 0.8, -0.15);
      else if (s === 12 && hot > 0.2) pluck(R.r + 12, t, 0.18, 0.5, -0.15);
    }
    for (const [, m, l] of c.notes) {
      const d = len(c, l);
      if (sec === 'D') ney(m, t, d * 0.95, 0.07);
      else if (sec === 'B') { ney(m, t, d * 0.95, 0.075); if (l >= 2) pluck(m - 12, t, 0.12, 0.5, 0.35); } // saz alttan eşlik
      else if (c.v) { ney(m, t, d * 0.95, 0.07); if (l >= 2) pluck(m - 12, t, 0.1, 0.5, -0.2); } // ezgiyi ney üfler, saz alttan
      else pluck(m, t, 0.17, Math.max(0.35, d * 1.4), 0.2); // tremolo yok: aynı notayı 16'lıkta çakmak "zınk zınk" batıyordu
    }
  },
});
// Japonya: miyako-bushi dizisi (La Si♭ Re Mi Fa), koto, şakuhaçi, taiko ve tahta tokmak
STYLES.jp = mk('jp', {
  bpm: 84,
  secs: {
    A: { mel: 'A4 Bb4 D5/4 E5 D5 Bb4/4 | A4 D5 E5 F5 E5/4 D5/4 | F5 E5 D5 Bb4 A4/4 E4/4 | F4 E4 F4 Bb4 A4/8', root: 'A2 A2 D2 A2' },
    B: { mel: 'E5/6 F5 E5/4 D5/4 | Bb4/8 A4/8 | D5/4 E5/4 A5/6 F5 | E5/12 r/4', root: 'D2 A2 D2 E2' },
    C: { mel: 'A5/1 F5/1 E5 D5 E5 A4 Bb4 D5/4 | E5 F5 A5/4 Bb5 A5 F5/4 | E5 D5 Bb4 D5 E5/4 F5/4 | E5/4 D5 Bb4 A4/8', root: 'A2 F2 D2 A2' },
    brk: { mel: '', root: 'A2' },
  },
  form: [['A'], ['B'], ['A', 1], ['C'], ['brk'], ['B', 1], ['C', 1], ['A'], ['brk']],
  play(c) {
    const { s, t, hot, sec, R } = c, odd = c.pass % 2;
    if (s === 0) taiko(t, 1); else if (s === 10) taiko(t, 0.7); else if (s === 6 && (odd || hot > 0.4)) taiko(t, 0.45);
    if ((s === 4 || s === 12) && hot > 0.3) wood(t, 0.5 + hot * 0.5);
    if (s === 14 && hot > 0.6) wood(t, 0.4);
    if (sec === 'brk') { if (s === 0) pluck(R.r + 12, t, 0.2, 1.6, 0, TIM.koto); else if (s === 8) pluck(R.r + 19, t, 0.14, 1.2, 0, TIM.koto); return; }
    if (s === 0) { pluck(R.r, t, 0.3, 1.2, -0.15, TIM.koto); pad(c, 0.03); } else if (s === 8) pluck(R.r + 7, t, 0.2, 0.8, -0.15, TIM.koto);
    for (const [, m, l] of c.notes) {
      const d = len(c, l);
      if (sec === 'B' && !c.v) { ney(m, t, d * 0.95, 0.075, SHAKU); if (l >= 4) pluck(m - 12, t, 0.1, 0.6, 0.3, TIM.koto); }
      else { pluck(m, t, 0.17, Math.max(0.35, d * 1.3), 0.2, TIM.koto); if (c.v && l >= 2) ney(m - 12, t, d * 0.9, 0.05, SHAKU); }
    }
  },
});
// İtalya: Sol majör serenat, mandolin ezgi, naylon gitarda bom-pa, ikinci seslerde akordeon
STYLES.it = mk('it', {
  bpm: 96,
  secs: {
    A: { mel: 'D5 B4 G4 B4 D5/4 G5/4 | F#5 E5 D5 C5 B4/4 A4/4 | C5 E5 A5/4 G5 F#5 E5 C5 | B4 A4 G4 F#4 G4/8', root: 'G2 D27 A2m G2' },
    B: { mel: 'E5/4 G5 F#5 E5 D#5 E5/4 | B4/4 C5 B4 A4 G4 F#4/4 | G4 A4 B4 C5 D5 E5 F#5 G5 | A5/4 F#5/4 D5/8', root: 'E2m B27 C2 D27' },
    C: { mel: 'G5/1 F#5/1 E5/1 D5/1 E5 G5 D5/1 C5/1 B4/1 A4/1 B4 D5 | C5/1 B4/1 A4/1 G4/1 A4 C5 F#4 A4 D5/4 | E5/1 D5/1 C5/1 B4/1 C5 E5 A5 G5 F#5 E5 | D5 B4 A4 F#4 G4/8', root: 'G2 C2 A2m D27' },
    brk: { mel: '', root: 'G2' },
  },
  form: [['A'], ['A', 1], ['B'], ['C'], ['A'], ['brk'], ['B', 1], ['C', 1], ['A', 1], ['brk']],
  play(c) {
    const { s, t, hot, sec, R } = c;
    if ((s === 4 || s === 12) && (hot > 0.3 || c.pass % 2)) zil(t, 0.4 + hot * 0.4);
    if (hot > 0.6 && s % 4 === 2) shaker(t, 0.6);
    if (sec === 'brk') { if (s === 0) { pluck(R.r, t, 0.28, 1, -0.15, TIM.nyl); strum(R, t + 0.02, 0.09, TIM.nyl); } return; }
    if (s === 0) { pluck(R.r, t, 0.3, 0.9, -0.15, TIM.nyl); pad(c, 0.025); } else if (s === 8) pluck(R.r + 7, t, 0.22, 0.7, -0.15, TIM.nyl);
    if (s === 4 || s === 12) comp(R, t, 0.08, TIM.nyl);
    for (const [, m, l] of c.notes) {
      const d = len(c, l);
      pluck(m, t, 0.15, Math.max(0.3, d * 1.2), 0.2, TIM.mand);
      if (c.v && l >= 2) reed(m - 12, t, d * 0.95, 0.035);
    }
  },
});
// Mısır: Bayati makamı (Re, yarım bemol Mi, Fa, Sol, La, Si♭, Do), ud, ney, riq; saidi ritmi (düm tek . düm düm . tek .)
STYLES.eg = mk('eg', {
  bpm: 100,
  secs: {
    A: { mel: 'D4 Ed4 F4 G4 A4/4 G4 F4 | Ed4 F4 G4/1 F4/1 Ed4 D4/8 | A4 Bb4 C5 Bb4 A4 G4 A4/4 | G4 F4 Ed4 F4 D4/8', root: 'D2 D2 G2 D2' },
    B: { mel: 'A4/4 D5/4 C5 Bb4 A4/4 | G4 A4 Bb4/4 A4/8 | F4 G4 A4 C5 Bb4/4 A4/4 | G4/4 F4 Ed4 D4/8', root: 'D2 G2 F2 D2' },
    C: { mel: 'D5/1 C5/1 Bb4 A4 G4 A4 Bb4/4 A4 | G4/1 F4/1 Ed4 F4 G4 A4/8 | C5 D5 C5 Bb4 A4 Bb4 G4/4 | A4 G4 F4 Ed4 D4/8', root: 'D2 D2 C2 D2' },
    brk: { mel: '', root: 'D2' },
  },
  form: [['A'], ['A', 1], ['B'], ['C'], ['brk'], ['C', 1], ['B', 1], ['A'], ['brk']],
  play(c) {
    const { s, t, hot, sec, R } = c;
    if (s === 0 || s === 8) dum(t, s === 0 ? 1 : 0.85); else if (s === 6) dum(t, 0.7);
    else if (s === 2 || s === 12) tek(t); else if ((s === 10 || s === 14) && (hot > 0.3 || c.pass % 2)) tek(t, 0.4);
    if (hot > 0.35 && s % 4 === 2) zil(t, 0.5 + hot * 0.4);
    if (sec === 'brk') { if (s === 0) pluck(R.r + 12, t, 0.2, 1.6, 0, TIM.ud); else if (s === 8) pluck(R.r + 19, t, 0.14, 1.2, 0, TIM.ud); return; }
    if (s === 0) { pluck(R.r, t, 0.32, 1.1, -0.15, TIM.ud); pad(c); } else if (s === 8) pluck(R.r, t, 0.22, 0.7, -0.15, TIM.ud); else if (s === 12 && hot > 0.2) pluck(R.r + 12, t, 0.16, 0.5, -0.15, TIM.ud);
    for (const [, m, l] of c.notes) {
      const d = len(c, l);
      if (sec === 'B' && !c.v) { ney(m, t, d * 0.95, 0.075); if (l >= 4) pluck(m - 12, t, 0.11, 0.6, 0.3, TIM.ud); }
      else { pluck(m, t, 0.18, Math.max(0.35, d * 1.3), 0.2, TIM.ud); if (c.v && l >= 2) ney(m, t, d * 0.9, 0.05); }
    }
  },
});
// Brezilya: bossa nova. Naylon gitarda senkoplu akor, flüt ezgi (ikinci turda vibrafon), şeyker, surdo, tahta tık
STYLES.br = mk('br', {
  bpm: 112,
  secs: {
    A: { mel: 'A4/3 G4/1 A4 C5/4 r A4 G4 | F4/3 E4/1 F4 A4/6 r/4 | G4 A4 Bb4 D5/4 C5 Bb4/4 | A4 G4 E4 C4 G4/8', root: 'F2M7 Bb2M7 G2m7 C27' },
    B: { mel: 'F5/4 E5 D5 C5/4 A4/4 | B4/3 A4/1 G4 F4 B4/8 | E4 G4 B4 D5 E5/8 | C#5/4 E5/4 G5/4 E5/4', root: 'D2m7 G27 C2M7 A27' },
    C: { mel: 'D5/8 C5/8 | C5/8 A4/8 | Bb4/8 A4/4 G4/4 | E4/12 r/4', root: 'Bb2M7 A2m7 G2m7 C27' },
    brk: { mel: '', root: 'F2M7' },
  },
  form: [['A'], ['A', 1], ['B'], ['A'], ['brk'], ['C'], ['B', 1], ['A', 1], ['C', 1], ['brk']],
  play(c) {
    const { s, t, hot, sec, R } = c;
    if (s % 2 === 0 || hot > 0.45) shaker(t, s % 4 === 0 ? 0.7 : 0.4);
    if (s === 0) surdo(t, 0.5); else if (s === 8) surdo(t, 1);
    if ((s === 3 || s === 6 || s === 10 || s === 13) && (hot > 0.25 || c.pass % 2)) wood(t, 0.45);
    if (sec === 'brk') { if (s === 0 || s === 8) strum(R, t, 0.08, TIM.nyl); if (s === 0) pluck(R.r, t, 0.28, 1, -0.1, TIM.nyl); return; }
    if (s === 0) { pluck(R.r, t, 0.3, 0.9, -0.1, TIM.nyl); pad(c, 0.022); } else if (s === 8) pluck(R.r + 7, t, 0.22, 0.6, -0.1, TIM.nyl);
    if (s === 2 || s === 6 || s === 10 || s === 12) comp(R, t, 0.065, TIM.nyl, 0.3);
    for (const [, m, l] of c.notes) {
      const d = len(c, l);
      if ((sec === 'C') === !c.v) ep(m, t, d * 0.9, 0.08); else ney(m, t, d * 0.95, 0.065, FLUTE);
    }
  },
});
// ABD: 12 ölçü blues (Do), salınımlı. Elektrik piyano, yürüyen bas, fırçalı trampet, ride; son koroda armonika
STYLES.us = mk('us', {
  bpm: 92, swing: 0.6,
  secs: {
    A: { mel: 'G4 Bb4 C5/4 r/4 Eb5/1 E5/1 C5 | A4/4 r/4 C5 A4 F4/4 | G4 C5 Eb5/1 E5/3 C5/4 r/4 | Bb4 G4 E4/4 r/8 | F4 A4 C5 Eb5 D5/4 C5/4 | A4/4 F4/4 r/8 | E5/4 D5 C5 Bb4 G4 E4/4 | G4/8 r/8 | B4 D5 F5/4 D5 B4 G4/4 | A4 C5 Eb5/4 C5/4 A4/4 | G4 E4 C4/4 Eb4/1 E4/3 G4/4 | F4/4 D4/4 B3/8',
      root: 'C27 F27 C27 C27 F27 F27 C27 C27 G27 F27 C27 G27' },
    B: { mel: 'C5/1 Eb5/1 E5 G5/4 E5 C5 G4/4 | F5/4 Eb5 C5 A4/8 | G5 F5 Eb5/1 E5/1 C5 G4/4 r/4 | Bb4 C5 G4/12 | A4/1 C5/1 Eb5 F5/4 Eb5 C5 A4/4 | C5/4 Bb4 A4 F4/8 | G4 Bb4 C5 E5 G5/4 E5/4 | C5/8 r/8 | D5 F5 G5/4 F5 D5 B4/4 | C5 A4 F4/4 Eb5/4 C5/4 | E5 C5 G4/4 Bb4 G4 E4/4 | D4/4 F4/4 G4/8',
      root: 'C27 F27 C27 C27 F27 F27 C27 C27 G27 F27 C27 G27' },
    C: { mel: 'G4/8 r/8 | r/16 | E4/8 r/8 | r/16 | A4/8 r/8 | r/16 | G4/8 r/8 | r/16 | B4/8 r/8 | A4/8 r/8 | G4/16 | r/16',
      root: 'C27 F27 C27 C27 F27 F27 C27 C27 G27 F27 C27 G27' },
  },
  form: [['A'], ['B'], ['C'], ['A', 1]],
  play(c) {
    const { s, t, hot, sec, R } = c;
    if (s === 0) kick(t, 0.45); else if (s === 8) kick(t, 0.32);
    if (s === 4 || s === 12) brush(t, 0.8);
    if (s % 4 === 0) ride(t, 0.7); else if (s % 4 === 2 && (s === 6 || s === 14 || hot > 0.3)) ride(t, 0.5);
    if (s % 4 === 0) pluck(R.r + [0, R.ch[1], 7, R.ch[3] || 9][s / 4], t, 0.26, 0.6, -0.1, TIM.bas); // yürüyen bas: kök, üçlü, beşli, yedili
    if (s === 0 || s === 6) for (const x of [R.ch[1], R.ch[3] || R.ch[2]]) ep(R.r + 12 + x, t, len(c, s ? 2 : 3), 0.035);
    if (s === 0) pad(c, 0.02);
    for (const [, m, l] of c.notes) {
      const d = len(c, l);
      if (sec === 'C' || c.v) reed(m, t, d * 0.9, 0.04); else ep(m, t, d * 0.9, 0.085);
    }
  },
});
// Fransa: musette valsi (3/4, sekizlik adım). Akordeon ezgi, manouche gitarda bom-çak-çak, hafif fırça
STYLES.fr = mk('fr', {
  step: 0.2, spb: 6,
  secs: {
    A: { mel: 'E5/3 D5/1 C5/1 B4/1 | A4/4 C5 | F5/3 E5/1 D5/1 C5/1 | D5/4 A4 | B4 G#4 B4 | E5/3 D5/1 B4 | C5 B4 A4 | A4/6', root: 'A2m A2m D2m D2m E27 E27 A2m A2m' },
    B: { mel: 'G4 C5 E5 | G5/4 E5 | F5 D5 B4 | D5/4 B4 | A4 C5 F5 | A5/4 F5 | E5 D5 B4 | G#4/6', root: 'C2 C2 G27 G27 F2 F2 E27 E27' },
    C: { mel: 'A4/1 B4/1 C5/1 E5/1 A5 | G#5/1 A5/1 E5 C5 | F5/1 E5/1 D5/1 F5/1 A5 | G#5/1 A5/1 F5 D5 | B4/1 C5/1 D5/1 E5/1 G#5 | F5/1 E5/1 D5 B4 | C5 E5 B4 | A4/4 r', root: 'A2m A2m D2m D2m E27 E27 A2m A2m' },
  },
  form: [['A'], ['A', 1], ['B'], ['A'], ['C'], ['C', 1], ['B', 1], ['A', 1]],
  play(c) {
    const { s, t, hot, R, bar } = c;
    if (s === 0) { pluck(bar % 2 ? R.r + 7 : R.r, t, 0.3, 0.8, -0.15, TIM.nyl); if (bar % 2 === 0) pad(c, 0.02); }
    else if (s === 2 || s === 4) { comp(R, t, 0.065, TIM.nyl, 0.25); brush(t, 0.35 + hot * 0.3); }
    if (hot > 0.5 && s % 2 === 1) shaker(t, 0.4);
    for (const [, m, l] of c.notes) {
      const d = len(c, l);
      reed(m, t, d * 0.95, 0.045);
      if (c.v && l >= 2) pluck(m - 12, t, 0.1, 0.5, 0.25, TIM.nyl);
    }
  },
});
// İspanya (Barselona): rumba flamenka, Endülüs inişi (La minör, Sol, Fa, Mi). Naylon gitar ezgi ve vuruş, palmas, kastanyet
STYLES.es = mk('es', {
  bpm: 100,
  secs: {
    A: { mel: 'C5 B4 A4 B4 C5/4 E5/4 | D5 C5 B4 A4 B4/4 G4/4 | A4 G4 F4 G4 A4/4 C5/4 | B4 A4 G#4 F4 E4/8', root: 'A2m G2 F2 E2' },
    B: { mel: 'E5/1 F5/1 E5/1 D5/1 C5 E5 A5/4 G5/4 | F5/1 G5/1 F5/1 E5/1 D5 B4 G5/8 | E5/1 F5/1 E5/1 D5/1 C5 A4 F5/8 | E5 F5 E5 D5 G#4/4 E4/4', root: 'A2m G2 F2 E2' },
    C: { mel: 'A4/16 | G4/8 B4/8 | F4/8 A4/8 | G#4/16', root: 'A2m G2 F2 E2' },
    brk: { mel: '', root: 'E2' },
  },
  form: [['A'], ['A', 1], ['B'], ['A'], ['brk'], ['C'], ['B', 1], ['A', 1], ['brk']],
  play(c) {
    const { s, t, hot, sec, R } = c;
    if (s === 4 || s === 12) clap(t, 0.7); else if ((s === 6 || s === 14) && (hot > 0.3 || c.pass % 2)) clap(t, 0.4);
    if (s === 0) kick(t, 0.45); else if (s === 10) kick(t, 0.3);
    if (s === 8) brush(t, 0.7);
    if (hot > 0.5 && s % 2 === 1 && Math.random() < hot * 0.6) hiss(0.03, 0.08, 4500, 'bandpass', t, 3, musicBus); // kastanyet
    if (sec === 'brk') { if (s % 4 === 0) strum(R, t, 0.09, TIM.nyl); if (s === 0) pluck(R.r, t, 0.28, 1, -0.1, TIM.nyl); return; }
    if (s === 0) { pluck(R.r, t, 0.3, 0.9, -0.1, TIM.nyl); strum(R, t + 0.03, 0.07, TIM.nyl); pad(c, 0.02); }
    else if (s === 10) pluck(R.r, t, 0.2, 0.6, -0.1, TIM.nyl);
    else if (s === 4 || s === 8 || s === 12) comp(R, t, 0.055, TIM.nyl, 0.25);
    for (const [, m, l] of c.notes) {
      const d = len(c, l);
      if (sec === 'C') ney(m, t, d * 0.95, 0.06, FLUTE);
      else { pluck(m, t, 0.19, Math.max(0.3, d * 1.2), 0.2, TIM.nyl); if (c.v && l >= 2) pluck(m - 12, t, 0.09, 0.5, -0.2, TIM.nyl); }
    }
  },
});
// İngiltere: kuzey halk havası, 6/8 jig. Düdük (tin whistle) ve konçertina (akordeon), bodhran, gitar
STYLES.gb = mk('gb', {
  step: 60 / 116 / 3, spb: 6,
  secs: {
    A: { mel: 'F#5 E5/1 D5 E5/1 | F#5/1 A5/1 F#5/1 E5 D5/1 | B4 D5/1 G5 F#5/1 | E5/1 F#5/1 E5/1 C#5 A4/1 | F#5 E5/1 D5 E5/1 | F#5/1 A5/1 B5/1 A5 F#5/1 | E5/1 C#5/1 A4/1 B4/1 C#5/1 E5/1 | D5/4 r', root: 'D2 D2 G2 A2 D2 D2 A2 D2' },
    B: { mel: 'B5 A5/1 G5 B5/1 | A5 F#5/1 D5 F#5/1 | G5 E5/1 B4 E5/1 | C#5 E5/1 A5/3 | B5 A5/1 G5 F#5/1 | A5 F#5/1 D5 E5/1 | F#5/1 E5/1 D5/1 C#5/1 B4/1 A4/1 | D5/6', root: 'G2 D2 E2m A2 G2 D2 A2 D2' },
    C: { mel: 'A4/6 | D5/3 F#5/3 | E5/6 | C#5/3 A4/3 | B4/3 D5/3 | A4/6 | G4/3 E4/3 | D4/6', root: 'D2 D2 A2 A2 G2 D2 A2 D2' },
  },
  form: [['A'], ['A', 1], ['B'], ['B', 1], ['A'], ['C'], ['B', 1], ['A', 1]],
  play(c) {
    const { s, t, hot, sec, R } = c;
    if (s === 0) dum(t, 0.7); else if (s === 3) dum(t, 0.5); else if (hot > 0.3 || c.pass % 2) tek(t, 0.2);
    if (s === 0) { pluck(R.r, t, 0.26, 0.7, -0.15, TIM.nyl); pad(c, 0.022); } else if (s === 3) pluck(R.r + 7, t, 0.18, 0.5, -0.15, TIM.nyl);
    if (s === 1 || s === 4) comp(R, t, 0.05, TIM.nyl, 0.2);
    for (const [, m, l] of c.notes) {
      const d = len(c, l);
      if ((sec === 'B') === !c.v) reed(m, t, d * 0.92, 0.04); else ney(m, t, d * 0.92, 0.06, WHISTLE);
    }
  },
});
// Almanya (Hamburg): liman türküsü (Mi dorian). Akordeon ezgi, bom-pa akorlar, davul, ikinci seslerde düdük
STYLES.de = mk('de', {
  bpm: 96,
  secs: {
    A: { mel: 'B4/4 E5 E5 E5/4 F#5 G5 | F#5/4 D5/4 A4/4 D5/4 | E5 F#5 G5 A5 B5/4 G5/4 | F#5 E5 D5 F#5 E5/8', root: 'E2m D2 E2m D2' },
    B: { mel: 'D5/4 G5/4 G5 F#5 E5/4 | D5/4 A4/4 F#4/4 A4/4 | C#5/4 E5/4 A5/4 G5 F#5 | E5/4 B4/4 E5/8', root: 'G2 D2 A2 E2m' },
    C: { mel: 'B4/16 | A4/16 | G4/8 B4/8 | F#4/16', root: 'E2m D2 C2 B27' },
    brk: { mel: '', root: 'E2m' },
  },
  form: [['A'], ['A', 1], ['B'], ['A'], ['C'], ['B', 1], ['A', 1], ['brk']],
  play(c) {
    const { s, t, hot, sec, R } = c;
    if (s === 0) kick(t, 0.5); else if (s === 8) kick(t, 0.42);
    if (s === 4 || s === 12) brush(t, 0.75); else if (s === 14 && (hot > 0.4 || c.pass % 2)) brush(t, 0.35);
    if (hot > 0.55 && s % 2 === 0) shaker(t, 0.5);
    if (sec === 'brk') { if (s === 0) { pluck(R.r, t, 0.28, 1, -0.1, TIM.nyl); strum(R, t, 0.08, TIM.nyl); } return; }
    if (s === 0) { pluck(R.r, t, 0.3, 0.9, -0.15, TIM.bas); pad(c, 0.02); } else if (s === 8) pluck(R.r + 7, t, 0.22, 0.7, -0.15, TIM.bas);
    if (s === 4 || s === 12) comp(R, t, 0.06, TIM.nyl, 0.25);
    for (const [, m, l] of c.notes) {
      const d = len(c, l);
      if (c.v && sec !== 'C') ney(m, t, d * 0.92, 0.06, WHISTLE); else reed(m, t, d * 0.92, 0.045);
    }
  },
});

// ?muzik=jp: stil şehirden bağımsız sabitlenir (yalnız dinleme denemesi için)
const FORCE = (() => { try { const q = new URLSearchParams(location.search).get('muzik'); return q && STYLES[q] ? q : ''; } catch (e) { return ''; } })();
let ST = STYLES[FORCE || 'tr'], stNext = null;
const musicLevel = () => (opts.music && musicOn ? 0.3 * opts.musicVol * opts.musicVol : 0);
function setStyle(id) {
  const S = STYLES[FORCE || id] || STYLES.tr;
  warmStyle(S);
  if (!musicOn || !AC) { ST = S; stNext = null; step = 0; keepOnly(S); return; }
  stNext = S === ST ? null : S;
}
function scheduleMusic() {
  if (nextNote < AC.currentTime) nextNote = AC.currentTime + 0.05;
  while (nextNote < AC.currentTime + AHEAD) {
    if (stNext && step % ST.spb === 0) { // stil değişimi yalnız ölçü başında; müzik bir an kısılıp yeniden açılır
      ST = stNext; stNext = null; step = 0; keepOnly(ST);
      const lv = musicLevel(), now = AC.currentTime;
      musicBus.gain.setTargetAtTime(lv * 0.15, now, 0.06); musicBus.gain.setTargetAtTime(lv, Math.max(nextNote, now + 0.2), 0.35);
    }
    ST.play(at(ST, step, nextNote - AC.currentTime, intensity));
    nextNote += ST.step; step++;
  }
}
