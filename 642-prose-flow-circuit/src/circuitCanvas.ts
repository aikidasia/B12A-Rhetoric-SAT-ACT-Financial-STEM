import type { CircuitEvaluation } from './types';

interface Point {
  x: number;
  y: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export class CircuitCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement;
  private bgLoaded = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private sparks: Spark[] = [];
  private time = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgLoaded = true;
    };
    this.bgImage.src = 'assets/bg_circuit_board.png';

    this.resize();
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public spawnBurst(x: number, y: number, color: string, count = 14): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 45 + Math.random() * 130;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.36,
        color,
        size: 1.8 + Math.random() * 2.4,
      });
    }
  }

  public spawnCelebration(): void {
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    for (let i = 0; i < 42; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 260;
      this.sparks.push({
        x: cx + (Math.random() - 0.5) * 260,
        y: cy + (Math.random() - 0.5) * 140,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.6,
        color: i % 2 === 0 ? '#38e8ff' : '#ffb84d',
        size: 2.2 + Math.random() * 2.8,
      });
    }
  }

  private getPortCenter(selector: string): Point | null {
    const el = document.querySelector(selector) as HTMLElement | null;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return null;
    return {
      x: rect.left + rect.width * 0.5,
      y: rect.top + rect.height * 0.5,
    };
  }

  private buildTracePoints(from: Point, to: Point): Point[] {
    const dy = Math.abs(to.y - from.y);
    // Same horizontal row, left-to-right
    if (dy < 36 && to.x > from.x) {
      const midX = (from.x + to.x) * 0.5;
      return [
        from,
        { x: midX, y: from.y },
        { x: midX, y: to.y },
        to,
      ];
    }

    // Wrapping to the next row (orthogonal PCB bus route)
    const rightStub = Math.min(this.width - 10, from.x + 18);
    const leftStub = Math.max(10, to.x - 18);
    const midY = (from.y + to.y) * 0.5;
    return [
      from,
      { x: rightStub, y: from.y },
      { x: rightStub, y: midY },
      { x: leftStub, y: midY },
      { x: leftStub, y: to.y },
      to,
    ];
  }

  private samplePolyline(points: Point[], t: number): Point {
    let totalLen = 0;
    const segLens: number[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const dx = points[i + 1].x - points[i].x;
      const dy = points[i + 1].y - points[i].y;
      const len = Math.hypot(dx, dy);
      segLens.push(len);
      totalLen += len;
    }
    if (totalLen <= 0.001) return points[0];
    let target = Math.max(0, Math.min(1, t)) * totalLen;
    for (let i = 0; i < segLens.length; i++) {
      if (target <= segLens[i] || i === segLens.length - 1) {
        const localT = segLens[i] > 0 ? target / segLens[i] : 0;
        return {
          x: points[i].x + (points[i + 1].x - points[i].x) * localT,
          y: points[i].y + (points[i + 1].y - points[i].y) * localT,
        };
      }
      target -= segLens[i];
    }
    return points[points.length - 1];
  }

  private drawTrace(
    points: Point[],
    mode: 'active' | 'local' | 'stalled' | 'idle',
    pulsePhase: number,
  ): void {
    if (points.length < 2) return;
    const ctx = this.ctx;
    const start = points[0];
    const end = points[points.length - 1];

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const tracePath = () => {
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
    };

    if (mode === 'active') {
      const grad = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
      grad.addColorStop(0, '#38e8ff');
      grad.addColorStop(1, '#ffb84d');

      // Outer glow
      tracePath();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 7;
      ctx.globalAlpha = 0.24;
      ctx.stroke();

      // Core wire
      tracePath();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.8;
      ctx.globalAlpha = 0.95;
      ctx.stroke();

      // Animated energy packets streaming Old -> New
      for (let p = 0; p < 2; p++) {
        const u = (pulsePhase + p * 0.5) % 1;
        const pt = this.samplePolyline(points, u);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = u < 0.5 ? '#8ff6ff' : '#ffd584';
        ctx.shadowColor = u < 0.5 ? '#38e8ff' : '#ffb84d';
        ctx.shadowBlur = 12;
        ctx.globalAlpha = 1;
        ctx.fill();
      }
    } else if (mode === 'stalled') {
      const pulse = 0.55 + 0.45 * Math.sin(this.time * 7.5);
      tracePath();
      ctx.strokeStyle = '#ff4757';
      ctx.lineWidth = 6;
      ctx.globalAlpha = 0.2 + 0.16 * pulse;
      ctx.stroke();

      tracePath();
      ctx.strokeStyle = '#ff5c6c';
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.85;
      ctx.stroke();

      // Stalled packet pulsing near destination
      const pt = this.samplePolyline(points, 0.84 + 0.06 * Math.sin(this.time * 9));
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = '#ff6b78';
      ctx.shadowColor = '#ff4757';
      ctx.shadowBlur = 14;
      ctx.fill();
    } else if (mode === 'local') {
      tracePath();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(56, 232, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      tracePath();
      ctx.strokeStyle = 'rgba(116, 152, 184, 0.24)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.restore();
  }

  public updateAndRender(dt: number, evalState: CircuitEvaluation): void {
    this.time += dt;
    const ctx = this.ctx;

    // 1. Background fill & blueprint image
    ctx.fillStyle = '#0b1118';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgLoaded) {
      const imgRatio = this.bgImage.width / this.bgImage.height;
      const viewRatio = this.width / this.height;
      let drawW = this.width;
      let drawH = this.height;
      let offsetX = 0;
      let offsetY = 0;
      if (viewRatio > imgRatio) {
        drawH = this.width / imgRatio;
        offsetY = (this.height - drawH) * 0.5;
      } else {
        drawW = this.height * imgRatio;
        offsetX = (this.width - drawW) * 0.5;
      }
      ctx.globalAlpha = 0.92;
      ctx.drawImage(this.bgImage, offsetX, offsetY, drawW, drawH);
      ctx.globalAlpha = 1;
    }

    // Subtle animated editorial radar sheen when complete
    if (evalState.isComplete) {
      const sheen = ctx.createLinearGradient(0, 0, this.width, this.height);
      sheen.addColorStop(0, 'rgba(56, 232, 255, 0.08)');
      sheen.addColorStop(1, 'rgba(255, 184, 77, 0.1)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 2. Draw Topic Source -> Sentence 1 input trace
    const topicOut = this.getPortCenter('[data-port="topic-out"]');
    const s1In = this.getPortCenter('[data-port="in-0"]');
    if (topicOut && s1In) {
      const s1Mode = evalState.nodeLinked[0]
        ? 'active'
        : evalState.firstStallIndex === 0
          ? 'stalled'
          : 'idle';
      const topicTrace: Point[] = [
        topicOut,
        { x: topicOut.x, y: topicOut.y + 20 },
        { x: Math.max(12, s1In.x - 16), y: topicOut.y + 20 },
        { x: Math.max(12, s1In.x - 16), y: s1In.y },
        s1In,
      ];
      this.drawTrace(topicTrace, s1Mode, (this.time * 0.72) % 1);
    }

    // 3. Draw Sentence k -> Sentence k+1 circuit bridges
    for (let i = 0; i < 5; i++) {
      const outPt = this.getPortCenter(`[data-port="out-${i}"]`);
      const inPt = this.getPortCenter(`[data-port="in-${i + 1}"]`);
      if (!outPt || !inPt) continue;

      let mode: 'active' | 'local' | 'stalled' | 'idle' = 'idle';
      if (evalState.bridgeActive[i]) {
        mode = 'active';
      } else if (evalState.firstStallIndex === i + 1) {
        mode = 'stalled';
      } else if (evalState.bridgeLocalMatch[i]) {
        mode = 'local';
      }

      const points = this.buildTracePoints(outPt, inPt);
      this.drawTrace(points, mode, (this.time * 0.62 + i * 0.17) % 1);
    }

    // 4. Periodic red stall sparks at the stalled port
    if (evalState.firstStallIndex >= 0 && Math.random() < dt * 7) {
      const stallPort = this.getPortCenter(`[data-port="in-${evalState.firstStallIndex}"]`);
      if (stallPort) {
        this.sparks.push({
          x: stallPort.x,
          y: stallPort.y,
          vx: (Math.random() - 0.5) * 70,
          vy: (Math.random() - 0.5) * 70,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.2,
          color: '#ff4757',
          size: 1.8,
        });
      }
    }

    // 5. Update & draw particles
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      const alpha = 1 - s.life / s.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
