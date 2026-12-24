import Phaser from 'phaser';
import { ConveyorScene } from './scenes/ConveyorScene';
import { SoundController } from './audio';
import { ExamHUD } from './ui';
import { GameController } from './gameController';
import type { GameMode } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as {
    renderNodes?: {
      getNode?: (name: string) => Record<string, unknown> | undefined;
    };
  })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions: { wrapFrame: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: {
          u0: number;
          v0: number;
          u1: number;
          v1: number;
          source?: { glTexture?: { wrapS: number; wrapT: number } };
        };
        uvMatrix: { quad: number[] };
      }
    | undefined;

  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx, go, el) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f?.u0 === 0 &&
      f?.v0 === 1 &&
      f?.u1 === 1 &&
      f?.v1 === 0;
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

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 1200)),
      ]);
    } catch {
      // Continue with fallback font if needed
    }
  }

  const sound = new SoundController();
  void sound.init();

  const scene = new ConveyorScene();
  let controller: GameController | null = null;

  const hud = new ExamHUD({
    onStart: (mode: GameMode) => controller?.startGame(mode),
    onSelectGate: (index: number) => controller?.selectGate(index),
    onToggleMute: () => sound.toggleMute(),
  });
  hud.setMuteVisual(sound.isMuted());

  controller = new GameController(scene, hud, sound);

  scene.setBridge(
    {
      get beltSpeedPx() {
        return controller?.getBeltSpeedPx() ?? 42;
      },
      get beltProgress() {
        return controller?.getSnapshot().beltProgress ?? 0;
      },
      get shields() {
        return controller?.getSnapshot().shields ?? 0;
      },
      get streak() {
        return controller?.getSnapshot().streak ?? 0;
      },
      get isPlaying() {
        return controller?.getSnapshot().screen === 'playing';
      },
      onTick: (dt: number) => {
        controller?.step(dt);
      },
    },
    () => {
      hud.enableStart();
    }
  );

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0f172a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    controller?.pause();
  });
  game.canvas?.addEventListener('webglcontextrestored', () => {
    controller?.resume();
  });

  // Expose deterministic debug & playtest handle
  window.game = {
    get state() {
      return controller!.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepVisuals(dt);
        controller!.step(dt);
      }
    },
    pause() {
      controller!.pause();
    },
    resume() {
      controller!.resume();
    },
    startGame(mode?: GameMode) {
      controller!.startGame(mode);
    },
    selectGate(index: number) {
      controller!.selectGate(index);
    },
  };
}

void bootstrap();
