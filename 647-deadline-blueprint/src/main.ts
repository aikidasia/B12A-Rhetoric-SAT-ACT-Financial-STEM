import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SoundController } from './audio';
import { BlueprintCanvas } from './bgCanvas';
import {
  ESSAY_PROMPTS,
  SLOT_SPECS,
  SPRINT_DURATION_SECONDS,
  STARTING_BACKUP_TOKENS,
  STARTING_REVISION_TOKENS,
  TOTAL_EXAM_MINUTES,
} from './prompts';
import { computeScoreBreakdown } from './scoring';
import type {
  BackupQuote,
  EssayPrompt,
  PlacedSlotState,
  SavedProfile,
  ScoreBreakdown,
  ScreenState,
  SlotId,
} from './types';

const DEFAULT_PROFILE: SavedProfile = {
  schemaVersion: 1,
  bestScore: 0,
  sprintsCompleted: 0,
  bestGrade: '—',
  muted: false,
};

const JAM_REASONS = [
  'Source quote flagged as misattributed — swap in a verified Backup Quote!',
  'Dataset citation invalidated by rubric check — replace with Scratchpad Backup!',
];

class DeadlineBlueprintApp {
  private bg: BlueprintCanvas;
  private sound: SoundController;
  private profile: SavedProfile = { ...DEFAULT_PROFILE };

  private screen: ScreenState = 'title';
  private paused = false;
  private promptIndex = 0;
  private prompt: EssayPrompt = ESSAY_PROMPTS[0];

  private timeRemaining = SPRINT_DURATION_SECONDS;
  private graceSeconds = 0;
  private inGracePeriod = false;
  private elapsedSprint = 0;
  private lastTickSecond = -1;

  private revisionTokens = STARTING_REVISION_TOKENS;
  private backupTokens = STARTING_BACKUP_TOKENS;
  private slots: Record<SlotId, PlacedSlotState> = this.createInitialSlots();
  private backupQuotes: BackupQuote[] = [];
  private selectedCardId: string | null = null;
  private draggingCardId: string | null = null;
  private draggingBackupId: string | null = null;

  private jamsTriggered = 0;
  private nextJamAt = 32; // triggers ~32s into sprint once eligible slot is filled
  private lastBreakdown: ScoreBreakdown | null = null;
  private lastScore = 0;

  private rafId = 0;
  private lastFrameTs = 0;
  private toastTimer: number | null = null;

  // DOM references
  private elApp = document.getElementById('app') as HTMLElement;
  private elExamTag = document.getElementById('hud-exam-tag') as HTMLElement;
  private elClockPill = document.getElementById('clock-pill') as HTMLElement;
  private elClockLabel = document.getElementById('clock-label') as HTMLElement;
  private elClockValue = document.getElementById('clock-value') as HTMLElement;
  private elMultPill = document.getElementById('mult-pill') as HTMLElement;
  private elRevCount = document.getElementById('rev-count') as HTMLElement;
  private elBakCount = document.getElementById('bak-count') as HTMLElement;
  private elMuteBtn = document.getElementById('mute-btn') as HTMLButtonElement;
  private elLockInBtn = document.getElementById('lockin-btn') as HTMLButtonElement;
  private elPromptText = document.getElementById('prompt-text') as HTMLElement;
  private elBudgetBadge = document.getElementById('budget-badge') as HTMLElement;
  private elDeckList = document.getElementById('deck-list') as HTMLElement;
  private elDeckHint = document.getElementById('deck-hint') as HTMLElement;
  private elScratchpadPanel = document.getElementById('scratchpad-panel') as HTMLElement;
  private elScratchpadHint = document.getElementById('scratchpad-hint') as HTMLElement;
  private elScratchpadList = document.getElementById('scratchpad-list') as HTMLElement;
  private elTimelineStatus = document.getElementById('timeline-status') as HTMLElement;
  private elStackedBar = document.getElementById('stacked-bar') as HTMLElement;
  private elJamBanner = document.getElementById('jam-banner') as HTMLElement;
  private elJamBannerText = document.getElementById('jam-banner-text') as HTMLElement;
  private elTimelineSlots = document.getElementById('timeline-slots') as HTMLElement;

  private elTitleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private elPromptOptions = document.getElementById('prompt-options') as HTMLElement;
  private elBestRecord = document.getElementById('best-record') as HTMLElement;
  private elStartBtn = document.getElementById('start-btn') as HTMLButtonElement;

