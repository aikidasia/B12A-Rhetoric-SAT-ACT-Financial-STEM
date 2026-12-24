import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { LabAudio } from './audio';
import { EXCERPTS, LENS_ORDER, LENSES } from './data/excerpts';
import { LabCanvas } from './labCanvas';
import type {
  BreakdownReport,
  EvidenceBreakdownItem,
  GameScreen,
  LensId,
  SavedProgress,
} from './types';

const DEFAULT_SAVE: SavedProgress = {
  schemaVersion: 1,
  bestScore: 0,
  totalScore: 0,
  completedAnalyses: {},
  lastExcerptIndex: 0,
};

class LiteraryLensLab {
  private readonly canvas: LabCanvas;
  private readonly audio: LabAudio;

  private screen: GameScreen = 'title';
  private paused = false;
  private rafId = 0;
  private lastTimestamp = 0;
  private lastGamepadPoll = 0;
  private prevGamepadButtons: boolean[] = [];

  private excerptIndex = 0;
  private activeLens: LensId = 'historical';
  private matchedLineIds = new Set<string>();
  private mismatchAttempts = 0;
  private selectedThesisId: string | null = null;
  private activeStep: 'inspect' | 'thesis' = 'inspect';
  private showingBreakdown = false;

  private sessionScore = 0;
  private progress: SavedProgress = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: (() => void) | null = null;

  // Cached DOM references
  private readonly titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private readonly startBtn = document.getElementById('start-btn') as HTMLButtonElement;
  private readonly titleProgressNote = document.getElementById('title-progress-note') as HTMLElement;
  private readonly gameShell = document.getElementById('game-shell') as HTMLElement;
  private readonly excerptTabsEl = document.getElementById('excerpt-tabs') as HTMLElement;
  private readonly hudScoreEl = document.getElementById('hud-score') as HTMLElement;
  private readonly hudStudiesEl = document.getElementById('hud-studies') as HTMLElement;
  private readonly muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;

  private readonly tabInspectBtn = document.getElementById('tab-inspect') as HTMLButtonElement;
  private readonly tabThesisBtn = document.getElementById('tab-thesis') as HTMLButtonElement;
  private readonly gotoThesisBtn = document.getElementById('goto-thesis-btn') as HTMLButtonElement;
  private readonly specimenSlideEl = document.getElementById('specimen-slide') as HTMLElement;
  private readonly thesisPanelEl = document.getElementById('thesis-panel') as HTMLElement;
  private readonly collectedTrayEl = document.getElementById('collected-evidence-tray') as HTMLElement;

  private readonly turretAnchorEl = document.getElementById('turret-stage-anchor') as HTMLElement;
  private readonly stageActiveCodeEl = document.getElementById('stage-active-code') as HTMLElement;
  private readonly stageHintEl = document.getElementById('stage-hint') as HTMLElement;
  private readonly lensSelectorRowEl = document.getElementById('lens-selector-row') as HTMLElement;
  private readonly lensPromptTitleEl = document.getElementById('lens-prompt-title') as HTMLElement;
  private readonly lensPromptTextEl = document.getElementById('lens-prompt-text') as HTMLElement;
  private readonly lensMarkersEl = document.getElementById('lens-markers') as HTMLElement;

  private readonly specimenTitleEl = document.getElementById('specimen-title') as HTMLElement;
  private readonly specimenMetaEl = document.getElementById('specimen-meta') as HTMLElement;
  private readonly specimenBriefEl = document.getElementById('specimen-brief') as HTMLElement;
  private readonly evidenceMeterEl = document.getElementById('evidence-meter') as HTMLElement;
  private readonly excerptLinesEl = document.getElementById('excerpt-lines') as HTMLElement;
  private readonly opticFeedbackEl = document.getElementById('optic-feedback') as HTMLElement;

  private readonly thesisOptionsEl = document.getElementById('thesis-options') as HTMLElement;
  private readonly thesisReadyHintEl = document.getElementById('thesis-ready-hint') as HTMLElement;
  private readonly lockThesisBtn = document.getElementById('lock-thesis-btn') as HTMLButtonElement;

