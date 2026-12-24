import Phaser from 'phaser';
import type { GameController } from '../state';
import type { DeliveryResult, DialKey } from '../types';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface PulseRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

export class WarRoomScene extends Phaser.Scene {
  private controller!: GameController;
  private bg!: Phaser.GameObjects.Image;
  private gfx!: Phaser.GameObjects.Graphics;
  private sealSprite!: Phaser.GameObjects.Image;
  private crestSprite!: Phaser.GameObjects.Image;
  private rivalSprite!: Phaser.GameObjects.Image;

  private labelSpeaker!: Phaser.GameObjects.Text;
  private labelAudience!: Phaser.GameObjects.Text;
  private labelPurpose!: Phaser.GameObjects.Text;
  private labelExigence!: Phaser.GameObjects.Text;
  private labelContext!: Phaser.GameObjects.Text;

  private currentTilt = 0;
  private currentResonance = 0.2;
  private elapsed = 0;
  private sparks: Spark[] = [];
  private rings: PulseRing[] = [];
  private shakeTimer = 0;

  private onReactionBound?: (tier: 'ovation' | 'measured' | 'heckle', res: DeliveryResult) => void;
  private onDisruptionBound?: (kind: 'news_flash' | 'rival_challenger') => void;
  private onDialPulseBound?: (dial: DialKey, matched: boolean) => void;
  private onResizeBound?: () => void;

  constructor() {
    super('WarRoomScene');
  }

  public setController(controller: GameController): void {
    this.controller = controller;
  }

  public preload(): void {
    this.load.image('war_room_desk', 'assets/backgrounds/war_room_desk.png');
    this.load.image('civic_seal', 'assets/sprites/civic_seal.png');
    this.load.image('rival_badge', 'assets/sprites/rival_badge.png');
    this.load.image('blueprint_crest', 'assets/sprites/blueprint_crest.png');
  }

  public create(): void {
    this.sparks = [];
    this.rings = [];
    this.elapsed = 0;
    this.currentTilt = 0;
    this.currentResonance = 0.25;
    this.shakeTimer = 0;

    this.bg = this.add.image(0, 0, 'war_room_desk').setOrigin(0.5, 0.5).setDepth(0);
    this.gfx = this.add.graphics().setDepth(5);

    // Subtle crest embedded at triangle core
    this.crestSprite = this.add
      .image(0, 0, 'blueprint_crest')
      .setOrigin(0.5)
      .setAlpha(0.24)
      .setDepth(4);

    // Stampable civic seal for Standing Ovation bursts
    this.sealSprite = this.add
      .image(0, 0, 'civic_seal')
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(12);

    // Rival badge emblem during Rival Challenger disruption
    this.rivalSprite = this.add
      .image(0, 0, 'rival_badge')
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(12);

    const monoStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Space Mono", monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#e8dfc8',
      backgroundColor: '#0d1522cc',
      padding: { x: 6, y: 3 },
      align: 'center',
    };

    this.labelSpeaker = this.add.text(0, 0, 'SPEAKER', monoStyle).setOrigin(0.5).setDepth(10);
    this.labelAudience = this.add.text(0, 0, 'AUDIENCE', monoStyle).setOrigin(0.5).setDepth(10);
    this.labelPurpose = this.add.text(0, 0, 'PURPOSE', monoStyle).setOrigin(0.5).setDepth(10);
    this.labelExigence = this.add
      .text(0, 0, 'EXIGENCE', { ...monoStyle, fontSize: '11px', color: '#4de1d9' })
      .setOrigin(0.5)
      .setDepth(10);
    this.labelContext = this.add
      .text(0, 0, 'CONTEXT RING', { ...monoStyle, fontSize: '10px', color: '#d8b26e' })
      .setOrigin(0.5)
      .setDepth(10);

    this.layoutScene();

    this.onResizeBound = () => this.layoutScene();
    this.scale.on('resize', this.onResizeBound);

    if (this.controller) {
      this.onReactionBound = (tier) => this.handleReaction(tier);
      this.onDisruptionBound = (kind) => this.handleDisruption(kind);
      this.onDialPulseBound = (_dial, matched) => this.spawnDialRing(matched);

      this.controller.on('reaction', this.onReactionBound);
      this.controller.on('disruption', this.onDisruptionBound);
      this.controller.on('dialPulse', this.onDialPulseBound);
    }

