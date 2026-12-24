import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { POEM_BLUEPRINTS } from './levels';
import { ScriptoriumAudio } from './audio';
import { BlueprintCanvasRenderer } from './canvasRenderer';
import { TensionGraphRenderer } from './tensionGraph';
import type { GamePhase, PoemBlueprint, PoemLine, SaveData, SlotRuntimeState } from './types';

const SAVE_KEY = 'volta_architect_save_v1';
const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedIds: [],
  score: 0,
  lastLevelIndex: 0,
};

class VoltaArchitectGame {
  private audio: ScriptoriumAudio;
  private bgRenderer: BlueprintCanvasRenderer;
  private tensionGraph: TensionGraphRenderer;

  private phase: GamePhase = 'title';
  private paused = false;
  private levelIndex = 0;
  private score = 0;
  private completedIds = new Set<string>();

  private slotStates = new Map<number, SlotRuntimeState>();
  private selectedTile: string | null = null;
  private voltaArmed = false;
  private voltaPinned = false;
  private reflectionAnswered = false;

  private rafId = 0;
  private lastFrameTs = 0;
  private unsubscribeAutoSave: (() => void) | null = null;

  // DOM Elements
  private titleOverlay: HTMLElement;
  private uiRoot: HTMLElement;
  private startBtn: HTMLButtonElement;
  private levelTabsEl: HTMLElement;
  private scoreDisplayEl: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private poemTitleEl: HTMLElement;
  private poemFormBadgeEl: HTMLElement;
  private phaseBannerEl: HTMLElement;
  private progressBadgeEl: HTMLElement;
  private blueprintScrollEl: HTMLElement;
  private feedbackBoxEl: HTMLElement;
  private tilingCardEl: HTMLElement;
  private schemeSummaryEl: HTMLElement;
  private tileTrayEl: HTMLElement;
  private voltaCardEl: HTMLElement;
  private voltaStatusTagEl: HTMLElement;
  private voltaToolBtn: HTMLButtonElement;
  private voltaToolSubEl: HTMLElement;
  private graphCardEl: HTMLElement;
  private voltaLineBadgeEl: HTMLElement;
  private reflectionCardEl: HTMLElement;
  private reflectionQuestionEl: HTMLElement;
  private reflectionChoicesEl: HTMLElement;
  private sealCardEl: HTMLElement;
  private sealSummaryEl: HTMLElement;
  private nextLevelBtn: HTMLButtonElement;

  constructor() {
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.uiRoot = document.getElementById('ui-root')!;
    this.startBtn = document.getElementById('start-btn') as HTMLButtonElement;
    this.levelTabsEl = document.getElementById('level-tabs')!;
    this.scoreDisplayEl = document.getElementById('score-display')!;
    this.muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;
    this.poemTitleEl = document.getElementById('poem-title')!;
    this.poemFormBadgeEl = document.getElementById('poem-form-badge')!;
    this.phaseBannerEl = document.getElementById('phase-banner')!;
    this.progressBadgeEl = document.getElementById('progress-badge')!;
    this.blueprintScrollEl = document.getElementById('blueprint-scroll')!;
    this.feedbackBoxEl = document.getElementById('feedback-box')!;
    this.tilingCardEl = document.getElementById('tiling-card')!;
    this.schemeSummaryEl = document.getElementById('scheme-summary')!;
    this.tileTrayEl = document.getElementById('tile-tray')!;
    this.voltaCardEl = document.getElementById('volta-card')!;
    this.voltaStatusTagEl = document.getElementById('volta-status-tag')!;
    this.voltaToolBtn = document.getElementById('volta-tool-btn') as HTMLButtonElement;
    this.voltaToolSubEl = document.getElementById('volta-tool-sub')!;
    this.graphCardEl = document.getElementById('graph-card')!;
    this.voltaLineBadgeEl = document.getElementById('volta-line-badge')!;
    this.reflectionCardEl = document.getElementById('reflection-card')!;
    this.reflectionQuestionEl = document.getElementById('reflection-question')!;
    this.reflectionChoicesEl = document.getElementById('reflection-choices')!;
    this.sealCardEl = document.getElementById('seal-card')!;
    this.sealSummaryEl = document.getElementById('seal-summary')!;
    this.nextLevelBtn = document.getElementById('next-level-btn') as HTMLButtonElement;

    this.audio = new ScriptoriumAudio();
    this.audio.preload();

    const bgCanvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    this.bgRenderer = new BlueprintCanvasRenderer(bgCanvas, (pitchIdx) => {
      this.audio.playBorderChime(pitchIdx);
    });

    const tensionCanvas = document.getElementById('tension-canvas') as HTMLCanvasElement;
    this.tensionGraph = new TensionGraphRenderer(tensionCanvas);

    this.bindEvents();
    this.exposeWindowHandle();
    this.hydrateSave();
    this.loadLevel(0, true);
    this.startLoop();
  }

