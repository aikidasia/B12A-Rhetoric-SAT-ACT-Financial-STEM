import { TONES } from './data/passages';
import type { ToneId } from './types';

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  hue: 'gold' | 'teal';
}

interface RadarPulse {
  age: number;
  maxAge: number;
  color: string;
  originX: number;
  originY: number;
  maxRadius: number;
}

/**
 * Full-viewport dark-editorial radar backdrop canvas with rotating astrolabe rings,
 * subtle coordinate hairlines, drifting ink/gold motes, and reactive sonar pulses.
 */
export class BackdropRadar {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private time = 0;
  private motes: DustMote[] = [];
  private pulses: RadarPulse[] = [];
  private errorFlash = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for backdrop');
    this.ctx = ctx;
    this.seedMotes();
    this.resize();
  }

  private seedMotes(): void {
    this.motes = [];
    for (let i = 0; i < 38; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.007,
        r: 1 + Math.random() * 1.8,
        alpha: 0.12 + Math.random() * 0.25,
        hue: i % 3 === 0 ? 'teal' : 'gold',
      });
    }
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  triggerSuccessPulse(color = '#2dd4bf'): void {
    this.pulses.push({
      age: 0,
      maxAge: 1.35,
      color,
      originX: this.width * 0.68,
      originY: this.height * 0.52,
      maxRadius: Math.max(this.width, this.height) * 0.85,
    });
  }

  triggerErrorFlash(): void {
    this.errorFlash = 1;
  }

  update(dt: number): void {
    this.time += dt;
    if (this.errorFlash > 0) {
      this.errorFlash = Math.max(0, this.errorFlash - dt * 2.4);
    }

    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -0.02) {
        m.y = 1.02;
        m.x = Math.random();
      }
      if (m.x < -0.02) m.x = 1.02;
      if (m.x > 1.02) m.x = -0.02;
    }

    for (let i = this.pulses.length - 1; i >= 0; i--) {
      this.pulses[i].age += dt;
      if (this.pulses[i].age >= this.pulses[i].maxAge) {
        this.pulses.splice(i, 1);
      }
    }
  }

  render(): void {
    const { ctx, width, height, time } = this;
    ctx.clearRect(0, 0, width, height);

    // Deep charcoal editorial gradient
    const bg = ctx.createRadialGradient(
      width * 0.68,
      height * 0.48,
      20,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.9,
    );
    bg.addColorStop(0, '#181d26');
    bg.addColorStop(0.55, '#11141b');
    bg.addColorStop(1, '#0b0d12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Faint archival grid lines
    ctx.save();
    ctx.strokeStyle = 'rgba(212, 163, 83, 0.035)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let x = (width % step) * 0.5; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = (height % step) * 0.5; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    // Slowly rotating concentric editorial astrolabe rings
    const cx = width * 0.68;
    const cy = height * 0.52;
    const maxR = Math.min(width, height) * 0.72;

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 1; i <= 4; i++) {
      const r = (maxR * i) / 4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle =
        i % 2 === 0 ? 'rgba(45, 212, 191, 0.12)' : 'rgba(232, 184, 109, 0.11)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Rotating subtle radar sweep arm
    const sweepAngle = time * 0.22;
    ctx.save();
    ctx.rotate(sweepAngle);
    const sweepGrad = ctx.createLinearGradient(0, 0, maxR, 0);
    sweepGrad.addColorStop(0, 'rgba(45, 212, 191, 0.24)');
    sweepGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.strokeStyle = sweepGrad;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(maxR, 0);
    ctx.stroke();

    // Subtle sweep wedge
    ctx.fillStyle = 'rgba(45, 212, 191, 0.045)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, maxR, -0.35, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();

    // Drifting ink/gold dust motes
    for (const m of this.motes) {
      ctx.beginPath();
      ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
      ctx.fillStyle =
        m.hue === 'teal'
          ? `rgba(45, 212, 191, ${m.alpha})`
          : `rgba(232, 184, 109, ${m.alpha})`;
      ctx.fill();
    }

    // Reactive sonar pulses
    for (const p of this.pulses) {
      const t = p.age / p.maxAge;
      const eased = 1 - Math.pow(1 - t, 3);
      const r = 40 + eased * p.maxRadius;
      const alpha = (1 - t) * 0.42;
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.originX, p.originY, r, 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 2.5 * (1 - t * 0.5);
      ctx.stroke();
      ctx.restore();
    }

    // Error crimson vignette flash
    if (this.errorFlash > 0) {
      const vg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.25,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.72,
      );
      vg.addColorStop(0, 'rgba(239, 68, 68, 0)');
      vg.addColorStop(1, `rgba(239, 68, 68, ${this.errorFlash * 0.28})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, width, height);
    }
  }
}

interface WheelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface ToneWheelCallbacks {
  onSelectTone: (tone: ToneId) => void;
  onHoverTone: (tone: ToneId | null) => void;
  onLockClick: () => void;
}

/**
 * Interactive glowing radial tone wheel rendered on a high-DPR 2D canvas.
 * Supports pointer click, drag-to-scrub, hover highlight, center Lock hub,
 * glowing radial pulses on success, and subtle shudder flash on error.
 */
export class ToneWheelCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: ToneWheelCallbacks;
  private size = 360;
  private time = 0;

  private selectedIndex: number | null = null;
  private hoveredIndex: number | null = null;
  private hubHovered = false;
  private isDragging = false;
  private canLock = false;
  private locked = false;

  private needleAngle = -Math.PI / 2;
  private targetAngle = -Math.PI / 2;
  private pulseRing = 0;
  private pulseColor = '#2dd4bf';
  private errorShake = 0;
  private particles: WheelParticle[] = [];

  constructor(canvas: HTMLCanvasElement, callbacks: ToneWheelCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for tone wheel');
    this.ctx = ctx;
    this.callbacks = callbacks;
    this.bindEvents();
    this.resize();
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssSize = Math.max(220, Math.min(rect.width || 340, rect.height || 340));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.size = cssSize;
    this.canvas.width = Math.floor(cssSize * dpr);
    this.canvas.height = Math.floor(cssSize * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setState(opts: {
    selectedTone: ToneId | null;
    canLock: boolean;
    locked: boolean;
  }): void {
    this.canLock = opts.canLock;
    this.locked = opts.locked;
    if (opts.selectedTone === null) {
      this.selectedIndex = null;
    } else {
      const idx = TONES.findIndex((t) => t.id === opts.selectedTone);
      if (idx >= 0) {
        this.selectedIndex = idx;
        this.targetAngle = this.segmentCenterAngle(idx);
      }
    }
  }

  triggerSuccessPulse(color: string): void {
    this.pulseRing = 1;
    this.pulseColor = color;
    const cx = this.size / 2;
    const cy = this.size / 2;
    const baseR = this.size * 0.24;
    for (let i = 0; i < 26; i++) {
      const a = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.2;
      const spd = 65 + Math.random() * 115;
      this.particles.push({
        x: cx + Math.cos(a) * baseR,
        y: cy + Math.sin(a) * baseR,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.4,
        color: i % 2 === 0 ? color : '#f4efe6',
        size: 1.8 + Math.random() * 2.2,
      });
    }
  }

  triggerErrorFlash(): void {
    this.errorShake = 1;
  }

  private segmentCenterAngle(idx: number): number {
    const slice = (Math.PI * 2) / TONES.length;
    return -Math.PI / 2 + idx * slice;
  }

  private hitTest(clientX: number, clientY: number): { zone: 'hub' | 'segment' | 'none'; index: number } {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left - rect.width / 2;
    const y = clientY - rect.top - rect.height / 2;
    const dist = Math.hypot(x, y);
    const outerR = Math.min(rect.width, rect.height) * 0.47;
    const innerR = outerR * 0.36;

    if (dist <= innerR * 0.96) {
      return { zone: 'hub', index: -1 };
    }
    if (dist > innerR * 0.96 && dist <= outerR * 1.04) {
      const slice = (Math.PI * 2) / TONES.length;
      let angle = Math.atan2(y, x) + Math.PI / 2 + slice / 2;
      while (angle < 0) angle += Math.PI * 2;
      while (angle >= Math.PI * 2) angle -= Math.PI * 2;
      const index = Math.floor(angle / slice) % TONES.length;
      return { zone: 'segment', index };
    }
    return { zone: 'none', index: -1 };
  }

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.locked) return;
      const hit = this.hitTest(e.clientX, e.clientY);
      if (hit.zone === 'hub') {
        if (this.canLock) {
          this.callbacks.onLockClick();
        }
        return;
      }
      if (hit.zone === 'segment') {
        this.isDragging = true;
        this.canvas.setPointerCapture?.(e.pointerId);
        this.selectByIndex(hit.index);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const hit = this.hitTest(e.clientX, e.clientY);
      if (this.isDragging && !this.locked && hit.zone === 'segment') {
        if (hit.index !== this.selectedIndex) {
          this.selectByIndex(hit.index);
        }
        return;
      }

      this.hubHovered = hit.zone === 'hub' && this.canLock && !this.locked;
      const nextHover = hit.zone === 'segment' && !this.locked ? hit.index : null;
      if (nextHover !== this.hoveredIndex) {
        this.hoveredIndex = nextHover;
        this.callbacks.onHoverTone(nextHover !== null ? TONES[nextHover].id : null);
      }
      this.canvas.style.cursor =
        hit.zone === 'segment' || (hit.zone === 'hub' && this.canLock)
          ? 'pointer'
          : 'default';
    });

    const endDrag = () => {
      this.isDragging = false;
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
    this.canvas.addEventListener('pointerleave', () => {
      this.isDragging = false;
      this.hubHovered = false;
      if (this.hoveredIndex !== null) {
        this.hoveredIndex = null;
        this.callbacks.onHoverTone(null);
      }
    });
  }

  private selectByIndex(idx: number): void {
    this.selectedIndex = idx;
    this.targetAngle = this.segmentCenterAngle(idx);
    this.callbacks.onSelectTone(TONES[idx].id);
  }

  update(dt: number): void {
    this.time += dt;

    // Shortest-path angular interpolation for radar needle
    let diff = this.targetAngle - this.needleAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.needleAngle += diff * Math.min(1, dt * 14);

    if (this.pulseRing > 0) {
      this.pulseRing = Math.max(0, this.pulseRing - dt * 1.35);
    }
    if (this.errorShake > 0) {
      this.errorShake = Math.max(0, this.errorShake - dt * 2.8);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(): void {
    const { ctx, size, time } = this;
    ctx.clearRect(0, 0, size, size);

    const shakeX =
      this.errorShake > 0 ? Math.sin(time * 55) * this.errorShake * 5 : 0;
    const cx = size / 2 + shakeX;
    const cy = size / 2;
    const outerR = size * 0.465;
    const innerR = outerR * 0.36;
    const slice = (Math.PI * 2) / TONES.length;

    // Outer ambient glow plate
    const plateGrad = ctx.createRadialGradient(cx, cy, innerR * 0.4, cx, cy, outerR * 1.12);
    plateGrad.addColorStop(0, 'rgba(28, 36, 50, 0.96)');
    plateGrad.addColorStop(0.75, 'rgba(18, 23, 32, 0.92)');
    plateGrad.addColorStop(0.92, 'rgba(45, 212, 191, 0.08)');
    plateGrad.addColorStop(1, 'rgba(15, 17, 21, 0)');
    ctx.fillStyle = plateGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR * 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Subtle luminous instrument ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outerR + 1.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.shadowColor = 'rgba(45, 212, 191, 0.35)';
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.restore();

    // Precision outer degree ticks
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 60; i++) {
      const a = (Math.PI * 2 * i) / 60;
      const major = i % 6 === 0;
      const r0 = outerR + (major ? 2 : 4);
      const r1 = outerR + (major ? 9 : 7);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.strokeStyle = major
        ? 'rgba(232, 184, 109, 0.42)'
        : 'rgba(148, 163, 184, 0.2)';
      ctx.lineWidth = major ? 1.5 : 1;
      ctx.stroke();
    }
    ctx.restore();

    // Draw 10 tone segments
    for (let i = 0; i < TONES.length; i++) {
      const tone = TONES[i];
      const startA = -Math.PI / 2 + i * slice - slice / 2;
      const endA = startA + slice;
      const midA = (startA + endA) / 2;
      const isSelected = this.selectedIndex === i;
      const isHovered = this.hoveredIndex === i;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, startA + 0.018, endA - 0.018);
      ctx.arc(cx, cy, innerR + 3, endA - 0.018, startA + 0.018, true);
      ctx.closePath();

      if (isSelected) {
        const segGrad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
        segGrad.addColorStop(0, 'rgba(30, 38, 52, 0.95)');
        segGrad.addColorStop(1, tone.glow);
        ctx.fillStyle = segGrad;
        ctx.shadowColor = tone.accent;
        ctx.shadowBlur = 16;
      } else if (isHovered) {
        ctx.fillStyle = 'rgba(232, 184, 109, 0.14)';
      } else {
        ctx.fillStyle = 'rgba(22, 26, 35, 0.85)';
      }
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = isSelected
        ? tone.accent
        : isHovered
          ? 'rgba(232, 184, 109, 0.55)'
          : 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.stroke();

      // Glowing outer rim arc for active segment
      if (isSelected) {
        ctx.beginPath();
        ctx.arc(cx, cy, outerR + 1, startA + 0.03, endA - 0.03);
        ctx.strokeStyle = tone.accent;
        ctx.lineWidth = 3.5;
        ctx.shadowColor = tone.accent;
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Segment label positioned cleanly along radial midpoint
      const labelR = innerR + (outerR - innerR) * 0.56;
      const lx = cx + Math.cos(midA) * labelR;
      const ly = cy + Math.sin(midA) * labelR;
      const fontSize = Math.max(10.5, Math.min(13, size * 0.036));
      ctx.font = `${isSelected ? '700' : '500'} ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isSelected
        ? '#fffaf0'
        : isHovered
          ? '#f4efe6'
          : 'rgba(226, 232, 240, 0.78)';
      ctx.fillText(tone.label, lx, ly);
      ctx.restore();
    }

    // Subtle glowing radar pointer beam toward selected tone
    if (this.selectedIndex !== null) {
      const tone = TONES[this.selectedIndex];
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.needleAngle);
      const beam = ctx.createLinearGradient(innerR * 0.85, 0, outerR, 0);
      beam.addColorStop(0, tone.accent);
      beam.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = beam;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(innerR * 0.92, 0);
      ctx.lineTo(outerR * 0.98, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Central LOCK hub
    const hubR = innerR * 0.88;
    const pulse = this.canLock && !this.locked ? 0.5 + 0.5 * Math.sin(time * 4.5) : 0;
    const activeTone = this.selectedIndex !== null ? TONES[this.selectedIndex] : null;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
    const hubGrad = ctx.createRadialGradient(cx, cy - hubR * 0.25, 4, cx, cy, hubR);
    if (this.locked) {
      hubGrad.addColorStop(0, '#134e4a');
      hubGrad.addColorStop(1, '#0f2f2e');
    } else if (this.canLock) {
      hubGrad.addColorStop(0, this.hubHovered ? '#3b2f1c' : '#2a2419');
      hubGrad.addColorStop(1, '#141821');
    } else {
      hubGrad.addColorStop(0, '#1b202b');
      hubGrad.addColorStop(1, '#11141b');
    }
    ctx.fillStyle = hubGrad;
    if (this.canLock && !this.locked) {
      ctx.shadowColor = activeTone ? activeTone.accent : '#e8b86d';
      ctx.shadowBlur = 12 + pulse * 10;
    }
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle =
      this.errorShake > 0.15
        ? '#ef4444'
        : this.locked
          ? '#2dd4bf'
          : this.canLock
            ? activeTone?.accent || '#e8b86d'
            : 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = this.canLock || this.locked ? 2.5 : 1.5;
    ctx.stroke();

    // Hub text
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const mainFont = Math.max(11, Math.min(14, size * 0.039));
    ctx.font = `700 ${mainFont}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillStyle = this.locked
      ? '#5eead4'
      : this.canLock
        ? '#fffaf0'
        : 'rgba(148, 163, 184, 0.6)';

    if (this.locked) {
      ctx.fillText('LOCKED', cx, cy - 6);
      ctx.font = `600 ${Math.max(9, mainFont - 3)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = 'rgba(94, 234, 212, 0.85)';
      ctx.fillText('VERIFIED', cx, cy + 10);
    } else if (this.canLock) {
      ctx.fillText('LOCK', cx, cy - 6);
      ctx.font = `600 ${Math.max(9, mainFont - 3)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = activeTone?.accent || '#e8b86d';
      ctx.fillText('ANALYSIS', cx, cy + 10);
    } else {
      ctx.fillText('SELECT', cx, cy - 6);
      ctx.font = `500 ${Math.max(9, mainFont - 3)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.fillText('PIVOT + TONE', cx, cy + 10);
    }
    ctx.restore();

    // Expanding radial pulse on lock success
    if (this.pulseRing > 0) {
      const t = 1 - this.pulseRing;
      const r = hubR + t * (outerR * 0.95);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = this.pulseColor;
      ctx.globalAlpha = this.pulseRing * 0.85;
      ctx.lineWidth = 3.5 * this.pulseRing;
      ctx.stroke();
      ctx.restore();
    }

    // Starburst lock particles
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
