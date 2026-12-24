export type CircuitType = 'deductive' | 'inductive';

export type DeductiveVerdict = 'valid_sound' | 'valid_unsound' | 'invalid';

export type InductiveVerdict = 'strong' | 'hasty';

export type GameMode = 'shift' | 'endless';

export type ScreenState = 'title' | 'playing' | 'shift_clear' | 'gameover';

export type StepPhase = 'route' | 'deductive_eval' | 'inductive_eval' | 'feedback' | 'animating';

export interface InductiveMetrics {
  sampleSize: string;
  diversity: 'High' | 'Medium' | 'Low';
  biasRisk: 'Low' | 'Moderate' | 'High';
  /** 0..100 probability gauge needle target */
  confidence: number;
}

export interface ArgumentItem {
  id: string;
  tier: 1 | 2 | 3;
  circuit: CircuitType;
  premises: string[];
  conclusion: string;
  deductiveVerdict?: DeductiveVerdict;
  inductiveVerdict?: InductiveVerdict;
  inductiveMetrics?: InductiveMetrics;
  tag: string;
  explanation: string;
}

export interface FeedbackInfo {
  outcome: 'correct' | 'error' | 'bypass';
  title: string;
  detail: string;
  tag: string;
  pointsAwarded: number;
  speedBonus: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  highestShift: number;
  totalProcessed: number;
  totalCorrect: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  mode: GameMode;
  shift: number;
  score: number;
  highScore: number;
  streak: number;
  bestStreak: number;
  multiplier: number;
  lives: number;
  maxLives: number;
  processed: number;
  shiftTarget: number;
  bypassCharges: number;
  maxBypassCharges: number;
  phase: StepPhase;
  currentArgumentId: string | null;
  player: {
    activeCircuit: CircuitType | 'bus' | 'sandbox';
    streak: number;
    score: number;
  };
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
