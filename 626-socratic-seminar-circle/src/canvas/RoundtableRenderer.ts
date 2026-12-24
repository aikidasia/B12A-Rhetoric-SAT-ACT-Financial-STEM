import { MOVE_COLORS, PEER_ORDER, PEERS } from '../data/seminars';
import type { IdeaLink, MoveCategory, PeerId } from '../types';

interface FloatingCallout {
  x: number;
  y: number;
  text: string;
  color: string;
  age: number;
  duration: number;
}

interface DustMote {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  age: number;
  life: number;
}

export class RoundtableRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement;
  private bgReady = false;
  private peerImages: Partial<Record<PeerId, HTMLImageElement>> = {};
  private peerReady: Partial<Record<PeerId, boolean>> = {};

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;

  private activeSpeakerId: PeerId = 'devon';
  private lastResponderId: PeerId | null = null;
  private depth = 0;
  private displayedDepth = 0;
  private links: IdeaLink[] = [];
  private callouts: FloatingCallout[] = [];
  private motes: DustMote[] = [];
  private bursts: BurstParticle[] = [];
  private milestoneCelebration = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/backgrounds/seminar_room.png';

    for (const peerId of PEER_ORDER) {
      const img = new Image();
      img.onload = () => {
        this.peerReady[peerId] = true;
      };
      img.src = PEERS[peerId].spritePath;
      this.peerImages[peerId] = img;
    }

    // Seed warm ambient library dust motes
    for (let i = 0; i < 34; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.009,
        alpha: 0.16 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.resize();
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, rect.width || window.innerWidth);
    this.height = Math.max(240, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  public syncState(
    activeSpeakerId: PeerId,
    lastResponderId: PeerId | null,
    depth: number,
    links: IdeaLink[],
    isMilestone: boolean
  ): void {
    this.activeSpeakerId = activeSpeakerId;
    this.lastResponderId = lastResponderId;
    this.depth = depth;
    this.links = links;
    if (isMilestone && this.milestoneCelebration <= 0) {
      this.milestoneCelebration = 1;
      const center = this.getTableGeometry();
      this.spawnBurst(center.cx, center.cy, '#ffe082', 36);
    } else if (!isMilestone) {
      this.milestoneCelebration = 0;
    }
  }

  public triggerLinkFeedback(
    toPeerId: PeerId,
    category: MoveCategory,
    depthDelta: number,
    isBreakthrough: boolean
  ): void {
    const pos = this.getPeerPosition(toPeerId);
    const color = MOVE_COLORS[category];
    const label =
      depthDelta <= 6
        ? `+${depthDelta} Depth · Closed Question`
        : isBreakthrough
          ? `+${depthDelta} Depth · Breakthrough!`
          : `+${depthDelta} Depth`;

    this.callouts.push({
      x: pos.x,
      y: pos.y - pos.radius - 14,
      text: label,
      color: depthDelta <= 6 ? '#f0a68b' : '#ffe69e',
      age: 0,
      duration: 2.1,
    });

    const count = depthDelta <= 6 ? 6 : isBreakthrough ? 22 : 13;
    this.spawnBurst(pos.x, pos.y, color, count);
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 35 + Math.random() * 95;
      this.bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 2 + Math.random() * 3,
        color,
        age: 0,
        life: 0.55 + Math.random() * 0.45,
      });
    }
  }

  public step(dt: number): void {
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);
    this.time += clampedDt;

    // Smoothly approach target depth for central astrolabe ring
    this.displayedDepth += (this.depth - this.displayedDepth) * Math.min(1, clampedDt * 5.5);

    // Advance link animations
    for (const link of this.links) {
      if (link.progress < 1) {
        link.progress = Math.min(1, link.progress + clampedDt * 1.65);
      }
      link.pulsePhase += clampedDt * 1.4;
    }

    // Update ambient dust motes
    for (const mote of this.motes) {
      mote.x += mote.vx * clampedDt;
      mote.y += mote.vy * clampedDt;
      if (mote.y < -0.02) {
        mote.y = 1.02;
        mote.x = Math.random();
      }
      if (mote.x < -0.02) mote.x = 1.02;
      if (mote.x > 1.02) mote.x = -0.02;
    }

    // Update particles
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const p = this.bursts[i];
      p.age += clampedDt;
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vx *= 0.95;
      p.vy *= 0.95;
      if (p.age >= p.life) {
        this.bursts.splice(i, 1);
      }
    }

    // Update floating callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.age += clampedDt;
      c.y -= 24 * clampedDt;
      if (c.age >= c.duration) {
        this.callouts.splice(i, 1);
      }
    }
  }

  private getTableGeometry(): { cx: number; cy: number; rx: number; ry: number; nodeRadius: number } {
    const isShort = this.height < 460;
    const cx = this.width * 0.5;
    // Frame the circular seating ring so Hana sits cleanly below the top HUD and luminous links arch openly above the claim card
    const cy = isShort ? this.height * 0.48 : this.height * 0.405;
    const rx = Math.min(this.width * 0.405, isShort ? 330 : 445);
    const ry = Math.min(this.height * (isShort ? 0.25 : 0.255), isShort ? 105 : 182);
    const nodeRadius = Math.max(24, Math.min(42, Math.min(this.width, this.height) * 0.058));
    return { cx, cy, rx, ry, nodeRadius };
  }

  private getPeerPosition(peerId: PeerId): { x: number; y: number; radius: number } {
    const { cx, cy, rx, ry, nodeRadius } = this.getTableGeometry();
    const rad = (PEERS[peerId].seatAngleDeg * Math.PI) / 180;
    return {
      x: cx + Math.cos(rad) * rx,
      y: cy + Math.sin(rad) * ry,
      radius: nodeRadius,
    };
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackdrop(ctx);
    this.drawTableAura(ctx);
    this.drawIdeaLinks(ctx);
    this.drawPeerNodes(ctx);
    this.drawDustAndParticles(ctx);
    this.drawCallouts(ctx);

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#1e140e';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgReady && this.bgImage.naturalWidth > 0) {
      // Cover-fit the warm seminar room backdrop
      const imgAspect = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
      const viewAspect = this.width / this.height;
      let drawW = this.width;
      let drawH = this.height;
      let offsetX = 0;
      let offsetY = 0;

      if (viewAspect > imgAspect) {
        drawW = this.width;
        drawH = this.width / imgAspect;
        offsetY = (this.height - drawH) * 0.5;
      } else {
        drawH = this.height;
        drawW = this.height * imgAspect;
        offsetX = (this.width - drawW) * 0.5;
      }

      ctx.drawImage(this.bgImage, offsetX, offsetY, drawW, drawH);
    }

    // Warm candlelight vignette so luminous idea links & UI pop crisply
    const vig = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.46,
      Math.min(this.width, this.height) * 0.16,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.72
    );
    vig.addColorStop(0, 'rgba(34, 22, 12, 0.08)');
    vig.addColorStop(0.62, 'rgba(20, 14, 10, 0.32)');
    vig.addColorStop(1, 'rgba(12, 8, 6, 0.68)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawTableAura(ctx: CanvasRenderingContext2D): void {
    const { cx, cy, rx, ry } = this.getTableGeometry();
    const ratio = Math.max(0, Math.min(1, this.displayedDepth / 100));

    // Subtle luminous brass inquiry ring inscribed on the oak table
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.94, ry * 0.94, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(242, 198, 108, ${0.18 + ratio * 0.25})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Central golden warmth that blooms as Depth-of-Inquiry climbs
    if (ratio > 0.01) {
      const pulse = 1 + Math.sin(this.time * 2.2) * 0.04;
      const glowR = Math.min(rx, ry) * (0.55 + ratio * 0.55) * pulse;
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, glowR);
      grad.addColorStop(0, `rgba(255, 228, 148, ${0.14 + ratio * 0.24})`);
      grad.addColorStop(0.55, `rgba(217, 155, 56, ${0.06 + ratio * 0.14})`);
      grad.addColorStop(1, 'rgba(217, 155, 56, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Delicate depth progress arc around the inner table center
    const innerR = Math.min(rx, ry) * 0.42;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * ratio);
    ctx.strokeStyle = 'rgba(250, 211, 118, 0.55)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  private drawIdeaLinks(ctx: CanvasRenderingContext2D): void {
    const { cx, cy } = this.getTableGeometry();

    for (let i = 0; i < this.links.length; i++) {
      const link = this.links[i];
      const p1 = this.getPeerPosition(link.fromPeerId);
      const p2 = this.getPeerPosition(link.toPeerId);

      // Control point curves gracefully through/near the table center with slight offset
      const spread = ((i % 3) - 1) * 28;
      const cpx = cx + spread;
      const cpy = cy + ((i % 2 === 0 ? -1 : 1) * 18);

      ctx.save();
      const samples = 28;
      const maxStep = Math.max(1, Math.floor(samples * link.progress));

      ctx.beginPath();
      for (let s = 0; s <= maxStep; s++) {
        const t = (s / samples) * link.progress;
        const inv = 1 - t;
        const x = inv * inv * p1.x + 2 * inv * t * cpx + t * t * p2.x;
        const y = inv * inv * p1.y + 2 * inv * t * cpy + t * t * p2.y;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      if (link.isShallow) {
        ctx.setLineDash([5, 7]);
        ctx.strokeStyle = 'rgba(180, 162, 146, 0.42)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        // Outer luminous halo
        ctx.strokeStyle = link.color;
        ctx.globalAlpha = link.isBreakthrough ? 0.34 : 0.22;
        ctx.lineWidth = link.isBreakthrough ? 10 : 7;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Crisp radiant core thread
        ctx.globalAlpha = link.isBreakthrough ? 0.92 : 0.72;
        ctx.lineWidth = link.isBreakthrough ? 3 : 2.2;
        ctx.stroke();

        // Animated traveling light bead along each completed luminous idea link
        const beadT = link.progress < 1 ? link.progress : (link.pulsePhase * 0.35) % 1;
        const invB = 1 - beadT;
        const bx = invB * invB * p1.x + 2 * invB * beadT * cpx + beadT * beadT * p2.x;
        const by = invB * invB * p1.y + 2 * invB * beadT * cpy + beadT * beadT * p2.y;

        ctx.globalAlpha = 1;
        const sparkGrad = ctx.createRadialGradient(bx, by, 1, bx, by, link.isBreakthrough ? 12 : 8);
        sparkGrad.addColorStop(0, '#fffdf2');
        sparkGrad.addColorStop(0.45, link.color);
        sparkGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = sparkGrad;
        ctx.beginPath();
        ctx.arc(bx, by, link.isBreakthrough ? 12 : 8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private drawPeerNodes(ctx: CanvasRenderingContext2D): void {
    for (const peerId of PEER_ORDER) {
      const peer = PEERS[peerId];
      const pos = this.getPeerPosition(peerId);
      const isActive = peerId === this.activeSpeakerId;
      const isResponder = peerId === this.lastResponderId;
      const pulse = Math.sin(this.time * 3.1) * 0.5 + 0.5;

      ctx.save();

      // Speaking / responding luminous halo
      if (isActive || isResponder) {
        const haloR = pos.radius + 10 + pulse * 6;
        const haloGrad = ctx.createRadialGradient(pos.x, pos.y, pos.radius * 0.7, pos.x, pos.y, haloR);
        haloGrad.addColorStop(0, isActive ? 'rgba(248, 206, 114, 0.72)' : 'rgba(130, 224, 192, 0.58)');
        haloGrad.addColorStop(1, 'rgba(248, 206, 114, 0)');
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, haloR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft drop shadow on the oak table
      ctx.beginPath();
      ctx.arc(pos.x, pos.y + 4, pos.radius + 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(12, 7, 4, 0.52)';
      ctx.fill();

      // Warm parchment medallion backing
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, pos.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#f5ebd6';
      ctx.fill();

      // Clip & draw illustrated watercolor portrait
      const img = this.peerImages[peerId];
      if (this.peerReady[peerId] && img && img.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pos.radius - 2, 0, Math.PI * 2);
        ctx.clip();
        const scale = (pos.radius * 2.15) / Math.min(img.naturalWidth, img.naturalHeight);
        const drawW = img.naturalWidth * scale;
        const drawH = img.naturalHeight * scale;
        ctx.drawImage(img, pos.x - drawW * 0.5, pos.y - drawH * 0.45, drawW, drawH);
        ctx.restore();
      }

      // Brass/accent circular medallion rim
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, pos.radius, 0, Math.PI * 2);
      ctx.lineWidth = isActive ? 4 : 3;
      ctx.strokeStyle = isActive ? '#f7cf72' : peer.accentColor;
      ctx.stroke();

      // Inner fine ivory ring
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, pos.radius - 3, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 248, 232, 0.7)';
      ctx.stroke();

      // Compact nameplate pill tucked cleanly under the portrait
      const plateY = pos.y + pos.radius + 11;
      const fontSize = this.height < 460 ? 11 : 12;
      ctx.font = `700 ${fontSize}px Spectral, Georgia, serif`;
      const textW = ctx.measureText(peer.name).width;
      const pillW = textW + 18;
      const pillH = fontSize + 7;

      ctx.fillStyle = isActive ? 'rgba(42, 27, 15, 0.94)' : 'rgba(24, 19, 15, 0.84)';
      ctx.strokeStyle = isActive ? '#f2be5c' : 'rgba(217, 155, 56, 0.52)';
      ctx.lineWidth = 1.2;
      this.roundRect(ctx, pos.x - pillW * 0.5, plateY - pillH * 0.5, pillW, pillH, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isActive ? '#ffe6a3' : '#f4e8d1';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(peer.name, pos.x, plateY + 0.5);

      ctx.restore();
    }
  }

  private drawDustAndParticles(ctx: CanvasRenderingContext2D): void {
    // Ambient warm light motes
    for (const m of this.motes) {
      const shimmer = 0.65 + 0.35 * Math.sin(this.time * 1.8 + m.phase);
      ctx.fillStyle = `rgba(255, 224, 156, ${m.alpha * shimmer})`;
      ctx.beginPath();
      ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Burst sparks from idea links
    for (const p of this.bursts) {
      const alpha = Math.max(0, 1 - p.age / p.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawCallouts(ctx: CanvasRenderingContext2D): void {
    for (const c of this.callouts) {
      const progress = c.age / c.duration;
      const alpha = progress < 0.15 ? progress / 0.15 : Math.max(0, 1 - (progress - 0.15) / 0.85);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '700 13px VarelaRound, sans-serif';
      const w = ctx.measureText(c.text).width + 20;
      const h = 24;
      const cx = Math.max(w * 0.5 + 12, Math.min(this.width - w * 0.5 - 12, c.x));
      const cy = Math.max(66, c.y);

      ctx.fillStyle = 'rgba(24, 17, 12, 0.92)';
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 1.4;
      this.roundRect(ctx, cx - w * 0.5, cy - h * 0.5, w, h, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = c.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.text, cx, cy + 0.5);
      ctx.restore();
    }
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
