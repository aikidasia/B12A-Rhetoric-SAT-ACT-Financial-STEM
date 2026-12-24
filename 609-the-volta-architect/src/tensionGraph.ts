import type { PoemBlueprint } from './types';

export class TensionGraphRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private revealProgress = 0;
  private activeBlueprint: PoemBlueprint | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for tension graph');
    }
    this.ctx = ctx;
  }

  reveal(blueprint: PoemBlueprint): void {
    this.activeBlueprint = blueprint;
    this.revealProgress = 0;
    this.draw();
  }

  reset(): void {
    this.activeBlueprint = null;
    this.revealProgress = 0;
  }

  update(dt: number): void {
    if (!this.activeBlueprint) return;
    if (this.revealProgress < 1) {
      this.revealProgress = Math.min(1, this.revealProgress + dt * 1.55);
      this.draw();
    }
  }

  draw(): void {
    const bp = this.activeBlueprint;
    if (!bp) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(220, Math.round(rect.width || 360));
    const cssH = Math.max(110, Math.round(rect.height || 156));
    if (this.canvas.width !== Math.round(cssW * dpr) || this.canvas.height !== Math.round(cssH * dpr)) {
      this.canvas.width = Math.round(cssW * dpr);
      this.canvas.height = Math.round(cssH * dpr);
    }

    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const padL = 28;
    const padR = 14;
    const padT = 22;
    const padB = 26;
    const plotW = cssW - padL - padR;
    const plotH = cssH - padT - padB;

    const lines = bp.lines;
    const n = lines.length;
    const voltaIdx = Math.max(0, bp.voltaLine - 1);

    const xFor = (i: number) => padL + (i / Math.max(1, n - 1)) * plotW;
    const yFor = (val: number) => padT + (1 - val) * plotH;

    // Pre-volta & post-volta architectural tint zones
    const voltaX = xFor(voltaIdx);
    ctx.fillStyle = 'rgba(143, 45, 36, 0.06)';
    ctx.fillRect(padL, padT, Math.max(0, voltaX - padL), plotH);
    ctx.fillStyle = 'rgba(35, 71, 117, 0.08)';
    ctx.fillRect(voltaX, padT, Math.max(0, padL + plotW - voltaX), plotH);

    // Subtle horizontal drafting gridlines
    ctx.strokeStyle = 'rgba(74, 52, 34, 0.14)';
    ctx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) {
      const gy = padT + (g / 4) * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, gy + 0.5);
      ctx.lineTo(padL + plotW, gy + 0.5);
      ctx.stroke();
    }

    // Volta vertical hinge hairline
    ctx.save();
    ctx.strokeStyle = 'rgba(184, 136, 46, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(voltaX, padT - 4);
    ctx.lineTo(voltaX, padT + plotH);
    ctx.stroke();
    ctx.restore();

    // Animated curve clip
    const revealX = padL + plotW * this.revealProgress;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, revealX + 4, cssH);
    ctx.clip();

    // Area fill beneath curve
    const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    areaGrad.addColorStop(0, 'rgba(184, 136, 46, 0.34)');
    areaGrad.addColorStop(1, 'rgba(184, 136, 46, 0.02)');
    ctx.beginPath();
    ctx.moveTo(xFor(0), padT + plotH);
    for (let i = 0; i < n; i++) {
      const px = xFor(i);
      const py = yFor(lines[i].tension);
      if (i === 0) {
        ctx.lineTo(px, py);
      } else {
        const prevX = xFor(i - 1);
        const prevY = yFor(lines[i - 1].tension);
        const midX = (prevX + px) * 0.5;
        ctx.quadraticCurveTo(prevX, prevY, midX, (prevY + py) * 0.5);
        if (i === n - 1) ctx.lineTo(px, py);
      }
    }
    ctx.lineTo(xFor(n - 1), padT + plotH);
    ctx.closePath();
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // Primary ink-and-gold tension curve
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const px = xFor(i);
      const py = yFor(lines[i].tension);
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        const prevX = xFor(i - 1);
        const prevY = yFor(lines[i - 1].tension);
        const midX = (prevX + px) * 0.5;
        ctx.quadraticCurveTo(prevX, prevY, midX, (prevY + py) * 0.5);
        if (i === n - 1) ctx.lineTo(px, py);
      }
    }
    ctx.strokeStyle = '#9c6e1b';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Data points
    for (let i = 0; i < n; i++) {
      const px = xFor(i);
      const py = yFor(lines[i].tension);
      ctx.fillStyle = i < voltaIdx ? '#8f2d24' : '#234775';
      ctx.beginPath();
      ctx.arc(px, py, i === voltaIdx ? 4.5 : 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Glowing Volta Diamond Pin
    if (revealX >= voltaX - 2) {
      const vy = yFor(lines[voltaIdx].tension);
      ctx.save();
      ctx.translate(voltaX, vy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#e3bc63';
      ctx.strokeStyle = '#234775';
      ctx.lineWidth = 2;
      ctx.fillRect(-6, -6, 12, 12);
      ctx.strokeRect(-6, -6, 12, 12);
      ctx.restore();

      ctx.font = '700 11px Spectral, Georgia, serif';
      ctx.fillStyle = '#234775';
      const label = `VOLTA · L${bp.voltaLine}`;
      const lw = ctx.measureText(label).width;
      const lx = Math.max(padL, Math.min(cssW - padR - lw, voltaX - lw * 0.5));
      ctx.fillText(label, lx, padT - 7);
    }

    // Axis labels
    ctx.font = '700 10.5px Spectral, Georgia, serif';
    ctx.fillStyle = '#614b38';
    ctx.fillText('High', 2, padT + 6);
    ctx.fillText('Calm', 2, padT + plotH);

    ctx.fillStyle = '#8f2d24';
    ctx.fillText(bp.tensionStartLabel, padL, cssH - 8);

    ctx.fillStyle = '#234775';
    const endW = ctx.measureText(bp.tensionEndLabel).width;
    ctx.fillText(bp.tensionEndLabel, Math.max(padL + 115, cssW - padR - endW), cssH - 8);
  }
}
