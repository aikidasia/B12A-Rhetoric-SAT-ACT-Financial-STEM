import Phaser from 'phaser';

export interface GateVisualState {
  beltSpeedPx: number;
  beltProgress: number;
  shields: number;
  streak: number;
  isPlaying: boolean;
  onTick: (dtSeconds: number) => void;
}

export class ConveyorScene extends Phaser.Scene {
  private deskBg?: Phaser.GameObjects.Image;
  private beltTile?: Phaser.GameObjects.TileSprite;
  private gateSprite?: Phaser.GameObjects.Image;
  private shieldAura?: Phaser.GameObjects.Image;
  private laserBeam?: Phaser.GameObjects.Rectangle;
  private glowStrip?: Phaser.GameObjects.Rectangle;
  private chevronGraphics?: Phaser.GameObjects.Graphics;
  private sparkEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private trailEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;

  private chevronOffset = 0;
  private pulseTime = 0;
  private gateX = 0;
  private beltY = 0;
  private beltHeight = 260;

  private bridge?: GateVisualState;
  private readyCallback?: () => void;

  constructor() {
    super({ key: 'ConveyorScene' });
  }

  setBridge(bridge: GateVisualState, onReady?: () => void): void {
    this.bridge = bridge;
    this.readyCallback = onReady;
  }

  preload(): void {
    this.load.image('desk_bg', 'assets/backgrounds/desk_bg.png');
    this.load.image('conveyor_belt', 'assets/backgrounds/conveyor_belt.png');
    this.load.image('inspection_gate', 'assets/sprites/inspection_gate.png');
    this.load.image('shield_emblem', 'assets/sprites/shield_emblem.png');
  }

  create(): void {
    this.chevronOffset = 0;
    this.pulseTime = 0;

    // Create a crisp circular spark texture once (persists across restarts)
    if (!this.textures.exists('spark_dot')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 7);
      g.fillStyle(0xffffff, 0.45);
      g.fillCircle(8, 8, 8);
      g.generateTexture('spark_dot', 16, 16);
      g.destroy();
    }

    const w = this.scale.width;
    const h = this.scale.height;

    this.deskBg = this.add.image(w / 2, h / 2, 'desk_bg').setDepth(0);
    this.beltTile = this.add.tileSprite(w / 2, h / 2, w, 260, 'conveyor_belt').setDepth(2);

    this.chevronGraphics = this.add.graphics().setDepth(3);

    // Scanner laser glow strip behind the gate arch
    this.glowStrip = this.add
      .rectangle(w * 0.84, h / 2, 26, 240, 0x38bdf8, 0.16)
      .setDepth(4);
    this.laserBeam = this.add
      .rectangle(w * 0.84, h / 2, 4, 240, 0x38bdf8, 0.9)
      .setDepth(5);

    // Top-down mechanical optical inspection gate arch
    this.gateSprite = this.add.image(w * 0.84, h / 2, 'inspection_gate').setDepth(6);

    // Shield emblem aura mounted on top of the gate when Streak Shield is charged
    this.shieldAura = this.add
      .image(w * 0.84, h / 2 - 140, 'shield_emblem')
      .setDepth(8)
      .setAlpha(0);