    this.events.once('shutdown', () => {
      if (this.onResizeBound) this.scale.off('resize', this.onResizeBound);
      if (this.controller) {
        if (this.onReactionBound) this.controller.off('reaction', this.onReactionBound);
        if (this.onDisruptionBound) this.controller.off('disruption', this.onDisruptionBound);
        if (this.onDialPulseBound) this.controller.off('dialPulse', this.onDialPulseBound);
      }
    });
  }

  private getCenter(): { cx: number; cy: number; radius: number } {
    const w = this.scale.width;
    const h = this.scale.height;
    const compactH = h < 460;
    const cx = w * 0.5;
    const cy = compactH ? h * 0.45 : h * 0.47;
    const radius = compactH
      ? Math.max(54, Math.min(w * 0.11, h * 0.185, 80))
      : Math.max(76, Math.min(w * 0.16, h * 0.24, 155));
    return { cx, cy, radius };
  }

  private layoutScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (this.bg) {
      this.bg.setPosition(w * 0.5, h * 0.5);
      const scale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setScale(scale);
    }

    const { cx, cy, radius } = this.getCenter();
    if (this.crestSprite) {
      this.crestSprite.setPosition(cx, cy + 4);
      const crestScale = (radius * 0.82) / 256;
      this.crestSprite.setScale(crestScale);
    }
    if (this.sealSprite) {
      this.sealSprite.setPosition(cx, cy);
      this.sealSprite.setScale((radius * 0.9) / 256);
    }
    if (this.rivalSprite) {
      this.rivalSprite.setPosition(cx, cy - radius * 0.15);
      this.rivalSprite.setScale((radius * 0.72) / 256);
    }
  }

  private spawnDialRing(matched: boolean): void {
    const { cx, cy, radius } = this.getCenter();
    this.rings.push({
      x: cx,
      y: cy,
      radius: radius * 0.35,
      maxRadius: radius * 1.45,
      color: matched ? 0x4de1d9 : 0xd8b26e,
      alpha: 0.75,
    });
  }

  private handleDisruption(kind: 'news_flash' | 'rival_challenger'): void {
    const { cx, cy, radius } = this.getCenter();
    this.shakeTimer = 0.28;
    for (let i = 0; i < 3; i++) {
      this.rings.push({
        x: cx,
        y: cy,
        radius: 18 + i * 24,
        maxRadius: radius * 1.85,
        color: kind === 'rival_challenger' ? 0xd94b57 : 0xf2a93b,
        alpha: 0.9,
      });
    }
    if (kind === 'rival_challenger' && this.rivalSprite) {
      this.rivalSprite.setAlpha(0.95).setScale((radius * 0.95) / 256);
      this.tweens.add({
        targets: this.rivalSprite,
        alpha: 0,
        scale: (radius * 0.65) / 256,
        duration: 1800,
        ease: 'Cubic.easeOut',
      });
    }
  }

  private handleReaction(tier: 'ovation' | 'measured' | 'heckle'): void {
    const { cx, cy, radius } = this.getCenter();
    if (tier === 'ovation') {
      // Golden celebration burst + civic seal stamp
      for (let i = 0; i < 55; i++) {
        const angle = (Math.PI * 2 * i) / 55 + Math.random() * 0.25;
        const speed = 90 + Math.random() * 210;
        this.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.7,
          color: i % 3 === 0 ? 0x4de1d9 : 0xf4cb74,
          size: 2.5 + Math.random() * 3,
        });
      }
      this.rings.push({
        x: cx,
        y: cy,
        radius: 20,
        maxRadius: radius * 2.1,
        color: 0xf4cb74,
        alpha: 0.95,
      });
      if (this.sealSprite) {
        this.sealSprite.setAlpha(0.95).setScale((radius * 1.15) / 256);
        this.tweens.add({
          targets: this.sealSprite,
          scale: (radius * 0.85) / 256,
          alpha: 0,
          duration: 1700,
          ease: 'Cubic.easeOut',
        });
      }
    } else if (tier === 'heckle') {
      this.shakeTimer = 0.4;
      for (let i = 0; i < 28; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 60 + Math.random() * 140;
        this.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.35,
          color: 0xd94b57,
          size: 2.5 + Math.random() * 2.5,
        });
      }
      this.rings.push({
        x: cx,
        y: cy,
        radius: 24,
        maxRadius: radius * 1.75,
        color: 0xd94b57,
        alpha: 0.9,
      });
    } else {
      this.rings.push({
        x: cx,
        y: cy,
        radius: 20,
        maxRadius: radius * 1.5,
        color: 0x7fb3ff,
        alpha: 0.8,
      });
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.elapsed += dt;
    if (this.controller) {
      this.controller.step(dt);
    }

    const snap = this.controller?.getSnapshot();
    const targetTilt = snap ? snap.fulcrumTilt : Math.sin(this.elapsed * 0.8) * 0.14;
    const targetRes = snap ? snap.resonance : 0.65;
    this.currentTilt += (targetTilt - this.currentTilt) * Math.min(1, dt * 6.5);
    this.currentResonance += (targetRes - this.currentResonance) * Math.min(1, dt * 5.5);

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    this.drawConsole(dt, snap?.disruptionActive ?? false, snap?.screen === 'playing');
  }

  private drawConsole(dt: number, disruptionActive: boolean, isPlaying: boolean): void {
    const g = this.gfx;
    g.clear();

    const { cx: baseCx, cy: baseCy, radius } = this.getCenter();
    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 10 * (this.shakeTimer / 0.4) : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 8 * (this.shakeTimer / 0.4) : 0;
    const cx = baseCx + shakeX;
    const cy = baseCy + shakeY;

    const primaryColor = disruptionActive
      ? 0xf2a93b
      : this.currentResonance >= 0.85
        ? 0x4de1d9
        : 0xd8b26e;

    // 1. Isometric Context Perimeter Ring
    const ringRx = radius * 1.38;
    const ringRy = radius * 1.18;
    g.lineStyle(1.5, 0xd8b26e, 0.25);
    g.strokeEllipse(cx, cy, ringRx * 2, ringRy * 2);

    // Orbiting Context ticks
    const tickCount = 36;
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2 + this.elapsed * (disruptionActive ? 0.45 : 0.12);
      const inner = i % 3 === 0 ? 0.94 : 0.97;
      const x1 = cx + Math.cos(a) * ringRx * inner;
      const y1 = cy + Math.sin(a) * ringRy * inner;
      const x2 = cx + Math.cos(a) * ringRx;
      const y2 = cy + Math.sin(a) * ringRy;
      g.lineStyle(i % 3 === 0 ? 2 : 1, primaryColor, i % 3 === 0 ? 0.55 : 0.22);
      g.lineBetween(x1, y1, x2, y2);
    }

    // 2. Luminous Rhetorical Triangle vertices
    const topV = { x: cx, y: cy - radius * 0.95 };
    const leftV = { x: cx - radius * 0.92, y: cy + radius * 0.56 };
    const rightV = { x: cx + radius * 0.92, y: cy + radius * 0.56 };

    // Soft translucent triangle fill
    g.fillStyle(primaryColor, 0.06 + this.currentResonance * 0.09);
    g.beginPath();
    g.moveTo(topV.x, topV.y);
    g.lineTo(leftV.x, leftV.y);
    g.lineTo(rightV.x, rightV.y);
    g.closePath();
    g.fillPath();

    // Outer glow pass + crisp luminous vector edges
    g.lineStyle(7, primaryColor, 0.14 + this.currentResonance * 0.16);
    g.strokeTriangle(topV.x, topV.y, leftV.x, leftV.y, rightV.x, rightV.y);
    g.lineStyle(2.2, primaryColor, 0.88);
    g.strokeTriangle(topV.x, topV.y, leftV.x, leftV.y, rightV.x, rightV.y);

    // Animated signal pulses along triangle sides
    const edges = [
      [topV, leftV],
      [leftV, rightV],
      [rightV, topV],
    ];
    const pulseT = (this.elapsed * (disruptionActive ? 0.95 : 0.42)) % 1;
    for (const [p1, p2] of edges) {
      const px = p1.x + (p2.x - p1.x) * pulseT;
      const py = p1.y + (p2.y - p1.y) * pulseT;
      g.fillStyle(0xffffff, 0.85);
      g.fillCircle(px, py, 3.2);
      g.fillStyle(primaryColor, 0.35);
      g.fillCircle(px, py, 8);
    }

    // Vertex nodes (Speaker, Audience, Purpose)
    const vertices = [
      { pt: topV, col: 0x4de1d9 },
      { pt: leftV, col: disruptionActive ? 0xf2a93b : 0x7fb3ff },
      { pt: rightV, col: 0xe5b869 },
    ];
    for (const v of vertices) {
      g.fillStyle(0x0d1522, 1);
      g.fillCircle(v.pt.x, v.pt.y, 9);
      g.lineStyle(2.5, v.col, 0.95);
      g.strokeCircle(v.pt.x, v.pt.y, 9);
      g.fillStyle(v.col, 0.95);
      g.fillCircle(v.pt.x, v.pt.y, 3.5);
    }

    // 3. Exigence Core Beacon
    const corePulse = 1 + Math.sin(this.elapsed * (disruptionActive ? 8 : 3)) * 0.14;
    const coreColor = disruptionActive ? 0xd94b57 : 0x4de1d9;
    g.fillStyle(coreColor, 0.22);
    g.fillCircle(cx, cy + 4, 24 * corePulse);
    g.lineStyle(1.8, coreColor, 0.8);
    g.strokeCircle(cx, cy + 4, 14 * corePulse);

    if (this.crestSprite) {
      this.crestSprite.setPosition(cx, cy + 4);
      this.crestSprite.setAlpha(0.18 + this.currentResonance * 0.28);
    }

    // 4. Balance Scale Fulcrum beneath the triangle
    const fulcrumY = cy + radius * 1.02;
    const beamHalf = radius * 0.82;
    const tiltAngle = this.currentTilt * 0.32;
    const isBalanced = Math.abs(this.currentTilt) < 0.08;
    const beamColor = isBalanced ? 0x4de1d9 : disruptionActive ? 0xf2a93b : 0xd8b26e;

    // Fulcrum triangular pedestal
    g.fillStyle(0xd8b26e, 0.85);
    g.fillTriangle(cx, fulcrumY, cx - 12, fulcrumY + 18, cx + 12, fulcrumY + 18);
    g.lineStyle(1.5, 0x0d1522, 0.9);
    g.strokeTriangle(cx, fulcrumY, cx - 12, fulcrumY + 18, cx + 12, fulcrumY + 18);

    // Beam endpoints
    const lx = cx - Math.cos(tiltAngle) * beamHalf;
    const ly = fulcrumY - Math.sin(tiltAngle) * beamHalf;
    const rx = cx + Math.cos(tiltAngle) * beamHalf;
    const ry = fulcrumY + Math.sin(tiltAngle) * beamHalf;

    g.lineStyle(6, beamColor, 0.22);
    g.lineBetween(lx, ly, rx, ry);
    g.lineStyle(3, beamColor, 0.95);
    g.lineBetween(lx, ly, rx, ry);

    // Scale pans (Opening Hook on left, Core Evidence on right)
    g.fillStyle(0x0d1522, 0.9);
    g.fillCircle(lx, ly, 7);
    g.fillCircle(rx, ry, 7);
    g.lineStyle(2, beamColor, 0.95);
    g.strokeCircle(lx, ly, 7);
    g.strokeCircle(rx, ry, 7);

    // Position crisp vertex labels
    const showLabels = isPlaying;
    const compact = radius < 85;
    this.labelSpeaker.setVisible(showLabels).setPosition(topV.x, topV.y - (compact ? 17 : 22));
    this.labelAudience.setVisible(showLabels).setPosition(leftV.x - 4, leftV.y + (compact ? 16 : 22));
    this.labelPurpose.setVisible(showLabels).setPosition(rightV.x + 4, rightV.y + (compact ? 16 : 22));
    this.labelExigence.setVisible(showLabels).setPosition(cx, cy + (compact ? 22 : 32));
    this.labelContext.setVisible(showLabels && !compact).setPosition(cx, cy - radius * 1.24);

    // 5. Update & draw expanding rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += dt * 210;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
      if (r.alpha <= 0.02) {
        this.rings.splice(i, 1);
      } else {
        g.lineStyle(2.5, r.color, r.alpha * 0.85);
        g.strokeCircle(r.x, r.y, r.radius);
      }
    }

    // 6. Update & draw celebration / critique sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 120 * dt;
      const a = 1 - sp.life / sp.maxLife;
      g.fillStyle(sp.color, a);
      g.fillCircle(sp.x, sp.y, sp.size * a);
    }
  }
}
