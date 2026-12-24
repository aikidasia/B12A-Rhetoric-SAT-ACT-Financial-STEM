import type {
  GameMode,
  GameStateSnapshot,
  GrammarQuestion,
  MissedItem,
} from './types';

const KEY_LABELS = ['1 / A', '2 / S', '3 / D', '4 / F'];

export interface UICallbacks {
  onStart: (mode: GameMode) => void;
  onSelectGate: (index: number) => void;
  onToggleMute: () => boolean;
}

export class ExamHUD {
  private readonly hudTop: HTMLElement;
  private readonly gateConsole: HTMLElement;
  private readonly titleOverlay: HTMLElement;
  private readonly gameoverOverlay: HTMLElement;
  private readonly btnStart: HTMLButtonElement;
  private readonly btnReplay: HTMLButtonElement;
  private readonly btnMute: HTMLButtonElement;
  private readonly modeCards: NodeListOf<HTMLButtonElement>;

  private readonly hudScore: HTMLElement;
  private readonly hudMult: HTMLElement;
  private readonly hudStreak: HTMLElement;
  private readonly hudShield: HTMLElement;
  private readonly hudShieldVal: HTMLElement;
  private readonly hudWave: HTMLElement;
  private readonly hudLives: HTMLElement;
  private readonly titleBestScore: HTMLElement;
  private readonly titleBestStreak: HTMLElement;

  private readonly beltStage: HTMLElement;
  private readonly sentenceCard: HTMLElement;
  private readonly cardCategory: HTMLElement;
  private readonly cardHint: HTMLElement;
  private readonly cardTimerFill: HTMLElement;
  private readonly sentenceBody: HTMLElement;
  private readonly gateGrid: HTMLElement;
  private readonly feedbackToast: HTMLElement;
  private readonly controlsHint: HTMLElement;

  private readonly sumScore: HTMLElement;
  private readonly sumAcc: HTMLElement;
  private readonly sumStreak: HTMLElement;
  private readonly sumCleared: HTMLElement;
  private readonly missedList: HTMLElement;

  private selectedMode: GameMode = 'standard';
  private focusedGateIndex = 0;
  private gateButtons: HTMLButtonElement[] = [];
  private toastTimeout: number | null = null;
  private readonly callbacks: UICallbacks;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;

    this.hudTop = this.mustGet('hud-top');
    this.gateConsole = this.mustGet('gate-console');
    this.titleOverlay = this.mustGet('title-overlay');
    this.gameoverOverlay = this.mustGet('gameover-overlay');
    this.btnStart = this.mustGet('btn-start') as HTMLButtonElement;
    this.btnReplay = this.mustGet('btn-replay') as HTMLButtonElement;
    this.btnMute = this.mustGet('btn-mute') as HTMLButtonElement;
    this.modeCards = document.querySelectorAll('.mode-card');

    this.hudScore = this.mustGet('hud-score');
    this.hudMult = this.mustGet('hud-mult');
    this.hudStreak = this.mustGet('hud-streak');
    this.hudShield = this.mustGet('hud-shield');
    this.hudShieldVal = this.mustGet('hud-shield-val');
    this.hudWave = this.mustGet('hud-wave');
    this.hudLives = this.mustGet('hud-lives');
    this.titleBestScore = this.mustGet('title-best-score');
    this.titleBestStreak = this.mustGet('title-best-streak');

    this.beltStage = this.mustGet('belt-stage');
    this.sentenceCard = this.mustGet('sentence-card');
    this.cardCategory = this.mustGet('card-category');
    this.cardHint = this.mustGet('card-hint');
    this.cardTimerFill = this.mustGet('card-timer-fill');
    this.sentenceBody = this.mustGet('sentence-body');
    this.gateGrid = this.mustGet('gate-grid');
    this.feedbackToast = this.mustGet('feedback-toast');
    this.controlsHint = this.mustGet('controls-hint');

    this.sumScore = this.mustGet('sum-score');
    this.sumAcc = this.mustGet('sum-acc');
    this.sumStreak = this.mustGet('sum-streak');
    this.sumCleared = this.mustGet('sum-cleared');
    this.missedList = this.mustGet('missed-list');

