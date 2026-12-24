interface Wave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface ShredStrip {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  color: string;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export class TerminalCanvasFx {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement;
  private bgReady = false;
  private width = 1280;
  private height = 720;
  private elapsed = 0;
  private waves: Wave[] = [];
  private strips: ShredStrip[] = [];
  private motes: DustMote[] = [];
  private lockdownFlash = 0;
  private verifyFlash = 0;
  private lowTimeIntensity = 0; // 0..1

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context');
    }
    this.ctx = ctx;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/bg_desk.png';

    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.008,
        size: 1 + Math.random() * 1.8,
        alpha: 0.12 + Math.random() * 0.2,
      });
    }
    this.resize();
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth || 1280;
    this.height = window.innerHeight || 720;
    this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setLowTimeIntensity(value: number): void {
    this.lowTimeIntensity = Math.max(0, Math.min(1, value));
  }

  spawnPinPulse(x: number, y: number): void {
    this.waves.push({
      x,
      y,
      radius: 10,
      maxRadius: 190,
      alpha: 0.75,
      color: '34, 211, 238',
    });
  }

  spawnVerifyWave(x: number, y: number): void {
    this.verifyFlash = 0.65;
    for (let i = 0; i < 3; i++) {
      this.waves.push({
        x,
        y,
        radius: 12 + i * 24,
        maxRadius: Math.max(this.width, this.height) * 0.72,
        alpha: 0.85 - i * 0.18,
        color: '16, 185, 129',
      });
    }
  }

  spawnLockdownFlash(): void {
    this.lockdownFlash = 0.9;
  }

  spawnShredStrips(rect: DOMRect): void {
    const count = 16;
    const stripW = Math.max(6, rect.width / count);
    const colors = ['#f6f1e6', '#e8e0cf', '#dfd5c0'];
    for (let i = 0; i < count; i++) {
      const sx = rect.left + i * stripW + stripW * 0.5;
      const sy = rect.top + rect.height * 0.45 + (Math.random() - 0.5) * 20;
      this.strips.push({
        x: sx,
        y: sy,
        vx: (Math.random() - 0.5) * 90,
        vy: 85 + Math.random() * 140,
        w: Math.max(5, stripW * 0.72),
        h: 22 + Math.random() * 24,
        rot: (Math.random() - 0.5) * 0.5,
        vrot: (Math.random() - 0.5) * 4.2,
        life: 0,
        maxLife: 0.85 + Math.random() * 0.45,
        color: colors[i % colors.length],
      });
    }
  }

  step(dt: number): void {
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += clampedDt;

    if (this.lockdownFlash > 0) {
      this.lockdownFlash = Math.max(0, this.lockdownFlash - clampedDt * 1.4);
    }
    if (this.verifyFlash > 0) {
      this.verifyFlash = Math.max(0, this.verifyFlash - clampedDt * 1.2);
    }

    for (const m of this.motes) {
      m.x = (m.x + m.vx * clampedDt + 1) % 1;
      m.y = (m.y + m.vy * clampedDt + 1) % 1;
    }

    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.radius += (w.maxRadius - w.radius) * Math.min(1, clampedDt * 4.5) + 120 * clampedDt;
      w.alpha -= clampedDt * 1.15;
      if (w.alpha <= 0.01 || w.radius >= w.maxRadius) {
        this.waves.splice(i, 1);
      }
    }

    for (let i = this.strips.length - 1; i >= 0; i--) {
      const s = this.strips[i];
      s.life += clampedDt;
      s.x += s.vx * clampedDt;
      s.y += s.vy * clampedDt;
      s.vy += 320 * clampedDt;
      s.rot += s.vrot * clampedDt;
      if (s.life >= s.maxLife) {
        this.strips.splice(i, 1);
      }
    }
  }

  render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Base slate fill
    ctx.fillStyle = '#0c131d';
    ctx.fillRect(0, 0, w, h);

    // Cover-fit desk backdrop texture
    if (this.bgReady) {
      const iw = this.bgImage.naturalWidth || 2048;
      const ih = this.bgImage.naturalHeight || 1024;
      const scale = Math.max(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.save();
      ctx.globalAlpha = 0.52;
      ctx.drawImage(this.bgImage, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
      ctx.restore();
    }

    // Subtle moving horizontal telemetry scan beam
    const scanY = ((this.elapsed * 34) % (h + 160)) - 80;
    const scanGrad = ctx.createLinearGradient(0, scanY - 60, 0, scanY + 60);
    scanGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
    scanGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.045)');
    scanGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 60, w, 120);

    // Floating dust / telemetry motes
    ctx.fillStyle = 'rgba(148, 226, 245, 0.35)';
    for (const m of this.motes) {
      ctx.globalAlpha = m.alpha;
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Expanding confirmation / pin waves
    for (const wave of this.waves) {
      ctx.save();
      ctx.strokeStyle = `rgba(${wave.color}, ${Math.max(0, wave.alpha).toFixed(3)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Shredded paper strips
    for (const s of this.strips) {
      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.color;
      ctx.fillRect(-s.w * 0.5, -s.h * 0.5, s.w, s.h);
      ctx.strokeStyle = 'rgba(24, 32, 44, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-s.w * 0.5, -s.h * 0.5, s.w, s.h);
      ctx.restore();
    }

    // Low-time fading contrast & warm-crimson pulse vignette
    if (this.lowTimeIntensity > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 6.5);
      const edgeAlpha = this.lowTimeIntensity * (0.2 + 0.22 * pulse);
      const rad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.28,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72,
      );
      rad.addColorStop(0, 'rgba(0,0,0,0)');
      rad.addColorStop(1, `rgba(180, 45, 35, ${edgeAlpha.toFixed(3)})`);
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);
    }

    // Verify emerald glow flash
    if (this.verifyFlash > 0) {
      ctx.fillStyle = `rgba(16, 185, 129, ${(this.verifyFlash * 0.16).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Lockdown crimson flash + scanlines
    if (this.lockdownFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${(this.lockdownFlash * 0.26).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }
}
