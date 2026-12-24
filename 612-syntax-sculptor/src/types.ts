export type TargetStyle = 'periodic' | 'cumulative' | 'antithetical';

export type ClauseRole =
  | 'MAIN CLAUSE'
  | 'MODIFIER'
  | 'THESIS'
  | 'ANTITHESIS'
  | 'PIVOT';

export type GameMode = 'studio' | 'rush';

export type ScreenState = 'title' | 'playing' | 'climax' | 'gameover';

export interface ClauseBlock {
  id: string;
  text: string;
  role: ClauseRole;
  /** Subtle hint badge shown on the block */
  subtag: string;
  /** Base rhythmic energy weight (0..1) */
  weight: number;
  /** Optional climax highlight word inside this block */
  climaxWord?: string;
  /** Ideal slot index (0-based) for ordering tie-breaks & hints */
  idealIndex: number;
  /** Group tag for antithetical halves ('A' | 'B' | 'PIVOT') */
  half?: 'A' | 'B' | 'PIVOT';
}

export interface Dispatch {
  id: string;
  number: number;
  title: string;
  location: string;
  targetStyle: TargetStyle;
  targetLabel: string;
  targetGoal: string;
  brief: string;
  climaxWord: string;
  rushSeconds: number;
  clauses: ClauseBlock[];
  /** Default shuffled order of clause IDs for deterministic starts */
  initialOrder: string[];
}

export interface HeatmapPoint {
  slotIndex: number;
  clauseId: string | null;
  label: string;
  role: ClauseRole | null;
  attention: number; // 0..1
  targetAttention: number; // 0..1
  isPeak: boolean;
  isFlaw: boolean;
}

export interface EvaluationResult {
  isComplete: boolean;
  isSuccess: boolean;
  score: number; // 0..100
  structureScore: number; // 0..100
  rhythmScore: number; // 0..100
  peakSlotIndex: number;
  peakLabel: string;
  headline: string;
  feedback: string;
  flawSlots: number[];
  points: HeatmapPoint[];
  assembledSentence: string;
  climaxWord: string;
}

export interface SaveData {
  highScoreStudio: number;
  highScoreRush: number;
  completedIds: string[];
  bestScores: Record<string, number>;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  mode: GameMode;
  score: number;
  lives: number;
  dispatchIndex: number;
  totalDispatches: number;
  dispatchId: string;
  targetStyle: TargetStyle;
  placedCount: number;
  requiredCount: number;
  attentionScore: number;
  timeRemaining: number;
  maxTime: number;
  completedCount: number;
  streak: number;
  muted: boolean;
  player: {
    selectedClauseId: string | null;
    placedIds: (string | null)[];
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  solveCurrent(): void;
  startMode(mode: GameMode): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
