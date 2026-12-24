export type PassageId = 'A' | 'B';

export type QuoteCategory = 'strong_evidence' | 'weak_anecdote' | 'fallacy';

export type OutlineSlotKey = 'strongest_evidence' | 'weakest_reasoning' | 'comparative_point';

export type DeskPhase = 'briefs' | 'scales' | 'outline';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface QuoteDef {
  id: string;
  passage: PassageId;
  text: string;
  category: QuoteCategory;
  fallacyName?: string;
  idealSlots: OutlineSlotKey[];
  explanation: string;
}

export interface PassageParagraph {
  before: string;
  quoteId: string;
  after: string;
}

export interface PassageData {
  id: PassageId;
  authorTitle: string;
  stanceLabel: string;
  headline: string;
  paragraphs: PassageParagraph[];
}

export interface CriterionScores {
  evidence: number; // 1..5
  logic: number;    // 1..5
  fallacy: number;  // 1..5 (higher = better avoidance of bias/fallacies)
}

export interface CaseData {
  id: string;
  caseNumber: number;
  docketNumber: string;
  title: string;
  topicTag: string;
  promptSummary: string;
  passageA: PassageData;
  passageB: PassageData;
  quotes: QuoteDef[];
  winner: PassageId;
  expertScores: {
    A: CriterionScores;
    B: CriterionScores;
  };
  expertSummary: string;
  winnerRationale: string;
  loserWeakness: string;
}

export interface LockedQuote {
  quoteId: string;
  playerCategory: QuoteCategory;
}

export interface CaseWorkState {
  caseIndex: number;
  phase: DeskPhase;
  scores: {
    A: CriterionScores;
    B: CriterionScores;
  };
  lockedQuotes: Record<string, LockedQuote>;
  outline: Record<OutlineSlotKey, string | null>;
  selectedVerdict: PassageId | null;
  activeQuotePopoverId: string | null;
  activeOutlineSlot: OutlineSlotKey | null;
}

export interface CaseEvaluation {
  caseId: string;
  totalScore: number; // 0..100
  verdictPoints: number; // 0..40
  rubricPoints: number; // 0..30
  lockerPoints: number; // 0..15
  outlinePoints: number; // 0..15
  verdictCorrect: boolean;
  rankTitle: string;
  playerWinner: PassageId;
  expertWinner: PassageId;
  quoteAudits: Array<{
    quote: QuoteDef;
    locked: boolean;
    playerCategory: QuoteCategory | null;
    categoryCorrect: boolean;
  }>;
  outlineAudits: Array<{
    slot: OutlineSlotKey;
    label: string;
    quoteId: string | null;
    strongMatch: boolean;
    feedback: string;
  }>;
}

export interface SavedProgress {
  schemaVersion: number;
  completedCaseIds: string[];
  bestScores: Record<string, number>;
  highestTotalScore: number;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    player: {
      caseIndex: number;
      phase: DeskPhase;
      lockedCount: number;
      outlineCount: number;
      verdict: PassageId | null;
    };
    casesCompleted: number;
    muted: boolean;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectCase(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
