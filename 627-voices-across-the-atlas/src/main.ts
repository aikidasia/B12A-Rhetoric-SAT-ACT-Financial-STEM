import Phaser from 'phaser';
import { deleteState, loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { AtlasAudio } from './audio';
import { REGIONS, STORIES, getStoriesByRegion } from './data/stories';
import { gameEvents } from './events';
import { AtlasScene } from './scenes/AtlasScene';
import type { CuratorSaveData, DossierCategory, GameScreen, RegionId, StoryPinData } from './types';
import { OverlayUI } from './ui/OverlayUI';

const SAVE_KEY = 'voices_atlas_save_v1';

const DEFAULT_SAVE: CuratorSaveData = {
  schemaVersion: 1,
  curatedIds: [],
  inspectedDossiers: {},
  unfurledRegions: [],
  score: 0,
  misreads: 0,
  completedOnce: false,
};

function sanitizeSave(raw: unknown): CuratorSaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Partial<CuratorSaveData>;
  const validStoryIds = new Set(STORIES.map((s) => s.id));
  const validRegions = new Set<string>(REGIONS.map((r) => r.id));

  const curatedIds = Array.isArray(obj.curatedIds)
    ? obj.curatedIds.filter((id): id is string => typeof id === 'string' && validStoryIds.has(id))
    : [];

  const unfurledRegions = Array.isArray(obj.unfurledRegions)
    ? obj.unfurledRegions.filter((r): r is RegionId => typeof r === 'string' && validRegions.has(r))
    : [];

  const inspectedDossiers: Record<string, DossierCategory[]> = {};
  if (obj.inspectedDossiers && typeof obj.inspectedDossiers === 'object') {
    for (const [k, v] of Object.entries(obj.inspectedDossiers)) {
      if (validStoryIds.has(k) && Array.isArray(v)) {
        inspectedDossiers[k] = v.filter(
          (c): c is DossierCategory => c === 'customs' || c === 'idioms' || c === 'historical_shifts'
        );
      }
    }
  }

  return {
    schemaVersion: 1,
    curatedIds,
    inspectedDossiers,
    unfurledRegions,
    score: Number.isFinite(obj.score) ? Number(obj.score) : 0,
    misreads: Number.isFinite(obj.misreads) ? Number(obj.misreads) : 0,
    completedOnce: Boolean(obj.completedOnce),
  };
}

async function bootstrap(): Promise<void> {
  // Wait for local OFL Spectral font to finish loading before drawing Phaser canvas labels
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects in headless environments
    }
  }

  let saveData = sanitizeSave(await loadState<CuratorSaveData>(SAVE_KEY, DEFAULT_SAVE));
  let screen: GameScreen = 'title';
  let activeStoryId: string | null = null;
  let paused = false;

  const audio = new AtlasAudio();
  const atlasScene = new AtlasScene();
  atlasScene.setInitialProgress(saveData.curatedIds, saveData.unfurledRegions);

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#1d140e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [atlasScene],
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  const persistCheckpoint = () => {
    void saveState(SAVE_KEY, saveData);
  };

  registerAutoSave(() => ({ [SAVE_KEY]: saveData }), { intervalMs: 12000 });

  const ui = new OverlayUI({
    onStart: () => {
      screen = 'playing';
      atlasScene.setInteractiveEnabled(true);
      void audio.unlockAndStart();
      audio.playSfx('page_turn');
      syncWindowState();
    },
    onRecordDossier: (storyId: string, category: DossierCategory) => {
      const current = saveData.inspectedDossiers[storyId] ?? [];
      if (!current.includes(category)) {
        saveData.inspectedDossiers[storyId] = [...current, category];
        saveData.score += 15;
        persistCheckpoint();
        ui.refreshHud();
        syncWindowState();
      }
    },
    onRecordMisread: () => {
      saveData.misreads += 1;
      persistCheckpoint();
      syncWindowState();
    },
    onCurateStory: (story: StoryPinData, consultedCount: number) => {
      let regionUnfurled: RegionId | null = null;
      let atlasComplete = false;

      if (!saveData.curatedIds.includes(story.id)) {
        saveData.curatedIds = [...saveData.curatedIds, story.id];
        saveData.score += 100 + consultedCount * 20;
        gameEvents.emit('pin:curated', story.id, story.regionId);

        const regionStories = getStoriesByRegion(story.regionId);
        const regionDone = regionStories.every((s) => saveData.curatedIds.includes(s.id));
        if (regionDone && !saveData.unfurledRegions.includes(story.regionId)) {
          saveData.unfurledRegions = [...saveData.unfurledRegions, story.regionId];
          saveData.score += 150;
          regionUnfurled = story.regionId;
        }

        if (saveData.curatedIds.length === STORIES.length) {
          saveData.completedOnce = true;
          atlasComplete = true;
        }

        persistCheckpoint();
        syncWindowState();
      }

      return { regionUnfurled, atlasComplete };
    },
    onToggleMute: () => {
      void audio.unlockAndStart();
      return audio.toggleMute();
    },
    onReset: () => {
      saveData = structuredClone(DEFAULT_SAVE);
      void deleteState(SAVE_KEY);
      gameEvents.emit('atlas:reset');
      ui.refreshTitleButtons();
      ui.refreshHud();
      syncWindowState();
    },
    getSave: () => saveData,
    setScreen: (next: GameScreen) => {
      screen = next;
      syncWindowState();
    },
    setActiveStoryId: (id: string | null) => {
      activeStoryId = id;
      syncWindowState();
    },
  });

  ui.updateMuteLabel(audio.isMuted());

  const buildState = () => ({
    screen,
    score: saveData.score,
    lives: 3,
    curatedCount: saveData.curatedIds.length,
    totalStories: STORIES.length,
    unfurledRegions: [...saveData.unfurledRegions],
    activeStoryId,
    player: {
      curatedCount: saveData.curatedIds.length,
      unfurledCount: saveData.unfurledRegions.length,
      misreads: saveData.misreads,
    },
  });

  const syncWindowState = () => {
    if (window.game) {
      window.game.state = buildState();
    }
  };

  window.game = {
    state: buildState(),
    sim(seconds: number) {
      if (paused) return;
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        atlasScene.stepSimulation(dt);
      }
      syncWindowState();
    },
    pause() {
      paused = true;
      phaserGame.scene.pause('AtlasScene');
    },
    resume() {
      paused = false;
      phaserGame.scene.resume('AtlasScene');
    },
    startGame() {
      ui.enterAtlas(false);
    },
    openStory(storyId: string) {
      if (screen === 'title') ui.enterAtlas(false);
      ui.openStoryModal(storyId);
    },
    closeStory() {
      ui.closeStoryModal();
    },
    inspectDossier(category: DossierCategory) {
      ui.selectDossier(category);
    },
    chooseInterpretation(choiceIndex: number) {
      ui.handleChoice(choiceIndex);
    },
    resetCuration() {
      saveData = structuredClone(DEFAULT_SAVE);
      void deleteState(SAVE_KEY);
      gameEvents.emit('atlas:reset');
      ui.refreshHud();
      syncWindowState();
    },
  };
}

void bootstrap();
