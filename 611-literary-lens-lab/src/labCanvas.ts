import { LENS_ORDER, LENSES } from './data/excerpts';
import type { LensId } from './types';

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface OpticSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface TurretRect {
  cx: number;
  cy: number;
  radius: number;
  slideLeft: number;
  slideCy: number;
}

export class LabCanvas {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement | null = null;
  private turretImg: HTMLImageElement | null = null;

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;

  private activeLens: LensId = 'historical';
  private turretAngle = 0; // Current rotation in radians
  private targetAngle = 0;
  private angularVel = 0;

  private aperturePulse = 0; // 0..1 pulse when switching lenses
  private matchFlash = 0; // 0..1 golden optic glow pulse
  private mismatchJitter = 0; // 0..1 chromatic aberration wave jitter
  private mode: 'title' | 'playing' = 'title';

  private turretRect: TurretRect = {
    cx: 320,
    cy: 360,
    radius: 140,
    slideLeft: 520,
    slideCy: 360,
  };

  private readonly motes: DustMote[] = [];
  private readonly sparks: OpticSpark[] = [];
  private onLensClick: ((lens: LensId) => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;

    this.loadImages();
    this.initMotes();
    this.resize();
  }

  private loadImages(): void {
    const bg = new Image();
    bg.src = 'assets/backgrounds/lab_table.png';
    bg.onload = () => {
      this.bgImg = bg;
    };

    const turret = new Image();
    turret.src = 'assets/sprites/microscope_turret.png';
    turret.onload = () => {
      this.turretImg = turret;
    };
  }

