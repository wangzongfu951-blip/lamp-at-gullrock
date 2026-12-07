// Sound for The Lamp at Gullrock, synthesised with WebAudio.
// No audio files: waves are filtered noise, the bell is a struck partial
// stack, Miso is a descending chirp, the lamp is a soft whoosh and the
// ferry is a low two-tone horn. Sound starts on the first click, as
// browsers require, and the M key mutes it.

export class HarbourAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.waveGain = null;
  }

  ensureStarted() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    this.ctx = new AudioCtor();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    this.startWaves();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  startWaves() {
    // Looping noise through a slowly breathing low-pass filter: the sea.
    const ctx = this.ctx;
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    this.waveGain = ctx.createGain();
    this.waveGain.gain.value = 0.05;
    source.connect(filter);
    filter.connect(this.waveGain);
    this.waveGain.connect(this.master);
    source.start();
    const breathe = ctx.createOscillator();
    breathe.frequency.value = 0.09;
    const breatheDepth = ctx.createGain();
    breatheDepth.gain.value = 0.025;
    breathe.connect(breatheDepth);
    breatheDepth.connect(this.waveGain.gain);
    breathe.start();
  }

  tone(freq, startOffset, duration, type, gainValue, slideTo = null) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + startOffset;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  bell() {
    // A struck harbour bell: bright partials over a low hum.
    this.tone(1180, 0, 1.6, 'sine', 0.20);
    this.tone(1760, 0, 1.1, 'sine', 0.10);
    this.tone(590, 0, 2.0, 'sine', 0.12);
  }

  meow() {
    this.tone(720, 0, 0.28, 'sawtooth', 0.05, 420);
    this.tone(880, 0.05, 0.22, 'sine', 0.08, 520);
  }

  keyJingle() {
    this.tone(2100, 0, 0.12, 'square', 0.04);
    this.tone(2600, 0.07, 0.14, 'square', 0.04);
    this.tone(1900, 0.14, 0.16, 'square', 0.03);
  }

  lampWhoosh() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const length = ctx.sampleRate * 0.7;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(500, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(1600, ctx.currentTime + 0.5);
    const gain = ctx.createGain();
    gain.gain.value = 0.25;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start();
  }

  ferryHorn() {
    // Two long blasts, low and far away.
    for (const offset of [0, 1.6]) {
      this.tone(146, offset, 1.2, 'sawtooth', 0.10);
      this.tone(220, offset, 1.2, 'sawtooth', 0.06);
    }
  }

  footsteps() {
    this.tone(180, 0, 0.06, 'sine', 0.03, 120);
  }
}
