import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { ESSAY_DRAFTS } from './data/drafts';
import { StudioAudio } from './systems/audio';
import { DeskAmbientRenderer } from './systems/deskAmbient';
import { RadarAndArcRenderer, TARGET_THRESHOLD } from './systems/radarCanvas';
import {
  CompletedDraftRecord,
  EssayDraft,
  GameScreen,
  GameStateSnapshot,
  ParagraphBlock,
  RadarAxes,
  RevisionChoice,
  SavedStudioRecords,
} from './types';

const SESSION_DURATION = 180; // 3 minutes
const DRAFT_TIME_BONUS = 12;
const COFFEE_DURATION = 12;
const COFFEE_COOLDOWN = 32;
const COFFEE_TIME_SCALE = 0.35;
const JAM_CLICKS_REQUIRED = 3;

const DEFAULT_RECORDS: SavedStudioRecords = {
  schemaVersion: 1,
  bestScore: 0,
  bestDraftsInSession: 0,
  bestAuthenticity: 0,
  totalDraftsRefined: 0,
};

interface ParagraphRuntime {
  block: ParagraphBlock;
  selectedChoice: RevisionChoice | null;
  hadMistake: boolean;
  shuffledChoices: RevisionChoice[];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function shuffleChoices(choices: RevisionChoice[], seed: number): RevisionChoice[] {
  const arr = [...choices];
  let s = seed + 17;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

class EssayArcStudioGame {
  private audio = new StudioAudio();
  private deskAmbient: DeskAmbientRenderer;
  private radarRenderer: RadarAndArcRenderer;

  // DOM Elements
  private hudTimerEl = document.getElementById('hud-timer') as HTMLElement;
  private timerPillEl = document.getElementById('timer-pill') as HTMLElement;
  private hudDraftsEl = document.getElementById('hud-drafts') as HTMLElement;
  private hudScoreEl = document.getElementById('hud-score') as HTMLElement;
  private btnMuteEl = document.getElementById('btn-mute') as HTMLButtonElement;

  private draftTitleEl = document.getElementById('draft-title') as HTMLElement;
  private draftSubEl = document.getElementById('draft-sub') as HTMLElement;
  private draftCueEl = document.getElementById('draft-cue') as HTMLElement;
  private paragraphsEl = document.getElementById('notebook-paragraphs') as HTMLElement;

  private revisionDrawerEl = document.getElementById('revision-drawer') as HTMLElement;
  private revisionTitleEl = document.getElementById('revision-title') as HTMLElement;
  private revisionFeedbackEl = document.getElementById('revision-feedback') as HTMLElement;
  private choicesGridEl = document.getElementById('choices-grid') as HTMLElement;

  private stampOverlayEl = document.getElementById('stamp-overlay') as HTMLElement;
  private stampSubEl = document.getElementById('stamp-sub') as HTMLElement;
  private jamLockOverlayEl = document.getElementById('jam-lock-overlay') as HTMLElement;
  private btnClearJamModalEl = document.getElementById('btn-clear-jam-modal') as HTMLButtonElement;

  private radarTargetPillEl = document.getElementById('radar-target-pill') as HTMLElement;
  private arcStatusPillEl = document.getElementById('arc-status-pill') as HTMLElement;

  private propCoffeeEl = document.getElementById('prop-coffee') as HTMLButtonElement;
  private coffeeSubEl = document.getElementById('coffee-sub') as HTMLElement;
  private propPrinterEl = document.getElementById('prop-printer') as HTMLButtonElement;
  private printerSpriteEl = document.getElementById('printer-sprite') as HTMLElement;
  private printerSubEl = document.getElementById('printer-sub') as HTMLElement;
  private stackSubEl = document.getElementById('stack-sub') as HTMLElement;

  private titleOverlayEl = document.getElementById('title-overlay') as HTMLElement;
  private studioShellEl = document.getElementById('studio-shell') as HTMLElement;
  private btnStartEl = document.getElementById('btn-start') as HTMLButtonElement;
  private summaryOverlayEl = document.getElementById('summary-overlay') as HTMLElement;
  private btnPlayAgainEl = document.getElementById('btn-play-again') as HTMLButtonElement;
  private sumDraftsEl = document.getElementById('sum-drafts') as HTMLElement;
  private sumAuthEl = document.getElementById('sum-auth') as HTMLElement;
  private sumScoreEl = document.getElementById('sum-score') as HTMLElement;
  private sumBestArcEl = document.getElementById('sum-best-arc') as HTMLElement;

  // Game State
  private screen: GameScreen = 'title';
  private paused = false;
  private score = 0;
  private streak = 0;
  private timeRemaining = SESSION_DURATION;
  private activeDraftIndex = 0;
  private draftCycleCount = 0;
  private activeDraft: EssayDraft = ESSAY_DRAFTS[0];
  private paragraphStates: ParagraphRuntime[] = [];
  private selectedParagraphId: string | null = null;
  private completedRecords: CompletedDraftRecord[] = [];
  private records: SavedStudioRecords = { ...DEFAULT_RECORDS };

  private radarAxes: RadarAxes = { ...ESSAY_DRAFTS[0].baseRadar };
  private stampTimer = 0;

  // Coffee Perk
  private coffeeActive = false;
  private coffeeRemaining = 0;
  private coffeeCooldown = 0;

  // Printer Jam Event
  private printerJammed = false;
  private printerClicksRemaining = 0;
  private nextJamTimer = 36;

  // Loop & Gamepad
  private lastFrameMs = 0;
  private prevGamepadButtons: boolean[] = [];

  constructor() {
    const deskCanvas = document.getElementById('desk-canvas') as HTMLCanvasElement;
    const radarCanvas = document.getElementById('radar-canvas') as HTMLCanvasElement;
    const arcCanvas = document.getElementById('arc-canvas') as HTMLCanvasElement;

    this.deskAmbient = new DeskAmbientRenderer(deskCanvas);
    this.radarRenderer = new RadarAndArcRenderer(radarCanvas, arcCanvas);

    this.bindEvents();
    this.loadDraft(0, false);
    this.syncMuteButton();
    this.registerWindowHandle();

    void this.audio.init();
    void this.hydrateRecords();

    // Ensure custom fonts trigger crisp redraw once ready
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        this.radarRenderer.resize();
        this.radarRenderer.render();
      });
    }

