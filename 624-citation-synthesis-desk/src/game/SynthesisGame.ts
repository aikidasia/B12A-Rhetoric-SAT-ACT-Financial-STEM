import { DeskAudio } from '../audio';
import {
  createInitialPillars,
  evaluateRelationship,
  INITIAL_CARD_POSITIONS,
  RELATION_META,
  SOURCES,
} from '../data/sources';
import { DeskRenderer } from '../desk/DeskRenderer';
import {
  ArgumentPillar,
  CardState,
  CredibilityTier,
  EvidenceCluster,
  GameStateSnapshot,
  Methodology,
  Particle,
  RelationType,
  SourceData,
  ThreadLink,
} from '../types';

export interface PendingLinkRequest {
  fromId: string;
  toId: string;
  existingThreadId?: string;
  screenX: number;
  screenY: number;
}

export interface GameUICallbacks {
  onStateChange: () => void;
  onToast: (message: string, tone: 'neutral' | 'good' | 'hint' | 'celebrate') => void;
  onPendingLink: (req: PendingLinkRequest | null) => void;
  onPillarUnlocked: (pillar: ArgumentPillar) => void;
  onAllComplete: () => void;
}

const SOURCE_MAP = new Map<string, SourceData>(SOURCES.map((s) => [s.id, s]));

export class SynthesisGame {
  public renderer: DeskRenderer;
  public audio: DeskAudio;
  private callbacks: GameUICallbacks;

  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public cards: CardState[] = [];
  public threads: ThreadLink[] = [];
  public clusters: EvidenceCluster[] = [];
  public pillars: ArgumentPillar[] = createInitialPillars();
  public particles: Particle[] = [];

  public selectedCardId: string | null = null;
  public hoveredCardId: string | null = null;
  public draggingCardId: string | null = null;
  public linkMode = false;
  public linkSourceId: string | null = null;
  public linkDragPointer: { x: number; y: number } | null = null;

  public inspectorOpen = true;
  public inspectorWidth = 340;
  public topHudHeight = 56;

  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private dragStartX = 0;
  private dragStartY = 0;
  private didDragMove = false;
  private pointerDownMode: 'none' | 'card' | 'pin' = 'none';

  public time = 0;
  public paused = false;
  public completed = false;
  private completedNotified = false;

  constructor(
    canvas: HTMLCanvasElement,
    audio: DeskAudio,
    callbacks: GameUICallbacks
  ) {
    this.renderer = new DeskRenderer(canvas);
    this.audio = audio;
    this.callbacks = callbacks;
    this.initCards();
    this.bindPointerEvents(canvas);
  }

  private initCards(): void {
    this.cards = SOURCES.map((src) => {
      const pos = INITIAL_CARD_POSITIONS[src.id] ?? { nx: 0.5, ny: 0.5 };
      return {
        id: src.id,
        nx: pos.nx,
        ny: pos.ny,
        x: 0,
        y: 0,
        w: 200,
        h: 118,
        lift: 0,
        targetNx: null,
        targetNy: null,
        taggedMethodology: null,
        taggedCredibility: null,
        methodologyCorrect: false,
        credibilityCorrect: false,
        feedbackText: 'Read the abstract and limitations, then tag its methodology and credibility tier.',
        feedbackTone: 'neutral',
        clusterId: null,
      };
    });
    this.threads = [];
    this.clusters = [];
    this.pillars = createInitialPillars();
    this.particles = [];
    this.selectedCardId = null;
    this.linkMode = false;
    this.linkSourceId = null;
    this.linkDragPointer = null;
    this.completed = false;
    this.completedNotified = false;
    this.layoutCards();
  }

  startGame(): void {
    this.screen = 'playing';
    this.audio.unlockAndStartBgm();
    this.audio.play('tag', { volume: 0.5 });
    // Pre-select S1 on desktop so inspector is immediately informative; keep collapsed on narrow mobile
    const { width } = this.renderer.getViewportSize();
    if (width >= 960) {
      this.selectedCardId = 's1';
      this.inspectorOpen = true;
    } else {
      this.selectedCardId = null;
      this.inspectorOpen = false;
    }
    this.layoutCards();
    this.callbacks.onStateChange();
  }

