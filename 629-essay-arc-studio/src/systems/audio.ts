import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class StudioAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'essay_arc_studio_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/studio_bgm.mp3',
      bell_chord: 'assets/audio/typewriter_bell_chord.wav',
      paper_swap: 'assets/audio/paper_swap.wav',
      breakthrough: 'assets/audio/breakthrough.wav',
      cliche_tap: 'assets/audio/cliche_tap.wav',
      coffee_steam: 'assets/audio/coffee_steam.wav',
      printer_jam: 'assets/audio/printer_jam.wav',
      printer_fix: 'assets/audio/printer_fix.wav',
    });
  }

  unlockAndStartBgm(): void {
    void this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 700 });
    }
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  playPaperSwap(): void {
    this.audio.playSfx('paper_swap', { volume: 0.65, jitter: 0.06 });
  }

  playBreakthrough(): void {
    this.audio.playSfx('breakthrough', { volume: 0.72, jitter: 0.03 });
  }

  playClicheTap(): void {
    this.audio.playSfx('cliche_tap', { volume: 0.62, jitter: 0.05 });
  }

  playDraftComplete(): void {
    this.audio.playSfx('bell_chord', { volume: 0.85 });
  }

  playCoffeeSteam(): void {
    this.audio.playSfx('coffee_steam', { volume: 0.75 });
  }

  playPrinterJam(): void {
    this.audio.playSfx('printer_jam', { volume: 0.72 });
  }

  playPrinterFix(): void {
    this.audio.playSfx('printer_fix', { volume: 0.72, jitter: 0.08 });
  }
}
