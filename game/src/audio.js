// All sound is synthesised with WebAudio: no audio files, nothing to load.

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.context === null && typeof window !== "undefined" && window.AudioContext) {
      this.context = new window.AudioContext();
    }
    if (this.context && this.context.state === "suspended") this.context.resume();
    return this.context;
  }

  tone(freqFrom, freqTo, seconds, type, volume) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + seconds);
  }

  playJump() { this.tone(320, 720, 0.16, "square", 0.08); }
  playDuck() { this.tone(420, 180, 0.12, "triangle", 0.07); }
  playCorn() { this.tone(880, 1320, 0.12, "sine", 0.12); }
  playHit() { this.tone(180, 60, 0.28, "sawtooth", 0.14); }
  playClick() { this.tone(660, 660, 0.06, "square", 0.06); }

  playWin() {
    this.tone(523, 523, 0.14, "triangle", 0.12);
    setTimeout(() => this.tone(659, 659, 0.14, "triangle", 0.12), 130);
    setTimeout(() => this.tone(784, 1046, 0.3, "triangle", 0.12), 270);
  }

  playLose() {
    this.tone(392, 392, 0.18, "triangle", 0.12);
    setTimeout(() => this.tone(330, 330, 0.18, "triangle", 0.12), 170);
    setTimeout(() => this.tone(262, 196, 0.36, "triangle", 0.12), 350);
  }
}
