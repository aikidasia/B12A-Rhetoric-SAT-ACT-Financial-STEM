interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  vr: number;
}

export class DeskBackdrop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement;
  private bgReady = false;
  private particles: Particle[] = [];
  private width = 1280;
  private height = 720;
  private elapsed = 0;
  private alertFlash = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = context;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/backgrounds/desk_workspace.png';

    this.resize();
    window.addEventListener('resize', this.handleResize);
  }

  private handleResize = (): void => {
    this.resize();
  };

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public spawnBurst(x: number, y: number, palette: string[], count = 18): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 75 + Math.random() * 190;
      const maxLife = 0.55 + Math.random() * 0.45;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 4 + Math.random() * 5,
        color: palette[i % palette.length],
        alpha: 1,
        life: 0,
        maxLife,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 9,
      });
    }
  }

  public triggerAlertFlash(): void {
    this.alertFlash = 0.85;
  }

  public step(dt: number): void {
    this.elapsed += dt;
    if (this.alertFlash > 0) {
      this.alertFlash = Math.max(0, this.alertFlash - dt * 1.4);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 290 * dt;
      p.rotation += p.vr * dt;
      p.alpha = 1 - p.life / p.maxLife;
    }
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    if (this.bgReady && this.bgImage.naturalWidth > 0) {
      const imgW = this.bgImage.naturalWidth;
      const imgH = this.bgImage.naturalHeight;
      const scale = Math.max(w / imgW, h / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      const dx = (w - drawW) * 0.5;
      const dy = (h - drawH) * 0.5;
      ctx.drawImage(this.bgImage, dx, dy, drawW, drawH);
    } else {
      ctx.fillStyle = '#cbd8e4';
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle animated drafting-grid shimmer pulse
    const shimmerAlpha = 0.045 + Math.sin(this.elapsed * 1.3) * 0.02;
    ctx.strokeStyle = `rgba(37, 99, 235, ${shimmerAlpha.toFixed(3)})`;
    ctx.lineWidth = 1;
    const gridStep = 48;
    const offset = (this.elapsed * 6) % gridStep;
    ctx.beginPath();
    for (let x = offset; x < w; x += gridStep) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = offset; y < h; y += gridStep) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Executive alert edge vignette pulse
    if (this.alertFlash > 0) {
      const grad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.3,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.65
      );
      grad.addColorStop(0, 'rgba(245, 158, 11, 0)');
      grad.addColorStop(1, `rgba(245, 158, 11, ${(this.alertFlash * 0.32).toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Render celebration & snap particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7);
      ctx.restore();
    }
  }

  public dispose(): void {
    window.removeEventListener('resize', this.handleResize);
  }
}
