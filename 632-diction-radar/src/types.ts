export type ToneId =
  | 'wry'
  | 'sardonic'
  | 'elegiac'
  | 'ambivalent'
  | 'pragmatic'
  | 'caustic'
  | 'detached'
  | 'reverent'
  | 'earnest'
  | 'melancholic';

export interface ToneDescriptor {
  id: ToneId;
  label: string;
  shortTag: string;
  definition: string;
  accent: string;
  glow: string;
}

export interface PassageToken {
  /** Unique selectable group index within the passage */
  groupId: number;
  /** Rendered text including any trailing punctuation */
  text: string;
  /** Whether this token belongs to a selectable word/phrase */
  selectable: boolean;
  /** Whether this token is part of the true tonal pivot phrase */
  isPivot: boolean;
}

export interface PassageData {
  id: string;
  title: string;
  source: string;
  openingTone: string;
  /** Raw passage with [[pivot phrase]] wrapped in double brackets */
  annotatedText: string;
  targetTone: ToneId;
  /** Concise editorial breakdown revealed on lock */
  breakdown: string;
  /** Subtle hint if the player picks the wrong pivot word */
  pivotHint: string;
  /** Subtle hint if the player picks the wrong tone descriptor */
  toneHint: string;
}

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface PassageResult {
  passageId: string;
  targetTone: ToneId;
  pivotText: string;
  attempts: number;
  firstTry: boolean;
  pointsEarned: number;
  revealed: boolean;
}

export interface SavedStats {
  schemaVersion: number;
  bestScore: number;
  runsCompleted: number;
  masteredTones: ToneId[];
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    passageIndex: number;
    totalPassages: number;
    multiplier: number;
    accuracy: number;
    selectedGroupId: number | null;
    selectedTone: ToneId | null;
    locked: boolean;
    player: {
      selectedWord: string | null;
      selectedTone: ToneId | null;
      multiplier: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
