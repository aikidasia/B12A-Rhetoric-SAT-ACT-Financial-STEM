interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

interface GoldSparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

export class DeskAmbientRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement;
  private bgReady = false;
  private motes: DustMote[] = [];
  private sparkles: GoldSparkle[] = [];
  private time = 0;
  private coffeeSlowActive = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D context for desk ambient canvas');
    this.ctx = ctx;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/backgrounds/studio_desk.png';

    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 2.2,
        vx: 0.004 + Math.random() * 0.008,
        vy: -0.002 - Math.random() * 0.005,
        alpha: 0.16 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.resize();
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, window.innerWidth);
    const h = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
  }

  setCoffeeSlow(active: boolean): void {
    this.coffeeSlowActive = active;
  }

  burstGoldSparkles(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w * 0.42;
    const cy = h * 0.48;
    for (let i = 0; i < 26; i++) {
      const angle = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.25;
      const speed = 75 + Math.random() * 145;
      this.sparkles.push({
        x: cx + (Math.random() - 0.5) * 80,
        y: cy + (Math.random() - 0.5) * 50,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.45,
        size: 2.5 + Math.random() * 3.5,
      });
    }
  }

  update(dt: number): void {
    const speedScale = this.coffeeSlowActive ? 0.38 : 1.0;
    this.time += dt * speedScale;

    for (const m of this.motes) {
      m.x += m.vx * dt * speedScale;
      m.y += m.vy * dt * speedScale;
      if (m.x > 1.05) m.x = -0.05;
      if (m.y < -0.05) m.y = 1.05;
    }

    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 120 * dt;
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
      }
    }
  }

  render(): void {
    const ctx = this.ctx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.canvas.width / dpr;
    const h = this.canvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Fallback warm walnut fill
    ctx.fillStyle = '#4b3321';
    ctx.fillRect(0, 0, w, h);

    // Cover-fit hand-painted wooden studio desk
    if (this.bgReady && this.bgImage.naturalWidth > 0) {
      const imgRatio = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
      const viewRatio = w / h;
      let drawW = w;
      let drawH = h;
      let ox = 0;
      let oy = 0;
      if (viewRatio > imgRatio) {
        drawW = w;
        drawH = w / imgRatio;
        oy = (h - drawH) * 0.5;
      } else {
        drawH = h;
        drawW = h * imgRatio;
        ox = (w - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
    }

    // Warm sunlit vignette + coffee slow-time amber glow
    const vignette = ctx.createRadialGradient(
      w * 0.35,
      h * 0.25,
      w * 0.1,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.78
    );
    if (this.coffeeSlowActive) {
      vignette.addColorStop(0, 'rgba(255, 214, 130, 0.16)');
      vignette.addColorStop(1, 'rgba(34, 20, 10, 0.42)');
    } else {
      vignette.addColorStop(0, 'rgba(255, 232, 185, 0.08)');
      vignette.addColorStop(1, 'rgba(30, 18, 10, 0.34)');
    }
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    // Floating sunlit dust motes
    for (const m of this.motes) {
      const shimmer = 0.5 + 0.5 * Math.sin(this.time * 2.1 + m.phase);
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 228, 168, ${(m.alpha * shimmer).toFixed(3)})`;
      ctx.fill();
    }

    // Celebratory golden ink sparkles
    for (const s of this.sparkles) {
      const progress = s.life / s.maxLife;
      const alpha = Math.max(0, 1 - progress);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#f8c957';
      ctx.shadowColor = 'rgba(248, 201, 87, 0.9)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (1 - progress * 0.4), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }
}
