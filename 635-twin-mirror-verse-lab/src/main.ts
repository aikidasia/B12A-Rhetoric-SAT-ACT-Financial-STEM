import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SoundManager } from './audio/SoundManager';
import { GalleryCanvas } from './canvas/GalleryCanvas';
import { EXHIBITS, LITERARY_DEVICES } from './data/exhibits';
import type {
  ExhibitData,
  GameStateSnapshot,
  LabStep,
  LiteraryDevice,
  PersistedProgress,
  ScreenState,
  ThemeOption,
} from './types';

const STORAGE_KEY = 'twin-mirror-verse-lab-progress-v1';

class TwinMirrorVerseLab {
  private canvasEngine: GalleryCanvas;
  private sound: SoundManager;

  private screen: ScreenState = 'title';
  private exhibitIndex = 0;
  private step: LabStep = 1;
  private score = 0;
  private resonance = 0; // 0..100
  private lives = 3;
  private attempts = 0;
  private correctActions = 0;

  private leftIdx = 0;
  private rightIdx = 0;
  private leftFlipping = false;
  private rightFlipping = false;
  private solvedExhibits: Set<number> = new Set();

  private paused = false;
  private rafId = 0;
  private lastTimestamp = 0;
  private isCoarsePointer = false;
  private progress: PersistedProgress = { bestScore: 0, completedRuns: 0 };
  private lastGamepadButtons: boolean[] = [];

  // DOM Elements
  private hudEl = document.getElementById('hud') as HTMLElement;
  private hudExhibitEl = document.getElementById('hud-exhibit') as HTMLElement;
  private hudDotsEl = document.getElementById('hud-dots') as HTMLElement;
  private hudResonanceFillEl = document.getElementById('hud-resonance-fill') as HTMLElement;
  private hudScoreEl = document.getElementById('hud-score') as HTMLElement;
  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private muteIconEl = document.getElementById('mute-icon') as HTMLElement;

  private titleScreenEl = document.getElementById('title-screen') as HTMLElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnTitleGuide = document.getElementById('btn-title-guide') as HTMLButtonElement;
  private titleBestScoreEl = document.getElementById('title-best-score') as HTMLElement;

  private playStageEl = document.getElementById('play-stage') as HTMLElement;
  private exhibitFrameEl = document.getElementById('exhibit-frame') as HTMLElement;
  private exhibitRomanEl = document.getElementById('exhibit-roman') as HTMLElement;
  private verseLineEl = document.getElementById('verse-line') as HTMLElement;
  private verseSourceEl = document.getElementById('verse-source') as HTMLElement;
  private stepChips = Array.from(document.querySelectorAll<HTMLElement>('.step-chip'));

  private stepMirrorEl = document.getElementById('step-mirror') as HTMLElement;
  private mirrorPromptEl = document.getElementById('mirror-prompt') as HTMLElement;
  private mirrorLeftBtn = document.getElementById('mirror-left') as HTMLButtonElement;
  private mirrorRightBtn = document.getElementById('mirror-right') as HTMLButtonElement;
  private mirrorLeftInner = document.getElementById('mirror-left-inner') as HTMLElement;
  private mirrorRightInner = document.getElementById('mirror-right-inner') as HTMLElement;
  private mirrorLeftCount = document.getElementById('mirror-left-count') as HTMLElement;
  private mirrorRightCount = document.getElementById('mirror-right-count') as HTMLElement;
  private mirrorLeftText = document.getElementById('mirror-left-text') as HTMLElement;
  private mirrorRightText = document.getElementById('mirror-right-text') as HTMLElement;
  private mirrorLeftHint = document.getElementById('mirror-left-hint') as HTMLElement;
  private mirrorRightHint = document.getElementById('mirror-right-hint') as HTMLElement;
  private btnAlign = document.getElementById('btn-align') as HTMLButtonElement;

  private stepClassifyEl = document.getElementById('step-classify') as HTMLElement;
  private classifyRibbonEl = document.getElementById('classify-ribbon') as HTMLElement;
  private stampGridEl = document.getElementById('stamp-grid') as HTMLElement;

