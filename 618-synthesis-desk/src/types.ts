export type ScreenState = 'title' | 'playing' | 'gameover';

export type CardColor = 'coral' | 'teal' | 'amber' | 'indigo' | 'sage';

export interface ResearchCard {
  id: string;
  tag: string;
  color: CardColor;
  text: string;
  relevant: boolean;
}

export interface SentenceOption {
  id: 'A' | 'B' | 'C' | 'D';
  text: string;
  isCorrect: boolean;
  editorialNote: string;
}

export interface SynthesisBrief {
  id: string;
  topic: string;
  goalPrefix: string;
  actionVerb: string;
  goalSuffix: string;
  checklistVerbLabel: string;
  cards: [ResearchCard, ResearchCard, ResearchCard, ResearchCard, ResearchCard];
  options: [SentenceOption, SentenceOption, SentenceOption, SentenceOption];
}

export interface SavedStats {
  schemaVersion: number;
  bestScore: number;
  gamesCompleted: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  round: number;
  totalRounds: number;
  streak: number;
  bestStreak: number;
  firstTryCount: number;
  verbsHighlighted: number;
  cleanFilters: number;
  verbHighlighted: boolean;
  crossedCardIds: string[];
  smudgedOptionIds: string[];
  solved: boolean;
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
