import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'discourse_flow_router_muted',
      defaultSfxMinGapMs: 45
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio
        .load({
          bgm: 'assets/audio/bgm_blueprint.mp3',
          click: 'assets/audio/sfx_click.wav',
          pickup: 'assets/audio/sfx_pickup.wav',
          snap: 'assets/audio/sfx_snap.wav',
          spark: 'assets/audio/sfx_spark.wav',
          lockin: 'assets/audio/sfx_lockin.wav'
        })
        .then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 900 });
          }
        })
        .catch(() => {
          // Audio load failures should never block gameplay
        });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  public playClick(): void {
    if (!this.loaded) return;
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.04 });
  }

  public playPickup(): void {
    if (!this.loaded) return;
    this.audio.playSfx('pickup', { volume: 0.6, jitter: 0.05 });
  }

  public playSnap(): void {
    if (!this.loaded) return;
    this.audio.playSfx('snap', { volume: 0.72, jitter: 0.03 });
  }

  public playSpark(): void {
    if (!this.loaded) return;
    this.audio.playSfx('spark', { volume: 0.7, jitter: 0.06 });
  }

  public playLockIn(): void {
    if (!this.loaded) return;
    this.audio.playSfx('lockin', { volume: 0.8 });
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