  resetDesk(): void {
    this.initCards();
    if (this.screen === 'playing') {
      const { width } = this.renderer.getViewportSize();
      if (width >= 960) {
        this.selectedCardId = 's1';
        this.inspectorOpen = true;
      }
    }
    this.callbacks.onPendingLink(null);
    this.callbacks.onToast('Seminar desk reset. All 6 sources are ready to evaluate.', 'neutral');
    this.callbacks.onStateChange();
  }

  resize(width: number, height: number, inspectorWidth: number, topHudHeight: number): void {
    this.inspectorWidth = inspectorWidth;
    this.topHudHeight = topHudHeight;
    this.renderer.resize(width, height);
    this.layoutCards();
  }

  setInspectorOpen(open: boolean): void {
    this.inspectorOpen = open;
    this.layoutCards();
    this.callbacks.onStateChange();
  }

  toggleLinkMode(force?: boolean): void {
    this.linkMode = force !== undefined ? force : !this.linkMode;
    this.linkSourceId = null;
    this.linkDragPointer = null;
    this.callbacks.onPendingLink(null);
    if (this.linkMode) {
      this.callbacks.onToast(
        'Link Mode active: tap a source card, then tap a second card to weave a thread.',
        'neutral'
      );
    }
    this.callbacks.onStateChange();
  }

  startLinkFromCard(cardId: string): void {
    this.linkMode = true;
    this.linkSourceId = cardId;
    this.linkDragPointer = null;
    const src = SOURCE_MAP.get(cardId);
    this.callbacks.onToast(
      `Now tap any other source card to link with ${src?.code ?? 'this source'}.`,
      'neutral'
    );
    this.callbacks.onStateChange();
  }

  selectCard(id: string | null): void {
    this.selectedCardId = id;
    if (id !== null) {
      this.inspectorOpen = true;
      this.layoutCards();
    }
    this.callbacks.onStateChange();
  }

  layoutCards(): void {
    const bounds = this.renderer.getWorkspaceBounds(
      this.inspectorOpen,
      this.inspectorWidth,
      this.topHudHeight
    );
    const dims = this.renderer.computeCardDimensions(bounds);
    const isShort = bounds.h < 350;
    const padX = dims.w / 2 + 12;
    const padY = dims.h / 2 + (isShort ? 8 : 18);
    const usableW = Math.max(10, bounds.w - padX * 2);
    const usableH = Math.max(10, bounds.h - padY * 2);

    for (const card of this.cards) {
      card.w = dims.w;
      card.h = dims.h;
      card.nx = Math.max(0, Math.min(1, card.nx));
      card.ny = Math.max(0, Math.min(1, card.ny));
      const mappedNy = isShort
        ? Math.max(0, Math.min(1, (card.ny - 0.16) / 0.64))
        : card.ny;
      card.x = bounds.x + padX + card.nx * usableW;
      card.y = bounds.y + padY + mappedNy * usableH;
    }
  }

  tagCard(
    id: string,
    methodology?: Methodology,
    credibility?: CredibilityTier
  ): void {
    const card = this.cards.find((c) => c.id === id);
    const src = SOURCE_MAP.get(id);
    if (!card || !src) return;

    if (methodology !== undefined) {
      card.taggedMethodology = methodology;
      card.methodologyCorrect = methodology === src.expectedMethodology;
    }
    if (credibility !== undefined) {
      card.taggedCredibility = credibility;
      card.credibilityCorrect = credibility === src.expectedCredibility;
    }

    // Constructive, non-punitive feedback
    if (card.methodologyCorrect && card.credibilityCorrect) {
      card.feedbackText = `Verified! ${src.code} is accurately tagged as a ${src.expectedMethodology} (${src.expectedCredibility}).`;
      card.feedbackTone = 'good';
      this.audio.play('connect', { volume: 0.55 });
      this.spawnBurst(card.x, card.y, '#1b7f67', 10);
    } else if (
      card.taggedMethodology !== null &&
      !card.methodologyCorrect &&
      methodology !== undefined
    ) {
      card.feedbackText = `Re-check methodology: ${src.methodologyHint}`;
      card.feedbackTone = 'hint';
      this.audio.play('nudge', { volume: 0.5 });
    } else if (
      card.taggedCredibility !== null &&
      !card.credibilityCorrect &&
      credibility !== undefined
    ) {
      card.feedbackText = `Re-check credibility tier: ${src.credibilityHint}`;
      card.feedbackTone = 'hint';
      this.audio.play('nudge', { volume: 0.5 });
    } else {
      card.feedbackText = card.methodologyCorrect
        ? 'Methodology looks spot-on! Now evaluate its Credibility Tier.'
        : 'Credibility tier looks spot-on! Now tag its Methodology.';
      card.feedbackTone = 'good';
      this.audio.play('tag', { volume: 0.55 });
    }

    this.evaluateSynthesisProgress();
    this.callbacks.onStateChange();
  }

