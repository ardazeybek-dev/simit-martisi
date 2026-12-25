// node tests/sound.cjs: is the generated sound clean? Renders docs/js/audio.js offline (no speakers) and checks:
//   notes open softly (no level jump = click), noise effects never run past the noise buffer, the sea loop has no seam,
//   the mix stays under full level, ferry horns never overlap, the music survives a frozen frame and a pause, sound comes back after a quick pause + resume
const path = require('path'), { spawn } = require('child_process');
const NPM = path.join(process.env.APPDATA || '', 'npm/node_modules');
let pw; for (const p of [path.join(NPM, '@playwright/cli/node_modules/playwright'), path.join(NPM, 'playwright'), 'playwright']) { try { pw = require(p); break; } catch (e) {} }
const PORT = process.env.PORT || 8765, URL0 = `http://localhost:${PORT}/`;
let bad = 0; const ok = (c, m) => { console.log((c ? '  ok  ' : 'FAIL  ') + m); if (!c) bad++; };
(async () => {
  const up = () => fetch(URL0).then(r => r.ok, () => false); let srv;
  if (!(await up())) { srv = spawn('python', ['serve.py', String(PORT)], { cwd: path.join(__dirname, '..'), stdio: 'ignore', windowsHide: true }); for (let i = 0; i < 40 && !(await up()); i++) await new Promise(r => setTimeout(r, 250)); }
  const b = await pw.chromium.launch({ args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  for (const mobile of [false, true]) {
    console.log(mobile ? 'phone' : 'desktop');
    const c = await b.newContext({ hasTouch: mobile, isMobile: mobile }), p = await c.newPage();
    await p.route('**/blank', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html>' })); await p.goto(URL0 + 'blank');
    const r = await p.evaluate(async () => {
      const RATE = 44100, Real = window.AudioContext; let n = 0;
      // plays `drive` against an offline context; frames(t) = seconds until the next game frame
      const render = async (sec, drive, frames = () => 1 / 60) => {
        const C = new OfflineAudioContext(1, sec * RATE, RATE); window.AudioContext = function () { return C; };
        const m = await import('/js/audio.js?n=' + n++); m.audio.prepare(); drive.start && drive.start(m, C);
        let t = 0; const at = () => { drive.frame && drive.frame(m, C.currentTime); t += frames(t); if (t < sec - 0.02) C.suspend(t).then(() => { at(); C.resume(); }); };
        at(); const buf = await C.startRendering(); window.AudioContext = Real; return buf.getChannelData(0);
      };
      const out = {}, rnd = Math.random;
      // level curve of every gain: a jump of a note's level inside one sample is a click
      const jumps = []; const sv = AudioParam.prototype.setValueAtTime, er = AudioParam.prototype.exponentialRampToValueAtTime, lr = AudioParam.prototype.linearRampToValueAtTime;
      const log = new Map(), rec = (f, k) => function (v, t) { if (!log.has(this)) log.set(this, []); log.get(this).push([t, v, k]); return f.call(this, v, t); };
      AudioParam.prototype.setValueAtTime = rec(sv, 's'); AudioParam.prototype.exponentialRampToValueAtTime = rec(er, 'r'); AudioParam.prototype.linearRampToValueAtTime = rec(lr, 'r');
      const music = { start: m => { m.audio.music(true); m.audio.setSpeed(1.2); }, frame: m => m.audio.tick() };
      await render(40, music);
      let notes = 0;
      for (const ev of log.values()) { ev.sort((a, b) => a[0] - b[0]); if (ev[0][1] > 0.001) continue; notes++; for (let i = 1; i < ev.length; i++) if (ev[i][2] === 's' && Math.abs(ev[i][1] - ev[i - 1][1]) > 0.005) jumps.push(ev[i][1]); }
      out.notes = notes; out.jumps = jumps.length;
      AudioParam.prototype.setValueAtTime = sv; AudioParam.prototype.exponentialRampToValueAtTime = er; AudioParam.prototype.linearRampToValueAtTime = lr;
      // the ferry horn is asked for every second (arrival, fog, obstacles): the blasts must not pile up
      const hs = []; const fos = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (t = 0) { if (this.frequency.value === 110) hs.push(t); return fos.call(this, t); };
      let hk = -1; await render(20, { frame: (m, t) => { if (Math.floor(t) !== hk) { hk = Math.floor(t); m.sfx.horn(); } } }); OscillatorNode.prototype.start = fos;
      out.horns = hs.length; out.hornGap = +Math.min(...hs.slice(1).map((t, i) => t - hs[i])).toFixed(1);
      // noise effects: worst start offset, does the buffer last until the effect ends?
      const cut = new Set(); let cur = ''; const st = AudioBufferSourceNode.prototype.start, sp = AudioBufferSourceNode.prototype.stop;
      AudioBufferSourceNode.prototype.start = function (t, o = 0) { this._t = t; this._o = o; return st.call(this, t, o); };
      AudioBufferSourceNode.prototype.stop = function (t) { if (!this.loop && this._o + t - this._t > this.buffer.duration + 1e-6) cut.add(cur); return sp.call(this, t); };
      Math.random = () => 0.999;
      const peaks = {}; const names = Object.keys((await import('/js/audio.js')).sfx);
      for (cur of names) { const d = await render(3, { start: m => m.sfx[cur](cur === 'catch' ? 5 : undefined) }); }
      out.cut = [...cut]; Math.random = rnd; AudioBufferSourceNode.prototype.start = st; AudioBufferSourceNode.prototype.stop = sp;
      // busy moment: music + the loud effects together
      const busy = await render(12, { ...music, start: (m) => music.start(m), frame: (m, t) => { m.audio.tick(); const k = Math.floor(t * 4); if (k !== m._k) { try { window.__k = window.__k === k ? k : (m.sfx.catch(k + 1, 2), k % 4 === 0 && m.sfx.gust(), k % 8 === 0 && (m.sfx.thunder(), m.sfx.horn(), m.sfx.crack()), k % 12 === 0 && (m.sfx.crash(), m.sfx.power()), k); } catch (e) { out.err = String(e); } } } });
      let peak = 0, over = 0; for (const v of busy) { const a = Math.abs(v); if (a > peak) peak = a; if (a > 1) over++; } out.peak = +peak.toFixed(3); out.over = over;
      // frozen frames: 0.6 s stall every 3 s. Silence between darbuka strokes = a gap in the music
      const starts = async frames => { const on = []; const os = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (t = 0) { if (t) on.push(t); return os.call(this, t); }; await render(15, music, frames); OscillatorNode.prototype.start = os; on.sort((a, b) => a - b); let g = 0; for (let i = 1; i < on.length; i++) g = Math.max(g, on[i] - on[i - 1]); return g; };
      out.gap = +(await starts(() => 1 / 60)).toFixed(3); let last = 0; out.gapStall = +(await starts(t => (t - last > 3 ? (last = t + 0.6, 0.6) : 1 / 60))).toFixed(3);
      // real context: pause + resume in the same frame; then a pause must not lay new notes over the ones already queued
      const m = await import('/js/audio.js?n=' + n++); m.audio.prepare(); m.audio.unlock(); await new Promise(r => setTimeout(r, 300)); out.first = m.audio.ctx.state;
      m.audio.suspend(); m.audio.resume(); await new Promise(r => setTimeout(r, 500)); out.quick = m.audio.ctx.state;
      m.audio.suspend(); await new Promise(r => setTimeout(r, 300)); out.paused = m.audio.ctx.state;
      m.audio.resume(); await new Promise(r => setTimeout(r, 300)); out.back = m.audio.ctx.state;
      m.audio.music(true); let queued = 0, extra = 0; const os = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (t) { queued = Math.max(queued, t); return os.call(this, t); };
      m.audio.tick(); m.audio.suspend(); await new Promise(r => setTimeout(r, 200)); m.audio.resume(); OscillatorNode.prototype.start = function (t) { if (t < queued - 1e-3) extra++; return os.call(this, t); }; m.audio.tick(); OscillatorNode.prototype.start = os; out.extra = extra; await m.audio.ctx.close();
      // sea loop: level step where the noise buffer wraps, against the usual step inside it (average of 60 buffers)
      let seam = 0, usual = 0; const mean = (d, a) => { let s = 0; for (let i = 0; i < 12; i++) s += d[(a + i + d.length) % d.length]; return s / 12; };
      for (let i = 0; i < 60; i++) {
        const C = new OfflineAudioContext(1, 128, RATE); let d; const cb = C.createBuffer.bind(C); C.createBuffer = (...a) => { const x = cb(...a); d = x.getChannelData(0); return x; };
        window.AudioContext = function () { return C; }; (await import('/js/audio.js?n=' + n++)).audio.prepare();
        seam += Math.abs(mean(d, 0) - mean(d, -12)); for (let j = 1; j <= 20; j++) usual += Math.abs(mean(d, j * 4000) - mean(d, j * 4000 - 12)) / 20;
      }
      window.AudioContext = Real; out.seam = +(seam / usual).toFixed(2);
      return out;
    });
    console.log('      ' + JSON.stringify(r));
    ok(r.notes > 100 && !r.jumps, `music notes open softly: ${r.jumps} level jumps in ${r.notes} notes`);
    ok(r.horns >= 2 && r.hornGap >= 8, `ferry horn: ${r.horns} blasts in 20 s, at least ${r.hornGap} s apart`);
    ok(!r.cut.length, `noise effects play to their end (cut: ${r.cut.join(', ') || 'none'})`);
    ok(r.seam < 1.35, `sea loop has no seam (step at the wrap is ${r.seam}x the usual)`);
    ok(!r.err && !r.over, `busy moment stays under full level (peak ${r.peak}, ${r.over} samples over)`);
    ok(r.gapStall < r.gap + 0.05, `0.6 s frozen frame leaves no hole in the music (longest wait ${r.gap} s, with stalls ${r.gapStall} s)`);
    ok(r.first === 'running' && r.quick === 'running', `pause + resume in one frame: sound is ${r.quick}`);
    ok(r.paused === 'suspended' && r.back === 'running', `normal pause: ${r.paused}, then ${r.back}`);
    ok(!r.extra, `resume does not lay notes over queued ones (${r.extra} extra)`);
    await c.close();
  }
  await b.close(); if (srv) srv.kill(); console.log(bad ? `SOUND FAIL (${bad})` : 'SOUND OK'); process.exit(bad ? 1 : 0);
})();
