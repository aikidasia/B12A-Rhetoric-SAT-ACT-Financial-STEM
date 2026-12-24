interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export class NewsroomCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement;
  private bgLoaded = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private sparks: Spark[] = [];
  private scanProgress = -1; // 0..1 when Fact-Check Bot scans
  private crashFlash = 0; // 0..1 red urgency vignette
  private lowTimePulse = 0;
  private time = 0;
  private rafId: number | null = null;
  private lastTs = 0;
  private paused = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;

    this.bgImg = new Image();
    this.bgImg.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImg.src = 'assets/bg_newsroom.png';

    this.resize();
    window.addEventListener('resize', this.handleResize);
    this.startLoop();
  }

  private handleResize = (): void => {
    this.resize();
  };

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(320, window.innerHeight);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public setLowTimeUrgency(urgency: number): void {
    this.lowTimePulse = Math.max(0, Math.min(1, urgency));
  }

  public triggerBotScan(): void {
    this.scanProgress = 0;
  }

  public triggerCrashFlash(): void {
    this.crashFlash = 1.0;
  }

  public burst(x: number, y: number, color: string, count = 18): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 70 + Math.random() * 170;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.35,
        size: 2.5 + Math.random() * 3.5,
        color,
      });
    }
    if (this.sparks.length > 140) {
      this.sparks.splice(0, this.sparks.length - 140);
    }
  }

  public step(dt: number): void {
    this.time += dt;
    if (this.scanProgress >= 0) {
      this.scanProgress += dt * 1.45;
      if (this.scanProgress > 1.05) {
        this.scanProgress = -1;
      }
    }
    if (this.crashFlash > 0) {
      this.crashFlash = Math.max(0, this.crashFlash - dt * 1.1);
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 320 * dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // 1. Newsroom desk illustration background (cover-fit)
    if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
      const iw = this.bgImg.naturalWidth;
      const ih = this.bgImg.naturalHeight;
      const scale = Math.max(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (w - dw) * 0.5;
      const dy = (h - dh) * 0.5;
      ctx.drawImage(this.bgImg, dx, dy, dw, dh);
    } else {
      ctx.fillStyle = '#131A22';
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Editorial slate vignette overlay for high contrast UI legibility
    const grad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.45,
      Math.min(w, h) * 0.12,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.78
    );
    grad.addColorStop(0, 'rgba(15, 22, 30, 0.42)');
    grad.addColorStop(1, 'rgba(10, 15, 22, 0.84)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 3. Subtle animated financial baseline grid line pulse in the upper background
    ctx.save();
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.10)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const baseY = h * 0.24;
    for (let x = 0; x <= w; x += 28) {
      const wave =
        Math.sin(x * 0.012 + this.time * 0.7) * 14 +
        Math.cos(x * 0.029 - this.time * 0.4) * 7;
      if (x === 0) ctx.moveTo(x, baseY + wave);
      else ctx.lineTo(x, baseY + wave);
    }
    ctx.stroke();
    ctx.restore();

    // 4. Fact-Check Bot sweeping emerald laser beam
    if (this.scanProgress >= 0 && this.scanProgress <= 1) {
      const scanY = this.scanProgress * h;
      const scanGrad = ctx.createLinearGradient(0, scanY - 46, 0, scanY + 12);
      scanGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
      scanGrad.addColorStop(0.75, 'rgba(16, 185, 129, 0.22)');
      scanGrad.addColorStop(1, 'rgba(52, 211, 153, 0.65)');
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 46, w, 58);

      ctx.fillStyle = 'rgba(110, 231, 183, 0.9)';
      ctx.fillRect(0, scanY, w, 2.5);
    }

    // 5. Low-time red warning border pulse or Market Crash flash
    const redIntensity = Math.max(
      this.crashFlash * 0.42,
      this.lowTimePulse * (0.14 + 0.12 * Math.sin(this.time * 7.5))
    );
    if (redIntensity > 0.01) {
      const edgeGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.3,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72
      );
      edgeGrad.addColorStop(0, 'rgba(220, 38, 38, 0)');
      edgeGrad.addColorStop(1, `rgba(220, 38, 38, ${redIntensity.toFixed(3)})`);
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(0, 0, w, h);
    }

    // 6. Ink & gold particle bursts
    for (const s of this.sparks) {
      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - s.size * 0.5, s.y - s.size * 0.5, s.size, s.size);
    }
    ctx.globalAlpha = 1;
  }

  private startLoop(): void {
    const tick = (ts: number) => {
      if (!this.lastTs) this.lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      if (!this.paused) {
        this.step(dt);
      }
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public dispose(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
  }
}
