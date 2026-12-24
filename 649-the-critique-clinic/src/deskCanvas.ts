interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface SteamWisp {
  x: number;
  y: number;
  age: number;
  life: number;
  drift: number;
  radius: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  age: number;
  life: number;
  rotation: number;
  vRot: number;
}

interface InkRing {
  x: number;
  y: number;
  age: number;
  life: number;
  maxRadius: number;
}

export class DeskCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private elapsed = 0;

  private deskImg = new Image();
  private mugImg = new Image();
  private penImg = new Image();
  private deskLoaded = false;
  private mugLoaded = false;
  private penLoaded = false;

  private dustMotes: DustMote[] = [];
  private steamWisps: SteamWisp[] = [];
  private sparkles: SparkleParticle[] = [];
  private inkRings: InkRing[] = [];
  private steamTimer = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D context for desk canvas');
    }
    this.ctx = context;

    this.deskImg.onload = () => { this.deskLoaded = true; };
    this.deskImg.src = 'assets/backgrounds/desk_bg.png';

    this.mugImg.onload = () => { this.mugLoaded = true; };
    this.mugImg.src = 'assets/sprites/coffee_mug.png';

    this.penImg.onload = () => { this.penLoaded = true; };
    this.penImg.src = 'assets/sprites/fountain_pen.png';

    this.resize();
    this.initDustMotes();
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private initDustMotes(): void {
    this.dustMotes = [];
    for (let i = 0; i < 24; i++) {
      this.dustMotes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: 4 + Math.random() * 8,
        vy: -2 + Math.random() * 6,
        r: 1.2 + Math.random() * 2.2,
        alpha: 0.16 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public triggerStampEffect(x: number, y: number): void {
    this.inkRings.push({
      x,
      y,
      age: 0,
      life: 0.55,
      maxRadius: 96,
    });
    for (let i = 0; i < 14; i++) {
      const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.3;
      const speed = 55 + Math.random() * 90;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 3.5,
        color: i % 2 === 0 ? '#9a2026' : '#d4942a',
        age: 0,
        life: 0.55 + Math.random() * 0.25,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 6,
      });
    }
  }

  public triggerGoldStarBurst(x: number, y: number): void {
    const colors = ['#ffd85c', '#f5b82e', '#fff4c2', '#5ca377'];
    for (let i = 0; i < 28; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 145;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 4 + Math.random() * 5,
        color: colors[i % colors.length],
        age: 0,
        life: 0.8 + Math.random() * 0.5,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 8,
      });
    }
  }

  public step(dt: number): void {
    const clamped = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += clamped;

    // Update floating dust motes in lamplight
    for (const m of this.dustMotes) {
      m.x += m.vx * clamped;
      m.y += (m.vy + Math.sin(this.elapsed * 0.9 + m.phase) * 4) * clamped;
      if (m.x > this.width + 12) m.x = -12;
      if (m.y > this.height + 12) m.y = -12;
      if (m.y < -12) m.y = this.height + 12;
    }

    // Spawn gentle coffee steam wisps near top-right mug
    this.steamTimer += clamped;
    if (this.steamTimer >= 0.42) {
      this.steamTimer = 0;
      const mugX = this.width - 52;
      const mugY = Math.min(118, this.height * 0.22);
      this.steamWisps.push({
        x: mugX + (Math.random() - 0.5) * 18,
        y: mugY - 6,
        age: 0,
        life: 2.6,
        drift: (Math.random() - 0.5) * 16,
        radius: 10 + Math.random() * 10,
      });
    }

    for (let i = this.steamWisps.length - 1; i >= 0; i--) {
      const w = this.steamWisps[i];
      w.age += clamped;
      w.y -= 18 * clamped;
      w.x += Math.sin(w.age * 2.2) * 8 * clamped + w.drift * 0.25 * clamped;
      w.radius += 6 * clamped;
      if (w.age >= w.life) {
        this.steamWisps.splice(i, 1);
      }
    }

    // Update ink rings
    for (let i = this.inkRings.length - 1; i >= 0; i--) {
      const r = this.inkRings[i];
      r.age += clamped;
      if (r.age >= r.life) {
        this.inkRings.splice(i, 1);
      }
    }

    // Update sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const p = this.sparkles[i];
      p.age += clamped;
      p.x += p.vx * clamped;
      p.y += p.vy * clamped;
      p.vy += 120 * clamped;
      p.vx *= 0.985;
      p.rotation += p.vRot * clamped;
      if (p.age >= p.life) {
        this.sparkles.splice(i, 1);
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // 1. Desk walnut wood backdrop (cover-fit)
    if (this.deskLoaded) {
      const imgRatio = this.deskImg.width / this.deskImg.height;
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
      ctx.drawImage(this.deskImg, ox, oy, drawW, drawH);
    } else {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#6a4228');
      grad.addColorStop(1, '#2c1b12');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Cozy desk corner props (coffee mug top-right, fountain pen bottom-left)
    const propScale = Math.min(1, Math.max(0.62, w / 1280));
    if (this.mugLoaded && w > 640) {
      const mugSize = 112 * propScale;
      const mx = w - mugSize * 0.88;
      const my = Math.min(72, h * 0.14);
      ctx.save();
      ctx.shadowColor = 'rgba(15, 7, 3, 0.45)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 6;
      ctx.drawImage(this.mugImg, mx, my, mugSize, mugSize);
      ctx.restore();
    }

    if (this.penLoaded && w > 720) {
      const penSize = 128 * propScale;
      ctx.save();
      ctx.shadowColor = 'rgba(15, 7, 3, 0.42)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 5;
      ctx.drawImage(this.penImg, 8, h - penSize - 8, penSize, penSize);
      ctx.restore();
    }

    // 3. Soft breathing amber desk-lamp glow from top-left
    const lampPulse = 0.16 + Math.sin(this.elapsed * 0.85) * 0.025;
    const lampGrad = ctx.createRadialGradient(w * 0.08, h * 0.06, 20, w * 0.16, h * 0.16, Math.max(w, h) * 0.72);
    lampGrad.addColorStop(0, `rgba(255, 224, 152, ${lampPulse + 0.12})`);
    lampGrad.addColorStop(0.45, `rgba(240, 182, 92, ${lampPulse * 0.55})`);
    lampGrad.addColorStop(1, 'rgba(30, 16, 8, 0.22)');
    ctx.fillStyle = lampGrad;
    ctx.fillRect(0, 0, w, h);

    // 4. Rising coffee steam wisps
    if (w > 640) {
      for (const s of this.steamWisps) {
        const t = s.age / s.life;
        const alpha = Math.sin(t * Math.PI) * 0.16;
        ctx.fillStyle = `rgba(255, 248, 236, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. Floating warm dust motes
    for (const m of this.dustMotes) {
      const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 1.8 + m.phase);
      ctx.fillStyle = `rgba(255, 232, 175, ${(m.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Ink stamp shockwave rings
    for (const r of this.inkRings) {
      const t = r.age / r.life;
      const radius = 14 + r.maxRadius * (1 - (1 - t) * (1 - t));
      const alpha = (1 - t) * 0.65;
      ctx.strokeStyle = `rgba(154, 32, 38, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 4 * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 7. Celebration sparkles
    for (const p of this.sparkles) {
      const t = p.age / p.life;
      const alpha = 1 - t;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      // 4-point diamond star
      const s = p.size * (1 - t * 0.35);
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.45, -s * 0.45);
      ctx.lineTo(s, 0);
      ctx.lineTo(s * 0.45, s * 0.45);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.45, s * 0.45);
      ctx.lineTo(-s, 0);
      ctx.lineTo(-s * 0.45, -s * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
}
