import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'dial_click'
  | 'dial_lock'
  | 'card_flip'
  | 'audience_shift'
  | 'ovation'
  | 'heckle'
  | 'news_flash'
  | 'blueprint_unlock';

class WarRoomAudio {
  private audio: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'rtc_muted_v1',
      defaultSfxMinGapMs: 45,
    });
  }

  public async unlockAndStart(): Promise<void> {
    try {
      await this.audio.unlock();
      await this.ensureLoaded();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm_warroom', { loop: true, volume: 0.28, fadeMs: 600 });
      }
    } catch {
      // Ignore audio errors in restricted headless contexts
    }
  }

  private async ensureLoaded(): Promise<void> {
    if (this.loaded) return;
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio
        .load({
          bgm_warroom: 'assets/audio/bgm_warroom.mp3',
          dial_click: 'assets/audio/dial_click.wav',
          dial_lock: 'assets/audio/dial_lock.wav',
          card_flip: 'assets/audio/card_flip.wav',
          audience_shift: 'assets/audio/audience_shift.wav',
          ovation: 'assets/audio/ovation.wav',
          heckle: 'assets/audio/heckle.wav',
          news_flash: 'assets/audio/news_flash.wav',
          blueprint_unlock: 'assets/audio/blueprint_unlock.wav',
        })
        .then(() => {
          this.loaded = true;
        })
        .catch(() => {
          this.loaded = true;
        });
    }
    await this.loadingPromise;
  }

  public playSfx(name: SfxName, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    if (!this.loaded) {
      void this.unlockAndStart();
      return;
    }
    try {
      this.audio.playSfx(name, opts);
    } catch {
      // Safe fallback
    }
  }

  public toggleMute(): boolean {
    const next = this.audio.toggleMute();
    return next;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}

export const warRoomAudio = new WarRoomAudio();
