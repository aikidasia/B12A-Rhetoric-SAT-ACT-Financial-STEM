export type ScreenState = 'title' | 'playing' | 'gameover';
export type LinePhase = 'syntax' | 'rhythm' | 'line_complete' | 'act_finale';

export interface SyntaxClause {
  id: string;
  text: string;
  /** 0-based target index in plain modern SVO order */
  svoIndex: number;
  /** Brief grammatical role shown on the number line track */
  role: string;
}

export interface PoeticLine {
  id: string;
  actNumber: number;
  lineNumber: number;
  sourceLabel: string;
  originalText: string;
  modernGloss: string;
  clauses: SyntaxClause[];
  /** 10 syllables making up the iambic pentameter line */
  syllables: string[];
  /** 10 booleans: true = stressed (DUM), false = unstressed (da) */
  stresses: boolean[];
  /** 0-based foot indices (0..4) that contain a trochaic break (DUM-da) */
  trocheeFeet: number[];
  /** Secret dramaturg annotation unlocked via Ink-Spill Bonus */
  marginNote: string;
}

export interface ActData {
  actNumber: number;
  roman: string;
  title: string;
  subtitle: string;
  lines: PoeticLine[];
}

export interface PlayerProgress {
  actIndex: number;
  lineIndex: number;
  phase: LinePhase;
  streak: number;
  bestStreak: number;
  unlockedNotes: number;
  totalNotes: number;
  trocheesSpotted: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  player: PlayerProgress;
  paused: boolean;
  muted: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  solveCurrentPhaseForTest?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