  private elScoreOverlay = document.getElementById('score-overlay') as HTMLElement;
  private elScoreGrade = document.getElementById('score-grade') as HTMLElement;
  private elScoreFinal = document.getElementById('score-final') as HTMLElement;
  private elScoreMult = document.getElementById('score-mult') as HTMLElement;
  private elScoreBest = document.getElementById('score-best') as HTMLElement;
  private elBreakdownGrid = document.getElementById('breakdown-grid') as HTMLElement;
  private elInspectBtn = document.getElementById('inspect-btn') as HTMLButtonElement;
  private elNewSprintBtn = document.getElementById('new-sprint-btn') as HTMLButtonElement;
  private elToast = document.getElementById('toast') as HTMLElement;

  constructor() {
    const canvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    this.bg = new BlueprintCanvas(canvas);
    this.sound = new SoundController(false);

    this.bindEvents();
    this.registerWindowHandle();
    this.renderPromptOptions();
    this.loadPrompt(0);
    this.renderAll();

    // Update control hint for touch devices
    if (window.matchMedia('(pointer: coarse)').matches) {
      this.elDeckHint.textContent = 'Tap card to place on track';
    }

    void this.initAsync();
    this.startLoop();
  }

  private async initAsync(): Promise<void> {
    await this.sound.preload();
    try {
      const saved = await loadState<SavedProfile>('deadline_blueprint_profile', DEFAULT_PROFILE);
      if (saved && typeof saved === 'object') {
        this.profile = {
          ...DEFAULT_PROFILE,
          ...saved,
          bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0,
          sprintsCompleted: Number.isFinite(saved.sprintsCompleted) ? saved.sprintsCompleted : 0,
        };
      }
    } catch {
      this.profile = { ...DEFAULT_PROFILE };
    }
    this.updateBestDisplays();
    this.updateMuteButton();
  }

  private createInitialSlots(): Record<SlotId, PlacedSlotState> {
    const out = {} as Record<SlotId, PlacedSlotState>;
    for (const spec of SLOT_SPECS) {
      out[spec.id] = {
        slotId: spec.id,
        cardId: null,
        minutes: spec.defaultMinutes,
        weakness: null,
        jammed: false,
        jamReason: null,
        jamResolvedWith: null,
      };
    }
    return out;
  }

  private loadPrompt(index: number): void {
    this.promptIndex = ((index % ESSAY_PROMPTS.length) + ESSAY_PROMPTS.length) % ESSAY_PROMPTS.length;
    this.prompt = ESSAY_PROMPTS[this.promptIndex];
    this.slots = this.createInitialSlots();
    this.backupQuotes = this.prompt.backupQuotes.map((q) => ({ ...q, used: false }));
    this.revisionTokens = STARTING_REVISION_TOKENS;
    this.backupTokens = STARTING_BACKUP_TOKENS;
    this.timeRemaining = SPRINT_DURATION_SECONDS;
    this.graceSeconds = 0;
    this.inGracePeriod = false;
    this.elapsedSprint = 0;
    this.lastTickSecond = -1;
    this.jamsTriggered = 0;
    this.nextJamAt = 32;
    this.selectedCardId = null;
    this.lastBreakdown = null;
  }

