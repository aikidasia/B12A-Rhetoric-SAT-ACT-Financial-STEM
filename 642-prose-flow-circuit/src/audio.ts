import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class LabAudio {
  private mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.72,
      muteStorageKey: 'prose_flow_circuit_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public async preload(): Promise<void> {
    const res = await this.mgr.load({
      bgm: 'assets/audio/bgm_lab.mp3',
    });
    this.bgmLoaded = res.loaded.includes('bgm');
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted && !this.mgr.isMuted()) {
      this.startBgmIfReady();
    }
  }

  private startBgmIfReady(): void {
    if (this.bgmStarted) return;
    if (this.bgmLoaded) {
      this.mgr.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 600 });
      this.bgmStarted = true;
    } else {
      this.mgr.playBgm('assets/audio/bgm_lab.mp3', { loop: true, volume: 0.24, fadeMs: 600 });
      this.bgmStarted = true;
    }
  }

  public toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    if (!muted) {
      this.mgr.unlock();
      this.startBgmIfReady();
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (this.mgr.isMuted()) return null;
    if (!this.mgr.context || !this.mgr.sfxGain) {
      this.mgr.unlock();
    }
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return { ctx, out };
  }

  /** Soft mechanical relay click when flipping clause order */
  public playFlip(): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.055);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /** Crisp metallic typewriter bell chime when a Known -> New bridge locks */
  public playBridgeLock(stepIndex: number): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    // Subtle ascending bell pitch as links progress 1 -> 6
    const semitoneOffsets = [0, 2, 4, 5, 7, 9];
    const semi = semitoneOffsets[Math.max(0, Math.min(semitoneOffsets.length - 1, stepIndex))];
    const baseFreq = 1280 * Math.pow(2, semi / 12);

    // Metallic bell partials
    const partials = [
      { mult: 1.0, amp: 0.24, decay: 0.62 },
      { mult: 2.756, amp: 0.11, decay: 0.34 },
      { mult: 5.404, amp: 0.05, decay: 0.16 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * p.mult, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.amp, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + p.decay + 0.02);
    }
  }

  /** Low electrical buzz/hum when flow stalls in red light */
  public playStall(): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    filter.connect(gain);
    gain.connect(out);

    for (const freq of [108, 113]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + 0.26);
    }
  }

  /** Static glitch stutter sound for unstable academic terms */
  public playGlitch(): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      // Choppy gated static
      const gate = Math.floor(i / 650) % 2 === 0 ? 1 : 0.2;
      data[i] = (Math.random() * 2 - 1) * gate;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(1900, now);
    band.Q.setValueAtTime(2.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(band);
    band.connect(gain);
    gain.connect(out);
    noise.start(now);
  }

  /** Upward confirmation chime when stabilizing an unstable term */
  public playStabilize(): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const freqs = [660, 990];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.065;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  /** Celebratory thermal printer feed + radiant harmonic chord for the certificate */
  public playCertificatePrint(): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    // 4 crisp paper-feed ticks
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(880 + i * 80, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.045);
    }

    // Radiant Cmaj9 arpeggio chord
    const chord = [523.25, 659.25, 783.99, 987.77, 1174.66];
    chord.forEach((freq, idx) => {
      const t = now + 0.28 + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.98);
    });
  }

  public dispose(): void {
    this.mgr.dispose();
  }
}
