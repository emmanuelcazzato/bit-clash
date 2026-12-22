// Bit Clash, essai 3D : musique et bruitages, entièrement synthétisés.
const Sound = (() => {
  let ac, out, mus, noise, on = true, next = 0, step = 0, level = 0, playing = false;
  function init() {
    if (ac) { ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); const c = ac.createDynamicsCompressor(); c.threshold.value = -16; out = ac.createGain(); out.gain.value = on ? .8 : 0; out.connect(c); c.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .42; mus.connect(out);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(f, t, d, type, v, to, dst) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(dst || out); o.start(t); o.stop(t + d + .02); }
  function nz(t, d, v, f, type = 'lowpass', to, dst) { if (!ac) return; const s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = noise; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(dst || out); s.start(t, Math.random() * .4); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const S = {
    toggle: v => { tone(v ? 660 : 420, now(), .06, 'square', .05); nz(now(), .02, .12, 3000, 'highpass'); },
    charge: () => { tone(120, now(), .4, 'sawtooth', .1, 700); nz(now(), .4, .12, 400, 'bandpass', 4000); },
    launch: () => { nz(now(), .45, .4, 5000, 'bandpass', 500); tone(900, now(), .3, 'sawtooth', .1, 140); },
    hit: p => { const t = now(); tone(170, t, .28, 'sine', .55 * p, 38); nz(t, .2, .55 * p, 2600, 'lowpass', 200); tone(520, t, .09, 'square', .1 * p, 120); },
    parry: () => { const t = now(); for (const f of [1320, 1980, 2640]) tone(f, t, .5, 'triangle', .14); nz(t, .08, .3, 6000, 'highpass'); },
    err: () => { tone(196, now(), .22, 'square', .1, 98); },
    warn: () => { tone(880, now(), .08, 'square', .07); tone(1174, now() + .1, .1, 'square', .07); },
    power: () => { const t = now(); [220, 277, 330, 440, 554, 660].forEach((f, k) => tone(f, t + k * .06, .5, 'sawtooth', .07)); nz(t, .8, .2, 300, 'bandpass', 5000); },
    ko: () => { const t = now(); tone(110, t, 1.4, 'sine', .7, 26); nz(t, 1.1, .6, 3500, 'lowpass', 80); tone(660, t, .9, 'sawtooth', .1, 55); },
    win: () => [392, 494, 587, 784, 988].forEach((f, k) => { tone(f, now() + k * .11, .5, 'triangle', .16); tone(f / 2, now() + k * .11, .4, 'square', .04); }),
    ui: () => tone(740, now(), .07, 'triangle', .1)
  };
  const BASS = [45, 45, 57, 45, 45, 48, 57, 52, 41, 41, 53, 41, 43, 43, 55, 50], ARP = [69, 72, 76, 81, 76, 72, 79, 76, 69, 72, 77, 81, 74, 71, 79, 83], hz = m => 440 * 2 ** ((m - 69) / 12);
  function tick() { // boucle qui s'intensifie quand la vie baisse
    if (!ac || !playing || !on) { next = 0; return; } const t = now(); if (!next || next < t - .5) next = t + .05;
    while (next < t + .15) { const k = step % 32, b = Math.floor(step / 2) % 16, s = 60 / (112 + level * 10) / 4;
      if (step % 4 === 0) tone(130, next, .16, 'sine', .55, 42, mus); if (level >= 1 && step % 8 === 4) nz(next, .14, .3, 1800, 'highpass', 0, mus); if (step % 2 === 0) tone(hz(BASS[b] - 12), next, s * 1.8, 'sawtooth', .13, 0, mus);
      if (level >= 1 || k >= 16) tone(hz(ARP[step % 16]), next, .12, 'square', .035 + level * .008, 0, mus); if (level >= 2) nz(next, .035, .1, 8000, 'highpass', 0, mus); if (k === 0) for (const m of [57, 60, 64]) tone(hz(m), next, s * 14, 'triangle', .06, 0, mus);
      step++; next += s; } }
  return { init, S, tick, play: v => { playing = v; }, level: v => { level = v; }, mute: v => { on = !v; if (out) out.gain.value = on ? .8 : 0; } };
})();