  private bindEvents(): void {
    this.elStartBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('snap', 0.8);
      this.startSprint(this.promptIndex);
    });

    this.elLockInBtn.addEventListener('click', () => {
      if (this.screen === 'playing') {
        this.lockInBlueprint();
      } else if (this.screen === 'gameover' && this.lastBreakdown) {
        this.elScoreOverlay.classList.remove('hidden');
      }
    });

    this.elMuteBtn.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.profile.muted = muted;
      this.updateMuteButton();
      void saveState('deadline_blueprint_profile', this.profile);
    });

    this.elInspectBtn.addEventListener('click', () => {
      this.sound.play('click', 0.7);
      this.elScoreOverlay.classList.add('hidden');
    });

    this.elNewSprintBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('snap', 0.8);
      this.startSprint(this.promptIndex + 1);
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.elMuteBtn.click();
      } else if (e.key === 'Enter' && this.screen === 'title') {
        this.elStartBtn.click();
      }
    });
  }

  public startSprint(promptIdx?: number): void {
    if (typeof promptIdx === 'number') {
      this.loadPrompt(promptIdx);
    } else {
      this.loadPrompt(this.promptIndex);
    }
    this.screen = 'playing';
    this.paused = false;
    this.elApp.classList.remove('app-hidden');
    this.elTitleOverlay.classList.add('hidden');
    this.elScoreOverlay.classList.add('hidden');
    this.elLockInBtn.textContent = 'Lock In Blueprint';
    this.renderPromptOptions();
    this.renderAll();
    this.bg.burst(window.innerWidth * 0.5, window.innerHeight * 0.12, '#38bdf8', 22);
  }

  private getPlacedCount(): number {
    return SLOT_SPECS.reduce((acc, s) => acc + (this.slots[s.id].cardId ? 1 : 0), 0);
  }

  private getTotalMinutes(): number {
    return SLOT_SPECS.reduce((acc, s) => acc + this.slots[s.id].minutes, 0);
  }

  private getActiveJamSlot(): SlotId | null {
    for (const s of SLOT_SPECS) {
      if (this.slots[s.id].jammed) return s.id;
    }
    return null;
  }

  private placeCard(cardId: string, targetSlotId?: SlotId, clientX?: number, clientY?: number): void {
    if (this.screen !== 'playing') return;
    const card = this.prompt.cards.find((c) => c.id === cardId);
    if (!card) return;

    const slotId = targetSlotId ?? card.slotType;
    if (slotId !== card.slotType) {
      const targetSpec = SLOT_SPECS.find((s) => s.id === card.slotType);
      this.showToast(`That card belongs in ${targetSpec?.label ?? card.slotType}!`);
      return;
    }

    const slot = this.slots[slotId];
    // Refund token if replacing an already-fixed card in the same slot? Keep simple: don't lose work unless replacing.
    if (slot.cardId === card.id) {
      this.selectedCardId = null;
      this.renderAll();
      return;
    }

    slot.cardId = card.id;
    slot.weakness = card.weakness ? { ...card.weakness, fixed: false } : null;
    slot.jammed = false;
    slot.jamReason = null;
    slot.jamResolvedWith = null;
    this.selectedCardId = null;

    this.sound.play('snap', 0.85);
    const spec = SLOT_SPECS.find((s) => s.id === slotId);
    this.bg.burst(
      clientX ?? window.innerWidth * 0.65,
      clientY ?? window.innerHeight * 0.45,
      spec?.color ?? '#38bdf8',
      18
    );
    this.renderAll();
  }

  private clearSlot(slotId: SlotId): void {
    if (this.screen !== 'playing') return;
    const slot = this.slots[slotId];
    if (!slot.cardId) return;
    slot.cardId = null;
    slot.weakness = null;
    slot.jammed = false;
    slot.jamReason = null;
    slot.jamResolvedWith = null;
    this.sound.play('click', 0.7);
    this.renderAll();
  }

  private adjustMinutes(slotId: SlotId, delta: number): void {
    if (this.screen !== 'playing') return;
    const spec = SLOT_SPECS.find((s) => s.id === slotId);
    if (!spec) return;
    const slot = this.slots[slotId];
    const next = Math.max(spec.minMinutes, Math.min(spec.maxMinutes, slot.minutes + delta));
    if (next === slot.minutes) return;
    slot.minutes = next;
    this.sound.play('click', 0.65);
    this.renderHudAndMeter();
    this.renderTimelineSlots();
  }

  private fixWeakness(slotId: SlotId, clientX?: number, clientY?: number): void {
    if (this.screen !== 'playing') return;
    const slot = this.slots[slotId];
    if (!slot.weakness || slot.weakness.fixed) return;
    if (this.revisionTokens <= 0) {
      this.showToast('No Revision Tokens left!');
      return;
    }

    this.revisionTokens--;
    slot.weakness.fixed = true;
    this.sound.play('token', 0.9);
    this.bg.burst(
      clientX ?? window.innerWidth * 0.68,
      clientY ?? window.innerHeight * 0.48,
      '#34d399',
      24
    );
    this.showToast(`Patched: ${slot.weakness.label} (+${slot.weakness.points} pts)`);
    this.renderAll();
  }

  private triggerEvidenceJam(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.getActiveJamSlot()) return false;

    const candidates: SlotId[] = ['body1', 'body2', 'counterclaim'].filter(
      (id) => Boolean(this.slots[id as SlotId].cardId) && !this.slots[id as SlotId].jamResolvedWith
    ) as SlotId[];

    if (candidates.length === 0) return false;
    const chosen = candidates[this.jamsTriggered % candidates.length];
    const slot = this.slots[chosen];
    slot.jammed = true;
    slot.jamReason = JAM_REASONS[this.jamsTriggered % JAM_REASONS.length];
    this.jamsTriggered++;

    this.sound.play('jam', 0.9);
    this.bg.burst(window.innerWidth * 0.55, window.innerHeight * 0.35, '#f43f5e', 26);
    const spec = SLOT_SPECS.find((s) => s.id === chosen);
    this.showToast(`EVIDENCE JAM on ${spec?.label ?? chosen}! Swap a Backup Quote.`);
    this.renderAll();
    return true;
  }

  private resolveJamWithBackup(backupId?: string, clientX?: number, clientY?: number): void {
    if (this.screen !== 'playing') return;
    const jammedSlotId = this.getActiveJamSlot();
    if (!jammedSlotId) {
      this.showToast('No active Evidence Jam right now.');
      return;
    }
    if (this.backupTokens <= 0) {
      this.showToast('No Backup Tokens remaining!');
      return;
    }

    const quote = backupId
      ? this.backupQuotes.find((b) => b.id === backupId && !b.used)
      : this.backupQuotes.find((b) => !b.used);

    if (!quote) {
      this.showToast('No unused Backup Quotes available.');
      return;
    }

    quote.used = true;
    this.backupTokens--;
    const slot = this.slots[jammedSlotId];
    slot.jammed = false;
    slot.jamReason = null;
    slot.jamResolvedWith = `${quote.sourceTag}: ${quote.quote}`;

    this.sound.play('swap', 0.92);
    this.bg.burst(
      clientX ?? window.innerWidth * 0.65,
      clientY ?? window.innerHeight * 0.45,
      '#fbbf24',
      24
    );
    this.showToast(`Evidence Jam cleared with ${quote.sourceTag}!`);
    this.renderAll();
  }

  public lockInBlueprint(): void {
    if (this.screen !== 'playing') return;

    const breakdown = computeScoreBreakdown(
      this.prompt,
      this.slots,
      this.timeRemaining,
      this.inGracePeriod,
      this.graceSeconds
    );
    this.lastBreakdown = breakdown;
    this.lastScore = breakdown.finalScore;
    this.screen = 'gameover';

    this.sound.play('submit', 0.95);
    this.bg.burst(window.innerWidth * 0.5, window.innerHeight * 0.45, breakdown.gradeColor, 38);

    this.profile.sprintsCompleted++;
    if (breakdown.finalScore > this.profile.bestScore) {
      this.profile.bestScore = breakdown.finalScore;
      this.profile.bestGrade = breakdown.grade;
    }
    void saveState('deadline_blueprint_profile', this.profile);
    this.updateBestDisplays();

    this.elLockInBtn.textContent = 'View Audit';
    this.renderScoreModal(breakdown);
    this.elScoreOverlay.classList.remove('hidden');
    this.syncWindowState();
  }

  public stepSimulation(dt: number): void {
    this.bg.update(dt);

    if (this.screen === 'playing' && !this.paused) {
      this.elapsedSprint += dt;

      if (!this.inGracePeriod) {
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        const sec = Math.ceil(this.timeRemaining);
        if (sec <= 20 && sec > 0 && sec !== this.lastTickSecond) {
          this.lastTickSecond = sec;
          this.sound.play('tick', 0.45);
        }
        if (this.timeRemaining <= 0) {
          this.inGracePeriod = true;
          this.graceSeconds = 0;
          this.sound.play('jam', 0.85);
          this.showToast('Time expired! Entered GRACE PERIOD (score penalty active).');
        }
      } else {
        this.graceSeconds += dt;
        const gSec = Math.floor(this.graceSeconds);
        if (gSec !== this.lastTickSecond) {
          this.lastTickSecond = gSec;
          if (gSec % 5 === 0) this.sound.play('tick', 0.35);
        }
      }

      // Schedule mid-sprint Evidence Jams once player has placed at least 2 sections
      if (this.jamsTriggered < 2 && this.elapsedSprint >= this.nextJamAt && !this.getActiveJamSlot()) {
        if (this.getPlacedCount() >= 2) {
          const fired = this.triggerEvidenceJam();
          if (fired) {
            this.nextJamAt = this.elapsedSprint + 68;
          }
        }
      }

      this.updateClockDisplay();
    }

    const ratio = this.inGracePeriod ? 0 : this.timeRemaining / SPRINT_DURATION_SECONDS;
    this.bg.setMood(ratio, Boolean(this.getActiveJamSlot()), this.inGracePeriod);
    this.syncWindowState();
  }

  private startLoop(): void {
    const tick = (ts: number) => {
      if (!this.lastFrameTs) this.lastFrameTs = ts;
      const dt = Math.min(0.1, Math.max(0, (ts - this.lastFrameTs) / 1000));
      this.lastFrameTs = ts;

      this.stepSimulation(dt);
      this.bg.render();

      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  // ---------------- RENDERING ----------------

  private renderAll(): void {
    this.elExamTag.textContent = this.prompt.examTag;
    this.elPromptText.textContent = this.prompt.promptText;
    this.updateClockDisplay();
    this.renderHudAndMeter();
    this.renderDeck();
    this.renderScratchpad();
    this.renderTimelineSlots();
    this.syncWindowState();
  }

  private formatClock(seconds: number): string {
    const clamped = Math.max(0, Math.ceil(seconds));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  private updateClockDisplay(): void {
    if (this.inGracePeriod) {
      this.elClockPill.classList.remove('warning');
      this.elClockPill.classList.add('grace');
      this.elClockLabel.textContent = 'GRACE';
      this.elClockValue.textContent = `+${this.formatClock(this.graceSeconds)}`;
      const penalty = Math.min(0.5, 0.2 + this.graceSeconds * 0.005);
      const mult = (1 - penalty).toFixed(2);
      this.elMultPill.textContent = `${mult}× PENALTY`;
      this.elMultPill.classList.add('penalty');
    } else {
      this.elClockPill.classList.remove('grace');
      this.elClockPill.classList.toggle('warning', this.timeRemaining <= 60);
      this.elClockLabel.textContent = 'SPRINT';
      this.elClockValue.textContent = this.formatClock(this.timeRemaining);
      let multText = '1.04× CLUTCH';
      if (this.timeRemaining >= 180) multText = '1.25× BONUS';
      else if (this.timeRemaining >= 120) multText = '1.18× BONUS';
      else if (this.timeRemaining >= 60) multText = '1.10× BONUS';
      this.elMultPill.textContent = multText;
      this.elMultPill.classList.remove('penalty');
    }
  }

  private renderHudAndMeter(): void {
    this.elRevCount.textContent = String(this.revisionTokens);
    this.elBakCount.textContent = String(this.backupTokens);

    const total = this.getTotalMinutes();
    this.elBudgetBadge.classList.remove('over', 'under');
    if (total === TOTAL_EXAM_MINUTES) {
      this.elBudgetBadge.textContent = `${total} / 40m BALANCED`;
    } else if (total > TOTAL_EXAM_MINUTES) {
      this.elBudgetBadge.textContent = `${total} / 40m OVER (+${total - 40}m)`;
      this.elBudgetBadge.classList.add('over');
    } else {
      this.elBudgetBadge.textContent = `${total} / 40m UNDER (-${40 - total}m)`;
      this.elBudgetBadge.classList.add('under');
    }

    this.elTimelineStatus.textContent = `${this.getPlacedCount()} / ${SLOT_SPECS.length} sections placed`;

    // Stacked 40m bar
    const denom = Math.max(TOTAL_EXAM_MINUTES, total);
    this.elStackedBar.innerHTML = '';
    for (const spec of SLOT_SPECS) {
      const slot = this.slots[spec.id];
      const seg = document.createElement('div');
      seg.className = `stacked-seg${slot.cardId ? '' : ' empty'}`;
      seg.style.width = `${(slot.minutes / denom) * 100}%`;
      seg.style.background = spec.color;
      seg.textContent = `${spec.shortLabel.slice(0, 1)} ${slot.minutes}m`;
      seg.title = `${spec.label}: ${slot.minutes}m`;
      this.elStackedBar.appendChild(seg);
    }

    const jammedSlotId = this.getActiveJamSlot();
    if (jammedSlotId) {
      const spec = SLOT_SPECS.find((s) => s.id === jammedSlotId);
      this.elJamBanner.classList.add('visible');
      this.elJamBannerText.textContent = `EVIDENCE JAM [${spec?.label}]: ${this.slots[jammedSlotId].jamReason ?? ''}`;
      this.elScratchpadPanel.classList.add('jam-alert');
      this.elScratchpadHint.textContent = 'TAP QUOTE TO SWAP!';
    } else {
      this.elJamBanner.classList.remove('visible');
      this.elScratchpadPanel.classList.remove('jam-alert');
      this.elScratchpadHint.textContent = 'Swap in during Evidence Jam';
    }
  }

  private renderDeck(): void {
    this.elDeckList.innerHTML = '';
    const placedIds = new Set(Object.values(this.slots).map((s) => s.cardId).filter(Boolean));

    for (const card of this.prompt.cards) {
      const spec = SLOT_SPECS.find((s) => s.id === card.slotType)!;
      const isPlaced = placedIds.has(card.id);
      const isSelected = this.selectedCardId === card.id;

      const el = document.createElement('div');
      el.className = `deck-card${isPlaced ? ' placed' : ''}${isSelected ? ' selected' : ''}`;
      el.style.setProperty('--slot-color', spec.color);
      el.style.setProperty('--slot-soft', spec.colorSoft);
      el.draggable = true;

      el.innerHTML = `
        <div class="deck-card-top">
          <span class="slot-tag">${spec.shortLabel}</span>
          <span class="deck-card-title">${card.title}</span>
          <span class="deck-card-action">${isPlaced ? 'PLACED' : '+ PLACE'}</span>
        </div>
        <div class="deck-card-snippet">${card.snippet}</div>
      `;

      el.addEventListener('dragstart', (e) => {
        this.draggingCardId = card.id;
        this.draggingBackupId = null;
        e.dataTransfer?.setData('text/plain', `card:${card.id}`);
      });

      el.addEventListener('dragend', () => {
        this.draggingCardId = null;
      });

      el.addEventListener('click', (e) => {
        this.placeCard(card.id, card.slotType, e.clientX, e.clientY);
      });

      this.elDeckList.appendChild(el);
    }
  }

  private renderScratchpad(): void {
    this.elScratchpadList.innerHTML = '';
    const hasJam = Boolean(this.getActiveJamSlot());

    for (const bq of this.backupQuotes) {
      const el = document.createElement('div');
      el.className = `backup-card${bq.used ? ' used' : ''}`;
      el.draggable = !bq.used;

      el.innerHTML = `
        <div class="backup-top">
          <span class="backup-tag">${bq.sourceTag}</span>
          <span class="backup-cta">${bq.used ? 'DEPLOYED ✓' : hasJam ? 'TAP TO SWAP →' : 'READY'}</span>
        </div>
        <div class="backup-quote">${bq.quote}</div>
      `;

      if (!bq.used) {
        el.addEventListener('dragstart', (e) => {
          this.draggingBackupId = bq.id;
          this.draggingCardId = null;
          e.dataTransfer?.setData('text/plain', `backup:${bq.id}`);
        });
        el.addEventListener('dragend', () => {
          this.draggingBackupId = null;
        });
        el.addEventListener('click', (e) => {
          this.resolveJamWithBackup(bq.id, e.clientX, e.clientY);
        });
      }

      this.elScratchpadList.appendChild(el);
    }
  }

  private renderTimelineSlots(): void {
    this.elTimelineSlots.innerHTML = '';

    for (const spec of SLOT_SPECS) {
      const slot = this.slots[spec.id];
      const card = slot.cardId ? this.prompt.cards.find((c) => c.id === slot.cardId) ?? null : null;
      const outBand = slot.minutes < spec.idealMin || slot.minutes > spec.idealMax;

      const row = document.createElement('div');
      row.className = `slot-row${slot.jammed ? ' jammed' : ''}`;
      row.style.setProperty('--slot-color', spec.color);
      row.dataset.slotId = spec.id;

      // Drag-and-drop handlers
      row.addEventListener('dragover', (e) => {
        e.preventDefault();
        row.classList.add('drag-over');
      });
      row.addEventListener('dragleave', () => {
        row.classList.remove('drag-over');
      });
      row.addEventListener('drop', (e) => {
        e.preventDefault();
        row.classList.remove('drag-over');
        const payload = e.dataTransfer?.getData('text/plain') || '';
        if (this.draggingCardId || payload.startsWith('card:')) {
          const id = this.draggingCardId ?? payload.slice(5);
          this.placeCard(id, spec.id, e.clientX, e.clientY);
        } else if (this.draggingBackupId || payload.startsWith('backup:')) {
          const id = this.draggingBackupId ?? payload.slice(7);
          if (slot.jammed) {
            this.resolveJamWithBackup(id, e.clientX, e.clientY);
          }
        }
      });

      const head = document.createElement('div');
      head.className = 'slot-head';
      head.innerHTML = `
        <div class="slot-meta">
          <span class="slot-name">${spec.label}</span>
          <span class="slot-ideal">Ideal ${spec.idealMin}–${spec.idealMax}m</span>
        </div>
        <div class="slot-stepper">
          <button class="step-btn" data-act="dec" type="button" aria-label="Decrease minutes">−</button>
          <span class="step-val${outBand ? ' out-band' : ''}">${slot.minutes}m</span>
          <button class="step-btn" data-act="inc" type="button" aria-label="Increase minutes">+</button>
        </div>
      `;

      head.querySelector('[data-act="dec"]')?.addEventListener('click', () => this.adjustMinutes(spec.id, -1));
      head.querySelector('[data-act="inc"]')?.addEventListener('click', () => this.adjustMinutes(spec.id, 1));
      row.appendChild(head);

      if (!card) {
        const drop = document.createElement('div');
        drop.className = 'slot-empty-drop';
        drop.textContent = `Drop or tap a ${spec.shortLabel} card from the Outline Deck`;
        row.appendChild(drop);
      } else {
        const body = document.createElement('div');
        body.className = 'slot-body';

        const content = document.createElement('div');
        content.className = 'slot-card-content';
        const displaySnippet = slot.weakness?.fixed ? card.improvedSnippet : card.snippet;

        content.innerHTML = `
          <div class="slot-card-title">${card.title}</div>
          <div class="slot-card-text">${
            slot.jamResolvedWith ? `${displaySnippet} — [${slot.jamResolvedWith}]` : displaySnippet
          }</div>
        `;
        body.appendChild(content);
        row.appendChild(body);

        const actions = document.createElement('div');
        actions.className = 'slot-actions';

        if (slot.weakness) {
          if (slot.weakness.fixed) {
            const badge = document.createElement('span');
            badge.className = 'patched-badge';
            badge.textContent = `✓ Fixed: ${slot.weakness.label}`;
            actions.appendChild(badge);
          } else {
            const fixBtn = document.createElement('button');
            fixBtn.type = 'button';
            fixBtn.className = 'weakness-btn';
            fixBtn.disabled = this.revisionTokens <= 0;
            fixBtn.title = slot.weakness.detail;
            fixBtn.innerHTML = `<span class="impact-pill ${slot.weakness.impact}">${slot.weakness.impact}</span> Fix ${slot.weakness.label} (−1 Token)`;
            fixBtn.addEventListener('click', (e) => this.fixWeakness(spec.id, e.clientX, e.clientY));
            actions.appendChild(fixBtn);
          }
        }

        if (slot.jammed) {
          const jamBtn = document.createElement('button');
          jamBtn.type = 'button';
          jamBtn.className = 'jam-fix-btn';
          jamBtn.disabled = this.backupTokens <= 0;
          jamBtn.textContent = '⚠ Swap Backup Quote (−1 Backup)';
          jamBtn.addEventListener('click', (e) => this.resolveJamWithBackup(undefined, e.clientX, e.clientY));
          actions.appendChild(jamBtn);
        } else if (slot.jamResolvedWith) {
          const ok = document.createElement('span');
          ok.className = 'patched-badge';
          ok.textContent = '✓ Backup Quote Verified';
          actions.appendChild(ok);
        }

        const clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.className = 'clear-slot-btn';
        clearBtn.textContent = 'Remove';
        clearBtn.addEventListener('click', () => this.clearSlot(spec.id));
        actions.appendChild(clearBtn);

        row.appendChild(actions);
      }

      this.elTimelineSlots.appendChild(row);
    }
  }

  private renderPromptOptions(): void {
    this.elPromptOptions.innerHTML = '';
    ESSAY_PROMPTS.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `prompt-opt${idx === this.promptIndex ? ' active' : ''}`;
      btn.innerHTML = `
        <div class="prompt-opt-tag">${p.examTag}</div>
        <div class="prompt-opt-name">${p.title}</div>
      `;
      btn.addEventListener('click', () => {
        this.sound.play('click', 0.7);
        this.loadPrompt(idx);
        this.renderPromptOptions();
        this.renderAll();
      });
      this.elPromptOptions.appendChild(btn);
    });
  }

  private renderScoreModal(bd: ScoreBreakdown): void {
    this.elScoreGrade.textContent = bd.grade;
    this.elScoreGrade.style.color = bd.gradeColor;
    this.elScoreFinal.textContent = `${bd.finalScore} PTS`;
    this.elScoreMult.textContent = bd.multiplierLabel;
    this.elScoreMult.classList.toggle('penalty', bd.inGracePeriod);
    this.elScoreBest.textContent = `BEST: ${this.profile.bestScore}`;

    const rows = [
      {
        title: 'Outline Completeness & Quality',
        score: bd.outlineScore,
        max: bd.outlineMax,
        color: '#38bdf8',
        notes: bd.outlineDetails,
      },
      {
        title: '40-Minute Time Budget Balance',
        score: bd.pacingScore,
        max: bd.pacingMax,
        color: '#34d399',
        notes: bd.pacingDetails,
      },
      {
        title: 'Weaknesses Patched & Jam Defense',
        score: bd.revisionScore,
        max: bd.revisionMax,
        color: '#a78bfa',
        notes: bd.revisionDetails,
      },
    ];

    this.elBreakdownGrid.innerHTML = '';
    for (const r of rows) {
      const pct = Math.max(0, Math.min(100, Math.round((r.score / r.max) * 100)));
      const div = document.createElement('div');
      div.className = 'bd-row';
      div.innerHTML = `
        <div class="bd-top">
          <span>${r.title}</span>
          <span class="bd-score">${r.score} / ${r.max}</span>
        </div>
        <div class="bd-bar"><div class="bd-fill" style="width:${pct}%;background:${r.color}"></div></div>
        <ul class="bd-notes">${r.notes.map((n) => `<li>${n}</li>`).join('')}</ul>
      `;
      this.elBreakdownGrid.appendChild(div);
    }
  }

  private updateBestDisplays(): void {
    if (this.profile.bestScore > 0) {
      this.elBestRecord.textContent = `BEST SCORE: ${this.profile.bestScore} (${this.profile.bestGrade})`;
    } else {
      this.elBestRecord.textContent = 'BEST SCORE: —';
    }
  }

  private updateMuteButton(): void {
    this.elMuteBtn.textContent = this.sound.isMuted() ? 'MUTED' : 'AUDIO ON';
  }

  private showToast(msg: string): void {
    this.elToast.textContent = msg;
    this.elToast.classList.add('show');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.elToast.classList.remove('show');
    }, 2600);
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: this.lastScore,
        lives: this.revisionTokens,
        timeRemaining: this.timeRemaining,
        graceSeconds: this.graceSeconds,
        inGracePeriod: this.inGracePeriod,
        revisionTokens: this.revisionTokens,
        backupTokens: this.backupTokens,
        placedCount: this.getPlacedCount(),
        totalMinutes: this.getTotalMinutes(),
        activeJamSlot: this.getActiveJamSlot(),
        promptId: this.prompt.id,
        player: { x: 0, y: 0, placedCount: this.getPlacedCount() },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.bg.render();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startSprint: (promptIndex?: number) => {
        this.startSprint(promptIndex);
      },
      lockInBlueprint: () => {
        this.lockInBlueprint();
      },
    };
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const placedCount = this.getPlacedCount();
    window.game.state.screen = this.screen;
    window.game.state.score = this.lastScore;
    window.game.state.lives = this.revisionTokens;
    window.game.state.timeRemaining = Number(this.timeRemaining.toFixed(2));
    window.game.state.graceSeconds = Number(this.graceSeconds.toFixed(2));
    window.game.state.inGracePeriod = this.inGracePeriod;
    window.game.state.revisionTokens = this.revisionTokens;
    window.game.state.backupTokens = this.backupTokens;
    window.game.state.placedCount = placedCount;
    window.game.state.totalMinutes = this.getTotalMinutes();
    window.game.state.activeJamSlot = this.getActiveJamSlot();
    window.game.state.promptId = this.prompt.id;
    window.game.state.player.placedCount = placedCount;
  }
}

void document.fonts.ready.then(() => {
  new DeadlineBlueprintApp();
});
