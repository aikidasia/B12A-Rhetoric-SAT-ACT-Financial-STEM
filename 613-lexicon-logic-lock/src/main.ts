import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { LabAudio } from './audio';
import { LabCanvasFx } from './canvasFx';
import { PASSAGES } from './passages';
import type {
  GameStateSnapshot,
  LogicDirection,
  PaceMode,
  PassageItem,
  RoundRecord,
  SavedStats,
  ScreenState,
  StepPhase,
  VocabChoice,
} from './types';

const PACE_SECONDS: Record<PaceMode, number> = {
  calm: 65,
  standard: 50,
  blitz: 35,
};

const DEFAULT_SAVED: SavedStats = {
  highScore: 0,
  sessionsCompleted: 0,
  bestAccuracy: 0,
};

class LexiconLogicLockGame {
  private audio: LabAudio;
  private fx: LabCanvasFx;
  private fxCanvas: HTMLCanvasElement;
  private fxCtx: CanvasRenderingContext2D;

  // Game state
  private screen: ScreenState = 'title';
  private paceMode: PaceMode = 'standard';
  private deck: PassageItem[] = [];
  private roundIndex = 0;
  private step: StepPhase = 'clue';
  private score = 0;
  private confidence = 70;
  private streak = 0;
  private maxStreak = 0;
  private timeLeft = 50;
  private maxTime = 50;
  private paused = false;
  private saved: SavedStats = { ...DEFAULT_SAVED };

  // Per-round tracking
  private roundMistakes = 0;
  private eliminatedIds = new Set<string>();
  private revealedReasons = new Map<string, string>();
  private lockedClueId: string | null = null;
  private chosenDirection: LogicDirection | null = null;
  private lockedChoiceId: string | null = null;
  private step1IdleTime = 0;
  private autoPulseTriggered = false;
  private lastTickSecond = -1;
  private records: RoundRecord[] = [];

  // DOM references
  private hudBar = document.getElementById('hud-bar') as HTMLElement;
  private screenTitle = document.getElementById('screen-title') as HTMLElement;
  private screenPlay = document.getElementById('screen-play') as HTMLElement;
  private screenSummary = document.getElementById('screen-summary') as HTMLElement;

  private hudRound = document.getElementById('hud-round') as HTMLElement;
  private hudConfidencePct = document.getElementById('hud-confidence-pct') as HTMLElement;
  private hudBoostBadge = document.getElementById('hud-boost-badge') as HTMLElement;
  private confidenceFill = document.getElementById('confidence-fill') as HTMLElement;
  private hudScore = document.getElementById('hud-score') as HTMLElement;
  private hudStreak = document.getElementById('hud-streak') as HTMLElement;
  private hudTimer = document.getElementById('hud-timer') as HTMLElement;
  private clockPill = document.getElementById('clock-pill') as HTMLElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private muteIcon = document.getElementById('mute-icon') as HTMLElement;

  private stepPills = [
    document.getElementById('step-pill-1') as HTMLElement,
    document.getElementById('step-pill-2') as HTMLElement,
    document.getElementById('step-pill-3') as HTMLElement,
  ];

  private passageDomain = document.getElementById('passage-domain') as HTMLElement;
  private passageDifficulty = document.getElementById('passage-difficulty') as HTMLElement;
  private passageTitle = document.getElementById('passage-title') as HTMLElement;
  private passageBody = document.getElementById('passage-body') as HTMLElement;
  private btnMagnifier = document.getElementById('btn-magnifier') as HTMLButtonElement;
  private feedbackBar = document.getElementById('feedback-bar') as HTMLElement;
  private feedbackBadge = document.getElementById('feedback-badge') as HTMLElement;
  private feedbackText = document.getElementById('feedback-text') as HTMLElement;
  private btnNext = document.getElementById('btn-next') as HTMLButtonElement;

  private directionPanel = document.getElementById('direction-panel') as HTMLElement;
  private dirStatus = document.getElementById('dir-status') as HTMLElement;
  private dirButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.dir-btn'));

  private vocabPanel = document.getElementById('vocab-panel') as HTMLElement;
  private vocabStatus = document.getElementById('vocab-status') as HTMLElement;
  private vocabGrid = document.getElementById('vocab-grid') as HTMLElement;

  private titleRecords = document.getElementById('title-records') as HTMLElement;
  private recHighScore = document.getElementById('rec-high-score') as HTMLElement;
  private recBestAcc = document.getElementById('rec-best-acc') as HTMLElement;

