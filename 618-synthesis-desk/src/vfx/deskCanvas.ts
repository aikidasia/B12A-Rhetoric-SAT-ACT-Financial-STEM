interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rot: number;
  vrot: number;
  tilt: number;
  vtilt: number;
  life: number;
  maxLife: number;
}

interface InkDroplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface BreezeStreak {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

interface StampRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
}

const CONFETTI_PALETTE = [
  '#E5A93B', // amber gold
  '#2E7D6F', // editorial teal
  '#D65A47', // warm coral
  '#3D5A80', // deep slate blue
  '#F4E8C1', // cream cardstock
  '#C0392B', // stamp crimson
];

export class DeskCanvasVfx {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private vfxCanvas: HTMLCanvasElement | null;
  private vfxCtx: CanvasRenderingContext2D | null;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  private bgImage: HTMLImageElement;
  private bgLoaded = false;

  private confetti: ConfettiParticle[] = [];
  private inkDrops: InkDroplet[] = [];
  private sparkles: SparkleParticle[] = [];
  private dust: DustMote[] = [];
  private breezes: BreezeStreak[] = [];
  private stampRings: StampRing[] = [];

  private elapsed = 0;
  private breezeTimer = 3.8;
  private onBreezeCallback?: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    onBreeze?: () => void,
    vfxCanvas?: HTMLCanvasElement | null,
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D context for desk canvas');
    }
    this.ctx = context;
    this.vfxCanvas = vfxCanvas ?? null;
    this.vfxCtx = this.vfxCanvas ? this.vfxCanvas.getContext('2d') : null;
    this.onBreezeCallback = onBreeze;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImage.src = 'assets/backgrounds/desk_surface.png';

    this.resize();
    this.initDustMotes();
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (this.vfxCanvas && this.vfxCtx) {
      this.vfxCanvas.width = Math.round(this.width * this.dpr);
      this.vfxCanvas.height = Math.round(this.height * this.dpr);
      this.vfxCanvas.style.width = `${this.width}px`;
      this.vfxCanvas.style.height = `${this.height}px`;
      this.vfxCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  private initDustMotes(): void {
    this.dust = [];
    for (let i = 0; i < 24; i++) {
      this.dust.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: 6 + Math.random() * 10,
        vy: 3 + Math.random() * 6,
        r: 1.2 + Math.random() * 2.2,
        alpha: 0.14 + Math.random() * 0.2,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public spawnConfettiBurst(x: number, y: number): void {
    this.stampRings.push({
      x,
      y,
      r: 22,
      maxR: 130,
      life: 0,
      maxLife: 0.42,
    });

    const count = 64;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 150 + Math.random() * 340;
      this.confetti.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 130,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        color: CONFETTI_PALETTE[i % CONFETTI_PALETTE.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        tilt: Math.random() * Math.PI,
        vtilt: 5 + Math.random() * 8,
        life: 0,
        maxLife: 1.25 + Math.random() * 0.75,
      });
    }
  }

  public spawnInkSmudge(x: number, y: number): void {
    const count = 26;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 55 + Math.random() * 190;
      this.inkDrops.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 2.5 + Math.random() * 6,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
      });
    }
  }

  public spawnHighlightSparkles(x: number, y: number): void {
    for (let i = 0; i < 16; i++) {
      const angle = -Math.PI * 0.15 + (Math.random() - 0.5) * Math.PI * 1.4;
      const speed = 40 + Math.random() * 110;
      this.sparkles.push({
        x: x + (Math.random() - 0.5) * 48,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        r: 2 + Math.random() * 3,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.3,
      });
    }
  }

  public triggerBreeze(): void {
    for (let i = 0; i < 3; i++) {
      this.breezes.push({
        x: -140 - i * 90,
        y: this.height * (0.2 + i * 0.26) + (Math.random() - 0.5) * 40,
        vx: 420 + Math.random() * 140,
        vy: 35 + Math.random() * 25,
        length: 130 + Math.random() * 90,
        life: 0,
        maxLife: 1.5,
      });
    }
    this.onBreezeCallback?.();
  }

  public step(dt: number): void {
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += clampedDt;

    // Periodic gentle paper-flutter breeze
    this.breezeTimer -= clampedDt;
    if (this.breezeTimer <= 0) {
      this.breezeTimer = 6.2 + Math.random() * 3.5;
      this.triggerBreeze();
    }

    // Update dust motes
    for (const m of this.dust) {
      m.x += m.vx * clampedDt;
      m.y += (m.vy + Math.sin(this.elapsed * 0.9 + m.phase) * 4) * clampedDt;
      if (m.x > this.width + 12) m.x = -12;
      if (m.y > this.height + 12) m.y = -12;
    }

    // Update breeze streaks
    for (let i = this.breezes.length - 1; i >= 0; i--) {
      const b = this.breezes[i];
      b.life += clampedDt;
      b.x += b.vx * clampedDt;
      b.y += b.vy * clampedDt;
      if (b.life >= b.maxLife || b.x - b.length > this.width + 80) {
        this.breezes.splice(i, 1);
      }
    }

    // Update confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life += clampedDt;
      c.vy += 420 * clampedDt; // gravity
      c.vx *= 1 - 1.4 * clampedDt;
      c.vy *= 1 - 0.5 * clampedDt;
      c.x += c.vx * clampedDt;
      c.y += c.vy * clampedDt;
      c.rot += c.vrot * clampedDt;
      c.tilt += c.vtilt * clampedDt;
      if (c.life >= c.maxLife) {
        this.confetti.splice(i, 1);
      }
    }

    // Update ink droplets
    for (let i = this.inkDrops.length - 1; i >= 0; i--) {
      const d = this.inkDrops[i];
      d.life += clampedDt;
      d.vx *= 1 - 5.2 * clampedDt;
      d.vy *= 1 - 5.2 * clampedDt;
      d.x += d.vx * clampedDt;
      d.y += d.vy * clampedDt;
      if (d.life >= d.maxLife) {
        this.inkDrops.splice(i, 1);
      }
    }

    // Update sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += clampedDt;
      s.x += s.vx * clampedDt;
      s.y += s.vy * clampedDt;
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
      }
    }

    // Update stamp rings
    for (let i = this.stampRings.length - 1; i >= 0; i--) {
      const sr = this.stampRings[i];
      sr.life += clampedDt;
      const t = sr.life / sr.maxLife;
      sr.r = 22 + (sr.maxR - 22) * (1 - (1 - t) * (1 - t));
      if (sr.life >= sr.maxLife) {
        this.stampRings.splice(i, 1);
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Desk background cover image (or warm matte fallback while loading)
    if (this.bgLoaded && this.bgImage.naturalWidth > 0) {
      const imgW = this.bgImage.naturalWidth;
      const imgH = this.bgImage.naturalHeight;
      const scale = Math.max(this.width / imgW, this.height / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      const dx = (this.width - drawW) * 0.5;
      const dy = (this.height - drawH) * 0.5;
      ctx.drawImage(this.bgImage, dx, dy, drawW, drawH);
    } else {
      const grad = ctx.createLinearGradient(0, 0, this.width, this.height);
      grad.addColorStop(0, '#E9DFCE');
      grad.addColorStop(1, '#D8C9B2');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 2. Soft sunlit afternoon glow from upper-left
    const sunGrad = ctx.createRadialGradient(
      this.width * 0.12,
      this.height * 0.08,
      20,
      this.width * 0.18,
      this.height * 0.14,
      Math.max(this.width, this.height) * 0.72,
    );
    const pulse = 0.08 + 0.025 * Math.sin(this.elapsed * 0.7);
    sunGrad.addColorStop(0, `rgba(255, 246, 214, ${pulse.toFixed(3)})`);
    sunGrad.addColorStop(1, 'rgba(255, 246, 214, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // 3. Ambient dust motes
    ctx.save();
    for (const m of this.dust) {
      const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 1.4 + m.phase);
      ctx.fillStyle = `rgba(255, 250, 235, ${(m.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. Gentle breeze wind streaks
    if (this.breezes.length > 0) {
      ctx.save();
      ctx.lineCap = 'round';
      for (const b of this.breezes) {
        const progress = b.life / b.maxLife;
        const alpha = Math.sin(progress * Math.PI) * 0.22;
        ctx.strokeStyle = `rgba(255, 252, 244, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.quadraticCurveTo(
          b.x - b.length * 0.5,
          b.y - 10 + Math.sin(this.elapsed * 5) * 4,
          b.x - b.length,
          b.y - 6,
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    const fgCtx = this.vfxCtx ?? ctx;
    if (this.vfxCtx) {
      this.vfxCtx.clearRect(0, 0, this.width, this.height);
    }

    // 5. Stamp shockwave rings
    if (this.stampRings.length > 0) {
      fgCtx.save();
      for (const sr of this.stampRings) {
        const alpha = (1 - sr.life / sr.maxLife) * 0.45;
        fgCtx.strokeStyle = `rgba(182, 42, 42, ${alpha.toFixed(3)})`;
        fgCtx.lineWidth = 3.5;
        fgCtx.beginPath();
        fgCtx.arc(sr.x, sr.y, sr.r, 0, Math.PI * 2);
        fgCtx.stroke();
      }
      fgCtx.restore();
    }

    // 6. Ink smudge droplets
    if (this.inkDrops.length > 0) {
      fgCtx.save();
      for (const d of this.inkDrops) {
        const alpha = (1 - d.life / d.maxLife) * 0.72;
        fgCtx.fillStyle = `rgba(34, 44, 72, ${alpha.toFixed(3)})`;
        fgCtx.beginPath();
        fgCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        fgCtx.fill();
      }
      fgCtx.restore();
    }

    // 7. Highlighter sparkles
    if (this.sparkles.length > 0) {
      fgCtx.save();
      for (const s of this.sparkles) {
        const alpha = (1 - s.life / s.maxLife) * 0.85;
        fgCtx.fillStyle = `rgba(245, 190, 48, ${alpha.toFixed(3)})`;
        fgCtx.beginPath();
        fgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        fgCtx.fill();
      }
      fgCtx.restore();
    }

    // 8. Confetti burst
    if (this.confetti.length > 0) {
      fgCtx.save();
      for (const c of this.confetti) {
        const alpha = Math.min(1, (1 - c.life / c.maxLife) * 1.6);
        fgCtx.save();
        fgCtx.translate(c.x, c.y);
        fgCtx.rotate(c.rot);
        fgCtx.scale(1, Math.cos(c.tilt));
        fgCtx.globalAlpha = Math.max(0, alpha);
        fgCtx.fillStyle = c.color;
        fgCtx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
        fgCtx.restore();
      }
      fgCtx.restore();
    }
  }
}
