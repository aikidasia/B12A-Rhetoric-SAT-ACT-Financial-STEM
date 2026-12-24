import Phaser from 'phaser';
import { BenchScene } from './scenes/BenchScene';
import { GameController } from './systems/gameController';
import { LabSound } from './systems/sound';

async function boot(): Promise<void> {
  // Wait for local OFL fonts so Canvas/Phaser labels render cleanly
  try {
    await document.fonts.ready;
  } catch {
    // proceed with fallback font
  }

  const sound = new LabSound();
  void sound.preload();

  let controller: GameController | null = null;

  const benchScene = new BenchScene(() => {
    if (!controller) {
      controller = new GameController(benchScene, sound);
      void controller.init();
    }
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-canvas-host',
    backgroundColor: '#070d19',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [benchScene],
  };

  const game = new Phaser.Game(config);

  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
}

void boot();