  private sumScore = document.getElementById('sum-score') as HTMLElement;
  private sumAccuracy = document.getElementById('sum-accuracy') as HTMLElement;
  private sumPace = document.getElementById('sum-pace') as HTMLElement;
  private sumStreak = document.getElementById('sum-streak') as HTMLElement;
  private sumNewBest = document.getElementById('sum-new-best') as HTMLElement;
  private summaryLog = document.getElementById('summary-log') as HTMLElement;

  private rafId = 0;
  private lastTimestamp = 0;

  constructor() {
    const bgCanvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    this.fxCanvas = document.getElementById('fx-canvas') as HTMLCanvasElement;
    const fxCtx = this.fxCanvas.getContext('2d');
    if (!fxCtx) throw new Error('Could not initialize overlay FX canvas context');
    this.fxCtx = fxCtx;

    this.audio = new LabAudio();
    this.fx = new LabCanvasFx(bgCanvas);
    this.syncOverlayCanvasSize();

    this.bindEvents();
    this.hydrateSavedStats();
    this.registerWindowHandle();

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private async hydrateSavedStats(): Promise<void> {
    const raw = await loadState<SavedStats>('lexicon_logic_stats', DEFAULT_SAVED);
    this.saved = {
      highScore: Number.isFinite(raw?.highScore) ? raw.highScore : 0,
      sessionsCompleted: Number.isFinite(raw?.sessionsCompleted) ? raw.sessionsCompleted : 0,
      bestAccuracy: Number.isFinite(raw?.bestAccuracy) ? raw.bestAccuracy : 0,
    };
    this.updateTitleRecords();
    this.updateMuteButton();
  }

  private updateTitleRecords(): void {
    if (this.saved.highScore > 0) {
      this.titleRecords.classList.remove('hidden');
      this.recHighScore.textContent = String(this.saved.highScore);
      this.recBestAcc.textContent = `${this.saved.bestAccuracy}%`;
    }
  }

  private syncOverlayCanvasSize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.fxCanvas.width = Math.floor(w * dpr);
    this.fxCanvas.height = Math.floor(h * dpr);
    this.fxCanvas.style.width = `${w}px`;
    this.fxCanvas.style.height = `${h}px`;
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.fx.resize();
      this.syncOverlayCanvasSize();
      this.refreshLogicArrow(false);
    });

    this.passageBody.addEventListener('scroll', () => {
      this.refreshLogicArrow(false);
    });

    document.getElementById('app')?.addEventListener('scroll', () => {
      this.refreshLogicArrow(false);
    });

    // Pace selector
    document.querySelectorAll<HTMLButtonElement>('.pace-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlock();
        const mode = btn.dataset.pace as PaceMode | undefined;
        if (mode && PACE_SECONDS[mode]) {
          this.paceMode = mode;
          document.querySelectorAll('.pace-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
        }
      });
    });

    // Primary Start / Play Again / Title buttons
    document.getElementById('btn-start')?.addEventListener('click', () => {
      this.audio.unlock();
      this.startSession(this.paceMode);
    });

    document.getElementById('btn-play-again')?.addEventListener('click', () => {
      this.audio.unlock();
      this.startSession(this.paceMode);
    });

    document.getElementById('btn-back-title')?.addEventListener('click', () => {
      this.audio.unlock();
      this.showTitle();
    });

    // Mute toggle
    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    // Magnifier pulse hint
    this.btnMagnifier.addEventListener('click', () => {
      this.audio.unlock();
      this.triggerMagnifierPulse(true);
    });

    // Direction prediction buttons
    this.dirButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlock();
        const dir = btn.dataset.dir as LogicDirection | undefined;
        if (dir) this.handleDirectionChoice(dir, btn);
      });
    });

    // Next passage button
    this.btnNext.addEventListener('click', () => {
      this.audio.unlock();
      this.advanceRound();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlock();
        this.startSession(this.paceMode);
        return;
      }

      if (this.screen !== 'playing') return;

      if (this.step === 'clue' && (e.key === 'm' || e.key === 'M')) {
        this.audio.unlock();
        this.triggerMagnifierPulse(true);
      } else if (this.step === 'direction') {
        if (e.key === '1' || e.key === '+') {
          this.handleDirectionChoice('positive', this.dirButtons[0]);
        } else if (e.key === '2' || e.key === '-') {
          this.handleDirectionChoice('negative', this.dirButtons[1]);
        } else if (e.key === '3' || e.key === '=') {
          this.handleDirectionChoice('neutral', this.dirButtons[2]);
        }
      } else if ((this.step === 'resolved' || this.step === 'timeout') && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.advanceRound();
      }
    });
  }

  private updateMuteButton(): void {
    const muted = this.audio.isMuted();
    this.btnMute.classList.toggle('muted', muted);
    this.muteIcon.textContent = muted ? 'MUTED' : 'SFX ON';
  }

  private showTitle(): void {
    this.screen = 'title';
    this.fx.clearLogicArrow();
    this.fx.setUrgency(0);
    this.hudBar.classList.add('hidden');
    this.screenPlay.classList.add('hidden');
    this.screenSummary.classList.add('hidden');
    this.screenTitle.classList.remove('hidden');
    this.updateTitleRecords();
  }

  public startSession(mode: PaceMode = this.paceMode): void {
    this.paceMode = mode;
    this.maxTime = PACE_SECONDS[mode];
    this.deck = [...PASSAGES];
    this.roundIndex = 0;
    this.score = 0;
    this.confidence = 70;
    this.streak = 0;
    this.maxStreak = 0;
    this.records = [];
    this.paused = false;
    this.screen = 'playing';

    this.screenTitle.classList.add('hidden');
    this.screenSummary.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.screenPlay.classList.remove('hidden');

    this.loadRound(0);
  }

  private currentPassage(): PassageItem {
    return this.deck[Math.min(this.roundIndex, this.deck.length - 1)];
  }

  private loadRound(index: number): void {
    this.roundIndex = index;
    const item = this.currentPassage();

    this.step = 'clue';
    this.timeLeft = this.maxTime;
    this.lastTickSecond = Math.ceil(this.timeLeft);
    this.roundMistakes = 0;
    this.eliminatedIds.clear();
    this.revealedReasons.clear();
    this.lockedClueId = null;
    this.chosenDirection = null;
    this.lockedChoiceId = null;
    this.step1IdleTime = 0;
    this.autoPulseTriggered = false;

    this.fx.clearLogicArrow();
    this.fx.setUrgency(0);

    // Header metadata
    this.passageDomain.textContent = item.domain;
    this.passageDifficulty.textContent = item.difficulty;
    this.passageTitle.textContent = item.title;
    this.btnMagnifier.disabled = false;
    this.btnNext.classList.add('hidden');

    // Render 4-sentence passage
    this.renderPassage(item);

    // Reset Step 2 & Step 3 panels
    this.resetDirectionPanel();
    this.renderVocabPanel(item);
    this.updateStepUI();
    this.setFeedback(
      'info',
      'STEP 1',
      'Click the exact contrast or support clue in the passage that controls the blank.',
    );
    this.updateHud();
  }

  private renderPassage(item: PassageItem): void {
    this.passageBody.innerHTML = '';
    for (const seg of item.segments) {
      if (seg.type === 'text' && seg.text) {
        this.passageBody.appendChild(document.createTextNode(seg.text));
      } else if (seg.type === 'clue' && seg.clueId && seg.text) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'clue-token';
        btn.dataset.clueId = seg.clueId;
        btn.textContent = seg.text;
        btn.addEventListener('click', () => {
          this.audio.unlock();
          this.handleClueClick(seg.clueId!, Boolean(seg.isTargetClue), seg.distractorHint, btn);
        });
        this.passageBody.appendChild(btn);
      } else if (seg.type === 'blank') {
        const span = document.createElement('span');
        span.id = 'target-blank';
        span.className = 'blank-slot';
        span.textContent = '[ _____ ]';
        this.passageBody.appendChild(span);
      }
    }
  }

  private handleClueClick(
    clueId: string,
    isTarget: boolean,
    distractorHint: string | undefined,
    el: HTMLButtonElement,
  ): void {
    if (this.step !== 'clue') return;

    if (isTarget) {
      this.lockedClueId = clueId;
      this.step = 'direction';
      this.btnMagnifier.disabled = true;

      // Style tokens
      this.passageBody.querySelectorAll<HTMLButtonElement>('.clue-token').forEach((tok) => {
        tok.classList.remove('pulsing', 'wrong-clue');
        if (tok.dataset.clueId === clueId) {
          tok.classList.add('locked-clue');
        } else {
          tok.classList.add('inactive');
        }
      });

      this.audio.playClueLock();
      this.adjustConfidence(4, '+4%');
      this.score += 100;
      this.refreshLogicArrow(true);

      const rect = el.getBoundingClientRect();
      this.fx.spawnMagnifierPulse(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, '#10B981');

      const item = this.currentPassage();
      this.setFeedback('success', 'CLUE LOCKED', `${item.clueExplanation} Now predict the blank's direction.`);
      this.unlockDirectionPanel();
      this.updateStepUI();
      this.updateHud();
    } else {
      this.roundMistakes++;
      this.audio.playErrorNudge();
      this.adjustConfidence(-4);
      el.classList.remove('wrong-clue');
      void el.offsetWidth; // trigger reflow for animation
      el.classList.add('wrong-clue');
      this.setFeedback(
        'warn',
        'CHECK SIGNAL',
        distractorHint || 'Not the primary logical hinge for the blank—scan for a contrast or support connector.',
      );
      this.updateHud();
    }
  }

  private triggerMagnifierPulse(userInitiated: boolean): void {
    if (this.step !== 'clue') return;
    const item = this.currentPassage();
    const targetSeg = item.segments.find((s) => s.type === 'clue' && s.isTargetClue);
    if (!targetSeg?.clueId) return;

    const targetEl = this.passageBody.querySelector<HTMLElement>(`[data-clue-id="${targetSeg.clueId}"]`);
    if (!targetEl) return;

    const rect = targetEl.getBoundingClientRect();
    this.fx.spawnMagnifierPulse(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, '#22D3EE');
    targetEl.classList.add('pulsing');
    window.setTimeout(() => targetEl.classList.remove('pulsing'), 2200);

    if (userInitiated) {
      this.audio.playMagnifierPulse();
      this.setFeedback('info', 'MAGNIFIER PULSE', 'Signal connector highlighted—click it to anchor the logic arrow.');
    }
  }

  private resetDirectionPanel(): void {
    this.directionPanel.classList.add('locked');
    this.directionPanel.classList.remove('active-step');
    this.dirStatus.textContent = 'LOCKED · STEP 1';
    this.dirStatus.className = 'lock-tag';
    this.dirButtons.forEach((btn) => {
      btn.disabled = true;
      btn.classList.remove('selected-correct', 'selected-wrong');
    });
  }

  private unlockDirectionPanel(): void {
    this.directionPanel.classList.remove('locked');
    this.directionPanel.classList.add('active-step');
    this.dirStatus.textContent = 'ACTIVE · PREDICT';
    this.dirStatus.className = 'lock-tag unlocked';
    this.dirButtons.forEach((btn) => {
      btn.disabled = false;
    });
  }

  private handleDirectionChoice(dir: LogicDirection, btn: HTMLButtonElement): void {
    if (this.step !== 'direction') return;
    const item = this.currentPassage();

    if (dir === item.direction) {
      this.chosenDirection = dir;
      this.step = 'vocab';
      btn.classList.add('selected-correct');
      this.dirButtons.forEach((b) => (b.disabled = true));
      this.directionPanel.classList.remove('active-step');
      this.dirStatus.textContent = 'LOCKED IN';
      this.dirStatus.className = 'lock-tag done';

      this.audio.playDirectionLock();
      this.adjustConfidence(4, '+4%');
      this.score += 100;
      this.refreshLogicArrow(false);

      this.unlockVocabPanel();
      this.setFeedback('success', 'POLARITY LOCKED', `${item.directionReason} Eliminate nuance traps or lock the precision word.`);
      this.updateStepUI();
      this.updateHud();
    } else {
      this.roundMistakes++;
      this.audio.playErrorNudge();
      this.adjustConfidence(-5);
      btn.classList.remove('selected-wrong');
      void btn.offsetWidth;
      btn.classList.add('selected-wrong');
      this.setFeedback(
        'warn',
        'RECHECK LOGIC',
        'Re-read the locked signal clue—does it reinforce (+), reverse (−), or qualify (=) the idea?',
      );
      this.updateHud();
    }
  }

  private renderVocabPanel(item: PassageItem): void {
    this.vocabPanel.classList.add('locked');
    this.vocabPanel.classList.remove('active-step');
    this.vocabStatus.textContent = 'LOCKED · STEP 2';
    this.vocabStatus.className = 'lock-tag';
    this.vocabGrid.innerHTML = '';

    for (const choice of item.choices) {
      const card = document.createElement('div');
      card.className = 'vocab-card';
      card.dataset.choiceId = choice.id;

      const mainRow = document.createElement('div');
      mainRow.className = 'vocab-card-main';

      const wordBtn = document.createElement('button');
      wordBtn.type = 'button';
      wordBtn.className = 'vocab-lock-area';
      wordBtn.disabled = true;
      wordBtn.innerHTML = `<span class="vocab-word">${choice.word}</span><span class="vocab-pos">${choice.partOfSpeech}</span>`;
      wordBtn.addEventListener('click', () => {
        this.audio.unlock();
        this.handleLockChoice(choice, card);
      });

      const actions = document.createElement('div');
      actions.className = 'vocab-actions';

      const elimBtn = document.createElement('button');
      elimBtn.type = 'button';
      elimBtn.className = 'elim-btn';
      elimBtn.textContent = '✕';
      elimBtn.title = 'Eliminate Trap';
      elimBtn.disabled = true;
      elimBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.unlock();
        this.handleEliminateChoice(choice, card);
      });

      const lockBtn = document.createElement('button');
      lockBtn.type = 'button';
      lockBtn.className = 'lock-choice-btn';
      lockBtn.textContent = 'Lock';
      lockBtn.disabled = true;
      lockBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.unlock();
        this.handleLockChoice(choice, card);
      });

      // Right-click on card eliminates trap
      card.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (this.step === 'vocab' && !this.eliminatedIds.has(choice.id)) {
          this.audio.unlock();
          this.handleEliminateChoice(choice, card);
        }
      });

      actions.appendChild(elimBtn);
      actions.appendChild(lockBtn);
      mainRow.appendChild(wordBtn);
      mainRow.appendChild(actions);
      card.appendChild(mainRow);

      const reasonEl = document.createElement('div');
      reasonEl.className = 'vocab-reason hidden';
      card.appendChild(reasonEl);

      this.vocabGrid.appendChild(card);
    }
  }

  private unlockVocabPanel(): void {
    this.vocabPanel.classList.remove('locked');
    this.vocabPanel.classList.add('active-step');
    this.vocabStatus.textContent = 'ACTIVE · ELIMINATE OR LOCK';
    this.vocabStatus.className = 'lock-tag unlocked';
    this.vocabGrid.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      b.disabled = false;
    });
  }

  private handleEliminateChoice(choice: VocabChoice, card: HTMLElement): void {
    if (this.step !== 'vocab' || this.eliminatedIds.has(choice.id)) return;

    if (!choice.isCorrect) {
      this.eliminatedIds.add(choice.id);
      this.score += 50;
      this.audio.playTrapEliminate();

      card.classList.add('eliminated');
      card.querySelectorAll<HTMLButtonElement>('button').forEach((b) => (b.disabled = true));
      this.showChoiceReason(card, choice);

      const rect = card.getBoundingClientRect();
      this.fx.spawnStrikeSparks(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);

      const remaining = this.currentPassage().choices.filter((c) => !this.eliminatedIds.has(c.id));
      if (remaining.length === 1 && remaining[0].isCorrect) {
        const finalCard = this.vocabGrid.querySelector<HTMLElement>(`[data-choice-id="${remaining[0].id}"]`);
        if (finalCard) {
          this.completePrecisionLock(remaining[0], finalCard);
          return;
        }
      } else {
        this.setFeedback(
          'info',
          'TRAP ELIMINATED',
          `Struck "${choice.word}" (+50). ${remaining.length} options remain.`,
        );
      }
      this.updateHud();
    } else {
      // Deflect eliminating the true precision word
      this.roundMistakes++;
      this.audio.playErrorNudge();
      this.adjustConfidence(-5);
      card.classList.remove('shield-deflect');
      void card.offsetWidth;
      card.classList.add('shield-deflect');
      this.setFeedback(
        'warn',
        'LOCK SHIELD',
        `Hold on—"${choice.word}" actually aligns with the passage logic! Check the other traps first.`,
      );
      this.updateHud();
    }
  }

  private handleLockChoice(choice: VocabChoice, card: HTMLElement): void {
    if (this.step !== 'vocab' || this.eliminatedIds.has(choice.id)) return;

    if (choice.isCorrect) {
      this.completePrecisionLock(choice, card);
    } else {
      // Locking a trap auto-eliminates it and shows why it fails collocation/nuance
      this.roundMistakes++;
      this.eliminatedIds.add(choice.id);
      this.audio.playErrorNudge();
      this.adjustConfidence(-8);

      card.classList.add('eliminated', 'shield-deflect');
      card.querySelectorAll<HTMLButtonElement>('button').forEach((b) => (b.disabled = true));
      this.showChoiceReason(card, choice);

      this.setFeedback(
        'warn',
        choice.trapType ? choice.trapType.toUpperCase() : 'NUANCE TRAP',
        `"${choice.word}" fails precision lock: ${choice.reason}`,
      );
      this.updateHud();
    }
  }

  private showChoiceReason(card: HTMLElement, choice: VocabChoice): void {
    const reasonEl = card.querySelector<HTMLElement>('.vocab-reason');
    if (!reasonEl) return;
    reasonEl.classList.remove('hidden');
    if (choice.isCorrect) {
      reasonEl.innerHTML = `<span class="trap-tag" style="background:rgba(16,185,129,0.25);color:#6EE7B7;">PRECISION LOCK</span>${choice.reason}`;
    } else {
      reasonEl.innerHTML = `<span class="trap-tag">${choice.trapType || 'TRAP'}</span>${choice.reason}`;
    }
  }

  private completePrecisionLock(choice: VocabChoice, card: HTMLElement): void {
    this.step = 'resolved';
    this.lockedChoiceId = choice.id;
    this.fx.setUrgency(0);

    this.streak++;
    this.maxStreak = Math.max(this.maxStreak, this.streak);
    const multiplier = Math.min(4, 1 + Math.floor(this.streak / 2));
    const speedBonus = Math.round(this.timeLeft * 6);
    const cleanBonus = this.roundMistakes === 0 ? 150 : 0;
    const roundPoints = (300 + speedBonus + cleanBonus) * multiplier;
    this.score += roundPoints;

    this.audio.playPrecisionLock();
    const confBoost = this.roundMistakes === 0 ? 12 : 7;
    this.adjustConfidence(confBoost, `+${confBoost}%`);

    // Fill blank in glowing emerald
    const blankEl = document.getElementById('target-blank');
    if (blankEl) {
      blankEl.textContent = choice.word;
      blankEl.classList.add('filled');
      const br = blankEl.getBoundingClientRect();
      this.fx.spawnScoreBurst(br.left + br.width * 0.5, br.top + br.height * 0.5, `+${roundPoints} PTS`, '#10B981');
    }

    // Highlight winning card & disable all vocab buttons
    card.classList.add('locked-win');
    this.showChoiceReason(card, choice);
    this.vocabGrid.querySelectorAll<HTMLButtonElement>('button').forEach((b) => (b.disabled = true));
    this.vocabPanel.classList.remove('active-step');
    this.vocabStatus.textContent = 'PRECISION LOCKED';
    this.vocabStatus.className = 'lock-tag done';

    const cardRect = card.getBoundingClientRect();
    this.fx.spawnScoreBurst(cardRect.left + cardRect.width * 0.5, cardRect.top + cardRect.height * 0.5, undefined, '#34D399');

    const item = this.currentPassage();
    this.records.push({
      passageId: item.id,
      title: item.title,
      domain: item.domain,
      solved: true,
      timedOut: false,
      timeUsed: Math.max(1, this.maxTime - this.timeLeft),
      mistakes: this.roundMistakes,
      eliminatedCount: this.eliminatedIds.size,
      pointsEarned: roundPoints,
      correctWord: choice.word,
    });

    this.setFeedback('success', 'PRECISION LOCKED', item.precisionExplanation);
    this.btnNext.textContent = this.roundIndex >= this.deck.length - 1 ? 'View Report →' : 'Next Passage →';
    this.btnNext.classList.remove('hidden');
    this.updateStepUI();
    this.updateHud();
    this.refreshLogicArrow(false);
  }

  private handleTimeout(): void {
    if (this.step === 'resolved' || this.step === 'timeout') return;
    this.step = 'timeout';
    this.timeLeft = 0;
    this.streak = 0;
    this.fx.setUrgency(0);
    this.audio.playTimeoutBuzz();
    this.adjustConfidence(-15);

    const item = this.currentPassage();
    const correctChoice = item.choices.find((c) => c.isCorrect)!;

    // Lock all controls
    this.btnMagnifier.disabled = true;
    this.dirButtons.forEach((b) => (b.disabled = true));
    this.vocabPanel.classList.remove('locked', 'active-step');
    this.vocabStatus.textContent = 'TIME EXPIRED · LOCKED';
    this.vocabStatus.className = 'lock-tag';

    // Reveal the target clue and arrow
    const targetSeg = item.segments.find((s) => s.type === 'clue' && s.isTargetClue);
    if (targetSeg?.clueId) {
      this.lockedClueId = targetSeg.clueId;
      this.passageBody.querySelectorAll<HTMLButtonElement>('.clue-token').forEach((tok) => {
        if (tok.dataset.clueId === targetSeg.clueId) {
          tok.classList.add('locked-clue');
        } else {
          tok.classList.add('inactive');
        }
      });
    }

    // Fill blank with missed style
    const blankEl = document.getElementById('target-blank');
    if (blankEl) {
      blankEl.textContent = correctChoice.word;
      blankEl.classList.add('missed');
    }

    // Visually scramble & shake remaining un-eliminated choices
    const cards = Array.from(this.vocabGrid.querySelectorAll<HTMLElement>('.vocab-card'));
    const uneliminated = cards.filter((c) => !c.classList.contains('eliminated'));
    for (let i = uneliminated.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [uneliminated[i], uneliminated[j]] = [uneliminated[j], uneliminated[i]];
    }
    uneliminated.forEach((card) => {
      this.vocabGrid.appendChild(card);
      card.classList.add('scrambled');
      card.querySelectorAll<HTMLButtonElement>('button').forEach((b) => (b.disabled = true));
      const ch = item.choices.find((c) => c.id === card.dataset.choiceId);
      if (ch && ch.isCorrect) {
        this.showChoiceReason(card, ch);
      }
    });

    this.records.push({
      passageId: item.id,
      title: item.title,
      domain: item.domain,
      solved: false,
      timedOut: true,
      timeUsed: this.maxTime,
      mistakes: this.roundMistakes,
      eliminatedCount: this.eliminatedIds.size,
      pointsEarned: 0,
      correctWord: correctChoice.word,
    });

    this.setFeedback(
      'danger',
      'CLOCK EXPIRED',
      `Options locked & scrambled. Precision answer: "${correctChoice.word}" — ${item.precisionExplanation}`,
    );
    this.btnNext.textContent = this.roundIndex >= this.deck.length - 1 ? 'View Report →' : 'Next Passage →';
    this.btnNext.classList.remove('hidden');
    this.updateStepUI();
    this.updateHud();
    this.refreshLogicArrow(true);
  }

  private advanceRound(): void {
    if (this.roundIndex + 1 < this.deck.length) {
      this.loadRound(this.roundIndex + 1);
    } else {
      this.finishSession();
    }
  }

  private finishSession(): void {
    this.screen = 'gameover';
    this.fx.clearLogicArrow();
    this.fx.setUrgency(0);

    this.hudBar.classList.add('hidden');
    this.screenPlay.classList.add('hidden');
    this.screenSummary.classList.remove('hidden');

    const total = Math.max(1, this.records.length);
    const solvedCount = this.records.filter((r) => r.solved).length;
    const accuracy = Math.round((solvedCount / total) * 100);
    const avgPace = this.records.reduce((acc, r) => acc + r.timeUsed, 0) / total;

    this.sumScore.textContent = String(this.score);
    this.sumAccuracy.textContent = `${accuracy}%`;
    this.sumPace.textContent = `${avgPace.toFixed(1)}s`;
    this.sumStreak.textContent = String(this.maxStreak);

    const isNewBest = this.score > this.saved.highScore && this.score > 0;
    this.sumNewBest.classList.toggle('hidden', !isNewBest);

    this.saved = {
      highScore: Math.max(this.saved.highScore, this.score),
      sessionsCompleted: this.saved.sessionsCompleted + 1,
      bestAccuracy: Math.max(this.saved.bestAccuracy, accuracy),
    };
    void saveState('lexicon_logic_stats', this.saved);

    this.summaryLog.innerHTML = '';
    this.records.forEach((rec, idx) => {
      const row = document.createElement('div');
      row.className = `log-row ${rec.solved ? 'win' : 'miss'}`;
      row.innerHTML = `
        <span><strong>#${idx + 1}</strong> ${rec.title}</span>
        <span>
          <span class="log-word">${rec.correctWord}</span>
          · ${rec.timedOut ? 'TIMEOUT' : `${rec.timeUsed.toFixed(1)}s`}
        </span>
      `;
      this.summaryLog.appendChild(row);
    });
  }

  private adjustConfidence(delta: number, boostLabel?: string): void {
    this.confidence = Math.max(10, Math.min(100, this.confidence + delta));
    if (delta > 0) {
      this.confidenceFill.classList.remove('surge');
      void this.confidenceFill.offsetWidth;
      this.confidenceFill.classList.add('surge');
      window.setTimeout(() => this.confidenceFill.classList.remove('surge'), 500);

      if (boostLabel) {
        this.hudBoostBadge.textContent = boostLabel;
        this.hudBoostBadge.classList.remove('hidden');
        this.hudBoostBadge.style.animation = 'none';
        void this.hudBoostBadge.offsetWidth;
        this.hudBoostBadge.style.animation = '';
      }
    }
  }

  private setFeedback(tone: 'info' | 'success' | 'warn' | 'danger', badge: string, text: string): void {
    this.feedbackBar.className = `feedback-bar ${tone}`;
    this.feedbackBadge.textContent = badge;
    this.feedbackText.textContent = text;
  }

  private updateStepUI(): void {
    const activeIdx =
      this.step === 'clue' ? 0 : this.step === 'direction' ? 1 : this.step === 'vocab' ? 2 : 3;
    this.stepPills.forEach((pill, idx) => {
      pill.classList.remove('active', 'done');
      if (idx < activeIdx) pill.classList.add('done');
      else if (idx === activeIdx) pill.classList.add('active');
    });
  }

  private updateHud(): void {
    this.hudRound.textContent = `PASSAGE ${this.roundIndex + 1} / ${this.deck.length}`;
    this.hudConfidencePct.textContent = `${this.confidence}%`;
    this.confidenceFill.style.width = `${this.confidence}%`;
    this.hudScore.textContent = String(this.score);
    const mult = Math.min(4, 1 + Math.floor(this.streak / 2));
    this.hudStreak.textContent = `×${mult}`;

    const secs = Math.max(0, Math.ceil(this.timeLeft));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    this.hudTimer.textContent = `${mm}:${ss}`;

    this.clockPill.classList.remove('warning', 'danger');
    if (this.step !== 'resolved' && this.step !== 'timeout') {
      if (secs <= 8) this.clockPill.classList.add('danger');
      else if (secs <= 16) this.clockPill.classList.add('warning');
    }
  }

  private refreshLogicArrow(animate: boolean): void {
    if (!this.lockedClueId || this.screen !== 'playing') {
      this.fx.clearLogicArrow();
      return;
    }
    const fromEl = this.passageBody.querySelector<HTMLElement>(`[data-clue-id="${this.lockedClueId}"]`);
    const toEl = document.getElementById('target-blank');
    this.fx.setLogicArrow(fromEl, toEl, this.chosenDirection, animate);
  }

  private stepSimulation(dt: number): void {
    this.fx.update(dt);

    if (this.screen === 'playing' && !this.paused) {
      const isClockActive = this.step === 'clue' || this.step === 'direction' || this.step === 'vocab';
      if (isClockActive) {
        this.timeLeft = Math.max(0, this.timeLeft - dt);

        // Low-time urgency glow & soft clock ticks
        const secs = Math.ceil(this.timeLeft);
        if (secs <= 10 && secs > 0) {
          this.fx.setUrgency((10 - this.timeLeft) / 10);
          if (secs !== this.lastTickSecond) {
            this.lastTickSecond = secs;
            this.audio.playClockTick(secs <= 5);
          }
        } else {
          this.fx.setUrgency(0);
          this.lastTickSecond = secs;
        }

        // Gentle automatic magnifier pulse if player hesitates >12s in Step 1
        if (this.step === 'clue') {
          this.step1IdleTime += dt;
          if (!this.autoPulseTriggered && this.step1IdleTime >= 12) {
            this.autoPulseTriggered = true;
            this.triggerMagnifierPulse(false);
          }
        }

        this.updateHud();

        if (this.timeLeft <= 0) {
          this.handleTimeout();
        }
      }
    }
  }

  private loop = (timestamp: number): void => {
    const dt = Math.min(0.1, Math.max(0, (timestamp - this.lastTimestamp) / 1000));
    this.lastTimestamp = timestamp;

    this.stepSimulation(dt);
    this.fx.renderBackground();
    this.fx.renderOverlay(this.fxCtx);

    this.rafId = requestAnimationFrame(this.loop);
  };

  private getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.saved.highScore,
      lives: Math.max(1, Math.round(this.confidence / 20)),
      confidence: this.confidence,
      streak: this.streak,
      maxStreak: this.maxStreak,
      round: this.roundIndex + 1,
      totalRounds: this.deck.length || PASSAGES.length,
      step: this.step,
      paceMode: this.paceMode,
      timeLeft: Number(this.timeLeft.toFixed(2)),
      maxTime: this.maxTime,
      muted: this.audio.isMuted(),
      paused: this.paused,
      player: {
        confidence: this.confidence,
        streak: this.streak,
        solved: this.records.filter((r) => r.solved).length,
        total: this.records.length,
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
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
        self.fx.renderBackground();
        self.fx.renderOverlay(self.fxCtx);
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      startSession(mode?: PaceMode): void {
        self.startSession(mode);
      },
    };
  }
}

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback safely if font API rejects
    }
  }
  new LexiconLogicLockGame();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => void boot());
} else {
  void boot();
}
