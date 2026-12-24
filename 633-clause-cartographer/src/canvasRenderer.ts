import type { GamePhase, GameScreen } from './types';

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface TrussLink {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  dashed?: boolean;
  active?: boolean;
}

interface StampState {
  active: boolean;
  label: string;
  sublabel: string;
  elapsed: number;
  x: number;
  y: number;
  angle: number;
}

export class DraftingCanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;

  private screen: GameScreen = 'title';
  private phase: GamePhase = 'strip';
  private trussLinks: TrussLink[] = [];
  private shockwaves: Shockwave[] = [];
  private particles: Particle[] = [];
  private shakeTime = 0;
  private shakeMagnitude = 0;

  private stamp: StampState = {
    active: false,
    label: 'DECODED',
    sublabel: 'VERIFIED // ARCHIVE',
    elapsed: 0,
    x: 0,
    y: 0,
    angle: -0.14,
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for drafting canvas.');
    }
    this.ctx = ctx;
    this.resize();
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth || 1280;
    this.height = window.innerHeight || 720;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public setMode(screen: GameScreen, phase: GamePhase): void {
    this.screen = screen;
    this.phase = phase;
    if (phase !== 'verified') {
      this.stamp.active = false;
    }
  }

  public setTrussLinks(links: TrussLink[]): void {
    this.trussLinks = links;
  }

  public spawnSnapFlash(x: number, y: number, color = '#10b981'): void {
    this.shockwaves.push({
      x,
      y,
      radius: 12,
      maxRadius: 95,
      alpha: 0.9,
      color,
    });
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.3;
      const spd = 70 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.5 + Math.random() * 3,
        alpha: 1,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25,
        color,
      });
    }
  }

  public triggerStamp(label: string, sublabel: string): void {
    this.stamp = {
      active: true,
      label,
      sublabel,
      elapsed: 0,
      x: this.width * 0.78,
      y: this.height * 0.46,
      angle: -0.15,
    };
    this.shakeTime = 0.22;
    this.shakeMagnitude = 6;
    this.spawnSnapFlash(this.stamp.x, this.stamp.y, '#34d399');
    for (let i = 0; i < 24; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 210;
      this.particles.push({
        x: this.stamp.x,
        y: this.stamp.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2 + Math.random() * 3.5,
        alpha: 0.95,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        color: i % 3 === 0 ? '#fbbf24' : '#34d399',
      });
    }
  }

  public update(dt: number): void {
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.time += safeDt;

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - safeDt);
    }

    if (this.stamp.active) {
      this.stamp.elapsed += safeDt;
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, safeDt * 9);
      sw.alpha -= safeDt * 1.9;
      if (sw.alpha <= 0.02) {
        this.shockwaves.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.alpha = Math.max(0, 1 - p.life / p.maxLife);
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();

    // Screen micro-shake on stamp slam
    if (this.shakeTime > 0) {
      const intensity = (this.shakeTime / 0.22) * this.shakeMagnitude;
      const ox = (Math.random() - 0.5) * intensity * 2;
      const oy = (Math.random() - 0.5) * intensity * 2;
      ctx.translate(ox, oy);
    }

    // 1. Deep Prussian Blueprint Paper Base + Radial Drafting Lamp Glow
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.36, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
    bgGrad.addColorStop(0, '#132238');
    bgGrad.addColorStop(0.55, '#0d1727');
    bgGrad.addColorStop(1, '#070d17');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Crisp Architectural Blueprint Grid
    this.drawBlueprintGrid(ctx, w, h);

    // 3. Drafting Compass Arcs & X-Ray Scanline
    this.drawDraftingDecor(ctx, w, h);

    // 4. Title-Screen Live Animated Syntax Truss Background
    if (this.screen === 'title' || this.screen === 'gameover') {
      this.drawAmbientTitleTruss(ctx, w, h);
    }

    // 5. Active Gameplay Geometric Truss Connectors
    if (this.screen === 'playing' && this.trussLinks.length > 0) {
      this.drawActiveTrussLinks(ctx);
    }

    // 6. Shockwaves & Ink Particles
    for (const sw of this.shockwaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.alpha);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawBlueprintGrid(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const minor = 32;
    const major = 128;

    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.055)';
    ctx.beginPath();
    for (let x = 0; x <= w; x += minor) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 0; y <= h; y += minor) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.13)';
    ctx.beginPath();
    for (let x = 0; x <= w; x += major) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 0; y <= h; y += major) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Subtle coordinate ticks along top/left margins
    ctx.fillStyle = 'rgba(148, 197, 255, 0.22)';
    ctx.font = '10px "Space Mono", monospace';
    const cols = Math.ceil(w / major);
    for (let c = 1; c < cols; c++) {
      ctx.fillText(`X${c}`, c * major + 4, h - 8);
    }
    const rows = Math.ceil(h / major);
    for (let r = 1; r < rows; r++) {
      ctx.fillText(`Y${r}`, 6, r * major - 4);
    }
  }

  private drawDraftingDecor(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // Rotating subtle drafting compass rings in corners
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.09)';
    ctx.lineWidth = 1;
    const cx = w * 0.88;
    const cy = h * 0.16;
    const r = Math.min(w, h) * 0.22;
    ctx.beginPath();
    ctx.arc(cx, cy, r, this.time * 0.06, this.time * 0.06 + Math.PI * 1.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.setLineDash([4, 6]);
    ctx.arc(cx, cy, r * 0.72, -this.time * 0.09, -this.time * 0.09 + Math.PI * 1.6);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Subtle X-ray horizontal sweep beam
    const sweepY = ((this.time * 42) % (h + 160)) - 80;
    const grad = ctx.createLinearGradient(0, sweepY - 36, 0, sweepY + 36);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    grad.addColorStop(0.5, this.phase === 'repair' ? 'rgba(251, 113, 133, 0.06)' : 'rgba(56, 189, 248, 0.065)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, sweepY - 36, w, 72);
  }

  private drawAmbientTitleTruss(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const nodes = [
      { x: w * 0.12, y: h * 0.28, color: '#f59e0b', label: 'PARTICIPIAL' },
      { x: w * 0.16, y: h * 0.72, color: '#a78bfa', label: 'ABSOLUTE' },
      { x: w * 0.5, y: h * 0.16, color: '#10b981', label: 'CORE SPINE' },
      { x: w * 0.86, y: h * 0.3, color: '#fb7185', label: 'APPOSITIVE' },
      { x: w * 0.84, y: h * 0.74, color: '#38bdf8', label: 'SUBORDINATE' },
    ];

    const animated = nodes.map((n, i) => ({
      ...n,
      x: n.x + Math.sin(this.time * 0.7 + i * 1.4) * 14,
      y: n.y + Math.cos(this.time * 0.6 + i * 1.1) * 10,
    }));

    ctx.save();
    // Truss triangulation struts
    const pairs = [
      [0, 2],
      [1, 2],
      [2, 3],
      [2, 4],
      [0, 1],
      [3, 4],
    ];
    for (const [aIdx, bIdx] of pairs) {
      const a = animated[aIdx];
      const b = animated[bIdx];
      ctx.strokeStyle = 'rgba(148, 197, 255, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Traveling pulse bead along strut
      const t = (this.time * 0.28 + aIdx * 0.21) % 1;
      const bx = a.x + (b.x - a.x) * t;
      const by = a.y + (b.y - a.y) * t;
      ctx.fillStyle = b.color;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(bx, by, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Node joints
    for (const n of animated) {
      ctx.fillStyle = 'rgba(12, 21, 36, 0.9)';
      ctx.strokeStyle = n.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = n.color;
      ctx.globalAlpha = 0.7;
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillText(n.label, n.x + 12, n.y + 4);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  private drawActiveTrussLinks(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (let i = 0; i < this.trussLinks.length; i++) {
      const link = this.trussLinks[i];
      const midY = (link.y1 + link.y2) * 0.5;

      ctx.strokeStyle = link.color;
      ctx.lineWidth = link.active ? 2.2 : 1.4;
      ctx.globalAlpha = link.active ? 0.85 : 0.42;

      if (link.dashed) {
        ctx.setLineDash([6, 5]);
        ctx.lineDashOffset = -this.time * 28;
      } else {
        ctx.setLineDash([]);
      }

      ctx.beginPath();
      ctx.moveTo(link.x1, link.y1);
      ctx.bezierCurveTo(link.x1, midY, link.x2, midY, link.x2, link.y2);
      ctx.stroke();

      // Riveted joint dots at ends
      ctx.setLineDash([]);
      ctx.fillStyle = link.color;
      ctx.beginPath();
      ctx.arc(link.x1, link.y1, 3.5, 0, Math.PI * 2);
      ctx.arc(link.x2, link.y2, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawGlowingStamp(ctx: CanvasRenderingContext2D): void {
    const t = this.stamp.elapsed;
    // Spring slam curve: drops from scale 2.2 -> 1.0 in 0.16s
    const slam = Math.min(1, t / 0.16);
    const eased = 1 - Math.pow(1 - slam, 3);
    const scale = 2.1 - 1.1 * eased;
    const alpha = Math.min(1, t / 0.08);

    ctx.save();
    ctx.translate(this.stamp.x, this.stamp.y);
    ctx.rotate(this.stamp.angle);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha * 0.94;

    // Outer luminous glow
    ctx.shadowColor = 'rgba(16, 185, 129, 0.75)';
    ctx.shadowBlur = 22;

    const w = 220;
    const h = 84;
    ctx.fillStyle = 'rgba(6, 44, 34, 0.84)';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 4;
    this.roundRect(ctx, -w / 2, -h / 2, w, h, 10);
    ctx.fill();
    ctx.stroke();

    // Inner blueprint border
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.7)';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, -w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 6);
    ctx.stroke();

    // Main stamp title
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '700 30px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.stamp.label, 0, -8);

    // Sublabel
    ctx.fillStyle = '#a7f3d0';
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.fillText(this.stamp.sublabel, 0, 20);

    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
