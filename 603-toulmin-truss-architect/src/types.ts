export type SlotId = 'grounds' | 'claim' | 'warrant' | 'backing' | 'qualifier';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type CasePhase =
  | 'beams'      // Step 1: Drag Grounds & Claim beams
  | 'warrant'    // Step 2: Slot illuminated Warrant keystone
  | 'reinforce'  // Step 3: Attach Backing & Qualifier, then run Scrutiny Test
  | 'testing'    // Active stress-test animation
  | 'fractured'  // Joint shattered; player can adjust & re-test
  | 'codified';  // Truss held; precedent codified

export interface ToulminOption {
  id: string;
  slot: SlotId;
  tag: string;
  text: string;
  isCorrect: boolean;
  failureReason?: string;
}

export interface ToulminCase {
  id: string;
  code: string;
  title: string;
  brief: string;
  rebuttal: string;
  beamOptions: ToulminOption[];      // Grounds + Claim + 1 Distractor
  warrantOptions: ToulminOption[];   // 3 Warrant keystones
  backingOptions: ToulminOption[];   // 3 Backing plates
  qualifierOptions: ToulminOption[]; // 3 Qualifier scope clamps
  codifiedStandard: {
    code: string;
    title: string;
    summary: string;
  };
}

export interface SaveData {
  schemaVersion: number;
  currentCaseIndex: number;
  codifiedIds: string[];
  score: number;
  totalIntegrity: number;
  completedCasesCount: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    player: {
      caseIndex: number;
      phase: CasePhase;
      codifiedCount: number;
      integrity: number;
    };
    slots: Record<SlotId, string | null>;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
