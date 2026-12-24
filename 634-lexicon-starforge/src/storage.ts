import { deleteState, loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { CHAPTER_MAP, EXCERPTS, WORD_MAP } from './data/lexicon';
import type { SaveData } from './types';

export const SAVE_KEY = 'lexicon_starforge_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  score: 0,
  streak: 0,
  bestStreak: 0,
  forgedIds: [],
  excavatedIds: [],
  currentChapterId: 'light_belief',
  muted: false,
};

const VALID_EXCAVATION_IDS = new Set(EXCERPTS.flatMap((ex) => ex.targets.map((t) => t.id)));

export async function loadProgress(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, forgedIds: [], excavatedIds: [] };
  }

  const forgedIds = Array.isArray(raw.forgedIds)
    ? raw.forgedIds.filter((id): id is string => typeof id === 'string' && WORD_MAP.has(id))
    : [];
  const excavatedIds = Array.isArray(raw.excavatedIds)
    ? raw.excavatedIds.filter((id): id is string => typeof id === 'string' && VALID_EXCAVATION_IDS.has(id))
    : [];
  const currentChapterId =
    typeof raw.currentChapterId === 'string' && CHAPTER_MAP.has(raw.currentChapterId)
      ? raw.currentChapterId
      : DEFAULT_SAVE.currentChapterId;

  return {
    schemaVersion: 1,
    score: Number.isFinite(raw.score) ? Math.max(0, Math.floor(raw.score!)) : 0,
    streak: Number.isFinite(raw.streak) ? Math.max(0, Math.floor(raw.streak!)) : 0,
    bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Math.floor(raw.bestStreak!)) : 0,
    forgedIds: Array.from(new Set(forgedIds)),
    excavatedIds: Array.from(new Set(excavatedIds)),
    currentChapterId,
    muted: Boolean(raw.muted),
  };
}

export async function persistProgress(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export async function resetProgress(): Promise<void> {
  await deleteState(SAVE_KEY);
}

export function attachAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(
    () => ({
      [SAVE_KEY]: getSnapshot(),
    }),
    { intervalMs: 12000 },
  );
}
