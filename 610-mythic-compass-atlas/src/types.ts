export type ThresholdId = 'call' | 'mentor' | 'abyss' | 'transformation' | 'return';

export type ArchetypeId = 'hero' | 'mentor' | 'guardian' | 'trickster' | 'shadow';

export type GameScreen = 'title' | 'playing' | 'case_complete' | 'gameover';

export type OwlMood = 'idle' | 'applaud' | 'quizzical';

export interface ThresholdInfo {
  id: ThresholdId;
  label: string;
  shortLabel: string;
  roman: string;
  accent: string;
  description: string;
}

export interface ArchetypeInfo {
  id: ArchetypeId;
  label: string;
  shortLabel: string;
  spritePath: string;
  keyHint: string;
  description: string;
}

export interface StoryNode {
  id: string;
  title: string;
  excerpt: string;
  characterCue: string;
  threshold: ThresholdId;
  archetype: ArchetypeId;
  isSubverted: boolean;
  isAdvanced?: boolean;
  scholarNote: string;
  hint: string;
}

export interface StoryCase {
  id: string;
  era: string;
  workTitle: string;
  protagonist: string;
  difficulty: 'Classical' | 'Intermediate' | 'Advanced' | 'Master';
  timeBonusOnClear: number;
  nodes: StoryNode[];
}

export interface PlacedNode {
  node: StoryNode;
  threshold: ThresholdId;
  placedAt: number;
  wasSubversionBonus: boolean;
}

export interface ToastMessage {
  kind: 'success' | 'subversion' | 'scramble' | 'bonus';
  title: string;
  body: string;
  expiresAt: number;
}

export interface SaveData {
  highScore: number;
  casesCompleted: number;
  bestStreak: number;
}

export interface GameSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  streak: number;
  bestStreak: number;
  timeRemaining: number;
  caseIndex: number;
  totalCases: number;
  currentCase: StoryCase;
  unplacedNodes: StoryNode[];
  placedNodes: PlacedNode[];
  selectedNodeId: string | null;
  selectedArchetype: ArchetypeId | null;
  subversionTagged: boolean;
  wheelAngle: number;
  alignedThreshold: ThresholdId;
  owlMood: OwlMood;
  scrambling: boolean;
  scrambleSeed: number;
  muted: boolean;
  correctCount: number;
  mistakeCount: number;
  subversionsFound: number;
  casesCleared: number;
  endReason: 'victory' | 'timeout' | null;
  toast: ToastMessage | null;
  lastTimePopup: { text: string; id: number } | null;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    streak: number;
    timeRemaining: number;
    caseIndex: number;
    placedCount: number;
    remainingCount: number;
    player: { x: number; y: number; wheelAngle: number; alignedThreshold: ThresholdId };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectNode(nodeId: string): void;
  selectArchetype(archetype: ArchetypeId): void;
  toggleSubversion(): void;
  rotateWheel(deltaSectors: number): void;
  attemptPlace(threshold: ThresholdId): boolean;
  nextCase(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
