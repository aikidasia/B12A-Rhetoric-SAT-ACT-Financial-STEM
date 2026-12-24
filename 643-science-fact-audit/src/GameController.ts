import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { AUDIT_CASES, CRITERION_META } from './cases';
import type { NewsroomAudio } from './audio';
import type { DeskScene } from './DeskScene';
import type {
  AuditCase,
  AuditCriterion,
  AuditSelection,
  CaseOutcome,
  GameScreen,
  GameStateSnapshot,
  StampVerdict,
} from './types';

const CRITERIA: AuditCriterion[] = ['species', 'sampleSize', 'causation', 'effectSize'];
const MAX_STRIKES = 3;
const HIGH_SCORE_KEY = 'science_fact_audit_highscore_v1';

interface SavedProgress {
  highScore: number;
  bestStreak: number;
}

export class GameController {
  private audio: NewsroomAudio;
  private getScene: () => DeskScene | null;

  private screen: GameScreen = 'title';
  private score = 0;
  private highScore = 0;
  private strikes = 0;
  private casesAudited = 0;
  private perfectAudits = 0;
  private streak = 0;
  private bestStreak = 0;
  private paused = false;

  private deck: AuditCase[] = [];
  private deckIndex = 0;
  private currentCase: AuditCase | null = null;
  private selection: AuditSelection = {
    species: false,
    sampleSize: false,
    causation: false,
    effectSize: false,
  };
  private lastVerdict: StampVerdict | 'timeout' | null = null;
  private lastOutcome: CaseOutcome | null = null;
  private inFeedback = false;

  private isBreakingLeak = false;
  private leakTimeLeft = 0;
  private leakTimeMax = 28;
  private activeEvidenceNote = 'Hover or tap highlighted abstract phrases to inspect study evidence.';

  // DOM references
  private titleOverlay!: HTMLElement;
  private hudBar!: HTMLElement;
  private deskWorkspace!: HTMLElement;
  private gameoverOverlay!: HTMLElement;
  private feedbackBanner!: HTMLElement;

  private elScore!: HTMLElement;
  private elStreak!: HTMLElement;
  private elCases!: HTMLElement;
  private elStrikes!: HTMLElement;
  private elLeakBadge!: HTMLElement;
  private elLeakBarFill!: HTMLElement;
  private elLeakSeconds!: HTMLElement;
  private elMuteBtn!: HTMLButtonElement;

  private elOutlet!: HTMLElement;
  private elBreakingTag!: HTMLElement;
  private elHeadline!: HTMLElement;
  private elSubhead!: HTMLElement;
  private elStampImpression!: HTMLElement;
  private elStampZone!: HTMLElement;
  private elFlagsCount!: HTMLElement;

  private elJournal!: HTMLElement;
  private elStudyTitle!: HTMLElement;
  private elAbstractBody!: HTMLElement;
  private elEvidenceInspector!: HTMLElement;

  private checkboxButtons = new Map<AuditCriterion, HTMLButtonElement>();
  private btnStampRed!: HTMLButtonElement;
  private btnStampGreen!: HTMLButtonElement;

  private elFeedbackTitle!: HTMLElement;
  private elFeedbackPoints!: HTMLElement;
  private elFeedbackReason!: HTMLElement;
  private elFeedbackRewrite!: HTMLElement;
  private elFeedbackTags!: HTMLElement;
  private btnNextCase!: HTMLButtonElement;

  private elGoScore!: HTMLElement;
  private elGoHigh!: HTMLElement;
  private elGoCases!: HTMLElement;
  private elGoAccuracy!: HTMLElement;
  private elGoStreak!: HTMLElement;
  private elTitleHigh!: HTMLElement;

  private lastGamepadButtons: boolean[] = [];

  constructor(audio: NewsroomAudio, getScene: () => DeskScene | null) {
    this.audio = audio;
    this.getScene = getScene;
    this.bindDom();
    this.bindEvents();
    this.loadSavedProgress();
    this.renderState();
  }

