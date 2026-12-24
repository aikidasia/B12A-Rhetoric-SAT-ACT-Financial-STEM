import Phaser from 'phaser';

interface DustMote {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
}

interface ConfettiPiece {
  sprite: Phaser.GameObjects.Rectangle;
  vx: number;
  vy: number;
  vr: number;
  swayPhase: number;
  swayFreq: number;
  swayAmp: number;
  life: number;
  maxLife: number;
}

export class DeskScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private boostGlow!: Phaser.GameObjects.Rectangle;
  private dustMotes: DustMote[] = [];
  private confetti: ConfettiPiece[] = [];
  private boostActive = false;
  private onResizeBound?: (size: Phaser.Structs.Size) => void;
  private onTickCallback?: (dtSeconds: number) => void;

  constructor() {
    super({ key: 'DeskScene' });
  }

  setTickCallback(cb: (dtSeconds: number) => void): void {
    this.onTickCallback = cb;
  }

  preload(): void {
    if (!this.textures.exists('desk_bg')) {
      this.load.image('desk_bg', 'assets/backgrounds/desk_bg.png');
    }
    if (!this.textures.exists('wax_seal')) {
      this.load.image('wax_seal', 'assets/sprites/wax_seal.png');
    }
  }

  create(): void {
    this.dustMotes = [];
    this.confetti = [];
    this.boostActive = false;

    this.ensureProceduralTextures();

    this.bg = this.add.image(0, 0, 'desk_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle warm amber overlay when Coffee Boost is active
    this.boostGlow = this.add
      .rectangle(0, 0, this.scale.width, this.scale.height, 0xe89b2d, 0)
      .setOrigin(0, 0)
      .setDepth(5);

    // Ambient sunlit dust motes
    const moteCount = 16;
    for (let i = 0; i < moteCount; i++) {
      const sprite = this.add
        .image(
          Phaser.Math.Between(0, Math.max(100, this.scale.width)),
          Phaser.Math.Between(0, Math.max(100, this.scale.height)),
          'dust_dot'
        )
        .setDepth(2)
        .setScale(Phaser.Math.FloatBetween(0.35, 0.95));
      this.dustMotes.push({
        sprite,
        vx: Phaser.Math.FloatBetween(4, 14),
        vy: Phaser.Math.FloatBetween(-5, 5),
        baseAlpha: Phaser.Math.FloatBetween(0.14, 0.34),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2)
      });
    }

    this.layout(this.scale.width, this.scale.height);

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
  }

  private ensureProceduralTextures(): void {
    if (!this.textures.exists('dust_dot')) {
      const canvasTex = this.textures.createCanvas('dust_dot', 16, 16);
      if (canvasTex) {
        const ctx = canvasTex.getContext();
        const grad = ctx.createRadialGradient(8, 8, 1, 8, 8, 8);
        grad.addColorStop(0, 'rgba(255, 245, 220, 0.95)');
        grad.addColorStop(1, 'rgba(255, 245, 220, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 16, 16);
        canvasTex.refresh();
      }
    }
  }

  private layout(width: number, height: number): void {
    if (!this.bg || !this.boostGlow) return;
    const w = Math.max(1, width);
    const h = Math.max(1, height);

    this.bg.setPosition(w * 0.5, h * 0.5);
    const texW = this.bg.width || 2048;
    const texH = this.bg.height || 1024;
    const coverScale = Math.max(w / texW, h / texH);
    this.bg.setScale(coverScale);

    this.boostGlow.setPosition(0, 0);
    this.boostGlow.setSize(w, h);
  }

  setCoffeeBoostVisual(active: boolean): void {
    this.boostActive = active;
    if (!this.boostGlow) return;
    this.tweens.killTweensOf(this.boostGlow);
    if (active) {
      this.tweens.add({
        targets: this.boostGlow,
        alpha: { from: 0.08, to: 0.17 },
        duration: 850,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    } else {
      this.tweens.add({
        targets: this.boostGlow,
        alpha: 0,
        duration: 300
      });
    }
  }

  burstCorrect(x: number, y: number): void {
    const colors = [0x3f6f54, 0xd4942e, 0xfaf4e8, 0x6ba382];
    for (let i = 0; i < 18; i++) {
      const angle = (Math.PI * 2 * i) / 18 + Phaser.Math.FloatBetween(-0.2, 0.2);
      const speed = Phaser.Math.FloatBetween(80, 220);
      const piece = this.add
        .rectangle(x, y, Phaser.Math.Between(6, 11), Phaser.Math.Between(4, 8), Phaser.Utils.Array.GetRandom(colors))
        .setDepth(20);
      this.confetti.push({
        sprite: piece,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        vr: Phaser.Math.FloatBetween(-6, 6),
        swayPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        swayFreq: Phaser.Math.FloatBetween(4, 8),
        swayAmp: Phaser.Math.FloatBetween(12, 32),
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.7, 1.15)
      });
    }

    // Pop a quick wax seal stamp on the desk
    if (this.textures.exists('wax_seal')) {
      const seal = this.add.image(x, y, 'wax_seal').setDepth(22).setScale(0.12).setAlpha(0.95);
      this.tweens.add({
        targets: seal,
        scale: 0.34,
        alpha: 0,
        angle: Phaser.Math.Between(-14, 14),
        duration: 620,
        ease: 'Back.easeOut',
        onComplete: () => seal.destroy()
      });
    }
  }

  burstMistake(x: number, y: number): void {
    this.cameras.main.shake(180, 0.005);
    const colors = [0xc4573a, 0x9e3d24, 0xd8c7ab];
    for (let i = 0; i < 12; i++) {
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const speed = Phaser.Math.FloatBetween(55, 160);
      const piece = this.add
        .rectangle(x, y, Phaser.Math.Between(5, 9), Phaser.Math.Between(4, 7), Phaser.Utils.Array.GetRandom(colors))
        .setDepth(20);
      this.confetti.push({
        sprite: piece,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        vr: Phaser.Math.FloatBetween(-8, 8),
        swayPhase: 0,
        swayFreq: 5,
        swayAmp: 15,
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.45, 0.75)
      });
    }
  }

  burstCoffeeBoost(x: number, y: number): void {
    const ring = this.add.circle(x, y, 22, 0xe89b2d, 0).setStrokeStyle(4, 0xe89b2d, 0.9).setDepth(20);
    this.tweens.add({
      targets: ring,
      scale: 9,
      alpha: 0,
      duration: 680,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy()
    });
  }

  triggerDraftRejection(): void {
    this.cameras.main.shake(280, 0.009);
    const cx = this.scale.width * 0.5;
    const cy = this.scale.height * 0.48;
    // Torn parchment, muted grey, cream, and terracotta sad confetti scraps
    const sadPaperColors = [0xfaf4e8, 0xe9dec8, 0xd4c5ae, 0xb2a699, 0x8d837a, 0xc4573a];
    for (let i = 0; i < 72; i++) {
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const speed = Phaser.Math.FloatBetween(90, 360);
      const w = Phaser.Math.Between(8, 18);
      const h = Phaser.Math.Between(6, 14);
      const scrap = this.add
        .rectangle(
          cx + Phaser.Math.FloatBetween(-120, 120),
          cy + Phaser.Math.FloatBetween(-60, 60),
          w,
          h,
          Phaser.Utils.Array.GetRandom(sadPaperColors)
        )
        .setDepth(30)
        .setAngle(Phaser.Math.Between(0, 360));
      this.confetti.push({
        sprite: scrap,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Phaser.Math.FloatBetween(100, 240),
        vr: Phaser.Math.FloatBetween(-9, 9),
        swayPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        swayFreq: Phaser.Math.FloatBetween(3.5, 7.5),
        swayAmp: Phaser.Math.FloatBetween(35, 85),
        life: 0,
        maxLife: Phaser.Math.FloatBetween(1.8, 3.0)
      });
    }
  }

  burstRoundPublished(): void {
    const cx = this.scale.width * 0.5;
    const cy = this.scale.height * 0.4;
    const colors = [0x3f6f54, 0xd4942e, 0xfaf4e8, 0xc4573a];
    for (let i = 0; i < 40; i++) {
      const angle = Phaser.Math.FloatBetween(-Math.PI * 0.9, -Math.PI * 0.1);
      const speed = Phaser.Math.FloatBetween(140, 340);
      const piece = this.add
        .rectangle(cx + Phaser.Math.Between(-100, 100), cy, Phaser.Math.Between(7, 13), Phaser.Math.Between(5, 9), Phaser.Utils.Array.GetRandom(colors))
        .setDepth(25);
      this.confetti.push({
        sprite: piece,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        vr: Phaser.Math.FloatBetween(-7, 7),
        swayPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        swayFreq: Phaser.Math.FloatBetween(4, 7),
        swayAmp: Phaser.Math.FloatBetween(20, 55),
        life: 0,
        maxLife: Phaser.Math.FloatBetween(1.4, 2.2)
      });
    }
  }

  update(time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);

    if (this.onTickCallback) {
      this.onTickCallback(dt);
    }

    const w = this.scale.width;
    const h = this.scale.height;
    const moteSpeedMult = this.boostActive ? 0.35 : 1.0;

    for (const m of this.dustMotes) {
      m.sprite.x += m.vx * dt * moteSpeedMult;
      m.sprite.y += (m.vy + Math.sin(time * 0.0012 + m.phase) * 4) * dt * moteSpeedMult;
      m.sprite.setAlpha(m.baseAlpha * (0.75 + 0.25 * Math.sin(time * 0.002 + m.phase)));
      if (m.sprite.x > w + 20) m.sprite.x = -20;
      if (m.sprite.y < -20) m.sprite.y = h + 20;
      if (m.sprite.y > h + 20) m.sprite.y = -20;
    }

    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life += dt;
      if (c.life >= c.maxLife) {
        c.sprite.destroy();
        this.confetti.splice(i, 1);
        continue;
      }
      c.vy += 380 * dt;
      c.vx *= 1 - 1.4 * dt;
      const sway = Math.sin(c.life * c.swayFreq + c.swayPhase) * c.swayAmp;
      c.sprite.x += (c.vx + sway) * dt;
      c.sprite.y += c.vy * dt;
      c.sprite.rotation += c.vr * dt;
      const remainRatio = 1 - c.life / c.maxLife;
      c.sprite.setAlpha(Math.min(1, remainRatio * 2.2));
    }
  }
}
