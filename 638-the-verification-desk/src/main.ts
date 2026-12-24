import { DeskCanvasFx } from './canvasFx';
import { VerificationDeskGame } from './game';
import { NewsroomAudio } from './sfx';
import { NewsroomUI } from './ui';

async function bootstrap(): Promise<void> {
  const fxCanvas = document.getElementById('fx-canvas') as HTMLCanvasElement | null;
  if (!fxCanvas) throw new Error('Missing #fx-canvas');

  const audio = new NewsroomAudio();
  void audio.preload();

  const fx = new DeskCanvasFx(fxCanvas);
  const game = new VerificationDeskGame();
  const ui = new NewsroomUI(game, audio, fx);

  // Expose deterministic handle for playtesting and inspection
  window.game = {
    get state() {
      return game.getSnapshot();
    },
    sim(seconds: number) {
      game.sim(seconds);
      fx.update(seconds);
      fx.render();
    },
    pause() {
      game.paused = true;
    },
    resume() {
      game.paused = false;
    },
    startShift() {
      game.startShift();
    },
    getActiveCase() {
      return game.activeCase;
    },
  };

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  let lastTime = performance.now();
  const frame = (now: number) => {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    game.update(dt);
    ui.tick(dt);
    fx.update(dt);
    fx.render();

    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

void bootstrap();
