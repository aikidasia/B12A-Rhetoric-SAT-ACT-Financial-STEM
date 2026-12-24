interface InkLobe {
  angle: number;
  dist: number;
  radiusRatio: number;
  phase: number;
}

interface InkBloom {
  xNorm: number;
  yNorm: number;
  color: string;
  targetRadius: number;
  currentRadius: number;
  alpha: number;
  targetAlpha: number;
  rotation: number;
  spin: number;
  age: number;
  lobes: InkLobe[];
}

interface ResonanceWave {
  xNorm: number;
  yNorm: number;
  color: string;
  goldColor: string;
  radius: number;
  maxRadius: number;
  alpha: number;
  age: number;
  duration: number;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export class GalleryCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement;
  private bgReady = false;

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;

  private currentMood: [number, number, number] = [44, 74, 107];
  private targetMood: [number, number, number] = [44, 74, 107];
  private moodFlash = 0;

  private blooms: InkBloom[] = [];
  private waves: ResonanceWave[] = [];
  private motes: DustMote[] = [];

  private resizeHandler: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D gallery canvas context');
    }
    this.ctx = ctx;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/backgrounds/gallery_wall.png';

    this.initMotes();
    this.seedAmbientWash();

    this.resizeHandler = () => this.resize();
    window.addEventListener('resize', this.resizeHandler);
    this.resize();
  }

  private initMotes(): void {
    this.motes = [];
    for (let i = 0; i < 34; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.008,
        size: 1.2 + Math.random() * 2.4,
        alpha: 0.16 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private seedAmbientWash(): void {
    this.blooms = [];
    this.addInkBloom(0.12, 0.22, '#2c4a6b', 0.24, 0.14);
    this.addInkBloom(0.88, 0.78, '#704966', 0.26, 0.14);
  }

  public resetGallery(): void {
    this.waves = [];
    this.moodFlash = 0;
    this.setMood('#2c4a6b');
    this.seedAmbientWash();
  }

  public setMood(hexColor: string): void {
    this.targetMood = hexToRgb(hexColor);
  }

  public addInkBloom(
    xNorm: number,
    yNorm: number,
    color: string,
    radiusFactor = 0.26,
    targetAlpha = 0.22
  ): void {
    const lobes: InkLobe[] = [];
    const lobeCount = 7;
    for (let i = 0; i < lobeCount; i++) {
      lobes.push({
        angle: (i / lobeCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.4,
        dist: 0.24 + Math.random() * 0.32,
        radiusRatio: 0.52 + Math.random() * 0.36,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.blooms.push({
      xNorm,
      yNorm,
      color,
      targetRadius: radiusFactor,
      currentRadius: 0.02,
      alpha: 0.01,
      targetAlpha,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() < 0.5 ? -1 : 1) * (0.04 + Math.random() * 0.05),
      age: 0,
      lobes,
    });

    // Cap total persistent blooms so rendering stays crisp and fast on mobile
    if (this.blooms.length > 18) {
      this.blooms.shift();
    }
  }

  public triggerResonanceShock(
    color: string,
    goldColor = '#c99b44',
    xNorm = 0.5,
    yNorm = 0.5,
    strong = true
  ): void {
    this.setMood(color);
    this.moodFlash = strong ? 0.28 : 0.14;

    const ringCount = strong ? 3 : 2;
    for (let i = 0; i < ringCount; i++) {
      this.waves.push({
        xNorm,
        yNorm,
        color,
        goldColor,
        radius: 10 + i * 18,
        maxRadius: Math.hypot(this.width, this.height) * (strong ? 0.72 : 0.48),
        alpha: strong ? 0.65 - i * 0.14 : 0.42 - i * 0.12,
        age: -i * 0.12,
        duration: strong ? 1.55 : 1.05,
      });
    }
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  public step(dt: number): void {
    const clamped = Math.min(Math.max(dt, 0), 0.1);
    this.time += clamped;

    // Smoothly interpolate gallery mood lighting
    const lerp = 1 - Math.exp(-clamped * 2.4);
    for (let i = 0; i < 3; i++) {
      this.currentMood[i] += (this.targetMood[i] - this.currentMood[i]) * lerp;
    }
    this.moodFlash = Math.max(0, this.moodFlash - clamped * 0.45);

    // Update swirling ink blooms
    for (const b of this.blooms) {
      b.age += clamped;
      b.rotation += b.spin * clamped;
      b.currentRadius += (b.targetRadius - b.currentRadius) * (1 - Math.exp(-clamped * 1.9));
      b.alpha += (b.targetAlpha - b.alpha) * (1 - Math.exp(-clamped * 2.2));
    }

    // Update resonance shockwaves
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.age += clamped;
      if (w.age >= w.duration) {
        this.waves.splice(i, 1);
      }
    }

    // Update drifting gold-leaf dust motes
    for (const m of this.motes) {
      m.x += (m.vx + Math.sin(this.time * 0.6 + m.phase) * 0.003) * clamped;
      m.y += m.vy * clamped;
      if (m.y < -0.05) {
        m.y = 1.05;
        m.x = Math.random();
      }
      if (m.x < -0.05) m.x = 1.05;
      if (m.x > 1.05) m.x = -0.05;
    }
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const minDim = Math.min(w, h);

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Base warm archival parchment fill
    ctx.fillStyle = '#f5eee0';
    ctx.fillRect(0, 0, w, h);

    // Draw generated gallery wall background (cover fit)
    if (this.bgReady && this.bgImage.naturalWidth > 0) {
      const imgAspect = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
      const viewAspect = w / h;
      let drawW = w;
      let drawH = h;
      let drawX = 0;
      let drawY = 0;
      if (viewAspect > imgAspect) {
        drawH = w / imgAspect;
        drawY = (h - drawH) * 0.5;
      } else {
        drawW = h * imgAspect;
        drawX = (w - drawW) * 0.5;
      }
      ctx.drawImage(this.bgImage, drawX, drawY, drawW, drawH);
    }

    // Swirling procedural ink-bleed washes on gallery walls
    for (const b of this.blooms) {
      const [r, g, bl] = hexToRgb(b.color);
      const cx = b.xNorm * w;
      const cy = b.yNorm * h;
      const baseR = b.currentRadius * Math.max(w, h) * 0.72;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(b.rotation);

      for (const lobe of b.lobes) {
        const wobble = Math.sin(this.time * 0.55 + lobe.phase) * 0.06;
        const lx = Math.cos(lobe.angle) * baseR * (lobe.dist + wobble);
        const ly = Math.sin(lobe.angle) * baseR * (lobe.dist + wobble);
        const lr = baseR * lobe.radiusRatio;

        const grad = ctx.createRadialGradient(lx, ly, lr * 0.08, lx, ly, lr);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${bl}, ${b.alpha * 0.85})`);
        grad.addColorStop(0.6, `rgba(${r}, ${g}, ${bl}, ${b.alpha * 0.42})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${bl}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Subtle atmospheric mood wash around edges
    const [mr, mg, mb] = this.currentMood;
    const moodGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, minDim * 0.2, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    moodGrad.addColorStop(0, `rgba(${Math.round(mr)}, ${Math.round(mg)}, ${Math.round(mb)}, ${0.02 + this.moodFlash * 0.25})`);
    moodGrad.addColorStop(1, `rgba(${Math.round(mr)}, ${Math.round(mg)}, ${Math.round(mb)}, ${0.14 + this.moodFlash * 0.3})`);
    ctx.fillStyle = moodGrad;
    ctx.fillRect(0, 0, w, h);

    // Resonance Shockwave concentric rings
    for (const wave of this.waves) {
      if (wave.age < 0) continue;
      const t = Math.min(1, wave.age / wave.duration);
      const easeOut = 1 - Math.pow(1 - t, 3);
      const radius = 24 + easeOut * wave.maxRadius;
      const fade = (1 - t) * wave.alpha;
      const cx = wave.xNorm * w;
      const cy = wave.yNorm * h;
      const [wr, wg, wb] = hexToRgb(wave.color);
      const [gr, gg, gb] = hexToRgb(wave.goldColor);

      // Soft pigment halo ring
      ctx.strokeStyle = `rgba(${wr}, ${wg}, ${wb}, ${fade * 0.6})`;
      ctx.lineWidth = Math.max(1.5, (1 - t) * 10);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Crisp gold-leaf harmonic ring
      ctx.strokeStyle = `rgba(${gr}, ${gg}, ${gb}, ${fade * 0.9})`;
      ctx.lineWidth = Math.max(1, (1 - t) * 3);
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.96, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Ambient gold-leaf dust motes
    for (const m of this.motes) {
      const twinkle = 0.55 + 0.45 * Math.sin(this.time * 1.4 + m.phase);
      ctx.fillStyle = `rgba(196, 154, 72, ${m.alpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  public dispose(): void {
    window.removeEventListener('resize', this.resizeHandler);
  }
}