  private initMotes(): void {
    this.motes.length = 0;
    for (let i = 0; i < 36; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.008,
        r: 1 + Math.random() * 1.8,
        alpha: 0.12 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public setOnLensClick(cb: (lens: LensId) => void): void {
    this.onLensClick = cb;
  }

  public setMode(mode: 'title' | 'playing'): void {
    this.mode = mode;
  }

  public setTurretRect(rect: TurretRect): void {
    this.turretRect = rect;
  }

  public setActiveLens(lens: LensId, immediate = false): void {
    this.activeLens = lens;
    // Rotate turret so the chosen lens socket aligns to 12 o'clock (-PI/2)
    const desired = -Math.PI / 2 - LENSES[lens].socketBaseAngle;
    if (immediate) {
      this.targetAngle = desired;
      this.turretAngle = desired;
      this.angularVel = 0;
      return;
    }

    // Shortest angular delta from current target
    let delta = desired - this.targetAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    this.targetAngle += delta;
    this.aperturePulse = 1;
  }

  public triggerMatchGlow(screenX?: number, screenY?: number): void {
    this.matchFlash = 1;
    const originX = screenX ?? this.turretRect.cx;
    const originY = screenY ?? this.turretRect.cy - this.turretRect.radius * 0.57;
    const count = 22;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const spd = 48 + Math.random() * 115;
      this.sparks.push({
        x: originX,
        y: originY,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        color: i % 3 === 0 ? '#fff3c4' : '#ffd166',
        size: 1.8 + Math.random() * 2.4,
      });
    }
  }

  public triggerMismatchJitter(): void {
    this.mismatchJitter = 1;
  }

  public handlePointerDown(clientX: number, clientY: number): boolean {
    if (this.mode !== 'playing' || !this.onLensClick) return false;
    const { cx, cy, radius } = this.turretRect;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > radius * 1.12) return false;

    // Check individual lens sockets first
    const orbitR = radius * 0.575;
    const socketR = radius * 0.28;
    for (const lensId of LENS_ORDER) {
      const a = LENSES[lensId].socketBaseAngle + this.turretAngle;
      const sx = cx + Math.cos(a) * orbitR;
      const sy = cy + Math.sin(a) * orbitR;
      if (Math.hypot(clientX - sx, clientY - sy) <= socketR * 1.15) {
        this.onLensClick(lensId);
        return true;
      }
    }

    // Clicking hub or outer ring cycles to next lens
    const idx = LENS_ORDER.indexOf(this.activeLens);
    const nextLens = LENS_ORDER[(idx + 1) % LENS_ORDER.length];
    this.onLensClick(nextLens);
    return true;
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

  public step(dt: number): void {
    const clampedDt = Math.min(Math.max(dt, 0), 0.05);
    this.time += clampedDt;

    if (this.mode === 'title') {
      // Gentle ceremonial rotation on the title screen
      this.turretAngle += clampedDt * 0.14;
    } else {
      // Critically-damped spring rotation toward active lens detent
      const stiffness = 135;
      const damping = 18.5;
      const diff = this.targetAngle - this.turretAngle;
      this.angularVel += (diff * stiffness - this.angularVel * damping) * clampedDt;
      this.turretAngle += this.angularVel * clampedDt;
    }

    this.aperturePulse = Math.max(0, this.aperturePulse - clampedDt * 2.4);
    this.matchFlash = Math.max(0, this.matchFlash - clampedDt * 1.5);
    this.mismatchJitter = Math.max(0, this.mismatchJitter - clampedDt * 3.0);

    for (const m of this.motes) {
      m.x += m.vx * clampedDt;
      m.y += m.vy * clampedDt;
      if (m.y < -0.02) m.y = 1.02;
      if (m.x < -0.02) m.x = 1.02;
      if (m.x > 1.02) m.x = -0.02;
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += clampedDt;
      s.x += s.vx * clampedDt;
      s.y += s.vy * clampedDt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackground(ctx);
    this.drawDustMotes(ctx);

    if (this.mode === 'title') {
      const cx = this.width * 0.5;
      const cy = this.height * 0.27;
      const r = Math.min(this.width * 0.19, this.height * 0.21, 146);
      this.drawTurret(ctx, cx, cy, r, true);
    } else {
      const { cx, cy, radius, slideLeft, slideCy } = this.turretRect;
      if (radius > 24) {
        this.drawOpticalBeam(ctx, cx, cy, radius, slideLeft, slideCy);
        this.drawTurret(ctx, cx, cy, radius, false);
        this.drawOscilloscopeTrace(ctx, cx, cy + radius + Math.min(26, radius * 0.22), radius * 1.85);
      }
    }

    this.drawSparks(ctx);
    ctx.restore();
  }

  private drawBackground(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#0c1017';
    ctx.fillRect(0, 0, this.width, this.height);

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
      ctx.globalAlpha = 0.88;
      ctx.drawImage(this.bgImg, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    }

    // Subtle active lens ambient atmospheric wash
    const lens = LENSES[this.activeLens];
    const grad = ctx.createRadialGradient(
      this.mode === 'title' ? this.width * 0.5 : this.turretRect.cx,
      this.mode === 'title' ? this.height * 0.42 : this.turretRect.cy,
      20,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.72
    );
    grad.addColorStop(0, lens.tintBg);
    grad.addColorStop(1, 'rgba(8, 11, 16, 0.55)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawOpticalBeam(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    slideLeft: number,
    slideCy: number
  ): void {
    if (slideLeft <= cx + radius * 0.5) return;
    const lens = LENSES[this.activeLens];
    ctx.save();
    const grad = ctx.createLinearGradient(cx + radius * 0.4, cy, slideLeft + 40, slideCy);
    grad.addColorStop(0, this.matchFlash > 0.05 ? 'rgba(255, 209, 102, 0.22)' : lens.tintBg);
    grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.02)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx + radius * 0.2, cy - radius * 0.62);
    ctx.lineTo(slideLeft + 24, slideCy - Math.min(220, this.height * 0.34));
    ctx.lineTo(slideLeft + 24, slideCy + Math.min(220, this.height * 0.34));
    ctx.lineTo(cx + radius * 0.2, cy + radius * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawTurret(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    isTitle: boolean
  ): void {
    const activeCfg = LENSES[this.activeLens];
    const jitterX = this.mismatchJitter > 0 ? Math.sin(this.time * 58) * 3.5 * this.mismatchJitter : 0;
    const drawCx = cx + jitterX;

    ctx.save();

    // Outer optical calibration halo
    const halo = ctx.createRadialGradient(drawCx, cy, radius * 0.65, drawCx, cy, radius * 1.28);
    halo.addColorStop(0, this.matchFlash > 0.05 ? 'rgba(255, 209, 102, 0.28)' : activeCfg.tintBg);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(drawCx, cy, radius * 1.28, 0, Math.PI * 2);
    ctx.fill();

    // Outer degree ring (fixed to lab bench)
    ctx.strokeStyle = 'rgba(214, 185, 130, 0.24)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(drawCx, cy, radius * 1.07, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating turret sprite
    ctx.save();
    ctx.translate(drawCx, cy);
    ctx.rotate(this.turretAngle);

    if (this.turretImg && this.turretImg.complete && this.turretImg.naturalWidth > 0) {
      ctx.drawImage(this.turretImg, -radius, -radius, radius * 2, radius * 2);
    } else {
      // Fallback metallic bezel before image finishes decoding
      ctx.fillStyle = '#1b2029';
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9a66b';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Render the 3 color-tinted optical glass lenses inside the turret sockets
    const orbitR = radius * 0.573;
    const lensR = radius * 0.215;

    for (const lensId of LENS_ORDER) {
      const cfg = LENSES[lensId];
      const isSelected = !isTitle && lensId === this.activeLens;
      const sx = Math.cos(cfg.socketBaseAngle) * orbitR;
      const sy = Math.sin(cfg.socketBaseAngle) * orbitR;

      ctx.save();
      ctx.translate(sx, sy);

      // Optical glass radial fill
      const glassGrad = ctx.createRadialGradient(-lensR * 0.28, -lensR * 0.28, lensR * 0.1, 0, 0, lensR);
      glassGrad.addColorStop(0, '#ffffff');
      glassGrad.addColorStop(0.22, cfg.color);
      glassGrad.addColorStop(0.85, isSelected ? cfg.color : 'rgba(22, 27, 36, 0.82)');
      glassGrad.addColorStop(1, 'rgba(10, 14, 20, 0.95)');

      ctx.globalAlpha = isSelected ? 0.92 : 0.64;
      ctx.fillStyle = glassGrad;
      ctx.beginPath();
      ctx.arc(0, 0, lensR, 0, Math.PI * 2);
      ctx.fill();

      // Inner optical crosshair inside each lens
      ctx.globalAlpha = isSelected ? 0.85 : 0.45;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, lensR * 0.56, 0, Math.PI * 2);
      ctx.moveTo(-lensR * 0.72, 0);
      ctx.lineTo(-lensR * 0.25, 0);
      ctx.moveTo(lensR * 0.25, 0);
      ctx.lineTo(lensR * 0.72, 0);
      ctx.moveTo(0, -lensR * 0.72);
      ctx.lineTo(0, -lensR * 0.25);
      ctx.moveTo(0, lensR * 0.25);
      ctx.lineTo(0, lensR * 0.72);
      ctx.stroke();

      // Glass specular crescent glint
      ctx.globalAlpha = isSelected ? 0.52 : 0.25;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-lensR * 0.3, -lensR * 0.32, lensR * 0.32, lensR * 0.15, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();

      // Rim glow
      ctx.globalAlpha = 1;
      ctx.strokeStyle = isSelected ? (this.matchFlash > 0.1 ? '#ffd166' : cfg.color) : 'rgba(214, 185, 130, 0.45)';
      ctx.lineWidth = isSelected ? 2.6 : 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, lensR + 1.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }

    // Central aperture hub glow
    const hubR = radius * 0.16;
    const hubGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, hubR);
    hubGrad.addColorStop(0, this.matchFlash > 0.1 ? '#ffd166' : activeCfg.color);
    hubGrad.addColorStop(1, 'rgba(12, 16, 23, 0.9)');
    ctx.globalAlpha = 0.55 + Math.sin(this.time * 2.4) * 0.15;
    ctx.fillStyle = hubGrad;
    ctx.beginPath();
    ctx.arc(0, 0, hubR, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); // end rotating turret transform

    // Fixed top focal reticle indicator (12 o'clock) during gameplay
    if (!isTitle) {
      const focalY = cy - radius * 0.573;
      const irisR = radius * (0.265 + this.aperturePulse * 0.045);

      ctx.strokeStyle = this.matchFlash > 0.08 ? '#ffd166' : activeCfg.color;
      ctx.lineWidth = 2 + this.matchFlash * 2;
      ctx.shadowColor = this.matchFlash > 0.08 ? '#ffd166' : activeCfg.color;
      ctx.shadowBlur = 12 + this.matchFlash * 16;
      ctx.beginPath();
      ctx.arc(drawCx, focalY, irisR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Brass pointer triangle above 12 o'clock
      const tipY = cy - radius * 1.03;
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(drawCx, tipY + 8);
      ctx.lineTo(drawCx - 6, tipY - 3);
      ctx.lineTo(drawCx + 6, tipY - 3);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  private drawOscilloscopeTrace(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    spanW: number
  ): void {
    const lens = LENSES[this.activeLens];
    const halfW = spanW * 0.5;
    const amp = 7 + this.aperturePulse * 8 + this.matchFlash * 9;

    ctx.save();
    // Subtle baseline
    ctx.strokeStyle = 'rgba(214, 185, 130, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - halfW, cy);
    ctx.lineTo(cx + halfW, cy);
    ctx.stroke();

    // Active optical waveform
    const strokeColor =
      this.mismatchJitter > 0.15
        ? '#ff6b6b'
        : this.matchFlash > 0.12
          ? '#ffd166'
          : lens.color;

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.8;
    ctx.shadowColor = strokeColor;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = cx - halfW + t * spanW;
      const env = Math.sin(t * Math.PI); // Taper at ends
      const phase = t * Math.PI * 2 * lens.waveFreq - this.time * 3.4;
      const jitter =
        this.mismatchJitter > 0.05
          ? (Math.sin(t * 47 + this.time * 40) * 6 * this.mismatchJitter)
          : 0;
      const y = cy + (Math.sin(phase) * amp + Math.sin(phase * 2.1) * (amp * 0.25) + jitter) * env;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawDustMotes(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const m of this.motes) {
      const pulse = 0.65 + 0.35 * Math.sin(this.time * 1.6 + m.phase);
      ctx.fillStyle = `rgba(255, 226, 173, ${m.alpha * pulse})`;
      ctx.beginPath();
      ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawSparks(ctx: CanvasRenderingContext2D): void {
    if (this.sparks.length === 0) return;
    ctx.save();
    for (const s of this.sparks) {
      const a = 1 - s.life / s.maxLife;
      ctx.fillStyle = s.color;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
