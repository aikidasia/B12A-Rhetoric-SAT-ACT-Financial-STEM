import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type DeskSfxKey =
  | 'paper_rustle'
  | 'pen_strike'
  | 'pen_unstrike'
  | 'highlighter'
  | 'stamp_thud'
  | 'ink_smudge'
  | 'confetti_chime'
  | 'ui_click';

const AUDIO_TRACKS: Record<DeskSfxKey | 'bgm_desk', string> = {
  bgm_desk: 'assets/audio/bgm_desk.mp3',
  paper_rustle: 'assets/audio/paper_rustle.wav',
  pen_strike: 'assets/audio/pen_strike.wav',
  pen_unstrike: 'assets/audio/pen_unstrike.wav',
  highlighter: 'assets/audio/highlighter.wav',
  stamp_thud: 'assets/audio/stamp_thud.wav',
  ink_smudge: 'assets/audio/ink_smudge.wav',
  confetti_chime: 'assets/audio/confetti_chime.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

export class DeskAudio {
  private audio: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.72,
      muteStorageKey: 'synthesis_desk_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public async unlockAndStartBgm(): Promise<void> {
    this.audio.unlock();
    await this.ensureLoaded();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm_desk', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  public ensureLoaded(): Promise<void> {
    if (this.loaded) return Promise.resolve();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio
        .load(AUDIO_TRACKS)
        .then(() => {
          this.loaded = true;
        })
        .catch(() => {
          this.loaded = true;
        });
    }
    return this.loadingPromise;
  }

  public playSfx(key: DeskSfxKey, opts?: { volume?: number; jitter?: number }): void {
    this.audio.unlock();
    if (!this.loaded) {
      void this.ensureLoaded();
      return;
    }
    this.audio.playSfx(key, {
      volume: opts?.volume ?? 0.85,
      jitter: opts?.jitter ?? 0.04,
    });
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
