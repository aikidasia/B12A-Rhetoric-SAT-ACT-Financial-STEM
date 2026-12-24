import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { CASES } from './cases';
import { SavedProgress } from './types';

const STORAGE_KEY = 'verdict_by_evidence_progress_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  schemaVersion: 1,
  completedCaseIds: [],
  bestScores: {},
  highestTotalScore: 0,
};

const VALID_CASE_IDS = new Set(CASES.map((c) => c.id));

export async function loadProgress(): Promise<SavedProgress> {
  const raw = await loadState<Partial<SavedProgress> | null>(STORAGE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_PROGRESS);
  }
  const completedCaseIds = Array.isArray(raw.completedCaseIds)
    ? raw.completedCaseIds.filter((id): id is string => typeof id === 'string' && VALID_CASE_IDS.has(id))
    : [];
  const bestScores: Record<string, number> = {};
  if (raw.bestScores && typeof raw.bestScores === 'object') {
    for (const [k, v] of Object.entries(raw.bestScores)) {
      if (VALID_CASE_IDS.has(k) && Number.isFinite(v)) {
        bestScores[k] = Math.max(0, Math.min(100, Math.round(v)));
      }
    }
  }
  const highestTotalScore = Number.isFinite(raw.highestTotalScore)
    ? Math.max(0, Math.round(raw.highestTotalScore!))
    : Object.values(bestScores).reduce((a, b) => a + b, 0);

  return {
    schemaVersion: 1,
    completedCaseIds,
    bestScores,
    highestTotalScore,
  };
}

export async function persistProgress(progress: SavedProgress): Promise<void> {
  await saveState(STORAGE_KEY, progress);
}

export function attachAutoSave(getSnapshot: () => SavedProgress): () => void {
  return registerAutoSave(
    () => ({
      [STORAGE_KEY]: getSnapshot(),
    }),
    { intervalMs: 15000 }
  );
}
