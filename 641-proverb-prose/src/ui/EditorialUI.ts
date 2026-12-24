import type { GameStateSnapshot, RoundData, ScenarioSlipData } from '../types';

export interface EditorialUICallbacks {
  onStartGame: () => void;
  onNextRound: () => void;
  onRetryRound: () => void;
  onRestartAll: () => void;
  onAttemptMatch: (slipId: string, cardId: string, dropX: number, dropY: number) => void;
  onActivateCoffee: (btnX: number, btnY: number) => void;
  onToggleMute: () => void;
  onSelectSlipSound: () => void;
}

export class EditorialUI {
  private callbacks: EditorialUICallbacks;
  private selectedSlipId: string | null = null;
  private draggingSlipId: string | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private isDragging = false;
  private hoveredCardId: string | null = null;
  private activeSlipsMap = new Map<string, ScenarioSlipData>();

  // Cached DOM references
  private hudBar = document.getElementById('hud-bar')!;
  private workspace = document.getElementById('workspace')!;
  private feedbackRibbon = document.getElementById('feedback-ribbon')!;
  private feedbackText = document.getElementById('feedback-text')!;
  private slipsList = document.getElementById('slips-list')!;
  private cardsGrid = document.getElementById('cards-grid')!;
  private dragGhost = document.getElementById('drag-ghost')!;

  private hudRoundNum = document.getElementById('hud-round-num')!;
  private hudRoundTitle = document.getElementById('hud-round-title')!;
  private hudTimerPill = document.getElementById('hud-timer-pill')!;
  private hudTimerVal = document.getElementById('hud-timer-val')!;
  private hudTimerFill = document.getElementById('hud-timer-fill')!;
  private hudSlowTag = document.getElementById('hud-slow-tag')!;
  private hudStrikes = document.getElementById('hud-strikes')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudStreak = document.getElementById('hud-streak')!;
  private slipsRemainingLabel = document.getElementById('slips-remaining-label')!;
  private controlHintLabel = document.getElementById('control-hint-label')!;

  private btnCoffee = document.getElementById('btn-coffee') as HTMLButtonElement;
  private coffeeLabel = document.getElementById('coffee-label')!;
  private coffeeSub = document.getElementById('coffee-sub')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private overlayTitle = document.getElementById('overlay-title')!;
  private overlayRoundComplete = document.getElementById('overlay-round-complete')!;
  private overlayRejected = document.getElementById('overlay-rejected')!;
  private overlayVictory = document.getElementById('overlay-victory')!;

  constructor(callbacks: EditorialUICallbacks) {
    this.callbacks = callbacks;
    this.bindStaticControls();
    this.bindGlobalPointerEvents();
    this.applyDeviceCopy();
  }

  private applyDeviceCopy(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    const titleHint = document.getElementById('title-controls-hint');
    if (isTouch) {
      this.controlHintLabel.textContent = 'Drag slip to card, or tap both';
      if (titleHint) {
        titleHint.textContent = 'Drag & drop slips onto cards, or tap to pair · Tap Coffee Boost to slow time';
      }
    }
  }