  private stepThemeEl = document.getElementById('step-theme') as HTMLElement;
  private themeRibbonEl = document.getElementById('theme-ribbon') as HTMLElement;
  private plaqueGridEl = document.getElementById('plaque-grid') as HTMLElement;

  private stepResolvedEl = document.getElementById('step-resolved') as HTMLElement;
  private resolvedDeviceEl = document.getElementById('resolved-device') as HTMLElement;
  private resolvedThemeEl = document.getElementById('resolved-theme') as HTMLElement;
  private resolvedNoteEl = document.getElementById('resolved-note') as HTMLElement;
  private btnNextExhibit = document.getElementById('btn-next-exhibit') as HTMLButtonElement;

  private feedbackBarEl = document.getElementById('feedback-bar') as HTMLElement;
  private feedbackTextEl = document.getElementById('feedback-text') as HTMLElement;

  private completeScreenEl = document.getElementById('complete-screen') as HTMLElement;
  private completeRankEl = document.getElementById('complete-rank') as HTMLElement;
  private completeScoreEl = document.getElementById('complete-score') as HTMLElement;
  private completeAccuracyEl = document.getElementById('complete-accuracy') as HTMLElement;
  private galleryRecapEl = document.getElementById('gallery-recap') as HTMLElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  private btnCompleteGuide = document.getElementById('btn-complete-guide') as HTMLButtonElement;

  private guideModalEl = document.getElementById('guide-modal') as HTMLElement;
  private btnCloseGuide = document.getElementById('btn-close-guide') as HTMLButtonElement;
  private btnGuideOk = document.getElementById('btn-guide-ok') as HTMLButtonElement;

  constructor() {
    const canvasEl = document.getElementById('gallery-canvas') as HTMLCanvasElement;
    this.canvasEngine = new GalleryCanvas(canvasEl);
    this.sound = new SoundManager();
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    this.bindEvents();
    this.updatePointerCopy();
    this.updateMuteButton();
    this.exposeWindowGame();

    void this.sound.preload();
    void this.hydrateProgress();
    this.startLoop();
  }

  private async hydrateProgress(): Promise<void> {
    this.progress = await loadState<PersistedProgress>(STORAGE_KEY, {
      bestScore: 0,
      completedRuns: 0,
    });
    if (this.progress.bestScore > 0) {
      this.titleBestScoreEl.textContent = `Highest Resonance: ${this.progress.bestScore}`;
      this.titleBestScoreEl.classList.remove('hidden');
    }
  }

  private updatePointerCopy(): void {
    const verb = this.isCoarsePointer ? 'Tap' : 'Click';
    this.mirrorPromptEl.innerHTML = `${verb} each mirror half to align the <strong>Literal Surface</strong> with its <strong>Figurative Resolution</strong>.`;
    this.mirrorLeftHint.textContent = `${verb} to reflect ↻`;
    this.mirrorRightHint.textContent = `${verb} to reflect ↻`;
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.startStudio());
    this.btnReplay.addEventListener('click', () => this.startStudio());

    this.btnGuide.addEventListener('click', () => this.openGuide());
    this.btnTitleGuide.addEventListener('click', () => this.openGuide());
    this.btnCompleteGuide.addEventListener('click', () => this.openGuide());
    this.btnCloseGuide.addEventListener('click', () => this.closeGuide());
    this.btnGuideOk.addEventListener('click', () => this.closeGuide());
    this.guideModalEl.addEventListener('click', (e) => {
      if (e.target === this.guideModalEl) this.closeGuide();
    });

    this.btnMute.addEventListener('click', () => {
      this.sound.toggleMute();
      this.updateMuteButton();
    });