  private async loadSavedProgress(): Promise<void> {
    const saved = await loadState<SavedProgress>(HIGH_SCORE_KEY, {
      highScore: 0,
      bestStreak: 0,
    });
    if (saved && typeof saved.highScore === 'number') {
      this.highScore = Math.max(this.highScore, saved.highScore);
      this.bestStreak = Math.max(this.bestStreak, saved.bestStreak || 0);
      this.elTitleHigh.textContent = `BEST SCORE: ${this.highScore}`;
    }
  }

  private persistProgress(): void {
    void saveState<SavedProgress>(HIGH_SCORE_KEY, {
      highScore: this.highScore,
      bestStreak: this.bestStreak,
    });
  }

  private bindDom(): void {
    const q = <T extends HTMLElement>(id: string): T => {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el as T;
    };

    this.titleOverlay = q('title-overlay');
    this.hudBar = q('hud-bar');
    this.deskWorkspace = q('desk-workspace');
    this.gameoverOverlay = q('gameover-overlay');
    this.feedbackBanner = q('feedback-banner');

    this.elScore = q('hud-score');
    this.elStreak = q('hud-streak');
    this.elCases = q('hud-cases');
    this.elStrikes = q('hud-strikes');
    this.elLeakBadge = q('hud-leak-box');
    this.elLeakBarFill = q('hud-leak-fill');
    this.elLeakSeconds = q('hud-leak-seconds');
    this.elMuteBtn = q<HTMLButtonElement>('btn-mute');

    this.elOutlet = q('card-outlet');
    this.elBreakingTag = q('card-breaking-tag');
    this.elHeadline = q('card-headline');
    this.elSubhead = q('card-subhead');
    this.elStampImpression = q('stamp-impression');
    this.elStampZone = q('headline-stamp-zone');
    this.elFlagsCount = q('flags-count');

    this.elJournal = q('abstract-journal');
    this.elStudyTitle = q('abstract-title');
    this.elAbstractBody = q('abstract-body');
    this.elEvidenceInspector = q('evidence-inspector');

    for (const c of CRITERIA) {
      this.checkboxButtons.set(c, q<HTMLButtonElement>(`chk-${c}`));
    }

    this.btnStampRed = q<HTMLButtonElement>('btn-stamp-red');
    this.btnStampGreen = q<HTMLButtonElement>('btn-stamp-green');

    this.elFeedbackTitle = q('fb-title');
    this.elFeedbackPoints = q('fb-points');
    this.elFeedbackReason = q('fb-reason');
    this.elFeedbackRewrite = q('fb-rewrite');
    this.elFeedbackTags = q('fb-tags');
    this.btnNextCase = q<HTMLButtonElement>('btn-next-case');

    this.elGoScore = q('go-score');
    this.elGoHigh = q('go-high');
    this.elGoCases = q('go-cases');
    this.elGoAccuracy = q('go-accuracy');
    this.elGoStreak = q('go-streak');
    this.elTitleHigh = q('title-high-score');
  }

  private bindEvents(): void {
    const startBtn = document.getElementById('btn-start');
    startBtn?.addEventListener('click', () => this.startGame());

    const restartBtn = document.getElementById('btn-restart');
    restartBtn?.addEventListener('click', () => this.startGame());

    this.elMuteBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    for (const c of CRITERIA) {
      this.checkboxButtons.get(c)?.addEventListener('click', () => {
        this.toggleCriterion(c);
      });
    }

    this.btnStampRed.addEventListener('click', () => this.slamStamp('overclaim'));
    this.btnStampGreen.addEventListener('click', () => this.slamStamp('verified'));
    this.btnNextCase.addEventListener('click', () => this.nextCase());

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();

      if (key === 'm') {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteButton();
        return;
      }

      if (this.screen === 'title') {
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          this.startGame();
        }
        return;
      }

