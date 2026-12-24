import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const SFX_PATHS: Record<string, string> = {
  bgm: 'assets/audio/newsroom_bgm.mp3',
  stamp: 'assets/audio/sfx_stamp.wav',
  confetti: 'assets/audio/sfx_confetti.wav',
  reject: 'assets/audio/sfx_reject.wav',
  paper: 'assets/audio/sfx_paper.wav',
  hover: 'assets/audio/sfx_hover.wav',
  tick: 'assets/audio/sfx_tick.wav',
  shiftEnd: 'assets/audio/sfx_shift_end.wav',
};

export class DeskAudio {
  private mgr: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmPlaying = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.72,
      muteStorageKey: 'brevity_fulcrum_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public unlockAndLoad(): void {
    this.mgr.unlock();
    if (this.loaded || this.loadingPromise) return;
    this.loadingPromise = this.mgr
      .load(SFX_PATHS)
      .then(() => {
        this.loaded = true;
        if (this.bgmPlaying) {
          this.mgr.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 450 });
        }
      })
      .catch(() => {
        // Ignore audio load errors in headless environments without codecs
      });
  }

  public startBgm(): void {
    this.bgmPlaying = true;
    this.unlockAndLoad();
    if (this.loaded) {
      this.mgr.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 450 });
    }
  }

  public stopBgm(): void {
    this.bgmPlaying = false;
    this.mgr.stopBgm(350);
  }

  public playStamp(): void {
    this.mgr.playSfx('stamp', { volume: 0.9, jitter: 0.04, minGapMs: 60 });
  }

  public playConfetti(): void {
    this.mgr.playSfx('confetti', { volume: 0.65, jitter: 0.05, minGapMs: 80 });
  }

  public playReject(): void {
    this.mgr.playSfx('reject', { volume: 0.68, jitter: 0.03, minGapMs: 80 });
  }

  public playPaper(): void {
    this.mgr.playSfx('paper', { volume: 0.55, jitter: 0.08, minGapMs: 60 });
  }

  public playHover(): void {
    this.mgr.playSfx('hover', { volume: 0.28, jitter: 0.06, minGapMs: 55 });
  }

  public playTick(): void {
    this.mgr.playSfx('tick', { volume: 0.48, rate: 1.05, minGapMs: 250 });
  }

  public playShiftEnd(): void {
    this.mgr.playSfx('shiftEnd', { volume: 0.78, minGapMs: 200 });
  }

  public toggleMute(): boolean {
    this.unlockAndLoad();
    return this.mgr.toggleMute();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public dispose(): void {
    this.mgr.dispose();
  }
}
