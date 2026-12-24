import gsap from 'gsap';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { ESSAY_STACK } from './data/essays';
import { EditorialAudio } from './audio';
import { DeskCanvas } from './deskCanvas';
import { injectStyles } from './styles';
import type {
  CaseEvaluation,
  ComicTool,
  CueTag,
  EssayCase,
  GameScreen,
  GameStateSnapshot,
  PersistentRecord,
  VerdictIntent,
} from './types';

const STORAGE_KEY = 'satire_scalpel_record_v1';

const DEFAULT_RECORD: PersistentRecord = {
  bestScore: 0,
  bestAccuracy: 0,
  stacksCompleted: 0,
};

const TOOL_LABELS: Array<{ id: Exclude<ComicTool, 'none'>; label: string }> = [
  { id: 'exaggeration', label: 'Exaggeration' },
  { id: 'incongruity', label: 'Incongruity' },
  { id: 'reversal', label: 'Reversal' },
  { id: 'parody', label: 'Parody' },
];

const TAG_BADGE_TEXT: Record<CueTag, string> = {
  hyperbole: 'HYP',
  understatement: 'UND',
  literal: 'LIT',
};

function getShuffledTargetOrder(caseIdx: number, count: number): number[] {
  // Deterministic non-trivial shuffle per case so the correct answer moves around
  const orders: number[][] = [
    [1, 0, 2, 3],
    [2, 3, 0, 1],
    [0, 2, 1, 3],
    [3, 1, 0, 2],
    [1, 2, 3, 0],
    [2, 0, 3, 1],
  ];
  const chosen = orders[caseIdx % orders.length];
  if (chosen && chosen.length === count) return chosen;
  return Array.from({ length: count }, (_, i) => i);
}

class SatireScalpelGame {
  private root: HTMLElement;
  private deskCanvas: DeskCanvas;
  private audio: EditorialAudio;

  private screen: GameScreen = 'title';
  private caseIndex = 0;
  private score = 0;
  private maxPossibleSoFar = 0;
  private xrayActive = false;
  private selectedCueId: string | null = null;
  private cueTags: Record<string, CueTag> = {};
  private selectedIntent: VerdictIntent | null = null;
  private selectedTool: ComicTool | null = null;
  private selectedTargetIndex: number | null = null;
  private currentEval: CaseEvaluation | null = null;
  private evaluations: CaseEvaluation[] = [];
  private record: PersistentRecord = { ...DEFAULT_RECORD };

  private paused = false;
  private lastTs = 0;
  private rafId = 0;
  private transitioning = false;

  private loupeEl: HTMLDivElement;

  constructor() {
    injectStyles();
    const canvas = document.getElementById('desk-canvas') as HTMLCanvasElement;
    const root = document.getElementById('app-root') as HTMLElement;
    if (!canvas || !root) {
      throw new Error('Missing #desk-canvas or #app-root');
    }
    this.root = root;
    this.deskCanvas = new DeskCanvas(canvas);
    this.audio = new EditorialAudio();

    this.loupeEl = document.createElement('div');
    this.loupeEl.className = 'loupe-peek';
    document.body.appendChild(this.loupeEl);

    this.bindGlobalInputs();
    this.registerWindowHandle();
    this.render();
    this.startLoop();

    void this.audio.init();
    void this.hydrateRecord();
  }

  private async hydrateRecord(): Promise<void> {
    const saved = await loadState<PersistentRecord>(STORAGE_KEY, DEFAULT_RECORD);
    if (saved && typeof saved === 'object') {
      this.record = {
        bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0,
        bestAccuracy: Number.isFinite(saved.bestAccuracy) ? saved.bestAccuracy : 0,
        stacksCompleted: Number.isFinite(saved.stacksCompleted) ? saved.stacksCompleted : 0,
      };
      this.syncHandleState();
    }
  }

  private bindGlobalInputs(): void {
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startNewStack();
        return;
      }
      if (this.screen !== 'playing' || this.transitioning) return;

