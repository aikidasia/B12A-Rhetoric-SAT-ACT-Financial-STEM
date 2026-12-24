import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { StudioAudio } from './audio';
import { DISPATCHES } from './dispatches';
import { evaluateArrangement } from './evaluator';
import { HeatmapRenderer } from './heatmapCanvas';
import { StudioBackdrop } from './studioCanvas';
import type {
  ClauseBlock,
  Dispatch,
  EvaluationResult,
  GameMode,
  GameStateSnapshot,
  SaveData,
  ScreenState,
} from './types';

const DEFAULT_SAVE: SaveData = {
  highScoreStudio: 0,
  highScoreRush: 0,
  completedIds: [],
  bestScores: {},
};

class SyntaxSculptorGame {
  private backdrop: StudioBackdrop;
  private heatmap: HeatmapRenderer;
  private audio = new StudioAudio();

  private screen: ScreenState = 'title';
  private mode: GameMode = 'studio';
  private dispatchIndex = 0;
  private placedIds: (string | null)[] = [];
  private selectedClauseId: string | null = null;
  private evaluation: EvaluationResult;

  private score = 0;
  private lives = 3;
  private streak = 0;
  private completedCount = 0;
  private timeRemaining = 45;
  private maxTime = 45;
  private lastWholeSecond = 45;
  private paused = false;
  private hintUsed = false;
  private saveData: SaveData = { ...DEFAULT_SAVE };

  // Pointer drag state
  private dragClauseId: string | null = null;
  private dragFromSlot: number | null = null;
  private dragGhost: HTMLElement | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  // Animation loop
  private lastFrameMs = 0;
  private rafId = 0;

