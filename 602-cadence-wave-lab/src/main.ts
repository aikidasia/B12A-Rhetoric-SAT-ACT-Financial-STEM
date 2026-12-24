import { REHEARSALS, SCHEMES, SCHEME_ORDER } from './data/rehearsals';
import { StudioAudio } from './systems/audio';
import { OscilloscopeRenderer } from './systems/oscilloscope';
import { bindLabAutoSave, DEFAULT_SAVE, loadLabSave, persistLabSave } from './systems/storage';
import type {
  ExcerptStep,
  GameScreen,
  GameStateSnapshot,
  MasterclassEntry,
  Rehearsal,
  RevisionOption,
  RhetoricalScheme,
  SaveData,
  SpeechExcerpt,
} from './types';

class CadenceWaveLab {
  private canvas: HTMLCanvasElement;
  private renderer: OscilloscopeRenderer;
  private audio: StudioAudio;
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: (() => void) | null = null;

  // Game State
  private screen: GameScreen = 'title';
  private paused = false;
  private rehearsalIndex = 0;
  private excerptIndex = 0;
  private step: ExcerptStep = 'highlight_classify';
  private score = 0;
  private streak = 0;
  private lives = 3;
  private resonance = 46;
  private harmonyTarget = 0.25;
  private lensActive = false;
  private staticActive = false;
  private staticTimer = 0;
  private staticScheduled = false;
  private selectedSegmentIds = new Set<string>();
  private tunedLines: string[] = [];
  private lastFeedback = '';
  private lastChosenRevision = '';
  private pointerX = 0.5;
  private pointerY = 0.5;

  // Swipe gesture state for Acoustic Sweep
  private swipeDown = false;
  private swipeStartX = 0;
  private swipeStartY = 0;

  // Toast timer
  private toastTimeout: number | null = null;

  // Animation loop
  private rafId = 0;
  private lastFrameMs = 0;
  private gamepadCooldown = 0;

  // DOM Elements
  private elTopBar = document.getElementById('top-bar')!;
  private elStageRow = document.getElementById('stage-row')!;
  private elConsoleDeck = document.getElementById('console-deck')!;
  private elTitleOverlay = document.getElementById('title-overlay')!;
  private elOvationOverlay = document.getElementById('ovation-overlay')!;
  private elArchiveOverlay = document.getElementById('archive-overlay')!;
  private elGuideOverlay = document.getElementById('guide-overlay')!;

  private elOnAirPill = document.getElementById('on-air-pill')!;
  private elOnAirText = document.getElementById('on-air-text')!;
  private elRehearsalTitle = document.getElementById('rehearsal-title')!;
  private elExcerptBadge = document.getElementById('excerpt-badge')!;
  private elScoreVal = document.getElementById('score-val')!;
  private elStreakVal = document.getElementById('streak-val')!;
  private elVuFill = document.getElementById('vu-fill')!;
  private elVuValue = document.getElementById('vu-value')!;
  private elStaticBanner = document.getElementById('static-banner')!;
  private elToastBanner = document.getElementById('toast-banner')!;

  private elTranscriptKicker = document.getElementById('transcript-kicker')!;
  private elStepInstruction = document.getElementById('step-instruction')!;
  private elTranscriptBox = document.getElementById('transcript-box')!;
  private elFlatLineBox = document.getElementById('flat-line-box')!;
  private elFlatLineLabel = document.getElementById('flat-line-label')!;
  private elFlatLineText = document.getElementById('flat-line-text')!;
  private elDeckKicker = document.getElementById('deck-kicker')!;
  private elDeckSub = document.getElementById('deck-sub')!;
  private elDeckBody = document.getElementById('deck-body')!;

  private elBtnLens = document.getElementById('btn-lens') as HTMLButtonElement;
  private elBtnSweep = document.getElementById('btn-sweep') as HTMLButtonElement;
  private elBtnArchive = document.getElementById('btn-archive') as HTMLButtonElement;
  private elBtnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private elBtnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private elBtnTitleArchive = document.getElementById('btn-title-archive') as HTMLButtonElement;

