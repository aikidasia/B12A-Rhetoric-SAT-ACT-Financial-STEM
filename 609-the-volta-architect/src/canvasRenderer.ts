interface ShimmerWave {
  /** Normalized perimeter position [0, 1) */
  origin: number;
  progress: number;
  speed: number;
  intensity: number;
}

interface GoldMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

export class BlueprintCanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private vellumImg: HTMLImageElement | null = null;
  private cornerImg: HTMLImageElement | null = null;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;
  private waves: ShimmerWave[] = [];
  private motes: GoldMote[] = [];
  private onBorderInteract: (pitchIndex: number) => void;
  private pointerX = 640;
  private pointerY = 360;
  private lastMarginTrigger = 0;

  constructor(canvas: HTMLCanvasElement, onBorderInteract: (pitchIndex: number) => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for background canvas');
    }
    this.ctx = ctx;
    this.onBorderInteract = onBorderInteract;

    this.loadImages();
    this.resize();
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', this.handlePointerDown, { passive: true });
  }

  private loadImages(): void {
    const vellum = new Image();
    vellum.onload = () => {
      this.vellumImg = vellum;
    };
    vellum.src = 'assets/backgrounds/vellum_blueprint.png';

    const corner = new Image();
    corner.onload = () => {
      this.cornerImg = corner;
    };
    corner.src = 'assets/sprites/corner_flourish.png';
  }

  private handleResize = (): void => {
    this.resize();
  };

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private isNearGoldMargin(x: number, y: number): boolean {
    const band = 26;
    return x <= band || x >= this.width - band || y <= band || y >= this.height - band;
  }

  private handlePointerMove = (e: PointerEvent): void => {
    this.pointerX = e.clientX;
    this.pointerY = e.clientY;
    if (this.isNearGoldMargin(e.clientX, e.clientY)) {
      const now = performance.now();
      if (now - this.lastMarginTrigger > 320) {
        this.lastMarginTrigger = now;
        this.triggerBorderShimmer(e.clientX, e.clientY, 0.75, true);
      }
    }
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.pointerX = e.clientX;
    this.pointerY = e.clientY;
    if (this.isNearGoldMargin(e.clientX, e.clientY)) {
      this.triggerBorderShimmer(e.clientX, e.clientY, 1.0, true);
    }
  };

  getPointer(): { x: number; y: number } {
    return { x: this.pointerX, y: this.pointerY };
  }

  triggerBorderShimmer(clientX?: number, clientY?: number, intensity = 1.0, playChime = false): void {
    const x = clientX ?? this.width * 0.5;
    const y = clientY ?? 12;
    const origin = this.projectToPerimeter(x, y);
    this.waves.push({
      origin,
      progress: 0,
      speed: 0.42,
      intensity,
    });
    if (this.waves.length > 6) {
      this.waves.shift();
    }

    const moteCount = Math.round(6 + intensity * 8);
    for (let i = 0; i < moteCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 16 + Math.random() * 44;
      this.motes.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 10,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.55,
        size: 1.6 + Math.random() * 2.4,
      });
    }
    if (this.motes.length > 90) {
      this.motes.splice(0, this.motes.length - 90);
    }

    if (playChime) {
      const pitchIdx = Math.floor(origin * 12);
      this.onBorderInteract(pitchIdx);
    }
  }

  private projectToPerimeter(x: number, y: number): number {
    const pad = 10;
    const w = Math.max(1, this.width - pad * 2);
    const h = Math.max(1, this.height - pad * 2);
    const perim = 2 * (w + h);
    const dTop = Math.abs(y - pad);
    const dRight = Math.abs(x - (this.width - pad));
    const dBottom = Math.abs(y - (this.height - pad));
    const dLeft = Math.abs(x - pad);
    const minD = Math.min(dTop, dRight, dBottom, dLeft);
    if (minD === dTop) return Math.max(0, Math.min(w, x - pad)) / perim;
    if (minD === dRight) return (w + Math.max(0, Math.min(h, y - pad))) / perim;
    if (minD === dBottom) return (w + h + Math.max(0, Math.min(w, this.width - pad - x))) / perim;
    return (2 * w + h + Math.max(0, Math.min(h, this.height - pad - y))) / perim;
  }

  private samplePerimeter(t: number, pad: number): { x: number; y: number } {
    const norm = ((t % 1) + 1) % 1;
    const w = Math.max(1, this.width - pad * 2);
    const h = Math.max(1, this.height - pad * 2);
    const perim = 2 * (w + h);
    let dist = norm * perim;
    if (dist <= w) return { x: pad + dist, y: pad };
    dist -= w;
    if (dist <= h) return { x: pad + w, y: pad + dist };
    dist -= h;
    if (dist <= w) return { x: pad + w - dist, y: pad + h };
    dist -= w;
    return { x: pad, y: pad + h - dist };
  }

  update(dt: number): void {
    this.time += dt;

    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.progress += dt * w.speed;
      if (w.progress >= 1) {
        this.waves.splice(i, 1);
      }
    }

    for (let i = this.motes.length - 1; i >= 0; i--) {
      const m = this.motes[i];
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.vx *= 0.96;
      m.vy *= 0.96;
      if (m.life >= m.maxLife) {
        this.motes.splice(i, 1);
      }
    }
  }

  render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // 1. Warm vellum base
    ctx.fillStyle = '#f2e6ce';
    ctx.fillRect(0, 0, w, h);

    if (this.vellumImg && this.vellumImg.complete && this.vellumImg.naturalWidth > 0) {
      // Sample the clean interior parchment region (avoiding the baked corner filigree of the square sheet)
      const sx = 148;
      const sy = 148;
      const sw = this.vellumImg.naturalWidth - sx * 2;
      const sh = this.vellumImg.naturalHeight - sy * 2;
      const tileSize = 420;
      ctx.save();
      ctx.globalAlpha = 0.72;
      for (let ty = 0; ty < h; ty += tileSize) {
        for (let tx = 0; tx < w; tx += tileSize) {
          ctx.drawImage(this.vellumImg, sx, sy, sw, sh, tx, ty, tileSize, tileSize);
        }
      }
      ctx.restore();
    }

    // 2. Subtle architectural drafting grid
    const gridMinor = 32;
    const gridMajor = 128;
    ctx.save();
    ctx.strokeStyle = 'rgba(118, 92, 60, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = gridMinor; x < w; x += gridMinor) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = gridMinor; y < h; y += gridMinor) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(118, 92, 60, 0.14)';
    ctx.beginPath();
    for (let x = gridMajor; x < w; x += gridMajor) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = gridMajor; y < h; y += gridMajor) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Faint compass construction arcs in background
    const cx = w * 0.5;
    const cy = h * 0.52;
    const radius = Math.min(w, h) * 0.42;
    ctx.strokeStyle = 'rgba(184, 136, 46, 0.11)';
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 3. Gold-leaf double-line margin border
    const outerPad = 10;
    const innerPad = 16;
    const pulse = 0.55 + 0.15 * Math.sin(this.time * 1.4);

    ctx.save();
    ctx.strokeStyle = `rgba(184, 136, 46, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(outerPad, outerPad, w - outerPad * 2, h - outerPad * 2);

    ctx.strokeStyle = 'rgba(128, 92, 34, 0.42)';
    ctx.lineWidth = 1;
    ctx.strokeRect(innerPad, innerPad, w - innerPad * 2, h - innerPad * 2);

    // 4. Shimmering gold-leaf margin waves
    for (const wave of this.waves) {
      const alpha = (1 - wave.progress) * wave.intensity;
      const spread = 0.09 + wave.progress * 0.18;
      const p1 = this.samplePerimeter(wave.origin + wave.progress * 0.35, outerPad);
      const p2 = this.samplePerimeter(wave.origin - wave.progress * 0.35, outerPad);

      for (const pt of [p1, p2]) {
        const grad = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, 46 * spread * 4);
        grad.addColorStop(0, `rgba(255, 240, 178, ${0.85 * alpha})`);
        grad.addColorStop(0.45, `rgba(227, 188, 99, ${0.42 * alpha})`);
        grad.addColorStop(1, 'rgba(227, 188, 99, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 46 * spread * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. Four illuminated corner flourishes
    if (this.cornerImg && this.cornerImg.complete && this.cornerImg.naturalWidth > 0) {
      const size = Math.max(46, Math.min(82, Math.min(w, h) * 0.11));
      const cPad = 4;

      // Top-left
      ctx.drawImage(this.cornerImg, cPad, cPad, size, size);

      // Top-right (mirrored X)
      ctx.save();
      ctx.translate(w - cPad, cPad);
      ctx.scale(-1, 1);
      ctx.drawImage(this.cornerImg, 0, 0, size, size);
      ctx.restore();

      // Bottom-left (mirrored Y)
      ctx.save();
      ctx.translate(cPad, h - cPad);
      ctx.scale(1, -1);
      ctx.drawImage(this.cornerImg, 0, 0, size, size);
      ctx.restore();

      // Bottom-right (mirrored X & Y)
      ctx.save();
      ctx.translate(w - cPad, h - cPad);
      ctx.scale(-1, -1);
      ctx.drawImage(this.cornerImg, 0, 0, size, size);
      ctx.restore();
    }

    // 6. Golden ink motes
    for (const m of this.motes) {
      const t = m.life / m.maxLife;
      const a = Math.sin(t * Math.PI) * 0.85;
      ctx.fillStyle = `rgba(232, 194, 96, ${a})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  dispose(): void {
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerdown', this.handlePointerDown);
  }
}
