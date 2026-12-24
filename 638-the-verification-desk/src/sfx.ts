import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class NewsroomAudio {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.65,
      muteStorageKey: 'verification_desk_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async preload(): Promise<void> {
    const res = await this.audio.load({
      bgm: 'assets/audio/newsroom_bgm.mp3',
    });
    this.bgmLoaded = res.loaded.includes('bgm');
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.audio.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 600 });
      this.bgmStarted = true;
    }
  }

  public toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    if (!this.audio.context || !this.audio.sfxGain) {
      this.audio.unlock();
    }
    if (!this.audio.context || !this.audio.sfxGain) return null;
    return { ctx: this.audio.context, out: this.audio.sfxGain };
  }

  /** Crisp rubber stamp heavy thud */
  public playStamp(kind: 'publish' | 'hold' | 'kill'): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    // Low woody desk thump
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const startFreq = kind === 'publish' ? 150 : kind === 'hold' ? 130 : 110;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.17);

    // Crisp rubber impact transient (filtered noise burst)
    const bufferSize = Math.floor(ctx.sampleRate * 0.06);
    const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = kind === 'kill' ? 650 : 1100;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.45, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(out);
    noise.start(now);
  }

  /** Paper rustle / dossier slide */
  public playPaper(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env * 0.35;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2200, now);
    hp.frequency.exponentialRampToValueAtTime(3400, now + 0.14);
    hp.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    src.connect(hp);
    hp.connect(g);
    g.connect(out);
    src.start(now);
  }

  /** Red-pen editorial fix scratch + crisp tick */
  public playEditFix(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  /** Typewriter / teletype click */
  public playClick(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.025);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  /** Positive verification chime (two-tone broadcast ding) */
  public playChime(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    [659.25, 987.77].forEach((freq, idx) => {
      const t = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  /** Alert / retraction / failed corroboration buzz */
  public playAlert(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    [220, 185].forEach((freq, idx) => {
      const t = now + idx * 0.11;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      g.gain.setValueAtTime(0.2, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(lp);
      lp.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  }

  /** Short broadcast tape-playback cue for Audio Evidence clip */
  public playTapeCue(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    // Tape click + short filtered cadence tones
    const freqs = [310, 390, 340, 420, 360];
    freqs.forEach((f, i) => {
      const t = now + i * 0.085;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.08);
    });
  }

  /** End-of-shift completion chord */
  public playShiftComplete(good: boolean): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    const notes = good ? [440, 554.37, 659.25, 880] : [330, 293.66, 246.94];
    notes.forEach((freq, i) => {
      const t = now + i * 0.1;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
