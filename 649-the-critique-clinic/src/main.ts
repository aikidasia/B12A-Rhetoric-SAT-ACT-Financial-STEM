import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { ClinicAudio } from './audio';
import { BAND_LABELS, CRITERION_LABELS, DRAFT_CASES } from './cases';
import { DeskCanvas } from './deskCanvas';
import type {
  CaseResult,
  ClinicScreen,
  DraftCase,
  DraftPhase,
  GameStateSnapshot,
  ParagraphId,
  PersistedRecord,
  RubricCriterion,
  RubricScores,
} from './types';

const DEFAULT_RECORD: PersistedRecord = {
  schemaVersion: 1,
  bestScore: 0,
  sessionsCompleted: 0,
  bestAccuracy: 0,
};

const CRITERIA_ORDER: RubricCriterion[] = ['thesis', 'evidence', 'organization', 'style'];

function getEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing required DOM element #${id}`);
  return el as T;
}

class CritiqueClinicGame {
  private desk: DeskCanvas;
  private audio: ClinicAudio;

  private screen: ClinicScreen = 'title';
  private caseIndex = 0;
  private phase: DraftPhase = 'diagnose';
  private score = 0;
  private starsEarned = 0;
  private attemptsThisCase = 0;
  private selectedParagraph: ParagraphId | null = null;
  private selectedCriterion: RubricCriterion | null = null;
  private selectedOptionId: string | null = null;
  private rubric: RubricScores = { thesis: 2, evidence: 3, organization: 3, style: 3 };
  private upgradedCriterion: RubricCriterion | null = null;
  private results: CaseResult[] = [];
  private record: PersistedRecord = { ...DEFAULT_RECORD };

  private paused = false;
  private lastTime = 0;
  private rafId = 0;

  // Stamp drag state
  private draggingStamp = false;
  private stampArmed = false;
  private activePointerId: number | null = null;
  private pointerX = 640;
  private pointerY = 360;

  // DOM References
  private hudBar = getEl<HTMLElement>('hud-bar');
  private hudCaseCounter = getEl<HTMLElement>('hud-case-counter');
  private hudScore = getEl<HTMLElement>('hud-score');
  private hudStars = getEl<HTMLElement>('hud-stars');
  private btnMute = getEl<HTMLButtonElement>('btn-mute');
  private muteIcon = getEl<HTMLElement>('mute-icon');

  private titleScreen = getEl<HTMLElement>('title-screen');
  private btnStart = getEl<HTMLButtonElement>('btn-start');
  private titleBestRecord = getEl<HTMLElement>('title-best-record');

  private workspace = getEl<HTMLElement>('workspace');
  private essayPaper = getEl<HTMLElement>('essay-paper');
  private draftStudent = getEl<HTMLElement>('draft-student');
  private draftGrade = getEl<HTMLElement>('draft-grade');
  private draftGenre = getEl<HTMLElement>('draft-genre');
  private draftTitle = getEl<HTMLElement>('draft-title');
  private stepInstruction = getEl<HTMLElement>('step-instruction');
  private paperBody = getEl<HTMLElement>('paper-body');
  private stampDropZone = getEl<HTMLElement>('stamp-drop-zone');
  private inkSeal = getEl<HTMLElement>('ink-seal');
  private goldStarBadge = getEl<HTMLImageElement>('gold-star-badge');

  private rubricOverall = getEl<HTMLElement>('rubric-overall');
  private rubricList = getEl<HTMLElement>('rubric-list');

  private diagTitle = getEl<HTMLElement>('diag-title');
  private diagSelectedPara = getEl<HTMLElement>('diag-selected-para');
  private diagEmptyState = getEl<HTMLElement>('diag-empty-state');
  private diagForm = getEl<HTMLElement>('diag-form');
  private criterionPills = getEl<HTMLElement>('criterion-pills');
  private feedbackOptions = getEl<HTMLElement>('feedback-options');
  private btnPinSuggestion = getEl<HTMLButtonElement>('btn-pin-suggestion');

