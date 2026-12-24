import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'hover'
  | 'select'
  | 'wheel'
  | 'lockSuccess'
  | 'lockError'
  | 'complete';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/ambient_editorial.mp3',
  hover: 'assets/audio/sfx_hover.wav',
  select: 'assets/audio/sfx_select.wav',
  wheel: 'assets/audio/sfx_wheel.wav',
  lockSuccess: 'assets/audio/sfx_lock_success.wav',
  lockError: 'assets/audio/sfx_lock_error.wav',
  complete: 'assets/audio/sfx_complete.wav',
};

export class RadarAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'diction_radar_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load(TRACKS);
    } catch {
      // Non-fatal if audio fails in headless environment
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.manager.playSfx(key, opts);
  }

  toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  dispose(): void {
    this.manager.dispose();
  }
}
