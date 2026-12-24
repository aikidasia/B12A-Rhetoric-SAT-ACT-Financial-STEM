export type SlotId = 'thesis' | 'body1' | 'body2' | 'counterclaim' | 'proofread';

export type ScreenState = 'title' | 'playing' | 'gameover';

export interface Weakness {
  id: string;
  label: string;
  detail: string;
  impact: 'HIGH' | 'MED' | 'LOW';
  points: number;
  fixed: boolean;
  fixedSummary: string;
}

export interface OutlineCard {
  id: string;
  slotType: SlotId;
  title: string;
  snippet: string;
  improvedSnippet: string;
  quality: 'strong' | 'weak';
  qualityNote: string;
  weakness?: Omit<Weakness, 'fixed'>;
}

export interface BackupQuote {
  id: string;
  sourceTag: string;
  quote: string;
  targetSlots: SlotId[];
  used: boolean;
}

export interface EssayPrompt {
  id: string;
  examTag: string;
  title: string;
  promptText: string;
  cards: OutlineCard[];
  backupQuotes: Omit<BackupQuote, 'used'>[];
}

export interface SlotSpec {
  id: SlotId;
  label: string;
  shortLabel: string;
  color: string;
  colorSoft: string;
  defaultMinutes: number;
  minMinutes: number;
  maxMinutes: number;
  idealMin: number;
  idealMax: number;
}

export interface PlacedSlotState {
  slotId: SlotId;
  cardId: string | null;
  minutes: number;
  weakness: Weakness | null;
  jammed: boolean;
  jamReason: string | null;
  jamResolvedWith: string | null;
}

export interface ScoreBreakdown {
  outlineScore: number;
  outlineMax: number;
  outlineDetails: string[];
  pacingScore: number;
  pacingMax: number;
  pacingDetails: string[];
  revisionScore: number;
  revisionMax: number;
  revisionDetails: string[];
  baseTotal: number;
  multiplier: number;
  multiplierLabel: string;
  inGracePeriod: boolean;
  graceSeconds: number;
  timeRemainingSeconds: number;
  finalScore: number;
  grade: string;
  gradeColor: string;
}

export interface SavedProfile {
  schemaVersion: number;
  bestScore: number;
  sprintsCompleted: number;
  bestGrade: string;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    timeRemaining: number;
    graceSeconds: number;
    inGracePeriod: boolean;
    revisionTokens: number;
    backupTokens: number;
    placedCount: number;
    totalMinutes: number;
    activeJamSlot: SlotId | null;
    promptId: string;
    player: { x: number; y: number; placedCount: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startSprint(promptIndex?: number): void;
  lockInBlueprint(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
