import Phaser from 'phaser';
import { RelayAudio } from './audio';
import { GameController } from './gameController';
import { CircuitScene } from './scenes/CircuitScene';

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
  try {
    await document.fonts.ready;
  } catch {
    // Fallback gracefully if fonts API unavailable
  }

  const audio = new RelayAudio();
  void audio.init();

  const circuitScene = new CircuitScene();
  const controller = new GameController(circuitScene, audio);

  circuitScene.setOnReady(() => {
    controller.markSceneReady();
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#070b14',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    scene: [circuitScene],
    callbacks: {
      postBoot: (bootedGame) => {
        enableTileSpriteHardwareRepeat(bootedGame);
        const canvas = bootedGame.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (ev) => {
            ev.preventDefault();
          });
        }
      },
    },
  });

  window.game = {
    get state() {
      return controller.getStateSnapshot();
    },
    sim(seconds: number) {
      controller.sim(seconds);
    },
    pause() {
      controller.pause();
      game.loop.sleep();
    },
    resume() {
      controller.resume();
      game.loop.wake();
    },
    start() {
      controller.start();
    },
    restart() {
      controller.restart();
    },
    selectArrow(relation) {
      controller.selectArrow(relation);
    },
    selectWord(index) {
      controller.selectWord(index);
    },
    switchBus(index) {
      controller.switchBus(index);
    },
  };
}

void boot();
