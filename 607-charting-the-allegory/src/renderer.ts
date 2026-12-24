import type {
  AllegoryMapDef,
  BloomPetal,
  LinkRay,
  MapNodeDef,
  SmudgeStain,
} from './types';

export interface PlaneRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MapLayout {
  width: number;
  height: number;
  topHudHeight: number;
  bottomBarHeight: number;
  dividerY: number;
  surfaceRect: PlaneRect;
  allegoryRect: PlaneRect;
  nodeRadius: number;
  hitRadius: number;
  compact: boolean;
}

export interface RenderAssets {
  parchment: HTMLImageElement | null;
  blueprint: HTMLImageElement | null;
  compass: HTMLImageElement | null;
}

export interface RenderState {
  map: AllegoryMapDef;
  time: number;
  rays: LinkRay[];
  petals: BloomPetal[];
  smudges: SmudgeStain[];
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  hoveredRayId: string | null;
  dragPoint: { x: number; y: number } | null;
  dragSourceId: string | null;
  shakeAmount: number;
}

export function computeLayout(width: number, height: number): MapLayout {
  const compact = height < 480 || width < 760;
  const topHudHeight = compact ? 48 : 58;
  const bottomBarHeight = compact ? 58 : 74;
  const playHeight = Math.max(200, height - topHudHeight - bottomBarHeight);
  const dividerY = topHudHeight + playHeight * 0.5;
  const nodeRadius = Math.max(15, Math.min(24, Math.min(width * 0.028, playHeight * 0.048)));
  const hitRadius = Math.max(nodeRadius + 14, 28);

  return {
    width,
    height,
    topHudHeight,
    bottomBarHeight,
    dividerY,
    surfaceRect: { x: 0, y: topHudHeight, w: width, h: playHeight * 0.5 },
    allegoryRect: { x: 0, y: dividerY, w: width, h: playHeight * 0.5 },
    nodeRadius,
    hitRadius,
    compact,
  };
}

export function getNodePosition(
  node: MapNodeDef,
  layout: MapLayout
): { x: number; y: number } {
  const rect = node.plane === 'surface' ? layout.surfaceRect : layout.allegoryRect;
  const padX = Math.max(58, Math.min(110, layout.width * 0.085));
  const topPad =
    node.plane === 'surface'
      ? layout.compact
        ? 26
        : 36
      : layout.compact
      ? 38
      : 52;
  const bottomPad =
    node.plane === 'surface'
      ? layout.compact
        ? 40
        : 54
      : layout.compact
      ? 32
      : 42;
  const usableW = Math.max(120, rect.w - padX * 2);
  const usableH = Math.max(54, rect.h - topPad - bottomPad);

  const normX = (node.nx - 0.14) / 0.72;
  const clampedX = Math.max(0, Math.min(1, normX));
  const normY = (node.ny - 0.25) / 0.55;
  const clampedY = Math.max(0, Math.min(1, normY));

  return {
    x: padX + clampedX * usableW,
    y: rect.y + topPad + clampedY * usableH,
  };
}

export function sampleCubicBezier(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number },
  t: number
): { x: number; y: number } {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
  };
}

export function getRayControlPoints(
  p0: { x: number; y: number },
  p3: { x: number; y: number },
  dividerY: number
): [{ x: number; y: number }, { x: number; y: number }] {
  const spanY = Math.abs(p3.y - p0.y);
  const pull = Math.max(55, spanY * 0.44);
  const midX = (p0.x + p3.x) * 0.5;
  const c1 = { x: p0.x + (midX - p0.x) * 0.22, y: Math.min(dividerY + 18, p0.y + pull) };
  const c2 = { x: p3.x + (midX - p3.x) * 0.22, y: Math.max(dividerY - 18, p3.y - pull) };
  return [c1, c2];
}

