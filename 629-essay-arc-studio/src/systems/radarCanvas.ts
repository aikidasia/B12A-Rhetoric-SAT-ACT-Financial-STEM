import { RadarAxes, RadarAxisKey } from '../types';

const AXIS_META: { key: RadarAxisKey; label: string; shortLabel: string }[] = [
  { key: 'voice', label: 'Authentic Voice', shortLabel: 'Voice' },
  { key: 'specificity', label: 'Specificity', shortLabel: 'Specificity' },
  { key: 'turningPoint', label: 'Turning Point', shortLabel: 'Turning Pt' },
  { key: 'reflection', label: 'Reflection', shortLabel: 'Reflection' },
  { key: 'arc', label: 'Narrative Arc', shortLabel: 'Arc' },
];

export const TARGET_THRESHOLD = 75;

export class RadarAndArcRenderer {
  private radarCanvas: HTMLCanvasElement;
  private radarCtx: CanvasRenderingContext2D;
  private arcCanvas: HTMLCanvasElement;
  private arcCtx: CanvasRenderingContext2D;

  private currentAxes: RadarAxes = {
    voice: 35,
    specificity: 30,
    turningPoint: 32,
    reflection: 30,
    arc: 34,
  };
  private targetAxes: RadarAxes = { ...this.currentAxes };

  private currentArc: number[] = [25, 28, 75, 25];
  private targetArc: number[] = [25, 28, 75, 25];
  private activeBeatIndex = -1;
  private pulseTime = 0;
  private glowBoost = 0;

  constructor(radarCanvas: HTMLCanvasElement, arcCanvas: HTMLCanvasElement) {
    this.radarCanvas = radarCanvas;
    this.arcCanvas = arcCanvas;
    const rCtx = radarCanvas.getContext('2d');
    const aCtx = arcCanvas.getContext('2d');
    if (!rCtx || !aCtx) {
      throw new Error('Could not acquire 2D canvas context for radar/arc');
    }
    this.radarCtx = rCtx;
    this.arcCtx = aCtx;
    this.resize();
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.sizeCanvas(this.radarCanvas, dpr);
    this.sizeCanvas(this.arcCanvas, dpr);
  }

