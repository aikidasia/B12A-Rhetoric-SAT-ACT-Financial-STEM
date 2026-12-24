import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'card_select'
  | 'idea_link'
  | 'deep_insight'
  | 'shallow_nudge'
  | 'curveball'
  | 'milestone';

const AUDIO_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/seminar_bgm.mp3',
  card_select: 'assets/audio/sfx_card_select.wav',
  idea_link: 'assets/audio/sfx_idea_link.wav',
  deep_insight: 'assets/audio/sfx_deep_insight.wav',
  shallow_nudge: 'assets/audio/sfx_shallow_nudge.wav',
  curveball: 'assets/audio/sfx_curveball.wav',
  milestone: 'assets/audio/sfx_milestone.wav',
};

export class SeminarAudio {
  private manager: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'socratic_seminar_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.loaded && !this.loadingPromise) {
      this.loadingPromise = this.manager
        .load(AUDIO_TRACKS)
        .then(() => {
          this.loaded = true;
          if (!this.bgmStarted && !this.manager.isMuted()) {
            this.bgmStarted = true;
            this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
          }
        })
        .catch(() => {
          // Graceful no-op if audio decoding fails in headless environment
        });
    } else if (this.loaded && !this.bgmStarted && !this.manager.isMuted()) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 500 });
    }
  }

  public playSfx(key: SfxKey, volume = 0.75): void {
    if (!this.loaded || this.manager.isMuted()) return;
    this.manager.playSfx(key, { volume, jitter: 0.03 });
  }

  public toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    if (!muted && this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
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
