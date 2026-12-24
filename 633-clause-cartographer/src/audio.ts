import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'clause_cartographer_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public async preload(): Promise<void> {
    try {
      const res = await this.audio.load({
        bgm: 'assets/audio/bgm_drafting.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    const next = this.audio.toggleMute();
    if (!next && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
    return next;
  }

  private withSfxContext(fn: (ctx: AudioContext, dest: GainNode, now: number) => void): void {
    if (this.audio.isMuted()) return;
    this.audio.unlock();
    const ctx = this.audio.context;
    const dest = this.audio.sfxGain;
    if (!ctx || !dest) return;
    fn(ctx, dest, ctx.currentTime);
  }

  public playClick(): void {
    this.withSfxContext((ctx, dest, now) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);

      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.055);
    });
  }

  public playDetach(): void {
    this.withSfxContext((ctx, dest, now) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.06);

      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.08);
    });
  }

  public playSnap(): void {
    this.withSfxContext((ctx, dest, now) => {
      const notes = [523.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        const t = now + idx * 0.032;
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.16 / (idx * 0.4 + 1), t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    });
  }

  public playError(): void {
    this.withSfxContext((ctx, dest, now) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.16);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);

      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.19);
    });
  }

  public playRepair(): void {
    this.withSfxContext((ctx, dest, now) => {
      const freqs = [440, 554.37, 659.25, 880];
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t = now + i * 0.045;
        osc.frequency.setValueAtTime(f, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    });
  }

  public playStamp(): void {
    this.withSfxContext((ctx, dest, now) => {
      // Low physical stamp thud
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(150, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.16);

      subGain.gain.setValueAtTime(0.42, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      sub.connect(subGain);
      subGain.connect(dest);
      sub.start(now);
      sub.stop(now + 0.24);

      // Paper slap noise burst
      const bufferSize = Math.floor(ctx.sampleRate * 0.07);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.22, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(dest);
      noise.start(now);

      // Luminous seal shimmer chord
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + 0.06 + i * 0.025;
        osc.frequency.setValueAtTime(f, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.1, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    });
  }

  public playVictory(): void {
    this.withSfxContext((ctx, dest, now) => {
      const arp = [392.0, 493.88, 587.33, 783.99, 987.77];
      arp.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + idx * 0.075;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 0.68);
      });
    });
  }
}
