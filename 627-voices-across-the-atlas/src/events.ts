import EventEmitter from 'eventemitter3';
import type { RegionId } from './types';

export type SfxName =
  | 'page_turn'
  | 'quill_scratch'
  | 'dossier_unseal'
  | 'pin_chime'
  | 'tapestry_unfurl'
  | 'misread_note';

export interface GameEvents {
  'atlas:ready': () => void;
  'pin:select': (storyId: string) => void;
  'pin:curated': (storyId: string, regionId: RegionId) => void;
  'region:focus': (regionId: RegionId) => void;
  'region:unfurl': (regionId: RegionId) => void;
  'atlas:reset': () => void;
  'audio:sfx': (name: SfxName) => void;
}

export const gameEvents = new EventEmitter<GameEvents>();
