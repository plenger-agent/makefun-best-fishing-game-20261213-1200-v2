// All sound synthesized with WebAudio: surf, cast whoosh, splash,
// strike ping, reel strain, landing fanfare. No audio files.
let ctx = null, master = null, muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  // looping surf: filtered noise swelling slowly
  const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lg = ctx.createGain(); lg.gain.value = 0.025;
  lfo.connect(lg); lg.connect(g.gain);
  src.connect(f); f.connect(g); g.connect(master);
  src.start(); lfo.start();
}
export function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; }

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, freq, vol = 0.25, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
export const sfx = {
  cast: () => noise(0.35, 1400, 0.12),
  splash: (big = false) => { noise(big ? 0.7 : 0.35, big ? 700 : 1000, big ? 0.4 : 0.22); if (big) noise(0.5, 400, 0.3, 0.08); },
  bite: () => { tone(1180, 0.12, 'square', 0.12); tone(1560, 0.16, 'square', 0.12, null, 0.1); },
  hook: () => tone(520, 0.18, 'triangle', 0.25, 880),
  snap: () => { noise(0.15, 2600, 0.3); tone(220, 0.3, 'sawtooth', 0.12, 90); },
  coin: () => { tone(1320, 0.09, 'square', 0.1); tone(1760, 0.14, 'square', 0.1, null, 0.07); },
  fanfare: (big = false) => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.22, null, i * 0.11)),
  quest: () => [784, 988, 1318].forEach((f, i) => tone(f, 0.25, 'sine', 0.2, null, i * 0.09)),
  buy: () => { tone(880, 0.1, 'triangle', 0.18); tone(1174, 0.16, 'triangle', 0.18, null, 0.08); },
};