  connectCards(fromId: string, toId: string, type: RelationType): void {
    if (fromId === toId) return;
    const pairKey = [fromId, toId].sort().join('-');
    const evaluation = evaluateRelationship(fromId, toId, type);

    const existing = this.threads.find(
      (t) => [t.fromId, t.toId].sort().join('-') === pairKey
    );
    if (existing) {
      existing.type = type;
      existing.valid = evaluation.valid;
      existing.feedback = evaluation.feedback;
    } else {
      this.threads.push({
        id: `th-${pairKey}`,
        fromId,
        toId,
        type,
        valid: evaluation.valid,
        feedback: evaluation.feedback,
        createdAt: this.time,
      });
    }

    const cardA = this.cards.find((c) => c.id === fromId);
    const cardB = this.cards.find((c) => c.id === toId);
    if (evaluation.valid) {
      this.audio.play('connect', { volume: 0.65 });
      if (cardA && cardB) {
        this.spawnBurst(
          (cardA.x + cardB.x) / 2,
          (cardA.y + cardB.y) / 2,
          RELATION_META[type].color,
          12
        );
      }
      this.callbacks.onToast(evaluation.feedback, 'good');
    } else {
      this.audio.play('nudge', { volume: 0.55 });
      this.callbacks.onToast(evaluation.feedback, 'hint');
    }

    this.linkSourceId = null;
    this.linkDragPointer = null;
    this.callbacks.onPendingLink(null);
    this.evaluateSynthesisProgress();
    this.callbacks.onStateChange();
  }

  removeThread(threadId: string): void {
    this.threads = this.threads.filter((t) => t.id !== threadId);
    this.audio.play('drop', { volume: 0.45 });
    this.callbacks.onPendingLink(null);
    this.evaluateSynthesisProgress();
    this.callbacks.onStateChange();
  }

  checkSynthesisFeedback(): void {
    const untagged = this.cards.filter(
      (c) => !c.methodologyCorrect || !c.credibilityCorrect
    );
    const invalidThreads = this.threads.filter((t) => !t.valid);

    if (this.completed) {
      this.callbacks.onToast(
        'Your literature-review matrix is complete! Open Essay Pillars to view your full nuanced thesis.',
        'celebrate'
      );
      return;
    }

    if (invalidThreads.length > 0) {
      const t = invalidThreads[0];
      const sA = SOURCE_MAP.get(t.fromId)?.code ?? t.fromId;
      const sB = SOURCE_MAP.get(t.toId)?.code ?? t.toId;
      this.callbacks.onToast(
        `Check thread ${sA} ↔ ${sB}: ${t.feedback}`,
        'hint'
      );
      this.audio.play('nudge', { volume: 0.5 });
      return;
    }

    if (untagged.length > 0) {
      const next = untagged[0];
      const src = SOURCE_MAP.get(next.id)!;
      this.selectCard(next.id);
      this.callbacks.onToast(
        `${untagged.length} source${untagged.length > 1 ? 's' : ''} still need tagging. Inspect ${src.code} (${src.shortAuthor}) in the panel.`,
        'neutral'
      );
      this.audio.play('tag', { volume: 0.5 });
      return;
    }

    // All 6 tagged — guide toward remaining pillar
    const nextLocked = this.pillars.find((p) => !p.unlocked);
    if (nextLocked) {
      this.callbacks.onToast(
        `Next step for Pillar ${nextLocked.number}: ${nextLocked.requirementText}`,
        'neutral'
      );
      this.audio.play('tag', { volume: 0.5 });
    }
  }