  private readonly breakdownModalEl = document.getElementById('breakdown-modal') as HTMLElement;
  private readonly bdGradeEl = document.getElementById('bd-grade') as HTMLElement;
  private readonly bdEyebrowEl = document.getElementById('bd-eyebrow') as HTMLElement;
  private readonly bdTitleEl = document.getElementById('bd-title') as HTMLElement;
  private readonly bdMetricsEl = document.getElementById('bd-metrics') as HTMLElement;
  private readonly bdVerdictEl = document.getElementById('bd-verdict') as HTMLElement;
  private readonly bdEvidenceListEl = document.getElementById('bd-evidence-list') as HTMLElement;
  private readonly bdTakeawayEl = document.getElementById('bd-takeaway') as HTMLElement;
  private readonly bdTryLensBtn = document.getElementById('bd-try-lens-btn') as HTMLButtonElement;
  private readonly bdNextBtn = document.getElementById('bd-next-btn') as HTMLButtonElement;

  constructor() {
    const canvasEl = document.getElementById('lab-canvas') as HTMLCanvasElement;
    this.canvas = new LabCanvas(canvasEl);
    this.audio = new LabAudio();

    this.canvas.setOnLensClick((lens) => {
      this.audio.unlockAndStartAmbience();
      this.setActiveLens(lens);
    });

    this.bindEvents(canvasEl);
    this.updatePointerHint();
    this.registerWindowHandle();
    void this.hydrateProgress();

    this.lastTimestamp = performance.now();
    this.loop(this.lastTimestamp);
  }

