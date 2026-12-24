import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { ACTS, TOTAL_LINES } from './data/acts';
import { TheaterAudio } from './audio';
import { StageRenderer } from './stageRenderer';
import type { GameHandle, GameStateSnapshot, LinePhase, PoeticLine, ScreenState, SyntaxClause } from './types';

interface SavedRecords {
  bestScore: number;
}

class LanternPentameterGame {
  private renderer: StageRenderer;
  private audio: TheaterAudio;

  // Core game state
  private screen: ScreenState = 'title';
  private actIndex = 0;
  private lineIndex = 0;
  private phase: LinePhase = 'syntax';
  private score = 0;
  private bestScore = 0;
  private streak = 0;
  private bestStreak = 0;
  private unlockedNotes = 0;
  private trocheesSpotted = 0;
  private paused = false;

  // Per-line runtime state
  private currentClauses: SyntaxClause[] = [];
  private selectedClauseIdx = 0;
  private tappedBeats = new Set<number>();
  private offbeatTapsThisLine = 0;
  private rhythmPulseIndex = 0;
  private rhythmPulseAccum = 0;
  private autoLockTimer: number | null = null;

  // Dragging state for tactile Number Line Slider
  private dragClauseIdx: number | null = null;
  private dragStartX = 0;

  // Gamepad polling state
  private lastPadButtons: boolean[] = [];
  private padCooldown = 0;
  private focusedSyllable = 0;

  // Animation loop
  private rafId = 0;
  private lastFrameMs = 0;

  // DOM elements
  private hudBar = document.getElementById('hud-bar') as HTMLElement;
  private hudAct = document.getElementById('hud-act') as HTMLElement;
  private hudScore = document.getElementById('hud-score') as HTMLElement;
  private hudStreak = document.getElementById('hud-streak') as HTMLElement;
  private btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private bookShell = document.getElementById('promptbook-shell') as HTMLElement;
  private promptbook = document.getElementById('promptbook') as HTMLElement;
  private folioLabel = document.getElementById('folio-label') as HTMLElement;
  private trocheeAlert = document.getElementById('trochee-alert') as HTMLElement;
  private originalLineEl = document.getElementById('original-line') as HTMLElement;

  private phaseSyntaxCard = document.getElementById('phase-syntax') as HTMLElement;
  private waxSealImg = document.getElementById('wax-seal-img') as HTMLImageElement;
  private syntaxBadge = document.getElementById('syntax-badge') as HTMLElement;
  private clauseTrack = document.getElementById('clause-track') as HTMLElement;
  private numberAxis = document.getElementById('number-axis') as HTMLElement;
  private syntaxSlider = document.getElementById('syntax-slider') as HTMLInputElement;
  private btnSlideLeft = document.getElementById('btn-slide-left') as HTMLButtonElement;
  private btnSlideRight = document.getElementById('btn-slide-right') as HTMLButtonElement;
  private svoPreviewText = document.getElementById('svo-preview-text') as HTMLElement;

  private phaseRhythmCard = document.getElementById('phase-rhythm') as HTMLElement;
  private rhythmBadge = document.getElementById('rhythm-badge') as HTMLElement;
  private rhythmFeet = document.getElementById('rhythm-feet') as HTMLElement;
  private rhythmMsg = document.getElementById('rhythm-msg') as HTMLElement;
  private rhythmCount = document.getElementById('rhythm-count') as HTMLElement;

  private marginBox = document.getElementById('margin-box') as HTMLElement;
  private btnNext = document.getElementById('btn-next') as HTMLButtonElement;

  private overlayTitle = document.getElementById('overlay-title') as HTMLElement;
  private overlayAct = document.getElementById('overlay-act') as HTMLElement;
  private overlayGameover = document.getElementById('overlay-gameover') as HTMLElement;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnNextAct = document.getElementById('btn-next-act') as HTMLButtonElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;

