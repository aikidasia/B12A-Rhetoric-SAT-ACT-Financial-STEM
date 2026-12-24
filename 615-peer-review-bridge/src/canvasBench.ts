import type { LinkAnchorPair } from './types';

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export class CanvasBench {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private overlayCanvas: HTMLCanvasElement | null;
  private overlayCtx: CanvasRenderingContext2D | null;
  private bgImg: HTMLImageElement;
  private bgLoaded = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;
  private motes: DustMote[] = [];
  private sparks: SparkParticle[] = [];
  private links: LinkAnchorPair[] = [];
  private rebuttalIntensity = 0;
  private onResizeBound: () => void;

  constructor(canvas: HTMLCanvasElement, overlayCanvas?: HTMLCanvasElement | null) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.overlayCanvas = overlayCanvas ?? null;
    this.overlayCtx = this.overlayCanvas ? this.overlayCanvas.getContext('2d') : null;

    this.bgImg = new Image();
    this.bgImg.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImg.src = 'assets/backgrounds/desk_bench.png';

    for (let i = 0; i < 34; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.008,
        alpha: 0.12 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.onResizeBound = () => this.resize();
    window.addEventListener('resize', this.onResizeBound);
    this.resize();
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
    if (this.overlayCanvas && this.overlayCtx) {
      this.overlayCanvas.width = Math.floor(this.width * this.dpr);
      this.overlayCanvas.height = Math.floor(this.height * this.dpr);
      this.overlayCanvas.style.width = `${this.width}px`;
      this.overlayCanvas.style.height = `${this.height}px`;
      this.overlayCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  public setLinks(links: LinkAnchorPair[]): void {
    this.links = links;
  }

  public setRebuttalIntensity(intensity: number): void {
    this.rebuttalIntensity = Math.max(0, Math.min(1, intensity));
  }

  public spawnBurst(x: number, y: number, color = '#d9a441', count = 18): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 45 + Math.random() * 140;
      const maxLife = 0.45 + Math.random() * 0.45;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.2 + Math.random() * 3.5,
        color,
        life: maxLife,
        maxLife,
      });
    }
  }

  public step(dt: number): void {
    const safeDt = Math.min(dt, 0.1);
    this.time += safeDt;

    for (const m of this.motes) {
      m.x += m.vx * safeDt;
      m.y += m.vy * safeDt;
      if (m.y < -0.05) {
        m.y = 1.05;
        m.x = Math.random();
      }
      if (m.x < -0.05) m.x = 1.05;
      if (m.x > 1.05) m.x = -0.05;
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= safeDt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * safeDt;
      s.y += s.vy * safeDt;
      s.vx *= 0.94;
      s.vy = s.vy * 0.94 + 35 * safeDt;
    }
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // 1. Background desk blotter
    if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
      const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
      const viewAspect = w / h;
      let drawW = w;
      let drawH = h;
      let offsetX = 0;
      let offsetY = 0;
      if (viewAspect > imgAspect) {
        drawH = w / imgAspect;
        offsetY = (h - drawH) * 0.5;
      } else {
        drawW = h * imgAspect;
        offsetX = (w - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImg, offsetX, offsetY, drawW, drawH);
    } else {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.35, 60, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      grad.addColorStop(0, '#2a4a37');
      grad.addColorStop(1, '#14261c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Warm study lamp glow
    const lampGrad = ctx.createRadialGradient(w * 0.5, h * 0.14, 20, w * 0.5, h * 0.42, Math.max(w, h) * 0.65);
    lampGrad.addColorStop(0, 'rgba(255, 228, 168, 0.13)');
    lampGrad.addColorStop(0.5, 'rgba(255, 214, 140, 0.04)');
    lampGrad.addColorStop(1, 'rgba(8, 14, 11, 0.34)');
    ctx.fillStyle = lampGrad;
    ctx.fillRect(0, 0, w, h);

    // 3. Floating dust motes
    for (const m of this.motes) {
      const twinkle = 0.6 + 0.4 * Math.sin(this.time * 1.8 + m.phase);
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 232, 180, ${(m.alpha * twinkle).toFixed(3)})`;
      ctx.fill();
    }

    // 4-6. Foreground overlay: split-column highlight link arcs, rebuttal pulse, and sparks
    const fxCtx = this.overlayCtx ?? ctx;
    if (this.overlayCtx) {
      this.overlayCtx.clearRect(0, 0, w, h);
    }

    for (const link of this.links) {
      if (!link.fromEl.isConnected || !link.toEl.isConnected) continue;
      const r1 = link.fromEl.getBoundingClientRect();
      const r2 = link.toEl.getBoundingClientRect();
      if (r1.width === 0 || r2.width === 0) continue;

      const x1 = r1.left + (r1.left > r2.left ? 4 : r1.width - 4);
      const y1 = r1.top + r1.height * 0.5;
      const x2 = r2.left + (r2.left > r1.left ? 4 : r2.width - 4);
      const y2 = r2.top + r2.height * 0.5;
      const midX = (x1 + x2) * 0.5;
      const curveLift = Math.min(54, Math.abs(x2 - x1) * 0.16);
      const cy1 = y1 - curveLift;
      const cy2 = y2 - curveLift;

      fxCtx.save();
      // Soft halo
      fxCtx.beginPath();
      fxCtx.moveTo(x1, y1);
      fxCtx.bezierCurveTo(midX, cy1, midX, cy2, x2, y2);
      fxCtx.strokeStyle = link.color;
      fxCtx.globalAlpha = 0.22 * link.strength;
      fxCtx.lineWidth = 7;
      fxCtx.stroke();

      // Core ink-and-brass line
      fxCtx.beginPath();
      fxCtx.moveTo(x1, y1);
      fxCtx.bezierCurveTo(midX, cy1, midX, cy2, x2, y2);
      fxCtx.strokeStyle = link.color;
      fxCtx.globalAlpha = 0.85 * link.strength;
      fxCtx.lineWidth = 2.4;
      if (link.dashed) {
        fxCtx.setLineDash([7, 6]);
        fxCtx.lineDashOffset = -this.time * 28;
      }
      fxCtx.stroke();

      // Animated pulse bead travelling along Bezier
      const t = (this.time * 0.55) % 1;
      const inv = 1 - t;
      const px =
        inv * inv * inv * x1 +
        3 * inv * inv * t * midX +
        3 * inv * t * t * midX +
        t * t * t * x2;
      const py =
        inv * inv * inv * y1 +
        3 * inv * inv * t * cy1 +
        3 * inv * t * t * cy2 +
        t * t * t * y2;

      fxCtx.setLineDash([]);
      fxCtx.beginPath();
      fxCtx.arc(px, py, 4, 0, Math.PI * 2);
      fxCtx.fillStyle = '#fff5d6';
      fxCtx.globalAlpha = 0.95;
      fxCtx.fill();
      fxCtx.strokeStyle = link.color;
      fxCtx.lineWidth = 1.6;
      fxCtx.stroke();

      // Endpoint nodes
      fxCtx.beginPath();
      fxCtx.arc(x1, y1, 3.8, 0, Math.PI * 2);
      fxCtx.arc(x2, y2, 3.8, 0, Math.PI * 2);
      fxCtx.fillStyle = link.color;
      fxCtx.fill();
      fxCtx.restore();
    }

    // 5. Rebuttal urgency vignette
    if (this.rebuttalIntensity > 0.01) {
      const pulse = 0.55 + 0.45 * Math.sin(this.time * 7);
      const alpha = this.rebuttalIntensity * (0.14 + 0.1 * pulse);
      const vig = fxCtx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.3, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      vig.addColorStop(0, 'rgba(139, 38, 53, 0)');
      vig.addColorStop(1, `rgba(165, 34, 52, ${alpha.toFixed(3)})`);
      fxCtx.fillStyle = vig;
      fxCtx.fillRect(0, 0, w, h);
    }

    // 6. Spark particles
    for (const s of this.sparks) {
      const ratio = Math.max(0, s.life / s.maxLife);
      fxCtx.save();
      fxCtx.globalAlpha = ratio;
      fxCtx.fillStyle = s.color;
      fxCtx.beginPath();
      fxCtx.arc(s.x, s.y, s.size * ratio, 0, Math.PI * 2);
      fxCtx.fill();
      fxCtx.restore();
    }
  }

  public dispose(): void {
    window.removeEventListener('resize', this.onResizeBound);
  }
}
