export type RelationType = 'continue' | 'contrast' | 'cause' | 'example';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface TransitionChoice {
  word: string;
  isCorrect: boolean;
  isSynonymTrap: boolean;
}

export interface RelayQuestion {
  id: string;
  sentenceA: string;
  sentenceB: string;
  relation: RelationType;
  choices: [TransitionChoice, TransitionChoice, TransitionChoice, TransitionChoice];
  trapNote: string;
  explanation: string;
}

export interface BusChannel {
  index: number;
  label: string;
  question: RelayQuestion;
  shuffledChoices: TransitionChoice[];
  step: 1 | 2;
  taggedRelation: RelationType | null;
  eliminatedIndices: number[];
  wrongPickedIndices: number[];
  locked: boolean;
  stability: number;
  maxStability: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  lives: number;
  round: number;
  streak: number;
  maxStreak: number;
  solvedCount: number;
  activeBusIndex: number;
  busCount: number;
  step: 1 | 2;
  stability: number;
  jamTimer: number;
  player: {
    shields: number;
    combo: number;
    activeRelation: RelationType | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  restart(): void;
  selectArrow(relation: RelationType): void;
  selectWord(index: number): void;
  switchBus(index: number): void;
}

export const RELATION_META: Record<
  RelationType,
  { label: string; glyph: string; colorHex: string; colorNum: number; shortDesc: string }
> = {
  continue: {
    label: 'CONTINUE',
    glyph: '→',
    colorHex: '#00f0ff',
    colorNum: 0x00f0ff,
    shortDesc: 'Addition / Similarity',
  },
  contrast: {
    label: 'CONTRAST',
    glyph: '⇄',
    colorHex: '#ff3d8b',
    colorNum: 0xff3d8b,
    shortDesc: 'Pivot / Opposition',
  },
  cause: {
    label: 'CAUSE',
    glyph: '⇒',
    colorHex: '#ffb800',
    colorNum: 0xffb800,
    shortDesc: 'Effect / Consequence',
  },
  example: {
    label: 'EXAMPLE',
    glyph: '↘',
    colorHex: '#00ff88',
    colorNum: 0x00ff88,
    shortDesc: 'Narrow / Illustrate',
  },
};

declare global {
  interface Window {
    game?: GameHandle;
  }
}
