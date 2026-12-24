import Phaser from 'phaser';
import { CONTRACTS } from './data/contracts';
import { applyThemeCss, THEME_ORDER, THEMES } from './data/themes';
import { CircuitScene } from './scenes/CircuitScene';
import { labAudio } from './systems/audio';
import {
  bindAutoSave,
  computeUnlockedThemes,
  loadProgress,
  saveProgress,
} from './systems/storage';
import { HudController } from './ui/HudController';
import type { GameHandle, GameStateSnapshot, SaveData, ThemeId } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (n: string) => unknown } })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as { _renderOptions?: { wrapFrame?: boolean } } | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as {
    _hwRepeatPatched?: boolean;
    run?: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
    frame?: { source?: { glTexture?: { wrapS?: number; wrapT?: number } }; u0: number; v0: number; u1: number; v1: number };
    uvMatrix?: { quad: number[] };
  } | undefined;
  if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx: unknown, go: { isCropped?: boolean }, el: unknown) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f?.u0 === 0 &&
      f?.v0 === 1 &&
      f?.u1 === 1 &&
      f?.v1 === 0;
    if (submitter._renderOptions) {
      submitter._renderOptions.wrapFrame = !hwRepeat;
    }
    if (hwRepeat && this.uvMatrix) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function bootstrap(): Promise<void> {
  // Wait for bundled OFL fonts before rendering Phaser canvas text
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const saveData: SaveData = await loadProgress();
  applyThemeCss(saveData.selectedTheme);

  const hud = new HudController();
  const scene = new CircuitScene();

  let screen: 'title' | 'playing' | 'gameover' = 'title';
  let currentContractIdx = 0;
  let score = 0;
  let totalMistakes = 0;
  let totalLocks = 0;
  let paused = false;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: THEMES[saveData.selectedTheme].bgBase,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: (g) => {
        enableTileSpriteHardwareRepeat(g);
      },
    },
    scene: [scene],
  });

  // WebGL context loss guard
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Start loading audio asynchronously
  void labAudio.init();
  hud.setMuted(labAudio.isMuted());
  hud.setThemeDisplay(
    saveData.selectedTheme,
    saveData.unlockedThemes.length,
    THEME_ORDER.length
  );

  const syncWindowState = (): void => {
    const snap = scene.getProgressSnapshot();
    const state: GameStateSnapshot = {
      screen,
      score,
      lives: Math.max(0, 3 - snap.mistakes),
      contractIndex: currentContractIdx,
      contractTotal: CONTRACTS.length,
      contractTitle: CONTRACTS[currentContractIdx].title,
      clarityPct: snap.clarityPct,
      lockedCount: snap.lockedCount,
      totalConnections: snap.totalConnections,
      mistakes: snap.mistakes,
      theme: saveData.selectedTheme,
      approved: snap.approved,
      player: { x: Math.round(game.scale.width / 2), y: Math.round(game.scale.height / 2) },
    };
    if (window.game) {
      window.game.state = state;
    }
  };

  const loadContractAt = (idx: number): void => {
    currentContractIdx = Phaser.Math.Clamp(idx, 0, CONTRACTS.length - 1);
    const contract = CONTRACTS[currentContractIdx];
    scene.loadContract(contract);
    hud.updateContract(contract, currentContractIdx, saveData.clearedIds);
    hud.setScore(score);
    syncWindowState();
  };

  scene.setCallbacks({
    onFeedback: (msg, tone) => {
      hud.setFeedback(msg, tone);
    },
    onClarityChange: (pct) => {
      hud.setClarity(pct);
      syncWindowState();
    },
    onScoreDelta: (delta) => {
      score += delta;
      totalLocks += 1;
      hud.setScore(score);
      if (score > saveData.highScore) {
        saveData.highScore = score;
      }
      syncWindowState();
    },
    onMistake: () => {
      totalMistakes += 1;
      syncWindowState();
    },
    onChipConsumed: (chipId) => {
      hud.markChipUsed(chipId);
    },
    onClearChipSelection: () => {
      hud.clearSelectedChip();
    },
    onContractApproved: (contract, mistakesInContract) => {
      const bonus = mistakesInContract === 0 ? 250 : Math.max(50, 200 - mistakesInContract * 50);
      score += bonus;
      hud.setScore(score);
      if (score > saveData.highScore) {
        saveData.highScore = score;
      }

      const prevUnlocked = new Set<ThemeId>(saveData.unlockedThemes);
      if (!saveData.clearedIds.includes(contract.id)) {
        saveData.clearedIds.push(contract.id);
      }
      saveData.unlockedThemes = computeUnlockedThemes(
        saveData.clearedIds,
        saveData.unlockedThemes
      );

      // Announce newly unlocked formatting theme
      for (const themeId of saveData.unlockedThemes) {
        if (!prevUnlocked.has(themeId)) {
          hud.showThemeToast(`Theme Unlocked: ${THEMES[themeId].name}!`);
        }
      }
      hud.setThemeDisplay(
        saveData.selectedTheme,
        saveData.unlockedThemes.length,
        THEME_ORDER.length
      );
      void saveProgress(saveData);

      const isLast = currentContractIdx >= CONTRACTS.length - 1;
      const detail =
        mistakesInContract === 0
          ? `Flawless audit! +${bonus} Integrity Bonus.`
          : `All pronoun chains verified! +${bonus} Completion Bonus.`;
      hud.showApproval(isLast, detail);
      syncWindowState();
    },
  });

  // HUD event wiring
  hud.on('startGame', () => {
    labAudio.unlockAndStartBgm();
    labAudio.playSfx('click');
    screen = 'playing';
    hud.showPlaying();
    scene.setInteractiveMode(true);
    scene.setTheme(saveData.selectedTheme);
    loadContractAt(currentContractIdx);
  });

  hud.on('selectChip', (chipId) => {
    labAudio.playSfx('click');
    scene.setSelectedChip(chipId);
  });

  hud.on('selectContract', (idx) => {
    labAudio.playSfx('click');
    loadContractAt(idx);
  });

  hud.on('resetContract', () => {
    labAudio.playSfx('click');
    loadContractAt(currentContractIdx);
  });

  hud.on('nextContract', () => {
    labAudio.playSfx('click');
    if (currentContractIdx < CONTRACTS.length - 1) {
      loadContractAt(currentContractIdx + 1);
    } else {
      screen = 'gameover';
      const totalAttempts = Math.max(1, totalLocks + totalMistakes);
      const accuracy = (totalLocks / totalAttempts) * 100;
      hud.showVictory(
        score,
        accuracy,
        saveData.unlockedThemes.length,
        THEME_ORDER.length
      );
      syncWindowState();
    }
  });

  hud.on('replayAll', () => {
    labAudio.playSfx('click');
    score = 0;
    totalMistakes = 0;
    totalLocks = 0;
    screen = 'playing';
    hud.showPlaying();
    scene.setInteractiveMode(true);
    loadContractAt(0);
  });

  hud.on('cycleTheme', () => {
    const unlocked = saveData.unlockedThemes;
    if (unlocked.length <= 1) {
      labAudio.playSfx('click');
      const nextTheme = THEMES[THEME_ORDER[1]];
      hud.showThemeToast(
        `Clear ${nextTheme.unlockRequirement} contracts to unlock ${nextTheme.name}`
      );
      return;
    }
    const idx = unlocked.indexOf(saveData.selectedTheme);
    const nextId = unlocked[(idx + 1) % unlocked.length];
    saveData.selectedTheme = nextId;
    applyThemeCss(nextId);
    scene.setTheme(nextId);
    hud.setThemeDisplay(nextId, unlocked.length, THEME_ORDER.length);
    labAudio.playSfx('theme_switch');
    void saveProgress(saveData);
    syncWindowState();
  });

  hud.on('toggleMute', () => {
    const muted = labAudio.toggleMute();
    hud.setMuted(muted);
  });

  // Periodic & tab-close autosave
  bindAutoSave(() => ({ ...saveData }));

  // Expose deterministic window.game handle
  const handle: GameHandle = {
    state: {
      screen: 'title',
      score: 0,
      lives: 3,
      contractIndex: 0,
      contractTotal: CONTRACTS.length,
      contractTitle: CONTRACTS[0].title,
      clarityPct: 0,
      lockedCount: 0,
      totalConnections: CONTRACTS[0].connections.length,
      mistakes: 0,
      theme: saveData.selectedTheme,
      approved: false,
      player: { x: 0, y: 0 },
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
      syncWindowState();
    },
    pause() {
      paused = true;
      game.scene.pause('CircuitScene');
    },
    resume() {
      if (paused) {
        paused = false;
        game.scene.resume('CircuitScene');
      }
    },
    loadContract(index: number) {
      if (screen === 'title') {
        screen = 'playing';
        hud.showPlaying();
        scene.setInteractiveMode(true);
      }
      loadContractAt(index);
    },
    solveCurrentContract() {
      scene.solveCurrentContract();
    },
  };
  window.game = handle;

  // Sync theme once scene finishes creating
  game.events.once('ready', () => {
    scene.setTheme(saveData.selectedTheme);
    syncWindowState();
  });
}

void bootstrap();
