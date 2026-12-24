import { SoundEngine } from './audio';
import { DraftingCanvasRenderer } from './canvasRenderer';
import { GameController } from './gameController';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed if font loading fails in headless fallback
    }
  }

  const canvas = document.getElementById('drafting-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #drafting-canvas element.');
  }

  const renderer = new DraftingCanvasRenderer(canvas);
  const sound = new SoundEngine();
  const controller = new GameController(renderer, sound);
  await controller.init();

  const handleResize = (): void => {
    renderer.resize();
  };
  window.addEventListener('resize', handleResize);

  // Expose deterministic debug/test handle
  window.game = {
    get state() {
      return controller.getStateSnapshot();
    },
    sim(seconds: number) {
      controller.sim(seconds);
    },
    pause() {
      controller.pause();
    },
    resume() {
      controller.resume();
    },
    startNewGame() {
      controller.startNewGame();
    },
  };

  let lastTime = performance.now();
  const loop = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    controller.stepSimulation(dt);
    renderer.render();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

void bootstrap();
