import type { EvaluationResult, HeatmapPoint } from './types';

export class HeatmapRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1;
  private height = 1;
  private dpr = 1;
  private displayedHeights: number[] = [];
  private targetPoints: HeatmapPoint[] = [];
  private time = 0;
  private isSuccess = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for heatmap canvas');
    this.ctx = ctx;
    this.resize();
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(120, Math.round(rect.width || 600));
    this.height = Math.max(88, Math.round(rect.height || 124));
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setEvaluation(evalResult: EvaluationResult): void {
    this.targetPoints = evalResult.points;
    this.isSuccess = evalResult.isSuccess;
    while (this.displayedHeights.length < evalResult.points.length) {
      this.displayedHeights.push(0.12);
    }
    if (this.displayedHeights.length > evalResult.points.length) {
      this.displayedHeights.length = evalResult.points.length;
    }
  }

  update(dt: number): void {
    this.time += dt;
    const rate = Math.min(1, dt * 11);
    for (let i = 0; i < this.targetPoints.length; i++) {
      const target = this.targetPoints[i].attention;
      this.displayedHeights[i] += (target - this.displayedHeights[i]) * rate;
    }
  }

  render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const pts = this.targetPoints;
    const n = pts.length;

    ctx.clearRect(0, 0, w, h);
    if (n === 0) return;

    const padLeft = 18;
    const padRight = 18;
    const padTop = 22;
    const padBottom = 24;
    const plotW = Math.max(40, w - padLeft - padRight);
    const plotH = Math.max(36, h - padTop - padBottom);
    const baselineY = padTop + plotH;

    // Horizontal reference rules (25%, 50%, 75%, 100%)
    ctx.strokeStyle = 'rgba(28, 27, 25, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const frac of [0.25, 0.5, 0.75, 1]) {
      const y = baselineY - plotH * frac + 0.5;
      ctx.moveTo(padLeft, y);
      ctx.lineTo(w - padRight, y);
    }
    ctx.stroke();

    // Baseline rule
    ctx.strokeStyle = 'rgba(28, 27, 25, 0.25)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(padLeft, baselineY + 0.5);
    ctx.lineTo(w - padRight, baselineY + 0.5);
    ctx.stroke();

    const slotStep = plotW / n;
    const centers: { x: number; y: number; targetY: number }[] = [];

    for (let i = 0; i < n; i++) {
      const cx = padLeft + slotStep * (i + 0.5);
      const val = this.displayedHeights[i] ?? 0.12;
      const y = baselineY - val * plotH;
      const targetY = baselineY - pts[i].targetAttention * plotH;
      centers.push({ x: cx, y, targetY });
    }

    // 1. Target stylistic curve (subtle dashed editorial guide)
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(28, 27, 25, 0.28)';
    ctx.lineWidth = 1.5;
    this.traceSmoothCurve(
      ctx,
      centers.map((c) => ({ x: c.x, y: c.targetY }))
    );
    ctx.stroke();
    ctx.restore();

    // 2. Warm highlight bars per slot (modernist equalizer columns)
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const val = this.displayedHeights[i] ?? 0.12;
      const barH = Math.max(4, val * plotH);
      const barW = Math.min(72, slotStep * 0.54);
      const x = centers[i].x - barW * 0.5;
      const y = baselineY - barH;

      if (!p.clauseId) {
        // Empty slot subtle placeholder
        ctx.fillStyle = 'rgba(28, 27, 25, 0.06)';
        ctx.fillRect(x, baselineY - 8, barW, 8);
      } else if (p.isFlaw) {
        // Rhythm flaw diagnostic terracotta-crimson bar
        const pulse = 0.78 + Math.sin(this.time * 6) * 0.16;
        const grad = ctx.createLinearGradient(x, y, x, baselineY);
        grad.addColorStop(0, `rgba(196, 54, 42, ${pulse})`);
        grad.addColorStop(1, 'rgba(196, 54, 42, 0.18)');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barW, barH);

        // Top warning cap
        ctx.fillStyle = '#B82E22';
        ctx.fillRect(x, y, barW, 3);
      } else {
        // Warm amber / ochre / terracotta gradient highlight bar
        const grad = ctx.createLinearGradient(x, y, x, baselineY);
        if (p.isPeak) {
          grad.addColorStop(0, this.isSuccess ? '#C84B31' : '#D96B27');
          grad.addColorStop(0.5, '#E6A63E');
          grad.addColorStop(1, 'rgba(230, 166, 62, 0.16)');
        } else {
          grad.addColorStop(0, '#DF9332');
          grad.addColorStop(0.65, 'rgba(230, 166, 62, 0.45)');
          grad.addColorStop(1, 'rgba(230, 166, 62, 0.1)');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barW, barH);

        // Crisp modernist top accent bar
        ctx.fillStyle = p.isPeak ? '#C84B31' : '#C97B24';
        ctx.fillRect(x, y, barW, 3);
      }

      // Slot label along bottom
      ctx.font = '700 10px "SpaceMono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.isFlaw
        ? '#B82E22'
        : p.clauseId
          ? '#3F3B34'
          : 'rgba(28, 27, 25, 0.38)';
      ctx.fillText(p.label, centers[i].x, h - 7);
    }

    // 3. Smooth Live Attention Curve + soft warm under-fill
    if (centers.length >= 2) {
      ctx.save();
      this.traceSmoothCurve(
        ctx,
        centers.map((c) => ({ x: c.x, y: c.y }))
      );
      ctx.strokeStyle = this.isSuccess ? '#C84B31' : '#B8621B';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    // 4. Data nodes & pulsing Peak ring
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      if (!p.clauseId) continue;
      const { x, y } = centers[i];

      if (p.isPeak && !p.isFlaw) {
        const ringR = 7 + Math.sin(this.time * 4.2) * 2.2;
        ctx.beginPath();
        ctx.arc(x, y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(200, 75, 49, 0.42)';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Peak tag above node
        ctx.font = '700 10px "SpaceMono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#C84B31';
        ctx.fillText('PEAK', x, Math.max(11, y - 10));
      } else if (p.isFlaw) {
        ctx.font = '700 10px "SpaceMono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#B82E22';
        ctx.fillText('FLAW', x, Math.max(11, y - 9));
      }

      ctx.beginPath();
      ctx.arc(x, y, p.isPeak ? 4.5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = p.isFlaw
        ? '#B82E22'
        : p.isPeak
          ? '#C84B31'
          : '#FFFDF9';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = p.isFlaw ? '#FFFDF9' : '#1B1A17';
      ctx.stroke();
    }
  }

  private traceSmoothCurve(
    ctx: CanvasRenderingContext2D,
    pts: { x: number; y: number }[]
  ): void {
    if (pts.length === 0) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    if (pts.length === 2) {
      ctx.lineTo(pts[1].x, pts[1].y);
      return;
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
    }
  }
}
