import { ProseFlowGame } from './game';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const game = new ProseFlowGame();
  window.game = game.createHandle();
  await game.init();
}

void bootstrap();