  private dismissTitleOverlay(): void {
    this.titleOverlay.classList.add('hidden', 'hidden-el');
    this.uiRoot.classList.remove('hidden-el');
  }

  private async hydrateSave(): Promise<void> {
    try {
      const raw = await loadState<SaveData>(SAVE_KEY, DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        if (Number.isFinite(raw.score) && raw.score > 0) {
          this.score = raw.score;
        }
        if (Array.isArray(raw.completedIds)) {
          raw.completedIds.forEach((id) => {
            if (POEM_BLUEPRINTS.some((b) => b.id === id)) {
              this.completedIds.add(id);
            }
          });
        }
        if (
          Number.isFinite(raw.lastLevelIndex) &&
          raw.lastLevelIndex >= 0 &&
          raw.lastLevelIndex < POEM_BLUEPRINTS.length
        ) {
          this.levelIndex = raw.lastLevelIndex;
        }
        this.updateHud();
        this.renderLevelTabs();
      }
    } catch {
      // Fall back to defaults cleanly
    }

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        [SAVE_KEY]: this.buildSaveSnapshot(),
      }),
      { intervalMs: 12000 },
    );
  }

  private buildSaveSnapshot(): SaveData {
    return {
      schemaVersion: 1,
      completedIds: Array.from(this.completedIds),
      score: this.score,
      lastLevelIndex: this.levelIndex,
    };
  }

  private persistProgress(): void {
    saveState(SAVE_KEY, this.buildSaveSnapshot()).catch(() => {});
  }

  private get blueprint(): PoemBlueprint {
    return POEM_BLUEPRINTS[this.levelIndex];
  }

  private bindEvents(): void {
    const startGame = () => {
      if (this.phase !== 'title') return;
      this.audio.unlockAndStartBgm();
      this.audio.playBorderChime(2);
      this.bgRenderer.triggerBorderShimmer(window.innerWidth * 0.5, 16, 1.0, false);
      this.dismissTitleOverlay();
      this.phase = 'tiling';
      this.updatePhaseUi();
      this.syncHandleState();
    };

    this.startBtn.addEventListener('click', startGame);
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        startGame();
      }
    });

    this.muteBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.muteBtn.textContent = muted ? 'Audio: Off' : 'Audio: On';
    });

    this.voltaToolBtn.addEventListener('click', () => {
      if (this.phase !== 'volta') return;
      this.audio.unlockAndStartBgm();
      this.voltaArmed = !this.voltaArmed;
      this.audio.playTileClick();
      this.updatePhaseUi();
      this.renderBlueprint();
    });

    this.nextLevelBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playBorderChime(4);
      const nextIdx = (this.levelIndex + 1) % POEM_BLUEPRINTS.length;
      this.loadLevel(nextIdx, false);
    });

    window.addEventListener('keydown', (e) => {
      if (this.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startGame();
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        const muted = this.audio.toggleMute();
        this.muteBtn.textContent = muted ? 'Audio: Off' : 'Audio: On';
      }
    });

    window.addEventListener('beforeunload', () => {
      this.unsubscribeAutoSave?.();
      this.bgRenderer.dispose();
    });
  }

  loadLevel(index: number, keepTitle: boolean): void {
    this.levelIndex = Math.max(0, Math.min(POEM_BLUEPRINTS.length - 1, index));
    const bp = this.blueprint;

    this.slotStates.clear();
    for (const line of bp.lines) {
      if (line.isSlot) {
        this.slotStates.set(line.lineNumber, {
          placedRhyme: null,
          variantIndex: line.initialVariantIndex ?? 0,
          locked: false,
        });
      }
    }

    this.selectedTile = bp.availableTiles[0] ?? null;
    this.voltaArmed = false;
    this.voltaPinned = false;
    this.reflectionAnswered = false;
    this.phase = keepTitle ? 'title' : 'tiling';
    this.tensionGraph.reset();

    this.poemTitleEl.textContent = bp.title;
    this.poemFormBadgeEl.textContent = bp.formName;
    this.schemeSummaryEl.textContent = bp.schemeSummary;
    this.voltaLineBadgeEl.textContent = `Volta: Line ${bp.voltaLine}`;

    this.setFeedback(
      `Drafting "${bp.title}" (${bp.meterNote}). Select a rhyme tile, tap an open socket, and calibrate syllables to lock each slot.`,
      'neutral',
    );

    this.renderLevelTabs();
    this.renderTileTray();
    this.renderBlueprint();
    this.updatePhaseUi();
    this.updateHud();
    this.syncHandleState();
  }

  private renderLevelTabs(): void {
    this.levelTabsEl.innerHTML = '';
    POEM_BLUEPRINTS.forEach((bp, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-tab';
      if (idx === this.levelIndex) btn.classList.add('active');
      const isDone = this.completedIds.has(bp.id);
      if (isDone) btn.classList.add('done');

      btn.innerHTML = `${bp.shortName}${isDone ? ' <span class="tab-check">✓</span>' : ''}`;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playTileClick();
        if (this.phase === 'title') {
          this.titleOverlay.classList.add('hidden');
        }
        this.loadLevel(idx, false);
        this.persistProgress();
      });
      this.levelTabsEl.appendChild(btn);
    });
  }

  private renderTileTray(): void {
    const bp = this.blueprint;
    this.tileTrayEl.innerHTML = '';
    for (const tile of bp.availableTiles) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rhyme-tile';
      if (this.selectedTile === tile) btn.classList.add('selected');
      btn.textContent = tile;
      btn.draggable = true;

      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.selectedTile = tile;
        this.audio.playTileClick();
        this.renderTileTray();
      });

      btn.addEventListener('dragstart', (e) => {
        this.selectedTile = tile;
        e.dataTransfer?.setData('text/plain', tile);
        this.renderTileTray();
      });

      this.tileTrayEl.appendChild(btn);
    }
  }

  private highlightEndWord(text: string, endWord: string): string {
    const idx = text.lastIndexOf(endWord);
    if (idx === -1) return this.escapeHtml(text);
    const before = this.escapeHtml(text.slice(0, idx));
    const word = this.escapeHtml(text.slice(idx));
    return `${before}<span class="end-rhyme">${word}</span>`;
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  private renderBlueprint(): void {
    const bp = this.blueprint;
    this.blueprintScrollEl.innerHTML = '';

    for (const stanza of bp.stanzas) {
      const frame = document.createElement('div');
      frame.className = 'stanza-frame';
      if (stanza.isPostVolta && this.voltaPinned) {
        frame.classList.add('volta-stanza');
      }

      const label = document.createElement('div');
      label.className = 'stanza-label';
      label.innerHTML = `<span>${stanza.name}</span><span>${stanza.schemeLabel}</span>`;
      frame.appendChild(label);

      const stanzaLines = bp.lines.filter(
        (l) => l.lineNumber >= stanza.startLine && l.lineNumber <= stanza.endLine,
      );

      for (const line of stanzaLines) {
        const row = this.createLineRow(line);
        frame.appendChild(row);
      }

      this.blueprintScrollEl.appendChild(frame);
    }
  }

  private createLineRow(line: PoemLine): HTMLElement {
    const row = document.createElement('div');
    row.className = 'line-row';
    row.dataset.line = String(line.lineNumber);

    const slotState = this.slotStates.get(line.lineNumber);
    const isInteractive = line.isSlot && slotState && !slotState.locked;
    const isLockedSlot = line.isSlot && slotState && slotState.locked;

    if (isInteractive) row.classList.add('interactive-slot');
    if (isLockedSlot) row.classList.add('locked-slot');
    if (this.phase === 'volta' && this.voltaArmed) {
      row.classList.add('volta-selectable');
    }
    if (this.voltaPinned && line.lineNumber === this.blueprint.voltaLine) {
      row.classList.add('volta-pinned');
    }

    // Column 1: Line number + inline volta hinge icon when pinned
    const numEl = document.createElement('div');
    numEl.className = 'line-num';
    if (this.voltaPinned && line.lineNumber === this.blueprint.voltaLine) {
      numEl.innerHTML = `<img class="volta-marker-inline" src="assets/sprites/volta_hinge.png" alt="Volta">`;
    } else {
      numEl.textContent = String(line.lineNumber);
    }

    // Column 2: Rhyme socket
    const socketEl = document.createElement('div');
    socketEl.className = 'rhyme-socket';
    if (!line.isSlot) {
      socketEl.classList.add('fixed');
      socketEl.textContent = line.rhyme;
    } else if (slotState?.placedRhyme) {
      socketEl.classList.add('placed');
      socketEl.textContent = slotState.placedRhyme;
    } else {
      socketEl.classList.add('open');
      socketEl.textContent = '?';
    }

    if (line.isSlot && slotState && !slotState.locked) {
      socketEl.addEventListener('click', (e) => {
        e.stopPropagation();
        this.handlePlaceRhyme(line, row);
      });
      socketEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        socketEl.classList.add('drop-target');
      });
      socketEl.addEventListener('dragleave', () => {
        socketEl.classList.remove('drop-target');
      });
      socketEl.addEventListener('drop', (e) => {
        e.preventDefault();
        socketEl.classList.remove('drop-target');
        const dragged = e.dataTransfer?.getData('text/plain');
        if (dragged) this.selectedTile = dragged;
        this.handlePlaceRhyme(line, row);
      });
    }

    // Column 3: Poetry line text
    const textEl = document.createElement('div');
    textEl.className = 'line-text';
    const activeVariant =
      line.isSlot && line.variants && slotState
        ? line.variants[slotState.variantIndex]
        : { text: line.text, syllables: line.targetSyllables };
    textEl.innerHTML = this.highlightEndWord(activeVariant.text, line.endWord);

    // Column 4: Syllable caliper badge / interactive tuner pill
    const sylWrap = document.createElement('div');
    sylWrap.className = 'syllable-control';

    const sylMatches = activeVariant.syllables === line.targetSyllables;
    if (line.isSlot && slotState && !slotState.locked && line.variants) {
      const tunePill = document.createElement('span');
      tunePill.className = `syl-btn ${sylMatches ? 'matched' : 'needs-tune'}`;
      tunePill.setAttribute('tabindex', '0');
      tunePill.title = 'Click or tap to tune syllable measure';
      tunePill.textContent = `${activeVariant.syllables}/${line.targetSyllables} ↻`;
      tunePill.addEventListener('click', (e) => {
        e.stopPropagation();
        this.handleTuneSyllables(line, row);
      });
      tunePill.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          this.handleTuneSyllables(line, row);
        }
      });
      sylWrap.appendChild(tunePill);
    } else {
      const badge = document.createElement('span');
      badge.className = 'syl-badge';
      if (!line.isSlot) {
        badge.classList.add('fixed');
        badge.textContent = `${line.targetSyllables} syl`;
      } else {
        badge.classList.add('matched');
        badge.textContent = `${activeVariant.syllables}/${line.targetSyllables}`;
      }
      sylWrap.appendChild(badge);
    }

    // Clicking the row during Volta placement phase
    row.addEventListener('click', () => {
      if (this.phase === 'volta' && this.voltaArmed) {
        this.handlePinVolta(line.lineNumber, row);
      }
    });

    row.appendChild(numEl);
    row.appendChild(socketEl);
    row.appendChild(textEl);
    row.appendChild(sylWrap);
    return row;
  }

  private handlePlaceRhyme(line: PoemLine, rowEl: HTMLElement): void {
    this.audio.unlockAndStartBgm();
    if (!this.selectedTile) {
      this.setFeedback('Select a rhyme tile from the Curator\'s Desk tray first.', 'neutral');
      return;
    }

    const slot = this.slotStates.get(line.lineNumber);
    if (!slot || slot.locked) return;

    if (this.selectedTile !== line.rhyme) {
      this.audio.playErrorThud();
      rowEl.classList.remove('shake');
      void rowEl.offsetWidth;
      rowEl.classList.add('shake');
      this.setFeedback(
        `Tile "${this.selectedTile}" does not match Line ${line.lineNumber}'s end-word ("${line.endWord.replace(/[.,;?:]$/, '')}"). Check the ${this.blueprint.formName} rhyme scheme (${this.blueprint.schemeSummary}).`,
        'error',
      );
      return;
    }

    slot.placedRhyme = this.selectedTile;
    this.audio.playTileClick();
    this.checkSlotLock(line, rowEl);
  }

  private handleTuneSyllables(line: PoemLine, rowEl: HTMLElement): void {
    this.audio.unlockAndStartBgm();
    const slot = this.slotStates.get(line.lineNumber);
    if (!slot || slot.locked || !line.variants) return;

    slot.variantIndex = (slot.variantIndex + 1) % line.variants.length;
    const chosen = line.variants[slot.variantIndex];
    const matched = chosen.syllables === line.targetSyllables;
    this.audio.playSyllableTick(matched);

    if (matched && !slot.placedRhyme) {
      this.setFeedback(
        `Line ${line.lineNumber} calibrated to ${line.targetSyllables} syllables! Now place its matching rhyme tile to lock it in gold.`,
        'neutral',
      );
    } else if (!matched) {
      this.setFeedback(
        `Line ${line.lineNumber} measures ${chosen.syllables} syllables — tune it to exact ${line.targetSyllables}-syllable meter.`,
        'neutral',
      );
    }

    this.checkSlotLock(line, rowEl);
  }

  private checkSlotLock(line: PoemLine, rowEl: HTMLElement): void {
    const slot = this.slotStates.get(line.lineNumber);
    if (!slot || !line.variants) return;

    const chosen = line.variants[slot.variantIndex];
    const rhymeOk = slot.placedRhyme === line.rhyme;
    const meterOk = chosen.syllables === line.targetSyllables;

    if (rhymeOk && meterOk) {
      slot.locked = true;
      this.score += 50;
      this.audio.playSlotLock();
      const rect = rowEl.getBoundingClientRect();
      this.bgRenderer.triggerBorderShimmer(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, 0.9, false);

      const { locked, total } = this.getSlotCounts();
      if (locked === total) {
        this.phase = 'volta';
        this.voltaArmed = true;
        this.setFeedback(this.blueprint.voltaPrompt, 'success');
      } else {
        this.setFeedback(
          `Line ${line.lineNumber} locked in gold! (${line.rhyme} · ${line.targetSyllables} syllables). ${total - locked} structural slot${total - locked === 1 ? '' : 's'} remaining.`,
          'success',
        );
      }
    }

    this.renderBlueprint();
    this.updatePhaseUi();
    this.updateHud();
    this.syncHandleState();
  }

  private handlePinVolta(lineNumber: number, rowEl?: HTMLElement): void {
    this.audio.unlockAndStartBgm();
    if (this.phase !== 'volta') return;

    const bp = this.blueprint;
    if (lineNumber !== bp.voltaLine) {
      this.audio.playErrorThud();
      if (rowEl) {
        rowEl.classList.remove('shake');
        void rowEl.offsetWidth;
        rowEl.classList.add('shake');
      }
      const hint = lineNumber < bp.voltaLine ? bp.beforeVoltaHint : bp.afterVoltaHint;
      this.setFeedback(`Line ${lineNumber}: ${hint}`, 'error');
      return;
    }

    // Exact Volta pinned!
    this.voltaPinned = true;
    this.voltaArmed = false;
    this.phase = 'reflection';
    this.score += 150;
    this.audio.playVoltaSnap();
    this.bgRenderer.triggerBorderShimmer(window.innerWidth * 0.5, window.innerHeight * 0.45, 1.25, false);

    this.setFeedback(bp.voltaSuccessNote, 'success');
    this.renderBlueprint();
    this.updatePhaseUi();
    this.tensionGraph.reveal(bp);
    this.renderReflection();
    this.updateHud();
    this.syncHandleState();
  }

  private renderReflection(): void {
    const bp = this.blueprint;
    this.reflectionQuestionEl.textContent = bp.reflection.question;
    this.reflectionChoicesEl.innerHTML = '';

    bp.reflection.choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.textContent = choice.text;
      btn.addEventListener('click', () => {
        if (this.reflectionAnswered) return;
        this.audio.unlockAndStartBgm();
        if (!choice.isCorrect) {
          btn.classList.add('wrong');
          this.audio.playErrorThud();
          this.setFeedback(choice.feedback, 'error');
          return;
        }

        btn.classList.add('correct');
        this.reflectionAnswered = true;
        this.phase = 'complete';
        this.score += 200;
        this.completedIds.add(bp.id);
        this.audio.playSealComplete();
        this.bgRenderer.triggerBorderShimmer(window.innerWidth * 0.72, window.innerHeight * 0.72, 1.35, false);

        this.setFeedback(choice.feedback, 'success');
        this.persistProgress();
        this.renderLevelTabs();
        this.updatePhaseUi();
        this.updateHud();
        this.syncHandleState();
      });
      this.reflectionChoicesEl.appendChild(btn);
    });
  }

  private getSlotCounts(): { locked: number; total: number } {
    let locked = 0;
    let total = 0;
    this.slotStates.forEach((s) => {
      total++;
      if (s.locked) locked++;
    });
    return { locked, total };
  }

  private updateHud(): void {
    this.scoreDisplayEl.textContent = `Curator Score: ${this.score}`;
    const { locked, total } = this.getSlotCounts();
    this.progressBadgeEl.textContent = `${locked} / ${total} Locked`;
  }

  private updatePhaseUi(): void {
    const bp = this.blueprint;
    if (this.phase === 'tiling' || this.phase === 'title') {
      this.phaseBannerEl.textContent = 'Step 1: Lock Rhyme & Syllables';
      this.tilingCardEl.classList.remove('hidden-el');
      this.voltaCardEl.classList.remove('hidden-el');
      this.voltaToolBtn.disabled = true;
      this.voltaToolBtn.classList.remove('armed');
      this.voltaStatusTagEl.textContent = 'Locked';
      this.voltaToolSubEl.textContent = 'Complete all structural tiles first.';
      this.graphCardEl.classList.add('hidden-el');
      this.reflectionCardEl.classList.add('hidden-el');
      this.sealCardEl.classList.add('hidden-el');
    } else if (this.phase === 'volta') {
      this.phaseBannerEl.textContent = 'Step 2: Pin the Golden Volta Hinge';
      this.tilingCardEl.classList.add('hidden-el');
      this.voltaCardEl.classList.remove('hidden-el');
      this.voltaToolBtn.disabled = false;
      this.voltaToolBtn.classList.toggle('armed', this.voltaArmed);
      this.voltaStatusTagEl.textContent = this.voltaArmed ? 'Armed — Tap Line' : 'Ready';
      this.voltaToolSubEl.textContent = this.voltaArmed
        ? 'Click or tap the exact turning line on the blueprint.'
        : 'Tap to arm the Volta Hinge.';
      this.graphCardEl.classList.add('hidden-el');
      this.reflectionCardEl.classList.add('hidden-el');
      this.sealCardEl.classList.add('hidden-el');
    } else if (this.phase === 'reflection') {
      this.phaseBannerEl.textContent = 'Step 3: Thematic Tension & Reflection';
      this.tilingCardEl.classList.add('hidden-el');
      this.voltaCardEl.classList.add('hidden-el');
      this.graphCardEl.classList.remove('hidden-el');
      this.reflectionCardEl.classList.remove('hidden-el');
      this.sealCardEl.classList.add('hidden-el');
    } else if (this.phase === 'complete') {
      this.phaseBannerEl.textContent = 'Blueprint Archived ✓';
      this.tilingCardEl.classList.add('hidden-el');
      this.voltaCardEl.classList.add('hidden-el');
      this.graphCardEl.classList.remove('hidden-el');
      this.reflectionCardEl.classList.remove('hidden-el');
      this.sealCardEl.classList.remove('hidden-el');

      const allDone = this.completedIds.size === POEM_BLUEPRINTS.length;
      this.sealSummaryEl.textContent = allDone
        ? `All ${POEM_BLUEPRINTS.length} poetic forms archived! Final Curator Score: ${this.score}.`
        : `${bp.formName} sealed (${this.completedIds.size}/${POEM_BLUEPRINTS.length} archived).`;
      this.nextLevelBtn.textContent = allDone ? 'Revisit Level I →' : 'Next Blueprint →';
    }
  }

  private setFeedback(msg: string, tone: 'neutral' | 'error' | 'success'): void {
    this.feedbackBoxEl.textContent = msg;
    this.feedbackBoxEl.className = 'feedback-box';
    if (tone === 'error') this.feedbackBoxEl.classList.add('error');
    if (tone === 'success') this.feedbackBoxEl.classList.add('success');
  }

  private startLoop(): void {
    this.lastFrameTs = performance.now();
    const tick = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastFrameTs) / 1000));
      this.lastFrameTs = ts;
      if (!this.paused) {
        this.step(dt);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private step(dt: number): void {
    this.bgRenderer.update(dt);
    this.bgRenderer.render();
    this.tensionGraph.update(dt);
    this.syncHandleState();
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: {
        screen: 'title',
        phase: this.phase,
        levelIndex: this.levelIndex,
        levelId: this.blueprint.id,
        score: this.score,
        lives: 3,
        lockedSlots: 0,
        totalSlots: 0,
        voltaPinned: false,
        completedCount: 0,
        player: { x: 640, y: 360 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startLevel: (index: number) => {
        this.dismissTitleOverlay();
        this.loadLevel(index, false);
      },
      solveCurrentTiling: () => {
        if (this.phase === 'title') {
          this.dismissTitleOverlay();
          this.phase = 'tiling';
        }
        for (const line of this.blueprint.lines) {
          if (line.isSlot && line.variants) {
            const slot = this.slotStates.get(line.lineNumber);
            if (slot && !slot.locked) {
              slot.placedRhyme = line.rhyme;
              const matchIdx = line.variants.findIndex((v) => v.syllables === line.targetSyllables);
              slot.variantIndex = matchIdx >= 0 ? matchIdx : 1;
              slot.locked = true;
              this.score += 50;
            }
          }
        }
        this.phase = 'volta';
        this.voltaArmed = true;
        this.setFeedback(this.blueprint.voltaPrompt, 'success');
        this.renderBlueprint();
        this.updatePhaseUi();
        this.updateHud();
        this.syncHandleState();
      },
      pinVolta: (lineNumber: number) => {
        this.handlePinVolta(lineNumber);
      },
    };
  }

  private syncHandleState(): void {
    if (!window.game) return;
    const { locked, total } = this.getSlotCounts();
    const ptr = this.bgRenderer.getPointer();
    window.game.state = {
      screen: this.phase === 'title' ? 'title' : 'playing',
      phase: this.phase,
      levelIndex: this.levelIndex,
      levelId: this.blueprint.id,
      score: this.score,
      lives: 3,
      lockedSlots: locked,
      totalSlots: total,
      voltaPinned: this.voltaPinned,
      completedCount: this.completedIds.size,
      player: { x: Math.round(ptr.x), y: Math.round(ptr.y) },
    };
  }
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }
  new VoltaArchitectGame();
}

boot();
