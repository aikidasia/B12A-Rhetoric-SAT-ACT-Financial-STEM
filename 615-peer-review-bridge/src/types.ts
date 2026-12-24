export type ScreenMode = 'title' | 'playing' | 'summary' | 'victory' | 'gameover';

export type CasePhase = 'map' | 'link' | 'filter' | 'bridge' | 'rebuttal';

export type BridgeType =
  | 'direct_refutation'
  | 'partial_qualification'
  | 'independent_confirmation';

export type SpanRole = 'neutral' | 'thesis' | 'scope';

export interface AbstractSegment {
  id: string;
  text: string;
  role: SpanRole;
}

export interface AuthorAbstract {
  author: string;
  journal: string;
  year: number;
  methodTag: string;
  segments: AbstractSegment[];
}

export interface ClaimSlot {
  id: string;
  label: string;
  shortText: string;
  expectedDataId: string;
}

export interface DataPointChip {
  id: string;
  label: string;
  shortText: string;
  targetClaimId: string;
  effect: 'supports' | 'qualifies' | 'contradicts';
}

export interface MethodologyClash {
  title: string;
  badge: string;
  description: string;
  /** Shifts the raw slider value to show how methodology alters the apparent overlap */
  sliderShift: number;
  /** Target overlap zone [min, max] on -100..100 scale AFTER clash calibration */
  targetRange: [number, number];
  /** Hint shown if slider is outside targetRange */
  calibrationHint: string;
}

export interface CandidateCard {
  id: string;
  text: string;
  isExtreme: boolean;
  rejectReason: string;
}

export interface RebuttalOption {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
}

export interface RebuttalChallenge {
  prompt: string;
  timeLimitSec: number;
  options: RebuttalOption[];
}

export interface CaseData {
  id: string;
  number: number;
  title: string;
  discipline: string;
  difficulty: 'Introductory' | 'Intermediate' | 'Nuanced' | 'Advanced' | 'Master';
  author1: AuthorAbstract;
  author2: AuthorAbstract;
  claimSlots: ClaimSlot[];
  dataPoints: DataPointChip[];
  methodologyClash: MethodologyClash;
  candidates: CandidateCard[];
  correctBridge: BridgeType;
  bridgeExplanation: string;
  rebuttal: RebuttalChallenge;
}

export interface SavedProgress {
  schemaVersion: number;
  bestScore: number;
  casesCompleted: number[];
  bestAccuracy: number;
}

export interface LinkAnchorPair {
  fromEl: HTMLElement;
  toEl: HTMLElement;
  color: string;
  dashed?: boolean;
  strength: number;
}

export interface GamePublicState {
  screen: ScreenMode;
  phase: CasePhase;
  caseIndex: number;
  totalCases: number;
  score: number;
  bestScore: number;
  lives: number;
  maxLives: number;
  accuracy: number;
  rebuttalTimer: number;
  sliderValue: number;
  clashActive: boolean;
  mappedCount: number;
  linkedCount: number;
  discardedExtremeCount: number;
  selectedBridge: BridgeType | null;
  player: {
    credibility: number;
    streak: number;
  };
}

export interface GameHandle {
  state: GamePublicState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startCase?(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
