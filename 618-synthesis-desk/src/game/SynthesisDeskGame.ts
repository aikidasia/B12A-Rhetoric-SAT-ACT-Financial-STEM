import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { SYNTHESIS_BRIEFS } from '../data/briefs';
import { DeskAudio } from '../audio/deskAudio';
import { DeskCanvasVfx } from '../vfx/deskCanvas';
import type {
  GameHandle,
  GameStateSnapshot,
  SavedStats,
  ScreenState,
  SynthesisBrief,
} from '../types';

const STORAGE_KEY = 'synthesis_desk_stats_v1';
const DEFAULT_SAVED_STATS: SavedStats = {
  schemaVersion: 1,
  bestScore: 0,
  gamesCompleted: 0,
};

export class SynthesisDeskGame {
  private audio: DeskAudio;
  private vfx: DeskCanvasVfx;

  private screen: ScreenState = 'title';
  private roundIndex = 0;
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private firstTryCount = 0;
  private verbsHighlighted = 0;
  private cleanFilters = 0;

  private verbHighlighted = false;
  private crossedCardIds = new Set<string>();
  private smudgedOptionIds = new Set<string>();
  private roundSolved = false;
  private roundHadMistake = false;

  private savedStats: SavedStats = { ...DEFAULT_SAVED_STATS };
  private unsubscribeAutoSave: (() => void) | null = null;

  private paused = false;
  private rafId = 0;
  private lastTimestamp = 0;
  private lastGamepadConfirm = false;

  // DOM references
  private titleScreen: HTMLElement;
  private playScreen: HTMLElement;
  private summaryScreen: HTMLElement;
  private startBtn: HTMLButtonElement;
  private playAgainBtn: HTMLButtonElement;
  private nextBtn: HTMLButtonElement;
  private muteBtn: HTMLButtonElement;
  private muteIcon: HTMLElement;
  private titleBestScore: HTMLElement;

  private hudBriefCounter: HTMLElement;
  private hudPips: HTMLElement;
  private hudScore: HTMLElement;
  private hudStreak: HTMLElement;

  private topicBadge: HTMLElement;
  private goalText: HTMLElement;
  private chkVerb: HTMLElement;
  private chkVerbLabel: HTMLElement;
  private chkFilter: HTMLElement;
  private chkFilterLabel: HTMLElement;
  private chkSubmit: HTMLElement;
  private notesHint: HTMLElement;
  private trayHint: HTMLElement;

  private cardsGrid: HTMLElement;
  private optionsList: HTMLElement;
  private feedbackBar: HTMLElement;
  private feedbackBadge: HTMLElement;
  private feedbackText: HTMLElement;

  private sumScore: HTMLElement;
  private sumAccuracy: HTMLElement;
  private sumStreak: HTMLElement;
  private sumVerbs: HTMLElement;
  private sumFilters: HTMLElement;
  private sumBest: HTMLElement;
  private summaryRank: HTMLElement;

