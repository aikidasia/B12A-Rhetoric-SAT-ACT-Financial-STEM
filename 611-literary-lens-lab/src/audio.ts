import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class LabAudio {
  private readonly manager: AudioManager;
  private unlocked = false;
  private loaded = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.65,
      muteStorageKey: 'literary_lens_lab_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      ambience: 'assets/audio/lab_ambience.mp3',
    });
  }

  public unlockAndStartAmbience(): void {
    this.manager.unlock();
    if (!this.unlocked) {
      this.unlocked = true;
      void this.init().then(() => {
        this.manager.playBgm('ambience', { loop: true, volume: 0.42, fadeMs: 900 });
      });
    }
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  /** Mechanical brass turret detent click + optical glass sweep */
  public playLensClick(lensIndex: number): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;

    // 1. Crisp mechanical brass click (short filtered noise burst)
    const bufferSize = Math.floor(ctx.sampleRate * 0.045);
    const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650 + lensIndex * 240, now);
    bp.Q.setValueAtTime(3.2, now);

    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.32, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    noise.connect(bp);
    bp.connect(clickGain);
    clickGain.connect(bus);
    noise.start(now);

    // 2. Subtle optical resonance tone
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    const freqs = [293.66, 349.23, 392.0]; // D4, F4, G4
    const baseFreq = freqs[lensIndex % freqs.length];
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq * 0.92, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.09);

    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(oscGain);
    oscGain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  /** Warm golden optic chime on matching evidence highlight */
  public playEvidenceMatch(matchCount: number): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0]; // C5 D5 E5 G5 A5
    const freq = pentatonic[Math.min(matchCount, pentatonic.length - 1)];

    // Fundamental + soft fifth shimmer
    const ratios = [1, 1.5];
    ratios.forEach((ratio, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * ratio, now);

      const peak = idx === 0 ? 0.18 : 0.06;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);

      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.5);
    });
  }

  /** Subtle muted buzz on lens mismatch or neutral distractor */
  public playEvidenceMismatch(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(148, now);
    osc1.frequency.linearRampToValueAtTime(124, now + 0.14);
    osc2.frequency.setValueAtTime(155, now);
    osc2.frequency.linearRampToValueAtTime(131, now + 0.14);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(gain);
    gain.connect(bus);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.18);
    osc2.stop(now + 0.18);
  }

  /** Resonant chord on locking in a thesis */
  public playThesisLock(isCoherent: boolean): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const notes = isCoherent
      ? [261.63, 329.63, 392.0, 493.88, 587.33] // Cmaj9
      : [261.63, 293.66, 369.99, 440.0]; // Unresolved suspended tension

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      const start = now + i * 0.045;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(isCoherent ? 0.1 : 0.075, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + (isCoherent ? 1.15 : 0.65));

      osc.connect(gain);
      gain.connect(bus);
      osc.start(start);
      osc.stop(start + (isCoherent ? 1.2 : 0.7));
    });
  }

  public playUiTick(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.035);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.045);
  }
}
