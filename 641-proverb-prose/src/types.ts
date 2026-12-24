export type RegisterType = 'formal' | 'conversational' | 'slang';

export type IllustrationKey =
  | 'illus_bridge'
  | 'illus_scales'
  | 'illus_compass'
  | 'illus_lantern'
  | 'illus_hourglass'
  | 'illus_quill'
  | 'illus_teacup'
  | 'illus_mountain';

export interface IdiomCardData {
  id: string;
  idiom: string;
  register: RegisterType;
  registerLabel: string;
  illustration: IllustrationKey;
  internationalOrigin: string;
  internationalEquiv: string;
  meaningHint: string;
  /** Shown if a player mistakenly drops a scenario onto this card */
  trapFeedback: string;
}

export interface ScenarioSlipData {
  id: string;
  contextTag: string;
  targetRegister: 'formal' | 'conversational';
  targetRegisterLabel: string;
  promptText: string;
  literalTrapNote?: string;
  correctCardId: string;
  /** Optional card-specific feedback for tempting traps */
  specificWrongFeedback?: Record<string, string>;
  successFeedback: string;
}

export interface RoundData {
  number: number;
  title: string;
  subtitle: string;
  timeLimitSeconds: number;
  cards: IdiomCardData[];
  slips: ScenarioSlipData[];
}

export type GameScreen = 'title' | 'playing' | 'round_complete' | 'gameover' | 'victory';

export interface PersistedProgress {
  bestScore: number;
  highestRound: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  strikes: number;
  maxStrikes: number;
  round: number;
  totalRounds: number;
  timeLeft: number;
  timeLimit: number;
  streak: number;
  coffeeCups: number;
  coffeeCharge: number;
  coffeeActiveRemaining: number;
  matchedCount: number;
  totalSlips: number;
  player: {
    x: number;
    y: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  startRound(roundIndex: number): void;
  submitMatch(slipId: string, cardId: string): boolean;
  activateCoffeeBoost(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
