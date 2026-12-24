import Phaser from 'phaser';
import type { CircuitType } from '../types';

interface Vec2 {
  x: number;
  y: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface AmbientPulse {
  branch: 'ded' | 'ind' | 'in';
  t: number;
  speed: number;
}

export type GateState = 'idle' | 'active' | 'pass' | 'fail';

export class BenchScene extends Phaser.Scene {
  private bgImage?: Phaser.GameObjects.Image;
  private traceGfx?: Phaser.GameObjects.Graphics;
  private dynamicGfx?: Phaser.GameObjects.Graphics;
  private labels: Phaser.GameObjects.Text[] = [];

  private widthPx = 1280;
  private heightPx = 720;

  // Circuit waypoint paths
  private inputPath: Vec2[] = [];
  private dedPath: Vec2[] = [];
  private indPath: Vec2[] = [];
  private bypassPath: Vec2[] = [];

  // Key node positions
  private routerPos: Vec2 = { x: 260, y: 360 };
  private validityGatePos: Vec2 = { x: 640, y: 170 };
  private soundnessGatePos: Vec2 = { x: 960, y: 170 };
  private gaugePos: Vec2 = { x: 680, y: 550 };
  private cogencyGatePos: Vec2 = { x: 960, y: 550 };
  private sandboxPos: Vec2 = { x: 260, y: 600 };
  private outputPos: Vec2 = { x: 1180, y: 360 };

  // Dynamic visual state
  private activeBranch: 'none' | 'deductive' | 'inductive' | 'sandbox' = 'none';
  private validityState: GateState = 'idle';
  private soundnessState: GateState = 'idle';
  private cogencyState: GateState = 'idle';

  // Data packet travel
  private packetVisible = false;
  private packetPath: Vec2[] = [];
  private packetProgress = 0;
  private packetColor = 0x22d3ee;
  private packetTargetProgress = 1;
  private packetSpeed = 2.4;
  private packetPos: Vec2 = { x: 0, y: 0 };

  // Probability needle gauge (0..100)
  private needleValue = 50;
  private needleTarget = 50;
  private needleVelocity = 0;

  // Ambient & particles
  private elapsed = 0;
  private sparks: SparkParticle[] = [];
  private pulses: AmbientPulse[] = [];
  private shakeTimer = 0;
  private shakeIntensity = 0;

  private onReadyCb?: () => void;

  constructor(onReady?: () => void) {
    super({ key: 'BenchScene' });
    this.onReadyCb = onReady;
  }

  public preload(): void {
    if (!this.textures.exists('bg_pcb')) {
      this.load.image('bg_pcb', 'assets/bg_pcb.png');
    }
  }

