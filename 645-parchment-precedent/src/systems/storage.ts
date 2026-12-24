import {
  loadState,
  saveState,
  registerAutoSave,
} from '@pillowfort/web-kit/platform';
import type { ArchiveSaveData, CaseProgress } from '../types';
import { CIVIC_DOCUMENTS } from '../data/documents';

const STORAGE_KEY = 'parchment_precedent_v1';

export function createEmptyCaseProgress(): CaseProgress {
  return {
    decodedClauseIds: [],
    matchedCheckIds: [],
    solvedScenarioIds: [],
    completed: false,
  };
}

export function createDefaultSave(): ArchiveSaveData {
  const cases: Record<string, CaseProgress> = {};
  for (const doc of CIVIC_DOCUMENTS) {
    cases[doc.id] = createEmptyCaseProgress();
  }
  return {
    schemaVersion: 1,
    score: 0,
    activeCaseId: CIVIC_DOCUMENTS[0].id,
    cases,
  };
}

export async function hydrateArchiveSave(): Promise<ArchiveSaveData> {
  const defaults = createDefaultSave();
  const raw = await loadState<Partial<ArchiveSaveData> | null>(STORAGE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const mergedCases: Record<string, CaseProgress> = {};
  for (const doc of CIVIC_DOCUMENTS) {
    const savedCase = raw.cases?.[doc.id];
    const validClauseIds = new Set(doc.clauses.map((c) => c.id));
    const validCheckIds = new Set(doc.checks.map((c) => c.id));
    const validScenarioIds = new Set(doc.scenarios.map((s) => s.id));

    mergedCases[doc.id] = {
      decodedClauseIds: Array.isArray(savedCase?.decodedClauseIds)
        ? savedCase.decodedClauseIds.filter((id) => validClauseIds.has(id))
        : [],
      matchedCheckIds: Array.isArray(savedCase?.matchedCheckIds)
        ? savedCase.matchedCheckIds.filter((id) => validCheckIds.has(id))
        : [],
      solvedScenarioIds: Array.isArray(savedCase?.solvedScenarioIds)
        ? savedCase.solvedScenarioIds.filter((id) => validScenarioIds.has(id))
        : [],
      completed: Boolean(savedCase?.completed),
    };
  }

  const validDocIds = new Set(CIVIC_DOCUMENTS.map((d) => d.id));
  const activeCaseId =
    typeof raw.activeCaseId === 'string' && validDocIds.has(raw.activeCaseId)
      ? raw.activeCaseId
      : defaults.activeCaseId;

  return {
    schemaVersion: 1,
    score: Number.isFinite(raw.score) ? Math.max(0, Number(raw.score)) : 0,
    activeCaseId,
    cases: mergedCases,
  };
}

export async function persistArchiveSave(data: ArchiveSaveData): Promise<void> {
  await saveState(STORAGE_KEY, data);
}

export function bindArchiveAutoSave(getSnapshot: () => ArchiveSaveData): () => void {
  return registerAutoSave(
    () => ({
      [STORAGE_KEY]: getSnapshot(),
    }),
    { intervalMs: 12000, key: STORAGE_KEY },
  );
}
