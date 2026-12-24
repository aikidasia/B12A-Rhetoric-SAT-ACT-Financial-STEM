import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS = {
  bgm: 'assets/audio/chamber_bgm.mp3',
  gavel: 'assets/audio/sfx_gavel.wav',
  card: 'assets/audio/sfx_card.wav',
  shiftUp: 'assets/audio/sfx_shift_up.wav',
  shiftDown: 'assets/audio/sfx_shift_down.wav',
  newsFlash: 'assets/audio/sfx_news_flash.wav',
  victory: 'assets/audio/sfx_victory.wav',
} as const;

export class ChamberAudio {
  private readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.78,
      muteStorageKey: 'concession_table_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async initAndUnlock(): Promise<void> {
    this.manager.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.manager.load(TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playCard(): void {
    this.manager.playSfx('card', { volume: 0.65, rate: 0.96, jitter: 0.08 });
  }

  playGavel(): void {
    this.manager.playSfx('gavel', { volume: 0.95, rate: 1.0, jitter: 0.03 });
  }

  playShiftUp(): void {
    this.manager.playSfx('shiftUp', { volume: 0.72 });
  }

  playShiftDown(): void {
    this.manager.playSfx('shiftDown', { volume: 0.75 });
  }

  playNewsFlash(): void {
    this.manager.playSfx('newsFlash', { volume: 0.75 });
  }

  playVictory(): void {
    this.manager.playSfx('victory', { volume: 0.8 });
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
