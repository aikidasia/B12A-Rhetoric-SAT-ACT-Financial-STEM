export type TagCategory = 'claim' | 'shift' | 'diction' | 'question';

export interface CategoryMeta {
  id: TagCategory;
  label: string;
  shortLabel: string;
  hotkey: string;
  color: string;
  glow: string;
  guide: string;
}

export interface PhraseSegment {
  /** If id is defined, this span is interactive/taggable. Otherwise plain prose. */
  id?: string;
  text: string;
  /** Expected category for high-signal phrases; null means low-signal filler. */
  expected?: TagCategory | null;
  /** Short editorial snippet shown on chips and in analytical claim slots. */
  snippet?: string;
  /** Concise feedback when correctly tagged or misapplied. */
  signalNote?: string;
  fillerNote?: string;
}

export interface ClaimTemplatePart {
  type: 'text' | 'slot';
  text?: string;
  category?: TagCategory;
  placeholder?: string;
}

export interface ManuscriptDef {
  id: string;
  roman: string;
  title: string;
  subtitle: string;
  authorNote: string;
  wordCount: number;
  paragraphs: PhraseSegment[][];
  claimTemplate: ClaimTemplatePart[];
}

export interface PlacedTag {
  phraseId: string;
  chosenCategory: TagCategory;
  expectedCategory: TagCategory | null;
  isCorrect: boolean;
  penalty: number;
  snippet: string;
}

export type GameScreen = 'title' | 'playing' | 'gameover';
export type PlaySubPhase = 'annotate' | 'link' | 'published' | 'weakened';

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: PlaySubPhase;
  manuscriptIndex: number;
  manuscriptId: string;
  activeCategory: TagCategory;
  tagsRemaining: number;
  tagsUsed: number;
  validTagsCount: number;
  misappliedCount: number;
  claimStrength: number;
  linkedSlotsCount: number;
  score: number;
  lives: number;
  publishedCount: number;
  player: {
    activeCategory: TagCategory;
    tagsRemaining: number;
    claimStrength: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectCategory(cat: TagCategory): void;
  tagPhrase(phraseId: string): boolean;
  openLinker(): void;
  linkEvidence(phraseId: string): boolean;
  submitClaim(): boolean;
  resetManuscript(): void;
  nextManuscript(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
