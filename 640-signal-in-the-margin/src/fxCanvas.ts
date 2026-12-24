import type { TagCategory } from './types';
import { CATEGORIES } from './manuscripts';

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  goldSpark?: boolean;
}

export interface LinkAnchor {
  phraseId: string;
  category: TagCategory;
}

export class ManuscriptFxCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private motes: DustMote[] = [];
  private particles: BurstParticle[] = [];
  private time = 0;
  private goldenGlowIntensity = 0;
  private targetGoldenGlow = 0;
  private activeLinks: LinkAnchor[] = [];
  private resizeHandler: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D FX canvas');
    }
    this.ctx = context;
    this.resize();
    this.initMotes();
    this.resizeHandler = () => this.resize();
    window.addEventListener('resize', this.resizeHandler);
  }

  public dispose(): void {
    window.removeEventListener('resize', this.resizeHandler);
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private initMotes(): void {
    this.motes = [];
    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 9,
        vy: -4 - Math.random() * 7,
        r: 1 + Math.random() * 2.1,
        alpha: 0.14 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public setLinks(links: LinkAnchor[]): void {
    this.activeLinks = links;
  }

  public setGoldenGlow(active: boolean): void {
    this.targetGoldenGlow = active ? 1 : 0;
  }

  public spawnTagBurst(x: number, y: number, color: string, isGood: boolean): void {
    const count = isGood ? 16 : 10;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = isGood ? 45 + Math.random() * 95 : 30 + Math.random() * 55;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isGood ? 18 : 0),
        life: 0,
        maxLife: isGood ? 0.55 + Math.random() * 0.3 : 0.35 + Math.random() * 0.2,
        size: isGood ? 2.4 + Math.random() * 2.6 : 2 + Math.random() * 1.8,
        color,
      });
    }
  }

  public spawnGoldenSealCelebration(x: number, y: number): void {
    this.targetGoldenGlow = 1;
    for (let i = 0; i < 48; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 55 + Math.random() * 195;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        life: 0,
        maxLife: 1.0 + Math.random() * 0.85,
        size: 2.5 + Math.random() * 4.0,
        color: i % 3 === 0 ? '#fff6d1' : '#f5c84c',
        goldSpark: true,
      });
    }
  }

  public step(dt: number): void {
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);
    this.time += clampedDt;
    this.goldenGlowIntensity += (this.targetGoldenGlow - this.goldenGlowIntensity) * Math.min(1, clampedDt * 3.5);

    for (const m of this.motes) {
      m.x += (m.vx + Math.sin(this.time * 0.7 + m.phase) * 5) * clampedDt;
      m.y += m.vy * clampedDt;
      if (m.y < -12) {
        m.y = this.height + 12;
        m.x = Math.random() * this.width;
      }
      if (m.x < -12) m.x = this.width + 12;
      if (m.x > this.width + 12) m.x = -12;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clampedDt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vx *= Math.pow(0.28, clampedDt);
      p.vy += (p.goldSpark ? 38 : 65) * clampedDt;
    }
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Subtle warm golden wash when Publication-Ready
    if (this.goldenGlowIntensity > 0.01) {
      const grad = ctx.createRadialGradient(
        this.width * 0.72,
        this.height * 0.45,
        24,
        this.width * 0.72,
        this.height * 0.45,
        Math.max(this.width, this.height) * 0.65
      );
      grad.addColorStop(0, `rgba(245, 200, 76, ${0.18 * this.goldenGlowIntensity})`);
      grad.addColorStop(0.55, `rgba(245, 200, 76, ${0.06 * this.goldenGlowIntensity})`);
      grad.addColorStop(1, 'rgba(245, 200, 76, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 2. Ambient warm lamplight dust motes
    for (const m of this.motes) {
      const twinkle = 0.65 + 0.35 * Math.sin(this.time * 1.9 + m.phase);
      const boost = this.goldenGlowIntensity > 0.1 ? 1.45 : 1;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 224, 150, ${Math.min(0.75, m.alpha * twinkle * boost)})`;
      ctx.fill();
    }

    // 3. Luminous Bezier Ink Threads connecting linked manuscript phrases to Claim Slots
    if (this.activeLinks.length > 0) {
      for (const link of this.activeLinks) {
        const srcEl = document.querySelector(`[data-phrase-id="${link.phraseId}"]`);
        const dstEl = document.querySelector(`[data-slot-cat="${link.category}"]`);
        if (!srcEl || !dstEl) continue;

        const sRect = srcEl.getBoundingClientRect();
        const dRect = dstEl.getBoundingClientRect();
        if (sRect.width === 0 || dRect.width === 0) continue;

        const x1 = sRect.right - 4;
        const y1 = sRect.top + sRect.height * 0.5;
        const x2 = dRect.left + 4;
        const y2 = dRect.top + dRect.height * 0.5;
        const cx = (x1 + x2) * 0.5;

        const meta = CATEGORIES[link.category];
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.bezierCurveTo(cx, y1, cx, y2, x2, y2);
        ctx.strokeStyle = this.goldenGlowIntensity > 0.4 ? 'rgba(245, 200, 76, 0.72)' : meta.glow;
        ctx.lineWidth = 2.2;
        ctx.shadowColor = this.goldenGlowIntensity > 0.4 ? '#f5c84c' : meta.color;
        ctx.shadowBlur = 10;
        ctx.setLineDash([6, 5]);
        ctx.lineDashOffset = -this.time * 24;
        ctx.stroke();

        // Small glowing endpoint nodes
        ctx.setLineDash([]);
        ctx.fillStyle = this.goldenGlowIntensity > 0.4 ? '#fff4cc' : meta.color;
        ctx.beginPath();
        ctx.arc(x1, y1, 3.2, 0, Math.PI * 2);
        ctx.arc(x2, y2, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 4. Tag & Seal Celebration Particles
    for (const p of this.particles) {
      const t = p.life / p.maxLife;
      const alpha = (1 - t) * (1 - t * 0.35);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = p.color;
      if (p.goldSpark) {
        ctx.shadowColor = '#f5c84c';
        ctx.shadowBlur = 10;
        // 4-point star spark
        ctx.translate(p.x, p.y);
        ctx.rotate(this.time * 3 + p.size);
        const s = p.size * (1 - t * 0.35);
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.4);
        ctx.lineTo(s * 0.4, -s * 0.4);
        ctx.lineTo(s * 1.4, 0);
        ctx.lineTo(s * 0.4, s * 0.4);
        ctx.lineTo(0, s * 1.4);
        ctx.lineTo(-s * 0.4, s * 0.4);
        ctx.lineTo(-s * 1.4, 0);
        ctx.lineTo(-s * 0.4, -s * 0.4);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
