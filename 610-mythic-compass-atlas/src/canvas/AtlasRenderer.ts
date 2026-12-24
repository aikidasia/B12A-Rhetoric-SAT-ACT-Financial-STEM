import { ARCHETYPES, THRESHOLDS } from '../data/stories';
import type { ArchetypeId, GameSnapshot, ThresholdId } from '../types';

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  alpha: number;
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
}

export interface WheelGeometry {
  cx: number;
  cy: number;
  outerRadius: number;
  innerRadius: number;
  owlX: number;
  owlY: number;
  owlSize: number;
}

const SECTOR_COUNT = THRESHOLDS.length;
const SECTOR_ARC = (Math.PI * 2) / SECTOR_COUNT;
const TOP_ANGLE = -Math.PI / 2;

export class AtlasRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;

  private bgImg: HTMLImageElement | null = null;
  private owlImg: HTMLImageElement | null = null;
  private sealImg: HTMLImageElement | null = null;
  private medallionImgs = new Map<ArchetypeId, HTMLImageElement>();

  private stars: Star[] = [];
  private particles: Particle[] = [];
  private hoveredThreshold: ThresholdId | null = null;
  private dragHoverThreshold: ThresholdId | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = ctx;
    this.initStars();
    this.loadImages();
    this.resize();
  }

  private initStars(): void {
    this.stars = [];
    for (let i = 0; i < 85; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 1.6,
        alpha: 0.25 + Math.random() * 0.55,
      });
    }
  }

  private loadImages(): void {
    const loadImg = (src: string, onLoad: (img: HTMLImageElement) => void): void => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => onLoad(img);
      img.src = src;
    };

    loadImg('assets/backgrounds/celestial_atlas_bg.png', (img) => {
      this.bgImg = img;
    });
    loadImg('assets/sprites/clockwork_owl_sheet_4x1.png', (img) => {
      this.owlImg = img;
    });
    loadImg('assets/sprites/subversion_seal.png', (img) => {
      this.sealImg = img;
    });
    for (const arch of ARCHETYPES) {
      loadImg(arch.spritePath, (img) => {
        this.medallionImgs.set(arch.id, img);
      });
    }
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  public setHoveredThreshold(t: ThresholdId | null): void {
    this.hoveredThreshold = t;
  }

  public setDragHoverThreshold(t: ThresholdId | null): void {
    this.dragHoverThreshold = t;
  }

  public getWheelGeometry(screen: GameSnapshot['screen']): WheelGeometry {
    const isPortraitPhone = this.width <= 640 && this.height > this.width;
    if (screen === 'title') {
      const outerRadius = Math.min(this.width * 0.34, this.height * 0.38, 250);
      return {
        cx: this.width * 0.5,
        cy: this.height * 0.52,
        outerRadius,
        innerRadius: outerRadius * 0.28,
        owlX: Math.max(76, this.width * 0.5 - outerRadius - 56),
        owlY: Math.min(this.height - 80, this.height * 0.52 + outerRadius * 0.55),
        owlSize: Math.min(126, Math.max(78, outerRadius * 0.52)),
      };
    }

    if (isPortraitPhone) {
      const topSafe = 62;
      const availH = this.height * 0.38;
      const outerRadius = Math.min(this.width * 0.37, availH * 0.46, 145);
      const cx = this.width * 0.52;
      const cy = topSafe + outerRadius + 16;
      return {
        cx,
        cy,
        outerRadius,
        innerRadius: outerRadius * 0.28,
        owlX: Math.max(44, cx - outerRadius - 24),
        owlY: cy + outerRadius * 0.55,
        owlSize: Math.max(64, outerRadius * 0.52),
      };
    }

    // Landscape / Desktop: wheel sits in the left ~54% stage
    const deskWidth = Math.min(430, Math.max(260, this.width * 0.41));
    const stageWidth = Math.max(260, this.width - deskWidth - 28);
    const topSafe = this.height < 500 ? 48 : 66;
    const bottomSafe = this.height < 500 ? 48 : 66;
    const availH = Math.max(180, this.height - topSafe - bottomSafe);
    const outerRadius = Math.min(stageWidth * 0.42, availH * 0.47, 248);
    const cx = 14 + stageWidth * 0.52;
    const cy = topSafe + availH * 0.5;
    const owlSize = Math.min(124, Math.max(66, outerRadius * 0.5));
    const owlX = Math.max(owlSize * 0.56 + 10, cx - outerRadius - owlSize * 0.22);
    const owlY = Math.min(this.height - bottomSafe - owlSize * 0.3, cy + outerRadius * 0.62);

    return {
      cx,
      cy,
      outerRadius,
      innerRadius: outerRadius * 0.27,
      owlX,
      owlY,
      owlSize,
    };
  }

  public hitTestSector(
    clientX: number,
    clientY: number,
    wheelAngle: number,
    screen: GameSnapshot['screen'],
  ): ThresholdId | null {
    const geom = this.getWheelGeometry(screen);
    const dx = clientX - geom.cx;
    const dy = clientY - geom.cy;
    const dist = Math.hypot(dx, dy);
    if (dist < geom.innerRadius * 0.7 || dist > geom.outerRadius * 1.12) {
      return null;
    }
    const rawAngle = Math.atan2(dy, dx);
    let rel = rawAngle - (TOP_ANGLE + wheelAngle - SECTOR_ARC / 2);
    rel = ((rel % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const idx = Math.floor(rel / SECTOR_ARC) % SECTOR_COUNT;
    return THRESHOLDS[idx].id;
  }

  public isNearWheelRing(
    clientX: number,
    clientY: number,
    screen: GameSnapshot['screen'],
  ): boolean {
    const geom = this.getWheelGeometry(screen);
    const dist = Math.hypot(clientX - geom.cx, clientY - geom.cy);
    return dist >= geom.innerRadius * 0.6 && dist <= geom.outerRadius * 1.18;
  }

  public spawnBurst(
    x: number,
    y: number,
    color: string,
    count = 22,
    speedScale = 1,
  ): void {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = (55 + Math.random() * 145) * speedScale;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
        size: 2.2 + Math.random() * 3.4,
        color,
      });
    }
  }

  public spawnSectorBurst(
    threshold: ThresholdId,
    wheelAngle: number,
    screen: GameSnapshot['screen'],
    color: string,
    count = 26,
  ): void {
    const geom = this.getWheelGeometry(screen);
    const idx = THRESHOLDS.findIndex((t) => t.id === threshold);
    const angle = TOP_ANGLE + wheelAngle + idx * SECTOR_ARC;
    const r = (geom.innerRadius + geom.outerRadius) * 0.56;
    this.spawnBurst(geom.cx + Math.cos(angle) * r, geom.cy + Math.sin(angle) * r, color, count, 1.05);
  }

  public spawnOwlSparkles(screen: GameSnapshot['screen']): void {
    const geom = this.getWheelGeometry(screen);
    this.spawnBurst(geom.owlX, geom.owlY - geom.owlSize * 0.12, '#f7d88b', 18, 0.78);
  }

  public step(dt: number): void {
    this.time += dt;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
    }
  }

  public render(snap: GameSnapshot): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackground(ctx);
    this.drawStars(ctx);

    const geom = this.getWheelGeometry(snap.screen);
    this.drawCompassWheel(ctx, geom, snap);
    this.drawClockworkOwl(ctx, geom, snap);
    this.drawParticles(ctx);

    ctx.restore();
  }

  private drawBackground(ctx: CanvasRenderingContext2D): void {
    if (this.bgImg && this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const imgRatio = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
      const viewRatio = this.width / this.height;
      let dw = this.width;
      let dh = this.height;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        dh = this.width / imgRatio;
        dy = (this.height - dh) * 0.5;
      } else {
        dw = this.height * imgRatio;
        dx = (this.width - dw) * 0.5;
      }
      ctx.drawImage(this.bgImg, dx, dy, dw, dh);
      // Soft dark indigo wash to guarantee high contrast
      ctx.fillStyle = 'rgba(7, 11, 26, 0.28)';
      ctx.fillRect(0, 0, this.width, this.height);
    } else {
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.5,
        40,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.7,
      );
      grad.addColorStop(0, '#162147');
      grad.addColorStop(1, '#090e20');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  private drawStars(ctx: CanvasRenderingContext2D): void {
    for (const s of this.stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(this.time * s.speed + s.phase);
      ctx.fillStyle = `rgba(243, 224, 178, ${(s.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawCompassWheel(
    ctx: CanvasRenderingContext2D,
    geom: WheelGeometry,
    snap: GameSnapshot,
  ): void {
    const { cx, cy, outerRadius: R, innerRadius: r } = geom;

    ctx.save();
    ctx.translate(cx, cy);

    // Ambient celestial glow behind wheel
    const halo = ctx.createRadialGradient(0, 0, R * 0.55, 0, 0, R * 1.24);
    halo.addColorStop(0, 'rgba(198, 146, 73, 0.22)');
    halo.addColorStop(0.65, 'rgba(65, 92, 175, 0.14)');
    halo.addColorStop(1, 'rgba(10, 15, 34, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.24, 0, Math.PI * 2);
    ctx.fill();

    // Outer static astrolabe degree ring
    ctx.strokeStyle = 'rgba(231, 194, 124, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, R + 13, 0, Math.PI * 2);
    ctx.stroke();

    for (let deg = 0; deg < 360; deg += 6) {
      const a = (deg * Math.PI) / 180;
      const major = deg % 30 === 0;
      const r0 = R + (major ? 4 : 8);
      const r1 = R + 13;
      ctx.strokeStyle = major ? 'rgba(231, 194, 124, 0.72)' : 'rgba(198, 146, 73, 0.35)';
      ctx.lineWidth = major ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.stroke();
    }

    // Rotating wheel disc
    ctx.save();
    ctx.rotate(snap.wheelAngle);

    // Base dark indigo wheel fill
    const discGrad = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, R);
    discGrad.addColorStop(0, '#1b2652');
    discGrad.addColorStop(0.65, '#101836');
    discGrad.addColorStop(1, '#0b1026');
    ctx.fillStyle = discGrad;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();

    // Draw the 5 narrative threshold sectors
    for (let i = 0; i < SECTOR_COUNT; i++) {
      const t = THRESHOLDS[i];
      const midA = TOP_ANGLE + i * SECTOR_ARC;
      const startA = midA - SECTOR_ARC / 2;
      const endA = midA + SECTOR_ARC / 2;

      const placed = snap.placedNodes.find((p) => p.threshold === t.id);
      const isAligned = snap.alignedThreshold === t.id && snap.screen === 'playing';
      const isHovered = (this.hoveredThreshold === t.id || this.dragHoverThreshold === t.id) && snap.screen === 'playing';

      ctx.beginPath();
      ctx.moveTo(Math.cos(startA) * r, Math.sin(startA) * r);
      ctx.arc(0, 0, R, startA, endA);
      ctx.arc(0, 0, r, endA, startA, true);
      ctx.closePath();

      if (this.dragHoverThreshold === t.id && snap.screen === 'playing') {
        ctx.fillStyle = 'rgba(231, 194, 124, 0.28)';
      } else if (placed) {
        ctx.fillStyle = 'rgba(82, 198, 147, 0.16)';
      } else if (isHovered) {
        ctx.fillStyle = 'rgba(126, 170, 255, 0.18)';
      } else if (isAligned) {
        ctx.fillStyle = 'rgba(231, 194, 124, 0.13)';
      } else {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(26, 37, 78, 0.42)' : 'rgba(16, 23, 52, 0.42)';
      }
      ctx.fill();

      // Sector dividing bronze spoke
      ctx.strokeStyle = 'rgba(198, 146, 73, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(startA) * r, Math.sin(startA) * r);
      ctx.lineTo(Math.cos(startA) * R, Math.sin(startA) * R);
      ctx.stroke();

      // Inner orbital constellation ring arc
      ctx.strokeStyle = placed
        ? 'rgba(82, 198, 147, 0.55)'
        : isAligned || isHovered
          ? 'rgba(231, 194, 124, 0.65)'
          : 'rgba(198, 146, 73, 0.22)';
      ctx.lineWidth = isAligned || isHovered ? 2.2 : 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.66, startA + 0.08, endA - 0.08);
      ctx.stroke();
    }

    // Constellation lines connecting placed nodes in narrative order
    const orderedPlaced = THRESHOLDS.map((t, i) => ({
      idx: i,
      placed: snap.placedNodes.find((p) => p.threshold === t.id),
    })).filter((item) => item.placed);

    if (orderedPlaced.length >= 2) {
      ctx.strokeStyle = 'rgba(231, 194, 124, 0.68)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      orderedPlaced.forEach((item, k) => {
        const a = TOP_ANGLE + item.idx * SECTOR_ARC;
        const nr = R * 0.57;
        const px = Math.cos(a) * nr;
        const py = Math.sin(a) * nr;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      if (orderedPlaced.length === SECTOR_COUNT) {
        ctx.closePath();
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Outer bronze rim & subtle inner ring
    const rimGrad = ctx.createLinearGradient(-R, -R, R, R);
    rimGrad.addColorStop(0, '#f0d08a');
    rimGrad.addColorStop(0.45, '#b67d36');
    rimGrad.addColorStop(1, '#e7c27c');
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(231, 194, 124, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore(); // End rotated disc

    // Draw upright labels & placed medallion icons in world-aligned orientation
    // so text is ALWAYS crisp and right-side up regardless of wheel rotation!
    const fontSize = Math.max(10, Math.min(13.5, R * 0.068));
    for (let i = 0; i < SECTOR_COUNT; i++) {
      const t = THRESHOLDS[i];
      const worldAngle = TOP_ANGLE + snap.wheelAngle + i * SECTOR_ARC;
      const placed = snap.placedNodes.find((p) => p.threshold === t.id);
      const isAligned = snap.alignedThreshold === t.id && snap.screen === 'playing';
      const isHovered = this.hoveredThreshold === t.id || this.dragHoverThreshold === t.id;

      // Label pill along outer ring with crisp clearance from medallions
      const labelR = R * 0.86;
      const lx = Math.cos(worldAngle) * labelR;
      const ly = Math.sin(worldAngle) * labelR;

      const labelText = R < 155 ? `${t.roman}. ${t.shortLabel}` : `${t.roman}. ${t.label}`;
      ctx.font = `700 ${fontSize}px Spectral, Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(labelText).width;
      const padX = 7;
      const pillH = fontSize + 7;

      ctx.fillStyle = isAligned || isHovered
        ? 'rgba(25, 36, 74, 0.94)'
        : 'rgba(10, 15, 34, 0.86)';
      ctx.strokeStyle = placed
        ? 'rgba(82, 198, 147, 0.85)'
        : isAligned || isHovered
          ? '#e7c27c'
          : 'rgba(198, 146, 73, 0.55)';
      ctx.lineWidth = isAligned || isHovered ? 1.5 : 1;

      this.roundRect(ctx, lx - tw / 2 - padX, ly - pillH / 2, tw + padX * 2, pillH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = placed ? '#8ff0c4' : isAligned || isHovered ? '#f7dfa4' : '#e8dec6';
      ctx.fillText(labelText, lx, ly + 0.5);

      // Placed node medallion or empty socket star
      const nodeR = R * 0.51;
      const nx = Math.cos(worldAngle) * nodeR;
      const ny = Math.sin(worldAngle) * nodeR;

      if (placed) {
        const medSize = Math.max(28, Math.min(44, R * 0.19));
        const img = this.medallionImgs.get(placed.node.archetype);
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, nx - medSize / 2, ny - medSize / 2, medSize, medSize);
        } else {
          ctx.fillStyle = '#e7c27c';
          ctx.beginPath();
          ctx.arc(nx, ny, medSize * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        // If subverted, draw tiny subversion seal badge on corner
        if (placed.node.isSubverted && this.sealImg && this.sealImg.complete) {
          const sSize = medSize * 0.52;
          ctx.drawImage(this.sealImg, nx + medSize * 0.14, ny - medSize * 0.48, sSize, sSize);
        }
      } else {
        // Star socket marker
        const pulse = isAligned || isHovered ? 1 + 0.16 * Math.sin(this.time * 5) : 1;
        ctx.strokeStyle = isAligned || isHovered ? 'rgba(231, 194, 124, 0.9)' : 'rgba(198, 146, 73, 0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(nx, ny, (R * 0.068) * pulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = isAligned || isHovered ? '#f5d996' : 'rgba(231, 194, 124, 0.45)';
        ctx.beginPath();
        ctx.arc(nx, ny, 3.2 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Center Compass Hub
    const hubGrad = ctx.createRadialGradient(-r * 0.2, -r * 0.2, 2, 0, 0, r);
    hubGrad.addColorStop(0, '#30407c');
    hubGrad.addColorStop(0.7, '#141c3d');
    hubGrad.addColorStop(1, '#0b1026');
    ctx.fillStyle = hubGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // 8-point brass compass star in center
    ctx.save();
    ctx.rotate(-snap.wheelAngle * 0.35);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const len = k % 2 === 0 ? r * 0.72 : r * 0.46;
      ctx.fillStyle = k % 2 === 0 ? 'rgba(231, 194, 124, 0.85)' : 'rgba(155, 110, 48, 0.65)';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.lineTo(Math.cos(a + 0.22) * r * 0.18, Math.sin(a + 0.22) * r * 0.18);
      ctx.lineTo(Math.cos(a - 0.22) * r * 0.18, Math.sin(a - 0.22) * r * 0.18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Center progress readout (e.g. 2/5)
    ctx.fillStyle = '#0e142d';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e7c27c';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.font = `700 ${Math.max(11, Math.round(r * 0.34))}px Spectral, Georgia, serif`;
    ctx.fillStyle = '#f3e7ce';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${snap.placedNodes.length}/${SECTOR_COUNT}`, 0, 1);

    // Top 12 o'clock Brass Pointer Needle
    ctx.save();
    ctx.translate(0, -R - 4);
    ctx.fillStyle = '#f0d08a';
    ctx.strokeStyle = '#5c3b15';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(-9, -6);
    ctx.lineTo(0, -12);
    ctx.lineTo(9, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  private drawClockworkOwl(
    ctx: CanvasRenderingContext2D,
    geom: WheelGeometry,
    snap: GameSnapshot,
  ): void {
    const { owlX, owlY, owlSize } = geom;

    ctx.save();
    ctx.translate(owlX, owlY);

    // Ornate bronze perch bracket under the owl
    ctx.strokeStyle = 'rgba(231, 194, 124, 0.7)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-owlSize * 0.36, owlSize * 0.44);
    ctx.lineTo(owlSize * 0.36, owlSize * 0.44);
    ctx.stroke();

    ctx.fillStyle = 'rgba(198, 146, 73, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, owlSize * 0.46, owlSize * 0.34, owlSize * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    // Choose spritesheet frame (4x1, 512x512 each)
    let frame = 0;
    let bobY = Math.sin(this.time * 2.4) * 2.2;
    let tilt = 0;
    let scale = 1;

    if (snap.owlMood === 'applaud') {
      // Rapid joyful wing flap between frames 1 and 2 + bounce!
      const flapPhase = Math.floor(this.time * 9) % 2;
      frame = flapPhase === 0 ? 1 : 2;
      bobY = -Math.abs(Math.sin(this.time * 9)) * 7;
      scale = 1.06;
    } else if (snap.owlMood === 'quizzical') {
      frame = 3;
      tilt = Math.sin(this.time * 12) * 0.09;
      bobY = -2;
    }

    ctx.translate(0, bobY);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);

    if (this.owlImg && this.owlImg.complete && this.owlImg.naturalWidth > 0) {
      const fw = this.owlImg.naturalWidth / 4;
      const fh = this.owlImg.naturalHeight;
      ctx.drawImage(
        this.owlImg,
        frame * fw,
        0,
        fw,
        fh,
        -owlSize / 2,
        -owlSize / 2,
        owlSize,
        owlSize,
      );
    } else {
      ctx.fillStyle = '#c69249';
      ctx.beginPath();
      ctx.arc(0, 0, owlSize * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number,
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}
