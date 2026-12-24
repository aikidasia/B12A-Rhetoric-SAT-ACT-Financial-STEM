import type { LogicDirection } from './types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface SonarRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

interface FloatingLabel {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface AmbientNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

export interface ArrowEndpoints {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color: string;
  progress: number; // 0..1 draw-in
}

export class LabCanvasFx {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private elapsed = 0;

  private ambientNodes: AmbientNode[] = [];
  private particles: Particle[] = [];
  private rings: SonarRing[] = [];
  private labels: FloatingLabel[] = [];

  private arrow: ArrowEndpoints | null = null;
  private urgencyLevel = 0; // 0..1 for low-time border glow

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.resize();
    this.seedAmbientNodes();
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private seedAmbientNodes(): void {
    this.ambientNodes = [];
    const count = 26;
    for (let i = 0; i < count; i++) {
      this.ambientNodes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.5) * 14,
        radius: 1.2 + Math.random() * 1.8,
        alpha: 0.14 + Math.random() * 0.24,
      });
    }
  }

  public setUrgency(level: number): void {
    this.urgencyLevel = Math.max(0, Math.min(1, level));
  }

  public setLogicArrow(
    fromEl: HTMLElement | null,
    toEl: HTMLElement | null,
    direction?: LogicDirection | null,
    animate = false,
  ): void {
    if (!fromEl || !toEl) {
      this.arrow = null;
      return;
    }
    const r1 = fromEl.getBoundingClientRect();
    const r2 = toEl.getBoundingClientRect();
    if (r1.width === 0 || r2.width === 0) return;

    const color =
      direction === 'positive'
        ? '#10B981'
        : direction === 'negative'
          ? '#F59E0B'
          : direction === 'neutral'
            ? '#38BDF8'
            : '#22D3EE';

    const prevProgress = this.arrow && !animate ? this.arrow.progress : 0;
    this.arrow = {
      fromX: r1.left + r1.width * 0.5,
      fromY: r1.top + 2,
      toX: r2.left + r2.width * 0.5,
      toY: r2.top + 2,
      color,
      progress: animate ? 0 : Math.max(prevProgress, 1),
    };
  }

  public clearLogicArrow(): void {
    this.arrow = null;
  }

  public spawnMagnifierPulse(x: number, y: number, color = '#22D3EE'): void {
    for (let i = 0; i < 3; i++) {
      this.rings.push({
        x,
        y,
        radius: 8 + i * 6,
        maxRadius: 68 + i * 22,
        life: 0,
        maxLife: 0.75 + i * 0.16,
        color,
      });
    }
  }

  public spawnScoreBurst(x: number, y: number, labelText?: string, color = '#10B981'): void {
    this.rings.push({
      x,
      y,
      radius: 10,
      maxRadius: 110,
      life: 0,
      maxLife: 0.65,
      color,
    });

    const palette = [color, '#34D399', '#22D3EE', '#A7F3D0'];
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.25;
      const speed = 70 + Math.random() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.4,
        size: 2.2 + Math.random() * 3.2,
        color: palette[i % palette.length],
      });
    }

    if (labelText) {
      this.labels.push({
        x,
        y: y - 10,
        vy: -52,
        text: labelText,
        color,
        life: 0,
        maxLife: 1.15,
      });
    }
  }

  public spawnStrikeSparks(x: number, y: number): void {
    for (let i = 0; i < 12; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 45 + Math.random() * 110;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.2,
        size: 1.8 + Math.random() * 2.0,
        color: i % 2 === 0 ? '#F59E0B' : '#94A3B8',
      });
    }
  }

  public update(dt: number): void {
    const clamped = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += clamped;

    for (const node of this.ambientNodes) {
      node.x += node.vx * clamped;
      node.y += node.vy * clamped;
      if (node.x < -10) node.x = this.width + 10;
      if (node.x > this.width + 10) node.x = -10;
      if (node.y < -10) node.y = this.height + 10;
      if (node.y > this.height + 10) node.y = -10;
    }

    if (this.arrow && this.arrow.progress < 1) {
      this.arrow.progress = Math.min(1, this.arrow.progress + clamped * 2.8);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clamped;
      p.x += p.vx * clamped;
      p.y += p.vy * clamped;
      p.vx *= 0.96;
      p.vy = p.vy * 0.96 + 90 * clamped;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life += clamped;
      if (r.life >= r.maxLife) {
        this.rings.splice(i, 1);
      }
    }

    for (let i = this.labels.length - 1; i >= 0; i--) {
      const l = this.labels[i];
      l.life += clamped;
      l.y += l.vy * clamped;
      if (l.life >= l.maxLife) {
        this.labels.splice(i, 1);
      }
    }
  }

  public renderBackground(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Deep slate/navy radial gradient
    const bg = ctx.createRadialGradient(
      this.width * 0.35,
      this.height * 0.25,
      40,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.85,
    );
    bg.addColorStop(0, '#111A2E');
    bg.addColorStop(0.55, '#0B101B');
    bg.addColorStop(1, '#070B13');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle engineering grid
    const gridStep = 44;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = (this.elapsed * 4) % gridStep; x < this.width; x += gridStep) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = (this.elapsed * 2) % gridStep; y < this.height; y += gridStep) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();

    // Floating telemetry nodes & soft proximity links
    for (let i = 0; i < this.ambientNodes.length; i++) {
      const a = this.ambientNodes[i];
      ctx.fillStyle = `rgba(34, 211, 238, ${a.alpha})`;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < this.ambientNodes.length; j++) {
        const b = this.ambientNodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 19000) {
          const alpha = (1 - distSq / 19000) * 0.08;
          ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Low-time urgency edge vignette
    if (this.urgencyLevel > 0) {
      const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 9);
      const edgeAlpha = this.urgencyLevel * 0.24 * pulse;
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.5,
        Math.min(this.width, this.height) * 0.34,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.65,
      );
      grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
      grad.addColorStop(1, `rgba(239, 68, 68, ${edgeAlpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  public renderOverlay(overlayCtx: CanvasRenderingContext2D): void {
    overlayCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    overlayCtx.clearRect(0, 0, this.width, this.height);

    // 1. Glowing logic-arrow connector from locked clue to blank
    if (this.arrow) {
      this.drawLogicArrow(overlayCtx, this.arrow);
    }

    // 2. Sonar magnifier rings
    for (const r of this.rings) {
      const t = r.life / r.maxLife;
      const radius = r.radius + (r.maxRadius - r.radius) * (1 - Math.pow(1 - t, 2));
      const alpha = (1 - t) * 0.85;
      overlayCtx.save();
      overlayCtx.strokeStyle = r.color;
      overlayCtx.globalAlpha = alpha;
      overlayCtx.lineWidth = 2.5 * (1 - t * 0.5);
      overlayCtx.shadowColor = r.color;
      overlayCtx.shadowBlur = 12;
      overlayCtx.beginPath();
      overlayCtx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      overlayCtx.stroke();
      overlayCtx.restore();
    }

    // 3. Score burst & strike particles
    for (const p of this.particles) {
      const t = p.life / p.maxLife;
      overlayCtx.save();
      overlayCtx.globalAlpha = 1 - t;
      overlayCtx.fillStyle = p.color;
      overlayCtx.shadowColor = p.color;
      overlayCtx.shadowBlur = 8;
      overlayCtx.beginPath();
      overlayCtx.arc(p.x, p.y, p.size * (1 - t * 0.4), 0, Math.PI * 2);
      overlayCtx.fill();
      overlayCtx.restore();
    }

    // 4. Floating score burst labels
    for (const l of this.labels) {
      const t = l.life / l.maxLife;
      overlayCtx.save();
      overlayCtx.globalAlpha = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
      overlayCtx.font = '700 18px "SpaceMono", monospace';
      overlayCtx.textAlign = 'center';
      overlayCtx.fillStyle = l.color;
      overlayCtx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      overlayCtx.shadowBlur = 6;
      overlayCtx.fillText(l.text, l.x, l.y);
      overlayCtx.restore();
    }
  }

  private drawLogicArrow(ctx: CanvasRenderingContext2D, arrow: ArrowEndpoints): void {
    const { fromX, fromY, toX, toY, color, progress } = arrow;
    const dx = toX - fromX;
    const dy = toY - fromY;
    const dist = Math.hypot(dx, dy);
    if (dist < 10) return;

    // Gentle upward arc so the connector sweeps cleanly over the passage lines
    const midX = (fromX + toX) * 0.5;
    const lift = Math.min(72, Math.max(28, dist * 0.22));
    const ctrlX = midX;
    const ctrlY = Math.min(fromY, toY) - lift;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.lineCap = 'round';

    // Sample quadratic curve up to progress
    const steps = 32;
    const maxStep = Math.max(1, Math.floor(steps * progress));

    // Outer glow stroke
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    for (let i = 0; i <= maxStep; i++) {
      const t = i / steps;
      const omt = 1 - t;
      const x = omt * omt * fromX + 2 * omt * t * ctrlX + t * t * toX;
      const y = omt * omt * fromY + 2 * omt * t * ctrlY + t * t * toY;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Anchor node at clue
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(fromX, fromY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Traveling pulse bead along the curve
    if (progress >= 0.95) {
      const pulseT = (this.elapsed * 0.85) % 1;
      const omt = 1 - pulseT;
      const px = omt * omt * fromX + 2 * omt * pulseT * ctrlX + pulseT * pulseT * toX;
      const py = omt * omt * fromY + 2 * omt * pulseT * ctrlY + pulseT * pulseT * toY;
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(px, py, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Arrowhead at tip
    const endT = maxStep / steps;
    const endOmt = 1 - endT;
    const tipX = endOmt * endOmt * fromX + 2 * endOmt * endT * ctrlX + endT * endT * toX;
    const tipY = endOmt * endOmt * fromY + 2 * endOmt * endT * ctrlY + endT * endT * toY;
    const tanX = 2 * endOmt * (ctrlX - fromX) + 2 * endT * (toX - ctrlX);
    const tanY = 2 * endOmt * (ctrlY - fromY) + 2 * endT * (toY - ctrlY);
    const angle = Math.atan2(tanY, tanX);

    const headLen = 11;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX - headLen * Math.cos(angle - 0.45), tipY - headLen * Math.sin(angle - 0.45));
    ctx.lineTo(tipX - headLen * Math.cos(angle + 0.45), tipY - headLen * Math.sin(angle + 0.45));
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
