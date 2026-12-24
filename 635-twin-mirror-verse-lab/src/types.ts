export type ScreenState = 'title' | 'playing' | 'gameover';

export type LabStep = 1 | 2 | 3 | 4; // 1: Mirror, 2: Classify, 3: Theme, 4: Exhibit Resolved

export type LiteraryDevice =
  | 'paradox'
  | 'oxymoron'
  | 'synecdoche'
  | 'metonymy'
  | 'conceit';

export interface DeviceMeta {
  id: LiteraryDevice;
  label: string;
  shortHint: string;
}

export interface ThemeOption {
  id: string;
  title: string;
  description: string;
  isCorrect: boolean;
  feedback: string;
}

export interface ExhibitData {
  id: string;
  roman: string;
  title: string;
  line: string;
  source: string;
  device: LiteraryDevice;
  deviceExplanation: string;
  moodColors: [string, string, string]; // [primaryInk, secondaryInk, goldAccent]
  literalOptions: string[];
  correctLiteralIndex: number;
  figurativeOptions: string[];
  correctFigurativeIndex: number;
  mirrorFeedback: string;
  themes: ThemeOption[];
  curatorNote: string;
}

export interface PersistedProgress {
  bestScore: number;
  completedRuns: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  resonance: number;
  lives: number;
  exhibitIndex: number;
  totalExhibits: number;
  step: LabStep;
  attempts: number;
  correctActions: number;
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
