export type StationId = 'evidence' | 'stats' | 'syntax' | 'forum';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface StationProgress {
  completed: boolean;
  solvedCount: number;
  totalCount: number;
}

export interface DossierGameState {
  screen: GameScreen;
  activeStation: StationId | 'brief' | 'help' | null;
  score: number;
  lives: number;
  attempts: number;
  firstTryCorrect: number;
  published: boolean;
  stations: Record<StationId, StationProgress>;
  unlockedFindings: string[];
  player: {
    rank: string;
    readyToPublish: boolean;
  };
}

export interface GameHandle {
  state: DossierGameState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  openStation(station: StationId | 'brief' | 'help' | null): void;
  resetRun(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
