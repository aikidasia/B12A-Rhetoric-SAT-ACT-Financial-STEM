import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'click'
  | 'chime'
  | 'ripple'
  | 'static'
  | 'sweep'
  | 'lens'
  | 'error'
  | 'ovation';

export class StudioAudio {
  private audio: AudioManager;
  private loaded = false;
  private unlocked = false;
  private bgmStarted = false;

  constructor(initialMuted = false) {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.72,
      muted: initialMuted,
      muteStorageKey: 'cadence_wave_lab_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/studio_bgm.mp3',
        click: 'assets/audio/sfx_click.wav',
        chime: 'assets/audio/sfx_chime.wav',
        ripple: 'assets/audio/sfx_ripple.wav',
        static: 'assets/audio/sfx_static.wav',
        sweep: 'assets/audio/sfx_sweep.wav',
        lens: 'assets/audio/sfx_lens.wav',
        error: 'assets/audio/sfx_error.wav',
        ovation: 'assets/audio/sfx_ovation.wav',
      });
    } catch {
      // Audio decode can defer until user gesture on strict browsers
    }
  }

  public unlockAndStartBgm(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      this.audio.unlock();
      void this.preload().then(() => {
        this.startBgmIfReady();
      });
    } else {
      this.startBgmIfReady();
    }
  }

  private startBgmIfReady(): void {
    if (this.bgmStarted) return;
    this.bgmStarted = true;
    try {
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 650 });
    } catch {
      this.bgmStarted = false;
    }
  }

  public playSfx(name: SfxName, rate = 1.0): void {
    if (!this.unlocked) return;
    try {
      this.audio.playSfx(name, { rate, jitter: 0.03 });
    } catch {
      // Ignore audio errors
    }
  }

  public toggleMute(): boolean {
    const next = this.audio.toggleMute();
    return next;
  }

  public setMuted(muted: boolean): void {
    this.audio.setMuted(muted);
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
