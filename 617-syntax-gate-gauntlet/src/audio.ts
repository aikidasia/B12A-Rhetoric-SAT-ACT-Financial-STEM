import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS = {
  bgm: 'assets/audio/bgm_desk.mp3',
  click: 'assets/audio/sfx_click.wav',
  pass: 'assets/audio/sfx_pass.wav',
  shield: 'assets/audio/sfx_shield.wav',
  absorb: 'assets/audio/sfx_absorb.wav',
  error: 'assets/audio/sfx_error.wav',
  gameover: 'assets/audio/sfx_gameover.wav',
} as const;

export class SoundController {
  private readonly audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.75,
      muteStorageKey: 'syntax_gate_gauntlet_muted',
      defaultSfxMinGapMs: 30,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load(TRACKS);
    } catch {
      // Non-fatal in headless environments
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
  }

  playClick(): void {
    this.audio.unlock();
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.03 });
  }

  playPass(streak: number): void {
    this.audio.unlock();
    // Ascending pitch tone rewarding consecutive correct gates
    const semitoneSteps = Math.min(streak - 1, 10);
    const rate = Math.pow(2, (semitoneSteps * 1.15) / 12);
    this.audio.playSfx('pass', { volume: 0.78, rate });
  }

  playShieldGain(): void {
    this.audio.unlock();
    this.audio.playSfx('shield', { volume: 0.85 });
  }

  playShieldAbsorb(): void {
    this.audio.unlock();
    this.audio.playSfx('absorb', { volume: 0.85 });
  }

  playError(): void {
    this.audio.unlock();
    this.audio.playSfx('error', { volume: 0.7 });
  }

  playGameOver(): void {
    this.audio.unlock();
    this.audio.playSfx('gameover', { volume: 0.75 });
  }

  toggleMute(): boolean {
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    return next;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
