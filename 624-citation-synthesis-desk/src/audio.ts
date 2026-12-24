import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class DeskAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.26,
      sfxVolume: 0.65,
      muteStorageKey: 'citation_synthesis_desk_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/study_bgm.mp3',
      pickup: 'assets/audio/sfx_pickup.wav',
      drop: 'assets/audio/sfx_drop.wav',
      tag: 'assets/audio/sfx_tag.wav',
      connect: 'assets/audio/sfx_connect.wav',
      nudge: 'assets/audio/sfx_nudge.wav',
      cluster: 'assets/audio/sfx_cluster.wav',
      pillar: 'assets/audio/sfx_pillar.wav',
    });
  }

  unlockAndStartBgm(): void {
    void this.manager.unlock().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm('bgm', { loop: true, volume: 0.26, fadeMs: 600 });
      }
    });
  }

  play(
    key: 'pickup' | 'drop' | 'tag' | 'connect' | 'nudge' | 'cluster' | 'pillar',
    opts?: { volume?: number; jitter?: number }
  ): void {
    this.manager.playSfx(key, {
      volume: opts?.volume ?? 0.65,
      jitter: opts?.jitter ?? 0.04,
    });
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