    this.lastFrameMs = performance.now();
    requestAnimationFrame(this.loop);
  }

  private async hydrateRecords(): Promise<void> {
    try {
      const saved = await loadState<SavedStudioRecords>('studio_records', DEFAULT_RECORDS);
      if (saved && typeof saved === 'object') {
        this.records = {
          ...DEFAULT_RECORDS,
          ...saved,
          bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0,
          bestDraftsInSession: Number.isFinite(saved.bestDraftsInSession)
            ? saved.bestDraftsInSession
            : 0,
          bestAuthenticity: Number.isFinite(saved.bestAuthenticity)
            ? saved.bestAuthenticity
            : 0,
          totalDraftsRefined: Number.isFinite(saved.totalDraftsRefined)
            ? saved.totalDraftsRefined
            : 0,
        };
      }
    } catch {
      // Fallback to defaults silently
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.deskAmbient.resize();
      this.radarRenderer.resize();
    });

    this.btnStartEl.addEventListener('click', () => this.startSession());
    this.btnPlayAgainEl.addEventListener('click', () => this.startSession());

    // Allow clicking backdrop on title to start immediately for mobile/quick entry
    this.titleOverlayEl.addEventListener('click', (e) => {
      if (e.target === this.titleOverlayEl) {
        this.startSession();
      }
    });

    this.btnMuteEl.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.syncMuteButton();
    });

    this.propCoffeeEl.addEventListener('click', () => {
      this.activateCoffee();
    });

    this.propPrinterEl.addEventListener('click', () => {
      if (this.printerJammed) {
        this.handlePrinterRepairClick();
      }
    });

    this.btnClearJamModalEl.addEventListener('click', () => {
      if (this.printerJammed) {
        this.handlePrinterRepairClick();
      }
    });

    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.key === 'm' || e.key === 'M') {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.syncMuteButton();
      return;
    }

    if (this.screen === 'title' || this.screen === 'gameover') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.startSession();
      }
      return;
    }

    if (this.screen !== 'playing' || this.paused) return;

    if (this.printerJammed) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        this.handlePrinterRepairClick();
      }
      return;
    }

    if (this.stampTimer > 0) return;

    if (e.key === 'c' || e.key === 'C') {
      this.activateCoffee();
      return;
    }

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      this.cycleSelectedParagraph(e.key === 'ArrowDown' ? 1 : -1);
      return;
    }

    if (e.key === '1' || e.key === '2' || e.key === '3') {
      const idx = Number(e.key) - 1;
      const runtime = this.getSelectedParagraphRuntime();
      if (runtime && runtime.shuffledChoices[idx]) {
        this.applyChoice(runtime.block.id, runtime.shuffledChoices[idx]);
      }
    }
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const curr = Boolean(pad.buttons[idx]?.pressed);
      const prev = Boolean(this.prevGamepadButtons[idx]);
      return curr && !prev;
    };

    if (this.screen === 'title' || this.screen === 'gameover') {
      if (pressed(0) || pressed(9)) {
        this.startSession();
      }
    } else if (this.screen === 'playing' && !this.paused) {
      if (this.printerJammed) {
        if (pressed(0) || pressed(2)) this.handlePrinterRepairClick();
      } else if (this.stampTimer <= 0) {
        if (pressed(12)) this.cycleSelectedParagraph(-1); // D-pad up
        if (pressed(13)) this.cycleSelectedParagraph(1);  // D-pad down
        if (pressed(3)) this.activateCoffee();            // Y button
        const runtime = this.getSelectedParagraphRuntime();
        if (runtime) {
          if (pressed(0) && runtime.shuffledChoices[0]) {
            this.applyChoice(runtime.block.id, runtime.shuffledChoices[0]);
          } else if (pressed(2) && runtime.shuffledChoices[1]) {
            this.applyChoice(runtime.block.id, runtime.shuffledChoices[1]);
          } else if (pressed(1) && runtime.shuffledChoices[2]) {
            this.applyChoice(runtime.block.id, runtime.shuffledChoices[2]);
          }
        }
      }
    }

    this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
  }

  private syncMuteButton(): void {
    this.btnMuteEl.textContent = this.audio.isMuted() ? 'SFX: OFF' : 'SFX: ON';
  }

  public startSession(): void {
    this.audio.unlockAndStartBgm();
    this.screen = 'playing';
    this.paused = false;
    this.score = 0;
    this.streak = 0;
    this.timeRemaining = SESSION_DURATION;
    this.activeDraftIndex = 0;
    this.draftCycleCount = 0;
    this.completedRecords = [];
    this.stampTimer = 0;

    this.coffeeActive = false;
    this.coffeeRemaining = 0;
    this.coffeeCooldown = 0;
    this.deskAmbient.setCoffeeSlow(false);

    this.printerJammed = false;
    this.printerClicksRemaining = 0;
    this.nextJamTimer = 38;

    this.titleOverlayEl.classList.add('hidden');
    this.summaryOverlayEl.classList.add('hidden');
    this.studioShellEl.classList.remove('modal-hidden');
    this.stampOverlayEl.classList.remove('visible');
    this.jamLockOverlayEl.classList.remove('visible');

    this.loadDraft(0, true);
    this.updateHud();
    this.updatePropsUi();
    this.radarRenderer.resize();
  }

  private loadDraft(index: number, autoSelectFirstWeak: boolean): void {
    this.activeDraftIndex = index % ESSAY_DRAFTS.length;
    this.activeDraft = ESSAY_DRAFTS[this.activeDraftIndex];
    const seedBase = (this.draftCycleCount + 1) * 97 + this.activeDraftIndex * 31;

    this.paragraphStates = this.activeDraft.paragraphs.map((block, pIdx) => ({
      block,
      selectedChoice: null,
      hadMistake: false,
      shuffledChoices: block.needsRevision
        ? shuffleChoices(block.choices, seedBase + pIdx * 13)
        : [],
    }));

    this.selectedParagraphId = null;
    if (autoSelectFirstWeak) {
      const firstWeak = this.paragraphStates.find((p) => p.block.needsRevision);
      if (firstWeak) {
        this.selectedParagraphId = firstWeak.block.id;
      }
    }

    const displayNum = this.completedRecords.length + 1;
    this.draftTitleEl.textContent = this.activeDraft.title;
    this.draftSubEl.textContent = `Draft #${displayNum} • ${this.activeDraft.studentName} • ${this.activeDraft.topicTag}`;
    this.draftCueEl.textContent = this.activeDraft.promptCue;

    this.recomputeRadar(false);
    this.renderNotebook();
    this.renderRevisionDrawer();
  }

  private getSelectedParagraphRuntime(): ParagraphRuntime | null {
    if (!this.selectedParagraphId) return null;
    return this.paragraphStates.find((p) => p.block.id === this.selectedParagraphId) || null;
  }

  private cycleSelectedParagraph(dir: number): void {
    const editable = this.paragraphStates.filter((p) => p.block.needsRevision);
    if (editable.length === 0) return;
    const currIdx = editable.findIndex((p) => p.block.id === this.selectedParagraphId);
    const nextIdx =
      currIdx < 0
        ? 0
        : (currIdx + dir + editable.length) % editable.length;
    this.selectParagraph(editable[nextIdx].block.id);
  }

  private selectParagraph(paragraphId: string): void {
    if (this.screen !== 'playing' || this.printerJammed || this.stampTimer > 0) return;
    const target = this.paragraphStates.find((p) => p.block.id === paragraphId);
    if (!target || !target.block.needsRevision) return;

    this.selectedParagraphId = paragraphId;
    this.audio.playPaperSwap();
    this.recomputeRadar(false);
    this.renderNotebook();
    this.renderRevisionDrawer();
  }

  private applyChoice(paragraphId: string, choice: RevisionChoice): void {
    if (this.screen !== 'playing' || this.printerJammed || this.stampTimer > 0) return;
    const runtime = this.paragraphStates.find((p) => p.block.id === paragraphId);
    if (!runtime) return;

    const alreadyStrong = runtime.selectedChoice?.quality === 'strong';
    runtime.selectedChoice = choice;

    if (choice.quality === 'strong') {
      if (!alreadyStrong) {
        const basePts = runtime.hadMistake ? 90 : 125;
        this.streak += 1;
        this.score += basePts + Math.min(40, (this.streak - 1) * 10);
      }
      this.audio.playPaperSwap();
      this.audio.playBreakthrough();
      this.recomputeRadar(true);

      // Check if entire draft is refined
      const remainingWeak = this.paragraphStates.filter(
        (p) => p.block.needsRevision && p.selectedChoice?.quality !== 'strong'
      );

      if (remainingWeak.length === 0) {
        this.completeCurrentDraft();
      } else {
        // Auto-select next unrefined paragraph for smooth flow
        this.selectedParagraphId = remainingWeak[0].block.id;
        this.renderNotebook();
        this.renderRevisionDrawer(choice.mentorFeedback, false);
      }
    } else {
      runtime.hadMistake = true;
      this.streak = 0;
      this.audio.playClicheTap();
      this.recomputeRadar(false);
      this.renderNotebook();
      this.renderRevisionDrawer(choice.mentorFeedback, true);
    }

    this.updateHud();
  }

  private recomputeRadar(glowBoost: boolean): void {
    const axes: RadarAxes = { ...this.activeDraft.baseRadar };
    const arcLevels: number[] = [];

    for (const p of this.paragraphStates) {
      if (p.selectedChoice) {
        const d = p.selectedChoice.radarDelta;
        axes.voice = clamp(axes.voice + (d.voice || 0), 8, 100);
        axes.specificity = clamp(axes.specificity + (d.specificity || 0), 8, 100);
        axes.turningPoint = clamp(axes.turningPoint + (d.turningPoint || 0), 8, 100);
        axes.reflection = clamp(axes.reflection + (d.reflection || 0), 8, 100);
        axes.arc = clamp(axes.arc + (d.arc || 0), 8, 100);
        arcLevels.push(p.selectedChoice.arcLift);
      } else {
        arcLevels.push(p.block.initialArcLevel);
      }
    }

    this.radarAxes = axes;
    const avg = this.getAuthenticityAverage();
    const activeBeatIndex = this.paragraphStates.findIndex(
      (p) => p.block.id === this.selectedParagraphId
    );
    this.radarRenderer.setTargets(axes, arcLevels, activeBeatIndex, glowBoost);

    this.radarTargetPillEl.textContent =
      avg >= TARGET_THRESHOLD ? `Target Hit (${avg}%)` : `Target ${TARGET_THRESHOLD}%+`;
    this.arcStatusPillEl.textContent =
      avg >= TARGET_THRESHOLD ? 'Luminous Arc' : 'Refining Beats';
  }

  private getAuthenticityAverage(): number {
    const a = this.radarAxes;
    return Math.round((a.voice + a.specificity + a.turningPoint + a.reflection + a.arc) / 5);
  }

  private completeCurrentDraft(): void {
    const auth = this.getAuthenticityAverage();
    const perfect = this.paragraphStates.every((p) => !p.hadMistake);
    const completionBonus = 250 + (perfect ? 75 : 0);

    this.score += completionBonus;
    this.timeRemaining = Math.min(SESSION_DURATION, this.timeRemaining + DRAFT_TIME_BONUS);

    // Reward coffee recharge faster between rounds
    if (this.coffeeCooldown > 0) {
      this.coffeeCooldown = Math.max(0, this.coffeeCooldown - 12);
    }

    this.completedRecords.push({
      draftId: this.activeDraft.id,
      title: this.activeDraft.title,
      studentName: this.activeDraft.studentName,
      authenticityScore: auth,
      perfectFirstTry: perfect,
    });

    this.audio.playDraftComplete();
    this.deskAmbient.burstGoldSparkles();
    this.renderNotebook();
    this.revisionDrawerEl.classList.add('hidden');

    this.stampSubEl.textContent = `Authenticity ${auth}% • +${DRAFT_TIME_BONUS}s Bonus`;
    this.stampOverlayEl.classList.add('visible');
    this.stampTimer = 1.4;

    this.updateHud();
    this.updatePropsUi();
  }

  private renderNotebook(): void {
    this.paragraphsEl.innerHTML = '';

    for (const p of this.paragraphStates) {
      const card = document.createElement('div');
      card.className = 'para-card';
      card.dataset.paraId = p.block.id;

      const isSelected = p.block.id === this.selectedParagraphId;
      const quality = p.selectedChoice?.quality ?? null;

      if (!p.block.needsRevision) {
        card.classList.add('anchor', 'refined');
      } else if (quality === 'strong') {
        card.classList.add('refined');
      } else {
        card.classList.add('needs-work');
      }

      if (isSelected) {
        card.classList.add('selected');
      }

      const textCol = document.createElement('div');
      const roleRow = document.createElement('div');
      roleRow.className = 'para-role-row';

      const roleSpan = document.createElement('span');
      roleSpan.className = 'para-role';
      roleSpan.textContent = p.block.role;
      roleRow.appendChild(roleSpan);

      const statusSpan = document.createElement('span');
      statusSpan.className = 'para-status';
      if (!p.block.needsRevision) {
        statusSpan.classList.add('strong');
        statusSpan.textContent = 'ANCHOR';
      } else if (quality === 'strong') {
        statusSpan.classList.add('strong');
        statusSpan.textContent = 'REFINED';
      } else if (quality === 'tell_heavy') {
        statusSpan.classList.add('tell');
        statusSpan.textContent = 'TELL-HEAVY';
      } else {
        statusSpan.classList.add('weak');
        statusSpan.textContent = 'CLICHÉ / WEAK';
      }
      roleRow.appendChild(statusSpan);

      const bodyP = document.createElement('p');
      bodyP.className = 'para-text';
      bodyP.textContent = p.selectedChoice ? p.selectedChoice.text : p.block.initialText;

      textCol.appendChild(roleRow);
      textCol.appendChild(bodyP);

      // Glowing margin note column
      const noteEl = document.createElement('div');
      noteEl.className = 'margin-note';
      if (!p.block.needsRevision) {
        noteEl.classList.add('glowing');
        noteEl.textContent = p.block.initialMarginNote || 'Strong model paragraph.';
      } else if (p.selectedChoice) {
        if (p.selectedChoice.quality === 'strong') {
          noteEl.classList.add('glowing');
        } else {
          noteEl.classList.add('warning');
        }
        noteEl.textContent = p.selectedChoice.marginNote;
      } else {
        noteEl.textContent = p.block.diagnosisHint;
      }

      card.appendChild(textCol);
      card.appendChild(noteEl);

      if (p.block.needsRevision) {
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.addEventListener('click', () => this.selectParagraph(p.block.id));
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.selectParagraph(p.block.id);
          }
        });
      }

      this.paragraphsEl.appendChild(card);
    }

    const selectedEl = this.paragraphsEl.querySelector('.para-card.selected');
    if (selectedEl && typeof selectedEl.scrollIntoView === 'function') {
      selectedEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  private renderRevisionDrawer(feedbackOverride?: string, isWarning = false): void {
    const runtime = this.getSelectedParagraphRuntime();
    if (!runtime || !runtime.block.needsRevision || this.stampTimer > 0) {
      this.revisionDrawerEl.classList.add('hidden');
      return;
    }

    this.revisionDrawerEl.classList.remove('hidden');
    this.revisionTitleEl.textContent = `Revise: ${runtime.block.role}`;

    const feedbackText =
      feedbackOverride ??
      (runtime.selectedChoice
        ? runtime.selectedChoice.mentorFeedback
        : 'Pick the grounded, specific revision to lift the radar');
    this.revisionFeedbackEl.textContent = feedbackText;
    this.revisionFeedbackEl.classList.toggle('warn', isWarning);

    this.choicesGridEl.innerHTML = '';
    runtime.shuffledChoices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';

      if (runtime.selectedChoice?.id === choice.id) {
        btn.classList.add(choice.quality === 'strong' ? 'picked-strong' : 'picked-weak');
      }

      const tag = document.createElement('span');
      tag.className = 'choice-tag';
      tag.textContent = `Option ${idx + 1}`;

      const txt = document.createElement('span');
      txt.textContent = choice.text;

      btn.appendChild(tag);
      btn.appendChild(txt);
      btn.addEventListener('click', () => this.applyChoice(runtime.block.id, choice));
      this.choicesGridEl.appendChild(btn);
    });
  }

  public activateCoffee(): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    if (this.coffeeActive || this.coffeeCooldown > 0) return false;

    this.coffeeActive = true;
    this.coffeeRemaining = COFFEE_DURATION;
    this.deskAmbient.setCoffeeSlow(true);
    this.audio.playCoffeeSteam();
    this.updatePropsUi();
    this.updateHud();
    return true;
  }

  public triggerPrinterJam(): void {
    if (this.screen !== 'playing' || this.printerJammed || this.stampTimer > 0) return;
    this.printerJammed = true;
    this.printerClicksRemaining = JAM_CLICKS_REQUIRED;
    this.audio.playPrinterJam();
    this.updatePropsUi();
  }

  private handlePrinterRepairClick(): void {
    if (!this.printerJammed) return;
    this.printerClicksRemaining = Math.max(0, this.printerClicksRemaining - 1);
    this.audio.playPrinterFix();

    if (this.printerClicksRemaining <= 0) {
      this.printerJammed = false;
      this.nextJamTimer = 38 + Math.random() * 14;
      this.score += 50;
      this.updateHud();
    }
    this.updatePropsUi();
  }

  private updatePropsUi(): void {
    // Coffee Mug state
    const coffeeReady = !this.coffeeActive && this.coffeeCooldown <= 0;
    this.propCoffeeEl.disabled = !coffeeReady && !this.coffeeActive;
    this.propCoffeeEl.classList.toggle('ready-steam', coffeeReady);
    this.propCoffeeEl.classList.toggle('active-glow', this.coffeeActive);

    if (this.coffeeActive) {
      this.coffeeSubEl.textContent = `Slow ${Math.ceil(this.coffeeRemaining)}s`;
    } else if (this.coffeeCooldown > 0) {
      this.coffeeSubEl.textContent = `Brewing ${Math.ceil(this.coffeeCooldown)}s`;
    } else {
      this.coffeeSubEl.textContent = 'Ready! Slow Clock';
    }

    // Printer state
    this.propPrinterEl.classList.toggle('jam-alert', this.printerJammed);
    this.printerSpriteEl.classList.toggle('jammed', this.printerJammed);
    this.jamLockOverlayEl.classList.toggle('visible', this.printerJammed);

    if (this.printerJammed) {
      this.printerSubEl.textContent = `JAM! (${this.printerClicksRemaining}x)`;
      this.btnClearJamModalEl.textContent = `Clear Jam (${this.printerClicksRemaining} click${
        this.printerClicksRemaining === 1 ? '' : 's'
      } left)`;
    } else {
      this.printerSubEl.textContent = 'Ready';
    }

    // Draft stack
    const count = this.completedRecords.length;
    this.stackSubEl.textContent = `${count} Refined`;
  }

  private updateHud(): void {
    const secs = Math.max(0, Math.ceil(this.timeRemaining));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    this.hudTimerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    this.timerPillEl.classList.toggle('timer-slow', this.coffeeActive);
    this.timerPillEl.classList.toggle('timer-low', !this.coffeeActive && secs <= 20);

    this.hudDraftsEl.textContent = String(this.completedRecords.length);
    this.hudScoreEl.textContent = String(this.score);
  }

  private finishSession(): void {
    this.screen = 'gameover';
    this.coffeeActive = false;
    this.printerJammed = false;
    this.deskAmbient.setCoffeeSlow(false);
    this.jamLockOverlayEl.classList.remove('visible');
    this.stampOverlayEl.classList.remove('visible');

    const count = this.completedRecords.length;
    const avgAuth =
      count > 0
        ? Math.round(
            this.completedRecords.reduce((acc, r) => acc + r.authenticityScore, 0) / count
          )
        : this.getAuthenticityAverage();

    let bestArcText = 'Keep diagnosing clichés to craft your first complete arc!';
    if (count > 0) {
      const best = [...this.completedRecords].sort(
        (a, b) => b.authenticityScore - a.authenticityScore
      )[0];
      bestArcText = `Best Narrative Arc: "${best.title}" (${best.authenticityScore}% Authenticity)`;
    }

    this.sumDraftsEl.textContent = String(count);
    this.sumAuthEl.textContent = `${avgAuth}%`;
    this.sumScoreEl.textContent = String(this.score);
    this.sumBestArcEl.textContent = bestArcText;
    this.studioShellEl.classList.add('modal-hidden');
    this.summaryOverlayEl.classList.remove('hidden');

    // Persist lifetime studio records
    this.records = {
      schemaVersion: 1,
      bestScore: Math.max(this.records.bestScore, this.score),
      bestDraftsInSession: Math.max(this.records.bestDraftsInSession, count),
      bestAuthenticity: Math.max(this.records.bestAuthenticity, avgAuth),
      totalDraftsRefined: this.records.totalDraftsRefined + count,
    };
    void saveState('studio_records', this.records);
    this.updatePropsUi();
  }

  public step(dt: number): void {
    this.deskAmbient.update(dt);
    this.radarRenderer.update(dt);

    if (this.screen === 'playing' && !this.paused) {
      // Coffee perk timer
      if (this.coffeeActive) {
        this.coffeeRemaining -= dt;
        if (this.coffeeRemaining <= 0) {
          this.coffeeActive = false;
          this.coffeeRemaining = 0;
          this.coffeeCooldown = COFFEE_COOLDOWN;
          this.deskAmbient.setCoffeeSlow(false);
        }
      } else if (this.coffeeCooldown > 0) {
        this.coffeeCooldown = Math.max(0, this.coffeeCooldown - dt);
      }

      // Draft completion stamp transition
      if (this.stampTimer > 0) {
        this.stampTimer -= dt;
        if (this.stampTimer <= 0) {
          this.stampTimer = 0;
          this.stampOverlayEl.classList.remove('visible');
          const nextIdx = (this.activeDraftIndex + 1) % ESSAY_DRAFTS.length;
          if (nextIdx === 0) this.draftCycleCount += 1;
          this.loadDraft(nextIdx, true);
        }
      } else {
        // Session clock ticks (slowed during coffee perk)
        const clockScale = this.coffeeActive ? COFFEE_TIME_SCALE : 1.0;
        this.timeRemaining = Math.max(0, this.timeRemaining - dt * clockScale);

        // Printer jam random scheduler
        if (!this.printerJammed && this.timeRemaining > 18) {
          this.nextJamTimer -= dt;
          if (this.nextJamTimer <= 0) {
            this.triggerPrinterJam();
          }
        }

        if (this.timeRemaining <= 0) {
          this.finishSession();
        }
      }

      this.updateHud();
      this.updatePropsUi();
    }
  }

  private loop = (nowMs: number): void => {
    const dt = Math.min(0.1, Math.max(0, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    this.pollGamepad();
    this.step(dt);
    this.deskAmbient.render();
    this.radarRenderer.render();

    requestAnimationFrame(this.loop);
  };

  private getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: this.printerJammed ? 0 : 1,
      timeRemaining: Math.round(this.timeRemaining * 100) / 100,
      sessionDuration: SESSION_DURATION,
      draftsCompleted: this.completedRecords.length,
      activeDraftIndex: this.activeDraftIndex,
      activeDraftTitle: this.activeDraft.title,
      selectedParagraphId: this.selectedParagraphId,
      radarAxes: { ...this.radarAxes },
      authenticityAvg: this.getAuthenticityAverage(),
      targetThreshold: TARGET_THRESHOLD,
      coffeeActive: this.coffeeActive,
      coffeeRemaining: Math.round(this.coffeeRemaining * 100) / 100,
      coffeeCooldown: Math.round(this.coffeeCooldown * 100) / 100,
      coffeeReady: !this.coffeeActive && this.coffeeCooldown <= 0,
      printerJammed: this.printerJammed,
      printerClicksRemaining: this.printerClicksRemaining,
      muted: this.audio.isMuted(),
      paused: this.paused,
      player: {
        x: 0,
        y: 0,
        draftsCompleted: this.completedRecords.length,
        streak: this.streak,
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
        const steps = Math.max(1, Math.ceil(seconds / (1 / 30)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
        self.deskAmbient.render();
        self.radarRenderer.render();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      triggerPrinterJam(): void {
        self.triggerPrinterJam();
      },
      activateCoffee(): boolean {
        return self.activateCoffee();
      },
      startSession(): void {
        self.startSession();
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new EssayArcStudioGame();
});
