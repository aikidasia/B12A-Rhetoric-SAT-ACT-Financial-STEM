import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'flip'
  | 'chime'
  | 'ink'
  | 'resonance'
  | 'stamp'
  | 'error'
  | 'complete';

export class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.72,
      muteStorageKey: 'twin-mirror-verse-lab-muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/gallery_ambient.mp3',
        flip: 'assets/audio/sfx_flip.wav',
        chime: 'assets/audio/sfx_chime.wav',
        ink: 'assets/audio/sfx_ink.wav',
        resonance: 'assets/audio/sfx_resonance.wav',
        stamp: 'assets/audio/sfx_stamp.wav',
        error: 'assets/audio/sfx_error.wav',
        complete: 'assets/audio/sfx_complete.wav',
      });
    } catch {
      // Audio loading failures should never block gameplay
    }
  }

  public unlockAndStartBgm(): void {
    void this.audio.unlock().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
      }
    });
  }

  public play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.audio.playSfx(key, {
      volume: opts?.volume ?? 0.75,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.03,
    });
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
