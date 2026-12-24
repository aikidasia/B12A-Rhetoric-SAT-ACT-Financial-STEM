import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'paper_rustle'
  | 'stamp_correct'
  | 'error_mark'
  | 'paper_crumple'
  | 'coffee_boost'
  | 'round_complete'
  | 'ui_click';

export class EditorialAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'proverb_prose_muted',
      defaultSfxMinGapMs: 55
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm_editorial: 'assets/audio/bgm_editorial.mp3',
      paper_rustle: 'assets/audio/paper_rustle.wav',
      stamp_correct: 'assets/audio/stamp_correct.wav',
      error_mark: 'assets/audio/error_mark.wav',
      paper_crumple: 'assets/audio/paper_crumple.wav',
      coffee_boost: 'assets/audio/coffee_boost.wav',
      round_complete: 'assets/audio/round_complete.wav',
      ui_click: 'assets/audio/ui_click.wav'
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm_editorial', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playSfx(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.manager.playSfx(key, opts);
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
