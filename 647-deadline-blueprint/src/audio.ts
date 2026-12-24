import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey = 'click' | 'snap' | 'token' | 'jam' | 'swap' | 'tick' | 'submit';

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmLoaded = false;
  private bgmPlaying = false;
  private fallbackPulseTimer: number | null = null;
  private fallbackStep = 0;

  constructor(initialMuted = false) {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muted: initialMuted,
      muteStorageKey: 'deadline_blueprint_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      const res = await this.audio.load({
        bgm: 'assets/audio/bgm_focus.mp3',
        click: 'assets/audio/sfx_click.wav',
        snap: 'assets/audio/sfx_snap.wav',
        token: 'assets/audio/sfx_token.wav',
        jam: 'assets/audio/sfx_jam.wav',
        swap: 'assets/audio/sfx_swap.wav',
        tick: 'assets/audio/sfx_tick.wav',
        submit: 'assets/audio/sfx_submit.wav',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmPlaying) {
      this.bgmPlaying = true;
      if (this.bgmLoaded) {
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      } else {
        this.startFallbackAmbient();
      }
    }
  }

  private startFallbackAmbient(): void {
    if (this.fallbackPulseTimer !== null) return;
    const notes = [146.83, 174.61, 220.0, 196.0]; // D3, F3, A3, G3
    this.fallbackPulseTimer = window.setInterval(() => {
      if (this.audio.isMuted() || !this.audio.context || !this.audio.bgmGain) return;
      if (this.audio.context.state !== 'running') return;
      const ctx = this.audio.context;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      osc.type = 'triangle';
      const freq = notes[this.fallbackStep % notes.length];
      this.fallbackStep++;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.audio.bgmGain);
      osc.start(now);
      osc.stop(now + 1.1);
    }, 1150);
  }

  play(key: SfxKey, volume = 0.85): void {
    this.audio.unlock();
    this.audio.playSfx(key, { volume, jitter: 0.03 });
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmPlaying) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  dispose(): void {
    if (this.fallbackPulseTimer !== null) {
      window.clearInterval(this.fallbackPulseTimer);
      this.fallbackPulseTimer = null;
    }
    this.audio.dispose();
  }
}
