export type SlotCategory = 'bluf' | 'metric' | 'action' | 'exec';

export type ScreenState = 'title' | 'playing' | 'gameover';

export interface DraftTile {
  id: string;
  category: SlotCategory;
  /** Shortened/crisp version shown once placed in the BLUF grid */
  blufText: string;
  /** Text displayed inline inside the messy email draft */
  draftText: string;
  /** Helpful micro-tip if dropped in the wrong slot */
  wrongSlotHint: string;
}

export interface ToneTrap {
  id: string;
  /** Passive-aggressive or bloated original phrase in the draft */
  passiveText: string;
  /** Calm, professional replacement once clicked/trimmed */
  cleanText: string;
  /** Short coaching note shown on trim */
  coachNote: string;
}

export interface ExecUpdateData {
  execRole: string;
  execName: string;
  avatarPath: string;
  alertMessage: string;
  /** Trigger after this many tiles are placed OR after triggerSeconds elapsed on this memo */
  triggerAfterPlacements: number;
  triggerSeconds: number;
  tile: DraftTile;
}

export type DraftSegment =
  | { type: 'text'; content: string }
  | { type: 'tile'; tileId: string }
  | { type: 'tone'; trapId: string };

export interface MemoScenario {
  id: string;
  shortLabel: string;
  from: string;
  to: string;
  messySubject: string;
  blufTitle: string;
  draftWordCount: number;
  blufWordCount: number;
  baselineMeters: {
    clarity: number;
    conciseness: number;
    tone: number;
  };
  paragraphs: DraftSegment[][];
  tiles: DraftTile[];
  toneTraps: ToneTrap[];
  execUpdate: ExecUpdateData;
}

export interface MemoRunResult {
  memoId: string;
  title: string;
  completed: boolean;
  beforeClarity: number;
  afterClarity: number;
  beforeConcise: number;
  afterConcise: number;
  beforeTone: number;
  afterTone: number;
  execHandled: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    memoIndex: number;
    memosCompleted: number;
    timeRemaining: number;
    clarity: number;
    conciseness: number;
    tone: number;
    execUpdateActive: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  restart(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
