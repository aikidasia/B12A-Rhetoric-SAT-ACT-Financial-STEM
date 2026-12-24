import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { LabAudio } from './audio';
import { CircuitCanvas } from './circuitCanvas';
import { PARAGRAPHS } from './paragraphs';
import type {
  CircuitEvaluation,
  GameHandle,
  GamePublicState,
  ParagraphData,
  SavedProgress,
  ScreenState,
  UnstableRuntime,
} from './types';

const STORAGE_KEY = 'prose_flow_circuit_v1';
const DEFAULT_SAVE: SavedProgress = {
  schemaVersion: 1,
  highScore: 0,
  completedIds: [],
  lastParagraphIndex: 0,
};

const GLITCH_CHARS = '!#$%&*+/?<>@~01';

function glitchifyText(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch !== ' ' && Math.random() < 0.24) {
      out += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
    } else {
      out += ch;
    }
  }
  return out;
}

export class ProseFlowGame {
  private audio: LabAudio;
  private canvasRenderer: CircuitCanvas;

  private paragraphIndex = 0;
  private variants: (0 | 1)[] = [];
  private unstableStates: UnstableRuntime[] = [];
  private evalState: CircuitEvaluation;

  private screen: ScreenState = 'title';
  private paused = false;
  private flips = 0;
  private score = 0;
  private bonusScore = 0;
  private elapsedSec = 0;
  private glitchVisualTick = 0;
  private toastTimer = 0;

  private save: SavedProgress = { ...DEFAULT_SAVE };
  private unsubscribeAutoSave: (() => void) | null = null;

  // DOM references
  private gridEl: HTMLElement;
  private tabsEl: HTMLElement;
  private hudFlowEl: HTMLElement;
  private hudFlipsEl: HTMLElement;
  private hudScoreEl: HTMLElement;
  private topicTermEl: HTMLElement;
  private instBarEl: HTMLElement;
  private instTextEl: HTMLElement;
  private defaultInstruction = 'Click any sentence to flip its clause order and link Old → New from 1 to 6';
  private titleOverlayEl: HTMLElement;
  private certOverlayEl: HTMLElement;
  private certPaperEl: HTMLElement;
  private muteBtnEl: HTMLButtonElement;
  private muteIconEl: HTMLElement;

  private rafId = 0;
  private lastFrameMs = 0;

  constructor() {
    this.audio = new LabAudio();
    const canvas = document.getElementById('circuit-canvas') as HTMLCanvasElement;
    this.canvasRenderer = new CircuitCanvas(canvas);

    this.gridEl = document.getElementById('circuit-grid')!;
    this.tabsEl = document.getElementById('paragraph-tabs')!;
    this.hudFlowEl = document.getElementById('hud-flow')!;
    this.hudFlipsEl = document.getElementById('hud-flips')!;
    this.hudScoreEl = document.getElementById('hud-score')!;
    this.topicTermEl = document.getElementById('topic-term')!;
    this.instBarEl = document.getElementById('instruction-bar')!;
    this.instTextEl = document.getElementById('inst-text')!;
    this.titleOverlayEl = document.getElementById('title-overlay')!;
    this.certOverlayEl = document.getElementById('cert-overlay')!;
    this.certPaperEl = document.getElementById('cert-paper')!;
    this.muteBtnEl = document.getElementById('btn-mute') as HTMLButtonElement;
    this.muteIconEl = document.getElementById('mute-icon')!;

    this.evalState = this.createEmptyEval();
    this.bindEvents();
    this.loadParagraph(0, false);
    this.updateDeviceInstructionCopy();
    this.syncMuteUI();
  }

