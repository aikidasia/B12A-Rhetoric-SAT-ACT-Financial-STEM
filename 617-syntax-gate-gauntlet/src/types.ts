export type QuestionCategory =
  | 'clauses'
  | 'punctuation'
  | 'agreement'
  | 'pronouns_modifiers';

export type SegmentRole = 'plain' | 'clause' | 'subject' | 'phrase' | 'modifier' | 'slot';

export interface SentenceSegment {
  text: string;
  role?: SegmentRole;
  tag?: string;
}

export interface GrammarQuestion {
  id: string;
  category: QuestionCategory;
  categoryLabel: string;
  scanHint: string;
  segments: SentenceSegment[];
  options: string[];
  correctIndex: number;
  ruleSummary: string;
}

export type GameMode = 'standard' | 'speed';
export type ScreenState = 'title' | 'playing' | 'gameover';

export interface MissedItem {
  questionId: string;
  categoryLabel: string;
  chosen: string;
  correct: string;
  ruleSummary: string;
  sentencePreview: string;
}

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  bestStreak: number;
  totalCleared: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  mode: GameMode;
  score: number;
  highScore: number;
  multiplier: number;
  streak: number;
  bestStreak: number;
  shields: number;
  lives: number;
  maxLives: number;
  wave: number;
  cleared: number;
  attempted: number;
  accuracy: number;
  beltProgress: number; // 0.0 (left entry) -> 1.0 (inspection gate)
  currentQuestionId: string | null;
  player: {
    x: number;
    y: number;
    shielded: boolean;
    streak: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(mode?: GameMode): void;
  selectGate(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
