import { SEGMENTS, TOTAL_DURATION_SEC } from '../data/commercialData';
import type { TimelineSegment, TrackId } from '../types';

export interface TimelineRenderParams {
  playheadSec: number;
  selectedSegmentIndex: number;
  isPlaying: boolean;
  timeSec: number;
  flaggedSegments: Record<string, boolean>;
  swappedClips: Record<string, Record<TrackId, boolean>>;
  trackActive: Record<TrackId, boolean>;
  getImage: (path: string) => HTMLImageElement | undefined;
}

const TRACKS: TrackId[] = ['script', 'visual', 'music'];

export class TimelineRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private rulerH = 28;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for timelineCanvas');
    this.ctx = ctx;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  /** Convert clientX to seconds (0..60) */
  clientXToSeconds(clientX: number): number {
    const rect = this.canvas.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    return ratio * TOTAL_DURATION_SEC;
  }

  /** Hit-test which track was clicked (null if ruler) */
  clientYToTrack(clientY: number): TrackId | null {
    const rect = this.canvas.getBoundingClientRect();
    const y = clientY - rect.top;
    if (y <= this.rulerH) return null;
    const trackH = (rect.height - this.rulerH) / 3;
    const idx = Math.floor((y - this.rulerH) / Math.max(1, trackH));
    return TRACKS[Math.max(0, Math.min(2, idx))];
  }

  render(p: TimelineRenderParams): void {
    this.resize();
    const ctx = this.ctx;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rulerPx = this.rulerH * dpr;
    const trackH = (ch - rulerPx) / 3;

    ctx.save();
    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, cw, ch);

    // 1. Timecode ruler
    ctx.fillStyle = '#121a2a';
    ctx.fillRect(0, 0, cw, rulerPx);
    ctx.strokeStyle = '#283754';
    ctx.lineWidth = Math.max(1, dpr);
    ctx.beginPath();
    ctx.moveTo(0, rulerPx);
    ctx.lineTo(cw, rulerPx);
    ctx.stroke();

    // Ruler ticks (every 2 seconds)
    ctx.font = `700 ${Math.round(9.5 * dpr)}px "Space Mono", monospace`;
    for (let sec = 0; sec <= TOTAL_DURATION_SEC; sec += 2) {
      const x = (sec / TOTAL_DURATION_SEC) * cw;
      const isMajor = sec % 12 === 0;
      ctx.strokeStyle = isMajor ? '#64748b' : '#283754';
      ctx.beginPath();
      ctx.moveTo(x, rulerPx);
      ctx.lineTo(x, rulerPx - (isMajor ? 10 * dpr : 5 * dpr));
      ctx.stroke();

      if (isMajor && sec < TOTAL_DURATION_SEC) {
        ctx.fillStyle = '#93a7c7';
        const label = `00:${String(sec).padStart(2, '0')}`;
        ctx.fillText(label, x + 4 * dpr, 13 * dpr);
      }
    }

    // 2. Track horizontal dividers & selected segment highlight column
    const selSeg = SEGMENTS[p.selectedSegmentIndex];
    if (selSeg) {
      const sx = (selSeg.startSec / TOTAL_DURATION_SEC) * cw;
      const sw = ((selSeg.endSec - selSeg.startSec) / TOTAL_DURATION_SEC) * cw;
      ctx.fillStyle = 'rgba(34, 211, 238, 0.06)';
      ctx.fillRect(sx, rulerPx, sw, ch - rulerPx);
    }

    for (let t = 1; t < 3; t++) {
      const y = rulerPx + t * trackH;
      ctx.strokeStyle = '#1e2b42';
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cw, y);
      ctx.stroke();
    }

    // 3. Draw each segment across all 3 tracks
    for (const seg of SEGMENTS) {
      const x0 = (seg.startSec / TOTAL_DURATION_SEC) * cw + 2 * dpr;
      const w = ((seg.endSec - seg.startSec) / TOTAL_DURATION_SEC) * cw - 4 * dpr;
      const isSelected = seg.index === p.selectedSegmentIndex;
      const isFlagged = !!p.flaggedSegments[seg.id];
      const swaps = p.swappedClips[seg.id];

      // Ruler flag indicator badge
      if (isFlagged) {
        const allFixed = !seg.isManipulative || (swaps.script && swaps.visual && swaps.music);
        ctx.fillStyle = allFixed ? '#34d399' : '#fb7185';
        ctx.font = `700 ${Math.round(9.5 * dpr)}px "Space Mono", monospace`;
        ctx.fillText(allFixed ? '✓ FIXED' : '⚑ FLAGGED', x0 + 44 * dpr, 13 * dpr);
      }

      TRACKS.forEach((trackId, rowIdx) => {
        const y0 = rulerPx + rowIdx * trackH + 4 * dpr;
        const h = trackH - 8 * dpr;
        const swapped = !!swaps[trackId];
        const active = p.trackActive[trackId];

        this.drawClipBlock(ctx, seg, trackId, x0, y0, w, h, swapped, isSelected, active, p, dpr);
      });
    }

    // 4. Playhead line & top gold cap
    const px = (p.playheadSec / TOTAL_DURATION_SEC) * cw;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = Math.max(2, 2 * dpr);
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, ch);
    ctx.stroke();

    // Playhead cap triangle
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(px - 7 * dpr, 0);
    ctx.lineTo(px + 7 * dpr, 0);
    ctx.lineTo(px, 11 * dpr);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  private drawClipBlock(
    ctx: CanvasRenderingContext2D,
    seg: TimelineSegment,
    trackId: TrackId,
    x: number,
    y: number,
    w: number,
    h: number,
    swapped: boolean,
    isSelected: boolean,
    active: boolean,
    p: TimelineRenderParams,
    dpr: number
  ): void {
    const clipObj =
      trackId === 'script'
        ? swapped
          ? seg.script.balanced
          : seg.script.original
        : trackId === 'visual'
          ? swapped
            ? seg.visual.balanced
            : seg.visual.original
          : swapped
            ? seg.music.balanced
            : seg.music.original;

    const isBiased = clipObj.biased;

    ctx.save();
    ctx.globalAlpha = active ? 1 : 0.28;

    // Clip card background
    const bg = isBiased ? 'rgba(42, 20, 34, 0.9)' : 'rgba(13, 35, 36, 0.88)';
    const border = isSelected
      ? '#22d3ee'
      : isBiased
        ? 'rgba(251, 113, 133, 0.55)'
        : 'rgba(52, 211, 153, 0.55)';

    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 5 * dpr);
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = isSelected ? Math.max(2, 2 * dpr) : Math.max(1, dpr);
    ctx.stroke();

    // Clip inner content clipped to rect
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 1, y + 1, w - 2, h - 2, 4 * dpr);
    ctx.clip();

    if (trackId === 'script') {
      // Vocal waveform bars
      const barCount = Math.max(12, Math.floor(w / (5 * dpr)));
      const barW = w / barCount;
      const midY = y + h * 0.62;
      ctx.fillStyle = isBiased ? 'rgba(251, 113, 133, 0.62)' : 'rgba(34, 211, 238, 0.6)';
      for (let i = 0; i < barCount; i++) {
        const seed = Math.sin(i * 1.7 + seg.index * 5.3 + (swapped ? 2.1 : 0));
        const anim = p.isPlaying ? 0.85 + 0.15 * Math.sin(p.timeSec * 8 + i) : 1;
        const bh = Math.max(3 * dpr, Math.abs(seed) * h * 0.44 * anim);
        ctx.fillRect(x + i * barW + 1 * dpr, midY - bh * 0.5, Math.max(1.5, barW - 2 * dpr), bh);
      }
    } else if (trackId === 'visual') {
      // Scene filmstrip thumbnail
      const vClip = swapped ? seg.visual.balanced : seg.visual.original;
      const img = p.getImage(vClip.imagePath);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.globalAlpha = active ? 0.55 : 0.18;
        ctx.drawImage(img, x, y, w, h);
        ctx.globalAlpha = active ? 1 : 0.28;
      }
      // Subtle top tint bar for readability
      ctx.fillStyle = 'rgba(8, 12, 20, 0.65)';
      ctx.fillRect(x, y, w, Math.min(h * 0.45, 20 * dpr));
    } else {
      // Musical Score Optics Wave Oscilloscope curve
      const mClip = swapped ? seg.music.balanced : seg.music.original;
      const midY = y + h * 0.64;
      const amp = h * 0.25;
      const freq = mClip.mood === 'upbeat' ? 0.16 : mClip.mood === 'ominous' ? 0.065 : 0.095;
      const phaseShift = p.isPlaying ? p.timeSec * (mClip.mood === 'upbeat' ? 9 : 4) : 0;

      ctx.strokeStyle = mClip.waveColor;
      ctx.lineWidth = Math.max(1.6, 1.8 * dpr);
      ctx.beginPath();
      for (let lx = 0; lx <= w; lx += 2 * dpr) {
        const raw =
          mClip.mood === 'ominous'
            ? Math.sin(lx * freq + phaseShift) * 0.65 + Math.sin(lx * freq * 2.9 - phaseShift * 1.4) * 0.35
            : Math.sin(lx * freq + phaseShift);
        const py = midY + raw * amp;
        if (lx === 0) ctx.moveTo(x + lx, py);
        else ctx.lineTo(x + lx, py);
      }
      ctx.stroke();
    }

    // Top-left clip label
    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 ${Math.round(10 * dpr)}px "Chakra Petch", sans-serif`;
    const prefix = swapped ? '✓ ' : isBiased ? '• ' : '';
    ctx.fillText(prefix + clipObj.shortLabel, x + 6 * dpr, y + 13 * dpr);

    ctx.restore();
    ctx.restore();
  }
}