  public async init(): Promise<void> {
    await this.audio.preload();

    const loaded = await loadState<SavedProgress>(STORAGE_KEY, DEFAULT_SAVE);
    if (loaded && typeof loaded === 'object') {
      this.save = {
        ...DEFAULT_SAVE,
        ...loaded,
        highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
        completedIds: Array.isArray(loaded.completedIds) ? loaded.completedIds : [],
        lastParagraphIndex:
          Number.isFinite(loaded.lastParagraphIndex) &&
          loaded.lastParagraphIndex >= 0 &&
          loaded.lastParagraphIndex < PARAGRAPHS.length
            ? loaded.lastParagraphIndex
            : 0,
      };
    }

    this.renderTabs();

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        [STORAGE_KEY]: {
          ...this.save,
          highScore: Math.max(this.save.highScore, this.score),
          lastParagraphIndex: this.paragraphIndex,
        },
      }),
      { intervalMs: 12000 },
    );

    this.lastFrameMs = performance.now();
    this.loop(this.lastFrameMs);
  }

  private createEmptyEval(): CircuitEvaluation {
    return {
      nodeLinked: [false, false, false, false, false, false],
      nodeStalled: [false, false, false, false, false, false],
      bridgeActive: [false, false, false, false, false],
      bridgeLocalMatch: [false, false, false, false, false],
      connectedCount: 0,
      isComplete: false,
      firstStallIndex: 0,
    };
  }

  private getCurrentParagraph(): ParagraphData {
    return PARAGRAPHS[this.paragraphIndex];
  }

  private updateDeviceInstructionCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.defaultInstruction = isCoarse
      ? 'Tap any sentence to flip its clause order and link Old → New from 1 to 6'
      : 'Click any sentence to flip its clause order and link Old → New from 1 to 6';
    this.instTextEl.textContent = this.defaultInstruction;
  }

  private bindEvents(): void {
    const startBtn = document.getElementById('btn-start')!;
    startBtn.addEventListener('click', () => {
      this.start();
    });

    // Allow tapping anywhere on title overlay background to start
    this.titleOverlayEl.addEventListener('click', (e) => {
      if (e.target === this.titleOverlayEl) {
        this.start();
      }
    });

    this.muteBtnEl.addEventListener('click', () => {
      this.audio.toggleMute();
      this.syncMuteUI();
    });

    document.getElementById('btn-next-paragraph')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const nextIdx = (this.paragraphIndex + 1) % PARAGRAPHS.length;
      this.selectParagraph(nextIdx);
    });

    document.getElementById('btn-replay')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.selectParagraph(this.paragraphIndex);
    });

    window.addEventListener('resize', () => {
      this.canvasRenderer.resize();
    });

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.start();
        return;
      }
      if (this.screen === 'playing') {
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= 6) {
          e.preventDefault();
          this.flipSentence(num - 1);
        } else if (e.key.toLowerCase() === 'm') {
          this.audio.toggleMute();
          this.syncMuteUI();
        }
      } else if (this.screen === 'gameover') {
        if (e.key === 'Enter' || e.key.toLowerCase() === 'n') {
          e.preventDefault();
          this.selectParagraph((this.paragraphIndex + 1) % PARAGRAPHS.length);
        } else if (e.key.toLowerCase() === 'r') {
          e.preventDefault();
          this.selectParagraph(this.paragraphIndex);
        }
      }
    });
  }

  private syncMuteUI(): void {
    const muted = this.audio.isMuted();
    this.muteIconEl.textContent = muted ? 'SFX OFF' : 'SFX ON';
    this.muteBtnEl.classList.toggle('muted', muted);
  }

  public start(): void {
    this.audio.unlockAndStartBgm();
    this.screen = 'playing';
    document.body.classList.remove('screen-title');
    this.titleOverlayEl.classList.remove('overlay-visible');
    this.titleOverlayEl.hidden = true;
    this.certOverlayEl.classList.remove('overlay-visible');
    this.certOverlayEl.hidden = true;
    this.audio.playFlip();
    this.showToast(this.defaultInstruction, 'info');
  }

  public selectParagraph(index: number): void {
    const clamped = ((index % PARAGRAPHS.length) + PARAGRAPHS.length) % PARAGRAPHS.length;
    document.body.classList.remove('screen-title');
    this.certOverlayEl.classList.remove('overlay-visible');
    this.certOverlayEl.hidden = true;
    this.titleOverlayEl.classList.remove('overlay-visible');
    this.titleOverlayEl.hidden = true;
    this.screen = 'playing';
    this.loadParagraph(clamped, true);
  }

  private loadParagraph(index: number, announce: boolean): void {
    this.paragraphIndex = index;
    const para = this.getCurrentParagraph();
    this.variants = para.sentences.map((s) => s.initialVariant);
    this.flips = 0;
    this.bonusScore = 0;
    this.elapsedSec = 0;

    this.unstableStates = [];
    para.sentences.forEach((s, idx) => {
      if (s.unstableTerm && s.unstableIntervalSec) {
        this.unstableStates.push({
          nodeIndex: idx,
          timerSec: 0,
          intervalSec: s.unstableIntervalSec,
          warningSec: 2.2,
          isWarning: false,
          lastFlippedAtSec: -10,
        });
      }
    });

    this.topicTermEl.textContent = para.topicDisplay;
    this.evalState = this.evaluateCircuit();
    this.recomputeScore();
    this.renderTabs();
    this.renderBoard();
    this.updateHud();

    if (announce) {
      this.audio.playFlip();
      this.showToast(`Loaded: ${para.title}`, 'info');
    }
  }

  private evaluateCircuit(): CircuitEvaluation {
    const para = this.getCurrentParagraph();
    const nodeLinked = [false, false, false, false, false, false];
    const nodeStalled = [false, false, false, false, false, false];
    const bridgeActive = [false, false, false, false, false];
    const bridgeLocalMatch = [false, false, false, false, false];

    // Local matches between adjacent sentences
    for (let i = 0; i < 5; i++) {
      const currVar = para.sentences[i].variants[this.variants[i]];
      const nextVar = para.sentences[i + 1].variants[this.variants[i + 1]];
      bridgeLocalMatch[i] = currVar.newConcept === nextVar.oldConcept;
    }

    // Continuous flow from Topic Source -> S1 -> S2 -> ... -> S6
    let connectedCount = 0;
    let firstStallIndex = -1;

    const s0Var = para.sentences[0].variants[this.variants[0]];
    if (s0Var.oldConcept === para.topicConcept) {
      nodeLinked[0] = true;
      connectedCount = 1;

      for (let i = 0; i < 5; i++) {
        if (bridgeLocalMatch[i]) {
          bridgeActive[i] = true;
          nodeLinked[i + 1] = true;
          connectedCount = i + 2;
        } else {
          nodeStalled[i + 1] = true;
          firstStallIndex = i + 1;
          break;
        }
      }
    } else {
      nodeStalled[0] = true;
      firstStallIndex = 0;
    }

    return {
      nodeLinked,
      nodeStalled,
      bridgeActive,
      bridgeLocalMatch,
      connectedCount,
      isComplete: connectedCount === 6,
      firstStallIndex,
    };
  }

  private recomputeScore(): void {
    const base = this.evalState.connectedCount * 150;
    const completionBonus = this.evalState.isComplete ? 400 : 0;
    const efficiencyBonus = this.evalState.isComplete
      ? Math.max(0, 300 - this.flips * 20)
      : 0;
    this.score = Math.max(0, base + completionBonus + efficiencyBonus + this.bonusScore);
  }

  public flipSentence(index: number): void {
    if (index < 0 || index >= 6) return;
    if (this.screen === 'title') {
      this.start();
    }
    if (this.screen !== 'playing') return;

    this.audio.unlockAndStartBgm();

    const prevEval = this.evalState;
    this.variants[index] = this.variants[index] === 0 ? 1 : 0;
    this.flips += 1;

    // Check if this node is unstable and currently warning -> stabilize!
    const unstable = this.unstableStates.find((u) => u.nodeIndex === index);
    if (unstable) {
      unstable.lastFlippedAtSec = this.elapsedSec;
      if (unstable.isWarning) {
        unstable.isWarning = false;
        unstable.timerSec = 0;
        this.bonusScore += 50;
        this.audio.playStabilize();
        this.showToast(`S${index + 1} UNSTABLE TERM STABILIZED +50`, 'info');
      }
    }

    this.evalState = this.evaluateCircuit();
    this.recomputeScore();

    // Audio & particle feedback
    if (this.evalState.connectedCount > prevEval.connectedCount) {
      this.audio.playBridgeLock(this.evalState.connectedCount - 1);
      const portEl = document.querySelector(`[data-port="out-${index}"]`) as HTMLElement | null;
      if (portEl) {
        const r = portEl.getBoundingClientRect();
        this.canvasRenderer.spawnBurst(r.left + r.width / 2, r.top + r.height / 2, '#38e8ff', 14);
      }
    } else if (this.evalState.nodeStalled[index]) {
      this.audio.playFlip();
      this.audio.playStall();
      this.showToast(`Current stalled at S${index + 1} — match Old anchor to previous New payload`, 'stall');
    } else {
      this.audio.playFlip();
    }

    this.renderBoard(index);
    this.updateHud();

    if (this.evalState.isComplete) {
      this.handleVictory();
    }
  }

  public solveCurrent(): void {
    if (this.screen === 'title') {
      this.start();
    }
    if (this.screen !== 'playing') return;
    const para = this.getCurrentParagraph();
    this.variants = para.sentences.map((s) => s.correctVariant);
    this.evalState = this.evaluateCircuit();
    this.recomputeScore();
    this.renderBoard();
    this.updateHud();
    if (this.evalState.isComplete) {
      this.handleVictory();
    }
  }

  private handleVictory(): void {
    this.screen = 'gameover';
    const para = this.getCurrentParagraph();

    // Clear all glitch warnings
    for (const u of this.unstableStates) {
      u.isWarning = false;
    }

    // Update persistent records
    this.save.highScore = Math.max(this.save.highScore, this.score);
    if (!this.save.completedIds.includes(para.id)) {
      this.save.completedIds.push(para.id);
    }
    this.save.lastParagraphIndex = this.paragraphIndex;
    void saveState(STORAGE_KEY, this.save);

    this.renderTabs();
    this.renderBoard();
    this.canvasRenderer.spawnCelebration();
    this.audio.playCertificatePrint();

    // Populate glowing Academic Certificate
    document.getElementById('cert-topic')!.textContent = `${para.title} (${para.discipline})`;
    document.getElementById('cert-cohesion')!.textContent = '100%';
    document.getElementById('cert-flips')!.textContent = String(this.flips);
    document.getElementById('cert-time')!.textContent = `${Math.max(1, Math.round(this.elapsedSec))}s`;
    document.getElementById('cert-score')!.textContent = String(this.score);

    const assembled = para.sentences
      .map((s) => s.variants[s.correctVariant].segments.map((seg) => seg.text).join(''))
      .join(' ');
    document.getElementById('cert-preview')!.textContent = assembled;

    // Show & trigger thermal printout animation
    this.certOverlayEl.hidden = false;
    this.certPaperEl.classList.remove('printing');
    void this.certPaperEl.offsetWidth;
    this.certPaperEl.classList.add('printing');
    requestAnimationFrame(() => {
      this.certOverlayEl.classList.add('overlay-visible');
    });
  }

  private showToast(msg: string, tone: 'info' | 'warn' | 'stall'): void {
    this.instTextEl.textContent = msg;
    this.instBarEl.classList.remove('tone-warn', 'tone-stall');
    if (tone === 'warn') this.instBarEl.classList.add('tone-warn');
    if (tone === 'stall') this.instBarEl.classList.add('tone-stall');
    this.toastTimer = tone === 'info' ? 2.2 : 2.8;
  }

  private renderTabs(): void {
    this.tabsEl.innerHTML = '';
    PARAGRAPHS.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'para-tab';
      if (idx === this.paragraphIndex) btn.classList.add('active');
      if (this.save.completedIds.includes(p.id)) btn.classList.add('completed');
      btn.textContent = p.shortTitle;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === this.paragraphIndex));
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.selectParagraph(idx);
      });
      this.tabsEl.appendChild(btn);
    });
  }

  private renderBoard(flippedIndex = -1): void {
    const para = this.getCurrentParagraph();
    this.gridEl.innerHTML = '';

    para.sentences.forEach((sent, idx) => {
      const variant = sent.variants[this.variants[idx]];
      const isLinked = this.evalState.nodeLinked[idx];
      const isStalled = this.evalState.nodeStalled[idx];
      const unstable = this.unstableStates.find((u) => u.nodeIndex === idx);
      const isGlitching = Boolean(unstable && unstable.isWarning && !this.evalState.isComplete);

      const card = document.createElement('div');
      card.className = 'sentence-node';
      card.setAttribute('role', 'listitem');
      card.setAttribute('tabindex', '0');
      card.dataset.nodeIndex = String(idx);

      if (this.evalState.isComplete) {
        card.classList.add('state-complete');
      } else if (isLinked) {
        card.classList.add('state-linked');
      } else if (isStalled) {
        card.classList.add('state-stalled');
      }
      if (isGlitching) {
        card.classList.add('state-glitching');
      }
      if (idx === flippedIndex) {
        card.classList.add('just-flipped');
      }

      // Left Input Port (OLD) & Right Output Port (NEW)
      const portIn = document.createElement('span');
      portIn.className = 'node-port node-port-in';
      portIn.dataset.port = `in-${idx}`;

      const portOut = document.createElement('span');
      portOut.className = 'node-port node-port-out';
      portOut.dataset.port = `out-${idx}`;

      // Header
      const header = document.createElement('div');
      header.className = 'node-header';

      const meta = document.createElement('div');
      meta.className = 'node-meta';

      const idxBadge = document.createElement('span');
      idxBadge.className = 'node-index';
      idxBadge.textContent = `S${sent.id}`;

      const voiceBadge = document.createElement('span');
      voiceBadge.className = 'voice-tag';
      voiceBadge.textContent = variant.voiceLabel;

      const statusTag = document.createElement('span');
      statusTag.className = 'status-tag';
      if (isGlitching) {
        statusTag.classList.add('tag-glitch');
        statusTag.textContent = '[!] UNSTABLE';
      } else if (isLinked) {
        statusTag.classList.add('tag-linked');
        statusTag.textContent = 'LINKED';
      } else if (isStalled) {
        statusTag.classList.add('tag-stalled');
        statusTag.textContent = 'STALLED';
      } else {
        statusTag.classList.add('tag-waiting');
        statusTag.textContent = unstable ? 'UNSTABLE NODE' : 'STANDBY';
      }

      meta.append(idxBadge, voiceBadge, statusTag);

      const flipBtn = document.createElement('button');
      flipBtn.type = 'button';
      flipBtn.className = 'flip-btn';
      flipBtn.textContent = '⇄ FLIP';
      flipBtn.setAttribute('aria-label', `Flip clause order of Sentence ${sent.id}`);
      flipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.flipSentence(idx);
      });

      header.append(meta, flipBtn);

      // Prose paragraph text
      const prose = document.createElement('p');
      prose.className = 'node-prose';
      for (const seg of variant.segments) {
        if (!seg.role) {
          prose.appendChild(document.createTextNode(seg.text));
        } else {
          const span = document.createElement('span');
          span.className = seg.role === 'old' ? 'term-old' : 'term-new';
          if (seg.unstable) {
            span.classList.add('term-unstable');
            if (isGlitching) {
              span.classList.add('is-glitching');
              span.textContent = glitchifyText(seg.text);
            } else {
              span.textContent = seg.text;
            }
          } else {
            span.textContent = seg.text;
          }
          prose.appendChild(span);
        }
      }

      // Footer Old -> New slot badges
      const slots = document.createElement('div');
      slots.className = 'node-slots';

      const oldChip = document.createElement('span');
      oldChip.className = 'slot-chip slot-old';
      oldChip.textContent = `OLD: ${variant.oldDisplay}`;

      const arrow = document.createElement('span');
      arrow.className = 'slot-arrow';
      arrow.textContent = '→';

      const newChip = document.createElement('span');
      newChip.className = 'slot-chip slot-new';
      newChip.textContent = `NEW: ${variant.newDisplay}`;

      slots.append(oldChip, arrow, newChip);

      card.append(portIn, portOut, header, prose, slots);

      card.addEventListener('click', () => {
        this.flipSentence(idx);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.flipSentence(idx);
        }
      });

      this.gridEl.appendChild(card);
    });
  }

  private updateHud(): void {
    this.hudFlowEl.textContent = `${this.evalState.connectedCount} / 6`;
    this.hudFlipsEl.textContent = String(this.flips);
    this.hudScoreEl.textContent = String(this.score);
  }

  public step(dt: number): void {
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);

    if (this.toastTimer > 0) {
      this.toastTimer -= clampedDt;
      if (this.toastTimer <= 0) {
        this.instBarEl.classList.remove('tone-warn', 'tone-stall');
        this.instTextEl.textContent = this.defaultInstruction;
      }
    }

    if (this.screen === 'playing' && !this.paused && !this.evalState.isComplete) {
      this.elapsedSec += clampedDt;
      this.glitchVisualTick += clampedDt;

      let needsBoardRefresh = false;

      for (const u of this.unstableStates) {
        u.timerSec += clampedDt;
        const timeLeft = u.intervalSec - u.timerSec;

        if (!u.isWarning && timeLeft <= u.warningSec && timeLeft > 0) {
          u.isWarning = true;
          needsBoardRefresh = true;
          this.audio.playGlitch();
          this.showToast(`⚡ S${u.nodeIndex + 1} academic term destabilizing!`, 'warn');
        } else if (u.timerSec >= u.intervalSec) {
          u.timerSec = 0;
          u.isWarning = false;

          // Fair guard: don't shuffle a node the player just flipped within 2.5s
          if (this.elapsedSec - u.lastFlippedAtSec >= 2.5) {
            this.variants[u.nodeIndex] = this.variants[u.nodeIndex] === 0 ? 1 : 0;
            this.evalState = this.evaluateCircuit();
            this.recomputeScore();
            this.audio.playGlitch();
            this.showToast(`S${u.nodeIndex + 1} term shuffled — re-align clause!`, 'warn');
            this.updateHud();
            if (this.evalState.isComplete) {
              this.handleVictory();
              return;
            }
          }
          needsBoardRefresh = true;
        }
      }

      // Periodically flicker scrambled characters while any unstable term is in warning phase
      if (this.glitchVisualTick >= 0.14) {
        this.glitchVisualTick = 0;
        if (this.unstableStates.some((u) => u.isWarning)) {
          needsBoardRefresh = true;
        }
      }

      if (needsBoardRefresh) {
        this.renderBoard();
      }
    }

    this.canvasRenderer.updateAndRender(clampedDt, this.evalState);
  }

  private loop = (nowMs: number): void => {
    const dt = Math.min((nowMs - this.lastFrameMs) / 1000, 0.1);
    this.lastFrameMs = nowMs;
    this.step(dt);
    this.rafId = requestAnimationFrame(this.loop);
  };

  public getPublicState(): GamePublicState {
    return {
      screen: this.screen,
      score: this.score,
      highScore: Math.max(this.save.highScore, this.score),
      lives: 3,
      paragraphIndex: this.paragraphIndex,
      paragraphTitle: this.getCurrentParagraph().title,
      connectedCount: this.evalState.connectedCount,
      flips: this.flips,
      elapsedSec: Math.round(this.elapsedSec * 100) / 100,
      isComplete: this.evalState.isComplete,
      firstStallIndex: this.evalState.firstStallIndex,
      variants: [...this.variants],
      player: {
        x: this.evalState.connectedCount,
        y: this.paragraphIndex,
        connectedCount: this.evalState.connectedCount,
      },
    };
  }

  public createHandle(): GameHandle {
    const gameRef = this;
    return {
      get state() {
        return gameRef.getPublicState();
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(stepDt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      start: () => this.start(),
      flipSentence: (idx: number) => this.flipSentence(idx),
      selectParagraph: (idx: number) => this.selectParagraph(idx),
      solveCurrent: () => this.solveCurrent(),
    };
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.unsubscribeAutoSave?.();
    this.audio.dispose();
  }
}
