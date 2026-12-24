export type FrameLayer = 'outer' | 'middle' | 'inner';

export type Reliability = 'firsthand' | 'secondhand' | 'thirdhand';

export interface ArchiveDoc {
  id: string;
  stackId: string;
  drawerIndex: number;
  layer: FrameLayer;
  layerLabel: string;
  title: string;
  narrator: string;
  dateLabel: string;
  /** Calendar slot key this document belongs to on the Timeline (e.g., "Oct 14") */
  calendarDate: string;
  reliability: Reliability;
  /** HTML snippet with <mark> highlights for key clues */
  excerptHtml: string;
  /** Short analytical note on how this framing layer filters or biases the truth */
  framingNote: string;
  spriteKey: 'sleeve_outer' | 'sleeve_middle' | 'sleeve_inner';
}

export interface DocStack {
  id: string;
  code: string;
  drawerIndex: number;
  /** Initial grid column (0..3) and row (0..1) on the 2D archival desk */
  gridCol: number;
  gridRow: number;
  /** Ordered outer -> inner layers */
  docs: ArchiveDoc[];
}

export interface ContradictionDef {
  id: string;
  drawerIndex: number;
  title: string;
  /** The two document IDs whose placement on the timeline exposes this contradiction */
  docIds: [string, string];
  /** Calendar date slots that bleed crimson ink */
  bleedDates: string[];
  explanation: string;
  literaryConcept: string;
}

export interface DrawerDef {
  index: number;
  roman: string;
  name: string;
  subtitle: string;
  calendarDates: string[];
  stacks: DocStack[];
  contradictions: ContradictionDef[];
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  currentDrawer: number;
  unlockedDrawers: number;
  resolvedContradictions: string[];
  peeledStackIds: Record<string, number>;
  pinnedDates: Record<string, string[]>;
  timelineOpen: boolean;
  inspectedDocId: string | null;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  openDrawer(drawerIndex: number): void;
  peelStack(stackId: string): boolean;
  pinDocToDate(docId: string, dateKey: string): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
