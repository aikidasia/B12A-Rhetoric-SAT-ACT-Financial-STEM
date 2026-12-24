import { RELATION_META, SOURCES } from '../data/sources';
import {
  CardState,
  EvidenceCluster,
  Particle,
  SourceData,
  ThreadLink,
} from '../types';

export interface WorkspaceBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ThreadMidpointHit {
  threadId: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RenderState {
  cards: CardState[];
  threads: ThreadLink[];
  clusters: EvidenceCluster[];
  particles: Particle[];
  selectedCardId: string | null;
  hoveredCardId: string | null;
  draggingCardId: string | null;
  linkMode: boolean;
  linkSourceId: string | null;
  linkDragPointer: { x: number; y: number } | null;
  inspectorOpen: boolean;
  inspectorWidth: number;
  topHudHeight: number;
  time: number;
  isTitle: boolean;
}

const SOURCE_MAP = new Map<string, SourceData>(SOURCES.map((s) => [s.id, s]));

export class DeskRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  private bgImage: HTMLImageElement | null = null;
  private propImages: Record<string, HTMLImageElement> = {};
  public threadMidpoints: ThreadMidpointHit[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.loadImages();
  }

  private loadImages(): void {
    const loadImg = (src: string, onLoad: (img: HTMLImageElement) => void) => {
      const img = new Image();
      img.onload = () => onLoad(img);
      img.src = src;
    };

    loadImg('assets/backgrounds/desk_surface.png', (img) => {
      this.bgImage = img;
    });

    const props: Array<[string, string]> = [
      ['coffee', 'assets/sprites/prop_coffee.png'],
      ['notebook', 'assets/sprites/prop_notebook.png'],
      ['plant', 'assets/sprites/prop_plant.png'],
      ['glasses', 'assets/sprites/prop_glasses.png'],
    ];
    for (const [key, src] of props) {
      loadImg(src, (img) => {
        this.propImages[key] = img;
      });
    }
  }

