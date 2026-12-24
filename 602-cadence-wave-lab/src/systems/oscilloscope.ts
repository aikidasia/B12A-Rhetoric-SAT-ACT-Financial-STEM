import type { RhetoricalScheme } from '../types';
import { SCHEMES } from '../data/rehearsals';

export interface OscilloscopeParams {
  resonance: number; // 0..100
  harmonyTarget: number; // 0 (jagged flat) .. 1 (pure golden symmetry)
  scheme: RhetoricalScheme;
  staticActive: boolean;
  lensActive: boolean;
  ovationActive: boolean;
  pointerX: number; // normalized 0..1
  pointerY: number; // normalized 0..1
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

interface RippleWave {
  progress: number; // 0..1
  color: string;
}

export class OscilloscopeRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private backdrop: HTMLImageElement | null = null;
  private backdropLoaded = false;

  private width = 1280;
  private height = 720;
  private dpr = 1;

  private time = 0;
  private harmony = 0.25;
  private staticIntensity = 0;
  private ovationRise = 0;
  private sweepBeamX = -0.2;
  private sweepActive = false;

  private particles: Particle[] = [];
  private ripples: RippleWave[] = [];
  private audienceSeeds: Array<{ xNorm: number; row: number; heightVar: number; phase: number }> = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for OscilloscopeRenderer');
    }
    this.ctx = ctx;

    // Seed stylized auditorium audience silhouettes (3 rows)
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let row = 0; row < 3; row++) {
      const count = 26 + row * 6;
      for (let i = 0; i < count; i++) {
        this.audienceSeeds.push({
          xNorm: (i + 0.5 + (rand() - 0.5) * 0.45) / count,
          row,
          heightVar: 0.85 + rand() * 0.35,
          phase: rand() * Math.PI * 2,
        });
      }
    }

    const img = new Image();
    img.src = 'assets/backgrounds/studio_backdrop.png';
    img.onload = () => {
      this.backdrop = img;
      this.backdropLoaded = true;
    };

    this.resize();
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public triggerRipple(color = '#f5c542', burstCount = 28): void {
    this.ripples.push({ progress: 0, color });
    const scope = this.getScopeRect();
    const cx = scope.x + scope.w * 0.5;
    const cy = scope.y + scope.h * 0.5;
    for (let i = 0; i < burstCount; i++) {
      const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.3;
      const speed = 55 + Math.random() * 140;
      this.particles.push({
        x: cx + (Math.random() - 0.5) * scope.w * 0.5,
        y: cy + (Math.random() - 0.5) * 28,
        vx: Math.cos(angle) * speed * 0.65,
        vy: Math.sin(angle) * speed * 0.45 - 25,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.65,
        size: 1.8 + Math.random() * 2.8,
        color,
      });
    }
  }

  public triggerSweep(startNormX = 0): void {
    this.sweepActive = true;
    this.sweepBeamX = Math.max(-0.05, Math.min(0.35, startNormX));
    const scope = this.getScopeRect();
    for (let i = 0; i < 24; i++) {
      this.particles.push({
        x: scope.x + Math.random() * scope.w,
        y: scope.y + Math.random() * scope.h,
        vx: 120 + Math.random() * 140,
        vy: (Math.random() - 0.5) * 50,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        size: 2 + Math.random() * 2.4,
        color: '#ffe38a',
      });
    }
  }

  public spawnOvationBurst(): void {
    const scope = this.getScopeRect();
    for (let i = 0; i < 48; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: scope.y + scope.h + Math.random() * 80,
        vx: (Math.random() - 0.5) * 60,
        vy: -70 - Math.random() * 120,
        life: 0,
        maxLife: 1.4 + Math.random() * 1.2,
        size: 2.2 + Math.random() * 3.2,
        color: i % 3 === 0 ? '#fff2b2' : '#f5c542',
      });
    }
  }

  public getScopeRect(): { x: number; y: number; w: number; h: number } {
    const isShort = this.height < 480;
    const topMargin = isShort ? 50 : 68;
    const bottomReserve = isShort ? this.height * 0.48 : Math.min(330, this.height * 0.46);
    const availH = Math.max(96, this.height - topMargin - bottomReserve);
    const rightReserve = this.width < 760 ? 64 : 108;
    const leftMargin = this.width < 760 ? 14 : 28;
    return {
      x: leftMargin,
      y: topMargin,
      w: Math.max(220, this.width - leftMargin - rightReserve),
      h: availH,
    };
  }

  public step(dt: number, params: OscilloscopeParams): void {
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);
    this.time += clampedDt;

    // Smoothly track harmony & static & ovation rise
    const harmonyRate = 4.2;
    this.harmony += (params.harmonyTarget - this.harmony) * Math.min(1, clampedDt * harmonyRate);

    const staticTarget = params.staticActive ? 1 : 0;
    this.staticIntensity += (staticTarget - this.staticIntensity) * Math.min(1, clampedDt * 8.5);

    const ovationTarget = params.ovationActive ? 1 : 0;
    this.ovationRise += (ovationTarget - this.ovationRise) * Math.min(1, clampedDt * 2.4);

    if (this.sweepActive) {
      this.sweepBeamX += clampedDt * 2.4;
      if (this.sweepBeamX > 1.15) {
        this.sweepActive = false;
      }
    }

    // Update ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].progress += clampedDt * 1.25;
      if (this.ripples[i].progress >= 1) {
        this.ripples.splice(i, 1);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clampedDt;
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vx *= 0.985;
      p.vy *= 0.985;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }

    // Ambient golden motes during ovation or high resonance
    if ((params.ovationActive || params.resonance >= 80) && this.particles.length < 70 && Math.random() < clampedDt * 14) {
      const scope = this.getScopeRect();
      this.particles.push({
        x: scope.x + Math.random() * scope.w,
        y: scope.y + scope.h * (0.65 + Math.random() * 0.35),
        vx: (Math.random() - 0.5) * 24,
        vy: -28 - Math.random() * 44,
        life: 0,
        maxLife: 1.5 + Math.random() * 1.2,
        size: 1.5 + Math.random() * 2.2,
        color: '#f5c542',
      });
    }
  }

  public render(params: OscilloscopeParams): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // 1. Studio Backdrop
    if (this.backdropLoaded && this.backdrop) {
      const img = this.backdrop;
      const scale = Math.max(w / img.width, h / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#0c111b');
      grad.addColorStop(1, '#141c2b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Dark atmospheric tint so waveforms & UI remain ultra-legible
    const bgOverlay = ctx.createLinearGradient(0, 0, 0, h);
    bgOverlay.addColorStop(0, 'rgba(9, 13, 22, 0.58)');
    bgOverlay.addColorStop(0.5, 'rgba(10, 15, 25, 0.48)');
    bgOverlay.addColorStop(1, 'rgba(7, 10, 18, 0.84)');
    ctx.fillStyle = bgOverlay;
    ctx.fillRect(0, 0, w, h);

    const scope = this.getScopeRect();

    // 2. Oscilloscope Glass Frame
    ctx.save();
    this.roundRect(ctx, scope.x, scope.y, scope.w, scope.h, 14);
    ctx.fillStyle = 'rgba(8, 13, 22, 0.72)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = params.staticActive
      ? 'rgba(244, 63, 94, 0.75)'
      : params.resonance >= 80
        ? 'rgba(245, 197, 66, 0.78)'
        : 'rgba(148, 163, 184, 0.28)';
    ctx.stroke();
    ctx.clip();

    // Warm golden ambient glow inside oscilloscope as resonance rises
    const glowAlpha = 0.06 + (params.resonance / 100) * 0.2 + this.ovationRise * 0.16;
    const rad = ctx.createRadialGradient(
      scope.x + scope.w * 0.5,
      scope.y + scope.h * 0.5,
      10,
      scope.x + scope.w * 0.5,
      scope.y + scope.h * 0.5,
      scope.w * 0.58,
    );
    rad.addColorStop(0, `rgba(245, 197, 66, ${glowAlpha.toFixed(3)})`);
    rad.addColorStop(1, 'rgba(245, 197, 66, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(scope.x, scope.y, scope.w, scope.h);

    // 3. Stadium Audience Silhouettes at bottom of observation window
    this.drawAudience(ctx, scope, params);

    // 4. Precision Oscilloscope Grid
    this.drawGrid(ctx, scope);

    // 5. Harmonic Ripples
    for (const r of this.ripples) {
      const rx = scope.x + scope.w * 0.5;
      const ry = scope.y + scope.h * 0.5;
      const radiusX = scope.w * 0.56 * r.progress;
      const radiusY = scope.h * 0.55 * r.progress;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(rx, ry, Math.max(1, radiusX), Math.max(1, radiusY), 0, 0, Math.PI * 2);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = (1 - r.progress) * 0.65;
      ctx.lineWidth = 3 * (1 - r.progress) + 1;
      ctx.stroke();
      ctx.restore();
    }

    // 6. Primary & Secondary Cadence Waveforms
    this.drawWaveforms(ctx, scope, params);

    // 7. Jargon Static Interference Layer
    if (this.staticIntensity > 0.02) {
      this.drawStaticInterference(ctx, scope, this.staticIntensity);
    }

    // 8. Acoustic Sweep Beam
    if (this.sweepActive) {
      const bx = scope.x + this.sweepBeamX * scope.w;
      const beamW = Math.max(54, scope.w * 0.12);
      const beamGrad = ctx.createLinearGradient(bx - beamW, 0, bx + beamW * 0.4, 0);
      beamGrad.addColorStop(0, 'rgba(245, 197, 66, 0)');
      beamGrad.addColorStop(0.65, 'rgba(245, 197, 66, 0.35)');
      beamGrad.addColorStop(0.88, 'rgba(255, 245, 196, 0.85)');
      beamGrad.addColorStop(1, 'rgba(245, 197, 66, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(bx - beamW, scope.y, beamW * 1.4, scope.h);
    }

    // 9. Orator Lens Optical Reticle inside scope
    if (params.lensActive) {
      const lx = scope.x + Math.max(0.1, Math.min(0.9, params.pointerX)) * scope.w;
      const ly = scope.y + scope.h * 0.5;
      const lr = Math.min(scope.h * 0.42, 68);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 227, 138, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(lx - lr - 10, ly);
      ctx.lineTo(lx - lr + 6, ly);
      ctx.moveTo(lx + lr - 6, ly);
      ctx.lineTo(lx + lr + 10, ly);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // 10. Floating Golden Particles (rendered above frame)
    for (const p of this.particles) {
      const alpha = Math.sin((p.life / p.maxLife) * Math.PI);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha * 0.9);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawAudience(
    ctx: CanvasRenderingContext2D,
    scope: { x: number; y: number; w: number; h: number },
    params: OscilloscopeParams,
  ): void {
    const baseBottom = scope.y + scope.h;
    const resNorm = params.resonance / 100;

    // Subtle stadium spotlights sweeping during high resonance or ovation
    if (resNorm > 0.55 || this.ovationRise > 0.05) {
      const spotAlpha = Math.max(0, (resNorm - 0.55) * 0.22 + this.ovationRise * 0.24);
      for (let s = 0; s < 3; s++) {
        const originX = scope.x + scope.w * (0.2 + s * 0.3);
        const sway = Math.sin(this.time * (0.7 + s * 0.2) + s) * scope.w * 0.12;
        const grad = ctx.createLinearGradient(originX, scope.y, originX + sway, baseBottom);
        grad.addColorStop(0, `rgba(255, 224, 130, ${spotAlpha.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 224, 130, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(originX - 12, scope.y);
        ctx.lineTo(originX + 12, scope.y);
        ctx.lineTo(originX + sway + 70, baseBottom);
        ctx.lineTo(originX + sway - 70, baseBottom);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Draw 3 rows of audience silhouettes
    for (const person of this.audienceSeeds) {
      const px = scope.x + person.xNorm * scope.w;
      const rowOffset = (2 - person.row) * 8;
      // Standing wave rises left-to-right during ovation
      const waveDelay = Math.max(0, Math.min(1, this.ovationRise * 1.45 - person.xNorm * 0.45));
      const cheerBounce = waveDelay > 0.2 ? Math.abs(Math.sin(this.time * 6.5 + person.phase)) * 4 * waveDelay : 0;
      const sway = Math.sin(this.time * 1.6 + person.phase) * (1.2 + resNorm * 1.6);

      const standLift = waveDelay * 16 * person.heightVar;
      const shoulderH = (12 + person.row * 3) * person.heightVar + standLift;
      const headR = (3.4 + person.row * 0.7) * person.heightVar;
      const py = baseBottom - rowOffset - cheerBounce;

      // Silhouette body
      const shade = 12 + person.row * 5;
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 11})`;
      ctx.beginPath();
      ctx.ellipse(px + sway, py, headR * 2.1, shoulderH * 0.65, 0, Math.PI, 0);
      ctx.fill();

      // Head
      ctx.beginPath();
      ctx.arc(px + sway, py - shoulderH * 0.65 - headR * 0.5, headR, 0, Math.PI * 2);
      ctx.fill();

      // Warm golden rim light on shoulders/head as resonance climbs
      if (resNorm > 0.35 || waveDelay > 0.1) {
        const rimAlpha = Math.min(0.85, (resNorm - 0.3) * 0.55 + waveDelay * 0.55);
        ctx.strokeStyle = `rgba(245, 197, 66, ${rimAlpha.toFixed(2)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(px + sway, py - shoulderH * 0.65 - headR * 0.5, headR, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
    }
  }

  private drawGrid(ctx: CanvasRenderingContext2D, scope: { x: number; y: number; w: number; h: number }): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
    ctx.lineWidth = 1;

    const cols = 10;
    for (let i = 1; i < cols; i++) {
      const gx = scope.x + (scope.w * i) / cols;
      ctx.beginPath();
      ctx.moveTo(gx, scope.y);
      ctx.lineTo(gx, scope.y + scope.h);
      ctx.stroke();
    }

    const rows = 4;
    for (let j = 1; j < rows; j++) {
      const gy = scope.y + (scope.h * j) / rows;
      ctx.beginPath();
      ctx.moveTo(scope.x, gy);
      ctx.lineTo(scope.x + scope.w, gy);
      ctx.stroke();
    }

    // Center zero-axis
    ctx.strokeStyle = 'rgba(245, 197, 66, 0.22)';
    ctx.beginPath();
    ctx.moveTo(scope.x, scope.y + scope.h * 0.5);
    ctx.lineTo(scope.x + scope.w, scope.y + scope.h * 0.5);
    ctx.stroke();

    // Subtle technical calibration labels
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.font = '10px "Space Mono", monospace';
    ctx.fillText('CH-1 CADENCE', scope.x + 12, scope.y + 16);
    ctx.fillText('SYMMETRY LOCK', scope.x + scope.w - 94, scope.y + 16);
    ctx.restore();
  }

  private drawWaveforms(
    ctx: CanvasRenderingContext2D,
    scope: { x: number; y: number; w: number; h: number },
    params: OscilloscopeParams,
  ): void {
    const midY = scope.y + scope.h * 0.46;
    const amp = scope.h * (0.16 + this.harmony * 0.17 + this.ovationRise * 0.06);
    const schemeMeta = SCHEMES[params.scheme];
    const samples = 140;

    // Compute harmonic vs jagged wave point
    const evalWave = (u: number, trackOffset: number): number => {
      const envelope = Math.sin(u * Math.PI); // smooth taper at edges
      const t = this.time;

      // Messy jagged flat-line waveform
      const jagged =
        (Math.sin(u * 29 + t * 4.2) * 0.32 +
          Math.sin(u * 61 - t * 6.5) * 0.22 +
          Math.cos(u * 103 + t * 9.1) * 0.16 +
          ((Math.sin(u * 19 + t * 2.1) > 0 ? 1 : -1) * 0.14)) *
        amp *
        0.72;

      // Smooth golden symmetry wave tailored to rhetorical scheme
      let pure = 0;
      switch (params.scheme) {
        case 'anaphora': {
          // 3 repeating golden pulse crests
          const beat = Math.pow(Math.abs(Math.sin(u * Math.PI * 3 - t * 1.4)), 0.75);
          pure = Math.sin(u * Math.PI * 6 - t * 3.0 + trackOffset) * beat * amp;
          break;
        }
        case 'antithesis': {
          // Opposing mirrored lobes
          const sign = u < 0.5 ? 1 : -1;
          pure = Math.sin(u * Math.PI * 4 - t * 2.6 + trackOffset) * amp * (0.85 + 0.15 * sign);
          break;
        }
        case 'parallelism': {
          // Twin synchronized carrier waves
          pure = Math.sin(u * Math.PI * 5 - t * 2.8) * amp * 0.85 + trackOffset * amp * 0.28;
          break;
        }
        case 'chiasmus': {
          // AB -> BA symmetric mirror envelope around u = 0.5
          const distFromCenter = Math.abs(u - 0.5) * 2;
          pure = Math.cos(distFromCenter * Math.PI * 3 - t * 2.6 + trackOffset) * amp;
          break;
        }
        case 'rhetorical_question': {
          // Rising inflection curve toward right
          const rise = (u - 0.5) * amp * 0.55;
          pure = Math.sin(u * Math.PI * 4 - t * 2.5 + trackOffset) * amp * 0.75 - rise;
          break;
        }
      }

      // Add static noise spikes if Jargon Static is active
      const staticNoise =
        this.staticIntensity > 0.01
          ? (Math.sin(u * 147 + t * 28) * Math.cos(u * 83 - t * 19)) * amp * 0.95 * this.staticIntensity
          : 0;

      return midY + (jagged * (1 - this.harmony) + pure * this.harmony) * envelope + staticNoise;
    };

    // Draw secondary harmonic echo wave (glowing scheme color)
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const x = scope.x + u * scope.w;
      const y = evalWave(u, Math.PI * 0.55);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = params.staticActive ? 'rgba(56, 189, 248, 0.55)' : schemeMeta.color;
    ctx.globalAlpha = 0.25 + this.harmony * 0.45;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Draw primary glowing golden cadence wave
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const x = scope.x + u * scope.w;
      const y = evalWave(u, 0);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const waveColor = params.staticActive
      ? '#fb7185'
      : this.harmony > 0.55
        ? '#f5c542'
        : '#cbd5e1';

    ctx.shadowColor = params.staticActive ? 'rgba(244, 63, 94, 0.85)' : 'rgba(245, 197, 66, 0.85)';
    ctx.shadowBlur = 10 + this.harmony * 14;
    ctx.strokeStyle = waveColor;
    ctx.lineWidth = 2.6 + this.harmony * 1.4;
    ctx.stroke();

    // Crisp bright inner core line
    ctx.shadowBlur = 0;
    ctx.strokeStyle = params.staticActive ? '#ffe4e6' : '#fff8dc';
    ctx.globalAlpha = 0.55 + this.harmony * 0.35;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  }

  private drawStaticInterference(
    ctx: CanvasRenderingContext2D,
    scope: { x: number; y: number; w: number; h: number },
    intensity: number,
  ): void {
    ctx.save();
    const bars = 9;
    for (let i = 0; i < bars; i++) {
      const phase = Math.sin(this.time * 19 + i * 7.3);
      if (phase > 0.15) {
        const y = scope.y + ((i + 0.5) / bars) * scope.h + Math.sin(this.time * 40 + i) * 6;
        const barH = 2 + (i % 3) * 2;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(244, 63, 94, ${(0.28 * intensity).toFixed(2)})`
          : `rgba(56, 189, 248, ${(0.24 * intensity).toFixed(2)})`;
        ctx.fillRect(scope.x, y, scope.w, barH);
      }
    }
    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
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
