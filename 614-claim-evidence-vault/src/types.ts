export type CaseCategory = 'QUANTITATIVE' | 'LITERARY' | 'SCIENTIFIC';
export type CaseMode = 'SUPPORT' | 'WEAKEN';
export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface VariableChip {
  id: string;
  label: string;
  isCore: boolean;
  hint: string;
}

export interface MatchSpan {
  phrase: string;
  kind: 'cyan' | 'amber';
}

export interface EvidenceCard {
  id: string;
  label: string; // e.g., "A", "B", "C", "D"
  sourceTag: string; // e.g., "ROW 02 · OAKRIDGE" or "LINES 14–16"
  text: string;
  isCorrect: boolean;
  highlights: MatchSpan[];
  diagnostic: string;
}

export interface DataTable {
  title: string;
  columns: string[];
  rows: string[][];
  highlightCols: number[]; // column indices to subtly highlight when variable is pinned
}

export interface ExcerptBlock {
  source: string;
  text: string;
  highlights: MatchSpan[];
}

export interface CaseItem {
  id: string;
  code: string;
  category: CaseCategory;
  mode: CaseMode;
  title: string;
  researcher: string;
  hypothesis: string;
  coreVariableSummary: string;
  variables: VariableChip[];
  table?: DataTable;
  excerpt?: ExcerptBlock;
  cards: EvidenceCard[];
}

export interface CaseResult {
  caseCode: string;
  title: string;
  mode: CaseMode;
  category: CaseCategory;
  mistakes: number;
  shreddedCount: number;
  timeUsed: number;
  pointsEarned: number;
}

export interface SavedRecords {
  highScore: number;
  bestAccuracy: number;
  casesAudited: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  highScore: number;
  lives: number;
  maxLives: number;
  streak: number;
  caseIndex: number;
  totalCases: number;
  pinned: boolean;
  timeLeft: number;
  maxTime: number;
  shreddedIds: string[];
  overlay: 'none' | 'verified' | 'lockdown';
  paused: boolean;
  muted: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
