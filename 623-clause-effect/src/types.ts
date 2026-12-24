export type ThemeId = 'midnight' | 'parchment' | 'neon' | 'ivory';

export interface ThemePalette {
  id: ThemeId;
  name: string;
  unlockRequirement: number; // number of cleared contracts needed
  isLight: boolean;
  // Canvas colors (0xRRGGBB)
  bgBase: number;
  bgTint: number;
  gridColor: number;
  gridAlpha: number;
  textPlateFill: number;
  textPlateStroke: number;
  antecedentFill: number;
  antecedentStroke: number;
  pronounFill: number;
  pronounStroke: number;
  vagueFill: number;
  vagueStroke: number;
  choiceFill: number;
  choiceStroke: number;
  lockedFill: number;
  lockedStroke: number;
  traceLocked: number;
  traceActive: number;
  traceError: number;
  nodeTextColor: string;
  nodeMutedColor: string;
  badgeTextColor: string;
  // CSS variables
  css: Record<string, string>;
}

export type ClauseNodeKind =
  | 'text'       // Plain legal prose segment
  | 'antecedent' // Concrete noun or subject anchor (source pin)
  | 'pronoun'    // Pronoun that must be wired to an antecedent
  | 'vague'      // Bare demonstrative ("This", "That") needing a summary noun chip before wiring
  | 'choice';    // Split terminal switch (e.g. "is" vs "are", "his or her" vs "their")

export interface ClauseNodeDef {
  id: string;
  kind: ClauseNodeKind;
  row: number; // 0, 1, or 2
  text: string;
  /** For 'vague' nodes: the bare demonstrative prefix (e.g. "This", "That", "this") */
  baseDemonstrative?: string;
  /** For 'vague' nodes: the exact summary noun chip id that grounds this node */
  requiredChipId?: string;
  /** For 'choice' nodes: candidate terminals */
  options?: Array<{
    id: string;
    label: string;
  }>;
  /** Short badge label shown above interactive nodes (e.g. "SUBJECT", "PRONOUN", "VAGUE", "VERB") */
  tag?: string;
}

export interface ContractConnectionDef {
  id: string;
  /** Antecedent/Subject node id */
  fromNodeId: string;
  /** Target pronoun, vague, or choice node id */
  toNodeId: string;
  /** Required option id when toNodeId is a 'choice' node */
  requiredOptionId?: string;
  /** Concise confirmation shown when locked */
  lockNote: string;
  /** Concise rule explanation shown if a wrong option or wrong antecedent is wired */
  ruleHint: string;
}

export interface SummaryChipDef {
  id: string;
  label: string;
}

export interface ContractLevelDef {
  id: string;
  number: number;
  title: string;
  skillFocus: string;
  briefing: string;
  nodes: ClauseNodeDef[];
  connections: ContractConnectionDef[];
  chips: SummaryChipDef[];
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  clearedIds: string[];
  selectedTheme: ThemeId;
  unlockedThemes: ThemeId[];
}

export type FeedbackTone = 'info' | 'success' | 'error' | 'warn';

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  contractIndex: number;
  contractTotal: number;
  contractTitle: string;
  clarityPct: number;
  lockedCount: number;
  totalConnections: number;
  mistakes: number;
  theme: ThemeId;
  approved: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  loadContract(index: number): void;
  solveCurrentContract(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
