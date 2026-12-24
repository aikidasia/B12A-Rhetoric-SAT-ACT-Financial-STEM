import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS = {
  bgm: 'assets/audio/bgm_editorial.mp3',
  swoosh: 'assets/audio/sfx_swoosh.wav',
  lensOn: 'assets/audio/sfx_lens_on.wav',
  lensOff: 'assets/audio/sfx_lens_off.wav',
  scratch: 'assets/audio/sfx_pen_scratch.wav',
  stamp: 'assets/audio/sfx_stamp.wav',
  stampWrong: 'assets/audio/sfx_stamp_wrong.wav',
  click: 'assets/audio/sfx_click.wav',
  fanfare: 'assets/audio/sfx_fanfare.wav',
} as const;

export class EditorialAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.78,
      muteStorageKey: 'satire_scalpel_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load(TRACKS);
    } catch {
      // Keep running silently if an audio decode fails
    }
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    this.mgr.unlock();
    const nextMuted = this.mgr.toggleMute();
    if (!nextMuted && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
    return nextMuted;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  playSwoosh(): void {
    this.mgr.playSfx('swoosh', { volume: 0.85, jitter: 0.05 });
  }

  playLens(active: boolean): void {
    this.mgr.playSfx(active ? 'lensOn' : 'lensOff', { volume: 0.72 });
  }

  playScratch(): void {
    this.mgr.playSfx('scratch', { volume: 0.78, jitter: 0.08 });
  }

  playStamp(good: boolean): void {
    this.mgr.playSfx(good ? 'stamp' : 'stampWrong', { volume: 0.9 });
  }

  playClick(): void {
    this.mgr.playSfx('click', { volume: 0.48, jitter: 0.06 });
  }

  playFanfare(): void {
    this.mgr.playSfx('fanfare', { volume: 0.82 });
  }
}
