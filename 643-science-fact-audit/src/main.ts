import Phaser from 'phaser';
import { NewsroomAudio } from './audio';
import { DeskScene } from './DeskScene';
import { GameController } from './GameController';
import type { AuditCriterion, StampVerdict } from './types';

async function bootstrap(): Promise<void> {
  // Wait for local OFL fonts so Canvas/DOM editorial typography renders cleanly
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const audio = new NewsroomAudio();
  void audio.init();

  const deskScene = new DeskScene();
  const mount = document.getElementById('phaser-mount');
  if (!mount) throw new Error('Missing #phaser-mount container');

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: mount,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2a1d15',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      powerPreference: 'default',
    },
    scene: [deskScene],
  });

  // Handle WebGL context loss gracefully
  phaserGame.events.once(Phaser.Core.Events.READY, () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.style.touchAction = 'none';
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  const controller = new GameController(audio, () => {
    return phaserGame.scene.isActive('DeskScene') ? deskScene : null;
  });

  // Enable Start button once DeskScene completes create()
  const startBtn = document.getElementById('btn-start') as HTMLButtonElement | null;
  if (startBtn) {
    startBtn.disabled = true;
    deskScene.setOnReady(() => {
      startBtn.disabled = false;
    });
    // Fallback unlock in case WebGL/Canvas boot already finished
    window.setTimeout(() => {
      if (startBtn.disabled) startBtn.disabled = false;
    }, 600);
  }

  // Main rAF loop for leak timer & gamepad polling
  let lastTs = performance.now();
  const tick = (ts: number): void => {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    controller.step(dt);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // Expose deterministic window.game handle for pf-inspect and pf-playtest
  window.game = {
    get state() {
      return controller.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const stepDt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        controller.step(stepDt);
      }
    },
    pause() {
      controller.pause();
    },
    resume() {
      controller.resume();
    },
    startGame() {
      controller.startGame();
    },
    toggleCriterion(criterion: AuditCriterion) {
      controller.toggleCriterion(criterion);
    },
    slamStamp(verdict: StampVerdict) {
      controller.slamStamp(verdict);
    },
    nextCase() {
      controller.nextCase();
    },
  };
}

void bootstrap();