    // Spark burst emitter for gate clears
    this.sparkEmitter = this.add
      .particles(0, 0, 'spark_dot', {
        speed: { min: 140, max: 420 },
        angle: { min: 120, max: 240 },
        scale: { start: 0.95, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 320, max: 680 },
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(9);

    // Glowing trail emitter during streaks
    this.trailEmitter = this.add
      .particles(0, 0, 'spark_dot', {
        speedX: { min: -160, max: -60 },
        speedY: { min: -40, max: 40 },
        scale: { start: 0.65, end: 0 },
        alpha: { start: 0.85, end: 0 },
        lifespan: 420,
        blendMode: 'ADD',
        frequency: 45,
        emitting: false,
      })
      .setDepth(7);

    this.layout(w, h);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.readyCallback?.();
  }

  private layout(w: number, h: number): void {
    if (this.deskBg) {
      this.deskBg.setPosition(w / 2, h / 2);
      const scaleX = w / this.deskBg.width;
      const scaleY = h / this.deskBg.height;
      const coverScale = Math.max(scaleX, scaleY);
      this.deskBg.setScale(coverScale);
    }

    this.beltY = h * 0.5;
    this.beltHeight = Phaser.Math.Clamp(h * 0.44, 160, 340);

    if (this.beltTile) {
      this.beltTile.setPosition(w / 2, this.beltY);
      this.beltTile.setSize(w, this.beltHeight);
      const tileScale = this.beltHeight / 512;
      this.beltTile.setTileScale(tileScale, tileScale);
    }

    this.gateX = Math.min(w * 0.86, w - 76);

    if (this.gateSprite) {
      this.gateSprite.setPosition(this.gateX, this.beltY);
      const gateScale = (this.beltHeight * 1.18) / 512;
      this.gateSprite.setScale(gateScale);
    }

    if (this.laserBeam && this.glowStrip) {
      const beamH = this.beltHeight * 0.88;
      this.laserBeam.setPosition(this.gateX, this.beltY).setSize(4, beamH);
      this.glowStrip.setPosition(this.gateX, this.beltY).setSize(28, beamH);
    }

    if (this.shieldAura) {
      const auraScale = Phaser.Math.Clamp(this.beltHeight / 860, 0.18, 0.3);
      this.shieldAura.setPosition(this.gateX, this.beltY - this.beltHeight * 0.56);
      this.shieldAura.setScale(auraScale);
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepVisuals(dt);
    this.bridge?.onTick(dt);
  }

  stepVisuals(dt: number): void {
    this.pulseTime += dt;
    const speed = this.bridge?.isPlaying ? this.bridge.beltSpeedPx : 42;

    if (this.beltTile) {
      const tileScale = this.beltHeight / 512;
      this.beltTile.tilePositionX -= (speed * dt) / Math.max(tileScale, 0.2);
    }

    // Animated directional conveyor chevrons along the belt
    this.chevronOffset = (this.chevronOffset + speed * dt) % 90;
    this.drawChevrons();

    // Subtle scanner beam breathing
    if (this.laserBeam && this.glowStrip) {
      const pulse = 0.72 + Math.sin(this.pulseTime * 7.5) * 0.22;
      this.laserBeam.setAlpha(pulse);
      this.glowStrip.setAlpha(0.12 + Math.sin(this.pulseTime * 7.5) * 0.06);
    }

    // Shield emblem indicator on gate
    if (this.shieldAura) {
      const hasShield = (this.bridge?.shields ?? 0) > 0;
      const targetAlpha = hasShield ? 0.85 + Math.sin(this.pulseTime * 5) * 0.15 : 0;
      this.shieldAura.setAlpha(Phaser.Math.Linear(this.shieldAura.alpha, targetAlpha, Math.min(1, dt * 8)));
      if (hasShield) {
        this.shieldAura.setAngle(Math.sin(this.pulseTime * 2.5) * 8);
      }
    }

    // Glowing trail of sparks for active streaks >= 3
    if (this.trailEmitter) {
      const streak = this.bridge?.streak ?? 0;
      const active = Boolean(this.bridge?.isPlaying && streak >= 3);
      if (active) {
        const w = this.scale.width;
        const prog = this.bridge?.beltProgress ?? 0;
        const cardX = Phaser.Math.Linear(w * 0.16, this.gateX - 60, prog);
        this.trailEmitter.setPosition(cardX, this.beltY + Math.sin(this.pulseTime * 11) * (this.beltHeight * 0.22));
        const tint = streak >= 8 ? 0xf59e0b : streak >= 5 ? 0x10b981 : 0x38bdf8;
        this.trailEmitter.setParticleTint(tint);
        if (!this.trailEmitter.emitting) this.trailEmitter.start();
      } else if (this.trailEmitter.emitting) {
        this.trailEmitter.stop();
      }
    }
  }

  private drawChevrons(): void {
    const g = this.chevronGraphics;
    if (!g) return;
    g.clear();

    const w = this.scale.width;
    const streak = this.bridge?.streak ?? 0;
    const color = streak >= 5 ? 0x10b981 : 0x38bdf8;
    const alpha = this.bridge?.isPlaying ? 0.16 : 0.08;

    g.lineStyle(2, color, alpha);
    const halfH = this.beltHeight * 0.24;
    for (let x = -90 + this.chevronOffset; x < this.gateX - 24; x += 90) {
      g.beginPath();
      g.moveTo(x - 14, this.beltY - halfH);
      g.lineTo(x + 6, this.beltY);
      g.lineTo(x - 14, this.beltY + halfH);
      g.strokePath();
    }
  }

  triggerGateClear(streak: number): void {
    const color = streak >= 8 ? 0xf59e0b : streak >= 5 ? 0x10b981 : 0x38bdf8;
    if (this.laserBeam && this.glowStrip) {
      this.laserBeam.setFillStyle(color, 1);
      this.glowStrip.setFillStyle(color, 0.38);
      this.time.delayedCall(220, () => {
        this.laserBeam?.setFillStyle(0x38bdf8, 0.9);
        this.glowStrip?.setFillStyle(0x38bdf8, 0.16);
      });
    }

    if (this.sparkEmitter) {
      this.sparkEmitter.setParticleTint(color);
      const count = Math.min(34, 14 + streak * 2);
      this.sparkEmitter.explode(count, this.gateX, this.beltY);
    }
  }

  triggerShieldAbsorb(): void {
    if (this.laserBeam && this.glowStrip) {
      this.laserBeam.setFillStyle(0x10b981, 1);
      this.glowStrip.setFillStyle(0x10b981, 0.45);
      this.time.delayedCall(340, () => {
        this.laserBeam?.setFillStyle(0x38bdf8, 0.9);
        this.glowStrip?.setFillStyle(0x38bdf8, 0.16);
      });
    }
    if (this.sparkEmitter) {
      this.sparkEmitter.setParticleTint(0x10b981);
      this.sparkEmitter.explode(26, this.gateX, this.beltY);
    }
    this.cameras.main.shake(140, 0.004);
  }

  triggerGateError(): void {
    if (this.laserBeam && this.glowStrip) {
      this.laserBeam.setFillStyle(0xf43f5e, 1);
      this.glowStrip.setFillStyle(0xf43f5e, 0.45);
      this.time.delayedCall(320, () => {
        this.laserBeam?.setFillStyle(0x38bdf8, 0.9);
        this.glowStrip?.setFillStyle(0x38bdf8, 0.16);
      });
    }
    if (this.sparkEmitter) {
      this.sparkEmitter.setParticleTint(0xf43f5e);
      this.sparkEmitter.explode(18, this.gateX, this.beltY);
    }
    this.cameras.main.shake(220, 0.008);
  }

  getGateScreenX(): number {
    return this.gateX || this.scale.width * 0.86;
  }
}
