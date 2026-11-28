// Gobble Dash — synthesized sound, WebAudio only, no audio files. Every
// effect is a short oscillator or noise burst built here, so the game ships
// with zero assets and never touches the network.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }
  /** Must be called from a user gesture at least once. */
  unlock() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.35;
        this.master.connect(this.ctx.destination);
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol || 0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  _noise(dur, vol, filterFreq) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq || 1200;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
  }
  flap() { this._noise(0.12, 0.35, 900); this._tone(320, 0.1, 'triangle', 0.2, 180); }
  jump() { this._tone(300, 0.14, 'square', 0.16, 520); }
  gobble() {
    // Three quick low "gob-gob-gob" notes.
    [0, 0.09, 0.18].forEach((d, i) => {
      setTimeout(() => this._tone(i === 2 ? 150 : 190, 0.09, 'sawtooth', 0.22, 110), d * 1000);
    });
  }
  corn() { this._tone(880, 0.08, 'sine', 0.4); setTimeout(() => this._tone(1320, 0.12, 'sine', 0.4), 70); }
  hit() { this._noise(0.2, 0.5, 500); this._tone(180, 0.25, 'sawtooth', 0.4, 60); }
  knife() { this._tone(1800, 0.16, 'sine', 0.16, 500); }
  alarm() { this._tone(660, 0.12, 'square', 0.14, 660); setTimeout(() => this._tone(520, 0.12, 'square', 0.14, 520), 140); }
  hide() { this._tone(420, 0.18, 'triangle', 0.25, 260); }
  caught() {
    [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this._tone(f, 0.28, 'sawtooth', 0.3), i * 170));
  }
  escape() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => this._tone(f, 0.22, 'triangle', 0.35), i * 110));
  }
  zone() { this._tone(523, 0.12, 'triangle', 0.3); setTimeout(() => this._tone(784, 0.2, 'triangle', 0.3), 120); }
  click() { this._tone(700, 0.05, 'square', 0.2); }
}
