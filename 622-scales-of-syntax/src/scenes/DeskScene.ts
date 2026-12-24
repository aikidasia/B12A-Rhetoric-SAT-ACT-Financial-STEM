import Phaser from 'phaser';

interface DustMote {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
}

export class DeskScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private glowAura!: Phaser.GameObjects.Image;
  private scaleBase!: Phaser.GameObjects.Image;
  private scaleBeam!: Phaser.GameObjects.Image;
  private leftPan!: Phaser.GameObjects.Image;
  private rightPan!: Phaser.GameObjects.Image;
  private leftWeightSlip!: Phaser.GameObjects.Rectangle;
  private rightWeightSlip!: Phaser.GameObjects.Rectangle;
  private dustMotes: DustMote[] = [];

  private targetAngle = -0.14;
  private beamAngle = -0.14;
  private beamVelocity = 0;
  private panSway = 0;

  private isGameplayMode = false;
  private scaleXRatio = 0.265;
  private targetXRatio = 0.265;
  private isBalanced = false;
  private rightPanLoaded = false;
  private distortionLevel = 0;
  private elapsed = 0;
  private onReadyCallback?: () => void;

  constructor(onReady?: () => void) {
    super({ key: 'DeskScene' });
    this.onReadyCallback = onReady;
  }

  public preload(): void {
    this.load.image('desk_bg', 'assets/backgrounds/diplomatic_desk.png');
    this.load.image('scale_base', 'assets/sprites/scale_base.png');
    this.load.image('scale_beam', 'assets/sprites/scale_beam.png');
    this.load.image('scale_pan', 'assets/sprites/scale_pan.png');
    this.load.image('wax_seal', 'assets/sprites/wax_seal.png');
  }

  public create(): void {
    this.ensureProceduralTextures();

    this.bg = this.add.image(0, 0, 'desk_bg').setOrigin(0.5, 0.5);

    this.glowAura = this.add
      .image(0, 0, 'soft_glow')
      .setOrigin(0.5, 0.5)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0)
      .setTint(0xf5cf72);

    this.scaleBase = this.add.image(0, 0, 'scale_base').setOrigin(0.5, 0.99);
    this.leftPan = this.add.image(0, 0, 'scale_pan').setOrigin(0.5, 0.402);
    this.rightPan = this.add.image(0, 0, 'scale_pan').setOrigin(0.5, 0.402);
    this.scaleBeam = this.add.image(0, 0, 'scale_beam').setOrigin(0.5, 0.61);

    // Subtle parchment slip silhouettes sitting inside the brass dishes
    this.leftWeightSlip = this.add
      .rectangle(0, 0, 44, 14, 0xf6ebd2)
      .setStrokeStyle(1.5, 0x9c7432)
      .setAlpha(0.95);
    this.rightWeightSlip = this.add
      .rectangle(0, 0, 44, 14, 0xf6ebd2)
      .setStrokeStyle(1.5, 0x9c7432)
      .setAlpha(0);

    // Warm candlelight dust motes
    this.dustMotes = [];
    for (let i = 0; i < 22; i++) {
      const m = this.add
        .image(
          Phaser.Math.Between(0, Math.max(320, this.scale.width)),
          Phaser.Math.Between(0, Math.max(240, this.scale.height)),
          'soft_glow'
        )
        .setScale(Phaser.Math.FloatBetween(0.05, 0.14))
        .setTint(0xf4d58d)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.dustMotes.push({
        sprite: m,
        vx: Phaser.Math.FloatBetween(-6, 9),
        vy: Phaser.Math.FloatBetween(-8, -2),
        baseAlpha: Phaser.Math.FloatBetween(0.08, 0.26),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2)
      });
    }

    this.layoutScene(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    this.onReadyCallback?.();
  }

  private ensureProceduralTextures(): void {
    if (!this.textures.exists('soft_glow')) {
      const tex = this.textures.createCanvas('soft_glow', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
        grad.addColorStop(0, 'rgba(255, 248, 220, 1)');
        grad.addColorStop(0.4, 'rgba(255, 220, 130, 0.45)');
        grad.addColorStop(1, 'rgba(255, 200, 90, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        tex.refresh();
      }
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutScene(gameSize.width, gameSize.height);
  }

  private layoutScene(width: number, height: number): void {
    if (!this.bg) return;
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bg.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
    this.updateScaleTransform(width, height);
  }

  private updateScaleTransform(width: number, height: number): void {
    if (!this.scaleBase || !this.scaleBeam) return;

    const compact = height < 470 || width < 880;
    const scaleUnit = compact
      ? Math.min(width / 1100, height / 640) * 0.86
      : Math.min(width / 1280, height / 720) * 0.94;

    const baseScale = Math.max(0.36, Math.min(0.82, scaleUnit * 0.8));
    const beamScale = baseScale * 0.88;
    const panScale = baseScale * 0.72;

    const deskAnchorY = compact ? height * 0.81 : height * 0.82;
    const anchorX = width * this.scaleXRatio;

    this.scaleBase.setPosition(anchorX, deskAnchorY).setScale(baseScale);

    // Fulcrum pivot sits at 294px above bottom of 512px scale_base
    const fulcrumX = anchorX;
    const fulcrumY = deskAnchorY - 294 * baseScale;

    this.scaleBeam
      .setPosition(fulcrumX, fulcrumY)
      .setScale(beamScale)
      .setRotation(this.beamAngle);

    this.glowAura
      .setPosition(fulcrumX, fulcrumY + 12 * baseScale)
      .setScale(baseScale * 3.1);

    // Hook endpoints in source pixels relative to beam pivot (256, 78)
    const hookDx = 236 * beamScale;
    const hookDy = 26 * beamScale;
    const cos = Math.cos(this.beamAngle);
    const sin = Math.sin(this.beamAngle);

    const leftHookX = fulcrumX + (-hookDx * cos - hookDy * sin);
    const leftHookY = fulcrumY + (-hookDx * sin + hookDy * cos);

    const rightHookX = fulcrumX + (hookDx * cos - hookDy * sin);
    const rightHookY = fulcrumY + (hookDx * sin + hookDy * cos);

    this.leftPan
      .setPosition(leftHookX, leftHookY)
      .setScale(panScale)
      .setRotation(this.panSway);

    this.rightPan
      .setPosition(rightHookX, rightHookY)
      .setScale(panScale)
      .setRotation(this.panSway);

    // Parchment slips resting inside the brass dishes (258px below ring in 512px pan sprite)
    const dishDrop = 252 * panScale;
    const slipW = Math.max(30, 68 * panScale);
    const slipH = Math.max(8, 16 * panScale);

    this.leftWeightSlip
      .setSize(slipW, slipH)
      .setPosition(
        leftHookX - Math.sin(this.panSway) * dishDrop,
        leftHookY + Math.cos(this.panSway) * dishDrop
      )
      .setRotation(this.panSway);

    this.rightWeightSlip
      .setSize(slipW, slipH)
      .setPosition(
        rightHookX - Math.sin(this.panSway) * dishDrop,
        rightHookY + Math.cos(this.panSway) * dishDrop
      )
      .setRotation(this.panSway)
      .setAlpha(this.rightPanLoaded ? 0.96 : 0);
  }

  public setMode(gameplay: boolean): void {
    this.isGameplayMode = gameplay;
    this.targetXRatio = 0.265;
    if (!gameplay) {
      this.isBalanced = false;
      this.rightPanLoaded = false;
      this.targetAngle = 0;
    }
  }

  public resetScaleForArticle(): void {
    this.isBalanced = false;
    this.rightPanLoaded = false;
    this.targetAngle = -0.15;
    this.beamVelocity -= 0.45;
  }

  public applyScaleComparison(valid: boolean, weightBias: number): void {
    this.rightPanLoaded = true;
    if (valid) {
      this.isBalanced = true;
      this.targetAngle = 0;
      this.beamVelocity += 0.35;
      this.emitGoldenBurst(this.scaleBeam.x, this.scaleBeam.y, 18, 0xf7d87c);
    } else {
      this.isBalanced = false;
      const tipDir = weightBias >= 0 ? 1 : -1;
      this.targetAngle = tipDir * 0.24;
      this.beamVelocity += tipDir * 1.45;
      this.emitGoldenBurst(this.rightPan.x, this.rightPan.y + 80, 10, 0xd94848);
    }
  }

  public triggerWaxSealEffect(section: 'scale' | 'clause'): void {
    if (!this.scale) return;
    const x = section === 'scale' ? this.scale.width * 0.255 : this.scale.width * 0.74;
    const y = section === 'scale' ? this.scale.height * 0.42 : this.scale.height * 0.45;

    const stamp = this.add
      .image(x, y, 'wax_seal')
      .setScale(0.92)
      .setAlpha(0.95)
      .setDepth(20);

    this.tweens.add({
      targets: stamp,
      scale: 0.44,
      duration: 180,
      ease: 'Back.easeIn',
      onComplete: () => {
        this.emitGoldenBurst(x, y, 22, 0xf2c968);
        this.emitGoldenBurst(x, y, 12, 0xc92c30);
        this.cameras.main.shake(120, 0.004);
        this.tweens.add({
          targets: stamp,
          alpha: 0,
          scale: 0.56,
          duration: 520,
          delay: 140,
          ease: 'Cubic.easeOut',
          onComplete: () => stamp.destroy()
        });
      }
    });
  }

  public setDistortionLevel(ratio: number): void {
    this.distortionLevel = Phaser.Math.Clamp(ratio, 0, 1);
  }

  private emitGoldenBurst(x: number, y: number, count: number, tint: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.add
        .image(x, y, 'soft_glow')
        .setScale(Phaser.Math.FloatBetween(0.08, 0.22))
        .setTint(tint)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(25);
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const speed = Phaser.Math.FloatBetween(45, 165);
      const tx = x + Math.cos(angle) * speed;
      const ty = y + Math.sin(angle) * speed - 20;
      this.tweens.add({
        targets: p,
        x: tx,
        y: ty,
        alpha: 0,
        scale: 0.02,
        duration: Phaser.Math.Between(360, 680),
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy()
      });
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    // Smooth horizontal glide between title center and gameplay left-stage
    this.scaleXRatio += (this.targetXRatio - this.scaleXRatio) * Math.min(1, dt * 6);

    // Gentle idle breathing on title screen, crisp spring-damper in gameplay
    const desired = this.isGameplayMode
      ? this.targetAngle + (this.isBalanced ? 0 : Math.sin(this.elapsed * 2.1) * 0.012)
      : Math.sin(this.elapsed * 1.15) * 0.065;

    const stiffness = 26;
    const damping = 4.6;
    const accel = (desired - this.beamAngle) * stiffness - this.beamVelocity * damping;
    this.beamVelocity += accel * dt;
    this.beamAngle += this.beamVelocity * dt;

    const targetSway = Phaser.Math.Clamp(-this.beamVelocity * 0.14, -0.18, 0.18);
    this.panSway += (targetSway - this.panSway) * Math.min(1, dt * 10);

    // Golden balance glow pulse
    const targetAura = this.isBalanced
      ? 0.42 + Math.sin(this.elapsed * 3.8) * 0.14
      : this.distortionLevel > 0.45
        ? 0.12 + this.distortionLevel * 0.22
        : 0;
    this.glowAura.setTint(this.isBalanced ? 0xf5cf72 : 0xd9383a);
    this.glowAura.setAlpha(Phaser.Math.Linear(this.glowAura.alpha, targetAura, Math.min(1, dt * 5)));

    this.updateScaleTransform(this.scale.width, this.scale.height);

    // Drift ambient dust motes
    const w = this.scale.width;
    const h = this.scale.height;
    for (const m of this.dustMotes) {
      m.sprite.x += m.vx * dt;
      m.sprite.y += m.vy * dt;
      if (m.sprite.y < -20) m.sprite.y = h + 15;
      if (m.sprite.x < -20) m.sprite.x = w + 15;
      if (m.sprite.x > w + 20) m.sprite.x = -15;
      const flicker = 0.65 + 0.35 * Math.sin(this.elapsed * 1.7 + m.phase);
      m.sprite.setAlpha(m.baseAlpha * flicker);
    }
  }
}
