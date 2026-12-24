import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import { gameEvents, type SfxName } from './events';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/library_ambience.mp3',
  page_turn: 'assets/audio/page_turn.wav',
  quill_scratch: 'assets/audio/quill_scratch.wav',
  dossier_unseal: 'assets/audio/dossier_unseal.wav',
  pin_chime: 'assets/audio/pin_chime.wav',
  tapestry_unfurl: 'assets/audio/tapestry_unfurl.wav',
  misread_note: 'assets/audio/misread_note.wav',
};

export class AtlasAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private quillTimer: number | null = null;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'voices_atlas_muted',
      defaultSfxMinGapMs: 60,
    });

    gameEvents.on('audio:sfx', (name: SfxName) => {
      this.playSfx(name);
    });
  }

  public async unlockAndStart(): Promise<void> {
    this.manager.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.manager.load(TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 1200 });
      this.scheduleAmbientQuill();
    }
  }

  public playSfx(name: SfxName): void {
    if (!this.loaded) return;
    const volumeMap: Record<SfxName, number> = {
      page_turn: 0.65,
      quill_scratch: 0.38,
      dossier_unseal: 0.6,
      pin_chime: 0.75,
      tapestry_unfurl: 0.82,
      misread_note: 0.6,
    };
    this.manager.playSfx(name, {
      volume: volumeMap[name] ?? 0.65,
      jitter: name === 'page_turn' || name === 'quill_scratch' ? 0.06 : 0.02,
    });
  }

  public toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  private scheduleAmbientQuill(): void {
    if (this.quillTimer !== null) return;
    const loop = () => {
      const delay = 14000 + Math.random() * 14000;
      this.quillTimer = window.setTimeout(() => {
        if (!this.manager.isMuted() && document.visibilityState === 'visible') {
          this.manager.playSfx('quill_scratch', { volume: 0.16, jitter: 0.08 });
        }
        loop();
      }, delay);
    };
    loop();
  }

  public dispose(): void {
    if (this.quillTimer !== null) {
      window.clearTimeout(this.quillTimer);
      this.quillTimer = null;
    }
    this.manager.dispose();
  }
}
