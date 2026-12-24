export type StakeholderId = 'vance' | 'morales' | 'chen' | 'okafor';

export type SentimentTier = 'opposed' | 'undecided' | 'consensus';

export type CardQuality = 'strong' | 'weak' | 'brittle' | 'mismatched';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type PlayPhase = 'twist' | 'crafting' | 'debrief';

export interface StakeholderConfig {
  id: StakeholderId;
  name: string;
  role: string;
  portraitFrame: number;
  initialSentiment: number;
  priority: string;
  accentColor: number;
}

export interface StakeholderState extends StakeholderConfig {
  sentiment: number;
  tier: SentimentTier;
}

export interface BriefCard {
  id: string;
  kind: 'concession' | 'evidence';
  text: string;
  quality: CardQuality;
  feedbackTag: string;
}

export interface TwistEvent {
  id: string;
  kicker: string;
  title: string;
  description: string;
  impacts: Partial<Record<StakeholderId, number>>;
}

export interface PolicyRound {
  id: string;
  roundNumber: number;
  policyTitle: string;
  policySummary: string;
  speakerId: StakeholderId;
  objection: string;
  sympatheticIds: StakeholderId[];
  twist?: TwistEvent;
  concessions: BriefCard[];
  evidences: BriefCard[];
  strongFeedback: string;
  partialFeedback: string;
  brittleFeedback: string;
  weakFeedback: string;
}

export interface BriefOutcome {
  roundNumber: number;
  policyTitle: string;
  combinedSentence: string;
  verdict: 'gavel' | 'partial' | 'pushback';
  verdictTitle: string;
  verdictKicker: string;
  analysis: string;
  deltas: Record<StakeholderId, number>;
  credibilityDelta: number;
  scoreDelta: number;
  gavelStrike: boolean;
}

export interface GameSnapshot {
  screen: GameScreen;
  phase: PlayPhase;
  roundIndex: number;
  totalRounds: number;
  score: number;
  lives: number; // Credibility seals remaining (0-3)
  maxLives: number;
  gavelCount: number;
  avgConsensus: number;
  consensusSeats: number;
  won: boolean;
  player: {
    selectedConcessionId: string | null;
    selectedEvidenceId: string | null;
  };
  stakeholders: Record<StakeholderId, { sentiment: number; tier: SentimentTier }>;
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewSession(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
