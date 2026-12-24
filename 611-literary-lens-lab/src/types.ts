export type LensId = 'historical' | 'psychological' | 'socioeconomic';

export type LineLensTag = LensId | 'neutral';

export type ThesisQuality = 'coherent' | 'mixed' | 'overgeneralized' | 'summary';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface LensConfig {
  id: LensId;
  index: number;
  name: string;
  shortName: string;
  badgeCode: string;
  color: string;
  glowColor: string;
  tintBg: string;
  tintBorder: string;
  socketBaseAngle: number; // Radians in turret local space
  waveFreq: number;
  promptQuestion: string;
  focusMarkers: string;
}

export interface ExcerptLine {
  id: string;
  text: string;
  primaryLens: LineLensTag;
  calloutTag: string;
  lensNote: string;
  mismatchHint: string;
}

export interface ThesisOption {
  id: string;
  text: string;
  quality: ThesisQuality;
  mixedLens?: LensId;
  feedback: string;
  baseScore: number;
}

export interface ExcerptData {
  id: string;
  index: number;
  title: string;
  author: string;
  yearSetting: string;
  featuredLens: LensId;
  contextBrief: string;
  lines: ExcerptLine[];
  theses: Record<LensId, ThesisOption[]>;
  takeaways: Record<LensId, string>;
}

export interface EvidenceBreakdownItem {
  lineId: string;
  text: string;
  calloutTag: string;
  status: 'strong' | 'missed';
  explanation: string;
}

export interface BreakdownReport {
  excerptId: string;
  excerptTitle: string;
  lensId: LensId;
  thesis: ThesisOption;
  evidenceItems: EvidenceBreakdownItem[];
  foundCount: number;
  totalKeyCount: number;
  mismatchAttempts: number;
  mixedLensDetected: boolean;
  coherenceScore: number;
  grade: 'S' | 'A' | 'B' | 'C';
  takeaway: string;
}

export interface SavedProgress {
  schemaVersion: number;
  bestScore: number;
  totalScore: number;
  completedAnalyses: Record<string, { grade: string; score: number }>;
  lastExcerptIndex: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  player: {
    excerptIndex: number;
    activeLens: LensId;
    selectedEvidenceCount: number;
    requiredEvidenceCount: number;
    selectedThesisId: string | null;
    showingBreakdown: boolean;
    completedCount: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setLens(lens: LensId): void;
  selectExcerpt(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
