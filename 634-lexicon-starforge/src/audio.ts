import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'pickup'
  | 'slot'
  | 'forge_success'
  | 'shadow_hint'
  | 'excavate_unlock'
  | 'ui_click';

export class StarforgeAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor(initialMuted = false) {
    this.mgr = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muted: initialMuted,
      muteStorageKey: 'lexicon_starforge_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/starforge_bgm.mp3',
      pickup: 'assets/audio/pickup.wav',
      slot: 'assets/audio/slot.wav',
      forge_success: 'assets/audio/forge_success.wav',
      shadow_hint: 'assets/audio/shadow_hint.wav',
      excavate_unlock: 'assets/audio/excavate_unlock.wav',
      ui_click: 'assets/audio/ui_click.wav',
    });
  }

  unlockAndStartBgm(): void {
    void this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 900 });
    }
  }

  play(name: SfxName, opts?: { rate?: number; jitter?: number; volume?: number }): void {
    this.mgr.playSfx(name, {
      volume: opts?.volume ?? 0.65,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.03,
    });
  }

  toggleMute(): boolean {
    const next = !this.mgr.isMuted();
    this.mgr.setMuted(next);
    return next;
  }

  setMuted(muted: boolean): void {
    this.mgr.setMuted(muted);
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