      if (this.screen === 'gameover') {
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          this.startGame();
        }
        return;
      }

      if (this.inFeedback) {
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          this.nextCase();
        }
        return;
      }

      if (key === '1') this.toggleCriterion('species');
      else if (key === '2') this.toggleCriterion('sampleSize');
      else if (key === '3') this.toggleCriterion('causation');
      else if (key === '4') this.toggleCriterion('effectSize');
      else if (key === 'r' || key === 'o') this.slamStamp('overclaim');
      else if (key === 'g' || key === 'v') this.slamStamp('verified');
    });
  }

  private updateMuteButton(): void {
    const muted = this.audio.isMuted();
    this.elMuteBtn.textContent = muted ? 'AUDIO: OFF' : 'AUDIO: ON';
    this.elMuteBtn.setAttribute('aria-pressed', String(muted));
  }

  startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('paper', { volume: 0.75 });
    this.updateMuteButton();

    this.screen = 'playing';
    this.score = 0;
    this.strikes = 0;
    this.casesAudited = 0;
    this.perfectAudits = 0;
    this.streak = 0;
    this.inFeedback = false;
    this.lastVerdict = null;
    this.lastOutcome = null;

    this.buildDeck();
    this.loadNextCaseFromDeck(false);
    this.renderState();
  }

  private buildDeck(): void {
    // Keep case 0 (coffee-aging) first and case 1 (walk-blood-pressure) second for strong onboarding,
    // then shuffle the remaining 14 cases.
    const [first, second, ...rest] = AUDIT_CASES;
    const shuffled = [...rest];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    this.deck = [first, second, ...shuffled];
    this.deckIndex = 0;
  }

  private loadNextCaseFromDeck(playPaperSfx = true): void {
    if (this.deckIndex >= this.deck.length) {
      // Reshuffle for endless shift
      const reshuffled = [...AUDIT_CASES];
      for (let i = reshuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [reshuffled[i], reshuffled[j]] = [reshuffled[j], reshuffled[i]];
      }
      this.deck = reshuffled;
      this.deckIndex = 0;
    }

    this.currentCase = this.deck[this.deckIndex++];
    this.selection = {
      species: false,
      sampleSize: false,
      causation: false,
      effectSize: false,
    };
    this.lastVerdict = null;
    this.lastOutcome = null;
    this.inFeedback = false;
    this.activeEvidenceNote = 'Hover or tap highlighted phrases in the abstract to inspect key evidence.';

    // Every 3rd case (index 3, 6, 9...) is a BREAKING LEAK with countdown timer
    const caseNumber = this.casesAudited + 1;
    this.isBreakingLeak = caseNumber >= 3 && caseNumber % 3 === 0;
    if (this.isBreakingLeak) {
      this.leakTimeMax = Math.max(18, 28 - Math.floor(this.casesAudited / 3) * 2);
      this.leakTimeLeft = this.leakTimeMax;
      this.audio.play('breaking', { volume: 0.72 });
    } else {
      this.leakTimeLeft = 0;
      if (playPaperSfx) {
        this.audio.play('paper', { volume: 0.7, jitter: 0.08 });
      }
    }

    this.getScene()?.clearSplatters();
    this.renderCase();
    this.renderHud();
  }

  toggleCriterion(criterion: AuditCriterion): void {
    if (this.screen !== 'playing' || this.inFeedback) return;
    this.audio.unlockAndStartBgm();
    this.selection[criterion] = !this.selection[criterion];
    this.audio.play('check', {
      volume: 0.72,
      rate: this.selection[criterion] ? 1.06 : 0.9,
    });
    this.renderCheckboxes();
  }

  slamStamp(verdict: StampVerdict): void {
    if (this.screen !== 'playing' || this.inFeedback || !this.currentCase) return;
    this.audio.unlockAndStartBgm();
    this.audio.play('stamp', { volume: 0.88, jitter: 0.06 });

    // Light mobile haptic pulse when supported
    navigator.vibrate?.(18);

    // Compute screen coordinates of headline stamp zone for Phaser stamp slam + ink splatter
    const rect = this.elStampZone.getBoundingClientRect();
    const targetX = rect.left + rect.width * 0.5;
    const targetY = rect.top + rect.height * 0.5;
    this.getScene()?.triggerStampSlam(verdict, targetX, targetY);

    // Animate physical rubber stamp slamming directly onto the headline paper
    const slamImg = document.getElementById('physical-stamp-slam') as HTMLImageElement | null;
    if (slamImg) {
      slamImg.src =
        verdict === 'overclaim' ? 'assets/sprites/stamp_red.png' : 'assets/sprites/stamp_green.png';
      slamImg.classList.remove('slamming');
      void slamImg.offsetWidth;
      slamImg.classList.add('slamming');
    }

    // Spawn dynamic ink splatter droplets across the headline proof sheet
    const splatLayer = document.getElementById('paper-splatter-layer');
    if (splatLayer) {
      splatLayer.innerHTML = '';
      const inkHex = verdict === 'overclaim' ? '#b91c1c' : '#15803d';
      const count = 24;
      for (let i = 0; i < count; i++) {
        const drop = document.createElement('span');
        drop.className = 'ink-splat-drop';
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const dist = 36 + Math.random() * 88;
        const size = 4 + Math.random() * 9;
        drop.style.left = '50%';
        drop.style.top = '50%';
        drop.style.width = `${size}px`;
        drop.style.height = `${size * (0.75 + Math.random() * 0.5)}px`;
        drop.style.background = inkHex;
        drop.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
        drop.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist * 0.62)}px`);
        splatLayer.appendChild(drop);
      }
    }

    // Tactile desk impact shake
    this.deskWorkspace.classList.remove('desk-shake');
    void this.deskWorkspace.offsetWidth;
    this.deskWorkspace.classList.add('desk-shake');

    // Show crisp inked stamp mark on the proof sheet right on impact
    this.elStampImpression.textContent = verdict === 'overclaim' ? 'OVERCLAIM' : 'VERIFIED';
    this.elStampImpression.className = `stamp-impression visible ${verdict}`;

    // Evaluate audit accuracy
    const outcome = this.evaluateAudit(this.currentCase, verdict, this.selection);
    this.applyOutcome(outcome);
  }

  private evaluateAudit(
    auditCase: AuditCase,
    verdict: StampVerdict,
    selection: AuditSelection
  ): CaseOutcome {
    const anyFlagged = CRITERIA.some((c) => auditCase.flagged[c]);
    const expectedVerdict: StampVerdict = anyFlagged ? 'overclaim' : 'verified';
    const verdictCorrect = verdict === expectedVerdict;

    const mismatched: AuditCriterion[] = [];
    for (const c of CRITERIA) {
      if (selection[c] !== auditCase.flagged[c]) {
        mismatched.push(c);
      }
    }

    let perfect = false;
    let strikeAdded = false;
    let pointsAwarded = 0;
    let reason = '';

    if (!verdictCorrect) {
      strikeAdded = true;
      reason =
        expectedVerdict === 'overclaim'
          ? 'Retraction Penalty: Viral overclaim published as Verified!'
          : 'Retraction Penalty: Accurate science story falsely flagged as Overclaim!';
    } else if (expectedVerdict === 'verified') {
      if (mismatched.length === 0) {
        perfect = true;
        pointsAwarded = 150 + this.streak * 25 + (this.isBreakingLeak ? 50 : 0);
        reason = 'Perfect Verification! Accurate science headline cleared for press.';
      } else {
        pointsAwarded = 80;
        reason = 'Verified correctly, though flaw boxes can stay unchecked on accurate headlines.';
      }
    } else {
      // Expected overclaim and player stamped overclaim
      if (mismatched.length === 0) {
        perfect = true;
        pointsAwarded = 150 + this.streak * 25 + (this.isBreakingLeak ? 50 : 0);
        reason = 'Perfect Audit! Every overclaimed flaw caught before print.';
      } else if (mismatched.length === 1) {
        pointsAwarded = 85 + (this.isBreakingLeak ? 25 : 0);
        const missedLabel = CRITERION_META[mismatched[0]].label;
        reason = `Good catch on Overclaim, but check "${missedLabel}" next time.`;
      } else {
        strikeAdded = true;
        pointsAwarded = 25;
        reason = `Incomplete Audit (+1 Strike): ${mismatched.length} audit boxes mismatched the abstract.`;
      }
    }

    return {
      verdictCorrect,
      perfect,
      strikeAdded,
      reason,
      pointsAwarded,
      playerVerdict: verdict,
      expectedVerdict,
      mismatchedCriteria: mismatched,
    };
  }

  private handleLeakTimeout(): void {
    if (!this.currentCase || this.inFeedback) return;
    const anyFlagged = CRITERIA.some((c) => this.currentCase!.flagged[c]);
    const outcome: CaseOutcome = {
      verdictCorrect: false,
      perfect: false,
      strikeAdded: true,
      reason: 'BREAKING LEAK MISSED! Public panic hit before your audit cleared.',
      pointsAwarded: 0,
      playerVerdict: 'timeout',
      expectedVerdict: anyFlagged ? 'overclaim' : 'verified',
      mismatchedCriteria: [],
    };
    this.elStampImpression.textContent = 'LEAKED!';
    this.elStampImpression.className = 'stamp-impression visible overclaim';
    this.applyOutcome(outcome);
  }

  private applyOutcome(outcome: CaseOutcome): void {
    this.casesAudited += 1;
    this.lastVerdict = outcome.playerVerdict;
    this.lastOutcome = outcome;
    this.inFeedback = true;

    this.score += outcome.pointsAwarded;
    if (outcome.perfect) {
      this.perfectAudits += 1;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.audio.play('success', { volume: 0.72 });
    } else {
      this.streak = 0;
    }

    if (outcome.strikeAdded) {
      this.strikes += 1;
      this.audio.play('strike', { volume: 0.8 });
      this.getScene()?.triggerStrikeShake();
    } else if (!outcome.perfect) {
      this.audio.play('success', { volume: 0.45, rate: 0.92 });
    }

    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.persistProgress();
    }

    this.renderHud();
    this.renderFeedback(outcome);
  }

  nextCase(): void {
    if (this.screen !== 'playing' || !this.inFeedback) return;

    if (this.strikes >= MAX_STRIKES) {
      this.screen = 'gameover';
      this.inFeedback = false;
      this.persistProgress();
      this.renderState();
      return;
    }

    this.loadNextCaseFromDeck(true);
    this.renderState();
  }

  /** Deterministic simulation tick used both by rAF and window.game.sim(seconds). */
  step(dtSeconds: number): void {
    if (this.paused) return;
    this.pollHardwareGamepad();

    if (this.screen === 'playing' && !this.inFeedback && this.isBreakingLeak) {
      this.leakTimeLeft = Math.max(0, this.leakTimeLeft - dtSeconds);
      this.renderLeakTimer();
      if (this.leakTimeLeft <= 0) {
        this.handleLeakTimeout();
      }
    }
  }

  private pollHardwareGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const now = Boolean(pad.buttons[idx]?.pressed);
      const prev = Boolean(this.lastGamepadButtons[idx]);
      this.lastGamepadButtons[idx] = now;
      return now && !prev;
    };

    if (this.screen === 'title' || this.screen === 'gameover') {
      if (pressed(0) || pressed(9)) this.startGame();
      return;
    }

    if (this.inFeedback) {
      if (pressed(0) || pressed(9)) this.nextCase();
      return;
    }

    if (pressed(12)) this.toggleCriterion('species');
    if (pressed(15)) this.toggleCriterion('sampleSize');
    if (pressed(13)) this.toggleCriterion('causation');
    if (pressed(14)) this.toggleCriterion('effectSize');
    if (pressed(1) || pressed(5)) this.slamStamp('overclaim');
    if (pressed(0) || pressed(4)) this.slamStamp('verified');
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.highScore,
      lives: Math.max(0, MAX_STRIKES - this.strikes),
      strikes: this.strikes,
      maxStrikes: MAX_STRIKES,
      casesAudited: this.casesAudited,
      perfectAudits: this.perfectAudits,
      streak: this.streak,
      bestStreak: this.bestStreak,
      isBreakingLeak: this.isBreakingLeak,
      leakTimeLeft: Number(this.leakTimeLeft.toFixed(2)),
      leakTimeMax: this.leakTimeMax,
      inFeedback: this.inFeedback,
      muted: this.audio.isMuted(),
      currentCaseId: this.currentCase?.id ?? null,
      player: {
        selection: { ...this.selection },
        lastVerdict: this.lastVerdict,
      },
    };
  }

  private renderState(): void {
    this.titleOverlay.classList.toggle('hidden', this.screen !== 'title');
    this.hudBar.classList.toggle('hidden', this.screen !== 'playing');
    this.deskWorkspace.classList.toggle('hidden', this.screen !== 'playing');
    this.gameoverOverlay.classList.toggle('hidden', this.screen !== 'gameover');
    this.feedbackBanner.classList.toggle('hidden', !(this.screen === 'playing' && this.inFeedback));

    if (this.screen === 'title') {
      this.elTitleHigh.textContent = `BEST SCORE: ${this.highScore}`;
    } else if (this.screen === 'playing') {
      this.renderHud();
      this.renderCheckboxes();
    } else if (this.screen === 'gameover') {
      const accuracy =
        this.casesAudited > 0 ? Math.round((this.perfectAudits / this.casesAudited) * 100) : 0;
      this.elGoScore.textContent = String(this.score);
      this.elGoHigh.textContent = String(this.highScore);
      this.elGoCases.textContent = String(this.casesAudited);
      this.elGoAccuracy.textContent = `${accuracy}%`;
      this.elGoStreak.textContent = String(this.bestStreak);
    }
  }

  private renderHud(): void {
    this.elScore.textContent = String(this.score);
    this.elStreak.textContent = this.streak > 1 ? `×${this.streak} STREAK` : 'STEADY';
    this.elCases.textContent = String(this.casesAudited);

    // Render strike pips (3 slots: filled crimson when struck)
    this.elStrikes.innerHTML = '';
    for (let i = 0; i < MAX_STRIKES; i++) {
      const pip = document.createElement('span');
      pip.className = i < this.strikes ? 'strike-pip struck' : 'strike-pip';
      pip.textContent = i < this.strikes ? '✕' : '•';
      this.elStrikes.appendChild(pip);
    }

    this.renderLeakTimer();
  }

  private renderLeakTimer(): void {
    this.elLeakBadge.classList.toggle('active', this.isBreakingLeak && !this.inFeedback);
    if (!this.isBreakingLeak) {
      this.elLeakSeconds.textContent = 'CALM';
      this.elLeakBarFill.style.width = '100%';
      return;
    }
    const pct = Math.max(0, Math.min(100, (this.leakTimeLeft / this.leakTimeMax) * 100));
    this.elLeakBarFill.style.width = `${pct}%`;
    this.elLeakSeconds.textContent = `${Math.ceil(this.leakTimeLeft)}s`;
  }

  private renderCase(): void {
    const c = this.currentCase;
    if (!c) return;

    this.elOutlet.textContent = c.outlet;
    this.elBreakingTag.classList.toggle('hidden', !this.isBreakingLeak);
    this.elHeadline.textContent = `“${c.headline}”`;
    this.elSubhead.textContent = c.subhead;
    this.elStampImpression.className = 'stamp-impression';
    this.elStampImpression.textContent = '';
    const splatLayer = document.getElementById('paper-splatter-layer');
    if (splatLayer) splatLayer.innerHTML = '';
    const slamImg = document.getElementById('physical-stamp-slam');
    if (slamImg) slamImg.classList.remove('slamming');

    this.elJournal.textContent = `${c.journal} • ${c.year}`;
    this.elStudyTitle.textContent = c.studyTitle;
    this.elEvidenceInspector.textContent = this.activeEvidenceNote;

    // Build interactive evidence spans in abstract
    this.elAbstractBody.innerHTML = '';
    for (const seg of c.abstractSegments) {
      if (!seg.criterion) {
        this.elAbstractBody.appendChild(document.createTextNode(seg.text));
      } else {
        const span = document.createElement('button');
        span.type = 'button';
        span.className = `evidence-phrase crit-${seg.criterion}`;
        span.textContent = seg.text;
        const meta = CRITERION_META[seg.criterion];
        const noteText = `[${meta.label.toUpperCase()}] ${seg.note ?? ''}`;
        const inspect = (playSfx: boolean): void => {
          this.activeEvidenceNote = noteText;
          this.elEvidenceInspector.textContent = noteText;
          span.classList.add('inspected');
          if (playSfx) {
            this.audio.unlockAndStartBgm();
            this.audio.play('highlight', { volume: 0.55, jitter: 0.08 });
          }
        };
        span.addEventListener('mouseenter', () => inspect(false));
        span.addEventListener('focus', () => inspect(false));
        span.addEventListener('click', () => inspect(true));
        this.elAbstractBody.appendChild(span);
      }
    }

    // Subtle paper slide entrance
    this.deskWorkspace.classList.remove('slide-in');
    void this.deskWorkspace.offsetWidth;
    this.deskWorkspace.classList.add('slide-in');

    this.renderCheckboxes();
  }

  private renderCheckboxes(): void {
    let activeCount = 0;
    for (const c of CRITERIA) {
      const btn = this.checkboxButtons.get(c);
      if (!btn) continue;
      const checked = this.selection[c];
      if (checked) activeCount += 1;
      btn.classList.toggle('checked', checked);
      btn.setAttribute('aria-pressed', String(checked));
      btn.disabled = this.inFeedback;
    }

    this.elFlagsCount.textContent =
      activeCount === 0 ? '0 FLAGS (VERIFIED?)' : `${activeCount} OVERCLAIM FLAG${activeCount > 1 ? 'S' : ''}`;
    this.elFlagsCount.classList.toggle('has-flags', activeCount > 0);

    this.btnStampRed.disabled = this.inFeedback;
    this.btnStampGreen.disabled = this.inFeedback;
    this.btnStampRed.classList.toggle('suggested', activeCount > 0 && !this.inFeedback);
    this.btnStampGreen.classList.toggle('suggested', activeCount === 0 && !this.inFeedback);
  }

  private renderFeedback(outcome: CaseOutcome): void {
    const c = this.currentCase;
    if (!c) return;

    this.feedbackBanner.classList.remove('hidden', 'fb-perfect', 'fb-partial', 'fb-strike');
    if (outcome.strikeAdded) {
      this.feedbackBanner.classList.add('fb-strike');
      this.elFeedbackTitle.textContent =
        outcome.playerVerdict === 'timeout' ? 'PUBLIC PANIC — +1 STRIKE' : 'RETRACTION — +1 STRIKE';
    } else if (outcome.perfect) {
      this.feedbackBanner.classList.add('fb-perfect');
      this.elFeedbackTitle.textContent = 'PERFECT FACT AUDIT';
    } else {
      this.feedbackBanner.classList.add('fb-partial');
      this.elFeedbackTitle.textContent = 'VERDICT ACCEPTED (PARTIAL)';
    }

    this.elFeedbackPoints.textContent =
      outcome.pointsAwarded > 0 ? `+${outcome.pointsAwarded} PTS` : '0 PTS';
    this.elFeedbackReason.textContent = outcome.reason;
    this.elFeedbackRewrite.textContent = `Accurate Headline: “${c.accurateHeadline}”`;

    // Show actual flagged criteria chips
    this.elFeedbackTags.innerHTML = '';
    const anyFlagged = CRITERIA.some((k) => c.flagged[k]);
    if (!anyFlagged) {
      const chip = document.createElement('span');
      chip.className = 'fb-chip ok';
      chip.textContent = '✓ NO OVERCLAIMS (VERIFIED)';
      this.elFeedbackTags.appendChild(chip);
    } else {
      for (const k of CRITERIA) {
        if (!c.flagged[k]) continue;
        const chip = document.createElement('span');
        const caught = this.selection[k];
        chip.className = caught ? 'fb-chip caught' : 'fb-chip missed';
        chip.textContent = `${caught ? '✓' : '✕'} ${CRITERION_META[k].label}`;
        this.elFeedbackTags.appendChild(chip);
      }
    }

    this.btnNextCase.textContent =
      this.strikes >= MAX_STRIKES ? 'VIEW PRESS REVIEW →' : 'NEXT CASE →';
    this.renderCheckboxes();
  }
}
