export type RhetoricalScheme =
  | 'anaphora'
  | 'antithesis'
  | 'parallelism'
  | 'chiasmus'
  | 'rhetorical_question';

export interface SchemeMeta {
  id: RhetoricalScheme;
  name: string;
  shortLabel: string;
  cue: string;
  color: string;
  accent: string;
  lensSummary: string;
}

export interface TranscriptSegment {
  id: string;
  text: string;
  isTarget: boolean;
  lensTag?: string;
  scrambleText?: string;
}

export interface RevisionOption {
  id: string;
  text: string;
  quality: 'peak' | 'weak' | 'flat';
  feedback: string;
  resonanceDelta: number;
}

export interface SpeechExcerpt {
  id: string;
  speakerRole: string;
  contextLabel: string;
  scheme: RhetoricalScheme;
  segments: TranscriptSegment[];
  flatLine: string;
  revisions: RevisionOption[];
  peakSummary: string;
  staticEligible: boolean;
}

export interface Rehearsal {
  id: string;
  title: string;
  venue: string;
  subtitle: string;
  difficulty: 'Intro' | 'Standard' | 'Advanced';
  excerpts: SpeechExcerpt[];
}

export interface MasterclassEntry {
  id: string;
  rehearsalId: string;
  title: string;
  venue: string;
  resonance: number;
  score: number;
  devices: RhetoricalScheme[];
  transcriptLines: string[];
  archivedAt: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestResonance: number;
  completedRehearsalIds: string[];
  masterclasses: MasterclassEntry[];
  muted: boolean;
}

export type GameScreen = 'title' | 'playing' | 'ovation' | 'gameover';
export type ExcerptStep = 'highlight_classify' | 'revise' | 'resolved';

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  resonance: number;
  rehearsalIndex: number;
  excerptIndex: number;
  step: ExcerptStep;
  staticActive: boolean;
  lensActive: boolean;
  masterclassCount: number;
  player: {
    x: number;
    y: number;
    resonance: number;
    streak: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startRehearsal(index?: number): void;
  triggerStaticForTest(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
