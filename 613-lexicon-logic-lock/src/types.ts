export type ScreenState = 'title' | 'playing' | 'gameover';

export type StepPhase = 'clue' | 'direction' | 'vocab' | 'resolved' | 'timeout';

export type LogicDirection = 'positive' | 'negative' | 'neutral';

export type PaceMode = 'calm' | 'standard' | 'blitz';

export interface PassageSegment {
  type: 'text' | 'clue' | 'blank';
  text?: string;
  clueId?: string;
  isTargetClue?: boolean;
  distractorHint?: string;
}

export interface VocabChoice {
  id: string;
  word: string;
  partOfSpeech: string;
  isCorrect: boolean;
  trapType?: string;
  reason: string;
}

export interface PassageItem {
  id: string;
  domain: string;
  title: string;
  difficulty: 'Standard' | 'Honors' | 'Master';
  segments: PassageSegment[];
  clueExplanation: string;
  direction: LogicDirection;
  directionReason: string;
  choices: VocabChoice[];
  precisionExplanation: string;
}

export interface RoundRecord {
  passageId: string;
  title: string;
  domain: string;
  solved: boolean;
  timedOut: boolean;
  timeUsed: number;
  mistakes: number;
  eliminatedCount: number;
  pointsEarned: number;
  correctWord: string;
}

export interface SavedStats {
  highScore: number;
  sessionsCompleted: number;
  bestAccuracy: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  highScore: number;
  lives: number;
  confidence: number;
  streak: number;
  maxStreak: number;
  round: number;
  totalRounds: number;
  step: StepPhase;
  paceMode: PaceMode;
  timeLeft: number;
  maxTime: number;
  muted: boolean;
  paused: boolean;
  player: {
    confidence: number;
    streak: number;
    solved: number;
    total: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startSession(mode?: PaceMode): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
