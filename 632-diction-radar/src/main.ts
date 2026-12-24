import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { RadarAudio } from './audio';
import { PASSAGES, TONE_MAP, TONES, parsePassageTokens } from './data/passages';
import { BackdropRadar, ToneWheelCanvas } from './radarCanvas';
import type {
  GameScreen,
  PassageResult,
  PassageToken,
  SavedStats,
  ToneId,
} from './types';

const STORAGE_KEY = 'diction_radar_stats_v1';
const DEFAULT_STATS: SavedStats = {
  schemaVersion: 1,
  bestScore: 0,
  runsCompleted: 0,
  masteredTones: [],
};

class DictionRadarApp {
  private audio = new RadarAudio();
  private backdrop: BackdropRadar;
  private wheel: ToneWheelCanvas;

  private screen: GameScreen = 'title';
  private paused = false;
  private rafId = 0;
  private lastTime = 0;

  // Run state
  private passageIndex = 0;
  private tokens: PassageToken[] = [];
  private pivotGroupId = -1;
  private pivotText = '';
  private selectedGroupId: number | null = null;
  private pivotConfirmed = false;
  private selectedTone: ToneId | null = null;
  private hoveredTone: ToneId | null = null;
  private locked = false;

  private score = 0;
  private multiplier = 1;
  private totalAttempts = 0;
  private correctLocks = 0;
  private currentPassageAttempts = 0;
  private results: PassageResult[] = [];
  private savedStats: SavedStats = { ...DEFAULT_STATS };

  // Gamepad polling state
  private lastGamepadNav = 0;
  private lastGamepadA = false;

  // DOM refs
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private bestScoreBadge = document.getElementById('best-score-badge') as HTMLElement;
  private startBtn = document.getElementById('start-btn') as HTMLButtonElement;
  private hudBar = document.getElementById('hud-bar') as HTMLElement;
  private labGrid = document.getElementById('lab-grid') as HTMLElement;
  private hudPassage = document.getElementById('hud-passage') as HTMLElement;
  private progressTicks = document.getElementById('progress-ticks') as HTMLElement;
  private hudMultiplier = document.getElementById('hud-multiplier') as HTMLElement;
  private meterPips = document.getElementById('meter-pips') as HTMLElement;
  private hudAccuracy = document.getElementById('hud-accuracy') as HTMLElement;
  private hudScore = document.getElementById('hud-score') as HTMLElement;
  private muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;

  private folioPanel = document.getElementById('folio-panel') as HTMLElement;
  private folioTitle = document.getElementById('folio-title') as HTMLElement;
  private folioSource = document.getElementById('folio-source') as HTMLElement;
  private openingToneEl = document.getElementById('opening-tone') as HTMLElement;
  private scanPrompt = document.getElementById('scan-prompt') as HTMLElement;
  private passageBody = document.getElementById('passage-body') as HTMLElement;
  private selectionChip = document.getElementById('selection-chip') as HTMLElement;
  private feedbackBox = document.getElementById('feedback-box') as HTMLElement;
  private feedbackTitle = document.getElementById('feedback-title') as HTMLElement;
  private feedbackText = document.getElementById('feedback-text') as HTMLElement;
  private revealBtn = document.getElementById('reveal-btn') as HTMLButtonElement;
  private nextBtn = document.getElementById('next-btn') as HTMLButtonElement;

  private wheelStatus = document.getElementById('wheel-status') as HTMLElement;
  private toneName = document.getElementById('tone-name') as HTMLElement;
  private toneTag = document.getElementById('tone-tag') as HTMLElement;
  private toneDef = document.getElementById('tone-def') as HTMLElement;
  private lockBtn = document.getElementById('lock-btn') as HTMLButtonElement;

  private summaryOverlay = document.getElementById('summary-overlay') as HTMLElement;
  private summarySubtitle = document.getElementById('summary-subtitle') as HTMLElement;
  private sumScore = document.getElementById('sum-score') as HTMLElement;
  private sumAccuracy = document.getElementById('sum-accuracy') as HTMLElement;
  private sumBest = document.getElementById('sum-best') as HTMLElement;
  private lexiconGrid = document.getElementById('lexicon-grid') as HTMLElement;
  private playAgainBtn = document.getElementById('play-again-btn') as HTMLButtonElement;

