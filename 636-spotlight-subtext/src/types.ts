export type ZoneId =
  | 'downstage_center'
  | 'downstage_left'
  | 'downstage_right'
  | 'upstage_center'
  | 'upstage_left'
  | 'upstage_right'
  | 'shadow_alcove'
  | 'balcony';

export type FacingDir = 'audience' | 'upstage' | 'left' | 'right';

export type ActorId = 'lord' | 'lady' | 'confidant';
export type PropId = 'armchair' | 'desk' | 'screen' | 'pillar';
export type SpotlightId = 'key_light' | 'fill_light';

export type PieceType = 'actor' | 'prop' | 'spotlight';

export interface SelectablePiece {
  type: PieceType;
  id: string;
  label: string;
  color: string;
}

export interface ZoneDef {
  id: ZoneId;
  label: string;
  shortLabel: string;
  x: number;
  y: number;
  z: number;
}

export interface ScriptLine {
  id: string;
  speaker?: string;
  direction?: string;
  text?: string;
}

export interface ActorRequirement {
  actorId: ActorId;
  zone: ZoneId;
  facing?: FacingDir;
  /** true = must be illuminated by a spotlight, false = must be in shadow (no spotlight), undefined = either */
  lit?: boolean;
  hint: string;
}

export interface PropRequirement {
  propId: PropId;
  zone: ZoneId;
  hint: string;
}

export interface InitialActorState {
  actorId: ActorId;
  zone: ZoneId;
  facing: FacingDir;
}

export interface InitialPropState {
  propId: PropId;
  zone: ZoneId;
}

export interface InitialLightState {
  lightId: SpotlightId;
  zone: ZoneId | null;
}

export interface BeatDef {
  id: string;
  title: string;
  concept: string;
  directorBrief: string;
  lines: ScriptLine[];
  correctCitationId: string;
  citationHint: string;
  focalPair: [ActorId, ActorId];
  focalStyle: 'tension' | 'irony' | 'power';
  actors: ActorRequirement[];
  props: PropRequirement[];
  initialActors: InitialActorState[];
  initialProps: InitialPropState[];
  initialLights: InitialLightState[];
  successNote: string;
}

export interface PlaybookDef {
  id: string;
  actLabel: string;
  title: string;
  genre: string;
  synopsis: string;
  cost: number;
  castNames: Record<ActorId, string>;
  beats: BeatDef[];
}

export interface SaveData {
  schemaVersion: number;
  applause: number;
  unlockedPlaybooks: string[];
  completedPlaybooks: string[];
  highScore: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    tension: number;
    applause: number;
    playbookId: string;
    beatIndex: number;
    citedLineId: string | null;
    beatCleared: boolean;
    player: { x: number; y: number; z: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  solveCurrentBeat(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
