export type TrackId = 'script' | 'visual' | 'music';
export type MusicMood = 'upbeat' | 'ominous' | 'neutral';

export type VisualOverlayType =
  | 'intro_hud'
  | 'fast_forward_mask'
  | 'honest_crash_lab'
  | 'ominous_chart'
  | 'clean_chart'
  | 'staged_testimonial'
  | 'survey_breakdown'
  | 'fomo_countdown'
  | 'terms_pricing';

export interface ScriptClip {
  label: string;
  shortLabel: string;
  transcript: string;
  toneTag: string;
  biased: boolean;
  biasWeight: number;
}

export interface VisualClip {
  label: string;
  shortLabel: string;
  imagePath: string;
  overlayType: VisualOverlayType;
  captionTag: string;
  biased: boolean;
  biasWeight: number;
}

export interface MusicClip {
  label: string;
  shortLabel: string;
  mood: MusicMood;
  bpm: number;
  waveColor: string;
  biased: boolean;
  biasWeight: number;
}

export interface TimelineSegment {
  id: string;
  index: number;
  startSec: number;
  endSec: number;
  title: string;
  isManipulative: boolean;
  manipulationType: string;
  flagExplanation: string;
  cleanExplanation: string;
  script: { original: ScriptClip; balanced: ScriptClip };
  visual: { original: VisualClip; balanced: VisualClip };
  music: { original: MusicClip; balanced: MusicClip };
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  player: {
    playheadSec: number;
    selectedSegment: number;
    isPlaying: boolean;
  };
  spinScore: number;
  transparencyScore: number;
  flaggedCount: number;
  totalManipulations: number;
  swappedCount: number;
  totalSwapsNeeded: number;
  soloTracks: Record<TrackId, boolean>;
  muteTracks: Record<TrackId, boolean>;
  canPublish: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectSegment(index: number): void;
  flagCurrentSegment(): boolean;
  swapTrack(segmentIndex: number, track: TrackId): boolean;
  publishEdit(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