  private elOvKicker = document.getElementById('ovation-kicker')!;
  private elOvTitle = document.getElementById('ovation-title')!;
  private elOvSubtitle = document.getElementById('ovation-subtitle')!;
  private elOvResonance = document.getElementById('ov-resonance')!;
  private elOvScore = document.getElementById('ov-score')!;
  private elOvStatus = document.getElementById('ov-status')!;
  private elOvTranscript = document.getElementById('ov-transcript')!;
  private elArchiveList = document.getElementById('archive-list')!;

  constructor() {
    this.canvas = document.getElementById('scope-canvas') as HTMLCanvasElement;
    this.renderer = new OscilloscopeRenderer(this.canvas);
    this.audio = new StudioAudio(false);

    this.bindEvents();
    this.registerWindowHandle();
    void this.initAsync();
  }

  private async initAsync(): Promise<void> {
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }
    this.saveData = await loadLabSave();
    this.audio.setMuted(this.saveData.muted);
    this.updateMuteButton();
    this.updateArchiveCountBadges();
    this.unsubscribeAutoSave = bindLabAutoSave(() => this.saveData);

    this.lastFrameMs = performance.now();
    this.loop(this.lastFrameMs);
  }

  private currentRehearsal(): Rehearsal {
    return REHEARSALS[this.rehearsalIndex % REHEARSALS.length];
  }

  private currentExcerpt(): SpeechExcerpt {
    const reh = this.currentRehearsal();
    return reh.excerpts[Math.min(this.excerptIndex, reh.excerpts.length - 1)];
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.renderer.resize());
    window.addEventListener('beforeunload', () => {
      this.unsubscribeAutoSave?.();
    });

    // Primary buttons
    this.elBtnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('chime');
      this.startRehearsal(0);
    });

    this.elBtnTitleArchive.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.openArchiveModal();
    });

    this.elBtnArchive.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.openArchiveModal();
    });

    document.getElementById('btn-ov-archive')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.openArchiveModal();
    });

    document.getElementById('btn-close-archive')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.elArchiveOverlay.classList.add('hidden');
    });

    this.elBtnGuide.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.elGuideOverlay.classList.remove('hidden');
    });

    document.getElementById('btn-close-guide')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.elGuideOverlay.classList.add('hidden');
    });

    this.elBtnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.saveData.muted = muted;
      this.updateMuteButton();
      void persistLabSave(this.saveData);
    });

    this.elBtnLens.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.toggleLens();
    });

    this.elBtnSweep.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.performAcousticSweep(0);
    });

    this.elStaticBanner.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.performAcousticSweep(0);
    });

    document.getElementById('btn-next-rehearsal')!.addEventListener('click', () => {
      this.audio.playSfx('chime');
      const nextIdx = (this.rehearsalIndex + 1) % REHEARSALS.length;
      this.startRehearsal(nextIdx);
    });

    document.getElementById('btn-replay-rehearsal')!.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.startRehearsal(this.rehearsalIndex);
    });

    // Pointer tracking (Orator Lens + Acoustic Sweep drag gesture)
    window.addEventListener('pointerdown', (e) => {
      this.pointerX = e.clientX / Math.max(1, window.innerWidth);
      this.pointerY = e.clientY / Math.max(1, window.innerHeight);
      if (this.screen === 'playing') {
        this.swipeDown = true;
        this.swipeStartX = e.clientX;
        this.swipeStartY = e.clientY;
      }
    });

    window.addEventListener('pointermove', (e) => {
      this.pointerX = e.clientX / Math.max(1, window.innerWidth);
      this.pointerY = e.clientY / Math.max(1, window.innerHeight);
      if (this.swipeDown && this.screen === 'playing' && this.staticActive) {
        const dx = Math.abs(e.clientX - this.swipeStartX);
        const dy = Math.abs(e.clientY - this.swipeStartY);
        if (dx > 64 && dx > dy * 1.15) {
          this.swipeDown = false;
          const startNorm = Math.min(this.swipeStartX, e.clientX) / Math.max(1, window.innerWidth);
          this.performAcousticSweep(startNorm);
        }
      }
    });

    window.addEventListener('pointerup', () => {
      this.swipeDown = false;
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('chime');
        this.startRehearsal(0);
        return;
      }
      if (this.screen !== 'playing') return;

      const key = e.key.toLowerCase();
      if (key === 'l') {
        this.toggleLens();
      } else if (key === ' ') {
        e.preventDefault();
        this.performAcousticSweep(0);
      } else if (key === 'm') {
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        this.updateMuteButton();
        void persistLabSave(this.saveData);
      } else if (this.step === 'highlight_classify' && ['1', '2', '3', '4', '5'].includes(key)) {
        const idx = Number(key) - 1;
        if (SCHEME_ORDER[idx]) {
          this.handleSchemeSelection(SCHEME_ORDER[idx]);
        }
      } else if (this.step === 'revise' && ['1', '2', '3'].includes(key)) {
        const idx = Number(key) - 1;
        const ex = this.currentExcerpt();
        const orderOffset = (this.rehearsalIndex + this.excerptIndex) % ex.revisions.length;
        const rotated = [...ex.revisions.slice(orderOffset), ...ex.revisions.slice(0, orderOffset)];
        const rev = rotated[idx];
        if (rev) {
          this.handleRevisionChoice(rev);
        }
      } else if (this.step === 'resolved' && e.key === 'Enter') {
        this.advanceExcerpt();
      }
    });
  }

  public startRehearsal(index = 0): void {
    this.rehearsalIndex = ((index % REHEARSALS.length) + REHEARSALS.length) % REHEARSALS.length;
    this.excerptIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.lives = 3;
    this.resonance = 46;
    this.tunedLines = [];
    this.screen = 'playing';

    this.elTitleOverlay.classList.add('hidden');
    this.elOvationOverlay.classList.add('hidden');
    this.elArchiveOverlay.classList.add('hidden');
    this.elTopBar.classList.remove('hidden');
    this.elStageRow.classList.remove('hidden');
    this.elConsoleDeck.classList.remove('hidden');

    this.loadExcerpt(0);
    this.renderer.triggerRipple('#f5c542', 18);
  }

  private loadExcerpt(idx: number): void {
    this.excerptIndex = idx;
    this.step = 'highlight_classify';
    this.selectedSegmentIds.clear();
    this.harmonyTarget = 0.25;
    this.staticActive = false;
    this.lastFeedback = '';

    const excerpt = this.currentExcerpt();
    this.staticScheduled = excerpt.staticEligible;
    this.staticTimer = excerpt.staticEligible ? 3.2 : 0;

    this.renderHud();
  }

  private toggleLens(): void {
    this.lensActive = !this.lensActive;
    this.audio.playSfx('lens');
    this.elBtnLens.classList.toggle('active', this.lensActive);
    this.showToast(
      this.lensActive
        ? `ORATOR LENS ON — ${SCHEMES[this.currentExcerpt().scheme].lensSummary}`
        : 'ORATOR LENS OFF',
    );
    this.renderTranscript();
  }

  private triggerJargonStatic(): void {
    if (this.staticActive || this.screen !== 'playing' || this.step === 'resolved') return;
    this.staticActive = true;
    this.audio.playSfx('static');
    this.showToast('JARGON STATIC DETECTED — SWIPE ACROSS OR TAP SWEEP!');
    this.renderHud();
  }

  private performAcousticSweep(startNormX = 0): void {
    this.renderer.triggerSweep(startNormX);
    this.audio.playSfx('sweep');
    if (this.staticActive) {
      this.staticActive = false;
      this.resonance = Math.min(100, this.resonance + 5);
      this.score += 75;
      this.showToast('ACOUSTIC SWEEP CLEAR! +5% CLARITY BONUS');
      this.renderHud();
    } else {
      this.showToast('ACOUSTIC SWEEP — SIGNAL CLEAN');
    }
  }

  private handleSegmentClick(segId: string): void {
    this.audio.unlockAndStartBgm();
    if (this.step !== 'highlight_classify') return;
    if (this.staticActive) {
      this.showToast('CLEAR JARGON STATIC FIRST (SWIPE OR TAP SWEEP)');
      this.audio.playSfx('error');
      return;
    }

    if (this.selectedSegmentIds.has(segId)) {
      this.selectedSegmentIds.delete(segId);
      this.audio.playSfx('click', 0.92);
    } else {
      this.selectedSegmentIds.add(segId);
      this.audio.playSfx('click', 1.08);
    }
    this.renderTranscript();
  }

  private handleSchemeSelection(scheme: RhetoricalScheme): void {
    this.audio.unlockAndStartBgm();
    if (this.step !== 'highlight_classify') return;
    if (this.staticActive) {
      this.showToast('SWEEP AWAY JARGON STATIC BEFORE TUNING!');
      this.audio.playSfx('error');
      return;
    }

    const excerpt = this.currentExcerpt();
    const targetIds = excerpt.segments.filter((s) => s.isTarget).map((s) => s.id);
    const hasSomeTarget = targetIds.some((id) => this.selectedSegmentIds.has(id));

    if (scheme === excerpt.scheme) {
      // Bonus if player highlighted the exact target segments
      const exactHighlight =
        targetIds.length === this.selectedSegmentIds.size &&
        targetIds.every((id) => this.selectedSegmentIds.has(id));

      // Auto-lock all target segments so the visual pattern shines cleanly
      this.selectedSegmentIds = new Set(targetIds);

      const bonusRes = exactHighlight ? 11 : hasSomeTarget ? 8 : 6;
      const bonusScore = exactHighlight ? 220 : hasSomeTarget ? 160 : 120;
      this.streak += 1;
      this.score += bonusScore + this.streak * 20;
      this.resonance = Math.min(100, this.resonance + bonusRes);
      this.harmonyTarget = 0.62;
      this.step = 'revise';

      this.audio.playSfx('chime');
      this.renderer.triggerRipple(SCHEMES[scheme].color, 22);
      this.showToast(
        exactHighlight
          ? `EXACT PATTERN + ${SCHEMES[scheme].name.toUpperCase()} LOCKED! +${bonusRes}%`
          : `${SCHEMES[scheme].name.toUpperCase()} IDENTIFIED! +${bonusRes}%`,
      );
      this.renderHud();
    } else {
      this.streak = 0;
      this.resonance = Math.max(12, this.resonance - 5);
      this.audio.playSfx('error');
      this.showToast(`NOT ${SCHEMES[scheme].name.toUpperCase()} — USE ORATOR LENS FOR A STRUCTURAL CLUE`);
      this.renderHud();
    }
  }

  private handleRevisionChoice(rev: RevisionOption): void {
    this.audio.unlockAndStartBgm();
    if (this.step !== 'revise') return;
    if (this.staticActive) {
      this.showToast('SWEEP AWAY JARGON STATIC FIRST!');
      this.audio.playSfx('error');
      return;
    }

    const excerpt = this.currentExcerpt();
    this.resonance = Math.max(10, Math.min(100, this.resonance + rev.resonanceDelta));
    this.lastFeedback = rev.feedback;

    if (rev.quality === 'peak') {
      this.streak += 1;
      this.score += 320 + this.streak * 35;
      this.harmonyTarget = 1.0;
      this.audio.playSfx('ripple');
      this.renderer.triggerRipple('#f5c542', 36);
      this.showToast(`HARMONIC RIPPLE! +${rev.resonanceDelta}% AUDIENCE RESONANCE`);
    } else if (rev.quality === 'weak') {
      this.score += 110;
      this.harmonyTarget = 0.68;
      this.audio.playSfx('chime', 0.88);
      this.renderer.triggerRipple('#5ce1e6', 14);
      this.showToast(`MODEST LIFT (+${rev.resonanceDelta}%) — STRONGER SYMMETRY AVAILABLE`);
    } else {
      this.streak = 0;
      this.harmonyTarget = 0.22;
      this.audio.playSfx('error');
      this.showToast(`WAVEFORM FLATTENED (${rev.resonanceDelta}%) — AVOID JARGON`);
    }

    const fullLine = `${excerpt.segments.map((s) => s.text).join(' ')} ${rev.text}`;
    this.tunedLines.push(fullLine);
    this.lastChosenRevision = rev.text;
    this.step = 'resolved';
    this.renderHud();
  }

  private advanceExcerpt(): void {
    this.audio.playSfx('click');
    const reh = this.currentRehearsal();
    if (this.excerptIndex + 1 < reh.excerpts.length) {
      this.loadExcerpt(this.excerptIndex + 1);
    } else {
      this.finishRehearsal();
    }
  }

  private finishRehearsal(): void {
    const reh = this.currentRehearsal();
    const isOvation = this.resonance >= 80;
    this.screen = 'ovation';
    this.staticActive = false;
    this.harmonyTarget = isOvation ? 1.0 : 0.72;

    if (isOvation) {
      this.audio.playSfx('ovation');
      this.renderer.spawnOvationBurst();
      this.renderer.triggerRipple('#f5c542', 44);
    } else {
      this.audio.playSfx('chime');
    }

    // Save lifetime stats & Masterclass Archive entry if Peak Zone reached
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    this.saveData.bestResonance = Math.max(this.saveData.bestResonance, Math.round(this.resonance));
    if (!this.saveData.completedRehearsalIds.includes(reh.id)) {
      this.saveData.completedRehearsalIds.push(reh.id);
    }

    if (isOvation) {
      const entry: MasterclassEntry = {
        id: `${reh.id}-${Date.now()}`,
        rehearsalId: reh.id,
        title: reh.title,
        venue: reh.venue,
        resonance: Math.round(this.resonance),
        score: this.score,
        devices: reh.excerpts.map((e) => e.scheme),
        transcriptLines: [...this.tunedLines],
        archivedAt: Date.now(),
      };
      this.saveData.masterclasses.unshift(entry);
      this.saveData.masterclasses = this.saveData.masterclasses.slice(0, 16);
    }
    this.updateArchiveCountBadges();
    void persistLabSave(this.saveData);

    // Populate Ovation Overlay
    this.elOvKicker.textContent = isOvation
      ? `PEAK ZONE ACHIEVED — STANDING OVATION AT ${reh.venue.toUpperCase()}`
      : `BROADCAST COMPLETE — ${reh.venue.toUpperCase()}`;
    this.elOvTitle.textContent = isOvation ? 'MASTERCLASS ARCHIVED' : 'SOLID REHEARSAL TAKE';
    this.elOvSubtitle.textContent = isOvation
      ? 'The stadium audience rises to its feet as your golden symmetry waves echo through the hall.'
      : 'Reach 80%+ Audience Resonance to trigger a Standing Ovation and archive this transcript as a Masterclass.';
    this.elOvResonance.textContent = `${Math.round(this.resonance)}%`;
    this.elOvScore.textContent = this.score.toLocaleString();
    this.elOvStatus.textContent = isOvation ? 'MASTERCLASS' : 'GOOD TAKE';

    this.elOvTranscript.innerHTML = '';
    const previewCard = document.createElement('div');
    previewCard.className = 'archive-item';
    previewCard.innerHTML = `
      <div class="archive-item-head">
        <span class="archive-item-title">${reh.title}</span>
        <span class="archive-item-meta">${reh.excerpts.map((e) => SCHEMES[e.scheme].shortLabel).join(' • ')}</span>
      </div>
      <div class="archive-lines">
        ${this.tunedLines.map((line) => `<p>“${line}”</p>`).join('')}
      </div>
    `;
    this.elOvTranscript.appendChild(previewCard);
    this.elOvationOverlay.classList.remove('hidden');
  }

  private openArchiveModal(): void {
    this.elArchiveList.innerHTML = '';
    if (this.saveData.masterclasses.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'archive-item';
      empty.innerHTML = `
        <div class="archive-item-title">No Masterclasses Archived Yet</div>
        <div class="archive-lines"><p>Finish any rehearsal at 80%+ Audience Resonance to earn a Standing Ovation and archive your tuned speech here.</p></div>
      `;
      this.elArchiveList.appendChild(empty);
    } else {
      for (const mc of this.saveData.masterclasses) {
        const item = document.createElement('div');
        item.className = 'archive-item';
        const tags = mc.devices.map((d) => SCHEMES[d]?.shortLabel ?? d).join(' • ');
        item.innerHTML = `
          <div class="archive-item-head">
            <span class="archive-item-title">${mc.title} (${mc.venue})</span>
            <span class="archive-item-meta">${mc.resonance}% RESONANCE • ${mc.score.toLocaleString()} PTS</span>
          </div>
          <div style="font-family: var(--font-mono); font-size: 10px; color: var(--gold); margin-bottom: 6px;">${tags}</div>
          <div class="archive-lines">
            ${mc.transcriptLines.map((l) => `<p>“${l}”</p>`).join('')}
          </div>
        `;
        this.elArchiveList.appendChild(item);
      }
    }
    this.elArchiveOverlay.classList.remove('hidden');
  }

  private updateArchiveCountBadges(): void {
    const count = this.saveData.masterclasses.length;
    this.elBtnTitleArchive.textContent = `MASTERCLASS ARCHIVE (${count})`;
    this.elBtnArchive.textContent = `★ ARCHIVE (${count})`;
  }

  private updateMuteButton(): void {
    this.elBtnMute.textContent = this.audio.isMuted() ? '♪ OFF' : '♪ ON';
  }

  private showToast(msg: string): void {
    this.elToastBanner.textContent = msg;
    this.elToastBanner.classList.remove('hidden');
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.elToastBanner.classList.add('hidden');
    }, 2800);
  }

  private renderHud(): void {
    const reh = this.currentRehearsal();
    const excerpt = this.currentExcerpt();

    this.elRehearsalTitle.textContent = reh.title;
    this.elExcerptBadge.textContent = `EXCERPT ${this.excerptIndex + 1}/${reh.excerpts.length}`;
    this.elScoreVal.textContent = this.score.toLocaleString();
    this.elStreakVal.textContent = String(this.streak);

    const resPct = Math.round(this.resonance);
    this.elVuFill.style.height = `${resPct}%`;
    this.elVuValue.textContent = `${resPct}%`;

    this.elOnAirPill.classList.toggle('static-alert', this.staticActive);
    this.elOnAirText.textContent = this.staticActive ? 'STATIC' : 'ON AIR';
    this.elStaticBanner.classList.toggle('hidden', !this.staticActive);
    this.elBtnSweep.classList.toggle('sweep-urgent', this.staticActive);
    this.elBtnLens.classList.toggle('active', this.lensActive);

    this.elTranscriptKicker.textContent = `${excerpt.speakerRole.toUpperCase()} — ${excerpt.contextLabel.toUpperCase()}`;

    if (this.step === 'highlight_classify') {
      this.elStepInstruction.textContent = '1. Highlight the rhetorical pattern  2. Press its Scheme Pad';
    } else if (this.step === 'revise') {
      this.elStepInstruction.textContent = `Swap the flat line for a ${SCHEMES[excerpt.scheme].name} revision`;
    } else {
      this.elStepInstruction.textContent = 'Harmonic wave locked — ready for next movement';
    }

    this.renderTranscript();
    this.renderDeck();
  }

  private renderTranscript(): void {
    const excerpt = this.currentExcerpt();
    this.elTranscriptBox.innerHTML = '';

    for (const seg of excerpt.segments) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg-btn';

      const isScrambled = this.staticActive && Boolean(seg.scrambleText);
      const isSelected = this.selectedSegmentIds.has(seg.id);

      if (isScrambled) {
        btn.classList.add('scrambled');
        btn.textContent = seg.scrambleText!;
      } else {
        const textSpan = document.createElement('span');
        textSpan.textContent = seg.text;
        btn.appendChild(textSpan);

        if (this.step === 'highlight_classify' && isSelected) {
          btn.classList.add('selected');
        } else if (this.step !== 'highlight_classify' && seg.isTarget) {
          btn.classList.add('locked-correct');
        }

        if (this.lensActive && seg.lensTag) {
          const tag = document.createElement('span');
          tag.className = 'lens-tag';
          tag.textContent = seg.lensTag;
          btn.appendChild(tag);
        }
      }

      btn.addEventListener('click', () => this.handleSegmentClick(seg.id));
      this.elTranscriptBox.appendChild(btn);
    }

    // Flat line / Upgraded line box
    if (this.step === 'revise') {
      this.elFlatLineBox.classList.remove('hidden', 'upgraded');
      this.elFlatLineLabel.textContent = 'FLAT LINE (JAGGED WAVEFORM) — CHOOSE A REVISION';
      this.elFlatLineText.textContent = `“${excerpt.flatLine}”`;
    } else if (this.step === 'resolved') {
      const chosenLine = this.lastChosenRevision || this.tunedLines[this.tunedLines.length - 1] || '';
      this.elFlatLineBox.classList.remove('hidden');
      this.elFlatLineBox.classList.add('upgraded');
      this.elFlatLineLabel.textContent = `UPGRADED CADENCE — ${SCHEMES[excerpt.scheme].name.toUpperCase()}`;
      this.elFlatLineText.textContent = `“${chosenLine}”`;
    } else {
      this.elFlatLineBox.classList.add('hidden');
    }
  }

  private renderDeck(): void {
    const excerpt = this.currentExcerpt();
    this.elDeckBody.innerHTML = '';

    if (this.step === 'highlight_classify') {
      this.elDeckKicker.textContent = 'RHETORICAL SCHEME PADS';
      this.elDeckSub.textContent = 'Keys 1–5 or Tap';
      const grid = document.createElement('div');
      grid.className = 'scheme-grid';

      SCHEME_ORDER.forEach((schemeId, idx) => {
        const meta = SCHEMES[schemeId];
        const pad = document.createElement('button');
        pad.type = 'button';
        pad.className = 'scheme-pad';
        pad.innerHTML = `
          <span class="pad-name" style="color:${meta.accent}">${idx + 1}. ${meta.shortLabel}</span>
          <span class="pad-cue">${meta.cue}</span>
        `;
        pad.addEventListener('click', () => this.handleSchemeSelection(schemeId));
        grid.appendChild(pad);
      });
      this.elDeckBody.appendChild(grid);
    } else if (this.step === 'revise') {
      this.elDeckKicker.textContent = 'RHYTHMIC REVISION FADER';
      this.elDeckSub.textContent = 'Pick the strongest cadence (Keys 1–3)';
      const list = document.createElement('div');
      list.className = 'revision-list';

      // Deterministic order per excerpt so peak isn't always first
      const orderOffset = (this.rehearsalIndex + this.excerptIndex) % excerpt.revisions.length;
      const rotated = [
        ...excerpt.revisions.slice(orderOffset),
        ...excerpt.revisions.slice(0, orderOffset),
      ];

      rotated.forEach((rev, i) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'revision-card';
        card.textContent = `${i + 1}. “${rev.text}”`;
        card.addEventListener('click', () => this.handleRevisionChoice(rev));
        list.appendChild(card);
      });
      this.elDeckBody.appendChild(list);
    } else {
      this.elDeckKicker.textContent = 'HARMONIC ANALYSIS';
      this.elDeckSub.textContent = SCHEMES[excerpt.scheme].name;
      const box = document.createElement('div');
      box.className = 'resolved-box';

      const p1 = document.createElement('p');
      p1.className = 'feedback-copy';
      p1.textContent = this.lastFeedback;

      const p2 = document.createElement('p');
      p2.className = 'feedback-copy';
      p2.style.color = '#ffe38a';
      p2.textContent = excerpt.peakSummary;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'primary-cta';
      const isLast = this.excerptIndex + 1 >= this.currentRehearsal().excerpts.length;
      btn.textContent = isLast ? 'COMPLETE BROADCAST' : 'NEXT EXCERPT →';
      btn.addEventListener('click', () => this.advanceExcerpt());

      box.append(p1, p2, btn);
      this.elDeckBody.appendChild(box);
    }
  }

  private pollGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      return;
    }
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads?.[0];
    if (!gp) return;

    const pressed = (idx: number) => Boolean(gp.buttons[idx]?.pressed);
    if (this.screen === 'title' && (pressed(0) || pressed(9))) {
      this.gamepadCooldown = 0.35;
      this.audio.unlockAndStartBgm();
      this.startRehearsal(0);
    } else if (this.screen === 'playing') {
      if (pressed(2)) {
        this.gamepadCooldown = 0.3;
        this.toggleLens();
      } else if (pressed(1) || pressed(5)) {
        this.gamepadCooldown = 0.3;
        this.performAcousticSweep(0);
      } else if (pressed(0) && this.step === 'resolved') {
        this.gamepadCooldown = 0.35;
        this.advanceExcerpt();
      }
    }
  }

  private tick(dt: number): void {
    if (this.paused) return;

    this.pollGamepad(dt);

    if (this.screen === 'playing') {
      // Scheduled Jargon Static event
      if (this.staticScheduled && !this.staticActive && this.step !== 'resolved') {
        this.staticTimer -= dt;
        if (this.staticTimer <= 0) {
          this.staticScheduled = false;
          this.triggerJargonStatic();
        }
      }

      // Gentle resonance drain while Jargon Static is active
      if (this.staticActive) {
        this.resonance = Math.max(10, this.resonance - dt * 1.4);
        const resPct = Math.round(this.resonance);
        this.elVuFill.style.height = `${resPct}%`;
        this.elVuValue.textContent = `${resPct}%`;
      }
    }

    const excerpt = this.currentExcerpt();
    this.renderer.step(dt, {
      resonance: this.screen === 'title' ? 76 : this.resonance,
      harmonyTarget: this.screen === 'title' ? 0.88 : this.harmonyTarget,
      scheme: this.screen === 'title' ? 'chiasmus' : excerpt.scheme,
      staticActive: this.staticActive,
      lensActive: this.lensActive,
      ovationActive: this.screen === 'ovation' && this.resonance >= 80,
      pointerX: this.pointerX,
      pointerY: this.pointerY,
    });
  }

  private renderFrame(): void {
    const excerpt = this.currentExcerpt();
    this.renderer.render({
      resonance: this.screen === 'title' ? 76 : this.resonance,
      harmonyTarget: this.screen === 'title' ? 0.88 : this.harmonyTarget,
      scheme: this.screen === 'title' ? 'chiasmus' : excerpt.scheme,
      staticActive: this.staticActive,
      lensActive: this.lensActive,
      ovationActive: this.screen === 'ovation' && this.resonance >= 80,
      pointerX: this.pointerX,
      pointerY: this.pointerY,
    });
  }

  private loop = (nowMs: number): void => {
    const dt = Math.min(0.05, Math.max(0, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;
    this.tick(dt);
    this.renderFrame();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      resonance: Math.round(this.resonance),
      rehearsalIndex: this.rehearsalIndex,
      excerptIndex: this.excerptIndex,
      step: this.step,
      staticActive: this.staticActive,
      lensActive: this.lensActive,
      masterclassCount: this.saveData.masterclasses.length,
      player: {
        x: Math.round(this.pointerX * 1000) / 1000,
        y: Math.round(this.pointerY * 1000) / 1000,
        resonance: Math.round(this.resonance),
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
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.tick(stepDt);
        }
        self.renderFrame();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      startRehearsal(index = 0): void {
        self.startRehearsal(index);
      },
      triggerStaticForTest(): void {
        self.triggerJargonStatic();
      },
    };
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.unsubscribeAutoSave?.();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new CadenceWaveLab();
});
