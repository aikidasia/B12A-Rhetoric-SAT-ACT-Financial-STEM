import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { DeskAudio } from './audio';
import { countWords, PUZZLE_BANK } from './puzzles';
import { ScaleCanvasRenderer } from './scaleCanvas';
import type {
  ActiveOption,
  GameScreen,
  GameStateSnapshot,
  LifetimeStats,
  Puzzle,
} from './types';

const SHIFT_DURATION = 60;
const TIME_BONUS_BASE = 3;
const TIME_BONUS_STREAK = 4;
const TIME_PENALTY = 3;
const CORRECT_ADVANCE_DELAY = 1.08;
const WRONG_COOLDOWN_DELAY = 0.85;

const DEFAULT_STATS: LifetimeStats = {
  highScore: 0,
  bestStreak: 0,
  totalEdited: 0,
  totalWordsTrimmed: 0,
};

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function highlightOriginalDiff(original: string, spans: string[]): string {
  let html = escapeHtml(original);
  for (const span of spans) {
    const escapedSpan = escapeHtml(span);
    const pattern = new RegExp(`(${escapedSpan.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'i');
    html = html.replace(pattern, '<del class="diff-cut">$1</del>');
  }
  return html;
}

class BrevityFulcrumGame {
  private renderer: ScaleCanvasRenderer;
  private audio: DeskAudio;

  // DOM references
  private stageEl: HTMLElement;
  private titleOverlay: HTMLElement;
  private gameoverOverlay: HTMLElement;
  private hudBar: HTMLElement;
  private deskMain: HTMLElement;

  private timerValueEl: HTMLElement;
  private scoreValueEl: HTMLElement;
  private accuracyValueEl: HTMLElement;
  private streakValueEl: HTMLElement;
  private muteBtn: HTMLButtonElement;

  private journalTagEl: HTMLElement;
  private categoryTagEl: HTMLElement;
  private originalWordsEl: HTMLElement;
  private originalSentenceEl: HTMLElement;
  private feedbackBannerEl: HTMLElement;
  private optionsGridEl: HTMLElement;
  private optionButtons: HTMLButtonElement[] = [];

  private titleBestEl: HTMLElement;
  private titleControlHintEl: HTMLElement;
  private startBtn: HTMLButtonElement;
  private restartBtn: HTMLButtonElement;

  private summaryScoreEl: HTMLElement;
  private summaryRecordBadgeEl: HTMLElement;
  private summaryEditedEl: HTMLElement;
  private summaryAccuracyEl: HTMLElement;
  private summaryStreakEl: HTMLElement;
  private summaryWordsEl: HTMLElement;

  // Game state
  private screen: GameScreen = 'title';
  private paused = false;
  private timeLeft = SHIFT_DURATION;
  private lastWholeSecond = SHIFT_DURATION;
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private correctCount = 0;
  private attemptsCount = 0;
  private wordsTrimmed = 0;

  private deck: Puzzle[] = [];
  private puzzleIndex = 0;
  private currentPuzzle: Puzzle = PUZZLE_BANK[0];
  private currentOptions: ActiveOption[] = [];

  private locked = false;
  private pendingAdvanceTimer = 0;
  private pendingUnlockTimer = 0;
  private hoveredIndex: number | null = null;
  private gamepadIndex = 0;
  private prevGamepadButtons: boolean[] = [];
  private isTouchDevice = false;

  private lifetime: LifetimeStats = { ...DEFAULT_STATS };
  private lastRafTime = 0;
  private rafId = 0;

  constructor() {
    const canvas = document.getElementById('desk-canvas') as HTMLCanvasElement;
    this.renderer = new ScaleCanvasRenderer(canvas);
    this.audio = new DeskAudio();

    this.stageEl = document.getElementById('scale-stage')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.gameoverOverlay = document.getElementById('gameover-overlay')!;
    this.hudBar = document.getElementById('hud-bar')!;
    this.deskMain = document.getElementById('desk-main')!;

    this.timerValueEl = document.getElementById('hud-timer')!;
    this.scoreValueEl = document.getElementById('hud-score')!;
    this.accuracyValueEl = document.getElementById('hud-accuracy')!;
    this.streakValueEl = document.getElementById('hud-streak')!;
    this.muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;

    this.journalTagEl = document.getElementById('journal-tag')!;
    this.categoryTagEl = document.getElementById('category-tag')!;
    this.originalWordsEl = document.getElementById('original-words')!;
    this.originalSentenceEl = document.getElementById('original-sentence')!;
    this.feedbackBannerEl = document.getElementById('feedback-banner')!;
    this.optionsGridEl = document.getElementById('options-grid')!;

    this.titleBestEl = document.getElementById('title-best')!;
    this.titleControlHintEl = document.getElementById('title-control-hint')!;
    this.startBtn = document.getElementById('btn-start') as HTMLButtonElement;
    this.restartBtn = document.getElementById('btn-restart') as HTMLButtonElement;

    this.summaryScoreEl = document.getElementById('summary-score')!;
    this.summaryRecordBadgeEl = document.getElementById('summary-record')!;
    this.summaryEditedEl = document.getElementById('summary-edited')!;
    this.summaryAccuracyEl = document.getElementById('summary-accuracy')!;
    this.summaryStreakEl = document.getElementById('summary-streak')!;
    this.summaryWordsEl = document.getElementById('summary-words')!;

    this.isTouchDevice = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    if (this.isTouchDevice) {
      this.titleControlHintEl.textContent = 'Tap the sharpest phrasing to balance the scale';
    }

    this.optionButtons = Array.from(
      this.optionsGridEl.querySelectorAll<HTMLButtonElement>('.option-card')
    );

    this.bindEvents();
    this.hydrateStorage();
    this.syncStageLayout();
    this.updateMuteButton();
    this.registerWindowHandle();

    // Start live animation loop
    this.lastRafTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private async hydrateStorage(): Promise<void> {
    try {
      const saved = await loadState<Partial<LifetimeStats>>('brevity_stats', DEFAULT_STATS);
      if (saved && typeof saved === 'object') {
        this.lifetime = {
          highScore: Number.isFinite(saved.highScore) ? (saved.highScore as number) : 0,
          bestStreak: Number.isFinite(saved.bestStreak) ? (saved.bestStreak as number) : 0,
          totalEdited: Number.isFinite(saved.totalEdited) ? (saved.totalEdited as number) : 0,
          totalWordsTrimmed: Number.isFinite(saved.totalWordsTrimmed)
            ? (saved.totalWordsTrimmed as number)
            : 0,
        };
        this.renderTitleBest();
      }
    } catch {
      // Fallback to default stats
    }
  }

  private renderTitleBest(): void {
    if (this.lifetime.highScore > 0) {
      this.titleBestEl.textContent = `DESK RECORD: ${this.lifetime.highScore} PTS  •  BEST STREAK: ${this.lifetime.bestStreak}`;
      this.titleBestEl.classList.remove('hidden');
    } else {
      this.titleBestEl.classList.add('hidden');
    }
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.startShift();
    });

    // Allow tapping anywhere on the title overlay to start cleanly
    this.titleOverlay.addEventListener('click', () => {
      this.startShift();
    });

    this.restartBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.startShift();
    });

    this.muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    this.optionButtons.forEach((btn, idx) => {
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse' && this.screen === 'playing' && !this.locked) {
          this.previewOption(idx);
        }
      });

      btn.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse' && this.screen === 'playing' && !this.locked) {
          this.clearPreview();
        }
      });

      btn.addEventListener('click', () => {
        if (this.screen === 'playing') {
          this.selectOption(idx);
        }
      });
    });

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('orientationchange', this.handleResize);
  }

  private handleResize = (): void => {
    this.syncStageLayout();
  };

  private syncStageLayout(): void {
    this.renderer.resize(this.stageEl);
    if (this.screen === 'playing') {
      const rect = this.stageEl.getBoundingClientRect();
      this.renderer.setStageRect({
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
      });
    } else {
      // Frame the live brass scale proudly in the upper band above the title sheet
      this.renderer.setStageRect({
        x: 0,
        y: window.innerHeight * 0.05,
        width: window.innerWidth,
        height: window.innerHeight * 0.34,
      });
    }
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.repeat) return;
    const key = e.key.toLowerCase();

    if (key === 'm') {
      this.audio.toggleMute();
      this.updateMuteButton();
      return;
    }

    if (this.screen === 'title' || this.screen === 'gameover') {
      if (key === 'enter' || key === ' ') {
        e.preventDefault();
        this.startShift();
      }
      return;
    }

    if (this.screen === 'playing') {
      const map: Record<string, number> = {
        '1': 0,
        a: 0,
        '2': 1,
        b: 1,
        '3': 2,
        c: 2,
        '4': 3,
        d: 3,
      };
      if (key in map) {
        e.preventDefault();
        this.selectOption(map[key]);
      }
    }
  };

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const pressed = (idx: number): boolean => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number): boolean =>
      pressed(idx) && !this.prevGamepadButtons[idx];

    if (this.screen === 'title' || this.screen === 'gameover') {
      if (justPressed(0) || justPressed(9)) {
        this.startShift();
      }
    } else if (this.screen === 'playing' && !this.locked) {
      let moved = false;
      if (justPressed(12)) {
        // Up
        this.gamepadIndex = (this.gamepadIndex + 2) % 4;
        moved = true;
      } else if (justPressed(13)) {
        // Down
        this.gamepadIndex = (this.gamepadIndex + 2) % 4;
        moved = true;
      } else if (justPressed(14)) {
        // Left
        this.gamepadIndex = this.gamepadIndex % 2 === 1 ? this.gamepadIndex - 1 : this.gamepadIndex + 1;
        moved = true;
      } else if (justPressed(15)) {
        // Right
        this.gamepadIndex = this.gamepadIndex % 2 === 0 ? this.gamepadIndex + 1 : this.gamepadIndex - 1;
        moved = true;
      }

      if (moved) {
        this.optionButtons[this.gamepadIndex]?.focus();
        this.previewOption(this.gamepadIndex);
      }

      if (justPressed(0)) {
        this.selectOption(this.gamepadIndex);
      }
    }

    this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
  }

  public startShift(): void {
    this.audio.startBgm();
    this.audio.playPaper();

    this.screen = 'playing';
    this.paused = false;
    this.timeLeft = SHIFT_DURATION;
    this.lastWholeSecond = SHIFT_DURATION;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.correctCount = 0;
    this.attemptsCount = 0;
    this.wordsTrimmed = 0;
    this.locked = false;
    this.pendingAdvanceTimer = 0;
    this.pendingUnlockTimer = 0;
    this.hoveredIndex = null;

    this.deck = shuffleArray(PUZZLE_BANK);
    this.puzzleIndex = 0;

    this.renderer.clearEffects();
    this.titleOverlay.classList.add('hidden');
    this.gameoverOverlay.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.deskMain.classList.remove('hidden');

    this.loadPuzzle(0);
    this.updateHud();

    // Sync stage layout after DOM becomes visible
    requestAnimationFrame(() => this.syncStageLayout());
    this.syncStageLayout();
  }

  private loadPuzzle(index: number): void {
    if (index >= this.deck.length) {
      // Reshuffle for endless high-speed shifts
      const lastId = this.currentPuzzle.id;
      this.deck = shuffleArray(PUZZLE_BANK);
      if (this.deck[0].id === lastId && this.deck.length > 1) {
        [this.deck[0], this.deck[1]] = [this.deck[1], this.deck[0]];
      }
      this.puzzleIndex = 0;
    } else {
      this.puzzleIndex = index;
    }

    this.currentPuzzle = this.deck[this.puzzleIndex];
    const letters: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
    const shuffledOpts = shuffleArray(this.currentPuzzle.options);

    this.currentOptions = shuffledOpts.map((opt, idx) => ({
      ...opt,
      letter: letters[idx],
      wordCount: countWords(opt.text),
    }));

    const origWords = countWords(this.currentPuzzle.original);
    this.journalTagEl.textContent = this.currentPuzzle.journalTag;
    this.categoryTagEl.textContent = this.currentPuzzle.category.toUpperCase();
    this.originalWordsEl.textContent = `${origWords} WORDS`;
    this.originalSentenceEl.textContent = this.currentPuzzle.original;

    this.feedbackBannerEl.className = 'feedback-banner idle';
    this.feedbackBannerEl.textContent = this.isTouchDevice
      ? 'Tap the shortest complete phrasing that keeps 100% meaning'
      : 'Hover to weigh word count • Click or press 1–4 to stamp your edit';

    this.optionButtons.forEach((btn, idx) => {
      const opt = this.currentOptions[idx];
      btn.className = 'option-card';
      btn.disabled = false;

      const keyBadge = btn.querySelector('.opt-key') as HTMLElement;
      const countBadge = btn.querySelector('.opt-words') as HTMLElement;
      const textEl = btn.querySelector('.opt-text') as HTMLElement;

      keyBadge.textContent = this.isTouchDevice ? opt.letter : `${opt.letter} · ${idx + 1}`;
      countBadge.textContent = `${opt.wordCount} words`;
      textEl.textContent = opt.text;
    });

    this.hoveredIndex = null;
    this.renderer.setScaleState({
      originalWords: origWords,
      previewWords: null,
      previewLabel: null,
      verdict: 'idle',
      verdictText: `ORIGINAL: ${origWords} WORDS (BLOATED)`,
      meaningPct: null,
      wordCountDisplay: origWords,
    });
  }

  private previewOption(index: number): void {
    if (this.locked || this.screen !== 'playing') return;
    const opt = this.currentOptions[index];
    if (!opt) return;
    if (this.hoveredIndex !== index) {
      this.hoveredIndex = index;
      this.audio.playHover();
    }

    const origWords = countWords(this.currentPuzzle.original);
    const diff = origWords - opt.wordCount;
    const diffStr = diff > 0 ? `-${diff} WORDS` : diff === 0 ? 'SAME LENGTH' : `+${Math.abs(diff)} WORDS`;

    this.renderer.setScaleState({
      originalWords: origWords,
      previewWords: opt.wordCount,
      previewLabel: opt.letter,
      verdict: 'preview',
      verdictText: `OPTION ${opt.letter}: ${opt.wordCount} WORDS (${diffStr})`,
      meaningPct: null,
      wordCountDisplay: opt.wordCount,
    });
  }

  private clearPreview(): void {
    if (this.locked || this.screen !== 'playing') return;
    this.hoveredIndex = null;
    const origWords = countWords(this.currentPuzzle.original);
    this.renderer.setScaleState({
      originalWords: origWords,
      previewWords: null,
      previewLabel: null,
      verdict: 'idle',
      verdictText: `ORIGINAL: ${origWords} WORDS (BLOATED)`,
      meaningPct: null,
      wordCountDisplay: origWords,
    });
  }

  public selectOption(index: number): void {
    if (this.screen !== 'playing' || this.locked) return;
    const opt = this.currentOptions[index];
    if (!opt) return;

    this.audio.unlockAndLoad();
    this.attemptsCount += 1;

    const origWords = countWords(this.currentPuzzle.original);
    const btn = this.optionButtons[index];

    if (opt.isOptimal) {
      this.locked = true;
      this.correctCount += 1;
      this.streak += 1;
      if (this.streak > this.bestStreak) {
        this.bestStreak = this.streak;
      }

      const trimmedCount = Math.max(1, origWords - opt.wordCount);
      this.wordsTrimmed += trimmedCount;

      const timeBonus = this.streak >= 3 ? TIME_BONUS_STREAK : TIME_BONUS_BASE;
      this.timeLeft = Math.min(99, this.timeLeft + timeBonus);

      const streakMult = Math.min(4, 1 + Math.floor((this.streak - 1) / 2) * 0.5);
      const pts = Math.round((100 + trimmedCount * 20) * streakMult);
      this.score += pts;

      // Visual & audio celebration
      btn.classList.add('correct');
      this.optionButtons.forEach((b, i) => {
        if (i !== index) b.classList.add('dimmed');
      });

      // Crisp word-diff highlight on the original sentence
      this.originalSentenceEl.innerHTML = highlightOriginalDiff(
        this.currentPuzzle.original,
        this.currentPuzzle.redundantSpans
      );

      this.feedbackBannerEl.className = 'feedback-banner success';
      this.feedbackBannerEl.textContent = `TRIMMED ${trimmedCount} WORD${trimmedCount === 1 ? '' : 'S'} (+${timeBonus}s) — ${opt.explanation}`;

      this.renderer.setScaleState({
        originalWords: origWords,
        previewWords: opt.wordCount,
        previewLabel: opt.letter,
        verdict: 'balanced',
        verdictText: `BALANCED! ${opt.wordCount} WORDS · 100% MEANING`,
        meaningPct: 100,
        wordCountDisplay: opt.wordCount,
      });

      const stampWord = this.streak >= 3 ? 'CONCISE!' : 'APPROVED';
      const stampSub = `TRIMMED ${trimmedCount} WORD${trimmedCount === 1 ? '' : 'S'} · +${timeBonus}s`;
      this.renderer.triggerStamp(stampWord, stampSub, '#B91C1C');

      const sentenceRect = this.originalSentenceEl.getBoundingClientRect();
      this.renderer.spawnConfettiLetters(
        this.currentPuzzle.trimmedWords,
        sentenceRect.bottom > 0 ? sentenceRect.bottom : undefined
      );
      this.renderer.spawnCallout(`+${timeBonus}s`, '#15803D', -78, -14);
      this.renderer.spawnCallout(`+${pts}`, '#B91C1C', 78, -14);

      this.audio.playStamp();
      this.audio.playConfetti();
      navigator.vibrate?.(18);

      this.pendingAdvanceTimer = CORRECT_ADVANCE_DELAY;
    } else {
      // Incorrect choice: polite rejection, minor time penalty, reset streak, educational 1-line explanation
      this.locked = true;
      this.streak = 0;
      this.timeLeft = Math.max(0, this.timeLeft - TIME_PENALTY);

      btn.classList.add('wrong');
      btn.disabled = true;

      const isOverweight = opt.meaningScore >= 90;
      this.feedbackBannerEl.className = 'feedback-banner error';
      this.feedbackBannerEl.textContent = `${opt.failureTag.toUpperCase()} (-${TIME_PENALTY}s) — ${opt.explanation}`;

      this.renderer.setScaleState({
        originalWords: origWords,
        previewWords: opt.wordCount,
        previewLabel: opt.letter,
        verdict: isOverweight ? 'overweight' : 'underweight',
        verdictText: isOverweight
          ? `OVERWEIGHT: ${opt.failureTag.toUpperCase()}`
          : `${opt.failureTag.toUpperCase()}!`,
        meaningPct: opt.meaningScore,
        wordCountDisplay: opt.wordCount,
      });

      this.renderer.spawnCallout(`-${TIME_PENALTY}s`, '#B91C1C', 0, -10);
      this.audio.playReject();
      navigator.vibrate?.([12, 30, 12]);

      if (this.timeLeft <= 0) {
        this.finishShift();
      } else {
        this.pendingUnlockTimer = WRONG_COOLDOWN_DELAY;
      }
    }

    this.updateHud();
  }

  private finishShift(): void {
    if (this.screen === 'gameover') return;
    this.screen = 'gameover';
    this.locked = true;
    this.timeLeft = 0;
    this.pendingAdvanceTimer = 0;
    this.pendingUnlockTimer = 0;

    this.audio.stopBgm();
    this.audio.playShiftEnd();

    const isNewRecord = this.score > this.lifetime.highScore && this.score > 0;
    this.lifetime = {
      highScore: Math.max(this.lifetime.highScore, this.score),
      bestStreak: Math.max(this.lifetime.bestStreak, this.bestStreak),
      totalEdited: this.lifetime.totalEdited + this.correctCount,
      totalWordsTrimmed: this.lifetime.totalWordsTrimmed + this.wordsTrimmed,
    };
    saveState('brevity_stats', this.lifetime).catch(() => {});

    const acc = this.getAccuracy();
    this.summaryScoreEl.textContent = String(this.score);
    this.summaryEditedEl.textContent = String(this.correctCount);
    this.summaryAccuracyEl.textContent = `${acc}%`;
    this.summaryStreakEl.textContent = `${this.bestStreak}×`;
    this.summaryWordsEl.textContent = String(this.wordsTrimmed);
    this.summaryRecordBadgeEl.classList.toggle('hidden', !isNewRecord);

    this.gameoverOverlay.classList.remove('hidden');
    this.renderTitleBest();
    this.updateHud();
  }

  private getAccuracy(): number {
    if (this.attemptsCount === 0) return 100;
    return Math.round((this.correctCount / this.attemptsCount) * 100);
  }

  private updateHud(): void {
    const secs = Math.max(0, this.timeLeft);
    this.timerValueEl.textContent = `${secs.toFixed(1)}s`;
    this.timerValueEl.classList.toggle('urgent', secs <= 10 && this.screen === 'playing');

    this.scoreValueEl.textContent = String(this.score);
    this.accuracyValueEl.textContent = `${this.getAccuracy()}%`;
    this.streakValueEl.textContent = `${this.streak}×`;
    this.streakValueEl.classList.toggle('hot', this.streak >= 3);
  }

  private updateMuteButton(): void {
    const muted = this.audio.isMuted();
    this.muteBtn.textContent = muted ? 'SOUND: OFF' : 'SOUND: ON';
    this.muteBtn.setAttribute('aria-pressed', String(muted));
  }

  public step(dt: number): void {
    const clampedDt = Math.min(0.05, Math.max(0, dt));

    if (this.screen === 'playing' && !this.paused) {
      // Countdown timer pauses briefly during the celebratory stamp transition so bonus feels great
      if (this.pendingAdvanceTimer > 0) {
        this.pendingAdvanceTimer -= clampedDt;
        if (this.pendingAdvanceTimer <= 0) {
          this.pendingAdvanceTimer = 0;
          this.locked = false;
          this.audio.playPaper();
          this.loadPuzzle(this.puzzleIndex + 1);
        }
      } else {
        this.timeLeft = Math.max(0, this.timeLeft - clampedDt);

        // Low-time mechanical tick under 10 seconds
        const whole = Math.ceil(this.timeLeft);
        if (whole <= 10 && whole > 0 && whole < this.lastWholeSecond) {
          this.audio.playTick();
        }
        this.lastWholeSecond = whole;

        if (this.pendingUnlockTimer > 0) {
          this.pendingUnlockTimer -= clampedDt;
          if (this.pendingUnlockTimer <= 0) {
            this.pendingUnlockTimer = 0;
            this.locked = false;
          }
        }

        if (this.timeLeft <= 0) {
          this.finishShift();
        }
      }

      this.updateHud();
    }

    this.renderer.update(clampedDt);
  }

  private loop = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0, (now - this.lastRafTime) / 1000));
    this.lastRafTime = now;

    this.pollGamepad();
    this.step(dt);
    this.renderer.render(true);

    this.rafId = requestAnimationFrame(this.loop);
  };

  private getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      timeLeft: Math.round(this.timeLeft * 10) / 10,
      streak: this.streak,
      bestStreak: this.bestStreak,
      correctCount: this.correctCount,
      attemptsCount: this.attemptsCount,
      accuracy: this.getAccuracy(),
      wordsTrimmed: this.wordsTrimmed,
      puzzleIndex: this.puzzleIndex,
      puzzleId: this.currentPuzzle.id,
      highScore: this.lifetime.highScore,
      muted: this.audio.isMuted(),
      lives: this.screen === 'gameover' ? 0 : 1,
      player: {
        streak: this.streak,
        score: this.score,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
        self.renderer.render(true);
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      selectOption(index: number): void {
        self.selectOption(index);
      },
      startShift(): void {
        self.startShift();
      },
    };
  }

  public destroy(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('orientationchange', this.handleResize);
    this.audio.dispose();
  }
}

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }
  new BrevityFulcrumGame();
}

boot();