    this.mirrorLeftBtn.addEventListener('click', () => this.flipMirror('left'));
    this.mirrorRightBtn.addEventListener('click', () => this.flipMirror('right'));
    this.btnAlign.addEventListener('click', () => this.checkMirrorAlignment());
    this.btnNextExhibit.addEventListener('click', () => this.advanceExhibit());

    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !this.isCoarsePointer) {
        this.isCoarsePointer = true;
        this.updatePointerCopy();
      }
    });
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (!this.guideModalEl.classList.contains('hidden')) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.closeGuide();
      }
      return;
    }

    if (e.key === 'm' || e.key === 'M') {
      this.sound.toggleMute();
      this.updateMuteButton();
      return;
    }

    if (e.key === 'g' || e.key === 'G') {
      this.openGuide();
      return;
    }

    if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.startStudio();
      return;
    }

    if (this.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.startStudio();
      return;
    }

    if (this.screen !== 'playing') return;

    if (this.step === 1) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        this.flipMirror('left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        this.flipMirror('right');
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.checkMirrorAlignment();
      }
    } else if (this.step === 2) {
      const idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && idx < LITERARY_DEVICES.length) {
        this.selectDevice(LITERARY_DEVICES[idx].id);
      }
    } else if (this.step === 3) {
      const idx = parseInt(e.key, 10) - 1;
      const exhibit = this.currentExhibit();
      if (idx >= 0 && idx < exhibit.themes.length) {
        this.selectTheme(exhibit.themes[idx]);
      }
    } else if (this.step === 4 && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.advanceExhibit();
    }
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const now = Boolean(pad.buttons[idx]?.pressed);
      const prev = Boolean(this.lastGamepadButtons[idx]);
      this.lastGamepadButtons[idx] = now;
      return now && !prev;
    };

    if (pressed(0)) {
      if (this.screen === 'title' || this.screen === 'gameover') {
        this.startStudio();
      } else if (this.step === 1) {
        this.checkMirrorAlignment();
      } else if (this.step === 4) {
        this.advanceExhibit();
      }
    }
    if (this.screen === 'playing' && this.step === 1) {
      if (pressed(14)) this.flipMirror('left');
      if (pressed(15)) this.flipMirror('right');
    }
  }

  private updateMuteButton(): void {
    const muted = this.sound.isMuted();
    this.btnMute.setAttribute('aria-pressed', String(muted));
    this.btnMute.classList.toggle('is-muted', muted);
    this.muteIconEl.textContent = muted ? '✕♪' : '♪';
  }

  private openGuide(): void {
    this.sound.play('flip', { volume: 0.45 });
    this.guideModalEl.classList.remove('hidden');
  }

  private closeGuide(): void {
    this.sound.play('flip', { volume: 0.35, rate: 1.1 });
    this.guideModalEl.classList.add('hidden');
  }

  private currentExhibit(): ExhibitData {
    return EXHIBITS[this.exhibitIndex];
  }

  private startStudio(): void {
    this.sound.unlockAndStartBgm();
    this.sound.play('chime', { volume: 0.65 });

    this.screen = 'playing';
    this.exhibitIndex = 0;
    this.step = 1;
    this.score = 0;
    this.resonance = 0;
    this.lives = 3;
    this.attempts = 0;
    this.correctActions = 0;
    this.solvedExhibits.clear();

    this.canvasEngine.resetGallery();
    this.canvasEngine.addInkBloom(0.18, 0.72, EXHIBITS[0].moodColors[0], 0.28, 0.18);

    this.titleScreenEl.classList.add('hidden');
    this.completeScreenEl.classList.add('hidden');
    this.hudEl.classList.remove('hidden');
    this.playStageEl.classList.remove('hidden');

    this.loadExhibit(0);
    this.syncWindowState();
  }

  private loadExhibit(index: number): void {
    this.exhibitIndex = index;
    this.step = 1;
    const ex = this.currentExhibit();

    // Start mirrors on non-matching indices so the player actively reflects them
    this.leftIdx = (ex.correctLiteralIndex + 1) % ex.literalOptions.length;
    this.rightIdx = (ex.correctFigurativeIndex + 1) % ex.figurativeOptions.length;
    this.leftFlipping = false;
    this.rightFlipping = false;

    this.canvasEngine.setMood(ex.moodColors[0]);
    this.exhibitRomanEl.textContent = `${ex.roman} · ${ex.title.toUpperCase()}`;
    this.verseLineEl.textContent = ex.line;
    this.verseSourceEl.textContent = ex.source;

    this.mirrorLeftBtn.classList.remove('aligned', 'misaligned');
    this.mirrorRightBtn.classList.remove('aligned', 'misaligned');

    this.renderMirrorTexts();
    this.setStepVisibility(1);
    this.setFeedback(
      'Flip both mirror halves until the literal contradiction meets its deeper figurative truth.',
      'neutral'
    );
    this.updateHud();
    this.syncWindowState();
  }

  private renderMirrorTexts(): void {
    const ex = this.currentExhibit();
    this.mirrorLeftText.textContent = ex.literalOptions[this.leftIdx];
    this.mirrorLeftCount.textContent = `${this.leftIdx + 1} / ${ex.literalOptions.length}`;
    this.mirrorRightText.textContent = ex.figurativeOptions[this.rightIdx];
    this.mirrorRightCount.textContent = `${this.rightIdx + 1} / ${ex.figurativeOptions.length}`;
  }

  private flipMirror(side: 'left' | 'right'): void {
    if (this.screen !== 'playing' || this.step !== 1) return;
    const ex = this.currentExhibit();

    if (side === 'left') {
      if (this.leftFlipping) return;
      this.leftFlipping = true;
      this.mirrorLeftBtn.classList.remove('aligned', 'misaligned');
      this.mirrorLeftInner.classList.add('is-flipping');
      this.sound.play('flip', { volume: 0.68, rate: 0.96 });

      window.setTimeout(() => {
        this.leftIdx = (this.leftIdx + 1) % ex.literalOptions.length;
        this.renderMirrorTexts();
      }, 130);
      window.setTimeout(() => {
        this.mirrorLeftInner.classList.remove('is-flipping');
        this.leftFlipping = false;
      }, 270);
    } else {
      if (this.rightFlipping) return;
      this.rightFlipping = true;
      this.mirrorRightBtn.classList.remove('aligned', 'misaligned');
      this.mirrorRightInner.classList.add('is-flipping');
      this.sound.play('flip', { volume: 0.68, rate: 1.05 });

      window.setTimeout(() => {
        this.rightIdx = (this.rightIdx + 1) % ex.figurativeOptions.length;
        this.renderMirrorTexts();
      }, 130);
      window.setTimeout(() => {
        this.mirrorRightInner.classList.remove('is-flipping');
        this.rightFlipping = false;
      }, 270);
    }
  }

  private checkMirrorAlignment(): void {
    if (this.screen !== 'playing' || this.step !== 1) return;
    const ex = this.currentExhibit();
    this.attempts += 1;

    const leftOk = this.leftIdx === ex.correctLiteralIndex;
    const rightOk = this.rightIdx === ex.correctFigurativeIndex;

    this.mirrorLeftBtn.classList.toggle('aligned', leftOk);
    this.mirrorLeftBtn.classList.toggle('misaligned', !leftOk);
    this.mirrorRightBtn.classList.toggle('aligned', rightOk);
    this.mirrorRightBtn.classList.toggle('misaligned', !rightOk);

    if (leftOk && rightOk) {
      this.correctActions += 1;
      this.addScore(100, 6);
      this.sound.play('chime', { volume: 0.8 });
      this.canvasEngine.triggerResonanceShock(ex.moodColors[0], ex.moodColors[2], 0.5, 0.48, false);
      this.setFeedback(ex.mirrorFeedback, 'success');

      this.pulseFrame();
      this.buildClassifyStep();
      this.setStepVisibility(2);
      this.syncWindowState();
    } else {
      this.sound.play('error', { volume: 0.6 });
      if (leftOk && !rightOk) {
        this.setFeedback(
          'Left mirror holds the true literal contradiction! Keep flipping the right mirror for the deeper figurative truth.',
          'warn'
        );
      } else if (!leftOk && rightOk) {
        this.setFeedback(
          'Right mirror captures the figurative resolution! Flip the left mirror to isolate the literal surface.',
          'warn'
        );
      } else {
        this.setFeedback(
          'Neither reflection aligns yet. Separate what the words claim literally from what they mean figuratively.',
          'warn'
        );
      }
    }
  }

  private buildClassifyStep(): void {
    const ex = this.currentExhibit();
    this.classifyRibbonEl.innerHTML = `
      <span class="ribbon-pill"><strong>Literal:</strong> ${ex.literalOptions[ex.correctLiteralIndex]}</span>
      <span class="ribbon-arrow" aria-hidden="true">⇄</span>
      <span class="ribbon-pill truth"><strong>Figurative:</strong> ${ex.figurativeOptions[ex.correctFigurativeIndex]}</span>
    `;

    this.stampGridEl.innerHTML = '';
    for (const dev of LITERARY_DEVICES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stamp-btn';
      btn.dataset.device = dev.id;
      btn.innerHTML = `
        <span class="stamp-name">${dev.label}</span>
        <span class="stamp-hint">${dev.shortHint}</span>
      `;
      btn.addEventListener('click', () => this.selectDevice(dev.id));
      this.stampGridEl.appendChild(btn);
    }
  }

  private selectDevice(device: LiteraryDevice): void {
    if (this.screen !== 'playing' || this.step !== 2) return;
    const ex = this.currentExhibit();
    this.attempts += 1;

    const btn = this.stampGridEl.querySelector<HTMLButtonElement>(`[data-device="${device}"]`);

    if (device === ex.device) {
      this.correctActions += 1;
      this.addScore(120, 6);
      btn?.classList.add('is-correct');
      this.sound.play('stamp', { volume: 0.8 });
      this.sound.play('ink', { volume: 0.55 });

      // Bloom swirling ink stain onto gallery wall
      const inkX = this.exhibitIndex % 2 === 0 ? 0.14 + Math.random() * 0.14 : 0.72 + Math.random() * 0.16;
      const inkY = 0.2 + Math.random() * 0.6;
      this.canvasEngine.addInkBloom(inkX, inkY, ex.moodColors[1], 0.3, 0.22);

      this.setFeedback(ex.deviceExplanation, 'success');
      this.buildThemeStep();
      this.setStepVisibility(3);
      this.syncWindowState();
    } else {
      btn?.classList.add('is-wrong');
      this.sound.play('error', { volume: 0.6 });
      this.setFeedback(this.getDeviceMissHint(device, ex.device), 'warn');
    }
  }

  private getDeviceMissHint(chosen: LiteraryDevice, target: LiteraryDevice): string {
    if (chosen === 'metonymy' && target === 'synecdoche') {
      return 'Not quite Metonymy—check whether the term is a physical part of the whole (Synecdoche) rather than an external symbol.';
    }
    if (chosen === 'synecdoche' && target === 'metonymy') {
      return 'Not quite Synecdoche—the emblem is not a physical part of the ruler’s body, but an associated symbol (Metonymy).';
    }
    if (chosen === 'paradox' && target === 'oxymoron') {
      return 'Very close! Notice how two directly opposing words (“cruel” and “kind”) fuse tightly together—look for the compressed pair.';
    }
    if (chosen === 'oxymoron' && target === 'paradox') {
      return 'Close! Instead of two adjacent opposite words, this is a complete self-contradictory statement.';
    }
    return 'Examine how the image operates—consult the Lab Guide (top right) for quick distinctions between all five figures.';
  }

  private buildThemeStep(): void {
    const ex = this.currentExhibit();
    const deviceMeta = LITERARY_DEVICES.find((d) => d.id === ex.device);
    this.themeRibbonEl.innerHTML = `
      <span class="device-badge">${deviceMeta?.label ?? ex.device}</span>
      <span class="ribbon-note">${ex.deviceExplanation}</span>
    `;

    this.plaqueGridEl.innerHTML = '';
    for (const theme of ex.themes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'plaque-btn';
      btn.dataset.themeId = theme.id;
      btn.innerHTML = `
        <span class="plaque-title">${theme.title}</span>
        <span class="plaque-desc">${theme.description}</span>
      `;
      btn.addEventListener('click', () => this.selectTheme(theme));
      this.plaqueGridEl.appendChild(btn);
    }
  }

  private selectTheme(theme: ThemeOption): void {
    if (this.screen !== 'playing' || this.step !== 3) return;
    const ex = this.currentExhibit();
    this.attempts += 1;

    const btn = this.plaqueGridEl.querySelector<HTMLButtonElement>(`[data-theme-id="${theme.id}"]`);

    if (theme.isCorrect) {
      this.correctActions += 1;
      this.addScore(150, 5);
      this.solvedExhibits.add(this.exhibitIndex);
      btn?.classList.add('is-correct');

      // Full Resonance Shock + Dual Ink Bleed transformation
      this.sound.play('resonance', { volume: 0.82 });
      this.sound.play('ink', { volume: 0.6 });
      this.canvasEngine.triggerResonanceShock(ex.moodColors[0], ex.moodColors[2], 0.5, 0.5, true);
      this.canvasEngine.addInkBloom(0.16 + this.exhibitIndex * 0.13, 0.24 + (this.exhibitIndex % 2) * 0.48, ex.moodColors[0], 0.34, 0.22);
      this.canvasEngine.addInkBloom(0.84 - this.exhibitIndex * 0.11, 0.72 - (this.exhibitIndex % 2) * 0.42, ex.moodColors[1], 0.28, 0.18);

      const deviceMeta = LITERARY_DEVICES.find((d) => d.id === ex.device);
      this.resolvedDeviceEl.textContent = deviceMeta?.label ?? ex.device;
      this.resolvedThemeEl.textContent = theme.title;
      this.resolvedNoteEl.textContent = ex.curatorNote;
      this.btnNextExhibit.textContent =
        this.exhibitIndex < EXHIBITS.length - 1 ? 'Next Exhibit →' : 'View Curated Gallery →';

      this.pulseFrame();
      this.setFeedback(theme.feedback, 'success');
      this.setStepVisibility(4);
      this.updateHud();
      this.syncWindowState();
    } else {
      btn?.classList.add('is-wrong');
      this.sound.play('error', { volume: 0.6 });
      this.setFeedback(theme.feedback, 'warn');
    }
  }

  private advanceExhibit(): void {
    if (this.screen !== 'playing' || this.step !== 4) return;
    if (this.exhibitIndex < EXHIBITS.length - 1) {
      this.sound.play('flip', { volume: 0.55 });
      this.loadExhibit(this.exhibitIndex + 1);
    } else {
      this.finishExhibition();
    }
  }

  private finishExhibition(): void {
    this.screen = 'gameover';
    this.resonance = 100;
    this.updateHud();

    this.sound.play('complete', { volume: 0.85 });
    this.canvasEngine.triggerResonanceShock('#2c4a6b', '#d4a33b', 0.5, 0.5, true);

    const accuracy = this.attempts > 0 ? Math.round((this.correctActions / this.attempts) * 100) : 100;
    const rank =
      accuracy >= 92
        ? 'Master Poetic-Logic Curator'
        : accuracy >= 75
          ? 'Senior Verse Archivist'
          : 'Apprentice Mirror Curator';

    this.completeRankEl.textContent = rank;
    this.completeScoreEl.textContent = String(this.score);
    this.completeAccuracyEl.textContent = `${accuracy}%`;

    this.galleryRecapEl.innerHTML = EXHIBITS.map((ex) => {
      const dev = LITERARY_DEVICES.find((d) => d.id === ex.device)?.label ?? ex.device;
      const theme = ex.themes.find((t) => t.isCorrect)?.title ?? '';
      return `
        <div class="recap-plate" style="--plate-accent: ${ex.moodColors[0]};">
          <div class="recap-top">
            <span class="recap-roman">${ex.roman}</span>
            <span class="recap-device">${dev}</span>
          </div>
          <p class="recap-line">${ex.line}</p>
          <span class="recap-theme">Theme: ${theme}</span>
        </div>
      `;
    }).join('');

    this.playStageEl.classList.add('hidden');
    this.hudEl.classList.add('hidden');
    this.completeScreenEl.classList.remove('hidden');

    this.progress = {
      bestScore: Math.max(this.progress.bestScore, this.score),
      completedRuns: this.progress.completedRuns + 1,
    };
    void saveState(STORAGE_KEY, this.progress);
    this.titleBestScoreEl.textContent = `Highest Resonance: ${this.progress.bestScore}`;
    this.titleBestScoreEl.classList.remove('hidden');

    this.syncWindowState();
  }

  private addScore(points: number, resonanceDelta: number): void {
    this.score += points;
    this.resonance = Math.min(100, this.resonance + resonanceDelta);
    this.updateHud();
  }

  private setStepVisibility(step: LabStep): void {
    this.step = step;
    this.stepMirrorEl.classList.toggle('hidden', step !== 1);
    this.stepClassifyEl.classList.toggle('hidden', step !== 2);
    this.stepThemeEl.classList.toggle('hidden', step !== 3);
    this.stepResolvedEl.classList.toggle('hidden', step !== 4);

    for (const chip of this.stepChips) {
      const chipStep = Number(chip.dataset.step);
      chip.classList.toggle('is-active', chipStep === step);
      chip.classList.toggle('is-done', chipStep < step || step === 4);
    }
  }

  private setFeedback(message: string, tone: 'neutral' | 'success' | 'warn'): void {
    this.feedbackTextEl.textContent = message;
    this.feedbackBarEl.classList.remove('tone-success', 'tone-warn');
    if (tone === 'success') this.feedbackBarEl.classList.add('tone-success');
    if (tone === 'warn') this.feedbackBarEl.classList.add('tone-warn');
  }

  private pulseFrame(): void {
    this.exhibitFrameEl.classList.remove('resonance-pulse');
    void this.exhibitFrameEl.offsetWidth;
    this.exhibitFrameEl.classList.add('resonance-pulse');
  }

  private updateHud(): void {
    this.hudExhibitEl.textContent = `Exhibit ${this.exhibitIndex + 1} / ${EXHIBITS.length}`;
    this.hudScoreEl.textContent = String(this.score);
    this.hudResonanceFillEl.style.width = `${Math.max(4, this.resonance)}%`;

    this.hudDotsEl.innerHTML = EXHIBITS.map((ex, i) => {
      const done = this.solvedExhibits.has(i);
      const active = i === this.exhibitIndex && this.screen === 'playing';
      const cls = done ? 'dot is-done' : active ? 'dot is-active' : 'dot';
      return `<span class="${cls}" title="${ex.roman}: ${ex.title}" aria-label="${ex.roman}"></span>`;
    }).join('');
  }

  private buildStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      resonance: this.resonance,
      lives: this.lives,
      exhibitIndex: this.exhibitIndex,
      totalExhibits: EXHIBITS.length,
      step: this.step,
      attempts: this.attempts,
      correctActions: this.correctActions,
      muted: this.sound.isMuted(),
      player: { x: 0.5, y: 0.5 },
    };
  }

  private syncWindowState(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }

  private exposeWindowGame(): void {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.canvasEngine.step(dt);
        }
        this.canvasEngine.render();
        this.syncWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastTimestamp = performance.now();
      },
    };
  }

  private startLoop(): void {
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      if (!this.lastTimestamp) this.lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;

      if (!this.paused) {
        this.pollGamepad();
        this.canvasEngine.step(dt);
        this.canvasEngine.render();
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.canvasEngine.dispose();
    this.sound.dispose();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  void document.fonts?.ready.then(() => {
    new TwinMirrorVerseLab();
  });
});
