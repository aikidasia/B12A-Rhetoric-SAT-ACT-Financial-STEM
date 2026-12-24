import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class TerminalAudio {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.72,
      muteStorageKey: 'claim_vault_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async unlockAndStart(): Promise<void> {
    this.audio.unlock();
    if (!this.bgmLoaded) {
      this.bgmLoaded = true;
      await this.audio.load({ bgm: 'assets/audio/bgm_terminal.mp3' });
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmStarted) {
      void this.unlockAndStart();
    }
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getBus(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    this.audio.unlock();
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || ctx.state === 'closed') return null;
    return { ctx, out };
  }

  playClick(): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playPin(): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    // Crisp two-tone electronic pin lock
    const notes = [880, 1320];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  playPinReject(): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.linearRampToValueAtTime(195, now + 0.11);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playShred(): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;
    const duration = 0.24;

    // Band-passed white noise burst for crisp paper shred
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      // Modulate slightly for tearing texture
      const env = Math.sin((i / sampleCount) * Math.PI);
      const rip = 0.65 + 0.35 * Math.sin(i * 0.045);
      data[i] = (Math.random() * 2 - 1) * env * rip;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(950, now + duration);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(now);
    noise.stop(now + duration + 0.02);

    // Subtle mechanical cutter hum
    const hum = ctx.createOscillator();
    const humGain = ctx.createGain();
    hum.type = 'sawtooth';
    hum.frequency.setValueAtTime(135, now);
    hum.frequency.exponentialRampToValueAtTime(95, now + duration);
    humGain.gain.setValueAtTime(0.07, now);
    humGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    hum.connect(humGain);
    humGain.connect(out);
    hum.start(now);
    hum.stop(now + duration + 0.02);
  }

  playVerify(): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    // Warm emerald verification triad + sparkle octave
    const freqs = [523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 3 ? 'sine' : 'triangle';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(idx === 3 ? 0.18 : 0.22, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  playLockdown(): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    // Stern dual-pulse terminal lockdown buzz
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.16;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(155 - i * 22, t);
      osc.frequency.linearRampToValueAtTime(118 - i * 18, t + 0.13);
      filter.type = 'lowpass';
      filter.frequency.value = 540;
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.15);
    }
  }

  playTick(urgent: boolean): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(urgent ? 1120 : 840, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.025);
    gain.gain.setValueAtTime(urgent ? 0.14 : 0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.04);
  }
}
