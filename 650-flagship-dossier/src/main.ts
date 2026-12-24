import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { loadState, saveState, registerAutoSave, deleteState } from '@pillowfort/web-kit/platform';
import { DossierGameState, StationId } from './types';
import {
  EVIDENCE_SLOTS,
  FORUM_COMMENTS,
  STAT_CHARTS,
  STATION_META,
  SYNTAX_SLOTS,
} from './data/dossierData';
import { SoundEngine } from './audio/soundEngine';
import { NewsroomScene } from './scenes/NewsroomScene';
import { EditorialUI, WorkspaceProgress } from './ui/EditorialUI';

interface SavedRun {
  schemaVersion: number;
  score: number;
  attempts: number;
  firstTryCorrect: number;
  published: boolean;
  progress: WorkspaceProgress;
}

function createEmptyProgress(): WorkspaceProgress {
  return {
    evidenceSolved: {},
    statsSolved: {},
    syntaxSolved: {},
    forumSolved: {},
    wrongAttemptsByItem: {},
  };
}

function createInitialState(): DossierGameState {
  return {
    screen: 'title',
    activeStation: null,
    score: 0,
    lives: 3,
    attempts: 0,
    firstTryCorrect: 0,
    published: false,
    stations: {
      evidence: { completed: false, solvedCount: 0, totalCount: EVIDENCE_SLOTS.length },
      stats: { completed: false, solvedCount: 0, totalCount: STAT_CHARTS.length },
      syntax: { completed: false, solvedCount: 0, totalCount: Object.keys(SYNTAX_SLOTS).length },
      forum: { completed: false, solvedCount: 0, totalCount: FORUM_COMMENTS.length },
    },
    unlockedFindings: [],
    player: {
      rank: 'Desk Editor',
      readyToPublish: false,
    },
  };
}