  private stampTray = getEl<HTMLElement>('stamp-tray');
  private stampPromptText = getEl<HTMLElement>('stamp-prompt-text');
  private draggableStamp = getEl<HTMLElement>('draggable-stamp');
  private stampDragGhost = getEl<HTMLElement>('stamp-drag-ghost');

  private nextDraftTray = getEl<HTMLElement>('next-draft-tray');
  private stampedNote = getEl<HTMLElement>('stamped-note');
  private btnNextDraft = getEl<HTMLButtonElement>('btn-next-draft');

  private mentorCard = getEl<HTMLElement>('mentor-card');
  private mentorMessage = getEl<HTMLElement>('mentor-message');
  private btnDismissMentor = getEl<HTMLButtonElement>('btn-dismiss-mentor');

  private summaryScreen = getEl<HTMLElement>('summary-screen');
  private statDrafts = getEl<HTMLElement>('stat-drafts');
  private statAccuracy = getEl<HTMLElement>('stat-accuracy');
  private statScore = getEl<HTMLElement>('stat-score');
  private summaryCasesList = getEl<HTMLElement>('summary-cases-list');
  private btnRestart = getEl<HTMLButtonElement>('btn-restart');

  constructor() {
    const canvas = getEl<HTMLCanvasElement>('desk-canvas');
    this.desk = new DeskCanvas(canvas);
    this.audio = new ClinicAudio();

    this.bindEvents();
    this.syncMuteIcon();
    this.hydrateRecord();
    this.registerWindowHandle();
    this.startLoop();
  }

  private async hydrateRecord(): Promise<void> {
    try {
      const saved = await loadState<PersistedRecord>('clinic_record_v1', DEFAULT_RECORD);
      if (saved && typeof saved === 'object') {
        this.record = {
          schemaVersion: 1,
          bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0,
          sessionsCompleted: Number.isFinite(saved.sessionsCompleted) ? saved.sessionsCompleted : 0,
          bestAccuracy: Number.isFinite(saved.bestAccuracy) ? saved.bestAccuracy : 0,
        };
      }
      this.renderBestRecord();
    } catch {
      // Ignore storage errors
    }
  }

  private renderBestRecord(): void {
    if (this.record.sessionsCompleted > 0) {
      this.titleBestRecord.textContent = `Best Shift: ${this.record.bestScore} pts · ${this.record.bestAccuracy}% first-try precision`;
      this.titleBestRecord.classList.remove('hidden');
    } else {
      this.titleBestRecord.classList.add('hidden');
    }
  }

  private getCurrentCase(): DraftCase {
    return DRAFT_CASES[Math.min(this.caseIndex, DRAFT_CASES.length - 1)];
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.desk.resize());