  constructor(canvas: HTMLCanvasElement, vfxCanvas?: HTMLCanvasElement | null) {
    this.audio = new DeskAudio();
    this.vfx = new DeskCanvasVfx(canvas, () => this.applyCardFlutter(), vfxCanvas);

    this.titleScreen = this.reqEl('title-screen');
    this.playScreen = this.reqEl('play-screen');
    this.summaryScreen = this.reqEl('summary-screen');
    this.startBtn = this.reqEl('start-btn') as HTMLButtonElement;
    this.playAgainBtn = this.reqEl('play-again-btn') as HTMLButtonElement;
    this.nextBtn = this.reqEl('next-btn') as HTMLButtonElement;
    this.muteBtn = this.reqEl('mute-btn') as HTMLButtonElement;
    this.muteIcon = this.reqEl('mute-icon');
    this.titleBestScore = this.reqEl('title-best-score');

    this.hudBriefCounter = this.reqEl('hud-brief-counter');
    this.hudPips = this.reqEl('hud-pips');
    this.hudScore = this.reqEl('hud-score');
    this.hudStreak = this.reqEl('hud-streak');

    this.topicBadge = this.reqEl('topic-badge');
    this.goalText = this.reqEl('goal-text');
    this.chkVerb = this.reqEl('chk-verb');
    this.chkVerbLabel = this.reqEl('chk-verb-label');
    this.chkFilter = this.reqEl('chk-filter');
    this.chkFilterLabel = this.reqEl('chk-filter-label');
    this.chkSubmit = this.reqEl('chk-submit');
    this.notesHint = this.reqEl('notes-hint');
    this.trayHint = this.reqEl('tray-hint');

    this.cardsGrid = this.reqEl('cards-grid');
    this.optionsList = this.reqEl('options-list');
    this.feedbackBar = this.reqEl('feedback-bar');
    this.feedbackBadge = this.reqEl('feedback-badge');
    this.feedbackText = this.reqEl('feedback-text');

    this.sumScore = this.reqEl('sum-score');
    this.sumAccuracy = this.reqEl('sum-accuracy');
    this.sumStreak = this.reqEl('sum-streak');
    this.sumVerbs = this.reqEl('sum-verbs');
    this.sumFilters = this.reqEl('sum-filters');
    this.sumBest = this.reqEl('sum-best');
    this.summaryRank = this.reqEl('summary-rank');

    this.bindEvents();
    this.updateControlCopy();
    this.updateMuteIcon();
    void this.hydrateStats();

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private reqEl(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required element #${id}`);
    return el;
  }

  private async hydrateStats(): Promise<void> {
    try {
      const raw = await loadState<SavedStats>(STORAGE_KEY, DEFAULT_SAVED_STATS);
      if (raw && typeof raw === 'object') {
        this.savedStats = {
          schemaVersion: 1,
          bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, raw.bestScore) : 0,
          gamesCompleted: Number.isFinite(raw.gamesCompleted) ? Math.max(0, raw.gamesCompleted) : 0,
        };
      }
    } catch {
      this.savedStats = { ...DEFAULT_SAVED_STATS };
    }
    this.renderTitleBestScore();

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        [STORAGE_KEY]: {
          ...this.savedStats,
          bestScore: Math.max(this.savedStats.bestScore, this.score),
        },
      }),
      { intervalMs: 12000 },
    );
  }

  private renderTitleBestScore(): void {
    if (this.savedStats.bestScore > 0) {
      this.titleBestScore.textContent = `Best Editorial Score: ${this.savedStats.bestScore}`;
      this.titleBestScore.hidden = false;
    } else {
      this.titleBestScore.hidden = true;
    }
  }

  private updateControlCopy(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    if (isTouch) {
      this.notesHint.textContent = 'Tap a card to cross out irrelevant facts';
      this.trayHint.textContent = 'Tap the 1 sentence that fulfills the exact goal';
    } else {
      this.notesHint.textContent = 'Click a card (or keys 1–5) to cross out irrelevant facts';
      this.trayHint.textContent = 'Click a slip (or A–D) — all 4 are true, only 1 fulfills the goal';
    }
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.audio.playSfx('paper_rustle');
      this.startNewGame();
    });

    this.playAgainBtn.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.audio.playSfx('paper_rustle');
      this.startNewGame();
    });

    this.nextBtn.addEventListener('click', () => {
      this.audio.playSfx('paper_rustle');
      this.advanceRound();
    });

    this.muteBtn.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteIcon();
    });

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
  }

  private handleResize = (): void => {
    this.vfx.resize();
    this.updateControlCopy();
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const key = e.key.toLowerCase();
    if (key === 'm') {
      this.audio.toggleMute();
      this.updateMuteIcon();
      return;
    }

    if (this.screen === 'title') {
      if (key === 'enter' || key === ' ') {
        e.preventDefault();
        void this.audio.unlockAndStartBgm();
        this.audio.playSfx('paper_rustle');
        this.startNewGame();
      }
      return;
    }

    if (this.screen === 'gameover') {
      if (key === 'enter' || key === ' ') {
        e.preventDefault();
        void this.audio.unlockAndStartBgm();
        this.audio.playSfx('paper_rustle');
        this.startNewGame();
      }
      return;
    }

    // Playing screen shortcuts
    if (this.roundSolved) {
      if (key === 'enter' || key === ' ') {
        e.preventDefault();
        this.audio.playSfx('paper_rustle');
        this.advanceRound();
      }
      return;
    }

    if (key === 'h') {
      this.highlightVerb();
      return;
    }

    if (key >= '1' && key <= '5') {
      const idx = Number(key) - 1;
      const brief = this.getCurrentBrief();
      const card = brief.cards[idx];
      if (card) {
        this.toggleCardCross(card.id);
      }
      return;
    }

    if (key === 'a' || key === 'b' || key === 'c' || key === 'd') {
      const optId = key.toUpperCase() as 'A' | 'B' | 'C' | 'D';
      this.submitOption(optId);
    }
  };

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    let confirmPressed = false;
    for (const pad of pads) {
      if (!pad) continue;
      if (pad.buttons[0]?.pressed || pad.buttons[9]?.pressed) {
        confirmPressed = true;
        break;
      }
    }
    if (confirmPressed && !this.lastGamepadConfirm) {
      if (this.screen === 'title' || this.screen === 'gameover') {
        void this.audio.unlockAndStartBgm();
        this.audio.playSfx('paper_rustle');
        this.startNewGame();
      } else if (this.screen === 'playing' && this.roundSolved) {
        this.audio.playSfx('paper_rustle');
        this.advanceRound();
      }
    }
    this.lastGamepadConfirm = confirmPressed;
  }

  private updateMuteIcon(): void {
    const muted = this.audio.isMuted();
    this.muteIcon.innerHTML = muted
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`;
    this.muteBtn.setAttribute('aria-pressed', String(muted));
  }

  private getCurrentBrief(): SynthesisBrief {
    return SYNTHESIS_BRIEFS[this.roundIndex] ?? SYNTHESIS_BRIEFS[0];
  }

  public startNewGame(): void {
    this.screen = 'playing';
    this.roundIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.firstTryCount = 0;
    this.verbsHighlighted = 0;
    this.cleanFilters = 0;

    this.titleScreen.hidden = true;
    this.summaryScreen.hidden = true;
    this.playScreen.hidden = false;

    this.loadRound(0);
  }

  private loadRound(index: number): void {
    this.roundIndex = index;
    this.verbHighlighted = false;
    this.crossedCardIds.clear();
    this.smudgedOptionIds.clear();
    this.roundSolved = false;
    this.roundHadMistake = false;

    this.renderHud();
    this.renderGoalCard();
    this.renderResearchCards();
    this.renderSentenceOptions();
    this.hideFeedback();
  }

  private renderHud(): void {
    const total = SYNTHESIS_BRIEFS.length;
    this.hudBriefCounter.textContent = `Brief ${this.roundIndex + 1} / ${total}`;
    this.hudScore.textContent = String(this.score);
    this.hudStreak.textContent = String(this.streak);

    this.hudPips.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const pip = document.createElement('span');
      pip.className = 'hud-pip';
      if (i < this.roundIndex || (i === this.roundIndex && this.roundSolved)) {
        pip.classList.add('pip-done');
      } else if (i === this.roundIndex) {
        pip.classList.add('pip-active');
      }
      this.hudPips.appendChild(pip);
    }
  }

  private renderGoalCard(): void {
    const brief = this.getCurrentBrief();
    this.topicBadge.textContent = brief.topic;

    this.goalText.innerHTML = '';
    this.goalText.appendChild(document.createTextNode(brief.goalPrefix));

    const verbBtn = document.createElement('button');
    verbBtn.type = 'button';
    verbBtn.id = 'goal-verb-btn';
    verbBtn.className = 'goal-verb-btn';
    if (this.verbHighlighted) {
      verbBtn.classList.add('is-highlighted');
    }
    verbBtn.textContent = brief.actionVerb;
    verbBtn.setAttribute('aria-pressed', String(this.verbHighlighted));
    verbBtn.title = 'Click to highlight the key action verb';
    verbBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.highlightVerb(verbBtn);
    });
    this.goalText.appendChild(verbBtn);
    this.goalText.appendChild(document.createTextNode(brief.goalSuffix));

    this.updateChecklist();
  }

  private highlightVerb(targetEl?: HTMLElement): void {
    if (this.verbHighlighted) return;
    this.verbHighlighted = true;
    this.verbsHighlighted += 1;

    const btn = targetEl ?? document.getElementById('goal-verb-btn');
    if (btn) {
      btn.classList.add('is-highlighted');
      btn.setAttribute('aria-pressed', 'true');
      const rect = btn.getBoundingClientRect();
      this.vfx.spawnHighlightSparkles(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
    }

    this.audio.playSfx('highlighter');
    navigator.vibrate?.(12);
    this.updateChecklist();
  }

  private updateChecklist(): void {
    const brief = this.getCurrentBrief();
    this.chkVerbLabel.textContent = brief.checklistVerbLabel;
    this.chkVerb.classList.toggle('is-done', this.verbHighlighted);
    const verbBox = this.chkVerb.querySelector('.check-box');
    if (verbBox) verbBox.textContent = this.verbHighlighted ? '✓' : '○';

    const crossedCount = this.crossedCardIds.size;
    this.chkFilterLabel.textContent =
      crossedCount > 0 ? `Distractors crossed (${crossedCount})` : 'Cross out irrelevant notes';
    this.chkFilter.classList.toggle('is-done', crossedCount > 0);
    const filterBox = this.chkFilter.querySelector('.check-box');
    if (filterBox) filterBox.textContent = crossedCount > 0 ? '✓' : '○';

    this.chkSubmit.classList.toggle('is-done', this.roundSolved);
    const submitBox = this.chkSubmit.querySelector('.check-box');
    if (submitBox) submitBox.textContent = this.roundSolved ? '✓' : '○';
  }

  private renderResearchCards(): void {
    const brief = this.getCurrentBrief();
    this.cardsGrid.innerHTML = '';

    brief.cards.forEach((card, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `research-card card-color-${card.color}`;
      btn.dataset.cardId = card.id;
      btn.style.setProperty('--card-tilt', `${((index % 2 === 0 ? -1 : 1) * (0.35 + (index % 3) * 0.2)).toFixed(2)}deg`);

      const isCrossed = this.crossedCardIds.has(card.id);
      if (isCrossed) btn.classList.add('is-crossed');
      if (this.roundSolved && card.relevant) {
        btn.classList.add('is-relevant-reveal');
      }

      btn.innerHTML = `
        <div class="card-top-bar">
          <span class="card-index-num">${index + 1}</span>
          <span class="card-tag">${card.tag}</span>
          <span class="card-status-badge">${this.roundSolved && card.relevant ? 'KEY FACT' : isCrossed ? 'CROSSED' : 'NOTE'}</span>
        </div>
        <div class="card-body">
          <span class="card-bullet" aria-hidden="true">•</span>
          <span class="card-fact">${card.text}</span>
        </div>
        <span class="strike-line" aria-hidden="true"></span>
      `;

      btn.addEventListener('click', () => {
        if (this.roundSolved) return;
        this.toggleCardCross(card.id);
      });

      this.cardsGrid.appendChild(btn);
    });
  }

  private toggleCardCross(cardId: string): void {
    if (this.roundSolved) return;
    const wasCrossed = this.crossedCardIds.has(cardId);
    if (wasCrossed) {
      this.crossedCardIds.delete(cardId);
      this.audio.playSfx('pen_unstrike');
    } else {
      this.crossedCardIds.add(cardId);
      this.audio.playSfx('pen_strike');
      navigator.vibrate?.(10);
    }

    const cardEl = this.cardsGrid.querySelector<HTMLElement>(`[data-card-id="${cardId}"]`);
    if (cardEl) {
      cardEl.classList.toggle('is-crossed', !wasCrossed);
      const status = cardEl.querySelector('.card-status-badge');
      if (status) {
        status.textContent = !wasCrossed ? 'CROSSED' : 'NOTE';
      }
    }

    this.updateChecklist();
  }

  private applyCardFlutter(): void {
    if (this.screen !== 'playing') return;
    const cards = this.cardsGrid.querySelectorAll<HTMLElement>('.research-card');
    cards.forEach((card, idx) => {
      card.classList.remove('is-fluttering');
      // Staggered subtle breeze flutter
      window.setTimeout(() => {
        card.classList.add('is-fluttering');
        window.setTimeout(() => {
          card.classList.remove('is-fluttering');
        }, 900);
      }, idx * 85);
    });
  }

  private renderSentenceOptions(): void {
    const brief = this.getCurrentBrief();
    this.optionsList.innerHTML = '';

    brief.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sentence-slip';
      btn.dataset.optionId = opt.id;

      const isSmudged = this.smudgedOptionIds.has(opt.id);
      if (isSmudged) {
        btn.classList.add('is-smudged');
        btn.disabled = true;
      }

      btn.innerHTML = `
        <span class="slip-letter">${opt.id}</span>
        <span class="slip-text">${opt.text}</span>
        <span class="stamp-overlay" aria-hidden="true">APPROVED</span>
        <span class="smudge-overlay" aria-hidden="true"></span>
      `;

      btn.addEventListener('click', () => {
        this.submitOption(opt.id, btn);
      });

      this.optionsList.appendChild(btn);
    });
  }

  private submitOption(optionId: 'A' | 'B' | 'C' | 'D', clickedEl?: HTMLButtonElement): void {
    if (this.roundSolved) return;
    if (this.smudgedOptionIds.has(optionId)) return;

    const brief = this.getCurrentBrief();
    const opt = brief.options.find((o) => o.id === optionId);
    if (!opt) return;

    const slipEl =
      clickedEl ?? this.optionsList.querySelector<HTMLButtonElement>(`[data-option-id="${optionId}"]`);
    const rect = slipEl?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.7;
    const cy = rect ? rect.top + rect.height * 0.5 : window.innerHeight * 0.5;

    if (opt.isCorrect) {
      this.roundSolved = true;

      // Calculate score
      let gained = 100;
      if (!this.roundHadMistake) {
        this.firstTryCount += 1;
        this.streak += 1;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        gained += 50 + Math.min(this.streak, 8) * 20;
      } else {
        this.streak = 0;
      }

      if (this.verbHighlighted) {
        gained += 25;
      }

      // Check clean filter bonus: crossed out >= 1 irrelevant card and 0 relevant cards
      const relevantIds = new Set(brief.cards.filter((c) => c.relevant).map((c) => c.id));
      let crossedIrrelevant = 0;
      let crossedRelevant = 0;
      for (const id of this.crossedCardIds) {
        if (relevantIds.has(id)) crossedRelevant += 1;
        else crossedIrrelevant += 1;
      }
      if (crossedIrrelevant > 0 && crossedRelevant === 0) {
        this.cleanFilters += 1;
        gained += 25;
      }

      this.score += gained;
      if (this.score > this.savedStats.bestScore) {
        this.savedStats.bestScore = this.score;
        void saveState(STORAGE_KEY, this.savedStats);
      }

      if (slipEl) {
        slipEl.classList.add('is-approved');
      }

      // Disable remaining options
      this.optionsList.querySelectorAll<HTMLButtonElement>('.sentence-slip').forEach((el) => {
        if (el.dataset.optionId !== optionId) {
          el.classList.add('is-dimmed');
          el.disabled = true;
        }
      });

      this.audio.playSfx('stamp_thud', { volume: 0.95 });
      window.setTimeout(() => {
        this.audio.playSfx('confetti_chime', { volume: 0.78 });
      }, 90);
      navigator.vibrate?.([18, 30, 14]);
      this.vfx.spawnConfettiBurst(cx, cy);

      this.renderHud();
      this.renderResearchCards();
      this.updateChecklist();

      const isLast = this.roundIndex >= SYNTHESIS_BRIEFS.length - 1;
      this.showFeedback('approved', `+${gained} PTS`, opt.editorialNote, isLast ? 'View Summary →' : 'Next Brief →');
    } else {
      // Incorrect choice: ink smudge penalty
      this.roundHadMistake = true;
      this.streak = 0;
      this.score = Math.max(0, this.score - 15);
      this.smudgedOptionIds.add(optionId);

      if (slipEl) {
        slipEl.classList.add('is-smudged', 'is-shaking');
        slipEl.disabled = true;
        window.setTimeout(() => slipEl.classList.remove('is-shaking'), 420);
      }

      this.audio.playSfx('ink_smudge', { volume: 0.85 });
      navigator.vibrate?.(25);
      this.vfx.spawnInkSmudge(cx, cy);

      this.renderHud();
      this.showFeedback('smudge', 'INK SMUDGE (-15)', opt.editorialNote, null);
    }
  }

  private showFeedback(
    kind: 'approved' | 'smudge',
    badgeLabel: string,
    message: string,
    nextLabel: string | null,
  ): void {
    this.feedbackBar.hidden = false;
    this.feedbackBar.classList.remove('fb-approved', 'fb-smudge');
    this.feedbackBar.classList.add(kind === 'approved' ? 'fb-approved' : 'fb-smudge');
    this.feedbackBadge.textContent = badgeLabel;
    this.feedbackText.textContent = message;

    if (nextLabel) {
      this.nextBtn.textContent = nextLabel;
      this.nextBtn.hidden = false;
    } else {
      this.nextBtn.hidden = true;
    }
  }

  private hideFeedback(): void {
    this.feedbackBar.hidden = true;
    this.nextBtn.hidden = true;
  }

  private advanceRound(): void {
    if (this.roundIndex + 1 < SYNTHESIS_BRIEFS.length) {
      this.loadRound(this.roundIndex + 1);
    } else {
      this.finishGame();
    }
  }

  private finishGame(): void {
    this.screen = 'gameover';
    this.savedStats.gamesCompleted += 1;
    if (this.score > this.savedStats.bestScore) {
      this.savedStats.bestScore = this.score;
    }
    void saveState(STORAGE_KEY, this.savedStats);

    const total = SYNTHESIS_BRIEFS.length;
    const accuracyPct = Math.round((this.firstTryCount / total) * 100);

    let rank = 'Editorial Assistant';
    if (accuracyPct >= 95 && this.verbsHighlighted >= total - 1) {
      rank = 'Editor-in-Chief';
    } else if (accuracyPct >= 75) {
      rank = 'Managing Editor';
    } else if (accuracyPct >= 50) {
      rank = 'Senior Copy Editor';
    }

    this.summaryRank.textContent = rank;
    this.sumScore.textContent = String(this.score);
    this.sumAccuracy.textContent = `${accuracyPct}% (${this.firstTryCount}/${total})`;
    this.sumStreak.textContent = String(this.bestStreak);
    this.sumVerbs.textContent = `${this.verbsHighlighted} / ${total}`;
    this.sumFilters.textContent = `${this.cleanFilters} / ${total}`;
    this.sumBest.textContent = String(this.savedStats.bestScore);

    this.playScreen.hidden = true;
    this.summaryScreen.hidden = false;

    this.audio.playSfx('confetti_chime', { volume: 0.9 });
    this.vfx.spawnConfettiBurst(window.innerWidth * 0.5, window.innerHeight * 0.35);
  }

  private loop = (now: number): void => {
    const dt = Math.min((now - this.lastTimestamp) / 1000, 0.1);
    this.lastTimestamp = now;

    if (!this.paused) {
      this.pollGamepad();
      this.vfx.step(dt);
    }
    this.vfx.render();

    this.rafId = requestAnimationFrame(this.loop);
  };

  public getHandle(): GameHandle {
    const self = this;
    return {
      get state(): GameStateSnapshot {
        return {
          screen: self.screen,
          score: self.score,
          lives: 3,
          round: self.roundIndex + 1,
          totalRounds: SYNTHESIS_BRIEFS.length,
          streak: self.streak,
          bestStreak: self.bestStreak,
          firstTryCount: self.firstTryCount,
          verbsHighlighted: self.verbsHighlighted,
          cleanFilters: self.cleanFilters,
          verbHighlighted: self.verbHighlighted,
          crossedCardIds: Array.from(self.crossedCardIds),
          smudgedOptionIds: Array.from(self.smudgedOptionIds),
          solved: self.roundSolved,
          player: { x: 0, y: 0 },
        };
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.vfx.step(dt);
        }
        self.vfx.render();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
        self.lastTimestamp = performance.now();
      },
    };
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    this.unsubscribeAutoSave?.();
    this.audio.dispose();
  }
}
