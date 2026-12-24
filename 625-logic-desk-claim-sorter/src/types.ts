export type FallacyId =
  | 'post_hoc'
  | 'tu_quoque'
  | 'appeal_ignorance'
  | 'equivocation'
  | 'moving_goalposts'
  | 'survivorship_bias';

export type MediaType = 'podcast' | 'oped' | 'chart';

export type CorrectionKind = 'correct' | 'ad_hominem' | 'weak';

export interface CorrectionOption {
  id: string;
  text: string;
  kind: CorrectionKind;
  feedback: string;
}

export interface ClaimTemplate {
  id: string;
  mediaType: MediaType;
  source: string;
  headline: string;
  claim: string;
  fallacy: FallacyId;
  explanation: string;
  corrections: [CorrectionOption, CorrectionOption, CorrectionOption];
}

export interface FallacyDef {
  id: FallacyId;
  key: string;
  name: string;
  shortName: string;
  hint: string;
  color: string;
  glow: string;
}

export type CardStage = 'inspect' | 'correct' | 'clearing' | 'failed';

export interface ActiveCardSnapshot {
  uid: number;
  template: ClaimTemplate;
  stage: CardStage;
  progress: number; // 0 = left spawn, 1 = right gate
  timeLeft: number;
  maxTime: number;
  isBreaking: boolean;
  shuffledCorrections: CorrectionOption[];
  wrongTagAttempts: number;
}

export interface RebuttalClogSnapshot {
  uid: number;
  hitsLeft: number;
  maxHits: number;
  xNorm: number;
}

export type GameScreen = 'title' | 'playing' | 'paused' | 'shift_clear' | 'gameover';

export interface MissedEntry {
  headline: string;
  fallacy: FallacyId;
  reason: string;
}

export interface HudSnapshot {
  screen: GameScreen;
  shift: number;
  score: number;
  highScore: number;
  credibility: number;
  maxCredibility: number;
  streak: number;
  bestStreak: number;
  clearedInShift: number;
  shiftTarget: number;
  totalAudited: number;
  totalCorrect: number;
  accuracy: number;
  peerCharges: number;
  maxPeerCharges: number;
  peerCooldown: number;
  peerCooldownMax: number;
  breakingActive: boolean;
  breakingTimer: number;
  clogsCount: number;
  focusedCard: ActiveCardSnapshot | null;
  activeCardsCount: number;
  muted: boolean;
  missedLog: MissedEntry[];
  lastShiftBonus: number;
}

export interface FeedbackBanner {
  tone: 'success' | 'error' | 'warn' | 'peer';
  title: string;
  detail: string;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    phase: GameScreen;
    score: number;
    lives: number;
    credibility: number;
    shift: number;
    streak: number;
    accuracy: number;
    clogsCount: number;
    activeCardsCount: number;
    peerCharges: number;
    player: {
      focusedCardId: number | null;
      focusedStage: CardStage | null;
      focusedFallacy: FallacyId | null;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  tagFallacy(id: FallacyId): void;
  pickCorrection(index: number): void;
  usePeerReview(): void;
  clearClog(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
