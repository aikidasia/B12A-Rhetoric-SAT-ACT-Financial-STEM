export type CueTag = 'hyperbole' | 'understatement' | 'literal';

export type VerdictIntent = 'satire' | 'genuine';

export type ComicTool = 'exaggeration' | 'incongruity' | 'reversal' | 'parody' | 'none';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface EvidenceCue {
  id: string;
  /** Exact deadpan phrase shown in Literal mode */
  literalText: string;
  /** Satirical intent subtext revealed under the X-Ray lens */
  xrayText: string;
  /** Short editorial margin note shown in X-Ray mode */
  marginNote: string;
  /** Ground-truth cue classification */
  correctTag: CueTag;
}

export interface PassageSegment {
  type: 'text' | 'cue';
  text?: string;
  cueId?: string;
}

export interface EssayCase {
  id: string;
  caseNumber: string;
  publication: string;
  issueDate: string;
  headline: string;
  xrayHeadline: string;
  byline: string;
  paragraphs: PassageSegment[][];
  cues: Record<string, EvidenceCue>;
  correctIntent: VerdictIntent;
  correctTool: ComicTool;
  targetOptions: string[];
  correctTargetIndex: number;
  criticNote: string;
}

export interface CaseEvaluation {
  caseId: string;
  headline: string;
  intentCorrect: boolean;
  toolCorrect: boolean;
  targetCorrect: boolean;
  cuesCorrect: number;
  cuesTotal: number;
  pointsEarned: number;
  maxPoints: number;
  stampLabel: string;
  isPerfect: boolean;
}

export interface PersistentRecord {
  bestScore: number;
  bestAccuracy: number;
  stacksCompleted: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  player: {
    caseIndex: number;
    totalCases: number;
    xrayActive: boolean;
    taggedCount: number;
    totalCues: number;
    submitted: boolean;
    accuracy: number;
  };
  bestScore: number;
  muted: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  toggleXray(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
