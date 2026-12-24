import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'paper_flip'
  | 'scale_tick'
  | 'quote_lock'
  | 'gavel_slam'
  | 'case_closed'
  | 'ui_click';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/courtroom_bgm.mp3',
  paper_flip: 'assets/audio/paper_flip.wav',
  scale_tick: 'assets/audio/scale_tick.wav',
  quote_lock: 'assets/audio/quote_lock.wav',
  gavel_slam: 'assets/audio/gavel_slam.wav',
  case_closed: 'assets/audio/case_closed.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

export class CourtroomAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.72,
      muteStorageKey: 'verdict_by_evidence_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load(TRACKS);
    } catch {
      // Ignore audio load failure in headless or restricted environments
    }
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.loaded) {
      void this.preload().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 600 });
        }
      });
      return;
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 600 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; jitter?: number }): void {
    this.mgr.unlock();
    this.mgr.playSfx(key, {
      volume: opts?.volume ?? 0.78,
      jitter: opts?.jitter ?? 0.04,
    });
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
