// Synthesised sound: every noise in Gull Rock is drawn from WebAudio oscillators and
// filtered noise — no sound files, no network, nothing to load. The context is created on
// the player's first gesture, as browsers require, and a low wind loop runs under play.

let audioContext = null;
let windGain = null;
let windStarted = false;

/** Create (or return) the audio context. Safe to call before any gesture: it stays silent. */
export function ensureAudio() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch {
    return null;
  }
  return audioContext;
}

/** Start the wind: looped brown noise through a low-pass filter, quiet under everything. */
export function startWind() {
  const ctx = ensureAudio();
  if (!ctx || windStarted) return;
  try {
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    windGain = ctx.createGain();
    windGain.gain.value = 0.05;
    source.connect(filter);
    filter.connect(windGain);
    windGain.connect(ctx.destination);
    source.start();
    windStarted = true;
  } catch {
    // Sound is garnish: a game that cannot hear still plays.
  }
}

/** A short tone: an oscillator that rises or falls and fades out. */
function tone(frequency, endFrequency, duration, type, volume, delay = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  } catch {
    // Ignore: sound never blocks play.
  }
}

/** A burst of filtered noise, for rain, pours and strikes. */
function noiseBurst(duration, filterFrequency, volume, delay = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFrequency;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(start);
  } catch {
    // Ignore: sound never blocks play.
  }
}

/** Play the named game sound. Unknown names are silent. */
export function playSound(name) {
  ensureAudio();
  startWind();
  switch (name) {
    case 'click':
      tone(660, 520, 0.07, 'triangle', 0.12);
      break;
    case 'talk':
      tone(320, 380, 0.09, 'sine', 0.1);
      tone(420, 480, 0.09, 'sine', 0.08, 0.08);
      break;
    case 'unlock':
      tone(180, 180, 0.08, 'square', 0.1);
      tone(260, 260, 0.1, 'square', 0.1, 0.09);
      tone(390, 390, 0.16, 'square', 0.1, 0.18);
      break;
    case 'rattle':
      noiseBurst(0.12, 900, 0.12);
      noiseBurst(0.1, 700, 0.1, 0.12);
      break;
    case 'pour':
      noiseBurst(0.5, 1400, 0.12);
      tone(300, 180, 0.4, 'sine', 0.05);
      break;
    case 'strike':
      noiseBurst(0.08, 2600, 0.2);
      tone(900, 500, 0.12, 'sawtooth', 0.05, 0.05);
      break;
    case 'ignite':
      noiseBurst(0.35, 800, 0.16);
      tone(220, 440, 0.5, 'sine', 0.1, 0.05);
      tone(440, 660, 0.6, 'sine', 0.08, 0.2);
      break;
    case 'chime':
      tone(523, 523, 0.4, 'sine', 0.14);
      tone(659, 659, 0.4, 'sine', 0.12, 0.08);
      tone(784, 784, 0.7, 'sine', 0.12, 0.16);
      break;
    case 'telescope':
      tone(500, 900, 0.25, 'sine', 0.08);
      break;
    case 'door':
      tone(140, 90, 0.35, 'triangle', 0.12);
      noiseBurst(0.2, 300, 0.08, 0.05);
      break;
    case 'win':
      tone(392, 392, 0.5, 'sine', 0.14);
      tone(523, 523, 0.5, 'sine', 0.14, 0.15);
      tone(659, 659, 0.5, 'sine', 0.14, 0.3);
      tone(784, 784, 1.0, 'sine', 0.14, 0.45);
      tone(110, 55, 1.6, 'sine', 0.18, 0.1);
      break;
    default:
      break;
  }
}
