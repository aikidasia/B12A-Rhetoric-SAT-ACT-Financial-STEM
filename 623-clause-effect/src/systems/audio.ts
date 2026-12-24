import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'wire_start'
  | 'lock'
  | 'chip_snap'
  | 'error'
  | 'stamp'
  | 'theme_switch';

class LabAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muteStorageKey: 'clause_and_effect_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_legal_lab.mp3',
      click: 'assets/audio/click.wav',
      wire_start: 'assets/audio/wire_start.wav',
      lock: 'assets/audio/lock.wav',
      chip_snap: 'assets/audio/chip_snap.wav',
      error: 'assets/audio/error.wav',
      stamp: 'assets/audio/stamp.wav',
      theme_switch: 'assets/audio/theme_switch.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    }
  }

  playSfx(key: SfxKey, opts?: { rate?: number; jitter?: number; volume?: number }): void {
    this.mgr.unlock();
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    const next = !this.mgr.isMuted();
    this.mgr.setMuted(next);
    return next;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const labAudio = new LabAudio();