  private async hydrateProgress(): Promise<void> {
    const raw = await loadState<Partial<SavedProgress>>('literary_lens_lab_save', DEFAULT_SAVE);
    const completed =
      raw && typeof raw.completedAnalyses === 'object' && raw.completedAnalyses !== null
        ? raw.completedAnalyses
        : {};
    this.progress = {
      schemaVersion: 1,
      bestScore: Number.isFinite(raw?.bestScore) ? Number(raw.bestScore) : 0,
      totalScore: Number.isFinite(raw?.totalScore) ? Number(raw.totalScore) : 0,
      completedAnalyses: { ...completed },
      lastExcerptIndex:
        Number.isFinite(raw?.lastExcerptIndex) &&
        Number(raw.lastExcerptIndex) >= 0 &&
        Number(raw.lastExcerptIndex) < EXCERPTS.length
          ? Number(raw.lastExcerptIndex)
          : 0,
    };

    this.sessionScore = this.progress.totalScore;
    const completedCount = Object.keys(this.progress.completedAnalyses).length;
    if (completedCount > 0) {
      this.titleProgressNote.textContent = `${completedCount}/12 Lens Studies Completed · Total Score ${this.progress.totalScore}`;
    }

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        literary_lens_lab_save: {
          ...this.progress,
          totalScore: this.sessionScore,
          bestScore: Math.max(this.progress.bestScore, this.sessionScore),
          lastExcerptIndex: this.excerptIndex,
        },
      }),
      { intervalMs: 12000 }
    );
  }

  private bindEvents(canvasEl: HTMLCanvasElement): void {
    this.startBtn.addEventListener('click', () => this.startLab());

    this.titleOverlay.addEventListener('pointerdown', (e) => {
      if (e.target === this.titleOverlay) {
        this.startLab();
      }
    });

    canvasEl.addEventListener('pointerdown', (e) => {
      this.canvas.handlePointerDown(e.clientX, e.clientY);
    });

    this.muteBtn.addEventListener('click', () => {
      this.audio.toggleMute();
      this.syncMuteButton();
    });

    this.tabInspectBtn.addEventListener('click', () => {
      this.audio.playUiTick();
      this.setStep('inspect');
    });

    this.tabThesisBtn.addEventListener('click', () => {
      this.audio.playUiTick();
      this.setStep('thesis');
    });

    this.gotoThesisBtn.addEventListener('click', () => {
      this.audio.playUiTick();
      this.setStep('thesis');
    });

    this.lockThesisBtn.addEventListener('click', () => this.lockInThesis());

    this.bdTryLensBtn.addEventListener('click', () => {
      this.audio.playUiTick();
      this.closeBreakdown();
      const idx = LENS_ORDER.indexOf(this.activeLens);
      const nextLens = LENS_ORDER[(idx + 1) % LENS_ORDER.length];
      this.setActiveLens(nextLens);
    });

    this.bdNextBtn.addEventListener('click', () => {
      this.audio.playUiTick();
      this.closeBreakdown();
      const nextIdx = (this.excerptIndex + 1) % EXCERPTS.length;
      this.loadExcerpt(nextIdx);
    });

    window.addEventListener('resize', () => {
      this.canvas.resize();
      this.syncTurretGeometry();
    });

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startLab();
        return;
      }
      if (this.screen !== 'playing') return;

      if (e.key === 'm' || e.key === 'M') {
        this.audio.toggleMute();
        this.syncMuteButton();
        return;
      }
      if (this.showingBreakdown) {
        if (e.key === 'Escape') this.closeBreakdown();
        return;
      }
      if (e.key === '1') this.setActiveLens('historical');
      else if (e.key === '2') this.setActiveLens('psychological');
      else if (e.key === '3') this.setActiveLens('socioeconomic');
      else if (e.key === 'ArrowRight') {
        const idx = LENS_ORDER.indexOf(this.activeLens);
        this.setActiveLens(LENS_ORDER[(idx + 1) % LENS_ORDER.length]);
      } else if (e.key === 'ArrowLeft') {
        const idx = LENS_ORDER.indexOf(this.activeLens);
        this.setActiveLens(LENS_ORDER[(idx + LENS_ORDER.length - 1) % LENS_ORDER.length]);
      }
    });

    window.addEventListener('beforeunload', () => {
      this.unsubscribeAutoSave?.();
    });
  }

  private setStep(step: 'inspect' | 'thesis'): void {
    this.activeStep = step;
    const isInspect = step === 'inspect';
    this.specimenSlideEl.classList.toggle('hidden', !isInspect);
    this.thesisPanelEl.classList.toggle('hidden', isInspect);
    this.tabInspectBtn.classList.toggle('active', isInspect);
    this.tabThesisBtn.classList.toggle('active', !isInspect);
    this.tabInspectBtn.ariaSelected = String(isInspect);
    this.tabThesisBtn.ariaSelected = String(!isInspect);
    this.gotoThesisBtn.style.visibility = isInspect ? 'visible' : 'hidden';
    if (!isInspect) {
      this.renderCollectedTray();
    }
  }

  private renderCollectedTray(): void {
    const excerpt = EXCERPTS[this.excerptIndex];
    this.collectedTrayEl.innerHTML = '';
    const matched = excerpt.lines.filter((l) => this.matchedLineIds.has(l.id));
    if (matched.length === 0) {
      const note = document.createElement('span');
      note.className = 'thesis-sub';
      note.textContent = 'No evidence highlighted yet — return to Step 1 to illuminate matching lines.';
      this.collectedTrayEl.appendChild(note);
      return;
    }
    matched.forEach((line) => {
      const chip = document.createElement('span');
      chip.className = 'evidence-chip';
      chip.textContent = `✦ ${line.calloutTag}`;
      this.collectedTrayEl.appendChild(chip);
    });
  }

  private updatePointerHint(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    this.stageHintEl.textContent = isTouch
      ? 'Tap any lens ring to rotate'
      : 'Click lens ring or press 1 · 2 · 3';
  }

  private startLab(): void {
    if (this.screen === 'playing') return;
    this.audio.unlockAndStartAmbience();
    this.audio.playUiTick();

    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.gameShell.classList.add('active');
    this.canvas.setMode('playing');

    this.renderLensButtons();
    this.loadExcerpt(this.progress.lastExcerptIndex || 0);
    this.syncMuteButton();
    this.syncWindowState();
    requestAnimationFrame(() => this.syncTurretGeometry());
  }

  private loadExcerpt(index: number): void {
    const safeIdx = ((index % EXCERPTS.length) + EXCERPTS.length) % EXCERPTS.length;
    this.excerptIndex = safeIdx;
    const excerpt = EXCERPTS[safeIdx];
    this.activeLens = excerpt.featuredLens;
    this.matchedLineIds.clear();
    this.mismatchAttempts = 0;
    this.selectedThesisId = null;

    this.canvas.setActiveLens(this.activeLens, false);
    this.applyLensTheme(this.activeLens);
    this.setStep('inspect');
    this.renderExcerptTabs();
    this.renderLensButtons();
    this.renderSpecimen();
    this.renderThesisOptions();
    this.syncHud();
    this.setFeedback(
      `Inspect "${excerpt.title}" under the ${LENSES[this.activeLens].name} lens and select matching evidence lines.`,
      'neutral'
    );
    this.syncWindowState();
    requestAnimationFrame(() => this.syncTurretGeometry());
  }

  private setActiveLens(lens: LensId): void {
    if (this.activeLens === lens && this.screen === 'playing') return;
    this.activeLens = lens;
    this.matchedLineIds.clear();
    this.mismatchAttempts = 0;
    this.selectedThesisId = null;

    this.audio.playLensClick(LENSES[lens].index);
    this.canvas.setActiveLens(lens, false);
    this.applyLensTheme(lens);
    this.setStep('inspect');
    this.renderLensButtons();
    this.renderSpecimen();
    this.renderThesisOptions();
    this.setFeedback(
      `Switched filter to ${LENSES[lens].name}. Highlight textual details that this lens prioritizes.`,
      'neutral'
    );
    this.syncWindowState();
  }

  private applyLensTheme(lens: LensId): void {
    const cfg = LENSES[lens];
    const root = document.documentElement.style;
    root.setProperty('--lens-color', cfg.color);
    root.setProperty('--lens-tint', cfg.tintBg);
    root.setProperty('--lens-border', cfg.tintBorder);

    this.stageActiveCodeEl.textContent = cfg.badgeCode;
    this.lensPromptTitleEl.textContent = `${cfg.name} Lens`;
    this.lensPromptTextEl.textContent = cfg.promptQuestion;
    this.lensMarkersEl.textContent = cfg.focusMarkers;
  }

  private renderExcerptTabs(): void {
    this.excerptTabsEl.innerHTML = '';
    EXCERPTS.forEach((ex, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const anyDone = LENS_ORDER.some((l) => Boolean(this.progress.completedAnalyses[`${ex.id}:${l}`]));
      btn.className = `excerpt-tab${idx === this.excerptIndex ? ' active' : ''}${anyDone ? ' done' : ''}`;
      btn.textContent = `0${idx + 1}`;
      btn.title = ex.title;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartAmbience();
        this.audio.playUiTick();
        this.loadExcerpt(idx);
      });
      this.excerptTabsEl.appendChild(btn);
    });
  }

  private renderLensButtons(): void {
    this.lensSelectorRowEl.innerHTML = '';
    LENS_ORDER.forEach((lensId, i) => {
      const cfg = LENSES[lensId];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.ariaSelected = String(lensId === this.activeLens);
      btn.className = `lens-btn${lensId === this.activeLens ? ' active' : ''}`;
      btn.style.setProperty('--btn-color', cfg.color);
      btn.innerHTML = `<span class="chip-dot" style="background:${cfg.color}"></span><span>${cfg.shortName}</span><span class="lens-key">[${i + 1}]</span>`;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartAmbience();
        this.setActiveLens(lensId);
      });
      this.lensSelectorRowEl.appendChild(btn);
    });
  }

  private getKeyLinesForActiveLens() {
    const excerpt = EXCERPTS[this.excerptIndex];
    return excerpt.lines.filter((line) => line.primaryLens === this.activeLens);
  }

  private renderSpecimen(): void {
    const excerpt = EXCERPTS[this.excerptIndex];
    const keyLines = this.getKeyLinesForActiveLens();

    this.specimenTitleEl.textContent = excerpt.title;
    this.specimenMetaEl.textContent = `${excerpt.author} · ${excerpt.yearSetting}`;
    this.specimenBriefEl.textContent = excerpt.contextBrief;
    this.evidenceMeterEl.innerHTML = `Evidence <strong>${this.matchedLineIds.size}/${keyLines.length}</strong>`;

    this.excerptLinesEl.innerHTML = '';
    excerpt.lines.forEach((line) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isMatched = this.matchedLineIds.has(line.id);
      btn.className = `excerpt-line${isMatched ? ' matched' : ''}`;
      btn.dataset.lineId = line.id;

      const textSpan = document.createElement('span');
      textSpan.textContent = line.text;
      btn.appendChild(textSpan);

      if (isMatched) {
        const callout = document.createElement('div');
        callout.className = 'line-callout';
        callout.innerHTML = `<span class="line-callout-pill">✦ ${line.calloutTag}</span><span class="line-callout-note">${line.lensNote}</span>`;
        btn.appendChild(callout);
      }

      btn.addEventListener('click', (ev) => this.handleLineClick(line.id, btn, ev));
      this.excerptLinesEl.appendChild(btn);
    });
  }

  private handleLineClick(lineId: string, btnEl: HTMLButtonElement, ev: MouseEvent): void {
    this.audio.unlockAndStartAmbience();
    const excerpt = EXCERPTS[this.excerptIndex];
    const line = excerpt.lines.find((l) => l.id === lineId);
    if (!line) return;

    if (this.matchedLineIds.has(line.id)) {
      this.audio.playUiTick();
      this.setFeedback(`Verified evidence: ${line.calloutTag} — ${line.lensNote}`, 'positive');
      return;
    }

    if (line.primaryLens === this.activeLens) {
      this.matchedLineIds.add(line.id);
      this.audio.playEvidenceMatch(this.matchedLineIds.size - 1);
      this.canvas.triggerMatchGlow(ev.clientX, ev.clientY);
      navigator.vibrate?.(15);

      const keyCount = this.getKeyLinesForActiveLens().length;
      this.renderSpecimen();
      this.syncLockButton();
      if (this.matchedLineIds.size >= keyCount) {
        this.setFeedback(
          `All ${keyCount} key ${LENSES[this.activeLens].name} evidence lines illuminated! Select a coherent thesis below to lock in.`,
          'positive'
        );
      } else {
        this.setFeedback(`Optic match: ${line.calloutTag} — ${line.lensNote}`, 'positive');
      }
    } else {
      this.mismatchAttempts += 1;
      this.audio.playEvidenceMismatch();
      this.canvas.triggerMismatchJitter();
      btnEl.classList.remove('mismatch-shake');
      void btnEl.offsetWidth;
      btnEl.classList.add('mismatch-shake');
      this.setFeedback(line.mismatchHint, 'warn');
    }

    this.syncWindowState();
  }

  private renderThesisOptions(): void {
    const excerpt = EXCERPTS[this.excerptIndex];
    const options = excerpt.theses[this.activeLens];
    const letters = ['A', 'B', 'C', 'D'];

    this.thesisOptionsEl.innerHTML = '';
    options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `thesis-card${this.selectedThesisId === opt.id ? ' selected' : ''}`;
      btn.innerHTML = `<span class="thesis-letter">${letters[idx]}</span><span>${opt.text}</span>`;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartAmbience();
        this.audio.playUiTick();
        this.selectedThesisId = opt.id;
        this.renderThesisOptions();
        this.syncLockButton();
        this.syncWindowState();
      });
      this.thesisOptionsEl.appendChild(btn);
    });

    this.syncLockButton();
  }

  private syncLockButton(): void {
    const keyCount = this.getKeyLinesForActiveLens().length;
    const hasEvidence = this.matchedLineIds.size > 0;
    const hasThesis = this.selectedThesisId !== null;
    this.lockThesisBtn.disabled = !(hasEvidence && hasThesis);
    this.gotoThesisBtn.disabled = !hasEvidence;
    this.gotoThesisBtn.textContent = hasEvidence
      ? `Build Thesis (${this.matchedLineIds.size}/${keyCount}) →`
      : 'Build Thesis →';

    if (!hasEvidence) {
      this.thesisReadyHintEl.textContent = `Highlight at least 1 ${LENSES[this.activeLens].shortName} line in Step 1 (${this.matchedLineIds.size}/${keyCount} found).`;
    } else if (!hasThesis) {
      this.thesisReadyHintEl.textContent = `${this.matchedLineIds.size}/${keyCount} evidence lines collected — select a thesis claim to lock in.`;
    } else if (this.matchedLineIds.size < keyCount) {
      this.thesisReadyHintEl.textContent = `Ready to lock in (${this.matchedLineIds.size}/${keyCount} lines — find remaining evidence for full coherence).`;
    } else {
      this.thesisReadyHintEl.textContent = `Full evidence set locked (${keyCount}/${keyCount}). Ready to verify thesis coherence!`;
    }
  }

  private lockInThesis(): void {
    if (!this.selectedThesisId || this.matchedLineIds.size === 0) return;
    const excerpt = EXCERPTS[this.excerptIndex];
    const thesis = excerpt.theses[this.activeLens].find((t) => t.id === this.selectedThesisId);
    if (!thesis) return;

    const keyLines = this.getKeyLinesForActiveLens();
    const evidenceItems: EvidenceBreakdownItem[] = keyLines.map((line) => ({
      lineId: line.id,
      text: line.text,
      calloutTag: line.calloutTag,
      status: this.matchedLineIds.has(line.id) ? 'strong' : 'missed',
      explanation: line.lensNote,
    }));

    const foundCount = evidenceItems.filter((item) => item.status === 'strong').length;
    const evidenceRatio = keyLines.length > 0 ? foundCount / keyLines.length : 1;
    const precisionPenalty = Math.min(12, this.mismatchAttempts * 3);
    const rawScore = Math.round(thesis.baseScore * (0.55 + 0.45 * evidenceRatio) - precisionPenalty);
    const coherenceScore = Math.max(25, Math.min(100, rawScore));

    const grade: BreakdownReport['grade'] =
      coherenceScore >= 92 ? 'S' : coherenceScore >= 80 ? 'A' : coherenceScore >= 65 ? 'B' : 'C';

    const report: BreakdownReport = {
      excerptId: excerpt.id,
      excerptTitle: excerpt.title,
      lensId: this.activeLens,
      thesis,
      evidenceItems,
      foundCount,
      totalKeyCount: keyLines.length,
      mismatchAttempts: this.mismatchAttempts,
      mixedLensDetected: thesis.quality === 'mixed',
      coherenceScore,
      grade,
      takeaway: excerpt.takeaways[this.activeLens],
    };

    const isCoherent = thesis.quality === 'coherent';
    this.audio.playThesisLock(isCoherent);
    if (isCoherent) {
      this.canvas.triggerMatchGlow();
    }

    // Record best score per excerpt+lens study
    const studyKey = `${excerpt.id}:${this.activeLens}`;
    const prev = this.progress.completedAnalyses[studyKey];
    if (!prev || coherenceScore > prev.score) {
      const delta = coherenceScore - (prev?.score ?? 0);
      this.sessionScore += delta;
      this.progress.completedAnalyses[studyKey] = { grade, score: coherenceScore };
      this.progress.totalScore = this.sessionScore;
      this.progress.bestScore = Math.max(this.progress.bestScore, this.sessionScore);
      void saveState('literary_lens_lab_save', this.progress);
    }

    this.syncHud();
    this.renderExcerptTabs();
    this.openBreakdown(report);
  }

  private openBreakdown(report: BreakdownReport): void {
    this.showingBreakdown = true;
    this.bdGradeEl.textContent = report.grade;
    this.bdEyebrowEl.textContent = `${LENSES[report.lensId].name} · Coherence ${report.coherenceScore}%`;
    this.bdTitleEl.textContent = report.excerptTitle;
    this.bdMetricsEl.textContent = `Evidence Found: ${report.foundCount}/${report.totalKeyCount} · Mismatch Detections: ${report.mismatchAttempts} · Lens Purity: ${report.mixedLensDetected ? 'Mixed Claims Detected' : 'Pure Focus'}`;

    this.bdVerdictEl.className = `breakdown-verdict-box ${report.thesis.quality === 'coherent' ? 'coherent' : 'mixed'}`;
    const verdictLabel =
      report.thesis.quality === 'coherent'
        ? 'Coherent Analytical Thesis'
        : report.thesis.quality === 'mixed'
          ? 'Incompatible Mixed-Lens Claim'
          : report.thesis.quality === 'overgeneralized'
            ? 'Unsupported Overgeneralization'
            : 'Surface Plot Summary';

    this.bdVerdictEl.innerHTML = `
      <div style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:${report.thesis.quality === 'coherent' ? '#4ade80' : '#fca5a5'};margin-bottom:4px;">
        ${verdictLabel}
      </div>
      <div style="font-size:15px;color:#f8fafc;margin-bottom:6px;">“${report.thesis.text}”</div>
      <div style="font-size:13.5px;color:#cbd5e1;">${report.thesis.feedback}</div>
    `;

    this.bdEvidenceListEl.innerHTML = '';
    report.evidenceItems.forEach((item) => {
      const row = document.createElement('div');
      row.className = `breakdown-item ${item.status}`;
      row.innerHTML = `
        <div class="breakdown-item-head">
          <span style="color:var(--gold);font-weight:700;">✦ ${item.calloutTag}</span>
          <span class="status-pill ${item.status}">${item.status === 'strong' ? 'Strong Support' : 'Missed Key Evidence'}</span>
        </div>
        <div style="font-size:14px;color:#e2e8f0;">“${item.text}”</div>
        <div style="font-size:13px;color:#a5b4c8;">${item.explanation}</div>
      `;
      this.bdEvidenceListEl.appendChild(row);
    });

    this.bdTakeawayEl.textContent = `Lab Takeaway: ${report.takeaway}`;
    this.breakdownModalEl.classList.add('open');
    this.syncWindowState();
  }

  private closeBreakdown(): void {
    this.showingBreakdown = false;
    this.breakdownModalEl.classList.remove('open');
    this.syncWindowState();
  }

  private setFeedback(message: string, tone: 'neutral' | 'positive' | 'warn'): void {
    this.opticFeedbackEl.textContent = message;
    this.opticFeedbackEl.className = `optic-feedback${tone === 'neutral' ? '' : ` ${tone}`}`;
  }

  private syncHud(): void {
    this.hudScoreEl.textContent = String(this.sessionScore);
    const doneCount = Object.keys(this.progress.completedAnalyses).length;
    this.hudStudiesEl.textContent = `${doneCount}/${EXCERPTS.length * LENS_ORDER.length}`;
  }

  private syncMuteButton(): void {
    this.muteBtn.textContent = this.audio.isMuted() ? 'Sound Off' : 'Sound On';
  }

  private syncTurretGeometry(): void {
    if (this.screen !== 'playing') return;
    const anchorRect = this.turretAnchorEl.getBoundingClientRect();
    if (anchorRect.width < 10 || anchorRect.height < 10) return;

    const cx = anchorRect.left + anchorRect.width * 0.5;
    const cy = anchorRect.top + anchorRect.height * 0.48;
    const radius = Math.max(36, Math.min(anchorRect.width * 0.41, anchorRect.height * 0.37, 128));

    const slideEl = document.querySelector('.specimen-slide');
    const slideRect = slideEl?.getBoundingClientRect();

    this.canvas.setTurretRect({
      cx,
      cy,
      radius,
      slideLeft: slideRect ? slideRect.left : cx + radius * 1.4,
      slideCy: slideRect ? slideRect.top + slideRect.height * 0.4 : cy,
    });
  }

  private pollGamepad(now: number): void {
    if (now - this.lastGamepadPoll < 80) return;
    this.lastGamepadPoll = now;
    const pads = navigator.getGamepads?.();
    if (!pads) return;

    for (const pad of pads) {
      if (!pad) continue;
      const lb = Boolean(pad.buttons[4]?.pressed || pad.buttons[14]?.pressed);
      const rb = Boolean(pad.buttons[5]?.pressed || pad.buttons[15]?.pressed);
      const a = Boolean(pad.buttons[0]?.pressed);

      if (a && !this.prevGamepadButtons[0] && this.screen === 'title') {
        this.startLab();
      } else if (this.screen === 'playing' && !this.showingBreakdown) {
        if (rb && !this.prevGamepadButtons[1]) {
          const idx = LENS_ORDER.indexOf(this.activeLens);
          this.setActiveLens(LENS_ORDER[(idx + 1) % LENS_ORDER.length]);
        } else if (lb && !this.prevGamepadButtons[2]) {
          const idx = LENS_ORDER.indexOf(this.activeLens);
          this.setActiveLens(LENS_ORDER[(idx + LENS_ORDER.length - 1) % LENS_ORDER.length]);
        }
      }
      this.prevGamepadButtons = [a, rb, lb];
      break;
    }
  }

  private loop = (timestamp: number): void => {
    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
    this.lastTimestamp = timestamp;

    if (!this.paused) {
      this.pollGamepad(timestamp);
      this.syncTurretGeometry();
      this.canvas.step(dt);
      this.canvas.render();
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.canvas.step(dt);
        }
        this.canvas.render();
        this.syncWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastTimestamp = performance.now();
      },
      setLens: (lens: LensId) => {
        this.setActiveLens(lens);
      },
      selectExcerpt: (index: number) => {
        this.loadExcerpt(index);
      },
    };
  }

  private buildSnapshot() {
    const keyLines = this.getKeyLinesForActiveLens();
    return {
      screen: this.screen,
      score: this.sessionScore,
      lives: 3,
      player: {
        excerptIndex: this.excerptIndex,
        activeLens: this.activeLens,
        selectedEvidenceCount: this.matchedLineIds.size,
        requiredEvidenceCount: keyLines.length,
        selectedThesisId: this.selectedThesisId,
        showingBreakdown: this.showingBreakdown,
        completedCount: Object.keys(this.progress.completedAnalyses).length,
      },
    };
  }

  private syncWindowState(): void {
    if (window.game) {
      window.game.state = this.buildSnapshot();
    }
  }
}

void document.fonts.ready.then(() => {
  new LiteraryLensLab();
});
