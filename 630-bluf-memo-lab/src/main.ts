import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { MEMO_SCENARIOS, SPRINT_DURATION_SECONDS } from './data/memos';
import { DeskBackdrop } from './canvasBg';
import { SoundController } from './sound';
import type {
  DraftTile,
  MemoRunResult,
  MemoScenario,
  ScreenState,
  SlotCategory,
} from './types';

interface SlotConfig {
  slotId: string;
  category: SlotCategory;
  tag: string;
  placeholder: string;
  groupLabel?: string;
}

const BASE_SLOTS: SlotConfig[] = [
  {
    slotId: 'slot-bluf',
    category: 'bluf',
    tag: 'BLUF',
    placeholder: 'Drop or click the buried Core Ask here...',
    groupLabel: '1. Opening — Bottom Line Up Front',
  },
  {
    slotId: 'slot-metric-0',
    category: 'metric',
    tag: 'METRIC 1',
    placeholder: 'Parallel bullet: key cost, risk, or timeline figure...',
    groupLabel: '2. Supporting Metrics (Parallel Bullets)',
  },
  {
    slotId: 'slot-metric-1',
    category: 'metric',
    tag: 'METRIC 2',
    placeholder: 'Parallel bullet: supporting operational metric...',
  },
  {
    slotId: 'slot-metric-2',
    category: 'metric',
    tag: 'METRIC 3',
    placeholder: 'Parallel bullet: impact or mitigation metric...',
  },
  {
    slotId: 'slot-action',
    category: 'action',
    tag: 'ACTION',
    placeholder: 'Drop or click the calm Recommended Action...',
    groupLabel: '3. Recommended Action',
  },
];

const EXEC_SLOT: SlotConfig = {
  slotId: 'slot-exec',
  category: 'exec',
  tag: 'EXEC ADD',
  placeholder: 'Drop or click the Urgent Executive Update here!',
  groupLabel: '4. Executive Priority Addendum (Urgent)',
};

class BlufMemoGame {
  private backdrop: DeskBackdrop;
  private sound: SoundController;

  // Core state
  private screen: ScreenState = 'title';
  private paused = false;
  private score = 0;
  private bestScore = 0;
  private memoIndex = 0;
  private timeRemaining = SPRINT_DURATION_SECONDS;
  private memoElapsed = 0;
  private memoCompletedFlag = false;

  // Per-memo state
  private placedBySlot = new Map<string, DraftTile>();
  private placedTileIds = new Set<string>();
  private cleanedTrapIds = new Set<string>();
  private execUpdateVisible = false;
  private selectedTileId: string | null = null;
  private runResults: MemoRunResult[] = [];

  // Drag state
  private draggingTile: DraftTile | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private isDraggingActive = false;
  private hoveredSlotId: string | null = null;

  // Toast timer
  private coachTimer: number | null = null;
  private rafId = 0;
  private lastTimestamp = 0;

  // DOM refs
  private hudBar = document.getElementById('hud-bar')!;
  private workspaceEl = document.getElementById('workspace')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private resultsOverlay = document.getElementById('results-overlay')!;
  private draftSubjectEl = document.getElementById('draft-subject')!;
  private draftFromEl = document.getElementById('draft-from')!;
  private draftWordsEl = document.getElementById('draft-words')!;
  private toneCounterEl = document.getElementById('tone-counter')!;
  private draftBodyEl = document.getElementById('draft-body')!;
  private blufTitleEl = document.getElementById('bluf-title')!;
  private blufGridEl = document.getElementById('bluf-grid')!;
  private execAlertBox = document.getElementById('exec-alert-box')!;
  private execAvatarEl = document.getElementById('exec-avatar') as HTMLImageElement;
  private execNameEl = document.getElementById('exec-name')!;
  private execMessageEl = document.getElementById('exec-message')!;
  private execTileTrayEl = document.getElementById('exec-tile-tray')!;
  private coachToastEl = document.getElementById('coach-toast')!;
  private approvedBannerEl = document.getElementById('memo-approved-banner')!;
  private approvedSubEl = document.getElementById('approved-sub')!;
  private nextMemoBtn = document.getElementById('next-memo-btn') as HTMLButtonElement;
  private timerValueEl = document.getElementById('timer-value')!;
  private timerPillEl = document.getElementById('timer-pill')!;
  private scoreValueEl = document.getElementById('score-value')!;
  private muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;
  private muteIconEl = document.getElementById('mute-icon')!;
  private dragGhostEl = document.getElementById('drag-ghost')!;
  private bestScoreBadgeEl = document.getElementById('best-score-badge')!;
  private stepperEl = document.getElementById('memo-stepper')!;

