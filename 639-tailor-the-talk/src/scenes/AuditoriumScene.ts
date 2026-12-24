import Phaser from 'phaser';
import { TOTAL_SEATS } from '../data/gameData';
import type { GameSim } from '../sim/gameSim';
import type { SeatMood } from '../types';

interface FloatingZ {
  text: Phaser.GameObjects.Text;
  vy: number;
  vx: number;
  life: number;
  maxLife: number;
  baseX: number;
  phase: number;
}

interface SeatVisual {
  sprite: Phaser.GameObjects.Sprite;
  normX: number;
  normY: number;
  baseScale: number;
  variant: 'a' | 'b';
  zCooldown: number;
}

const MOOD_FRAME: Record<SeatMood, number> = {
  engaged: 0,
  neutral: 1,
  confused: 2,
  sleepy: 3,
};

export class AuditoriumScene extends Phaser.Scene {
  private sim!: GameSim;
  private bg!: Phaser.GameObjects.Image;
  private podium!: Phaser.GameObjects.Image;
  private spotlightGfx!: Phaser.GameObjects.Graphics;
  private waveformGfx!: Phaser.GameObjects.Graphics;
  private waveformLabel!: Phaser.GameObjects.Text;
  private seats: SeatVisual[] = [];
  private floatingZs: FloatingZ[] = [];
  private sparkleGfx!: Phaser.GameObjects.Graphics;
  private sparkles: Array<{ x: number; y: number; vy: number; alpha: number; color: number; size: number }> = [];
  private elapsed = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'AuditoriumScene' });
  }

  init(data: { sim?: GameSim }): void {
    if (data?.sim) {
      this.sim = data.sim;
    }
    this.seats = [];
    this.floatingZs = [];
    this.sparkles = [];
    this.elapsed = 0;
  }

  preload(): void {
    this.load.image('auditorium_bg', 'assets/backgrounds/auditorium_bg.png');
    this.load.image('presenter_podium', 'assets/sprites/presenter_podium.png');
    this.load.spritesheet('audience_a', 'assets/sprites/audience_states_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('audience_b', 'assets/sprites/audience_states_b_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.bg = this.add.image(w / 2, h / 2, 'auditorium_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Soft mood-reactive spotlight overlay on the stage
    this.spotlightGfx = this.add.graphics().setDepth(2);

    // Presenter podium on the upper-left illuminated stage
    this.podium = this.add
      .image(w * 0.31, h * 0.34, 'presenter_podium')
      .setOrigin(0.5, 0.75)
      .setDepth(5);

    // Build 24 audience seats aligned naturally along the curved auditorium rows
    this.buildAudienceSeats();

    // Live comprehension & engagement dual-trace waveform on stage edge
    this.waveformGfx = this.add.graphics().setDepth(25);
    this.waveformLabel = this.add
      .text(0, 0, 'LIVE AUDIENCE WAVEFORMS', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0, 0)
      .setDepth(26);
    this.sparkleGfx = this.add.graphics().setDepth(24);

    this.layoutScene(w, h);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });
  }

  private buildAudienceSeats(): void {
    // 3 curved seating tiers (8 seats per tier = 24 seats) mapped in normalized background coordinates
    const rows = [
      { yStart: 0.48, yEnd: 0.38, xStart: 0.14, xEnd: 0.74, scale: 0.19, depth: 8 },
      { yStart: 0.58, yEnd: 0.45, xStart: 0.19, xEnd: 0.82, scale: 0.215, depth: 11 },
      { yStart: 0.69, yEnd: 0.54, xStart: 0.25, xEnd: 0.89, scale: 0.24, depth: 14 },
    ];

    let idx = 0;
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      const count = 8;
      for (let c = 0; c < count && idx < TOTAL_SEATS; c++) {
        const t = c / (count - 1);
        // Gentle curve following the auditorium seating arc
        const arcY = Math.sin(t * Math.PI) * 0.045;
        const normX = Phaser.Math.Linear(row.xStart, row.xEnd, t);
        const normY = Phaser.Math.Linear(row.yStart, row.yEnd, t) + arcY;
        const variant: 'a' | 'b' = (idx + r) % 2 === 0 ? 'a' : 'b';
        const key = variant === 'a' ? 'audience_a' : 'audience_b';

        const sprite = this.add
          .sprite(0, 0, key, 1)
          .setOrigin(0.5, 0.78)
          .setFlipX(true) // Face up-left toward the illuminated stage
          .setDepth(row.depth + (c % 2) * 0.1);

        this.seats.push({
          sprite,
          normX,
          normY,
          baseScale: row.scale,
          variant,
          zCooldown: 0.4 + (idx % 5) * 0.35,
        });
        idx++;
      }
    }
  }

  private layoutScene(w: number, h: number): void {
    if (!this.bg) return;

    // Cover viewport cleanly while preserving aspect ratio
    const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    const drawW = this.bg.width * bgScale;
    const drawH = this.bg.height * bgScale;
    const left = w * 0.5 - drawW * 0.5;
    const top = h * 0.5 - drawH * 0.5;

    // Position podium on the curved stage apron
    const podiumScale = Math.max(0.28, Math.min(0.52, (Math.min(w, h) / 720) * 0.42));
    this.podium.setPosition(left + drawW * 0.29, top + drawH * 0.31).setScale(podiumScale);

    // Position all 24 audience seats in the auditorium bowl
    const seatScaleFactor = Math.max(0.65, Math.min(1.25, Math.min(w / 1280, h / 720)));
    for (const seat of this.seats) {
      const sx = left + drawW * seat.normX;
      const sy = top + drawH * seat.normY;
      seat.sprite.setPosition(sx, sy);
      seat.sprite.setScale(seat.baseScale * seatScaleFactor);
    }
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.1);
    this.elapsed += dt;

    if (this.sim) {
      this.sim.step(dt);
      this.syncAudience(dt);
      this.drawSpotlights();
      this.drawLiveWaveforms();
      this.updateFloatingZs(dt);
      this.updateSparkles(dt);
    }
  }

  private syncAudience(dt: number): void {
    for (let i = 0; i < this.seats.length; i++) {
      const seat = this.seats[i];
      const mood: SeatMood = this.sim.seatMoods[i] ?? 'neutral';
      const targetFrame = MOOD_FRAME[mood];
      if (seat.sprite.frame.name !== String(targetFrame)) {
        seat.sprite.setFrame(targetFrame);
      }

      // Subtle alive posture bobbing when engaged or restless
      const bobSpeed = mood === 'engaged' ? 4.2 : mood === 'confused' ? 2.8 : 1.1;
      const bobAmp = mood === 'engaged' ? 2.2 : mood === 'sleepy' ? 0.5 : 1.0;
      seat.sprite.y += Math.sin(this.elapsed * bobSpeed + i * 0.7) * bobAmp * dt * 2.4;

      // Spawn drifting "Z" symbols above sleepy seats
      if (mood === 'sleepy' && this.sim.screen === 'playing') {
        seat.zCooldown -= dt;
        if (seat.zCooldown <= 0) {
          seat.zCooldown = 1.15 + Math.random() * 0.9;
          this.spawnFloatingZ(seat.sprite.x, seat.sprite.y - seat.sprite.displayHeight * 0.55);
        }
      }

      // Spawn subtle green-zone sparkles
      if (mood === 'engaged' && this.sim.inGreenZone && this.sim.screen === 'playing') {
        if (Math.random() < dt * 0.7 && this.sparkles.length < 28) {
          this.sparkles.push({
            x: seat.sprite.x + (Math.random() - 0.5) * 24,
            y: seat.sprite.y - seat.sprite.displayHeight * 0.45,
            vy: -26 - Math.random() * 24,
            alpha: 0.9,
            color: Math.random() > 0.4 ? 0x34d399 : 0x38bdf8,
            size: 2.5 + Math.random() * 2.5,
          });
        }
      }
    }
  }

  private spawnFloatingZ(x: number, y: number): void {
    if (this.floatingZs.length >= 26) return;
    const label = Math.random() > 0.45 ? 'Z' : 'z';
    const text = this.add
      .text(x, y, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: label === 'Z' ? '18px' : '14px',
        fontStyle: 'bold',
        color: '#a5b4fc',
        stroke: '#0f172a',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(22);

    this.floatingZs.push({
      text,
      vy: -28 - Math.random() * 14,
      vx: (Math.random() - 0.5) * 8,
      life: 0,
      maxLife: 1.85,
      baseX: x,
      phase: Math.random() * Math.PI * 2,
    });
  }

  private updateFloatingZs(dt: number): void {
    for (let i = this.floatingZs.length - 1; i >= 0; i--) {
      const z = this.floatingZs[i];
      z.life += dt;
      const t = z.life / z.maxLife;
      z.text.y += z.vy * dt;
      z.text.x = z.baseX + Math.sin(z.life * 3.4 + z.phase) * 9 + z.vx * z.life;
      z.text.setAlpha(t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8));
      z.text.setScale(0.8 + t * 0.45);
      if (z.life >= z.maxLife) {
        z.text.destroy();
        this.floatingZs.splice(i, 1);
      }
    }
  }

  private updateSparkles(dt: number): void {
    this.sparkleGfx.clear();
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const sp = this.sparkles[i];
      sp.y += sp.vy * dt;
      sp.alpha -= dt * 0.9;
      if (sp.alpha <= 0) {
        this.sparkles.splice(i, 1);
        continue;
      }
      this.sparkleGfx.fillStyle(sp.color, sp.alpha);
      this.sparkleGfx.fillCircle(sp.x, sp.y, sp.size);
    }
  }

  private drawSpotlights(): void {
    this.spotlightGfx.clear();
    const w = this.scale.width;
    const h = this.scale.height;

    let tint = 0x38bdf8;
    let alpha = 0.08;
    if (this.sim.screen === 'playing') {
      if (this.sim.inGreenZone) {
        tint = 0x34d399;
        alpha = 0.14 + Math.sin(this.elapsed * 3.5) * 0.03;
      } else if (this.sim.isDrowsy) {
        tint = 0xfb7185;
        alpha = 0.12 + Math.sin(this.elapsed * 5.0) * 0.04;
      } else {
        tint = this.sim.currentRoom.accentColor;
        alpha = 0.09;
      }
    }

    // Soft sweeping stage glow cone
    const sway = Math.sin(this.elapsed * 0.9) * w * 0.025;
    this.spotlightGfx.fillStyle(tint, alpha);
    this.spotlightGfx.beginPath();
    this.spotlightGfx.moveTo(w * 0.24, 0);
    this.spotlightGfx.lineTo(w * 0.36, 0);
    this.spotlightGfx.lineTo(w * 0.46 + sway, h * 0.42);
    this.spotlightGfx.lineTo(w * 0.14 + sway, h * 0.42);
    this.spotlightGfx.closePath();
    this.spotlightGfx.fillPath();
  }

  private drawLiveWaveforms(): void {
    this.waveformGfx.clear();
    const w = this.scale.width;
    const h = this.scale.height;

    // Position sleek live waveform telemetry strip in upper-right clear zone above seats
    const isCompact = h < 480;
    const panelW = Math.min(340, Math.max(190, w * 0.28));
    const panelH = isCompact ? 48 : Math.min(86, Math.max(58, h * 0.12));
    const x0 = w - panelW - 18;
    const y0 = isCompact ? 108 : 138;

    this.waveformLabel.setPosition(x0 + 10, y0 + 5);
    this.waveformLabel.setVisible(this.sim.screen === 'playing');

    // Translucent dark oscilloscope plate
    this.waveformGfx.fillStyle(0x090e1a, 0.74);
    this.waveformGfx.fillRoundedRect(x0, y0, panelW, panelH, 10);
    this.waveformGfx.lineStyle(1, this.sim.inGreenZone ? 0x34d399 : 0x38bdf8, 0.48);
    this.waveformGfx.strokeRoundedRect(x0, y0, panelW, panelH, 10);

    // Green target band (65% to 100%) inside waveform monitor
    const padX = 10;
    const padTop = 20;
    const padBottom = 8;
    const innerW = panelW - padX * 2;
    const innerH = panelH - padTop - padBottom;
    const greenTopY = y0 + padTop;
    const greenH = innerH * 0.35; // top 35% corresponds to 65..100
    this.waveformGfx.fillStyle(0x10b981, 0.15);
    this.waveformGfx.fillRect(x0 + padX, greenTopY, innerW, greenH);
    this.waveformGfx.lineStyle(1, 0x34d399, 0.55);
    this.waveformGfx.beginPath();
    this.waveformGfx.moveTo(x0 + padX, greenTopY + greenH);
    this.waveformGfx.lineTo(x0 + padX + innerW, greenTopY + greenH);
    this.waveformGfx.strokePath();

    // Draw Engagement waveform (Cyan / Emerald)
    this.drawWaveTrace(
      this.sim.engWave,
      x0 + padX,
      y0 + padTop,
      innerW,
      innerH,
      this.sim.inGreenZone ? 0x34d399 : 0x38bdf8,
      0
    );

    // Draw Comprehension waveform (Indigo / Rose when drowsy)
    this.drawWaveTrace(
      this.sim.compWave,
      x0 + padX,
      y0 + padTop,
      innerW,
      innerH,
      this.sim.isDrowsy ? 0xfb7185 : 0x818cf8,
      1.9
    );
  }

  private drawWaveTrace(
    samples: number[],
    x0: number,
    y0: number,
    width: number,
    height: number,
    color: number,
    phaseOffset: number
  ): void {
    if (samples.length < 2) return;
    this.waveformGfx.lineStyle(2.2, color, 0.95);
    this.waveformGfx.beginPath();
    for (let i = 0; i < samples.length; i++) {
      const px = x0 + (i / (samples.length - 1)) * width;
      const ripple = Math.sin(this.elapsed * 5.2 + i * 0.35 + phaseOffset) * 2.4;
      const norm = Phaser.Math.Clamp((samples[i] + ripple) / 100, 0.04, 0.96);
      const py = y0 + height - norm * height;
      if (i === 0) this.waveformGfx.moveTo(px, py);
      else this.waveformGfx.lineTo(px, py);
    }
    this.waveformGfx.strokePath();
  }
}