    this.bindEvents();
    this.updatePointerCopy();
  }

  private mustGet(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required HUD element #${id}`);
    return el;
  }

  private bindEvents(): void {
    this.modeCards.forEach((card) => {
      card.addEventListener('click', () => {
        const mode = card.dataset.mode === 'speed' ? 'speed' : 'standard';
        this.selectedMode = mode;
        this.modeCards.forEach((c) => c.classList.toggle('selected', c === card));
      });
    });

    this.btnStart.addEventListener('click', () => {
      if (this.btnStart.disabled) return;
      this.callbacks.onStart(this.selectedMode);
    });

    this.btnReplay.addEventListener('click', () => {
      this.callbacks.onStart(this.selectedMode);
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMuteVisual(muted);
    });
  }

  private updatePointerCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.controlsHint.textContent = 'TAP THE EXACT GRAMMAR GATE BEFORE THE CARD HITS THE SCANNER';
    }
  }

  enableStart(): void {
    this.btnStart.disabled = false;
  }

  setMuteVisual(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  updateRecords(bestScore: number, bestStreak: number): void {
    this.titleBestScore.textContent = bestScore.toLocaleString();
    this.titleBestStreak.textContent = String(bestStreak);
  }

  setScreen(screen: GameStateSnapshot['screen']): void {
    const playing = screen === 'playing';
    this.hudTop.classList.toggle('visible', playing);
    this.gateConsole.classList.toggle('visible', playing);
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.gameoverOverlay.classList.toggle('hidden', screen !== 'gameover');

    if (!playing) {
      this.sentenceCard.classList.remove('active', 'urgent', 'critical', 'cleared');
    }
  }

  updateStats(state: GameStateSnapshot): void {
    this.hudScore.textContent = state.score.toLocaleString();
    this.hudMult.textContent = `${state.multiplier}x`;
    this.hudStreak.textContent = String(state.streak);
    this.hudWave.textContent = String(state.wave);

    this.hudShieldVal.textContent = String(state.shields);
    this.hudShield.classList.toggle('inactive', state.shields <= 0);

    // Rebuild Integrity cells only if count changed
    if (this.hudLives.childElementCount !== state.maxLives) {
      this.hudLives.innerHTML = '';
      for (let i = 0; i < state.maxLives; i++) {
        const cell = document.createElement('div');
        cell.className = 'life-cell';
        this.hudLives.appendChild(cell);
      }
    }
    const cells = this.hudLives.children;
    for (let i = 0; i < cells.length; i++) {
      cells[i].classList.toggle('lost', i >= state.lives);
    }
  }

  renderQuestion(question: GrammarQuestion, optionOrder: number[]): void {
    this.cardCategory.textContent = question.categoryLabel;
    this.cardHint.textContent = question.scanHint;

    this.sentenceBody.innerHTML = '';
    for (const seg of question.segments) {
      if (seg.role === 'slot') {
        const slot = document.createElement('span');
        slot.className = 'syn-slot';
        slot.textContent = '___';
        this.sentenceBody.appendChild(slot);
      } else if (seg.role && seg.role !== 'plain') {
        const span = document.createElement('span');
        span.className = `syn-seg syn-${seg.role}`;
        if (seg.tag) {
          const tag = document.createElement('span');
          tag.className = 'syn-tag';
          tag.textContent = `[${seg.tag}]`;
          span.appendChild(tag);
        }
        span.appendChild(document.createTextNode(seg.text));
        this.sentenceBody.appendChild(span);
      } else {
        this.sentenceBody.appendChild(document.createTextNode(seg.text));
      }
      this.sentenceBody.appendChild(document.createTextNode(' '));
    }

    // Build gate buttons in shuffled order
    this.gateGrid.innerHTML = '';
    this.gateButtons = [];
    this.focusedGateIndex = 0;
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;

    optionOrder.forEach((origIdx, btnIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gate-btn';
      btn.dataset.index = String(btnIdx);

      if (!isCoarse) {
        const keyBadge = document.createElement('span');
        keyBadge.className = 'gate-key';
        keyBadge.textContent = KEY_LABELS[btnIdx] ?? String(btnIdx + 1);
        btn.appendChild(keyBadge);
      }

      const choiceSpan = document.createElement('span');
      choiceSpan.className = 'gate-choice';
      choiceSpan.textContent = question.options[origIdx];
      btn.appendChild(choiceSpan);

      btn.addEventListener('click', () => {
        this.callbacks.onSelectGate(btnIdx);
      });

      this.gateGrid.appendChild(btn);
      this.gateButtons.push(btn);
    });

    this.sentenceCard.classList.remove('urgent', 'critical', 'cleared');
    this.sentenceCard.classList.add('active');
    this.setFocusedGate(0);
  }

  setFocusedGate(index: number): void {
    if (this.gateButtons.length === 0) return;
    this.focusedGateIndex =
      ((index % this.gateButtons.length) + this.gateButtons.length) % this.gateButtons.length;
    this.gateButtons.forEach((b, i) => {
      b.classList.toggle('focused', i === this.focusedGateIndex);
    });
  }

  getFocusedGateIndex(): number {
    return this.focusedGateIndex;
  }

  updateBeltPosition(progress: number, gateScreenX: number): void {
    const stageWidth = this.beltStage.clientWidth || window.innerWidth;
    const cardWidth = this.sentenceCard.offsetWidth || Math.min(620, stageWidth * 0.76);

    // Move smoothly from left edge of belt stage to right before the inspection gate arch
    const startX = 12;
    const endX = Math.max(startX + 40, Math.min(gateScreenX - cardWidth - 18, stageWidth - cardWidth - 12));
    const currentX = startX + (endX - startX) * Math.min(1, Math.max(0, progress));

    this.sentenceCard.style.transform = `translate3d(${currentX.toFixed(1)}px, -50%, 0)`;

    const remaining = Math.max(0, 1 - progress);
    this.cardTimerFill.style.transform = `scaleX(${remaining.toFixed(4)})`;

    if (remaining < 0.24) {
      this.sentenceCard.classList.add('critical');
      this.sentenceCard.classList.remove('urgent');
      this.cardTimerFill.style.background = '#f43f5e';
    } else if (remaining < 0.48) {
      this.sentenceCard.classList.add('urgent');
      this.sentenceCard.classList.remove('critical');
      this.cardTimerFill.style.background = '#f59e0b';
    } else {
      this.sentenceCard.classList.remove('urgent', 'critical');
      this.cardTimerFill.style.background = 'linear-gradient(90deg, #10b981, #38bdf8)';
    }
  }

  flashGateResult(btnIndex: number, isCorrect: boolean, fillText?: string): void {
    if (btnIndex >= 0 && btnIndex < this.gateButtons.length) {
      const cls = isCorrect ? 'correct-flash' : 'wrong-flash';
      this.gateButtons[btnIndex].classList.add(cls);
      window.setTimeout(() => {
        this.gateButtons[btnIndex]?.classList.remove(cls);
      }, 240);
    }

    if (isCorrect) {
      this.sentenceCard.classList.add('cleared');
      const slot = this.sentenceBody.querySelector('.syn-slot');
      if (slot && fillText) {
        slot.textContent = fillText;
      }
    }
  }

  showToast(message: string, kind: 'ok' | 'shield' | 'err'): void {
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.feedbackToast.textContent = message;
    this.feedbackToast.className = `show ${kind}`;
    this.toastTimeout = window.setTimeout(() => {
      this.feedbackToast.classList.remove('show');
    }, kind === 'ok' ? 1300 : 2800);
  }

  renderSummary(state: GameStateSnapshot, missed: MissedItem[]): void {
    this.sumScore.textContent = state.score.toLocaleString();
    this.sumAcc.textContent = `${state.accuracy}%`;
    this.sumStreak.textContent = String(state.bestStreak);
    this.sumCleared.textContent = String(state.cleared);

    this.missedList.innerHTML = '';
    if (missed.length === 0) {
      const perfect = document.createElement('div');
      perfect.className = 'missed-item';
      perfect.style.borderLeftColor = '#10b981';
      perfect.textContent = 'Flawless copy-desk shift! Zero grammar errors recorded.';
      this.missedList.appendChild(perfect);
      return;
    }

    for (const item of missed) {
      const row = document.createElement('div');
      row.className = 'missed-item';

      const rule = document.createElement('span');
      rule.className = 'missed-rule';
      rule.textContent = `[${item.categoryLabel}] ${item.ruleSummary}`;
      row.appendChild(rule);

      const ans = document.createElement('div');
      ans.className = 'missed-ans';
      ans.textContent = `Correct: "${item.correct}" (Selected: ${item.chosen}) — ${item.sentencePreview}`;
      row.appendChild(ans);

      this.missedList.appendChild(row);
    }
  }
}
