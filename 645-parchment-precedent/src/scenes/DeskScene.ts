import Phaser from 'phaser';
import { deskEvents } from '../systems/events';

interface DustMote {
  graphic: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
}

export class DeskScene extends Phaser.Scene {
  private bgImage: Phaser.GameObjects.Image | null = null;
  private lampGlow: Phaser.GameObjects.Arc | null = null;
  private inkwellProp: Phaser.GameObjects.Image | null = null;
  private weightProp: Phaser.GameObjects.Image | null = null;
  private sealProp: Phaser.GameObjects.Image | null = null;
  private dustMotes: DustMote[] = [];
  private simTime = 0;

  private onStampBound = (payload: { xNorm?: number; yNorm?: number }) => {
    this.playStampEffect(payload.xNorm ?? 0.5, payload.yNorm ?? 0.5);
  };

  private onShimmerBound = (payload: { xNorm?: number; yNorm?: number; color?: number }) => {
    this.playShimmerBurst(payload.xNorm ?? 0.5, payload.yNorm ?? 0.5, payload.color ?? 0xd8b46a);
  };

  private onCaseSealedBound = () => {
    this.playCaseSealedFlourish();
  };

  constructor() {
    super({ key: 'DeskScene' });
  }

  public preload(): void {
    this.load.image('desk_slate', 'assets/backgrounds/desk_slate.png');
    this.load.image('prop_inkwell_quill', 'assets/sprites/prop_inkwell_quill.png');
    this.load.image('prop_wax_seal', 'assets/sprites/prop_wax_seal.png');
    this.load.image('prop_brass_weight', 'assets/sprites/prop_brass_weight.png');
    this.load.image('prop_dossier_folio', 'assets/sprites/prop_dossier_folio.png');
  }

