import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import type { MusicMood } from '../types';

export class SoundEngine {
  private audio: AudioManager;
  private loaded = false;
  private currentMood: MusicMood | null = null;
  private bgmPlaying = false;
  private lastVoiceTickSec = -1;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.55,
      muteStorageKey: 'edit_the_spin_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      upbeat: 'assets/audio/bgm_upbeat.mp3',
      ominous: 'assets/audio/bgm_ominous.mp3',
      neutral: 'assets/audio/bgm_neutral.mp3',
    });
  }

  unlock(): void {
    this.audio.unlock();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  syncMusic(shouldPlayMusic: boolean, mood: MusicMood): void {
    if (!this.loaded) return;
    if (!shouldPlayMusic) {
      if (this.bgmPlaying) {
        this.audio.stopBgm(120);
        this.bgmPlaying = false;
        this.currentMood = null;
      }
      return;
    }

    if (!this.bgmPlaying || this.currentMood !== mood) {
      this.currentMood = mood;
      this.bgmPlaying = true;
      this.audio.playBgm(mood, { loop: true, volume: 0.48, fadeMs: 180 });
    }
  }

  /** Subtle vocal cadence pulse so isolating Spoken Script has clear audible feedback */
  syncVoiceCadence(shouldPlayVoice: boolean, playheadSec: number, biased: boolean): void {
    if (!shouldPlayVoice || this.audio.isMuted()) return;
    const ctx = this.audio.context;
    const gainBus = this.audio.sfxGain;
    if (!ctx || !gainBus) return;

    const bucket = Math.floor(playheadSec * 4.5);
    if (bucket === this.lastVoiceTickSec) return;
    this.lastVoiceTickSec = bucket;

    // Gentle speech-rhythm cadence
    if (bucket % 5 === 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = biased ? 'triangle' : 'sine';
    const baseFreq = biased ? 260 + ((bucket * 37) % 110) : 195 + ((bucket * 23) % 55);
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 0.055);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    osc.connect(g);
    g.connect(gainBus);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playUiClick(): void {
    this.playTone(620, 440, 0.045, 'triangle', 0.14);
  }

  playFlagChime(): void {
    this.playTone(523.25, 783.99, 0.14, 'sine', 0.22);
    setTimeout(() => this.playTone(783.99, 1046.5, 0.18, 'triangle', 0.18), 85);
  }

  playCleanBuzz(): void {
    this.playTone(280, 220, 0.11, 'sine', 0.16);
  }

  playSwapSfx(): void {
    this.playTone(392, 587.33, 0.09, 'triangle', 0.2);
    setTimeout(() => this.playTone(587.33, 783.99, 0.12, 'sine', 0.16), 60);
  }

  playPublishFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, freq * 1.01, 0.26, 'triangle', 0.18), i * 80);
    });
  }

  private playTone(
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number
  ): void {
    if (this.audio.isMuted()) return;
    const ctx = this.audio.context;
    const sfxGain = this.audio.sfxGain;
    if (!ctx || !sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }
}
