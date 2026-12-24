import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'paper_turn'
  | 'quill_chime'
  | 'stamp_thud'
  | 'select'
  | 'retry'
  | 'case_sealed';

class ArchiveAudio {
  private manager: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.65,
      muteStorageKey: 'parchment_precedent_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async ensureUnlockedAndPlaying(): Promise<void> {
    this.manager.unlock();
    if (!this.loaded && !this.loadingPromise) {
      this.loadingPromise = this.manager
        .load({
          bgm: 'assets/audio/archive_ambience.mp3',
          paper_turn: 'assets/audio/sfx_paper_turn.wav',
          quill_chime: 'assets/audio/sfx_quill_chime.wav',
          stamp_thud: 'assets/audio/sfx_stamp_thud.wav',
          select: 'assets/audio/sfx_select.wav',
          retry: 'assets/audio/sfx_retry.wav',
          case_sealed: 'assets/audio/sfx_case_sealed.wav',
        })
        .then(() => {
          this.loaded = true;
        })
        .catch(() => {
          this.loaded = true;
        });
    }
    if (this.loadingPromise) {
      await this.loadingPromise;
    }
    if (!this.bgmStarted && !this.manager.isMuted()) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 1200 });
    }
  }

  public playSfx(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.manager.unlock();
    if (this.manager.isMuted()) return;
    if (!this.loaded) {
      void this.ensureUnlockedAndPlaying();
      return;
    }
    this.manager.playSfx(key, {
      volume: opts?.volume ?? 0.68,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.04,
    });
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    const muted = this.manager.toggleMute();
    if (!muted && !this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 600 });
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public dispose(): void {
    this.manager.dispose();
  }
}

export const archiveAudio = new ArchiveAudio();
