export type RubricCriterion = 'thesis' | 'evidence' | 'organization' | 'style';

export type ClinicScreen = 'title' | 'playing' | 'gameover';

export type DraftPhase = 'diagnose' | 'stamp' | 'stamped';

export type ParagraphId = 'p1' | 'p2' | 'p3';

export interface DraftParagraph {
  id: ParagraphId;
  label: string;
  text: string;
  flawSegment?: string;
}

export interface FeedbackOption {
  id: string;
  text: string;
  kind: 'actionable' | 'vague' | 'surface';
  mentorNudge?: string;
}

export interface RubricScores {
  thesis: number;
  evidence: number;
  organization: number;
  style: number;
}

export interface DraftCase {
  id: string;
  studentName: string;
  grade: string;
  genre: string;
  title: string;
  paragraphs: DraftParagraph[];
  initialRubric: RubricScores;
  flawParagraphId: ParagraphId;
  flawCriterion: RubricCriterion;
  correctOptionId: string;
  pinLabel: string;
  revisedPreview: string;
  stampedSummary: string;
  options: FeedbackOption[];
  hints: {
    wrongParagraph: Record<ParagraphId, string>;
    wrongCriterion: string;
  };
}

export interface CaseResult {
  caseId: string;
  title: string;
  criterion: RubricCriterion;
  pinLabel: string;
  attempts: number;
  firstTry: boolean;
}

export interface PersistedRecord {
  schemaVersion: number;
  bestScore: number;
  sessionsCompleted: number;
  bestAccuracy: number;
}

export interface GameStateSnapshot {
  screen: ClinicScreen;
  score: number;
  lives: number;
  caseIndex: number;
  totalCases: number;
  phase: DraftPhase;
  starsEarned: number;
  selectedParagraph: ParagraphId | null;
  selectedCriterion: RubricCriterion | null;
  selectedOptionId: string | null;
  rubric: RubricScores;
  player: {
    x: number;
    y: number;
    stampArmed: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startClinic(): void;
  selectParagraph(id: ParagraphId): void;
  selectCriterion(criterion: RubricCriterion): void;
  selectOption(optionId: string): void;
  submitDiagnosis(): boolean;
  applyStamp(): boolean;
  nextDraft(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
