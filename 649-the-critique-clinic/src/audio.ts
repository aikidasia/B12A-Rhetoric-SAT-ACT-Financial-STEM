import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'paper_rustle'
  | 'pin_click'
  | 'rubric_chime'
  | 'mentor_nudge'
  | 'stamp_thud'
  | 'star_sparkle'
  | 'ui_click';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/campus_lofi.mp3',
  paper_rustle: 'assets/audio/paper_rustle.wav',
  pin_click: 'assets/audio/pin_click.wav',
  rubric_chime: 'assets/audio/rubric_chime.wav',
  mentor_nudge: 'assets/audio/mentor_nudge.wav',
  stamp_thud: 'assets/audio/stamp_thud.wav',
  star_sparkle: 'assets/audio/star_sparkle.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

export class ClinicAudio {
  private audio: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.72,
      muteStorageKey: 'critique_clinic_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio.load(TRACKS).then(() => {
        this.loaded = true;
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 900 });
        }
      }).catch(() => {
        // Ignore audio load errors in headless environments
      });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  public playSfx(name: SfxName, volume = 0.85, rate = 1.0): void {
    if (!this.loaded) return;
    this.audio.playSfx(name, { volume, rate, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
