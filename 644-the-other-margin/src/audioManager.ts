import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'quill'
  | 'page'
  | 'pin'
  | 'scale'
  | 'contradiction'
  | 'gavel';

export class CourtroomAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'the_other_margin_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    try {
      await this.audio.load({
        bgm: 'assets/audio/courtroom_bgm.mp3',
        quill: 'assets/audio/quill_scratch.wav',
        page: 'assets/audio/page_turn.wav',
        pin: 'assets/audio/pin_clink.wav',
        scale: 'assets/audio/scale_tilt.wav',
        contradiction: 'assets/audio/contradiction_blot.wav',
        gavel: 'assets/audio/gavel_verdict.wav',
      });
      this.loaded = true;
    } catch {
      // Non-fatal in headless or restricted environments
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      void this.preload().then(() => {
        if (!this.audio.isMuted()) {
          this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
        }
      });
    }
  }

  public playSfx(key: SfxKey, opts?: { volume?: number; jitter?: number }): void {
    this.audio.unlock();
    if (this.audio.isMuted()) return;
    this.audio.playSfx(key, {
      volume: opts?.volume ?? 0.72,
      jitter: opts?.jitter ?? 0.05,
    });
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && this.bgmStarted) {
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
