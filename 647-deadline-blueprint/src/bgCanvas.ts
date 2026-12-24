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

export class BlueprintCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private elapsed = 0;
  private particles: Particle[] = [];
  private alertIntensity = 0;
  private graceMode = false;
  private progressRatio = 1; // 1 = full time, 0 = empty
  private onResizeBound: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D context for blueprint canvas');
    this.ctx = ctx;
    this.onResizeBound = () => this.resize();
    window.addEventListener('resize', this.onResizeBound);
    this.resize();
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setMood(progressRatio: number, hasJam: boolean, graceMode: boolean): void {
    this.progressRatio = Math.max(0, Math.min(1, progressRatio));
    this.graceMode = graceMode;
    const targetAlert = graceMode ? 1 : hasJam ? 0.72 : progressRatio < 0.2 ? 0.45 : 0;
    this.alertIntensity += (targetAlert - this.alertIntensity) * 0.12;
  }

  burst(x: number, y: number, color: string, count = 18): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 55 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 3.2,
        alpha: 1,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        color,
      });
    }
    if (this.particles.length > 160) {
      this.particles.splice(0, this.particles.length - 160);
    }
  }

  update(dt: number): void {
    const safeDt = Math.min(0.1, Math.max(0, dt));
    this.elapsed += safeDt;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += safeDt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.alpha = 1 - p.life / p.maxLife;
    }
  }

  render(): void {
    const { ctx, width, height } = this;

    // Deep dark-mode slate/charcoal radial backdrop
    const bgGrad = ctx.createRadialGradient(
      width * 0.52,
      height * 0.28,
      40,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.85
    );
    bgGrad.addColorStop(0, '#121b2d');
    bgGrad.addColorStop(0.55, '#0b1120');
    bgGrad.addColorStop(1, '#060a14');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle architectural blueprint grid (minor 32px, major 128px)
    const minor = 32;
    const major = 128;
    const driftY = (this.elapsed * 6) % minor;

    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.042)';
    ctx.beginPath();
    for (let x = 0; x <= width; x += minor) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = driftY; y <= height; y += minor) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.085)';
    ctx.beginPath();
    for (let x = 0; x <= width; x += major) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = (this.elapsed * 6) % major; y <= height; y += major) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();

    // Gentle sweeping blueprint scanner wave
    const scanX = ((this.elapsed * 92) % (width + 260)) - 130;
    const scanGrad = ctx.createLinearGradient(scanX - 110, 0, scanX + 110, 0);
    scanGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    scanGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.045)');
    scanGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(scanX - 110, 0, 220, height);

    // Subtle top progress bar glow along top edge
    const barColor = this.graceMode
      ? 'rgba(244, 63, 94, 0.7)'
      : this.progressRatio < 0.25
        ? 'rgba(251, 191, 36, 0.65)'
        : 'rgba(56, 189, 248, 0.55)';
    ctx.fillStyle = barColor;
    ctx.fillRect(0, 0, width * (this.graceMode ? 1 : this.progressRatio), 2.5);

    // Crisis / Grace ambient edge vignette
    if (this.alertIntensity > 0.02) {
      const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * (this.graceMode ? 5.5 : 4.2));
      const a = this.alertIntensity * pulse * 0.22;
      const edgeGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.35,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.72
      );
      edgeGrad.addColorStop(0, 'rgba(244, 63, 94, 0)');
      edgeGrad.addColorStop(1, `rgba(244, 63, 94, ${a.toFixed(3)})`);
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(0, 0, width, height);
    }

    // Crisp floating blueprint particles
    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  dispose(): void {
    window.removeEventListener('resize', this.onResizeBound);
  }
}
