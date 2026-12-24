export type GameScreen = 'title' | 'playing' | 'gameover';

export type SlotCategory = 'perceptual' | 'diction' | 'reaction';

export type PortraitMood = 0 | 1 | 2; // 0 = neutral, 1 = positive/smug/empathetic, 2 = tense/unsettled

export interface FactPin {
  id: string;
  label: string;
  officialPhrase: string;
  marginPhrase: string;
}

export interface ChoiceOption {
  id: string;
  text: string;
  shortTag: string;
  sympathyDelta: number; // negative = Condemnation, positive = Sympathy / Doubt
  contradictsFactId?: string;
  contradictionReason?: string;
  craftNote: string;
}

export interface ChoiceSlot {
  id: string;
  category: SlotCategory;
  promptLabel: string;
  prefixText: string;
  suffixText: string;
  options: ChoiceOption[];
}

export interface BeatData {
  id: string;
  romanNumeral: string;
  title: string;
  timestamp: string;
  docketSubtitle: string;
  factPins: FactPin[];
  officialParagraphs: string[];
  marginLeadIn: string;
  slots: ChoiceSlot[];
  marginOutro: string;
}

export interface SelectedRecord {
  beatId: string;
  slotId: string;
  optionId: string;
  category: SlotCategory;
  sympathyDelta: number;
  text: string;
  shortTag: string;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  sympathy: number; // -100 (Condemnation) to +100 (Sympathy / Doubt)
  beatIndex: number;
  totalBeats: number;
  slotsFilledInBeat: number;
  totalSlotsInBeat: number;
  contradictionWarnings: number;
  consistencyPct: number;
  muted: boolean;
  inspectingWatch: boolean;
  player: {
    name: string;
    role: string;
    mood: PortraitMood;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewTrial(): void;
  selectOption(slotId: string, optionId: string): void;
  advanceBeat(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
