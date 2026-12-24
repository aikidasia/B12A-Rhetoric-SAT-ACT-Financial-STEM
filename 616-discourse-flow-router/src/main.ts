import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { BlueprintCanvasRenderer } from './canvasRenderer';
import { FUNCTION_CHIPS, PASSAGE_CIRCUITS } from './passages';
import { SoundController } from './sound';
import {
  GameHandle,
  GameStateSnapshot,
  NodeAnchor,
  PassageCircuit,
  SavedProgress,
  ScreenMode,
  SentenceNodeData
} from './types';

const DEFAULT_SAVE: SavedProgress = {
  schemaVersion: 1,
  bestScore: 0,
  bestAccuracy: 0,
  bestStreak: 0,
  completedIds: []
};

class DiscourseFlowRouterGame {
  private renderer: BlueprintCanvasRenderer;
  private sound: SoundController;

  // DOM references
  private gameShell: HTMLElement;
  private titleOverlay: HTMLElement;
  private summaryOverlay: HTMLElement;
  private finalOverlay: HTMLElement;
  private circuitGrid: HTMLElement;
  private chipList: HTMLElement;
  private dragGhost: HTMLElement;

  private hudLevelCode: HTMLElement;
  private hudDomain: HTMLElement;
  private hudSocketProgress: HTMLElement;
  private hudTitle: HTMLElement;
  private hudScore: HTMLElement;
  private hudAccuracy: HTMLElement;
  private hudStreak: HTMLElement;
  private btnMute: HTMLButtonElement;
  private trayModeHint: HTMLElement;

  private diagnosticBox: HTMLElement;
  private diagnosticTitle: HTMLElement;
  private diagnosticStatus: HTMLElement;
  private diagnosticText: HTMLElement;

  private titleBestRecord: HTMLElement;
  private summaryCode: HTMLElement;
  private summaryTitle: HTMLElement;
  private summaryThesis: HTMLElement;
  private summaryFlowSteps: HTMLElement;
  private btnNextCircuit: HTMLButtonElement;

  private finalRank: HTMLElement;
  private finalScore: HTMLElement;
  private finalAccuracy: HTMLElement;
  private finalStreak: HTMLElement;

  // Game state
  private subScreen: ScreenMode = 'title';
  private paused = false;
  private levelIndex = 0;
  private score = 0;
  private lives = 3;
  private streak = 0;
  private maxStreak = 0;
  private attempts = 0;
  private correctPlacements = 0;
  private solvedSentenceIds = new Set<string>();
  private lockInPendingTimeout: number | null = null;
  private savedProgress: SavedProgress = structuredClone(DEFAULT_SAVE);

  // Dragging state
  private draggingChipId: string | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;
  private pointerX = 640;
  private pointerY = 360;

  // Loop timing
  private lastFrameTime = 0;
  private rafId = 0;
  private gamepadPrevButtons: boolean[] = [];