  private sizeCanvas(canvas: HTMLCanvasElement, dpr: number): void {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect.width));
    const h = Math.max(80, Math.round(rect.height));
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
  }

  setTargets(axes: RadarAxes, arcLevels: number[], activeBeatIndex: number, boost = false): void {
    this.targetAxes = { ...axes };
    this.targetArc = arcLevels.slice(0, 4);
    this.activeBeatIndex = activeBeatIndex;
    if (boost) {
      this.glowBoost = 1.0;
    }
  }

  update(dt: number): void {
    this.pulseTime += dt;
    const lerp = 1 - Math.exp(-dt * 8.5);
    for (const meta of AXIS_META) {
      const k = meta.key;
      this.currentAxes[k] += (this.targetAxes[k] - this.currentAxes[k]) * lerp;
    }
    for (let i = 0; i < 4; i++) {
      const target = this.targetArc[i] ?? 25;
      this.currentArc[i] += (target - this.currentArc[i]) * lerp;
    }
    if (this.glowBoost > 0) {
      this.glowBoost = Math.max(0, this.glowBoost - dt * 1.4);
    }
  }

  render(): void {
    this.renderRadar();
    this.renderArcCurve();
  }

  private renderRadar(): void {
    const ctx = this.radarCtx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.radarCanvas.width / dpr;
    const h = this.radarCanvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const compact = w < 340 || h < 210;
    const cx = w * 0.5;
    const cy = h * 0.54;
    const radius = Math.max(
      26,
      Math.min(w * (compact ? 0.25 : 0.30), h * (compact ? 0.29 : 0.34))
    );
    const count = AXIS_META.length;
    const startAngle = -Math.PI / 2;

    const pointAt = (index: number, pct: number) => {
      const angle = startAngle + (index * Math.PI * 2) / count;
      const r = (Math.max(0, Math.min(100, pct)) / 100) * radius;
      return {
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        angle,
      };
    };

    // Subtle parchment coordinate rings
    for (const ring of [25, 50, 75, 100]) {
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const pt = pointAt(i, ring);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.closePath();
      if (ring === TARGET_THRESHOLD) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(212, 138, 32, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.strokeStyle = 'rgba(110, 82, 54, 0.22)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // Spokes
    for (let i = 0; i < count; i++) {
      const outer = pointAt(i, 100);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(outer.x, outer.y);
      ctx.strokeStyle = 'rgba(110, 82, 54, 0.22)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Compute average for color shift
    const avg =
      (this.currentAxes.voice +
        this.currentAxes.specificity +
        this.currentAxes.turningPoint +
        this.currentAxes.reflection +
        this.currentAxes.arc) /
      5;
    const isStrong = avg >= TARGET_THRESHOLD;

    // Glowing data polygon
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const val = this.currentAxes[AXIS_META[i].key];
      const pt = pointAt(i, val);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.closePath();

    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
    if (isStrong) {
      grad.addColorStop(0, 'rgba(245, 184, 65, 0.48)');
      grad.addColorStop(1, 'rgba(42, 138, 114, 0.36)');
    } else {
      grad.addColorStop(0, 'rgba(230, 162, 60, 0.38)');
      grad.addColorStop(1, 'rgba(196, 108, 42, 0.24)');
    }
    ctx.fillStyle = grad;
    ctx.shadowColor = isStrong
      ? 'rgba(245, 184, 65, 0.65)'
      : 'rgba(216, 132, 46, 0.45)';
    ctx.shadowBlur = 10 + this.glowBoost * 14 + Math.sin(this.pulseTime * 2.5) * 2;
    ctx.fill();

    ctx.lineWidth = 2.4;
    ctx.strokeStyle = isStrong ? '#1f7a65' : '#c6731f';
    ctx.stroke();
    ctx.restore();

    // Vertex nodes & crisp labels
    ctx.font = compact
      ? '700 9.5px "SpaceMono", monospace'
      : '700 11px "SpaceMono", monospace';

    for (let i = 0; i < count; i++) {
      const meta = AXIS_META[i];
      const val = this.currentAxes[meta.key];
      const pt = pointAt(i, val);
      const axisHit = val >= TARGET_THRESHOLD;

      ctx.beginPath();
      ctx.arc(pt.x, pt.y, axisHit ? 4.5 : 3.6, 0, Math.PI * 2);
      ctx.fillStyle = axisHit ? '#f5b841' : '#d27d2d';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#3b2818';
      ctx.stroke();

      // Label placement outside the 100% ring
      const labelDist = radius + (compact ? 18 : 24);
      const lx = cx + Math.cos(pt.angle) * labelDist;
      const ly = cy + Math.sin(pt.angle) * labelDist;

      ctx.textAlign =
        Math.cos(pt.angle) > 0.25
          ? 'left'
          : Math.cos(pt.angle) < -0.25
            ? 'right'
            : 'center';
      ctx.textBaseline =
        Math.sin(pt.angle) > 0.4
          ? 'top'
          : Math.sin(pt.angle) < -0.4
            ? 'bottom'
            : 'middle';

      const displayLabel = compact ? meta.shortLabel : meta.label;
      ctx.fillStyle = axisHit ? '#1c5e4e' : '#4a3320';
      ctx.fillText(displayLabel, lx, ly - 5);

      ctx.fillStyle = axisHit ? '#b3740e' : '#7b5b3e';
      ctx.fillText(`${Math.round(val)}%`, lx, ly + 8);
    }

    // Center threshold cue
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 13px "SpaceMono", monospace';
    ctx.fillStyle = isStrong ? '#1c5e4e' : '#6e4522';
    ctx.fillText(`${Math.round(avg)}%`, cx, cy);

    ctx.restore();
  }

  private renderArcCurve(): void {
    const ctx = this.arcCtx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.arcCanvas.width / dpr;
    const h = this.arcCanvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const padX = 28;
    const padTop = 16;
    const padBottom = 22;
    const usableW = Math.max(40, w - padX * 2);
    const usableH = Math.max(24, h - padTop - padBottom);

    // Subtle ruled notebook baselines
    for (let i = 0; i <= 3; i++) {
      const y = padTop + (usableH * i) / 3;
      ctx.beginPath();
      ctx.moveTo(padX - 8, y);
      ctx.lineTo(w - padX + 8, y);
      ctx.strokeStyle = i === 1 ? 'rgba(212, 138, 32, 0.35)' : 'rgba(110, 82, 54, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    const beatLabels = ['Hook', 'Turn', 'Reflect', 'Close'];
    const pts = this.currentArc.map((val, idx) => ({
      x: padX + (usableW * idx) / 3,
      y: padTop + usableH * (1 - Math.max(0, Math.min(100, val)) / 100),
      val,
      label: beatLabels[idx] || `B${idx + 1}`,
    }));

    // Glowing area under curve
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, padTop + usableH);
    ctx.lineTo(pts[0].x, pts[0].y);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const midX = (p0.x + p1.x) * 0.5;
      ctx.bezierCurveTo(midX, p0.y, midX, p1.y, p1.x, p1.y);
    }
    ctx.lineTo(pts[pts.length - 1].x, padTop + usableH);
    ctx.closePath();
    const fillGrad = ctx.createLinearGradient(0, padTop, 0, padTop + usableH);
    fillGrad.addColorStop(0, 'rgba(245, 184, 65, 0.36)');
    fillGrad.addColorStop(1, 'rgba(245, 184, 65, 0.02)');
    ctx.fillStyle = fillGrad;
    ctx.fill();
    ctx.restore();

    // Glowing narrative-arc stroke
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const midX = (p0.x + p1.x) * 0.5;
      ctx.bezierCurveTo(midX, p0.y, midX, p1.y, p1.x, p1.y);
    }
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#d4871e';
    ctx.shadowColor = 'rgba(245, 184, 65, 0.85)';
    ctx.shadowBlur = 10 + this.glowBoost * 12;
    ctx.stroke();
    ctx.restore();

    // Beat nodes & labels
    ctx.font = '700 10px "SpaceMono", monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const strong = p.val >= 72;
      const selected = i === this.activeBeatIndex;

      if (selected || strong) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, selected ? 9 : 7, 0, Math.PI * 2);
        ctx.fillStyle = selected
          ? 'rgba(31, 122, 101, 0.25)'
          : 'rgba(245, 184, 65, 0.32)';
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, selected ? 5 : 4, 0, Math.PI * 2);
      ctx.fillStyle = strong ? '#f5b841' : '#c97a3a';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = selected ? '#1f7a65' : '#3b2818';
      ctx.stroke();

      ctx.fillStyle = selected ? '#1c5e4e' : '#5b3f28';
      ctx.textBaseline = 'top';
      ctx.fillText(p.label, p.x, padTop + usableH + 5);
    }

    ctx.restore();
  }
}
