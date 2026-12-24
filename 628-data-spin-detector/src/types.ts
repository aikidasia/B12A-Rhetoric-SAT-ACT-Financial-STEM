export type SpinCategory =
  | 'relative_vs_absolute'
  | 'cherry_picked_dates'
  | 'loaded_verbs';

export type SegmentKind = SpinCategory | 'neutral';

export type ViewMode = 'framed' | 'raw';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface DataPoint {
  label: string;
  value: number;
  isShock?: boolean;
}

export interface BriefSegment {
  id: string;
  text: string;
  kind: SegmentKind;
  neutralReplacement?: string;
  explanation: string;
  isCrashInjection?: boolean;
}

export interface PolicyBrief {
  side: 'left' | 'right';
  outlet: string;
  stanceLabel: string;
  accent: 'bullish' | 'bearish';
  headlineSegments: BriefSegment[];
  bodySegments: BriefSegment[];
  framedStartIdx: number;
  framedEndIdx: number;
  framedYMin: number;
  framedYMax: number;
  chartCaptionFramed: string;
  chartDistortionHint: string;
}

export interface MarketCrashEvent {
  headline: string;
  subhead: string;
  shockPoint: DataPoint;
  targetSide: 'left' | 'right';
  injectedSegment: BriefSegment;
  updatedCaptionFramed: string;
}

export interface CaseData {
  id: string;
  shift: number; // 0 = tutorial, 1..3 = timed shifts
  caseNumberLabel: string;
  topic: string;
  unit: string;
  rawYMin: number;
  rawYMax: number;
  dataPoints: DataPoint[];
  briefs: [PolicyBrief, PolicyBrief];
  crashEvent?: MarketCrashEvent;
  frontPageHeadline: string;
  frontPageSubhead: string;
  frontPageLead: string;
  isTutorial?: boolean;
}

export interface SaveRecord {
  schemaVersion: number;
  bestScore: number;
  bestAccuracy: number;
  highestShiftCleared: number;
  casesPublished: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  timeLeft: number;
  maxTime: number;
  shift: number;
  caseIndex: number;
  totalCasesInShift: number;
  viewMode: ViewMode;
  flaggedCount: number;
  totalSpinCount: number;
  mistakes: number;
  streak: number;
  botCharges: number;
  crashActive: boolean;
  crashTriggered: boolean;
  caseCleared: boolean;
  shiftOutcome: 'none' | 'cleared' | 'timeout';
  player: {
    selectedSegmentId: string | null;
    accuracy: number;
    byline: string;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(shiftNum?: number): void;
  toggleView(): void;
  useBot(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
