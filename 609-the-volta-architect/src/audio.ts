import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const CHIME_SCALE = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66]; // D major pentatonic

export class ScriptoriumAudio {
  private manager: AudioManager;
  private bgmStarted = false;
  private bgmLoaded = false;
  private lastBorderChimeAt = 0;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'volta_architect_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async preload(): Promise<void> {
    try {
      const res = await this.manager.load({
        bgm: 'assets/audio/bgm_scriptorium.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted && this.bgmLoaded && !this.manager.isMuted()) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    } else if (!this.bgmStarted && !this.bgmLoaded) {
      // Retry start once loaded
      this.preload().then(() => {
        if (!this.bgmStarted && this.bgmLoaded && !this.manager.isMuted()) {
          this.bgmStarted = true;
          this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
        }
      });
    }
  }

  toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    if (!muted && !this.bgmStarted && this.bgmLoaded) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 500 });
    }
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    delay = 0,
    slideToFreq?: number,
  ): void {
    if (this.manager.isMuted()) return;
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playBorderChime(index = 0): void {
    const now = performance.now();
    if (now - this.lastBorderChimeAt < 180) return;
    this.lastBorderChimeAt = now;
    const freq = CHIME_SCALE[Math.abs(index) % CHIME_SCALE.length];
    this.playTone(freq, 0.75, 'sine', 0.14, 0);
    this.playTone(freq * 2, 0.45, 'triangle', 0.05, 0.015);
  }

  playTileClick(): void {
    this.playTone(420, 0.08, 'triangle', 0.2, 0, 310);
    this.playTone(840, 0.05, 'sine', 0.08, 0.01);
  }

  playSyllableTick(matched: boolean): void {
    if (matched) {
      this.playTone(587.33, 0.22, 'sine', 0.18, 0);
      this.playTone(880.0, 0.28, 'triangle', 0.12, 0.04);
    } else {
      this.playTone(340, 0.07, 'triangle', 0.15, 0, 290);
    }
  }

  playSlotLock(): void {
    this.playTone(587.33, 0.35, 'triangle', 0.22, 0);
    this.playTone(880.0, 0.45, 'sine', 0.2, 0.06);
    this.playTone(1174.66, 0.65, 'sine', 0.14, 0.12);
  }

  playErrorThud(): void {
    this.playTone(185, 0.18, 'triangle', 0.22, 0, 130);
    this.playTone(145, 0.16, 'sine', 0.14, 0.06, 115);
  }

  playVoltaSnap(): void {
    // Crisp brass click + luminous D major 9 harp arpeggio
    this.playTone(260, 0.09, 'triangle', 0.26, 0, 180);
    const notes = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
    notes.forEach((f, i) => {
      this.playTone(f, 0.85, 'sine', 0.16, 0.04 + i * 0.055);
      this.playTone(f * 2, 0.45, 'triangle', 0.04, 0.05 + i * 0.055);
    });
  }

  playSealComplete(): void {
    // Warm wax stamp thump + resonant illuminated chord
    this.playTone(130, 0.16, 'sine', 0.3, 0, 82);
    const chord = [293.66, 440.0, 587.33, 739.99, 1174.66];
    chord.forEach((f, i) => {
      this.playTone(f, 1.35, 'sine', 0.15, 0.08 + i * 0.035);
    });
  }
}
