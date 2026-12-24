import { AmbientDeskCanvas } from './ambientCanvas';
import { CourtroomAudio } from './audioManager';
import { ALL_FACT_PINS, COURT_BEATS } from './storyData';
import {
  BeatData,
  ChoiceOption,
  GameScreen,
  GameStateSnapshot,
  PortraitMood,
  SelectedRecord,
} from './types';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class OtherMarginGame {
  private root: HTMLElement;
  private ambient: AmbientDeskCanvas;
  private audio: CourtroomAudio;

  private screen: GameScreen = 'title';
  private beatIndex = 0;
  private activeSlotIndex = 0;
  private sympathy = 0; // -100 to +100
  private selections: Map<string, SelectedRecord> = new Map();
  private contradictionWarnings = 0;
  private lastContradiction: { factId: string; message: string; optionId: string } | null = null;
  private lastCraftNote: { text: string; tone: 'symp' | 'cond' | 'neut' } | null = null;
  private highlightedFactId: string | null = null;
  private inspectingWatch = false;
  private paused = false;

  private rafId: number | null = null;
  private lastTs = 0;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onResizeRibbonsBound: () => void;

  constructor(root: HTMLElement, canvas: HTMLCanvasElement) {
    this.root = root;
    this.ambient = new AmbientDeskCanvas(canvas);
    this.audio = new CourtroomAudio();

    this.onKeyDownBound = (e: KeyboardEvent) => this.handleKeyDown(e);
    this.onResizeRibbonsBound = () => this.updateFactRibbons();

    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('resize', this.onResizeRibbonsBound);

    this.render();
    this.startLoop();
  }

  private startLoop(): void {
    this.lastTs = performance.now();
    const tick = (ts: number) => {
      const dt = Math.min((ts - this.lastTs) / 1000, 0.1);
      this.lastTs = ts;
      if (!this.paused) {
        this.ambient.step(dt, this.sympathy / 100);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.ambient.step(dt, this.sympathy / 100);
    }
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
    this.lastTs = performance.now();
  }

  public getState(): GameStateSnapshot {
    const beat = COURT_BEATS[this.beatIndex] ?? COURT_BEATS[0];
    const filledInBeat = beat.slots.filter((s) => this.selections.has(s.id)).length;
    const totalAttempts = this.selections.size + this.contradictionWarnings;
    const consistencyPct =
      totalAttempts === 0 ? 100 : Math.round((this.selections.size / totalAttempts) * 100);

    return {
      screen: this.screen,
      score: Math.abs(this.sympathy) * 10 + this.selections.size * 50,
      lives: Math.max(0, 3 - this.contradictionWarnings),
      sympathy: this.sympathy,
      beatIndex: this.beatIndex,
      totalBeats: COURT_BEATS.length,
      slotsFilledInBeat: filledInBeat,
      totalSlotsInBeat: beat.slots.length,
      contradictionWarnings: this.contradictionWarnings,
      consistencyPct,
      muted: this.audio.isMuted(),
      inspectingWatch: this.inspectingWatch,
      player: {
        name: 'Clerk Julian Vance',
        role: 'Back-Row Courtroom Clerk',
        mood: this.getClerkMood(),
      },
    };
  }

  private getProsecutorMood(): PortraitMood {
    if (this.sympathy <= -15) return 1; // Smug
    if (this.sympathy >= 15) return 2; // Unsettled
    return 0; // Composed
  }

  private getClerkMood(): PortraitMood {
    if (this.lastContradiction) return 2; // Tense
    if (this.sympathy >= 15) return 1; // Empathetic
    if (this.sympathy <= -15) return 2; // Conflicted
    return 0; // Observant
  }

  private getGalleryMoodLabel(): string {
    if (this.sympathy >= 45) return `Stirred to Sympathy (+${this.sympathy})`;
    if (this.sympathy >= 15) return `Leaning to Doubt (+${this.sympathy})`;
    if (this.sympathy <= -45) return `Hardened in Condemnation (${this.sympathy})`;
    if (this.sympathy <= -15) return `Swayed by Crown (${this.sympathy})`;
    return `Balanced (${this.sympathy >= 0 ? '+' : ''}${this.sympathy})`;
  }

  public startNewTrial(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('page', { volume: 0.7 });
    this.screen = 'playing';
    this.beatIndex = 0;
    this.activeSlotIndex = 0;
    this.sympathy = 0;
    this.selections.clear();
    this.contradictionWarnings = 0;
    this.lastContradiction = null;
    this.lastCraftNote = null;
    this.highlightedFactId = null;
    this.inspectingWatch = false;
    this.render();
  }

  private recomputeSympathy(): void {
    let sum = 0;
    for (const rec of this.selections.values()) {
      sum += rec.sympathyDelta;
    }
    this.sympathy = Math.max(-100, Math.min(100, sum));
  }

  public selectOption(slotId: string, optionId: string): void {
    this.audio.unlockAndStartBgm();
    const beat = COURT_BEATS[this.beatIndex];
    if (!beat) return;
    const slotIdx = beat.slots.findIndex((s) => s.id === slotId);
    if (slotIdx === -1) return;
    const slot = beat.slots[slotIdx];
    const opt = slot.options.find((o) => o.id === optionId);
    if (!opt) return;

    if (opt.contradictsFactId) {
      this.contradictionWarnings += 1;
      this.lastContradiction = {
        factId: opt.contradictsFactId,
        message:
          opt.contradictionReason ??
          'This choice contradicts an established pinned fact in the official record.',
        optionId: opt.id,
      };
      this.highlightedFactId = opt.contradictsFactId;
      this.audio.playSfx('contradiction', { volume: 0.8 });
      this.ambient.emitInkBurst(0.68, 0.56, 'contradiction');
      navigator.vibrate?.(35);
      this.render();
      return;
    }

    this.lastContradiction = null;
    this.highlightedFactId = null;

    this.selections.set(slot.id, {
      beatId: beat.id,
      slotId: slot.id,
      optionId: opt.id,
      category: slot.category,
      sympathyDelta: opt.sympathyDelta,
      text: opt.text,
      shortTag: opt.shortTag,
    });
    this.recomputeSympathy();

    const tone: 'symp' | 'cond' | 'neut' =
      opt.sympathyDelta > 2 ? 'symp' : opt.sympathyDelta < -2 ? 'cond' : 'neut';
    this.lastCraftNote = { text: opt.craftNote, tone };

    this.audio.playSfx('quill', { volume: 0.72 });
    if (opt.sympathyDelta !== 0) {
      setTimeout(() => this.audio.playSfx('scale', { volume: 0.55 }), 110);
    }
    this.ambient.emitInkBurst(0.72, 0.45, tone === 'cond' ? 'condemn' : 'sympathy');
    navigator.vibrate?.(12);

    // Auto-focus next unfilled slot in this beat
    const nextUnfilled = beat.slots.findIndex((s) => !this.selections.has(s.id));
    if (nextUnfilled !== -1) {
      this.activeSlotIndex = nextUnfilled;
    } else {
      this.activeSlotIndex = slotIdx;
    }

    this.render();
  }

  public advanceBeat(): void {
    this.audio.unlockAndStartBgm();
    const beat = COURT_BEATS[this.beatIndex];
    if (!beat) return;
    const allFilled = beat.slots.every((s) => this.selections.has(s.id));
    if (!allFilled) return;

    this.lastContradiction = null;
    this.lastCraftNote = null;
    this.highlightedFactId = null;

    if (this.beatIndex < COURT_BEATS.length - 1) {
      this.beatIndex += 1;
      this.activeSlotIndex = 0;
      this.audio.playSfx('page', { volume: 0.75 });
    } else {
      this.screen = 'gameover';
      this.audio.playSfx('gavel', { volume: 0.85 });
      this.ambient.emitInkBurst(0.5, 0.35, this.sympathy >= 0 ? 'sympathy' : 'condemn');
    }
    this.render();
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.key === 'm' || e.key === 'M') {
      this.audio.toggleMute();
      this.render();
      return;
    }
    if (this.screen === 'title') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.startNewTrial();
      }
      return;
    }
    if (this.screen === 'playing') {
      if (e.key === 'Escape' && this.inspectingWatch) {
        this.inspectingWatch = false;
        this.render();
        return;
      }
      if (e.key === 'w' || e.key === 'W') {
        this.inspectingWatch = !this.inspectingWatch;
        this.audio.playSfx('pin', { volume: 0.6 });
        this.render();
        return;
      }
      if (this.inspectingWatch) return;

      const beat = COURT_BEATS[this.beatIndex];
      const slot = beat?.slots[this.activeSlotIndex];
      if (slot && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (slot.options[idx]) {
          e.preventDefault();
          this.selectOption(slot.id, slot.options[idx].id);
        }
        return;
      }
      if (beat && (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D')) {
        e.preventDefault();
        this.activeSlotIndex = (this.activeSlotIndex + 1) % beat.slots.length;
        this.lastContradiction = null;
        this.audio.playSfx('pin', { volume: 0.45 });
        this.render();
        return;
      }
      if (beat && (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        this.activeSlotIndex = (this.activeSlotIndex - 1 + beat.slots.length) % beat.slots.length;
        this.lastContradiction = null;
        this.audio.playSfx('pin', { volume: 0.45 });
        this.render();
        return;
      }
      if (slot && (e.key === ' ' || e.key === 'ArrowDown' || e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        const safeOpt = slot.options.find((o) => !o.contradictsFactId) ?? slot.options[0];
        if (safeOpt) {
          this.selectOption(slot.id, safeOpt.id);
        }
        return;
      }
      if (e.key === 'Enter') {
        const allFilled = beat.slots.every((s) => this.selections.has(s.id));
        if (allFilled) {
          e.preventDefault();
          this.advanceBeat();
        }
      }
    }
  }

  private renderFactText(template: string, beat: BeatData, side: 'left' | 'right'): string {
    let out = escapeHtml(template);
    for (const pin of beat.factPins) {
      const phrase = side === 'left' ? pin.officialPhrase : pin.marginPhrase;
      const isHighlighted = this.highlightedFactId === pin.id;
      const isContra = this.lastContradiction?.factId === pin.id;
      const cls = [
        'pinned-inline',
        isHighlighted ? 'highlighted' : '',
        isContra ? 'contradicted' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const token = `{{${pin.id}}}`;
      out = out.replace(
        token,
        `<span class="${cls}" data-pin-${side}="${pin.id}" data-fact-id="${pin.id}" title="Shared Objective Fact: ${escapeHtml(pin.label)}">${escapeHtml(phrase)}</span>`
      );
    }
    return out;
  }

  private renderScaleSvg(): string {
    // Tilt angle: positive sympathy tilts right pan down (clockwise +deg) or raises sympathy side
    const angle = (this.sympathy / 100) * 14;
    const rad = (angle * Math.PI) / 180;
    const leftX = 155 - Math.cos(rad) * 105;
    const leftY = 16 - Math.sin(rad) * 105;
    const rightX = 155 + Math.cos(rad) * 105;
    const rightY = 16 + Math.sin(rad) * 105;

    return `
      <svg class="scale-svg" viewBox="0 0 320 44" aria-hidden="true">
        <!-- Center pillar -->
        <line x1="160" y1="6" x2="160" y2="39" stroke="#d9ae58" stroke-width="3.5" stroke-linecap="round" />
        <path d="M142 41 L178 41 L171 36 L149 36 Z" fill="#c99c4a" stroke="#f0ce7c" stroke-width="0.8" />
        <!-- Rotating beam -->
        <g class="scale-beam-group" style="transform: rotate(${angle.toFixed(2)}deg);">
          <line x1="55" y1="16" x2="265" y2="16" stroke="#785418" stroke-width="5.2" stroke-linecap="round" />
          <line x1="55" y1="16" x2="265" y2="16" stroke="#ebd088" stroke-width="2.8" stroke-linecap="round" />
          <circle cx="160" cy="16" r="5.2" fill="#f5d98e" stroke="#634412" stroke-width="1.6" />
          <circle cx="55" cy="16" r="3.4" fill="#f5d98e" stroke="#634412" stroke-width="1" />
          <circle cx="265" cy="16" r="3.4" fill="#f5d98e" stroke="#634412" stroke-width="1" />
        </g>
        <!-- Left Pan (Condemnation) -->
        <line x1="${(leftX + 5).toFixed(1)}" y1="${leftY.toFixed(1)}" x2="${(leftX - 6).toFixed(1)}" y2="${(leftY + 15).toFixed(1)}" stroke="#d9ae58" stroke-width="1.4" />
        <line x1="${(leftX + 5).toFixed(1)}" y1="${leftY.toFixed(1)}" x2="${(leftX + 16).toFixed(1)}" y2="${(leftY + 15).toFixed(1)}" stroke="#d9ae58" stroke-width="1.4" />
        <path d="M${(leftX - 11).toFixed(1)} ${(leftY + 15).toFixed(1)} Q${(leftX + 5).toFixed(1)} ${(leftY + 23).toFixed(1)} ${(leftX + 21).toFixed(1)} ${(leftY + 15).toFixed(1)} Z" fill="#a83b3b" stroke="#f0ce7c" stroke-width="1.3" />
        <!-- Right Pan (Sympathy) -->
        <line x1="${(rightX + 5).toFixed(1)}" y1="${rightY.toFixed(1)}" x2="${(rightX - 6).toFixed(1)}" y2="${(rightY + 15).toFixed(1)}" stroke="#d9ae58" stroke-width="1.4" />
        <line x1="${(rightX + 5).toFixed(1)}" y1="${rightY.toFixed(1)}" x2="${(rightX + 16).toFixed(1)}" y2="${(rightY + 15).toFixed(1)}" stroke="#d9ae58" stroke-width="1.4" />
        <path d="M${(rightX - 11).toFixed(1)} ${(rightY + 15).toFixed(1)} Q${(rightX + 5).toFixed(1)} ${(rightY + 23).toFixed(1)} ${(rightX + 21).toFixed(1)} ${(rightY + 15).toFixed(1)} Z" fill="#2e826a" stroke="#f0ce7c" stroke-width="1.3" />
      </svg>
    `;
  }

  private renderTitle(): string {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    const hintText = isCoarse
      ? 'Tap Begin Entry to open the twin courtroom ledgers'
      : 'Click Begin Entry or press Enter · Shortcuts: 1–4 choose, W inspect watch, M mute';

    return `
      <section class="title-overlay" aria-label="Title Screen">
        <div class="title-kicker">Assize Hall IV · Dual-Journal Fiction Lab</div>
        <h1 class="title-heading">The Other Margin</h1>
        <p class="title-subtitle">
          A broken brass pocket watch sits at the center of <em>Crown v. Clara Mercer</em>.
          Keep every pinned objective fact identical—then reframe what Clerk Julian Vance notices from the back row to shift the gallery’s sympathy.
        </p>
        <div class="title-showcase">
          <div class="title-portrait-card">
            <div class="portrait-frame portrait-prosecutor mood-0 large" role="img" aria-label="Prosecutor Arthur Halstead"></div>
            <span>Arthur Halstead</span>
            <small>Official Record</small>
          </div>
          <img class="title-watch" src="assets/sprites/pocket_watch.png" alt="Broken Brass Pocket Watch stopped at 11:42 PM" />
          <div class="title-portrait-card">
            <div class="portrait-frame portrait-clerk mood-0 large" role="img" aria-label="Clerk Julian Vance"></div>
            <span>Julian Vance</span>
            <small>Margin Journal</small>
          </div>
        </div>
        <div class="title-cta-row">
          <button id="btn-start" class="btn-primary" type="button">Begin Entry</button>
          <div class="title-hint">${hintText}</div>
        </div>
      </section>
    `;
  }

  private renderPlaying(): string {
    const beat = COURT_BEATS[this.beatIndex];
    const activeSlot = beat.slots[this.activeSlotIndex] ?? beat.slots[0];
    const filledCount = beat.slots.filter((s) => this.selections.has(s.id)).length;
    const allFilled = filledCount === beat.slots.length;
    const prosecutorMood = this.getProsecutorMood();
    const clerkMood = this.getClerkMood();

    const prosecutorMoodLabel =
      prosecutorMood === 1
        ? 'Confident · Gallery swaying'
        : prosecutorMood === 2
          ? 'Unsettled · Doubt spreading'
          : 'Measured · Reading docket';

    const clerkMoodLabel =
      this.lastContradiction
        ? 'Fact Check · Record contradicted'
        : clerkMood === 1
          ? 'Empathetic · Noticing the unseen'
          : clerkMood === 2
            ? 'Conflicted · Echoing the Crown'
            : 'Observant · Back-row bench';

    // Build right-page live prose with interactive inline slots (separate lines to prevent inline rect overlap)
    const slotsProseHtml = beat.slots
      .map((slot, idx) => {
        const sel = this.selections.get(slot.id);
        const isActive = idx === this.activeSlotIndex;
        let spanCls = 'inline-slot ';
        let displayText = `[Select ${slot.promptLabel}]`;
        if (sel) {
          displayText = sel.text;
          spanCls +=
            sel.sympathyDelta > 2
              ? 'filled-symp'
              : sel.sympathyDelta < -2
                ? 'filled-cond'
                : 'filled-neut';
          if (isActive) spanCls += ' active-slot';
        } else {
          spanCls += isActive ? 'active-slot' : 'empty';
        }
        return `<p class="slot-line">${escapeHtml(slot.prefixText)}<span class="${spanCls}" data-focus-slot="${idx}" role="button" tabindex="0">${escapeHtml(displayText)}</span>${escapeHtml(slot.suffixText)}</p>`;
      })
      .join('');

    const isLastBeat = this.beatIndex === COURT_BEATS.length - 1;
    const advanceLabel = isLastBeat ? 'Seal Margin & Hear Verdict' : `Next Entry (${COURT_BEATS[this.beatIndex + 1].romanNumeral})`;

    const optionsHtml = activeSlot.options
      .map((opt: ChoiceOption, idx: number) => {
        const currentSel = this.selections.get(activeSlot.id);
        const isSelected = currentSel?.optionId === opt.id;
        const isFlagged = this.lastContradiction?.optionId === opt.id;
        const cls = [
          'choice-btn',
          isSelected ? 'selected' : '',
          isFlagged ? 'contra-flagged' : '',
        ]
          .filter(Boolean)
          .join(' ');
        return `
          <button type="button" class="${cls}" data-slot-id="${activeSlot.id}" data-option-id="${opt.id}">
            <div class="choice-meta-row">
              <span class="choice-tag">${escapeHtml(opt.shortTag)}</span>
              <span class="choice-key">Option ${idx + 1}</span>
            </div>
            <div>${escapeHtml(opt.text)}</div>
          </button>
        `;
      })
      .join('');

    const factChipsHtml = (side: 'left' | 'right') =>
      beat.factPins
        .map((pin) => {
          const hl = this.highlightedFactId === pin.id ? 'highlighted' : '';
          const ct = this.lastContradiction?.factId === pin.id ? 'contradicted' : '';
          return `<button type="button" class="fact-pin-chip ${hl} ${ct}" data-fact-chip="${pin.id}" data-chip-side="${side}">${escapeHtml(pin.label)}</button>`;
        })
        .join('');

    const muteLabel = this.audio.isMuted() ? 'Audio: Off' : 'Audio: On';

    return `
      <header class="top-hud">
        <div class="hud-left">
          <span class="beat-badge">Entry ${beat.romanNumeral} / ${COURT_BEATS.length}</span>
          <div class="beat-title-wrap">
            <div class="beat-title">${escapeHtml(beat.title)}</div>
            <div class="beat-meta">${escapeHtml(beat.timestamp)}</div>
          </div>
        </div>

        <div class="scale-widget" aria-label="Gallery Public Opinion Scale">
          <div class="scale-labels">
            <span class="scale-label-left">Condemnation</span>
            <span class="scale-label-center">Gallery: ${escapeHtml(this.getGalleryMoodLabel())}</span>
            <span class="scale-label-right">Sympathy / Doubt</span>
          </div>
          ${this.renderScaleSvg()}
        </div>

        <div class="hud-right">
          <div class="hud-stat-pill" title="Objective facts remain identical across both journals">
            Facts Pinned: <strong>${beat.factPins.length}/${beat.factPins.length}</strong>
          </div>
          <button type="button" id="btn-watch-top" class="icon-btn" title="Inspect Exhibit A: Broken Pocket Watch">
            Watch
          </button>
          <button type="button" id="btn-mute" class="icon-btn" title="Toggle Audio (M)">
            ${muteLabel}
          </button>
        </div>
      </header>

      <main class="diary-stage">
        <div class="diary-book" id="diary-book">
          <svg class="ribbon-overlay" id="ribbon-overlay" aria-hidden="true"></svg>

          <!-- LEFT PAGE: OFFICIAL COURT RECORD -->
          <article class="page page-official" aria-label="Official Court Record">
            <div class="page-header">
              <div class="portrait-frame portrait-prosecutor mood-${prosecutorMood}" role="img" aria-label="Prosecutor Arthur Halstead"></div>
              <div class="page-header-text">
                <div class="page-role-tag">Official Court Record · Fixed</div>
                <div class="page-character-name">Prosecutor Arthur Halstead</div>
                <div class="page-mood-note">${escapeHtml(prosecutorMoodLabel)}</div>
              </div>
            </div>

            <div class="fact-strip">${factChipsHtml('left')}</div>

            <div class="prose-body">
              ${beat.officialParagraphs
                .map((p) => `<p>${this.renderFactText(p, beat, 'left')}</p>`)
                .join('')}
            </div>

            <div class="official-seal-note">
              <span><strong>Rule of Record:</strong> Pinned facts cannot be altered—only reframed.</span>
              <button type="button" class="btn-secondary" id="btn-inspect-watch-inline">Inspect Exhibit A</button>
            </div>
          </article>

          <!-- CENTER SPINE WITH EXHIBIT A MEDALLION -->
          <div class="book-spine">
            <button type="button" class="watch-medallion-btn" id="btn-watch-spine" title="Inspect Exhibit A: Broken Pocket Watch">
              <img src="assets/sprites/pocket_watch.png" alt="Exhibit A Pocket Watch" />
            </button>
          </div>

          <!-- RIGHT PAGE: CLERK JULIAN VANCE'S MARGIN JOURNAL -->
          <article class="page page-margin" aria-label="Clerk Julian Vance Margin Journal">
            <div class="page-header">
              <div class="portrait-frame portrait-clerk mood-${clerkMood}" role="img" aria-label="Clerk Julian Vance"></div>
              <div class="page-header-text">
                <div class="page-role-tag">The Other Margin · Interactive</div>
                <div class="page-character-name">Clerk Julian Vance</div>
                <div class="page-mood-note">${escapeHtml(clerkMoodLabel)}</div>
              </div>
            </div>

            <div class="fact-strip">${factChipsHtml('right')}</div>

            <div class="prose-body">
              <p>${this.renderFactText(beat.marginLeadIn, beat, 'right')}</p>
              ${slotsProseHtml}
              <p><em>${escapeHtml(beat.marginOutro)}</em></p>
            </div>

            <section class="choice-deck" aria-label="Perspective Craft Choices">
              <div class="choice-deck-top">
                <div class="choice-tabs">
                  ${beat.slots
                    .map((s, i) => {
                      const done = this.selections.has(s.id) ? 'done' : '';
                      const act = i === this.activeSlotIndex ? 'active' : '';
                      return `<button type="button" class="slot-tab ${act} ${done}" data-slot-tab="${i}">${escapeHtml(s.promptLabel)}</button>`;
                    })
                    .join('')}
                </div>
                <button type="button" id="btn-advance" class="btn-advance" ${allFilled ? '' : 'disabled'}>
                  ${escapeHtml(advanceLabel)}
                </button>
              </div>

              ${
                this.lastContradiction
                  ? `<div class="contradiction-banner" role="alert">
                      <strong>Fact Contradiction Detected</strong>
                      ${escapeHtml(this.lastContradiction.message)}
                    </div>`
                  : ''
              }

              ${
                !this.lastContradiction && this.lastCraftNote
                  ? `<div class="craft-feedback ${this.lastCraftNote.tone === 'cond' ? 'condemn-note' : ''}">
                      <strong>Perspective Effect:</strong> ${escapeHtml(this.lastCraftNote.text)}
                    </div>`
                  : ''
              }

              <div class="choice-list">${optionsHtml}</div>
            </section>
          </article>
        </div>
      </main>

      ${this.inspectingWatch ? this.renderWatchModal() : ''}
    `;
  }

  private renderWatchModal(): string {
    return `
      <div class="modal-backdrop" id="watch-modal-backdrop" role="dialog" aria-modal="true" aria-label="Exhibit A Inspection">
        <div class="evidence-card">
          <div class="evidence-top">
            <img src="assets/sprites/pocket_watch.png" alt="Broken Brass Pocket Watch" />
            <div>
              <div class="page-role-tag">Exhibit A · Physical Evidence</div>
              <h2 style="font-size: 22px; margin: 2px 0 6px;">Clara Mercer’s Brass Pocket Watch</h2>
              <p style="font-size: 14px; line-height: 1.45; color: var(--ink-muted);">
                Recovered from the guild vault threshold. Every pinned fact below is shared verbatim by both journals; only the narrator’s lens changes what the gallery believes.
              </p>
            </div>
          </div>
          <ul class="evidence-facts-list">
            ${ALL_FACT_PINS.map((f) => `<li>Entry ${f.beatNumeral}: ${escapeHtml(f.label)}</li>`).join('')}
          </ul>
          <div style="display:flex; justify-content:flex-end;">
            <button type="button" id="btn-close-watch" class="btn-primary" style="font-size:15px; padding:8px 20px;">Return to Ledger</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderSummary(): string {
    const verdictTitle =
      this.sympathy >= 35
        ? 'The Gallery Wavers in Sympathy'
        : this.sympathy <= -35
          ? 'The Gallery Hardens in Condemnation'
          : 'A Divided Courtroom Holds Its Breath';

    const verdictDesc =
      this.sympathy >= 35
        ? 'Without altering a single pinned fact, Julian Vance’s watchful details and humane diction turned cold circumstantial evidence into compelling reasonable doubt.'
        : this.sympathy <= -35
          ? 'Even from the back row, selecting suspicious observations and prosecutorial diction echoed the Crown’s framing—showing how perspective can amplify condemnation.'
          : 'By balancing observant empathy with procedural restraint, your margin notes left the gallery suspended between the Crown’s certainty and quiet human doubt.';

    const totalAttempts = this.selections.size + this.contradictionWarnings;
    const consistencyPct =
      totalAttempts === 0 ? 100 : Math.round((this.selections.size / totalAttempts) * 100);

    const chosenHighlights = Array.from(this.selections.values())
      .filter((s) => s.category === 'perceptual' || s.category === 'diction')
      .slice(0, 4);

    return `
      <section class="summary-shell" aria-label="Trial Summary">
        <div class="summary-header">
          <div>
            <div class="title-kicker">Trial Concluded · Perspective Analysis</div>
            <h1 class="summary-verdict-title">${escapeHtml(verdictTitle)}</h1>
          </div>
          <div class="summary-metrics">
            <div class="metric-box">
              <small>Gallery Scale</small>
              <strong>${this.sympathy >= 0 ? `+${this.sympathy}` : this.sympathy}</strong>
            </div>
            <div class="metric-box">
              <small>Fact Integrity</small>
              <strong>${consistencyPct}%</strong>
            </div>
            <div class="metric-box">
              <small>Shared Facts Kept</small>
              <strong>${ALL_FACT_PINS.length} / ${ALL_FACT_PINS.length}</strong>
            </div>
          </div>
        </div>

        <p style="font-size:16px; line-height:1.52; color:var(--ink-muted); margin-bottom:14px;">
          ${escapeHtml(verdictDesc)}
        </p>

        <div class="summary-facts-bar" aria-label="Unchanged Pinned Facts">
          ${ALL_FACT_PINS.map((f) => `<span class="fact-pin-chip">${escapeHtml(f.label)}</span>`).join('')}
        </div>

        <div class="comparison-grid">
          <div class="comparison-col">
            <h3>Official Court Record (Prosecutor Halstead)</h3>
            <p>Framed the 11:42 PM stopped watch and inward-shattered crystal as proof of a violent vault break-in.</p>
            <p>Treated Clara’s 11:44 PM exit, trembling hands, and broken voice as unmistakable signs of a guilty conscience.</p>
          </div>
          <div class="comparison-col">
            <h3>The Other Margin (Clerk Julian Vance)</h3>
            ${chosenHighlights
              .map(
                (rec) =>
                  `<p><strong>${escapeHtml(rec.shortTag)}:</strong> “…${escapeHtml(rec.text)}”</p>`
              )
              .join('')}
          </div>
        </div>

        <div class="summary-actions">
          <div style="font-size:13.5px; color:var(--ink-muted);">
            <strong>Takeaway:</strong> Identical facts yield different emotional truths depending on what the narrator notices and how they name it.
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" id="btn-replay" class="btn-primary">Try Another Angle</button>
          </div>
        </div>
      </section>
    `;
  }

  private render(): void {
    if (this.screen === 'title') {
      this.root.innerHTML = this.renderTitle();
      this.bindTitleEvents();
    } else if (this.screen === 'playing') {
      this.root.innerHTML = this.renderPlaying();
      this.bindPlayingEvents();
      requestAnimationFrame(() => this.updateFactRibbons());
    } else {
      this.root.innerHTML = this.renderSummary();
      this.bindSummaryEvents();
    }
  }

  private bindTitleEvents(): void {
    const startBtn = this.root.querySelector<HTMLButtonElement>('#btn-start');
    startBtn?.addEventListener('click', () => this.startNewTrial());
  }

  private bindPlayingEvents(): void {
    const muteBtn = this.root.querySelector<HTMLButtonElement>('#btn-mute');
    muteBtn?.addEventListener('click', () => {
      this.audio.toggleMute();
      this.render();
    });

    const openWatch = () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('pin', { volume: 0.6 });
      this.inspectingWatch = true;
      this.render();
    };
    this.root.querySelector('#btn-watch-top')?.addEventListener('click', openWatch);
    this.root.querySelector('#btn-watch-spine')?.addEventListener('click', openWatch);
    this.root.querySelector('#btn-inspect-watch-inline')?.addEventListener('click', openWatch);

    this.root.querySelector('#btn-close-watch')?.addEventListener('click', () => {
      this.inspectingWatch = false;
      this.render();
    });
    this.root.querySelector('#watch-modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        this.inspectingWatch = false;
        this.render();
      }
    });

    // Slot tab switching
    this.root.querySelectorAll<HTMLElement>('[data-slot-tab], [data-focus-slot]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.slotTab ?? el.dataset.focusSlot ?? 0);
        if (!Number.isNaN(idx)) {
          this.activeSlotIndex = idx;
          this.lastContradiction = null;
          this.render();
        }
      });
    });

    // Choice buttons
    this.root.querySelectorAll<HTMLButtonElement>('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotId = btn.dataset.slotId;
        const optionId = btn.dataset.optionId;
        if (slotId && optionId) {
          this.selectOption(slotId, optionId);
        }
      });
    });

    // Shared Fact Pin highlighting + brass pin clink
    const bindFactInteraction = (el: HTMLElement, factId: string) => {
      el.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('pin', { volume: 0.55 });
        this.highlightedFactId = this.highlightedFactId === factId ? null : factId;
        this.render();
      });
    };
    this.root.querySelectorAll<HTMLElement>('[data-fact-chip]').forEach((el) => {
      const fid = el.dataset.factChip;
      if (fid) bindFactInteraction(el, fid);
    });
    this.root.querySelectorAll<HTMLElement>('[data-fact-id]').forEach((el) => {
      const fid = el.dataset.factId;
      if (fid) bindFactInteraction(el, fid);
    });

    // Advance beat
    this.root.querySelector('#btn-advance')?.addEventListener('click', () => this.advanceBeat());

    // Keep ribbons aligned when scrolling pages
    this.root.querySelectorAll('.page').forEach((p) => {
      p.addEventListener('scroll', this.onResizeRibbonsBound, { passive: true });
    });
  }

  private bindSummaryEvents(): void {
    this.root.querySelector('#btn-replay')?.addEventListener('click', () => this.startNewTrial());
  }

  private updateFactRibbons(): void {
    if (this.screen !== 'playing') return;
    const book = this.root.querySelector<HTMLElement>('#diary-book');
    const svg = this.root.querySelector<SVGSVGElement>('#ribbon-overlay');
    if (!book || !svg) return;

    const bookRect = book.getBoundingClientRect();
    if (bookRect.width <= 0 || bookRect.height <= 0) return;

    const beat = COURT_BEATS[this.beatIndex];
    if (!beat) return;

    const paths: string[] = [];
    for (const pin of beat.factPins) {
      const leftEl = book.querySelector<HTMLElement>(`[data-fact-chip="${pin.id}"][data-chip-side="left"]`);
      const rightEl = book.querySelector<HTMLElement>(`[data-fact-chip="${pin.id}"][data-chip-side="right"]`);
      if (!leftEl || !rightEl) continue;

      const lr = leftEl.getBoundingClientRect();
      const rr = rightEl.getBoundingClientRect();
      const x1 = lr.right - bookRect.left;
      const y1 = lr.top + lr.height * 0.5 - bookRect.top;
      const x2 = rr.left - bookRect.left;
      const y2 = rr.top + rr.height * 0.5 - bookRect.top;

      if (x2 <= x1 + 10) continue; // stacked portrait mode

      const midX = (x1 + x2) * 0.5;
      const arch = Math.min(26, Math.abs(x2 - x1) * 0.08);
      const isActive = this.highlightedFactId === pin.id;
      const isContra = this.lastContradiction?.factId === pin.id;
      const cls = ['ribbon-path', isActive ? 'active' : '', isContra ? 'contradiction' : '']
        .filter(Boolean)
        .join(' ');

      paths.push(
        `<path class="${cls}" d="M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${midX.toFixed(1)} ${(y1 - arch).toFixed(1)}, ${midX.toFixed(1)} ${(y2 - arch).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}" />`
      );
      paths.push(
        `<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="${isActive || isContra ? 4 : 3}" fill="${isContra ? '#d94136' : '#e8c374'}" />`
      );
      paths.push(
        `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${isActive || isContra ? 4 : 3}" fill="${isContra ? '#d94136' : '#e8c374'}" />`
      );
    }

    svg.setAttribute('viewBox', `0 0 ${bookRect.width.toFixed(0)} ${bookRect.height.toFixed(0)}`);
    svg.innerHTML = paths.join('');
  }

  public destroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('resize', this.onResizeRibbonsBound);
    this.ambient.destroy();
    this.audio.dispose();
  }
}
