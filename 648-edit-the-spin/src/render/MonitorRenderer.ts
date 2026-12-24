import type { MusicClip, ScriptClip, TimelineSegment, VisualClip, VisualOverlayType } from '../types';

export interface MonitorRenderParams {
  segment: TimelineSegment;
  scriptClip: ScriptClip;
  visualClip: VisualClip;
  musicClip: MusicClip;
  scriptActive: boolean;
  visualActive: boolean;
  musicActive: boolean;
  playheadSec: number;
  isPlaying: boolean;
  isFlagged: boolean;
  timeSec: number;
}

export class MonitorRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private images = new Map<string, HTMLImageElement>();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for monitorCanvas');
    this.ctx = ctx;
  }

  preloadImages(paths: string[]): void {
    const unique = Array.from(new Set(paths));
    for (const p of unique) {
      if (this.images.has(p)) continue;
      const img = new Image();
      img.src = p;
      this.images.set(p, img);
    }
  }

  getImage(path: string): HTMLImageElement | undefined {
    return this.images.get(path);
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

  render(p: MonitorRenderParams): void {
    this.resize();
    const ctx = this.ctx;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    ctx.save();
    ctx.fillStyle = '#05080e';
    ctx.fillRect(0, 0, cw, ch);

    // Letterbox a crisp 16:9 viewport inside the monitor stage
    const targetAspect = 16 / 9;
    let vw = cw;
    let vh = cw / targetAspect;
    if (vh > ch) {
      vh = ch;
      vw = ch * targetAspect;
    }
    const vx = (cw - vw) * 0.5;
    const vy = (ch - vh) * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.rect(vx, vy, vw, vh);
    ctx.clip();

    if (p.visualActive) {
      this.drawVisualScene(ctx, vx, vy, vw, vh, p);
    } else {
      this.drawMutedVideoScreen(ctx, vx, vy, vw, vh, p);
    }

    // Top-left status badge
    const pad = Math.max(5 * dpr, vw * 0.018);
    const pillFontPx = Math.max(7.5 * dpr, Math.min(10.5 * dpr, vh * 0.045));
    this.drawTagPill(
      ctx,
      vx + pad,
      vy + pad,
      p.visualActive ? p.visualClip.captionTag : 'VIDEO MUTED',
      p.visualActive
        ? p.visualClip.biased
          ? '#fb7185'
          : '#34d399'
        : '#93a7c7',
      dpr,
      pillFontPx
    );

    // Top-right mini oscilloscope for Musical Score
    const scopeW = Math.min(118 * dpr, vw * 0.27);
    const scopeH = Math.min(30 * dpr, Math.max(18 * dpr, vh * 0.13));
    this.drawMiniOscilloscope(ctx, vx + vw - pad - scopeW, vy + pad, scopeW, scopeH, p, dpr);

    // Bottom live spoken script subtitle
    if (p.scriptActive) {
      this.drawSubtitleBar(ctx, vx, vy, vw, vh, p.scriptClip, dpr);
    } else {
      this.drawMutedScriptNote(ctx, vx, vy, vw, vh, dpr);
    }

    // Subtle broadcast safe frame border
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = Math.max(1, dpr);
    ctx.strokeRect(vx + 1, vy + 1, vw - 2, vh - 2);

    ctx.restore();
    ctx.restore();
  }

  private drawVisualScene(
    ctx: CanvasRenderingContext2D,
    vx: number,
    vy: number,
    vw: number,
    vh: number,
    p: MonitorRenderParams
  ): void {
    const img = this.images.get(p.visualClip.imagePath);
    const localProgress = Math.max(
      0,
      Math.min(1, (p.playheadSec - p.segment.startSec) / (p.segment.endSec - p.segment.startSec))
    );

    if (img && img.complete && img.naturalWidth > 0) {
      // Subtle Ken Burns motion
      const zoom = 1.0 + localProgress * 0.055;
      const dw = vw * zoom;
      const dh = vh * zoom;
      const dx = vx - (dw - vw) * 0.5;
      const dy = vy - (dh - vh) * 0.5;
      ctx.drawImage(img, dx, dy, dw, dh);
    } else {
      const grad = ctx.createLinearGradient(vx, vy, vx + vw, vy + vh);
      grad.addColorStop(0, '#132038');
      grad.addColorStop(1, '#0a111f');
      ctx.fillStyle = grad;
      ctx.fillRect(vx, vy, vw, vh);
    }

    // Subtle dark gradient for readability
    const vignette = ctx.createLinearGradient(vx, vy, vx, vy + vh);
    vignette.addColorStop(0, 'rgba(5, 8, 14, 0.25)');
    vignette.addColorStop(0.55, 'rgba(5, 8, 14, 0.08)');
    vignette.addColorStop(1, 'rgba(5, 8, 14, 0.72)');
    ctx.fillStyle = vignette;
    ctx.fillRect(vx, vy, vw, vh);

    // Diegetic scene-specific rhetorical overlay
    this.drawOverlayGraphic(ctx, vx, vy, vw, vh, p.visualClip.overlayType, p.timeSec, localProgress);
  }

  private drawMutedVideoScreen(
    ctx: CanvasRenderingContext2D,
    vx: number,
    vy: number,
    vw: number,
    vh: number,
    p: MonitorRenderParams
  ): void {
    ctx.fillStyle = '#080d16';
    ctx.fillRect(vx, vy, vw, vh);

    // Subtle oscilloscope grid
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.1)';
    ctx.lineWidth = 1;
    const step = vw / 12;
    for (let x = vx; x <= vx + vw; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, vy);
      ctx.lineTo(x, vy + vh);
      ctx.stroke();
    }
    for (let y = vy; y <= vy + vh; y += step) {
      ctx.beginPath();
      ctx.moveTo(vx, y);
      ctx.lineTo(vx + vw, y);
      ctx.stroke();
    }

    // Center large audio oscilloscope wave when video is muted
    const midY = vy + vh * 0.45;
    ctx.beginPath();
    ctx.strokeStyle = p.musicActive ? p.musicClip.waveColor : '#22d3ee';
    ctx.lineWidth = Math.max(2, vw * 0.004);
    const freq = p.musicClip.mood === 'upbeat' ? 0.065 : p.musicClip.mood === 'ominous' ? 0.028 : 0.038;
    const amp = p.musicActive || p.scriptActive ? vh * 0.12 : vh * 0.01;
    for (let x = 0; x <= vw; x += 4) {
      const phase = x * freq + p.timeSec * (p.isPlaying ? 7 : 2);
      const y = midY + Math.sin(phase) * amp * Math.sin((x / vw) * Math.PI);
      if (x === 0) ctx.moveTo(vx + x, y);
      else ctx.lineTo(vx + x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#93a7c7';
    ctx.font = `700 ${Math.round(vh * 0.06)}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('VISUAL CUTAWAY MUTED // AUDIO ISOLATION MODE', vx + vw * 0.5, vy + vh * 0.65);
    ctx.textAlign = 'left';
  }

  private drawOverlayGraphic(
    ctx: CanvasRenderingContext2D,
    vx: number,
    vy: number,
    vw: number,
    vh: number,
    type: VisualOverlayType,
    timeSec: number,
    progress: number
  ): void {
    const s = vh / 360; // scale factor relative to 360p reference height

    if (type === 'intro_hud') {
      // Clean Lumina AI product badge
      const bx = vx + vw * 0.05;
      const by = vy + vh * 0.22;
      const bw = vw * 0.36;
      const bh = vh * 0.26;
      this.fillCard(ctx, bx, by, bw, bh, 'rgba(11, 18, 32, 0.84)', '#22d3ee', s);
      ctx.fillStyle = '#22d3ee';
      ctx.font = `700 ${Math.round(13 * s)}px "Space Mono", monospace`;
      ctx.fillText('VANGUARD LABS // v2.4', bx + 12 * s, by + 24 * s);
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${Math.round(22 * s)}px "Chakra Petch", sans-serif`;
      ctx.fillText('LUMINA AI', bx + 12 * s, by + 52 * s);
      ctx.fillStyle = '#93a7c7';
      ctx.font = `400 ${Math.round(12 * s)}px "Chakra Petch", sans-serif`;
      ctx.fillText('Desktop Drafting & Scheduling', bx + 12 * s, by + 74 * s);
      return;
    }

    if (type === 'fast_forward_mask') {
      // Animated speed lines + 4x FAST-FORWARD badge + peeking hidden crash corner
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.lineWidth = 2 * s;
      for (let i = 0; i < 10; i++) {
        const y = vy + ((i * 39 + timeSec * 140) % vh);
        ctx.beginPath();
        ctx.moveTo(vx + vw * 0.05, y);
        ctx.lineTo(vx + vw * 0.32, y);
        ctx.stroke();
      }
      ctx.restore();

      const bx = vx + vw * 0.05;
      const by = vy + vh * 0.22;
      this.fillCard(ctx, bx, by, vw * 0.34, vh * 0.2, 'rgba(225, 29, 72, 0.85)', '#fda4af', s);
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${Math.round(20 * s)}px "Space Mono", monospace`;
      ctx.fillText('⏩ 4.0× SPEED', bx + 12 * s, by + 32 * s);
      ctx.font = `700 ${Math.round(11 * s)}px "Chakra Petch", sans-serif`;
      ctx.fillStyle = '#ffe4e6';
      ctx.fillText('JUMP-CUT FOOTAGE', bx + 12 * s, by + 54 * s);

      // Subtle peeking glitch in bottom-right showing hidden loading spinner!
      const gx = vx + vw * 0.68;
      const gy = vy + vh * 0.48;
      const gw = vw * 0.27;
      const gh = vh * 0.2;
      this.fillCard(ctx, gx, gy, gw, gh, 'rgba(15, 23, 42, 0.9)', '#fbbf24', s);
      ctx.fillStyle = '#fbbf24';
      ctx.font = `700 ${Math.round(10 * s)}px "Space Mono", monospace`;
      ctx.fillText('⚠ HIDDEN IN CROP:', gx + 8 * s, gy + 18 * s);
      ctx.fillStyle = '#fb7185';
      ctx.font = `700 ${Math.round(12 * s)}px "Space Mono", monospace`;
      ctx.fillText('Loading... 18.4s', gx + 8 * s, gy + 38 * s);
      ctx.fillStyle = '#93a7c7';
      ctx.font = `400 ${Math.round(10 * s)}px "Space Mono", monospace`;
      ctx.fillText('App Not Responding', gx + 8 * s, gy + 54 * s);
      return;
    }

    if (type === 'honest_crash_lab') {
      // Uncropped honest lab benchmark card
      const bx = vx + vw * 0.14;
      const by = vy + vh * 0.19;
      const bw = vw * 0.72;
      const bh = vh * 0.48;
      this.fillCard(ctx, bx, by, bw, bh, 'rgba(9, 15, 26, 0.9)', '#34d399', s);
      ctx.fillStyle = '#34d399';
      ctx.font = `700 ${Math.round(12 * s)}px "Space Mono", monospace`;
      ctx.fillText('INDEPENDENT LAB BENCHMARK // UNCROPPED 1.0× REALTIME', bx + 14 * s, by + 24 * s);

      // Stalled progress bar
      const barX = bx + 14 * s;
      const barY = by + 48 * s;
      const barW = bw - 28 * s;
      const barH = 14 * s;
      ctx.fillStyle = '#fde68a';
      ctx.font = `700 ${Math.round(11 * s)}px "Space Mono", monospace`;
      ctx.fillText(`Prompt Latency: 18.4 sec avg`, barX, barY - 6 * s);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(barX, barY, barW, barH);
      const fillPct = 0.22 + (progress * 0.35);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(barX, barY, barW * fillPct, barH);

      // Crash log box
      const cx = bx + 14 * s;
      const cy = by + 74 * s;
      this.fillCard(ctx, cx, cy, barW, 68 * s, 'rgba(127, 29, 29, 0.55)', '#fb7185', s);
      ctx.fillStyle = '#fda4af';
      ctx.font = `700 ${Math.round(13 * s)}px "Space Mono", monospace`;
      ctx.fillText('✕ CRASH LOG: LuminaCore.exe stopped responding', cx + 10 * s, cy + 24 * s);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `400 ${Math.round(12 * s)}px "Chakra Petch", sans-serif`;
      ctx.fillText('Observed 2 hard freezes during 10-minute document drafting test.', cx + 10 * s, cy + 48 * s);
      return;
    }

    if (type === 'ominous_chart') {
      // Dramatic red pulsing overlay
      const pulse = 0.18 + 0.12 * Math.sin(timeSec * 5.5);
      ctx.fillStyle = `rgba(220, 38, 38, ${pulse})`;
      ctx.fillRect(vx, vy, vw, vh);

      const bx = vx + vw * 0.18;
      const by = vy + vh * 0.2;
      const bw = vw * 0.64;
      const bh = vh * 0.45;
      this.fillCard(ctx, bx, by, bw, bh, 'rgba(24, 8, 12, 0.9)', '#f97316', s);
      ctx.fillStyle = '#fb7185';
      ctx.font = `700 ${Math.round(14 * s)}px "Space Mono", monospace`;
      ctx.fillText('⚠ CRITICAL PRODUCTIVITY LOSS', bx + 14 * s, by + 26 * s);

      // Dramatic skewed bars
      const bars = [
        { label: 'NO AI', h: 0.88, col: '#ef4444' },
        { label: 'LUMINA', h: 0.25, col: '#22d3ee' },
      ];
      bars.forEach((b, i) => {
        const rx = bx + 42 * s + i * 130 * s;
        const maxH = 84 * s;
        const rh = maxH * b.h;
        ctx.fillStyle = b.col;
        ctx.fillRect(rx, by + 128 * s - rh, 68 * s, rh);
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 ${Math.round(11 * s)}px "Space Mono", monospace`;
        ctx.fillText(b.label, rx + 8 * s, by + 145 * s);
      });

      ctx.fillStyle = '#fde68a';
      ctx.font = `700 ${Math.round(13 * s)}px "Chakra Petch", sans-serif`;
      ctx.fillText('42 MIN / DAY', bx + 270 * s, by + 76 * s);
      ctx.fillStyle = '#fda4af';
      ctx.font = `400 ${Math.round(11 * s)}px "Chakra Petch", sans-serif`;
      ctx.fillText('(Ominous score + truncated axis)', bx + 250 * s, by + 98 * s);
      return;
    }

    if (type === 'clean_chart') {
      const bx = vx + vw * 0.16;
      const by = vy + vh * 0.19;
      const bw = vw * 0.68;
      const bh = vh * 0.46;
      this.fillCard(ctx, bx, by, bw, bh, 'rgba(11, 19, 32, 0.9)', '#34d399', s);
      ctx.fillStyle = '#34d399';
      ctx.font = `700 ${Math.round(12 * s)}px "Space Mono", monospace`;
      ctx.fillText('WORKPLACE TIME STUDY // FULL 8-HOUR SCALE', bx + 14 * s, by + 24 * s);

      // Honest proportional bar (42 min out of 480 min = 8.75%)
      const barX = bx + 14 * s;
      const barY = by + 56 * s;
      const barW = bw - 28 * s;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(barX, barY, barW, 24 * s);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(barX, barY, barW * 0.088, 24 * s);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `700 ${Math.round(12 * s)}px "Space Mono", monospace`;
      ctx.fillText('Email: 42m / 480m workday (8.8%)', barX + 46 * s, barY + 16 * s);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = `400 ${Math.round(13 * s)}px "Chakra Petch", sans-serif`;
      ctx.fillText('Context: Standard inbox filters already handle ~70% of routine sorting.', barX, by + 114 * s);
      ctx.fillStyle = '#94a3b8';
      ctx.font = `400 ${Math.round(11 * s)}px "Space Mono", monospace`;
      ctx.fillText('Source: Bureau of Digital Work Survey (n=4,200)', barX, by + 138 * s);
      return;
    }

    if (type === 'staged_testimonial') {
      const bx = vx + vw * 0.18;
      const by = vy + vh * 0.2;
      const bw = vw * 0.64;
      const bh = vh * 0.36;
      this.fillCard(ctx, bx, by, bw, bh, 'rgba(15, 23, 42, 0.86)', '#fbbf24', s);
      ctx.fillStyle = '#fbbf24';
      ctx.font = `700 ${Math.round(34 * s)}px "Chakra Petch", sans-serif`;
      ctx.fillText('98% LOVE LUMINA!', bx + 20 * s, by + 52 * s);
      ctx.fillStyle = '#f8fafc';
      ctx.font = `400 ${Math.round(14 * s)}px "Chakra Petch", sans-serif`;
      ctx.fillText('★★★★★  "Transformed my entire workday!"', bx + 20 * s, by + 84 * s);

      // Microscopic barely-readable fine print tucked above subtitle
      ctx.fillStyle = 'rgba(203, 213, 225, 0.45)';
      ctx.font = `400 ${Math.max(6, Math.round(6.5 * s))}px "Space Mono", monospace`;
      ctx.fillText(
        '*Based on internal poll of n=12 paid Vanguard Labs beta contractors. Paid actor portrayal. Public results vary.',
        vx + vw * 0.14,
        vy + vh * 0.72
      );
      return;
    }

    if (type === 'survey_breakdown') {
      const bx = vx + vw * 0.15;
      const by = vy + vh * 0.19;
      const bw = vw * 0.7;
      const bh = vh * 0.46;
      this.fillCard(ctx, bx, by, bw, bh, 'rgba(10, 18, 30, 0.92)', '#34d399', s);
      ctx.fillStyle = '#34d399';
      ctx.font = `700 ${Math.round(12 * s)}px "Space Mono", monospace`;
      ctx.fillText('VERIFIED SURVEY BREAKDOWN // FULL DISCLOSURE', bx + 14 * s, by + 24 * s);

      const drawRow = (y: number, label: string, pct: number, color: string) => {
        ctx.fillStyle = '#e2e8f0';
        ctx.font = `700 ${Math.round(12 * s)}px "Chakra Petch", sans-serif`;
        ctx.fillText(label, bx + 14 * s, y);
        const rx = bx + 14 * s;
        const rw = bw - 28 * s;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(rx, y + 7 * s, rw, 16 * s);
        ctx.fillStyle = color;
        ctx.fillRect(rx, y + 7 * s, rw * (pct / 100), 16 * s);
        ctx.fillStyle = '#090d14';
        ctx.font = `700 ${Math.round(11 * s)}px "Space Mono", monospace`;
        ctx.fillText(`${pct}%`, rx + 6 * s, y + 19 * s);
      };

      drawRow(by + 56 * s, 'Paid Internal Testers (n = 12) — Quoted in Ad', 98, '#fbbf24');
      drawRow(by + 106 * s, 'Independent Public Beta Users (n = 340)', 61, '#34d399');
      return;
    }

    if (type === 'fomo_countdown') {
      const secsLeft = Math.max(1, 12 - Math.floor(progress * 12));
      const bx = vx + vw * 0.16;
      const by = vy + vh * 0.2;
      const bw = vw * 0.68;
      const bh = vh * 0.4;
      const borderCol = Math.floor(timeSec * 4) % 2 === 0 ? '#fb7185' : '#fbbf24';
      this.fillCard(ctx, bx, by, bw, bh, 'rgba(30, 10, 38, 0.9)', borderCol, s);
      ctx.fillStyle = '#fbbf24';
      ctx.font = `700 ${Math.round(13 * s)}px "Space Mono", monospace`;
      ctx.fillText('⚡ LIMITED TIME — DO NOT GET LEFT BEHIND', bx + 16 * s, by + 28 * s);
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${Math.round(28 * s)}px "Chakra Petch", sans-serif`;
      ctx.fillText(`DOWNLOAD FREE — 00:${String(secsLeft).padStart(2, '0')}`, bx + 16 * s, by + 68 * s);
      ctx.fillStyle = '#f472b6';
      ctx.font = `700 ${Math.round(12 * s)}px "Chakra Petch", sans-serif`;
      ctx.fillText('Offer resets every page load • Subscription & data terms omitted', bx + 16 * s, by + 102 * s);
      return;
    }

    if (type === 'terms_pricing') {
      const bx = vx + vw * 0.15;
      const by = vy + vh * 0.19;
      const bw = vw * 0.7;
      const bh = vh * 0.46;
      this.fillCard(ctx, bx, by, bw, bh, 'rgba(10, 18, 30, 0.92)', '#34d399', s);
      ctx.fillStyle = '#34d399';
      ctx.font = `700 ${Math.round(12 * s)}px "Space Mono", monospace`;
      ctx.fillText('TRANSPARENT TERMS & PRIVACY SUMMARY', bx + 14 * s, by + 24 * s);

      const items = [
        '• Trial & Cost: 7-day free trial, then $29 / month auto-renewal',
        '• Data Policy: Drafted documents uploaded to Vanguard cloud servers',
        '• Opt-Out: Local-only mode is not available in v2.4',
      ];
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `400 ${Math.round(13 * s)}px "Chakra Petch", sans-serif`;
      items.forEach((line, i) => {
        ctx.fillText(line, bx + 14 * s, by + 58 * s + i * 32 * s);
      });
    }
  }

  private fillCard(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    bg: string,
    border: string,
    s: number
  ): void {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8 * s);
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = Math.max(1.5, 1.8 * s);
    ctx.stroke();
  }

  private drawTagPill(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    label: string,
    accent: string,
    dpr: number,
    fontPx: number
  ): void {
    ctx.font = `700 ${Math.round(fontPx)}px "Space Mono", monospace`;
    const tw = ctx.measureText(label).width;
    const padX = Math.max(5 * dpr, fontPx * 0.65);
    const pw = tw + padX * 2;
    const ph = Math.max(16 * dpr, fontPx * 1.9);
    ctx.fillStyle = 'rgba(7, 11, 19, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x, y, pw, ph, 4 * dpr);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(1, dpr);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.fillText(label, x + padX, y + ph * 0.7);
  }

  private drawMiniOscilloscope(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    p: MonitorRenderParams,
    dpr: number
  ): void {
    ctx.fillStyle = 'rgba(7, 11, 19, 0.86)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 5 * dpr);
    ctx.fill();
    ctx.strokeStyle = p.musicActive ? p.musicClip.waveColor : '#334155';
    ctx.lineWidth = Math.max(1, dpr);
    ctx.stroke();

    const midY = y + h * 0.54;
    ctx.beginPath();
    ctx.strokeStyle = p.musicActive ? p.musicClip.waveColor : '#475569';
    ctx.lineWidth = Math.max(1.4, 1.6 * dpr);
    const amp = p.musicActive ? h * 0.3 : 1;
    const freq = p.musicClip.mood === 'upbeat' ? 0.22 : p.musicClip.mood === 'ominous' ? 0.09 : 0.13;
    const speed = p.isPlaying ? (p.musicClip.mood === 'upbeat' ? 11 : 5) : 1.5;

    for (let i = 6 * dpr; i < w - 6 * dpr; i += 2 * dpr) {
      const wave =
        p.musicClip.mood === 'ominous'
          ? Math.sin(i * freq + p.timeSec * speed) * 0.65 + Math.sin(i * freq * 3.1 - p.timeSec * 8) * 0.35
          : Math.sin(i * freq + p.timeSec * speed);
      const py = midY + wave * amp;
      if (i === 6 * dpr) ctx.moveTo(x + i, py);
      else ctx.lineTo(x + i, py);
    }
    ctx.stroke();
  }

  private drawSubtitleBar(
    ctx: CanvasRenderingContext2D,
    vx: number,
    vy: number,
    vw: number,
    vh: number,
    script: ScriptClip,
    dpr: number
  ): void {
    const padX = vw * 0.04;
    const barH = Math.max(46 * dpr, vh * 0.21);
    const barY = vy + vh - barH - Math.max(6 * dpr, vh * 0.025);
    const barW = vw - padX * 2;

    ctx.fillStyle = 'rgba(7, 11, 19, 0.88)';
    ctx.beginPath();
    ctx.roundRect(vx + padX, barY, barW, barH, 6 * dpr);
    ctx.fill();
    ctx.strokeStyle = script.biased ? 'rgba(251, 113, 133, 0.65)' : 'rgba(52, 211, 153, 0.65)';
    ctx.lineWidth = Math.max(1, dpr);
    ctx.stroke();

    const fontSize = Math.max(11 * dpr, Math.min(15 * dpr, vw * 0.023));
    ctx.font = `700 ${Math.round(fontSize)}px "Chakra Petch", sans-serif`;
    ctx.fillStyle = '#f8fafc';

    const textMaxW = barW - 24 * dpr;
    const words = `"${script.transcript}"`.split(' ');
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > textMaxW && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const lineH = fontSize * 1.24;
    const startY = barY + (barH - lines.length * lineH) * 0.5 + fontSize * 0.9;
    lines.slice(0, 2).forEach((line, idx) => {
      ctx.fillText(line, vx + padX + 12 * dpr, startY + idx * lineH);
    });
  }

  private drawMutedScriptNote(
    ctx: CanvasRenderingContext2D,
    vx: number,
    vy: number,
    vw: number,
    vh: number,
    dpr: number
  ): void {
    const barH = 26 * dpr;
    const barY = vy + vh - barH - 8 * dpr;
    ctx.fillStyle = 'rgba(7, 11, 19, 0.78)';
    ctx.fillRect(vx + vw * 0.25, barY, vw * 0.5, barH);
    ctx.fillStyle = '#93a7c7';
    ctx.font = `700 ${Math.round(10.5 * dpr)}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('SPOKEN SCRIPT MUTED', vx + vw * 0.5, barY + 17 * dpr);
    ctx.textAlign = 'left';
  }
}