  // Cached DOM references
  private titleOverlay = document.getElementById('title-overlay')!;
  private workbenchEl = document.getElementById('workbench')!;
  private climaxOverlay = document.getElementById('climax-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;

  private dispatchCounterEl = document.getElementById('dispatch-counter')!;
  private scoreValueEl = document.getElementById('score-value')!;
  private modeBadgeBtn = document.getElementById('mode-toggle-btn')!;
  private muteBtn = document.getElementById('mute-btn')!;
  private rushBarWrap = document.getElementById('rush-bar-wrap')!;
  private rushBarFill = document.getElementById('rush-bar-fill')!;
  private rushTimerText = document.getElementById('rush-timer-text')!;

  private dispatchLocEl = document.getElementById('dispatch-location')!;
  private dispatchTitleEl = document.getElementById('dispatch-title')!;
  private targetPillEl = document.getElementById('target-style-pill')!;
  private targetGoalEl = document.getElementById('target-goal-text')!;
  private dispatchBriefEl = document.getElementById('dispatch-brief')!;

  private liveSentenceEl = document.getElementById('live-sentence')!;
  private attentionScoreEl = document.getElementById('attention-score')!;
  private peakBadgeEl = document.getElementById('peak-badge')!;
  private feedbackBannerEl = document.getElementById('feedback-banner')!;
  private feedbackHeadlineEl = document.getElementById('feedback-headline')!;
  private feedbackBodyEl = document.getElementById('feedback-body')!;

  private trackSlotsEl = document.getElementById('track-slots')!;
  private clauseTrayEl = document.getElementById('clause-tray')!;
  private publishBtn = document.getElementById('publish-btn') as HTMLButtonElement;
  private resetBtn = document.getElementById('reset-btn') as HTMLButtonElement;
  private hintBtn = document.getElementById('hint-btn') as HTMLButtonElement;

  // Climax modal refs
  private climaxStyleTag = document.getElementById('climax-style-tag')!;
  private climaxSentenceEl = document.getElementById('climax-sentence')!;
  private climaxWordBadge = document.getElementById('climax-word-badge')!;
  private climaxScoreEl = document.getElementById('climax-score-num')!;
  private climaxBonusEl = document.getElementById('climax-bonus-text')!;
  private climaxNextBtn = document.getElementById('climax-next-btn') as HTMLButtonElement;

  // Game Over / Completion refs
  private gameoverKickerEl = document.getElementById('gameover-kicker')!;
  private gameoverTitleEl = document.getElementById('gameover-title')!;
  private gameoverSummaryEl = document.getElementById('gameover-summary')!;
  private gameoverScoreEl = document.getElementById('gameover-final-score')!;
  private gameoverCountEl = document.getElementById('gameover-completed-count')!;
  private gameoverBestEl = document.getElementById('gameover-best-score')!;

  constructor() {
    const studioCanvas = document.getElementById('studio-canvas') as HTMLCanvasElement;
    const heatmapCanvas = document.getElementById('heatmap-canvas') as HTMLCanvasElement;
    this.backdrop = new StudioBackdrop(studioCanvas);
    this.heatmap = new HeatmapRenderer(heatmapCanvas);
    this.evaluation = evaluateArrangement(this.currentDispatch(), []);

    this.bindEvents();
    this.registerWindowHandle();
    this.bootstrap();
  }

  private async bootstrap(): Promise<void> {
    await Promise.allSettled([
      document.fonts?.ready,
      this.audio.init(),
      loadState<SaveData>('syntax-sculptor-save-v1', DEFAULT_SAVE).then((d) => {
        if (d) this.saveData = { ...DEFAULT_SAVE, ...d };
      }),
    ]);

    this.loadDispatch(0);
    this.updateMuteButton();
    this.syncScreenVisibility();
    this.lastFrameMs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private currentDispatch(): Dispatch {
    return DISPATCHES[this.dispatchIndex % DISPATCHES.length];
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.backdrop.resize();
      this.heatmap.resize();
    });

    // Title CTAs
    document.getElementById('start-studio-btn')?.addEventListener('click', () => {
      this.startRun('studio');
    });
    document.getElementById('start-rush-btn')?.addEventListener('click', () => {
      this.startRun('rush');
    });

    // Header controls
    this.modeBadgeBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playPick();
      const nextMode: GameMode = this.mode === 'studio' ? 'rush' : 'studio';
      this.startRun(nextMode);
    });

    this.muteBtn.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    // Workbench action buttons
    this.publishBtn.addEventListener('click', () => this.publishCurrent());
    this.resetBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playPick();
      this.resetCurrentDispatch();
    });
    this.hintBtn.addEventListener('click', () => this.applyHint());

    // Climax & Gameover CTAs
    this.climaxNextBtn.addEventListener('click', () => this.advanceDispatch());
    document.getElementById('retry-studio-btn')?.addEventListener('click', () => {
      this.startRun('studio');
    });
    document.getElementById('retry-rush-btn')?.addEventListener('click', () => {
      this.startRun('rush');
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.startRun('studio');
        }
        return;
      }
      if (this.screen === 'climax') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.advanceDispatch();
        }
        return;
      }
      if (this.screen === 'gameover') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.startRun(this.mode);
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        this.audio.toggleMute();
        this.updateMuteButton();
      } else if (e.key === 'r' || e.key === 'R') {
        this.audio.playPick();
        this.resetCurrentDispatch();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        this.publishCurrent();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        if (!this.selectedClauseId && this.placedIds[0]) {
          this.selectedClauseId = this.placedIds[0];
        }
        if (this.selectedClauseId) {
          const idx = this.placedIds.indexOf(this.selectedClauseId);
          if (idx !== -1) {
            const target =
              e.key === 'ArrowLeft'
                ? Math.max(0, idx - 1)
                : Math.min(this.placedIds.length - 1, idx + 1);
            if (target !== idx) {
              e.preventDefault();
              this.swapSlots(idx, target);
            }
          }
        }
      } else if (/^[1-5]$/.test(e.key)) {
        const num = parseInt(e.key, 10) - 1;
        const dispatch = this.currentDispatch();
        if (num < dispatch.clauses.length) {
          const trayClauses = this.getUnplacedClauses();
          if (trayClauses[num]) {
            this.placeInNextOpenSlot(trayClauses[num].id);
          } else if (this.placedIds[num]) {
            // Select or swap with currently selected track slot
            const clickedId = this.placedIds[num]!;
            if (this.selectedClauseId && this.selectedClauseId !== clickedId) {
              const prevIdx = this.placedIds.indexOf(this.selectedClauseId);
              if (prevIdx !== -1) {
                this.swapSlots(prevIdx, num);
                this.selectedClauseId = null;
                this.renderWorkbench();
              }
            } else {
              this.selectedClauseId = clickedId;
              this.audio.playPick();
              this.renderWorkbench();
            }
          }
        }
      }
    });

    // Global pointer move/up for smooth drag & drop
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  public startRun(mode: GameMode): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSnap(1.08);
    this.mode = mode;
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.completedCount = 0;
    this.screen = 'playing';
    this.backdrop.setMode('playing');
    this.loadDispatch(0);
    this.syncScreenVisibility();
    // Ensure heatmap canvas resizes accurately once workbench is visible
    requestAnimationFrame(() => this.heatmap.resize());
  }

  private loadDispatch(index: number): void {
    this.dispatchIndex = index;
    const dispatch = this.currentDispatch();
    // Pre-load the raw shuffled expedition draft directly onto the assembly track
    // so the live prose and Reader Attention Heatmap are immediately visible!
    this.placedIds = [...dispatch.initialOrder];
    this.selectedClauseId = null;
    this.hintUsed = false;

    this.maxTime = dispatch.rushSeconds;
    this.timeRemaining = dispatch.rushSeconds;
    this.lastWholeSecond = Math.ceil(this.timeRemaining);

    this.recomputeEvaluation();
    this.renderWorkbench();
    this.updateHeaderHud();
  }

  private resetCurrentDispatch(): void {
    const dispatch = this.currentDispatch();
    this.placedIds = [...dispatch.initialOrder];
    this.selectedClauseId = null;
    this.recomputeEvaluation();
    this.renderWorkbench();
  }

  private getUnplacedClauses(): ClauseBlock[] {
    const dispatch = this.currentDispatch();
    const placedSet = new Set(this.placedIds.filter((id): id is string => id !== null));
    const ordered: ClauseBlock[] = [];
    for (const id of dispatch.initialOrder) {
      if (!placedSet.has(id)) {
        const found = dispatch.clauses.find((c) => c.id === id);
        if (found) ordered.push(found);
      }
    }
    return ordered;
  }

  private placeInNextOpenSlot(clauseId: string): void {
    this.audio.unlockAndStartBgm();
    const openIdx = this.placedIds.indexOf(null);
    if (openIdx === -1) return;
    this.placedIds[openIdx] = clauseId;
    this.selectedClauseId = clauseId;
    this.audio.playSnap(0.95 + openIdx * 0.06);
    if (navigator.vibrate) navigator.vibrate(10);
    this.recomputeEvaluation();
    this.renderWorkbench();
  }

  private placeInSpecificSlot(clauseId: string, targetSlot: number): void {
    this.audio.unlockAndStartBgm();
    const existingSlot = this.placedIds.indexOf(clauseId);
    if (existingSlot === targetSlot) return;

    const displaced = this.placedIds[targetSlot];
    if (existingSlot !== -1) {
      this.placedIds[existingSlot] = displaced;
      this.placedIds[targetSlot] = clauseId;
    } else {
      this.placedIds[targetSlot] = clauseId;
      // If slot had another clause, move displaced to next open slot if any
      if (displaced) {
        const openIdx = this.placedIds.indexOf(null);
        if (openIdx !== -1) {
          this.placedIds[openIdx] = displaced;
        }
      }
    }

    this.selectedClauseId = clauseId;
    this.audio.playSnap(0.96 + targetSlot * 0.06);
    if (navigator.vibrate) navigator.vibrate(12);
    this.recomputeEvaluation();
    this.renderWorkbench();
  }

  private removeFromSlot(slotIndex: number): void {
    if (!this.placedIds[slotIndex]) return;
    this.audio.unlockAndStartBgm();
    if (this.selectedClauseId === this.placedIds[slotIndex]) {
      this.selectedClauseId = null;
    }
    this.placedIds[slotIndex] = null;
    this.audio.playPick();
    this.recomputeEvaluation();
    this.renderWorkbench();
  }

  private swapSlots(a: number, b: number): void {
    if (a === b) return;
    const tmp = this.placedIds[a];
    this.placedIds[a] = this.placedIds[b];
    this.placedIds[b] = tmp;
    this.audio.playSnap(1.04);
    this.recomputeEvaluation();
    this.renderWorkbench();
  }

  private applyHint(): void {
    this.audio.unlockAndStartBgm();
    const dispatch = this.currentDispatch();
    // Find first misplaced or empty slot and snap its ideal clause there
    for (let i = 0; i < dispatch.clauses.length; i++) {
      const ideal = dispatch.clauses.find((c) => c.idealIndex === i);
      if (ideal && this.placedIds[i] !== ideal.id) {
        this.hintUsed = true;
        this.placeInSpecificSlot(ideal.id, i);
        return;
      }
    }
  }

  public solveCurrent(): void {
    const dispatch = this.currentDispatch();
    this.placedIds = dispatch.clauses
      .slice()
      .sort((a, b) => a.idealIndex - b.idealIndex)
      .map((c) => c.id);
    this.recomputeEvaluation();
    this.renderWorkbench();
  }

  private publishCurrent(): void {
    this.audio.unlockAndStartBgm();
    const ev = this.evaluation;
    if (!ev.isComplete) {
      this.audio.playFlaw();
      this.pulseFeedbackBanner('flaw');
      return;
    }

    if (ev.isSuccess) {
      this.audio.playClimax();
      if (navigator.vibrate) navigator.vibrate([15, 30, 20]);

      const rushBonus =
        this.mode === 'rush' ? Math.round(this.timeRemaining * 3) : 0;
      const hintPenalty = this.hintUsed ? 10 : 0;
      const earned = Math.max(50, ev.score * 2 + rushBonus - hintPenalty);
      this.score += earned;
      this.streak += 1;
      this.completedCount += 1;

      const dispatch = this.currentDispatch();
      if (!this.saveData.completedIds.includes(dispatch.id)) {
        this.saveData.completedIds.push(dispatch.id);
      }
      const prevBest = this.saveData.bestScores[dispatch.id] ?? 0;
      if (ev.score > prevBest) {
        this.saveData.bestScores[dispatch.id] = ev.score;
      }
      if (this.mode === 'studio' && this.score > this.saveData.highScoreStudio) {
        this.saveData.highScoreStudio = this.score;
      }
      if (this.mode === 'rush' && this.score > this.saveData.highScoreRush) {
        this.saveData.highScoreRush = this.score;
      }
      void saveState('syntax-sculptor-save-v1', this.saveData);

      this.showClimaxFocusZoom(dispatch, ev, earned, rushBonus);
    } else {
      // Rhythm flaw — highlight offending blocks & let player immediately retry!
      this.audio.playFlaw();
      this.streak = 0;
      this.pulseFeedbackBanner('flaw');
      this.renderWorkbench();
    }
  }

  private showClimaxFocusZoom(
    dispatch: Dispatch,
    ev: EvaluationResult,
    earned: number,
    rushBonus: number
  ): void {
    this.screen = 'climax';
    this.backdrop.setMode('climax');
    this.backdrop.burstClimax();

    this.climaxStyleTag.textContent = `${dispatch.targetLabel} · ${dispatch.targetGoal.toUpperCase()}`;
    this.climaxWordBadge.textContent = `CLIMAX FOCUS: "${dispatch.climaxWord.toUpperCase()}"`;
    this.climaxScoreEl.textContent = `${ev.score}%`;

    const bonusParts = [`+${earned} PTS`];
    if (rushBonus > 0) bonusParts.push(`+${rushBonus} RUSH BONUS`);
    if (this.streak >= 2) bonusParts.push(`${this.streak}× STREAK`);
    this.climaxBonusEl.textContent = bonusParts.join(' · ');

    // Build sentence HTML with zoomed climax word highlight
    this.climaxSentenceEl.innerHTML = this.formatSentenceWithClimax(
      ev.assembledSentence,
      dispatch.climaxWord,
      true
    );

    const isLast = this.dispatchIndex >= DISPATCHES.length - 1;
    this.climaxNextBtn.textContent = isLast
      ? 'View Press Edition →'
      : 'Next Dispatch →';

    this.updateHeaderHud();
    this.syncScreenVisibility();
  }

  private advanceDispatch(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSnap(1.1);
    if (this.dispatchIndex >= DISPATCHES.length - 1) {
      this.showGameOver(true);
      return;
    }
    this.screen = 'playing';
    this.backdrop.setMode('playing');
    this.loadDispatch(this.dispatchIndex + 1);
    this.syncScreenVisibility();
    requestAnimationFrame(() => this.heatmap.resize());
  }

  private showGameOver(completedAll: boolean): void {
    this.screen = 'gameover';
    this.backdrop.setMode('gameover');
    if (completedAll) {
      this.audio.playClimax();
      this.gameoverKickerEl.textContent =
        this.mode === 'rush' ? 'DEADLINE EDITION PUBLISHED' : 'STUDIO FOLIO COMPLETE';
      this.gameoverTitleEl.textContent = 'Master Prose Stylist';
      this.gameoverSummaryEl.textContent =
        'All 8 expedition dispatches sculpted with precision Periodic suspense, Cumulative flow, and Antithetical balance.';
    } else {
      this.audio.playFlaw();
      this.gameoverKickerEl.textContent = 'PRESS DEADLINE MISSED';
      this.gameoverTitleEl.textContent = 'Ticker Hit Zero';
      this.gameoverSummaryEl.textContent =
        'The press rolled before the final proof was locked. Sharpen your clause instinct and run another Deadline Rush.';
    }

    const best =
      this.mode === 'rush'
        ? Math.max(this.score, this.saveData.highScoreRush)
        : Math.max(this.score, this.saveData.highScoreStudio);

    this.gameoverScoreEl.textContent = `${this.score}`;
    this.gameoverCountEl.textContent = `${this.completedCount} / ${DISPATCHES.length}`;
    this.gameoverBestEl.textContent = `${best}`;

    this.syncScreenVisibility();
  }

  private recomputeEvaluation(): void {
    const dispatch = this.currentDispatch();
    this.evaluation = evaluateArrangement(dispatch, this.placedIds);
    this.heatmap.setEvaluation(this.evaluation);
  }

  private renderWorkbench(): void {
    const dispatch = this.currentDispatch();
    const ev = this.evaluation;

    // Dispatch header & brief
    this.dispatchLocEl.textContent = dispatch.location;
    this.dispatchTitleEl.textContent = `Dispatch 0${dispatch.number}: ${dispatch.title}`;
    this.targetPillEl.textContent = dispatch.targetLabel;
    this.targetPillEl.dataset.style = dispatch.targetStyle;
    this.targetGoalEl.textContent = dispatch.targetGoal;
    this.dispatchBriefEl.textContent = dispatch.brief;

    // Live assembled editorial sentence
    if (ev.assembledSentence) {
      this.liveSentenceEl.classList.remove('is-empty');
      this.liveSentenceEl.innerHTML = this.formatSentenceWithClimax(
        ev.assembledSentence,
        dispatch.climaxWord,
        ev.isSuccess
      );
    } else {
      this.liveSentenceEl.classList.add('is-empty');
      this.liveSentenceEl.textContent =
        'Tap or drag clause blocks below onto the assembly track to sculpt your sentence…';
    }

    // Live metrics
    this.attentionScoreEl.textContent = `${ev.score}%`;
    this.attentionScoreEl.dataset.tier =
      ev.isSuccess ? 'high' : ev.flawSlots.length > 0 ? 'flaw' : 'mid';
    this.peakBadgeEl.textContent = ev.peakLabel;

    // Feedback strip
    this.feedbackBannerEl.dataset.state = ev.isSuccess
      ? 'success'
      : ev.flawSlots.length > 0
        ? 'flaw'
        : 'neutral';
    this.feedbackHeadlineEl.textContent = ev.headline;
    this.feedbackBodyEl.textContent = ev.feedback;

    // Publish CTA state
    this.publishBtn.disabled = !ev.isComplete;
    this.publishBtn.textContent = ev.isComplete
      ? 'Publish Dispatch'
      : `Place ${dispatch.clauses.length - this.placedIds.filter(Boolean).length} More`;

    // Render Track Slots
    this.trackSlotsEl.innerHTML = '';
    this.trackSlotsEl.style.setProperty(
      '--slot-count',
      String(dispatch.clauses.length)
    );

    const byId = new Map(dispatch.clauses.map((c) => [c.id, c]));
    for (let i = 0; i < dispatch.clauses.length; i++) {
      const slotEl = document.createElement('div');
      slotEl.className = 'track-slot';
      slotEl.dataset.slotIndex = String(i);
      const isFlaw = ev.flawSlots.includes(i);
      const isPeak = ev.points[i]?.isPeak && Boolean(this.placedIds[i]);
      if (isFlaw) slotEl.classList.add('is-flaw');
      if (isPeak && !isFlaw) slotEl.classList.add('is-peak');

      const header = document.createElement('div');
      header.className = 'slot-header';
      header.innerHTML = `<span class="slot-num">0${i + 1}</span><span class="slot-hint">${
        i === 0
          ? 'OPENING'
          : i === dispatch.clauses.length - 1
            ? 'CLOSING'
            : 'BODY'
      }</span>`;
      slotEl.appendChild(header);

      const clauseId = this.placedIds[i];
      if (clauseId && byId.has(clauseId)) {
        const clause = byId.get(clauseId)!;
        const card = this.createClauseCard(clause, i);
        slotEl.appendChild(card);
        slotEl.classList.add('is-filled');
      } else {
        const emptyLabel = document.createElement('div');
        emptyLabel.className = 'slot-empty-label';
        emptyLabel.textContent = this.selectedClauseId
          ? 'Tap to place here'
          : 'Drop clause';
        slotEl.appendChild(emptyLabel);
        slotEl.addEventListener('click', () => {
          if (this.selectedClauseId) {
            this.placeInSpecificSlot(this.selectedClauseId, i);
          }
        });
      }

      this.trackSlotsEl.appendChild(slotEl);
    }

    // Render Unplaced Clause Tray (hide when all clauses are on track)
    const traySection = document.getElementById('clause-tray-section');
    this.clauseTrayEl.innerHTML = '';
    const unplaced = this.getUnplacedClauses();
    if (traySection) {
      traySection.hidden = unplaced.length === 0;
    }
    for (const clause of unplaced) {
      const card = this.createClauseCard(clause, null);
      this.clauseTrayEl.appendChild(card);
    }
  }

  private createClauseCard(
    clause: ClauseBlock,
    slotIndex: number | null
  ): HTMLElement {
    const card = document.createElement('div');
    card.className = 'clause-card';
    card.dataset.clauseId = clause.id;
    card.dataset.role = clause.role.toLowerCase().replace(/\s+/g, '-');
    if (this.selectedClauseId === clause.id) {
      card.classList.add('is-selected');
    }

    const topRow = document.createElement('div');
    topRow.className = 'clause-card-top';

    const roleTag = document.createElement('span');
    roleTag.className = 'clause-role-tag';
    roleTag.textContent = clause.role;
    topRow.appendChild(roleTag);

    if (slotIndex !== null) {
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'clause-remove-btn';
      removeBtn.title = 'Return to tray';
      removeBtn.setAttribute('aria-label', 'Return clause to tray');
      removeBtn.textContent = '×';
      removeBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.removeFromSlot(slotIndex);
      });
      topRow.appendChild(removeBtn);
    } else {
      const subTag = document.createElement('span');
      subTag.className = 'clause-subtag';
      subTag.textContent = clause.subtag;
      topRow.appendChild(subTag);
    }

    const textEl = document.createElement('div');
    textEl.className = 'clause-text';
    textEl.textContent = clause.text;

    card.appendChild(topRow);
    card.appendChild(textEl);

    // Pointer down starts potential drag or click
    card.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      this.audio.unlockAndStartBgm();
      this.dragClauseId = clause.id;
      this.dragFromSlot = slotIndex;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragMoved = false;
    });

    card.addEventListener('click', (e) => {
      if (this.dragMoved) return;
      e.stopPropagation();
      if (slotIndex === null) {
        // From tray -> snap immediately into next open slot
        this.placeInNextOpenSlot(clause.id);
      } else {
        // On track -> select or swap with previously selected track card
        if (this.selectedClauseId && this.selectedClauseId !== clause.id) {
          const prevIdx = this.placedIds.indexOf(this.selectedClauseId);
          if (prevIdx !== -1) {
            this.swapSlots(prevIdx, slotIndex);
            this.selectedClauseId = null;
            this.renderWorkbench();
            return;
          }
        }
        this.selectedClauseId =
          this.selectedClauseId === clause.id ? null : clause.id;
        this.audio.playPick();
        this.renderWorkbench();
      }
    });

    return card;
  }

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.dragClauseId) return;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;
    if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
      this.dragMoved = true;
      const clause = this.currentDispatch().clauses.find(
        (c) => c.id === this.dragClauseId
      );
      if (clause) {
        const ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.dataset.role = clause.role.toLowerCase().replace(/\s+/g, '-');
        ghost.innerHTML = `<span class="clause-role-tag">${clause.role}</span><div class="clause-text">${clause.text}</div>`;
        document.body.appendChild(ghost);
        this.dragGhost = ghost;
      }
    }

    if (this.dragGhost) {
      this.dragGhost.style.transform = `translate(${e.clientX - 90}px, ${
        e.clientY - 34
      }px)`;
      // Highlight hovered track slot
      const slots = this.trackSlotsEl.querySelectorAll<HTMLElement>('.track-slot');
      slots.forEach((s) => {
        const r = s.getBoundingClientRect();
        const over =
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom;
        s.classList.toggle('is-drop-target', over);
      });
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.dragClauseId) return;
    const clauseId = this.dragClauseId;
    const fromSlot = this.dragFromSlot;
    const wasDrag = this.dragMoved;

    this.dragClauseId = null;
    this.dragFromSlot = null;

    if (this.dragGhost) {
      this.dragGhost.remove();
      this.dragGhost = null;
    }

    const slots = this.trackSlotsEl.querySelectorAll<HTMLElement>('.track-slot');
    let dropSlot: number | null = null;
    slots.forEach((s) => {
      s.classList.remove('is-drop-target');
      const r = s.getBoundingClientRect();
      if (
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom
      ) {
        dropSlot = Number(s.dataset.slotIndex);
      }
    });

    if (wasDrag) {
      if (dropSlot !== null) {
        this.placeInSpecificSlot(clauseId, dropSlot);
      } else if (fromSlot !== null) {
        // Dropped outside track -> return to tray
        const trayRect = this.clauseTrayEl.getBoundingClientRect();
        if (e.clientY >= trayRect.top - 16) {
          this.removeFromSlot(fromSlot);
        }
      }
      // Reset dragMoved on next tick so click handler ignores drag end
      setTimeout(() => {
        this.dragMoved = false;
      }, 0);
    }
  };

  private formatSentenceWithClimax(
    sentence: string,
    climaxWord: string,
    highlightClimax: boolean
  ): string {
    const escaped = sentence
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    if (!highlightClimax || !climaxWord) return escaped;
    const regex = new RegExp(`\\b(${climaxWord})\\b`, 'i');
    return escaped.replace(
      regex,
      '<mark class="climax-word-mark">$1</mark>'
    );
  }

  private pulseFeedbackBanner(kind: 'flaw'): void {
    this.feedbackBannerEl.classList.remove('pulse-shake');
    void this.feedbackBannerEl.offsetWidth;
    if (kind === 'flaw') {
      this.feedbackBannerEl.classList.add('pulse-shake');
    }
  }

  private updateHeaderHud(): void {
    this.dispatchCounterEl.textContent = `0${this.dispatchIndex + 1} / 0${DISPATCHES.length}`;
    this.scoreValueEl.textContent = `${this.score}`;
    this.modeBadgeBtn.textContent =
      this.mode === 'rush' ? 'RUSH MODE' : 'STUDIO MODE';
    this.modeBadgeBtn.dataset.mode = this.mode;
    this.rushBarWrap.hidden = this.mode !== 'rush';
    this.updateRushTimerUi();
  }

  private updateRushTimerUi(): void {
    if (this.mode !== 'rush') return;
    const pct = Math.max(0, Math.min(100, (this.timeRemaining / this.maxTime) * 100));
    this.rushBarFill.style.width = `${pct}%`;
    const urgent = this.timeRemaining <= 10;
    this.rushBarWrap.classList.toggle('is-urgent', urgent);
    this.rushTimerText.textContent = `${this.timeRemaining.toFixed(1)}s`;
  }

  private updateMuteButton(): void {
    const muted = this.audio.isMuted();
    this.muteBtn.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
    this.muteBtn.setAttribute('aria-pressed', String(muted));
  }

  private syncScreenVisibility(): void {
    this.titleOverlay.hidden = this.screen !== 'title';
    this.workbenchEl.hidden = this.screen === 'title';
    this.climaxOverlay.hidden = this.screen !== 'climax';
    this.gameoverOverlay.hidden = this.screen !== 'gameover';
  }

  private step(dt: number): void {
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.backdrop.update(clampedDt);
    this.heatmap.update(clampedDt);

    if (this.screen === 'playing' && this.mode === 'rush' && !this.paused) {
      this.timeRemaining = Math.max(0, this.timeRemaining - clampedDt);
      const whole = Math.ceil(this.timeRemaining);
      if (whole !== this.lastWholeSecond && whole <= 10 && whole > 0) {
        this.audio.playTick(whole <= 5);
      }
      this.lastWholeSecond = whole;
      this.updateRushTimerUi();

      if (this.timeRemaining <= 0) {
        this.lives = 0;
        this.showGameOver(false);
      }
    }
  }

  private render(): void {
    this.backdrop.render();
    if (this.screen !== 'title') {
      this.heatmap.render();
    }
  }

  private loop = (nowMs: number): void => {
    const dt = (nowMs - this.lastFrameMs) / 1000;
    this.lastFrameMs = nowMs;
    this.step(dt);
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private getStateSnapshot(): GameStateSnapshot {
    const dispatch = this.currentDispatch();
    return {
      screen: this.screen,
      mode: this.mode,
      score: this.score,
      lives: this.lives,
      dispatchIndex: this.dispatchIndex,
      totalDispatches: DISPATCHES.length,
      dispatchId: dispatch.id,
      targetStyle: dispatch.targetStyle,
      placedCount: this.placedIds.filter(Boolean).length,
      requiredCount: dispatch.clauses.length,
      attentionScore: this.evaluation.score,
      timeRemaining: Number(this.timeRemaining.toFixed(2)),
      maxTime: this.maxTime,
      completedCount: this.completedCount,
      streak: this.streak,
      muted: this.audio.isMuted(),
      player: {
        selectedClauseId: this.selectedClauseId,
        placedIds: [...this.placedIds],
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
        self.render();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      solveCurrent(): void {
        self.solveCurrent();
      },
      startMode(mode: GameMode): void {
        self.startRun(mode);
      },
    };
  }
}

new SyntaxSculptorGame();
