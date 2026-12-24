export type RegionId = 'americas' | 'europe' | 'africa' | 'asia';

export type DossierCategory = 'customs' | 'idioms' | 'historical_shifts';

export interface Dossier {
  category: DossierCategory;
  label: string;
  title: string;
  body: string;
}

export interface InterpretationChoice {
  id: string;
  text: string;
  isCorrect: boolean;
  // Shown if isCorrect === false
  consequenceTitle?: string;
  consequenceScene?: string;
  curatorNote?: string;
  // Shown if isCorrect === true
  insightTitle?: string;
  insightExplanation?: string;
}

export interface StoryPinData {
  id: string;
  regionId: RegionId;
  title: string;
  author: string;
  era: string;
  setting: string;
  historicalForce: string;
  mapX: number; // Normalized 0..1 on world_atlas.png
  mapY: number; // Normalized 0..1 on world_atlas.png
  excerpt: string[];
  pivotalMoment: string;
  dossiers: Dossier[];
  choices: InterpretationChoice[];
}

export interface RegionMeta {
  id: RegionId;
  name: string;
  tapestryKey: string;
  tapestryTitle: string;
  tapestrySubtitle: string;
  tapestryX: number;
  tapestryY: number;
  tapestryScale: number;
  themeSummary: string;
  accentColor: number;
}

export interface CuratorSaveData {
  schemaVersion: number;
  curatedIds: string[];
  inspectedDossiers: Record<string, DossierCategory[]>;
  unfurledRegions: RegionId[];
  score: number;
  misreads: number;
  completedOnce: boolean;
}

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  curatedCount: number;
  totalStories: number;
  unfurledRegions: RegionId[];
  activeStoryId: string | null;
  player: {
    curatedCount: number;
    unfurledCount: number;
    misreads: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  openStory(storyId: string): void;
  closeStory(): void;
  inspectDossier(category: DossierCategory): void;
  chooseInterpretation(choiceIndex: number): void;
  resetCuration(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
