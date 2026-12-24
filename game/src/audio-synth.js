// TIDELIGHT VALE — tiny WebAudio synth: pickup chimes, task fanfare,
// scooter putter. No audio files, no network.
let ctx = null;
let muted = false;
function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type, gain, when = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  const t0 = ac.currentTime + when;
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
export const sfx = {
  shell() { tone(1318, 0.16, 'sine', 0.12); tone(1760, 0.22, 'sine', 0.1, 0.08); },
  coin() { tone(987, 0.12, 'square', 0.05); tone(1318, 0.2, 'square', 0.05, 0.07); },
  talk() { tone(523, 0.1, 'triangle', 0.08); tone(659, 0.12, 'triangle', 0.08, 0.08); },
  task() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, i * 0.11)); },
  meow() { tone(880, 0.14, 'sine', 0.1); tone(660, 0.2, 'sine', 0.1, 0.12); },
  beacon() { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'triangle', 0.12, i * 0.14)); },
  engine() { tone(92, 0.09, 'sawtooth', 0.035); },
  waystone() { [784, 1175, 1568].forEach((f, i) => tone(f, 0.4, 'sine', 0.11, i * 0.1)); },
  sail() { tone(392, 0.25, 'triangle', 0.09); tone(587, 0.35, 'triangle', 0.09, 0.12); },
};
