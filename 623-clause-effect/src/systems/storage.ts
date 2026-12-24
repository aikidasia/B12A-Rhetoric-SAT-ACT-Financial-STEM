import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { THEME_ORDER, THEMES } from '../data/themes';
import type { SaveData, ThemeId } from '../types';

const SAVE_KEY = 'clause_effect_progress_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  clearedIds: [],
  selectedTheme: 'midnight',
  unlockedThemes: ['midnight'],
};

export async function loadProgress(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_SAVE,
      clearedIds: [],
      unlockedThemes: ['midnight'],
    };
  }
  const clearedIds = Array.isArray(raw.clearedIds)
    ? raw.clearedIds.filter((x): x is string => typeof x === 'string')
    : [];
  const unlockedThemes = computeUnlockedThemes(clearedIds, raw.unlockedThemes);
  const selectedTheme: ThemeId =
    typeof raw.selectedTheme === 'string' &&
    unlockedThemes.includes(raw.selectedTheme as ThemeId)
      ? (raw.selectedTheme as ThemeId)
      : 'midnight';

  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
    clearedIds,
    selectedTheme,
    unlockedThemes,
  };
}

export function computeUnlockedThemes(
  clearedIds: string[],
  existing?: unknown
): ThemeId[] {
  const set = new Set<ThemeId>(['midnight']);
  if (Array.isArray(existing)) {
    for (const item of existing) {
      if (typeof item === 'string' && item in THEMES) {
        set.add(item as ThemeId);
      }
    }
  }
  const count = clearedIds.length;
  for (const id of THEME_ORDER) {
    if (count >= THEMES[id].unlockRequirement) {
      set.add(id);
    }
  }
  return THEME_ORDER.filter((id) => set.has(id));
}

export async function saveProgress(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function bindAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => getSnapshot(), {
    intervalMs: 12000,
    key: SAVE_KEY,
  });
}