  public create(): void {
    this.sparks = [];
    this.elapsed = 0;
    this.shakeTimer = 0;
    this.activeBranch = 'none';
    this.validityState = 'idle';
    this.soundnessState = 'idle';
    this.cogencyState = 'idle';
    this.needleValue = 50;
    this.needleTarget = 50;
    this.needleVelocity = 0;
    this.packetVisible = false;

    this.pulses = [
      { branch: 'in', t: 0.1, speed: 0.45 },
      { branch: 'ded', t: 0.35, speed: 0.28 },
      { branch: 'ded', t: 0.8, speed: 0.28 },
      { branch: 'ind', t: 0.2, speed: 0.26 },
      { branch: 'ind', t: 0.68, speed: 0.26 },
    ];

    if (this.textures.exists('bg_pcb')) {
      this.bgImage = this.add.image(0, 0, 'bg_pcb').setOrigin(0.5).setDepth(0);
      this.bgImage.setAlpha(0.45);
    }

    this.traceGfx = this.add.graphics().setDepth(1);
    this.dynamicGfx = this.add.graphics().setDepth(2);

    this.layout(this.scale.width, this.scale.height);

    const handleResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', handleResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', handleResize);
      this.clearLabels();
    });

    if (this.onReadyCb) {
      this.onReadyCb();
    }
  }

  private clearLabels(): void {
    for (const lbl of this.labels) {
      lbl.destroy();
    }
    this.labels = [];
  }

  private layout(w: number, h: number): void {
    this.widthPx = Math.max(320, w);
    this.heightPx = Math.max(240, h);

    if (this.bgImage) {
      this.bgImage.setPosition(this.widthPx * 0.5, this.heightPx * 0.5);
      const scaleX = this.widthPx / this.bgImage.width;
      const scaleY = this.heightPx / this.bgImage.height;
      const scale = Math.max(scaleX, scaleY);
      this.bgImage.setScale(scale);
    }

    const leftX = this.widthPx * 0.05;
    const routerX = this.widthPx * 0.16;
    const midY = this.heightPx * 0.5;
    const topY = this.heightPx * 0.165;
    const botY = this.heightPx * 0.85;
    const gate1X = this.widthPx * 0.44;
    const gate2X = this.widthPx * 0.72;
    const outX = this.widthPx * 0.93;

    this.routerPos = { x: routerX, y: midY };
    this.validityGatePos = { x: gate1X, y: topY };
    this.soundnessGatePos = { x: gate2X, y: topY };
    this.gaugePos = { x: gate1X, y: botY };
    this.cogencyGatePos = { x: gate2X, y: botY };
    this.sandboxPos = { x: routerX, y: Math.min(this.heightPx - 46, botY + 6) };
    this.outputPos = { x: outX, y: midY };

    this.inputPath = [
      { x: leftX, y: midY },
      { x: routerX, y: midY },
    ];

    this.dedPath = [
      { x: routerX, y: midY },
      { x: routerX + this.widthPx * 0.07, y: topY },
      { x: gate1X, y: topY },
      { x: gate2X, y: topY },
      { x: outX - this.widthPx * 0.06, y: topY },
      { x: outX, y: midY },
    ];

    this.indPath = [
      { x: routerX, y: midY },
      { x: routerX + this.widthPx * 0.07, y: botY },
      { x: gate1X, y: botY },
      { x: gate2X, y: botY },
      { x: outX - this.widthPx * 0.06, y: botY },
      { x: outX, y: midY },
    ];

    this.bypassPath = [
      { x: routerX, y: midY },
      { x: routerX, y: this.sandboxPos.y },
    ];

    this.rebuildStaticLabels();
    this.drawStaticBoard();
  }

  private rebuildStaticLabels(): void {
    this.clearLabels();
    const compact = this.widthPx < 900 || this.heightPx < 480;
    const fontSize = compact ? '10px' : '12px';
    const style: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize,
      fontStyle: 'bold',
      color: '#94a3b8',
      letterSpacing: 1.4,
    };

    const addTag = (x: number, y: number, text: string, color = '#94a3b8') => {
      const t = this.add
        .text(x, y, text, { ...style, color })
        .setOrigin(0.5)
        .setDepth(3);
      this.labels.push(t);
    };

    const yOff = compact ? 24 : 32;
    addTag(this.routerPos.x, this.routerPos.y - yOff, 'INPUT BUS', '#38bdf8');
    addTag(this.validityGatePos.x, this.validityGatePos.y - yOff, 'VALIDITY GATE', '#34d399');
    addTag(this.soundnessGatePos.x, this.soundnessGatePos.y - yOff, 'SOUNDNESS GATE', '#34d399');
    addTag(this.gaugePos.x, this.gaugePos.y + (compact ? 38 : 48), 'PROBABILITY GAUGE', '#38bdf8');
    addTag(this.cogencyGatePos.x, this.cogencyGatePos.y + yOff + 6, 'COGENCY GATE', '#38bdf8');
    addTag(this.sandboxPos.x, this.sandboxPos.y + (compact ? 22 : 28), 'SANDBOX', '#c084fc');
    addTag(this.outputPos.x - 6, this.outputPos.y - yOff, 'OUTPUT', '#22d3ee');
  }

  private drawStaticBoard(): void {
    const g = this.traceGfx;
    if (!g) return;
    g.clear();

    // Subtle dark vignette overlay for high contrast
    g.fillStyle(0x070d19, 0.55);
    g.fillRect(0, 0, this.widthPx, this.heightPx);

    // Subtle technical grid
    const step = 48;
    g.lineStyle(1, 0x1e293b, 0.35);
    for (let x = 0; x < this.widthPx; x += step) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, this.heightPx);
      g.strokePath();
    }
    for (let y = 0; y < this.heightPx; y += step) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(this.widthPx, y);
      g.strokePath();
    }

    // Dormant trace shadows
    const drawTrace = (pts: Vec2[], color: number, width: number, alpha: number) => {
      if (pts.length < 2) return;
      g.lineStyle(width, color, alpha);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        g.lineTo(pts[i].x, pts[i].y);
      }
      g.strokePath();
    };

    // Base PCB rails
    drawTrace(this.inputPath, 0x0e7490, 8, 0.35);
    drawTrace(this.inputPath, 0x22d3ee, 2.5, 0.7);

    drawTrace(this.dedPath, 0x1e3a5f, 8, 0.45);
    drawTrace(this.dedPath, 0x38bdf8, 2, 0.38);

    drawTrace(this.indPath, 0x1e3a5f, 8, 0.45);
    drawTrace(this.indPath, 0x38bdf8, 2, 0.38);

    drawTrace(this.bypassPath, 0x3b0764, 6, 0.45);
    drawTrace(this.bypassPath, 0xa855f7, 2, 0.4);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSim(dt);
  }

  public stepSim(dt: number): void {
    this.elapsed += dt;

    // Update ambient pulses
    for (const p of this.pulses) {
      p.t = (p.t + p.speed * dt) % 1;
    }

    // Update packet motion
    if (this.packetVisible && this.packetPath.length >= 2) {
      if (this.packetProgress < this.packetTargetProgress) {
        this.packetProgress = Math.min(
          this.packetTargetProgress,
          this.packetProgress + this.packetSpeed * dt,
        );
      }
      this.packetPos = this.samplePolyline(this.packetPath, this.packetProgress);
    }

    // Spring physics for Probability Needle Gauge
    const stiffness = 62;
    const damping = 10.5;
    const force = (this.needleTarget - this.needleValue) * stiffness;
    this.needleVelocity += (force - this.needleVelocity * damping) * dt;
    this.needleValue += this.needleVelocity * dt;
    this.needleValue = Phaser.Math.Clamp(this.needleValue, 0, 100);

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
      }
    }

    // Subtle camera shake on error
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const mag = (this.shakeTimer / 0.25) * this.shakeIntensity;
      this.cameras.main.setScroll(
        (Math.random() - 0.5) * 2 * mag,
        (Math.random() - 0.5) * 2 * mag,
      );
    } else if (this.cameras.main.scrollX !== 0 || this.cameras.main.scrollY !== 0) {
      this.cameras.main.setScroll(0, 0);
    }

    this.renderDynamicLayer();
  }

  private renderDynamicLayer(): void {
    const g = this.dynamicGfx;
    if (!g) return;
    g.clear();

    const pulseAlpha = 0.55 + 0.3 * Math.sin(this.elapsed * 3.5);

    // Highlight active branch
    if (this.activeBranch === 'deductive') {
      this.strokePath(g, this.dedPath, 0x22d3ee, 10, 0.22);
      this.strokePath(g, this.dedPath, 0x22d3ee, 3, 0.9);
    } else if (this.activeBranch === 'inductive') {
      this.strokePath(g, this.indPath, 0x22d3ee, 10, 0.22);
      this.strokePath(g, this.indPath, 0x22d3ee, 3, 0.9);
    } else if (this.activeBranch === 'sandbox') {
      this.strokePath(g, this.bypassPath, 0xa855f7, 10, 0.28);
      this.strokePath(g, this.bypassPath, 0xc084fc, 3, 0.95);
    }

    // Ambient electron pulses
    for (const p of this.pulses) {
      const path =
        p.branch === 'in' ? this.inputPath : p.branch === 'ded' ? this.dedPath : this.indPath;
      const pt = this.samplePolyline(path, p.t);
      g.fillStyle(0x38bdf8, 0.45);
      g.fillCircle(pt.x, pt.y, 3.5);
    }

    // Router Junction Node
    this.drawNode(g, this.routerPos, 18, 0x0f172a, 0x22d3ee, pulseAlpha);

    // Deductive Gates
    this.drawGateNode(g, this.validityGatePos, this.validityState);
    this.drawGateNode(g, this.soundnessGatePos, this.soundnessState);

    // Inductive Probability Needle Gauge
    this.drawProbabilityGauge(g, this.gaugePos);

    // Inductive Cogency Gate
    this.drawGateNode(g, this.cogencyGatePos, this.cogencyState);

    // Sandbox Buffer Pad
    this.drawNode(
      g,
      this.sandboxPos,
      15,
      0x1e1035,
      this.activeBranch === 'sandbox' ? 0xd8b4fe : 0xa855f7,
      0.85,
    );

    // Output Bus Node
    this.drawNode(g, this.outputPos, 16, 0x0f172a, 0x22d3ee, 0.85);

    // Data Packet
    if (this.packetVisible) {
      const { x, y } = this.packetPos;
      g.fillStyle(this.packetColor, 0.25);
      g.fillCircle(x, y, 20 + Math.sin(this.elapsed * 8) * 3);
      g.fillStyle(this.packetColor, 0.95);
      g.fillRoundedRect(x - 11, y - 8, 22, 16, 4);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(x, y, 3.5);
    }

    // Sparks
    for (const s of this.sparks) {
      const alpha = Phaser.Math.Clamp(s.life / s.maxLife, 0, 1);
      g.fillStyle(s.color, alpha);
      g.fillCircle(s.x, s.y, s.size * alpha);
    }
  }

  private drawNode(
    g: Phaser.GameObjects.Graphics,
    pos: Vec2,
    radius: number,
    fill: number,
    stroke: number,
    alpha: number,
  ): void {
    g.fillStyle(stroke, 0.16 * alpha);
    g.fillCircle(pos.x, pos.y, radius + 7);
    g.fillStyle(fill, 0.95);
    g.fillCircle(pos.x, pos.y, radius);
    g.lineStyle(2.5, stroke, alpha);
    g.strokeCircle(pos.x, pos.y, radius);
  }

  private drawGateNode(g: Phaser.GameObjects.Graphics, pos: Vec2, state: GateState): void {
    const color =
      state === 'pass'
        ? 0x22c55e
        : state === 'fail'
          ? 0xf43f5e
          : state === 'active'
            ? 0x22d3ee
            : 0x475569;

    const w = 44;
    const h = 30;
    g.fillStyle(color, state === 'idle' ? 0.12 : 0.26);
    g.fillRoundedRect(pos.x - w / 2 - 5, pos.y - h / 2 - 5, w + 10, h + 10, 8);

    g.fillStyle(0x0b1324, 0.96);
    g.fillRoundedRect(pos.x - w / 2, pos.y - h / 2, w, h, 6);

    g.lineStyle(2.5, color, 0.95);
    g.strokeRoundedRect(pos.x - w / 2, pos.y - h / 2, w, h, 6);

    // Dual indicator LEDs inside gate
    const ledColor = state === 'idle' ? 0x334155 : color;
    g.fillStyle(ledColor, 1);
    g.fillCircle(pos.x - 9, pos.y, 4);
    g.fillCircle(pos.x + 9, pos.y, 4);
  }

  private drawProbabilityGauge(g: Phaser.GameObjects.Graphics, pos: Vec2): void {
    const r = this.widthPx < 900 || this.heightPx < 480 ? 28 : 34;

    // Dial housing
    g.fillStyle(0x0b1324, 0.96);
    g.fillCircle(pos.x, pos.y, r + 4);
    g.lineStyle(2, this.activeBranch === 'inductive' ? 0x22d3ee : 0x475569, 0.9);
    g.strokeCircle(pos.x, pos.y, r + 4);

    // Red/Amber low zone arc (180 deg -> 240 deg)
    g.lineStyle(4, 0xf43f5e, 0.85);
    g.beginPath();
    g.arc(pos.x, pos.y, r - 4, Phaser.Math.DegToRad(190), Phaser.Math.DegToRad(250), false);
    g.strokePath();

    // Amber mid zone arc
    g.lineStyle(4, 0xf59e0b, 0.85);
    g.beginPath();
    g.arc(pos.x, pos.y, r - 4, Phaser.Math.DegToRad(250), Phaser.Math.DegToRad(295), false);
    g.strokePath();

    // Green/Cyan strong zone arc
    g.lineStyle(4, 0x22c55e, 0.9);
    g.beginPath();
    g.arc(pos.x, pos.y, r - 4, Phaser.Math.DegToRad(295), Phaser.Math.DegToRad(350), false);
    g.strokePath();

    // Needle angle mapped from 190 deg (0%) to 350 deg (100%)
    const deg = 190 + (this.needleValue / 100) * 160;
    const rad = Phaser.Math.DegToRad(deg);
    const tipX = pos.x + Math.cos(rad) * (r - 6);
    const tipY = pos.y + Math.sin(rad) * (r - 6);

    const needleColor =
      this.needleValue >= 65 ? 0x22c55e : this.needleValue <= 35 ? 0xf43f5e : 0xf59e0b;
    g.lineStyle(2.5, needleColor, 1);
    g.beginPath();
    g.moveTo(pos.x, pos.y);
    g.lineTo(tipX, tipY);
    g.strokePath();

    g.fillStyle(0xe2e8f0, 1);
    g.fillCircle(pos.x, pos.y, 4);
  }

  private strokePath(
    g: Phaser.GameObjects.Graphics,
    pts: Vec2[],
    color: number,
    width: number,
    alpha: number,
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

  private samplePolyline(pts: Vec2[], t: number): Vec2 {
    if (pts.length === 0) return { x: 0, y: 0 };
    if (pts.length === 1) return pts[0];
    const clamped = Phaser.Math.Clamp(t, 0, 1);

    let totalLen = 0;
    const segLens: number[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      segLens.push(len);
      totalLen += len;
    }
    if (totalLen <= 0.001) return pts[0];

    let dist = clamped * totalLen;
    for (let i = 0; i < segLens.length; i++) {
      if (dist <= segLens[i] || i === segLens.length - 1) {
        const localT = segLens[i] > 0 ? dist / segLens[i] : 0;
        return {
          x: Phaser.Math.Linear(pts[i].x, pts[i + 1].x, localT),
          y: Phaser.Math.Linear(pts[i].y, pts[i + 1].y, localT),
        };
      }
      dist -= segLens[i];
    }
    return pts[pts.length - 1];
  }

  private emitSparks(pos: Vec2, color: number, count = 18): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 70 + Math.random() * 190;
      const maxLife = 0.35 + Math.random() * 0.35;
      this.sparks.push({
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: maxLife,
        maxLife,
        color,
        size: 2.5 + Math.random() * 3,
      });
    }
  }

  // ---- Public API called by GameController ----

  public presentNewPacket(): void {
    this.activeBranch = 'none';
    this.validityState = 'idle';
    this.soundnessState = 'idle';
    this.cogencyState = 'idle';
    this.needleTarget = 50;

    this.packetVisible = true;
    this.packetPath = this.inputPath;
    this.packetProgress = 0;
    this.packetTargetProgress = 1;
    this.packetSpeed = 2.6;
    this.packetColor = 0x22d3ee;
  }

  public routePacket(circuit: CircuitType, needleConfidence?: number): void {
    this.activeBranch = circuit;
    this.packetVisible = true;
    this.packetColor = 0x22d3ee;
    this.packetProgress = 0;
    this.packetTargetProgress = 0.48;
    this.packetSpeed = 2.0;

    if (circuit === 'deductive') {
      this.packetPath = this.dedPath;
      this.validityState = 'active';
      this.soundnessState = 'active';
      this.cogencyState = 'idle';
    } else {
      this.packetPath = this.indPath;
      this.validityState = 'idle';
      this.soundnessState = 'idle';
      this.cogencyState = 'active';
      this.needleTarget = needleConfidence ?? 50;
    }
  }

  public showCorrectOutcome(
    circuit: CircuitType,
    gateFlags?: { validityPass?: boolean; soundnessPass?: boolean; cogencyPass?: boolean },
  ): void {
    this.packetColor = 0x22d3ee;
    this.packetTargetProgress = 1;
    this.packetSpeed = 2.8;

    if (circuit === 'deductive') {
      this.validityState = gateFlags?.validityPass ? 'pass' : 'fail';
      this.soundnessState = gateFlags?.soundnessPass ? 'pass' : 'fail';
      this.emitSparks(this.validityGatePos, 0x22d3ee, 14);
      this.emitSparks(this.soundnessGatePos, 0x22c55e, 16);
    } else {
      this.cogencyState = gateFlags?.cogencyPass ? 'pass' : 'fail';
      this.emitSparks(this.cogencyGatePos, 0x22d3ee, 20);
    }
    this.emitSparks(this.outputPos, 0x22d3ee, 16);
  }

  public showErrorOutcome(atRouter: boolean): void {
    this.packetColor = 0xf59e0b;
    const sparkPos = atRouter
      ? this.routerPos
      : this.activeBranch === 'deductive'
        ? this.validityGatePos
        : this.cogencyGatePos;

    if (this.activeBranch === 'deductive') {
      this.validityState = 'fail';
      this.soundnessState = 'fail';
    } else if (this.activeBranch === 'inductive') {
      this.cogencyState = 'fail';
    }

    this.emitSparks(sparkPos, 0xf59e0b, 26);
    this.shakeTimer = 0.25;
    this.shakeIntensity = 5;
  }

  public showBypassOutcome(): void {
    this.activeBranch = 'sandbox';
    this.packetVisible = true;
    this.packetPath = this.bypassPath;
    this.packetProgress = 0;
    this.packetTargetProgress = 1;
    this.packetSpeed = 2.6;
    this.packetColor = 0xc084fc;
    this.emitSparks(this.sandboxPos, 0xc084fc, 18);
  }

  public resetToTitle(): void {
    this.activeBranch = 'none';
    this.validityState = 'idle';
    this.soundnessState = 'idle';
    this.cogencyState = 'idle';
    this.packetVisible = false;
    this.needleTarget = 50;
  }
}
