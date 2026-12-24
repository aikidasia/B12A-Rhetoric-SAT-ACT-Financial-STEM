import {
  deleteState,
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio';
import { DraftingCanvasRenderer, type TrussLink } from './canvasRenderer';
import { LEVELS } from './data/levels';
import type {
  ClauseSegment,
  GamePhase,
  GameScreen,
  GameStateSnapshot,
  LevelData,
  ModifierType,
  SaveData,
} from './types';

const SAVE_KEY = 'clause_cartographer_save_v1';
const HIGH_SCORE_KEY = 'clause_cartographer_high_score';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  currentLevelIndex: 0,
  score: 0,
  totalAttempts: 0,
  correctAttempts: 0,
  completedLevels: [],
};

const SLOT_COLORS: Record<ModifierType, string> = {
  participial: '#f59e0b',
  absolute: '#a78bfa',
  appositive: '#fb7185',
  subordinate: '#38bdf8',
};

const SLOT_LABELS: Record<ModifierType, string> = {
  participial: 'Participial',
  absolute: 'Absolute',
  appositive: 'Appositive',
  subordinate: 'Subordinate',
};

export class GameController {
  private renderer: DraftingCanvasRenderer;
  private sound: SoundEngine;

  private screen: GameScreen = 'title';
  private phase: GamePhase = 'strip';
  private levelIndex = 0;
  private score = 0;
  private highScore = 0;
  private totalAttempts = 0;
  private correctAttempts = 0;
  private completedLevels: string[] = [];
  private paused = false;

  // Per-level runtime state
  private strippedIds = new Set<string>();
  private hintedIds = new Set<string>();
  private repairedIds = new Set<string>();
  private selectedClauseId: string | null = null;
  private activeRepairSegmentId: string | null = null;
  private precisionBonus = 200;

  // Drag-and-drop state
  private draggingClauseId: string | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  // DOM References
  private elHudBar = document.getElementById('hud-bar') as HTMLElement;
  private elPlayStage = document.getElementById('play-stage') as HTMLElement;
  private elTitleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private elCompleteOverlay = document.getElementById('complete-overlay') as HTMLElement;
  private elDragGhost = document.getElementById('drag-ghost') as HTMLElement;

  private elHudLevelBadge = document.getElementById('hud-level-badge') as HTMLElement;
  private elHudLevelTitle = document.getElementById('hud-level-title') as HTMLElement;
  private elHudScore = document.getElementById('hud-score') as HTMLElement;
  private elHudAccuracy = document.getElementById('hud-accuracy') as HTMLElement;
  private elBtnHint = document.getElementById('btn-hint') as HTMLButtonElement;
  private elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private elMuteIcon = document.getElementById('mute-icon') as HTMLElement;

  private elStageBanner = document.getElementById('stage-banner') as HTMLElement;
  private elBannerTag = document.getElementById('banner-tag') as HTMLElement;
  private elBannerText = document.getElementById('banner-text') as HTMLElement;
  private elPrecisionWrap = document.getElementById('precision-meter-wrap') as HTMLElement;
  private elPrecisionFill = document.getElementById('precision-fill') as HTMLElement;
  private elPrecisionVal = document.getElementById('precision-val') as HTMLElement;

  private elTrussBoard = document.getElementById('truss-board') as HTMLElement;
  private elTrussSource = document.getElementById('truss-source') as HTMLElement;
  private elTrussStatus = document.getElementById('truss-status') as HTMLElement;
  private elSentenceFlow = document.getElementById('sentence-flow') as HTMLElement;
  private elRuleCallout = document.getElementById('rule-callout') as HTMLElement;
  private elInkStamp = document.getElementById('ink-stamp') as HTMLElement;
  private elInkStampSub = document.getElementById('ink-stamp-sub') as HTMLElement;

  private elSlotsDock = document.getElementById('slots-dock') as HTMLElement;
  private elRepairPanel = document.getElementById('repair-panel') as HTMLElement;
  private elRepairPrompt = document.getElementById('repair-prompt') as HTMLElement;
  private elRepairOptions = document.getElementById('repair-options') as HTMLElement;
  private elParaphrasePanel = document.getElementById('paraphrase-panel') as HTMLElement;
  private elParaphraseGrid = document.getElementById('paraphrase-grid') as HTMLElement;
  private elVerifiedBar = document.getElementById('verified-bar') as HTMLElement;
  private elVerifiedSummary = document.getElementById('verified-summary') as HTMLElement;
  private elBtnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;

