import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { NewsroomAudio } from './audio';
import { NewsroomCanvas } from './ambient';
import { ALL_CASES, SHIFT_CONFIG, SPIN_META, getCasesForShift } from './cases';
import { renderComparisonChartSVG, renderRawBaselineStrip } from './charts';
import type {
  BriefSegment,
  CaseData,
  DataPoint,
  GameStateSnapshot,
  PolicyBrief,
  SaveRecord,
  ScreenMode,
  SpinCategory,
  ViewMode,
} from './types';

const DEFAULT_SAVE: SaveRecord = {
  schemaVersion: 1,
  bestScore: 0,
  bestAccuracy: 0,
  highestShiftCleared: 0,
  casesPublished: 0,
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function computeByline(accuracy: number, shift: number, outcome: 'cleared' | 'timeout'): string {
  if (outcome === 'timeout') return 'NIGHT DESK COPY EDITOR';
  if (accuracy >= 95 && shift >= 3) return 'PULITZER-TRACK DATA EDITOR';
  if (accuracy >= 90) return 'CHIEF DATA-LITERACY EDITOR';
  if (accuracy >= 75) return 'SENIOR FINANCIAL EDITOR';
  return 'METRO FACT-CHECK DESK';
}

class DataSpinDetectorGame {
  private audio: NewsroomAudio;
  private bgCanvas: NewsroomCanvas;
  private save: SaveRecord = { ...DEFAULT_SAVE };

  // Screens & Shift State
  private screen: ScreenMode = 'title';
  private shift = 0; // 0 = tutorial, 1..3 = timed shifts
  private shiftCases: CaseData[] = [];
  private caseIndex = 0;
  private viewMode: ViewMode = 'framed';

  // Active Case State
  private activePoints: DataPoint[] = [];
  private activeBriefs: [PolicyBrief, PolicyBrief] | null = null;
  private flaggedIds = new Set<string>();
  private revealedByBotId: string | null = null;
  private selectedSegmentId: string | null = null;
  private crashTriggered = false;
  private crashBannerVisible = false;
  private caseCleared = false;
  private shiftOutcome: 'none' | 'cleared' | 'timeout' = 'none';

  // Scoring & Timer
  private score = 0;
  private totalAttempts = 0;
  private correctFlags = 0;
  private mistakes = 0;
  private streak = 0;
  private timeLeft = 0;
  private maxTime = 0;
  private botCharges = 1;
  private paused = false;
  private lastTickTs = 0;
  private rafId: number | null = null;
  private lastFeedback = '';
  private lastFeedbackTone: 'info' | 'good' | 'bad' | 'bot' = 'info';
  private tutorialStep = 0; // 0: toggle raw, 1: flag spin, 2: complete
  private hasToggledRawInTutorial = false;

  // DOM Elements
  private titleOverlay: HTMLElement;
  private deskShell: HTMLElement;
  private frontPageOverlay: HTMLElement;
  private crashOverlay: HTMLElement;
  private pickerEl: HTMLElement;
  private toastEl: HTMLElement;
  private isCoarsePointer = false;

  constructor() {
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.audio = new NewsroomAudio();
    const canvas = document.getElementById('desk-canvas') as HTMLCanvasElement;
    this.bgCanvas = new NewsroomCanvas(canvas);

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.deskShell = document.getElementById('desk-shell')!;
    this.frontPageOverlay = document.getElementById('frontpage-overlay')!;
    this.crashOverlay = document.getElementById('crash-overlay')!;
    this.pickerEl = document.getElementById('spin-picker')!;
    this.toastEl = document.getElementById('editor-feedback')!;

    this.bindStaticEvents();
    this.hydrateSave();
    this.registerWindowHandle();
    this.renderTitleStats();
    this.startTimerLoop();
  }

  private async hydrateSave(): Promise<void> {
    const raw = await loadState<Partial<SaveRecord>>('data_spin_save_v1', DEFAULT_SAVE);
    if (raw && typeof raw === 'object') {
      this.save = {
        ...DEFAULT_SAVE,
        bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
        bestAccuracy: Number.isFinite(raw.bestAccuracy) ? Number(raw.bestAccuracy) : 0,
        highestShiftCleared: Number.isFinite(raw.highestShiftCleared)
          ? Number(raw.highestShiftCleared)
          : 0,
        casesPublished: Number.isFinite(raw.casesPublished) ? Number(raw.casesPublished) : 0,
      };
    }
    this.renderTitleStats();
    registerAutoSave(() => ({ data_spin_save_v1: this.save }), { intervalMs: 15000 });
  }

  private persistSave(): void {
    saveState('data_spin_save_v1', this.save).catch(() => {});
  }

  private bindStaticEvents(): void {
    const unlockOnce = () => {
      this.audio.unlockAndStartBgm();
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });

    // Title buttons
    document.getElementById('btn-start-tutorial')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('paper');
      this.startShift(0);
    });
    document.getElementById('btn-start-shift1')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('paper');
      this.startShift(1);
    });

    // HUD buttons
    document.getElementById('btn-toggle-view')?.addEventListener('click', () => this.toggleView());
    document.getElementById('btn-fact-bot')?.addEventListener('click', () => this.useFactCheckBot());
    document.getElementById('btn-mute')?.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      const btn = document.getElementById('btn-mute');
      if (btn) btn.textContent = muted ? 'SOUND: OFF' : 'SOUND: ON';
    });
    document.getElementById('btn-next-case')?.addEventListener('click', () => this.advanceCase());

    // Crash dismiss
    document.getElementById('btn-dismiss-crash')?.addEventListener('click', () => {
      this.dismissCrashBanner();
    });

    // Front Page buttons
    document.getElementById('btn-fp-next')?.addEventListener('click', () => {
      this.audio.play('paper');
      if (this.shiftOutcome === 'timeout') {
        this.startShift(this.shift);
      } else if (this.shift < 3) {
        this.startShift(this.shift + 1);
      } else {
        this.startShift(1);
      }
    });
    document.getElementById('btn-fp-title')?.addEventListener('click', () => {
      this.audio.play('paper');
      this.showTitle();
    });

    // Spin picker category buttons
    this.pickerEl.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const cat = btn.dataset.category as SpinCategory;
        if (this.selectedSegmentId && cat) {
          this.submitFlag(this.selectedSegmentId, cat, e.clientX, e.clientY);
        }
      });
    });
    document.getElementById('btn-picker-close')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closePicker();
    });

    // Click outside closes picker
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      if (
        this.selectedSegmentId &&
        target &&
        !target.closest('#spin-picker') &&
        !target.closest('.phrase-chip')
      ) {
        this.closePicker();
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.screen === 'title') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.audio.play('paper');
        this.startShift(0);
      }
      return;
    }

    if (this.screen === 'gameover') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        document.getElementById('btn-fp-next')?.click();
      }
      return;
    }

    // Playing screen
    if (this.crashBannerVisible) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        this.dismissCrashBanner();
      }
      return;
    }

    if (this.caseCleared) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.advanceCase();
      }
      return;
    }

    if (e.key === ' ' || e.key === 'Tab') {
      e.preventDefault();
      this.toggleView();
      return;
    }

    if (e.key === 'b' || e.key === 'B') {
      e.preventDefault();
      this.useFactCheckBot();
      return;
    }

    if (e.key === 'Escape') {
      if (this.selectedSegmentId) {
        e.preventDefault();
        this.closePicker();
      }
      return;
    }

    if (e.key === '1' || e.key === '2' || e.key === '3') {
      if (this.selectedSegmentId) {
        e.preventDefault();
        const map: Record<string, SpinCategory> = {
          '1': 'relative_vs_absolute',
          '2': 'cherry_picked_dates',
          '3': 'loaded_verbs',
        };
        const chipEl = document.querySelector<HTMLElement>(
          `.phrase-chip[data-seg-id="${this.selectedSegmentId}"]`
        );
        const rect = chipEl?.getBoundingClientRect();
        this.submitFlag(
          this.selectedSegmentId,
          map[e.key],
          rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.5,
          rect ? rect.top + rect.height * 0.5 : window.innerHeight * 0.5
        );
      }
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'd' || e.key === 'a') {
      e.preventDefault();
      this.cycleSelectedPhrase(e.key === 'ArrowRight' || e.key === 'd' ? 1 : -1);
    }
  }

  private cycleSelectedPhrase(dir: 1 | -1): void {
    const chips = Array.from(
      document.querySelectorAll<HTMLElement>('.phrase-chip:not(.is-flagged)')
    );
    if (chips.length === 0) return;
    let idx = chips.findIndex((c) => c.dataset.segId === this.selectedSegmentId);
    if (idx === -1) idx = dir > 0 ? 0 : chips.length - 1;
    else idx = (idx + dir + chips.length) % chips.length;
    const chosen = chips[idx];
    const segId = chosen.dataset.segId;
    if (segId) {
      this.openPickerForSegment(segId, chosen);
    }
  }

  public showTitle(): void {
    this.screen = 'title';
    this.closePicker();
    this.titleOverlay.classList.remove('hidden');
    this.deskShell.classList.add('hidden');
    this.frontPageOverlay.classList.add('hidden');
    this.crashOverlay.classList.add('hidden');
    this.bgCanvas.setLowTimeUrgency(0);
    this.renderTitleStats();
  }

  private renderTitleStats(): void {
    const statsEl = document.getElementById('title-record-strip');
    if (!statsEl) return;
    if (this.save.bestScore > 0) {
      statsEl.innerHTML = `
        <span>BEST SCORE: <strong>${this.save.bestScore}</strong></span>
        <span>•</span>
        <span>TOP ACCURACY: <strong>${this.save.bestAccuracy}%</strong></span>
        <span>•</span>
        <span>CASES PUBLISHED: <strong>${this.save.casesPublished}</strong></span>
      `;
    } else {
      statsEl.innerHTML = `<span>SENIOR DATA-LITERACY DESK • EDITION NO. 628</span>`;
    }
    const hintEl = document.getElementById('title-controls-hint');
    if (hintEl) {
      hintEl.textContent = this.isCoarsePointer
        ? 'Tap RAW DATA to compare axes • Tap highlighted phrases to strip spin'
        : 'SPACE / TAB: Raw Data View • Click Phrase + 1 / 2 / 3: Flag Spin • B: Fact-Check Bot';
    }
  }

  public startShift(shiftNum = 0): void {
    this.shift = Math.max(0, Math.min(3, shiftNum));
    this.shiftCases = getCasesForShift(this.shift);
    if (this.shiftCases.length === 0) {
      this.shiftCases = [ALL_CASES[0]];
    }
    const cfg = SHIFT_CONFIG[this.shift] ?? SHIFT_CONFIG[1];

    this.screen = 'playing';
    this.caseIndex = 0;
    this.score = 0;
    this.totalAttempts = 0;
    this.correctFlags = 0;
    this.mistakes = 0;
    this.streak = 0;
    this.maxTime = cfg.timeLimitSec;
    this.timeLeft = cfg.timeLimitSec;
    this.botCharges = cfg.botCharges;
    this.shiftOutcome = 'none';
    this.tutorialStep = 0;
    this.hasToggledRawInTutorial = false;

    this.titleOverlay.classList.add('hidden');
    this.frontPageOverlay.classList.add('hidden');
    this.crashOverlay.classList.add('hidden');
    this.deskShell.classList.remove('hidden');

    this.loadCase(0);
  }

  private loadCase(index: number): void {
    this.caseIndex = index;
    const c = this.currentCase();
    this.activePoints = c.dataPoints.map((p) => ({ ...p }));
    // Deep clone briefs so crash injections never mutate master definitions
    this.activeBriefs = [
      {
        ...c.briefs[0],
        headlineSegments: c.briefs[0].headlineSegments.map((s) => ({ ...s })),
        bodySegments: c.briefs[0].bodySegments.map((s) => ({ ...s })),
      },
      {
        ...c.briefs[1],
        headlineSegments: c.briefs[1].headlineSegments.map((s) => ({ ...s })),
        bodySegments: c.briefs[1].bodySegments.map((s) => ({ ...s })),
      },
    ];

    this.viewMode = 'framed';
    this.flaggedIds.clear();
    this.revealedByBotId = null;
    this.selectedSegmentId = null;
    this.crashTriggered = false;
    this.crashBannerVisible = false;
    this.caseCleared = false;
    this.closePicker();

    if (c.isTutorial) {
      this.setFeedback(
        'STEP 1: Toggle RAW DATA (Space/Tab or top button) to expose how both charts distort the exact same 2→3 dataset.',
        'info'
      );
    } else {
      this.setFeedback(
        `Inspect both briefs on "${c.topic}". Toggle RAW DATA to verify axes & dates, then flag every spin phrase.`,
        'info'
      );
    }

    this.renderWorkspace();
  }

  private currentCase(): CaseData {
    return this.shiftCases[this.caseIndex] ?? ALL_CASES[0];
  }

  private getAllSegments(): BriefSegment[] {
    if (!this.activeBriefs) return [];
    return [
      ...this.activeBriefs[0].headlineSegments,
      ...this.activeBriefs[0].bodySegments,
      ...this.activeBriefs[1].headlineSegments,
      ...this.activeBriefs[1].bodySegments,
    ];
  }

  private getSpinSegments(): BriefSegment[] {
    return this.getAllSegments().filter((s) => s.kind !== 'neutral');
  }

  private findSegmentById(id: string): BriefSegment | undefined {
    return this.getAllSegments().find((s) => s.id === id);
  }

  public toggleView(): void {
    if (this.screen !== 'playing' || this.crashBannerVisible) return;
    this.viewMode = this.viewMode === 'framed' ? 'raw' : 'framed';
    this.audio.play('paper', this.viewMode === 'raw' ? 1.08 : 0.94);

    if (this.currentCase().isTutorial && !this.hasToggledRawInTutorial && this.viewMode === 'raw') {
      this.hasToggledRawInTutorial = true;
      this.tutorialStep = 1;
      this.setFeedback(
        'GREAT! Notice the true 0–8 baseline: both briefs describe 2→3 startups. Now click any underlined phrase and tag its spin (1, 2, or 3)!',
        'good'
      );
    }
    this.renderWorkspace();
  }

  public useFactCheckBot(): void {
    if (this.screen !== 'playing' || this.crashBannerVisible || this.caseCleared) return;
    if (this.botCharges <= 0) {
      this.audio.play('error');
      this.setFeedback('Fact-Check Bot battery depleted for this shift.', 'bad');
      return;
    }

    const unflagged = this.getSpinSegments().filter((s) => !this.flaggedIds.has(s.id));
    if (unflagged.length === 0) return;

    this.botCharges--;
    const target = unflagged[0];
    this.revealedByBotId = target.id;
    this.audio.play('bot');
    this.bgCanvas.triggerBotScan();

    const meta = SPIN_META[target.kind as SpinCategory];
    this.setFeedback(
      `FACT-CHECK BOT LOCK: "${target.text}" → Flag as [${meta.key}] ${meta.label}!`,
      'bot'
    );

    this.renderWorkspace();

    // Auto-select the scanned phrase so player can confirm with 1 click or 1 keypress
    const chip = document.querySelector<HTMLElement>(`.phrase-chip[data-seg-id="${target.id}"]`);
    if (chip) {
      this.openPickerForSegment(target.id, chip);
    }
  }

  private openPickerForSegment(segId: string, anchorEl: HTMLElement): void {
    if (this.caseCleared || this.crashBannerVisible) return;
    const seg = this.findSegmentById(segId);
    if (!seg || this.flaggedIds.has(segId)) return;

    this.selectedSegmentId = segId;
    document.querySelectorAll('.phrase-chip.is-selected').forEach((el) => {
      el.classList.remove('is-selected');
    });
    anchorEl.classList.add('is-selected');

    const phrasePreview = document.getElementById('picker-phrase-preview');
    if (phrasePreview) {
      phrasePreview.textContent = `"${seg.text}"`;
    }
    document.getElementById('btn-picker-close')?.classList.remove('hidden');
    this.pickerEl.classList.add('is-active');
    this.pickerEl.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((btn) => {
      btn.disabled = false;
    });
  }

  private closePicker(): void {
    this.selectedSegmentId = null;
    this.pickerEl.classList.remove('is-active');
    document.getElementById('btn-picker-close')?.classList.add('hidden');
    const phrasePreview = document.getElementById('picker-phrase-preview');
    if (phrasePreview) {
      phrasePreview.textContent = 'Select any underlined phrase above';
    }
    this.pickerEl.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((btn) => {
      btn.disabled = true;
    });
    document.querySelectorAll('.phrase-chip.is-selected').forEach((el) => {
      el.classList.remove('is-selected');
    });
  }

  private submitFlag(segId: string, chosenCategory: SpinCategory, fxX: number, fxY: number): void {
    const seg = this.findSegmentById(segId);
    if (!seg || this.flaggedIds.has(segId)) return;

    this.totalAttempts++;
    this.closePicker();

    if (seg.kind === chosenCategory) {
      // Correct spin detected!
      this.flaggedIds.add(segId);
      if (this.revealedByBotId === segId) this.revealedByBotId = null;
      this.correctFlags++;
      this.streak++;
      const gained = 150 + Math.min(4, this.streak - 1) * 50;
      this.score += gained;

      this.audio.play('typewriter', 1 + Math.min(0.24, (this.streak - 1) * 0.04));
      this.bgCanvas.burst(fxX, fxY, '#10B981', 20);
      if (navigator.vibrate) navigator.vibrate(15);

      this.setFeedback(
        `STRIPPED! +${gained} pts — ${seg.explanation}`,
        'good'
      );

      // Check for Breaking Market Crash injection mid-case!
      const c = this.currentCase();
      if (c.crashEvent && !this.crashTriggered && this.flaggedIds.size >= 2) {
        this.triggerMarketCrash();
      } else {
        this.checkCaseCompletion();
      }
    } else {
      // Incorrect flag (wrong category or neutral fact)
      this.mistakes++;
      this.streak = 0;
      if (this.maxTime > 0) {
        this.timeLeft = Math.max(1, this.timeLeft - 5);
      }
      this.audio.play('error');
      this.bgCanvas.burst(fxX, fxY, '#EF4444', 14);
      if (navigator.vibrate) navigator.vibrate([20, 30, 20]);

      const chip = document.querySelector<HTMLElement>(`.phrase-chip[data-seg-id="${segId}"]`);
      if (chip) {
        chip.classList.remove('shake-error');
        void chip.offsetWidth;
        chip.classList.add('shake-error');
      }

      if (seg.kind === 'neutral') {
        this.setFeedback(
          `RED-PEN PENALTY${this.maxTime > 0 ? ' (-5s)' : ''}: "${seg.text}" is factual reporting, not spin! ${seg.explanation}`,
          'bad'
        );
      } else {
        const chosenMeta = SPIN_META[chosenCategory];
        this.setFeedback(
          `NOT ${chosenMeta.shortLabel.toUpperCase()}${this.maxTime > 0 ? ' (-5s)' : ''}: Re-check the phrasing and Raw Data view for "${seg.text}".`,
          'bad'
        );
      }
    }

    this.renderWorkspace();
  }

  private triggerMarketCrash(): void {
    const c = this.currentCase();
    const ev = c.crashEvent;
    if (!ev || !this.activeBriefs) return;

    this.crashTriggered = true;
    this.crashBannerVisible = true;

    // Mutate active dataset & target brief dynamically
    this.activePoints.push({ ...ev.shockPoint });
    const targetBrief = ev.targetSide === 'left' ? this.activeBriefs[0] : this.activeBriefs[1];
    targetBrief.bodySegments.push({ ...ev.injectedSegment });
    targetBrief.chartCaptionFramed = ev.updatedCaptionFramed;

    this.audio.play('alert');
    this.bgCanvas.triggerCrashFlash();

    const hl = document.getElementById('crash-headline');
    const sub = document.getElementById('crash-subhead');
    if (hl) hl.textContent = ev.headline;
    if (sub) sub.textContent = ev.subhead;
    this.crashOverlay.classList.remove('hidden');
  }

  private dismissCrashBanner(): void {
    if (!this.crashBannerVisible) return;
    this.crashBannerVisible = false;
    this.crashOverlay.classList.add('hidden');
    this.audio.play('paper');
    this.setFeedback(
      'LIVE UPDATE INJECTED! Re-evaluate the updated chart and flag the new breaking-news spin!',
      'bad'
    );
    this.renderWorkspace();
  }

  private checkCaseCompletion(): void {
    const spins = this.getSpinSegments();
    const allCleared = spins.every((s) => this.flaggedIds.has(s.id));
    if (!allCleared) return;

    this.caseCleared = true;
    this.tutorialStep = 2;
    this.audio.play('publish');
    this.bgCanvas.burst(window.innerWidth * 0.5, window.innerHeight * 0.35, '#D97706', 28);

    const c = this.currentCase();
    this.save.casesPublished++;
    this.persistSave();

    this.setFeedback(
      `CLEAN COPY VERIFIED! "${c.frontPageHeadline}"`,
      'good'
    );
  }

  private advanceCase(): void {
    if (!this.caseCleared) return;
    this.audio.play('paper');
    if (this.caseIndex + 1 < this.shiftCases.length) {
      this.loadCase(this.caseIndex + 1);
    } else {
      this.finishShift('cleared');
    }
  }

  private finishShift(outcome: 'cleared' | 'timeout'): void {
    this.screen = 'gameover';
    this.shiftOutcome = outcome;
    this.closePicker();
    this.crashOverlay.classList.add('hidden');
    this.bgCanvas.setLowTimeUrgency(0);

    const accuracy =
      this.totalAttempts > 0
        ? Math.round((this.correctFlags / this.totalAttempts) * 100)
        : 100;
    const timeBonus = outcome === 'cleared' && this.maxTime > 0 ? Math.round(this.timeLeft * 8) : 0;
    this.score += timeBonus;

    if (outcome === 'cleared') {
      this.audio.play('publish');
      this.save.bestScore = Math.max(this.save.bestScore, this.score);
      this.save.bestAccuracy = Math.max(this.save.bestAccuracy, accuracy);
      this.save.highestShiftCleared = Math.max(this.save.highestShiftCleared, this.shift);
      this.persistSave();
    } else {
      this.audio.play('error');
    }

    const featuredCase = this.shiftCases[this.caseIndex] ?? this.shiftCases[0];
    const byline = computeByline(accuracy, this.shift, outcome);

    const editionTag = document.getElementById('fp-edition-tag');
    const headlineEl = document.getElementById('fp-headline');
    const subheadEl = document.getElementById('fp-subhead');
    const leadEl = document.getElementById('fp-lead');
    const bylineEl = document.getElementById('fp-byline');
    const statsEl = document.getElementById('fp-stats');
    const nextBtn = document.getElementById('btn-fp-next');
    const sealImg = document.getElementById('fp-seal-img');

    if (editionTag) {
      editionTag.textContent =
        outcome === 'cleared'
          ? `THE DAILY BASELINE • ${SHIFT_CONFIG[this.shift]?.title ?? 'SPECIAL EDITION'} CLEARED`
          : `DEADLINE MISSED • PRESSES STOPPED`;
      editionTag.classList.toggle('is-timeout', outcome === 'timeout');
    }
    if (headlineEl) {
      headlineEl.textContent =
        outcome === 'cleared'
          ? featuredCase.frontPageHeadline
          : 'Unchecked Spin Slipped Past Deadline — Desk Requests Re-Edit';
    }
    if (subheadEl) {
      subheadEl.textContent =
        outcome === 'cleared'
          ? featuredCase.frontPageSubhead
          : `You stripped ${this.correctFlags} spin claims before the clock ran out.`;
    }
    if (leadEl) {
      leadEl.textContent =
        outcome === 'cleared'
          ? featuredCase.frontPageLead
          : 'Toggle Raw Data early to spot truncated y-axes and cherry-picked date ranges before flagging headlines.';
    }
    if (bylineEl) {
      bylineEl.textContent = `BYLINE: ${byline}`;
    }
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="fp-stat"><span>SCORE</span><strong>${this.score}</strong></div>
        <div class="fp-stat"><span>ACCURACY</span><strong>${accuracy}%</strong></div>
        <div class="fp-stat"><span>SPIN STRIPPED</span><strong>${this.correctFlags}</strong></div>
        <div class="fp-stat"><span>TIME BONUS</span><strong>+${timeBonus}</strong></div>
      `;
    }
    if (nextBtn) {
      if (outcome === 'timeout') {
        nextBtn.textContent = `RETRY SHIFT ${this.shift}`;
      } else if (this.shift === 0) {
        nextBtn.textContent = 'START SHIFT 1 →';
      } else if (this.shift < 3) {
        nextBtn.textContent = `NEXT: SHIFT ${this.shift + 1} →`;
      } else {
        nextBtn.textContent = 'PLAY NEW SHIFT 1 →';
      }
    }
    if (sealImg) {
      sealImg.classList.toggle('hidden', outcome === 'timeout');
    }

    this.deskShell.classList.add('hidden');
    this.frontPageOverlay.classList.remove('hidden');
  }

  private setFeedback(msg: string, tone: 'info' | 'good' | 'bad' | 'bot'): void {
    this.lastFeedback = msg;
    this.lastFeedbackTone = tone;
    this.toastEl.textContent = msg;
    this.toastEl.className = `editor-feedback tone-${tone}`;
  }

  private renderWorkspace(): void {
    if (!this.activeBriefs) return;
    const c = this.currentCase();
    const cfg = SHIFT_CONFIG[this.shift] ?? SHIFT_CONFIG[1];
    const spins = this.getSpinSegments();
    const remaining = spins.filter((s) => !this.flaggedIds.has(s.id)).length;

    // Top HUD
    const shiftBadge = document.getElementById('hud-shift-label');
    const topicEl = document.getElementById('hud-topic');
    const scoreEl = document.getElementById('hud-score');
    const flagsEl = document.getElementById('hud-flags');
    const timerEl = document.getElementById('hud-timer');
    const botBtn = document.getElementById('btn-fact-bot') as HTMLButtonElement | null;
    const toggleBtn = document.getElementById('btn-toggle-view');
    const nextCaseBanner = document.getElementById('case-cleared-bar');
    const nextCaseBtn = document.getElementById('btn-next-case');

    if (shiftBadge) shiftBadge.textContent = `${cfg.title} • ${c.caseNumberLabel}`;
    if (topicEl) topicEl.textContent = c.topic;
    if (scoreEl) scoreEl.textContent = `${this.score}`;
    if (flagsEl) {
      flagsEl.textContent = `${this.flaggedIds.size}/${spins.length}`;
    }
    if (timerEl) {
      if (this.maxTime <= 0) {
        timerEl.textContent = 'UNTIMED';
        timerEl.classList.remove('is-urgent');
      } else {
        const secs = Math.ceil(this.timeLeft);
        const mins = Math.floor(secs / 60);
        const rem = secs % 60;
        timerEl.textContent = `${mins}:${rem.toString().padStart(2, '0')}`;
        timerEl.classList.toggle('is-urgent', this.timeLeft <= 25);
      }
    }
    if (botBtn) {
      botBtn.disabled = this.botCharges <= 0 || this.caseCleared;
      const chargeSpan = botBtn.querySelector('.bot-count');
      if (chargeSpan) chargeSpan.textContent = `×${this.botCharges}`;
    }
    if (toggleBtn) {
      const isRaw = this.viewMode === 'raw';
      toggleBtn.classList.toggle('is-raw', isRaw);
      toggleBtn.innerHTML = isRaw
        ? `<span class="toggle-dot"></span> RAW DATA VIEW <kbd>SPACE</kbd>`
        : `<span class="toggle-dot"></span> FRAMED VIEW <kbd>SPACE</kbd>`;
    }

    if (nextCaseBanner && nextCaseBtn) {
      nextCaseBanner.classList.toggle('hidden', !this.caseCleared);
      if (this.caseCleared) {
        const isLast = this.caseIndex + 1 >= this.shiftCases.length;
        nextCaseBtn.textContent = c.isTutorial
          ? 'PUBLISH TUTORIAL →'
          : isLast
            ? 'PRINT FRONT PAGE →'
            : `NEXT BRIEF (${this.caseIndex + 2}/${this.shiftCases.length}) →`;
      }
    }

    // Raw baseline bar (visible in Raw Data mode)
    const rawRibbon = document.getElementById('raw-baseline-ribbon');
    if (rawRibbon) {
      if (this.viewMode === 'raw') {
        rawRibbon.innerHTML = renderRawBaselineStrip(c, this.activePoints);
        rawRibbon.classList.remove('hidden');
      } else {
        rawRibbon.classList.add('hidden');
      }
    }

    // Render Left & Right Policy Briefs
    this.renderBriefPanel('brief-left', c, this.activeBriefs[0]);
    this.renderBriefPanel('brief-right', c, this.activeBriefs[1]);

    // Update urgent glow
    if (this.maxTime > 0 && this.timeLeft <= 25 && !this.caseCleared) {
      this.bgCanvas.setLowTimeUrgency(1 - this.timeLeft / 25);
    } else {
      this.bgCanvas.setLowTimeUrgency(0);
    }

    // Update feedback bar
    this.toastEl.textContent = this.lastFeedback;
    this.toastEl.className = `editor-feedback tone-${this.lastFeedbackTone}`;

    // Tutorial step highlight on RAW toggle button
    toggleBtn?.classList.toggle(
      'pulse-guide',
      Boolean(c.isTutorial && this.tutorialStep === 0 && remaining > 0)
    );
  }

  private renderBriefPanel(containerId: string, c: CaseData, brief: PolicyBrief): void {
    const el = document.getElementById(containerId);
    if (!el) return;

    const chartHtml = renderComparisonChartSVG(c, brief, this.activePoints, this.viewMode);
    const caption =
      this.viewMode === 'raw'
        ? `UNSPUN: Full 0–${c.rawYMax} ${c.unit} baseline • Spotting: ${brief.chartDistortionHint}`
        : brief.chartCaptionFramed;

    const renderSegs = (segs: BriefSegment[]) =>
      segs
        .map((seg) => {
          const flagged = this.flaggedIds.has(seg.id);
          const isBotTarget = this.revealedByBotId === seg.id;
          const isSelected = this.selectedSegmentId === seg.id;
          if (flagged && seg.kind !== 'neutral') {
            const meta = SPIN_META[seg.kind];
            return `<span class="phrase-chip is-flagged ${meta.colorClass}" title="${escapeHtml(seg.explanation)}"><del>${escapeHtml(seg.text)}</del> <ins>${escapeHtml(seg.neutralReplacement ?? seg.text)}</ins><em class="chip-tag">${meta.shortLabel}</em></span>`;
          }
          const classes = [
            'phrase-chip',
            isSelected ? 'is-selected' : '',
            isBotTarget ? 'is-bot-target' : '',
            seg.isCrashInjection ? 'is-crash-chip' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return `<button type="button" class="${classes}" data-seg-id="${escapeHtml(seg.id)}">${escapeHtml(seg.text)}</button>`;
        })
        .join(' ');

    el.innerHTML = `
      <div class="brief-header accent-${brief.accent}">
        <span class="brief-outlet">${escapeHtml(brief.outlet)}</span>
        <span class="brief-stance">${escapeHtml(brief.stanceLabel)}</span>
      </div>
      <div class="brief-chart-wrap ${this.viewMode === 'raw' ? 'is-raw' : ''}">
        ${chartHtml}
        <div class="brief-chart-caption">${escapeHtml(caption)}</div>
      </div>
      <div class="brief-copy">
        <h3 class="brief-headline">${renderSegs(brief.headlineSegments)}</h3>
        <p class="brief-body">${renderSegs(brief.bodySegments)}</p>
      </div>
    `;

    el.querySelectorAll<HTMLButtonElement>('.phrase-chip[data-seg-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const segId = btn.dataset.segId;
        if (segId) this.openPickerForSegment(segId, btn);
      });
    });
  }

  private stepSimulation(dt: number): void {
    if (this.paused || this.screen !== 'playing') return;
    if (this.crashBannerVisible || this.caseCleared) return;
    if (this.maxTime <= 0) return; // untimed tutorial

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const timerEl = document.getElementById('hud-timer');
    if (timerEl) {
      const secs = Math.ceil(this.timeLeft);
      const mins = Math.floor(secs / 60);
      const rem = secs % 60;
      timerEl.textContent = `${mins}:${rem.toString().padStart(2, '0')}`;
      timerEl.classList.toggle('is-urgent', this.timeLeft <= 25);
    }
    if (this.timeLeft <= 25) {
      this.bgCanvas.setLowTimeUrgency(1 - this.timeLeft / 25);
    }
    if (this.timeLeft <= 0) {
      this.finishShift('timeout');
    }
  }

  private startTimerLoop(): void {
    const tick = (ts: number) => {
      if (!this.lastTickTs) this.lastTickTs = ts;
      const dt = Math.min(0.1, Math.max(0, (ts - this.lastTickTs) / 1000));
      this.lastTickTs = ts;
      this.stepSimulation(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private getSnapshot(): GameStateSnapshot {
    const accuracy =
      this.totalAttempts > 0
        ? Math.round((this.correctFlags / this.totalAttempts) * 100)
        : 100;
    const totalSpin = this.getSpinSegments().length;
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.max(0, Math.ceil(this.timeLeft)),
      timeLeft: Math.round(this.timeLeft * 10) / 10,
      maxTime: this.maxTime,
      shift: this.shift,
      caseIndex: this.caseIndex,
      totalCasesInShift: this.shiftCases.length,
      viewMode: this.viewMode,
      flaggedCount: this.flaggedIds.size,
      totalSpinCount: totalSpin,
      mistakes: this.mistakes,
      streak: this.streak,
      botCharges: this.botCharges,
      crashActive: this.crashBannerVisible,
      crashTriggered: this.crashTriggered,
      caseCleared: this.caseCleared,
      shiftOutcome: this.shiftOutcome,
      player: {
        selectedSegmentId: this.selectedSegmentId,
        accuracy,
        byline: computeByline(
          accuracy,
          this.shift,
          this.shiftOutcome === 'timeout' ? 'timeout' : 'cleared'
        ),
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
          self.bgCanvas.step(dt);
        }
        self.bgCanvas.render();
      },
      pause() {
        self.paused = true;
        self.bgCanvas.setPaused(true);
      },
      resume() {
        self.paused = false;
        self.bgCanvas.setPaused(false);
      },
      startShift(shiftNum = 0) {
        self.startShift(shiftNum);
      },
      toggleView() {
        self.toggleView();
      },
      useBot() {
        self.useFactCheckBot();
      },
    };
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new DataSpinDetectorGame();
});
