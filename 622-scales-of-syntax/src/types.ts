export type GameScreen = 'title' | 'playing' | 'gameover';

export interface ComparisonOption {
  id: string;
  text: string;
  category: string;
  valid: boolean;
  /** Positive tips right pan down (heavier), negative tips left pan down, 0 is balanced */
  weightBias: number;
  feedback: string;
}

export interface ClauseOption {
  id: string;
  text: string;
  valid: boolean;
  feedback: string;
}

export interface TreatyArticle {
  id: string;
  numeral: string;
  title: string;
  subtitle: string;
  comparison: {
    sentenceBefore: string;
    sentenceAfter: string;
    leftPanText: string;
    leftCategory: string;
    options: ComparisonOption[];
  };
  clause: {
    grammarLabel: 'Mandative Subjunctive' | 'Counterfactual Conditional';
    sentenceBefore: string;
    sentenceAfter: string;
    options: ClauseOption[];
  };
}

export type SectionState = 'unverified' | 'verified' | 'sealed';

export interface GameStateSnapshot {
  screen: GameScreen;
  outcome: 'none' | 'ratified' | 'rejected';
  score: number;
  lives: number;
  maxLives: number;
  energy: number;
  maxEnergy: number;
  distortion: number;
  articleIndex: number;
  totalArticles: number;
  scaleState: SectionState;
  clauseState: SectionState;
  selectedComparisonId: string | null;
  selectedClauseId: string | null;
  attempts: number;
  correctChecks: number;
  muted: boolean;
  paused: boolean;
  player: {
    energy: number;
    integrity: number;
    articlesSealed: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectComparison(optionId: string): void;
  selectClause(optionId: string): void;
  sealSection(section: 'scale' | 'clause'): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
