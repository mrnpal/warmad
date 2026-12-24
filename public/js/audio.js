/**
 * Efek suara prosedural Web Audio API (tanpa file mp3 eksternal).
 */

class WarungAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, startOffset, duration, type = 'sine', gainVal = 0.08, endFreq = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCashRegister() {
    this.tone(987, 0, 0.09, 'triangle', 0.07);
    this.tone(1318, 0.06, 0.22, 'triangle', 0.08);
    this.tone(1975, 0.11, 0.18, 'sine', 0.04);
  }

  playOrderPop() {
    this.tone(520, 0, 0.08, 'sine', 0.05, 760);
  }

  playLike() {
    this.tone(660 + Math.random() * 140, 0, 0.06, 'sine', 0.025, 880);
  }

  playFollow() {
    this.tone(523, 0, 0.12, 'triangle', 0.07);
    this.tone(659, 0.1, 0.12, 'triangle', 0.07);
    this.tone(784, 0.2, 0.18, 'triangle', 0.08);
    this.tone(1046, 0.32, 0.3, 'sine', 0.06);
  }

  playHorn() {
    // Klakson motor "tin-tin!"
    this.tone(440, 0, 0.09, 'sawtooth', 0.04);
    this.tone(554, 0, 0.09, 'sawtooth', 0.03);
    this.tone(440, 0.15, 0.13, 'sawtooth', 0.045);
    this.tone(554, 0.15, 0.13, 'sawtooth', 0.035);
  }

  playGift(tier = 'small') {
    if (tier === 'small') {
      this.playCashRegister();
      return;
    }
    if (tier === 'medium') {
      this.playHorn();
      this.tone(784, 0.28, 0.15, 'triangle', 0.07);
      this.tone(1046, 0.4, 0.28, 'triangle', 0.08);
      return;
    }
    // Large or Mega fanfare
    const notes = [523, 659, 784, 1046, 1318];
    notes.forEach((n, idx) => {
      this.tone(n, idx * 0.09, 0.28, 'triangle', 0.08);
    });
    if (tier === 'mega') {
      this.tone(1568, 0.45, 0.45, 'sine', 0.08);
      this.tone(2093, 0.62, 0.55, 'sine', 0.07);
      this.tone(120, 0.35, 0.4, 'sawtooth', 0.05, 38);
    }
  }

  playLevelUp() {
    const chord = [440, 554, 659, 880, 1108, 1318];
    chord.forEach((f, i) => {
      this.tone(f, i * 0.08, 0.35, 'triangle', 0.08);
    });
  }

  playRush() {
    this.tone(587, 0, 0.12, 'square', 0.04, 880);
    this.tone(880, 0.14, 0.18, 'square', 0.045, 1174);
  }
}

window.WarungAudio = WarungAudio;
