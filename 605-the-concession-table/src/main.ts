import Phaser from 'phaser';
import { ChamberAudio } from './audio';
import { ChamberScene } from './scenes/ChamberScene';
import { NegotiationEngine } from './state';
import { DeskUI } from './ui/DeskUI';

async function bootstrap(): Promise<void> {
  // Wait for offline Spectral OFL fonts before rendering canvas text
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback to Georgia serif
    }
  }

  const engine = new NegotiationEngine();
  const audio = new ChamberAudio();
  const ui = new DeskUI(engine, audio);
  const chamberScene = new ChamberScene();

  chamberScene.setDependencies(engine, () => {
    ui.markSceneReady();
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1e110b',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [chamberScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
  });

  // Expose deterministic window.game handle for pf-inspect and pf-playtest
  window.game = {
    get state() {
      return engine.snapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      for (let i = 0; i < steps; i++) {
        game.step(performance.now() + i * 16.666, 16.666);
      }
    },
    pause() {
      game.scene.pause('ChamberScene');
    },
    resume() {
      game.scene.resume('ChamberScene');
    },
    startNewSession() {
      engine.startSession();
    },
  };
}

void bootstrap();
