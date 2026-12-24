import { SynthesisDeskGame } from './game/SynthesisDeskGame';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const canvas = document.getElementById('desk-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #desk-canvas element');
  }
  const vfxCanvas = document.getElementById('vfx-canvas') as HTMLCanvasElement | null;

  const game = new SynthesisDeskGame(canvas, vfxCanvas);
  window.game = game.getHandle();

  window.addEventListener('beforeunload', () => {
    game.dispose();
  });
}

void bootstrap();
