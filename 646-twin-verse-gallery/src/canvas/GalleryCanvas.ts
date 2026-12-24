interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface ShimmerArc {
  x0: number;
  y0: number;
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  progress: number;
  duration: number;
  color: string;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export class GalleryCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private vfxCanvas: HTMLCanvasElement | null = null;
  private vfxCtx: CanvasRenderingContext2D | null = null;
  private bgImage: HTMLImageElement;
  private bgLoaded = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private elapsed = 0;
  private accentHex = '#e0a958';

  private motes: DustMote[] = [];
  private arcs: ShimmerArc[] = [];
  private sparks: SparkParticle[] = [];

  constructor(canvas: HTMLCanvasElement, vfxCanvas?: HTMLCanvasElement | null) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = context;

    if (vfxCanvas) {
      this.vfxCanvas = vfxCanvas;
      this.vfxCtx = vfxCanvas.getContext('2d');
    }

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImage.src = 'assets/backgrounds/gallery_hall.png';

    this.resize();
    this.seedMotes();
  }

  public setAccent(hex: string): void {
    this.accentHex = hex;
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(window.innerWidth, 320);
    this.height = Math.max(window.innerHeight, 240);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (this.vfxCanvas && this.vfxCtx) {
      this.vfxCanvas.width = Math.floor(this.width * this.dpr);
      this.vfxCanvas.height = Math.floor(this.height * this.dpr);
      this.vfxCanvas.style.width = `${this.width}px`;
      this.vfxCanvas.style.height = `${this.height}px`;
      this.vfxCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  private seedMotes(): void {
    this.motes = [];
    for (let i = 0; i < 36; i++) {
      this.motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 10,
        vy: -4 - Math.random() * 10,
        r: 1.2 + Math.random() * 2.2,
        alpha: 0.16 + Math.random() * 0.32,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public triggerInkShimmer(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    color = '#f4cf7a'
  ): void {
    const midX = (fromX + toX) * 0.5;
    const lift = Math.min(90, Math.abs(toX - fromX) * 0.25 + 35);
    const midY = Math.min(fromY, toY) - lift;
    this.arcs.push({
      x0: fromX,
      y0: fromY,
      cx: midX,
      cy: midY,
      x1: toX,
      y1: toY,
      progress: 0,
      duration: 0.75,
      color,
    });
    this.spawnBurst(toX, toY, 12, color);
  }

  public spawnBurst(x: number, y: number, count = 24, color = '#f6d57a'): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 35 + Math.random() * 110;
      const maxLife = 0.55 + Math.random() * 0.55;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        life: 0,
        maxLife,
        size: 1.8 + Math.random() * 3.0,
        color,
      });
    }
  }

  public step(dt: number): void {
    const clamped = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += clamped;

    for (const m of this.motes) {
      m.x += m.vx * clamped + Math.sin(this.elapsed * 0.6 + m.phase) * 4 * clamped;
      m.y += m.vy * clamped;
      if (m.y < -10) {
        m.y = this.height + 10;
        m.x = Math.random() * this.width;
      }
      if (m.x < -10) m.x = this.width + 10;
      if (m.x > this.width + 10) m.x = -10;
    }

    for (let i = this.arcs.length - 1; i >= 0; i--) {
      const arc = this.arcs[i];
      arc.progress += clamped / arc.duration;
      if (arc.progress <= 1) {
        const t = arc.progress;
        const inv = 1 - t;
        const px = inv * inv * arc.x0 + 2 * inv * t * arc.cx + t * t * arc.x1;
        const py = inv * inv * arc.y0 + 2 * inv * t * arc.cy + t * t * arc.y1;
        if (Math.random() < 0.65) {
          this.sparks.push({
            x: px + (Math.random() - 0.5) * 6,
            y: py + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 20,
            vy: -10 - Math.random() * 18,
            life: 0,
            maxLife: 0.45,
            size: 2.0,
            color: arc.color,
          });
        }
      }
      if (arc.progress >= 1.25) {
        this.arcs.splice(i, 1);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += clamped;
      s.x += s.vx * clamped;
      s.y += s.vy * clamped;
      s.vx *= 0.96;
      s.vy *= 0.96;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // 1. Rich gallery walnut & brass backdrop
    if (this.bgLoaded && this.bgImage.naturalWidth > 0) {
      const imgRatio = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
      const viewRatio = w / h;
      let drawW = w;
      let drawH = h;
      let ox = 0;
      let oy = 0;
      if (viewRatio > imgRatio) {
        drawH = w / imgRatio;
        oy = (h - drawH) * 0.5;
      } else {
        drawW = h * imgRatio;
        ox = (w - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
    } else {
      ctx.fillStyle = '#241811';
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Soft breathing gallery spotlight pools
    const pulse = 0.06 + Math.sin(this.elapsed * 0.9) * 0.02;
    const spotPositions = [
      { x: w * 0.18, y: h * 0.45, r: Math.max(w, h) * 0.35 },
      { x: w * 0.5, y: h * 0.48, r: Math.max(w, h) * 0.38 },
      { x: w * 0.82, y: h * 0.45, r: Math.max(w, h) * 0.35 },
    ];
    for (const sp of spotPositions) {
      const grad = ctx.createRadialGradient(sp.x, sp.y, 10, sp.x, sp.y, sp.r);
      grad.addColorStop(0, `rgba(255, 224, 165, ${pulse})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle thematic wing tint glow near top center
    const wingGrad = ctx.createRadialGradient(w * 0.5, 0, 20, w * 0.5, 0, h * 0.65);
    wingGrad.addColorStop(0, this.hexToRgba(this.accentHex, 0.13));
    wingGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wingGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle dark gallery vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.32, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(10, 6, 4, 0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // 3. Drifting golden gallery dust motes
    for (const m of this.motes) {
      const flicker = 0.65 + 0.35 * Math.sin(this.elapsed * 1.8 + m.phase);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(252, 226, 168, ${m.alpha * flicker})`;
      ctx.fill();
    }

    // 4. Ink Shimmer Arcs & Spark Particles (on top-layer vfxCtx when available)
    const fx = this.vfxCtx ?? ctx;
    if (this.vfxCtx) {
      this.vfxCtx.clearRect(0, 0, w, h);
    }

    for (const arc of this.arcs) {
      const fade = arc.progress <= 1 ? 1 : Math.max(0, 1 - (arc.progress - 1) / 0.25);
      const tEnd = Math.min(1, arc.progress);
      fx.save();
      fx.lineWidth = 2.8;
      fx.lineCap = 'round';
      fx.shadowBlur = 16;
      fx.shadowColor = arc.color;
      fx.strokeStyle = this.hexToRgba(arc.color, 0.88 * fade);
      fx.beginPath();
      const steps = 22;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * tEnd;
        const inv = 1 - t;
        const px = inv * inv * arc.x0 + 2 * inv * t * arc.cx + t * t * arc.x1;
        const py = inv * inv * arc.y0 + 2 * inv * t * arc.cy + t * t * arc.y1;
        if (i === 0) fx.moveTo(px, py);
        else fx.lineTo(px, py);
      }
      fx.stroke();
      fx.restore();
    }

    for (const s of this.sparks) {
      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      fx.save();
      fx.globalAlpha = alpha;
      fx.fillStyle = s.color;
      fx.shadowBlur = 10;
      fx.shadowColor = s.color;
      fx.beginPath();
      fx.arc(s.x, s.y, s.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      fx.fill();
      fx.restore();
    }
  }

  private hexToRgba(hex: string, alpha: number): string {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return `rgba(244, 207, 122, ${alpha})`;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}
