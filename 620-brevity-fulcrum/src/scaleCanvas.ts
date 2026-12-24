import type {
  ConfettiLetter,
  FloatingCallout,
  InkSplatter,
  ScaleVisualState,
  StampEffect,
} from './types';

const CONFETTI_COLORS = [
  { text: '#FAF6EE', bg: '#B91C1C' }, // editorial crimson
  { text: '#1C1917', bg: '#EAB308' }, // brass gold
  { text: '#FAF6EE', bg: '#1C1917' }, // newsprint ink
  { text: '#1C1917', bg: '#E7DFD1' }, // archival paper
  { text: '#FAF6EE', bg: '#0F766E' }, // proofreader teal
];

export class ScaleCanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement | null = null;
  private bgLoaded = false;

  private width = 1280;
  private height = 720;
  private dpr = 1;

  // Stage rectangle where the balance scale sits (updated from DOM #scale-stage)
  private stageRect = { x: 0, y: 210, width: 1280, height: 220 };

  // Spring physics for the balance beam
  private angle = 0.08;
  private angularVel = 0;
  private targetAngle = 0.08;
  private idleTime = 0;
  private shakeTime = 0;
  private balanceGlow = 0;
  private flashColor = '';
  private flashAlpha = 0;

  private visualState: ScaleVisualState = {
    originalWords: 12,
    previewWords: null,
    previewLabel: null,
    verdict: 'idle',
    verdictText: '',
    meaningPct: null,
    wordCountDisplay: 12,
  };

  private confetti: ConfettiLetter[] = [];
  private splatters: InkSplatter[] = [];
  private callouts: FloatingCallout[] = [];
  private stamp: StampEffect = {
    active: false,
    label: 'APPROVED',
    sublabel: 'CONCISE',
    elapsed: 0,
    duration: 1.05,
    x: 640,
    y: 320,
    rotation: -0.14,
    color: '#B91C1C',
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;

    const img = new Image();
    img.src = 'assets/backgrounds/copy_desk.png';
    img.onload = () => {
      this.bgImage = img;
      this.bgLoaded = true;
    };

    this.resize();
  }

  public resize(stageEl?: HTMLElement | null): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    if (stageEl) {
      const rect = stageEl.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        this.stageRect = {
          x: rect.left,
          y: rect.top,
          width: rect.width,
          height: rect.height,
        };
        return;
      }
    }

    this.stageRect = {
      x: 0,
      y: this.height * 0.28,
      width: this.width,
      height: this.height * 0.3,
    };
  }

  public setStageRect(rect: { x: number; y: number; width: number; height: number }): void {
    if (rect.width > 40 && rect.height > 40) {
      this.stageRect = rect;
    }
  }

  public setScaleState(state: ScaleVisualState): void {
    this.visualState = state;

    if (state.verdict === 'balanced') {
      this.targetAngle = 0;
      this.balanceGlow = 1;
    } else if (state.verdict === 'overweight') {
      // Right pan (word count) sinks heavily
      this.targetAngle = 0.29;
      this.shakeTime = 0.34;
      this.flashColor = '#B91C1C';
      this.flashAlpha = 0.16;
    } else if (state.verdict === 'underweight') {
      // Left pan (meaning) shoots up because meaning/grammar dropped
      this.targetAngle = -0.29;
      this.shakeTime = 0.34;
      this.flashColor = '#B91C1C';
      this.flashAlpha = 0.16;
    } else if (state.verdict === 'preview' && state.previewWords !== null) {
      // Gently respond to word-count difference without spoiling meaning
      const ratio = (state.previewWords - state.originalWords) / Math.max(1, state.originalWords);
      // Shorter options lift the right pan slightly; longer options sink the right pan
      this.targetAngle = Math.max(-0.16, Math.min(0.22, 0.14 + ratio * 0.55));
    } else {
      // Idle: original sentence is bloated, so right pan tilts down slightly
      this.targetAngle = 0.14;
    }
  }

  public triggerStamp(label: string, sublabel: string, color = '#B91C1C'): void {
    const cx = this.stageRect.x + this.stageRect.width * 0.5;
    const cy = this.stageRect.y + this.stageRect.height * 0.48;
    this.stamp = {
      active: true,
      label,
      sublabel,
      elapsed: 0,
      duration: 1.05,
      x: cx,
      y: cy,
      rotation: -0.14 + (Math.random() - 0.5) * 0.08,
      color,
    };
    this.flashColor = '#15803D';
    this.flashAlpha = 0.12;

    // Spawn crisp ink splatter droplets around the stamp
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 210;
      this.splatters.push({
        x: cx + (Math.random() - 0.5) * 90,
        y: cy + (Math.random() - 0.5) * 36,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        radius: 2 + Math.random() * 4.5,
        alpha: 0.85,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
      });
    }
  }

  public spawnConfettiLetters(words: string[], originY?: number): void {
    const rawChars = words
      .join(' ')
      .replace(/[^A-Za-z0-9]/g, '')
      .toUpperCase()
      .split('');

    const chars = rawChars.length > 0 ? rawChars : ['C', 'U', 'T', '!'];
    // Ensure at least 14 confetti letter tiles for a joyful burst
    const count = Math.min(34, Math.max(14, chars.length * 2));
    const cx = this.stageRect.x + this.stageRect.width * 0.5;
    const startY = originY ?? Math.max(96, this.stageRect.y - 16);

    for (let i = 0; i < count; i++) {
      const char = chars[i % chars.length];
      const palette = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      const spreadX = (Math.random() - 0.5) * Math.min(360, this.width * 0.45);
      this.confetti.push({
        char,
        x: cx + spreadX,
        y: startY + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 260,
        vy: -140 - Math.random() * 220,
        rotation: (Math.random() - 0.5) * 0.8,
        vRot: (Math.random() - 0.5) * 7.5,
        size: 16 + Math.random() * 10,
        color: palette.text,
        bgColor: palette.bg,
        alpha: 1,
        life: 0,
        maxLife: 1.35 + Math.random() * 0.65,
        flutterPhase: Math.random() * Math.PI * 2,
      });
    }
  }

  public spawnCallout(text: string, color: string, offsetX = 0, offsetY = 0): void {
    const cx = this.stageRect.x + this.stageRect.width * 0.5 + offsetX;
    const cy = this.stageRect.y + this.stageRect.height * 0.35 + offsetY;
    this.callouts.push({
      text,
      x: cx,
      y: cy,
      vy: -58,
      color,
      alpha: 1,
      life: 0,
      maxLife: 1.15,
      scale: 1,
    });
  }

  public clearEffects(): void {
    this.confetti = [];
    this.splatters = [];
    this.callouts = [];
    this.stamp.active = false;
    this.balanceGlow = 0;
    this.flashAlpha = 0;
    this.shakeTime = 0;
  }

  public update(dt: number): void {
    const clampedDt = Math.min(0.05, Math.max(0, dt));
    this.idleTime += clampedDt;

    // Smooth spring-damper physics on the fulcrum beam
    const breathe =
      this.visualState.verdict === 'idle' || this.visualState.verdict === 'preview'
        ? Math.sin(this.idleTime * 2.1) * 0.014
        : 0;
    const desired = this.targetAngle + breathe;
    const stiffness = 135;
    const damping = 13.5;
    const force = (desired - this.angle) * stiffness;
    this.angularVel += (force - this.angularVel * damping) * clampedDt;
    this.angle += this.angularVel * clampedDt;

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - clampedDt);
    }
    if (this.balanceGlow > 0) {
      this.balanceGlow = Math.max(0, this.balanceGlow - clampedDt * 1.1);
    }
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - clampedDt * 0.55);
    }

    // Update stamp
    if (this.stamp.active) {
      this.stamp.elapsed += clampedDt;
      if (this.stamp.elapsed >= this.stamp.duration) {
        this.stamp.active = false;
      }
    }

    // Update confetti letters
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life += clampedDt;
      if (c.life >= c.maxLife) {
        this.confetti.splice(i, 1);
        continue;
      }
      c.vy += 420 * clampedDt; // gentle paper gravity
      c.vx *= 1 - 0.85 * clampedDt;
      c.x += (c.vx + Math.sin(this.idleTime * 7 + c.flutterPhase) * 32) * clampedDt;
      c.y += c.vy * clampedDt;
      c.rotation += c.vRot * clampedDt;
      const t = c.life / c.maxLife;
      c.alpha = t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;
    }

    // Update ink splatters
    for (let i = this.splatters.length - 1; i >= 0; i--) {
      const s = this.splatters[i];
      s.life += clampedDt;
      if (s.life >= s.maxLife) {
        this.splatters.splice(i, 1);
        continue;
      }
      s.vx *= 1 - 4.2 * clampedDt;
      s.vy = s.vy * (1 - 4.2 * clampedDt) + 180 * clampedDt;
      s.x += s.vx * clampedDt;
      s.y += s.vy * clampedDt;
      s.alpha = Math.max(0, 0.85 * (1 - s.life / s.maxLife));
    }

    // Update floating callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const f = this.callouts[i];
      f.life += clampedDt;
      if (f.life >= f.maxLife) {
        this.callouts.splice(i, 1);
        continue;
      }
      f.y += f.vy * clampedDt;
      f.vy *= 1 - 1.5 * clampedDt;
      const t = f.life / f.maxLife;
      f.alpha = t > 0.55 ? Math.max(0, 1 - (t - 0.55) / 0.45) : 1;
      f.scale = t < 0.14 ? 0.85 + (t / 0.14) * 0.22 : 1.02;
    }
  }

  public render(showScale: boolean): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackground(ctx);

    if (showScale) {
      this.drawBalanceScale(ctx);
    }

    if (this.flashAlpha > 0.002) {
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.globalAlpha = 1;
    }

    this.drawSplatters(ctx);
    this.drawStamp(ctx);
    this.drawConfetti(ctx);
    this.drawCallouts(ctx);

    ctx.restore();
  }

  private drawBackground(ctx: CanvasRenderingContext2D): void {
    // Warm fallback fill
    ctx.fillStyle = '#F3ECE0';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgLoaded && this.bgImage) {
      const iw = this.bgImage.naturalWidth || 2048;
      const ih = this.bgImage.naturalHeight || 1024;
      const scale = Math.max(this.width / iw, this.height / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (this.width - dw) * 0.5;
      const dy = (this.height - dh) * 0.5;
      ctx.drawImage(this.bgImage, dx, dy, dw, dh);
    }

    // Subtle editorial vignette for legibility
    const grad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.45,
      Math.min(this.width, this.height) * 0.25,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.78
    );
    grad.addColorStop(0, 'rgba(255, 250, 240, 0.08)');
    grad.addColorStop(1, 'rgba(42, 31, 21, 0.16)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawBalanceScale(ctx: CanvasRenderingContext2D): void {
    const r = this.stageRect;
    const cx = r.x + r.width * 0.5;
    const compact = r.height < 155 || this.width < 680;

    // Fit geometry cleanly inside stageRect
    const scaleFactor = Math.min(
      1.15,
      Math.max(0.56, Math.min(r.width / 560, r.height / 185))
    );

    const shakeX =
      this.shakeTime > 0 ? Math.sin(this.shakeTime * 55) * 6 * (this.shakeTime / 0.34) : 0;

    const baseY = r.y + r.height * 0.86;
    const pivotY = baseY - 104 * scaleFactor;
    const beamHalf = 158 * scaleFactor;
    const chainLen = 58 * scaleFactor;
    const panWidth = 108 * scaleFactor;

    ctx.save();
    ctx.translate(cx + shakeX, 0);

    // Subtle ruled baseline on paper
    ctx.strokeStyle = 'rgba(28, 25, 23, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-beamHalf * 1.35, baseY + 6 * scaleFactor);
    ctx.lineTo(beamHalf * 1.35, baseY + 6 * scaleFactor);
    ctx.stroke();

    // Equilibrium dial arc behind pivot
    const dialRadius = 46 * scaleFactor;
    ctx.save();
    ctx.translate(0, pivotY);
    ctx.strokeStyle = 'rgba(28, 25, 23, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, dialRadius, -Math.PI * 0.75, -Math.PI * 0.25);
    ctx.stroke();

    // Tick marks along top dial
    for (let i = -3; i <= 3; i++) {
      const a = -Math.PI * 0.5 + i * 0.13;
      const inner = i === 0 ? dialRadius - 9 * scaleFactor : dialRadius - 5 * scaleFactor;
      ctx.strokeStyle = i === 0 ? '#B91C1C' : 'rgba(28, 25, 23, 0.35)';
      ctx.lineWidth = i === 0 ? 2.2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * (dialRadius + 2), Math.sin(a) * (dialRadius + 2));
      ctx.stroke();
    }

    // Balance glow halo when equilibrium hit
    if (this.balanceGlow > 0.01) {
      ctx.fillStyle = `rgba(21, 128, 61, ${this.balanceGlow * 0.22})`;
      ctx.beginPath();
      ctx.arc(0, 0, dialRadius * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Pedestal base & central pillar (editorial ink-black & brushed brass)
    const baseW = 112 * scaleFactor;
    const baseH = 14 * scaleFactor;
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.roundRect(-baseW * 0.5, baseY - baseH * 0.5, baseW, baseH, 5 * scaleFactor);
    ctx.fill();

    // Brass accent trim on pedestal
    ctx.fillStyle = '#B48A3C';
    ctx.fillRect(-baseW * 0.42, baseY - baseH * 0.5, baseW * 0.84, 3 * scaleFactor);

    // Tapered fulcrum pillar
    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.moveTo(-12 * scaleFactor, baseY - baseH * 0.5);
    ctx.lineTo(-5.5 * scaleFactor, pivotY);
    ctx.lineTo(5.5 * scaleFactor, pivotY);
    ctx.lineTo(12 * scaleFactor, baseY - baseH * 0.5);
    ctx.closePath();
    ctx.fill();

    // Fulcrum triangle highlight
    ctx.fillStyle = '#C99E4B';
    ctx.beginPath();
    ctx.moveTo(0, pivotY - 12 * scaleFactor);
    ctx.lineTo(-10 * scaleFactor, pivotY + 8 * scaleFactor);
    ctx.lineTo(10 * scaleFactor, pivotY + 8 * scaleFactor);
    ctx.closePath();
    ctx.fill();

    // Compute rotated beam endpoints
    const cosA = Math.cos(this.angle);
    const sinA = Math.sin(this.angle);
    const leftX = -beamHalf * cosA;
    const leftY = pivotY - beamHalf * sinA;
    const rightX = beamHalf * cosA;
    const rightY = pivotY + beamHalf * sinA;

    // Beam needle pointing up into the dial
    ctx.save();
    ctx.translate(0, pivotY);
    ctx.rotate(this.angle);

    const needleColor =
      this.visualState.verdict === 'balanced'
        ? '#15803D'
        : this.visualState.verdict === 'overweight' || this.visualState.verdict === 'underweight'
          ? '#B91C1C'
          : '#1C1917';
    ctx.strokeStyle = needleColor;
    ctx.lineWidth = 2.6 * scaleFactor;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -dialRadius + 4 * scaleFactor);
    ctx.stroke();

    // Crossbeam bar
    const beamGrad = ctx.createLinearGradient(0, -5 * scaleFactor, 0, 5 * scaleFactor);
    beamGrad.addColorStop(0, '#D4AF5A');
    beamGrad.addColorStop(0.5, '#A1792E');
    beamGrad.addColorStop(1, '#6E501B');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.roundRect(-beamHalf - 6 * scaleFactor, -4.5 * scaleFactor, (beamHalf + 6 * scaleFactor) * 2, 9 * scaleFactor, 4 * scaleFactor);
    ctx.fill();
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // End finials
    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.arc(-beamHalf, 0, 5.5 * scaleFactor, 0, Math.PI * 2);
    ctx.arc(beamHalf, 0, 5.5 * scaleFactor, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Central pivot rivet
    ctx.fillStyle = '#FAF6EE';
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 2.2 * scaleFactor;
    ctx.beginPath();
    ctx.arc(0, pivotY, 7.5 * scaleFactor, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Left Pan: MEANING
    this.drawPan(
      ctx,
      leftX,
      leftY,
      chainLen,
      panWidth,
      scaleFactor,
      'left',
      compact
    );

    // Right Pan: WORD COUNT
    this.drawPan(
      ctx,
      rightX,
      rightY,
      chainLen,
      panWidth,
      scaleFactor,
      'right',
      compact
    );

    // Status verdict pill centered on pedestal base
    const statusText = this.visualState.verdictText;
    if (statusText) {
      const pillFontSize = Math.max(11, Math.round(11.5 * scaleFactor));
      ctx.font = `700 ${pillFontSize}px "Space Mono", monospace`;
      const tw = ctx.measureText(statusText).width;
      const pw = tw + 22 * scaleFactor;
      const ph = 22 * scaleFactor;
      const py = baseY + 12 * scaleFactor;

      let pillBg = '#292524';
      let pillFg = '#FAF6EE';
      if (this.visualState.verdict === 'balanced') {
        pillBg = '#15803D';
      } else if (
        this.visualState.verdict === 'overweight' ||
        this.visualState.verdict === 'underweight'
      ) {
        pillBg = '#B91C1C';
      } else if (this.visualState.verdict === 'preview') {
        pillBg = '#78350F';
      }

      ctx.fillStyle = pillBg;
      ctx.beginPath();
      ctx.roundRect(-pw * 0.5, py - ph * 0.5, pw, ph, 4);
      ctx.fill();

      ctx.fillStyle = pillFg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(statusText, 0, py + 0.5);
    }

    ctx.restore();
  }

  private drawPan(
    ctx: CanvasRenderingContext2D,
    anchorX: number,
    anchorY: number,
    chainLen: number,
    panWidth: number,
    s: number,
    side: 'left' | 'right',
    compact: boolean
  ): void {
    const sway = -this.angularVel * 0.045;
    const panY = anchorY + chainLen;

    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.rotate(sway);

    // Chains
    ctx.strokeStyle = '#57534E';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-panWidth * 0.42, chainLen);
    ctx.moveTo(0, 0);
    ctx.lineTo(panWidth * 0.42, chainLen);
    ctx.stroke();

    // Pan weights sitting on the tray
    if (side === 'left') {
      this.drawMeaningWeights(ctx, 0, chainLen, panWidth, s);
    } else {
      this.drawWordWeights(ctx, 0, chainLen, panWidth, s);
    }

    // Brass tray dish
    const trayGrad = ctx.createLinearGradient(0, chainLen - 2, 0, chainLen + 11 * s);
    trayGrad.addColorStop(0, '#D4AF5A');
    trayGrad.addColorStop(1, '#8C6621');
    ctx.fillStyle = trayGrad;
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-panWidth * 0.5, chainLen);
    ctx.lineTo(panWidth * 0.5, chainLen);
    ctx.quadraticCurveTo(panWidth * 0.38, chainLen + 12 * s, 0, chainLen + 12 * s);
    ctx.quadraticCurveTo(-panWidth * 0.38, chainLen + 12 * s, -panWidth * 0.5, chainLen);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pan label underneath tray
    const labelFont = Math.max(10, Math.round((compact ? 10 : 11.5) * s));
    ctx.font = `700 ${labelFont}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#1C1917';

    if (side === 'left') {
      const mText =
        this.visualState.meaningPct !== null
          ? `MEANING ${this.visualState.meaningPct}%`
          : 'MEANING';
      ctx.fillText(mText, 0, chainLen + 15 * s);
    } else {
      const wCount = this.visualState.previewWords ?? this.visualState.wordCountDisplay;
      ctx.fillText(`${wCount} WORDS`, 0, chainLen + 15 * s);
    }

    ctx.restore();
    void panY;
  }

  private drawMeaningWeights(
    ctx: CanvasRenderingContext2D,
    cx: number,
    trayY: number,
    panWidth: number,
    s: number
  ): void {
    const pct = this.visualState.meaningPct;
    const isLost = this.visualState.verdict === 'underweight';
    const isBalanced = this.visualState.verdict === 'balanced';

    const sealW = panWidth * 0.52;
    const sealH = 26 * s;

    ctx.fillStyle = isLost ? '#FEE2E2' : isBalanced ? '#DCFCE7' : '#FAF6EE';
    ctx.strokeStyle = isLost ? '#B91C1C' : isBalanced ? '#15803D' : '#1C1917';
    ctx.lineWidth = 1.8 * s;

    ctx.beginPath();
    ctx.roundRect(cx - sealW * 0.5, trayY - sealH, sealW, sealH, 4 * s);
    ctx.fill();
    ctx.stroke();

    // Brass handle ring on top of weight
    ctx.strokeStyle = '#A1792E';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.arc(cx, trayY - sealH - 3 * s, 5 * s, Math.PI, 0);
    ctx.stroke();

    const fontSz = Math.max(10, Math.round(12 * s));
    ctx.font = `700 ${fontSz}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isLost ? '#B91C1C' : isBalanced ? '#15803D' : '#292524';
    const label = pct === null ? '100%?' : `${pct}%`;
    ctx.fillText(label, cx, trayY - sealH * 0.5 + 1);
  }

  private drawWordWeights(
    ctx: CanvasRenderingContext2D,
    cx: number,
    trayY: number,
    panWidth: number,
    s: number
  ): void {
    const words = this.visualState.previewWords ?? this.visualState.wordCountDisplay;
    const orig = Math.max(1, this.visualState.originalWords);
    const blocks = Math.max(2, Math.min(8, Math.round((words / orig) * 6)));
    const isHeavy = this.visualState.verdict === 'overweight';
    const isBalanced = this.visualState.verdict === 'balanced';

    const cols = 3;
    const bw = (panWidth * 0.72) / cols;
    const bh = 9 * s;
    const gap = 2 * s;

    for (let i = 0; i < blocks; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const bx = cx - (cols * bw + (cols - 1) * gap) * 0.5 + col * (bw + gap);
      const by = trayY - (row + 1) * (bh + gap);

      ctx.fillStyle = isHeavy
        ? '#B91C1C'
        : isBalanced
          ? '#15803D'
          : row >= 1
            ? '#57534E'
            : '#292524';
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 2 * s);
      ctx.fill();
    }
  }

  private drawStamp(ctx: CanvasRenderingContext2D): void {
    if (!this.stamp.active) return;

    const t = this.stamp.elapsed / this.stamp.duration;
    // Fast slam in (0..0.14), hold (0.14..0.72), fade out (0.72..1.0)
    let scale = 1;
    let alpha = 0.94;
    if (t < 0.14) {
      const p = t / 0.14;
      scale = 1.9 - 0.96 * (1 - Math.pow(1 - p, 3));
      alpha = Math.min(0.95, p * 1.4);
    } else if (t < 0.22) {
      const p = (t - 0.14) / 0.08;
      scale = 0.94 + 0.06 * p;
    } else if (t > 0.72) {
      alpha = Math.max(0, 0.94 * (1 - (t - 0.72) / 0.28));
    }

    ctx.save();
    ctx.translate(this.stamp.x, this.stamp.y);
    ctx.rotate(this.stamp.rotation);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    const w = 232;
    const h = 76;

    // Paper-tint ink backing so stamp pops crisply over the scale
    ctx.fillStyle = 'rgba(250, 246, 238, 0.9)';
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 8);
    ctx.fill();

    // Outer double rubber-stamp border
    ctx.strokeStyle = this.stamp.color;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 8);
    ctx.stroke();

    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-w * 0.5 + 6, -h * 0.5 + 6, w - 12, h - 12, 4);
    ctx.stroke();

    // Main stamp text
    ctx.fillStyle = this.stamp.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 30px "Space Mono", monospace';
    ctx.fillText(this.stamp.label, 0, -7);

    // Sub-label
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.fillText(this.stamp.sublabel, 0, 20);

    ctx.restore();
  }

  private drawSplatters(ctx: CanvasRenderingContext2D): void {
    for (const s of this.splatters) {
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = '#B91C1C';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawConfetti(ctx: CanvasRenderingContext2D): void {
    for (const c of this.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rotation);
      ctx.globalAlpha = c.alpha;

      const box = c.size * 1.38;
      ctx.fillStyle = c.bgColor;
      ctx.strokeStyle = 'rgba(28, 25, 23, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-box * 0.5, -box * 0.5, box, box, 3);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = c.color;
      ctx.font = `700 ${Math.round(c.size)}px "Space Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.char, 0, 1);

      ctx.restore();
    }
  }

  private drawCallouts(ctx: CanvasRenderingContext2D): void {
    for (const f of this.callouts) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(f.scale, f.scale);
      ctx.globalAlpha = f.alpha;

      ctx.font = '700 22px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Crisp cream halo behind text for high contrast
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(250, 246, 238, 0.92)';
      ctx.strokeText(f.text, 0, 0);

      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);

      ctx.restore();
    }
  }
}