    // First-gesture audio unlock
    const unlockOnce = () => {
      this.audio.unlockAndStartBgm();
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });

    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('paper_rustle', 0.8);
      this.startClinic();
    });

    this.btnRestart.addEventListener('click', () => {
      this.audio.playSfx('paper_rustle', 0.8);
      this.startClinic();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.syncMuteIcon();
      this.audio.playSfx('ui_click', 0.6);
    });

    this.btnDismissMentor.addEventListener('click', () => {
      this.hideMentor();
      this.audio.playSfx('ui_click', 0.5);
    });

    // Criterion pills
    this.criterionPills.addEventListener('click', (e) => {
      const target = (e.target as HTMLElement).closest<HTMLButtonElement>('.criterion-pill');
      if (!target || this.phase !== 'diagnose') return;
      const criterion = target.dataset.criterion as RubricCriterion | undefined;
      if (criterion) {
        this.audio.playSfx('ui_click', 0.65);
        this.selectCriterion(criterion);
      }
    });

    // Submit diagnosis
    this.btnPinSuggestion.addEventListener('click', () => {
      this.submitDiagnosis();
    });

    // Next draft
    this.btnNextDraft.addEventListener('click', () => {
      this.nextDraft();
    });

    // Stamp drag-and-drop & tap-to-stamp support
    this.draggableStamp.addEventListener('pointerdown', (e) => {
      if (this.phase !== 'stamp') return;
      e.preventDefault();
      this.audio.playSfx('ui_click', 0.7);
      this.draggingStamp = true;
      this.activePointerId = e.pointerId;
      this.pointerX = e.clientX;
      this.pointerY = e.clientY;
      this.stampDragGhost.classList.remove('hidden');
      this.updateDragGhostPosition(e.clientX, e.clientY);
      this.draggableStamp.style.opacity = '0.3';
    });

    this.draggableStamp.addEventListener('keydown', (e) => {
      if (this.phase === 'stamp' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.applyStamp();
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.draggingStamp || e.pointerId !== this.activePointerId) return;
      this.pointerX = e.clientX;
      this.pointerY = e.clientY;
      this.updateDragGhostPosition(e.clientX, e.clientY);
      const overPaper = this.isPointOverPaper(e.clientX, e.clientY);
      this.essayPaper.classList.toggle('drop-hover', overPaper);
    });

    const endDrag = (e: PointerEvent) => {
      if (!this.draggingStamp || e.pointerId !== this.activePointerId) return;
      this.draggingStamp = false;
      this.activePointerId = null;
      this.stampDragGhost.classList.add('hidden');
      this.draggableStamp.style.opacity = '1';
      this.essayPaper.classList.remove('drop-hover');

      if (this.isPointOverPaper(e.clientX, e.clientY)) {
        this.applyStamp(e.clientX, e.clientY);
      } else {
        // Arm stamp on tap so players can also tap the paper/drop zone cleanly
        this.stampArmed = true;
        this.draggableStamp.classList.add('armed');
        this.stampPromptText.textContent = 'Stamp inked! Drag onto the paper or tap the dashed zone to approve.';
      }
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // Direct tap on stamp drop zone also stamps cleanly
    this.stampDropZone.addEventListener('click', (e) => {
      if (this.phase !== 'stamp') return;
      this.applyStamp(e.clientX, e.clientY);
    });

    // Keyboard shortcut: Enter on title screen starts clinic
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.startClinic();
      }
    });
  }

  private updateDragGhostPosition(x: number, y: number): void {
    this.stampDragGhost.style.left = `${x}px`;
    this.stampDragGhost.style.top = `${y}px`;
  }

  private isPointOverPaper(x: number, y: number): boolean {
    const rect = this.essayPaper.getBoundingClientRect();
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  }

  private syncMuteIcon(): void {
    const muted = this.audio.isMuted();
    this.muteIcon.innerHTML = muted
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
    this.btnMute.setAttribute('aria-pressed', String(muted));
  }

  public startClinic(): void {
    this.screen = 'playing';
    this.caseIndex = 0;
    this.score = 0;
    this.starsEarned = 0;
    this.results = [];

    this.titleScreen.classList.add('hidden');
    this.summaryScreen.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.workspace.classList.remove('hidden');

    this.loadCase(0);
  }

  private loadCase(index: number): void {
    this.caseIndex = index;
    const draft = this.getCurrentCase();
    this.phase = 'diagnose';
    this.attemptsThisCase = 0;
    this.selectedParagraph = null;
    this.selectedCriterion = null;
    this.selectedOptionId = null;
    this.upgradedCriterion = null;
    this.stampArmed = false;
    this.rubric = { ...draft.initialRubric };

    this.hideMentor();
    this.inkSeal.classList.add('hidden');
    this.goldStarBadge.classList.add('hidden');
    this.stampDropZone.classList.add('hidden');
    this.draggableStamp.classList.remove('armed');

    // Update paper header
    this.draftStudent.textContent = draft.studentName;
    this.draftGrade.textContent = draft.grade;
    this.draftGenre.textContent = draft.genre;
    this.draftTitle.textContent = draft.title;
    this.stepInstruction.textContent = 'Step 1: Click the paragraph with the highest-impact structural flaw.';

    this.renderHud();
    this.renderParagraphs();
    this.renderRubric();
    this.renderDiagnosticPanel();
  }

  private renderHud(): void {
    this.hudCaseCounter.textContent = `Draft ${this.caseIndex + 1} / ${DRAFT_CASES.length}`;
    this.hudScore.textContent = `Score: ${this.score}`;
    this.hudStars.textContent = `★ ${this.starsEarned} / ${DRAFT_CASES.length}`;
  }

  private renderParagraphs(): void {
    const draft = this.getCurrentCase();
    this.paperBody.innerHTML = '';

    for (const para of draft.paragraphs) {
      const isSelected = this.selectedParagraph === para.id;
      const isPinned = this.phase !== 'diagnose' && para.id === draft.flawParagraphId;

      const card = document.createElement('div');
      card.className = 'essay-paragraph';
      if (isSelected && this.phase === 'diagnose') card.classList.add('selected');
      if (isPinned) card.classList.add('pinned');
      card.dataset.paraId = para.id;
      card.setAttribute('role', 'button');
      card.tabIndex = this.phase === 'diagnose' ? 0 : -1;

      const tag = document.createElement('span');
      tag.className = 'para-tag';
      tag.textContent = para.label;

      const content = document.createElement('div');
      content.className = 'para-content';

      const p = document.createElement('p');
      p.className = 'para-text';
      if (isPinned && para.flawSegment && para.text.includes(para.flawSegment)) {
        const parts = para.text.split(para.flawSegment);
        p.append(
          document.createTextNode(parts[0]),
          (() => {
            const mark = document.createElement('span');
            mark.className = 'flaw-highlight';
            mark.textContent = para.flawSegment!;
            return mark;
          })(),
          document.createTextNode(parts[1] ?? ''),
        );
      } else {
        p.textContent = para.text;
      }
      content.appendChild(p);

      // Attach inline comment pin badge once diagnosed
      if (isPinned) {
        const pinNote = document.createElement('div');
        pinNote.className = 'inline-pin-note';

        const pinIcon = document.createElement('img');
        pinIcon.className = 'inline-pin-icon';
        pinIcon.src = 'assets/sprites/comment_pin.png';
        pinIcon.alt = 'Comment pin';

        const pinText = document.createElement('div');
        pinText.className = 'inline-pin-text';
        const labelSpan = document.createElement('span');
        labelSpan.className = 'inline-pin-label';
        labelSpan.textContent = `✓ ${draft.pinLabel}:`;
        pinText.append(labelSpan, document.createTextNode(draft.revisedPreview));

        pinNote.append(pinIcon, pinText);
        content.appendChild(pinNote);
      }

      card.append(tag, content);

      if (this.phase === 'diagnose') {
        card.addEventListener('click', () => {
          this.audio.playSfx('ui_click', 0.65);
          this.selectParagraph(para.id);
        });
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.audio.playSfx('ui_click', 0.65);
            this.selectParagraph(para.id);
          }
        });
      }

      this.paperBody.appendChild(card);
    }
  }

  private renderRubric(): void {
    this.rubricList.innerHTML = '';
    let total = 0;

    for (const crit of CRITERIA_ORDER) {
      const band = this.rubric[crit];
      total += band;
      const isUpgraded = this.upgradedCriterion === crit;

      const row = document.createElement('div');
      row.className = 'rubric-row';

      const top = document.createElement('div');
      top.className = 'rubric-row-top';

      const name = document.createElement('span');
      name.className = 'rubric-name';
      name.textContent = CRITERION_LABELS[crit];

      const bandText = document.createElement('span');
      bandText.className = 'rubric-band-text';
      bandText.textContent = `Band ${band} · ${BAND_LABELS[band]}`;

      if (isUpgraded) {
        const badge = document.createElement('span');
        badge.className = 'band-jump-badge';
        badge.textContent = '+1 BAND';
        bandText.appendChild(badge);
      }

      top.append(name, bandText);

      const track = document.createElement('div');
      track.className = 'rubric-track';

      const fill = document.createElement('div');
      fill.className = 'rubric-fill';
      if (isUpgraded) fill.classList.add('upgraded');
      fill.style.width = `${(band / 4) * 100}%`;

      track.appendChild(fill);
      row.append(top, track);
      this.rubricList.appendChild(row);
    }

    const avg = (total / 4).toFixed(2);
    this.rubricOverall.textContent = `Band Avg: ${avg}`;
  }

  private renderDiagnosticPanel(): void {
    const draft = this.getCurrentCase();

    this.diagEmptyState.classList.add('hidden');
    this.diagForm.classList.add('hidden');
    this.stampTray.classList.add('hidden');
    this.nextDraftTray.classList.add('hidden');

    if (this.phase === 'diagnose') {
      this.diagTitle.textContent = 'Precision Diagnosis';
      if (!this.selectedParagraph) {
        this.diagSelectedPara.textContent = 'Select a ¶';
        this.diagEmptyState.classList.remove('hidden');
      } else {
        const paraLabel = draft.paragraphs.find((p) => p.id === this.selectedParagraph)?.label ?? '';
        this.diagSelectedPara.textContent = `Inspecting ${paraLabel}`;
        this.diagForm.classList.remove('hidden');
        this.stepInstruction.textContent = `Step 2: Choose the matching rubric criterion & actionable revision for ${paraLabel}.`;

        // Update criterion pills active state
        const pills = this.criterionPills.querySelectorAll<HTMLButtonElement>('.criterion-pill');
        pills.forEach((pill) => {
          pill.classList.toggle('active', pill.dataset.criterion === this.selectedCriterion);
        });

        // Render feedback options
        this.feedbackOptions.innerHTML = '';
        for (const opt of draft.options) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'feedback-option';
          if (this.selectedOptionId === opt.id) btn.classList.add('active');
          btn.textContent = opt.text;
          btn.addEventListener('click', () => {
            this.audio.playSfx('ui_click', 0.65);
            this.selectOption(opt.id);
          });
          this.feedbackOptions.appendChild(btn);
        }

        this.btnPinSuggestion.disabled = !(this.selectedCriterion && this.selectedOptionId);
      }
    } else if (this.phase === 'stamp') {
      this.diagTitle.textContent = 'Final Approval';
      this.diagSelectedPara.textContent = 'Pin Attached';
      this.stampTray.classList.remove('hidden');
      const isTouch = window.matchMedia('(pointer: coarse)').matches;
      this.stampPromptText.textContent = isTouch
        ? 'Drag the ink stamp onto the paper (or tap the dashed zone) to approve.'
        : 'Drag the wooden ink stamp onto the student’s paper to approve this revision.';
      this.stepInstruction.textContent = 'Step 3: Drag the ink stamp onto the essay paper to approve & award a gold star!';
      this.stampDropZone.classList.remove('hidden');
    } else if (this.phase === 'stamped') {
      this.diagTitle.textContent = 'Review Complete';
      this.diagSelectedPara.textContent = '★ Approved';
      this.nextDraftTray.classList.remove('hidden');
      this.stampedNote.textContent = draft.stampedSummary;
      this.btnNextDraft.textContent =
        this.caseIndex < DRAFT_CASES.length - 1 ? 'Next Student Draft →' : 'View Clinic Summary →';
      this.stepInstruction.textContent = 'Draft upgraded & stamped! Advance when ready.';
      this.stampDropZone.classList.add('hidden');
    }
  }

  public selectParagraph(id: ParagraphId): void {
    if (this.screen !== 'playing' || this.phase !== 'diagnose') return;
    this.selectedParagraph = id;
    this.hideMentor();
    this.renderParagraphs();
    this.renderDiagnosticPanel();
  }

  public selectCriterion(criterion: RubricCriterion): void {
    if (this.screen !== 'playing' || this.phase !== 'diagnose') return;
    this.selectedCriterion = criterion;
    this.hideMentor();
    this.renderDiagnosticPanel();
  }

  public selectOption(optionId: string): void {
    if (this.screen !== 'playing' || this.phase !== 'diagnose') return;
    this.selectedOptionId = optionId;
    this.hideMentor();
    this.renderDiagnosticPanel();
  }

  public submitDiagnosis(): boolean {
    if (this.screen !== 'playing' || this.phase !== 'diagnose') return false;
    if (!this.selectedParagraph || !this.selectedCriterion || !this.selectedOptionId) return false;

    const draft = this.getCurrentCase();
    this.attemptsThisCase += 1;

    // 1. Check paragraph
    if (this.selectedParagraph !== draft.flawParagraphId) {
      this.audio.playSfx('mentor_nudge', 0.8);
      this.showMentor(draft.hints.wrongParagraph[this.selectedParagraph]);
      return false;
    }

    // 2. Check rubric criterion
    if (this.selectedCriterion !== draft.flawCriterion) {
      this.audio.playSfx('mentor_nudge', 0.8);
      this.showMentor(draft.hints.wrongCriterion);
      return false;
    }

    // 3. Check actionable feedback choice
    if (this.selectedOptionId !== draft.correctOptionId) {
      const chosen = draft.options.find((o) => o.id === this.selectedOptionId);
      this.audio.playSfx('mentor_nudge', 0.8);
      this.showMentor(
        chosen?.mentorNudge ??
          'Look for the most concrete, rubric-aligned revision suggestion rather than vague praise or a minor surface edit.',
      );
      return false;
    }

    // Success! Pin comment & jump rubric band
    this.hideMentor();
    this.phase = 'stamp';
    this.upgradedCriterion = draft.flawCriterion;
    this.rubric[draft.flawCriterion] = Math.min(4, this.rubric[draft.flawCriterion] + 1);

    const casePoints = this.attemptsThisCase === 1 ? 250 : Math.max(120, 250 - (this.attemptsThisCase - 1) * 45);
    this.score += casePoints;

    this.results.push({
      caseId: draft.id,
      title: draft.title,
      criterion: draft.flawCriterion,
      pinLabel: draft.pinLabel,
      attempts: this.attemptsThisCase,
      firstTry: this.attemptsThisCase === 1,
    });

    this.audio.playSfx('pin_click', 0.9);
    setTimeout(() => this.audio.playSfx('rubric_chime', 0.8), 130);
    navigator.vibrate?.(15);

    this.renderHud();
    this.renderParagraphs();
    this.renderRubric();
    this.renderDiagnosticPanel();
    return true;
  }

  public applyStamp(clientX?: number, clientY?: number): boolean {
    if (this.screen !== 'playing' || this.phase !== 'stamp') return false;

    this.phase = 'stamped';
    this.stampArmed = false;
    this.starsEarned += 1;
    this.score += 50;

    this.inkSeal.classList.remove('hidden');
    this.goldStarBadge.classList.remove('hidden');

    // Paper micro-shake
    this.essayPaper.classList.remove('paper-shake');
    void this.essayPaper.offsetWidth;
    this.essayPaper.classList.add('paper-shake');

    // Canvas ink ripple + gold star burst
    const paperRect = this.essayPaper.getBoundingClientRect();
    const fxX = clientX ?? paperRect.right - 90;
    const fxY = clientY ?? paperRect.bottom - 55;
    this.desk.triggerStampEffect(fxX, fxY);
    this.desk.triggerGoldStarBurst(paperRect.right - 44, paperRect.top + 42);

    this.audio.playSfx('stamp_thud', 0.95);
    setTimeout(() => this.audio.playSfx('star_sparkle', 0.85), 160);
    navigator.vibrate?.([18, 30, 12]);

    this.renderHud();
    this.renderDiagnosticPanel();
    return true;
  }

  public nextDraft(): void {
    if (this.screen !== 'playing' || this.phase !== 'stamped') return;
    this.audio.playSfx('paper_rustle', 0.85);

    if (this.caseIndex < DRAFT_CASES.length - 1) {
      this.loadCase(this.caseIndex + 1);
    } else {
      this.finishSession();
    }
  }

  private finishSession(): void {
    this.screen = 'gameover';
    this.workspace.classList.add('hidden');
    this.hideMentor();
    this.summaryScreen.classList.remove('hidden');

    const firstTryCount = this.results.filter((r) => r.firstTry).length;
    const accuracy = Math.round((firstTryCount / Math.max(1, DRAFT_CASES.length)) * 100);

    this.statDrafts.textContent = `${this.starsEarned} / ${DRAFT_CASES.length}`;
    this.statAccuracy.textContent = `${accuracy}%`;
    this.statScore.textContent = String(this.score);

    this.summaryCasesList.innerHTML = '';
    for (const res of this.results) {
      const row = document.createElement('div');
      row.className = 'summary-case-row';

      const meta = document.createElement('div');
      meta.className = 'summary-case-meta';

      const t = document.createElement('span');
      t.className = 'summary-case-title';
      t.textContent = res.title;

      const f = document.createElement('span');
      f.className = 'summary-case-fix';
      f.textContent = `${CRITERION_LABELS[res.criterion]} +1 Band · ${res.pinLabel}`;

      meta.append(t, f);

      const badge = document.createElement('span');
      badge.className = 'hud-pill';
      badge.style.background = '#fdf2d6';
      badge.style.color = '#7a4e0b';
      badge.textContent = res.firstTry ? '★ First Try' : `★ ${res.attempts} Tries`;

      row.append(meta, badge);
      this.summaryCasesList.appendChild(row);
    }

    // Persist lifetime record
    this.record = {
      schemaVersion: 1,
      bestScore: Math.max(this.record.bestScore, this.score),
      sessionsCompleted: this.record.sessionsCompleted + 1,
      bestAccuracy: Math.max(this.record.bestAccuracy, accuracy),
    };
    this.renderBestRecord();
    void saveState('clinic_record_v1', this.record);

    this.desk.triggerGoldStarBurst(window.innerWidth * 0.5, window.innerHeight * 0.32);
    this.audio.playSfx('star_sparkle', 0.9);
  }

  private showMentor(message: string): void {
    this.mentorMessage.textContent = message;
    this.mentorCard.classList.remove('hidden');
  }

  private hideMentor(): void {
    this.mentorCard.classList.add('hidden');
  }

  private startLoop(): void {
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
      this.lastTime = now;
      if (!this.paused) {
        this.desk.step(dt);
      }
      this.desk.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.desk.step(dt);
    }
    this.desk.render();
  }

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      caseIndex: this.caseIndex,
      totalCases: DRAFT_CASES.length,
      phase: this.phase,
      starsEarned: this.starsEarned,
      selectedParagraph: this.selectedParagraph,
      selectedCriterion: this.selectedCriterion,
      selectedOptionId: this.selectedOptionId,
      rubric: { ...this.rubric },
      player: {
        x: Math.round(this.pointerX),
        y: Math.round(this.pointerY),
        stampArmed: this.stampArmed,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getStateSnapshot();
      },
      sim(seconds: number) {
        self.sim(seconds);
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startClinic() {
        self.startClinic();
      },
      selectParagraph(id: ParagraphId) {
        self.selectParagraph(id);
      },
      selectCriterion(criterion: RubricCriterion) {
        self.selectCriterion(criterion);
      },
      selectOption(optionId: string) {
        self.selectOption(optionId);
      },
      submitDiagnosis() {
        return self.submitDiagnosis();
      },
      applyStamp() {
        return self.applyStamp();
      },
      nextDraft() {
        self.nextDraft();
      },
    };
  }
}

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed if fonts API is unavailable
  }
  new CritiqueClinicGame();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => void boot());
} else {
  void boot();
}
