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
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
}

export class DeskCanvasFx {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private particles: Particle[] = [];
  private popups: FloatingText[] = [];
  private motes: DustMote[] = [];
  private time = 0;
  private handleResizeBound: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D FX canvas');
    this.ctx = ctx;

    this.handleResizeBound = () => this.resize();
    window.addEventListener('resize', this.handleResizeBound);
    this.resize();
    this.initMotes();
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private initMotes(): void {
    this.motes = [];
    for (let i = 0; i < 24; i++) {
      this.motes.push({
        x: Math.random() * Math.max(800, this.width),
        y: Math.random() * Math.max(500, this.height),
        vx: (Math.random() - 0.3) * 8,
        vy: -3 - Math.random() * 6,
        r: 1 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public spawnStampBurst(x: number, y: number, color: string): void {
    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.35;
      const speed = 55 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.5 + Math.random() * 4,
        color,
        alpha: 0.9,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.3,
      });
    }
  }

  public spawnFloatingPopup(x: number, y: number, text: string, color: string): void {
    this.popups.push({
      x,
      y,
      vy: -42,
      text,
      color,
      life: 0,
      maxLife: 1.35,
    });
  }

  public update(dt: number): void {
    const safeDt = Math.min(dt, 0.1);
    this.time += safeDt;

    for (const m of this.motes) {
      m.x += (m.vx + Math.sin(this.time * 0.7 + m.phase) * 4) * safeDt;
      m.y += m.vy * safeDt;
      if (m.y < -10) m.y = this.height + 10;
      if (m.x < -10) m.x = this.width + 10;
      if (m.x > this.width + 10) m.x = -10;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.vx *= Math.pow(0.08, safeDt);
      p.vy *= Math.pow(0.08, safeDt);
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const f = this.popups[i];
      f.life += safeDt;
      f.y += f.vy * safeDt;
      f.vy *= Math.pow(0.45, safeDt);
      if (f.life >= f.maxLife) {
        this.popups.splice(i, 1);
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Subtle warm banker's lamp cone from top-left
    const lampGrad = ctx.createRadialGradient(
      this.width * 0.08,
      this.height * 0.08,
      10,
      this.width * 0.18,
      this.height * 0.22,
      Math.max(this.width, this.height) * 0.52,
    );
    const pulse = 0.07 + Math.sin(this.time * 1.4) * 0.012;
    lampGrad.addColorStop(0, `rgba(255, 214, 130, ${pulse})`);
    lampGrad.addColorStop(0.55, `rgba(255, 195, 100, ${pulse * 0.32})`);
    lampGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lampGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Floating sunlit dust motes near lamp glow
    for (const m of this.motes) {
      const a = 0.12 + 0.1 * Math.sin(this.time * 1.6 + m.phase);
      ctx.fillStyle = `rgba(255, 232, 175, ${a})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stamp ink splatter particles
    for (const p of this.particles) {
      const t = 1 - p.life / p.maxLife;
      ctx.globalAlpha = Math.max(0, t * p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating score / trust popups
    for (const f of this.popups) {
      const progress = f.life / f.maxLife;
      const alpha = progress < 0.7 ? 1 : Math.max(0, (1 - progress) / 0.3);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '700 18px "SpaceMono", monospace';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(18, 16, 14, 0.85)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  public destroy(): void {
    window.removeEventListener('resize', this.handleResizeBound);
  }
}

/** Draws an animated audio waveform onto a small evidence card canvas */
export function drawAudioWaveform(
  canvas: HTMLCanvasElement,
  time: number,
  isPlaying: boolean,
  isOutOfContext: boolean,
  isRestored: boolean,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Subtle dark oscilloscope background
  ctx.fillStyle = '#151b1f';
  ctx.fillRect(0, 0, w, h);

  // Center baseline
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  const barCount = 36;
  const barW = w / barCount;
  const accent = isRestored ? '#4ade80' : isOutOfContext ? '#f59e0b' : '#38bdf8';

  for (let i = 0; i < barCount; i++) {
    const norm = i / barCount;
    const envelope = Math.sin(norm * Math.PI);
    const wave =
      Math.abs(
        Math.sin(i * 0.65 + (isPlaying ? time * 9.5 : 0.4)) * 0.6 +
          Math.cos(i * 1.3 - (isPlaying ? time * 6.2 : 1.1)) * 0.4,
      ) * envelope;
    const barH = Math.max(4, wave * (h - 10) * (isPlaying ? 1.0 : 0.65));
    const x = i * barW + 2;
    const y = (h - barH) / 2;

    // Highlight clipped middle region if out of context and not yet restored
    if (isOutOfContext && !isRestored && norm > 0.28 && norm < 0.72) {
      ctx.fillStyle = '#ef4444';
    } else {
      ctx.fillStyle = accent;
    }
    ctx.fillRect(x, y, Math.max(2, barW - 3), barH);
  }
}
