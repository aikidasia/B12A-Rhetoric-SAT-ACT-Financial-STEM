import type { CasePhase, SlotId } from './types';

interface Point {
  x: number;
  y: number;
}

interface ShardParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  vAngle: number;
  life: number;
  maxLife: number;
  color: string;
}

interface CrackBranch {
  points: Point[];
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface TrussRenderState {
  isTitle: boolean;
  phase: CasePhase;
  filledSlots: Record<SlotId, boolean>;
  fracturedSlot: SlotId | null;
  testProgress: number; // 0..1 during scrutiny test
}

export class TrussCanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;

  private bgImg = new Image();
  private bgReady = false;
  private keystoneImg = new Image();
  private keystoneReady = false;
  private sealImg = new Image();
  private sealReady = false;

  private slotCenters: Record<SlotId, Point> = {
    grounds: { x: 280, y: 360 },
    warrant: { x: 640, y: 360 },
    claim: { x: 1000, y: 360 },
    backing: { x: 640, y: 500 },
    qualifier: { x: 960, y: 230 },
  };
  private rebuttalOrigin: Point = { x: 880, y: 120 };

  private shards: ShardParticle[] = [];
  private cracks: CrackBranch[] = [];
  private crackOrigin: Point | null = null;
  private crackAlpha = 0;
  private flashCrimson = 0;
  private flashGold = 0;
  private shakeTimer = 0;
  private rings: ShockwaveRing[] = [];
  private sealPopTimer = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for truss canvas');
    }
    this.ctx = ctx;

    this.bgImg.onload = () => { this.bgReady = true; };
    this.bgImg.src = 'assets/backgrounds/blueprint_desk.png';

    this.keystoneImg.onload = () => { this.keystoneReady = true; };
    this.keystoneImg.src = 'assets/sprites/keystone_emblem.png';

    this.sealImg.onload = () => { this.sealReady = true; };
    this.sealImg.src = 'assets/sprites/codification_seal.png';

    this.resize();
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth || 1280;
    this.height = window.innerHeight || 720;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  syncAnchors(
    slotEls: Record<SlotId, HTMLElement>,
    rebuttalEl: HTMLElement | null
  ): void {
    const keys: SlotId[] = ['grounds', 'warrant', 'claim', 'backing', 'qualifier'];
    for (const k of keys) {
      const rect = slotEls[k].getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        this.slotCenters[k] = {
          x: rect.left + rect.width * 0.5,
          y: rect.top + rect.height * 0.5,
        };
      }
    }
    if (rebuttalEl) {
      const r = rebuttalEl.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        this.rebuttalOrigin = {
          x: r.left + r.width * 0.5,
          y: r.bottom,
        };
      }
    }
  }

  triggerSnapPulse(slot: SlotId, color = '#38d9ff'): void {
    const pt = this.slotCenters[slot];
    this.rings.push({
      x: pt.x,
      y: pt.y,
      radius: 18,
      maxRadius: 115,
      life: 0.45,
      maxLife: 0.45,
      color,
    });
  }

  triggerFracture(slot: SlotId): void {
    const origin = this.slotCenters[slot];
    this.crackOrigin = { ...origin };
    this.crackAlpha = 1.0;
    this.flashCrimson = 0.85;
    this.shakeTimer = 0.42;
    this.cracks = [];

    // Generate crisp glass-crack branching fracture lines
    const branchCount = 11;
    for (let i = 0; i < branchCount; i++) {
      const baseAngle = (i / branchCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const pts: Point[] = [{ x: origin.x, y: origin.y }];
      let cx = origin.x;
      let cy = origin.y;
      let angle = baseAngle;
      const segs = 4 + Math.floor(Math.random() * 3);
      for (let s = 0; s < segs; s++) {
        const len = 26 + Math.random() * 34;
        angle += (Math.random() - 0.5) * 0.52;
        cx += Math.cos(angle) * len;
        cy += Math.sin(angle) * len;
        pts.push({ x: cx, y: cy });
      }
      this.cracks.push({ points: pts });
    }

    // Spawn flying cyan & crimson glass shards
    for (let i = 0; i < 36; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 95 + Math.random() * 260;
      this.shards.push({
        x: origin.x + (Math.random() - 0.5) * 26,
        y: origin.y + (Math.random() - 0.5) * 26,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 5 + Math.random() * 9,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 11,
        life: 0.65 + Math.random() * 0.45,
        maxLife: 1.1,
        color: i % 3 === 0 ? '#ff3b5c' : '#7ae8ff',
      });
    }

    this.rings.push({
      x: origin.x,
      y: origin.y,
      radius: 20,
      maxRadius: 210,
      life: 0.55,
      maxLife: 0.55,
      color: '#ff3b5c',
    });
  }

  clearFracture(): void {
    this.crackAlpha = 0;
    this.cracks = [];
    this.crackOrigin = null;
  }

  triggerCodify(): void {
    this.clearFracture();
    this.flashGold = 0.65;
    this.sealPopTimer = 1.4;
    const center = this.slotCenters.warrant;
    for (let i = 0; i < 3; i++) {
      this.rings.push({
        x: center.x,
        y: center.y,
        radius: 24 + i * 18,
        maxRadius: 340 + i * 60,
        life: 0.75 + i * 0.14,
        maxLife: 0.75 + i * 0.14,
        color: i % 2 === 0 ? '#f5b942' : '#38d9ff',
      });
    }
  }

  step(dt: number): void {
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.time += safeDt;

    if (this.flashCrimson > 0) this.flashCrimson = Math.max(0, this.flashCrimson - safeDt * 1.9);
    if (this.flashGold > 0) this.flashGold = Math.max(0, this.flashGold - safeDt * 1.2);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - safeDt);
    if (this.sealPopTimer > 0) this.sealPopTimer = Math.max(0, this.sealPopTimer - safeDt);
    if (this.crackAlpha > 0.35) {
      this.crackAlpha = Math.max(0.35, this.crackAlpha - safeDt * 0.25);
    }

    for (let i = this.shards.length - 1; i >= 0; i--) {
      const s = this.shards[i];
      s.x += s.vx * safeDt;
      s.y += s.vy * safeDt;
      s.vx *= 0.96;
      s.vy *= 0.96;
      s.angle += s.vAngle * safeDt;
      s.life -= safeDt;
      if (s.life <= 0) {
        this.shards.splice(i, 1);
      }
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= safeDt;
      const t = 1 - Math.max(0, r.life / r.maxLife);
      r.radius = 18 + (r.maxRadius - 18) * (1 - Math.pow(1 - t, 3));
      if (r.life <= 0) {
        this.rings.splice(i, 1);
      }
    }
  }

  render(state: TrussRenderState): void {
    const ctx = this.ctx;
    ctx.save();

    // Camera shake during fracture
    if (this.shakeTimer > 0) {
      const mag = (this.shakeTimer / 0.42) * 9;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    // 1. Background drafting table
    this.drawBackground(ctx);

    // 2. Subtle animated drafting compass rings & scanning grid
    this.drawBlueprintReticle(ctx, state);

    // 3. Structural Truss Beams & Connections
    if (state.isTitle) {
      this.drawTitleShowcaseTruss(ctx);
    } else {
      this.drawActiveTruss(ctx, state);
    }

    // 4. Shockwave rings
    for (const r of this.rings) {
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = alpha * 0.8;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Glass-crack fracture overlay
    if (this.crackOrigin && this.cracks.length > 0 && this.crackAlpha > 0) {
      this.drawGlassCracks(ctx);
    }

    // 6. Flying glass shards
    for (const s of this.shards) {
      const alpha = Math.max(0, Math.min(1, s.life / (s.maxLife * 0.6)));
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(0, -s.size);
      ctx.lineTo(s.size * 0.65, s.size * 0.5);
      ctx.lineTo(-s.size * 0.55, s.size * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 7. Codification seal stamp flash on canvas
    if (this.sealPopTimer > 0 && this.sealReady && !state.isTitle) {
      const center = this.slotCenters.warrant;
      const t = 1 - this.sealPopTimer / 1.4;
      const scale = t < 0.2 ? 1.5 - t * 2.5 : 1.0;
      const alpha = this.sealPopTimer < 0.35 ? this.sealPopTimer / 0.35 : 0.9;
      ctx.save();
      ctx.translate(center.x, center.y);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;
      ctx.drawImage(this.sealImg, -72, -72, 144, 144);
      ctx.restore();
    }

    // 8. Screen flash vignettes (Crimson fracture / Gold codification)
    if (this.flashCrimson > 0) {
      const grad = ctx.createRadialGradient(
        this.width * 0.5, this.height * 0.5, this.height * 0.15,
        this.width * 0.5, this.height * 0.5, this.width * 0.65
      );
      grad.addColorStop(0, `rgba(255, 59, 92, ${this.flashCrimson * 0.14})`);
      grad.addColorStop(1, `rgba(255, 24, 62, ${this.flashCrimson * 0.55})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    if (this.flashGold > 0) {
      const grad = ctx.createRadialGradient(
        this.width * 0.5, this.height * 0.5, 40,
        this.width * 0.5, this.height * 0.5, this.width * 0.65
      );
      grad.addColorStop(0, `rgba(245, 185, 66, ${this.flashGold * 0.28})`);
      grad.addColorStop(1, 'rgba(56, 217, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }

  private drawBackground(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#06101d';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgReady) {
      const imgAspect = this.bgImg.width / this.bgImg.height;
      const viewAspect = this.width / this.height;
      let drawW = this.width;
      let drawH = this.height;
      let ox = 0;
      let oy = 0;
      if (viewAspect > imgAspect) {
        drawH = this.width / imgAspect;
        oy = (this.height - drawH) * 0.5;
      } else {
        drawW = this.height * imgAspect;
        ox = (this.width - drawW) * 0.5;
      }
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.drawImage(this.bgImg, ox, oy, drawW, drawH);
      ctx.restore();
    }

    // Subtle dark vignette for high card legibility
    const vig = ctx.createRadialGradient(
      this.width * 0.5, this.height * 0.5, this.height * 0.2,
      this.width * 0.5, this.height * 0.5, this.width * 0.72
    );
    vig.addColorStop(0, 'rgba(6, 16, 29, 0.12)');
    vig.addColorStop(1, 'rgba(3, 9, 18, 0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawBlueprintReticle(ctx: CanvasRenderingContext2D, state: TrussRenderState): void {
    const cx = state.isTitle ? this.width * 0.5 : this.slotCenters.warrant.x;
    const cy = state.isTitle ? this.height * 0.5 : this.slotCenters.warrant.y;
    const baseR = Math.min(this.width, this.height) * 0.24;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.time * 0.08);
    ctx.strokeStyle =
      state.phase === 'codified'
        ? 'rgba(245, 185, 66, 0.25)'
        : state.phase === 'fractured'
          ? 'rgba(255, 59, 92, 0.24)'
          : 'rgba(56, 217, 255, 0.16)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(-this.time * 0.15);
    ctx.setLineDash([4, 16]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawTitleShowcaseTruss(ctx: CanvasRenderingContext2D): void {
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const spanX = Math.min(340, this.width * 0.34);
    const spanY = Math.min(150, this.height * 0.22);

    const g: Point = { x: cx - spanX, y: cy };
    const w: Point = { x: cx, y: cy };
    const c: Point = { x: cx + spanX, y: cy };
    const b: Point = { x: cx, y: cy + spanY };
    const q: Point = { x: cx + spanX * 0.65, y: cy - spanY };

    this.drawTrussMember(ctx, g, w, '#38d9ff', true, true);
    this.drawTrussMember(ctx, w, c, '#38d9ff', true, true);
    this.drawTrussMember(ctx, b, w, '#34e0a1', true, true);
    this.drawTrussMember(ctx, b, g, 'rgba(56,217,255,0.45)', true, false);
    this.drawTrussMember(ctx, b, c, 'rgba(56,217,255,0.45)', true, false);
    this.drawTrussMember(ctx, q, c, '#f5b942', true, true);
    this.drawTrussMember(ctx, q, w, 'rgba(245,185,66,0.4)', true, false);

    if (this.keystoneReady) {
      ctx.save();
      ctx.globalAlpha = 0.28 + Math.sin(this.time * 2.2) * 0.08;
      ctx.drawImage(this.keystoneImg, cx - 58, cy - 58, 116, 116);
      ctx.restore();
    }
  }

  private drawActiveTruss(ctx: CanvasRenderingContext2D, state: TrussRenderState): void {
    const g = this.slotCenters.grounds;
    const w = this.slotCenters.warrant;
    const c = this.slotCenters.claim;
    const b = this.slotCenters.backing;
    const q = this.slotCenters.qualifier;

    const isCodified = state.phase === 'codified';
    const mainColor = isCodified ? '#f5b942' : '#38d9ff';
    const supportColor = isCodified ? '#f5b942' : '#34e0a1';

    // Secondary triangulated blueprint bracing
    this.drawTrussMember(
      ctx,
      g,
      b,
      state.filledSlots.grounds && state.filledSlots.backing ? supportColor : 'rgba(56,217,255,0.2)',
      state.filledSlots.grounds && state.filledSlots.backing,
      false
    );
    this.drawTrussMember(
      ctx,
      c,
      b,
      state.filledSlots.claim && state.filledSlots.backing ? supportColor : 'rgba(56,217,255,0.2)',
      state.filledSlots.claim && state.filledSlots.backing,
      false
    );

    // Primary Toulmin load paths
    this.drawTrussMember(
      ctx,
      g,
      w,
      state.fracturedSlot === 'warrant' ? '#ff3b5c' : mainColor,
      state.filledSlots.grounds && state.filledSlots.warrant,
      state.filledSlots.grounds
    );
    this.drawTrussMember(
      ctx,
      w,
      c,
      state.fracturedSlot === 'warrant' ? '#ff3b5c' : mainColor,
      state.filledSlots.warrant && state.filledSlots.claim,
      state.filledSlots.claim
    );
    this.drawTrussMember(
      ctx,
      b,
      w,
      state.fracturedSlot === 'backing' ? '#ff3b5c' : supportColor,
      state.filledSlots.backing && state.filledSlots.warrant,
      state.filledSlots.backing
    );
    this.drawTrussMember(
      ctx,
      q,
      c,
      state.fracturedSlot === 'qualifier' ? '#ff3b5c' : supportColor,
      state.filledSlots.qualifier && state.filledSlots.claim,
      state.filledSlots.qualifier
    );

    // Illuminated Warrant Keystone emblem behind center slot
    if (this.keystoneReady) {
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 3.2);
      const unlocked = state.filledSlots.grounds && state.filledSlots.claim;
      ctx.save();
      ctx.globalAlpha = state.filledSlots.warrant ? 0.34 : unlocked ? 0.22 + pulse * 0.14 : 0.09;
      ctx.drawImage(this.keystoneImg, w.x - 62, w.y - 62, 124, 124);
      ctx.restore();
    }

    // Rebuttal Stress Beam Actuator (from Rebuttal box down to Claim/Warrant bridge)
    const targetPt = {
      x: (w.x + c.x) * 0.5,
      y: w.y - 16,
    };
    ctx.save();
    if (state.phase === 'testing') {
      const p = state.testProgress;
      const curX = this.rebuttalOrigin.x + (targetPt.x - this.rebuttalOrigin.x) * p;
      const curY = this.rebuttalOrigin.y + (targetPt.y - this.rebuttalOrigin.y) * p;

      ctx.strokeStyle = '#ff3b5c';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#ff3b5c';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(this.rebuttalOrigin.x, this.rebuttalOrigin.y);
      ctx.lineTo(curX, curY);
      ctx.stroke();

      ctx.fillStyle = '#ffd1da';
      ctx.beginPath();
      ctx.arc(curX, curY, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255, 59, 92, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.moveTo(this.rebuttalOrigin.x, this.rebuttalOrigin.y);
      ctx.lineTo(targetPt.x, targetPt.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawTrussMember(
    ctx: CanvasRenderingContext2D,
    a: Point,
    b: Point,
    color: string,
    active: boolean,
    pulseFlow: boolean
  ): void {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 10) return;

    const nx = -dy / len;
    const ny = dx / len;
    const halfW = active ? 7 : 5;

    ctx.save();
    // Parallel chord rails (I-beam truss silhouette)
    ctx.strokeStyle = active ? color : 'rgba(56, 217, 255, 0.24)';
    ctx.lineWidth = active ? 2.2 : 1.2;
    if (active) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
    }

    ctx.beginPath();
    ctx.moveTo(a.x + nx * halfW, a.y + ny * halfW);
    ctx.lineTo(b.x + nx * halfW, b.y + ny * halfW);
    ctx.moveTo(a.x - nx * halfW, a.y - ny * halfW);
    ctx.lineTo(b.x - nx * halfW, b.y - ny * halfW);
    ctx.stroke();

    // Diagonal Warren truss zig-zag bracing
    const steps = Math.max(4, Math.floor(len / 26));
    ctx.lineWidth = active ? 1.4 : 0.9;
    ctx.globalAlpha = active ? 0.72 : 0.3;
    ctx.beginPath();
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const sign = i % 2 === 0 ? 1 : -1;
      const x0 = a.x + dx * t0 + nx * halfW * sign;
      const y0 = a.y + dy * t0 + ny * halfW * sign;
      const x1 = a.x + dx * t1 - nx * halfW * sign;
      const y1 = a.y + dy * t1 - ny * halfW * sign;
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
    }
    ctx.stroke();

    // Animated signal pulse traveling along active beams
    if (active && pulseFlow) {
      const p = (this.time * 0.65) % 1;
      const px = a.x + dx * p;
      const py = a.y + dy * p;
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawGlassCracks(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.globalAlpha = this.crackAlpha;
    for (const branch of this.cracks) {
      if (branch.points.length < 2) continue;
      // Crimson glow underlay
      ctx.strokeStyle = '#ff3b5c';
      ctx.lineWidth = 3.2;
      ctx.shadowColor = '#ff3b5c';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(branch.points[0].x, branch.points[0].y);
      for (let i = 1; i < branch.points.length; i++) {
        ctx.lineTo(branch.points[i].x, branch.points[i].y);
      }
      ctx.stroke();

      // Crisp white-cyan glass crack core
      ctx.strokeStyle = '#e8fbff';
      ctx.lineWidth = 1.25;
      ctx.shadowBlur = 0;
      ctx.stroke();
    }
    ctx.restore();
  }
}
