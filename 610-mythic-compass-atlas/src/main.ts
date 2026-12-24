import { AtlasAudio } from './audio';
import { AtlasRenderer } from './canvas/AtlasRenderer';
import { ARCHETYPES } from './data/stories';
import { GameController } from './game/GameController';
import { HudOverlay } from './ui/HudOverlay';

async function waitForFonts(): Promise<void> {
  if (!document.fonts?.ready) return;
  await Promise.race([
    document.fonts.ready,
    new Promise<void>((resolve) => setTimeout(resolve, 600)),
  ]);
}

async function boot(): Promise<void> {
  await waitForFonts();

  const canvas = document.getElementById('atlas-canvas') as HTMLCanvasElement | null;
  const uiRoot = document.getElementById('ui-root');
  if (!canvas || !uiRoot) {
    throw new Error('Missing #atlas-canvas or #ui-root');
  }

  const audio = new AtlasAudio();
  void audio.preload();

  const renderer = new AtlasRenderer(canvas);
  const controller = new GameController(renderer, audio);
  const hud = new HudOverlay(uiRoot, canvas, controller, renderer);

  controller.subscribe((snap) => {
    hud.render(snap);
  });

  // Responsive viewport resize
  const onResize = (): void => {
    renderer.resize();
    renderer.render(controller.getSnapshot());
  };
  window.addEventListener('resize', onResize);

  // Keyboard shortcuts
  window.addEventListener('keydown', (ev) => {
    const snap = controller.getSnapshot();
    if (snap.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault();
      controller.startGame();
      return;
    }
    if (snap.screen === 'case_complete' && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault();
      controller.nextCase();
      return;
    }
    if (snap.screen === 'gameover' && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault();
      controller.startGame();
      return;
    }
    if (snap.screen !== 'playing') return;

    if (ev.key === 'ArrowLeft' || ev.key === 'q' || ev.key === 'Q') {
      ev.preventDefault();
      controller.rotateWheel(-1);
    } else if (ev.key === 'ArrowRight' || ev.key === 'e' || ev.key === 'E') {
      ev.preventDefault();
      controller.rotateWheel(1);
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      controller.cycleSelectedNode(-1);
    } else if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      controller.cycleSelectedNode(1);
    } else if (ev.key === 's' || ev.key === 'S') {
      ev.preventDefault();
      controller.toggleSubversion();
    } else if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      controller.attemptPlace(snap.alignedThreshold);
    } else if (ev.key >= '1' && ev.key <= '5') {
      const arch = ARCHETYPES[Number(ev.key) - 1];
      if (arch) controller.selectArchetype(arch.id);
    }
  });

  // Hardware Gamepad polling
  let prevButtons: boolean[] = [];
  const pollGamepad = (): void => {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;
    const pressed = (idx: number): boolean =>
      Boolean(pad.buttons[idx]?.pressed) && !prevButtons[idx];

    const snap = controller.getSnapshot();
    if (pressed(0) || pressed(9)) {
      if (snap.screen === 'title' || snap.screen === 'gameover') controller.startGame();
      else if (snap.screen === 'case_complete') controller.nextCase();
      else controller.attemptPlace(snap.alignedThreshold);
    } else if (snap.screen === 'playing') {
      if (pressed(4) || pressed(14)) controller.rotateWheel(-1);
      if (pressed(5) || pressed(15)) controller.rotateWheel(1);
      if (pressed(12)) controller.cycleSelectedNode(-1);
      if (pressed(13)) controller.cycleSelectedNode(1);
      if (pressed(2)) controller.toggleSubversion();
    }
    prevButtons = pad.buttons.map((b) => b.pressed);
  };

  // Expose typed window.game handle for deterministic verification
  window.game = {
    get state() {
      const s = controller.getSnapshot();
      const geom = renderer.getWheelGeometry(s.screen);
      return {
        screen: s.screen,
        score: s.score,
        lives: s.lives,
        streak: s.streak,
        timeRemaining: s.timeRemaining,
        caseIndex: s.caseIndex,
        placedCount: s.placedNodes.length,
        remainingCount: s.unplacedNodes.length,
        player: {
          x: Math.round(geom.cx),
          y: Math.round(geom.cy),
          wheelAngle: Number(s.wheelAngle.toFixed(3)),
          alignedThreshold: s.alignedThreshold,
        },
      };
    },
    sim(seconds: number): void {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        controller.step(dt);
      }
    },
    pause(): void {
      controller.pause();
    },
    resume(): void {
      controller.resume();
    },
    startGame(): void {
      controller.startGame();
    },
    selectNode(nodeId: string): void {
      controller.selectNode(nodeId);
    },
    selectArchetype(archetype): void {
      controller.selectArchetype(archetype);
    },
    toggleSubversion(): void {
      controller.toggleSubversion();
    },
    rotateWheel(deltaSectors: number): void {
      controller.rotateWheel(deltaSectors);
    },
    attemptPlace(threshold): boolean {
      return controller.attemptPlace(threshold);
    },
    nextCase(): void {
      controller.nextCase();
    },
  };

  // Main requestAnimationFrame loop
  let lastTs = performance.now();
  const loop = (ts: number): void => {
    const dt = Math.min((ts - lastTs) / 1000, 0.1);
    lastTs = ts;
    pollGamepad();
    controller.step(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

void boot();
