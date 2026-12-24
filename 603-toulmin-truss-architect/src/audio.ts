import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class StudioAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.72,
      muteStorageKey: 'toulmin_truss_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load({
        bgm: 'assets/audio/blueprint_bgm.mp3',
        beamSnap: 'assets/audio/sfx_beam_snap.wav',
        keystoneLock: 'assets/audio/sfx_keystone_lock.wav',
        glassCrack: 'assets/audio/sfx_glass_crack.wav',
        codifyStamp: 'assets/audio/sfx_codify_stamp.wav',
        uiClick: 'assets/audio/sfx_ui_click.wav',
      });
    } catch {
      // Audio decode failures should never block gameplay
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  playBeamSnap(): void {
    this.manager.playSfx('beamSnap', { volume: 0.75, jitter: 0.04 });
  }

  playKeystoneLock(): void {
    this.manager.playSfx('keystoneLock', { volume: 0.8 });
  }

  playGlassCrack(): void {
    this.manager.playSfx('glassCrack', { volume: 0.88 });
  }

  playCodifyStamp(): void {
    this.manager.playSfx('codifyStamp', { volume: 0.85 });
  }

  playUiClick(): void {
    this.manager.playSfx('uiClick', { volume: 0.55, jitter: 0.03 });
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
