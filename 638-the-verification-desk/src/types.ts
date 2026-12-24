export type GameScreen = 'title' | 'playing' | 'verdict' | 'gameover';

export type DecisionType = 'publish' | 'hold' | 'kill';

export type PhraseIssueType = 'editorializing' | 'unattributed' | 'sensationalized';

export interface EditablePhrase {
  id: string;
  original: string;
  neutral: string;
  issueType: PhraseIssueType;
  reason: string;
  fixed: boolean;
}

export interface SourceEntry {
  id: string;
  name: string;
  role: string;
  status: 'anonymous' | 'on-record' | 'official-doc';
  independent: boolean;
  summary: string;
}

export interface CorroborationResult {
  success: boolean;
  newSource?: SourceEntry;
  note: string;
  costSeconds: number;
}

export interface PhotoEvidence {
  imagePath: string;
  caption: string;
  exif: {
    timestamp: string;
    location: string;
    lighting: string;
    sourceTag: string;
  };
  isManipulatedOrRecycled: boolean;
  mismatchReason?: string;
  inspected: boolean;
  flaggedRemoved: boolean;
}

export interface AudioClipEvidence {
  speaker: string;
  durationLabel: string;
  draftQuote: string;
  fullTranscript: string;
  isOutOfContext: boolean;
  contextIssueReason?: string;
  fixedQuote?: string;
  inspected: boolean;
  contextRestored: boolean;
}

export interface StoryCase {
  id: string;
  wireCode: string;
  receivedTime: string;
  district: string;
  urgency: 'BREAKING' | 'URGENT' | 'DEVELOPING';
  headline: string;
  /** Draft segments: plain strings or phrase IDs referencing `phrases` */
  bodySegments: Array<string | { phraseId: string }>;
  phrases: EditablePhrase[];
  initialSources: SourceEntry[];
  needsCorroboration: boolean;
  corroborationResult: CorroborationResult;
  photo: PhotoEvidence;
  audioClip?: AudioClipEvidence;
  /** What the optimal editorial action is */
  idealDecision: 'publish' | 'kill';
  /** Rival newsroom speed in % per second */
  rivalSpeedPerSec: number;
  /** What FlashWire prints if they scoop you first */
  rivalHeadline: string;
  /** Whether FlashWire gets burned (retraction) if they publish before corroboration */
  rivalGetsBurned: boolean;
  /** Published clean headline for ticker */
  cleanHeadline: string;
  /** Retraction headline if player publishes with errors */
  retractionHeadline: string;
  /** Onboarding hint for the Managing Editor */
  deskNote: string;
}

export interface ChecklistState {
  attribution: boolean;
  corroboration: boolean;
  photoVerified: boolean;
  neutralLanguage: boolean;
}

export interface CaseOutcome {
  caseId: string;
  headline: string;
  decision: 'publish' | 'kill';
  grade: 'CLEAN' | 'FLAWED' | 'KILLED_BAD' | 'KILLED_GOOD' | 'SCOOP_WIN';
  trustDelta: number;
  beatRival: boolean;
  rivalBurned: boolean;
  issuesCaught: string[];
  issuesMissed: string[];
  summary: string;
}

export interface ActiveCaseState {
  caseData: StoryCase;
  sources: SourceEntry[];
  phrases: EditablePhrase[];
  photo: PhotoEvidence;
  audioClip?: AudioClipEvidence;
  corroborationRequested: boolean;
  corroborationPendingTimer: number;
  corroborationResolved: boolean;
  corroborationFailed: boolean;
  corroborationNote: string | null;
  checklist: ChecklistState;
  rivalProgress: number; // 0 to 100
  rivalScooped: boolean;
  elapsedOnCase: number;
}

export interface TickerItem {
  id: number;
  tag: 'LIVE' | 'LEDGER' | 'FLASHWIRE' | 'CORRECTION' | 'ALERT';
  text: string;
}

export interface SaveData {
  bestTrust: number;
  bestGrade: string;
  shiftsCompleted: number;
  totalCleanReports: number;
}

export interface GameSnapshot {
  screen: GameScreen;
  score: number;
  publicTrust: number;
  lives: number;
  caseIndex: number;
  totalCases: number;
  shiftTimeRemaining: number;
  rivalProgress: number;
  corroborationResolved: boolean;
  corroborationFailed: boolean;
  cleanPublished: number;
  retractions: number;
  badKills: number;
  goodKills: number;
  scoopsWon: number;
  player: {
    activeCaseId: string | null;
    publicTrust: number;
  };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(): void;
  getActiveCase(): ActiveCaseState | null;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
