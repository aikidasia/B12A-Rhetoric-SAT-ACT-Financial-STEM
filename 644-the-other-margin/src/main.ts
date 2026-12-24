import { OtherMarginGame } from './gameController';

function boot(): void {
  const root = document.getElementById('app');
  const canvas = document.getElementById('ambient-canvas') as HTMLCanvasElement | null;
  if (!root || !canvas) {
    throw new Error('Missing #app or #ambient-canvas mount elements');
  }

  const game = new OtherMarginGame(root, canvas);

  window.game = {
    get state() {
      return game.getState();
    },
    sim(seconds: number) {
      game.sim(seconds);
    },
    pause() {
      game.pause();
    },
    resume() {
      game.resume();
    },
    startNewTrial() {
      game.startNewTrial();
    },
    selectOption(slotId: string, optionId: string) {
      game.selectOption(slotId, optionId);
    },
    advanceBeat() {
      game.advanceBeat();
    },
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
