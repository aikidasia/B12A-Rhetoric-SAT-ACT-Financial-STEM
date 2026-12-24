export interface ProseSegment {
  text: string;
  role?: 'old' | 'new';
  unstable?: boolean;
}

export interface SentenceVariant {
  voiceLabel: string;
  oldConcept: string;
  oldDisplay: string;
  newConcept: string;
  newDisplay: string;
  segments: ProseSegment[];
}

export interface SentenceNodeData {
  id: number; // 1..6
  variants: [SentenceVariant, SentenceVariant];
  correctVariant: 0 | 1;
  initialVariant: 0 | 1;
  unstableTerm?: string;
  unstableIntervalSec?: number;
}

export interface ParagraphData {
  id: string;
  shortTitle: string;
  title: string;
  discipline: string;
  topicConcept: string;
  topicDisplay: string;
  sentences: SentenceNodeData[];
}

export interface UnstableRuntime {
  nodeIndex: number; // 0..5
  timerSec: number;
  intervalSec: number;
  warningSec: number;
  isWarning: boolean;
  lastFlippedAtSec: number;
}

export interface CircuitEvaluation {
  nodeLinked: boolean[];       // true if continuous flow reaches & passes through node i
  nodeStalled: boolean[];      // true for the exact node where flow stalls in red
  bridgeActive: boolean[];     // length 5: true if live flow crosses bridge i -> i+1
  bridgeLocalMatch: boolean[]; // length 5: true if i.new === (i+1).old regardless of upstream
  connectedCount: number;      // 0..6 continuous nodes powered
  isComplete: boolean;
  firstStallIndex: number;     // -1 if complete, else 0..5
}

export type ScreenState = 'title' | 'playing' | 'gameover';

export interface SavedProgress {
  schemaVersion: number;
  highScore: number;
  completedIds: string[];
  lastParagraphIndex: number;
}

export interface GamePublicState {
  screen: ScreenState;
  score: number;
  highScore: number;
  lives: number;
  paragraphIndex: number;
  paragraphTitle: string;
  connectedCount: number;
  flips: number;
  elapsedSec: number;
  isComplete: boolean;
  firstStallIndex: number;
  variants: number[];
  player: {
    x: number;
    y: number;
    connectedCount: number;
  };
}

export interface GameHandle {
  state: GamePublicState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  flipSentence(index: number): void;
  selectParagraph(index: number): void;
  solveCurrent(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
