import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/newsroom_bgm.mp3',
  snap_in: 'assets/audio/snap_in.wav',
  detach: 'assets/audio/detach.wav',
  backfire: 'assets/audio/backfire.wav',
  stamp_hint: 'assets/audio/stamp_hint.wav',
  print_success: 'assets/audio/print_success.wav',
  golden_fanfare: 'assets/audio/golden_fanfare.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

export class StudioAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.85,
      muteStorageKey: 'headline_hyphen_studio_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async unlockAndStart(): Promise<void> {
    try {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
      }
    } catch {
      // Safe fallback in headless/autoplay-restricted browsers
    }
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public toggleMute(): boolean {
    const next = this.mgr.toggleMute();
    if (!next && this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 400 });
    }
    return next;
  }

  public playSnap(): void {
    this.mgr.playSfx('snap_in', { volume: 0.9, jitter: 0.05 });
  }

  public playDetach(): void {
    this.mgr.playSfx('detach', { volume: 0.85, jitter: 0.05 });
  }

  public playBackfire(): void {
    this.mgr.playSfx('backfire', { volume: 0.95 });
  }

  public playStamp(): void {
    this.mgr.playSfx('stamp_hint', { volume: 0.9 });
  }

  public playPrintSuccess(): void {
    this.mgr.playSfx('print_success', { volume: 0.9 });
  }

  public playGoldenFanfare(): void {
    this.mgr.playSfx('golden_fanfare', { volume: 0.95 });
  }

  public playClick(): void {
    this.mgr.playSfx('ui_click', { volume: 0.7 });
  }

  public dispose(): void {
    this.mgr.dispose();
  }
}
