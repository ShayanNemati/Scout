/**
 * Procedural Web Audio API sound engine for warm, subtle wooden tabletop SFX
 * and an optional gentle ambient acoustic music loop. No external audio files needed.
 */
class TabletopSoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private sfxVolume = 0.65;
  private musicEnabled = false;
  private musicVolume = 0.25;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        /* autoplay policy */
      });
    }
    return this.ctx;
  }

  configure(opts: {
    sfxEnabled: boolean;
    sfxVolume: number;
    musicEnabled: boolean;
    musicVolume: number;
  }) {
    this.sfxEnabled = opts.sfxEnabled;
    this.sfxVolume = Math.max(0, Math.min(1, opts.sfxVolume));
    this.musicVolume = Math.max(0, Math.min(1, opts.musicVolume));

    const prevMusic = this.musicEnabled;
    this.musicEnabled = opts.musicEnabled;

    if (this.musicEnabled && !prevMusic) {
      this.startMusicLoop();
    } else if (!this.musicEnabled && prevMusic) {
      this.stopMusicLoop();
    }
  }

  unlock() {
    this.ensureContext();
    if (this.musicEnabled && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  private playFilteredNoise(
    duration: number,
    filterFreq: number,
    q: number,
    gainLevel: number,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxEnabled || this.sfxVolume <= 0) return;

    const now = ctx.currentTime + delay;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    const vol = gainLevel * this.sfxVolume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.02);
  }

  private playTone(
    freq: number,
    duration: number,
    gainLevel: number,
    type: OscillatorType = 'triangle',
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxEnabled || this.sfxVolume <= 0) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    const gain = ctx.createGain();
    const vol = gainLevel * this.sfxVolume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playSelect() {
    this.playFilteredNoise(0.045, 2200, 1.8, 0.14);
    this.playTone(520, 0.05, 0.05, 'sine', 0, 620);
  }

  playDeselect() {
    this.playFilteredNoise(0.04, 1500, 1.6, 0.1);
    this.playTone(420, 0.045, 0.04, 'sine', 0, 340);
  }

  playDeal(count = 1) {
    const taps = Math.min(count, 6);
    for (let i = 0; i < taps; i++) {
      this.playFilteredNoise(0.06, 1750 + i * 110, 1.3, 0.12, i * 0.055);
    }
  }

  playFlip() {
    this.playFilteredNoise(0.11, 1400, 0.9, 0.16);
    this.playTone(280, 0.08, 0.045, 'triangle', 0.01, 410);
  }

  playShow(comboSize = 1) {
    // Crisp layered card snap on walnut wood + subtle ascending wooden resonance
    const baseFreq = 260 + Math.min(comboSize, 5) * 42;
    this.playFilteredNoise(0.09, 1300, 1.0, 0.24);
    this.playTone(130, 0.11, 0.14, 'sine', 0, 75);
    this.playTone(baseFreq, 0.14, 0.08, 'triangle', 0.02);
    if (comboSize >= 2) {
      this.playTone(baseFreq * 1.25, 0.16, 0.075, 'triangle', 0.06);
    }
    if (comboSize >= 3) {
      this.playTone(baseFreq * 1.5, 0.2, 0.08, 'triangle', 0.11);
    }
  }

  playScout() {
    // Card slide + tactile wooden chip clink
    this.playFilteredNoise(0.09, 2000, 1.4, 0.16);
    this.playTone(760, 0.09, 0.08, 'sine', 0.055, 720);
    this.playTone(1140, 0.12, 0.06, 'triangle', 0.085, 1080);
  }

  playScoutAndShowTrigger() {
    this.playTone(392, 0.14, 0.09, 'triangle', 0);
    this.playTone(523.25, 0.18, 0.1, 'triangle', 0.08);
    this.playTone(659.25, 0.22, 0.09, 'triangle', 0.16);
  }

  playInvalid() {
    this.playTone(165, 0.12, 0.1, 'triangle', 0, 125);
    this.playFilteredNoise(0.06, 650, 1.5, 0.1);
  }

  playTurnChange() {
    this.playTone(440, 0.16, 0.055, 'sine', 0);
    this.playTone(554.37, 0.22, 0.05, 'sine', 0.075);
  }

  playRoundEnd() {
    const notes = [293.66, 369.99, 440, 587.33]; // D major warm acoustic chord
    notes.forEach((n, idx) => {
      this.playTone(n, 0.55, 0.075, 'triangle', idx * 0.075);
    });
  }

  playVictory() {
    const notes = [392, 493.88, 587.33, 783.99, 659.25, 783.99, 987.77];
    const times = [0, 0.09, 0.18, 0.28, 0.42, 0.52, 0.64];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.9 : 0.28, 0.085, 'triangle', times[idx]);
    });
  }

  private playMusicNote(freq: number, duration: number) {
    const ctx = this.ctx;
    if (!ctx || !this.musicEnabled || this.musicVolume <= 0 || ctx.state !== 'running') {
      return;
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const gain = ctx.createGain();
    const peak = 0.05 * this.musicVolume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.012 * this.musicVolume, now);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.6);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  private startMusicLoop() {
    this.stopMusicLoop();
    // Warm cozy F-major pentatonic parlor arpeggio
    const melody = [
      174.61, 220.0, 261.63, 329.63, 293.66, 261.63, 220.0, 196.0,
      146.83, 220.0, 261.63, 349.23, 329.63, 261.63, 220.0, 261.63,
    ];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const note = melody[this.musicStep % melody.length];
      this.playMusicNote(note, 1.4);
      if (this.musicStep % 4 === 0) {
        this.playMusicNote(note * 0.5, 2.2);
      }
      this.musicStep++;
    }, 920);
  }

  stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new TabletopSoundEngine();
