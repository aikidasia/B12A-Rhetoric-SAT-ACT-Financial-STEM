import Phaser from 'phaser';
import type { StampVerdict } from './types';

interface DustMote {
  sprite: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
}

export class DeskScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private propCoffee!: Phaser.GameObjects.Image;
  private propTools!: Phaser.GameObjects.Image;
  private deskStampRed!: Phaser.GameObjects.Image;
  private deskStampGreen!: Phaser.GameObjects.Image;
  private slamStamp!: Phaser.GameObjects.Image;
  private splatterLayer!: Phaser.GameObjects.Container;
  private motes: DustMote[] = [];
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;
  private onReadyCb?: () => void;

  constructor() {
    super({ key: 'DeskScene' });
  }

  setOnReady(cb: () => void): void {
    this.onReadyCb = cb;
  }

  preload(): void {
    this.load.image('desk_bg', 'assets/backgrounds/desk_bg.png');
    this.load.image('stamp_red', 'assets/sprites/stamp_red.png');
    this.load.image('stamp_green', 'assets/sprites/stamp_green.png');
    this.load.image('prop_coffee', 'assets/sprites/prop_coffee.png');
    this.load.image('prop_tools', 'assets/sprites/prop_tools.png');
  }

  create(): void {
    this.motes = [];
    this.ensureInkTextures();

    this.bg = this.add.image(0, 0, 'desk_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Ambient newsroom props sitting in the walnut desk margins
    this.propCoffee = this.add
      .image(0, 0, 'prop_coffee')
      .setOrigin(0.5, 0.5)
      .setDepth(2)
      .setAngle(-8);

    this.propTools = this.add
      .image(0, 0, 'prop_tools')
      .setOrigin(0.5, 0.5)
      .setDepth(2)
      .setAngle(14);

    // Resting stamps in the lower corners of the desk
    this.deskStampRed = this.add
      .image(0, 0, 'stamp_red')
      .setOrigin(0.5, 0.5)
      .setDepth(3)
      .setAngle(0);

    this.deskStampGreen = this.add
      .image(0, 0, 'stamp_green')
      .setOrigin(0.5, 0.5)
      .setDepth(3)
      .setAngle(0);

    // Dynamic ink splatter container (above desk, visible around/over slam impact)
    this.splatterLayer = this.add.container(0, 0).setDepth(25);

    // Animated physical stamp used for the dramatic top-down slam
    this.slamStamp = this.add
      .image(0, 0, 'stamp_red')
      .setOrigin(0.5, 0.5)
      .setDepth(30)
      .setVisible(false);

    // Subtle warm sunlit newsroom dust motes
    const w = this.scale.width;
    const h = this.scale.height;
    for (let i = 0; i < 16; i++) {
      const r = Phaser.Math.FloatBetween(1.4, 3.0);
      const baseAlpha = Phaser.Math.FloatBetween(0.08, 0.22);
      const dot = this.add
        .circle(
          Phaser.Math.FloatBetween(0, w),
          Phaser.Math.FloatBetween(0, h),
          r,
          0xfff2cc,
          baseAlpha
        )
        .setDepth(4);
      this.motes.push({
        sprite: dot,
        vx: Phaser.Math.FloatBetween(-6, 8),
        vy: Phaser.Math.FloatBetween(-4, 5),
        baseAlpha,
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    this.layout(w, h);

    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
        this.onResizeBound = undefined;
      }
    });

    this.onReadyCb?.();
  }

  private ensureInkTextures(): void {
    if (!this.textures.exists('ink_drop')) {
      const tex = this.textures.createCanvas('ink_drop', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 32, 32);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(16, 16, 13, 0, Math.PI * 2);
        ctx.fill();
        tex.refresh();
      }
    }
  }

  private layout(w: number, h: number): void {
    if (!this.bg) return;
    const cx = w * 0.5;
    const cy = h * 0.5;

    // Cover-fit desk background
    const scaleX = w / this.bg.width;
    const scaleY = h / this.bg.height;
    const coverScale = Math.max(scaleX, scaleY);
    this.bg.setPosition(cx, cy).setScale(coverScale);

    const compact = w < 900 || h < 500;
    const propScale = compact ? 0.36 : 0.52;
    const stampScale = compact ? 0.34 : 0.48;

    this.propCoffee
      .setPosition(w - (compact ? 42 : 76), compact ? 74 : 112)
      .setScale(propScale)
      .setAlpha(compact ? 0.72 : 0.94);

    this.propTools
      .setPosition(compact ? 44 : 74, compact ? 92 : 132)
      .setScale(propScale * 0.92)
      .setAlpha(compact ? 0.7 : 0.92);

    this.deskStampRed
      .setPosition(compact ? 46 : 78, h - (compact ? 46 : 74))
      .setScale(stampScale)
      .setAlpha(compact ? 0.65 : 0.92);

    this.deskStampGreen
      .setPosition(w - (compact ? 46 : 78), h - (compact ? 46 : 74))
      .setScale(stampScale)
      .setAlpha(compact ? 0.65 : 0.92);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    const w = this.scale.width;
    const h = this.scale.height;

    for (const m of this.motes) {
      m.phase += dt * 1.4;
      m.sprite.x += m.vx * dt;
      m.sprite.y += m.vy * dt;
      m.sprite.alpha = m.baseAlpha * (0.65 + 0.35 * Math.sin(m.phase));
      if (m.sprite.x < -10) m.sprite.x = w + 10;
      if (m.sprite.x > w + 10) m.sprite.x = -10;
      if (m.sprite.y < -10) m.sprite.y = h + 10;
      if (m.sprite.y > h + 10) m.sprite.y = -10;
    }
  }

  /**
   * Launches a physical top-down rubber stamp slam onto (targetX, targetY)
   * with camera shake and dynamic radial ink splatter.
   */
  triggerStampSlam(verdict: StampVerdict, targetX: number, targetY: number): void {
    if (!this.slamStamp || !this.cameras?.main) return;

    const texKey = verdict === 'overclaim' ? 'stamp_red' : 'stamp_green';
    const inkColor = verdict === 'overclaim' ? 0xb91c1c : 0x15803d;
    const restStamp = verdict === 'overclaim' ? this.deskStampRed : this.deskStampGreen;

    this.tweens.killTweensOf(this.slamStamp);
    this.slamStamp
      .setTexture(texKey)
      .setPosition(restStamp.x, restStamp.y)
      .setScale(restStamp.scaleX * 1.15)
      .setAngle(verdict === 'overclaim' ? -14 : 14)
      .setAlpha(1)
      .setVisible(true);

    // Phase 1: Lift & arc over target
    this.tweens.add({
      targets: this.slamStamp,
      x: targetX,
      y: targetY - 26,
      scaleX: 1.05,
      scaleY: 1.05,
      angle: verdict === 'overclaim' ? -8 : 7,
      duration: 110,
      ease: 'Cubic.Out',
      onComplete: () => {
        // Phase 2: Heavy slam down
        this.tweens.add({
          targets: this.slamStamp,
          y: targetY,
          scaleX: 0.62,
          scaleY: 0.62,
          duration: 65,
          ease: 'Quart.In',
          onComplete: () => {
            this.cameras.main.shake(170, 0.0085);
            this.spawnInkSplatter(targetX, targetY, inkColor);

            // Phase 3: Brief press hold then lift back
            this.time.delayedCall(150, () => {
              this.tweens.add({
                targets: this.slamStamp,
                x: restStamp.x,
                y: restStamp.y,
                scaleX: restStamp.scaleX,
                scaleY: restStamp.scaleY,
                alpha: 0,
                duration: 240,
                ease: 'Cubic.InOut',
                onComplete: () => {
                  this.slamStamp.setVisible(false);
                },
              });
            });
          },
        });
      },
    });
  }

  private spawnInkSplatter(x: number, y: number, color: number): void {
    this.clearSplatters();

    // Impact ring pulse
    const ring = this.add.circle(x, y, 22, color, 0).setStrokeStyle(4, color, 0.72);
    this.splatterLayer.add(ring);
    this.tweens.add({
      targets: ring,
      scaleX: 3.4,
      scaleY: 2.6,
      alpha: 0,
      duration: 340,
      ease: 'Cubic.Out',
      onComplete: () => ring.destroy(),
    });

    // Dynamic radial ink splatter droplets
    const count = 28;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.22, 0.22);
      const dist = Phaser.Math.FloatBetween(38, 128);
      const radius = Phaser.Math.FloatBetween(0.14, 0.44);
      const drop = this.add
        .image(x, y, 'ink_drop')
        .setTint(color)
        .setScale(radius * 0.4)
        .setAlpha(Phaser.Math.FloatBetween(0.72, 0.96));
      this.splatterLayer.add(drop);

      const destX = x + Math.cos(angle) * dist;
      const destY = y + Math.sin(angle) * (dist * 0.72);

      this.tweens.add({
        targets: drop,
        x: destX,
        y: destY,
        scaleX: radius,
        scaleY: radius * Phaser.Math.FloatBetween(0.7, 1.35),
        duration: Phaser.Math.Between(120, 220),
        ease: 'Expo.Out',
      });
    }
  }

  clearSplatters(): void {
    if (!this.splatterLayer) return;
    this.splatterLayer.removeAll(true);
  }

  triggerStrikeShake(): void {
    if (!this.cameras?.main) return;
    this.cameras.main.shake(240, 0.012);
    this.cameras.main.flash(180, 185, 28, 28, false);
  }
}
