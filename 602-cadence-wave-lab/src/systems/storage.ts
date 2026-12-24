import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { MasterclassEntry, SaveData } from '../types';

const STORAGE_KEY = 'cadence_wave_lab_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestResonance: 0,
  completedRehearsalIds: [],
  masterclasses: [],
  muted: false,
};

function sanitizeMasterclass(raw: unknown): MasterclassEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string' || typeof obj.title !== 'string') return null;
  return {
    id: obj.id,
    rehearsalId: typeof obj.rehearsalId === 'string' ? obj.rehearsalId : 'unknown',
    title: obj.title,
    venue: typeof obj.venue === 'string' ? obj.venue : 'Broadcast Studio',
    resonance: Number.isFinite(obj.resonance) ? Math.max(0, Math.min(100, Number(obj.resonance))) : 80,
    score: Number.isFinite(obj.score) ? Math.max(0, Number(obj.score)) : 0,
    devices: Array.isArray(obj.devices) ? obj.devices.filter((d): d is MasterclassEntry['devices'][number] => typeof d === 'string') : [],
    transcriptLines: Array.isArray(obj.transcriptLines)
      ? obj.transcriptLines.filter((l): l is string => typeof l === 'string')
      : [],
    archivedAt: Number.isFinite(obj.archivedAt) ? Number(obj.archivedAt) : Date.now(),
  };
}

export async function loadLabSave(): Promise<SaveData> {
  try {
    const raw = await loadState<Partial<SaveData> | null>(STORAGE_KEY, null);
    if (!raw || typeof raw !== 'object') {
      return structuredClone(DEFAULT_SAVE);
    }
    const masterclasses = Array.isArray(raw.masterclasses)
      ? raw.masterclasses.map(sanitizeMasterclass).filter((m): m is MasterclassEntry => m !== null).slice(0, 20)
      : [];
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      bestResonance: Number.isFinite(raw.bestResonance)
        ? Math.max(0, Math.min(100, Number(raw.bestResonance)))
        : 0,
      completedRehearsalIds: Array.isArray(raw.completedRehearsalIds)
        ? raw.completedRehearsalIds.filter((x): x is string => typeof x === 'string')
        : [],
      masterclasses,
      muted: Boolean(raw.muted),
    };
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export async function persistLabSave(data: SaveData): Promise<void> {
  try {
    await saveState(STORAGE_KEY, data);
  } catch {
    // Non-fatal in sandboxed preview
  }
}

export function bindLabAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => ({ [STORAGE_KEY]: getSnapshot() }), {
    intervalMs: 12000,
    key: STORAGE_KEY,
  });
}