  private evaluateSynthesisProgress(): void {
    const isTagged = (id: string) => {
      const c = this.cards.find((card) => card.id === id);
      return Boolean(c && c.methodologyCorrect && c.credibilityCorrect);
    };

    const hasValidLink = (a: string, b: string, type: RelationType) =>
      this.threads.some(
        (t) =>
          t.valid &&
          t.type === type &&
          ((t.fromId === a && t.toId === b) || (t.fromId === b && t.toId === a))
      );

    // Check Cluster 1: S1, S2, S3 all tagged + connected by valid corroborates threads
    const s12 = hasValidLink('s1', 's2', 'corroborates');
    const s23 = hasValidLink('s2', 's3', 'corroborates');
    const s13 = hasValidLink('s1', 's3', 'corroborates');
    const coolingConnectedCount = [s12, s23, s13].filter(Boolean).length;
    const coolingClusterReady =
      isTagged('s1') && isTagged('s2') && isTagged('s3') && coolingConnectedCount >= 2;

    // Optional Cluster 2: S4 & S6 tagged + corroborated
    const equityClusterReady =
      isTagged('s4') && isTagged('s6') && hasValidLink('s4', 's6', 'corroborates');

    const prevClusterIds = new Set(this.clusters.map((c) => c.id));
    const nextClusters: EvidenceCluster[] = [];

    for (const card of this.cards) {
      card.clusterId = null;
    }

    if (coolingClusterReady) {
      const existing = this.clusters.find((c) => c.id === 'cluster-cooling');
      nextClusters.push({
        id: 'cluster-cooling',
        label: 'Thermal Cooling Consensus',
        sourceIds: ['s1', 's2', 's3'],
        color: '#1b7f67',
        solidifiedAt: existing ? existing.solidifiedAt : this.time,
      });
      for (const id of ['s1', 's2', 's3']) {
        const c = this.cards.find((card) => card.id === id);
        if (c) c.clusterId = 'cluster-cooling';
      }
      if (!prevClusterIds.has('cluster-cooling')) {
        this.onClusterSolidified('Thermal Cooling Consensus', ['s1', 's2', 's3'], '#1b7f67');
        // Gently tidy S1, S2, S3 into a cohesive top cluster if scattered
        this.nudgeClusterFormation([
          { id: 's1', nx: 0.06, ny: 0.22 },
          { id: 's2', nx: 0.50, ny: 0.18 },
          { id: 's3', nx: 0.94, ny: 0.22 },
        ]);
      }
    }

    if (equityClusterReady) {
      const existing = this.clusters.find((c) => c.id === 'cluster-equity');
      nextClusters.push({
        id: 'cluster-equity',
        label: 'Equity & Climate Trade-Offs',
        sourceIds: ['s4', 's6'],
        color: '#b86f14',
        solidifiedAt: existing ? existing.solidifiedAt : this.time,
      });
      for (const id of ['s4', 's6']) {
        const c = this.cards.find((card) => card.id === id);
        if (c) c.clusterId = 'cluster-equity';
      }
      if (!prevClusterIds.has('cluster-equity')) {
        this.onClusterSolidified('Equity & Climate Trade-Offs', ['s4', 's6'], '#b86f14');
      }
    }

    this.clusters = nextClusters;

    // Check 3 Core Argument Pillars
    const hasComplicatesToCooling = ['s4', 's6'].some((nuanceId) =>
      ['s1', 's2', 's3'].some((coolId) => hasValidLink(nuanceId, coolId, 'complicates'))
    );
    const hasContradictsToCooling = ['s1', 's2', 's3'].some((coolId) =>
      hasValidLink('s5', coolId, 'contradicts')
    );

    const unlockStates = [
      coolingClusterReady,
      isTagged('s4') && isTagged('s6') && hasComplicatesToCooling,
      isTagged('s5') && hasContradictsToCooling,
    ];

    this.pillars.forEach((pillar, idx) => {
      const wasUnlocked = pillar.unlocked;
      pillar.unlocked = unlockStates[idx];
      if (!wasUnlocked && pillar.unlocked) {
        this.audio.play('pillar', { volume: 0.72 });
        this.callbacks.onPillarUnlocked(pillar);
        const { width, height } = this.renderer.getViewportSize();
        this.spawnBurst(width * 0.4, height * 0.45, '#d49424', 22);
      }
    });

    this.completed = this.pillars.every((p) => p.unlocked);
    if (this.completed && !this.completedNotified) {
      this.completedNotified = true;
      this.callbacks.onAllComplete();
    }
  }

