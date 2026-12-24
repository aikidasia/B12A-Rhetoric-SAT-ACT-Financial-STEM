export interface SyllableVariant {
  text: string;
  syllables: number;
}

export interface PoemLine {
  lineNumber: number;
  rhyme: string;
  targetSyllables: number;
  text: string;
  endWord: string;
  /** If true, this line starts as an interactive blueprint slot. */
  isSlot: boolean;
  /** Draft variants for interactive syllable calibration (only when isSlot=true). */
  variants?: SyllableVariant[];
  /** Index into variants that starts selected (non-matching so player calibrates). */
  initialVariantIndex?: number;
  /** Normalized emotional tension value [0.1, 1.0] for the Thematic Tension Graph. */
  tension: number;
}

export interface StanzaGroup {
  name: string;
  schemeLabel: string;
  startLine: number;
  endLine: number;
  isPostVolta?: boolean;
}

export interface ReflectionChoice {
  text: string;
  isCorrect: boolean;
  feedback: string;
}

export interface PoemBlueprint {
  id: string;
  shortName: string;
  formName: string;
  title: string;
  schemeSummary: string;
  meterNote: string;
  voltaLine: number;
  voltaPrompt: string;
  voltaSuccessNote: string;
  /** Coaching hints when clicking before or after the volta line. */
  beforeVoltaHint: string;
  afterVoltaHint: string;
  tensionStartLabel: string;
  tensionEndLabel: string;
  stanzas: StanzaGroup[];
  lines: PoemLine[];
  availableTiles: string[];
  reflection: {
    question: string;
    choices: ReflectionChoice[];
  };
}

export type GamePhase = 'title' | 'tiling' | 'volta' | 'reflection' | 'complete';

export interface SlotRuntimeState {
  placedRhyme: string | null;
  variantIndex: number;
  locked: boolean;
}

export interface SaveData {
  schemaVersion: number;
  completedIds: string[];
  score: number;
  lastLevelIndex: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    phase: GamePhase;
    levelIndex: number;
    levelId: string;
    score: number;
    lives: number;
    lockedSlots: number;
    totalSlots: number;
    voltaPinned: boolean;
    completedCount: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel(index: number): void;
  solveCurrentTiling(): void;
  pinVolta(lineNumber: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
