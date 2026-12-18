// audio.js — tiny WebAudio synth, no assets, no network. Sounds start
// only after the player's first click, as browsers require.
let ctx = null;

function tone(freq, dur, type = "sine", gain = 0.08, slide = 0) {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch { /* silence is fine */ }
}

export const sfx = {
  play: () => tone(520, 0.14, "triangle", 0.07, 240),
  hit: () => tone(160, 0.2, "sawtooth", 0.06, -90),
  block: () => tone(300, 0.16, "sine", 0.08, -60),
  heal: () => { tone(660, 0.18, "sine", 0.06); setTimeout(() => tone(880, 0.22, "sine", 0.06), 90); },
  combo: () => { tone(740, 0.12, "triangle", 0.08); setTimeout(() => tone(1100, 0.18, "triangle", 0.08), 80); },
  hurt: () => tone(120, 0.28, "square", 0.05, -50),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, "triangle", 0.09), i * 140)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.34, "sine", 0.08), i * 170)),
};
