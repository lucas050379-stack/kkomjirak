'use strict';
// 짧은 효과음을 WebAudio 로 합성(파일 없음). 첫 터치에 unlock() 해야 소리가 남.
const SFX = (() => {
  let ctx = null, master = null, vol = 0.8;

  function unlock() {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain(); master.gain.value = vol; master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { ctx = null; }
  }

  // f0 → f1 로 미끄러지는 음 하나
  function tone(f0, f1, dur, type = 'sine', gain = 0.25, delay = 0) {
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }

  // 걸러 낸 잡음(종이 · 톱 · 북)
  function noise(dur, gain, freq, q = 1, delay = 0, type = 'bandpass') {
    const t = ctx.currentTime + delay, n = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(master); src.start(t);
  }

  const S = {
    chirp() { tone(2300, 3400, 0.07, 'sine', 0.18); tone(2500, 3600, 0.08, 'sine', 0.18, 0.11); },
    pop() { tone(320, 900, 0.09, 'triangle', 0.3); },
    sparkle() { [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, f * 1.01, 0.2, 'sine', 0.1, i * 0.06)); },
    page() { noise(0.28, 0.22, 2200, 0.7); },
    success() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.25, 'triangle', 0.22, i * 0.1)); tone(1568, 1568, 0.4, 'sine', 0.08, 0.4); },
    wrong() { tone(392, 330, 0.18, 'sine', 0.16); tone(330, 294, 0.22, 'sine', 0.14, 0.16); },
    saw() { noise(0.16, 0.35, 900, 2); noise(0.14, 0.25, 1300, 2, 0.17); },
    drum() { tone(160, 60, 0.25, 'sine', 0.5); noise(0.06, 0.15, 3000, 0.8); },
    boing() { tone(200, 520, 0.25, 'sine', 0.25); },
    swoosh() { noise(0.35, 0.2, 1200, 0.5, 0, 'lowpass'); },
    flap() { [0, 0.09, 0.18].forEach(d => noise(0.07, 0.25, 700, 1.2, d)); },
    twinkle() { [2093, 2637, 3136, 2637, 3520].forEach((f, i) => tone(f, f, 0.14, 'sine', 0.08, i * 0.05)); },
    giggle() { [0, 0.11, 0.22, 0.33].forEach((d, i) => tone(700 + i * 60, 520 + i * 60, 0.09, 'triangle', 0.16, d)); },
    hmph() { tone(220, 150, 0.22, 'sawtooth', 0.08); noise(0.15, 0.12, 500, 1); },
    splash() { noise(0.4, 0.3, 600, 0.6, 0, 'lowpass'); tone(500, 180, 0.2, 'sine', 0.12); },
    buzz() { tone(180, 200, 0.45, 'sawtooth', 0.06); tone(184, 196, 0.45, 'square', 0.03); },
  };

  return {
    unlock,
    names: Object.keys(S),
    play(name) {
      unlock(); if (!ctx || !vol) return;
      try { (S[name] || S.pop)(); } catch (e) {}
    },
    setVolume(v) { vol = v; if (master) master.gain.value = v; },
  };
})();