  constructor() {
    const canvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    this.backdrop = new DeskBackdrop(canvas);
    this.sound = new SoundController();
    void this.sound.preload();

    this.bindEvents();
    this.updateMuteIcon();
    void this.hydrateBestScore();
    this.exposeWindowHandle();

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private async hydrateBestScore(): Promise<void> {
    const stored = await loadState<number>('bluf_best_score', 0);
    if (Number.isFinite(stored) && stored > 0) {
      this.bestScore = stored;
      this.bestScoreBadgeEl.textContent = `Best Score: ${this.bestScore}`;
      this.bestScoreBadgeEl.classList.remove('hidden');
    }
  }

  private bindEvents(): void {
    document.getElementById('start-btn')?.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('click');
      this.startRun();
    });

    document.getElementById('play-again-btn')?.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('click');
      this.startRun();
    });

    this.nextMemoBtn.addEventListener('click', () => {
      this.sound.play('click');
      this.advanceToNextMemo();
    });

    this.muteBtn.addEventListener('click', () => {
      this.sound.toggleMute();
      this.updateMuteIcon();
    });

    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerCancel);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.clearSelection();
      }
    });
  }

  private updateMuteIcon(): void {
    const muted = this.sound.isMuted();
    this.muteIconEl.innerHTML = muted
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
  }

  private currentMemo(): MemoScenario {
    return MEMO_SCENARIOS[Math.min(this.memoIndex, MEMO_SCENARIOS.length - 1)];
  }

  private findTileById(tileId: string): DraftTile | undefined {
    const memo = this.currentMemo();
    if (memo.execUpdate.tile.id === tileId) return memo.execUpdate.tile;
    return memo.tiles.find((t) => t.id === tileId);
  }

  public startRun(): void {
    this.screen = 'playing';
    this.paused = false;
    this.score = 0;
    this.memoIndex = 0;
    this.timeRemaining = SPRINT_DURATION_SECONDS;
    this.runResults = [];

    this.titleOverlay.classList.add('hidden');
    this.resultsOverlay.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.workspaceEl.classList.remove('hidden');

    this.loadMemo(0);
    this.updateHud();
    this.syncWindowHandle();
  }

  private loadMemo(index: number): void {
    this.memoIndex = index;
    this.memoElapsed = 0;
    this.memoCompletedFlag = false;
    this.placedBySlot.clear();
    this.placedTileIds.clear();
    this.cleanedTrapIds.clear();
    this.execUpdateVisible = false;
    this.selectedTileId = null;

    this.approvedBannerEl.classList.add('hidden');
    this.execAlertBox.classList.add('hidden');
    this.hideCoachToast();

    const memo = this.currentMemo();
    this.draftSubjectEl.textContent = memo.messySubject;
    this.draftFromEl.textContent = `From: ${memo.from} → ${memo.to}`;
    this.blufTitleEl.textContent = memo.blufTitle;

    this.renderStepper();
    this.renderDraft();
    this.renderBlufGrid();
    this.updateClarityMeters();
    this.updateDraftMeta();
    this.syncWindowHandle();
  }

  private renderStepper(): void {
    const pills = this.stepperEl.querySelectorAll<HTMLElement>('.step-pill');
    pills.forEach((pill, i) => {
      pill.classList.remove('active', 'done');
      if (i < this.memoIndex) {
        pill.classList.add('done');
      } else if (i === this.memoIndex) {
        pill.classList.add('active');
      }
    });
  }

  private renderDraft(): void {
    const memo = this.currentMemo();
    this.draftBodyEl.innerHTML = '';

    for (const para of memo.paragraphs) {
      const pEl = document.createElement('p');
      pEl.className = 'draft-paragraph';

      for (const seg of para) {
        if (seg.type === 'text') {
          pEl.appendChild(document.createTextNode(seg.content));
        } else if (seg.type === 'tile') {
          const tile = this.findTileById(seg.tileId);
          if (!tile) continue;
          const span = document.createElement('span');
          span.className = 'draft-tile';
          if (this.placedTileIds.has(tile.id)) span.classList.add('placed');
          if (this.selectedTileId === tile.id) span.classList.add('selected');
          span.dataset.tileId = tile.id;
          span.textContent = tile.draftText;
          span.addEventListener('pointerdown', (ev) => this.onTilePointerDown(ev, tile));
          pEl.appendChild(span);
        } else if (seg.type === 'tone') {
          const trap = memo.toneTraps.find((t) => t.id === seg.trapId);
          if (!trap) continue;
          const span = document.createElement('span');
          const cleaned = this.cleanedTrapIds.has(trap.id);
          span.className = cleaned ? 'tone-trap cleaned' : 'tone-trap';
          span.dataset.trapId = trap.id;
          span.textContent = cleaned ? trap.cleanText : trap.passiveText;
          if (!cleaned) {
            span.title = 'Click to trim passive-aggressive wording into calm professional prose';
            span.addEventListener('click', (ev) => this.onToneTrapClick(ev, trap.id));
          }
          pEl.appendChild(span);
        }
      }
      this.draftBodyEl.appendChild(pEl);
    }
  }

  private renderBlufGrid(): void {
    const slots = this.execUpdateVisible ? [...BASE_SLOTS, EXEC_SLOT] : [...BASE_SLOTS];
    this.blufGridEl.innerHTML = '';

    for (const cfg of slots) {
      if (cfg.groupLabel) {
        const label = document.createElement('div');
        label.className = 'slot-group-label';
        label.textContent = cfg.groupLabel;
        this.blufGridEl.appendChild(label);
      }

      const slotEl = document.createElement('div');
      slotEl.className = `bluf-slot slot-${cfg.category}`;
      slotEl.dataset.slotId = cfg.slotId;
      slotEl.dataset.category = cfg.category;

      const placed = this.placedBySlot.get(cfg.slotId);
      if (placed) {
        slotEl.classList.add('filled');
      } else if (this.selectedTileId) {
        const sel = this.findTileById(this.selectedTileId);
        if (sel) {
          slotEl.classList.add('drop-ready');
        }
      }

      const tagEl = document.createElement('span');
      tagEl.className = 'slot-tag';
      tagEl.textContent = placed ? '✓ ' + cfg.tag : cfg.tag;

      const textEl = document.createElement('span');
      textEl.className = placed ? 'slot-content' : 'slot-placeholder';
      textEl.textContent = placed ? placed.blufText : cfg.placeholder;

      slotEl.appendChild(tagEl);
      slotEl.appendChild(textEl);

      if (!placed) {
        slotEl.addEventListener('click', () => this.onSlotClick(cfg));
      }

      this.blufGridEl.appendChild(slotEl);
    }
  }

  private triggerExecUpdate(): void {
    if (this.execUpdateVisible || this.memoCompletedFlag) return;
    this.execUpdateVisible = true;
    const memo = this.currentMemo();
    const upd = memo.execUpdate;

    this.execAvatarEl.src = upd.avatarPath;
    this.execNameEl.textContent = `${upd.execRole} — ${upd.execName}`;
    this.execMessageEl.textContent = upd.alertMessage;

    this.renderExecTileTray();
    this.execAlertBox.classList.remove('hidden');
    this.renderBlufGrid();

    this.sound.play('alert');
    this.backdrop.triggerAlertFlash();
    this.showCoachToast(`Urgent ${upd.execRole} update arrived — slot the golden tile!`, 'info');
    this.syncWindowHandle();
  }

  private renderExecTileTray(): void {
    const tile = this.currentMemo().execUpdate.tile;
    this.execTileTrayEl.innerHTML = '';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'exec-priority-tile';
    const isPlaced = this.placedTileIds.has(tile.id);
    if (isPlaced) btn.classList.add('placed');
    if (this.selectedTileId === tile.id) btn.classList.add('selected');
    btn.textContent = isPlaced ? `✓ Slotted: ${tile.blufText}` : `⚡ ${tile.draftText}`;
    if (!isPlaced) {
      btn.addEventListener('pointerdown', (ev) => this.onTilePointerDown(ev, tile));
    }
    this.execTileTrayEl.appendChild(btn);
  }

  private onTilePointerDown(ev: PointerEvent, tile: DraftTile): void {
    if (this.screen !== 'playing' || this.memoCompletedFlag) return;
    if (this.placedTileIds.has(tile.id)) return;

    ev.preventDefault();
    this.draggingTile = tile;
    this.dragStartX = ev.clientX;
    this.dragStartY = ev.clientY;
    this.isDraggingActive = false;
  }

  private handlePointerMove = (ev: PointerEvent): void => {
    if (!this.draggingTile) return;

    const dx = ev.clientX - this.dragStartX;
    const dy = ev.clientY - this.dragStartY;
    if (!this.isDraggingActive && Math.hypot(dx, dy) > 8) {
      this.isDraggingActive = true;
      this.sound.play('pick');
      this.dragGhostEl.textContent = this.draggingTile.blufText;
      this.dragGhostEl.classList.toggle('exec-ghost', this.draggingTile.category === 'exec');
      this.dragGhostEl.classList.remove('hidden');
    }

    if (this.isDraggingActive) {
      this.dragGhostEl.style.left = `${ev.clientX}px`;
      this.dragGhostEl.style.top = `${ev.clientY}px`;

      const elUnder = document.elementFromPoint(ev.clientX, ev.clientY);
      const slotEl = elUnder?.closest<HTMLElement>('.bluf-slot:not(.filled)');
      const newSlotId = slotEl?.dataset.slotId ?? null;
      if (newSlotId !== this.hoveredSlotId) {
        this.hoveredSlotId = newSlotId;
        this.blufGridEl.querySelectorAll('.bluf-slot').forEach((el) => {
          el.classList.toggle(
            'drop-ready',
            (el as HTMLElement).dataset.slotId === this.hoveredSlotId
          );
        });
      }
    }
  };

  private handlePointerUp = (ev: PointerEvent): void => {
    if (!this.draggingTile) return;
    const tile = this.draggingTile;
    this.draggingTile = null;

    if (this.isDraggingActive) {
      this.isDraggingActive = false;
      this.dragGhostEl.classList.add('hidden');
      const targetSlotId = this.hoveredSlotId;
      this.hoveredSlotId = null;

      if (targetSlotId) {
        const cfg = [...BASE_SLOTS, EXEC_SLOT].find((s) => s.slotId === targetSlotId);
        if (cfg) {
          this.attemptPlaceTile(tile, cfg, ev.clientX, ev.clientY);
          return;
        }
      }
      this.renderBlufGrid();
    } else {
      // Treat as crisp click/tap to select (or deselect)
      if (this.selectedTileId === tile.id) {
        this.clearSelection();
      } else {
        this.selectedTileId = tile.id;
        this.sound.play('pick');
        this.renderDraft();
        if (this.execUpdateVisible) this.renderExecTileTray();
        this.renderBlufGrid();
      }
    }
  };

  private handlePointerCancel = (): void => {
    this.draggingTile = null;
    this.isDraggingActive = false;
    this.hoveredSlotId = null;
    this.dragGhostEl.classList.add('hidden');
  };

  private onSlotClick(cfg: SlotConfig): void {
    if (this.screen !== 'playing' || this.memoCompletedFlag) return;
    if (!this.selectedTileId) {
      this.showCoachToast('Select a blue text tile on the left first, then click a slot!', 'info');
      return;
    }
    const tile = this.findTileById(this.selectedTileId);
    if (!tile) return;

    const slotEl = this.blufGridEl.querySelector<HTMLElement>(`[data-slot-id="${cfg.slotId}"]`);
    const rect = slotEl?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.7;
    const cy = rect ? rect.top + rect.height * 0.5 : window.innerHeight * 0.5;
    this.attemptPlaceTile(tile, cfg, cx, cy);
  }

  private attemptPlaceTile(tile: DraftTile, cfg: SlotConfig, fxX: number, fxY: number): void {
    if (this.placedBySlot.has(cfg.slotId)) return;

    if (tile.category !== cfg.category) {
      this.sound.play('wrong');
      const slotEl = this.blufGridEl.querySelector<HTMLElement>(`[data-slot-id="${cfg.slotId}"]`);
      if (slotEl) {
        slotEl.classList.remove('shake');
        void slotEl.offsetWidth;
        slotEl.classList.add('shake');
      }
      this.showCoachToast(tile.wrongSlotHint, 'warn');
      return;
    }

    // Valid snap!
    this.placedBySlot.set(cfg.slotId, tile);
    this.placedTileIds.add(tile.id);
    this.selectedTileId = null;

    const points = tile.category === 'exec' ? 250 : tile.category === 'bluf' ? 200 : 120;
    this.score += points;

    this.sound.play('snap', tile.category === 'exec' ? 1.15 : 1.0);
    this.backdrop.spawnBurst(
      fxX,
      fxY,
      tile.category === 'exec'
        ? ['#f59e0b', '#fbbf24', '#10b981']
        : ['#2563eb', '#10b981', '#60a5fa'],
      18
    );

    if (navigator.vibrate) navigator.vibrate(14);

    this.renderDraft();
    if (this.execUpdateVisible) this.renderExecTileTray();
    this.renderBlufGrid();
    this.updateClarityMeters();
    this.updateDraftMeta();
    this.updateHud();

    // Check if Executive Update should trigger now
    const memo = this.currentMemo();
    if (
      !this.execUpdateVisible &&
      this.placedTileIds.size >= memo.execUpdate.triggerAfterPlacements
    ) {
      this.triggerExecUpdate();
    }

    this.checkMemoComplete();
    this.syncWindowHandle();
  }

  private onToneTrapClick(ev: MouseEvent, trapId: string): void {
    if (this.screen !== 'playing' || this.memoCompletedFlag) return;
    if (this.cleanedTrapIds.has(trapId)) return;

    const memo = this.currentMemo();
    const trap = memo.toneTraps.find((t) => t.id === trapId);
    if (!trap) return;

    this.cleanedTrapIds.add(trapId);
    this.score += 150;
    this.sound.play('trim');
    this.backdrop.spawnBurst(ev.clientX, ev.clientY, ['#10b981', '#34d399', '#fbbf24'], 14);
    if (navigator.vibrate) navigator.vibrate(12);

    this.showCoachToast(trap.coachNote, 'info');
    this.renderDraft();
    this.updateClarityMeters();
    this.updateDraftMeta();
    this.updateHud();
    this.checkMemoComplete();
    this.syncWindowHandle();
  }

  private clearSelection(): void {
    if (!this.selectedTileId) return;
    this.selectedTileId = null;
    this.renderDraft();
    if (this.execUpdateVisible) this.renderExecTileTray();
    this.renderBlufGrid();
  }

  private computeMeters(): { clarity: number; conciseness: number; tone: number } {
    const memo = this.currentMemo();
    const base = memo.baselineMeters;

    const totalTiles = memo.tiles.length + 1; // including exec update
    const placedRatio = Math.min(1, this.placedTileIds.size / totalTiles);
    const hasBluf = this.placedBySlot.has('slot-bluf') ? 1 : 0;
    const toneRatio =
      memo.toneTraps.length > 0 ? this.cleanedTrapIds.size / memo.toneTraps.length : 1;

    const clarity = Math.round(base.clarity + (98 - base.clarity) * (hasBluf * 0.35 + placedRatio * 0.65));
    const conciseness = Math.round(base.conciseness + (96 - base.conciseness) * (placedRatio * 0.8 + toneRatio * 0.2));
    const tone = Math.round(base.tone + (100 - base.tone) * (toneRatio * 0.82 + placedRatio * 0.18));

    return {
      clarity: Math.min(100, clarity),
      conciseness: Math.min(100, conciseness),
      tone: Math.min(100, tone),
    };
  }

  private updateClarityMeters(): void {
    const memo = this.currentMemo();
    const base = memo.baselineMeters;
    const now = this.computeMeters();

    this.setMeter('clarity', base.clarity, now.clarity);
    this.setMeter('concise', base.conciseness, now.conciseness);
    this.setMeter('tone', base.tone, now.tone);
  }

  private setMeter(key: 'clarity' | 'concise' | 'tone', before: number, after: number): void {
    const beforeEl = document.getElementById(`m-${key}-before`)!;
    const afterEl = document.getElementById(`m-${key}-after`)!;
    const baseBar = document.getElementById(`m-${key}-base`)!;
    const fillBar = document.getElementById(`m-${key}-fill`)!;

    beforeEl.textContent = `${before}%`;
    afterEl.textContent = `${after}%`;
    afterEl.classList.toggle('boosted', after > before + 10);
    baseBar.style.width = `${before}%`;
    fillBar.style.width = `${after}%`;
  }

  private updateDraftMeta(): void {
    const memo = this.currentMemo();
    const totalItems = memo.tiles.length + 1 + memo.toneTraps.length;
    const doneItems = this.placedTileIds.size + this.cleanedTrapIds.size;
    const ratio = doneItems / totalItems;
    const currentWords = Math.round(
      memo.draftWordCount - (memo.draftWordCount - memo.blufWordCount) * ratio
    );
    this.draftWordsEl.textContent = `${memo.draftWordCount} → ${currentWords} words`;

    const remainingTraps = memo.toneTraps.length - this.cleanedTrapIds.size;
    if (remainingTraps > 0) {
      this.toneCounterEl.textContent = `${remainingTraps} tone trap${remainingTraps > 1 ? 's' : ''}`;
      this.toneCounterEl.classList.remove('clean');
    } else {
      this.toneCounterEl.textContent = 'Tone Clean ✓';
      this.toneCounterEl.classList.add('clean');
    }
  }

  private checkMemoComplete(): void {
    if (this.memoCompletedFlag) return;
    const memo = this.currentMemo();
    const allBasePlaced = memo.tiles.every((t) => this.placedTileIds.has(t.id));
    const execPlaced = this.placedTileIds.has(memo.execUpdate.tile.id);
    const allToneClean = memo.toneTraps.every((t) => this.cleanedTrapIds.has(t.id));

    // If base tiles are all placed before exec update triggered, trigger exec update immediately!
    if (allBasePlaced && !this.execUpdateVisible) {
      this.triggerExecUpdate();
      return;
    }

    if (allBasePlaced && execPlaced && allToneClean) {
      this.memoCompletedFlag = true;
      const meters = this.computeMeters();
      const clarityGain = meters.clarity - memo.baselineMeters.clarity;
      this.score += 300;

      this.runResults.push({
        memoId: memo.id,
        title: memo.blufTitle,
        completed: true,
        beforeClarity: memo.baselineMeters.clarity,
        afterClarity: meters.clarity,
        beforeConcise: memo.baselineMeters.conciseness,
        afterConcise: meters.conciseness,
        beforeTone: memo.baselineMeters.tone,
        afterTone: meters.tone,
        execHandled: true,
      });

      this.sound.play('complete');
      this.backdrop.spawnBurst(
        window.innerWidth * 0.72,
        window.innerHeight * 0.55,
        ['#10b981', '#2563eb', '#f59e0b', '#34d399'],
        36
      );

      this.approvedSubEl.textContent = `Clarity +${clarityGain}% • Conciseness ${meters.conciseness}% • Tone ${meters.tone}%`;
      this.nextMemoBtn.textContent =
        this.memoIndex < MEMO_SCENARIOS.length - 1 ? 'Next Memo →' : 'View Briefing Results →';
      this.approvedBannerEl.classList.remove('hidden');
      this.updateHud();
      this.syncWindowHandle();
    }
  }

  private advanceToNextMemo(): void {
    if (this.memoIndex < MEMO_SCENARIOS.length - 1) {
      this.loadMemo(this.memoIndex + 1);
    } else {
      this.finishSprint(true);
    }
  }

  private finishSprint(allCleared: boolean): void {
    if (this.screen === 'gameover') return;
    this.screen = 'gameover';

    // Record current memo if incomplete when timer ran out
    if (!allCleared && !this.memoCompletedFlag) {
      const memo = this.currentMemo();
      const meters = this.computeMeters();
      this.runResults.push({
        memoId: memo.id,
        title: memo.blufTitle,
        completed: false,
        beforeClarity: memo.baselineMeters.clarity,
        afterClarity: meters.clarity,
        beforeConcise: memo.baselineMeters.conciseness,
        afterConcise: meters.conciseness,
        beforeTone: memo.baselineMeters.tone,
        afterTone: meters.tone,
        execHandled: this.placedTileIds.has(memo.execUpdate.tile.id),
      });
    }

    // Time bonus if all 3 memos cleared
    const timeBonus = allCleared ? Math.round(this.timeRemaining * 5) : 0;
    this.score += timeBonus;

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      void saveState('bluf_best_score', this.bestScore);
    }

    const completedCount = this.runResults.filter((r) => r.completed).length;
    const avgClarityGain =
      this.runResults.length > 0
        ? Math.round(
            this.runResults.reduce((sum, r) => sum + (r.afterClarity - r.beforeClarity), 0) /
              this.runResults.length
          )
        : 0;

    let grade = 'C';
    if (completedCount === 3 && this.timeRemaining >= 45) grade = 'S';
    else if (completedCount === 3) grade = 'A+';
    else if (completedCount === 2) grade = 'B+';
    else if (completedCount === 1) grade = 'B';

    document.getElementById('results-grade')!.textContent = grade;
    document.getElementById('results-eyebrow')!.textContent = allCleared
      ? 'LEADERSHIP BRIEFING READY'
      : 'BRIEFING STARTED — TIME UP';
    document.getElementById('results-title')!.textContent = allCleared
      ? 'Executive Desk Cleared!'
      : `${completedCount} of ${MEMO_SCENARIOS.length} Memos Ready`;
    document.getElementById('results-summary')!.textContent = allCleared
      ? `All 3 memos transformed into crisp BLUF briefs with +${timeBonus} speed bonus!`
      : 'The leadership briefing started — sharpen your BLUF extraction speed on the next sprint.';

    document.getElementById('res-score')!.textContent = String(this.score);
    document.getElementById('res-memos')!.textContent = `${completedCount} / ${MEMO_SCENARIOS.length}`;
    document.getElementById('res-clarity')!.textContent = `+${avgClarityGain}%`;
    document.getElementById('res-time')!.textContent = this.formatTime(this.timeRemaining);
    document.getElementById('results-best')!.textContent = `Best Score: ${this.bestScore}`;

    const listEl = document.getElementById('results-memo-list')!;
    listEl.innerHTML = '';
    for (let i = 0; i < MEMO_SCENARIOS.length; i++) {
      const scenario = MEMO_SCENARIOS[i];
      const res = this.runResults[i];
      const row = document.createElement('div');
      row.className = 'res-memo-row';

      const name = document.createElement('span');
      name.className = 'res-memo-name';
      name.textContent = `${i + 1}. ${scenario.blufTitle}`;

      const gain = document.createElement('span');
      if (res && res.completed) {
        gain.className = 'res-memo-gain';
        gain.textContent = `Clarity ${res.beforeClarity}% → ${res.afterClarity}% ✓`;
      } else if (res) {
        gain.className = 'res-memo-gain incomplete';
        gain.textContent = `In Progress (${res.afterClarity}%)`;
      } else {
        gain.className = 'res-memo-gain incomplete';
        gain.textContent = 'Not Started';
      }

      row.appendChild(name);
      row.appendChild(gain);
      listEl.appendChild(row);
    }

    this.resultsOverlay.classList.remove('hidden');
    if (allCleared) {
      this.sound.play('win');
      this.backdrop.spawnBurst(
        window.innerWidth * 0.5,
        window.innerHeight * 0.35,
        ['#10b981', '#2563eb', '#f59e0b', '#ec4899'],
        48
      );
    } else {
      this.sound.play('alert');
    }

    this.updateHud();
    this.syncWindowHandle();
  }

  private showCoachToast(msg: string, kind: 'info' | 'warn'): void {
    this.coachToastEl.textContent = msg;
    this.coachToastEl.className = `coach-toast ${kind}`;
    if (this.coachTimer !== null) {
      window.clearTimeout(this.coachTimer);
    }
    this.coachTimer = window.setTimeout(() => {
      this.hideCoachToast();
    }, 2800);
  }

  private hideCoachToast(): void {
    this.coachToastEl.classList.add('hidden');
  }

  private formatTime(sec: number): string {
    const clamped = Math.max(0, Math.ceil(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  private updateHud(): void {
    this.timerValueEl.textContent = this.formatTime(this.timeRemaining);
    this.timerPillEl.classList.toggle('urgent', this.timeRemaining <= 30 && this.screen === 'playing');
    this.scoreValueEl.textContent = String(this.score);
  }

  public stepSimulation(dt: number): void {
    this.backdrop.step(dt);

    if (this.screen === 'playing' && !this.paused && !this.memoCompletedFlag) {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      this.memoElapsed += dt;

      const memo = this.currentMemo();
      if (!this.execUpdateVisible && this.memoElapsed >= memo.execUpdate.triggerSeconds) {
        this.triggerExecUpdate();
      }

      this.updateHud();
      if (this.timeRemaining <= 0) {
        this.finishSprint(false);
      }
    }

    this.syncWindowHandle();
  }

  private loop = (timestamp: number): void => {
    const dt = Math.min(0.05, Math.max(0, (timestamp - this.lastTimestamp) / 1000));
    this.lastTimestamp = timestamp;

    this.stepSimulation(dt);
    this.backdrop.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private exposeWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: this.score,
        lives: 3,
        memoIndex: this.memoIndex,
        memosCompleted: this.runResults.filter((r) => r.completed).length,
        timeRemaining: Math.round(this.timeRemaining * 10) / 10,
        clarity: 0,
        conciseness: 0,
        tone: 0,
        execUpdateActive: this.execUpdateVisible,
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.backdrop.render();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      start: () => {
        this.startRun();
      },
      restart: () => {
        this.startRun();
      },
    };
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    const meters = this.computeMeters();
    window.game.state.screen = this.screen;
    window.game.state.score = this.score;
    window.game.state.memoIndex = this.memoIndex;
    window.game.state.memosCompleted = this.runResults.filter((r) => r.completed).length;
    window.game.state.timeRemaining = Math.round(this.timeRemaining * 10) / 10;
    window.game.state.clarity = meters.clarity;
    window.game.state.conciseness = meters.conciseness;
    window.game.state.tone = meters.tone;
    window.game.state.execUpdateActive = this.execUpdateVisible;
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.backdrop.dispose();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new BlufMemoGame();
});
