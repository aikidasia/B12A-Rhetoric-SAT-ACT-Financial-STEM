import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundSystem {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'charting_allegory_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/chamber_bgm.mp3',
      quill: 'assets/audio/sfx_quill.wav',
      bloom: 'assets/audio/sfx_bloom.wav',
      smudge: 'assets/audio/sfx_smudge.wav',
      page: 'assets/audio/sfx_page.wav',
      select: 'assets/audio/sfx_select.wav',
      victory: 'assets/audio/sfx_victory.wav',
    });
  }

  unlockAndStartBgm(): void {
    void this.audio.unlock().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 1200 });
      }
    });
  }

  playSelect(): void {
    this.audio.playSfx('select', { volume: 0.45, jitter: 0.06 });
  }

  playQuill(): void {
    this.audio.playSfx('quill', { volume: 0.65, jitter: 0.08 });
  }

  playBloom(): void {
    this.audio.playSfx('bloom', { volume: 0.65, jitter: 0.04 });
  }

  playSmudge(): void {
    this.audio.playSfx('smudge', { volume: 0.72, jitter: 0.05 });
  }

  playPage(): void {
    this.audio.playSfx('page', { volume: 0.55, jitter: 0.05 });
  }

  playVictory(): void {
    this.audio.playSfx('victory', { volume: 0.72 });
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
