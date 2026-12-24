export type ClauseType =
  | 'spine'
  | 'participial'
  | 'absolute'
  | 'appositive'
  | 'subordinate';

export type ModifierType = Exclude<ClauseType, 'spine'>;

export type GameScreen = 'title' | 'playing' | 'gameover';
export type GamePhase = 'strip' | 'repair' | 'paraphrase' | 'verified';

export interface RepairSpec {
  id: string;
  /** The erroneous word/phrase initially embedded in the clause */
  wrongText: string;
  /** The grammatically correct replacement */
  correctText: string;
  /** All options presented to the player (must include correctText) */
  options: string[];
  /** Concise grammatical rule explanation shown after repair */
  ruleExplanation: string;
  /** Short diagnostic prompt for Phase 2 */
  prompt: string;
}

export interface ClauseSegment {
  id: string;
  type: ClauseType;
  /** Plain text; if repair is present, contains `{repair}` placeholder */
  text: string;
  /** Short tag displayed when collapsed in the truss */
  shortLabel?: string;
  /** Grammar hint for Phase 1 */
  hint?: string;
  /** Optional Phase 2 agreement error inside this segment */
  repair?: RepairSpec;
}

export interface ParaphraseOption {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
}

export interface LevelData {
  id: string;
  index: number;
  title: string;
  sourceMeta: string;
  skeletonPreview: string;
  segments: ClauseSegment[];
  paraphrases: ParaphraseOption[];
}

export interface SaveData {
  schemaVersion: number;
  currentLevelIndex: number;
  score: number;
  totalAttempts: number;
  correctAttempts: number;
  completedLevels: string[];
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: GamePhase;
  levelIndex: number;
  totalLevels: number;
  score: number;
  lives: number;
  accuracy: number;
  remainingModifiers: number;
  remainingRepairs: number;
  precisionBonus: number;
  player: {
    levelTitle: string;
    selectedClauseId: string | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