      const key = e.key.toLowerCase();
      if (key === 'x') {
        e.preventDefault();
        this.toggleXray();
      } else if (!this.currentEval && this.selectedCueId) {
        if (key === '1') this.tagCue(this.selectedCueId, 'hyperbole');
        else if (key === '2') this.tagCue(this.selectedCueId, 'understatement');
        else if (key === '3') this.tagCue(this.selectedCueId, 'literal');
      } else if (this.currentEval && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.advanceToNextMemo();
      }
    });

    window.addEventListener('pointerdown', () => {
      this.audio.unlockAndStartBgm();
    }, { once: true });
  }

  private getCurrentCase(): EssayCase {
    return ESSAY_STACK[this.caseIndex] ?? ESSAY_STACK[0];
  }

  private getAccuracy(): number {
    if (this.maxPossibleSoFar <= 0) return 100;
    return Math.round((this.score / this.maxPossibleSoFar) * 100);
  }

  private buildSnapshot(): GameStateSnapshot {
    const c = this.getCurrentCase();
    const totalCues = Object.keys(c.cues).length;
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      player: {
        caseIndex: this.caseIndex,
        totalCases: ESSAY_STACK.length,
        xrayActive: this.xrayActive,
        taggedCount: Object.keys(this.cueTags).length,
        totalCues,
        submitted: this.currentEval !== null,
        accuracy: this.getAccuracy(),
      },
      bestScore: this.record.bestScore,
      muted: this.audio.isMuted(),
    };
  }

  private syncHandleState(): void {
    if (window.game) {
      window.game.state = this.buildSnapshot();
    }
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.deskCanvas.step(dt);
        }
        this.deskCanvas.render(this.xrayActive);
        this.syncHandleState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastTs = performance.now();
      },
      startGame: () => {
        this.startNewStack();
      },
      toggleXray: () => {
        this.toggleXray();
      },
    };
  }

  private startLoop(): void {
    this.lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTs) / 1000));
      this.lastTs = now;
      if (!this.paused) {
        this.deskCanvas.step(dt);
      }
      this.deskCanvas.render(this.xrayActive);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  startNewStack(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSwoosh();
    this.screen = 'playing';
    this.caseIndex = 0;
    this.score = 0;
    this.maxPossibleSoFar = 0;
    this.evaluations = [];
    this.resetCaseInputs();
    this.render();
    this.animateMemoEntrance();
    this.syncHandleState();
  }

  private resetCaseInputs(): void {
    const c = this.getCurrentCase();
    const cueIds = Object.keys(c.cues);
    this.xrayActive = false;
    this.selectedCueId = cueIds[0] ?? null;
    this.cueTags = {};
    this.selectedIntent = null;
    this.selectedTool = null;
    this.selectedTargetIndex = null;
    this.currentEval = null;
    this.hideLoupe();
  }

  toggleXray(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    this.xrayActive = !this.xrayActive;
    this.audio.playLens(this.xrayActive);
    this.hideLoupe();
    this.render();
    this.syncHandleState();
    const card = this.root.querySelector('.memo-card') as HTMLElement | null;
    if (card) {
      gsap.fromTo(card, { scale: 0.992 }, { scale: 1, duration: 0.22, ease: 'power2.out' });
    }
  }

  private selectCue(cueId: string): void {
    if (this.currentEval) return;
    this.audio.playClick();
    this.selectedCueId = cueId;
    this.render();
  }

  private tagCue(cueId: string, tag: CueTag): void {
    if (this.currentEval) return;
    this.audio.unlockAndStartBgm();
    this.audio.playScratch();
    this.cueTags[cueId] = tag;

    // Auto-advance selection to next untagged cue for effortless flow
    const c = this.getCurrentCase();
    const cueIds = Object.keys(c.cues);
    const nextUntagged = cueIds.find((id) => !this.cueTags[id]);
    if (nextUntagged) {
      this.selectedCueId = nextUntagged;
    }

    this.render();
    this.syncHandleState();

    const span = this.root.querySelector(`[data-cue-id="${cueId}"]`) as HTMLElement | null;
    if (span) {
      const rect = span.getBoundingClientRect();
      const burstColor =
        tag === 'hyperbole' ? '#b51d24' : tag === 'understatement' ? '#a85513' : '#1e4d37';
      this.deskCanvas.triggerBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, burstColor, 12);
    }
  }

  private selectIntent(intent: VerdictIntent): void {
    if (this.currentEval) return;
    this.audio.playClick();
    this.selectedIntent = intent;
    if (intent === 'genuine') {
      this.selectedTool = 'none';
    } else if (this.selectedTool === 'none') {
      this.selectedTool = null;
    }
    this.render();
  }

  private selectTool(tool: ComicTool): void {
    if (this.currentEval || this.selectedIntent === 'genuine') return;
    this.audio.playClick();
    this.selectedTool = tool;
    this.render();
  }

  private selectTarget(originalIndex: number): void {
    if (this.currentEval) return;
    this.audio.playClick();
    this.selectedTargetIndex = originalIndex;
    this.render();
  }

  private canSubmit(): boolean {
    if (this.currentEval !== null) return false;
    if (!this.selectedIntent) return false;
    if (this.selectedIntent === 'satire' && (!this.selectedTool || this.selectedTool === 'none')) {
      return false;
    }
    if (this.selectedTargetIndex === null) return false;
    return true;
  }

  private submitVerdict(): void {
    if (!this.canSubmit()) return;
    const c = this.getCurrentCase();
    const cueList = Object.values(c.cues);
    let cuesCorrect = 0;
    for (const cue of cueList) {
      if (this.cueTags[cue.id] === cue.correctTag) {
        cuesCorrect++;
      }
    }

    const intentCorrect = this.selectedIntent === c.correctIntent;
    const toolCorrect =
      c.correctIntent === 'genuine'
        ? this.selectedIntent === 'genuine'
        : this.selectedTool === c.correctTool;
    const targetCorrect = this.selectedTargetIndex === c.correctTargetIndex;

    // Points: 10 per cue (30) + 30 intent + 20 tool + 20 target = 100 max per memo
    const maxPoints = cueList.length * 10 + 70;
    const pointsEarned =
      cuesCorrect * 10 +
      (intentCorrect ? 30 : 0) +
      (toolCorrect ? 20 : 0) +
      (targetCorrect ? 20 : 0);

    const stampLabel = this.selectedIntent === 'satire' ? 'SATIRE EXPOSED' : 'GENUINE PROPOSAL';
    const isPerfect = pointsEarned === maxPoints;

    this.currentEval = {
      caseId: c.id,
      headline: c.headline,
      intentCorrect,
      toolCorrect,
      targetCorrect,
      cuesCorrect,
      cuesTotal: cueList.length,
      pointsEarned,
      maxPoints,
      stampLabel,
      isPerfect,
    };
    this.evaluations.push(this.currentEval);
    this.score += pointsEarned;
    this.maxPossibleSoFar += maxPoints;
    this.xrayActive = true; // Reveal full X-Ray subtext on verdict review

    this.audio.playStamp(intentCorrect && targetCorrect);
    this.deskCanvas.triggerShake(7, 0.24);
    this.render();
    this.syncHandleState();

    // Animate rubber stamp slam onto manuscript
    const stampEl = this.root.querySelector('.verdict-stamp-overlay') as HTMLElement | null;
    if (stampEl) {
      const rect = stampEl.getBoundingClientRect();
      this.deskCanvas.triggerBurst(
        rect.left + rect.width * 0.5,
        rect.top + rect.height * 0.5,
        this.selectedIntent === 'satire' ? '#b51d24' : '#1e4d37',
        26,
      );
      gsap.fromTo(
        stampEl,
        { scale: 2.2, opacity: 0, rotation: -22 },
        { scale: 1, opacity: 0.96, rotation: -10, duration: 0.28, ease: 'back.out(1.6)' },
      );
    }
  }

  private advanceToNextMemo(): void {
    if (this.transitioning) return;
    this.transitioning = true;
    this.hideLoupe();

    const isLast = this.caseIndex >= ESSAY_STACK.length - 1;
    const shell = this.root.querySelector('.memo-stack-shell') as HTMLElement | null;

    const finishAdvance = () => {
      if (isLast) {
        this.finishStack();
      } else {
        this.caseIndex++;
        this.resetCaseInputs();
        this.audio.playSwoosh();
        this.render();
        this.animateMemoEntrance();
      }
      this.transitioning = false;
      this.syncHandleState();
    };

    if (shell) {
      this.audio.playSwoosh();
      gsap.to(shell, {
        x: -window.innerWidth * 0.65,
        y: -36,
        rotation: -11,
        opacity: 0,
        duration: 0.34,
        ease: 'power2.in',
        onComplete: finishAdvance,
      });
    } else {
      finishAdvance();
    }
  }

  private animateMemoEntrance(): void {
    const shell = this.root.querySelector('.memo-stack-shell') as HTMLElement | null;
    if (!shell) return;
    gsap.fromTo(
      shell,
      { x: 140, y: -52, rotation: 6, opacity: 0 },
      { x: 0, y: 0, rotation: 0, opacity: 1, duration: 0.44, ease: 'power3.out' },
    );
  }

  private finishStack(): void {
    this.screen = 'gameover';
    this.xrayActive = false;
    this.audio.playFanfare();

    const accuracy = this.getAccuracy();
    this.record = {
      bestScore: Math.max(this.record.bestScore, this.score),
      bestAccuracy: Math.max(this.record.bestAccuracy, accuracy),
      stacksCompleted: this.record.stacksCompleted + 1,
    };
    void saveState(STORAGE_KEY, this.record);

    this.render();
    this.syncHandleState();
  }

  private showLoupe(cueId: string, clientX: number, clientY: number): void {
    if (this.xrayActive || this.screen !== 'playing') return;
    const cue = this.getCurrentCase().cues[cueId];
    if (!cue) return;
    this.loupeEl.innerHTML = `
      <div class="loupe-peek-label">X-Ray Loupe Peek</div>
      <div>${cue.xrayText}</div>
    `;
    this.loupeEl.style.display = 'block';
    const left = Math.min(window.innerWidth - 275, Math.max(12, clientX + 16));
    const top = Math.min(window.innerHeight - 90, Math.max(12, clientY - 68));
    this.loupeEl.style.left = `${left}px`;
    this.loupeEl.style.top = `${top}px`;
  }

  private hideLoupe(): void {
    this.loupeEl.style.display = 'none';
  }

  private getCriticRank(accuracy: number): string {
    if (accuracy >= 92) return 'Chief Satire Surgeon';
    if (accuracy >= 78) return 'Senior Literary Editor';
    if (accuracy >= 60) return 'Sharp-Eyed Proofreader';
    return 'Junior Desk Reviewer';
  }

  private render(): void {
    if (this.screen === 'title') {
      this.renderTitle();
      return;
    }
    if (this.screen === 'gameover') {
      this.renderSummary();
      return;
    }
    this.renderDesk();
  }

  private renderTitle(): void {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const controlHint = isTouch
      ? 'Tap phrases to tag cues, toggle the X-Ray Lens, and stamp your verdict.'
      : 'Click phrases to tag cues, press [X] for the X-Ray Lens, and stamp your verdict.';

    this.root.innerHTML = `
      <div class="overlay-backdrop" id="title-overlay">
        <div class="editorial-modal">
          <div class="modal-kicker">Literary Critique Desk · Est. 1968</div>
          <h1 class="modal-title">The Satire Scalpel</h1>
          <div class="modal-rule"></div>
          <p class="modal-subtitle">
            Peel back the deadpan surface of hyperbolic op-eds to expose the real target of criticism—and spot genuine proposals before you slice them.
          </p>
          <div class="modal-steps">
            <div class="step-chip">
              <strong>1. X-RAY LENS</strong>
              Toggle Literal vs. Satirical Intent to reveal red editorial subtext.
            </div>
            <div class="step-chip">
              <strong>2. TAG CUES</strong>
              Mark highlighted lines as Hyperbole, Understatement, or Literal.
            </div>
            <div class="step-chip">
              <strong>3. STAMP VERDICT</strong>
              Name the comic tool & target, then stamp the memo to advance.
            </div>
          </div>
          <p style="margin:0; font-size:13px; color:#5a4c3e;">${controlHint}</p>
          <button class="primary-cta" id="btn-start-desk" style="max-width:280px;">
            Open Critique Desk
          </button>
        </div>
      </div>
    `;

    const startBtn = this.root.querySelector('#btn-start-desk') as HTMLButtonElement | null;
    startBtn?.addEventListener('click', () => this.startNewStack());
  }

  private renderSummary(): void {
    const accuracy = this.getAccuracy();
    const rank = this.getCriticRank(accuracy);
    const ledgerRows = this.evaluations
      .map(
        (ev, idx) => `
          <div class="ledger-row">
            <span><strong>#${idx + 1}</strong> ${ev.headline}</span>
            <span class="ledger-pts ${ev.pointsEarned < 70 ? 'mid' : ''}">${ev.pointsEarned}/${ev.maxPoints}</span>
          </div>
        `,
      )
      .join('');

    this.root.innerHTML = `
      <div class="overlay-backdrop" id="summary-overlay">
        <div class="editorial-modal">
          <div class="modal-kicker">Memo Stack Cleared · Editorial Review</div>
          <h1 class="modal-title">${rank}</h1>
          <div class="modal-rule"></div>
          <div class="summary-stats">
            <div class="stat-box">
              <div class="stat-val">${this.score}</div>
              <div class="stat-lbl">Total Score</div>
            </div>
            <div class="stat-box">
              <div class="stat-val">${accuracy}%</div>
              <div class="stat-lbl">Accuracy</div>
            </div>
            <div class="stat-box">
              <div class="stat-val">${this.record.bestScore}</div>
              <div class="stat-lbl">Best Score</div>
            </div>
          </div>
          <div class="ledger-list">${ledgerRows}</div>
          <button class="primary-cta" id="btn-play-again" style="max-width:280px;">
            Review New Stack
          </button>
        </div>
      </div>
    `;

    const replayBtn = this.root.querySelector('#btn-play-again') as HTMLButtonElement | null;
    replayBtn?.addEventListener('click', () => this.startNewStack());
  }

  private renderDesk(): void {
    const c = this.getCurrentCase();
    const remainingBelow = ESSAY_STACK.length - 1 - this.caseIndex;
    const isSubmitted = this.currentEval !== null;
    const cueIds = Object.keys(c.cues);
    const taggedCount = Object.keys(this.cueTags).length;
    const activeCue = this.selectedCueId ? c.cues[this.selectedCueId] : null;
    const activeCueTag = this.selectedCueId ? this.cueTags[this.selectedCueId] : undefined;

    const paragraphsHtml = c.paragraphs
      .map((segs) => {
        const inner = segs
          .map((seg) => {
            if (seg.type === 'text') return seg.text ?? '';
            const cueId = seg.cueId ?? '';
            const cue = c.cues[cueId];
            if (!cue) return '';
            const tag = this.cueTags[cueId];
            const isSel = this.selectedCueId === cueId && !isSubmitted;
            const cls = [
              'cue-span',
              isSel ? 'selected' : '',
              tag ? `tag-${tag}` : '',
            ]
              .filter(Boolean)
              .join(' ');

            const textContent = this.xrayActive
              ? `<span class="cue-literal-strike">${cue.literalText}</span><span class="cue-xray-subtext">→ ${cue.xrayText}</span>`
              : cue.literalText;

            const badgeHtml = tag
              ? `<span class="cue-badge ${tag}">${TAG_BADGE_TEXT[tag]}</span>`
              : this.xrayActive
                ? `<span class="cue-badge untagged">TAG?</span>`
                : '';

            let resultHtml = '';
            if (isSubmitted) {
              const ok = tag === cue.correctTag;
              resultHtml = ok
                ? `<span class="cue-result-mark ok">✓</span>`
                : `<span class="cue-result-mark miss">✗(${TAG_BADGE_TEXT[cue.correctTag]})</span>`;
            }

            return `<span class="${cls}" data-cue-id="${cueId}" role="button" tabindex="0">${textContent}${badgeHtml}${resultHtml}</span>`;
          })
          .join('');
        return `<p>${inner}</p>`;
      })
      .join('');

    const targetOrder = getShuffledTargetOrder(this.caseIndex, c.targetOptions.length);
    const targetButtonsHtml = targetOrder
      .map((origIdx) => {
        const text = c.targetOptions[origIdx];
        const isSel = this.selectedTargetIndex === origIdx;
        let cls = 'choice-btn';
        if (isSubmitted) {
          if (origIdx === c.correctTargetIndex) cls += ' correct-reveal';
          else if (isSel) cls += ' wrong-reveal';
        } else if (isSel) {
          cls += ' selected';
        }
        return `<button class="${cls}" data-target-idx="${origIdx}" ${isSubmitted ? 'disabled' : ''}>${text}</button>`;
      })
      .join('');

    const toolButtonsHtml =
      this.selectedIntent === 'genuine' && !isSubmitted
        ? `<div class="muted-note">Not applicable — Genuine proposals have no satirical tool.</div>`
        : `<div class="choice-grid">
            ${TOOL_LABELS.map((t) => {
              const isSel = this.selectedTool === t.id;
              let cls = 'choice-btn centered';
              if (isSubmitted) {
                if (c.correctTool === t.id) cls += ' correct-reveal';
                else if (isSel) cls += ' wrong-reveal';
              } else if (isSel) {
                cls += ' selected';
              }
              const dis = isSubmitted || this.selectedIntent === 'genuine';
              return `<button class="${cls}" data-tool="${t.id}" ${dis ? 'disabled' : ''}>${t.label}</button>`;
            }).join('')}
          </div>`;

    const stampCls =
      this.selectedIntent === 'genuine'
        ? 'verdict-stamp-overlay genuine'
        : 'verdict-stamp-overlay';

    const canSubmit = this.canSubmit();
    const isLastCase = this.caseIndex >= ESSAY_STACK.length - 1;

    this.root.innerHTML = `
      <header class="hud-bar">
        <div class="hud-group">
          <div class="hud-pill">STACK <span class="accent">${this.caseIndex + 1}/${ESSAY_STACK.length}</span></div>
          <div class="hud-pill">SCORE <span class="accent">${this.score}</span></div>
          <div class="hud-pill">ACCURACY <span class="accent">${this.getAccuracy()}%</span></div>
        </div>
        <div class="hud-group">
          <button class="hud-btn xray-toggle ${this.xrayActive ? 'active' : ''}" id="btn-xray">
            ${this.xrayActive ? '◉ X-RAY: SATIRICAL INTENT' : '◎ X-RAY LENS [X]'}
          </button>
          <button class="hud-btn" id="btn-mute" aria-label="Toggle Audio">
            ${this.audio.isMuted() ? 'AUDIO: OFF' : 'AUDIO: ON'}
          </button>
        </div>
      </header>

      <main class="desk-workspace">
        <section class="memo-stage">
          <div class="memo-stack-shell">
            ${remainingBelow >= 2 ? '<div class="stack-underlayer sheet-2"></div>' : ''}
            ${remainingBelow >= 1 ? '<div class="stack-underlayer sheet-1"></div>' : ''}
            <article class="memo-card ${this.xrayActive ? 'xray-on' : ''}">
              ${
                this.currentEval
                  ? `<div class="${stampCls}" style="opacity:0.96;">${this.currentEval.stampLabel}</div>`
                  : ''
              }
              <div class="memo-masthead">
                <span class="memo-pub">${c.publication}</span>
                <span>${c.caseNumber} · ${c.issueDate}</span>
                <span class="memo-mode-badge">${this.xrayActive ? 'X-RAY INTENT' : 'LITERAL VIEW'}</span>
              </div>
              <h2 class="memo-headline">${this.xrayActive ? c.xrayHeadline : c.headline}</h2>
              <div class="memo-byline">${c.byline}</div>
              <div class="memo-body">${paragraphsHtml}</div>

              <div class="cue-tagger-bar">
                <div class="cue-tagger-prompt">
                  ${
                    isSubmitted
                      ? `CUES TAGGED: ${this.currentEval?.cuesCorrect}/${cueIds.length} ACCURATE`
                      : activeCue
                        ? `TAG SELECTED CUE (${taggedCount}/${cueIds.length}): "${activeCue.literalText.slice(0, 34)}${activeCue.literalText.length > 34 ? '…' : ''}"`
                        : `SELECT A HIGHLIGHTED PHRASE TO TAG (${taggedCount}/${cueIds.length})`
                  }
                </div>
                <div class="cue-tagger-actions">
                  <button class="tag-btn hyperbole ${activeCueTag === 'hyperbole' ? 'active' : ''}" data-tag="hyperbole" ${isSubmitted || !this.selectedCueId ? 'disabled' : ''}>Hyperbole</button>
                  <button class="tag-btn understatement ${activeCueTag === 'understatement' ? 'active' : ''}" data-tag="understatement" ${isSubmitted || !this.selectedCueId ? 'disabled' : ''}>Understatement</button>
                  <button class="tag-btn literal ${activeCueTag === 'literal' ? 'active' : ''}" data-tag="literal" ${isSubmitted || !this.selectedCueId ? 'disabled' : ''}>Literal</button>
                </div>
              </div>
            </article>
          </div>
        </section>

        <aside class="verdict-panel">
          <div class="panel-title">
            <span>EDITORIAL VERDICT</span>
            <span>${c.caseNumber}</span>
          </div>

          <div class="diag-section">
            <div class="diag-label">1. Author's Intent</div>
            <div class="choice-grid">
              <button class="choice-btn centered ${
                isSubmitted
                  ? c.correctIntent === 'satire'
                    ? 'correct-reveal'
                    : this.selectedIntent === 'satire'
                      ? 'wrong-reveal'
                      : ''
                  : this.selectedIntent === 'satire'
                    ? 'selected'
                    : ''
              }" data-intent="satire" ${isSubmitted ? 'disabled' : ''}>Biting Satire</button>
              <button class="choice-btn centered ${
                isSubmitted
                  ? c.correctIntent === 'genuine'
                    ? 'correct-reveal'
                    : this.selectedIntent === 'genuine'
                      ? 'wrong-reveal'
                      : ''
                  : this.selectedIntent === 'genuine'
                    ? 'selected'
                    : ''
              }" data-intent="genuine" ${isSubmitted ? 'disabled' : ''}>Genuine Proposal</button>
            </div>
          </div>

          <div class="diag-section">
            <div class="diag-label">2. Primary Comic Tool</div>
            ${toolButtonsHtml}
          </div>

          <div class="diag-section">
            <div class="diag-label">3. Target of Criticism</div>
            <div class="choice-list">${targetButtonsHtml}</div>
          </div>

          ${
            this.currentEval
              ? `
                <div class="critic-feedback">
                  <div class="critic-feedback-head">
                    <span>CRITIC'S NOTE</span>
                    <span>+${this.currentEval.pointsEarned} / ${this.currentEval.maxPoints} PTS</span>
                  </div>
                  <div>${c.criticNote}</div>
                </div>
                <button class="primary-cta next-btn" id="btn-next-memo">
                  ${isLastCase ? 'View Final Review →' : 'Next Memo →'}
                </button>
              `
              : `
                <button class="primary-cta" id="btn-stamp-verdict" ${canSubmit ? '' : 'disabled'}>
                  ${canSubmit ? 'Stamp Verdict' : 'Select Intent, Tool & Target'}
                </button>
              `
          }
        </aside>
      </main>
    `;

    // Bind HUD controls
    this.root.querySelector('#btn-xray')?.addEventListener('click', () => this.toggleXray());
    this.root.querySelector('#btn-mute')?.addEventListener('click', () => {
      this.audio.toggleMute();
      this.render();
      this.syncHandleState();
    });

    // Bind cue spans (click to select + hover X-Ray loupe peek in literal mode)
    this.root.querySelectorAll<HTMLElement>('.cue-span').forEach((el) => {
      const cueId = el.dataset.cueId ?? '';
      el.addEventListener('click', () => this.selectCue(cueId));
      el.addEventListener('pointermove', (ev) => {
        if (ev.pointerType === 'mouse') {
          this.showLoupe(cueId, ev.clientX, ev.clientY);
        }
      });
      el.addEventListener('pointerleave', () => this.hideLoupe());
    });

    // Bind tag buttons
    this.root.querySelectorAll<HTMLButtonElement>('[data-tag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tag = btn.dataset.tag as CueTag;
        if (this.selectedCueId) this.tagCue(this.selectedCueId, tag);
      });
    });

    // Bind verdict choices
    this.root.querySelectorAll<HTMLButtonElement>('[data-intent]').forEach((btn) => {
      btn.addEventListener('click', () => this.selectIntent(btn.dataset.intent as VerdictIntent));
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => this.selectTool(btn.dataset.tool as ComicTool));
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-target-idx]').forEach((btn) => {
      btn.addEventListener('click', () => this.selectTarget(Number(btn.dataset.targetIdx)));
    });

    // Bind Stamp & Next Memo actions
    this.root.querySelector('#btn-stamp-verdict')?.addEventListener('click', () => this.submitVerdict());
    this.root.querySelector('#btn-next-memo')?.addEventListener('click', () => this.advanceToNextMemo());
  }
}

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed even if font readiness rejects
  }
  new SatireScalpelGame();
}

void boot();
