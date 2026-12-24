export type RhetoricalRole = 'setup' | 'contrast' | 'resolution';

export type ScreenMode = 'title' | 'playing' | 'summary' | 'gameover';

export interface FunctionChip {
  id: string;
  label: string;
  shortCode: string;
  role: RhetoricalRole;
  description: string;
}

export interface SentenceNodeData {
  id: string;
  index: number;
  text: string;
  /** Role color for this node's outgoing/incoming circuit trace */
  role: RhetoricalRole;
  /** Static label shown when node is NOT a socket (e.g. "ESTABLISH PREMISE") */
  fixedLabel: string;
  /** Whether this sentence is an interactive target socket to solve */
  isTarget?: boolean;
  /** Required chip ID if isTarget is true */
  correctChipId?: string;
  /** Helpful logical hints keyed by wrong chip ID, plus a default fallback hint */
  hints?: Record<string, string>;
  defaultHint?: string;
  /** Explanation shown in the post-circuit analytical summary */
  analysisNote: string;
}

export interface PassageCircuit {
  id: string;
  code: string;
  title: string;
  domain: string;
  difficulty: 'STANDARD' | 'ADVANCED' | 'EXPERT';
  sentences: SentenceNodeData[];
  /** Candidate chip IDs offered in the tray for this passage (4 chips) */
  trayChipIds: string[];
  /** Overall structural thesis printed on the lock-in summary report */
  overallBlueprint: string;
}

export interface SavedProgress {
  schemaVersion: number;
  bestScore: number;
  bestAccuracy: number;
  bestStreak: number;
  completedIds: string[];
}

export interface NodeAnchor {
  id: string;
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  role: RhetoricalRole;
  isTarget: boolean;
  isSolved: boolean;
  isActiveTarget: boolean;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  subScreen: ScreenMode;
  score: number;
  lives: number;
  streak: number;
  maxStreak: number;
  attempts: number;
  correctPlacements: number;
  accuracy: number;
  levelIndex: number;
  totalLevels: number;
  activeSocketIndex: number;
  solvedSocketsInLevel: number;
  totalSocketsInLevel: number;
  muted: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  submitChip(chipId: string): boolean;
  nextLevel(): void;
  restart(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
