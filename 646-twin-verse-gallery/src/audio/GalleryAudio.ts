import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GalleryAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'twin_verse_gallery_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async initAndUnlock(): Promise<void> {
    this.audio.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.audio.load({
        bgm: 'assets/audio/gallery_bgm.mp3',
        hover: 'assets/audio/sfx_hover.wav',
        pickup: 'assets/audio/sfx_pickup.wav',
        drop: 'assets/audio/sfx_drop.wav',
        shimmer: 'assets/audio/sfx_shimmer.wav',
        error: 'assets/audio/sfx_error.wav',
        complete: 'assets/audio/sfx_complete.wav',
      });
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public playHover(): void {
    this.audio.playSfx('hover', { volume: 0.32, jitter: 0.06, minGapMs: 90 });
  }

  public playPickup(): void {
    this.audio.playSfx('pickup', { volume: 0.55, jitter: 0.05 });
  }

  public playDrop(): void {
    this.audio.playSfx('drop', { volume: 0.5, jitter: 0.04 });
  }

  public playShimmer(): void {
    this.audio.playSfx('shimmer', { volume: 0.72, jitter: 0.03 });
  }

  public playError(): void {
    this.audio.playSfx('error', { volume: 0.5 });
  }

  public playComplete(): void {
    this.audio.playSfx('complete', { volume: 0.78 });
  }

  public toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
