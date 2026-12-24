import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'badge'
  | 'stamp'
  | 'success'
  | 'error'
  | 'peer'
  | 'alert'
  | 'clear'
  | 'slide';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_newsroom.mp3',
  badge: 'assets/audio/sfx_badge.wav',
  stamp: 'assets/audio/sfx_stamp.wav',
  success: 'assets/audio/sfx_success.wav',
  error: 'assets/audio/sfx_error.wav',
  peer: 'assets/audio/sfx_peer.wav',
  alert: 'assets/audio/sfx_alert.wav',
  clear: 'assets/audio/sfx_clear.wav',
  slide: 'assets/audio/sfx_slide.wav',
};

export class DeskAudio {
  private manager: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: 'logic_desk_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.manager
        .load(TRACKS)
        .then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
          }
        })
        .catch(() => {
          // Graceful fallback if audio decode fails in headless browser
        });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
  }

  public play(key: SfxKey, opts?: { volume?: number; jitter?: number }): void {
    if (!this.loaded) return;
    this.manager.playSfx(key, {
      volume: opts?.volume ?? 0.75,
      jitter: opts?.jitter ?? 0.04,
    });
  }

  public toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
