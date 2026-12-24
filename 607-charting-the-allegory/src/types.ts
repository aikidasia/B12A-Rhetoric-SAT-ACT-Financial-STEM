export type PlaneType = 'surface' | 'allegory';
export type NodeCategory = 'character' | 'setting' | 'motif';

export interface MapNodeDef {
  id: string;
  label: string;
  plane: PlaneType;
  category: NodeCategory;
  icon: string;
  /** Normalized x in [0.10, 0.90] across the map canvas */
  nx: number;
  /** Normalized y in [0.18, 0.82] within its respective plane */
  ny: number;
  /** Concise scholarly clue shown in the marginalia strip on hover/select */
  clue: string;
  /** For surface nodes, the id of the matching allegory node */
  targetId?: string;
}

export interface CodexEntry {
  title: string;
  subtitle: string;
  era: string;
  epigraph: string;
  paragraphs: string[];
  conceitSummary: string;
}

export interface AllegoryMapDef {
  id: string;
  index: number;
  shortTitle: string;
  title: string;
  subtitle: string;
  conceitTheme: string;
  surfacePlaneLabel: string;
  allegoryPlaneLabel: string;
  nodes: MapNodeDef[];
  codex: CodexEntry;
}

export interface LinkRay {
  id: string;
  surfaceId: string;
  allegoryId: string;
  verified: boolean;
  /** 0 -> 1 animation progress for botanical bloom along verified ray */
  bloomProgress: number;
  /** Creation timestamp in sim seconds */
  createdAt: number;
}

export interface BloomPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'petal' | 'leaf' | 'spark';
}

export interface SmudgeStain {
  x: number;
  y: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
  seed: number;
}

export interface SavedMapProgress {
  completed: boolean;
  bestIntegrity: number;
}

export interface GameSaveData {
  schemaVersion: number;
  unlockedMapCount: number;
  completedMaps: Record<string, SavedMapProgress>;
  unlockedCodexIds: string[];
  currentMapIndex: number;
}

export interface GameSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  mapIndex: number;
  mapId: string;
  mapTitle: string;
  integrity: number;
  verifiedCount: number;
  pendingCount: number;
  totalPairs: number;
  unlockedMaps: number;
  unlockedCodex: number;
  codexOpen: boolean;
  mapCompleteOpen: boolean;
  muted: boolean;
  player: {
    selectedNodeId: string | null;
    hoveredNodeId: string | null;
    completedMapsCount: number;
  };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectMap(index: number): void;
  verifyLinks(): void;
  linkNodes(surfaceId: string, allegoryId: string): boolean;
  openCodex(mapIndex?: number): void;
  closeCodex(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
