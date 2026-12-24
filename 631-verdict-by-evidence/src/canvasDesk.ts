interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

interface ImpactParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface GavelAnim {
  active: boolean;
  elapsed: number;
  duration: number;
  impactFired: boolean;
  onImpact?: () => void;
  onComplete?: () => void;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

export class CourtroomCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;
  private paused = false;

  private bgImg: HTMLImageElement | null = null;
  private gavelImg: HTMLImageElement | null = null;
  private sealImg: HTMLImageElement | null = null;

  private motes: DustMote[] = [];
  private particles: ImpactParticle[] = [];
  private shakeTime = 0;
  private shakeIntensity = 0;

  private gavel: GavelAnim = {
    active: false,
    elapsed: 0,
    duration: 1.25,
    impactFired: false,
  };

  private resizeHandler: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;

    this.initMotes();
    this.resizeHandler = () => this.resize();
    window.addEventListener('resize', this.resizeHandler);
    this.resize();
    void this.loadAssets();
  }

  private async loadAssets(): Promise<void> {
    const [bg, gavel, seal] = await Promise.allSettled([
      loadImage('assets/backgrounds/courtroom_desk.png'),
      loadImage('assets/sprites/gavel.png'),
      loadImage('assets/sprites/verdict_seal.png'),
    ]);
    if (bg.status === 'fulfilled') this.bgImg = bg.value;
    if (gavel.status === 'fulfilled') this.gavelImg = gavel.value;
    if (seal.status === 'fulfilled') this.sealImg = seal.value;
  }

  private initMotes(): void {
    this.motes = [];
    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.008,
        alpha: 0.14 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || window.innerWidth));
    const h = Math.max(240, Math.round(rect.height || window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setPaused(p: boolean): void {
    this.paused = p;
  }

  isGavelAnimating(): boolean {
    return this.gavel.active;
  }

  triggerGavelSlam(onImpact: () => void, onComplete: () => void): void {
    this.gavel = {
      active: true,
      elapsed: 0,
      duration: 1.25,
      impactFired: false,
      onImpact,
      onComplete,
    };
    this.particles = [];
  }

  private spawnImpactBurst(cx: number, cy: number): void {
    const colors = ['#f5d27a', '#d8a645', '#fff0c2', '#c83e48'];
    for (let i = 0; i < 36; i++) {
      const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.16;
      const speed = 95 + Math.random() * 220;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.5 + Math.random() * 4.5,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        color: colors[i % colors.length],
      });
    }
  }

  step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(dt, 0.05);
    this.time += clampedDt;

    for (const m of this.motes) {
      m.x += m.vx * clampedDt;
      m.y += m.vy * clampedDt;
      if (m.y < -0.05) {
        m.y = 1.05;
        m.x = Math.random();
      }
      if (m.x < -0.05) m.x = 1.05;
      if (m.x > 1.05) m.x = -0.05;
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - clampedDt);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clampedDt;
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vx *= 0.92;
      p.vy *= 0.92;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }

    if (this.gavel.active) {
      this.gavel.elapsed += clampedDt;
      const impactAt = 0.36;
      if (!this.gavel.impactFired && this.gavel.elapsed >= impactAt) {
        this.gavel.impactFired = true;
        this.shakeTime = 0.32;
        this.shakeIntensity = 9;
        this.spawnImpactBurst(this.width * 0.5, this.height * 0.5);
        this.gavel.onImpact?.();
      }
      if (this.gavel.elapsed >= this.gavel.duration) {
        this.gavel.active = false;
        const cb = this.gavel.onComplete;
        this.gavel.onComplete = undefined;
        cb?.();
      }
    }
  }

  render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    if (this.shakeTime > 0) {
      const mag = (this.shakeTime / 0.32) * this.shakeIntensity;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    // Background mahogany courtroom desk
    if (this.bgImg && this.bgImg.naturalWidth > 0) {
      const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
      const viewAspect = w / h;
      let drawW = w;
      let drawH = h;
      let offsetX = 0;
      let offsetY = 0;
      if (viewAspect > imgAspect) {
        drawW = w;
        drawH = w / imgAspect;
        offsetY = (h - drawH) * 0.5;
      } else {
        drawH = h;
        drawW = h * imgAspect;
        offsetX = (w - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImg, offsetX, offsetY, drawW, drawH);
    } else {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 80, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      grad.addColorStop(0, '#3a2417');
      grad.addColorStop(1, '#1c100a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle warm lamp breathing glow at top corners
    const pulse = 0.08 + Math.sin(this.time * 1.4) * 0.025;
    const lampLeft = ctx.createRadialGradient(w * 0.08, h * 0.08, 10, w * 0.08, h * 0.08, w * 0.38);
    lampLeft.addColorStop(0, `rgba(255, 214, 132, ${pulse})`);
    lampLeft.addColorStop(1, 'rgba(255, 214, 132, 0)');
    ctx.fillStyle = lampLeft;
    ctx.fillRect(0, 0, w, h);

    const lampRight = ctx.createRadialGradient(w * 0.92, h * 0.08, 10, w * 0.92, h * 0.08, w * 0.38);
    lampRight.addColorStop(0, `rgba(255, 214, 132, ${pulse})`);
    lampRight.addColorStop(1, 'rgba(255, 214, 132, 0)');
    ctx.fillStyle = lampRight;
    ctx.fillRect(0, 0, w, h);

    // Floating warm dust motes
    for (const m of this.motes) {
      const a = m.alpha * (0.65 + 0.35 * Math.sin(this.time * 1.8 + m.phase));
      ctx.fillStyle = `rgba(248, 223, 165, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gavel Slam & Verdict Seal overlay animation
    if (this.gavel.active) {
      this.renderGavelOverlay(ctx, w, h);
    }

    ctx.restore();
  }

  private renderGavelOverlay(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const t = this.gavel.elapsed;
    const impactAt = 0.36;
    const cx = w * 0.5;
    const cy = h * 0.5;

    // Dramatic dark vignette behind the slam
    const veilAlpha = Math.min(0.68, t * 2.4) * (t > 1.05 ? Math.max(0, 1 - (t - 1.05) / 0.2) : 1);
    ctx.fillStyle = `rgba(10, 16, 28, ${veilAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);

    // Wax verdict seal appears upon impact
    if (t >= impactAt) {
      const post = t - impactAt;
      const popScale = post < 0.14 ? 1.38 - (post / 0.14) * 0.38 : 1.0;
      const sealSize = Math.min(w, h) * 0.42 * popScale;

      // Shockwave ring
      if (post < 0.55) {
        const ringProg = post / 0.55;
        ctx.strokeStyle = `rgba(245, 210, 122, ${(1 - ringProg) * 0.85})`;
        ctx.lineWidth = 6 * (1 - ringProg);
        ctx.beginPath();
        ctx.arc(cx, cy, sealSize * 0.45 + ringProg * Math.min(w, h) * 0.28, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (this.sealImg && this.sealImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.08);
        ctx.drawImage(this.sealImg, -sealSize * 0.5, -sealSize * 0.5, sealSize, sealSize);
        ctx.restore();
      }

      // Crisp stamped caption below seal
      ctx.save();
      ctx.font = `700 ${Math.max(20, Math.round(Math.min(w, h) * 0.048))}px "Spectral", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f8e6bd';
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 10;
      ctx.fillText('VERDICT RECORDED', cx, cy + sealSize * 0.58 + 18);
      ctx.restore();
    }

    // Impact particles
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Gavel sprite swing animation
    if (this.gavelImg && this.gavelImg.naturalWidth > 0) {
      const gavelSize = Math.min(w, h) * 0.44;
      let rot = 0;
      let offsetY = 0;
      let alpha = 1;

      if (t < 0.18) {
        // Wind-up anticipation
        const p = t / 0.18;
        rot = -0.55 * p;
        offsetY = -44 * p;
      } else if (t < impactAt) {
        // Fast downward slam
        const p = (t - 0.18) / (impactAt - 0.18);
        const ease = p * p * p;
        rot = -0.55 + ease * 0.92;
        offsetY = -44 + ease * 58;
      } else if (t < 0.78) {
        // Slight wood rebound and hold
        const p = (t - impactAt) / 0.42;
        rot = 0.37 - Math.sin(p * Math.PI) * 0.14;
        offsetY = 14 - Math.sin(p * Math.PI) * 16;
      } else {
        // Smooth exit fade
        const p = (t - 0.78) / 0.47;
        rot = 0.28 - p * 0.22;
        offsetY = -p * 30;
        alpha = Math.max(0, 1 - p * 1.4);
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx + gavelSize * 0.34, cy - gavelSize * 0.08 + offsetY);
      ctx.rotate(rot);
      ctx.drawImage(this.gavelImg, -gavelSize * 0.65, -gavelSize * 0.55, gavelSize, gavelSize);
      ctx.restore();
    }
  }

  dispose(): void {
    window.removeEventListener('resize', this.resizeHandler);
  }
}

/**
 * Live tilting brass balance scale renderer for the Scoring Scales phase.
 * Uses smooth spring physics to tilt the beam toward the higher-scoring passage.
 */
export class BalanceScaleRenderer {
  private currentAngle = 0; // radians: negative = A heavier (left down), positive = B heavier (right down)
  private velocity = 0;
  private targetAngle = 0;

  setScores(scoreA: number, scoreB: number): void {
    const diff = scoreB - scoreA; // -12..+12
    const clamped = Math.max(-10, Math.min(10, diff));
    this.targetAngle = (clamped / 10) * 0.28; // max ~16 degrees tilt
  }

  step(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    const stiffness = 68;
    const damping = 9.5;
    const force = (this.targetAngle - this.currentAngle) * stiffness;
    this.velocity += force * clampedDt;
    this.velocity *= Math.exp(-damping * clampedDt);
    this.currentAngle += this.velocity * clampedDt;
  }

  drawTo(canvas: HTMLCanvasElement, scoreA: number, scoreB: number): void {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(220, Math.round(rect.width || 360));
    const h = Math.max(110, Math.round(rect.height || 135));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const baseBottom = h - 10;
    const pivotY = 28;
    const beamHalf = Math.min(w * 0.34, 132);

    // Pedestal base
    const brassGrad = ctx.createLinearGradient(cx - 38, pivotY, cx + 38, baseBottom);
    brassGrad.addColorStop(0, '#f3d484');
    brassGrad.addColorStop(0.5, '#c7963d');
    brassGrad.addColorStop(1, '#7a571c');

    ctx.fillStyle = brassGrad;
    ctx.beginPath();
    ctx.roundRect(cx - 34, baseBottom - 10, 68, 10, 4);
    ctx.fill();

    // Central column
    ctx.fillRect(cx - 5, pivotY + 4, 10, baseBottom - pivotY - 12);

    // Finial top
    ctx.beginPath();
    ctx.arc(cx, pivotY - 4, 7, 0, Math.PI * 2);
    ctx.fill();

    // Tilting beam endpoints
    const angle = this.currentAngle;
    const leftX = cx - Math.cos(angle) * beamHalf;
    const leftY = pivotY - Math.sin(angle) * beamHalf;
    const rightX = cx + Math.cos(angle) * beamHalf;
    const rightY = pivotY + Math.sin(angle) * beamHalf;

    // Crossbeam
    ctx.strokeStyle = '#e7c16a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftX, leftY);
    ctx.lineTo(rightX, rightY);
    ctx.stroke();

    // Pivot jewel
    ctx.fillStyle = '#fff0c2';
    ctx.beginPath();
    ctx.arc(cx, pivotY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Hanging pans (always vertical under gravity)
    const chainLen = Math.min(46, h * 0.34);
    const drawPan = (px: number, py: number, label: string, score: number, accent: string) => {
      const panY = py + chainLen;
      ctx.strokeStyle = 'rgba(232, 198, 118, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 22, panY);
      ctx.moveTo(px, py);
      ctx.lineTo(px + 22, panY);
      ctx.stroke();

      // Brass bowl
      ctx.fillStyle = '#d4a64a';
      ctx.beginPath();
      ctx.moveTo(px - 26, panY);
      ctx.quadraticCurveTo(px, panY + 18, px + 26, panY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f8df9c';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Score badge sitting on pan
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(px - 22, panY - 22, 44, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 12px "Spectral", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${label}: ${score}`, px, panY - 12);
    };

    drawPan(leftX, leftY, 'A', scoreA, scoreA > scoreB ? '#1f7a53' : '#2c4669');
    drawPan(rightX, rightY, 'B', scoreB, scoreB > scoreA ? '#1f7a53' : '#2c4669');
  }
}
