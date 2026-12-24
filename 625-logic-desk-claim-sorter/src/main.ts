import Phaser from 'phaser';
import { DeskScene } from './scenes/DeskScene';
import { DeskAudio } from './audio';
import { DeskUI } from './ui/DeskUI';
import type { FallacyId, GameHandle } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const audio = new DeskAudio();
  const deskScene = new DeskScene();
  deskScene.attachAudio(audio);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#121821',
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    callbacks: {
      postBoot: (bootedGame) => {
        enableTileSpriteHardwareRepeat(bootedGame);
        const canvas = bootedGame.canvas;
        if (canvas) {
          canvas.style.touchAction = 'none';
          canvas.addEventListener('webglcontextlost', (ev) => {
            ev.preventDefault();
          });
        }
      },
    },
    scene: [deskScene],
  });

  // Unlock audio on first pointer or key interaction
  const unlockOnce = () => {
    audio.unlockAndStartBgm();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  // Bind UI once scene is ready
  const ui = new DeskUI(deskScene);

  // Expose deterministic window.game handle
  const handle: GameHandle = {
    get state() {
      const snap = deskScene.getHudSnapshot();
      const mappedScreen: 'title' | 'playing' | 'gameover' =
        snap.screen === 'title'
          ? 'title'
          : snap.screen === 'gameover'
            ? 'gameover'
            : 'playing';
      return {
        screen: mappedScreen,
        phase: snap.screen,
        score: snap.score,
        lives: snap.credibility,
        credibility: snap.credibility,
        shift: snap.shift,
        streak: snap.streak,
        accuracy: snap.accuracy,
        clogsCount: snap.clogsCount,
        activeCardsCount: snap.activeCardsCount,
        peerCharges: snap.peerCharges,
        player: {
          focusedCardId: snap.focusedCard?.uid ?? null,
          focusedStage: snap.focusedCard?.stage ?? null,
          focusedFallacy: snap.focusedCard?.template.fallacy ?? null,
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        deskScene.stepSimulation(dt);
      }
    },
    pause() {
      deskScene.pauseGame();
    },
    resume() {
      deskScene.resumeGame();
    },
    startGame() {
      deskScene.startNewGame();
    },
    tagFallacy(id: FallacyId) {
      deskScene.tagFallacy(id);
    },
    pickCorrection(index: number) {
      deskScene.pickCorrection(index);
    },
    usePeerReview() {
      deskScene.usePeerReview();
    },
    clearClog() {
      deskScene.clearFrontClog();
    },
  };

  window.game = handle;

  window.addEventListener('beforeunload', () => {
    ui.dispose();
    audio.dispose();
    game.destroy(true);
  });
}

boot();
