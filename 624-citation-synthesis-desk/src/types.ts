export type Methodology =
  | 'Longitudinal Cohort'
  | 'Meta-Analysis'
  | 'Randomized Controlled Trial'
  | 'Qualitative Ethnography'
  | 'Case Study'
  | 'Cross-Sectional Survey';

export type CredibilityTier =
  | 'High — Peer-Reviewed Rigor'
  | 'Moderate — Limited Scope'
  | 'Preliminary — Small Sample';

export type RelationType = 'corroborates' | 'complicates' | 'contradicts';

export interface SourceData {
  id: string;
  code: string;
  authors: string;
  year: number;
  shortAuthor: string;
  title: string;
  shortTitle: string;
  venue: string;
  peerReviewed: boolean;
  abstract: string;
  limitation: string;
  sampleSummary: string;
  expectedMethodology: Methodology;
  expectedCredibility: CredibilityTier;
  methodologyHint: string;
  credibilityHint: string;
  themeGroup: 'cooling' | 'equity' | 'counter';
}

export interface CardState {
  id: string;
  /** Normalized desk coordinates (0..1 within playable desk area) */
  nx: number;
  ny: number;
  /** Computed screen pixel coordinates (center of card) */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Smooth visual velocity/lift */
  lift: number;
  targetNx: number | null;
  targetNy: number | null;
  taggedMethodology: Methodology | null;
  taggedCredibility: CredibilityTier | null;
  methodologyCorrect: boolean;
  credibilityCorrect: boolean;
  feedbackText: string;
  feedbackTone: 'neutral' | 'good' | 'hint';
  clusterId: string | null;
}

export interface ThreadLink {
  id: string;
  fromId: string;
  toId: string;
  type: RelationType;
  valid: boolean;
  feedback: string;
  createdAt: number;
}

export interface EvidenceCluster {
  id: string;
  label: string;
  sourceIds: string[];
  color: string;
  solidifiedAt: number;
}

export interface ArgumentPillar {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  requirementText: string;
  thesisContribution: string;
  supportingCodes: string[];
  unlocked: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  taggedCount: number;
  totalSources: number;
  validThreadsCount: number;
  clustersCount: number;
  pillarsUnlocked: number;
  totalPillars: number;
  completed: boolean;
  selectedCardId: string | null;
  linkMode: boolean;
  player: {
    x: number;
    y: number;
    selectedCardId: string | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  resetDesk(): void;
  selectCard(id: string | null): void;
  tagCard(id: string, methodology?: Methodology, credibility?: CredibilityTier): void;
  connectCards(fromId: string, toId: string, type: RelationType): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
