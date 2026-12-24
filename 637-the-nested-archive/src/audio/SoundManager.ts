import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private startedBgm = false;
  private silencedUntil = 0;
  private tickAccumulator = 0;
  private readonly tickIntervalSec = 1.0;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'nested_archive_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/archive_ambient.mp3',
      pen: 'assets/audio/sfx_pen_scratch.wav',
      peel: 'assets/audio/sfx_paper_peel.wav',
      place: 'assets/audio/sfx_paper_place.wav',
      bleed: 'assets/audio/sfx_ink_bleed.wav',
      drawer: 'assets/audio/sfx_drawer_open.wav',
      click: 'assets/audio/sfx_click.wav',
      tick: 'assets/audio/sfx_clock_tick.wav',
    });
  }

  unlockAndStart(): void {
    this.audio.unlock();
    if (!this.startedBgm) {
      this.startedBgm = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 700 });
    }
  }

  /** Step called from game loop to drive the gentle synchronized clock tick (which halts during dead silence). */
  update(dtSec: number, isPlaying: boolean): void {
    if (!isPlaying || !this.startedBgm || this.audio.isMuted()) return;
    const now = performance.now();
    if (now < this.silencedUntil) {
      this.tickAccumulator = 0;
      return;
    }
    this.tickAccumulator += dtSec;
    if (this.tickAccumulator >= this.tickIntervalSec) {
      this.tickAccumulator -= this.tickIntervalSec;
      this.audio.playSfx('tick', { volume: 0.22, rate: 0.98, jitter: 0.03, minGapMs: 500 });
    }
  }

  /**
   * Dramatic sudden dead silence when a major contradiction is exposed:
   * Halts the ambient room tone & ticking clock immediately, lets the crimson ink bleed SFX ring out,
   * then restores the ambient loop after durationMs.
   */
  triggerDeadSilence(durationMs = 3400): void {
    this.audio.unlock();
    const now = performance.now();
    this.silencedUntil = now + durationMs;
    this.tickAccumulator = 0;

    // Immediately cut ambient BGM to dead silence
    this.audio.stopBgm(60);
    // Play the heavy ink stamp + resonant crimson bleed swell
    this.audio.playSfx('bleed', { volume: 0.88, minGapMs: 100 });

    window.setTimeout(() => {
      if (performance.now() >= this.silencedUntil - 50 && this.startedBgm) {
        this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 1200 });
      }
    }, durationMs);
  }

  playPen(): void {
    this.audio.unlock();
    this.audio.playSfx('pen', { volume: 0.65, jitter: 0.08 });
  }

  playPeel(): void {
    this.audio.unlock();
    this.audio.playSfx('peel', { volume: 0.78, jitter: 0.06 });
  }

  playPlace(): void {
    this.audio.unlock();
    this.audio.playSfx('place', { volume: 0.72, jitter: 0.06 });
  }

  playDrawerOpen(): void {
    this.audio.unlock();
    this.audio.playSfx('drawer', { volume: 0.82, minGapMs: 200 });
  }

  playClick(): void {
    this.audio.unlock();
    this.audio.playSfx('click', { volume: 0.52, jitter: 0.05 });
  }

  toggleMute(): boolean {
    this.audio.unlock();
    return this.audio.toggleMute();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
