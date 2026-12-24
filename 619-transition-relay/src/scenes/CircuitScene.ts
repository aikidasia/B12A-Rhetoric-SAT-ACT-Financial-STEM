import Phaser from 'phaser';
import { RELATION_META, RelationType } from '../types';

interface EnergyPacket {
  sprite: Phaser.GameObjects.Image;
  branchIndex: number; // -1 = input trunk, 0..3 = relation branch
  t: number; // 0..1 progress along polyline
  speed: number;
  color: number;
}

interface GlitchSparkEntity {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

const RELATIONS: RelationType[] = ['continue', 'contrast', 'cause', 'example'];

export class CircuitScene extends Phaser.Scene {
  private bgTile?: Phaser.GameObjects.TileSprite;
  private pipeGraphics?: Phaser.GameObjects.Graphics;
  private fxGraphics?: Phaser.GameObjects.Graphics;

  private centerHub?: Phaser.GameObjects.Image;
  private branchNodes: Phaser.GameObjects.Image[] = [];
  private packets: EnergyPacket[] = [];
  private sparks: GlitchSparkEntity[] = [];
  private shockwaves: ShockwaveRing[] = [];

  private activeRelation: RelationType | null = null;
  private lockedFlashTimer = 0;
  private lockedColor = 0x22ffa8;
  private jamTimer = 0;
  private busCount = 1;
  private busLockedStates: boolean[] = [false];
  private activeBusIndex = 0;
  private elapsed = 0;

  // Layout geometry in viewport pixels
  private cx = 640;
  private cy = 360;
  private trunkPath: Phaser.Math.Vector2[] = [];
  private branchPaths: Phaser.Math.Vector2[][] = [[], [], [], []];

  private onReadyCallback?: () => void;

  constructor() {
    super({ key: 'CircuitScene' });
  }

  setOnReady(cb: () => void): void {
    this.onReadyCallback = cb;
  }

  preload(): void {
    this.load.image('circuit_board', 'assets/backgrounds/circuit_board.png');
    this.load.image('relay_node', 'assets/sprites/relay_node.png');
    this.load.image('energy_core', 'assets/sprites/energy_core.png');
    this.load.image('glitch_spark', 'assets/sprites/glitch_spark.png');
  }

