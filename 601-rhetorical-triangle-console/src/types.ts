export type DialKey = 'speaker' | 'audience' | 'purpose' | 'exigence' | 'context';

export type AudienceId = 'lawmakers' | 'students' | 'townhall' | 'dockworkers';

export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export type RoundPhase = 'calibrate' | 'draft' | 'disruption' | 'result';

export interface DialOption {
  id: string;
  label: string;
  tag: string;
}

export interface AudienceProfile {
  id: AudienceId;
  name: string;
  shortName: string;
  mood: string;
  coreValues: string;
  toneCue: string;
  accentHex: string;
}

export interface SpeechCard {
  id: string;
  title: string;
  excerpt: string;
  appeal: string; // e.g., "Ethos · Precedent", "Pathos · Urgency", "Logos · Audit"
  bestFor: AudienceId;
  secondaryFor?: AudienceId;
  feedbackHit: string;
  feedbackMiss: string;
}

export interface DisruptionEvent {
  kind: 'news_flash' | 'rival_challenger';
  headline: string;
  source: string;
  detail: string;
  forcedAudience: AudienceId;
  timeLimitSec: number;
}

export interface ScenarioData {
  id: string;
  tier: 1 | 2 | 3;
  blueprintUnlockOvations?: number;
  title: string;
  subtitle: string;
  dateline: string;
  briefingExcerpt: string;
  clues: Record<DialKey, string>;
  dials: Record<DialKey, DialOption[]>;
  correctDials: Record<DialKey, string>;
  primaryAudience: AudienceId;
  audiences: AudienceProfile[];
  openings: SpeechCard[];
  evidences: SpeechCard[];
  disruption: DisruptionEvent;
  hecklerQuotes: Record<AudienceId, string>;
  editorialCritiques: Record<AudienceId, string>;
  ovationQuote: string;
}

export interface DeliveryResult {
  alignmentPct: number;
  dialScorePct: number;
  draftScorePct: number;
  tier: 'ovation' | 'measured' | 'heckle';
  pointsEarned: number;
  headline: string;
  quote: string;
  explanation: string;
  unlockedBlueprintTitle?: string;
}

export interface SaveProgress {
  schemaVersion: number;
  bestScore: number;
  totalOvations: number;
  unlockedBlueprints: string[];
  completedScenarios: string[];
}

export interface GameSnapshot {
  screen: GameScreen;
  phase: RoundPhase;
  score: number;
  lives: number;
  maxLives: number;
  ovations: number;
  streak: number;
  scenarioIndex: number;
  scenarioId: string;
  scenarioTitle: string;
  activeAudience: AudienceId;
  dialsLocked: boolean;
  dialAccuracy: number;
  fulcrumTilt: number; // -1 to +1 (0 = balanced)
  resonance: number; // 0 to 1
  disruptionActive: boolean;
  disruptionRemainingSec: number;
  player: {
    rank: string;
    credibility: number;
    unlockedBlueprints: number;
  };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startCampaign(): void;
  triggerDisruptionNow?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
