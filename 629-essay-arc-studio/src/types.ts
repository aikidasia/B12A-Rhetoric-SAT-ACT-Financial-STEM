export type RadarAxisKey =
  | 'voice'
  | 'specificity'
  | 'turningPoint'
  | 'reflection'
  | 'arc';

export interface RadarAxes {
  voice: number;        // 0..100 Authentic Voice
  specificity: number;  // 0..100 Concrete Specificity
  turningPoint: number; // 0..100 Turning-Point Focus
  reflection: number;   // 0..100 Earned Reflection
  arc: number;          // 0..100 Narrative Arc
}

export type ParagraphRole =
  | 'Opening Hook'
  | 'Turning-Point Scene'
  | 'Reflection & Growth'
  | 'Closing Insight';

export type RevisionQuality = 'strong' | 'tell_heavy' | 'cliche';

export interface RevisionChoice {
  id: string;
  quality: RevisionQuality;
  label: string;
  text: string;
  marginNote: string;
  mentorFeedback: string;
  radarDelta: Partial<RadarAxes>;
  arcLift: number; // 0..100 beat elevation on the narrative-arc curve
}

export interface ParagraphBlock {
  id: string;
  role: ParagraphRole;
  initialText: string;
  needsRevision: boolean;
  diagnosisHint: string;
  initialMarginNote?: string;
  initialArcLevel: number; // 0..100
  choices: RevisionChoice[];
}

export interface EssayDraft {
  id: string;
  title: string;
  studentName: string;
  topicTag: string;
  promptCue: string;
  baseRadar: RadarAxes;
  paragraphs: ParagraphBlock[];
}

export interface CompletedDraftRecord {
  draftId: string;
  title: string;
  studentName: string;
  authenticityScore: number;
  perfectFirstTry: boolean;
}

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface SavedStudioRecords {
  schemaVersion: number;
  bestScore: number;
  bestDraftsInSession: number;
  bestAuthenticity: number;
  totalDraftsRefined: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  timeRemaining: number;
  sessionDuration: number;
  draftsCompleted: number;
  activeDraftIndex: number;
  activeDraftTitle: string;
  selectedParagraphId: string | null;
  radarAxes: RadarAxes;
  authenticityAvg: number;
  targetThreshold: number;
  coffeeActive: boolean;
  coffeeRemaining: number;
  coffeeCooldown: number;
  coffeeReady: boolean;
  printerJammed: boolean;
  printerClicksRemaining: number;
  muted: boolean;
  paused: boolean;
  player: {
    x: number;
    y: number;
    draftsCompleted: number;
    streak: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  triggerPrinterJam(): void;
  activateCoffee(): boolean;
  startSession(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
