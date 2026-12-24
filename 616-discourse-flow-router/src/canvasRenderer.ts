import { NodeAnchor, RhetoricalRole } from './types';

export const ROLE_COLORS: Record<
  RhetoricalRole,
  { main: string; glow: string; dim: string; rgb: string }
> = {
  setup: {
    main: '#f5a623',
    glow: 'rgba(245, 166, 35, 0.55)',
    dim: 'rgba(245, 166, 35, 0.22)',
    rgb: '245, 166, 35'
  },
  contrast: {
    main: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.6)',
    dim: 'rgba(56, 189, 248, 0.22)',
    rgb: '56, 189, 248'
  },
  resolution: {
    main: '#10b981',
    glow: 'rgba(16, 185, 129, 0.6)',
    dim: 'rgba(16, 185, 129, 0.22)',
    rgb: '16, 185, 129'
  }
};

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface BoltArc {
  x: number;
  y: number;
  angle: number;
  length: number;
  life: number;
  maxLife: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

interface DragPreview {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  role: RhetoricalRole;
  hoveringSocket: boolean;
}

export class BlueprintCanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement;
  private bgLoaded = false;

  private width = 1280;
  private height = 720;
  private dpr = 1;

  private elapsed = 0;
  private nodes: NodeAnchor[] = [];
  private particles: SparkParticle[] = [];
  private bolts: BoltArc[] = [];
  private rings: ShockwaveRing[] = [];

  private lockInTimer = 0;
  private lockInDuration = 1.15;
  private dragPreview: DragPreview | null = null;
  private ambientPackets: Array<{
    x: number;
    y: number;
    dir: 'h' | 'v';
    speed: number;
    color: string;
    len: number;
  }> = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImage.src = 'assets/backgrounds/blueprint_bg.png';

    this.seedAmbientPackets();
    this.resize();
  }

  private seedAmbientPackets(): void {
    const colors = [ROLE_COLORS.setup.main, ROLE_COLORS.contrast.main, ROLE_COLORS.resolution.main];
    this.ambientPackets = [];
    for (let i = 0; i < 14; i++) {
      this.ambientPackets.push({
        x: Math.random() * 1400,
        y: Math.random() * 800,
        dir: i % 2 === 0 ? 'h' : 'v',
        speed: 28 + (i % 5) * 14,
        color: colors[i % colors.length],
        len: 32 + (i % 4) * 18
      });
    }
  }

  public resize(): void {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    this.width = Math.max(320, Math.floor(rect?.width ?? window.innerWidth));
    this.height = Math.max(240, Math.floor(rect?.height ?? window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  public setNodeAnchors(anchors: NodeAnchor[]): void {
    this.nodes = anchors;
  }

  public setDragPreview(preview: DragPreview | null): void {
    this.dragPreview = preview;
  }

  public triggerWarningSpark(x: number, y: number): void {
    const sparkColors = ['#ff5757', '#ff9f43', '#ffeaa7', '#ffffff'];
    for (let i = 0; i < 26; i++) {
      const angle = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.4;
      const speed = 90 + Math.random() * 210;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        color: sparkColors[i % sparkColors.length],
        size: 2 + Math.random() * 2.5
      });
    }
    for (let i = 0; i < 6; i++) {
      this.bolts.push({
        x,
        y,
        angle: Math.random() * Math.PI * 2,
        length: 28 + Math.random() * 34,
        life: 0.22 + Math.random() * 0.1,
        maxLife: 0.32
      });
    }
    this.rings.push({
      x,
      y,
      radius: 10,
      maxRadius: 92,
      life: 0.36,
      maxLife: 0.36,
      color: '#ff5757'
    });
  }

  public triggerSnapPulse(x: number, y: number, role: RhetoricalRole): void {
    const c = ROLE_COLORS[role].main;
    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20;
      const speed = 65 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8,
        color: i % 3 === 0 ? '#ffffff' : c,
        size: 2 + Math.random() * 2.5
      });
    }
    this.rings.push({
      x,
      y,
      radius: 14,
      maxRadius: 118,
      life: 0.48,
      maxLife: 0.48,
      color: c
    });
  }

  public triggerCircuitLockIn(): void {
    this.lockInTimer = this.lockInDuration;
    for (const node of this.nodes) {
      const c = ROLE_COLORS[node.role].main;
      this.rings.push({
        x: node.x,
        y: node.y,
        radius: 18,
        maxRadius: 140,
        life: 0.75,
        maxLife: 0.75,
        color: c
      });
      for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12;
        const speed = 70 + Math.random() * 120;
        this.particles.push({
          x: node.x,
          y: node.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.7 + Math.random() * 0.3,
          maxLife: 1.0,
          color: i % 2 === 0 ? c : '#ffffff',
          size: 2.5
        });
      }
    }
  }

  public step(dt: number): void {
    const clamped = Math.min(Math.max(dt, 0), 0.05);
    this.elapsed += clamped;

    if (this.lockInTimer > 0) {
      this.lockInTimer = Math.max(0, this.lockInTimer - clamped);
    }

    // Update ambient background pulses
    for (const p of this.ambientPackets) {
      if (p.dir === 'h') {
        p.x += p.speed * clamped;
        if (p.x - p.len > this.width) {
          p.x = -p.len;
          p.y = (Math.floor(Math.random() * 14) + 1) * 56;
        }
      } else {
        p.y += p.speed * clamped;
        if (p.y - p.len > this.height) {
          p.y = -p.len;
          p.x = (Math.floor(Math.random() * 20) + 1) * 64;
        }
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * clamped;
      p.y += p.vy * clamped;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= clamped;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update lightning arcs
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      this.bolts[i].life -= clamped;
      if (this.bolts[i].life <= 0) {
        this.bolts.splice(i, 1);
      }
    }

    // Update shockwave rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= clamped;
      const progress = 1 - Math.max(0, r.life / r.maxLife);
      r.radius = 12 + (r.maxRadius - 12) * (1 - Math.pow(1 - progress, 3));
      if (r.life <= 0) {
        this.rings.splice(i, 1);
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep navy blueprint background
    ctx.fillStyle = '#091224';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgLoaded) {
      const imgAspect = this.bgImage.width / this.bgImage.height;
      const viewAspect = this.width / this.height;
      let drawW = this.width;
      let drawH = this.height;
      let offsetX = 0;
      let offsetY = 0;
      if (viewAspect > imgAspect) {
        drawH = this.width / imgAspect;
        offsetY = (this.height - drawH) * 0.5;
      } else {
        drawW = this.height * imgAspect;
        offsetX = (this.width - drawW) * 0.5;
      }
      ctx.globalAlpha = 0.78;
      ctx.drawImage(this.bgImage, offsetX, offsetY, drawW, drawH);
      ctx.globalAlpha = 1;
    }

    // Subtle crisp drafting grid overlay
    this.drawBlueprintGrid(ctx);

    // Ambient moving signal streaks along grid lines
    this.drawAmbientSignals(ctx);

    // 2. Passage circuit traces + directional flow arrows
    if (this.nodes.length >= 2) {
      this.drawCircuitConnections(ctx);
    }

    // 3. Drag-and-drop preview wire
    if (this.dragPreview) {
      this.drawDragWire(ctx, this.dragPreview);
    }

    // 4. Lock-in full-circuit flash overlay
    if (this.lockInTimer > 0) {
      const intensity = Math.sin((this.lockInTimer / this.lockInDuration) * Math.PI);
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.45,
        30,
        this.width * 0.5,
        this.height * 0.45,
        Math.max(this.width, this.height) * 0.65
      );
      grad.addColorStop(0, `rgba(52, 211, 153, ${0.22 * intensity})`);
      grad.addColorStop(0.55, `rgba(56, 189, 248, ${0.12 * intensity})`);
      grad.addColorStop(1, 'rgba(9, 18, 36, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 5. Shockwave rings, lightning bolts, and spark particles
    this.drawEffects(ctx);

    ctx.restore();
  }

  private drawBlueprintGrid(ctx: CanvasRenderingContext2D): void {
    const step = 48;
    ctx.strokeStyle = 'rgba(71, 130, 196, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= this.width; x += step) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, this.height);
    }
    for (let y = 0; y <= this.height; y += step) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(this.width, y + 0.5);
    }
    ctx.stroke();

    // Soft horizontal blueprint scanner sweep
    const scanY = ((this.elapsed * 34) % (this.height + 160)) - 80;
    const scanGrad = ctx.createLinearGradient(0, scanY - 50, 0, scanY + 50);
    scanGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    scanGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.045)');
    scanGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 50, this.width, 100);
  }

  private drawAmbientSignals(ctx: CanvasRenderingContext2D): void {
    ctx.lineCap = 'round';
    for (const p of this.ambientPackets) {
      const grad =
        p.dir === 'h'
          ? ctx.createLinearGradient(p.x - p.len, p.y, p.x, p.y)
          : ctx.createLinearGradient(p.x, p.y - p.len, p.x, p.y);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, p.color);
      ctx.strokeStyle = grad;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (p.dir === 'h') {
        ctx.moveTo(p.x - p.len, p.y);
        ctx.lineTo(p.x, p.y);
      } else {
        ctx.moveTo(p.x, p.y - p.len);
        ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  private drawCircuitConnections(ctx: CanvasRenderingContext2D): void {
    const lockBoost = this.lockInTimer > 0 ? 1 + (this.lockInTimer / this.lockInDuration) * 0.8 : 1;

    for (let i = 0; i < this.nodes.length - 1; i++) {
      const a = this.nodes[i];
      const b = this.nodes[i + 1];

      // Determine connector color based on the destination node's role if revealed/solved,
      // or source node's role when destination is an unsolved target
      const destRevealed = !b.isTarget || b.isSolved;
      const srcRevealed = !a.isTarget || a.isSolved;
      const colorKey: RhetoricalRole = destRevealed ? b.role : a.role;
      const palette = ROLE_COLORS[colorKey];

      const isOpenGap = (a.isTarget && !a.isSolved) || (b.isTarget && !b.isSolved);

      // Compute anchor points: if destination is clearly on a lower row, route bottom->top orthogonally;
      // otherwise route left->right horizontally between same-row nodes.
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const isNextRow = dy > Math.min(a.height, b.height) * 0.55;
      const horizontal = !isNextRow && Math.abs(dx) > 20;

      let sx: number;
      let sy: number;
      let ex: number;
      let ey: number;
      const points: Array<{ x: number; y: number }> = [];

      if (horizontal) {
        const dir = dx >= 0 ? 1 : -1;
        sx = a.x + dir * (a.width * 0.5);
        sy = a.y;
        ex = b.x - dir * (b.width * 0.5);
        ey = b.y;
        const midX = (sx + ex) * 0.5;
        points.push({ x: sx, y: sy }, { x: midX, y: sy }, { x: midX, y: ey }, { x: ex, y: ey });
      } else {
        sx = a.x;
        sy = a.y + a.height * 0.5;
        ex = b.x;
        ey = b.y - b.height * 0.5;
        const midY = (sy + ey) * 0.5;
        if (Math.abs(sx - ex) < 6) {
          points.push({ x: sx, y: sy }, { x: ex, y: ey });
        } else {
          points.push({ x: sx, y: sy }, { x: sx, y: midY }, { x: ex, y: midY }, { x: ex, y: ey });
        }
      }

      // Draw outer glow trace
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      if (isOpenGap) {
        ctx.setLineDash([7, 6]);
        ctx.lineDashOffset = -this.elapsed * 26;
      }

      // Outer luminous aura
      ctx.strokeStyle = isOpenGap
        ? 'rgba(148, 197, 255, 0.32)'
        : `rgba(${palette.rgb}, ${Math.min(0.75, 0.35 * lockBoost)})`;
      ctx.lineWidth = isOpenGap ? 6 : 8 * Math.min(lockBoost, 1.35);
      this.strokePolyline(ctx, points);

      // Crisp core trace
      ctx.strokeStyle = isOpenGap ? '#93c5fd' : palette.main;
      ctx.lineWidth = isOpenGap ? 2 : 2.8;
      this.strokePolyline(ctx, points);
      ctx.setLineDash([]);

      // Draw terminal solder pads at start & end
      this.drawTerminalPad(ctx, sx, sy, isOpenGap ? '#93c5fd' : palette.main);
      this.drawTerminalPad(ctx, ex, ey, isOpenGap ? '#93c5fd' : palette.main);

      // Draw directional flow arrow at midpoint of polyline
      const mid = this.samplePolyline(points, 0.54);
      this.drawFlowArrow(
        ctx,
        mid.x,
        mid.y,
        mid.angle,
        isOpenGap ? '#bae6fd' : palette.main,
        isOpenGap ? 6.5 : 8
      );

      // Draw animated current energy pulse(s) traveling along connected traces
      if (!isOpenGap || (srcRevealed && b.isActiveTarget)) {
        const pulseCount = this.lockInTimer > 0 ? 3 : 2;
        for (let p = 0; p < pulseCount; p++) {
          const speed = this.lockInTimer > 0 ? 1.35 : 0.48;
          const t = (this.elapsed * speed + i * 0.27 + p / pulseCount) % 1;
          const pt = this.samplePolyline(points, t);
          ctx.beginPath();
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = palette.main;
          ctx.shadowBlur = 12;
          ctx.arc(pt.x, pt.y, isOpenGap ? 2.4 : 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      ctx.restore();
    }
  }

  private drawDragWire(ctx: CanvasRenderingContext2D, drag: DragPreview): void {
    const palette = ROLE_COLORS[drag.role];
    ctx.save();
    ctx.strokeStyle = drag.hoveringSocket ? '#ffffff' : palette.main;
    ctx.lineWidth = drag.hoveringSocket ? 3.5 : 2.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -this.elapsed * 44;
    ctx.shadowColor = palette.main;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(drag.fromX, drag.fromY);
    const midY = (drag.fromY + drag.toY) * 0.5;
    ctx.bezierCurveTo(drag.fromX, midY, drag.toX, midY, drag.toX, drag.toY);
    ctx.stroke();
    ctx.restore();
  }

  private drawEffects(ctx: CanvasRenderingContext2D): void {
    // Shockwave rings
    for (const r of this.rings) {
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Jagged electric warning bolts
    for (const b of this.bolts) {
      const alpha = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.strokeStyle = '#ffdf8e';
      ctx.shadowColor = '#ff4d4d';
      ctx.shadowBlur = 10;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      const segs = 4;
      for (let s = 1; s <= segs; s++) {
        const frac = s / segs;
        const jitter = s < segs ? (Math.random() - 0.5) * 14 : 0;
        const perp = b.angle + Math.PI * 0.5;
        const px = b.x + Math.cos(b.angle) * b.length * frac + Math.cos(perp) * jitter;
        const py = b.y + Math.sin(b.angle) * b.length * frac + Math.sin(perp) * jitter;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Spark particles
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private strokePolyline(ctx: CanvasRenderingContext2D, pts: Array<{ x: number; y: number }>): void {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.stroke();
  }

  private drawTerminalPad(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
    ctx.beginPath();
    ctx.fillStyle = '#091224';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.arc(x, y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  private drawFlowArrow(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    angle: number,
    color: string,
    size: number
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(size, 0);
    ctx.lineTo(-size * 0.75, -size * 0.68);
    ctx.lineTo(-size * 0.35, 0);
    ctx.lineTo(-size * 0.75, size * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private samplePolyline(
    pts: Array<{ x: number; y: number }>,
    t: number
  ): { x: number; y: number; angle: number } {
    let total = 0;
    const lengths: number[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      lengths.push(len);
      total += len;
    }
    if (total <= 0.001) {
      return { x: pts[0].x, y: pts[0].y, angle: 0 };
    }
    let target = t * total;
    for (let i = 0; i < lengths.length; i++) {
      if (target <= lengths[i] || i === lengths.length - 1) {
        const frac = lengths[i] > 0 ? target / lengths[i] : 0;
        const a = pts[i];
        const b = pts[i + 1];
        return {
          x: a.x + (b.x - a.x) * frac,
          y: a.y + (b.y - a.y) * frac,
          angle: Math.atan2(b.y - a.y, b.x - a.x)
        };
      }
      target -= lengths[i];
    }
    return { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y, angle: 0 };
  }
}