  create(): void {
    this.packets = [];
    this.sparks = [];
    this.shockwaves = [];
    this.branchNodes = [];
    this.activeRelation = null;
    this.lockedFlashTimer = 0;
    this.jamTimer = 0;
    this.elapsed = 0;

    const w = this.scale.width;
    const h = this.scale.height;

    this.bgTile = this.add.tileSprite(w / 2, h / 2, w, h, 'circuit_board');
    this.bgTile.setDepth(0);
    this.bgTile.setAlpha(0.86);

    this.pipeGraphics = this.add.graphics().setDepth(2);
    this.fxGraphics = this.add.graphics().setDepth(8);

    this.centerHub = this.add.image(w / 2, h / 2, 'relay_node').setDepth(4);
    for (let i = 0; i < 4; i++) {
      const node = this.add.image(w / 2, h / 2, 'relay_node').setDepth(4);
      node.setTint(RELATION_META[RELATIONS[i]].colorNum);
      this.branchNodes.push(node);
    }

    // Spawn pool of animated energy packets
    for (let i = 0; i < 12; i++) {
      const branchIndex = i < 4 ? -1 : (i - 4) % 4;
      const color =
        branchIndex === -1 ? 0x00f0ff : RELATION_META[RELATIONS[branchIndex]].colorNum;
      const sprite = this.add
        .image(w / 2, h / 2, 'energy_core')
        .setDepth(6)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(color);
      this.packets.push({
        sprite,
        branchIndex,
        t: (i * 0.23) % 1,
        speed: 0.42 + (i % 3) * 0.08,
        color,
      });
    }

    this.layoutBoard(w, h);

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    if (this.onReadyCallback) {
      this.onReadyCallback();
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutBoard(gameSize.width, gameSize.height);
  }

  private layoutBoard(w: number, h: number): void {
    if (!this.bgTile || !this.centerHub) return;
    this.bgTile.setPosition(w / 2, h / 2);
    this.bgTile.setSize(w, h);

    // Position the circuit hub cleanly in the open band between top bridge panel and bottom controls
    this.cx = w / 2;
    this.cy = h * 0.50;

    const minDim = Math.min(w, h);
    const hubScale = Phaser.Math.Clamp(minDim / 1850, 0.22, 0.38);
    const nodeScale = hubScale * 0.68;

    this.centerHub.setPosition(this.cx, this.cy).setScale(hubScale);

    // Input trunk from top center down into hub
    const topY = Math.max(40, h * 0.20);
    this.trunkPath = [
      new Phaser.Math.Vector2(this.cx, topY),
      new Phaser.Math.Vector2(this.cx, this.cy),
    ];

    // 4 directional branch paths fanning outward cleanly to 4 node positions
    const spreadX = Math.min(w * 0.38, 390);
    const branchY = Math.min(h * 0.66, this.cy + Math.max(66, h * 0.14));
    const offsets = [-1.0, -0.34, 0.34, 1.0];

    for (let i = 0; i < 4; i++) {
      const targetX = this.cx + offsets[i] * spreadX;
      const midY = this.cy + (branchY - this.cy) * 0.45;
      const kneeX = this.cx + offsets[i] * spreadX * 0.55;

      this.branchPaths[i] = [
        new Phaser.Math.Vector2(this.cx, this.cy),
        new Phaser.Math.Vector2(kneeX, midY),
        new Phaser.Math.Vector2(targetX, midY),
        new Phaser.Math.Vector2(targetX, branchY),
      ];

      const node = this.branchNodes[i];
      if (node) {
        node.setPosition(targetX, branchY).setScale(nodeScale);
      }
    }

    const packetScale = Phaser.Math.Clamp(minDim / 3600, 0.10, 0.18);
    for (const p of this.packets) {
      p.sprite.setScale(packetScale);
    }
  }

  public setCircuitState(
    activeRelation: RelationType | null,
    busCount: number,
    activeBusIndex: number,
    busLockedStates: boolean[]
  ): void {
    this.activeRelation = activeRelation;
    this.busCount = busCount;
    this.activeBusIndex = activeBusIndex;
    this.busLockedStates = [...busLockedStates];

    if (this.centerHub) {
      if (activeRelation) {
        this.centerHub.setTint(RELATION_META[activeRelation].colorNum);
      } else {
        this.centerHub.clearTint();
      }
    }
  }

  public triggerTagPulse(relation: RelationType): void {
    const color = RELATION_META[relation].colorNum;
    this.shockwaves.push({
      x: this.cx,
      y: this.cy,
      radius: 20,
      maxRadius: Math.min(this.scale.width, this.scale.height) * 0.28,
      color,
      alpha: 0.9,
    });
  }

  public triggerPowerSurge(relation: RelationType): void {
    const color = RELATION_META[relation].colorNum;
    this.lockedColor = color;
    this.lockedFlashTimer = 0.65;
    this.cameras.main.shake(190, 0.0055);

    // Double expanding neon shockwave
    this.shockwaves.push(
      {
        x: this.cx,
        y: this.cy,
        radius: 16,
        maxRadius: Math.min(this.scale.width, this.scale.height) * 0.45,
        color: 0x22ffa8,
        alpha: 1.0,
      },
      {
        x: this.cx,
        y: this.cy,
        radius: 8,
        maxRadius: Math.min(this.scale.width, this.scale.height) * 0.32,
        color,
        alpha: 0.9,
      }
    );
  }

  public triggerGlitchOverload(): void {
    this.jamTimer = 1.05;
    this.cameras.main.shake(220, 0.0085);

    const w = this.scale.width;
    const h = this.scale.height;
    const sparkScale = Phaser.Math.Clamp(Math.min(w, h) / 2600, 0.16, 0.28);

    // Spawn 5 bouncing static sparks across the circuit pipes
    for (let i = 0; i < 5; i++) {
      const angle = (Math.PI * 2 * i) / 5 + (Math.random() - 0.5) * 0.4;
      const speed = 220 + Math.random() * 160;
      const sprite = this.add
        .image(this.cx, this.cy, 'glitch_spark')
        .setDepth(9)
        .setScale(sparkScale)
        .setBlendMode(Phaser.BlendModes.ADD);

      this.sparks.push({
        sprite,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.15,
        maxLife: 1.15,
      });
    }
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    if (this.bgTile) {
      this.bgTile.tilePositionY -= dt * 12;
      this.bgTile.tilePositionX += dt * 4;
    }

    if (this.lockedFlashTimer > 0) {
      this.lockedFlashTimer = Math.max(0, this.lockedFlashTimer - dt);
    }
    if (this.jamTimer > 0) {
      this.jamTimer = Math.max(0, this.jamTimer - dt);
    }

    if (this.centerHub) {
      this.centerHub.rotation += dt * (this.jamTimer > 0 ? -1.8 : 0.35);
    }

    // Update packets along pipes
    const activeBranchIdx = this.activeRelation ? RELATIONS.indexOf(this.activeRelation) : -1;
    for (const p of this.packets) {
      const isBranchActive =
        p.branchIndex === -1 ||
        activeBranchIdx === -1 ||
        p.branchIndex === activeBranchIdx;

      const speedMult =
        this.jamTimer > 0
          ? 0.25
          : this.lockedFlashTimer > 0
            ? 2.2
            : p.branchIndex === activeBranchIdx
              ? 1.75
              : 1.0;

      p.t = (p.t + dt * p.speed * speedMult) % 1;
      const path = p.branchIndex === -1 ? this.trunkPath : this.branchPaths[p.branchIndex];
      const pos = this.samplePath(path, p.t);
      p.sprite.setPosition(pos.x, pos.y);
      p.sprite.rotation += dt * 2.4;
      p.sprite.setAlpha(isBranchActive ? 0.95 : 0.16);
      if (this.jamTimer > 0) {
        p.sprite.setTint(0xff3855);
      } else if (this.lockedFlashTimer > 0) {
        p.sprite.setTint(0x22ffa8);
      } else {
        p.sprite.setTint(p.color);
      }
    }

    // Update bouncing glitch sparks
    const w = this.scale.width;
    const h = this.scale.height;
    const minY = h * 0.22;
    const maxY = h * 0.72;
    const minX = Math.max(30, w * 0.08);
    const maxX = Math.min(w - 30, w * 0.92);

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        s.sprite.destroy();
        this.sparks.splice(i, 1);
        continue;
      }
      s.sprite.x += s.vx * dt;
      s.sprite.y += s.vy * dt;
      if (s.sprite.x < minX || s.sprite.x > maxX) {
        s.vx = -s.vx;
        s.sprite.x = Phaser.Math.Clamp(s.sprite.x, minX, maxX);
      }
      if (s.sprite.y < minY || s.sprite.y > maxY) {
        s.vy = -s.vy;
        s.sprite.y = Phaser.Math.Clamp(s.sprite.y, minY, maxY);
      }
      s.sprite.rotation += dt * 11;
      s.sprite.setAlpha(Phaser.Math.Clamp(s.life / s.maxLife, 0, 1));
    }

