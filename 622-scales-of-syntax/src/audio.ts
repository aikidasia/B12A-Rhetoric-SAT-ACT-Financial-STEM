import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class DiplomaticAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'scales_of_syntax_muted',
      defaultSfxMinGapMs: 45
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load({
        bgm: 'assets/audio/chamber_theme.mp3',
        clink: 'assets/audio/sfx_clink.wav',
        balance: 'assets/audio/sfx_balance.wav',
        parchment: 'assets/audio/sfx_parchment.wav',
        seal: 'assets/audio/sfx_seal.wav',
        error: 'assets/audio/sfx_error.wav',
        distort: 'assets/audio/sfx_distort.wav',
        fanfare: 'assets/audio/sfx_fanfare.wav'
      });
    } catch {
      // Safe fallback if browser blocks early decode
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playClink(): void {
    this.manager.playSfx('clink', { volume: 0.7, jitter: 0.06 });
  }

  public playBalance(): void {
    this.manager.playSfx('balance', { volume: 0.85 });
  }

  public playParchment(): void {
    this.manager.playSfx('parchment', { volume: 0.65, jitter: 0.08 });
  }

  public playSeal(): void {
    this.manager.playSfx('seal', { volume: 0.9 });
  }

  public playError(): void {
    this.manager.playSfx('error', { volume: 0.8 });
  }

  public playDistort(): void {
    this.manager.playSfx('distort', { volume: 0.65 });
  }

  public playFanfare(): void {
    this.manager.playSfx('fanfare', { volume: 0.85 });
  }

  public toggleMute(): boolean {
    const next = !this.manager.isMuted();
    this.manager.setMuted(next);
    return next;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