  constructor() {
    const bgCanvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    const wheelCanvas = document.getElementById('wheel-canvas') as HTMLCanvasElement;

    this.backdrop = new BackdropRadar(bgCanvas);
    this.wheel = new ToneWheelCanvas(wheelCanvas, {
      onSelectTone: (tone) => this.selectTone(tone),
      onHoverTone: (tone) => this.hoverTone(tone),
      onLockClick: () => this.attemptLock(),
    });

    this.bindUI();
    this.registerWindowHandle();
    void this.initAsync();
    this.startLoop();
  }

  private async initAsync(): Promise<void> {
    // Load audio & saved stats concurrently
    await Promise.all([
      this.audio.init(),
      this.hydrateStats(),
      document.fonts?.ready ?? Promise.resolve(),
    ]);
    this.updateMuteIcon();
    this.wheel.resize();
  }

  private async hydrateStats(): Promise<void> {
    try {
      const raw = await loadState<SavedStats>(STORAGE_KEY, DEFAULT_STATS);
      if (raw && typeof raw === 'object') {
        this.savedStats = {
          schemaVersion: 1,
          bestScore: Number.isFinite(raw.bestScore) ? raw.bestScore : 0,
          runsCompleted: Number.isFinite(raw.runsCompleted) ? raw.runsCompleted : 0,
          masteredTones: Array.isArray(raw.masteredTones) ? raw.masteredTones : [],
        };
      }
    } catch {
      this.savedStats = { ...DEFAULT_STATS };
    }
    if (this.savedStats.bestScore > 0) {
      this.bestScoreBadge.textContent = `Best Score: ${this.savedStats.bestScore.toLocaleString()}`;
      this.bestScoreBadge.classList.remove('hidden');
    }
  }