  public create(): void {
    this.dustMotes = [];
    this.simTime = 0;

    // Warm courtroom slate desk background
    this.bgImage = this.add.image(0, 0, 'desk_slate').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle breathing amber banker's-lamp light pool
    this.lampGlow = this.add
      .circle(0, 0, 320, 0xf2c97d, 0.08)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(1);

    // Top-down desk props framing the evidence desk
    this.weightProp = this.add
      .image(0, 0, 'prop_brass_weight')
      .setOrigin(0.5, 0.5)
      .setDepth(3)
      .setAlpha(0.92);

    this.inkwellProp = this.add
      .image(0, 0, 'prop_inkwell_quill')
      .setOrigin(0.5, 0.5)
      .setDepth(3)
      .setAlpha(0.94);

    this.sealProp = this.add
      .image(0, 0, 'prop_wax_seal')
      .setOrigin(0.5, 0.5)
      .setDepth(3)
      .setAlpha(0.88);

    // Ambient warm dust motes floating in the lamp light
    const w = this.scale.width;
    const h = this.scale.height;
    for (let i = 0; i < 22; i++) {
      const r = Phaser.Math.FloatBetween(1.2, 2.8);
      const baseAlpha = Phaser.Math.FloatBetween(0.08, 0.24);
      const mote = this.add
        .circle(
          Phaser.Math.FloatBetween(w * 0.08, w * 0.92),
          Phaser.Math.FloatBetween(h * 0.08, h * 0.92),
          r,
          0xf7dca3,
          baseAlpha,
        )
        .setDepth(4);
      this.dustMotes.push({
        graphic: mote,
        vx: Phaser.Math.FloatBetween(-6, 6),
        vy: Phaser.Math.FloatBetween(-4, -1.2),
        baseAlpha,
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    this.layoutDesk(this.scale.width, this.scale.height);

    this.scale.on('resize', this.handleResize, this);
    deskEvents.on('desk:stamp', this.onStampBound);
    deskEvents.on('desk:shimmer', this.onShimmerBound);
    deskEvents.on('desk:case-sealed', this.onCaseSealedBound);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      deskEvents.off('desk:stamp', this.onStampBound);
      deskEvents.off('desk:shimmer', this.onShimmerBound);
      deskEvents.off('desk:case-sealed', this.onCaseSealedBound);
      this.dustMotes = [];
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;
    const w = this.scale.width;
    const h = this.scale.height;

    if (this.lampGlow) {
      this.lampGlow.setAlpha(0.065 + Math.sin(this.simTime * 0.85) * 0.02);
    }

    for (const mote of this.dustMotes) {
      mote.graphic.x += mote.vx * dt;
      mote.graphic.y += mote.vy * dt;
      mote.graphic.setAlpha(
        mote.baseAlpha * (0.65 + 0.35 * Math.sin(this.simTime * 1.4 + mote.phase)),
      );
      if (mote.graphic.y < -10) {
        mote.graphic.y = h + 10;
        mote.graphic.x = Phaser.Math.FloatBetween(w * 0.08, w * 0.92);
      }
      if (mote.graphic.x < -10) mote.graphic.x = w + 10;
      if (mote.graphic.x > w + 10) mote.graphic.x = -10;
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutDesk(gameSize.width, gameSize.height);
  }

  private layoutDesk(width: number, height: number): void {
    if (!this.bgImage) return;

    // Cover viewport cleanly with slate courtroom desk
    const scaleX = width / this.bgImage.width;
    const scaleY = height / this.bgImage.height;
    const coverScale = Math.max(scaleX, scaleY);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(coverScale);

    if (this.lampGlow) {
      this.lampGlow
        .setPosition(width * 0.5, height * 0.16)
        .setRadius(Math.max(width, height) * 0.38);
    }

    const compact = width < 920 || height < 500;
    const propScale = compact ? 0.24 : Math.min(0.42, Math.max(0.28, width / 3200));

    if (this.weightProp) {
      this.weightProp
        .setPosition(compact ? 36 : 54, height - (compact ? 34 : 52))
        .setScale(propScale * 0.95)
        .setVisible(width >= 680);
    }

    if (this.inkwellProp) {
      this.inkwellProp
        .setPosition(width - (compact ? 42 : 66), height - (compact ? 38 : 58))
        .setScale(propScale * 1.1)
        .setVisible(width >= 680);
    }

    if (this.sealProp) {
      this.sealProp
        .setPosition(width - (compact ? 40 : 62), compact ? 74 : 96)
        .setScale(propScale * 0.78)
        .setRotation(-0.14)
        .setVisible(width >= 960);
    }
  }

  private playStampEffect(xNorm: number, yNorm: number): void {
    const x = this.scale.width * xNorm;
    const y = this.scale.height * yNorm;

    const stamp = this.add
      .image(x, y, 'prop_wax_seal')
      .setDepth(20)
      .setScale(0.7)
      .setAlpha(0.95)
      .setRotation(Phaser.Math.FloatBetween(-0.18, 0.18));

    this.tweens.add({
      targets: stamp,
      scale: 0.36,
      duration: 170,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.playShimmerBurst(xNorm, yNorm, 0xd8b46a);
        this.tweens.add({
          targets: stamp,
          alpha: 0,
          scale: 0.42,
          delay: 420,
          duration: 380,
          ease: 'Sine.easeInOut',
          onComplete: () => stamp.destroy(),
        });
      },
    });
  }

  private playShimmerBurst(xNorm: number, yNorm: number, color: number): void {
    const cx = this.scale.width * xNorm;
    const cy = this.scale.height * yNorm;

    for (let i = 0; i < 14; i++) {
      const angle = (Math.PI * 2 * i) / 14 + Phaser.Math.FloatBetween(-0.18, 0.18);
      const dist = Phaser.Math.FloatBetween(28, 76);
      const dot = this.add
        .circle(cx, cy, Phaser.Math.FloatBetween(2, 4.2), color, 0.85)
        .setDepth(19);

      this.tweens.add({
        targets: dot,
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.3,
        duration: Phaser.Math.Between(420, 680),
        ease: 'Cubic.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private playCaseSealedFlourish(): void {
    this.playStampEffect(0.5, 0.46);
    this.time.delayedCall(150, () => {
      this.playShimmerBurst(0.35, 0.48, 0xe8c77b);
      this.playShimmerBurst(0.65, 0.48, 0xc74a4a);
    });
  }
}
