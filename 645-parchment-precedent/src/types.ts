export type FunctionalPart =
  | 'preamble'
  | 'grievances'
  | 'powers'
  | 'limitations';

export const FUNCTIONAL_PART_META: Record<
  FunctionalPart,
  { label: string; shortLabel: string; color: string; description: string }
> = {
  preamble: {
    label: 'Preamble',
    shortLabel: 'Preamble',
    color: '#8c6239',
    description: 'States the overarching purpose, authority, and ideals of the document.',
  },
  grievances: {
    label: 'Grievances / Principles',
    shortLabel: 'Principles',
    color: '#8a3b3b',
    description: 'Names past abuses or declares foundational civic truths justifying reform.',
  },
  powers: {
    label: 'Enumerated Powers',
    shortLabel: 'Powers',
    color: '#2c546e',
    description: 'Explicitly grants specific authorities or duties to a governing body.',
  },
  limitations: {
    label: 'Limitations',
    shortLabel: 'Limitations',
    color: '#4b5c3e',
    description: 'Restricts government authority or protects individual and civic rights.',
  },
};

export interface PlainOption {
  id: string;
  text: string;
  isCorrect: boolean;
  hint: string;
}

export interface DocumentClause {
  id: string;
  sectionLabel: string;
  archaicText: string;
  keyPhrase: string;
  part: FunctionalPart;
  plainSummary: string;
  options: PlainOption[];
  explanation: string;
}

export interface CheckBalancePair {
  id: string;
  clauseId: string;
  clauseSummary: string;
  oversightId: string;
  oversightTitle: string;
  oversightDetail: string;
  explanation: string;
}

export interface CivicScenario {
  id: string;
  title: string;
  contextTag: string;
  narrative: string;
  governingClauseId: string;
  rulingExplanation: string;
  wrongHint: string;
}

export interface CivicDocument {
  id: string;
  romanNumeral: string;
  title: string;
  eraLabel: string;
  subtitle: string;
  archiveCode: string;
  clauses: DocumentClause[];
  checks: CheckBalancePair[];
  scenarios: CivicScenario[];
}

export type GamePhase = 'unpack' | 'checks' | 'scenarios' | 'complete';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface CaseProgress {
  decodedClauseIds: string[];
  matchedCheckIds: string[];
  solvedScenarioIds: string[];
  completed: boolean;
}

export interface ArchiveSaveData {
  schemaVersion: number;
  score: number;
  activeCaseId: string;
  cases: Record<string, CaseProgress>;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    player: {
      activeCaseId: string;
      phase: GamePhase;
      casesCompleted: number;
      totalCases: number;
      clausesDecoded: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  openCase?(caseId: string): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
