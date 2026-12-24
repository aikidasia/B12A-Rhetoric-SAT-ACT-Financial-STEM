import { loadState, saveState, registerAutoSave, deleteState } from '@pillowfort/web-kit/platform';
import { TOULMIN_CASES } from './cases';
import { StudioAudio } from './audio';
import { TrussCanvasRenderer } from './trussCanvas';
import type { CasePhase, GameScreen, SaveData, SlotId, ToulminCase, ToulminOption } from './types';

const SAVE_KEY = 'toulmin_truss_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  currentCaseIndex: 0,
  codifiedIds: [],
  score: 0,
  totalIntegrity: 0,
  completedCasesCount: 0,
};

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed + 1) * 9301 + 49297;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

class ToulminTrussGame {
  private audio = new StudioAudio();
  private renderer: TrussCanvasRenderer;

  private screen: GameScreen = 'title';
  private caseIndex = 0;
  private phase: CasePhase = 'beams';
  private activeTrayTab: 'beams' | 'warrant' | 'backing' | 'qualifier' = 'beams';

  private score = 0;
  private caseIntegrity = 100;
  private totalIntegrity = 0;
  private completedCasesCount = 0;
  private codifiedIds: string[] = [];

  private placed: Record<SlotId, ToulminOption | null> = {
    grounds: null,
    claim: null,
    warrant: null,
    backing: null,
    qualifier: null,
  };
  private fracturedSlot: SlotId | null = null;
  private testTimer = 0;
  private readonly testDuration = 0.78;
  private paused = false;

  // Drag & Selection state
  private selectedOption: ToulminOption | null = null;
  private draggingOption: ToulminOption | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private isDraggingActive = false;

  // DOM Elements
  private elGameUi = document.getElementById('game-ui')!;
  private elTitleOverlay = document.getElementById('title-overlay')!;
  private elCodifiedModal = document.getElementById('codified-modal')!;
  private elVictoryModal = document.getElementById('victory-modal')!;
  private elHelpModal = document.getElementById('help-modal')!;

  private elCaseCode = document.getElementById('case-code')!;
  private elCaseProgress = document.getElementById('case-progress')!;
  private elPhaseGuide = document.getElementById('phase-guide')!;
  private elScoreVal = document.getElementById('score-val')!;
  private elIntegrityVal = document.getElementById('integrity-val')!;
  private elCaseTitle = document.getElementById('case-title')!;
  private elCaseBrief = document.getElementById('case-brief')!;
  private elRebuttalText = document.getElementById('rebuttal-text')!;
  private elRebuttalBox = document.getElementById('rebuttal-box')!;

  private elTrayLabel = document.getElementById('tray-label')!;
  private elTrayHint = document.getElementById('tray-hint')!;
  private elPartsTray = document.getElementById('parts-tray')!;
  private elDragGhost = document.getElementById('drag-ghost')!;

  private elFeedbackBanner = document.getElementById('feedback-banner')!;
  private elFeedbackTitle = document.getElementById('feedback-title')!;
  private elFeedbackText = document.getElementById('feedback-text')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnContinue = document.getElementById('btn-continue') as HTMLButtonElement;
  private btnStressTest = document.getElementById('btn-stress-test') as HTMLButtonElement;
  private btnClearCase = document.getElementById('btn-clear-case') as HTMLButtonElement;
  private btnNextCase = document.getElementById('btn-next-case') as HTMLButtonElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnHelp = document.getElementById('btn-help') as HTMLButtonElement;
  private btnCloseHelp = document.getElementById('btn-close-help') as HTMLButtonElement;
  private btnDismissFeedback = document.getElementById('btn-dismiss-feedback') as HTMLButtonElement;

  private slotEls: Record<SlotId, HTMLElement> = {
    grounds: document.getElementById('slot-grounds')!,
    claim: document.getElementById('slot-claim')!,
    warrant: document.getElementById('slot-warrant')!,
    backing: document.getElementById('slot-backing')!,
    qualifier: document.getElementById('slot-qualifier')!,
  };

  private slotBodies: Record<SlotId, HTMLElement> = {
    grounds: document.getElementById('slot-grounds-body')!,
    claim: document.getElementById('slot-claim-body')!,
    warrant: document.getElementById('slot-warrant-body')!,
    backing: document.getElementById('slot-backing-body')!,
    qualifier: document.getElementById('slot-qualifier-body')!,
  };