  constructor() {
    const canvas = document.getElementById('blueprint-canvas') as HTMLCanvasElement;
    this.renderer = new BlueprintCanvasRenderer(canvas);
    this.sound = new SoundController();

    this.gameShell = this.mustGet('game-shell');
    this.titleOverlay = this.mustGet('title-overlay');
    this.summaryOverlay = this.mustGet('summary-overlay');
    this.finalOverlay = this.mustGet('final-overlay');
    this.circuitGrid = this.mustGet('circuit-grid');
    this.chipList = this.mustGet('chip-list');
    this.dragGhost = this.mustGet('drag-ghost');

    this.hudLevelCode = this.mustGet('hud-level-code');
    this.hudDomain = this.mustGet('hud-domain');
    this.hudSocketProgress = this.mustGet('hud-socket-progress');
    this.hudTitle = this.mustGet('hud-title');
    this.hudScore = this.mustGet('hud-score');
    this.hudAccuracy = this.mustGet('hud-accuracy');
    this.hudStreak = this.mustGet('hud-streak');
    this.btnMute = this.mustGet('btn-mute') as HTMLButtonElement;
    this.trayModeHint = this.mustGet('tray-mode-hint');

    this.diagnosticBox = this.mustGet('diagnostic-box');
    this.diagnosticTitle = this.mustGet('diagnostic-title');
    this.diagnosticStatus = this.mustGet('diagnostic-status');
    this.diagnosticText = this.mustGet('diagnostic-text');

    this.titleBestRecord = this.mustGet('title-best-record');
    this.summaryCode = this.mustGet('summary-code');
    this.summaryTitle = this.mustGet('summary-title');
    this.summaryThesis = this.mustGet('summary-thesis');
    this.summaryFlowSteps = this.mustGet('summary-flow-steps');
    this.btnNextCircuit = this.mustGet('btn-next-circuit') as HTMLButtonElement;

    this.finalRank = this.mustGet('final-rank');
    this.finalScore = this.mustGet('final-score');
    this.finalAccuracy = this.mustGet('final-accuracy');
    this.finalStreak = this.mustGet('final-streak');

    this.updateDeviceCopy();
    this.bindEvents();
    this.hydrateStorage();
    this.registerWindowHandle();
    this.syncMuteButton();

    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private mustGet(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required DOM element #${id}`);
    return el;
  }

  private updateDeviceCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.trayModeHint.textContent = isCoarse ? 'TAP OR DRAG' : 'CLICK / DRAG / 1-4';
  }

  private async hydrateStorage(): Promise<void> {
    try {
      const loaded = await loadState<SavedProgress>('discourse_flow_save', DEFAULT_SAVE);
      if (loaded && typeof loaded === 'object') {
        this.savedProgress = {
          ...structuredClone(DEFAULT_SAVE),
          ...loaded,
          bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0,
          bestAccuracy: Number.isFinite(loaded.bestAccuracy) ? loaded.bestAccuracy : 0,
          bestStreak: Number.isFinite(loaded.bestStreak) ? loaded.bestStreak : 0,
          completedIds: Array.isArray(loaded.completedIds) ? loaded.completedIds : []
        };
      }
      this.refreshTitleBestRecord();
    } catch {
      // Fallback safely to defaults
    }

    registerAutoSave(
      () => ({
        discourse_flow_save: this.savedProgress
      }),
      { intervalMs: 12000 }
    );
  }

  private persistProgress(): void {
    const acc = this.getAccuracy();
    this.savedProgress.bestScore = Math.max(this.savedProgress.bestScore, this.score);
    this.savedProgress.bestAccuracy = Math.max(this.savedProgress.bestAccuracy, acc);
    this.savedProgress.bestStreak = Math.max(this.savedProgress.bestStreak, this.maxStreak);
    void saveState('discourse_flow_save', this.savedProgress);
  }

  private refreshTitleBestRecord(): void {
    if (this.savedProgress.bestScore > 0) {
      this.titleBestRecord.textContent = `Best Score: ${this.savedProgress.bestScore} · Best Accuracy: ${this.savedProgress.bestAccuracy}% · Best Streak: ${this.savedProgress.bestStreak}`;
    } else {
      this.titleBestRecord.textContent = '6 SAT/ACT Passage Circuits · Drag or Tap Chips to Route';
    }
  }