  resize(viewWidth: number, viewHeight: number): void {
    this.width = Math.max(320, viewWidth);
    this.height = Math.max(240, viewHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  getViewportSize(): { width: number; height: number } {
    return { width: this.width, height: this.height };
  }

  getWorkspaceBounds(
    inspectorOpen: boolean,
    inspectorWidth: number,
    topHudHeight: number
  ): WorkspaceBounds {
    const isNarrow = this.width < 760;
    const isShort = this.height < 460;
    const rightReserve = inspectorOpen && !isNarrow ? inspectorWidth + 18 : 18;
    const leftPad = this.width < 900 ? 16 : 26;
    const topPad = isShort ? Math.max(54, topHudHeight + 6) : Math.max(66, topHudHeight + 14);
    const bottomPad = isShort ? 10 : 46;

    const w = Math.max(260, this.width - leftPad - rightReserve);
    const h = Math.max(190, this.height - topPad - bottomPad);
    return { x: leftPad, y: topPad, w, h };
  }

  computeCardDimensions(bounds: WorkspaceBounds): { w: number; h: number } {
    const isShort = bounds.h < 350;
    const w = Math.max(146, Math.min(204, Math.floor((bounds.w - 92) / 3)));
    const h = isShort
      ? Math.max(82, Math.min(100, Math.floor((bounds.h - 28) / 2.22)))
      : Math.max(104, Math.min(122, Math.floor((bounds.h - 46) / 2.55)));
    return { w, h };
  }

  getPinPosition(card: CardState): { x: number; y: number; r: number } {
    const r = card.h < 102 ? 11 : 12.5;
    return {
      x: card.x + card.w / 2 - 2,
      y: card.y,
      r,
    };
  }

  render(state: RenderState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackground(ctx);
    this.drawDeskProps(ctx, state.inspectorOpen, state.inspectorWidth);

    const bounds = this.getWorkspaceBounds(
      state.inspectorOpen,
      state.inspectorWidth,
      state.topHudHeight
    );

    // Subtle thematic desk mat framing lines
    this.drawDeskGuide(ctx, bounds);

    // 1. Solidified Evidence Clusters (underneath cards & threads)
    for (const cluster of state.clusters) {
      this.drawClusterHalo(ctx, cluster, state.cards, state.time);
    }

    // 2. Bezier Connection Thread Curves (underneath cards)
    for (const thread of state.threads) {
      this.drawThreadCurve(ctx, thread, state.cards, state.time);
    }

    // 3. Active Link Drag Preview
    if (state.linkSourceId && state.linkDragPointer) {
      const fromCard = state.cards.find((c) => c.id === state.linkSourceId);
      if (fromCard) {
        this.drawActiveLinkPreview(
          ctx,
          fromCard,
          state.linkDragPointer,
          state.hoveredCardId && state.hoveredCardId !== fromCard.id
            ? state.cards.find((c) => c.id === state.hoveredCardId) ?? null
            : null,
          state.time
        );
      }
    }

    // 4. Citation Cards (draw dragged or selected card on top)
    const orderedCards = [...state.cards].sort((a, b) => {
      if (a.id === state.draggingCardId) return 1;
      if (b.id === state.draggingCardId) return -1;
      if (a.id === state.selectedCardId) return 1;
      if (b.id === state.selectedCardId) return -1;
      return 0;
    });

    for (const card of orderedCards) {
      const src = SOURCE_MAP.get(card.id);
      if (!src) continue;
      this.drawCard(ctx, card, src, state);
    }

    // 5. Thread Midpoint Pills (drawn above cards so always legible & clickable)
    this.threadMidpoints = [];
    for (const thread of state.threads) {
      this.drawThreadPill(ctx, thread, state.cards);
    }

    // 6. Celebration Particles
    this.drawParticles(ctx, state.particles);

    ctx.restore();
  }

  private drawBackground(ctx: CanvasRenderingContext2D): void {
    // Base warm oak fallback
    ctx.fillStyle = '#dec49e';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.bgImage && this.bgImage.complete && this.bgImage.naturalWidth > 0) {
      const iw = this.bgImage.naturalWidth;
      const ih = this.bgImage.naturalHeight;
      const scale = Math.max(this.width / iw, this.height / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (this.width - dw) / 2;
      const dy = (this.height - dh) / 2;
      ctx.drawImage(this.bgImage, dx, dy, dw, dh);
    }

    // Soft warm daylight vignette
    const grad = ctx.createRadialGradient(
      this.width * 0.45,
      this.height * 0.45,
      Math.min(this.width, this.height) * 0.25,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.78
    );
    grad.addColorStop(0, 'rgba(255, 252, 244, 0.04)');
    grad.addColorStop(1, 'rgba(72, 48, 24, 0.14)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawDeskProps(
    ctx: CanvasRenderingContext2D,
    inspectorOpen: boolean,
    inspectorWidth: number
  ): void {
    const scale = Math.max(0.55, Math.min(1, this.width / 1280));
    const size = Math.round(108 * scale);
    const rightEdge =
      inspectorOpen && this.width >= 760
        ? this.width - inspectorWidth - 16
        : this.width - 14;

    // Subtle decorative desk props tucked neatly in the four corners
    ctx.save();
    ctx.globalAlpha = 0.92;

    if (this.propImages.plant) {
      ctx.save();
      ctx.shadowColor = 'rgba(42, 28, 12, 0.22)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.drawImage(this.propImages.plant, 12, this.height - size - 8, size, size);
      ctx.restore();
    }

    if (this.propImages.coffee && this.height > 430) {
      ctx.save();
      ctx.shadowColor = 'rgba(42, 28, 12, 0.20)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.drawImage(
        this.propImages.coffee,
        rightEdge - size * 0.92,
        this.height - size - 6,
        size * 0.92,
        size * 0.92
      );
      ctx.restore();
    }

    if (this.propImages.notebook && this.width > 960 && !inspectorOpen) {
      ctx.save();
      ctx.shadowColor = 'rgba(42, 28, 12, 0.18)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
      ctx.drawImage(this.propImages.notebook, rightEdge - size * 0.96, 72, size * 0.9, size * 0.9);
      ctx.restore();
    }

    if (this.propImages.glasses && this.width > 820 && this.height > 520) {
      ctx.save();
      ctx.shadowColor = 'rgba(42, 28, 12, 0.16)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
      ctx.drawImage(this.propImages.glasses, 14, 76, size * 0.85, size * 0.85);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawDeskGuide(ctx: CanvasRenderingContext2D, bounds: WorkspaceBounds): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(116, 94, 66, 0.16)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([5, 6]);
    this.roundRect(ctx, bounds.x, bounds.y, bounds.w, bounds.h, 14);
    ctx.stroke();
    ctx.setLineDash([]);

    // Subtle corner label on blotter
    ctx.fillStyle = 'rgba(98, 79, 55, 0.45)';
    ctx.font = '600 11px Spectral, Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('LITERATURE-REVIEW SYNTHESIS MAT', bounds.x + 14, bounds.y + 10);
    ctx.restore();
  }

  private drawClusterHalo(
    ctx: CanvasRenderingContext2D,
    cluster: EvidenceCluster,
    cards: CardState[],
    time: number
  ): void {
    const members = cards.filter((c) => cluster.sourceIds.includes(c.id));
    if (members.length < 2) return;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const c of members) {
      minX = Math.min(minX, c.x - c.w / 2);
      minY = Math.min(minY, c.y - c.h / 2);
      maxX = Math.max(maxX, c.x + c.w / 2);
      maxY = Math.max(maxY, c.y + c.h / 2);
    }

    const padX = 24;
    const padTop = 34;
    const padBottom = 20;
    const rx = minX - padX;
    const ry = minY - padTop;
    const rw = maxX - minX + padX * 2;
    const rh = maxY - minY + padTop + padBottom;

    const pulse = 0.5 + 0.5 * Math.sin(time * 2.2);

    ctx.save();
    // Soft glowing cluster plate
    ctx.fillStyle =
      cluster.id === 'cluster-cooling'
        ? `rgba(27, 127, 103, ${0.09 + pulse * 0.035})`
        : `rgba(184, 111, 20, ${0.08 + pulse * 0.03})`;
    this.roundRect(ctx, rx, ry, rw, rh, 20);
    ctx.fill();

    ctx.strokeStyle =
      cluster.id === 'cluster-cooling'
        ? `rgba(27, 127, 103, ${0.52 + pulse * 0.2})`
        : `rgba(184, 111, 20, ${0.48 + pulse * 0.18})`;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 5]);
    this.roundRect(ctx, rx, ry, rw, rh, 20);
    ctx.stroke();
    ctx.setLineDash([]);

    // Solidified Evidence Cluster Badge at top center of halo
    const badgeText = `★ EVIDENCE CLUSTER · ${cluster.label}`;
    ctx.font = '700 11.5px Spectral, Georgia, serif';
    const textW = ctx.measureText(badgeText).width;
    const bw = textW + 22;
    const bh = 23;
    const bx = rx + (rw - bw) / 2;
    const by = ry - bh / 2;

    ctx.fillStyle = cluster.color;
    this.roundRect(ctx, bx, by, bw, bh, 12);
    ctx.fill();

    ctx.fillStyle = '#fffdf8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, bx + bw / 2, by + bh / 2 + 0.5);
    ctx.restore();
  }

