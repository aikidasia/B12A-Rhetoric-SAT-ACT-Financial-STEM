import Phaser from 'phaser';
import { SoundManager } from './audio/SoundManager';
import { ArchiveScene } from './game/ArchiveScene';
import { ArchiveUI } from './ui/ArchiveUI';
import type { GameHandle } from './types';

async function bootstrap(): Promise<void> {
  // Wait for bundled OFL fonts before rendering canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed gracefully if font API is unavailable
    }
  }

  const soundMgr = new SoundManager();
  void soundMgr.preload();

  const archiveScene = new ArchiveScene();
  let ui!: ArchiveUI;

  archiveScene.configure(soundMgr, {
    onSelectStack: (stackId: string) => {
      ui?.selectStack(stackId);
    },
    onDropStackOnTimeline: (stackId: string, clientX: number, clientY: number) => {
      return ui ? ui.handleCanvasDropOnTimeline(stackId, clientX, clientY) : false;
    },
    onSceneReady: () => {
      const startBtn = document.getElementById('btn-start-game') as HTMLButtonElement | null;
      if (startBtn) startBtn.disabled = false;
    },
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1b110a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [archiveScene],
  });

  ui = new ArchiveUI(soundMgr, archiveScene);

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle for automated playtesting
  const handle: GameHandle = {
    get state() {
      return ui.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        archiveScene.stepSimulation(dt);
      }
    },
    pause() {
      game.scene.pause('ArchiveScene');
    },
    resume() {
      game.scene.resume('ArchiveScene');
    },
    openDrawer(drawerIndex: number) {
      ui.openDrawer(drawerIndex);
    },
    peelStack(stackId: string) {
      return ui.peelStack(stackId);
    },
    pinDocToDate(docId: string, dateKey: string) {
      return ui.pinDocToDate(docId, dateKey);
    },
  };

  window.game = handle;
}

void bootstrap();
