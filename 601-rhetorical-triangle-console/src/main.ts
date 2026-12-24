import Phaser from 'phaser';
import { GameController } from './state';
import { WarRoomScene } from './scenes/WarRoomScene';
import { ConsoleOverlay } from './ui/ConsoleOverlay';
import { warRoomAudio } from './audio';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed with fallback fonts if font loading is unavailable
  }

  const controller = new GameController();
  const scene = new WarRoomScene();
  scene.setController(controller);

  const phaserParent = document.getElementById('phaser-container');
  const uiRoot = document.getElementById('ui-overlay');
  if (!phaserParent || !uiRoot) return;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: phaserParent,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b121e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // First pointer gesture unlocks WebAudio
  const unlockOnce = (): void => {
    void warRoomAudio.unlockAndStart();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  const overlay = new ConsoleOverlay(uiRoot, controller);

  // Light hardware gamepad confirm support
  let prevConfirm = false;
  const pollGamepad = (): void => {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      const confirm = Boolean(pad.buttons[0]?.pressed || pad.buttons[9]?.pressed);
      if (confirm && !prevConfirm) {
        const snap = controller.getSnapshot();
        if (snap.screen === 'title') controller.startCampaign();
        else if (snap.screen === 'playing' && snap.phase === 'result') controller.advanceAfterResult();
        else if (snap.screen === 'gameover' || snap.screen === 'victory') controller.startCampaign();
      }
      prevConfirm = confirm;
    }
    requestAnimationFrame(pollGamepad);
  };
  requestAnimationFrame(pollGamepad);

  // Expose deterministic window.game handle for pf-inspect / pf-playtest
  window.game = {
    get state() {
      return controller.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        controller.step(dt);
      }
      overlay.render();
    },
    pause() {
      controller.paused = true;
      game.scene.pause('WarRoomScene');
    },
    resume() {
      controller.paused = false;
      game.scene.resume('WarRoomScene');
    },
    startCampaign() {
      controller.startCampaign();
    },
    triggerDisruptionNow() {
      controller.triggerDisruption();
    },
  };
}

void boot();
