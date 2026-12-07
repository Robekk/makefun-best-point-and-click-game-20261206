// audio.js — every sound the night makes, synthesised in WebAudio from
// nothing: wind worrying the harbour, rain, the harbour bell, a struck
// match, the Wren's horn, and a music box that plays while the lamp is dark.
// No audio files exist; the storm is an oscillator's opinion.

const MUSIC_BOX = [ // a slow D-minor round, one note every half second
  587.33, 698.46, 880.0, 1174.66, 880.0, 698.46, 659.25, 698.46,
  587.33, 698.46, 880.0, 1046.5, 880.0, 783.99, 698.46, 659.25,
];

export class Sound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.windGain = null;
    this.rainGain = null;
    this.muted = false;
    this.musicTimer = null;
    this.noteIndex = 0;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.55;
    this.master.connect(ctx.destination);
    this.startWind();
    this.startRain();
    this.startMusic();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.55;
  }

  noiseBuffer(seconds) {
    const ctx = this.ctx;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  startWind() {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(3);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 320;
    filter.Q.value = 0.6;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0.05;
    src.connect(filter).connect(this.windGain).connect(this.master);
    src.start();
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.13;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain).connect(this.windGain.gain);
    lfo.start();
  }

  startRain() {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(2);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0.004;
    src.connect(filter).connect(this.rainGain).connect(this.master);
    src.start();
  }

  // The storm presses harder as the gusts are spent.
  setStorm(share) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (this.windGain) this.windGain.gain.setTargetAtTime(0.05 + share * 0.075, t, 0.8);
    if (this.rainGain) this.rainGain.gain.setTargetAtTime(0.004 + share * 0.03, t, 0.8);
  }

  startMusic() {
    const play = () => {
      if (!this.ctx) return;
      const freq = MUSIC_BOX[this.noteIndex % MUSIC_BOX.length];
      this.noteIndex += 1;
      this.tone(freq, 1.6, 0.045, 'sine');
      this.tone(freq * 2, 0.7, 0.012, 'sine');
      if (this.noteIndex % 8 === 1) this.tone(146.83, 3.6, 0.03, 'triangle'); // D below
      if (this.noteIndex % 8 === 5) this.tone(110.0, 3.6, 0.026, 'triangle');  // A below
    };
    play();
    this.musicTimer = window.setInterval(play, 500);
  }

  tone(freq, seconds, volume, type) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + seconds + 0.1);
  }

  noiseHit(seconds, volume, filterFreq, type) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(seconds);
    const filter = ctx.createBiquadFilter();
    filter.type = type || 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t);
  }

  sfx(name) {
    if (!this.ctx) return;
    switch (name) {
      case 'bell':
        this.tone(523.25, 3.2, 0.16);
        this.tone(784.88, 2.4, 0.07);
        this.tone(156.8, 3.4, 0.05);
        break;
      case 'clunk':
        this.tone(140, 0.16, 0.22, 'triangle');
        this.noiseHit(0.08, 0.12, 700);
        break;
      case 'tick':
        this.tone(1250, 0.05, 0.08, 'square');
        break;
      case 'creak': {
        const ctx = this.ctx;
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        const t = ctx.currentTime;
        osc.frequency.setValueAtTime(96, t);
        osc.frequency.exponentialRampToValueAtTime(58, t + 0.45);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        osc.connect(filter).connect(gain).connect(this.master);
        osc.start(t);
        osc.stop(t + 0.55);
        break;
      }
      case 'splash':
        this.noiseHit(0.5, 0.14, 900);
        break;
      case 'pour':
        this.noiseHit(1.3, 0.1, 620, 'bandpass');
        break;
      case 'flame':
        this.noiseHit(0.7, 0.16, 2400, 'highpass');
        this.tone(196, 1.1, 0.05, 'triangle');
        break;
      case 'horn':
        this.tone(98, 2.6, 0.2, 'sawtooth');
        this.tone(147, 2.6, 0.12, 'sawtooth');
        window.setTimeout(() => { this.tone(98, 2.2, 0.18, 'sawtooth'); this.tone(147, 2.2, 0.1, 'sawtooth'); }, 1900);
        break;
      case 'chime':
        this.tone(1318.5, 1.4, 0.07);
        this.tone(1760, 1.1, 0.045);
        break;
      case 'knock':
        this.tone(82, 0.12, 0.3, 'triangle');
        window.setTimeout(() => this.tone(82, 0.12, 0.26, 'triangle'), 260);
        window.setTimeout(() => this.tone(82, 0.14, 0.3, 'triangle'), 560);
        break;
      case 'gull': {
        const ctx = this.ctx;
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        const t = ctx.currentTime;
        osc.frequency.setValueAtTime(1350, t);
        osc.frequency.exponentialRampToValueAtTime(880, t + 0.28);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.028, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1200;
        osc.connect(filter).connect(gain).connect(this.master);
        osc.start(t);
        osc.stop(t + 0.36);
        break;
      }
      default:
        break;
    }
  }
}
