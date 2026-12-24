export type RuleTag = 'before-noun' | 'after-noun' | 'ly-adverb';

export interface HyphenSlotDef {
  /** Index of the word immediately to the LEFT of this gap (0-based). */
  afterWordIndex: number;
  /** Whether a hyphen starts snapped into this gap. */
  initialHyphen: boolean;
  /** Whether a hyphen SHOULD be snapped into this gap for clarity. */
  targetHyphen: boolean;
  /** Grammar rule explaining this specific slot. */
  ruleTag: RuleTag;
  /** Short red-stamp hint displayed if the player misses this slot. */
  hintLabel: string;
}

export interface HeadlinePuzzle {
  id: string;
  edition: number;
  editionTitle: string;
  headlineNumber: number;
  words: string[];
  slots: HyphenSlotDef[];
  clearComicKey: string;
  absurdComicKey: string;
  clearCaption: string;
  absurdCaption: string;
  backfireHeadline: string;
  ruleSummary: string;
}

export interface SaveProgress {
  highScore: number;
  bestStreak: number;
  editionsCleared: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'golden' | 'gameover';
  score: number;
  highScore: number;
  lives: number;
  streak: number;
  edition: number;
  puzzleIndex: number;
  totalPuzzles: number;
  slots: boolean[];
  lastResult: 'idle' | 'backfire' | 'clear' | 'golden';
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  toggleSlot?(slotIdx: number): void;
  submitHeadline?(): void;
  requestHint?(): void;
  startShift?(): void;
  nextPuzzle?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
