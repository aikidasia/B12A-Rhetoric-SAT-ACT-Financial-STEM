import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class LabAudio {
  private manager: AudioManager;
  private bgmTimer: number | null = null;
  private bgmRunning = false;
  private stepIndex = 0;

  // Calm focused lo-fi/synth pulse progression (D minor 9 -> Bb maj7 -> G min9 -> A7sus4)
  private readonly chords: number[][] = [
    [146.83, 220.0, 261.63, 329.63], // Dm9
    [116.54, 174.61, 220.0, 293.66], // BbMaj7
    [98.0, 146.83, 174.61, 220.0],   // Gm9
    [110.0, 164.81, 196.0, 293.66],  // A7sus4
  ];

  private readonly arpNotes: number[] = [
    293.66, 329.63, 349.23, 440.0,
    349.23, 329.63, 293.66, 261.63,
  ];

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.55,
      muteStorageKey: 'lexicon_logic_lock_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public unlock(): void {
    this.manager.unlock();
    if (!this.bgmRunning) {
      this.startBgm();
    }
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public toggleMute(): boolean {
    const next = this.manager.toggleMute();
    if (!next && !this.bgmRunning) {
      this.unlock();
    }
    return next;
  }

  public startBgm(): void {
    if (this.bgmRunning) return;
    const ctx = this.manager.context;
    const bgmGain = this.manager.bgmGain;
    if (!ctx || !bgmGain) return;

    this.bgmRunning = true;
    const scheduleStep = () => {
      if (!this.bgmRunning || !this.manager.context || !this.manager.bgmGain) return;
      const c = this.manager.context;
      const dest = this.manager.bgmGain;
      if (c.state !== 'running' || this.manager.isMuted()) return;

      const now = c.currentTime;
      const beat = this.stepIndex % 16;
      const chordIdx = Math.floor((this.stepIndex % 64) / 16);
      const chord = this.chords[chordIdx];

      // Warm lo-fi pad chord on bar downbeat
      if (beat === 0) {
        chord.forEach((freq, i) => {
          const osc = c.createOscillator();
          const filter = c.createBiquadFilter();
          const env = c.createGain();

          osc.type = i === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, now);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(620, now);

          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(i === 0 ? 0.14 : 0.065, now + 0.35);
          env.gain.exponentialRampToValueAtTime(0.0008, now + 3.4);

          osc.connect(filter);
          filter.connect(env);
          env.connect(dest);

          osc.start(now);
          osc.stop(now + 3.5);
        });
      }

      // Soft muted pulse pluck on offbeats
      if (beat % 2 === 0) {
        const note = this.arpNotes[(this.stepIndex >> 1) % this.arpNotes.length];
        const osc = c.createOscillator();
        const filter = c.createBiquadFilter();
        const env = c.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note * 0.5, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, now);
        filter.frequency.exponentialRampToValueAtTime(280, now + 0.25);

        const peak = beat % 4 === 0 ? 0.055 : 0.032;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(peak, now + 0.015);
        env.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);

        osc.connect(filter);
        filter.connect(env);
        env.connect(dest);

        osc.start(now);
        osc.stop(now + 0.3);
      }

      // Subtle lo-fi brush tick on beats 4 & 12
      if (beat === 4 || beat === 12) {
        this.triggerSoftNoise(c, dest, now, 0.025, 1600, 0.045);
      }

      this.stepIndex++;
    };

    scheduleStep();
    this.bgmTimer = window.setInterval(scheduleStep, 230);
  }

  public stopBgm(): void {
    this.bgmRunning = false;
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private triggerSoftNoise(
    ctx: AudioContext,
    dest: AudioNode,
    now: number,
    gainPeak: number,
    freq: number,
    dur: number,
  ): void {
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.setValueAtTime(1.8, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(gainPeak, now);
    env.gain.exponentialRampToValueAtTime(0.0005, now + dur);

    noise.connect(filter);
    filter.connect(env);
    env.connect(dest);
    noise.start(now);
  }

  private withSfx(fn: (ctx: AudioContext, dest: GainNode, now: number) => void): void {
    if (this.manager.isMuted()) return;
    if (!this.manager.context) {
      this.manager.unlock();
    }
    const ctx = this.manager.context;
    const dest = this.manager.sfxGain;
    if (!ctx || !dest) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    fn(ctx, dest, ctx.currentTime);
  }

  public playClueLock(): void {
    this.withSfx((ctx, dest, now) => {
      // Crisp chime + logic-arrow energy zap
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.045);
        env.gain.setValueAtTime(0.0001, now + idx * 0.045);
        env.gain.linearRampToValueAtTime(0.18, now + idx * 0.045 + 0.015);
        env.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.045 + 0.28);
        osc.connect(env);
        env.connect(dest);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + 0.3);
      });

      // Subtle synth sweep for logic arrow
      const sweep = ctx.createOscillator();
      const sEnv = ctx.createGain();
      sweep.type = 'triangle';
      sweep.frequency.setValueAtTime(320, now + 0.06);
      sweep.frequency.exponentialRampToValueAtTime(1180, now + 0.24);
      sEnv.gain.setValueAtTime(0.0001, now + 0.06);
      sEnv.gain.linearRampToValueAtTime(0.09, now + 0.1);
      sEnv.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);
      sweep.connect(sEnv);
      sEnv.connect(dest);
      sweep.start(now + 0.06);
      sweep.stop(now + 0.28);
    });
  }

  public playDirectionLock(): void {
    this.withSfx((ctx, dest, now) => {
      [440, 659.25].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        env.gain.setValueAtTime(0.0001, now + i * 0.055);
        env.gain.linearRampToValueAtTime(0.17, now + i * 0.055 + 0.012);
        env.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.055 + 0.22);
        osc.connect(env);
        env.connect(dest);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.24);
      });
    });
  }

  public playTrapEliminate(): void {
    this.withSfx((ctx, dest, now) => {
      // Crisp mechanical slash + low confirmation tick
      this.triggerSoftNoise(ctx, dest, now, 0.14, 2400, 0.07);
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.11);
      env.gain.setValueAtTime(0.11, now);
      env.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
      osc.connect(env);
      env.connect(dest);
      osc.start(now);
      osc.stop(now + 0.13);
    });
  }

  public playPrecisionLock(): void {
    this.withSfx((ctx, dest, now) => {
      // Celebratory ascending emerald chord burst
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = idx === 3 ? 'triangle' : 'sine';
        const t = now + idx * 0.05;
        osc.frequency.setValueAtTime(freq, t);
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.19, t + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0008, t + 0.55);
        osc.connect(env);
        env.connect(dest);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    });
  }

  public playMagnifierPulse(): void {
    this.withSfx((ctx, dest, now) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.18);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.13, now + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
      osc.connect(env);
      env.connect(dest);
      osc.start(now);
      osc.stop(now + 0.3);
    });
  }

  public playErrorNudge(): void {
    this.withSfx((ctx, dest, now) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.linearRampToValueAtTime(155, now + 0.14);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(650, now);
      env.gain.setValueAtTime(0.13, now);
      env.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
      osc.connect(filter);
      filter.connect(env);
      env.connect(dest);
      osc.start(now);
      osc.stop(now + 0.18);
    });
  }

  public playClockTick(urgent: boolean): void {
    this.withSfx((ctx, dest, now) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(urgent ? 940 : 620, now);
      env.gain.setValueAtTime(urgent ? 0.09 : 0.04, now);
      env.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);
      osc.connect(env);
      env.connect(dest);
      osc.start(now);
      osc.stop(now + 0.05);
    });
  }

  public playTimeoutBuzz(): void {
    this.withSfx((ctx, dest, now) => {
      [180, 142].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sawtooth';
        const t = now + i * 0.14;
        osc.frequency.setValueAtTime(freq, t);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(520, t);
        env.gain.setValueAtTime(0.16, t);
        env.gain.exponentialRampToValueAtTime(0.0008, t + 0.22);
        osc.connect(filter);
        filter.connect(env);
        env.connect(dest);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    });
  }

  public dispose(): void {
    this.stopBgm();
    this.manager.dispose();
  }
}