  private bindUI(): void {
    const unlockOnce = () => {
      this.audio.unlockAndStartBgm();
    };

    this.startBtn.addEventListener('click', () => {
      unlockOnce();
      this.audio.play('select');
      this.startNewRun();
    });

    this.playAgainBtn.addEventListener('click', () => {
      unlockOnce();
      this.audio.play('select');
      this.startNewRun();
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.updateMuteIcon(muted);
    });

    this.lockBtn.addEventListener('click', () => {
      unlockOnce();
      this.attemptLock();
    });

    this.nextBtn.addEventListener('click', () => {
      unlockOnce();
      this.audio.play('select');
      this.advancePassage();
    });

    this.revealBtn.addEventListener('click', () => {
      unlockOnce();
      this.revealAndLock();
    });

    // Keyboard shortcuts for desktop accessibility
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        unlockOnce();
        this.startNewRun();
        return;
      }
      if (this.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        unlockOnce();
        this.startNewRun();
        return;
      }
      if (this.screen !== 'playing') return;

      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        this.cycleTone(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        this.cycleTone(-1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (this.locked) {
          this.advancePassage();
        } else {
          this.attemptLock();
        }
      } else if (e.key === 'm' || e.key === 'M') {
        const muted = this.audio.toggleMute();
        this.updateMuteIcon(muted);
      }
    });

    window.addEventListener('resize', () => {
      this.backdrop.resize();
      this.wheel.resize();
    });

    // Adaptive touch/desktop copy
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.scanPrompt.textContent = 'Tap the tonal pivot phrase in the passage';
    }
  }

  private updateMuteIcon(muted = this.audio.isMuted()): void {
    this.muteBtn.innerHTML = muted
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    this.muteBtn.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
  }

  private startNewRun(): void {
    this.screen = 'playing';
    this.passageIndex = 0;
    this.score = 0;
    this.multiplier = 1;
    this.totalAttempts = 0;
    this.correctLocks = 0;
    this.results = [];

    this.titleOverlay.classList.add('hidden');
    this.summaryOverlay.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.labGrid.classList.remove('hidden');

    this.loadPassage(0);
    // Ensure wheel canvas measures accurately after becoming visible
    requestAnimationFrame(() => this.wheel.resize());
  }

  private loadPassage(index: number): void {
    this.passageIndex = index;
    const passage = PASSAGES[index];
    const parsed = parsePassageTokens(passage);
    this.tokens = parsed.tokens;
    this.pivotGroupId = parsed.pivotGroupId;
    this.pivotText = parsed.pivotText;

    this.selectedGroupId = null;
    this.pivotConfirmed = false;
    this.selectedTone = null;
    this.hoveredTone = null;
    this.locked = false;
    this.currentPassageAttempts = 0;

    this.folioTitle.textContent = passage.title;
    this.folioSource.textContent = passage.source;
    this.openingToneEl.textContent = passage.openingTone;
    this.folioPanel.classList.remove('flash-error', 'flash-success');

    this.feedbackBox.classList.remove('visible', 'hint', 'success');
    this.nextBtn.classList.add('hidden');
    this.revealBtn.classList.add('hidden');

    this.renderPassageTokens();
    this.updateSelectionUI();
    this.updateToneReadout(null);
    this.updateHUD();
    this.syncWheelState();
  }

  private renderPassageTokens(): void {
    this.passageBody.innerHTML = '';
    const frag = document.createDocumentFragment();

    this.tokens.forEach((tok, idx) => {
      const span = document.createElement('span');
      span.className = 'p-word';
      span.dataset.groupId = String(tok.groupId);
      span.textContent = tok.text;

      span.addEventListener('click', () => {
        if (this.locked || this.pivotConfirmed) return;
        this.audio.unlockAndStartBgm();
        this.selectWordGroup(tok.groupId);
      });

      span.addEventListener('mouseenter', () => {
        if (this.locked || this.pivotConfirmed) return;
        this.audio.play('hover', { volume: 0.25 });
      });

      frag.appendChild(span);
      if (idx < this.tokens.length - 1) {
        frag.appendChild(document.createTextNode(' '));
      }
    });

    this.passageBody.appendChild(frag);
  }

  private selectWordGroup(groupId: number): void {
    this.selectedGroupId = groupId;
    this.audio.play('select', { rate: 1.0, jitter: 0.04 });
    this.highlightPassageSelection();
    this.updateSelectionUI();
    this.syncWheelState();
  }

  private highlightPassageSelection(): void {
    const spans = this.passageBody.querySelectorAll<HTMLSpanElement>('.p-word');
    spans.forEach((span) => {
      const gid = Number(span.dataset.groupId);
      span.classList.toggle('locked', this.locked);
      if (this.pivotConfirmed && gid === this.pivotGroupId) {
        span.classList.remove('selected');
        span.classList.add('pivot-confirmed');
      } else {
        span.classList.remove('pivot-confirmed');
        span.classList.toggle('selected', this.selectedGroupId === gid);
      }
    });
  }

  private getSelectedPhraseText(): string | null {
    if (this.selectedGroupId === null) return null;
    const words = this.tokens
      .filter((t) => t.groupId === this.selectedGroupId)
      .map((t) => t.text);
    return words.length > 0 ? words.join(' ').replace(/^["'“]+|["'”,.;:!?]+$/g, '') : null;
  }

  private updateSelectionUI(): void {
    const phrase = this.getSelectedPhraseText();
    if (phrase) {
      const statusSuffix = this.pivotConfirmed ? ' ✓ (Confirmed)' : '';
      this.selectionChip.innerHTML = `Pivot Diction: <strong>“${phrase}”</strong>${statusSuffix}`;
    } else {
      this.selectionChip.innerHTML = `Pivot Diction: <strong>None selected</strong>`;
    }

    const ready = this.selectedGroupId !== null && this.selectedTone !== null && !this.locked;
    this.lockBtn.disabled = !ready;
    this.wheelStatus.textContent = this.locked
      ? 'Locked'
      : ready
        ? 'Ready to Lock'
        : this.selectedTone
          ? TONE_MAP[this.selectedTone].label
          : 'Dial Descriptor';
  }

  private selectTone(tone: ToneId): void {
    if (this.locked) return;
    this.audio.unlockAndStartBgm();
    if (this.selectedTone !== tone) {
      this.selectedTone = tone;
      this.audio.play('wheel', { volume: 0.55, jitter: 0.05 });
    }
    this.updateToneReadout(tone);
    this.updateSelectionUI();
    this.syncWheelState();
  }

  private hoverTone(tone: ToneId | null): void {
    this.hoveredTone = tone;
    if (tone) {
      this.audio.play('hover', { volume: 0.2 });
    }
    this.updateToneReadout(tone ?? this.selectedTone);
  }

  private cycleTone(dir: 1 | -1): void {
    if (this.locked) return;
    const currIdx =
      this.selectedTone === null
        ? dir > 0
          ? -1
          : 0
        : TONES.findIndex((t) => t.id === this.selectedTone);
    const nextIdx = (currIdx + dir + TONES.length) % TONES.length;
    this.selectTone(TONES[nextIdx].id);
  }

  private updateToneReadout(toneId: ToneId | null): void {
    if (!toneId) {
      this.toneName.textContent = 'Select a Tone';
      this.toneName.style.color = 'var(--gold)';
      this.toneTag.textContent = 'AP / SAT LEXICON';
      this.toneDef.textContent =
        'Click or drag around the radial wheel to inspect nuanced literary tone descriptors.';
      return;
    }
    const desc = TONE_MAP[toneId];
    this.toneName.textContent = desc.label;
    this.toneName.style.color = desc.accent;
    this.toneTag.textContent = desc.shortTag;
    this.toneDef.textContent = desc.definition;
  }

  private syncWheelState(): void {
    const canLock = this.selectedGroupId !== null && this.selectedTone !== null && !this.locked;
    this.wheel.setState({
      selectedTone: this.selectedTone,
      canLock,
      locked: this.locked,
    });
  }

  private attemptLock(): void {
    if (this.locked || this.selectedGroupId === null || this.selectedTone === null) return;

    const passage = PASSAGES[this.passageIndex];
    this.totalAttempts += 1;
    this.currentPassageAttempts += 1;

    const pivotMatch = this.selectedGroupId === this.pivotGroupId;
    const toneMatch = this.selectedTone === passage.targetTone;

    if (pivotMatch && toneMatch) {
      // Exact lock!
      this.locked = true;
      this.pivotConfirmed = true;
      this.correctLocks += 1;

      const firstTry = this.currentPassageAttempts === 1;
      const basePoints = 250 * this.multiplier;
      const bonus = firstTry ? 100 : 0;
      const earned = basePoints + bonus;
      this.score += earned;

      // Advance stylistic multiplier up to 4x
      this.multiplier = Math.min(4, this.multiplier + 1);

      const toneDesc = TONE_MAP[passage.targetTone];
      this.audio.play('lockSuccess', { volume: 0.85 });
      this.wheel.triggerSuccessPulse(toneDesc.accent);
      this.backdrop.triggerSuccessPulse(toneDesc.accent);
      navigator.vibrate?.(18);

      this.folioPanel.classList.remove('flash-error');
      this.folioPanel.classList.add('flash-success');

      this.results.push({
        passageId: passage.id,
        targetTone: passage.targetTone,
        pivotText: this.pivotText,
        attempts: this.currentPassageAttempts,
        firstTry,
        pointsEarned: earned,
        revealed: false,
      });

      this.feedbackBox.className = 'feedback-box visible success';
      this.feedbackTitle.textContent = `LOCK CONFIRMED · ${toneDesc.label.toUpperCase()} (+${earned} PTS)`;
      this.feedbackText.textContent = passage.breakdown;

      this.revealBtn.classList.add('hidden');
      this.nextBtn.textContent =
        this.passageIndex < PASSAGES.length - 1 ? 'Next Passage →' : 'View Editorial Dossier →';
      this.nextBtn.classList.remove('hidden');

      this.highlightPassageSelection();
      this.updateSelectionUI();
      this.updateHUD();
      this.syncWheelState();
      return;
    }

    // Incorrect lock: drain stylistic multiplier & show targeted diagnostic hint
    this.multiplier = Math.max(1, this.multiplier - 1);
    this.audio.play('lockError', { volume: 0.8 });
    this.wheel.triggerErrorFlash();
    this.backdrop.triggerErrorFlash();
    navigator.vibrate?.([25, 30, 25]);

    this.folioPanel.classList.remove('flash-success');
    this.folioPanel.classList.add('flash-error');
    window.setTimeout(() => this.folioPanel.classList.remove('flash-error'), 420);

    this.feedbackBox.className = 'feedback-box visible hint';
    if (pivotMatch && !toneMatch) {
      this.pivotConfirmed = true;
      this.highlightPassageSelection();
      this.feedbackTitle.textContent = 'PIVOT CONFIRMED · RECALIBRATE TONE';
      this.feedbackText.textContent = passage.toneHint;
    } else if (!pivotMatch && toneMatch) {
      this.feedbackTitle.textContent = 'TONE REGISTER MATCHES · RESCAN DICTION';
      this.feedbackText.textContent = passage.pivotHint;
    } else {
      this.feedbackTitle.textContent = 'SIGNAL MISMATCH · STYLISTIC METER DRAINED';
      this.feedbackText.textContent = `${passage.pivotHint} Then match the shift on the radial wheel.`;
    }

    if (this.currentPassageAttempts >= 3) {
      this.revealBtn.classList.remove('hidden');
    }

    this.updateSelectionUI();
    this.updateHUD();
    this.syncWheelState();
  }

  private revealAndLock(): void {
    if (this.locked) return;
    const passage = PASSAGES[this.passageIndex];
    this.locked = true;
    this.pivotConfirmed = true;
    this.selectedGroupId = this.pivotGroupId;
    this.selectedTone = passage.targetTone;
    this.multiplier = 1;

    const toneDesc = TONE_MAP[passage.targetTone];
    this.audio.play('select');
    this.updateToneReadout(passage.targetTone);

    this.results.push({
      passageId: passage.id,
      targetTone: passage.targetTone,
      pivotText: this.pivotText,
      attempts: this.currentPassageAttempts,
      firstTry: false,
      pointsEarned: 0,
      revealed: true,
    });

    this.feedbackBox.className = 'feedback-box visible success';
    this.feedbackTitle.textContent = `EDITORIAL KEY · ${toneDesc.label.toUpperCase()}`;
    this.feedbackText.textContent = passage.breakdown;

    this.revealBtn.classList.add('hidden');
    this.nextBtn.textContent =
      this.passageIndex < PASSAGES.length - 1 ? 'Next Passage →' : 'View Editorial Dossier →';
    this.nextBtn.classList.remove('hidden');

    this.highlightPassageSelection();
    this.updateSelectionUI();
    this.updateHUD();
    this.syncWheelState();
  }

  private advancePassage(): void {
    if (this.passageIndex + 1 < PASSAGES.length) {
      this.loadPassage(this.passageIndex + 1);
    } else {
      void this.finishRun();
    }
  }

  private getAccuracyPercent(): number {
    if (this.totalAttempts === 0) return 100;
    return Math.round((this.correctLocks / this.totalAttempts) * 100);
  }

  private updateHUD(): void {
    const num = String(this.passageIndex + 1).padStart(2, '0');
    const total = String(PASSAGES.length).padStart(2, '0');
    this.hudPassage.textContent = `${num} / ${total}`;
    this.hudMultiplier.textContent = `${this.multiplier.toFixed(1)}×`;
    this.hudAccuracy.textContent = `${this.getAccuracyPercent()}%`;
    this.hudScore.textContent = this.score.toLocaleString();

    // Progress ticks
    this.progressTicks.innerHTML = '';
    for (let i = 0; i < PASSAGES.length; i++) {
      const tick = document.createElement('span');
      tick.className = 'progress-tick';
      if (i < this.passageIndex || (i === this.passageIndex && this.locked)) {
        tick.classList.add('done');
      } else if (i === this.passageIndex) {
        tick.classList.add('current');
      }
      this.progressTicks.appendChild(tick);
    }

    // Stylistic meter pips (1x..4x)
    const pips = this.meterPips.querySelectorAll('.meter-pip');
    pips.forEach((pip, idx) => {
      pip.classList.toggle('active', idx < this.multiplier);
    });
  }

  private async finishRun(): Promise<void> {
    this.screen = 'gameover';
    this.audio.play('complete', { volume: 0.85 });

    const accuracy = this.getAccuracyPercent();
    const masteredSet = new Set<ToneId>(this.savedStats.masteredTones);
    for (const r of this.results) {
      if (!r.revealed) masteredSet.add(r.targetTone);
    }

    this.savedStats = {
      schemaVersion: 1,
      bestScore: Math.max(this.savedStats.bestScore, this.score),
      runsCompleted: this.savedStats.runsCompleted + 1,
      masteredTones: Array.from(masteredSet),
    };

    try {
      await saveState(STORAGE_KEY, this.savedStats);
    } catch {
      // Ignore storage failures in sandboxed preview
    }

    this.sumScore.textContent = this.score.toLocaleString();
    this.sumAccuracy.textContent = `${accuracy}%`;
    this.sumBest.textContent = this.savedStats.bestScore.toLocaleString();

    const firstTryCount = this.results.filter((r) => r.firstTry).length;
    this.summarySubtitle.textContent = `You detected ${firstTryCount} of ${PASSAGES.length} tonal shifts on the first lock.`;

    this.lexiconGrid.innerHTML = '';
    for (const r of this.results) {
      const tone = TONE_MAP[r.targetTone];
      const item = document.createElement('div');
      item.className = `lex-item${r.firstTry ? ' mastered' : ''}`;
      item.innerHTML = `
        <div class="lex-head">
          <span style="color: ${tone.accent}">${tone.label}</span>
          <span style="font-size: 11px; color: ${r.firstTry ? '#2dd4bf' : '#94a3b8'}">${r.firstTry ? '★ 1st Lock' : r.revealed ? 'Reviewed' : 'Locked'}</span>
        </div>
        <div class="lex-pivot">“${r.pivotText}”</div>
      `;
      this.lexiconGrid.appendChild(item);
    }

    this.summaryOverlay.classList.remove('hidden');
  }

  private pollGamepad(now: number): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const ax = pad.axes[0] ?? 0;
    const dLeft = pad.buttons[14]?.pressed;
    const dRight = pad.buttons[15]?.pressed;
    const aBtn = Boolean(pad.buttons[0]?.pressed);

    if (now - this.lastGamepadNav > 220) {
      if (ax > 0.55 || dRight) {
        this.lastGamepadNav = now;
        if (this.screen === 'playing') this.cycleTone(1);
      } else if (ax < -0.55 || dLeft) {
        this.lastGamepadNav = now;
        if (this.screen === 'playing') this.cycleTone(-1);
      }
    }

    if (aBtn && !this.lastGamepadA) {
      this.audio.unlockAndStartBgm();
      if (this.screen === 'title' || this.screen === 'gameover') {
        this.startNewRun();
      } else if (this.screen === 'playing') {
        if (this.locked) this.advancePassage();
        else this.attemptLock();
      }
    }
    this.lastGamepadA = aBtn;
  }

  private step(dt: number): void {
    this.backdrop.update(dt);
    this.wheel.update(dt);
    this.backdrop.render();
    this.wheel.render();
  }

  private startLoop(): void {
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      if (this.paused) {
        this.lastTime = now;
        return;
      }
      const dt = this.lastTime === 0 ? 0.016 : Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.pollGamepad(now);
      this.step(dt);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return {
          screen: self.screen,
          score: self.score,
          lives: 3,
          passageIndex: self.passageIndex,
          totalPassages: PASSAGES.length,
          multiplier: self.multiplier,
          accuracy: self.getAccuracyPercent(),
          selectedGroupId: self.selectedGroupId,
          selectedTone: self.selectedTone,
          locked: self.locked,
          player: {
            selectedWord: self.getSelectedPhraseText(),
            selectedTone: self.selectedTone,
            multiplier: self.multiplier,
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
    };
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.audio.dispose();
  }
}

new DictionRadarApp();