  private drawThreadCurve(
    ctx: CanvasRenderingContext2D,
    thread: ThreadLink,
    cards: CardState[],
    time: number
  ): void {
    const a = cards.find((c) => c.id === thread.fromId);
    const b = cards.find((c) => c.id === thread.toId);
    if (!a || !b) return;

    const meta = RELATION_META[thread.type];
    const { cx, cy } = this.computeBezierControl(a.x, a.y, b.x, b.y);

    ctx.save();
    // Soft thread shadow
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(cx, cy, b.x, b.y);
    ctx.strokeStyle = 'rgba(42, 30, 18, 0.14)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Colored thread line
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(cx, cy, b.x, b.y);
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = thread.valid ? 3.2 : 2.6;
    if (!thread.valid) {
      ctx.setLineDash([7, 6]);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Subtle animated bead traveling along valid threads
    if (thread.valid) {
      const t = (time * 0.28 + (thread.createdAt % 1)) % 1;
      const inv = 1 - t;
      const px = inv * inv * a.x + 2 * inv * t * cx + t * t * b.x;
      const py = inv * inv * a.y + 2 * inv * t * cy + t * t * b.y;
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = '#fffdf8';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = meta.color;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawThreadPill(
    ctx: CanvasRenderingContext2D,
    thread: ThreadLink,
    cards: CardState[]
  ): void {
    const a = cards.find((c) => c.id === thread.fromId);
    const b = cards.find((c) => c.id === thread.toId);
    if (!a || !b) return;

    const meta = RELATION_META[thread.type];
    const { midX, midY } = this.computeBezierControl(a.x, a.y, b.x, b.y);

    ctx.save();
    const label = thread.valid ? meta.shortLabel : `${meta.shortLabel} ?`;
    ctx.font = '700 10.5px Spectral, Georgia, serif';
    const tw = ctx.measureText(label).width;
    const pw = tw + 16;
    const ph = 21;
    const px = midX - pw / 2;
    const py = midY - ph / 2;

    ctx.shadowColor = 'rgba(35, 24, 14, 0.22)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = meta.bg;
    this.roundRect(ctx, px, py, pw, ph, 10.5);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = meta.color;
    this.roundRect(ctx, px, py, pw, ph, 10.5);
    ctx.stroke();

    ctx.fillStyle = meta.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, midX, midY + 0.5);

    this.threadMidpoints.push({
      threadId: thread.id,
      x: midX,
      y: midY,
      w: pw + 10,
      h: ph + 10,
    });
    ctx.restore();
  }

  private drawActiveLinkPreview(
    ctx: CanvasRenderingContext2D,
    fromCard: CardState,
    pointer: { x: number; y: number },
    targetCard: CardState | null,
    time: number
  ): void {
    const start = this.getPinPosition(fromCard);
    const endX = targetCard ? targetCard.x : pointer.x;
    const endY = targetCard ? targetCard.y : pointer.y;
    const { cx, cy } = this.computeBezierControl(start.x, start.y, endX, endY);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.quadraticCurveTo(cx, cy, endX, endY);
    ctx.strokeStyle = targetCard ? '#1b7f67' : '#6c5a45';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -time * 28;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(endX, endY, targetCard ? 8 : 5, 0, Math.PI * 2);
    ctx.fillStyle = targetCard ? 'rgba(27, 127, 103, 0.25)' : '#6c5a45';
    ctx.fill();
    if (targetCard) {
      ctx.strokeStyle = '#1b7f67';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawCard(
    ctx: CanvasRenderingContext2D,
    card: CardState,
    src: SourceData,
    state: RenderState
  ): void {
    const isSelected = state.selectedCardId === card.id;
    const isHovered = state.hoveredCardId === card.id;
    const isDragging = state.draggingCardId === card.id;
    const isLinkSource = state.linkSourceId === card.id;
    const isLinkTarget =
      (state.linkMode || state.linkDragPointer !== null) &&
      state.linkSourceId !== null &&
      state.linkSourceId !== card.id &&
      isHovered;

    const fullyVerified = card.methodologyCorrect && card.credibilityCorrect;
    const partiallyTagged =
      card.taggedMethodology !== null || card.taggedCredibility !== null;

    const scale = 1 + card.lift * 0.032;
    const yOffset = -card.lift * 5;

    ctx.save();
    ctx.translate(card.x, card.y + yOffset);
    ctx.scale(scale, scale);

    const hw = card.w / 2;
    const hh = card.h / 2;

    // Drop shadow
    ctx.shadowColor = isDragging
      ? 'rgba(38, 25, 12, 0.30)'
      : isSelected
      ? 'rgba(27, 82, 70, 0.24)'
      : 'rgba(42, 29, 16, 0.16)';
    ctx.shadowBlur = isDragging ? 22 : isSelected ? 14 : 9;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = isDragging ? 11 : 4;

    // Card parchment body
    ctx.fillStyle = fullyVerified ? '#fbfefb' : '#fffdf8';
    this.roundRect(ctx, -hw, -hh, card.w, card.h, 11);
    ctx.fill();

    // Clear shadow for interior crisp drawing
    ctx.shadowColor = 'transparent';

    // Top color-coded accent bar
    const accentColor = fullyVerified
      ? '#1b7f67'
      : isLinkSource
      ? '#2563eb'
      : partiallyTagged
      ? '#c87d1a'
      : '#5b6775';

    ctx.save();
    this.roundRect(ctx, -hw, -hh, card.w, card.h, 11);
    ctx.clip();
    ctx.fillStyle = accentColor;
    ctx.fillRect(-hw, -hh, card.w, 6);

    // Subtle paper ruled line below header
    ctx.strokeStyle = 'rgba(130, 112, 88, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-hw + 10, -hh + 28);
    ctx.lineTo(hw - 10, -hh + 28);
    ctx.stroke();
    ctx.restore();

    // Card outline
    ctx.lineWidth = isLinkTarget ? 2.8 : isSelected || isLinkSource ? 2.4 : 1.25;
    ctx.strokeStyle = isLinkTarget
      ? '#1b7f67'
      : isLinkSource
      ? '#2563eb'
      : isSelected
      ? '#2d4f43'
      : fullyVerified
      ? 'rgba(27, 127, 103, 0.55)'
      : 'rgba(126, 106, 80, 0.32)';
    this.roundRect(ctx, -hw, -hh, card.w, card.h, 11);
    ctx.stroke();

    // Source Code Badge (S1..S6)
    const padX = 10;
    const badgeW = 24;
    const badgeH = 16;
    ctx.fillStyle = accentColor;
    this.roundRect(ctx, -hw + padX, -hh + 10, badgeW, badgeH, 4);
    ctx.fill();

    ctx.fillStyle = '#fffdf8';
    ctx.font = '700 10px Spectral, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(src.code, -hw + padX + badgeW / 2, -hh + 18.5);

    // Short Author & Year
    ctx.fillStyle = '#4e4336';
    ctx.font = '700 11px Spectral, Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const maxAuthorW = card.w - padX * 2 - badgeW - (fullyVerified ? 22 : 8);
    ctx.fillText(
      this.fitText(ctx, src.shortAuthor, maxAuthorW),
      -hw + padX + badgeW + 6,
      -hh + 18.5
    );

    // Verified checkmark
    if (fullyVerified) {
      ctx.fillStyle = '#1b7f67';
      ctx.beginPath();
      ctx.arc(hw - 16, -hh + 18, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffdf8';
      ctx.font = '700 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✓', hw - 16, -hh + 18.5);
    }

    // Card Title (up to 2 crisp wrapped lines)
    ctx.fillStyle = '#231e19';
    const titleFontSize = card.h < 104 ? 11.5 : 12.5;
    ctx.font = `700 ${titleFontSize}px Spectral, Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const lines = this.wrapText(ctx, src.shortTitle, card.w - padX * 2 - 10, 2);
    const lineHeight = titleFontSize + 2.5;
    lines.forEach((line, idx) => {
      ctx.fillText(line, -hw + padX, -hh + 33 + idx * lineHeight);
    });

    // Bottom Tag Pills (Methodology + Credibility)
    const pillY = hh - 28;
    const pillH = 20;
    const gap = 5;
    const totalPillW = card.w - padX * 2 - 8;
    const leftPillW = Math.floor(totalPillW * 0.58);
    const rightPillW = totalPillW - leftPillW - gap;

    this.drawTagPill(
      ctx,
      -hw + padX,
      pillY,
      leftPillW,
      pillH,
      card.taggedMethodology
        ? this.shortenMethodology(card.taggedMethodology)
        : 'Tag Method…',
      card.taggedMethodology !== null,
      card.methodologyCorrect
    );

    this.drawTagPill(
      ctx,
      -hw + padX + leftPillW + gap,
      pillY,
      rightPillW,
      pillH,
      card.taggedCredibility
        ? this.shortenCredibility(card.taggedCredibility)
        : 'Tag Tier…',
      card.taggedCredibility !== null,
      card.credibilityCorrect
    );

    // Right-edge tactile Link Pin Port
    const pinR = card.h < 102 ? 10 : 11.5;
    const pinX = hw - 2;
    const pinY = 0;

    ctx.beginPath();
    ctx.arc(pinX, pinY, pinR, 0, Math.PI * 2);
    ctx.fillStyle = isLinkSource
      ? '#2563eb'
      : isLinkTarget
      ? '#1b7f67'
      : '#f7f1e3';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = isLinkSource
      ? '#1d4ed8'
      : isLinkTarget
      ? '#14624f'
      : '#8a7356';
    ctx.stroke();

    // Pin icon (subtle link dot / plus)
    ctx.fillStyle = isLinkSource || isLinkTarget ? '#ffffff' : '#6c573f';
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+', pinX, pinY + 0.5);

    ctx.restore();
  }

  private drawTagPill(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    hasTag: boolean,
    isCorrect: boolean
  ): void {
    ctx.save();
    if (!hasTag) {
      ctx.fillStyle = 'rgba(130, 114, 92, 0.08)';
      this.roundRect(ctx, x, y, w, h, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(130, 114, 92, 0.35)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 2.5]);
      this.roundRect(ctx, x, y, w, h, 5);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#7c6a54';
    } else if (isCorrect) {
      ctx.fillStyle = '#e4f4ef';
      this.roundRect(ctx, x, y, w, h, 5);
      ctx.fill();
      ctx.strokeStyle = '#1b7f67';
      ctx.lineWidth = 1;
      this.roundRect(ctx, x, y, w, h, 5);
      ctx.stroke();
      ctx.fillStyle = '#145c4b';
    } else {
      ctx.fillStyle = '#fdf1dd';
      this.roundRect(ctx, x, y, w, h, 5);
      ctx.fill();
      ctx.strokeStyle = '#c87d1a';
      ctx.lineWidth = 1;
      this.roundRect(ctx, x, y, w, h, 5);
      ctx.stroke();
      ctx.fillStyle = '#8f520a';
    }

    ctx.font = '700 9.5px Spectral, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.fitText(ctx, label, w - 8), x + w / 2, y + h / 2 + 0.5);
    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
    if (particles.length === 0) return;
    ctx.save();
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private computeBezierControl(
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): { cx: number; cy: number; midX: number; midY: number } {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy) || 1;
    const bend = Math.min(46, dist * 0.16);
    const nx = -dy / dist;
    const ny = dx / dist;
    const cx = (x1 + x2) / 2 + nx * bend;
    const cy = (y1 + y2) / 2 + ny * bend;
    // Quadratic midpoint at t = 0.5
    const midX = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
    const midY = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
    return { cx, cy, midX, midY };
  }

  private shortenMethodology(m: string): string {
    switch (m) {
      case 'Longitudinal Cohort':
        return 'Longitudinal';
      case 'Randomized Controlled Trial':
        return 'RCT';
      case 'Qualitative Ethnography':
        return 'Ethnography';
      case 'Cross-Sectional Survey':
        return 'Survey';
      default:
        return m;
    }
  }

  private shortenCredibility(c: string): string {
    if (c.startsWith('High')) return 'High Tier';
    if (c.startsWith('Moderate')) return 'Moderate';
    return 'Preliminary';
  }

  private fitText(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxW: number
  ): string {
    if (ctx.measureText(text).width <= maxW) return text;
    let t = text;
    while (t.length > 3 && ctx.measureText(`${t}…`).width > maxW) {
      t = t.slice(0, -1);
    }
    return `${t}…`;
  }

  private wrapText(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxW: number,
    maxLines: number
  ): string[] {
    const words = text.split(' ');
    const lines: string[] = [];
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxW) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
        if (lines.length === maxLines - 1) {
          break;
        }
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(this.fitText(ctx, current, maxW));
    }
    return lines;
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }
}
