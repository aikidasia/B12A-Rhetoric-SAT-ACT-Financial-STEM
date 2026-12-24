import { ROOTS, WORDS } from '../data/lexicon';
import type { GameMode, GameScreen, MorphemeRoot, WordEntry } from '../types';

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  tint: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  sparkle: boolean;
}

interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
}

interface BeamAnim {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number;
  color: string;
  wordId: string;
}

export interface AtlasHitTarget {
  type: 'root' | 'word';
  id: string;
  x: number;
  y: number;
  radius: number;
}

export class StarfieldRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;

  private stars: Star[] = [];
  private particles: Particle[] = [];
  private rings: ShockRing[] = [];
  private beamAnims: BeamAnim[] = [];

  private bgImg: HTMLImageElement | null = null;
  private ringImg: HTMLImageElement | null = null;
  private sealImg: HTMLImageElement | null = null;

  // Render state driven by main controller
  public screen: GameScreen = 'title';
  public mode: GameMode = 'forge';
  public chapterId = 'light_belief';
  public forgedIds: Set<string> = new Set();
  public selectedAtlasNodeId: string | null = null;
  public hoveredAtlasNodeId: string | null = null;
  public atlasFilterChapter: string | 'all' = 'all';

  // Drag tether state
  public dragTether: { fromX: number; fromY: number; toX: number; toY: number; color: string } | null = null;

  // Cached crucible screen center for forge visual ring
  public crucibleCenter = { x: 640, y: 340, radius: 96 };

  // Hit targets updated each atlas frame
  private atlasTargets: AtlasHitTarget[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to acquire 2D context');
    this.ctx = ctx;

    this.initStars();
    this.loadAssets();
    this.resize();
  }

  private initStars(): void {
    const tints = ['#F4EFE6', '#F4EFE6', '#E5B84B', '#C9A86A', '#9DB2CE'];
    this.stars = [];
    for (let i = 0; i < 110; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.6 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.6,
        tint: tints[i % tints.length],
      });
    }
  }

  private loadAssets(): void {
    const load = (src: string, onLoad: (img: HTMLImageElement) => void) => {
      const img = new Image();
      img.onload = () => onLoad(img);
      img.src = src;
    };
    load('assets/backgrounds/atlas_bg.png', (img) => {
      this.bgImg = img;
    });
    load('assets/sprites/crucible_ring.png', (img) => {
      this.ringImg = img;
    });
    load('assets/sprites/star_seal.png', (img) => {
      this.sealImg = img;
    });
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  public triggerGoldBurst(x: number, y: number, count = 34): void {
    const colors = ['#F7D57E', '#E5B84B', '#F4EFE6', '#FFF3C4', '#D99B52'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 55 + Math.random() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.6,
        size: 1.8 + Math.random() * 3.4,
        color: colors[i % colors.length],
        sparkle: i % 3 === 0,
      });
    }
    this.rings.push({
      x,
      y,
      radius: 22,
      maxRadius: Math.min(this.width, this.height) * 0.26,
      life: 0,
      maxLife: 0.72,
      color: '#E5B84B',
      lineWidth: 2.5,
    });
    this.rings.push({
      x,
      y,
      radius: 14,
      maxRadius: Math.min(this.width, this.height) * 0.16,
      life: 0,
      maxLife: 0.55,
      color: '#F4EFE6',
      lineWidth: 1.5,
    });
  }

  public triggerShadowPulse(x: number, y: number): void {
    this.rings.push({
      x,
      y,
      radius: 28,
      maxRadius: 135,
      life: 0,
      maxLife: 0.55,
      color: '#7D6FA3',
      lineWidth: 2,
    });
    for (let i = 0; i < 14; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 25 + Math.random() * 65;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25,
        size: 1.5 + Math.random() * 2,
        color: '#8D80B8',
        sparkle: false,
      });
    }
  }

  public triggerConstellationSnap(wordId: string): void {
    const pos = this.getWordPositionForForge(wordId);
    if (!pos) return;
    this.beamAnims.push({
      fromX: pos.rootX,
      fromY: pos.rootY,
      toX: pos.wordX,
      toY: pos.wordY,
      progress: 0,
      color: '#F7D57E',
      wordId,
    });
    this.triggerGoldBurst(pos.wordX, pos.wordY, 22);
  }

  public update(dt: number): void {
    const clamped = Math.min(Math.max(dt, 0), 0.1);
    this.time += clamped;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clamped;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * clamped;
      p.y += p.vy * clamped;
      p.vx *= 0.96;
      p.vy *= 0.96;
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life += clamped;
      if (r.life >= r.maxLife) {
        this.rings.splice(i, 1);
        continue;
      }
      const t = r.life / r.maxLife;
      const ease = 1 - Math.pow(1 - t, 3);
      r.radius = 18 + (r.maxRadius - 18) * ease;
    }

    for (let i = this.beamAnims.length - 1; i >= 0; i--) {
      const b = this.beamAnims[i];
      b.progress = Math.min(1, b.progress + clamped * 2.2);
      if (b.progress >= 1) {
        this.beamAnims.splice(i, 1);
      }
    }
  }

  public hitTestAtlas(clientX: number, clientY: number): AtlasHitTarget | null {
    if (this.mode !== 'atlas' || this.screen !== 'playing') return null;
    for (let i = this.atlasTargets.length - 1; i >= 0; i--) {
      const t = this.atlasTargets[i];
      const dx = clientX - t.x;
      const dy = clientY - t.y;
      if (dx * dx + dy * dy <= (t.radius + 12) * (t.radius + 12)) {
        return t;
      }
    }
    return null;
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep Obsidian Base + Raster Atlas Backdrop
    ctx.fillStyle = '#0B0D14';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgImg) {
      const scale = Math.max(this.width / this.bgImg.width, this.height / this.bgImg.height);
      const dw = this.bgImg.width * scale;
      const dh = this.bgImg.height * scale;
      const dx = (this.width - dw) * 0.5;
      const dy = (this.height - dh) * 0.5;
      ctx.save();
      ctx.globalAlpha = this.mode === 'atlas' ? 0.52 : 0.38;
      ctx.drawImage(this.bgImg, dx, dy, dw, dh);
      ctx.restore();
    }

    // Subtle radial vignette so gold glows crisply
    const vig = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.48,
      Math.min(this.width, this.height) * 0.14,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.72,
    );
    vig.addColorStop(0, 'rgba(18, 21, 32, 0.12)');
    vig.addColorStop(1, 'rgba(7, 9, 14, 0.78)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Twinkling Stars
    this.drawStars(ctx);

    // 3. Subtle Celestial Astrolabe Grid
    this.drawAstrolabeGrid(ctx);

    // 4. Mode-specific Canvas Layer
    if (this.screen === 'title') {
      this.drawTitleConstellation(ctx);
    } else if (this.mode === 'forge') {
      this.drawForgeBackdropConstellation(ctx);
      this.drawCrucibleAstrolabe(ctx);
      this.drawDragTether(ctx);
    } else if (this.mode === 'atlas') {
      this.drawFullConstellationAtlas(ctx);
    } else if (this.mode === 'excavate') {
      this.drawExcavateAmbientRings(ctx);
    }

    // 5. Beam Animations, Shock Rings, and Shimmer Particles
    this.drawBeamAnims(ctx);
    this.drawRings(ctx);
    this.drawParticles(ctx);

    ctx.restore();
  }

  private drawStars(ctx: CanvasRenderingContext2D): void {
    for (const s of this.stars) {
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase));
      ctx.globalAlpha = twinkle * 0.75;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawAstrolabeGrid(ctx: CanvasRenderingContext2D): void {
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const baseR = Math.min(this.width, this.height) * 0.42;

    ctx.save();
    ctx.strokeStyle = 'rgba(229, 184, 75, 0.08)';
    ctx.lineWidth = 1;

    // Concentric celestial rings
    for (const mult of [0.55, 0.85, 1.15]) {
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * mult, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle cardinal meridians
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(this.width, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, this.height);
    ctx.stroke();

    // Slowly rotating dashed celestial ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.time * 0.035);
    ctx.setLineDash([4, 14]);
    ctx.strokeStyle = 'rgba(229, 184, 75, 0.14)';
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.96, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  private drawTitleConstellation(ctx: CanvasRenderingContext2D): void {
    const cx = this.width * 0.5;
    const cy = this.height * 0.48;
    const radius = Math.min(this.width, this.height) * 0.34;

    // Rotating ornate crucible ring behind title
    if (this.ringImg) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.time * 0.08);
      ctx.globalAlpha = 0.24;
      const size = radius * 1.9;
      ctx.drawImage(this.ringImg, -size * 0.5, -size * 0.5, size, size);
      ctx.restore();
    }

    // Animated golden demo constellation around perimeter
    const pts = ROOTS.map((root, i) => {
      const ang = (i / ROOTS.length) * Math.PI * 2 - Math.PI * 0.5 + Math.sin(this.time * 0.25 + i) * 0.04;
      return {
        root,
        x: cx + Math.cos(ang) * radius * 1.15,
        y: cy + Math.sin(ang) * radius * 0.78,
      };
    });

    ctx.save();
    ctx.strokeStyle = 'rgba(229, 184, 75, 0.22)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    for (const p of pts) {
      this.drawStarNode(ctx, p.x, p.y, 5, '#E5B84B', true);
      ctx.font = '600 12px "Space Mono", monospace';
      ctx.fillStyle = 'rgba(244, 239, 230, 0.45)';
      ctx.textAlign = 'center';
      ctx.fillText(p.root.label.toUpperCase(), p.x, p.y + 18);
    }
    ctx.restore();
  }

  private getWordPositionForForge(wordId: string): {
    rootX: number;
    rootY: number;
    wordX: number;
    wordY: number;
  } | null {
    const chWords = WORDS.filter((w) => w.chapterId === this.chapterId);
    const idx = chWords.findIndex((w) => w.id === wordId);
    if (idx < 0) return null;

    const cx = this.crucibleCenter.x;
    const cy = this.crucibleCenter.y;
    const rx = Math.min(this.width * 0.38, 360);
    const ry = Math.min(this.height * 0.3, 195);

    const chRoots = ROOTS.filter((r) => r.chapterId === this.chapterId);
    const word = chWords[idx];
    const rIdx = Math.max(0, chRoots.findIndex((r) => r.id === word.rootId));
    const side = rIdx % 2 === 0 ? -1 : 1;

    const rootX = cx + side * rx * 0.88;
    const rootY = cy - ry * 0.22 + (rIdx >= 2 ? ry * 0.55 : 0);

    const rootWords = chWords.filter((w) => w.rootId === word.rootId);
    const localIdx = rootWords.findIndex((w) => w.id === wordId);
    const spread = (localIdx - (rootWords.length - 1) * 0.5) * 0.44;
    const baseAngle = side < 0 ? Math.PI : 0;
    const ang = baseAngle + spread;
    const dist = Math.min(this.width * 0.12, 105);

    const wordX = Math.max(66, Math.min(this.width - 66, rootX + Math.cos(ang) * dist * 0.72));
    const wordY = Math.max(96, Math.min(this.height - 135, rootY + Math.sin(ang) * dist * 1.15));
    return { rootX, rootY, wordX, wordY };
  }

  private drawForgeBackdropConstellation(ctx: CanvasRenderingContext2D): void {
    const chWords = WORDS.filter((w) => w.chapterId === this.chapterId);
    const chRoots = ROOTS.filter((r) => r.chapterId === this.chapterId);

    // Only draw side mini-constellations when screen has reasonable width (> 760px)
    if (this.width < 760) return;

    ctx.save();
    // Draw edges + forged word stars
    for (const w of chWords) {
      const pos = this.getWordPositionForForge(w.id);
      if (!pos) continue;
      const forged = this.forgedIds.has(w.id);

      ctx.beginPath();
      ctx.moveTo(pos.rootX, pos.rootY);
      ctx.lineTo(pos.wordX, pos.wordY);
      if (forged) {
        ctx.strokeStyle = 'rgba(229, 184, 75, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = 'rgba(229, 184, 75, 0.14)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 6]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      if (forged) {
        this.drawStarNode(ctx, pos.wordX, pos.wordY, 4.2, '#F7D57E', true);
        ctx.font = '600 11px "Spectral", serif';
        ctx.fillStyle = 'rgba(244, 239, 230, 0.82)';
        ctx.textAlign = 'center';
        ctx.fillText(w.word, pos.wordX, pos.wordY + 15);
      } else {
        ctx.fillStyle = 'rgba(244, 239, 230, 0.22)';
        ctx.beginPath();
        ctx.arc(pos.wordX, pos.wordY, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw chapter root stars
    for (const r of chRoots) {
      const sampleWord = chWords.find((w) => w.rootId === r.id);
      if (!sampleWord) continue;
      const pos = this.getWordPositionForForge(sampleWord.id);
      if (!pos) continue;
      this.drawStarNode(ctx, pos.rootX, pos.rootY, 7.5, r.accentColor, true);
      ctx.font = '700 12px "Space Mono", monospace';
      ctx.fillStyle = '#E5B84B';
      ctx.textAlign = 'center';
      ctx.fillText(r.label.toUpperCase(), pos.rootX, pos.rootY - 13);
    }
    ctx.restore();
  }

  private drawCrucibleAstrolabe(ctx: CanvasRenderingContext2D): void {
    const { x, y, radius } = this.crucibleCenter;
    if (this.ringImg) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(this.time * 0.14);
      ctx.globalAlpha = 0.42;
      const size = radius * 2.45;
      ctx.drawImage(this.ringImg, -size * 0.5, -size * 0.5, size, size);
      ctx.restore();
    }

    // Soft ambient gold aura behind crucible
    const grad = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius * 1.35);
    grad.addColorStop(0, 'rgba(229, 184, 75, 0.14)');
    grad.addColorStop(1, 'rgba(229, 184, 75, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius * 1.35, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawDragTether(ctx: CanvasRenderingContext2D): void {
    if (!this.dragTether) return;
    const { fromX, fromY, toX, toY, color } = this.dragTether;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -this.time * 42;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();

    ctx.setLineDash([]);
    this.drawStarNode(ctx, toX, toY, 6, color, true);
    ctx.restore();
  }

  private drawFullConstellationAtlas(ctx: CanvasRenderingContext2D): void {
    this.atlasTargets = [];

    // Safe drawing area inside viewport (below top HUD, leaving space for side folio on desktop)
    const padTop = 98;
    const padBottom = 42;
    const padLeft = 44;
    const padRight = this.width >= 900 ? 310 : 44;
    const mapW = Math.max(260, this.width - padLeft - padRight);
    const mapH = Math.max(240, this.height - padTop - padBottom);

    const visibleRoots =
      this.atlasFilterChapter === 'all'
        ? ROOTS
        : ROOTS.filter((r) => r.chapterId === this.atlasFilterChapter);

    // Compute root positions (if filtered to 1 chapter, center & zoom those roots nicely!)
    const rootPos = new Map<string, { x: number; y: number; root: MorphemeRoot }>();
    if (this.atlasFilterChapter === 'all') {
      for (const r of visibleRoots) {
        rootPos.set(r.id, {
          x: padLeft + r.ax * mapW,
          y: padTop + r.ay * mapH,
          root: r,
        });
      }
    } else {
      const count = visibleRoots.length;
      visibleRoots.forEach((r, idx) => {
        const frac = count === 1 ? 0.5 : (idx + 0.5) / count;
        const x = padLeft + mapW * (0.24 + frac * 0.52);
        const y = padTop + mapH * (count === 3 && idx === 1 ? 0.38 : 0.54);
        rootPos.set(r.id, { x, y, root: r });
      });
    }

    const scaleR = this.atlasFilterChapter === 'all' ? Math.min(mapW, mapH) * 1.24 : Math.min(mapW, mapH) * 1.5;
    const visibleWords = WORDS.filter((w) => rootPos.has(w.rootId));

    // 1. Draw constellation edges
    ctx.save();
    for (const w of visibleWords) {
      const rp = rootPos.get(w.rootId)!;
      const rad = (w.atlasAngle * Math.PI) / 180;
      const dist = w.atlasDist * scaleR;
      const wx = Math.max(padLeft + 26, Math.min(padLeft + mapW - 26, rp.x + Math.cos(rad) * dist));
      const wy = Math.max(padTop + 26, Math.min(padTop + mapH - 26, rp.y + Math.sin(rad) * dist));
      const forged = this.forgedIds.has(w.id);

      // Edge from primary root
      ctx.beginPath();
      ctx.moveTo(rp.x, rp.y);
      ctx.lineTo(wx, wy);
      if (forged) {
        ctx.strokeStyle = 'rgba(229, 184, 75, 0.72)';
        ctx.lineWidth = 2;
        ctx.shadowColor = 'rgba(229, 184, 75, 0.5)';
        ctx.shadowBlur = 8;
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = 'rgba(244, 239, 230, 0.14)';
        ctx.lineWidth = 1;
        ctx.shadowBlur = 0;
        ctx.setLineDash([4, 6]);
      }
      ctx.stroke();

      // Secondary root bridge (e.g. philosophy bridging phil + soph)
      if (w.secondaryRootId && rootPos.has(w.secondaryRootId)) {
        const rp2 = rootPos.get(w.secondaryRootId)!;
        ctx.beginPath();
        ctx.moveTo(rp2.x, rp2.y);
        ctx.lineTo(wx, wy);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;

      // Word node
      const isSelected = this.selectedAtlasNodeId === w.id;
      const isHovered = this.hoveredAtlasNodeId === w.id;
      if (forged) {
        this.drawStarNode(ctx, wx, wy, isSelected ? 7.5 : isHovered ? 6.5 : 5.2, '#F7D57E', true);
      } else {
        ctx.fillStyle = isHovered ? 'rgba(229, 184, 75, 0.4)' : 'rgba(244, 239, 230, 0.18)';
        ctx.beginPath();
        ctx.arc(wx, wy, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(229, 184, 75, 0.25)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      if (isSelected) {
        ctx.strokeStyle = '#F4EFE6';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(wx, wy, 13, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Word label
      ctx.font = forged ? '700 12px "Spectral", serif' : '400 11px "Space Mono", monospace';
      ctx.fillStyle = forged ? '#F4EFE6' : 'rgba(244, 239, 230, 0.34)';
      ctx.textAlign = 'center';
      ctx.fillText(forged ? w.word : '???', wx, wy + 18);

      this.atlasTargets.push({ type: 'word', id: w.id, x: wx, y: wy, radius: 14 });
    }

    // 2. Draw root stars on top
    for (const [id, rp] of rootPos) {
      const isSelected = this.selectedAtlasNodeId === id;
      const isHovered = this.hoveredAtlasNodeId === id;
      const forgedUnderRoot = WORDS.filter((w) => w.rootId === id && this.forgedIds.has(w.id)).length;
      const totalUnderRoot = WORDS.filter((w) => w.rootId === id).length;

      // Subtle seal glow if all words under root forged
      if (forgedUnderRoot === totalUnderRoot && this.sealImg) {
        ctx.save();
        ctx.globalAlpha = 0.25;
        ctx.drawImage(this.sealImg, rp.x - 24, rp.y - 24, 48, 48);
        ctx.restore();
      }

      this.drawStarNode(ctx, rp.x, rp.y, isSelected ? 11 : isHovered ? 10 : 8.5, rp.root.accentColor, true);

      if (isSelected) {
        ctx.strokeStyle = '#F4EFE6';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, 17, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Pill badge label
      const label = `${rp.root.label.toUpperCase()} (${forgedUnderRoot}/${totalUnderRoot})`;
      ctx.font = '700 11px "Space Mono", monospace';
      const tw = ctx.measureText(label).width;
      const bx = rp.x - tw * 0.5 - 7;
      const by = rp.y - 29;
      ctx.fillStyle = 'rgba(11, 13, 20, 0.86)';
      ctx.strokeStyle = 'rgba(229, 184, 75, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw + 14, 18, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F7D57E';
      ctx.textAlign = 'center';
      ctx.fillText(label, rp.x, by + 13);

      this.atlasTargets.push({ type: 'root', id, x: rp.x, y: rp.y, radius: 18 });
    }
    ctx.restore();
  }

  private drawExcavateAmbientRings(ctx: CanvasRenderingContext2D): void {
    if (!this.ringImg) return;
    ctx.save();
    ctx.translate(this.width * 0.5, this.height * 0.52);
    ctx.rotate(-this.time * 0.04);
    ctx.globalAlpha = 0.12;
    const size = Math.min(this.width, this.height) * 0.82;
    ctx.drawImage(this.ringImg, -size * 0.5, -size * 0.5, size, size);
    ctx.restore();
  }

  private drawStarNode(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    color: string,
    glow: boolean,
  ): void {
    ctx.save();
    if (glow) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius * 3.2);
      g.addColorStop(0, color);
      g.addColorStop(0.35, 'rgba(229, 184, 75, 0.35)');
      g.addColorStop(1, 'rgba(229, 184, 75, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, radius * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4-point crisp star diamond
    ctx.fillStyle = '#F4EFE6';
    ctx.beginPath();
    ctx.moveTo(x, y - radius * 1.35);
    ctx.lineTo(x + radius * 0.42, y - radius * 0.42);
    ctx.lineTo(x + radius * 1.35, y);
    ctx.lineTo(x + radius * 0.42, y + radius * 0.42);
    ctx.lineTo(x, y + radius * 1.35);
    ctx.lineTo(x - radius * 0.42, y + radius * 0.42);
    ctx.lineTo(x - radius * 1.35, y);
    ctx.lineTo(x - radius * 0.42, y - radius * 0.42);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawBeamAnims(ctx: CanvasRenderingContext2D): void {
    for (const b of this.beamAnims) {
      const ease = 1 - Math.pow(1 - b.progress, 3);
      const curX = b.fromX + (b.toX - b.fromX) * ease;
      const curY = b.fromY + (b.toY - b.fromY) * ease;
      ctx.save();
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 3;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(b.fromX, b.fromY);
      ctx.lineTo(curX, curY);
      ctx.stroke();
      this.drawStarNode(ctx, curX, curY, 6, '#FFF3C4', true);
      ctx.restore();
    }
  }

  private drawRings(ctx: CanvasRenderingContext2D): void {
    for (const r of this.rings) {
      const alpha = 1 - r.life / r.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      const alpha = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.sparkle) {
        ctx.translate(p.x, p.y);
        ctx.rotate(this.time * 4 + p.size);
        ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