  private actFinaleTitle = document.getElementById('act-finale-title') as HTMLElement;
  private actFinaleSub = document.getElementById('act-finale-sub') as HTMLElement;
  private finaleScore = document.getElementById('finale-score') as HTMLElement;
  private finaleNotes = document.getElementById('finale-notes') as HTMLElement;
  private finaleStreak = document.getElementById('finale-streak') as HTMLElement;

  private endScore = document.getElementById('end-score') as HTMLElement;
  private endNotes = document.getElementById('end-notes') as HTMLElement;
  private endTrochees = document.getElementById('end-trochees') as HTMLElement;

  constructor() {
    const canvas = document.getElementById('stage-canvas') as HTMLCanvasElement;
    this.renderer = new StageRenderer(canvas);
    this.audio = new TheaterAudio();
    void this.audio.preload();

    void loadState<SavedRecords>('lantern_pentameter_records', { bestScore: 0 }).then((rec) => {
      this.bestScore = rec.bestScore || 0;
    });

    this.bindEvents();
    this.updateMuteLabel();
    this.registerWindowHandle();

    // Wait for fonts gently, start animation loop immediately
    this.lastFrameMs = performance.now();
    this.loop(this.lastFrameMs);
  }

  private getCurrentLine(): PoeticLine {
    return ACTS[this.actIndex].lines[this.lineIndex];
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.renderer.resize());

    // Start CTA (and tapping title overlay card starts cleanly)
    this.btnStart.addEventListener('click', (e) => {
      e.stopPropagation();
      this.startGame();
    });
    this.overlayTitle.addEventListener('click', (e) => {
      if (this.screen === 'title' && e.target === this.overlayTitle) {
        this.startGame();
      }
    });

    this.btnNextAct.addEventListener('click', () => this.advanceToNextAct());
    this.btnReplay.addEventListener('click', () => this.startGame());
    this.btnNext.addEventListener('click', () => this.advanceLine());

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    this.btnHint.addEventListener('click', () => this.applyHint());

    // Number Line Slider controls
    this.syntaxSlider.addEventListener('input', () => {
      if (this.phase !== 'syntax') return;
      const targetPos = Number(this.syntaxSlider.value) - 1;
      if (targetPos !== this.selectedClauseIdx) {
        this.moveClauseTo(this.selectedClauseIdx, targetPos);
      }
    });

    this.btnSlideLeft.addEventListener('click', () => {
      if (this.phase !== 'syntax') return;
      if (this.selectedClauseIdx > 0) {
        this.moveClauseTo(this.selectedClauseIdx, this.selectedClauseIdx - 1);
      }
    });

    this.btnSlideRight.addEventListener('click', () => {
      if (this.phase !== 'syntax') return;
      if (this.selectedClauseIdx < this.currentClauses.length - 1) {
        this.moveClauseTo(this.selectedClauseIdx, this.selectedClauseIdx + 1);
      }
    });

    // Keyboard support
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;

      if (this.phase === 'act_finale' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.advanceToNextAct();
        return;
      }

      if (this.phase === 'line_complete' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.advanceLine();
        return;
      }

