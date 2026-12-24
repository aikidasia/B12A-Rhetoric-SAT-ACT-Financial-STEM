export type GameScreen = 'title' | 'playing' | 'gameover';

export type FailureTag =
  | 'Optimal'
  | 'Still redundant'
  | 'Passive bloat'
  | 'Still wordy'
  | 'Dropped key meaning'
  | 'Broken grammar';

export interface PuzzleOption {
  id: string;
  text: string;
  isOptimal: boolean;
  meaningScore: number; // 100 = complete & grammatical; < 75 = meaning loss or broken grammar
  failureTag: FailureTag;
  explanation: string;
}

export interface Puzzle {
  id: string;
  journalTag: string;
  category: 'Redundancy' | 'Passive Bloat' | 'Wordy Preposition' | 'Modifier Bloat';
  original: string;
  redundantSpans: string[]; // exact substrings in original to strike through on reveal
  trimmedWords: string[];   // words that burst into confetti letters on correct edit
  options: PuzzleOption[];
}

export interface ActiveOption extends PuzzleOption {
  letter: 'A' | 'B' | 'C' | 'D';
  wordCount: number;
}

export interface ConfettiLetter {
  char: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  vRot: number;
  size: number;
  color: string;
  bgColor: string;
  alpha: number;
  life: number;
  maxLife: number;
  flutterPhase: number;
}

export interface InkSplatter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface FloatingCallout {
  text: string;
  x: number;
  y: number;
  vy: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  scale: number;
}

export interface StampEffect {
  active: boolean;
  label: string;
  sublabel: string;
  elapsed: number;
  duration: number;
  x: number;
  y: number;
  rotation: number;
  color: string;
}

export interface ScaleVisualState {
  originalWords: number;
  previewWords: number | null;
  previewLabel: string | null;
  verdict: 'idle' | 'preview' | 'balanced' | 'overweight' | 'underweight';
  verdictText: string;
  meaningPct: number | null; // null while hovering/idle (unknown), 0..100 after verdict
  wordCountDisplay: number;
}

export interface LifetimeStats {
  highScore: number;
  bestStreak: number;
  totalEdited: number;
  totalWordsTrimmed: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  timeLeft: number;
  streak: number;
  bestStreak: number;
  correctCount: number;
  attemptsCount: number;
  accuracy: number;
  wordsTrimmed: number;
  puzzleIndex: number;
  puzzleId: string;
  highScore: number;
  muted: boolean;
  lives: number;
  player: {
    streak: number;
    score: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectOption(index: number): void;
  startShift(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
