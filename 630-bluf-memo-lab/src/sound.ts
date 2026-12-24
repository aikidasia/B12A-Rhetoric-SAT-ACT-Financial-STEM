import { createAudio } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'pick'
  | 'snap'
  | 'wrong'
  | 'trim'
  | 'alert'
  | 'complete'
  | 'win'
  | 'click';

export class SoundController {
  private audio = createAudio({
    bgmVolume: 0.24,
    sfxVolume: 0.65,
    muteStorageKey: 'bluf_memo_lab_muted',
    defaultSfxMinGapMs: 40,
  });
  private loaded = false;
  private unlocked = false;
  private bgmPending = false;

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_workspace.mp3',
      pick: 'assets/audio/tile_pick.wav',
      snap: 'assets/audio/tile_snap.wav',
      wrong: 'assets/audio/tile_wrong.wav',
      trim: 'assets/audio/tone_trim.wav',
      alert: 'assets/audio/exec_alert.wav',
      complete: 'assets/audio/memo_complete.wav',
      win: 'assets/audio/briefing_win.wav',
      click: 'assets/audio/ui_click.wav',
    });
    if (this.unlocked && this.bgmPending) {
      this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
      this.bgmPending = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    this.unlocked = true;
    if (this.loaded) {
      this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
    } else {
      this.bgmPending = true;
      void this.preload();
    }
  }

  public play(key: SfxKey, rate = 1): void {
    if (!this.unlocked) {
      this.audio.unlock();
      this.unlocked = true;
    }
    this.audio.playSfx(key, { rate, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
