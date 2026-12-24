import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'paper'
  | 'typewriter'
  | 'error'
  | 'alert'
  | 'bot'
  | 'publish';

const AUDIO_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_newsroom.mp3',
  paper: 'assets/audio/sfx_paper.wav',
  typewriter: 'assets/audio/sfx_typewriter.wav',
  error: 'assets/audio/sfx_error.wav',
  alert: 'assets/audio/sfx_alert.wav',
  bot: 'assets/audio/sfx_bot.wav',
  publish: 'assets/audio/sfx_publish.wav',
};

export class NewsroomAudio {
  private manager: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.72,
      muteStorageKey: 'data_spin_detector_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.manager
        .load(AUDIO_TRACKS)
        .then(() => {
          this.loaded = true;
          if (!this.bgmStarted && !this.manager.isMuted()) {
            this.bgmStarted = true;
            this.manager.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 600 });
          }
        })
        .catch(() => {
          // Ignore audio load failure in headless environments
        });
    } else if (this.loaded && !this.bgmStarted && !this.manager.isMuted()) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 400 });
    }
  }

  public play(name: SfxName, rate = 1.0): void {
    if (this.manager.isMuted()) return;
    if (!this.loaded) {
      this.unlockAndStartBgm();
      return;
    }
    this.manager.playSfx(name, {
      volume: name === 'alert' ? 0.85 : 0.72,
      rate,
      jitter: name === 'typewriter' ? 0.06 : 0.03,
    });
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    const muted = this.manager.toggleMute();
    if (!muted && this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 300 });
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