export function distanceToRay(
  px: number,
  py: number,
  p0: { x: number; y: number },
  p3: { x: number; y: number },
  dividerY: number
): number {
  const [c1, c2] = getRayControlPoints(p0, p3, dividerY);
  let minDist = Infinity;
  const steps = 24;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const pt = sampleCubicBezier(p0, c1, c2, p3, t);
    const d = Math.hypot(px - pt.x, py - pt.y);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

export class MapRenderer {
  private assets: RenderAssets = {
    parchment: null,
    blueprint: null,
    compass: null,
  };

  setAssets(assets: RenderAssets): void {
    this.assets = assets;
  }

  render(ctx: CanvasRenderingContext2D, layout: MapLayout, state: RenderState): void {
    const { width, height } = layout;

    ctx.save();
    if (state.shakeAmount > 0.01) {
      const sx = (Math.sin(state.time * 58) * state.shakeAmount) * 5;
      const sy = (Math.cos(state.time * 71) * state.shakeAmount) * 4;
      ctx.translate(sx, sy);
    }

    // 1. Background Planes
    this.drawSurfacePlane(ctx, layout, state);
    this.drawAllegoryPlane(ctx, layout, state);

    // 2. Horizon Divider
    this.drawHorizonDivider(ctx, layout, state.time);

    // 3. Ink Smudges (beneath rays/nodes)
    for (const stain of state.smudges) {
      this.drawSmudgeStain(ctx, stain);
    }

    // 4. Node position lookup
    const nodePos = new Map<string, { x: number; y: number }>();
    const nodeById = new Map<string, MapNodeDef>();
    for (const node of state.map.nodes) {
      nodePos.set(node.id, getNodePosition(node, layout));
      nodeById.set(node.id, node);
    }

    // 5. Connecting Rays
    for (const ray of state.rays) {
      const p0 = nodePos.get(ray.surfaceId);
      const p3 = nodePos.get(ray.allegoryId);
      if (!p0 || !p3) continue;
      const isHovered = state.hoveredRayId === ray.id && !ray.verified;
      this.drawRay(ctx, p0, p3, layout.dividerY, ray, isHovered, state.time);
    }

    // 6. Active Drag / Selection Guide Ray
    const guideSourceId = state.dragSourceId ?? state.selectedNodeId;
    if (guideSourceId && state.dragPoint) {
      const pStart = nodePos.get(guideSourceId);
      if (pStart) {
        this.drawDraftRay(ctx, pStart, state.dragPoint, layout.dividerY, state.time);
      }
    }

    // 7. Verified Node Set
    const verifiedNodeIds = new Set<string>();
    const linkedNodeIds = new Set<string>();
    for (const r of state.rays) {
      linkedNodeIds.add(r.surfaceId);
      linkedNodeIds.add(r.allegoryId);
      if (r.verified) {
        verifiedNodeIds.add(r.surfaceId);
        verifiedNodeIds.add(r.allegoryId);
      }
    }

    // 8. Nodes
    for (const node of state.map.nodes) {
      const pos = nodePos.get(node.id)!;
      const isSelected = state.selectedNodeId === node.id || state.dragSourceId === node.id;
      const isHovered = state.hoveredNodeId === node.id;
      const isVerified = verifiedNodeIds.has(node.id);
      const isLinked = linkedNodeIds.has(node.id);
      this.drawNode(ctx, node, pos, layout, {
        isSelected,
        isHovered,
        isVerified,
        isLinked,
        time: state.time,
      });
    }

    // 9. Botanical Bloom Petals & Ink Particles
    this.drawPetals(ctx, state.petals);

    // 10. Subtle Top & Bottom Chrome Backing
    ctx.fillStyle = 'rgba(26, 20, 14, 0.92)';
    ctx.fillRect(0, 0, width, layout.topHudHeight);
    ctx.fillStyle = 'rgba(11, 24, 38, 0.95)';
    ctx.fillRect(0, height - layout.bottomBarHeight, width, layout.bottomBarHeight);

    ctx.restore();
  }

  private drawSurfacePlane(
    ctx: CanvasRenderingContext2D,
    layout: MapLayout,
    state: RenderState
  ): void {
    const r = layout.surfaceRect;
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();

    // Base warm parchment fill
    const grad = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    grad.addColorStop(0, '#EFE3C6');
    grad.addColorStop(0.55, '#E9D9B5');
    grad.addColorStop(1, '#DEC99D');
    ctx.fillStyle = grad;
    ctx.fillRect(r.x, r.y, r.w, r.h);

    // Raster parchment texture
    if (this.assets.parchment && this.assets.parchment.complete) {
      ctx.globalAlpha = 0.72;
      this.drawCoverImage(ctx, this.assets.parchment, r.x, r.y, r.w, r.h);
      ctx.globalAlpha = 1;
    }

    // Subtle shifting surface tide contours
    ctx.strokeStyle = 'rgba(118, 86, 48, 0.11)';
    ctx.lineWidth = 1;
    for (let row = 0; row < 4; row++) {
      const baseY = r.y + r.h * (0.2 + row * 0.22);
      ctx.beginPath();
      for (let x = 0; x <= r.w; x += 24) {
        const wave =
          Math.sin(x * 0.012 + state.time * 0.45 + row * 1.6) * 5 +
          Math.cos(x * 0.025 - state.time * 0.28 + row) * 2.5;
        if (x === 0) ctx.moveTo(x, baseY + wave);
        else ctx.lineTo(x, baseY + wave);
      }
      ctx.stroke();
    }

    // Cartographic graticule lines
    ctx.strokeStyle = 'rgba(94, 68, 38, 0.14)';
    ctx.lineWidth = 1;
    const cols = 8;
    for (let i = 1; i < cols; i++) {
      const gx = (r.w / cols) * i;
      ctx.beginPath();
      ctx.moveTo(gx, r.y);
      ctx.lineTo(gx, r.y + r.h);
      ctx.stroke();
    }
    const rows = 3;
    for (let j = 1; j < rows; j++) {
      const gy = r.y + (r.h / rows) * j;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(r.w, gy);
      ctx.stroke();
    }

    // Subtle plane header tag (top-left of parchment plane)
    ctx.font = `600 ${layout.compact ? 10 : 11}px "SpaceMono", monospace`;
    ctx.fillStyle = 'rgba(72, 49, 24, 0.72)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(state.map.surfacePlaneLabel, 14, r.y + 8);

    // Subtle parchment inner vignette
    const vig = ctx.createLinearGradient(0, r.y + r.h - 24, 0, r.y + r.h);
    vig.addColorStop(0, 'rgba(65, 42, 18, 0)');
    vig.addColorStop(1, 'rgba(65, 42, 18, 0.18)');
    ctx.fillStyle = vig;
    ctx.fillRect(r.x, r.y + r.h - 24, r.w, 24);

    ctx.restore();
  }

  private drawAllegoryPlane(
    ctx: CanvasRenderingContext2D,
    layout: MapLayout,
    state: RenderState
  ): void {
    const r = layout.allegoryRect;
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();

    // Base deep cyanotype fill
    const grad = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    grad.addColorStop(0, '#0D253E');
    grad.addColorStop(0.5, '#113354');
    grad.addColorStop(1, '#0B1F34');
    ctx.fillStyle = grad;
    ctx.fillRect(r.x, r.y, r.w, r.h);

    // Raster blueprint texture
    if (this.assets.blueprint && this.assets.blueprint.complete) {
      ctx.globalAlpha = 0.65;
      this.drawCoverImage(ctx, this.assets.blueprint, r.x, r.y, r.w, r.h);
      ctx.globalAlpha = 1;
    }

    // Blueprint fine coordinate grid
    ctx.strokeStyle = 'rgba(130, 204, 240, 0.08)';
    ctx.lineWidth = 1;
    const step = layout.compact ? 36 : 48;
    for (let x = step; x < r.w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, r.y);
      ctx.lineTo(x, r.y + r.h);
      ctx.stroke();
    }
    for (let y = r.y + step; y < r.y + r.h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(r.w, y);
      ctx.stroke();
    }

    // Coordinate Radar Plotter — concentric rings + radial spokes + gentle sweep
    const cx = r.w * 0.5;
    const cy = r.y + r.h * 0.52;
    const maxRad = Math.min(r.w * 0.44, r.h * 0.92);

    for (let ring = 1; ring <= 4; ring++) {
      const rad = (maxRad / 4) * ring;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.strokeStyle =
        ring === 4 ? 'rgba(148, 220, 255, 0.22)' : 'rgba(148, 220, 255, 0.13)';
      ctx.setLineDash(ring % 2 === 0 ? [] : [5, 5]);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Radial azimuth spokes
    ctx.strokeStyle = 'rgba(148, 220, 255, 0.10)';
    for (let deg = 0; deg < 360; deg += 30) {
      const radAngle = (deg * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(radAngle) * maxRad, cy + Math.sin(radAngle) * maxRad);
      ctx.stroke();
    }

    // Slow translucent radar survey sweep
    const sweepAngle = (state.time * 0.28) % (Math.PI * 2);
    const sweepGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, maxRad);
    sweepGrad.addColorStop(0, 'rgba(116, 224, 255, 0.02)');
    sweepGrad.addColorStop(1, 'rgba(116, 224, 255, 0.12)');
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, maxRad, sweepAngle - 0.35, sweepAngle);
    ctx.closePath();
    ctx.fillStyle = sweepGrad;
    ctx.fill();

    // Sweep leading line
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAngle) * maxRad, cy + Math.sin(sweepAngle) * maxRad);
    ctx.strokeStyle = 'rgba(140, 232, 255, 0.28)';
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Plane header tag (top-left of blueprint plane, below divider)
    ctx.font = `600 ${layout.compact ? 10 : 11}px "SpaceMono", monospace`;
    ctx.fillStyle = 'rgba(162, 220, 248, 0.78)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(state.map.allegoryPlaneLabel, 14, r.y + 8);

    ctx.restore();
  }

  private drawHorizonDivider(
    ctx: CanvasRenderingContext2D,
    layout: MapLayout,
    time: number
  ): void {
    const y = layout.dividerY;
    const w = layout.width;

    // Brass drafting bar
    const barGrad = ctx.createLinearGradient(0, y - 4, 0, y + 4);
    barGrad.addColorStop(0, '#5E4222');
    barGrad.addColorStop(0.45, '#C9A255');
    barGrad.addColorStop(0.55, '#E4C77D');
    barGrad.addColorStop(1, '#263B52');

    ctx.fillStyle = barGrad;
    ctx.fillRect(0, y - 3, w, 6);

    // Subtle tick marks along the horizon line
    ctx.strokeStyle = 'rgba(245, 224, 168, 0.45)';
    ctx.lineWidth = 1;
    const tickSpacing = 40;
    for (let x = tickSpacing; x < w; x += tickSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x, y + 6);
      ctx.stroke();
    }

    // Center compass rose seal
    const emblemSize = layout.compact ? 30 : 38;
    if (this.assets.compass && this.assets.compass.complete) {
      ctx.save();
      ctx.translate(w * 0.5, y);
      ctx.rotate(Math.sin(time * 0.35) * 0.08);
      ctx.drawImage(
        this.assets.compass,
        -emblemSize * 0.5,
        -emblemSize * 0.5,
        emblemSize,
        emblemSize
      );
      ctx.restore();
    }
  }

  private drawRay(
    ctx: CanvasRenderingContext2D,
    p0: { x: number; y: number },
    p3: { x: number; y: number },
    dividerY: number,
    ray: LinkRay,
    isHovered: boolean,
    time: number
  ): void {
    const [c1, c2] = getRayControlPoints(p0, p3, dividerY);

    ctx.save();
    ctx.lineCap = 'round';

    if (ray.verified) {
      // Translucent luminous emerald-gold ribbon
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y);
      ctx.strokeStyle = 'rgba(90, 212, 162, 0.24)';
      ctx.lineWidth = 11;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y);
      const lineGrad = ctx.createLinearGradient(p0.x, p0.y, p3.x, p3.y);
      lineGrad.addColorStop(0, 'rgba(196, 134, 48, 0.92)');
      lineGrad.addColorStop(0.5, 'rgba(116, 219, 174, 0.92)');
      lineGrad.addColorStop(1, 'rgba(126, 232, 224, 0.92)');
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Botanical ink-bloom leaves & blossoms unfurling along the verified ray
      this.drawBotanicalVine(ctx, p0, c1, c2, p3, ray.bloomProgress, time);
    } else {
      // Pending translucent connecting ray
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y);
      ctx.strokeStyle = isHovered
        ? 'rgba(244, 152, 92, 0.36)'
        : 'rgba(232, 192, 104, 0.22)';
      ctx.lineWidth = isHovered ? 12 : 9;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y);
      const pendingGrad = ctx.createLinearGradient(p0.x, p0.y, p3.x, p3.y);
      pendingGrad.addColorStop(0, isHovered ? '#D95D39' : '#B87C2E');
      pendingGrad.addColorStop(0.5, isHovered ? '#F4A261' : '#F3CF7A');
      pendingGrad.addColorStop(1, isHovered ? '#F4A261' : '#8AD8F8');
      ctx.strokeStyle = pendingGrad;
      ctx.lineWidth = isHovered ? 3 : 2.2;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -time * 22;
      ctx.stroke();
      ctx.setLineDash([]);

      // Traveling translucent light motes
      for (let i = 0; i < 3; i++) {
        const t = ((time * 0.28 + i / 3) % 1);
        const pt = sampleCubicBezier(p0, c1, c2, p3, t);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isHovered ? 3.5 : 2.6, 0, Math.PI * 2);
        ctx.fillStyle = isHovered
          ? 'rgba(255, 198, 134, 0.95)'
          : 'rgba(255, 240, 188, 0.85)';
        ctx.fill();
      }

      // Hover remove badge near midpoint
      if (isHovered) {
        const mid = sampleCubicBezier(p0, c1, c2, p3, 0.5);
        ctx.fillStyle = 'rgba(30, 18, 12, 0.88)';
        this.roundRect(ctx, mid.x - 42, mid.y - 12, 84, 24, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(244, 162, 97, 0.85)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.font = '600 10px "SpaceMono", monospace';
        ctx.fillStyle = '#FCE6C2';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('× Remove', mid.x, mid.y + 0.5);
      }
    }

    ctx.restore();
  }

  private drawBotanicalVine(
    ctx: CanvasRenderingContext2D,
    p0: { x: number; y: number },
    c1: { x: number; y: number },
    c2: { x: number; y: number },
    p3: { x: number; y: number },
    progress: number,
    time: number
  ): void {
    const stations = [0.22, 0.42, 0.58, 0.78];
    for (let idx = 0; idx < stations.length; idx++) {
      const t = stations[idx];
      const localP = Math.max(0, Math.min(1, (progress - idx * 0.12) * 1.9));
      if (localP <= 0.02) continue;

      const pt = sampleCubicBezier(p0, c1, c2, p3, t);
      const ptNext = sampleCubicBezier(p0, c1, c2, p3, Math.min(1, t + 0.02));
      const angle = Math.atan2(ptNext.y - pt.y, ptNext.x - pt.x);
      const side = idx % 2 === 0 ? 1 : -1;
      const sway = Math.sin(time * 1.8 + idx * 1.5) * 0.08;

      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(angle + side * (0.68 + sway));
      ctx.scale(localP, localP);

      // Ink leaf
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(7, -6, 14, 0);
      ctx.quadraticCurveTo(7, 6, 0, 0);
      ctx.fillStyle = t < 0.5 ? 'rgba(56, 128, 86, 0.78)' : 'rgba(98, 214, 174, 0.72)';
      ctx.fill();
      ctx.strokeStyle = t < 0.5 ? 'rgba(34, 72, 46, 0.85)' : 'rgba(182, 248, 224, 0.85)';
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Opposite small bud / blossom on middle stations
      if (idx === 1 || idx === 2) {
        ctx.rotate(-side * 1.35);
        const petals = 5;
        for (let p = 0; p < petals; p++) {
          const a = (p / petals) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(
            Math.cos(a) * 4.5,
            Math.sin(a) * 4.5,
            3.2,
            2.1,
            a,
            0,
            Math.PI * 2
          );
          ctx.fillStyle = idx === 1 ? 'rgba(226, 108, 72, 0.88)' : 'rgba(246, 206, 102, 0.90)';
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF6D8';
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private drawDraftRay(
    ctx: CanvasRenderingContext2D,
    p0: { x: number; y: number },
    p3: { x: number; y: number },
    dividerY: number,
    time: number
  ): void {
    const [c1, c2] = getRayControlPoints(p0, p3, dividerY);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y);
    ctx.strokeStyle = 'rgba(248, 214, 120, 0.30)';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y);
    ctx.strokeStyle = 'rgba(255, 226, 142, 0.92)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.lineDashOffset = -time * 28;
    ctx.stroke();
    ctx.restore();
  }

  private drawSmudgeStain(ctx: CanvasRenderingContext2D, stain: SmudgeStain): void {
    const ratio = stain.life / stain.maxLife;
    const alpha = Math.min(1, ratio * 1.4) * 0.55;
    if (alpha <= 0.01) return;

    const points = [
      { x: stain.x, y: stain.y, r: 28 },
      { x: (stain.x + stain.x2) * 0.5, y: (stain.y + stain.y2) * 0.5, r: 22 },
      { x: stain.x2, y: stain.y2, r: 28 },
    ];

    ctx.save();
    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      const grad = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, pt.r);
      grad.addColorStop(0, `rgba(22, 16, 18, ${alpha})`);
      grad.addColorStop(0.55, `rgba(38, 24, 28, ${alpha * 0.72})`);
      grad.addColorStop(1, 'rgba(38, 24, 28, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();

      // Organic ink splatter droplets
      for (let d = 0; d < 5; d++) {
        const ang = stain.seed + i * 2.1 + d * 1.25;
        const dist = pt.r * (0.55 + ((d * 17) % 10) * 0.06);
        const dr = 2 + ((d + i) % 3) * 1.3;
        ctx.beginPath();
        ctx.arc(pt.x + Math.cos(ang) * dist, pt.y + Math.sin(ang) * dist, dr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(24, 16, 18, ${alpha * 0.85})`;
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawNode(
    ctx: CanvasRenderingContext2D,
    node: MapNodeDef,
    pos: { x: number; y: number },
    layout: MapLayout,
    opts: {
      isSelected: boolean;
      isHovered: boolean;
      isVerified: boolean;
      isLinked: boolean;
      time: number;
    }
  ): void {
    const r = layout.nodeRadius;
    const isSurface = node.plane === 'surface';

    ctx.save();
    ctx.translate(pos.x, pos.y);

    // Hover / Selection crosshair halo
    if (opts.isSelected || opts.isHovered) {
      const pulse = 1 + Math.sin(opts.time * 5.2) * 0.08;
      ctx.beginPath();
      ctx.arc(0, 0, (r + 8) * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = isSurface
        ? 'rgba(176, 108, 24, 0.75)'
        : 'rgba(126, 224, 255, 0.85)';
      ctx.lineWidth = opts.isSelected ? 2.4 : 1.6;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Verified botanical laurel wreath around node
    if (opts.isVerified) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 5.5, 0, Math.PI * 2);
      ctx.strokeStyle = isSurface
        ? 'rgba(54, 138, 86, 0.82)'
        : 'rgba(104, 228, 178, 0.86)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Medallion shadow
    ctx.beginPath();
    ctx.arc(0, 2, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(12, 10, 8, 0.28)';
    ctx.fill();

    // Medallion body
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    if (isSurface) {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
      g.addColorStop(0, opts.isVerified ? '#F6F4E1' : '#FDF6E2');
      g.addColorStop(1, opts.isVerified ? '#D2E2C2' : '#DFC797');
      ctx.fillStyle = g;
    } else {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
      g.addColorStop(0, opts.isVerified ? '#1B525A' : '#1D4972');
      g.addColorStop(1, opts.isVerified ? '#10353D' : '#0E2945');
      ctx.fillStyle = g;
    }
    ctx.fill();

    // Medallion border
    ctx.lineWidth = opts.isSelected ? 2.8 : 2;
    if (opts.isVerified) {
      ctx.strokeStyle = isSurface ? '#2E7D4F' : '#6CE6B4';
    } else if (opts.isSelected) {
      ctx.strokeStyle = isSurface ? '#B54B24' : '#F6D377';
    } else if (opts.isLinked) {
      ctx.strokeStyle = isSurface ? '#A87424' : '#E7C168';
    } else {
      ctx.strokeStyle = isSurface ? '#6D4C2B' : '#7BC9EE';
    }
    ctx.stroke();

    // Inner filigree ring
    ctx.beginPath();
    ctx.arc(0, 0, r - 3.5, 0, Math.PI * 2);
    ctx.strokeStyle = isSurface
      ? 'rgba(109, 76, 43, 0.30)'
      : 'rgba(154, 224, 255, 0.28)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Crisp vector cartography icon inside medallion
    const iconColor = isSurface
      ? opts.isVerified
        ? '#205635'
        : '#3E2714'
      : opts.isVerified
      ? '#9FF5D0'
      : '#CBEFFF';
    this.drawNodeIcon(ctx, node.icon, r * 0.48, iconColor);

    // Label Cartouche Plate beneath medallion
    const fontSize = layout.compact ? 11.5 : 13;
    ctx.font = `700 ${fontSize}px "Spectral", Georgia, serif`;
    const textW = ctx.measureText(node.label).width;
    const platePadX = layout.compact ? 8 : 10;
    const plateW = textW + platePadX * 2;
    const plateH = layout.compact ? 20 : 23;
    const plateY = r + 6;

    this.roundRect(ctx, -plateW * 0.5, plateY, plateW, plateH, 5);
    if (isSurface) {
      ctx.fillStyle = opts.isSelected
        ? 'rgba(66, 36, 16, 0.94)'
        : 'rgba(250, 241, 218, 0.93)';
      ctx.fill();
      ctx.strokeStyle = opts.isVerified
        ? '#2E7D4F'
        : opts.isSelected
        ? '#E3B052'
        : 'rgba(98, 68, 36, 0.65)';
    } else {
      ctx.fillStyle = opts.isSelected
        ? 'rgba(22, 68, 104, 0.96)'
        : 'rgba(10, 29, 49, 0.92)';
      ctx.fill();
      ctx.strokeStyle = opts.isVerified
        ? '#6CE6B4'
        : opts.isSelected
        ? '#F6D377'
        : 'rgba(128, 206, 246, 0.55)';
    }
    ctx.lineWidth = 1.15;
    ctx.stroke();

    ctx.fillStyle = isSurface
      ? opts.isSelected
        ? '#FFF4DC'
        : '#2D1C0E'
      : '#E8F7FF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.label, 0, plateY + plateH * 0.5 + 0.5);

    ctx.restore();
  }

  private drawNodeIcon(
    ctx: CanvasRenderingContext2D,
    icon: string,
    s: number,
    color: string
  ): void {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.65;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (icon) {
      case 'helm': {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.58, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * s * 0.25, Math.sin(a) * s * 0.25);
          ctx.lineTo(Math.cos(a) * s * 0.92, Math.sin(a) * s * 0.92);
          ctx.stroke();
        }
        break;
      }
      case 'waves': {
        for (const dy of [-s * 0.28, s * 0.28]) {
          ctx.beginPath();
          ctx.moveTo(-s * 0.85, dy);
          ctx.quadraticCurveTo(-s * 0.42, dy - s * 0.4, 0, dy);
          ctx.quadraticCurveTo(s * 0.42, dy + s * 0.4, s * 0.85, dy);
          ctx.stroke();
        }
        break;
      }
      case 'swords': {
        ctx.beginPath();
        ctx.moveTo(-s * 0.7, -s * 0.7);
        ctx.lineTo(s * 0.7, s * 0.7);
        ctx.moveTo(s * 0.7, -s * 0.7);
        ctx.lineTo(-s * 0.7, s * 0.7);
        ctx.stroke();
        break;
      }
      case 'compass': {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.9);
        ctx.lineTo(s * 0.34, 0);
        ctx.lineTo(0, s * 0.9);
        ctx.lineTo(-s * 0.34, 0);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'reef': {
        ctx.beginPath();
        ctx.moveTo(-s * 0.85, s * 0.55);
        ctx.lineTo(-s * 0.35, -s * 0.55);
        ctx.lineTo(0, s * 0.1);
        ctx.lineTo(s * 0.4, -s * 0.35);
        ctx.lineTo(s * 0.85, s * 0.55);
        ctx.stroke();
        break;
      }
      case 'anchor': {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.75);
        ctx.lineTo(0, s * 0.75);
        ctx.moveTo(-s * 0.45, -s * 0.32);
        ctx.lineTo(s * 0.45, -s * 0.32);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, s * 0.25, s * 0.58, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        break;
      }
      case 'crown': {
        ctx.beginPath();
        ctx.moveTo(-s * 0.75, s * 0.45);
        ctx.lineTo(-s * 0.75, -s * 0.35);
        ctx.lineTo(-s * 0.25, s * 0.05);
        ctx.lineTo(0, -s * 0.55);
        ctx.lineTo(s * 0.25, s * 0.05);
        ctx.lineTo(s * 0.75, -s * 0.35);
        ctx.lineTo(s * 0.75, s * 0.45);
        ctx.closePath();
        ctx.stroke();
        break;
      }
      case 'scales': {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.75);
        ctx.lineTo(0, s * 0.75);
        ctx.moveTo(-s * 0.75, -s * 0.35);
        ctx.lineTo(s * 0.75, -s * 0.35);
        ctx.moveTo(-s * 0.4, s * 0.75);
        ctx.lineTo(s * 0.4, s * 0.75);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-s * 0.65, s * 0.08, s * 0.24, 0, Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(s * 0.65, s * 0.08, s * 0.24, 0, Math.PI);
        ctx.stroke();
        break;
      }
      case 'storm': {
        ctx.beginPath();
        ctx.moveTo(s * 0.15, -s * 0.8);
        ctx.lineTo(-s * 0.35, 0);
        ctx.lineTo(s * 0.1, 0);
        ctx.lineTo(-s * 0.2, s * 0.8);
        ctx.stroke();
        break;
      }
      case 'gear': {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * s * 0.52, Math.sin(a) * s * 0.52);
          ctx.lineTo(Math.cos(a) * s * 0.85, Math.sin(a) * s * 0.85);
          ctx.stroke();
        }
        break;
      }
      case 'pendulum': {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.8);
        ctx.lineTo(s * 0.35, s * 0.42);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(s * 0.38, s * 0.54, s * 0.24, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'bell': {
        ctx.beginPath();
        ctx.arc(0, -s * 0.1, s * 0.52, Math.PI, 0);
        ctx.lineTo(s * 0.68, s * 0.48);
        ctx.lineTo(-s * 0.68, s * 0.48);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, s * 0.68, s * 0.14, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'sun': {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.38, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * s * 0.56, Math.sin(a) * s * 0.56);
          ctx.lineTo(Math.cos(a) * s * 0.85, Math.sin(a) * s * 0.85);
          ctx.stroke();
        }
        break;
      }
      case 'wall':
      case 'pillar': {
        ctx.strokeRect(-s * 0.72, -s * 0.5, s * 1.44, s);
        ctx.beginPath();
        ctx.moveTo(-s * 0.72, 0);
        ctx.lineTo(s * 0.72, 0);
        ctx.moveTo(0, -s * 0.5);
        ctx.lineTo(0, 0);
        ctx.moveTo(-s * 0.35, 0);
        ctx.lineTo(-s * 0.35, s * 0.5);
        ctx.moveTo(s * 0.35, 0);
        ctx.lineTo(s * 0.35, s * 0.5);
        ctx.stroke();
        break;
      }
      case 'seed':
      case 'leaf':
      case 'olive':
      case 'wheat': {
        ctx.beginPath();
        ctx.moveTo(-s * 0.55, s * 0.6);
        ctx.quadraticCurveTo(-s * 0.2, -s * 0.55, s * 0.65, -s * 0.6);
        ctx.quadraticCurveTo(s * 0.35, s * 0.45, -s * 0.55, s * 0.6);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-s * 0.55, s * 0.6);
        ctx.lineTo(s * 0.35, -s * 0.3);
        ctx.stroke();
        break;
      }
      case 'frost': {
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(-Math.cos(a) * s * 0.8, -Math.sin(a) * s * 0.8);
          ctx.lineTo(Math.cos(a) * s * 0.8, Math.sin(a) * s * 0.8);
          ctx.stroke();
        }
        break;
      }
      default: {
        // Refined scholarly diamond / quill glyph
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.78);
        ctx.lineTo(s * 0.62, 0);
        ctx.lineTo(0, s * 0.78);
        ctx.lineTo(-s * 0.62, 0);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }

    ctx.restore();
  }

  private drawPetals(ctx: CanvasRenderingContext2D, petals: BloomPetal[]): void {
    for (const p of petals) {
      const alpha = Math.max(0, (p.life / p.maxLife) * p.alpha);
      if (alpha <= 0.01) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.kind === 'petal' || p.kind === 'leaf') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawCoverImage(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
    const boxRatio = w / Math.max(1, h);
    let dw = w;
    let dh = h;
    let dx = x;
    let dy = y;
    if (boxRatio > imgRatio) {
      dh = w / imgRatio;
      dy = y + (h - dh) * 0.5;
    } else {
      dw = h * imgRatio;
      dx = x + (w - dw) * 0.5;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
}
