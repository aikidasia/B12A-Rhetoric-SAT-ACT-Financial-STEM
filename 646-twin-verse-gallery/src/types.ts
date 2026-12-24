export type ScreenState = 'title' | 'playing' | 'gameover';

export type WingId = 'winter' | 'ambition' | 'memory';

export type SynthesisZoneId = 'imagery' | 'philosophy' | 'form';

export type LineTag = 'imagery' | 'attitude' | 'form' | 'resolution';

export interface PoemLine {
  text: string;
  tag: LineTag;
  note: string;
}

export interface Poem {
  id: 'A' | 'B';
  title: string;
  poetAlias: string;
  formLabel: string;
  toneLabel: string;
  lines: PoemLine[];
}

export interface ComparisonToken {
  id: string;
  label: string;
  subtext: string;
  zone: SynthesisZoneId;
  poemALines: number[]; // 0-indexed line indices in Poem A
  poemBLines: number[]; // 0-indexed line indices in Poem B
  curatorInsight: string;
}

export interface ThesisOption {
  id: string;
  text: string;
  isComparative: boolean;
  feedback: string;
}

export interface ThesisSlot {
  id: string;
  roleLabel: string;
  promptHint: string;
  options: ThesisOption[];
}

export interface Exhibition {
  id: WingId;
  wingNumber: string;
  subject: string;
  wingTitle: string;
  subtitle: string;
  accentHex: string;
  poemA: Poem;
  poemB: Poem;
  tokens: ComparisonToken[];
  thesisSlots: ThesisSlot[];
  curatorPlaqueSummary: string;
}

export interface SaveData {
  schemaVersion: number;
  unlockedWings: WingId[];
  completedWings: WingId[];
  bestScore: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  player: {
    wingId: WingId;
    phase: 'grid' | 'thesis' | 'complete';
    placedTokens: number;
    totalTokens: number;
    unlockedCount: number;
    completedCount: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startExhibition(wingId?: WingId): void;
  placeToken(tokenId: string, zoneId: SynthesisZoneId): boolean;
  selectThesisOption(slotIndex: number, optionId: string): void;
  submitThesis(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