      if (this.phase === 'syntax') {
        if (e.key === 'ArrowLeft' && this.selectedClauseIdx > 0) {
          e.preventDefault();
          this.moveClauseTo(this.selectedClauseIdx, this.selectedClauseIdx - 1);
        } else if (e.key === 'ArrowRight' && this.selectedClauseIdx < this.currentClauses.length - 1) {
          e.preventDefault();
          this.moveClauseTo(this.selectedClauseIdx, this.selectedClauseIdx + 1);
        } else if (e.key >= '1' && e.key <= '5') {
          const idx = Number(e.key) - 1;
          if (idx < this.currentClauses.length) {
            this.selectedClauseIdx = idx;
            this.renderSyntaxTrack();
          }
        }
      } else if (this.phase === 'rhythm') {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.focusedSyllable = (this.focusedSyllable + 9) % 10;
          this.highlightFocusedSyllable();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.focusedSyllable = (this.focusedSyllable + 1) % 10;
          this.highlightFocusedSyllable();
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.handleSyllableTap(this.focusedSyllable);
        }
      }
    });
  }

  private updateMuteLabel(): void {
    const muted = this.audio.isMuted();
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('parchmentSlide', { volume: 0.7 });

    this.screen = 'playing';
    this.actIndex = 0;
    this.lineIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.unlockedNotes = 0;
    this.trocheesSpotted = 0;
    this.paused = false;

    this.overlayTitle.classList.remove('visible');
    this.overlayAct.classList.remove('visible');
    this.overlayGameover.classList.remove('visible');
    this.hudBar.classList.add('visible');
    this.bookShell.classList.add('visible');
    this.renderer.setFootlightBlaze(false);

    this.loadLine();
  }

  private loadLine(): void {
    if (this.autoLockTimer !== null) {
      window.clearTimeout(this.autoLockTimer);
      this.autoLockTimer = null;
    }

    const line = this.getCurrentLine();
    this.phase = 'syntax';
    this.currentClauses = line.clauses.map((c) => ({ ...c }));
    this.selectedClauseIdx = 0;
    this.tappedBeats.clear();
    this.offbeatTapsThisLine = 0;
    this.rhythmPulseIndex = 0;
    this.rhythmPulseAccum = 0;
    this.focusedSyllable = 0;

    // Header & metadata
    this.folioLabel.textContent = line.sourceLabel;
    this.originalLineEl.textContent = `“${line.originalText}”`;
    if (line.trocheeFeet.length === 0) {
      this.trocheeAlert.textContent = 'Steady Iambic Heartbeat';
    } else if (line.trocheeFeet.length === 1) {
      this.trocheeAlert.textContent = '1 Trochaic Break Hidden';
    } else {
      this.trocheeAlert.textContent = `${line.trocheeFeet.length} Trochaic Breaks Hidden`;
    }

    // Reset cards
    this.phaseSyntaxCard.className = 'phase-card active';
    this.waxSealImg.classList.remove('stamped');
    this.syntaxBadge.className = 'phase-badge';
    this.syntaxBadge.textContent = 'Slide clauses into modern SVO order';

    this.phaseRhythmCard.className = 'phase-card locked';
    this.rhythmBadge.className = 'phase-badge';
    this.rhythmBadge.textContent = 'Tap all 5 stressed beats (DUM)';
    this.rhythmMsg.className = '';
    this.rhythmMsg.textContent = 'Seal the syntax above to awaken the 10-beat heartbeat.';
    this.rhythmCount.textContent = '0 / 5 DUM';

    // Reset margin note
    this.marginBox.className = 'margin-box';
    this.marginBox.innerHTML = `<span class="margin-locked-hint">Solve with 0–1 off-beat plinks to trigger an Ink-Spill Bonus and unlock the dramaturg’s secret annotation.</span>`;

    this.btnNext.disabled = true;
    this.btnNext.textContent = this.lineIndex === ACTS[this.actIndex].lines.length - 1 ? 'Light Footlights' : 'Next Line';

    this.renderSyntaxTrack();
    this.renderRhythmStrip();
    this.updateHud();
  }

  private renderSyntaxTrack(): void {
    const count = this.currentClauses.length;
    this.clauseTrack.style.setProperty('--clause-count', String(count));
    this.numberAxis.style.setProperty('--clause-count', String(count));

    this.syntaxSlider.min = '1';
    this.syntaxSlider.max = String(count);
    this.syntaxSlider.value = String(this.selectedClauseIdx + 1);
    this.syntaxSlider.disabled = this.phase !== 'syntax';
    this.btnSlideLeft.disabled = this.phase !== 'syntax' || this.selectedClauseIdx === 0;
    this.btnSlideRight.disabled = this.phase !== 'syntax' || this.selectedClauseIdx === count - 1;

    // Build role lookup by target SVO index
    const line = this.getCurrentLine();
    const roleByTarget = new Map<number, string>();
    for (const c of line.clauses) {
      roleByTarget.set(c.svoIndex, c.role);
    }

    // Render draggable/clickable clause tiles
    this.clauseTrack.innerHTML = '';
    this.currentClauses.forEach((clause, idx) => {
      const slot = document.createElement('div');
      slot.className = 'clause-slot';

      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'clause-tile';
      tile.textContent = clause.text;
      if (this.phase === 'syntax' && idx === this.selectedClauseIdx) {
        tile.classList.add('selected');
      }
      if (clause.svoIndex === idx) {
        tile.classList.add('in-place');
      }

      if (this.phase === 'syntax') {
        tile.addEventListener('pointerdown', (ev) => this.onClausePointerDown(ev, idx, tile));
      }

      slot.appendChild(tile);
      this.clauseTrack.appendChild(slot);
    });

    // Render Number Line Axis stops (1..N)
    this.numberAxis.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const stop = document.createElement('button');
      stop.type = 'button';
      stop.className = 'axis-stop';
      if (this.phase === 'syntax' && i === this.selectedClauseIdx) {
        stop.classList.add('active-stop');
      }
      stop.innerHTML = `<span class="axis-pip">${i + 1}</span><span class="axis-role">${roleByTarget.get(i) ?? ''}</span>`;
      stop.addEventListener('click', () => {
        if (this.phase !== 'syntax') return;
        if (i !== this.selectedClauseIdx) {
          this.moveClauseTo(this.selectedClauseIdx, i);
        }
      });
      this.numberAxis.appendChild(stop);
    }

    // Live modern SVO preview (use clean punctuated modernGloss once sealed)
    const sentence = this.phase === 'syntax' ? this.currentClauses.map((c) => c.text).join(' ') : line.modernGloss;
    this.svoPreviewText.innerHTML = `Plain Order: <strong>${sentence}</strong>`;
  }

  private onClausePointerDown(ev: PointerEvent, idx: number, tileEl: HTMLElement): void {
    if (this.phase !== 'syntax') return;
    ev.preventDefault();
    this.audio.unlockAndStartBgm();

    this.selectedClauseIdx = idx;
    this.dragClauseIdx = idx;
    this.dragStartX = ev.clientX;
    tileEl.classList.add('dragging');
    tileEl.setPointerCapture(ev.pointerId);

    const onMove = (moveEv: PointerEvent) => {
      if (this.dragClauseIdx === null) return;
      const trackRect = this.clauseTrack.getBoundingClientRect();
      const relX = moveEv.clientX - trackRect.left;
      const slotW = trackRect.width / this.currentClauses.length;
      const targetIdx = Math.max(0, Math.min(this.currentClauses.length - 1, Math.floor(relX / slotW)));
      if (targetIdx !== this.dragClauseIdx) {
        this.moveClauseTo(this.dragClauseIdx, targetIdx);
        this.dragClauseIdx = targetIdx;
      }
    };

    const onUp = () => {
      tileEl.classList.remove('dragging');
      this.dragClauseIdx = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      this.renderSyntaxTrack();
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    // Highlight immediately on tap
    this.renderSyntaxTrack();
  }

  private moveClauseTo(fromIdx: number, toIdx: number): void {
    if (fromIdx === toIdx) return;
    const [moved] = this.currentClauses.splice(fromIdx, 1);
    this.currentClauses.splice(toIdx, 0, moved);
    this.selectedClauseIdx = toIdx;
    this.audio.play('parchmentSlide', { volume: 0.72, jitter: 0.06 });
    navigator.vibrate?.(10);

    this.renderSyntaxTrack();
    this.checkSyntaxSolved();
  }

  private checkSyntaxSolved(): void {
    const solved = this.currentClauses.every((c, idx) => c.svoIndex === idx);
    if (!solved) return;

    this.phase = 'rhythm';
    this.score += 120;
    this.audio.play('svoLock', { volume: 0.92 });
    this.renderer.pulseDeskGlow();
    navigator.vibrate?.(20);

    this.promptbook.classList.add('glow-lock');
    window.setTimeout(() => this.promptbook.classList.remove('glow-lock'), 700);

    this.phaseSyntaxCard.className = 'phase-card completed';
    this.waxSealImg.classList.add('stamped');
    this.syntaxBadge.className = 'phase-badge done';
    this.syntaxBadge.textContent = 'Meaning Sealed!';

    this.phaseRhythmCard.className = 'phase-card active';
    const line = this.getCurrentLine();
    if (line.trocheeFeet.length > 0) {
      this.rhythmMsg.textContent = 'Tap the 5 stressed beats — watch for reversed DUM-da breaks!';
    } else {
      this.rhythmMsg.textContent = 'Tap every stressed DUM beat along the 10-syllable strip.';
    }

    this.renderSyntaxTrack();
    this.renderRhythmStrip();
    this.updateHud();
  }

  private renderRhythmStrip(): void {
    const line = this.getCurrentLine();
    const isInteractive = this.phase === 'rhythm';
    const romans = ['I', 'II', 'III', 'IV', 'V'];

    this.rhythmFeet.innerHTML = '';
    for (let f = 0; f < 5; f++) {
      const footEl = document.createElement('div');
      footEl.className = 'foot-group';
      const isTrocheeFoot = line.trocheeFeet.includes(f);
      const s0 = f * 2;
      const s1 = f * 2 + 1;
      const trocheeSpotted = isTrocheeFoot && this.tappedBeats.has(s0);
      if (trocheeSpotted) {
        footEl.classList.add('trochee-found');
      }

      const header = document.createElement('div');
      header.className = 'foot-header';
      header.innerHTML = `<span>Foot ${romans[f]}</span><span class="foot-tag">${trocheeSpotted ? 'TROCHEE' : ''}</span>`;
      footEl.appendChild(header);

      const pair = document.createElement('div');
      pair.className = 'foot-pair';

      for (const sIdx of [s0, s1]) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'syllable-btn';
        btn.dataset.sylIdx = String(sIdx);
        btn.disabled = !isInteractive || this.tappedBeats.has(sIdx);

        const isHit = this.tappedBeats.has(sIdx);
        const isTrocheeStress = isTrocheeFoot && line.stresses[sIdx];

        let pipLabel = '·';
        if (isHit) {
          if (isTrocheeStress) {
            btn.classList.add('trochee-hit');
            pipLabel = '⚡ DUM';
          } else {
            btn.classList.add('stressed-hit');
            pipLabel = '/ DUM';
          }
        } else if (this.phase === 'line_complete') {
          pipLabel = 'da';
        }

        btn.innerHTML = `<span>${line.syllables[sIdx]}</span><span class="beat-pip">${pipLabel}</span>`;
        btn.addEventListener('click', () => this.handleSyllableTap(sIdx, btn));
        pair.appendChild(btn);
      }

      footEl.appendChild(pair);
      this.rhythmFeet.appendChild(footEl);
    }

    this.rhythmCount.textContent = `${this.tappedBeats.size} / 5 DUM`;
  }

  private highlightFocusedSyllable(): void {
    const buttons = this.rhythmFeet.querySelectorAll<HTMLButtonElement>('.syllable-btn');
    buttons.forEach((b) => {
      const idx = Number(b.dataset.sylIdx);
      b.classList.toggle('pulse-now', idx === this.focusedSyllable);
    });
  }

  private handleSyllableTap(sylIdx: number, btnEl?: HTMLElement): void {
    if (this.phase !== 'rhythm') return;
    if (this.tappedBeats.has(sylIdx)) return;

    this.audio.unlockAndStartBgm();
    const line = this.getCurrentLine();
    const targetBtn =
      btnEl ?? this.rhythmFeet.querySelector<HTMLElement>(`.syllable-btn[data-syl-idx="${sylIdx}"]`) ?? undefined;
    const rect = targetBtn?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.5;
    const cy = rect ? rect.top + rect.height * 0.5 : window.innerHeight * 0.65;

    if (line.stresses[sylIdx]) {
      this.tappedBeats.add(sylIdx);
      const footIdx = Math.floor(sylIdx / 2);
      const isTrochee = line.trocheeFeet.includes(footIdx);

      if (isTrochee) {
        this.trocheesSpotted++;
        this.score += 90;
        this.audio.play('trocheeSpark', { volume: 0.95 });
        this.renderer.spawnQuillEmbers(cx, cy, 30);
        navigator.vibrate?.([15, 25, 20]);
        this.rhythmMsg.className = 'msg-trochee';
        this.rhythmMsg.textContent = `Trochaic Break on “${line.syllables[sylIdx]}”! Reversed beat sparks with turmoil!`;
      } else {
        this.score += 40;
        this.audio.play('beatDum', { volume: 0.85, rate: 0.96 + (sylIdx / 10) * 0.14 });
        this.renderer.spawnBeatSparks(cx, cy, 12);
        navigator.vibrate?.(12);
        this.rhythmMsg.className = 'msg-good';
        this.rhythmMsg.textContent = `Crisp DUM on “${line.syllables[sylIdx]}” — feel the iambic pulse.`;
      }

      this.renderRhythmStrip();
      this.updateHud();

      if (this.tappedBeats.size >= 5) {
        this.completeLine();
      }
    } else {
      // Gentle lute plink on off-beat to guide pacing
      this.offbeatTapsThisLine++;
      this.audio.play('lutePlink', { volume: 0.78, rate: 0.96 + Math.random() * 0.08 });
      if (targetBtn) {
        targetBtn.classList.remove('offbeat-shake');
        void targetBtn.offsetWidth;
        targetBtn.classList.add('offbeat-shake');
      }
      this.rhythmMsg.className = '';
      this.rhythmMsg.textContent = `Soft lute plink — “${line.syllables[sylIdx]}” is an unstressed ‘da’. Listen for the DUM.`;
    }
  }

  private completeLine(): void {
    const line = this.getCurrentLine();
    this.phase = 'line_complete';
    this.phaseRhythmCard.className = 'phase-card completed';
    this.rhythmBadge.className = 'phase-badge done';
    this.rhythmBadge.textContent = 'Meter Mastered!';

    const earnedInkBonus = this.offbeatTapsThisLine <= 1;
    if (earnedInkBonus) {
      this.streak++;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.unlockedNotes++;
      const bonus = 150 + this.streak * 25;
      this.score += bonus;

      this.audio.play('inkSpill', { volume: 0.95 });
      const mRect = this.marginBox.getBoundingClientRect();
      this.renderer.spawnInkFlourish(mRect.left + mRect.width * 0.5, mRect.top + 36);
      this.renderer.pulseDeskGlow();

      this.marginBox.className = 'margin-box unlocked';
      this.marginBox.innerHTML = `
        <span class="ink-bonus-tag">Ink-Spill Bonus +${bonus}</span>
        <div>${line.marginNote}</div>
      `;
    } else {
      this.streak = 0;
      this.score += 60;
      this.marginBox.className = 'margin-box';
      this.marginBox.innerHTML = `
        <strong>Line Decoded!</strong>
        <div style="margin-top:4px;font-size:12.5px;color:#654c36;">${line.marginNote}</div>
      `;
    }

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      void saveState<SavedRecords>('lantern_pentameter_records', { bestScore: this.bestScore });
    }

    this.renderRhythmStrip();
    this.btnNext.disabled = false;
    this.updateHud();
  }

  private advanceLine(): void {
    if (this.phase !== 'line_complete') return;
    const act = ACTS[this.actIndex];
    if (this.lineIndex < act.lines.length - 1) {
      this.lineIndex++;
      this.audio.play('parchmentSlide', { volume: 0.75 });
      this.loadLine();
    } else {
      this.triggerActFinale();
    }
  }

  private triggerActFinale(): void {
    this.phase = 'act_finale';
    const act = ACTS[this.actIndex];
    this.audio.play('actFanfare', { volume: 0.95 });
    this.renderer.setFootlightBlaze(true);

    this.actFinaleTitle.textContent = `${act.roman} Mastered!`;
    this.actFinaleSub.textContent = `The golden footlights blaze up for “${act.title}”!`;
    this.finaleScore.textContent = String(this.score);
    this.finaleNotes.textContent = `${this.unlockedNotes}/${TOTAL_LINES}`;
    this.finaleStreak.textContent = String(this.bestStreak);

    if (this.actIndex < ACTS.length - 1) {
      this.btnNextAct.textContent = `Begin ${ACTS[this.actIndex + 1].roman}`;
    } else {
      this.btnNextAct.textContent = 'Take Final Bow';
    }

    this.overlayAct.classList.add('visible');
  }

  private advanceToNextAct(): void {
    this.overlayAct.classList.remove('visible');
    if (this.actIndex < ACTS.length - 1) {
      this.actIndex++;
      this.lineIndex = 0;
      this.renderer.setFootlightBlaze(false);
      this.audio.play('parchmentSlide', { volume: 0.8 });
      this.loadLine();
    } else {
      this.screen = 'gameover';
      this.endScore.textContent = String(this.score);
      this.endNotes.textContent = `${this.unlockedNotes}/${TOTAL_LINES}`;
      this.endTrochees.textContent = String(this.trocheesSpotted);
      this.overlayGameover.classList.add('visible');
    }
  }

  private applyHint(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();

    if (this.phase === 'syntax') {
      // Slide the first out-of-place clause into its correct SVO slot
      const wrongIdx = this.currentClauses.findIndex((c, idx) => c.svoIndex !== idx);
      if (wrongIdx >= 0) {
        const targetPos = this.currentClauses[wrongIdx].svoIndex;
        this.moveClauseTo(wrongIdx, targetPos);
      }
    } else if (this.phase === 'rhythm') {
      // Gently highlight an unfound stressed beat
      const line = this.getCurrentLine();
      const nextStress = line.stresses.findIndex((isStressed, idx) => isStressed && !this.tappedBeats.has(idx));
      if (nextStress >= 0) {
        this.focusedSyllable = nextStress;
        this.highlightFocusedSyllable();
        this.audio.play('lutePlink', { volume: 0.65, rate: 1.25 });
        this.rhythmMsg.className = '';
        this.rhythmMsg.textContent = `Dramaturg’s Cue: Listen closely to beat ${nextStress + 1} (“${line.syllables[nextStress]}”).`;
      }
    }
  }

  private updateHud(): void {
    const act = ACTS[this.actIndex];
    this.hudAct.innerHTML = `<span class="accent">${act.roman}</span> · LINE ${this.lineIndex + 1}/${act.lines.length}`;
    this.hudScore.innerHTML = `SCORE <span class="accent">${this.score}</span>`;
    this.hudStreak.innerHTML = `INK STREAK <span class="accent">${this.streak}</span>`;
    this.hudStreak.classList.toggle('streak-hot', this.streak >= 2);
  }

  private pollGamepad(dt: number): void {
    this.padCooldown = Math.max(0, this.padCooldown - dt);
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = Array.from(pads).find((p) => p && p.connected);
    if (!pad) return;

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.lastPadButtons[idx];

    if (this.screen === 'title' && (justPressed(0) || justPressed(9))) {
      this.startGame();
    } else if (this.screen === 'gameover' && (justPressed(0) || justPressed(9))) {
      this.startGame();
    } else if (this.screen === 'playing') {
      const axisX = pad.axes[0] ?? 0;
      const left = justPressed(14) || (axisX < -0.6 && this.padCooldown <= 0);
      const right = justPressed(15) || (axisX > 0.6 && this.padCooldown <= 0);

      if (this.phase === 'act_finale' && justPressed(0)) {
        this.advanceToNextAct();
      } else if (this.phase === 'line_complete' && justPressed(0)) {
        this.advanceLine();
      } else if (this.phase === 'syntax') {
        if (left && this.selectedClauseIdx > 0) {
          this.moveClauseTo(this.selectedClauseIdx, this.selectedClauseIdx - 1);
          this.padCooldown = 0.22;
        } else if (right && this.selectedClauseIdx < this.currentClauses.length - 1) {
          this.moveClauseTo(this.selectedClauseIdx, this.selectedClauseIdx + 1);
          this.padCooldown = 0.22;
        } else if (justPressed(1)) {
          this.applyHint();
        }
      } else if (this.phase === 'rhythm') {
        if (left) {
          this.focusedSyllable = (this.focusedSyllable + 9) % 10;
          this.highlightFocusedSyllable();
          this.padCooldown = 0.18;
        } else if (right) {
          this.focusedSyllable = (this.focusedSyllable + 1) % 10;
          this.highlightFocusedSyllable();
          this.padCooldown = 0.18;
        } else if (justPressed(0)) {
          this.handleSyllableTap(this.focusedSyllable);
        } else if (justPressed(1)) {
          this.applyHint();
        }
      }
    }

    this.lastPadButtons = pad.buttons.map((b) => b.pressed);
  }

  private stepSimulation(dt: number): void {
    if (this.paused) return;
    this.renderer.update(dt);
    this.pollGamepad(dt);

    // Subtle visual heartbeat pulse gliding across the 10-beat strip during Phase 2
    if (this.screen === 'playing' && this.phase === 'rhythm') {
      this.rhythmPulseAccum += dt;
      if (this.rhythmPulseAccum >= 0.44) {
        this.rhythmPulseAccum -= 0.44;
        this.rhythmPulseIndex = (this.rhythmPulseIndex + 1) % 10;
        const buttons = this.rhythmFeet.querySelectorAll<HTMLButtonElement>('.syllable-btn');
        buttons.forEach((b) => {
          const idx = Number(b.dataset.sylIdx);
          b.classList.toggle('pulse-now', idx === this.rhythmPulseIndex && !this.tappedBeats.has(idx));
        });
      }
    }
  }

  private loop = (nowMs: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;
    this.stepSimulation(dt);
    this.renderer.render();
    this.rafId = window.requestAnimationFrame(this.loop);
  };

  private getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      player: {
        actIndex: this.actIndex,
        lineIndex: this.lineIndex,
        phase: this.phase,
        streak: this.streak,
        bestStreak: this.bestStreak,
        unlockedNotes: this.unlockedNotes,
        totalNotes: TOTAL_LINES,
        trocheesSpotted: this.trocheesSpotted,
      },
      paused: this.paused,
      muted: this.audio.isMuted(),
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
        self.renderer.render();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      startGame(): void {
        self.startGame();
      },
      solveCurrentPhaseForTest(): void {
        if (self.screen !== 'playing') return;
        if (self.phase === 'syntax') {
          self.currentClauses.sort((a, b) => a.svoIndex - b.svoIndex);
          self.checkSyntaxSolved();
        } else if (self.phase === 'rhythm') {
          const line = self.getCurrentLine();
          line.stresses.forEach((isStressed, idx) => {
            if (isStressed && !self.tappedBeats.has(idx)) {
              self.handleSyllableTap(idx);
            }
          });
        } else if (self.phase === 'line_complete') {
          self.advanceLine();
        } else if (self.phase === 'act_finale') {
          self.advanceToNextAct();
        }
      },
    };
    window.game = handle;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new LanternPentameterGame();
});
