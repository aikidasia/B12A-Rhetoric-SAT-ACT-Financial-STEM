import { SeminarAudio } from './audio';
import { RoundtableRenderer } from './canvas/RoundtableRenderer';
import { SeminarEngine } from './game/SeminarEngine';
import { SeminarUI } from './ui/SeminarUI';
import type { GameHandle } from './types';

function bootstrap(): void {
  const canvas = document.getElementById('seminar-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #seminar-canvas element');
  }

  const audio = new SeminarAudio();
  const engine = new SeminarEngine();
  const renderer = new RoundtableRenderer(canvas);
  const ui = new SeminarUI(engine, audio);

  let paused = false;
  let lastFrameMs = performance.now();

  const syncAll = () => {
    const snap = engine.getSnapshot();
    renderer.syncState(
      snap.activeSpeakerId,
      snap.lastResponderId,
      snap.depth,
      engine.getLinks(),
      snap.screen === 'gameover'
    );
    ui.render(snap);
    if (window.game) {
      window.game.state = snap;
    }
  };

  engine.on('stateChange', syncAll);

  engine.on('moveResolved', ({ option, toPeerId, reachedMilestone }) => {
    renderer.triggerLinkFeedback(toPeerId, option.category, option.depthDelta, option.isBreakthrough);

    if (option.category === 'closed') {
      audio.playSfx('shallow_nudge', 0.7);
      ui.showMoveFeedback(`+${option.depthDelta} Depth · Closed Question`, option.facilitatorFeedback, 'shallow');
    } else if (option.category === 'curveball' || option.category === 'nudge') {
      audio.playSfx('curveball', 0.8);
      ui.showMoveFeedback(`+${option.depthDelta} Depth · ${option.label}!`, option.facilitatorFeedback, 'breakthrough');
    } else if (option.isBreakthrough) {
      audio.playSfx('deep_insight', 0.82);
      ui.showMoveFeedback(`+${option.depthDelta} Depth · Breakthrough!`, option.facilitatorFeedback, 'breakthrough');
    } else {
      audio.playSfx('idea_link', 0.78);
      ui.showMoveFeedback(`+${option.depthDelta} Depth · ${option.label}`, option.facilitatorFeedback, 'normal');
    }

    if (reachedMilestone) {
      audio.playSfx('milestone', 0.85);
    }
  });

  engine.on('milestoneReached', () => {
    audio.playSfx('milestone', 0.88);
  });

  const handleResize = () => {
    renderer.resize();
    renderer.render();
  };
  window.addEventListener('resize', handleResize);

  const handle: GameHandle = {
    state: engine.getSnapshot(),
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        renderer.step(dt);
      }
      renderer.render();
      handle.state = engine.getSnapshot();
    },
    pause() {
      paused = true;
      engine.setPaused(true);
    },
    resume() {
      paused = false;
      engine.setPaused(false);
      lastFrameMs = performance.now();
    },
    startSeminar(topicIndex?: number) {
      engine.startSeminar(topicIndex);
    },
    chooseMove(optionIndex: number) {
      engine.chooseMove(optionIndex);
    },
    nextTurn() {
      engine.nextTurn();
    },
  };
  window.game = handle;

  // Initial render once fonts are ready (with immediate fallback render first)
  syncAll();
  renderer.render();

  if (document.fonts && document.fonts.ready) {
    void document.fonts.ready.then(() => {
      renderer.render();
    });
  }

  const loop = (nowMs: number) => {
    const dt = Math.min(0.1, Math.max(0, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;
    if (!paused) {
      renderer.step(dt);
    }
    renderer.render();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