  private onClusterSolidified(label: string, ids: string[], color: string): void {
    this.audio.play('cluster', { volume: 0.7 });
    for (const id of ids) {
      const card = this.cards.find((c) => c.id === id);
      if (card) {
        this.spawnBurst(card.x, card.y, color, 14);
      }
    }
    this.callbacks.onToast(
      `Evidence Cluster solidified: "${label}"! Corroborating sources merged.`,
      'celebrate'
    );
  }

  private nudgeClusterFormation(targets: Array<{ id: string; nx: number; ny: number }>): void {
    for (const t of targets) {
      const c = this.cards.find((card) => card.id === t.id);
      if (c && c.id !== this.draggingCardId) {
        c.targetNx = t.nx;
        c.targetNy = t.ny;
      }
    }
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 45 + Math.random() * 95;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 15,
        life: 0.65 + Math.random() * 0.45,
        maxLife: 1.1,
        size: 2.5 + Math.random() * 3,
        color,
      });
    }
  }

  private bindPointerEvents(canvas: HTMLCanvasElement): void {
    const getPos = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    canvas.addEventListener('pointerdown', (e) => {
      if (this.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();
      const pos = getPos(e);

      // 1. Check thread midpoint pill clicks first
      const hitThread = this.hitTestThreadMidpoint(pos.x, pos.y);
      if (hitThread) {
        const thread = this.threads.find((t) => t.id === hitThread.threadId);
        if (thread) {
          this.audio.play('tag', { volume: 0.5 });
          this.callbacks.onPendingLink({
            fromId: thread.fromId,
            toId: thread.toId,
            existingThreadId: thread.id,
            screenX: hitThread.x,
            screenY: hitThread.y,
          });
          return;
        }
      }

      // 2. Check Link Pin ports on cards
      const pinCard = this.hitTestPin(pos.x, pos.y);
      if (pinCard) {
        canvas.setPointerCapture(e.pointerId);
        this.pointerDownMode = 'pin';
        this.linkSourceId = pinCard.id;
        this.linkDragPointer = { x: pos.x, y: pos.y };
        this.audio.play('pickup', { volume: 0.5 });
        this.callbacks.onPendingLink(null);
        this.callbacks.onStateChange();
        return;
      }

      // 3. Check Citation Cards
      const card = this.hitTestCard(pos.x, pos.y);
      if (card) {
        if (this.linkMode) {
          if (!this.linkSourceId) {
            this.linkSourceId = card.id;
            this.audio.play('pickup', { volume: 0.5 });
            const src = SOURCE_MAP.get(card.id);
            this.callbacks.onToast(
              `Selected ${src?.code ?? 'source'}. Now tap another card to connect.`,
              'neutral'
            );
            this.callbacks.onStateChange();
          } else if (this.linkSourceId === card.id) {
            this.linkSourceId = null;
            this.callbacks.onStateChange();
          } else {
            const fromCard = this.cards.find((c) => c.id === this.linkSourceId);
            const midX = fromCard ? (fromCard.x + card.x) / 2 : pos.x;
            const midY = fromCard ? (fromCard.y + card.y) / 2 : pos.y;
            this.audio.play('tag', { volume: 0.55 });
            this.callbacks.onPendingLink({
              fromId: this.linkSourceId,
              toId: card.id,
              screenX: midX,
              screenY: midY,
            });
          }
          return;
        }

        // Standard drag / select
        canvas.setPointerCapture(e.pointerId);
        this.pointerDownMode = 'card';
        this.draggingCardId = card.id;
        card.targetNx = null;
        card.targetNy = null;
        this.dragOffsetX = pos.x - card.x;
        this.dragOffsetY = pos.y - card.y;
        this.dragStartX = pos.x;
        this.dragStartY = pos.y;
        this.didDragMove = false;
        this.audio.play('pickup', { volume: 0.5 });
        this.callbacks.onPendingLink(null);
        return;
      }

      // Clicked blank desk: dismiss link picker or cancel active link source
      this.callbacks.onPendingLink(null);
      if (this.linkSourceId) {
        this.linkSourceId = null;
        this.callbacks.onStateChange();
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (this.screen !== 'playing') return;
      const pos = getPos(e);
      const hovered = this.hitTestCard(pos.x, pos.y);
      this.hoveredCardId = hovered ? hovered.id : null;

      if (this.pointerDownMode === 'pin' && this.linkSourceId) {
        this.linkDragPointer = { x: pos.x, y: pos.y };
        return;
      }

      if (this.pointerDownMode === 'card' && this.draggingCardId) {
        const card = this.cards.find((c) => c.id === this.draggingCardId);
        if (!card) return;
        const dist = Math.hypot(pos.x - this.dragStartX, pos.y - this.dragStartY);
        if (dist > 6) {
          this.didDragMove = true;
        }
        const bounds = this.renderer.getWorkspaceBounds(
          this.inspectorOpen,
          this.inspectorWidth,
          this.topHudHeight
        );
        const padX = card.w / 2 + 12;
        const padY = card.h / 2 + 18;
        const usableW = Math.max(10, bounds.w - padX * 2);
        const usableH = Math.max(10, bounds.h - padY * 2);

        const nextX = Math.max(
          bounds.x + padX,
          Math.min(bounds.x + bounds.w - padX, pos.x - this.dragOffsetX)
        );
        const nextY = Math.max(
          bounds.y + padY,
          Math.min(bounds.y + bounds.h - padY, pos.y - this.dragOffsetY)
        );
        card.x = nextX;
        card.y = nextY;
        card.nx = (nextX - (bounds.x + padX)) / usableW;
        card.ny = (nextY - (bounds.y + padY)) / usableH;
      }

      // Update cursor style
      if (this.pointerDownMode === 'card') {
        canvas.style.cursor = 'grabbing';
      } else if (this.pointerDownMode === 'pin' || this.linkMode) {
        canvas.style.cursor = 'crosshair';
      } else if (
        this.hitTestPin(pos.x, pos.y) ||
        this.hitTestThreadMidpoint(pos.x, pos.y)
      ) {
        canvas.style.cursor = 'pointer';
      } else if (hovered) {
        canvas.style.cursor = 'grab';
      } else {
        canvas.style.cursor = 'default';
      }
    });

    const endPointer = (e: PointerEvent) => {
      if (this.screen !== 'playing') return;
      const pos = getPos(e);

      if (this.pointerDownMode === 'pin' && this.linkSourceId) {
        const target = this.hitTestCard(pos.x, pos.y);
        if (target && target.id !== this.linkSourceId) {
          const fromCard = this.cards.find((c) => c.id === this.linkSourceId);
          const midX = fromCard ? (fromCard.x + target.x) / 2 : pos.x;
          const midY = fromCard ? (fromCard.y + target.y) / 2 : pos.y;
          this.audio.play('tag', { volume: 0.55 });
          this.callbacks.onPendingLink({
            fromId: this.linkSourceId,
            toId: target.id,
            screenX: midX,
            screenY: midY,
          });
        } else {
          this.linkSourceId = null;
        }
        this.linkDragPointer = null;
        this.pointerDownMode = 'none';
        this.callbacks.onStateChange();
        return;
      }

      if (this.pointerDownMode === 'card' && this.draggingCardId) {
        const cardId = this.draggingCardId;
        this.draggingCardId = null;
        this.pointerDownMode = 'none';
        if (!this.didDragMove) {
          this.selectCard(cardId);
          this.audio.play('tag', { volume: 0.5 });
        } else {
          this.selectedCardId = cardId;
          this.audio.play('drop', { volume: 0.55 });
          this.callbacks.onStateChange();
        }
      }
    };

    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
  }

  private hitTestCard(x: number, y: number): CardState | null {
    // Test in reverse draw order (selected/dragging on top)
    const ordered = [...this.cards].sort((a, b) => {
      if (a.id === this.selectedCardId) return 1;
      if (b.id === this.selectedCardId) return -1;
      return 0;
    });
    for (let i = ordered.length - 1; i >= 0; i--) {
      const c = ordered[i];
      if (
        x >= c.x - c.w / 2 &&
        x <= c.x + c.w / 2 &&
        y >= c.y - c.h / 2 &&
        y <= c.y + c.h / 2
      ) {
        return c;
      }
    }
    return null;
  }

  private hitTestPin(x: number, y: number): CardState | null {
    for (let i = this.cards.length - 1; i >= 0; i--) {
      const c = this.cards[i];
      const pin = this.renderer.getPinPosition(c);
      if (Math.hypot(x - pin.x, y - pin.y) <= pin.r + 7) {
        return c;
      }
    }
    return null;
  }

  private hitTestThreadMidpoint(x: number, y: number) {
    for (const hit of this.renderer.threadMidpoints) {
      if (
        x >= hit.x - hit.w / 2 &&
        x <= hit.x + hit.w / 2 &&
        y >= hit.y - hit.h / 2 &&
        y <= hit.y + hit.h / 2
      ) {
        return hit;
      }
    }
    return null;
  }

  step(dt: number): void {
    const clampedDt = Math.min(0.05, Math.max(0, dt));
    this.time += clampedDt;

    // Smooth card lift & optional cluster formation nudge
    let needsLayout = false;
    for (const card of this.cards) {
      const targetLift =
        card.id === this.draggingCardId
          ? 1
          : card.id === this.hoveredCardId
          ? 0.25
          : 0;
      card.lift += (targetLift - card.lift) * Math.min(1, clampedDt * 14);

      if (card.targetNx !== null && card.targetNy !== null) {
        const dx = card.targetNx - card.nx;
        const dy = card.targetNy - card.ny;
        if (Math.hypot(dx, dy) < 0.004) {
          card.nx = card.targetNx;
          card.ny = card.targetNy;
          card.targetNx = null;
          card.targetNy = null;
        } else {
          const factor = Math.min(1, clampedDt * 5.5);
          card.nx += dx * factor;
          card.ny += dy * factor;
        }
        needsLayout = true;
      }
    }
    if (needsLayout) {
      this.layoutCards();
    }

    // Update celebration particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= clampedDt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      } else {
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vy += 85 * clampedDt;
      }
    }
  }

  render(): void {
    this.renderer.render({
      cards: this.cards,
      threads: this.threads,
      clusters: this.clusters,
      particles: this.particles,
      selectedCardId: this.selectedCardId,
      hoveredCardId: this.hoveredCardId,
      draggingCardId: this.draggingCardId,
      linkMode: this.linkMode,
      linkSourceId: this.linkSourceId,
      linkDragPointer: this.linkDragPointer,
      inspectorOpen: this.inspectorOpen,
      inspectorWidth: this.inspectorWidth,
      topHudHeight: this.topHudHeight,
      time: this.time,
      isTitle: this.screen === 'title',
    });
  }

  getStateSnapshot(): GameStateSnapshot {
    const taggedCount = this.cards.filter(
      (c) => c.methodologyCorrect && c.credibilityCorrect
    ).length;
    const validThreadsCount = this.threads.filter((t) => t.valid).length;
    const pillarsUnlocked = this.pillars.filter((p) => p.unlocked).length;
    const score = taggedCount * 100 + validThreadsCount * 75 + pillarsUnlocked * 250;
    const selected = this.cards.find((c) => c.id === this.selectedCardId);

    return {
      screen: this.screen,
      score,
      lives: 3,
      taggedCount,
      totalSources: this.cards.length,
      validThreadsCount,
      clustersCount: this.clusters.length,
      pillarsUnlocked,
      totalPillars: this.pillars.length,
      completed: this.completed,
      selectedCardId: this.selectedCardId,
      linkMode: this.linkMode,
      player: {
        x: selected ? Math.round(selected.x) : 0,
        y: selected ? Math.round(selected.y) : 0,
        selectedCardId: this.selectedCardId,
      },
    };
  }
}
