import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class RelayAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'transition-relay-muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_relay.mp3',
      tag: 'assets/audio/sfx_tag_click.wav',
      trap: 'assets/audio/sfx_trap_zap.wav',
      surge: 'assets/audio/sfx_surge_lock.wav',
      glitch: 'assets/audio/sfx_glitch.wav',
      branch: 'assets/audio/sfx_branch_open.wav',
      gameover: 'assets/audio/sfx_gameover.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  playTagClick(): void {
    this.mgr.playSfx('tag', { volume: 0.7, jitter: 0.04 });
  }

  playTrapZap(): void {
    this.mgr.playSfx('trap', { volume: 0.65, jitter: 0.03 });
  }

  playSurgeLock(streak: number): void {
    const rate = Math.min(1.28, 1 + (streak - 1) * 0.04);
    this.mgr.playSfx('surge', { volume: 0.85, rate });
  }

  playGlitch(): void {
    this.mgr.playSfx('glitch', { volume: 0.78, jitter: 0.05 });
  }

  playBranchOpen(): void {
    this.mgr.playSfx('branch', { volume: 0.75 });
  }

  playGameOver(): void {
    this.mgr.playSfx('gameover', { volume: 0.82 });
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