async function bootstrap(): Promise<void> {
  // Wait briefly for offline Spectral font to settle before canvas text renders
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, 400)),
    ]);
  } catch {
    // Ignore font readiness errors
  }

  const bus = new EventEmitter();
  const sound = new SoundEngine();
  let state = createInitialState();
  let progress = createEmptyProgress();
  let highScore = 0;

  const computeRank = (score: number, firstTry: number): string => {
    const totalTasks =
      EVIDENCE_SLOTS.length +
      STAT_CHARTS.length +
      Object.keys(SYNTAX_SLOTS).length +
      FORUM_COMMENTS.length;
    const acc = firstTry / Math.max(1, totalTasks);
    if (acc >= 0.9 && score >= 1400) return 'Managing Editor-in-Chief';
    if (acc >= 0.72) return 'Senior Investigative Fellow';
    return 'Staff Policy Editor';
  };

  const recomputeDerivedState = (): void => {
    const evCount = Object.keys(progress.evidenceSolved).length;
    const stCount = Object.keys(progress.statsSolved).length;
    const syCount = Object.keys(progress.syntaxSolved).length;
    const fmCount = Object.keys(progress.forumSolved).length;

    state.stations.evidence.solvedCount = evCount;
    state.stations.evidence.completed = evCount >= state.stations.evidence.totalCount;

    state.stations.stats.solvedCount = stCount;
    state.stations.stats.completed = stCount >= state.stations.stats.totalCount;

    state.stations.syntax.solvedCount = syCount;
    state.stations.syntax.completed = syCount >= state.stations.syntax.totalCount;

    state.stations.forum.solvedCount = fmCount;
    state.stations.forum.completed = fmCount >= state.stations.forum.totalCount;

    const unlocked: string[] = [];
    (['evidence', 'stats', 'syntax', 'forum'] as StationId[]).forEach((id) => {
      if (state.stations[id].completed) {
        unlocked.push(STATION_META[id].findingBadge);
      }
    });
    state.unlockedFindings = unlocked;

    state.player.readyToPublish = unlocked.length === 4;
    state.player.rank = computeRank(state.score, state.firstTryCorrect);
  };

  // Hydrate saved run & high score defensively
  try {
    const savedHigh = await loadState<number>('high_score', 0);
    if (Number.isFinite(savedHigh) && savedHigh > 0) {
      highScore = savedHigh;
    }
    const saved = await loadState<SavedRun | null>('save_slot_1', null);
    if (saved && typeof saved === 'object' && saved.progress) {
      state.score = Number.isFinite(saved.score) ? saved.score : 0;
      state.attempts = Number.isFinite(saved.attempts) ? saved.attempts : 0;
      state.firstTryCorrect = Number.isFinite(saved.firstTryCorrect) ? saved.firstTryCorrect : 0;
      state.published = Boolean(saved.published);
      progress = {
        ...createEmptyProgress(),
        ...saved.progress,
        evidenceSolved: saved.progress.evidenceSolved || {},
        statsSolved: saved.progress.statsSolved || {},
        syntaxSolved: saved.progress.syntaxSolved || {},
        forumSolved: saved.progress.forumSolved || {},
        wrongAttemptsByItem: saved.progress.wrongAttemptsByItem || {},
      };
      recomputeDerivedState();
    }
  } catch {
    // Fallback cleanly to fresh state
  }

  const persistCheckpoint = (): void => {
    highScore = Math.max(highScore, state.score);
    void saveState('high_score', highScore);
    void saveState<SavedRun>('save_slot_1', {
      schemaVersion: 1,
      score: state.score,
      attempts: state.attempts,
      firstTryCorrect: state.firstTryCorrect,
      published: state.published,
      progress,
    });
  };

  const ui = new EditorialUI({
    bus,
    sound,
    getState: () => state,
    getProgress: () => progress,
    onScoreDelta: (points, itemKey, correct) => {
      state.attempts += 1;
      if (correct) {
        const hadWrong = (progress.wrongAttemptsByItem[itemKey] || 0) > 0;
        if (!hadWrong) {
          state.firstTryCorrect += 1;
          state.score += points;
        } else {
          state.score += Math.round(points * 0.6);
        }
      } else {
        progress.wrongAttemptsByItem[itemKey] = (progress.wrongAttemptsByItem[itemKey] || 0) + 1;
      }
    },
    onProgressUpdated: () => {
      recomputeDerivedState();
      persistCheckpoint();
      ui.syncHud();
      bus.emit('state:changed');
    },
  });

  // Boot Phaser 4 Newsroom Desk Scene
  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#14110e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [],
  });

  phaserGame.scene.add('NewsroomScene', NewsroomScene, true, {
    bus,
    getState: () => state,
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Wire gameplay events
  bus.on('game:start', () => {
    state.screen = 'playing';
    state.activeStation = null;
    void sound.initAndStartBgm().then(() => {
      sound.playPaperRustle();
    });
    ui.syncHud();
    bus.emit('state:changed');
  });

  bus.on('station:open', (target: StationId | 'brief' | 'help' | null) => {
    if (state.screen === 'title') {
      state.screen = 'playing';
      void sound.initAndStartBgm();
    }
    state.activeStation = target;
    if (target) {
      sound.playPaperRustle();
    }
    ui.openWorkspace(target);
    bus.emit('state:changed');
  });

  bus.on('brief:publish', () => {
    if (!state.player.readyToPublish) {
      ui.showDeskNudge();
      return;
    }
    state.published = true;
    state.screen = 'gameover';
    state.activeStation = 'brief';
    sound.playPublishFanfare();
    persistCheckpoint();
    ui.openWorkspace('brief');
    bus.emit('state:changed');
  });

  bus.on('desk:nudge-publish', () => {
    ui.showDeskNudge();
  });

  bus.on('game:reset', () => {
    progress = createEmptyProgress();
    state = createInitialState();
    state.screen = 'playing';
    state.activeStation = null;
    void deleteState('save_slot_1');
    ui.syncHud();
    bus.emit('state:changed');
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (ev) => {
    if (state.screen === 'title') {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        bus.emit('game:start');
      }
      return;
    }
    if (ev.key === 'Escape' && state.activeStation !== null) {
      sound.playPaperRustle();
      bus.emit('station:open', null);
    } else if (ev.key === '1') {
      bus.emit('station:open', 'evidence');
    } else if (ev.key === '2') {
      bus.emit('station:open', 'stats');
    } else if (ev.key === '3') {
      bus.emit('station:open', 'syntax');
    } else if (ev.key === '4') {
      bus.emit('station:open', 'forum');
    } else if (ev.key.toLowerCase() === 'h') {
      bus.emit('station:open', state.activeStation === 'help' ? null : 'help');
    } else if (ev.key.toLowerCase() === 'm') {
      sound.toggleMute();
      ui.syncHud();
    }
  });

  // Register platform auto-save
  registerAutoSave(
    () => ({
      high_score: Math.max(highScore, state.score),
      save_slot_1: {
        schemaVersion: 1,
        score: state.score,
        attempts: state.attempts,
        firstTryCorrect: state.firstTryCorrect,
        published: state.published,
        progress,
      },
    }),
    { intervalMs: 12000 },
  );

  // Sync initial HUD (title overlay)
  ui.syncHud();

  // Expose deterministic window.game handle
  window.game = {
    get state() {
      return state;
    },
    sim(seconds: number) {
      const scene = phaserGame.scene.getScene('NewsroomScene') as NewsroomScene | undefined;
      if (!scene) return;
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSim(dt);
      }
    },
    pause() {
      phaserGame.scene.pause('NewsroomScene');
    },
    resume() {
      phaserGame.scene.resume('NewsroomScene');
    },
    openStation(target) {
      bus.emit('station:open', target);
    },
    resetRun() {
      bus.emit('game:reset');
    },
  };
}

void bootstrap();