  private bindEvents(): void {
    const btnStart = this.mustGet('btn-start');
    btnStart.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.startGame();
    });

    this.btnNextCircuit.addEventListener('click', () => {
      this.sound.playClick();
      this.nextLevel();
    });

    const btnReplay = this.mustGet('btn-replay');
    btnReplay.addEventListener('click', () => {
      this.sound.playClick();
      this.restart();
    });

    this.btnMute.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.toggleMute();
      this.syncMuteButton();
    });

    window.addEventListener('resize', () => {
      this.renderer.resize();
      this.measureNodeAnchors();
    });

    const boardWrap = document.querySelector('.circuit-board-wrap');
    boardWrap?.addEventListener('scroll', () => this.measureNodeAnchors(), { passive: true });

    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);

    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'm' || e.key === 'M') {
        this.sound.unlockAndStartBgm();
        this.sound.toggleMute();
        this.syncMuteButton();
        return;
      }

      if (this.subScreen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.startGame();
        return;
      }

      if (this.subScreen === 'summary' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.sound.playClick();
        this.nextLevel();
        return;
      }

      if (this.subScreen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.sound.playClick();
        this.restart();
        return;
      }

      if (this.subScreen === 'playing' && !this.lockInPendingTimeout) {
        const idx = Number(e.key) - 1;
        const passage = this.getCurrentPassage();
        if (idx >= 0 && idx < passage.trayChipIds.length) {
          this.sound.unlockAndStartBgm();
          this.submitChip(passage.trayChipIds[idx]);
        }
      }
    });
  }

  private syncMuteButton(): void {
    const muted = this.sound.isMuted();
    this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
    this.btnMute.setAttribute('aria-pressed', String(muted));
  }

  private getCurrentPassage(): PassageCircuit {
    return PASSAGE_CIRCUITS[Math.min(this.levelIndex, PASSAGE_CIRCUITS.length - 1)];
  }

  private getTargetSentences(passage: PassageCircuit): SentenceNodeData[] {
    return passage.sentences.filter((s) => s.isTarget);
  }

  private getActiveTargetSentence(): SentenceNodeData | null {
    const targets = this.getTargetSentences(this.getCurrentPassage());
    return targets.find((s) => !this.solvedSentenceIds.has(s.id)) ?? null;
  }

  private getAccuracy(): number {
    if (this.attempts === 0) return 100;
    return Math.round((this.correctPlacements / this.attempts) * 100);
  }

  public startGame(): void {
    if (this.lockInPendingTimeout !== null) {
      window.clearTimeout(this.lockInPendingTimeout);
      this.lockInPendingTimeout = null;
    }
    this.levelIndex = 0;
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.maxStreak = 0;
    this.attempts = 0;
    this.correctPlacements = 0;
    this.solvedSentenceIds.clear();

    this.subScreen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.summaryOverlay.classList.add('hidden');
    this.finalOverlay.classList.add('hidden');
    this.gameShell.classList.remove('hidden');

    this.renderCurrentPassage();
  }

  public restart(): void {
    this.startGame();
  }

  public nextLevel(): void {
    this.summaryOverlay.classList.add('hidden');
    if (this.levelIndex + 1 >= PASSAGE_CIRCUITS.length) {
      this.showFinalReport();
      return;
    }
    this.levelIndex += 1;
    this.solvedSentenceIds.clear();
    this.subScreen = 'playing';
    this.renderCurrentPassage();
  }

  private renderCurrentPassage(): void {
    const passage = this.getCurrentPassage();
    const targets = this.getTargetSentences(passage);
    const activeTarget = this.getActiveTargetSentence();
    const solvedCount = targets.filter((t) => this.solvedSentenceIds.has(t.id)).length;

    this.hudLevelCode.textContent = `CIRCUIT 0${this.levelIndex + 1} / 0${PASSAGE_CIRCUITS.length}`;
    this.hudDomain.textContent = passage.domain;
    this.hudTitle.textContent = passage.title;
    this.hudSocketProgress.textContent = `SOCKET ${Math.min(solvedCount + 1, targets.length)}/${targets.length}`;
    this.updateStatsHud();

    // Render sentence nodes
    this.circuitGrid.innerHTML = '';
    for (const s of passage.sentences) {
      const isSolved = this.solvedSentenceIds.has(s.id);
      const isActive = activeTarget?.id === s.id;
      const isLockedFutureTarget = Boolean(s.isTarget && !isSolved && !isActive);
      const isBeforeActive = activeTarget !== null && s.index === activeTarget.index - 1;
      const isAfterActive = activeTarget !== null && s.index === activeTarget.index + 1;

      const card = document.createElement('article');
      card.className = `sentence-node role-${s.role}`;
      card.dataset.sentenceId = s.id;
      if (s.isTarget && !isSolved) card.classList.add('unsolved');
      if (isActive) card.classList.add('active-target');
      if (isLockedFutureTarget) card.classList.add('locked-target');
      if (isBeforeActive || isAfterActive) card.classList.add('context-neighbor');

      // Header row
      const header = document.createElement('div');
      header.className = 'node-header';

      const idxGroup = document.createElement('div');
      idxGroup.className = 'node-index-group';

      const numBadge = document.createElement('span');
      numBadge.className = 'node-num';
      numBadge.textContent = `S${s.index + 1}`;
      idxGroup.appendChild(numBadge);

      if (isBeforeActive) {
        const ctx = document.createElement('span');
        ctx.className = 'context-tag';
        ctx.textContent = 'BEFORE';
        idxGroup.appendChild(ctx);
      } else if (isAfterActive) {
        const ctx = document.createElement('span');
        ctx.className = 'context-tag';
        ctx.textContent = 'AFTER';
        idxGroup.appendChild(ctx);
      } else if (isActive) {
        const ctx = document.createElement('span');
        ctx.className = 'context-tag';
        ctx.textContent = 'TARGET LINE';
        idxGroup.appendChild(ctx);
      }
      header.appendChild(idxGroup);

      // Role badge (hidden while unsolved target)
      if (!s.isTarget || isSolved) {
        const badge = document.createElement('span');
        badge.className = `role-badge ${s.role}`;
        badge.textContent = s.fixedLabel;
        header.appendChild(badge);
      }

      card.appendChild(header);

      // Sentence text
      const p = document.createElement('p');
      p.className = 'node-text';
      p.textContent = s.text;
      card.appendChild(p);

      // Socket slot for target sentences
      if (s.isTarget) {
        const slot = document.createElement('div');
        slot.className = 'socket-slot';
        if (isSolved && s.correctChipId) {
          const chip = FUNCTION_CHIPS[s.correctChipId];
          slot.classList.add(`solved-${chip.role}`);
          slot.innerHTML = `<span>LOCKED: ${chip.label.toUpperCase()}</span><span>${chip.shortCode}</span>`;
        } else if (isActive) {
          slot.classList.add('pulse');
          slot.innerHTML = `<span>OPEN SOCKET · DROP OR TAP CHIP</span><span>[ ? ]</span>`;
        } else {
          slot.innerHTML = `<span>QUEUED SOCKET · SOLVE PRIOR NODE</span><span>LOCKED</span>`;
        }
        card.appendChild(slot);
      }

      this.circuitGrid.appendChild(card);
    }

    // Render function chips tray
    this.renderChipTray(passage);

    // Update diagnostic console prompt
    if (activeTarget) {
      const beforeNum = activeTarget.index > 0 ? `S${activeTarget.index}` : null;
      const afterNum =
        activeTarget.index + 1 < passage.sentences.length ? `S${activeTarget.index + 2}` : null;
      const neighborStr = [beforeNum, afterNum].filter(Boolean).join(' and ');
      this.setDiagnostic(
        'neutral',
        'SCANNER READY',
        `Inspect ${neighborStr} to trace what underlined sentence S${activeTarget.index + 1} does structurally.`
      );
    }

    requestAnimationFrame(() => this.measureNodeAnchors());
  }

  private renderChipTray(passage: PassageCircuit): void {
    const usedChipIds = new Set<string>();
    for (const s of passage.sentences) {
      if (s.isTarget && this.solvedSentenceIds.has(s.id) && s.correctChipId) {
        usedChipIds.add(s.correctChipId);
      }
    }

    this.chipList.innerHTML = '';
    passage.trayChipIds.forEach((chipId, i) => {
      const chip = FUNCTION_CHIPS[chipId];
      if (!chip) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `function-chip role-${chip.role}`;
      btn.dataset.chipId = chip.id;
      if (usedChipIds.has(chip.id)) {
        btn.classList.add('used');
      }

      btn.innerHTML = `
        <div class="chip-top">
          <span class="chip-label">${chip.label}</span>
          <span class="chip-code">[${i + 1}] ${chip.shortCode}</span>
        </div>
        <div class="chip-desc">${chip.description}</div>
      `;

      btn.addEventListener('pointerdown', (e) => this.onChipPointerDown(e, chip.id, btn));
      this.chipList.appendChild(btn);
    });
  }

  private onChipPointerDown(e: PointerEvent, chipId: string, chipEl: HTMLElement): void {
    if (this.subScreen !== 'playing' || this.lockInPendingTimeout !== null) return;
    if (chipEl.classList.contains('used')) return;

    this.sound.unlockAndStartBgm();
    this.sound.playPickup();

    this.draggingChipId = chipId;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.pointerX = e.clientX;
    this.pointerY = e.clientY;
    this.dragMoved = false;

    const chip = FUNCTION_CHIPS[chipId];
    this.dragGhost.className = `function-chip role-${chip.role}`;
    this.dragGhost.innerHTML = `
      <div class="chip-top">
        <span class="chip-label">${chip.label}</span>
        <span class="chip-code">${chip.shortCode}</span>
      </div>
    `;
  }

  private onPointerMove = (e: PointerEvent): void => {
    this.pointerX = e.clientX;
    this.pointerY = e.clientY;
    if (!this.draggingChipId) return;

    const dist = Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY);
    if (dist > 7) {
      this.dragMoved = true;
      this.dragGhost.style.display = 'flex';
      this.dragGhost.style.left = `${e.clientX}px`;
      this.dragGhost.style.top = `${e.clientY}px`;

      const activeCard = this.getActiveTargetCardElement();
      let hovering = false;
      if (activeCard) {
        const rect = activeCard.getBoundingClientRect();
        hovering =
          e.clientX >= rect.left - 24 &&
          e.clientX <= rect.right + 24 &&
          e.clientY >= rect.top - 24 &&
          e.clientY <= rect.bottom + 24;
        activeCard.classList.toggle('drop-hover', hovering);
      }

      const chip = FUNCTION_CHIPS[this.draggingChipId];
      this.renderer.setDragPreview({
        fromX: this.dragStartX,
        fromY: this.dragStartY,
        toX: e.clientX,
        toY: e.clientY,
        role: chip.role,
        hoveringSocket: hovering
      });
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.draggingChipId) return;
    const chipId = this.draggingChipId;
    this.draggingChipId = null;

    this.dragGhost.style.display = 'none';
    this.renderer.setDragPreview(null);

    const activeCard = this.getActiveTargetCardElement();
    activeCard?.classList.remove('drop-hover');

    if (!this.dragMoved) {
      // Quick click / tap -> snap directly into the active socket
      this.submitChip(chipId);
      return;
    }

    // Drag release: check if dropped on or near the active target card
    if (activeCard) {
      const rect = activeCard.getBoundingClientRect();
      const hit =
        e.clientX >= rect.left - 34 &&
        e.clientX <= rect.right + 34 &&
        e.clientY >= rect.top - 34 &&
        e.clientY <= rect.bottom + 34;
      if (hit) {
        this.submitChip(chipId);
      }
    }
  };

  private getActiveTargetCardElement(): HTMLElement | null {
    const active = this.getActiveTargetSentence();
    if (!active) return null;
    return this.circuitGrid.querySelector(`[data-sentence-id="${active.id}"]`) as HTMLElement | null;
  }

  public submitChip(chipId: string): boolean {
    if (this.subScreen !== 'playing' || this.lockInPendingTimeout !== null) return false;
    const active = this.getActiveTargetSentence();
    if (!active) return false;

    this.attempts += 1;
    const cardEl = this.getActiveTargetCardElement();
    const rect = cardEl?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.4;
    const cy = rect ? rect.top + rect.height * 0.5 : window.innerHeight * 0.5;

    if (active.correctChipId === chipId) {
      // Correct placement!
      this.correctPlacements += 1;
      this.streak += 1;
      this.maxStreak = Math.max(this.maxStreak, this.streak);
      this.score += 100 + Math.min(this.streak - 1, 5) * 25;
      this.solvedSentenceIds.add(active.id);

      const chip = FUNCTION_CHIPS[chipId];
      this.renderer.triggerSnapPulse(cx, cy, chip.role);
      if (navigator.vibrate) navigator.vibrate(15);

      const passage = this.getCurrentPassage();
      const remaining = this.getActiveTargetSentence();

      if (!remaining) {
        // Passage circuit complete! Trigger full-circuit lock-in!
        this.sound.playLockIn();
        this.renderCurrentPassage();
        this.setDiagnostic(
          'success',
          'CIRCUIT LOCKED',
          `All logic traces verified for "${passage.title}"! Generating analytical summary report...`
        );
        this.renderer.triggerCircuitLockIn();

        if (!this.savedProgress.completedIds.includes(passage.id)) {
          this.savedProgress.completedIds.push(passage.id);
        }
        this.persistProgress();

        this.lockInPendingTimeout = window.setTimeout(() => {
          this.lockInPendingTimeout = null;
          this.showSummaryReport(passage);
        }, 820);
      } else {
        this.sound.playSnap();
        this.renderCurrentPassage();
        this.setDiagnostic(
          'success',
          'NODE LOCKED',
          `${chip.label} verified! Current routed forward—now inspect S${remaining.index + 1}.`
        );
      }

      this.updateStatsHud();
      return true;
    } else {
      // Wrong chip -> Warning Spark + Bounce Back + Logical Hint
      this.streak = 0;
      this.lives = Math.max(1, this.lives); // Educational mode never locks the player out
      this.sound.playSpark();
      this.renderer.triggerWarningSpark(cx, cy);
      if (navigator.vibrate) navigator.vibrate([20, 30, 20]);

      if (cardEl) {
        cardEl.classList.remove('shake');
        void cardEl.offsetWidth;
        cardEl.classList.add('shake');
      }

      const chipBtn = this.chipList.querySelector(`[data-chip-id="${chipId}"]`) as HTMLElement | null;
      if (chipBtn) {
        chipBtn.classList.remove('bounce-back');
        void chipBtn.offsetWidth;
        chipBtn.classList.add('bounce-back');
      }

      const hint = active.hints?.[chipId] ?? active.defaultHint ?? 'Re-check the sentences immediately before and after the target line.';
      this.setDiagnostic('warn', 'WARNING SPARK · HINT', hint);
      this.updateStatsHud();
      return false;
    }
  }

  private setDiagnostic(mode: 'neutral' | 'warn' | 'success', status: string, text: string): void {
    this.diagnosticBox.classList.remove('warn', 'success');
    if (mode === 'warn') this.diagnosticBox.classList.add('warn');
    if (mode === 'success') this.diagnosticBox.classList.add('success');
    this.diagnosticStatus.textContent = status;
    this.diagnosticText.textContent = text;
    this.diagnosticTitle.textContent = mode === 'warn' ? 'LOGICAL HINT' : 'SCANNER DIAGNOSTIC';
  }

  private updateStatsHud(): void {
    this.hudScore.textContent = String(this.score);
    this.hudAccuracy.textContent = `${this.getAccuracy()}%`;
    this.hudStreak.textContent = String(this.streak);
    this.hudStreak.classList.toggle('streak-hot', this.streak >= 2);
  }

  private showSummaryReport(passage: PassageCircuit): void {
    this.subScreen = 'summary';
    this.summaryCode.textContent = `${passage.code} · ${passage.domain}`;
    this.summaryTitle.textContent = passage.title;
    this.summaryThesis.textContent = passage.overallBlueprint;

    this.summaryFlowSteps.innerHTML = '';
    for (const s of passage.sentences) {
      const row = document.createElement('div');
      row.className = 'flow-step';
      row.innerHTML = `
        <span class="flow-step-num">S${s.index + 1}</span>
        <span class="role-badge ${s.role}">${s.fixedLabel}</span>
        <span class="flow-step-note">${s.analysisNote}</span>
      `;
      this.summaryFlowSteps.appendChild(row);
    }

    const isLast = this.levelIndex + 1 >= PASSAGE_CIRCUITS.length;
    this.btnNextCircuit.textContent = isLast ? 'VIEW FINAL DIAGNOSTIC' : 'NEXT CIRCUIT';
    this.summaryOverlay.classList.remove('hidden');
  }

  private showFinalReport(): void {
    this.subScreen = 'gameover';
    const acc = this.getAccuracy();
    let rank = 'DISCOURSE ANALYST';
    if (acc >= 92) rank = 'LEAD DISCOURSE ARCHITECT';
    else if (acc >= 78) rank = 'SENIOR CIRCUIT ANALYST';

    this.finalRank.textContent = rank;
    this.finalScore.textContent = String(this.score);
    this.finalAccuracy.textContent = `${acc}%`;
    this.finalStreak.textContent = String(this.maxStreak);

    this.persistProgress();
    this.finalOverlay.classList.remove('hidden');
  }

  private measureNodeAnchors(): void {
    if (this.subScreen === 'title') {
      this.renderer.setNodeAnchors([]);
      return;
    }
    const passage = this.getCurrentPassage();
    const active = this.getActiveTargetSentence();
    const anchors: NodeAnchor[] = [];

    for (const s of passage.sentences) {
      const el = this.circuitGrid.querySelector(`[data-sentence-id="${s.id}"]`) as HTMLElement | null;
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      anchors.push({
        id: s.id,
        index: s.index,
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
        width: rect.width,
        height: rect.height,
        role: s.role,
        isTarget: Boolean(s.isTarget),
        isSolved: this.solvedSentenceIds.has(s.id),
        isActiveTarget: active?.id === s.id
      });
    }
    this.renderer.setNodeAnchors(anchors);
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number): boolean => pressed(idx) && !this.gamepadPrevButtons[idx];

    if (this.subScreen === 'title' && (justPressed(0) || justPressed(9))) {
      this.sound.unlockAndStartBgm();
      this.startGame();
    } else if (this.subScreen === 'summary' && (justPressed(0) || justPressed(9))) {
      this.nextLevel();
    } else if (this.subScreen === 'gameover' && (justPressed(0) || justPressed(9))) {
      this.restart();
    } else if (this.subScreen === 'playing') {
      const passage = this.getCurrentPassage();
      // Map face buttons A(0), B(1), X(2), Y(3) to the 4 chips
      for (let i = 0; i < Math.min(4, passage.trayChipIds.length); i++) {
        if (justPressed(i)) {
          this.submitChip(passage.trayChipIds[i]);
        }
      }
    }

    this.gamepadPrevButtons = pad.buttons.map((b) => b.pressed);
  }

  private loop = (now: number): void => {
    const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = now;

    if (!this.paused) {
      this.pollGamepad();
      this.renderer.step(dt);
      this.renderer.render();
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private getStateSnapshot(): GameStateSnapshot {
    const passage = this.getCurrentPassage();
    const targets = this.getTargetSentences(passage);
    const active = this.getActiveTargetSentence();
    const solvedCount = targets.filter((t) => this.solvedSentenceIds.has(t.id)).length;
    const contractScreen: 'title' | 'playing' | 'gameover' =
      this.subScreen === 'title'
        ? 'title'
        : this.subScreen === 'gameover'
          ? 'gameover'
          : 'playing';

    return {
      screen: contractScreen,
      subScreen: this.subScreen,
      score: this.score,
      lives: this.lives,
      streak: this.streak,
      maxStreak: this.maxStreak,
      attempts: this.attempts,
      correctPlacements: this.correctPlacements,
      accuracy: this.getAccuracy(),
      levelIndex: this.levelIndex,
      totalLevels: PASSAGE_CIRCUITS.length,
      activeSocketIndex: active ? active.index : -1,
      solvedSocketsInLevel: solvedCount,
      totalSocketsInLevel: targets.length,
      muted: this.sound.isMuted(),
      player: { x: Math.round(this.pointerX), y: Math.round(this.pointerY) }
    };
  }

  private registerWindowHandle(): void {
    const handle: GameHandle = {
      get state() {
        return game.getStateSnapshot();
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.renderer.step(dt);
        }
        this.renderer.render();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastFrameTime = performance.now();
      },
      startGame: () => this.startGame(),
      submitChip: (chipId: string) => this.submitChip(chipId),
      nextLevel: () => this.nextLevel(),
      restart: () => this.restart()
    };

    const game = this;
    window.game = handle;
  }
}

document.fonts.ready.then(() => {
  new DiscourseFlowRouterGame();
});
