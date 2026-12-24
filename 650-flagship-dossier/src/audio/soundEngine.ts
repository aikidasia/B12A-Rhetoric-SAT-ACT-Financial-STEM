import { createAudio } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio = createAudio({
    bgmVolume: 0.28,
    sfxVolume: 0.55,
    muteStorageKey: 'flagship_dossier_muted',
    defaultSfxMinGapMs: 45,
  });

  private bgmLoaded = false;
  private unlocked = false;

  async initAndStartBgm(): Promise<void> {
    if (!this.unlocked) {
      await this.audio.unlock();
      this.unlocked = true;
    }
    if (!this.bgmLoaded) {
      try {
        const res = await this.audio.load({
          newsroom_bgm: 'assets/audio/newsroom_bgm.mp3',
        });
        this.bgmLoaded = res.loaded.includes('newsroom_bgm');
      } catch {
        this.bgmLoaded = false;
      }
    }
    if (this.bgmLoaded) {
      this.audio.playBgm('newsroom_bgm', { loop: true, volume: 0.32, fadeMs: 700 });
    }
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  playPaperRustle(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    const dur = 0.14;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.45;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(2900, now + dur);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(now);
    src.stop(now + dur);
  }

  playClick(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.045);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playVerifyChime(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    // Subtle brass ink-stamp thump
    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(145, now);
    thump.frequency.exponentialRampToValueAtTime(58, now + 0.09);
    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.28, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    thump.connect(thumpGain);
    thumpGain.connect(out);
    thump.start(now);
    thump.stop(now + 0.11);

    // Warm two-note verification chime
    const freqs = [523.25, 659.25, 783.99];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const t0 = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t0);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.16, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.34);
      osc.connect(g);
      g.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.36);
    });
  }

  playErrorBuzz(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    [0, 0.09].forEach((offset) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(155, now + offset);
      osc.frequency.linearRampToValueAtTime(125, now + offset + 0.075);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);

      osc.connect(filter);
      filter.connect(g);
      g.connect(out);
      osc.start(now + offset);
      osc.stop(now + offset + 0.085);
    });
  }

  playPublishFanfare(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const chord = [392.0, 493.88, 587.33, 783.99, 987.77];
    chord.forEach((freq, i) => {
      const t = now + i * 0.07;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);

      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }

  dispose(): void {
    this.audio.dispose();
  }
}
