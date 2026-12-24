import { AllegoryGame } from './game';
import { GameUI } from './ui';
import type { RenderAssets } from './renderer';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #game-canvas element');
  }

  // Wait for bundled OFL fonts before rendering canvas typography
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fall back gracefully if font loading rejects
    }
  }

  const [parchment, blueprint, compass] = await Promise.all([
    loadImage('assets/backgrounds/parchment_top.png'),
    loadImage('assets/backgrounds/blueprint_bottom.png'),
    loadImage('assets/sprites/compass_seal.png'),
  ]);

  const assets: RenderAssets = { parchment, blueprint, compass };
  const game = new AllegoryGame(canvas);
  const ui = new GameUI(game);
  game.setUiChangeHandler(() => ui.sync());

  await game.init(assets);
  ui.sync();
}

void bootstrap();
