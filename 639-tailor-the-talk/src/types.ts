export type ScreenState = 'title' | 'playing' | 'upgrade' | 'gameover';

export type DialKey = 'jargon' | 'signposts' | 'hook' | 'evidence';

export type JargonOption = 'low' | 'balanced' | 'high';
export type SignpostOption = 'minimal' | 'roadmap' | 'interactive';
export type HookOption = 'data_shock' | 'story_analogy' | 'live_demo';
export type EvidenceOption = 'benchmarks' | 'budget_roi' | 'real_world';

export interface DialSelection {
  jargon: JargonOption;
  signposts: SignpostOption;
  hook: HookOption;
  evidence: EvidenceOption;
}

export interface DialOptionDef {
  id: string;
  label: string;
  shortLabel: string;
}

export interface DialCategoryDef {
  key: DialKey;
  title: string;
  options: DialOptionDef[];
}

export interface SegmentDef {
  name: string;
  callout: string;
  durationRatio: number; // fraction of room duration
  /** Optional emphasis multiplier per dial during this segment */
  dialWeights: Record<DialKey, number>;
  /** Optional slight shift in preferred option during specific segments */
  bonusPreference?: Partial<DialSelection>;
}

export interface HecklerChoice {
  text: string;
  quality: 'best' | 'ok' | 'miss';
  feedback: string;
}

export interface HecklerEventDef {
  id: string;
  speaker: string;
  question: string;
  choices: [HecklerChoice, HecklerChoice, HecklerChoice];
}

export interface RoomDef {
  id: string;
  index: number;
  name: string;
  shortName: string;
  briefing: string;
  durationSec: number;
  accentColor: number;
  /** Preference scores (-1.0 to +1.0) for each dial option on Engagement and Comprehension */
  matrix: {
    jargon: Record<JargonOption, { eng: number; comp: number }>;
    signposts: Record<SignpostOption, { eng: number; comp: number }>;
    hook: Record<HookOption, { eng: number; comp: number }>;
    evidence: Record<EvidenceOption, { eng: number; comp: number }>;
  };
  segments: SegmentDef[];
  hecklers: HecklerEventDef[];
}

export type UpgradeId = 'stage_charisma' | 'laser_pointer' | 'quick_wit';

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  description: string;
  cost: number;
}

export type SeatMood = 'engaged' | 'neutral' | 'confused' | 'sleepy';

export interface ActiveHeckler {
  def: HecklerEventDef;
  timeRemaining: number;
  maxTime: number;
}

export interface RoomResult {
  roomId: string;
  roomName: string;
  score: number;
  grade: 'S' | 'A' | 'B' | 'C' | 'D';
  greenRatio: number;
  sleepyPenalty: number;
  peakStreak: number;
  hecklersWon: number;
  ppEarned: number;
}

export interface GameSnapshot {
  screen: ScreenState;
  roomIndex: number;
  roomName: string;
  segmentIndex: number;
  segmentName: string;
  timeRemaining: number;
  engagement: number;
  comprehension: number;
  engDelta: number;
  compDelta: number;
  inGreenZone: boolean;
  isDrowsy: boolean;
  sleepySeats: number;
  totalSeats: number;
  score: number;
  roomScore: number;
  presentationPoints: number;
  streakMultiplier: number;
  greenStreakSec: number;
  dials: DialSelection;
  dialFeedback: Record<DialKey, 'good' | 'warn' | 'bad'>;
  activeHeckler: ActiveHeckler | null;
  upgrades: Record<UpgradeId, boolean>;
  roomResults: RoomResult[];
  highScore: number;
  bannerText: string;
  bannerTimer: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    roomIndex: number;
    engagement: number;
    comprehension: number;
    inGreenZone: boolean;
    sleepySeats: number;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startTour(): void;
  setDial(key: DialKey, value: string): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