  private elBtnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private elBtnContinue = document.getElementById('btn-continue') as HTMLButtonElement;
  private elTitleBestScore = document.getElementById('title-best-score') as HTMLElement;
  private elBtnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  private elFinalScore = document.getElementById('final-score') as HTMLElement;
  private elFinalAccuracy = document.getElementById('final-accuracy') as HTMLElement;
  private elFinalBest = document.getElementById('final-best') as HTMLElement;

  private savedRun: SaveData | null = null;
  private unsubscribeAutoSave: (() => void) | null = null;

  constructor(renderer: DraftingCanvasRenderer, sound: SoundEngine) {
    this.renderer = renderer;
    this.sound = sound;
    this.bindEvents();
    this.updateMuteButton();
  }

  public async init(): Promise<void> {
    await this.sound.preload();
    await this.hydrateSave();

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        [HIGH_SCORE_KEY]: Math.max(this.highScore, this.score),
        [SAVE_KEY]: this.buildSaveSnapshot(),
      }),
      { intervalMs: 12000 }
    );
  }

  private async hydrateSave(): Promise<void> {
    try {
      const hs = await loadState<number>(HIGH_SCORE_KEY, 0);
      this.highScore = Number.isFinite(hs) ? hs : 0;

      const raw = await loadState<SaveData | null>(SAVE_KEY, null);
      if (raw && typeof raw === 'object' && Number.isFinite(raw.currentLevelIndex)) {
        const idx = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(raw.currentLevelIndex)));
        this.savedRun = {
          ...DEFAULT_SAVE,
          ...raw,
          currentLevelIndex: idx,
          score: Number.isFinite(raw.score) ? raw.score : 0,
          totalAttempts: Number.isFinite(raw.totalAttempts) ? raw.totalAttempts : 0,
          correctAttempts: Number.isFinite(raw.correctAttempts) ? raw.correctAttempts : 0,
          completedLevels: Array.isArray(raw.completedLevels) ? raw.completedLevels : [],
        };
        if (this.savedRun.currentLevelIndex > 0 || this.savedRun.score > 0) {
          this.elBtnContinue.classList.remove('hidden');
          this.elBtnContinue.textContent = `Continue Blueprint ${this.savedRun.currentLevelIndex + 1}`;
        }
      }
      if (this.highScore > 0) {
        this.elTitleBestScore.textContent = `6 ARCHIVAL BLUEPRINTS // BEST SCORE: ${this.highScore}`;
      }
    } catch {
      // Safe fallback to defaults
    }
  }

  private buildSaveSnapshot(): SaveData {
    return {
      schemaVersion: 1,
      currentLevelIndex: this.levelIndex,
      score: this.score,
      totalAttempts: this.totalAttempts,
      correctAttempts: this.correctAttempts,
      completedLevels: [...this.completedLevels],
    };
  }

  private persistCheckpoint(): void {
    this.highScore = Math.max(this.highScore, this.score);
    void saveState(HIGH_SCORE_KEY, this.highScore);
    void saveState(SAVE_KEY, this.buildSaveSnapshot());
  }

  public getCurrentLevel(): LevelData {
    return LEVELS[this.levelIndex] ?? LEVELS[0];
  }

  public getAccuracy(): number {
    if (this.totalAttempts === 0) return 100;
    return Math.round((this.correctAttempts / this.totalAttempts) * 100);
  }

  public getStateSnapshot(): GameStateSnapshot {
    const level = this.getCurrentLevel();
    const remainingModifiers = level.segments.filter(
      (s) => s.type !== 'spine' && !this.strippedIds.has(s.id)
    ).length;
    const remainingRepairs = level.segments.filter(
      (s) => s.repair && !this.repairedIds.has(s.id)
    ).length;

    return {
      screen: this.screen,
      phase: this.phase,
      levelIndex: this.levelIndex,
      totalLevels: LEVELS.length,
      score: this.score,
      lives: 3,
      accuracy: this.getAccuracy(),
      remainingModifiers,
      remainingRepairs,
      precisionBonus: Math.round(this.precisionBonus),
      player: {
        levelTitle: level.title,
        selectedClauseId: this.selectedClauseId,
      },
    };
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
    this.renderer.render();
  }

  public stepSimulation(dt: number): void {
    if (this.paused) return;

    // Phase 2 calm precision bonus decay
    if (this.screen === 'playing' && this.phase === 'repair' && this.precisionBonus > 40) {
      this.precisionBonus = Math.max(40, this.precisionBonus - dt * 6.5);
      this.updatePrecisionMeterUI();
    }

    this.renderer.update(dt);
    this.syncTrussGeometry();
  }

  public startNewGame(): void {
    this.sound.unlockAndStartBgm();
    this.sound.playClick();
    this.levelIndex = 0;
    this.score = 0;
    this.totalAttempts = 0;
    this.correctAttempts = 0;
    this.completedLevels = [];
    void deleteState(SAVE_KEY);
    this.enterPlaying();
  }

  private continueSavedGame(): void {
    this.sound.unlockAndStartBgm();
    this.sound.playClick();
    if (this.savedRun) {
      this.levelIndex = this.savedRun.currentLevelIndex;
      this.score = this.savedRun.score;
      this.totalAttempts = this.savedRun.totalAttempts;
      this.correctAttempts = this.savedRun.correctAttempts;
      this.completedLevels = [...this.savedRun.completedLevels];
    }
    this.enterPlaying();
  }

  private enterPlaying(): void {
    this.screen = 'playing';
    this.elTitleOverlay.classList.add('hidden');
    this.elCompleteOverlay.classList.add('hidden');
    this.elHudBar.classList.remove('hidden');
    this.elPlayStage.classList.remove('hidden');
    this.loadLevel(this.levelIndex);
  }

  private loadLevel(index: number): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.phase = 'strip';
    this.strippedIds.clear();
    this.hintedIds.clear();
    this.repairedIds.clear();
    this.selectedClauseId = null;
    this.activeRepairSegmentId = null;
    this.precisionBonus = 200;

    this.renderer.setMode('playing', 'strip');
    this.elRuleCallout.classList.add('hidden');
    this.elRuleCallout.textContent = '';

    this.renderAll();
  }

  private bindEvents(): void {
    this.elBtnStart.addEventListener('click', () => this.startNewGame());
    this.elBtnContinue.addEventListener('click', () => this.continueSavedGame());
    this.elBtnReplay.addEventListener('click', () => this.startNewGame());

    this.elBtnHint.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.triggerHint();
    });

    this.elBtnMute.addEventListener('click', () => {
      this.sound.toggleMute();
      this.updateMuteButton();
    });

    this.elBtnNextLevel.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.advanceToNextLevel();
    });

    // Classification Slot clicks
    const slotButtons = this.elSlotsDock.querySelectorAll<HTMLButtonElement>('.clause-slot');
    slotButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.unlockAndStartBgm();
        const slotType = btn.dataset.slot as ModifierType;
        if (this.phase === 'strip' && this.selectedClauseId) {
          this.attemptStripToSlot(this.selectedClauseId, slotType, btn);
        } else if (this.phase === 'strip') {
          this.setBanner(
            'PHASE 1 // X-RAY STRIP',
            `First select a modifying clause in the sentence above, then tap ${SLOT_LABELS[slotType]} (or drag it directly here).`,
            'normal'
          );
        }
      });
    });

    // Global Pointer Move / Up for smooth Drag-and-Drop
    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    window.addEventListener('pointercancel', () => this.cancelDrag());

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startNewGame();
        return;
      }
      if (this.screen !== 'playing') return;

      const key = e.key.toLowerCase();
      if (key === 'm') {
        this.sound.toggleMute();
        this.updateMuteButton();
      } else if (key === 'h') {
        this.triggerHint();
      } else if (this.phase === 'strip' && this.selectedClauseId) {
        const map: Record<string, ModifierType> = {
          '1': 'participial',
          '2': 'absolute',
          '3': 'appositive',
          '4': 'subordinate',
        };
        if (map[key]) {
          const slotBtn = this.elSlotsDock.querySelector<HTMLButtonElement>(`[data-slot="${map[key]}"]`);
          if (slotBtn) {
            this.attemptStripToSlot(this.selectedClauseId, map[key], slotBtn);
          }
        }
      } else if (this.phase === 'verified' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.advanceToNextLevel();
      }
    });
  }

  private updateMuteButton(): void {
    const muted = this.sound.isMuted();
    this.elMuteIcon.textContent = muted ? '✕' : '♪';
    this.elBtnMute.classList.toggle('muted', muted);
    this.elBtnMute.setAttribute('aria-pressed', String(muted));
  }

  private setBanner(tag: string, text: string, tone: 'normal' | 'warn' | 'success'): void {
    this.elBannerTag.textContent = tag;
    this.elBannerText.textContent = text;
    this.elStageBanner.classList.remove('banner-warn', 'banner-success');
    if (tone === 'warn') this.elStageBanner.classList.add('banner-warn');
    if (tone === 'success') this.elStageBanner.classList.add('banner-success');
  }

  private renderAll(): void {
    const level = this.getCurrentLevel();
    this.renderer.setMode(this.screen, this.phase);

    // HUD
    this.elHudLevelBadge.textContent = `BLUEPRINT ${this.levelIndex + 1} / ${LEVELS.length}`;
    this.elHudLevelTitle.textContent = level.title;
    this.elHudScore.textContent = String(this.score);
    this.elHudAccuracy.textContent = `${this.getAccuracy()}%`;
    this.elTrussSource.textContent = level.sourceMeta;

    // Phase Stepper
    const steps = document.querySelectorAll<HTMLElement>('.phase-step');
    const order: GamePhase[] = ['strip', 'repair', 'paraphrase', 'verified'];
    const curIdx = order.indexOf(this.phase);
    steps.forEach((stepEl) => {
      const p = stepEl.dataset.phase as GamePhase;
      const pIdx = order.indexOf(p);
      stepEl.classList.toggle('active', p === this.phase);
      stepEl.classList.toggle('done', pIdx < curIdx || this.phase === 'verified');
    });

    // Panels visibility
    this.elSlotsDock.classList.toggle('hidden', this.phase !== 'strip');
    this.elRepairPanel.classList.toggle('hidden', this.phase !== 'repair');
    this.elParaphrasePanel.classList.toggle('hidden', this.phase !== 'paraphrase');
    this.elVerifiedBar.classList.toggle('hidden', this.phase !== 'verified');
    this.elPrecisionWrap.classList.toggle('hidden', this.phase !== 'repair');
    this.elInkStamp.classList.toggle('hidden', this.phase !== 'verified');
    this.elInkStampSub.textContent = `ARCHIVE 0${this.levelIndex + 1} // VERIFIED`;

    const spineIsolated = this.phase !== 'strip';
    this.elTrussBoard.classList.toggle('spine-isolated', spineIsolated);

    // Render sentence truss nodes
    this.renderSentenceNodes(level);

    if (this.phase === 'strip') {
      const remaining = level.segments.filter((s) => s.type !== 'spine' && !this.strippedIds.has(s.id)).length;
      this.elTrussStatus.textContent = `${remaining} MODIFIER${remaining === 1 ? '' : 'S'} REMAINING`;
      this.setBanner(
        'PHASE 1 // X-RAY STRIP',
        'Select or drag modifying clauses into their matching classification slots to isolate the Core Spine.',
        'normal'
      );
      this.renderSlotsDock(level);
    } else if (this.phase === 'repair') {
      const remainingRepairs = level.segments.filter((s) => s.repair && !this.repairedIds.has(s.id));
      this.elTrussStatus.textContent = `CORE SPINE ISOLATED // ${remainingRepairs.length} ERROR${remainingRepairs.length === 1 ? '' : 'S'} DETECTED`;
      if (!this.activeRepairSegmentId || this.repairedIds.has(this.activeRepairSegmentId)) {
        this.activeRepairSegmentId = remainingRepairs[0]?.id ?? null;
      }
      this.setBanner(
        'PHASE 2 // SYNTAX SURGEON',
        'Long-span agreement anomaly detected! Inspect the pulsing node and select the grammatical repair.',
        'warn'
      );
      this.updatePrecisionMeterUI();
      this.renderRepairPanel(level);
    } else if (this.phase === 'paraphrase') {
      this.elTrussStatus.textContent = 'SYNTAX REPAIRED // READY TO TRANSLATE';
      this.setBanner(
        'PHASE 3 // MODERN PARAPHRASE',
        'Choose the crystal-clear modern English paraphrase that faithfully preserves the repaired syntax tree.',
        'success'
      );
      this.renderParaphrasePanel(level);
    } else if (this.phase === 'verified') {
      this.elTrussStatus.textContent = 'BLUEPRINT VERIFIED // STAMPED';
      this.setBanner(
        'BLUEPRINT DECODED',
        `Skeleton isolated & verified: "${level.skeletonPreview}"`,
        'success'
      );
      this.elVerifiedSummary.textContent = `Core Spine: "${level.skeletonPreview}"`;
      this.elBtnNextLevel.textContent =
        this.levelIndex < LEVELS.length - 1 ? 'Next Blueprint →' : 'Complete Archive →';
    }

    this.syncTrussGeometry();
  }

  private renderSentenceNodes(level: LevelData): void {
    this.elSentenceFlow.innerHTML = '';

    for (const seg of level.segments) {
      const node = document.createElement('span');
      node.className = 'clause-node';
      node.dataset.clauseId = seg.id;

      const isStripped = this.strippedIds.has(seg.id);
      const needsRepairInPhase2 =
        this.phase === 'repair' && Boolean(seg.repair) && !this.repairedIds.has(seg.id);
      const isRepaired = Boolean(seg.repair) && this.repairedIds.has(seg.id);

      // Show collapsed tag for stripped modifiers UNLESS Phase 2 needs to repair a word inside that modifier
      if (seg.type !== 'spine' && isStripped && !needsRepairInPhase2 && !(this.phase === 'repair' && isRepaired)) {
        node.classList.add('collapsed', `type-${seg.type}`);
        node.textContent = `[${seg.shortLabel ?? seg.type.toUpperCase()}]`;
        this.elSentenceFlow.appendChild(node);
        continue;
      }

      // Styling for Core Spine once isolated
      if (seg.type === 'spine' && this.phase !== 'strip') {
        node.classList.add('spine-locked');
      }

      // Hint highlight in Phase 1
      if (this.phase === 'strip' && this.hintedIds.has(seg.id) && seg.type !== 'spine') {
        node.classList.add(`hinted-${seg.type}`);
      }

      if (this.phase === 'strip' && this.selectedClauseId === seg.id) {
        node.classList.add('selected');
      }

      // Render segment text (with inline repair token if applicable)
      this.populateSegmentContent(node, seg);

      // Phase 1 interaction (click + drag)
      if (this.phase === 'strip') {
        node.addEventListener('pointerdown', (e) => this.onClausePointerDown(e, seg, node));
      }

      this.elSentenceFlow.appendChild(node);
    }
  }

  private populateSegmentContent(container: HTMLElement, seg: ClauseSegment): void {
    if (!seg.repair || !seg.text.includes('{repair}')) {
      container.textContent = seg.text;
      return;
    }

    const [before, after] = seg.text.split('{repair}');
    if (before) container.appendChild(document.createTextNode(before));

    const token = document.createElement('span');
    token.className = 'repair-token';
    const isRepaired = this.repairedIds.has(seg.id);
    token.textContent = isRepaired ? seg.repair.correctText : seg.repair.wrongText;

    if (this.phase === 'repair') {
      if (isRepaired) {
        token.classList.add('repaired');
      } else {
        token.classList.add('active-error');
        if (this.activeRepairSegmentId === seg.id) {
          token.classList.add('focused-error');
        }
        token.addEventListener('click', (e) => {
          e.stopPropagation();
          this.sound.unlockAndStartBgm();
          this.sound.playClick();
          this.activeRepairSegmentId = seg.id;
          this.renderAll();
        });
      }
    } else if (isRepaired) {
      token.classList.add('repaired');
    }

    container.appendChild(token);
    if (after) container.appendChild(document.createTextNode(after));
  }

  private renderSlotsDock(level: LevelData): void {
    const types: ModifierType[] = ['participial', 'absolute', 'appositive', 'subordinate'];
    for (const t of types) {
      const container = this.elSlotsDock.querySelector<HTMLElement>(`[data-slot-items="${t}"]`);
      if (!container) continue;
      container.innerHTML = '';

      const slotted = level.segments.filter((s) => s.type === t && this.strippedIds.has(s.id));
      for (const seg of slotted) {
        const chip = document.createElement('div');
        chip.className = 'slotted-chip';
        const cleanText = seg.repair
          ? seg.text.replace('{repair}', seg.repair.wrongText)
          : seg.text;
        chip.textContent = cleanText.replace(/^,\s*/, '').replace(/,\s*$/, '');
        container.appendChild(chip);
      }
    }
  }

  private onClausePointerDown(e: PointerEvent, seg: ClauseSegment, node: HTMLElement): void {
    if (this.phase !== 'strip') return;
    this.sound.unlockAndStartBgm();

    // Clicking a Core Spine segment gives immediate educational feedback
    if (seg.type === 'spine') {
      this.totalAttempts += 1;
      this.sound.playError();
      node.classList.remove('shake');
      void node.offsetWidth;
      node.classList.add('shake');
      this.setBanner(
        'CORE SPINE ANCHOR',
        'That segment is part of the Core Spine (Subject + Main Verb). Leave it anchored and strip the modifying clauses around it!',
        'warn'
      );
      this.elHudAccuracy.textContent = `${this.getAccuracy()}%`;
      return;
    }

    // Begin potential drag + select
    this.draggingClauseId = seg.id;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragMoved = false;

    this.selectedClauseId = seg.id;
    this.sound.playDetach();
    this.renderSentenceNodes(this.getCurrentLevel());
    this.syncTrussGeometry();
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.draggingClauseId || this.phase !== 'strip') return;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;
    if (!this.dragMoved && Math.hypot(dx, dy) > 10) {
      this.dragMoved = true;
      const seg = this.getCurrentLevel().segments.find((s) => s.id === this.draggingClauseId);
      if (seg) {
        const cleanText = seg.repair ? seg.text.replace('{repair}', seg.repair.wrongText) : seg.text;
        this.elDragGhost.textContent = cleanText;
        this.elDragGhost.classList.remove('hidden');
      }
      const origNode = this.elSentenceFlow.querySelector<HTMLElement>(
        `[data-clause-id="${this.draggingClauseId}"]`
      );
      origNode?.classList.add('dragging');
    }

    if (this.dragMoved) {
      this.elDragGhost.style.left = `${e.clientX}px`;
      this.elDragGhost.style.top = `${e.clientY}px`;
      this.highlightHoveredSlot(e.clientX, e.clientY);
    }
  }

  private onPointerUp(e: PointerEvent): void {
    if (!this.draggingClauseId) return;
    const clauseId = this.draggingClauseId;
    const wasDrag = this.dragMoved;
    this.cancelDrag();

    if (wasDrag) {
      const slotBtn = this.findSlotUnderPoint(e.clientX, e.clientY);
      if (slotBtn) {
        const slotType = slotBtn.dataset.slot as ModifierType;
        this.attemptStripToSlot(clauseId, slotType, slotBtn);
      }
    }
  }

  private cancelDrag(): void {
    this.draggingClauseId = null;
    this.dragMoved = false;
    this.elDragGhost.classList.add('hidden');
    this.elSlotsDock
      .querySelectorAll('.clause-slot.drop-hover')
      .forEach((el) => el.classList.remove('drop-hover'));
    this.elSentenceFlow
      .querySelectorAll('.clause-node.dragging')
      .forEach((el) => el.classList.remove('dragging'));
  }

  private findSlotUnderPoint(x: number, y: number): HTMLButtonElement | null {
    const slots = this.elSlotsDock.querySelectorAll<HTMLButtonElement>('.clause-slot');
    for (const slot of slots) {
      const r = slot.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        return slot;
      }
    }
    return null;
  }

  private highlightHoveredSlot(x: number, y: number): void {
    const slots = this.elSlotsDock.querySelectorAll<HTMLButtonElement>('.clause-slot');
    slots.forEach((slot) => {
      const r = slot.getBoundingClientRect();
      const inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      slot.classList.toggle('drop-hover', inside);
    });
  }

  private attemptStripToSlot(
    clauseId: string,
    slotType: ModifierType,
    slotEl: HTMLButtonElement
  ): void {
    const level = this.getCurrentLevel();
    const seg = level.segments.find((s) => s.id === clauseId);
    if (!seg || seg.type === 'spine') return;

    this.totalAttempts += 1;

    if (seg.type === slotType) {
      this.correctAttempts += 1;
      this.strippedIds.add(seg.id);
      this.selectedClauseId = null;
      this.score += 100;
      this.sound.playSnap();
      navigator.vibrate?.(15);

      const rect = slotEl.getBoundingClientRect();
      this.renderer.spawnSnapFlash(rect.left + rect.width / 2, rect.top + rect.height / 2, '#10b981');
      slotEl.classList.remove('slot-snap');
      void slotEl.offsetWidth;
      slotEl.classList.add('slot-snap');

      const remaining = level.segments.filter(
        (s) => s.type !== 'spine' && !this.strippedIds.has(s.id)
      ).length;

      if (remaining === 0) {
        this.phase = 'repair';
        this.precisionBonus = 200;
        this.persistCheckpoint();
      }
      this.renderAll();
    } else {
      this.sound.playError();
      slotEl.classList.remove('slot-error');
      void slotEl.offsetWidth;
      slotEl.classList.add('slot-error');
      this.setBanner(
        'MISMATCHED BRANCH',
        `Not a ${SLOT_LABELS[slotType]} clause. Hint: ${seg.hint ?? 'Examine how this phrase connects to the Core Spine.'}`,
        'warn'
      );
      this.elHudAccuracy.textContent = `${this.getAccuracy()}%`;
    }
  }

  private renderRepairPanel(level: LevelData): void {
    const seg = level.segments.find((s) => s.id === this.activeRepairSegmentId);
    if (!seg || !seg.repair) return;

    this.elRepairPrompt.textContent = seg.repair.prompt;
    this.elRepairOptions.innerHTML = '';

    for (const opt of seg.repair.options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'repair-choice-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => this.attemptRepair(seg, opt, btn));
      this.elRepairOptions.appendChild(btn);
    }
  }

  private attemptRepair(seg: ClauseSegment, chosen: string, btn: HTMLButtonElement): void {
    if (!seg.repair || this.phase !== 'repair') return;
    this.sound.unlockAndStartBgm();
    this.totalAttempts += 1;

    if (chosen === seg.repair.correctText) {
      this.correctAttempts += 1;
      this.repairedIds.add(seg.id);
      const bonus = Math.round(this.precisionBonus);
      this.score += 150 + bonus;
      this.sound.playRepair();
      navigator.vibrate?.(20);

      const rect = btn.getBoundingClientRect();
      this.renderer.spawnSnapFlash(rect.left + rect.width / 2, rect.top + rect.height / 2, '#10b981');

      this.elRuleCallout.textContent = `✓ ${seg.repair.ruleExplanation}`;
      this.elRuleCallout.classList.remove('hidden');

      const level = this.getCurrentLevel();
      const nextRepair = level.segments.find((s) => s.repair && !this.repairedIds.has(s.id));
      if (nextRepair) {
        this.activeRepairSegmentId = nextRepair.id;
        this.precisionBonus = Math.min(200, this.precisionBonus + 60);
      } else {
        this.activeRepairSegmentId = null;
        this.phase = 'paraphrase';
        this.persistCheckpoint();
      }
      this.renderAll();
    } else {
      this.sound.playError();
      this.precisionBonus = Math.max(40, this.precisionBonus - 35);
      btn.classList.remove('wrong');
      void btn.offsetWidth;
      btn.classList.add('wrong');
      this.setBanner(
        'AGREEMENT ERROR PERSISTS',
        `"${chosen}" does not agree with the governing subject/antecedent. Re-read the Core Spine carefully!`,
        'warn'
      );
      this.elHudAccuracy.textContent = `${this.getAccuracy()}%`;
      this.updatePrecisionMeterUI();
    }
  }

  private renderParaphrasePanel(level: LevelData): void {
    this.elParaphraseGrid.innerHTML = '';
    const letters = ['A', 'B', 'C'];

    level.paraphrases.forEach((opt, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'paraphrase-card';
      card.innerHTML = `<span class="para-letter">OPTION ${letters[idx]}</span><span>${opt.text}</span>`;

      card.addEventListener('click', () => {
        if (this.phase !== 'paraphrase') return;
        this.sound.unlockAndStartBgm();
        this.totalAttempts += 1;

        if (opt.isCorrect) {
          this.correctAttempts += 1;
          this.score += 250;
          card.classList.add('correct');
          if (!this.completedLevels.includes(level.id)) {
            this.completedLevels.push(level.id);
          }
          this.phase = 'verified';
          this.sound.playStamp();
          navigator.vibrate?.(35);
          this.renderer.triggerStamp('DECODED', `ARCHIVE 0${this.levelIndex + 1} // VERIFIED`);
          this.persistCheckpoint();
          this.renderAll();
        } else {
          this.sound.playError();
          card.classList.remove('wrong');
          void card.offsetWidth;
          card.classList.add('wrong');
          this.setBanner('PARAPHRASE DRIFT', opt.feedback, 'warn');
          this.elHudAccuracy.textContent = `${this.getAccuracy()}%`;
        }
      });

      this.elParaphraseGrid.appendChild(card);
    });
  }

  private advanceToNextLevel(): void {
    if (this.levelIndex < LEVELS.length - 1) {
      this.levelIndex += 1;
      this.persistCheckpoint();
      this.loadLevel(this.levelIndex);
    } else {
      this.completeAllBlueprints();
    }
  }

  private completeAllBlueprints(): void {
    this.screen = 'gameover';
    this.highScore = Math.max(this.highScore, this.score);
    void saveState(HIGH_SCORE_KEY, this.highScore);
    void deleteState(SAVE_KEY);

    this.sound.playVictory();
    this.renderer.setMode('gameover', 'verified');

    this.elHudBar.classList.add('hidden');
    this.elPlayStage.classList.add('hidden');
    this.elCompleteOverlay.classList.remove('hidden');

    this.elFinalScore.textContent = String(this.score);
    this.elFinalAccuracy.textContent = `${this.getAccuracy()}%`;
    this.elFinalBest.textContent = String(this.highScore);
  }

  private triggerHint(): void {
    if (this.screen !== 'playing') return;
    const level = this.getCurrentLevel();

    if (this.phase === 'strip') {
      const target =
        (this.selectedClauseId &&
          level.segments.find(
            (s) => s.id === this.selectedClauseId && s.type !== 'spine' && !this.strippedIds.has(s.id)
          )) ||
        level.segments.find((s) => s.type !== 'spine' && !this.strippedIds.has(s.id));

      if (target && target.type !== 'spine') {
        this.hintedIds.add(target.id);
        this.selectedClauseId = target.id;
        this.sound.playClick();
        this.renderSentenceNodes(level);
        this.setBanner(
          `X-RAY HINT // ${SLOT_LABELS[target.type].toUpperCase()}`,
          target.hint ?? `Classify this clause as ${SLOT_LABELS[target.type]}.`,
          'normal'
        );
        this.syncTrussGeometry();
      }
    } else if (this.phase === 'repair') {
      const seg = level.segments.find((s) => s.id === this.activeRepairSegmentId);
      if (seg?.repair) {
        this.sound.playClick();
        this.setBanner('SURGEON HINT', seg.repair.prompt, 'normal');
      }
    } else if (this.phase === 'paraphrase') {
      this.sound.playClick();
      this.setBanner(
        'PARAPHRASE HINT',
        `Match the core skeleton: "${level.skeletonPreview}" without reversing cause or effect.`,
        'normal'
      );
    }
  }

  private updatePrecisionMeterUI(): void {
    const pct = Math.max(0, Math.min(100, ((this.precisionBonus - 40) / 160) * 100));
    this.elPrecisionFill.style.width = `${pct}%`;
    this.elPrecisionVal.textContent = `+${Math.round(this.precisionBonus)}`;
  }

  private syncTrussGeometry(): void {
    if (this.screen !== 'playing') {
      this.renderer.setTrussLinks([]);
      return;
    }

    const links: TrussLink[] = [];
    const level = this.getCurrentLevel();

    if (this.phase === 'strip') {
      // Connect collapsed modifier badges in sentence to their corresponding slots
      for (const seg of level.segments) {
        if (seg.type === 'spine') continue;
        const nodeEl = this.elSentenceFlow.querySelector<HTMLElement>(`[data-clause-id="${seg.id}"]`);
        const slotEl = this.elSlotsDock.querySelector<HTMLElement>(`[data-slot="${seg.type}"]`);
        if (!nodeEl || !slotEl) continue;

        const nr = nodeEl.getBoundingClientRect();
        const sr = slotEl.getBoundingClientRect();
        if (nr.width === 0 || sr.width === 0) continue;

        if (this.strippedIds.has(seg.id)) {
          links.push({
            x1: nr.left + nr.width / 2,
            y1: nr.bottom,
            x2: sr.left + sr.width / 2,
            y2: sr.top,
            color: SLOT_COLORS[seg.type],
            dashed: false,
            active: false,
          });
        } else if (this.selectedClauseId === seg.id) {
          // Active X-ray projection lines to all 4 candidate slots
          const allSlots = this.elSlotsDock.querySelectorAll<HTMLElement>('.clause-slot');
          allSlots.forEach((cand) => {
            const cr = cand.getBoundingClientRect();
            links.push({
              x1: nr.left + nr.width / 2,
              y1: nr.bottom,
              x2: cr.left + cr.width / 2,
              y2: cr.top,
              color: '#38bdf8',
              dashed: true,
              active: true,
            });
          });
        }
      }
    } else if (this.phase === 'repair') {
      const errorEl = this.elSentenceFlow.querySelector<HTMLElement>('.repair-token.focused-error');
      const panelRect = this.elRepairPanel.getBoundingClientRect();
      if (errorEl && panelRect.width > 0) {
        const er = errorEl.getBoundingClientRect();
        links.push({
          x1: er.left + er.width / 2,
          y1: er.bottom,
          x2: panelRect.left + panelRect.width / 2,
          y2: panelRect.top,
          color: '#fb7185',
          dashed: true,
          active: true,
        });
      }
    }

    this.renderer.setTrussLinks(links);
  }

  public dispose(): void {
    this.unsubscribeAutoSave?.();
  }
}
