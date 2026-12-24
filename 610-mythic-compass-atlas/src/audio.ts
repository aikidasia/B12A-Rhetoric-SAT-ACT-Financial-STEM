import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/celestial_bgm.mp3',
  click: 'assets/audio/sfx_click.wav',
  wheel: 'assets/audio/sfx_wheel.wav',
  place: 'assets/audio/sfx_place.wav',
  subversion: 'assets/audio/sfx_subversion.wav',
  owl: 'assets/audio/sfx_owl.wav',
  scramble: 'assets/audio/sfx_scramble.wav',
  complete: 'assets/audio/sfx_complete.wav',
};

export class AtlasAudio {
  private readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'mythic_compass_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load(TRACKS);
    } catch {
      // Audio decode failures should never block gameplay
    }
  }

  public unlockAndStartBgm(): void {
    void this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 650 });
    }
  }

  public toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    if (!muted && this.bgmStarted) {
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 250 });
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public playClick(): void {
    this.manager.playSfx('click', { volume: 0.55, jitter: 0.06 });
  }

  public playWheel(): void {
    this.manager.playSfx('wheel', { volume: 0.5, jitter: 0.08, minGapMs: 70 });
  }

  public playPlace(): void {
    this.manager.playSfx('place', { volume: 0.75 });
  }

  public playSubversion(): void {
    this.manager.playSfx('subversion', { volume: 0.8 });
  }

  public playOwl(): void {
    this.manager.playSfx('owl', { volume: 0.72 });
  }

  public playScramble(): void {
    this.manager.playSfx('scramble', { volume: 0.8 });
  }

  public playComplete(): void {
    this.manager.playSfx('complete', { volume: 0.85 });
  }
}