  private bindStaticControls(): void {
    document.getElementById('btn-start')?.addEventListener('click', () => {
      this.callbacks.onStartGame();
    });
    document.getElementById('btn-next-round')?.addEventListener('click', () => {
      this.callbacks.onNextRound();
    });
    document.getElementById('btn-retry-round')?.addEventListener('click', () => {
      this.callbacks.onRetryRound();
    });
    document.getElementById('btn-restart-all')?.addEventListener('click', () => {
      this.callbacks.onRestartAll();
    });
    document.getElementById('btn-play-again')?.addEventListener('click', () => {
      this.callbacks.onRestartAll();
    });

    this.btnCoffee.addEventListener('click', () => {
      const rect = this.btnCoffee.getBoundingClientRect();
      this.callbacks.onActivateCoffee(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
    });

    this.btnMute.addEventListener('click', () => {
      this.callbacks.onToggleMute();
    });
  }

  private bindGlobalPointerEvents(): void {
    window.addEventListener('pointermove', (e: PointerEvent) => {
      if (!this.draggingSlipId) return;
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (!this.isDragging && Math.hypot(dx, dy) > 8) {
        this.isDragging = true;
        this.beginVisualDrag(this.draggingSlipId, e.clientX, e.clientY);
      }
      if (this.isDragging) {
        this.dragGhost.style.left = `${e.clientX}px`;
        this.dragGhost.style.top = `${e.clientY}px`;
        this.updateHoveredCard(e.clientX, e.clientY);
      }
    });

    const finishDrag = (e: PointerEvent) => {
      if (!this.draggingSlipId) return;
      const slipId = this.draggingSlipId;
      const wasDragging = this.isDragging;
      this.draggingSlipId = null;
      this.isDragging = false;
      this.dragGhost.classList.add('hidden');
      this.clearDragSourceStyling();

      if (wasDragging) {
        const cardEl = this.findCardAtPoint(e.clientX, e.clientY);
        this.clearHoveredCard();
        if (cardEl && !cardEl.classList.contains('solved')) {
          const cardId = cardEl.dataset.cardId!;
          const rect = cardEl.getBoundingClientRect();
          this.selectedSlipId = null;
          this.refreshSlipSelectionUI();
          this.callbacks.onAttemptMatch(slipId, cardId, rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
        }
      } else {
        // Treat as a tap/click to select this slip
        this.selectedSlipId = this.selectedSlipId === slipId ? null : slipId;
        this.callbacks.onSelectSlipSound();
        this.refreshSlipSelectionUI();
      }
    };

    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
  }

  private beginVisualDrag(slipId: string, x: number, y: number): void {
    const slip = this.activeSlipsMap.get(slipId);
    if (!slip) return;
    this.callbacks.onSelectSlipSound();
    this.dragGhost.innerHTML = `<div style="font-size:11px;color:#c4573a;margin-bottom:3px;">${slip.contextTag}</div><div>${slip.promptText}</div>`;
    this.dragGhost.style.left = `${x}px`;
    this.dragGhost.style.top = `${y}px`;
    this.dragGhost.classList.remove('hidden');

    const sourceEl = this.slipsList.querySelector(`[data-slip-id="${slipId}"]`);
    sourceEl?.classList.add('dragging-source');
  }

  private clearDragSourceStyling(): void {
    this.slipsList.querySelectorAll('.dragging-source').forEach((el) => el.classList.remove('dragging-source'));
  }

  private findCardAtPoint(x: number, y: number): HTMLElement | null {
    const el = document.elementFromPoint(x, y) as HTMLElement | null;
    if (!el) return null;
    return el.closest('.idiom-card') as HTMLElement | null;
  }

  private updateHoveredCard(x: number, y: number): void {
    const cardEl = this.findCardAtPoint(x, y);
    const nextId = cardEl && !cardEl.classList.contains('solved') ? cardEl.dataset.cardId ?? null : null;
    if (nextId === this.hoveredCardId) return;
    this.clearHoveredCard();
    this.hoveredCardId = nextId;
    if (cardEl && nextId) {
      cardEl.classList.add('drop-hover');
    }
  }

  private clearHoveredCard(): void {
    this.cardsGrid.querySelectorAll('.drop-hover').forEach((el) => el.classList.remove('drop-hover'));
    this.hoveredCardId = null;
  }

  private refreshSlipSelectionUI(): void {
    this.slipsList.querySelectorAll('.scenario-slip').forEach((el) => {
      const htmlEl = el as HTMLElement;
      htmlEl.classList.toggle('selected', htmlEl.dataset.slipId === this.selectedSlipId);
    });
    if (this.selectedSlipId) {
      this.controlHintLabel.textContent = 'Now click or tap the matching idiom card!';
    } else {
      const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
      this.controlHintLabel.textContent = isTouch
        ? 'Drag slip to card, or tap both'
        : 'Drag a slip onto a card (or click both)';
    }
  }

  updateTitleBestScore(bestScore: number): void {
    const el = document.getElementById('title-best-score');
    if (el) {
      el.textContent = bestScore > 0 ? `Best Editorial Score: ${bestScore}` : '';
    }
  }

  setMuteVisual(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Muted' : 'Sound';
    this.btnMute.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
  }

  renderRound(round: RoundData, matchedSlipIds: Set<string>, solvedCardIds: Set<string>): void {
    this.workspace.classList.remove('crumpling');
    this.selectedSlipId = null;
    this.draggingSlipId = null;
    this.isDragging = false;
    this.dragGhost.classList.add('hidden');
    this.activeSlipsMap.clear();

    this.hudRoundNum.textContent = `Round ${round.number} / 5`;
    this.hudRoundTitle.textContent = round.title;

    // Render scenario slips
    this.slipsList.innerHTML = '';
    for (const slip of round.slips) {
      this.activeSlipsMap.set(slip.id, slip);
      const div = document.createElement('article');
      div.className = 'scenario-slip';
      if (matchedSlipIds.has(slip.id)) div.classList.add('matched');
      div.dataset.slipId = slip.id;
      div.setAttribute('tabindex', '0');

      const literalHtml = slip.literalTrapNote
        ? `<div class="slip-literal-note">${slip.literalTrapNote}</div>`
        : '';

      div.innerHTML = `
        <div class="slip-meta-row">
          <span class="slip-context-tag">${slip.contextTag}</span>
          <span class="slip-target-reg ${slip.targetRegister}">${slip.targetRegisterLabel}</span>
        </div>
        <div class="slip-text">${slip.promptText}</div>
        ${literalHtml}
      `;

      div.addEventListener('pointerdown', (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        this.draggingSlipId = slip.id;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.isDragging = false;
      });

      this.slipsList.appendChild(div);
    }

    // Render illustrated idiom cards
    this.cardsGrid.innerHTML = '';
    for (const card of round.cards) {
      const btn = document.createElement('div');
      btn.className = 'idiom-card';
      if (solvedCardIds.has(card.id)) btn.classList.add('solved');
      btn.dataset.cardId = card.id;
      btn.setAttribute('role', 'button');
      btn.setAttribute('tabindex', '0');

      const statusHtml = solvedCardIds.has(card.id)
        ? `<span class="card-solved-stamp">✓ Matched</span>`
        : `<span>Drop slip here</span>`;

      btn.innerHTML = `
        <div class="card-top">
          <div class="card-illus-box">
            <img src="assets/sprites/${card.illustration}.png" alt="${card.idiom} illustration" />
          </div>
          <div class="card-title-col">
            <div class="card-idiom-title">${card.idiom}</div>
            <span class="register-badge ${card.register}">${card.registerLabel}</span>
          </div>
        </div>
        <div class="card-equiv">
          <strong>${card.internationalOrigin}:</strong> ${card.internationalEquiv}
        </div>
        <div class="card-status-strip">
          <span>${card.meaningHint}</span>
          ${statusHtml}
        </div>
      `;

      btn.addEventListener('click', () => {
        if (btn.classList.contains('solved')) return;
        if (!this.selectedSlipId) {
          this.setFeedback('Select or drag a Manuscript Slip on the left first, then drop it on this idiom card.', 'neutral');
          return;
        }
        const rect = btn.getBoundingClientRect();
        const slipId = this.selectedSlipId;
        this.selectedSlipId = null;
        this.refreshSlipSelectionUI();
        this.callbacks.onAttemptMatch(slipId, card.id, rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
      });

      this.cardsGrid.appendChild(btn);
    }

    this.updateRemainingSlips(round.slips.length - matchedSlipIds.size);
    this.setFeedback(round.subtitle, 'neutral');
    this.refreshSlipSelectionUI();
  }

  markMatched(slipId: string, cardId: string, remainingSlips: number): void {
    const slipEl = this.slipsList.querySelector(`[data-slip-id="${slipId}"]`);
    slipEl?.classList.add('matched');

    const cardEl = this.cardsGrid.querySelector(`[data-card-id="${cardId}"]`);
    if (cardEl) {
      cardEl.classList.add('solved');
      const statusStrip = cardEl.querySelector('.card-status-strip');
      if (statusStrip) {
        const lastSpan = statusStrip.lastElementChild;
        if (lastSpan) {
          lastSpan.outerHTML = `<span class="card-solved-stamp">✓ Published</span>`;
        }
      }
    }
    this.updateRemainingSlips(remainingSlips);
  }

  shakeCardError(cardId: string): void {
    const cardEl = this.cardsGrid.querySelector(`[data-card-id="${cardId}"]`) as HTMLElement | null;
    if (!cardEl) return;
    cardEl.classList.remove('shake-error');
    void cardEl.offsetWidth;
    cardEl.classList.add('shake-error');
    window.setTimeout(() => cardEl.classList.remove('shake-error'), 400);
  }

  triggerPaperCrumple(): void {
    this.workspace.classList.add('crumpling');
  }

  private updateRemainingSlips(remaining: number): void {
    this.slipsRemainingLabel.textContent = remaining === 1 ? '1 slip left' : `${remaining} slips left`;
  }

  setFeedback(message: string, tone: 'neutral' | 'ok' | 'err' | 'boost'): void {
    this.feedbackRibbon.classList.remove('ok', 'err', 'boost');
    if (tone !== 'neutral') {
      this.feedbackRibbon.classList.add(tone);
    }
    this.feedbackText.textContent = message;
  }

  syncHud(state: GameStateSnapshot): void {
    const secs = Math.max(0, Math.ceil(state.timeLeft));
    this.hudTimerVal.textContent = `${secs}s`;
    const pct = Math.max(0, Math.min(100, (state.timeLeft / Math.max(1, state.timeLimit)) * 100));
    this.hudTimerFill.style.width = `${pct}%`;

    const isBoosted = state.coffeeActiveRemaining > 0;
    const isUrgent = !isBoosted && state.timeLeft <= 15 && state.screen === 'playing';
    this.hudTimerPill.classList.toggle('boosted', isBoosted);
    this.hudTimerPill.classList.toggle('urgent', isUrgent);
    this.hudSlowTag.classList.toggle('hidden', !isBoosted);

    const dots = this.hudStrikes.querySelectorAll('.strike-dot');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('used', idx < state.strikes);
    });

    this.hudScore.textContent = String(state.score);
    this.hudStreak.textContent = String(state.streak);

    // Coffee Boost button state
    if (isBoosted) {
      this.btnCoffee.disabled = true;
      this.btnCoffee.classList.remove('ready');
      this.btnCoffee.classList.add('active-boost');
      this.coffeeLabel.textContent = `Brewing ${Math.ceil(state.coffeeActiveRemaining)}s`;
      this.coffeeSub.textContent = 'Timer 0.35× speed';
    } else if (state.coffeeCups > 0) {
      this.btnCoffee.disabled = false;
      this.btnCoffee.classList.add('ready');
      this.btnCoffee.classList.remove('active-boost');
      this.coffeeLabel.textContent = `Coffee Boost (×${state.coffeeCups})`;
      this.coffeeSub.textContent = 'Click or [C] to slow time';
    } else {
      this.btnCoffee.disabled = true;
      this.btnCoffee.classList.remove('ready', 'active-boost');
      this.coffeeLabel.textContent = 'Coffee Boost';
      this.coffeeSub.textContent = `Charge ${state.coffeeCharge}/2`;
    }
  }

  showScreen(
    screen: GameStateSnapshot['screen'],
    modalData?: {
      roundNumber?: number;
      roundTitle?: string;
      timeBonus?: number;
      accuracy?: number;
      score?: number;
      bestScore?: number;
      rejectionReason?: string;
      rank?: string;
    }
  ): void {
    const playingVisible = screen === 'playing';
    this.hudBar.classList.toggle('hidden', screen === 'title');
    this.workspace.classList.toggle('hidden', screen === 'title');
    this.feedbackRibbon.classList.toggle('hidden', screen === 'title');

    this.overlayTitle.classList.toggle('hidden', screen !== 'title');
    this.overlayRoundComplete.classList.toggle('hidden', screen !== 'round_complete');
    this.overlayRejected.classList.toggle('hidden', screen !== 'gameover');
    this.overlayVictory.classList.toggle('hidden', screen !== 'victory');

    if (!playingVisible) {
      this.dragGhost.classList.add('hidden');
      this.draggingSlipId = null;
      this.isDragging = false;
    }

    if (screen === 'round_complete' && modalData) {
      document.getElementById('rc-title')!.textContent = `Round ${modalData.roundNumber} Published!`;
      document.getElementById('rc-summary')!.textContent = `"${modalData.roundTitle}" passed editorial proof with crisp register and natural cross-cultural phrasing.`;
      document.getElementById('rc-time-bonus')!.textContent = `+${modalData.timeBonus ?? 0}`;
      document.getElementById('rc-accuracy')!.textContent = `${modalData.accuracy ?? 100}%`;
      document.getElementById('rc-total-score')!.textContent = String(modalData.score ?? 0);
    }

    if (screen === 'gameover' && modalData) {
      document.getElementById('rej-reason')!.textContent =
        modalData.rejectionReason ?? 'Your manuscript crumpled into sad confetti before going to print.';
      document.getElementById('rej-round')!.textContent = `${modalData.roundNumber ?? 1} / 5`;
      document.getElementById('rej-score')!.textContent = String(modalData.score ?? 0);
      document.getElementById('rej-best')!.textContent = String(modalData.bestScore ?? 0);
    }

    if (screen === 'victory' && modalData) {
      document.getElementById('vic-score')!.textContent = String(modalData.score ?? 0);
      document.getElementById('vic-rank')!.textContent = modalData.rank ?? 'Chief Editor';
      document.getElementById('vic-best')!.textContent = String(modalData.bestScore ?? 0);
    }
  }
}
