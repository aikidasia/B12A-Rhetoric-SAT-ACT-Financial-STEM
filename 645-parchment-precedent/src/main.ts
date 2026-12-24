import Phaser from 'phaser';
import { DeskScene } from './scenes/DeskScene';
import { ArchiveUI } from './ui/ArchiveUI';
import { CIVIC_DOCUMENTS } from './data/documents';
import { archiveAudio } from './systems/audio';
import { bindArchiveAutoSave, hydrateArchiveSave } from './systems/storage';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed cleanly if font API rejects
    }
  }

  const canvasHost = document.getElementById('phaser-root');
  const uiRoot = document.getElementById('ui-root');
  if (!canvasHost || !uiRoot) {
    throw new Error('Missing #phaser-root or #ui-root mount elements');
  }

  const savedData = await hydrateArchiveSave();

  const deskScene = new DeskScene();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: canvasHost,
    backgroundColor: '#1e2226',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [deskScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
      });
    }
  });

  // Unlock audio on first gesture anywhere
  const unlockOnce = () => {
    void archiveAudio.ensureUnlockedAndPlaying();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  const syncWindowHandle = () => {
    if (!ui) return;
    window.game = {
      state: {
        screen: ui.getScreen(),
        score: ui.getScore(),
        lives: 1,
        player: {
          activeCaseId: ui.getActiveCaseId(),
          phase: ui.getActivePhase(),
          casesCompleted: ui.getCompletedCaseCount(),
          totalCases: CIVIC_DOCUMENTS.length,
          clausesDecoded: ui.getTotalDecodedClauses(),
        },
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          deskScene.stepSimulation(dt);
        }
      },
      pause() {
        game.scene.pause('DeskScene');
      },
      resume() {
        game.scene.resume('DeskScene');
      },
      openCase(caseId: string) {
        ui.openCase(caseId);
      },
    };
  };

  const ui = new ArchiveUI(uiRoot, savedData, syncWindowHandle);
  syncWindowHandle();

  const unsubscribeAutoSave = bindArchiveAutoSave(() => ui.getSnapshot());
  window.addEventListener('beforeunload', () => {
    unsubscribeAutoSave();
  });
}

void bootstrap();
