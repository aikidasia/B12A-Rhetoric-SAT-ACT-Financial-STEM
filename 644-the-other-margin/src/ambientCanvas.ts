interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

interface InkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export class AmbientDeskCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement;
  private bgLoaded = false;
  private width = 1280;
  private height = 720;
  private time = 0;
  private motes: DustMote[] = [];
  private sparks: InkSpark[] = [];
  private onResizeBound: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;

    this.bgImg = new Image();
    this.bgImg.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImg.src = 'assets/backgrounds/courtroom_desk.png';

    this.initMotes();
    this.resize();
    this.onResizeBound = () => this.resize();
    window.addEventListener('resize', this.onResizeBound);
  }

  private initMotes(): void {
    this.motes = [];
    for (let i = 0; i < 36; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.1 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.008,
        alpha: 0.14 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth || 1280;
    this.height = window.innerHeight || 720;
    this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public emitInkBurst(normX: number, normY: number, tone: 'sympathy' | 'condemn' | 'contradiction'): void {
    const palette =
      tone === 'sympathy'
        ? ['#e6c278', '#f5dfa2', '#c89b44']
        : tone === 'condemn'
          ? ['#a63b3b', '#c75c4a', '#7c2525']
          : ['#d94136', '#2b1b18', '#e68c5a'];

    const cx = normX * this.width;
    const cy = normY * this.height;
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.35;
      const spd = 45 + Math.random() * 110;
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 15,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        color: palette[i % palette.length],
        size: 2 + Math.random() * 2.5,
      });
    }
  }

  public step(dt: number, sympathyNorm: number): void {
    const clampedDt = Math.min(dt, 0.1);
    this.time += clampedDt;

    for (const m of this.motes) {
      m.x += m.vx * clampedDt + Math.sin(this.time * 0.5 + m.phase) * 0.002 * clampedDt;
      m.y += m.vy * clampedDt;
      if (m.y < -0.05) {
        m.y = 1.05;
        m.x = Math.random();
      }
      if (m.x < -0.05) m.x = 1.05;
      if (m.x > 1.05) m.x = -0.05;
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += clampedDt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * clampedDt;
      s.y += s.vy * clampedDt;
      s.vx *= 0.94;
      s.vy = s.vy * 0.94 + 35 * clampedDt;
    }

    this.render(sympathyNorm);
  }

  private render(sympathyNorm: number): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.fillStyle = '#140f0c';
    ctx.fillRect(0, 0, w, h);

    if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
      const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
      const viewAspect = w / h;
      let drawW = w;
      let drawH = h;
      let ox = 0;
      let oy = 0;
      if (viewAspect > imgAspect) {
        drawW = w;
        drawH = w / imgAspect;
        oy = (h - drawH) * 0.5;
      } else {
        drawH = h;
        drawW = h * imgAspect;
        ox = (w - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImg, ox, oy, drawW, drawH);
    }

    // Subtle emotional lamp warmth shift based on sympathyNorm (-1 to +1)
    const pulse = 0.04 * Math.sin(this.time * 1.4);
    const warmR = Math.round(235 + sympathyNorm * 12);
    const warmG = Math.round(180 + sympathyNorm * 22);
    const warmB = Math.round(98 + sympathyNorm * 14);
    const grad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.42,
      Math.min(w, h) * 0.08,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.72
    );
    grad.addColorStop(0, `rgba(${warmR}, ${warmG}, ${warmB}, ${0.14 + pulse})`);
    grad.addColorStop(0.55, 'rgba(32, 20, 14, 0.25)');
    grad.addColorStop(1, 'rgba(10, 7, 6, 0.78)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Floating warm dust motes
    for (const m of this.motes) {
      const twinkle = 0.65 + 0.35 * Math.sin(this.time * 1.8 + m.phase);
      ctx.beginPath();
      ctx.fillStyle = `rgba(246, 220, 165, ${m.alpha * twinkle})`;
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ink/brass choice feedback sparks
    for (const s of this.sparks) {
      const t = 1 - s.life / s.maxLife;
      ctx.globalAlpha = Math.max(0, t);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  public destroy(): void {
    window.removeEventListener('resize', this.onResizeBound);
  }
}
