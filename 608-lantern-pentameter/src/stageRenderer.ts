interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: number;
  kind: 'ember' | 'ink' | 'gold' | 'dust';
}

export class StageRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;

  private bgImg: HTMLImageElement;
  private lanternImg: HTMLImageElement;
  private quillImg: HTMLImageElement;
  private footlightImg: HTMLImageElement;

  private particles: EmberParticle[] = [];
  private footlightBlaze = 0;
  private footlightTarget = 0.22;
  private deskGlowPulse = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;

    this.bgImg = this.loadImg('assets/backgrounds/stage_desk.png');
    this.lanternImg = this.loadImg('assets/sprites/lantern.png');
    this.quillImg = this.loadImg('assets/sprites/quill_inkwell.png');
    this.footlightImg = this.loadImg('assets/sprites/footlight.png');

    this.resize();
    this.seedDustMotes();
  }

  private loadImg(src: string): HTMLImageElement {
    const img = new Image();
    img.src = src;
    return img;
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private seedDustMotes(): void {
    this.particles = [];
    for (let i = 0; i < 24; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 10,
        vy: -4 - Math.random() * 10,
        life: Math.random() * 6,
        maxLife: 5 + Math.random() * 5,
        size: 1.5 + Math.random() * 2.2,
        hue: 38 + Math.random() * 14,
        kind: 'dust',
      });
    }
  }

  setFootlightBlaze(active: boolean): void {
    this.footlightTarget = active ? 1.0 : 0.22;
    if (active) {
      for (let i = 0; i < 55; i++) {
        const fx = (0.1 + Math.random() * 0.8) * this.width;
        const fy = this.height - 16 - Math.random() * 26;
        this.particles.push({
          x: fx,
          y: fy,
          vx: (Math.random() - 0.5) * 75,
          vy: -90 - Math.random() * 190,
          life: 0,
          maxLife: 1.1 + Math.random() * 1.4,
          size: 2.5 + Math.random() * 4.5,
          hue: 36 + Math.random() * 18,
          kind: 'gold',
        });
      }
    }
  }

  pulseDeskGlow(): void {
    this.deskGlowPulse = 1.0;
  }

  /** Burst tiny quill spark embers off a trochaic beat letter */
  spawnQuillEmbers(x: number, y: number, count = 26): void {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7 + (Math.random() - 0.5) * 1.4;
      const speed = 55 + Math.random() * 175;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 28,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.65,
        size: 2 + Math.random() * 3.5,
        hue: 16 + Math.random() * 30,
        kind: 'ember',
      });
    }
  }

  /** Warm amber burst on stressed iambic DUM beat */
  spawnBeatSparks(x: number, y: number, count = 12): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * 85;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        life: 0,
        maxLife: 0.4 + Math.random() * 0.4,
        size: 1.8 + Math.random() * 2.6,
        hue: 40 + Math.random() * 14,
        kind: 'gold',
      });
    }
  }

  /** Ink-spill flourish sparkles near the margin note */
  spawnInkFlourish(x: number, y: number): void {
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 105;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 15,
        life: 0,
        maxLife: 0.5 + Math.random() * 0.55,
        size: 2 + Math.random() * 3.2,
        hue: i % 3 === 0 ? 44 : 265,
        kind: i % 3 === 0 ? 'gold' : 'ink',
      });
    }
  }

  update(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.time += clampedDt;
    this.footlightBlaze += (this.footlightTarget - this.footlightBlaze) * Math.min(1, clampedDt * 4.5);
    this.deskGlowPulse = Math.max(0, this.deskGlowPulse - clampedDt * 1.8);

    // Continuous rising embers when footlights are blazing
    if (this.footlightBlaze > 0.65 && Math.random() < clampedDt * 22) {
      this.particles.push({
        x: (0.12 + Math.random() * 0.76) * this.width,
        y: this.height - 20,
        vx: (Math.random() - 0.5) * 35,
        vy: -70 - Math.random() * 120,
        life: 0,
        maxLife: 1.1 + Math.random() * 1.1,
        size: 2 + Math.random() * 3.2,
        hue: 35 + Math.random() * 18,
        kind: 'gold',
      });
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clampedDt;
      if (p.kind === 'dust') {
        p.x += (p.vx + Math.sin(this.time * 0.8 + i) * 5) * clampedDt;
        p.y += p.vy * clampedDt;
        if (p.y < -12 || p.life >= p.maxLife) {
          p.x = Math.random() * this.width;
          p.y = this.height + 8;
          p.life = 0;
        }
      } else {
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        if (p.kind === 'ember') {
          p.vy += 120 * clampedDt;
          p.vx *= 0.97;
        } else if (p.kind === 'gold') {
          p.vy += 20 * clampedDt;
          p.vx *= 0.98;
        } else {
          p.vy += 65 * clampedDt;
        }
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
    }

    // Cap particle count for mobile smoothness
    if (this.particles.length > 180) {
      this.particles.splice(24, this.particles.length - 180);
    }
  }

  render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // 1. Dark oak stage desk background (cover-fit)
    if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const scale = Math.max(w / this.bgImg.naturalWidth, h / this.bgImg.naturalHeight);
      const dw = this.bgImg.naturalWidth * scale;
      const dh = this.bgImg.naturalHeight * scale;
      ctx.drawImage(this.bgImg, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
    } else {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      grad.addColorStop(0, '#3a2213');
      grad.addColorStop(1, '#140a05');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Flickering warm lantern light pools in upper corners
    const flickerA = 0.88 + Math.sin(this.time * 4.7) * 0.06 + Math.sin(this.time * 11.3) * 0.04;
    const flickerB = 0.88 + Math.cos(this.time * 5.2) * 0.06 + Math.sin(this.time * 9.7) * 0.04;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    const leftGlow = ctx.createRadialGradient(w * 0.1, h * 0.1, 10, w * 0.1, h * 0.1, Math.max(w, h) * 0.42);
    leftGlow.addColorStop(0, `rgba(255, 198, 92, ${0.32 * flickerA})`);
    leftGlow.addColorStop(0.45, `rgba(235, 134, 42, ${0.14 * flickerA})`);
    leftGlow.addColorStop(1, 'rgba(235, 134, 42, 0)');
    ctx.fillStyle = leftGlow;
    ctx.fillRect(0, 0, w, h);

    const rightGlow = ctx.createRadialGradient(w * 0.9, h * 0.1, 10, w * 0.9, h * 0.1, Math.max(w, h) * 0.42);
    rightGlow.addColorStop(0, `rgba(255, 198, 92, ${0.32 * flickerB})`);
    rightGlow.addColorStop(0.45, `rgba(235, 134, 42, ${0.14 * flickerB})`);
    rightGlow.addColorStop(1, 'rgba(235, 134, 42, 0)');
    ctx.fillStyle = rightGlow;
    ctx.fillRect(0, 0, w, h);

    // Center parchment glow pulse when locking SVO or completing a line
    if (this.deskGlowPulse > 0.01) {
      const centerGlow = ctx.createRadialGradient(w * 0.5, h * 0.5, 30, w * 0.5, h * 0.5, w * 0.45);
      centerGlow.addColorStop(0, `rgba(255, 215, 120, ${0.28 * this.deskGlowPulse})`);
      centerGlow.addColorStop(1, 'rgba(255, 180, 60, 0)');
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();

    // 3. Decorative side desk props on wider screens (lantern & quill/inkwell)
    if (w >= 960) {
      const propSize = Math.min(108, w * 0.085);
      if (this.lanternImg.complete && this.lanternImg.naturalWidth > 0) {
        const bob = Math.sin(this.time * 1.9) * 2;
        ctx.drawImage(this.lanternImg, 18, h * 0.5 - propSize * 0.65 + bob, propSize, propSize);
      }
      if (this.quillImg.complete && this.quillImg.naturalWidth > 0) {
        ctx.drawImage(this.quillImg, w - propSize - 18, h * 0.56 - propSize * 0.5, propSize, propSize);
      }
    }

    // 4. Golden Footlights along the bottom of the stage desk
    const lightCount = w < 640 ? 3 : 5;
    const footSize = w < 640 ? 44 : h < 500 ? 42 : 62;
    const span = w * 0.72;
    const startX = (w - span) * 0.5;
    const step = lightCount > 1 ? span / (lightCount - 1) : 0;
    const footY = h - footSize * 0.78;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < lightCount; i++) {
      const cx = startX + i * step;
      const phaseFlicker = 0.9 + Math.sin(this.time * 6.3 + i * 1.7) * 0.1;
      const intensity = this.footlightBlaze * phaseFlicker;

      // Upward golden volumetric beam
      const beamH = (90 + 260 * intensity) * (h / 720);
      const beamW = (55 + 115 * intensity);
      const beamGrad = ctx.createRadialGradient(cx, h - 8, 6, cx, h - beamH * 0.35, beamH);
      beamGrad.addColorStop(0, `rgba(255, 224, 130, ${0.42 + 0.52 * intensity})`);
      beamGrad.addColorStop(0.4, `rgba(248, 174, 58, ${0.14 + 0.34 * intensity})`);
      beamGrad.addColorStop(1, 'rgba(248, 150, 30, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(cx - beamW * 0.32, h);
      ctx.lineTo(cx - beamW, h - beamH);
      ctx.lineTo(cx + beamW, h - beamH);
      ctx.lineTo(cx + beamW * 0.32, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    if (this.footlightImg.complete && this.footlightImg.naturalWidth > 0) {
      for (let i = 0; i < lightCount; i++) {
        const cx = startX + i * step;
        ctx.drawImage(this.footlightImg, cx - footSize * 0.5, footY, footSize, footSize);
      }
    }

    // 5. Particles (dust motes, quill spark embers, ink flourishes, golden finale sparks)
    ctx.save();
    for (const p of this.particles) {
      const t = p.life / p.maxLife;
      const alpha = p.kind === 'dust' ? Math.sin(t * Math.PI) * 0.42 : (1 - t);
      if (alpha <= 0.01) continue;

      if (p.kind === 'ink') {
        ctx.fillStyle = `rgba(48, 28, 56, ${alpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalCompositeOperation = 'lighter';
        const r = p.size * (p.kind === 'ember' ? 1.5 - t * 0.6 : 1);
        const grad = ctx.createRadialGradient(p.x, p.y, 0.2, p.x, p.y, r * 2.4);
        grad.addColorStop(0, `hsla(${p.hue}, 100%, 78%, ${alpha})`);
        grad.addColorStop(0.5, `hsla(${p.hue - 10}, 95%, 54%, ${alpha * 0.75})`);
        grad.addColorStop(1, `hsla(${p.hue - 20}, 90%, 40%, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    ctx.restore();
  }
}
