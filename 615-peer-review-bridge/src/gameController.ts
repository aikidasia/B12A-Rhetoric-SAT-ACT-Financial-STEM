import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { ScholarAudio } from './audio';
import { CanvasBench } from './canvasBench';
import { CASES } from './data/cases';
import type {
  BridgeType,
  CaseData,
  CasePhase,
  GamePublicState,
  LinkAnchorPair,
  SavedProgress,
  ScreenMode,
} from './types';

const DEFAULT_SAVE: SavedProgress = {
  schemaVersion: 1,
  bestScore: 0,
  casesCompleted: [],
  bestAccuracy: 0,
};

const BRIDGE_LABELS: Record<BridgeType, { title: string; sub: string }> = {
  direct_refutation: {
    title: 'Direct Refutation',
    sub: 'Author 2 directly contradicts Author 1’s central claim',
  },
  partial_qualification: {
    title: 'Partial Qualification',
    sub: 'Author 2 confirms part, but narrows scope or conditions',
  },
  independent_confirmation: {
    title: 'Independent Confirmation',
    sub: 'Author 2 bolsters Author 1 via independent evidence',
  },
};

export class GameController {
  private uiRoot: HTMLElement;
  private bench: CanvasBench;
  private audio: ScholarAudio;

  private screen: ScreenMode = 'title';
  private phase: CasePhase = 'map';
  private caseIndex = 0;
  private score = 0;
  private bestScore = 0;
  private lives = 3;
  private readonly maxLives = 3;
  private totalActions = 0;
  private correctActions = 0;
  private streak = 0;

  // Per-case working state
  private mappedIds = new Set<string>();
  private linkedMap = new Map<string, string>(); // claimId -> dataId
  private selectedDataId: string | null = null;
  private sliderValue = 0;
  private clashActive = false;
  private discardedIds = new Set<string>();
  private selectedBridge: BridgeType | null = null;
  private rebuttalTimer = 0;
  private lastFeedback = '';
  private lastFeedbackGood = false;
  private lastRebuttalResult = '';
  private lastCaseScore = 0;

  private savedProgress: SavedProgress = { ...DEFAULT_SAVE };
  private unsubscribeAutoSave: (() => void) | null = null;
  private paused = false;
  private onKeyDownBound: (e: KeyboardEvent) => void;

