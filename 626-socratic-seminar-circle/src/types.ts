export type ScreenMode = 'title' | 'playing' | 'gameover';

export type PeerId = 'maya' | 'devon' | 'priya' | 'leo' | 'hana';

export type MoveCategory =
  | 'clarify'
  | 'evidence'
  | 'assumption'
  | 'connect'
  | 'nudge'
  | 'curveball'
  | 'closed';

export type ClaimQuality = 'superficial' | 'emerging' | 'nuanced';

export interface PeerProfile {
  id: PeerId;
  name: string;
  role: string;
  accentColor: string;
  spritePath: string;
  /** Angle around the roundtable in degrees (0 = right, -90 = top) */
  seatAngleDeg: number;
}

export interface MoveOption {
  id: string;
  category: MoveCategory;
  label: string;
  prompt: string;
  depthDelta: number;
  isBreakthrough: boolean;
  isSpecial?: boolean;
  responderId: PeerId;
  peerResponse: string;
  facilitatorFeedback: string;
  transcriptInsight?: string;
}

export interface SeminarTurn {
  id: string;
  speakerId: PeerId;
  claimQuality: ClaimQuality;
  claimText: string;
  options: MoveOption[];
}

export interface SeminarTopic {
  id: string;
  badge: string;
  title: string;
  textATitle: string;
  textBTitle: string;
  conclusionTitle: string;
  conclusionSummary: string;
  turns: SeminarTurn[];
}

export interface IdeaLink {
  id: string;
  fromPeerId: PeerId;
  toPeerId: PeerId;
  category: MoveCategory;
  color: string;
  isBreakthrough: boolean;
  isShallow: boolean;
  progress: number; // 0 -> 1 animation progress
  pulsePhase: number;
}

export interface TranscriptEntry {
  turnNumber: number;
  speakerName: string;
  responderName: string;
  moveCategory: MoveCategory;
  moveLabel: string;
  facilitatorPrompt: string;
  insightText: string;
  depthGain: number;
  isBreakthrough: boolean;
}

export interface SkillCounts {
  clarify: number;
  evidence: number;
  assumption: number;
  connect: number;
  catalyst: number;
  closed: number;
}

export interface SeminarSnapshot {
  screen: ScreenMode;
  score: number;
  depth: number;
  maxDepth: number;
  topicId: string;
  topicIndex: number;
  turnIndex: number;
  turnsTaken: number;
  awaitingContinue: boolean;
  activeSpeakerId: PeerId;
  lastResponderId: PeerId | null;
  skills: SkillCounts;
  transcriptCount: number;
  completedTopics: string[];
  player: {
    role: string;
    depth: number;
    breakthroughs: number;
  };
}

export interface GameHandle {
  state: SeminarSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startSeminar(topicIndex?: number): void;
  chooseMove(optionIndex: number): void;
  nextTurn(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
