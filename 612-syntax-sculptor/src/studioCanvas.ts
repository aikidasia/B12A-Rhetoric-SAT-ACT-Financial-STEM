interface Spark {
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

export class StudioBackdrop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1;
  private height = 1;
  private dpr = 1;
  private time = 0;
  private mode: 'title' | 'playing' | 'climax' | 'gameover' = 'title';
  private focusIntensity = 0;
  private sparks: Spark[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for studio canvas');
    this.ctx = ctx;
    this.resize();
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setMode(mode: 'title' | 'playing' | 'climax' | 'gameover'): void {
    this.mode = mode;
  }

  burstClimax(): void {
    const cx = this.width * 0.5;
    const cy = this.height * 0.44;
    const palette = ['#D9822B', '#E6A63E', '#C84B31', '#1B1A17'];
    for (let i = 0; i < 36; i++) {
      const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.25;
      const speed = 75 + Math.random() * 190;
      this.sparks.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 2.5 + Math.random() * 4.5,
        alpha: 1,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.65,
        color: palette[i % palette.length],
      });
    }
  }

  update(dt: number): void {
    this.time += dt;
    const targetFocus = this.mode === 'climax' ? 1 : 0;
    this.focusIntensity += (targetFocus - this.focusIntensity) * Math.min(1, dt * 6);

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.96;
      s.vy = s.vy * 0.96 + 90 * dt;
      s.alpha = 1 - s.life / s.maxLife;
    }
  }

  render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Warm archival cotton paper base
    ctx.fillStyle = '#F5EFE4';
    ctx.fillRect(0, 0, w, h);

    // Subtle warm radial studio lamp wash
    const lamp = ctx.createRadialGradient(
      w * 0.5,
      h * 0.22,
      20,
      w * 0.5,
      h * 0.45,
      Math.max(w, h) * 0.85
    );
    lamp.addColorStop(0, 'rgba(255, 250, 238, 0.75)');
    lamp.addColorStop(1, 'rgba(229, 217, 196, 0.28)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, w, h);

    // Swiss modernist baseline grid
    const gridStep = w < 520 ? 28 : 36;
    ctx.strokeStyle = 'rgba(28, 27, 25, 0.048)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = gridStep; x < w; x += gridStep) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = gridStep; y < h; y += gridStep) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Subtle registration marks in corners
    this.drawRegistrationMarks(ctx, w, h);

    // Animated kinetic emphasis wave on Title screen
    if (this.mode === 'title') {
      this.drawTitleWave(ctx, w, h);
    }

    // Climax focus zoom spotlight vignette
    if (this.focusIntensity > 0.01) {
      const vig = ctx.createRadialGradient(
        w * 0.5,
        h * 0.45,
        Math.min(w, h) * 0.14,
        w * 0.5,
        h * 0.45,
        Math.max(w, h) * 0.72
      );
      vig.addColorStop(0, `rgba(230, 166, 62, ${0.14 * this.focusIntensity})`);
      vig.addColorStop(1, `rgba(27, 26, 23, ${0.28 * this.focusIntensity})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }

    // Climax celebratory editorial sparks
    for (const s of this.sparks) {
      ctx.save();
      ctx.globalAlpha = s.alpha * 0.9;
      ctx.fillStyle = s.color;
      ctx.translate(s.x, s.y);
      ctx.rotate(s.life * 4);
      ctx.fillRect(-s.size * 0.5, -s.size * 0.5, s.size, s.size * 0.55);
      ctx.restore();
    }
  }

  private drawRegistrationMarks(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number
  ): void {
    const pad = 16;
    const arm = 8;
    ctx.strokeStyle = 'rgba(28, 27, 25, 0.16)';
    ctx.lineWidth = 1;
    const corners = [
      [pad, pad],
      [w - pad, pad],
      [pad, h - pad],
      [w - pad, h - pad],
    ];
    ctx.beginPath();
    for (const [cx, cy] of corners) {
      ctx.moveTo(cx - arm, cy);
      ctx.lineTo(cx + arm, cy);
      ctx.moveTo(cx, cy - arm);
      ctx.lineTo(cx, cy + arm);
    }
    ctx.stroke();
  }

  private drawTitleWave(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number
  ): void {
    const bars = w < 520 ? 18 : 34;
    const marginX = w * 0.08;
    const spanW = w - marginX * 2;
    const baseY = h * 0.86;
    const maxBarH = h * 0.26;
    const barW = Math.max(6, (spanW / bars) * 0.56);

    ctx.save();
    for (let i = 0; i < bars; i++) {
      const t = i / (bars - 1);
      // Periodic rising envelope gently breathing over time
      const periodic = 0.2 + 0.72 * Math.pow(t, 1.5);
      const wave =
        Math.sin(t * Math.PI * 3 - this.time * 1.15) * 0.12 +
        Math.cos(t * Math.PI * 1.5 + this.time * 0.65) * 0.08;
      const val = Math.max(0.12, Math.min(1, periodic + wave));
      const bh = val * maxBarH;
      const x = marginX + t * spanW - barW * 0.5;

      const grad = ctx.createLinearGradient(x, baseY - bh, x, baseY);
      grad.addColorStop(0, 'rgba(200, 75, 49, 0.34)');
      grad.addColorStop(0.55, 'rgba(217, 130, 43, 0.24)');
      grad.addColorStop(1, 'rgba(230, 166, 62, 0.04)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, baseY - bh, barW, bh);
    }

    // Smooth amber emphasis curve riding above bars
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const periodic = 0.2 + 0.72 * Math.pow(t, 1.5);
      const wave =
        Math.sin(t * Math.PI * 3 - this.time * 1.15) * 0.12 +
        Math.cos(t * Math.PI * 1.5 + this.time * 0.65) * 0.08;
      const val = Math.max(0.12, Math.min(1, periodic + wave));
      const x = marginX + t * spanW;
      const y = baseY - val * maxBarH - 8;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(200, 75, 49, 0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}
