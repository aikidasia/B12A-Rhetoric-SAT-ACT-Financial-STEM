import { ScholarAudio } from './audio';
import { CanvasBench } from './canvasBench';
import { GameController } from './gameController';
import type { GameHandle } from './types';

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('bench-canvas') as HTMLCanvasElement | null;
  const linkCanvas = document.getElementById('link-canvas') as HTMLCanvasElement | null;
  const uiRoot = document.getElementById('ui-root');
  if (!canvas || !uiRoot) {
    throw new Error('Missing #bench-canvas or #ui-root');
  }

  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const audio = new ScholarAudio();
  const bench = new CanvasBench(canvas, linkCanvas);
  const controller = new GameController(uiRoot, bench, audio);

  // Unlock audio on first pointer or keyboard gesture
  const unlockOnce = () => {
    audio.initAndUnlock();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  // Animation loop
  let lastTs = performance.now();
  let rafId = 0;

  const tick = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;
    controller.step(dt);
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  // Expose deterministic window.game handle for playtesting & inspection
  const handle: GameHandle = {
    get state() {
      return controller.getPublicState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        controller.step(dt);
      }
    },
    pause() {
      controller.pause();
    },
    resume() {
      controller.resume();
    },
    startCase(index: number) {
      controller.startCase(index);
    },
  };
  window.game = handle;

  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(rafId);
    controller.dispose();
    bench.dispose();
    audio.dispose();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    bootstrap();
  });
} else {
  bootstrap();
}
