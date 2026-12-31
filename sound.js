/* All music and effects are made here with Web Audio. Only the host's voice comes from files, in voice/. */
(function (G) {
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let ac, out, bus, noise, tune = null, step = 0, at = 0;
  const S = {
    on: true,
    start() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return true; }
      try {
        ac = new (G.AudioContext || G.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
        bus = ac.createGain(); bus.gain.value = .5; bus.connect(out);
        noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        setInterval(pump, 60); return true;
      } catch (e) { return false; }
    },
    set(on) { S.on = on; if (!on) { S.music(null); S.turn = null; hush(); } },
    // --- effects
    play(name) { if (!S.on || !ac || ac.state !== 'running') return; const f = FX[name]; if (f) f(ac.currentTime + .01); },
    music(name) { if (name === tune) return; tune = name; step = 0; at = ac ? ac.currentTime + .15 : 0; },
    // The host's lines are recorded (voice/, one file per sentence). A line without a recording is read by the browser, or honked.
    // Returns false if nothing will be heard. done() comes after the last word.
    speak(list, lang, done) {
      const me = S.turn = {}; hush(); if (!S.on || !ac || ac.state !== 'running' || !list || !list.length) return false;
      const over = () => { if (S.turn === me) { duck(0); done && done(); } }, wait = list.map(t => clip(t, lang));
      const next = i => {
        if (S.turn !== me) return; if (i >= list.length) return over();
        wait[i].then(b => {
          if (S.turn !== me) return; if (!b) return spare(list[i], lang, () => next(i + 1));
          const a = ac.createBufferSource(); a.buffer = b; a.connect(mouth()); duck(b.duration + .4); a.onended = () => { if (S.turn === me) setTimeout(() => next(i + 1), 160); }; a.start(); now = a;
        });
      };
      next(0); return true;
    },
    warm(list, lang) { if (S.on && ac) (list || []).forEach(t => clip(t, lang)); },
    // How loud the host is right now, so that the beak follows the words. -1 means: no recording is playing.
    level() { if (!now || !ear) return -1; ear.getByteTimeDomainData(wave); let s = 0; for (let i = 0; i < wave.length; i++) { const d = (wave[i] - 128) / 128; s += d * d; } return Math.sqrt(s / wave.length); }
  };
  let now = null, ear = null, wave = null, gate = null; const clips = {};
  const name = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, '0'); };
  function clip(t, lang) {
    const u = `voice/${lang}/${name(t)}.mp3`; if (clips[u]) return clips[u];
    const old = Object.keys(clips); if (old.length > 40) delete clips[old[0]];
    return clips[u] = fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).catch(() => { delete clips[u]; return null; });
  }
  function mouth() {
    if (gate) return gate; gate = ac.createGain(); gate.gain.value = 1.25; ear = ac.createAnalyser(); ear.fftSize = 512; wave = new Uint8Array(512);
    const f = ac.createBiquadFilter(); f.type = 'peaking'; f.frequency.value = 220; f.gain.value = 2.5; gate.connect(f); f.connect(ear); f.connect(out); return gate;
  }
  function hush() { if (now) { try { now.onended = null; now.stop(); } catch (e) { /* over */ } now = null; } if (ac) duck(0); if (G.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { /* no */ } }
  function spare(text, lang, next) {
    now = null; text = text.replace(/<[^>]*>/g, ''); let v = null, gone = false; const go = () => { if (!gone) { gone = true; next(); } };
    try { v = speechSynthesis.getVoices().find(x => x.lang.toLowerCase().replace('_', '-').indexOf(lang) === 0); } catch (e) { /* none */ }
    duck(v ? text.length * .08 : 2); if (!v) { babble(text); return void setTimeout(go, 1700); }
    try { const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 1.05; u.onend = u.onerror = go; speechSynthesis.speak(u); setTimeout(go, 3000 + text.length * 110); } catch (e) { go(); }
  }
  function duck(sec) { const t = ac.currentTime, g = bus.gain; g.cancelScheduledValues(t); g.setTargetAtTime(sec ? .16 : .5, t, .08); if (sec) g.setTargetAtTime(.5, t + sec, .3); }
  function tone(t, m, len, o) {
    o = o || {}; const a = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
    a.type = o.w || 'triangle'; a.frequency.setValueAtTime(hz(m), t); if (o.to) a.frequency.exponentialRampToValueAtTime(hz(o.to), t + len);
    f.type = 'lowpass'; f.frequency.value = o.cut || 6000;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v || .15, t + (o.a || .006)); g.gain.exponentialRampToValueAtTime(.0008, t + len);
    a.connect(f).connect(g).connect(o.dest || out); a.start(t); a.stop(t + len + .02);
  }
  function hiss(t, len, o) {
    const a = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); a.buffer = noise; a.loop = true;
    f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + len); f.Q.value = o.q || 1;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v || .1, t + (o.a || .003)); g.gain.exponentialRampToValueAtTime(.0008, t + len);
    a.connect(f).connect(g).connect(o.dest || out); a.start(t, Math.random() * .8); a.stop(t + len + .02);
  }
  function honk(t, m, len, v) {
    const a = ac.createOscillator(), b = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), f2 = ac.createBiquadFilter();
    a.type = 'sawtooth'; b.type = 'square'; [a, b].forEach((x, i) => { const k = hz(m) * (i ? 1.007 : 1); x.frequency.setValueAtTime(k * .8, t); x.frequency.linearRampToValueAtTime(k * 1.12, t + len * .3); x.frequency.linearRampToValueAtTime(k * .78, t + len); x.connect(f); x.start(t); x.stop(t + len + .02); });
    f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 2.5; f2.type = 'highpass'; f2.frequency.value = 350;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v || .4, t + .015); g.gain.setValueAtTime(v || .4, t + len * .6); g.gain.exponentialRampToValueAtTime(.001, t + len);
    f.connect(f2).connect(g).connect(out);
  }
  function babble(text) {
    let t = ac.currentTime + .02; const n = Math.min(20, (text.match(/[aeiouyąęóAEIOUYÓ]+/g) || []).length), ask = /\?$/.test(text);
    for (let i = 0; i < n; i++) { const last = i === n - 1, len = last ? .22 : .07 + Math.random() * .05; honk(t, 57 + Math.random() * 7 + (last && ask ? 5 : 0), len, .2); t += len + .02 + (Math.random() < .15 ? .1 : 0); }
  }
  const run = (t, notes, gap, len, o) => notes.forEach((m, i) => tone(t + i * gap, m, len, o));
  const crowd = (t, len, v) => { for (let i = 0; i < len * 55; i++) hiss(t + Math.random() * len, .03, { f: 900 + Math.random() * 1800, q: 1.2, v: (v || .1) * (.4 + Math.random() * .6) }); };
  const FX = {
    honk: t => { honk(t, 60, .16); honk(t + .19, 57, .3); },
    tap: t => tone(t, 84, .06, { v: .08, w: 'sine' }),
    join: t => { run(t, [67, 72, 79], .07, .22, { v: .16 }); },
    lock: t => { tone(t, 76, .08, { v: .12, w: 'square', cut: 2200 }); tone(t + .07, 83, .14, { v: .12, w: 'square', cut: 2200 }); },
    pop: t => tone(t, 60, .1, { to: 80, v: .16, w: 'sine' }),
    tick: t => { tone(t, 88, .04, { v: .12, w: 'square', cut: 3000 }); },
    question: t => { run(t, [60, 64, 67, 72], .08, .3, { v: .13, w: 'sawtooth', cut: 2600 }); hiss(t, .4, { f: 400, to: 5000, v: .06 }); },
    right: t => { run(t, [72, 76, 79, 84], .08, .35, { v: .16 }); run(t + .32, [84, 88], .0, .6, { v: .09 }); crowd(t + .2, 1.6, .1); },
    wrong: t => { [58, 57, 56].forEach((m, i) => tone(t + i * .28, m, .26, { v: .13, w: 'sawtooth', cut: 1100 })); tone(t + .84, 55, .9, { to: 52, v: .14, w: 'sawtooth', cut: 1000 }); },
    power: t => { run(t, [40, 43, 46, 49], .14, .4, { v: .2, w: 'sawtooth', cut: 900 }); hiss(t, .9, { f: 200, to: 2400, v: .1 }); },
    stop: t => { hiss(t, .5, { f: 3200, to: 900, v: .16, q: 6 }); [0, .16, .32].forEach(d => { tone(t + .1 + d, 76, .12, { v: .16, w: 'square', cut: 2500 }); tone(t + .1 + d, 70, .12, { v: .13, w: 'square', cut: 2500 }); }); },
    drum: t => { for (let i = 0; i < 62; i++) hiss(t + i * .045, .06, { f: 1900, q: .7, v: .05 + i * .002 }); for (let i = 0; i < 31; i++) tone(t + i * .09, 43, .07, { v: .08 + i * .003, w: 'sine' }); hiss(t + 2.85, 1.2, { type: 'highpass', f: 4500, v: .2 }); tone(t + 2.85, 36, .5, { v: .3, w: 'sine' }); },
    miss: t => { tone(t, 52, .3, { v: .16, w: 'sawtooth', cut: 900 }); tone(t + .3, 46, .7, { v: .18, w: 'sawtooth', cut: 800 }); },
    win: t => { [[0, 67], [.14, 67], [.28, 67], [.42, 72], [.75, 70], [.9, 72], [1.05, 76]].forEach(n => { tone(t + n[0], n[1], .3, { v: .13, w: 'sawtooth', cut: 3200 }); tone(t + n[0], n[1] - 5, .3, { v: .09, w: 'sawtooth', cut: 2600 }); }); [60, 64, 67, 72, 76].forEach(m => tone(t + 1.3, m + 0, 1.5, { v: .09, w: 'sawtooth', cut: 2800 })); crowd(t + .6, 3.2, .14); },
    crack: t => { hiss(t, .09, { type: 'highpass', f: 3000, v: .3 }); tone(t, 96, .12, { v: .08, w: 'sine' }); tone(t + .03, 101, .16, { v: .06, w: 'sine' }); },
    wipe: t => { hiss(t, .22, { f: 500, to: 1600, q: 5, v: .35, a: .03 }); tone(t, 50, .2, { to: 64, v: .14, w: 'sine' }); },
    whoosh: t => hiss(t, .45, { f: 300, to: 3200, q: 1.4, v: .22, a: .2 }),
    ice: t => { hiss(t, .5, { type: 'highpass', f: 2500, to: 7000, v: .2 }); run(t, [96, 91, 98, 88, 100], .05, .3, { v: .07, w: 'sine' }); tone(t, 40, .25, { v: .25, w: 'sine' }); },
    slime: t => { hiss(t, .4, { f: 900, to: 180, q: 3, v: .45 }); tone(t, 52, .35, { to: 34, v: .3, w: 'sine' }); [.2, .33, .5].forEach(d => tone(t + d, 58 + d * 20, .08, { to: 70 + d * 10, v: .12, w: 'sine' })); },
    steal: t => { [0, .05, .11, .16, .24, .31].forEach((d, i) => { tone(t + d, 95 + (i * 5) % 9, .22, { v: .08, w: 'square', cut: 7000 }); }); hiss(t, .15, { f: 4500, v: .1 }); },
    swap: t => { tone(t, 55, .5, { to: 79, v: .13, w: 'sawtooth', cut: 1800 }); tone(t + .1, 79, .5, { to: 55, v: .1, w: 'square', cut: 1500 }); },
    bet: t => { [0, .07, .13, .22, .29, .4].forEach((d, i) => { hiss(t + d, .04, { f: 2300 - i * 140, q: 4, v: .4 }); tone(t + d, 74 - i, .04, { v: .08, w: 'square', cut: 1800 }); }); },
    boom: t => { tone(t, 45, .7, { to: 24, v: .5, w: 'sine' }); hiss(t, .5, { f: 500, to: 90, q: .6, v: .35 }); },
    roll: t => { for (let i = 0; i < 44; i++) hiss(t + i * .045, .06, { f: 1900, q: .7, v: .04 + i * .003 }); hiss(t + 2, .9, { type: 'highpass', f: 4500, v: .2 }); tone(t + 2, 36, .5, { v: .35, w: 'sine' }); },
    award: t => { [60, 64, 67, 72].forEach((m, i) => { tone(t + i * .09, m, .3, { v: .1, w: 'sawtooth', cut: 3000 }); tone(t + .42, m + 5, .9, { v: .07, w: 'sawtooth', cut: 3000 }); }); hiss(t + .42, .9, { type: 'highpass', f: 5000, v: .12 }); crowd(t + .5, 1.8, .1); },
    beat: t => { tone(t, 40, .3, { to: 28, v: .5, w: 'sine' }); tone(t, 76, .12, { v: .12, w: 'square', cut: 2500 }); },
    bells: t => { for (let i = 0; i < 6; i++) [0, 12, 19, 27.8, 33].forEach((m, k) => tone(t + i * 1.1, 48 + m, 2.4 - k * .3, { v: .12 / (k + 1), w: 'sine' })); crowd(t, 6, .16); },
    firework: t => { tone(t, 43 + Math.random() * 6, .5, { to: 26, v: .22, w: 'sine' }); hiss(t, .5, { f: 700, to: 150, q: .6, v: .16 }); for (let i = 0; i < 10; i++) hiss(t + .25 + Math.random() * .7, .03, { type: 'highpass', f: 5000, v: .05 }); },
    turn: t => run(t, [74, 81], .12, .3, { v: .13, w: 'sine' })
  };
  // --- music: each function plays one eighth note
  const B = o => Object.assign({ dest: bus }, o);
  const TUNES = {
    // Disco for the third game, the awards and midnight.
    disco: { beat: .245, play(t, i) {
      const e = i % 8, r = [45, 41, 48, 43][(i >> 3) % 4], ch = [[60, 64, 69], [60, 65, 69], [60, 64, 67], [59, 62, 67]][(i >> 3) % 4];
      if (!(e % 2)) tone(t, 42, .16, B({ to: 27, v: .5, w: 'sine' })); else hiss(t, .09, B({ type: 'highpass', f: 7500, v: .09 })); if (e === 2 || e === 6) hiss(t, .13, B({ f: 1700, v: .16 }));
      tone(t, r - (e % 2 ? 0 : 12), .2, B({ v: .24, w: 'sawtooth', cut: 800 })); if (e === 1 || e === 4 || e === 7) ch.forEach(m => tone(t, m, .14, B({ v: .055, w: 'sawtooth', cut: 2600 })));
      const m = { 0: 76, 3: 74, 6: 72, 8: 72, 11: 69, 16: 79, 19: 76, 22: 74, 24: 74, 27: 71, 30: 67 }[i % 32]; if (m && (i >> 5) % 2) tone(t, m, .4, B({ v: .07, w: 'sawtooth', cut: 2200, a: .02 }));
    } },
    // A slow lounge groove: electric piano chords, a bass line and hi-hats.
    lobby: { beat: .29, play(t, i) {
      const sw = i % 2 ? .06 : 0, bar = (i >> 3) % 4, e = i % 8, root = [45, 50, 43, 48][bar], ch = [[55, 60, 64, 67], [54, 60, 64, 69], [53, 57, 59, 64], [52, 55, 59, 62]][bar];
      const b = { 0: 0, 3: 12, 4: 7, 6: 10 }[e]; if (b !== undefined) tone(t, root + b - 12, .3, B({ v: .34, cut: 900 }));
      if (e === 0 || e === 3) ch.forEach((m, k) => tone(t + sw + k * .008, m, e ? .5 : .9, B({ v: .06, w: 'sine' })));
      if (e === 3) ch.forEach(m => tone(t + sw, m + 12, .25, B({ v: .012, w: 'square', cut: 2400 })));
      hiss(t + sw, .04, B({ type: 'highpass', f: 8000, v: e % 2 ? .03 : .05 })); if (e === 2 || e === 6) hiss(t, .12, B({ f: 1900, v: .13 })); if (e === 0 || e === 5) tone(t, 40, .14, B({ to: 28, v: .4, w: 'sine' }));
      const mel = { 34: 76, 35: 74, 37: 72, 42: 69, 43: 72, 45: 74, 50: 71, 51: 69, 53: 67, 58: 67, 59: 69, 61: 71 }[i % 64]; if (mel) tone(t + sw, mel, .45, B({ v: .1, w: 'sine', a: .02 }));
    } },
    think: { beat: .2, play(t, i) {
      const r = [57, 57, 53, 52][(i >> 4) % 4], n = [0, 7, 12, 7, 15, 12, 7, 12][i % 8]; tone(t, r + n, .16, B({ v: .13, w: 'sine' }));
      if (i % 8 === 0) tone(t, r - 24, .5, B({ v: .3 })); if (i % 4 === 2) hiss(t, .03, B({ type: 'highpass', f: 7000, v: .07 })); if (i % 8 === 5) tone(t, 91, .03, B({ v: .05, w: 'square' }));
    } },
    sneaky: { beat: .25, play(t, i) {
      const sw = i % 2 ? .07 : 0, w = [38, 41, 45, 46, 45, 41, 40, 37, 38, 41, 43, 44, 45, 43, 40, 37][(i >> 1) % 16];
      if (!(i % 2)) tone(t, w, .4, B({ v: .34 })); if (i % 4 === 2 || i % 2) hiss(t + sw, .05, B({ type: 'highpass', f: 6500, v: i % 2 ? .035 : .07 }));
      const v = { 3: 65, 6: 69, 7: 68, 19: 62, 22: 65, 23: 61 }[i % 32]; if (v) [0, 3, 7].forEach(k => tone(t + sw, v + k, .7, B({ v: .055, w: 'sine' })));
    } },
    evil: { beat: .19, play(t, i) { const m = [40, 40, 52, 40, 46, 40, 51, 45][i % 8]; tone(t, m, .15, B({ v: .24, w: 'sawtooth', cut: 700 })); if (i % 4 === 2) hiss(t, .08, B({ f: 2200, v: .1 })); } }
  };
  function pump() {
    if (!S.on || !tune || ac.state !== 'running') { at = 0; return; }
    if (at < ac.currentTime) at = ac.currentTime + .05;
    while (at < ac.currentTime + .25) { TUNES[tune].play(at, step++); at += TUNES[tune].beat; }
  }
  // Browsers only allow sound after a touch or a key.
  if (G.addEventListener) ['pointerdown', 'keydown'].forEach(e => G.addEventListener(e, () => S.start(), true));
  G.Sound = S; S.names = Object.keys(FX);
})(window);
