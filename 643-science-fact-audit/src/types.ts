export type AuditCriterion = 'species' | 'sampleSize' | 'causation' | 'effectSize';

export type StampVerdict = 'overclaim' | 'verified';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface AbstractSegment {
  text: string;
  criterion?: AuditCriterion;
  note?: string;
}

export interface AuditCase {
  id: string;
  outlet: string;
  headline: string;
  subhead: string;
  journal: string;
  year: number;
  studyTitle: string;
  abstractSegments: AbstractSegment[];
  /** Criteria that the viral headline overclaims or distorts. Empty => accurately reported (VERIFIED). */
  flagged: Record<AuditCriterion, boolean>;
  accurateHeadline: string;
  explanation: string;
  breakingEligible?: boolean;
}

export interface AuditSelection {
  species: boolean;
  sampleSize: boolean;
  causation: boolean;
  effectSize: boolean;
}

export interface CaseOutcome {
  verdictCorrect: boolean;
  perfect: boolean;
  strikeAdded: boolean;
  reason: string;
  pointsAwarded: number;
  playerVerdict: StampVerdict | 'timeout';
  expectedVerdict: StampVerdict;
  mismatchedCriteria: AuditCriterion[];
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  strikes: number;
  maxStrikes: number;
  casesAudited: number;
  perfectAudits: number;
  streak: number;
  bestStreak: number;
  isBreakingLeak: boolean;
  leakTimeLeft: number;
  leakTimeMax: number;
  inFeedback: boolean;
  muted: boolean;
  currentCaseId: string | null;
  player: {
    selection: AuditSelection;
    lastVerdict: StampVerdict | 'timeout' | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  toggleCriterion(criterion: AuditCriterion): void;
  slamStamp(verdict: StampVerdict): void;
  nextCase(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
