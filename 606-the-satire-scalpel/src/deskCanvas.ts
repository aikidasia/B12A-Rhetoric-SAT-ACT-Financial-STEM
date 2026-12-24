interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface InkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  rot: number;
  vrot: number;
}

export class DeskCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;
  private shakeTime = 0;
  private shakeIntensity = 0;
  private motes: DustMote[] = [];
  private particles: InkParticle[] = [];

  private images: Record<string, HTMLImageElement | null> = {
    desk: null,
    coffee: null,
    pencil: null,
    stamp: null,
    loupe: null,
  };

  private onResizeBound: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D desk canvas context');
    }
    this.ctx = ctx;

    this.onResizeBound = () => this.resize();
    window.addEventListener('resize', this.onResizeBound);
    this.resize();
    this.initMotes();
    this.loadAssets();
  }

  private loadAssets(): void {
    const manifest: Record<string, string> = {
      desk: 'assets/bg_desk.png',
      coffee: 'assets/prop_coffee_mug.png',
      pencil: 'assets/prop_red_pencil.png',
      stamp: 'assets/prop_stamp.png',
      loupe: 'assets/prop_loupe.png',
    };
    for (const [key, src] of Object.entries(manifest)) {
      const img = new Image();
      img.onload = () => {
        this.images[key] = img;
      };
      img.src = src;
    }
  }

  private initMotes(): void {
    this.motes = [];
    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: 4 + Math.random() * 8,
        vy: -3 + Math.random() * 6,
        r: 1.2 + Math.random() * 2.2,
        alpha: 0.08 + Math.random() * 0.16,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  resize(): void {
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  triggerBurst(x: number, y: number, color = '#b91c1c', count = 18): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 70 + Math.random() * 190;
      const maxLife = 0.45 + Math.random() * 0.4;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        size: 3 + Math.random() * 5,
        color: i % 3 === 0 ? '#d9a441' : color,
        life: maxLife,
        maxLife,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 8,
      });
    }
  }

  triggerShake(intensity = 6, duration = 0.22): void {
    this.shakeIntensity = intensity;
    this.shakeTime = duration;
  }

  step(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.time += clampedDt;

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - clampedDt);
    }

    for (const m of this.motes) {
      m.x += m.vx * clampedDt;
      m.y += (m.vy + Math.sin(this.time * 0.9 + m.phase) * 4) * clampedDt;
      if (m.x > this.width + 10) m.x = -10;
      if (m.y < -10) m.y = this.height + 10;
      if (m.y > this.height + 10) m.y = -10;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= clampedDt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vx *= 0.94;
      p.vy = p.vy * 0.94 + 140 * clampedDt;
      p.rot += p.vrot * clampedDt;
    }
  }

  render(xrayActive: boolean): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Subtle camera shake on verdict stamp slam
    if (this.shakeTime > 0) {
      const mag = this.shakeIntensity * (this.shakeTime / 0.22);
      const ox = (Math.random() - 0.5) * 2 * mag;
      const oy = (Math.random() - 0.5) * 2 * mag;
      ctx.translate(ox, oy);
    }

    // 1. Walnut desk background
    const desk = this.images.desk;
    if (desk && desk.complete && desk.naturalWidth > 0) {
      const scale = Math.max(this.width / desk.naturalWidth, this.height / desk.naturalHeight);
      const dw = desk.naturalWidth * scale;
      const dh = desk.naturalHeight * scale;
      const dx = (this.width - dw) * 0.5;
      const dy = (this.height - dh) * 0.5;
      ctx.drawImage(desk, dx, dy, dw, dh);
    } else {
      const grad = ctx.createRadialGradient(
        this.width * 0.15,
        this.height * 0.12,
        40,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.85,
      );
      grad.addColorStop(0, '#4f3522');
      grad.addColorStop(0.5, '#2b1c12');
      grad.addColorStop(1, '#18100a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 2. Ambient warm brass lamp breathing glow (shifts slightly crimson-amber in X-Ray mode)
    const lampPulse = 0.88 + Math.sin(this.time * 1.4) * 0.08;
    const lampGrad = ctx.createRadialGradient(
      this.width * 0.08,
      this.height * 0.08,
      20,
      this.width * 0.16,
      this.height * 0.16,
      Math.max(this.width, this.height) * 0.65,
    );
    if (xrayActive) {
      lampGrad.addColorStop(0, `rgba(220, 68, 55, ${0.22 * lampPulse})`);
      lampGrad.addColorStop(0.45, `rgba(185, 28, 28, ${0.1 * lampPulse})`);
      lampGrad.addColorStop(1, 'rgba(12, 8, 6, 0.36)');
    } else {
      lampGrad.addColorStop(0, `rgba(255, 224, 150, ${0.16 * lampPulse})`);
      lampGrad.addColorStop(0.5, `rgba(218, 168, 84, ${0.06 * lampPulse})`);
      lampGrad.addColorStop(1, 'rgba(14, 9, 6, 0.34)');
    }
    ctx.fillStyle = lampGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // 3. Perimeter editorial props on desktop/wide viewports
    if (this.width >= 960 && this.height >= 540) {
      this.drawProp(this.images.coffee, this.width - 78, 108, 124, 124, -0.12);
      this.drawProp(this.images.pencil, 138, this.height - 34, 176, 44, -0.06);
      this.drawProp(this.images.stamp, this.width - 72, this.height - 74, 104, 104, 0.14);
      this.drawProp(this.images.loupe, 52, this.height * 0.44, 62, 124, -0.22);
    }

    // 4. Floating archival dust motes in lamp beam
    for (const m of this.motes) {
      const shimmer = m.alpha * (0.65 + 0.35 * Math.sin(this.time * 2.2 + m.phase));
      ctx.fillStyle = xrayActive
        ? `rgba(255, 190, 175, ${shimmer})`
        : `rgba(255, 236, 196, ${shimmer})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Ink & gold burst particles
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size * 0.72);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawProp(
    img: HTMLImageElement | null,
    cx: number,
    cy: number,
    w: number,
    h: number,
    angle: number,
  ): void {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 8;
    ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  }

  destroy(): void {
    window.removeEventListener('resize', this.onResizeBound);
  }
}