  constructor(uiRoot: HTMLElement, bench: CanvasBench, audio: ScholarAudio) {
    this.uiRoot = uiRoot;
    this.bench = bench;
    this.audio = audio;

    this.onKeyDownBound = (e: KeyboardEvent) => this.handleKeyDown(e);
    window.addEventListener('keydown', this.onKeyDownBound);

    this.hydrateSave();
    this.render();
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<SavedProgress>('peer_review_progress', DEFAULT_SAVE);
      if (loaded && typeof loaded === 'object') {
        this.savedProgress = {
          ...DEFAULT_SAVE,
          ...loaded,
          bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0,
          bestAccuracy: Number.isFinite(loaded.bestAccuracy) ? loaded.bestAccuracy : 0,
          casesCompleted: Array.isArray(loaded.casesCompleted) ? loaded.casesCompleted : [],
        };
        this.bestScore = this.savedProgress.bestScore;
        if (this.screen === 'title') {
          this.render();
        }
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          peer_review_progress: {
            ...this.savedProgress,
            bestScore: Math.max(this.savedProgress.bestScore, this.score),
            bestAccuracy: Math.max(this.savedProgress.bestAccuracy, this.getAccuracy()),
          },
        }),
        { intervalMs: 12000 }
      );
    } catch {
      // Safe fallback
    }
  }

  private persistProgress(completedCaseNum?: number): void {
    this.bestScore = Math.max(this.bestScore, this.score);
    const set = new Set(this.savedProgress.casesCompleted);
    if (completedCaseNum !== undefined) set.add(completedCaseNum);
    this.savedProgress = {
      schemaVersion: 1,
      bestScore: this.bestScore,
      casesCompleted: Array.from(set).sort((a, b) => a - b),
      bestAccuracy: Math.max(this.savedProgress.bestAccuracy, this.getAccuracy()),
    };
    saveState('peer_review_progress', this.savedProgress).catch(() => {});
  }

  public getPublicState(): GamePublicState {
    return {
      screen: this.screen,
      phase: this.phase,
      caseIndex: this.caseIndex,
      totalCases: CASES.length,
      score: this.score,
      bestScore: this.bestScore,
      lives: this.lives,
      maxLives: this.maxLives,
      accuracy: this.getAccuracy(),
      rebuttalTimer: Math.round(this.rebuttalTimer * 10) / 10,
      sliderValue: this.sliderValue,
      clashActive: this.clashActive,
      mappedCount: this.mappedIds.size,
      linkedCount: this.linkedMap.size,
      discardedExtremeCount: this.discardedIds.size,
      selectedBridge: this.selectedBridge,
      player: {
        credibility: this.lives,
        streak: this.streak,
      },
    };
  }

  private get currentCase(): CaseData {
    return CASES[Math.max(0, Math.min(this.caseIndex, CASES.length - 1))];
  }

  private getAccuracy(): number {
    if (this.totalActions === 0) return 100;
    return Math.round((this.correctActions / this.totalActions) * 100);
  }

  private recordAction(correct: boolean): void {
    this.totalActions += 1;
    if (correct) {
      this.correctActions += 1;
      this.streak += 1;
    } else {
      this.streak = 0;
    }
  }

  public startNewGame(): void {
    this.audio.initAndUnlock();
    this.audio.playPaperRustle();
    this.score = 0;
    this.lives = this.maxLives;
    this.totalActions = 0;
    this.correctActions = 0;
    this.streak = 0;
    this.startCase(0);
  }

  public startCase(index: number): void {
    this.caseIndex = Math.max(0, Math.min(index, CASES.length - 1));
    this.screen = 'playing';
    this.phase = 'map';
    this.mappedIds.clear();
    this.linkedMap.clear();
    this.selectedDataId = null;
    this.sliderValue = 0;
    this.clashActive = false;
    this.discardedIds.clear();
    this.selectedBridge = null;
    this.rebuttalTimer = 0;
    this.lastFeedback =
      this.caseIndex === 0
        ? 'Tutorial: Click each author’s core thesis and study scope directly inside the abstracts.'
        : 'Map both authors’ Thesis and Evidence Scope to unlock the comparison bench.';
    this.lastFeedbackGood = true;
    this.lastRebuttalResult = '';
    this.lastCaseScore = 0;
    this.bench.setRebuttalIntensity(0);
    this.render();
  }

  public step(dt: number): void {
    if (this.paused) return;
    this.bench.step(dt);

    if (this.screen === 'playing' && this.phase === 'rebuttal' && this.rebuttalTimer > 0) {
      this.rebuttalTimer = Math.max(0, this.rebuttalTimer - dt);
      const ratio = 1 - this.rebuttalTimer / this.currentCase.rebuttal.timeLimitSec;
      this.bench.setRebuttalIntensity(0.35 + ratio * 0.65);

      const timerEl = this.uiRoot.querySelector('.rebuttal-timer');
      if (timerEl) {
        timerEl.textContent = `${Math.ceil(this.rebuttalTimer)}s`;
        timerEl.classList.toggle('urgent', this.rebuttalTimer <= 6);
      }

      if (this.rebuttalTimer <= 0) {
        this.handleRebuttalTimeout();
      }
    }

    this.bench.render();
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.key === 'm' || e.key === 'M') {
      this.audio.toggleMute();
      this.updateMuteBtn();
      return;
    }

    if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.startNewGame();
      return;
    }

    if (this.screen === 'summary' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.advanceFromSummary();
      return;
    }

    if (this.screen === 'playing' && this.phase === 'bridge') {
      if (e.key === '1') this.selectBridge('direct_refutation');
      if (e.key === '2') this.selectBridge('partial_qualification');
      if (e.key === '3') this.selectBridge('independent_confirmation');
      if (e.key === 'Enter' && this.selectedBridge) this.submitBridge();
    } else if (this.screen === 'playing' && this.phase === 'rebuttal') {
      const idx = e.key === '1' ? 0 : e.key === '2' ? 1 : e.key === '3' ? 2 : -1;
      if (idx >= 0 && this.currentCase.rebuttal.options[idx]) {
        this.answerRebuttal(this.currentCase.rebuttal.options[idx].id);
      }
    } else if (this.screen === 'playing') {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        const next = Math.max(-100, this.sliderValue - 5);
        this.handleSliderInput(next);
        const sliderEl = this.uiRoot.querySelector<HTMLInputElement>('[data-action="slider"]');
        if (sliderEl) sliderEl.value = String(next);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        const next = Math.min(100, this.sliderValue + 5);
        this.handleSliderInput(next);
        const sliderEl = this.uiRoot.querySelector<HTMLInputElement>('[data-action="slider"]');
        if (sliderEl) sliderEl.value = String(next);
      }
    }
  }

  // ==================== PHASE 1: MAP THESIS & SCOPE ====================
  private handleSegmentClick(segId: string, role: string, el: HTMLElement): void {
    this.audio.initAndUnlock();
    if (this.phase !== 'map') return;
    if (this.mappedIds.has(segId)) return;

    if (role === 'thesis' || role === 'scope') {
      this.mappedIds.add(segId);
      this.recordAction(true);
      this.score += 35;
      this.lastCaseScore += 35;
      this.audio.playHighlight(role === 'scope');

      const rect = el.getBoundingClientRect();
      this.bench.spawnBurst(
        rect.left + rect.width * 0.5,
        rect.top + rect.height * 0.5,
        role === 'thesis' ? '#1d4e89' : '#146c6e',
        12
      );

      if (this.mappedIds.size >= 4) {
        this.phase = 'link';
        this.lastFeedback =
          'Bench unlocked! Link Author 2’s data points onto Author 1’s claims, then calibrate the overlap slider.';
        this.lastFeedbackGood = true;
        this.audio.playDataLink();
      } else {
        this.lastFeedback =
          role === 'thesis'
            ? 'Core thesis highlighted! Find the remaining highlights.'
            : 'Evidence scope highlighted! Find the remaining highlights.';
        this.lastFeedbackGood = true;
      }
      this.render();
    } else {
      this.recordAction(false);
      this.audio.playError();
      el.classList.remove('wrong-flash');
      void el.offsetWidth;
      el.classList.add('wrong-flash');
      this.lastFeedback =
        'That’s framing text — look for the author’s main claim (Thesis) or sample/method (Evidence Scope).';
      this.lastFeedbackGood = false;
      this.updateFeedbackBanner();
    }
  }

  // ==================== PHASE 2: DATA LINKING & OVERLAP SLIDER ====================
  private selectDataChip(dataId: string): void {
    this.audio.initAndUnlock();
    if (this.phase !== 'link') return;
    if (Array.from(this.linkedMap.values()).includes(dataId)) return;
    this.selectedDataId = this.selectedDataId === dataId ? null : dataId;
    this.audio.playHighlight(true);
    this.render();
  }

  private tryLinkDataToClaim(dataId: string, claimId: string, targetEl?: HTMLElement): void {
    this.audio.initAndUnlock();
    if (this.phase !== 'link') return;
    if (this.linkedMap.has(claimId)) return;

    const claim = this.currentCase.claimSlots.find((c) => c.id === claimId);
    if (!claim) return;

    if (claim.expectedDataId === dataId) {
      this.linkedMap.set(claimId, dataId);
      this.selectedDataId = null;
      this.recordAction(true);
      this.score += 60;
      this.lastCaseScore += 60;
      this.audio.playDataLink();

      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        this.bench.spawnBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, '#d9a441', 16);
      }

      if (!this.clashActive && this.linkedMap.size >= 1) {
        this.clashActive = true;
        // Methodology clash shifts the raw slider so player must actively calibrate
        this.sliderValue = Math.max(-100, Math.min(100, this.currentCase.methodologyClash.sliderShift));
        this.audio.playPaperRustle();
        this.lastFeedback = `Methodology Clash detected (${this.currentCase.methodologyClash.badge})! Link the remaining data and calibrate the slider.`;
        this.lastFeedbackGood = true;
      } else {
        this.lastFeedback =
          'Data link snapped! Now set the Evidence Overlap Slider and click Lock Evidence Links.';
        this.lastFeedbackGood = true;
      }
      this.render();
    } else {
      this.recordAction(false);
      this.audio.playError();
      this.lastFeedback = 'Mismatch — match Author 2’s finding to the specific Author 1 claim it directly addresses.';
      this.lastFeedbackGood = false;
      this.updateFeedbackBanner();
    }
  }

  private handleSliderInput(val: number): void {
    this.sliderValue = val;
    this.audio.playSliderTick(val);
    const valEl = this.uiRoot.querySelector('.slider-num');
    const zoneEl = this.uiRoot.querySelector('.slider-zone-label');
    if (valEl) valEl.textContent = `${val > 0 ? '+' : ''}${val}%`;
    if (zoneEl) zoneEl.textContent = this.describeSliderZone(val);
  }

  private describeSliderZone(val: number): string {
    if (val <= -40) return 'Direct Contradiction';
    if (val >= 45) return 'Strong Confirmation';
    return 'Partial Qualification';
  }

  private lockEvidenceLinks(): void {
    this.audio.initAndUnlock();
    if (this.phase !== 'link') return;
    if (this.linkedMap.size < this.currentCase.claimSlots.length) {
      this.audio.playError();
      this.lastFeedback = 'Link both of Author 2’s data points onto Author 1’s claim slots first.';
      this.lastFeedbackGood = false;
      this.updateFeedbackBanner();
      return;
    }

    const [minR, maxR] = this.currentCase.methodologyClash.targetRange;
    if (this.sliderValue < minR || this.sliderValue > maxR) {
      this.recordAction(false);
      this.audio.playError();
      this.lastFeedback = this.currentCase.methodologyClash.calibrationHint;
      this.lastFeedbackGood = false;
      this.updateFeedbackBanner();
      return;
    }

    this.recordAction(true);
    this.score += 80;
    this.lastCaseScore += 80;
    this.audio.playBridgeSnap();
    this.phase = 'filter';
    this.lastFeedback =
      'Evidence overlap calibrated! Now discard every "Beyond the Text" extreme card into the Reject Tray.';
    this.lastFeedbackGood = true;
    this.render();
  }

  // ==================== PHASE 3: DISCARD EXTREME CHOICES ====================
  private discardCandidate(cardId: string): void {
    this.audio.initAndUnlock();
    if (this.phase !== 'filter') return;
    if (this.discardedIds.has(cardId)) return;

    const card = this.currentCase.candidates.find((c) => c.id === cardId);
    if (!card) return;

    if (card.isExtreme) {
      this.discardedIds.add(cardId);
      this.recordAction(true);
      this.score += 50;
      this.lastCaseScore += 50;
      this.audio.playDiscardWhoosh();

      const trayEl = this.uiRoot.querySelector('.reject-tray');
      if (trayEl) {
        const rect = trayEl.getBoundingClientRect();
        this.bench.spawnBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, '#8b2635', 16);
      }

      const extremeTotal = this.currentCase.candidates.filter((c) => c.isExtreme).length;
      if (this.discardedIds.size >= extremeTotal) {
        this.phase = 'bridge';
        this.lastFeedback =
          'All extreme distractors rejected! Snap the exact Relationship Bridge in the center spine and Stamp Ruling.';
        this.lastFeedbackGood = true;
      } else {
        this.lastFeedback = `Rejected! ${card.rejectReason}`;
        this.lastFeedbackGood = true;
      }
      this.render();
    } else {
      this.recordAction(false);
      this.audio.playError();
      this.lastFeedback = card.rejectReason;
      this.lastFeedbackGood = false;
      this.updateFeedbackBanner();
    }
  }

  // ==================== PHASE 4: SNAP RELATIONSHIP BRIDGE ====================
  private selectBridge(bridge: BridgeType): void {
    this.audio.initAndUnlock();
    if (this.phase !== 'bridge') return;
    this.selectedBridge = bridge;
    this.audio.playHighlight(false);
    this.render();
  }

  private submitBridge(): void {
    this.audio.initAndUnlock();
    if (this.phase !== 'bridge' || !this.selectedBridge) return;

    if (this.selectedBridge === this.currentCase.correctBridge) {
      this.recordAction(true);
      const bonus = 220 + this.streak * 15;
      this.score += bonus;
      this.lastCaseScore += bonus;
      this.audio.playBridgeSnap();

      const sealEl = this.uiRoot.querySelector('.seal-img');
      if (sealEl) {
        const rect = sealEl.getBoundingClientRect();
        this.bench.spawnBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, '#e5c377', 28);
      }

      // Trigger Phase 5: Timed Reviewer 3 Rebuttal Round
      this.phase = 'rebuttal';
      this.rebuttalTimer = this.currentCase.rebuttal.timeLimitSec;
      this.audio.playRebuttalAlert();
      this.bench.setRebuttalIntensity(0.4);
      this.render();
    } else {
      this.recordAction(false);
      this.lives = Math.max(0, this.lives - 1);
      this.audio.playError();
      if (this.lives <= 0) {
        this.triggerGameOver();
        return;
      }
      this.lastFeedback = `Credibility Seal lost! Re-check the overlap slider (${this.describeSliderZone(
        this.sliderValue
      )}) and the grounded response card.`;
      this.lastFeedbackGood = false;
      this.render();
    }
  }

  // ==================== PHASE 5: TIMED REBUTTAL ROUND ====================
  private answerRebuttal(optionId: string): void {
    this.audio.initAndUnlock();
    if (this.phase !== 'rebuttal') return;
    const opt = this.currentCase.rebuttal.options.find((o) => o.id === optionId);
    if (!opt) return;

    this.bench.setRebuttalIntensity(0);
    if (opt.isCorrect) {
      this.recordAction(true);
      const timeBonus = Math.round(this.rebuttalTimer * 8);
      const totalGain = 150 + timeBonus;
      this.score += totalGain;
      this.lastCaseScore += totalGain;
      this.lastRebuttalResult = `Rebuttal Defended (+${totalGain} pts): ${opt.feedback}`;
      this.audio.playCaseFanfare();
      this.bench.spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, '#e5c377', 34);
      this.persistProgress(this.currentCase.number);
      this.screen = 'summary';
      this.render();
    } else {
      this.recordAction(false);
      this.lives = Math.max(0, this.lives - 1);
      this.audio.playError();
      if (this.lives <= 0) {
        this.triggerGameOver();
        return;
      }
      this.lastRebuttalResult = `Reviewer 3 scored a point (-1 Credibility Seal): ${opt.feedback}`;
      this.persistProgress(this.currentCase.number);
      this.screen = 'summary';
      this.render();
    }
  }

  private handleRebuttalTimeout(): void {
    this.bench.setRebuttalIntensity(0);
    this.recordAction(false);
    this.lives = Math.max(0, this.lives - 1);
    this.audio.playError();
    if (this.lives <= 0) {
      this.triggerGameOver();
      return;
    }
    this.lastRebuttalResult =
      'Rebuttal timer expired (-1 Credibility Seal). Review the editorial note below before advancing.';
    this.persistProgress(this.currentCase.number);
    this.screen = 'summary';
    this.render();
  }

  private triggerGameOver(): void {
    this.bench.setRebuttalIntensity(0);
    this.persistProgress();
    this.screen = 'gameover';
    this.render();
  }

  private advanceFromSummary(): void {
    this.audio.playPaperRustle();
    if (this.caseIndex + 1 < CASES.length) {
      this.startCase(this.caseIndex + 1);
    } else {
      this.persistProgress(this.currentCase.number);
      this.screen = 'victory';
      this.audio.playCaseFanfare();
      this.render();
    }
  }

  // ==================== LINK ARC SYNC ====================
  private syncCanvasLinks(): void {
    const pairs: LinkAnchorPair[] = [];
    if (this.screen !== 'playing' || this.phase === 'rebuttal') {
      this.bench.setLinks([]);
      return;
    }

    // Thesis-to-thesis bridge once mapped
    if (this.mappedIds.has('a1_thesis') && this.mappedIds.has('a2_thesis')) {
      const a1 = this.uiRoot.querySelector('[data-seg-id="a1_thesis"]') as HTMLElement | null;
      const a2 = this.uiRoot.querySelector('[data-seg-id="a2_thesis"]') as HTMLElement | null;
      if (a1 && a2) {
        pairs.push({
          fromEl: a1,
          toEl: a2,
          color: '#e5c377',
          dashed: this.phase === 'map' || this.phase === 'link',
          strength: 0.78,
        });
      }
    }

    // Linked data points -> claim slots
    for (const [claimId, dataId] of this.linkedMap.entries()) {
      const claimEl = this.uiRoot.querySelector(`[data-claim-id="${claimId}"]`) as HTMLElement | null;
      const chipEl = this.uiRoot.querySelector(`[data-chip-id="${dataId}"]`) as HTMLElement | null;
      const chip = this.currentCase.dataPoints.find((d) => d.id === dataId);
      if (claimEl && chipEl && chip) {
        const color =
          chip.effect === 'supports'
            ? '#38b37c'
            : chip.effect === 'qualifies'
              ? '#e5c377'
              : '#d9485b';
        pairs.push({
          fromEl: chipEl,
          toEl: claimEl,
          color,
          dashed: false,
          strength: 1,
        });
      }
    }

    this.bench.setLinks(pairs);
  }

  private updateFeedbackBanner(): void {
    const el = this.uiRoot.querySelector('.dock-feedback');
    if (!el) return;
    el.textContent = this.lastFeedback;
    el.classList.toggle('good', this.lastFeedbackGood);
  }

  private updateMuteBtn(): void {
    const btn = this.uiRoot.querySelector('[data-action="mute"]');
    if (btn) btn.textContent = this.audio.isMuted() ? 'SFX OFF' : 'SFX ON';
  }

  // ==================== RENDERING ====================
  private render(): void {
    const c = this.currentCase;
    const phases: { key: CasePhase; label: string }[] = [
      { key: 'map', label: '1. Map' },
      { key: 'link', label: '2. Link' },
      { key: 'filter', label: '3. Filter' },
      { key: 'bridge', label: '4. Bridge' },
      { key: 'rebuttal', label: '5. Rebuttal' },
    ];
    const phaseIdx = phases.findIndex((p) => p.key === this.phase);

    const hudHtml = `
      <header class="hud-bar interactive">
        <div class="hud-left">
          <span class="hud-case-pill">CASE ${c.number}/${CASES.length}</span>
          <span class="hud-discipline">${c.title}</span>
        </div>
        <div class="hud-center">
          <div class="phase-stepper" aria-label="Case phases">
            ${phases
              .map(
                (p, i) =>
                  `<span class="phase-step ${i === phaseIdx ? 'active' : i < phaseIdx ? 'done' : ''}">${p.label}</span>`
              )
              .join('')}
          </div>
        </div>
        <div class="hud-right">
          <div class="hud-stat">
            <span class="hud-stat-label">Score</span>
            <span class="hud-stat-val">${this.score}</span>
          </div>
          <div class="hud-stat">
            <span class="hud-stat-label">Accuracy</span>
            <span class="hud-stat-val">${this.getAccuracy()}%</span>
          </div>
          <div class="cred-seals" title="Editorial Credibility Seals">
            ${Array.from({ length: this.maxLives })
              .map((_, i) => `<span class="cred-seal ${i >= this.lives ? 'lost' : ''}"></span>`)
              .join('')}
          </div>
          <button class="icon-btn" data-action="mute" aria-label="Toggle audio">${
            this.audio.isMuted() ? 'SFX OFF' : 'SFX ON'
          }</button>
        </div>
      </header>
    `;

    const renderSegments = (segments: CaseData['author1']['segments']) => {
      let lineNo = 0;
      return segments
        .filter((s) => s.text.trim().length > 1)
        .map((s) => {
          lineNo += 1;
          const isMapped = this.mappedIds.has(s.id);
          const mappedClass = isMapped
            ? s.role === 'thesis'
              ? 'mapped-thesis'
              : 'mapped-scope'
            : '';
          const clickClass = this.phase === 'map' && !isMapped ? 'clickable' : '';
          const cleanText = s.text.trim().replace(/^[.,;]\s*/, '');
          return `<div class="seg-span ${clickClass} ${mappedClass}" data-seg-id="${s.id}" data-seg-role="${s.role}"><span class="seg-line-no">${String(lineNo).padStart(2, '0')}</span><span>${cleanText}</span></div>`;
        })
        .join('');
    };

    const benchHtml = `
      <main class="bench-stage">
        <!-- LEFT FOLIO: AUTHOR 1 -->
        <section class="folio-card author1 interactive">
          <div class="folio-header">
            <div>
              <div class="folio-tag">Author 1 &middot; Primary Claim</div>
              <div class="folio-author">${c.author1.author}</div>
              <div class="folio-journal">${c.author1.journal} (${c.author1.year})</div>
            </div>
            <span class="method-pill">${c.author1.methodTag}</span>
          </div>
          <p class="abstract-body">${renderSegments(c.author1.segments)}</p>
          <div class="folio-subzone">
            <div class="subzone-title">Author 1 Claim Targets ${
              this.phase === 'link' ? '(Drop or tap linked data here)' : ''
            }</div>
            ${c.claimSlots
              .map((slot) => {
                const linkedDataId = this.linkedMap.get(slot.id);
                const linkedChip = c.dataPoints.find((d) => d.id === linkedDataId);
                const ready = this.phase === 'link' && !linkedDataId && Boolean(this.selectedDataId);
                return `
                  <div class="claim-slot ${linkedDataId ? 'linked' : ''} ${ready ? 'drop-ready' : ''}" data-claim-id="${slot.id}">
                    <div class="claim-label">${slot.label}</div>
                    <div class="claim-text">${slot.shortText}</div>
                    ${
                      linkedChip
                        ? `<div class="linked-tag">&#10003; Linked: ${linkedChip.label} (${linkedChip.effect})</div>`
                        : ''
                    }
                  </div>
                `;
              })
              .join('')}
          </div>
        </section>

        <!-- CENTER BRIDGE SPINE -->
        <aside class="bridge-spine interactive">
          <div class="spine-title">Comparison Bridge</div>
          <div class="slider-panel">
            <div class="slider-readout">
              <span class="slider-zone-label">${this.describeSliderZone(this.sliderValue)}</span>
              <span class="slider-num">${this.sliderValue > 0 ? '+' : ''}${this.sliderValue}%</span>
            </div>
            <input
              type="range"
              min="-100"
              max="100"
              step="5"
              value="${this.sliderValue}"
              class="overlap-slider"
              data-action="slider"
              ${this.phase !== 'link' ? 'disabled' : ''}
              aria-label="Evidence overlap slider"
            />
            <div class="slider-ticks">
              <span>Refutes</span>
              <span>Qualifies</span>
              <span>Confirms</span>
            </div>
          </div>

          ${
            this.clashActive
              ? `
            <div class="clash-box">
              <div class="clash-badge">&#9888; ${c.methodologyClash.title}</div>
              <div>${c.methodologyClash.description}</div>
            </div>
          `
              : `
            <div class="slider-panel" style="font-size:12px; color:rgba(248,243,230,0.78); text-align:center;">
              ${
                this.phase === 'map'
                  ? 'Highlight Thesis & Scope on both folios to unlock data linking.'
                  : 'Link Author 2’s data points to test for Methodology Clashes.'
              }
            </div>
          `
          }

          <div class="bridge-options">
            ${(Object.keys(BRIDGE_LABELS) as BridgeType[])
              .map((key) => {
                const info = BRIDGE_LABELS[key];
                const disabled = this.phase !== 'bridge';
                const selected = this.selectedBridge === key;
                return `
                  <button class="bridge-btn ${selected ? 'selected' : ''}" data-bridge="${key}" ${
                    disabled ? 'disabled' : ''
                  }>
                    <span class="bridge-btn-title">${info.title}</span>
                    <span class="bridge-btn-sub">${info.sub}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          <div class="seal-wrap">
            <img src="assets/sprites/bridge_seal.png" alt="Editorial Bridge Seal" class="seal-img ${
              this.selectedBridge ? 'stamped' : ''
            }" />
            <button class="primary-btn" data-action="stamp-ruling" ${
              this.phase !== 'bridge' || !this.selectedBridge ? 'disabled' : ''
            }>Stamp Ruling</button>
          </div>
        </aside>

        <!-- RIGHT FOLIO: AUTHOR 2 -->
        <section class="folio-card author2 interactive">
          <div class="folio-header">
            <div>
              <div class="folio-tag">Author 2 &middot; Responding Evidence</div>
              <div class="folio-author">${c.author2.author}</div>
              <div class="folio-journal">${c.author2.journal} (${c.author2.year})</div>
            </div>
            <span class="method-pill">${c.author2.methodTag}</span>
          </div>
          <div class="abstract-body">${renderSegments(c.author2.segments)}</div>
          <div class="folio-subzone">
            <div class="subzone-title">Author 2 Data Points ${
              this.phase === 'link' ? '(Drag or tap to select)' : ''
            }</div>
            ${c.dataPoints
              .map((chip) => {
                const used = Array.from(this.linkedMap.values()).includes(chip.id);
                const selected = this.selectedDataId === chip.id;
                return `
                  <div
                    class="data-chip ${used ? 'used' : ''} ${selected ? 'selected' : ''}"
                    data-chip-id="${chip.id}"
                    draggable="${this.phase === 'link' && !used ? 'true' : 'false'}"
                  >
                    <div class="chip-label">${chip.label}</div>
                    <div class="chip-text">${chip.shortText}</div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </section>
      </main>
    `;

    const dockHtml = this.renderActionDock(c);
    const overlayHtml = this.renderOverlay(c);

    this.uiRoot.innerHTML =
      this.screen === 'title'
        ? overlayHtml
        : `${hudHtml}${benchHtml}${dockHtml}${overlayHtml}`;

    this.bindEvents();
    requestAnimationFrame(() => this.syncCanvasLinks());
  }

  private renderActionDock(c: CaseData): string {
    const feedbackHtml = `<span class="dock-feedback ${this.lastFeedbackGood ? 'good' : ''}">${this.lastFeedback}</span>`;

    if (this.phase === 'map') {
      const pills = [
        { id: 'a1_thesis', label: 'A1 Thesis', cls: 'found-thesis' },
        { id: 'a1_scope', label: 'A1 Scope', cls: 'found-scope' },
        { id: 'a2_thesis', label: 'A2 Thesis', cls: 'found-thesis' },
        { id: 'a2_scope', label: 'A2 Scope', cls: 'found-scope' },
      ];
      return `
        <section class="action-dock interactive">
          <div class="dock-top">
            <span class="dock-cue">Step 1: Highlight Thesis (Blue) &amp; Evidence Scope (Teal)</span>
            ${feedbackHtml}
          </div>
          <div class="map-pills">
            ${pills
              .map(
                (p) =>
                  `<span class="map-pill ${this.mappedIds.has(p.id) ? p.cls : ''}">${
                    this.mappedIds.has(p.id) ? '&#10003; ' : ''
                  }${p.label}</span>`
              )
              .join('')}
          </div>
        </section>
      `;
    }

    if (this.phase === 'link') {
      const allLinked = this.linkedMap.size >= c.claimSlots.length;
      return `
        <section class="action-dock interactive">
          <div class="dock-top">
            <span class="dock-cue">Step 2: Link Author 2’s Data onto Author 1’s Claims &amp; Calibrate Overlap</span>
            <button class="primary-btn emerald" data-action="lock-links" ${allLinked ? '' : 'disabled'}>
              Lock Evidence Links
            </button>
          </div>
          ${feedbackHtml}
        </section>
      `;
    }

    if (this.phase === 'filter') {
      const extremeTotal = c.candidates.filter((x) => x.isExtreme).length;
      return `
        <section class="action-dock interactive">
          <div class="dock-top">
            <span class="dock-cue">Step 3: Discard All ${extremeTotal} Extreme / Beyond-the-Text Cards</span>
            ${feedbackHtml}
          </div>
          <div class="filter-layout">
            <div class="candidate-grid">
              ${c.candidates
                .map((card) => {
                  const discarded = this.discardedIds.has(card.id);
                  return `
                    <div
                      class="cand-card ${discarded ? 'discarded' : ''}"
                      data-cand-id="${card.id}"
                      draggable="${discarded ? 'false' : 'true'}"
                    >
                      <div class="cand-text">${card.text}</div>
                      <div class="cand-actions">
                        ${
                          discarded
                            ? '<span style="font-family:SpaceMono,monospace;font-size:10px;color:#8b2635;">REJECTED</span>'
                            : `<button class="reject-mini-btn" data-reject-id="${card.id}">Reject &rarr;</button>`
                        }
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
            <div class="reject-tray" data-drop="reject-tray">
              <img src="assets/sprites/reject_stamp.png" alt="Beyond the Text Reject Stamp" />
              <div class="reject-tray-title">Beyond the Text / Reject</div>
              <div class="reject-tray-count">${this.discardedIds.size} / ${extremeTotal} Discarded</div>
            </div>
          </div>
        </section>
      `;
    }

    const grounded = c.candidates.find((x) => !x.isExtreme);
    return `
      <section class="action-dock interactive">
        <div class="dock-top">
          <span class="dock-cue">Step 4: Snap the Exact Relationship Bridge &amp; Stamp Ruling</span>
          ${feedbackHtml}
        </div>
        ${
          grounded
            ? `<div class="cand-card grounded-win" style="cursor:default;"><div class="cand-text"><strong>Grounded Response:</strong> ${grounded.text}</div></div>`
            : ''
        }
      </section>
    `;
  }

  private renderOverlay(c: CaseData): string {
    if (this.screen === 'title') {
      return `
        <div class="overlay-backdrop">
          <div class="modal-folio">
            <div class="title-hero">
              <img src="assets/sprites/bridge_seal.png" alt="Peer Review Bridge Seal" class="title-seal" />
              <div>
                <div class="title-kicker">Cross-Text Scholarly Bench &middot; 5 Paired Cases</div>
                <h1 class="title-h1">Peer Review Bridge</h1>
                <p class="title-sub">
                  Two scholarly abstracts sit face to face on your editorial desk. Map each author’s thesis and evidence scope, test methodology clashes, discard beyond-the-text claims, and snap the exact relationship bridge.
                </p>
              </div>
            </div>
            <div class="title-steps">
              <div class="title-step-card">
                <strong>1. Map Thesis &amp; Scope</strong>
                Click each author’s main claim and evidence scope directly in the abstracts.
              </div>
              <div class="title-step-card">
                <strong>2. Link &amp; Calibrate</strong>
                Connect Author 2’s findings to Author 1’s claims and adjust for methodology clashes.
              </div>
              <div class="title-step-card">
                <strong>3. Reject Extremes</strong>
                Drag or stamp out beyond-the-text distractors into the Reject Tray.
              </div>
              <div class="title-step-card">
                <strong>4. Bridge &amp; Rebuttal</strong>
                Snap the exact bridge and defend your ruling against Reviewer 3’s timed challenge.
              </div>
            </div>
            <div class="modal-footer">
              <div style="font-family:SpaceMono,monospace;font-size:12px;color:#545d66;">
                Best Score: ${this.bestScore} &middot; Cases Cleared: ${this.savedProgress.casesCompleted.length}/${CASES.length}
              </div>
              <button class="primary-btn" data-action="start-game">Open Editorial Bench</button>
            </div>
          </div>
        </div>
      `;
    }

    if (this.screen === 'playing' && this.phase === 'rebuttal') {
      return `
        <div class="overlay-backdrop">
          <div class="modal-folio">
            <div class="rebuttal-header">
              <img src="assets/sprites/reviewer_badge.png" alt="Reviewer 3" class="rebuttal-owl" />
              <div>
                <div class="title-kicker">Timed Rebuttal Round</div>
                <h2 style="font-size:22px;line-height:1.15;">Reviewer 3 Challenges Your Link!</h2>
              </div>
              <div class="rebuttal-timer ${this.rebuttalTimer <= 6 ? 'urgent' : ''}">${Math.ceil(
                this.rebuttalTimer
              )}s</div>
            </div>
            <div class="rebuttal-prompt">${c.rebuttal.prompt}</div>
            <div class="rebuttal-options">
              ${c.rebuttal.options
                .map(
                  (opt, idx) => `
                  <button class="rebuttal-opt-btn" data-rebuttal-id="${opt.id}">
                    <strong>[${idx + 1}]</strong> ${opt.text}
                  </button>
                `
                )
                .join('')}
            </div>
          </div>
        </div>
      `;
    }

    if (this.screen === 'summary') {
      const bridgeInfo = BRIDGE_LABELS[c.correctBridge];
      const hasNext = this.caseIndex + 1 < CASES.length;
      return `
        <div class="overlay-backdrop">
          <div class="modal-folio">
            <div class="title-hero">
              <img src="assets/sprites/bridge_seal.png" alt="Sealed Ruling" class="title-seal" style="width:72px;height:72px;" />
              <div>
                <div class="title-kicker">Case ${c.number} Ruling Published</div>
                <h2 style="font-size:24px;line-height:1.15;">${bridgeInfo.title}</h2>
                <div style="font-size:13px;color:#545d66;margin-top:3px;">${this.lastRebuttalResult}</div>
              </div>
            </div>
            <div class="summary-callout">
              <strong>Why this bridge fits strictly based on Author 2’s findings:</strong><br />
              ${c.bridgeExplanation}
            </div>
            <div class="summary-stats">
              <div class="summary-stat-box"><span>Case Points</span><strong>+${this.lastCaseScore}</strong></div>
              <div class="summary-stat-box"><span>Total Score</span><strong>${this.score}</strong></div>
              <div class="summary-stat-box"><span>Accuracy</span><strong>${this.getAccuracy()}%</strong></div>
            </div>
            <div class="modal-footer">
              <span style="font-family:SpaceMono,monospace;font-size:11px;color:#545d66;">
                Credibility Seals Remaining: ${this.lives}/${this.maxLives}
              </span>
              <button class="primary-btn emerald" data-action="next-case">
                ${hasNext ? `Next Case (${this.caseIndex + 2}/${CASES.length})` : 'View Editorial Honors'}
              </button>
            </div>
          </div>
        </div>
      `;
    }

    if (this.screen === 'victory' || this.screen === 'gameover') {
      const isWin = this.screen === 'victory';
      return `
        <div class="overlay-backdrop">
          <div class="modal-folio">
            <div class="title-hero">
              <img src="${
                isWin ? 'assets/sprites/bridge_seal.png' : 'assets/sprites/reviewer_badge.png'
              }" alt="Final Editorial Emblem" class="title-seal" />
              <div>
                <div class="title-kicker">${isWin ? 'Issue Volume Complete' : 'Editorial Bench Closed'}</div>
                <h2 style="font-size:28px;line-height:1.12;">
                  ${isWin ? 'Senior Peer-Review Editor!' : 'Credibility Depleted'}
                </h2>
                <p class="title-sub">
                  ${
                    isWin
                      ? 'You synthesized all 5 paired scholarly abstracts, navigated methodology clashes, and defended your rulings against Reviewer 3.'
                      : 'Reviewer 3 overturned your final credibility seal. Reset the bench to sharpen your cross-text precision.'
                  }
                </p>
              </div>
            </div>
            <div class="summary-stats">
              <div class="summary-stat-box"><span>Final Score</span><strong>${this.score}</strong></div>
              <div class="summary-stat-box"><span>Best Score</span><strong>${this.bestScore}</strong></div>
              <div class="summary-stat-box"><span>Accuracy</span><strong>${this.getAccuracy()}%</strong></div>
            </div>
            <div class="modal-footer">
              <span style="font-family:SpaceMono,monospace;font-size:11px;color:#545d66;">
                Cases Reviewed: ${this.caseIndex + (isWin ? 1 : 0)}/${CASES.length}
              </span>
              <button class="primary-btn" data-action="restart-game">Play Again</button>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  private bindEvents(): void {
    // Primary action buttons
    this.uiRoot.querySelector('[data-action="start-game"]')?.addEventListener('click', () => {
      this.startNewGame();
    });
    this.uiRoot.querySelector('[data-action="restart-game"]')?.addEventListener('click', () => {
      this.startNewGame();
    });
    this.uiRoot.querySelector('[data-action="next-case"]')?.addEventListener('click', () => {
      this.advanceFromSummary();
    });
    this.uiRoot.querySelector('[data-action="mute"]')?.addEventListener('click', () => {
      this.audio.initAndUnlock();
      this.audio.toggleMute();
      this.updateMuteBtn();
    });
    this.uiRoot.querySelector('[data-action="lock-links"]')?.addEventListener('click', () => {
      this.lockEvidenceLinks();
    });
    this.uiRoot.querySelector('[data-action="stamp-ruling"]')?.addEventListener('click', () => {
      this.submitBridge();
    });

    // Phase 1: Abstract clickable spans
    this.uiRoot.querySelectorAll<HTMLElement>('[data-seg-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const segId = el.dataset.segId || '';
        const role = el.dataset.segRole || 'neutral';
        this.handleSegmentClick(segId, role, el);
      });
    });

    // Phase 2: Data chips (drag + tap) & Claim slots (drop + tap)
    this.uiRoot.querySelectorAll<HTMLElement>('[data-chip-id]').forEach((chipEl) => {
      const chipId = chipEl.dataset.chipId || '';
      chipEl.addEventListener('click', () => this.selectDataChip(chipId));
      chipEl.addEventListener('dragstart', (e) => {
        e.dataTransfer?.setData('text/plain', `chip:${chipId}`);
        this.selectedDataId = chipId;
      });
    });

    this.uiRoot.querySelectorAll<HTMLElement>('[data-claim-id]').forEach((slotEl) => {
      const claimId = slotEl.dataset.claimId || '';
      slotEl.addEventListener('click', () => {
        if (this.selectedDataId) {
          this.tryLinkDataToClaim(this.selectedDataId, claimId, slotEl);
        }
      });
      slotEl.addEventListener('dragover', (e) => {
        if (this.phase === 'link') {
          e.preventDefault();
          slotEl.classList.add('drag-over');
        }
      });
      slotEl.addEventListener('dragleave', () => slotEl.classList.remove('drag-over'));
      slotEl.addEventListener('drop', (e) => {
        e.preventDefault();
        slotEl.classList.remove('drag-over');
        const payload = e.dataTransfer?.getData('text/plain') || '';
        const dataId = payload.startsWith('chip:') ? payload.slice(5) : this.selectedDataId;
        if (dataId) this.tryLinkDataToClaim(dataId, claimId, slotEl);
      });
    });

    // Evidence overlap slider
    const slider = this.uiRoot.querySelector<HTMLInputElement>('[data-action="slider"]');
    slider?.addEventListener('input', () => {
      this.handleSliderInput(Number(slider.value));
    });

    // Phase 3: Candidate cards & Reject tray
    this.uiRoot.querySelectorAll<HTMLElement>('[data-cand-id]').forEach((cardEl) => {
      const cardId = cardEl.dataset.candId || '';
      cardEl.addEventListener('dragstart', (e) => {
        e.dataTransfer?.setData('text/plain', `cand:${cardId}`);
      });
    });

    this.uiRoot.querySelectorAll<HTMLElement>('[data-reject-id]').forEach((btnEl) => {
      btnEl.addEventListener('click', (e) => {
        e.stopPropagation();
        const cardId = btnEl.dataset.rejectId || '';
        this.discardCandidate(cardId);
      });
    });

    const trayEl = this.uiRoot.querySelector<HTMLElement>('[data-drop="reject-tray"]');
    trayEl?.addEventListener('dragover', (e) => {
      e.preventDefault();
      trayEl.classList.add('drag-over');
    });
    trayEl?.addEventListener('dragleave', () => trayEl.classList.remove('drag-over'));
    trayEl?.addEventListener('drop', (e) => {
      e.preventDefault();
      trayEl.classList.remove('drag-over');
      const payload = e.dataTransfer?.getData('text/plain') || '';
      if (payload.startsWith('cand:')) {
        this.discardCandidate(payload.slice(5));
      }
    });

    // Phase 4: Relationship Bridge buttons
    this.uiRoot.querySelectorAll<HTMLElement>('[data-bridge]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = btn.dataset.bridge as BridgeType | undefined;
        if (b) this.selectBridge(b);
      });
    });

    // Phase 5: Rebuttal options
    this.uiRoot.querySelectorAll<HTMLElement>('[data-rebuttal-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.rebuttalId || '';
        this.answerRebuttal(id);
      });
    });
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.onKeyDownBound);
    this.unsubscribeAutoSave?.();
  }
}
