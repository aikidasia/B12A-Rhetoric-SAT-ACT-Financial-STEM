import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_seminar.mp3',
  tab: 'assets/audio/sfx_tab_select.wav',
  rustle: 'assets/audio/sfx_paper_rustle.wav',
  tagGood: 'assets/audio/sfx_tag_good.wav',
  tagBad: 'assets/audio/sfx_tag_bad.wav',
  slotLink: 'assets/audio/sfx_slot_link.wav',
  goldenSeal: 'assets/audio/sfx_golden_seal.wav',
};

export class ManuscriptAudio {
  private audio: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'signal_margin_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio
        .load(TRACKS)
        .then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
          }
        })
        .catch(() => {
          // Graceful fallback if audio decode fails in headless environments
        });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playTab(): void {
    if (!this.loaded) return;
    this.audio.playSfx('tab', { volume: 0.55, jitter: 0.04 });
  }

  public playRustle(): void {
    if (!this.loaded) return;
    this.audio.playSfx('rustle', { volume: 0.5, jitter: 0.05 });
  }

  public playTagGood(): void {
    if (!this.loaded) return;
    this.audio.playSfx('tagGood', { volume: 0.72, jitter: 0.03 });
  }

  public playTagBad(): void {
    if (!this.loaded) return;
    this.audio.playSfx('tagBad', { volume: 0.75, jitter: 0.02 });
  }

  public playSlotLink(): void {
    if (!this.loaded) return;
    this.audio.playSfx('slotLink', { volume: 0.72, jitter: 0.03 });
  }

  public playGoldenSeal(): void {
    if (!this.loaded) return;
    this.audio.playSfx('goldenSeal', { volume: 0.88, minGapMs: 200 });
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