  private lastFrameTime = 0;

  constructor() {
    const canvas = document.getElementById('truss-canvas') as HTMLCanvasElement;
    this.renderer = new TrussCanvasRenderer(canvas);

    this.bindEvents();
    this.registerWindowHandle();
    void this.bootstrap();
  }

  private async bootstrap(): Promise<void> {
    await Promise.all([
      this.audio.preload(),
      this.hydrateSave(),
      document.fonts?.ready ?? Promise.resolve(),
    ]);

    this.updateMuteButton();

    registerAutoSave(() => ({ [SAVE_KEY]: this.buildSaveData() }), { intervalMs: 12000 });

    this.lastFrameTime = performance.now();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  private async hydrateSave(): Promise<void> {
    const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    if (raw && typeof raw === 'object') {
      const idx = Number.isFinite(raw.currentCaseIndex)
        ? Math.max(0, Math.min(TOULMIN_CASES.length - 1, Number(raw.currentCaseIndex)))
        : 0;
      const codified = Array.isArray(raw.codifiedIds)
        ? raw.codifiedIds.filter((id): id is string => typeof id === 'string')
        : [];
      this.caseIndex = idx;
      this.codifiedIds = codified;
      this.score = Number.isFinite(raw.score) ? Number(raw.score) : 0;
      this.totalIntegrity = Number.isFinite(raw.totalIntegrity) ? Number(raw.totalIntegrity) : 0;
      this.completedCasesCount = Number.isFinite(raw.completedCasesCount)
        ? Number(raw.completedCasesCount)
        : codified.length;

      if (this.codifiedIds.length > 0 && this.codifiedIds.length < TOULMIN_CASES.length) {
        this.btnContinue.classList.remove('hidden');
      }
    }
  }

  private buildSaveData(): SaveData {
    return {
      schemaVersion: 1,
      currentCaseIndex: this.caseIndex,
      codifiedIds: [...this.codifiedIds],
      score: this.score,
      totalIntegrity: this.totalIntegrity,
      completedCasesCount: this.completedCasesCount,
    };
  }

  private persistSave(): void {
    void saveState(SAVE_KEY, this.buildSaveData());
  }

  private get currentCase(): ToulminCase {
    return TOULMIN_CASES[this.caseIndex] ?? TOULMIN_CASES[0];
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.renderer.resize();
      this.syncCanvasAnchors();
    });

    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.startFreshDocket();
    });

    this.btnContinue.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.enterDeskAtCurrentCase();
    });

    this.btnStressTest.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.runScrutinyTest();
    });

    this.btnClearCase.addEventListener('click', () => {
      this.audio.playUiClick();
      this.resetCurrentCase();
    });

    this.btnNextCase.addEventListener('click', () => {
      this.audio.playUiClick();
      this.advanceToNextCase();
    });

    this.btnReplay.addEventListener('click', () => {
      this.audio.playUiClick();
      this.startFreshDocket();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    this.btnHelp.addEventListener('click', () => {
      this.audio.playUiClick();
      this.elHelpModal.classList.remove('hidden');
    });

    this.btnCloseHelp.addEventListener('click', () => {
      this.audio.playUiClick();
      this.elHelpModal.classList.add('hidden');
    });

    this.btnDismissFeedback.addEventListener('click', () => {
      this.audio.playUiClick();
      this.hideFeedback();
    });

    // Clicking on a truss slot either places the selected card OR switches tray tab to adjust that slot
    (Object.keys(this.slotEls) as SlotId[]).forEach((slotId) => {
      this.slotEls[slotId].addEventListener('click', () => {
        if (this.screen !== 'playing' || this.phase === 'testing' || this.phase === 'codified') return;

        if (this.selectedOption) {
          this.attemptPlaceOption(this.selectedOption, slotId);
          return;
        }

        // If user clicks a filled or unlocked slot without a selection, open that slot's tray tab for easy swapping
        if (slotId === 'warrant' && this.placed.grounds && this.placed.claim) {
          this.activeTrayTab = 'warrant';
          this.audio.playUiClick();
          this.renderTray();
        } else if (slotId === 'backing' && this.placed.warrant) {
          this.activeTrayTab = 'backing';
          this.audio.playUiClick();
          this.renderTray();
        } else if (slotId === 'qualifier' && this.placed.warrant) {
          this.activeTrayTab = 'qualifier';
          this.audio.playUiClick();
          this.renderTray();
        } else if (slotId === 'grounds' || slotId === 'claim') {
          this.activeTrayTab = 'beams';
          this.audio.playUiClick();
          this.renderTray();
        }
      });
    });

    // Global pointer move / up for smooth drag-and-drop
    window.addEventListener('pointermove', (ev) => this.onPointerMove(ev));
    window.addEventListener('pointerup', (ev) => this.onPointerUp(ev));
    window.addEventListener('pointercancel', () => this.cancelDrag());

    // Keyboard shortcuts
    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'm' || ev.key === 'M') {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteButton();
      } else if (ev.key === 'Escape') {
        this.selectedOption = null;
        this.cancelDrag();
        this.elHelpModal.classList.add('hidden');
        this.renderTray();
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        if (this.screen === 'title') {
          ev.preventDefault();
          this.audio.unlockAndStartBgm();
          this.audio.playUiClick();
          this.startFreshDocket();
        } else if (this.screen === 'playing' && !this.btnStressTest.disabled && this.elCodifiedModal.classList.contains('hidden')) {
          ev.preventDefault();
          this.runScrutinyTest();
        }
      }
    });
  }

  private startFreshDocket(): void {
    this.caseIndex = 0;
    this.codifiedIds = [];
    this.score = 0;
    this.totalIntegrity = 0;
    this.completedCasesCount = 0;
    void deleteState(SAVE_KEY);
    this.enterDeskAtCurrentCase();
  }

  private enterDeskAtCurrentCase(): void {
    this.screen = 'playing';
    this.elTitleOverlay.classList.add('hidden');
    this.elCodifiedModal.classList.add('hidden');
    this.elVictoryModal.classList.add('hidden');
    this.elGameUi.classList.remove('hidden');
    this.loadCase(this.caseIndex);
  }

  private loadCase(index: number): void {
    this.caseIndex = Math.max(0, Math.min(TOULMIN_CASES.length - 1, index));
    this.resetCurrentCase();
  }

  private resetCurrentCase(): void {
    this.phase = 'beams';
    this.activeTrayTab = 'beams';
    this.caseIntegrity = 100;
    this.fracturedSlot = null;
    this.selectedOption = null;
    this.testTimer = 0;
    this.placed = {
      grounds: null,
      claim: null,
      warrant: null,
      backing: null,
      qualifier: null,
    };
    this.renderer.clearFracture();
    this.hideFeedback();
    this.renderAll();
    requestAnimationFrame(() => this.syncCanvasAnchors());
  }

  private syncCanvasAnchors(): void {
    if (this.screen === 'playing') {
      this.renderer.syncAnchors(this.slotEls, this.elRebuttalBox);
    }
  }

  private updateMuteButton(): void {
    const muted = this.audio.isMuted();
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    this.btnMute.style.opacity = muted ? '0.55' : '1';
  }

  private showFeedback(title: string, text: string, isInfo = false): void {
    this.elFeedbackTitle.textContent = title;
    this.elFeedbackText.textContent = text;
    this.elFeedbackBanner.classList.toggle('info-mode', isInfo);
    this.elFeedbackBanner.classList.remove('hidden');
  }

  private hideFeedback(): void {
    this.elFeedbackBanner.classList.add('hidden');
  }

  private getTrayOptions(): ToulminOption[] {
    const c = this.currentCase;
    if (this.activeTrayTab === 'beams') {
      return deterministicShuffle(c.beamOptions, this.caseIndex * 7 + 1);
    }
    if (this.activeTrayTab === 'warrant') {
      return deterministicShuffle(c.warrantOptions, this.caseIndex * 11 + 2);
    }
    if (this.activeTrayTab === 'backing') {
      return deterministicShuffle(c.backingOptions, this.caseIndex * 13 + 3);
    }
    return deterministicShuffle(c.qualifierOptions, this.caseIndex * 17 + 4);
  }

  private attemptPlaceOption(option: ToulminOption, targetSlot: SlotId): void {
    // Reject placing into locked slots
    if (this.slotEls[targetSlot].classList.contains('locked')) {
      this.audio.playUiClick();
      this.showFeedback(
        'SLOT LOCKED',
        targetSlot === 'warrant'
          ? 'Anchor both the Grounds and Claim beams first to illuminate the Warrant keystone.'
          : 'Slot a Warrant keystone first before attaching Backing and Qualifier reinforcements.',
        true
      );
      return;
    }

    // Phase 1 beam validation: catch distractors or swapped Grounds/Claim immediately
    if (targetSlot === 'grounds' || targetSlot === 'claim') {
      if (!option.isCorrect) {
        this.caseIntegrity = Math.max(40, this.caseIntegrity - 10);
        this.audio.playGlassCrack();
        this.renderer.triggerFracture(targetSlot);
        this.showFeedback(
          'INVALID BEAM REJECTED',
          option.failureReason ?? 'This beam does not provide valid policy evidence or conclusion.'
        );
        this.selectedOption = null;
        this.renderHud();
        return;
      }
      if (option.slot !== targetSlot) {
        this.audio.playUiClick();
        this.showFeedback(
          'BEAM ROLE MISMATCH',
          option.slot === 'grounds'
            ? 'That beam is empirical evidence (GROUNDS), not the policy conclusion (CLAIM). Drop it on the left GROUNDS slot.'
            : 'That beam is the policy conclusion (CLAIM), not supporting data (GROUNDS). Drop it on the right CLAIM slot.',
          true
        );
        return;
      }
    } else if (option.slot !== targetSlot) {
      this.audio.playUiClick();
      this.showFeedback(
        'COMPONENT MISMATCH',
        `This component belongs in the ${option.slot.toUpperCase()} slot.`,
        true
      );
      return;
    }

    // Place valid component
    this.placed[targetSlot] = option;
    this.selectedOption = null;
    this.fracturedSlot = null;
    this.renderer.clearFracture();
    this.hideFeedback();

    if (targetSlot === 'warrant') {
      this.audio.playKeystoneLock();
      this.renderer.triggerSnapPulse('warrant', '#f5b942');
    } else {
      this.audio.playBeamSnap();
      this.renderer.triggerSnapPulse(
        targetSlot,
        targetSlot === 'backing' || targetSlot === 'qualifier' ? '#34e0a1' : '#38d9ff'
      );
    }

    // Auto-advance phase & tray smoothly
    if (this.phase === 'beams' && this.placed.grounds && this.placed.claim) {
      this.phase = 'warrant';
      this.activeTrayTab = 'warrant';
    } else if (this.phase === 'warrant' && this.placed.warrant) {
      this.phase = 'reinforce';
      this.activeTrayTab = 'backing';
    } else if (this.phase === 'reinforce' || this.phase === 'fractured') {
      this.phase = 'reinforce';
      if (targetSlot === 'backing' && !this.placed.qualifier) {
        this.activeTrayTab = 'qualifier';
      } else if (targetSlot === 'qualifier' && !this.placed.backing) {
        this.activeTrayTab = 'backing';
      }
    }

    this.renderAll();
  }

  private runScrutinyTest(): void {
    if (!this.isTrussComplete() || this.phase === 'testing' || this.phase === 'codified') return;
    this.audio.playUiClick();
    this.hideFeedback();
    this.fracturedSlot = null;
    this.renderer.clearFracture();
    this.phase = 'testing';
    this.testTimer = 0;
    this.elRebuttalBox.classList.add('firing');
    this.renderHud();
  }

  private evaluateScrutinyTest(): void {
    this.elRebuttalBox.classList.remove('firing');

    // Check Warrant -> Backing -> Qualifier in structural load order
    const checkOrder: SlotId[] = ['warrant', 'backing', 'qualifier'];
    for (const slotId of checkOrder) {
      const part = this.placed[slotId];
      if (!part || !part.isCorrect) {
        this.phase = 'fractured';
        this.fracturedSlot = slotId;
        this.caseIntegrity = Math.max(40, this.caseIntegrity - 15);
        this.activeTrayTab = slotId as 'warrant' | 'backing' | 'qualifier';
        this.audio.playGlassCrack();
        this.renderer.triggerFracture(slotId);
        this.showFeedback(
          `STRUCTURAL FRACTURE AT ${slotId.toUpperCase()} JOINT`,
          part?.failureReason ?? 'This structural element shattered under the adverse precedent stress load.'
        );
        this.renderAll();
        return;
      }
    }

    // Truss held! Codify precedent
    this.phase = 'codified';
    const casePoints = 150 + this.caseIntegrity;
    this.score += casePoints;
    this.totalIntegrity += this.caseIntegrity;
    this.completedCasesCount += 1;

    if (!this.codifiedIds.includes(this.currentCase.id)) {
      this.codifiedIds.push(this.currentCase.id);
    }

    this.audio.playCodifyStamp();
    this.renderer.triggerCodify();
    this.persistSave();
    this.renderAll();

    // Show Codified modal shortly after the golden seal pop
    window.setTimeout(() => {
      if (this.phase !== 'codified') return;
      this.openCodifiedModal(casePoints);
    }, 650);
  }

  private openCodifiedModal(casePoints: number): void {
    const std = this.currentCase.codifiedStandard;
    document.getElementById('codified-title')!.textContent = `${std.code}: ${std.title}`;
    document.getElementById('codified-summary')!.textContent = std.summary;
    document.getElementById('codified-score')!.textContent = `+${casePoints}`;
    document.getElementById('codified-count')!.textContent = `${this.codifiedIds.length} / ${TOULMIN_CASES.length}`;
    this.btnNextCase.textContent =
      this.caseIndex + 1 >= TOULMIN_CASES.length ? 'VIEW CODIFICATION LEDGER' : 'NEXT POLICY CASE';
    this.elCodifiedModal.classList.remove('hidden');
  }

  private advanceToNextCase(): void {
    this.elCodifiedModal.classList.add('hidden');
    if (this.caseIndex + 1 >= TOULMIN_CASES.length) {
      this.openVictoryModal();
      return;
    }
    this.caseIndex += 1;
    this.persistSave();
    this.loadCase(this.caseIndex);
  }

  private openVictoryModal(): void {
    this.screen = 'gameover';
    const ledger = document.getElementById('codified-ledger')!;
    ledger.innerHTML = TOULMIN_CASES.map(
      (c) =>
        `<div class="ledger-item"><span class="ledger-code">${c.codifiedStandard.code}</span><span><strong>${c.codifiedStandard.title}</strong> — ${c.codifiedStandard.summary}</span></div>`
    ).join('');
    document.getElementById('final-score')!.textContent = String(this.score);
    const avg =
      this.completedCasesCount > 0 ? Math.round(this.totalIntegrity / this.completedCasesCount) : 100;
    document.getElementById('final-integrity')!.textContent = `${avg}%`;
    this.elVictoryModal.classList.remove('hidden');
  }

  private isTrussComplete(): boolean {
    return Boolean(
      this.placed.grounds &&
        this.placed.claim &&
        this.placed.warrant &&
        this.placed.backing &&
        this.placed.qualifier
    );
  }

  private renderAll(): void {
    this.renderHud();
    this.renderSlots();
    this.renderTray();
    this.syncCanvasAnchors();
  }

  private renderHud(): void {
    const c = this.currentCase;
    this.elCaseCode.textContent = c.code;
    this.elCaseTitle.textContent = c.title;
    this.elCaseBrief.textContent = c.brief;
    this.elRebuttalText.textContent = c.rebuttal;
    this.elScoreVal.textContent = String(this.score);
    this.elIntegrityVal.textContent = `${this.caseIntegrity}%`;

    this.elCaseProgress.innerHTML = TOULMIN_CASES.map((item, idx) => {
      const done = this.codifiedIds.includes(item.id);
      const active = idx === this.caseIndex;
      const cls = active ? 'case-pip active' : done ? 'case-pip done' : 'case-pip';
      return `<span class="${cls}">0${idx + 1}</span>`;
    }).join('');

    if (this.phase === 'beams') {
      this.elPhaseGuide.textContent = 'STEP 1: DRAG GROUNDS & CLAIM BEAMS ONTO THE TRUSS';
    } else if (this.phase === 'warrant') {
      this.elPhaseGuide.textContent = 'STEP 2: SLOT THE ILLUMINATED WARRANT KEYSTONE';
    } else if (this.phase === 'reinforce') {
      this.elPhaseGuide.textContent = this.isTrussComplete()
        ? 'STEP 4: RUN SCRUTINY STRESS TEST AGAINST ADVERSE PRECEDENT'
        : 'STEP 3: ATTACH BACKING & PRECISE QUALIFIER CLAMP';
    } else if (this.phase === 'testing') {
      this.elPhaseGuide.textContent = 'APPLYING ADVERSE PRECEDENT STRESS LOAD...';
    } else if (this.phase === 'fractured') {
      this.elPhaseGuide.textContent = 'FRACTURE DETECTED: REPLACE THE WEAK JOINT & RE-TEST';
    } else {
      this.elPhaseGuide.textContent = 'TRUSS HELD — PRECEDENT CODIFIED';
    }

    this.btnStressTest.disabled = !this.isTrussComplete() || this.phase === 'testing' || this.phase === 'codified';
  }

  private renderSlots(): void {
    const warrantUnlocked = Boolean(this.placed.grounds && this.placed.claim);
    const reinforceUnlocked = Boolean(warrantUnlocked && this.placed.warrant);

    const placeholders: Record<SlotId, string> = {
      grounds: 'Drop Grounds (evidence) beam here',
      claim: 'Drop Claim (policy conclusion) beam here',
      warrant: warrantUnlocked ? 'Slot the hidden Warrant keystone here' : 'Place Grounds & Claim first',
      backing: reinforceUnlocked ? 'Attach statutory/empirical Backing here' : 'Slot Warrant keystone first',
      qualifier: reinforceUnlocked ? 'Clamp precise Qualifier scope here' : 'Slot Warrant keystone first',
    };

    const lockedMap: Record<SlotId, boolean> = {
      grounds: false,
      claim: false,
      warrant: !warrantUnlocked,
      backing: !reinforceUnlocked,
      qualifier: !reinforceUnlocked,
    };

    (Object.keys(this.slotEls) as SlotId[]).forEach((slotId) => {
      const el = this.slotEls[slotId];
      const part = this.placed[slotId];
      el.classList.toggle('locked', lockedMap[slotId]);
      el.classList.toggle('filled', Boolean(part));
      el.classList.toggle('fractured', this.fracturedSlot === slotId);
      el.classList.toggle('codified', this.phase === 'codified');
      this.slotBodies[slotId].textContent = part ? part.text : placeholders[slotId];
    });
  }

  private renderTray(): void {
    const labels: Record<typeof this.activeTrayTab, { label: string; hint: string }> = {
      beams: {
        label: 'BEAM TRAY — GROUNDS & CLAIM',
        hint: 'Drag (or tap) empirical data to GROUNDS and the conclusion to CLAIM',
      },
      warrant: {
        label: 'KEYSTONE TRAY — UNSTATED WARRANT',
        hint: 'Select the logical principle that bridges Grounds to Claim',
      },
      backing: {
        label: 'SUPPORT TRAY — STATUTORY BACKING',
        hint: 'Attach authoritative legal or empirical backing for your Warrant (tap slots to switch)',
      },
      qualifier: {
        label: 'CLAMP TRAY — PRECISION QUALIFIER',
        hint: 'Choose a scope limit that neutralizes the Adverse Precedent rebuttal',
      },
    };

    const info = labels[this.activeTrayTab];
    this.elTrayLabel.textContent = info.label;
    this.elTrayHint.textContent = info.hint;

    const options = this.getTrayOptions();
    this.elPartsTray.innerHTML = '';

    for (const opt of options) {
      const isPlaced = Object.values(this.placed).some((p) => p?.id === opt.id);
      const isSelected = this.selectedOption?.id === opt.id;
      const card = document.createElement('div');
      card.className = `part-card kind-${opt.slot}${isPlaced ? ' used' : ''}${isSelected ? ' selected' : ''}`;
      card.innerHTML = `
        <div class="part-meta">
          <span>${opt.tag}</span>
          <span>${isPlaced ? 'PLACED' : 'DRAG / TAP'}</span>
        </div>
        <div class="part-text">${opt.text}</div>
      `;

      card.addEventListener('pointerdown', (ev) => {
        if (isPlaced || this.phase === 'testing' || this.phase === 'codified') return;
        this.audio.unlockAndStartBgm();
        this.startDragOrTap(ev, opt);
      });

      this.elPartsTray.appendChild(card);
    }
  }

  private startDragOrTap(ev: PointerEvent, opt: ToulminOption): void {
    this.draggingOption = opt;
    this.dragStartX = ev.clientX;
    this.dragStartY = ev.clientY;
    this.isDraggingActive = false;
  }

  private onPointerMove(ev: PointerEvent): void {
    if (!this.draggingOption) return;

    const dist = Math.hypot(ev.clientX - this.dragStartX, ev.clientY - this.dragStartY);
    if (!this.isDraggingActive && dist > 8) {
      this.isDraggingActive = true;
      this.elDragGhost.innerHTML = `
        <div class="part-meta"><span>${this.draggingOption.tag}</span><span>DROP ON SLOT</span></div>
        <div class="part-text">${this.draggingOption.text}</div>
      `;
      this.elDragGhost.classList.remove('hidden');
    }

    if (this.isDraggingActive) {
      this.elDragGhost.style.left = `${ev.clientX}px`;
      this.elDragGhost.style.top = `${ev.clientY}px`;
      this.highlightHoveredSlot(ev.clientX, ev.clientY);
    }
  }

  private onPointerUp(ev: PointerEvent): void {
    if (!this.draggingOption) return;
    const opt = this.draggingOption;

    if (this.isDraggingActive) {
      const hovered = this.findSlotAtPoint(ev.clientX, ev.clientY);
      this.cancelDrag();
      if (hovered) {
        this.attemptPlaceOption(opt, hovered);
      }
      return;
    }

    // Treated as a crisp tap/click!
    this.draggingOption = null;
    this.audio.playUiClick();

    // For single-slot tabs (warrant, backing, qualifier), tapping immediately slots the piece for effortless UX!
    if (this.activeTrayTab === 'warrant' || this.activeTrayTab === 'backing' || this.activeTrayTab === 'qualifier') {
      this.attemptPlaceOption(opt, this.activeTrayTab);
      return;
    }

    // For Phase 1 beams, tapping selects the card so player can tap Grounds or Claim
    this.selectedOption = this.selectedOption?.id === opt.id ? null : opt;
    this.renderTray();
  }

  private cancelDrag(): void {
    this.draggingOption = null;
    this.isDraggingActive = false;
    this.elDragGhost.classList.add('hidden');
    (Object.keys(this.slotEls) as SlotId[]).forEach((k) => {
      this.slotEls[k].classList.remove('drop-hover');
    });
  }

  private findSlotAtPoint(x: number, y: number): SlotId | null {
    const keys: SlotId[] = ['grounds', 'claim', 'warrant', 'backing', 'qualifier'];
    for (const k of keys) {
      const r = this.slotEls[k].getBoundingClientRect();
      if (x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12 && y <= r.bottom + 12) {
        return k;
      }
    }
    return null;
  }

  private highlightHoveredSlot(x: number, y: number): void {
    const hovered = this.findSlotAtPoint(x, y);
    (Object.keys(this.slotEls) as SlotId[]).forEach((k) => {
      this.slotEls[k].classList.toggle('drop-hover', k === hovered && !this.slotEls[k].classList.contains('locked'));
    });
  }

  private stepSimulation(dt: number): void {
    if (this.paused) return;

    this.renderer.step(dt);

    if (this.phase === 'testing') {
      this.testTimer += dt;
      if (this.testTimer >= this.testDuration) {
        this.evaluateScrutinyTest();
      }
    }

    this.renderer.render({
      isTitle: this.screen === 'title',
      phase: this.phase,
      filledSlots: {
        grounds: Boolean(this.placed.grounds),
        claim: Boolean(this.placed.claim),
        warrant: Boolean(this.placed.warrant),
        backing: Boolean(this.placed.backing),
        qualifier: Boolean(this.placed.qualifier),
      },
      fracturedSlot: this.fracturedSlot,
      testProgress: Math.min(1, this.testTimer / this.testDuration),
    });
  }

  private loop(ts: number): void {
    const dt = Math.min((ts - this.lastFrameTime) / 1000, 0.1);
    this.lastFrameTime = ts;
    this.stepSimulation(dt);
    requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return {
          screen: self.screen,
          score: self.score,
          lives: Math.max(0, Math.round(self.caseIntegrity / 25)),
          player: {
            caseIndex: self.caseIndex,
            phase: self.phase,
            codifiedCount: self.codifiedIds.length,
            integrity: self.caseIntegrity,
          },
          slots: {
            grounds: self.placed.grounds?.id ?? null,
            claim: self.placed.claim?.id ?? null,
            warrant: self.placed.warrant?.id ?? null,
            backing: self.placed.backing?.id ?? null,
            qualifier: self.placed.qualifier?.id ?? null,
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startNewGame() {
        self.startFreshDocket();
      },
    };
  }
}

new ToulminTrussGame();
