// WebAudio ile anlık sentezlenen sesler (dosya yok). İlk kullanıcı girdisinde başlar.
let ctx = null;
let master = null;
let noiseBuf = null;
export let muted = false;

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch {
    ctx = null;
  }
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.6;
}

function ok() {
  return ctx && ctx.state === 'running' && !muted;
}

function noise(t0, dur, filterType, freq, gain, q = 1) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = filterType;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t0, Math.random() * 1.5);
  src.stop(t0 + dur + 0.05);
  return f;
}

/** Beton gümlemesi; strength 0..~2 */
export function playThud(strength) {
  if (!ok()) return;
  const t = ctx.currentTime;
  const s = Math.min(1.5, 0.35 + strength * 0.5);
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(90, t);
  o.frequency.exponentialRampToValueAtTime(38, t + 0.35);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.9 * s, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.55);
  noise(t, 0.35, 'lowpass', 500, 0.6 * s);
  noise(t + 0.02, 0.6 + strength * 0.3, 'bandpass', 1800, 0.12 * s, 0.6); // sürtünme / ufalanma
}

export function playApplause() {
  if (!ok()) return;
  const t = ctx.currentTime;
  for (let i = 0; i < 60; i++) {
    const at = t + Math.random() * 1.4;
    noise(at, 0.04 + Math.random() * 0.04, 'bandpass', 1500 + Math.random() * 2000, 0.25 * (1 - (at - t) / 1.8), 1.5);
  }
}

export function playFall() {
  if (!ok()) return;
  const t = ctx.currentTime;
  const f = noise(t, 1.0, 'bandpass', 1200, 0.25, 2);
  f.frequency.exponentialRampToValueAtTime(300, t + 1.0);
}

export function playCreak(strength = 1) {
  if (!ok()) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(70, t);
  o.frequency.linearRampToValueAtTime(52, t + 0.8);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 400;
  f.Q.value = 6;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.12 * strength, t + 0.15);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
  o.connect(f).connect(g).connect(master);
  o.start(t);
  o.stop(t + 1);
}

/** Pencere açılma "tak" sesi. */
export function playPop() {
  if (!ok()) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  o.type = 'square';
  o.frequency.setValueAtTime(700, t);
  o.frequency.exponentialRampToValueAtTime(300, t + 0.06);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.08, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.1);
}

export function playCrash() {
  if (!ok()) return;
  const t = ctx.currentTime;
  for (let i = 0; i < 6; i++) {
    const at = t + i * 0.18 + Math.random() * 0.1;
    noise(at, 0.8, 'lowpass', 300 + Math.random() * 300, 0.7);
    noise(at, 0.5, 'bandpass', 2500, 0.15, 0.8);
  }
}
