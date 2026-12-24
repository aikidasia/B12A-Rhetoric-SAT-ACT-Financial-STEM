import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'check'
  | 'paper'
  | 'stamp'
  | 'highlight'
  | 'breaking'
  | 'success'
  | 'strike';

export class NewsroomAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.72,
      muteStorageKey: 'science_fact_audit_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_newsroom.mp3',
      check: 'assets/audio/sfx_check.wav',
      paper: 'assets/audio/sfx_paper.wav',
      stamp: 'assets/audio/sfx_stamp.wav',
      highlight: 'assets/audio/sfx_highlight.wav',
      breaking: 'assets/audio/sfx_breaking.wav',
      success: 'assets/audio/sfx_success.wav',
      strike: 'assets/audio/sfx_strike.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.26, fadeMs: 600 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.manager.playSfx(key, opts);
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  dispose(): void {
    this.manager.dispose();
  }
}