    // Update shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += dt * 420;
      sw.alpha -= dt * 1.6;
      if (sw.alpha <= 0 || sw.radius >= sw.maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }

    this.drawPipesAndFx();
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private samplePath(points: Phaser.Math.Vector2[], t: number): { x: number; y: number } {
    if (points.length === 0) return { x: this.cx, y: this.cy };
    if (points.length === 1) return { x: points[0].x, y: points[0].y };

    let totalLen = 0;
    const segLens: number[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const len = Phaser.Math.Distance.Between(
        points[i].x,
        points[i].y,
        points[i + 1].x,
        points[i + 1].y
      );
      segLens.push(len);
      totalLen += len;
    }

    if (totalLen <= 0.001) return { x: points[0].x, y: points[0].y };
    let dist = t * totalLen;
    for (let i = 0; i < segLens.length; i++) {
      if (dist <= segLens[i] || i === segLens.length - 1) {
        const localT = segLens[i] > 0 ? dist / segLens[i] : 0;
        return {
          x: Phaser.Math.Linear(points[i].x, points[i + 1].x, localT),
          y: Phaser.Math.Linear(points[i].y, points[i + 1].y, localT),
        };
      }
      dist -= segLens[i];
    }
    return { x: points[points.length - 1].x, y: points[points.length - 1].y };
  }

