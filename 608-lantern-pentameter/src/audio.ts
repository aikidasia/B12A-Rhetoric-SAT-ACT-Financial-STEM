import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'lutePlink'
  | 'beatDum'
  | 'trocheeSpark'
  | 'parchmentSlide'
  | 'svoLock'
  | 'inkSpill'
  | 'actFanfare';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/globe_lute_bgm.mp3',
  lutePlink: 'assets/audio/sfx_lute_plink.wav',
  beatDum: 'assets/audio/sfx_beat_dum.wav',
  trocheeSpark: 'assets/audio/sfx_trochee_spark.wav',
  parchmentSlide: 'assets/audio/sfx_parchment_slide.wav',
  svoLock: 'assets/audio/sfx_svo_lock.wav',
  inkSpill: 'assets/audio/sfx_ink_spill.wav',
  actFanfare: 'assets/audio/sfx_act_fanfare.wav',
};

export class TheaterAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.85,
      muteStorageKey: 'lantern_pentameter_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load(TRACKS);
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.loaded) {
      void this.preload().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.manager.playBgm('bgm', { loop: true, fadeMs: 600 });
        }
      });
    } else if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  play(sfx: SfxName, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.manager.unlock();
    this.manager.playSfx(sfx, {
      volume: opts?.volume ?? 0.9,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.03,
    });
  }

  toggleMute(): boolean {
    this.manager.unlock();
    const muted = this.manager.toggleMute();
    if (!muted && !this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, fadeMs: 350 });
    }
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
