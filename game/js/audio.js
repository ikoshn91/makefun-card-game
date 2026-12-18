// WebAudio sounds, all generated in code. Starts only after a user gesture.
let ctx = null;
let muted = false;

export function ensureAudioStarted() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const t = ctx.currentTime + start;
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}
function noiseBurst(start, dur, gain = 0.15) {
  if (!ctx || muted) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const amp = ctx.createGain(); amp.gain.value = gain;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(ctx.currentTime + start);
}

export function playDrawFlip() { noiseBurst(0, 0.12, 0.08); tone(660, 0.02, 0.12, 'triangle', 0.06); }
export function playBankChime(big) {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.35, 'triangle', 0.12));
  if (big) [1319, 1568].forEach((f, i) => tone(f, 0.38 + i * 0.1, 0.5, 'sine', 0.1));
}
export function playBustThud() { tone(110, 0, 0.5, 'sine', 0.22); noiseBurst(0, 0.35, 0.18); tone(73, 0.08, 0.6, 'triangle', 0.16); }
export function playGustWhoosh() { noiseBurst(0, 0.5, 0.2); }
export function playShieldClang() { tone(1180, 0, 0.4, 'square', 0.05); tone(1760, 0.05, 0.35, 'sine', 0.08); }
export function playWinFanfare() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.16, 0.55, 'triangle', 0.13)); }
export function playLossRain() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.28, 0.7, 'sine', 0.1)); noiseBurst(0, 1.4, 0.04); }
export function playAmbientPad() { [262, 330, 392].forEach((f) => tone(f, 0, 3.5, 'sine', 0.025)); }
