import EventEmitter from 'eventemitter3';

export interface DeskEvents {
  'desk:stamp': (payload: { xNorm?: number; yNorm?: number; label?: string }) => void;
  'desk:shimmer': (payload: { xNorm?: number; yNorm?: number; color?: number }) => void;
  'desk:case-sealed': () => void;
  'desk:case-opened': (caseIndex: number) => void;
}

export const deskEvents = new EventEmitter<DeskEvents>();
