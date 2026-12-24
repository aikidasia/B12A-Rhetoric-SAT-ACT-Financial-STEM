export type GameScreen = 'title' | 'playing' | 'gameover';
export type GameMode = 'forge' | 'atlas' | 'excavate';

export interface MorphemeRoot {
  id: string;
  label: string;       // e.g., "luc"
  origin: string;      // e.g., "Latin lux / lucis"
  meaning: string;     // e.g., "light, shine"
  chapterId: string;
  /** Normalized atlas coordinates (0..1) */
  ax: number;
  ay: number;
  accentColor: string;
}

export interface MorphemeAffix {
  id: string;
  label: string;       // e.g., "e- ... -ate"
  shortTag: string;    // e.g., "e- / -ate"
  meaning: string;     // e.g., "out + to make"
  chapterId: string;
}

export interface WordEntry {
  id: string;
  word: string;
  pos: string;         // "ADJECTIVE" | "VERB" | "NOUN"
  definition: string;
  rootId: string;
  secondaryRootId?: string;
  affixId: string;
  chapterId: string;
  formula: string;     // e.g., "e- (out) + luc (light) + -ate (make)"
  etymologyNote: string;
  exampleSentence: string;
  /** Angle in degrees from root star in Atlas */
  atlasAngle: number;
  /** Normalized radial distance from root star in Atlas */
  atlasDist: number;
}

export interface ExcerptWordTarget {
  id: string;
  word: string;          // exact matched word in passage (case-insensitive)
  rootId: string;
  rootChoices: string[]; // root IDs
  meaningChoices: string[];
  correctMeaningIndex: number;
  breakdown: string;
}

export interface ExcerptEntry {
  id: string;
  chapterId: string;
  title: string;
  discipline: string;    // e.g., "Natural Philosophy", "Literary Criticism"
  sourceLabel: string;   // e.g., "Treatise on Optics, 18th c. style"
  text: string;          // contains target words wrapped in [[word]] markers
  targets: ExcerptWordTarget[];
}

export interface ChapterDef {
  id: string;
  roman: string;
  title: string;
  subtitle: string;
  rootIds: string[];
  affixIds: string[];
}

export interface SaveData {
  schemaVersion: number;
  score: number;
  streak: number;
  bestStreak: number;
  forgedIds: string[];
  excavatedIds: string[];
  currentChapterId: string;
  muted: boolean;
}

export interface GameHandleState {
  screen: GameScreen;
  mode: GameMode;
  score: number;
  lives: number;
  streak: number;
  forgedCount: number;
  totalWords: number;
  excavatedCount: number;
  totalExcavations: number;
  chapterId: string;
  currentTargetWord: string | null;
  player: {
    x: number;
    y: number;
    slottedRoot: string | null;
    slottedAffix: string | null;
  };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setMode(mode: GameMode): void;
  selectChapter(chapterId: string): void;
  attemptFuse(rootId: string, affixId: string): { success: boolean; hint?: string };
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
