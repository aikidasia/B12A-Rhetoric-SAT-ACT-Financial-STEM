import {
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { ALLEGORY_MAPS } from './data/maps';
import { SoundSystem } from './audio';
import {
  computeLayout,
  distanceToRay,
  getNodePosition,
  getRayControlPoints,
  MapRenderer,
  sampleCubicBezier,
  type MapLayout,
  type RenderAssets,
} from './renderer';
import type {
  AllegoryMapDef,
  BloomPetal,
  GameHandle,
  GameSaveData,
  GameSnapshot,
  LinkRay,
  MapNodeDef,
  SmudgeStain,
} from './types';

const SAVE_KEY = 'charting_allegory_save_v1';

const DEFAULT_SAVE: GameSaveData = {
  schemaVersion: 1,
  unlockedMapCount: 1,
  completedMaps: {},
  unlockedCodexIds: [],
  currentMapIndex: 0,
};

export interface MarginaliaInfo {
  planeLabel: string;
  category: string;
  title: string;
  clue: string;
  tone: 'neutral' | 'surface' | 'allegory' | 'success' | 'error';
}

export class AllegoryGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer = new MapRenderer();
  private sound = new SoundSystem();

  private layout: MapLayout;
  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;
  private time = 0;
  private rafId = 0;
  private lastFrameMs = 0;

  private save: GameSaveData = structuredClone(DEFAULT_SAVE);
  private currentMapIndex = 0;
  private integrity = 100;
  private rays: LinkRay[] = [];
  private petals: BloomPetal[] = [];
  private smudges: SmudgeStain[] = [];
  private shakeAmount = 0;

  private selectedNodeId: string | null = null;
  private hoveredNodeId: string | null = null;
  private hoveredRayId: string | null = null;
  private dragSourceId: string | null = null;
  private dragPoint: { x: number; y: number } | null = null;
  private pointerDownPos: { x: number; y: number } | null = null;
  private didDragMove = false;
  private isTouchDevice = false;

  private codexOpen = false;
  private codexTabIndex = 0;
  private mapCompleteOpen = false;
  private statusFlash: { text: string; tone: 'success' | 'error' | 'neutral'; until: number } | null = null;

  private onUiChange: (() => void) | null = null;
  private unsubscribeAutoSave: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches === true;

    this.layout = computeLayout(window.innerWidth, window.innerHeight);
    this.resize();
    this.bindEvents();
  }

  setUiChangeHandler(cb: () => void): void {
    this.onUiChange = cb;
  }

  async init(assets: RenderAssets): Promise<void> {
    this.renderer.setAssets(assets);
    await Promise.all([this.hydrateSave(), this.sound.preload()]);

    this.unsubscribeAutoSave = registerAutoSave(() => this.save, {
      intervalMs: 12000,
      key: SAVE_KEY,
    });

    this.registerWindowHandle();
    this.notifyUi();
    this.lastFrameMs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private async hydrateSave(): Promise<void> {
    const raw = await loadState<Partial<GameSaveData>>(SAVE_KEY, DEFAULT_SAVE);
    const unlockedCount = Number.isFinite(raw?.unlockedMapCount)
      ? Math.max(1, Math.min(ALLEGORY_MAPS.length, Number(raw.unlockedMapCount)))
      : 1;
    const mapIdx = Number.isFinite(raw?.currentMapIndex)
      ? Math.max(0, Math.min(unlockedCount - 1, Number(raw.currentMapIndex)))
      : 0;

    this.save = {
      schemaVersion: 1,
      unlockedMapCount: unlockedCount,
      completedMaps:
        raw?.completedMaps && typeof raw.completedMaps === 'object'
          ? { ...raw.completedMaps }
          : {},
      unlockedCodexIds: Array.isArray(raw?.unlockedCodexIds)
        ? [...raw.unlockedCodexIds]
        : [],
      currentMapIndex: mapIdx,
    };
    this.currentMapIndex = mapIdx;
  }

  private persistSave(): void {
    this.save.currentMapIndex = this.currentMapIndex;
    void saveState(SAVE_KEY, this.save);
  }

  get currentMap(): AllegoryMapDef {
    return ALLEGORY_MAPS[this.currentMapIndex] ?? ALLEGORY_MAPS[0];
  }

  getSaveData(): GameSaveData {
    return this.save;
  }

  getCodexTabIndex(): number {
    return this.codexTabIndex;
  }

  setCodexTabIndex(idx: number): void {
    this.codexTabIndex = Math.max(0, Math.min(ALLEGORY_MAPS.length - 1, idx));
    this.sound.playPage();
    this.notifyUi();
  }

  getSnapshot(): GameSnapshot {
    const map = this.currentMap;
    const verifiedCount = this.rays.filter((r) => r.verified).length;
    const pendingCount = this.rays.filter((r) => !r.verified).length;
    const completedMapsCount = Object.values(this.save.completedMaps).filter(
      (m) => m.completed
    ).length;

    return {
      screen: this.screen,
      score: verifiedCount * 100 + completedMapsCount * 600,
      lives: Math.max(1, Math.ceil(this.integrity / 25)),
      mapIndex: this.currentMapIndex,
      mapId: map.id,
      mapTitle: map.title,
      integrity: this.integrity,
      verifiedCount,
      pendingCount,
      totalPairs: map.nodes.filter((n) => n.plane === 'surface').length,
      unlockedMaps: this.save.unlockedMapCount,
      unlockedCodex: this.save.unlockedCodexIds.length,
      codexOpen: this.codexOpen,
      mapCompleteOpen: this.mapCompleteOpen,
      muted: this.sound.isMuted(),
      player: {
        selectedNodeId: this.selectedNodeId,
        hoveredNodeId: this.hoveredNodeId,
        completedMapsCount,
      },
    };
  }

  getMarginalia(): MarginaliaInfo {
    const inspectId = this.hoveredNodeId ?? this.selectedNodeId;
    if (inspectId) {
      const node = this.currentMap.nodes.find((n) => n.id === inspectId);
      if (node) {
        return {
          planeLabel: node.plane === 'surface' ? 'SURFACE' : 'ALLEGORY',
          category: node.category.toUpperCase(),
          title: node.label,
          clue: node.clue,
          tone: node.plane === 'surface' ? 'surface' : 'allegory',
        };
      }
    }

    if (this.statusFlash && this.time < this.statusFlash.until) {
      return {
        planeLabel: 'VERIFICATION',
        category: this.statusFlash.tone === 'success' ? 'CONSISTENT' : 'DISSONANCE',
        title: this.currentMap.title,
        clue: this.statusFlash.text,
        tone: this.statusFlash.tone,
      };
    }

    const verb = this.isTouchDevice ? 'Tap or drag' : 'Click or drag';
    const removeVerb = this.isTouchDevice ? 'Tap' : 'Click';
    return {
      planeLabel: 'MARGINALIA',
      category: 'GUIDE',
      title: this.currentMap.title,
      clue: `${verb} a Surface node to its Allegorical counterpart. ${removeVerb} an unverified ray to remove it, then Verify Links.`,
      tone: 'neutral',
    };
  }

  startGame(): void {
    this.sound.unlockAndStartBgm();
    this.sound.playPage();
    this.screen = 'playing';
    this.codexOpen = false;
    this.mapCompleteOpen = false;
    this.notifyUi();
  }

  selectMap(index: number): void {
    if (index < 0 || index >= ALLEGORY_MAPS.length) return;
    if (index >= this.save.unlockedMapCount) return;

    this.sound.unlockAndStartBgm();
    this.sound.playPage();
    this.currentMapIndex = index;
    this.resetCurrentMap();
    this.persistSave();
    this.notifyUi();
  }

  resetCurrentMap(): void {
    this.rays = [];
    this.petals = [];
    this.smudges = [];
    this.integrity = 100;
    this.selectedNodeId = null;
    this.hoveredNodeId = null;
    this.hoveredRayId = null;
    this.dragSourceId = null;
    this.dragPoint = null;
    this.mapCompleteOpen = false;
    this.statusFlash = null;
    this.notifyUi();
  }

  clearUnverifiedRays(): void {
    const before = this.rays.length;
    this.rays = this.rays.filter((r) => r.verified);
    if (this.rays.length !== before) {
      this.sound.playPage();
      this.selectedNodeId = null;
      this.notifyUi();
    }
  }

  openCodex(tabIndex?: number): void {
    this.sound.unlockAndStartBgm();
    this.sound.playPage();
    if (typeof tabIndex === 'number') {
      this.codexTabIndex = Math.max(0, Math.min(ALLEGORY_MAPS.length - 1, tabIndex));
    } else {
      this.codexTabIndex = this.currentMapIndex;
    }
    this.codexOpen = true;
    this.mapCompleteOpen = false;
    this.notifyUi();
  }

  closeCodex(): void {
    if (!this.codexOpen) return;
    this.sound.playPage();
    this.codexOpen = false;
    this.notifyUi();
  }

  closeMapComplete(): void {
    this.mapCompleteOpen = false;
    this.notifyUi();
  }

  toggleMute(): void {
    this.sound.toggleMute();
    this.notifyUi();
  }

  linkNodes(idA: string, idB: string): boolean {
    const nodeA = this.currentMap.nodes.find((n) => n.id === idA);
    const nodeB = this.currentMap.nodes.find((n) => n.id === idB);
    if (!nodeA || !nodeB || nodeA.plane === nodeB.plane) return false;

    const surfaceNode = nodeA.plane === 'surface' ? nodeA : nodeB;
    const allegoryNode = nodeA.plane === 'allegory' ? nodeA : nodeB;

    // Do not overwrite already verified nodes
    const alreadyVerified = this.rays.some(
      (r) =>
        r.verified &&
        (r.surfaceId === surfaceNode.id || r.allegoryId === allegoryNode.id)
    );
    if (alreadyVerified) return false;

    // Replace any existing unverified rays attached to either endpoint
    this.rays = this.rays.filter(
      (r) =>
        r.verified ||
        (r.surfaceId !== surfaceNode.id && r.allegoryId !== allegoryNode.id)
    );

    this.rays.push({
      id: `${surfaceNode.id}__${allegoryNode.id}`,
      surfaceId: surfaceNode.id,
      allegoryId: allegoryNode.id,
      verified: false,
      bloomProgress: 0,
      createdAt: this.time,
    });

    this.sound.playQuill();
    navigator.vibrate?.(12);
    this.notifyUi();
    return true;
  }

  verifyLinks(): void {
    if (this.screen !== 'playing') return;
    const pending = this.rays.filter((r) => !r.verified);
    if (pending.length === 0) return;

    this.sound.unlockAndStartBgm();

    let correctCount = 0;
    let wrongCount = 0;
    const keptRays: LinkRay[] = [];

    for (const ray of this.rays) {
      if (ray.verified) {
        keptRays.push(ray);
        continue;
      }

      const surfaceNode = this.currentMap.nodes.find((n) => n.id === ray.surfaceId);
      const allegoryNode = this.currentMap.nodes.find((n) => n.id === ray.allegoryId);
      if (!surfaceNode || !allegoryNode) continue;

      const p0 = getNodePosition(surfaceNode, this.layout);
      const p3 = getNodePosition(allegoryNode, this.layout);

      if (surfaceNode.targetId === allegoryNode.id) {
        ray.verified = true;
        ray.bloomProgress = 0.01;
        keptRays.push(ray);
        correctCount++;
        this.spawnBloomBurst(p0, p3);
      } else {
        wrongCount++;
        this.smudges.push({
          x: p0.x,
          y: p0.y,
          x2: p3.x,
          y2: p3.y,
          life: 2.3,
          maxLife: 2.3,
          seed: this.time * 3.7 + wrongCount * 1.9,
        });
      }
    }

    this.rays = keptRays;
    this.selectedNodeId = null;

    if (wrongCount > 0) {
      this.integrity = Math.max(25, this.integrity - wrongCount * 12);
      this.shakeAmount = Math.min(1, 0.45 + wrongCount * 0.2);
      this.sound.playSmudge();
      navigator.vibrate?.([20, 30, 20]);
    }

    if (correctCount > 0) {
      this.sound.playBloom();
    }

    if (correctCount > 0 && wrongCount === 0) {
      this.statusFlash = {
        text: `${correctCount} allegorical link${correctCount > 1 ? 's' : ''} verified! The extended metaphor holds true.`,
        tone: 'success',
        until: this.time + 4.2,
      };
    } else if (wrongCount > 0 && correctCount === 0) {
      this.statusFlash = {
        text: `${wrongCount} inconsistent link${wrongCount > 1 ? 's' : ''} smudged. Inspect the marginalia clues and re-chart.`,
        tone: 'error',
        until: this.time + 4.8,
      };
    } else if (correctCount > 0 && wrongCount > 0) {
      this.statusFlash = {
        text: `${correctCount} link${correctCount > 1 ? 's' : ''} bloomed; ${wrongCount} smudged and cleared for re-mapping.`,
        tone: 'error',
        until: this.time + 4.8,
      };
    }

    // Check map completion
    const totalPairs = this.currentMap.nodes.filter((n) => n.plane === 'surface').length;
    const totalVerified = this.rays.filter((r) => r.verified).length;
    if (totalVerified >= totalPairs) {
      this.handleMapComplete();
    }

    this.notifyUi();
  }

  private handleMapComplete(): void {
    const map = this.currentMap;
    const prev = this.save.completedMaps[map.id];
    this.save.completedMaps[map.id] = {
      completed: true,
      bestIntegrity: Math.max(prev?.bestIntegrity ?? 0, this.integrity),
    };

    if (!this.save.unlockedCodexIds.includes(map.id)) {
      this.save.unlockedCodexIds.push(map.id);
    }
    if (this.save.unlockedMapCount < Math.min(ALLEGORY_MAPS.length, map.index + 2)) {
      this.save.unlockedMapCount = Math.min(ALLEGORY_MAPS.length, map.index + 2);
    }

    this.persistSave();
    this.sound.playVictory();
    this.mapCompleteOpen = true;
    this.notifyUi();
  }

  private spawnBloomBurst(
    p0: { x: number; y: number },
    p3: { x: number; y: number }
  ): void {
    const [c1, c2] = getRayControlPoints(p0, p3, this.layout.dividerY);
    const colors = ['#E26C48', '#F4C963', '#58C496', '#FFF3CE', '#7ADCF2'];

    for (let i = 0; i < 24; i++) {
      const t = (i + 0.5) / 24;
      const pt = sampleCubicBezier(p0, c1, c2, p3, t);
      const ang = (i * 2.39996) % (Math.PI * 2);
      const spd = 18 + (i % 5) * 14;
      this.petals.push({
        x: pt.x,
        y: pt.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 8,
        angle: ang,
        vAngle: (i % 2 === 0 ? 1 : -1) * 2.2,
        size: 3.5 + (i % 4) * 1.3,
        color: colors[i % colors.length],
        alpha: 0.95,
        life: 0.9 + (i % 4) * 0.25,
        maxLife: 1.5,
        kind: i % 3 === 0 ? 'leaf' : i % 3 === 1 ? 'petal' : 'spark',
      });
    }
  }

  sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.update(dt);
      remaining -= dt;
    }
    this.renderFrame();
  }

  private update(dt: number): void {
    this.time += dt;

    if (this.shakeAmount > 0) {
      this.shakeAmount = Math.max(0, this.shakeAmount - dt * 2.6);
    }

    for (const ray of this.rays) {
      if (ray.verified && ray.bloomProgress < 1) {
        ray.bloomProgress = Math.min(1, ray.bloomProgress + dt * 1.35);
      }
    }

    for (let i = this.petals.length - 1; i >= 0; i--) {
      const p = this.petals[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.petals.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy = p.vy * 0.96 + 10 * dt;
      p.angle += p.vAngle * dt;
    }

    for (let i = this.smudges.length - 1; i >= 0; i--) {
      this.smudges[i].life -= dt;
      if (this.smudges[i].life <= 0) {
        this.smudges.splice(i, 1);
      }
    }
  }

  private renderFrame(): void {
    this.renderer.render(this.ctx, this.layout, {
      map: this.currentMap,
      time: this.time,
      rays: this.rays,
      petals: this.petals,
      smudges: this.smudges,
      selectedNodeId: this.selectedNodeId,
      hoveredNodeId: this.hoveredNodeId,
      hoveredRayId: this.hoveredRayId,
      dragPoint: this.dragPoint,
      dragSourceId: this.dragSourceId,
      shakeAmount: this.shakeAmount,
    });
  }

  private loop = (nowMs: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    if (!this.paused) {
      this.update(dt);
    }
    this.renderFrame();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private hitTestNode(x: number, y: number): MapNodeDef | null {
    let best: MapNodeDef | null = null;
    let bestDist = this.layout.hitRadius;
    for (const node of this.currentMap.nodes) {
      const pos = getNodePosition(node, this.layout);
      const d = Math.hypot(x - pos.x, y - pos.y);
      if (d <= bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  }

  private hitTestUnverifiedRay(x: number, y: number): LinkRay | null {
    let best: LinkRay | null = null;
    let bestDist = 18;
    for (const ray of this.rays) {
      if (ray.verified) continue;
      const sNode = this.currentMap.nodes.find((n) => n.id === ray.surfaceId);
      const aNode = this.currentMap.nodes.find((n) => n.id === ray.allegoryId);
      if (!sNode || !aNode) continue;
      const p0 = getNodePosition(sNode, this.layout);
      const p3 = getNodePosition(aNode, this.layout);
      const d = distanceToRay(x, y, p0, p3, this.layout.dividerY);
      if (d <= bestDist) {
        bestDist = d;
        best = ray;
      }
    }
    return best;
  }

  private getCanvasPoint(e: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  private isNodeVerified(nodeId: string): boolean {
    return this.rays.some(
      (r) => r.verified && (r.surfaceId === nodeId || r.allegoryId === nodeId)
    );
  }

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.screen !== 'playing' || this.codexOpen || this.mapCompleteOpen) return;
    if (e.pointerType === 'touch') this.isTouchDevice = true;

    this.sound.unlockAndStartBgm();
    const pt = this.getCanvasPoint(e);
    this.pointerDownPos = pt;
    this.didDragMove = false;

    const hitNode = this.hitTestNode(pt.x, pt.y);
    if (hitNode) {
      if (!this.isNodeVerified(hitNode.id)) {
        this.dragSourceId = hitNode.id;
        this.dragPoint = pt;
      }
      this.hoveredNodeId = hitNode.id;
      this.notifyUi();
      return;
    }

    // Clicking an unverified ray removes it
    const hitRay = this.hitTestUnverifiedRay(pt.x, pt.y);
    if (hitRay) {
      this.rays = this.rays.filter((r) => r.id !== hitRay.id);
      this.hoveredRayId = null;
      this.sound.playPage();
      this.notifyUi();
      return;
    }

    if (this.selectedNodeId) {
      this.selectedNodeId = null;
      this.notifyUi();
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.screen !== 'playing' || this.codexOpen || this.mapCompleteOpen) return;
    const pt = this.getCanvasPoint(e);

    if (this.dragSourceId && this.pointerDownPos) {
      if (Math.hypot(pt.x - this.pointerDownPos.x, pt.y - this.pointerDownPos.y) > 8) {
        this.didDragMove = true;
      }
      this.dragPoint = pt;
    } else if (this.selectedNodeId && e.pointerType === 'mouse') {
      this.dragPoint = pt;
    } else {
      this.dragPoint = null;
    }

    const hitNode = this.hitTestNode(pt.x, pt.y);
    const prevHoverNode = this.hoveredNodeId;
    this.hoveredNodeId = hitNode?.id ?? null;

    const hitRay = hitNode ? null : this.hitTestUnverifiedRay(pt.x, pt.y);
    this.hoveredRayId = hitRay?.id ?? null;

    this.canvas.style.cursor =
      hitNode || hitRay ? 'pointer' : this.dragSourceId ? 'crosshair' : 'default';

    if (prevHoverNode !== this.hoveredNodeId) {
      this.notifyUi();
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (this.screen !== 'playing' || this.codexOpen || this.mapCompleteOpen) return;
    const pt = this.getCanvasPoint(e);
    const hitNode = this.hitTestNode(pt.x, pt.y);

    if (this.dragSourceId && this.didDragMove) {
      if (hitNode && hitNode.id !== this.dragSourceId) {
        this.linkNodes(this.dragSourceId, hitNode.id);
      }
      this.dragSourceId = null;
      this.dragPoint = null;
      this.selectedNodeId = null;
      this.pointerDownPos = null;
      this.notifyUi();
      return;
    }

    // Click / tap behavior
    this.dragSourceId = null;
    this.pointerDownPos = null;

    if (!hitNode) {
      this.dragPoint = null;
      return;
    }

    if (this.isNodeVerified(hitNode.id)) {
      this.sound.playSelect();
      this.selectedNodeId = hitNode.id;
      this.dragPoint = null;
      this.notifyUi();
      return;
    }

    if (!this.selectedNodeId) {
      this.selectedNodeId = hitNode.id;
      this.sound.playSelect();
      this.notifyUi();
      return;
    }

    if (this.selectedNodeId === hitNode.id) {
      this.selectedNodeId = null;
      this.dragPoint = null;
      this.notifyUi();
      return;
    }

    const prevNode = this.currentMap.nodes.find((n) => n.id === this.selectedNodeId);
    if (prevNode && prevNode.plane !== hitNode.plane && !this.isNodeVerified(prevNode.id)) {
      this.linkNodes(prevNode.id, hitNode.id);
      this.selectedNodeId = null;
      this.dragPoint = null;
    } else {
      // Switch selection to newly clicked node on same plane
      this.selectedNodeId = hitNode.id;
      this.sound.playSelect();
    }
    this.notifyUi();
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') {
      if (this.codexOpen) {
        this.closeCodex();
      } else if (this.mapCompleteOpen) {
        this.closeMapComplete();
      } else if (this.selectedNodeId) {
        this.selectedNodeId = null;
        this.dragPoint = null;
        this.notifyUi();
      }
      return;
    }

    if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.startGame();
      return;
    }

    if (this.screen !== 'playing') return;

    if ((e.key === 'Enter' || e.key === ' ') && !this.codexOpen && !this.mapCompleteOpen) {
      e.preventDefault();
      this.verifyLinks();
    } else if (e.key.toLowerCase() === 'c') {
      if (this.codexOpen) this.closeCodex();
      else this.openCodex();
    } else if (e.key.toLowerCase() === 'm') {
      this.toggleMute();
    } else if (e.key === '1' || e.key === '2' || e.key === '3') {
      const idx = Number(e.key) - 1;
      if (idx < this.save.unlockedMapCount) {
        this.selectMap(idx);
      }
    }
  };

  resize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.layout = computeLayout(w, h);
  };

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('resize', this.resize);
  }

  private notifyUi(): void {
    this.onUiChange?.();
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds: number) {
        self.sim(seconds);
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startGame() {
        self.startGame();
      },
      selectMap(index: number) {
        self.selectMap(index);
      },
      verifyLinks() {
        self.verifyLinks();
      },
      linkNodes(surfaceId: string, allegoryId: string) {
        return self.linkNodes(surfaceId, allegoryId);
      },
      openCodex(mapIndex?: number) {
        self.openCodex(mapIndex);
      },
      closeCodex() {
        self.closeCodex();
      },
    };
    window.game = handle;
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.unsubscribeAutoSave?.();
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('resize', this.resize);
  }
}