  private drawPolyline(
    g: Phaser.GameObjects.Graphics,
    pts: Phaser.Math.Vector2[],
    width: number,
    color: number,
    alpha: number
  ): void {
    if (pts.length < 2) return;
    g.lineStyle(width, color, alpha);
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      g.lineTo(pts[i].x, pts[i].y);
    }
    g.strokePath();
  }

  private drawPipesAndFx(): void {
    const pg = this.pipeGraphics;
    const fg = this.fxGraphics;
    if (!pg || !fg) return;

    pg.clear();
    fg.clear();

    const pulse = 0.65 + Math.sin(this.elapsed * 4.5) * 0.2;
    const activeBranchIdx = this.activeRelation ? RELATIONS.indexOf(this.activeRelation) : -1;

    // Input trunk pipe
    const trunkColor =
      this.jamTimer > 0
        ? 0xff3855
        : this.lockedFlashTimer > 0
          ? 0x22ffa8
          : activeBranchIdx >= 0
            ? RELATION_META[RELATIONS[activeBranchIdx]].colorNum
            : 0x00f0ff;

    this.drawPolyline(pg, this.trunkPath, 12, trunkColor, 0.16 * pulse);
    this.drawPolyline(pg, this.trunkPath, 4, trunkColor, 0.85);

    // 4 Directional logic branch pipes
    for (let i = 0; i < 4; i++) {
      const rel = RELATIONS[i];
      const baseColor =
        this.jamTimer > 0
          ? 0xff3855
          : this.lockedFlashTimer > 0 && i === activeBranchIdx
            ? 0x22ffa8
            : RELATION_META[rel].colorNum;

      const isActive = activeBranchIdx === -1 || activeBranchIdx === i;
      const glowAlpha = activeBranchIdx === i ? 0.32 * pulse : isActive ? 0.14 : 0.04;
      const coreAlpha = activeBranchIdx === i ? 0.96 : isActive ? 0.55 : 0.16;

      this.drawPolyline(pg, this.branchPaths[i], 11, baseColor, glowAlpha);
      this.drawPolyline(pg, this.branchPaths[i], 3.5, baseColor, coreAlpha);

      const node = this.branchNodes[i];
      if (node) {
        node.setAlpha(activeBranchIdx === i ? 1.0 : isActive ? 0.82 : 0.3);
      }
    }

    // Parallel bus side-rails when 2 or 3 parallel branches are open
    if (this.busCount > 1) {
      const w = this.scale.width;
      const h = this.scale.height;
      const railTop = h * 0.24;
      const railBot = h * 0.68;
      for (let b = 0; b < this.busCount; b++) {
        const sideX = b === 0 ? Math.max(24, w * 0.045) : b === 1 ? Math.min(w - 24, w * 0.955) : Math.max(46, w * 0.08);
        const isLocked = this.busLockedStates[b] === true;
        const isCurrent = b === this.activeBusIndex;
        const railColor = isLocked ? 0x22ffa8 : isCurrent ? 0x00f0ff : 0x3b82f6;
        const railPts = [
          new Phaser.Math.Vector2(sideX, railTop),
          new Phaser.Math.Vector2(sideX, railBot),
        ];
        this.drawPolyline(pg, railPts, isCurrent ? 10 : 6, railColor, isCurrent ? 0.28 : 0.14);
        this.drawPolyline(pg, railPts, 3, railColor, isLocked ? 0.95 : isCurrent ? 0.9 : 0.45);
      }
    }

    // Shockwave rings
    for (const sw of this.shockwaves) {
      fg.lineStyle(3.5, sw.color, Math.max(0, sw.alpha));
      fg.strokeCircle(sw.x, sw.y, sw.radius);
    }

    // Glitch jam hazard ring around hub
    if (this.jamTimer > 0) {
      const flicker = Math.sin(this.elapsed * 45) > 0 ? 0.85 : 0.35;
      fg.lineStyle(3, 0xff3855, flicker);
      fg.strokeCircle(this.cx, this.cy, 44 + Math.sin(this.elapsed * 28) * 5);
    }
  }
}
