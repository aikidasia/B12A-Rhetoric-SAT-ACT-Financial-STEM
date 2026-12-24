import { CourtroomAudio } from './audio';
import { BalanceScaleRenderer, CourtroomCanvas } from './canvasDesk';
import { CASES } from './cases';
import {
  evaluateCase,
  formatCategoryLabel,
  getRankTitle,
  OUTLINE_SLOT_META,
  totalPassageScore,
} from './scoring';
import { attachAutoSave, loadProgress, persistProgress } from './storage';
import {
  CaseData,
  CaseEvaluation,
  CaseWorkState,
  CriterionScores,
  DeskPhase,
  OutlineSlotKey,
  PassageId,
  QuoteCategory,
  SavedProgress,
  ScreenMode,
} from './types';

function createInitialWork(caseIndex: number): CaseWorkState {
  return {
    caseIndex,
    phase: 'briefs',
    scores: {
      A: { evidence: 3, logic: 3, fallacy: 3 },
      B: { evidence: 3, logic: 3, fallacy: 3 },
    },
    lockedQuotes: {},
    outline: {
      strongest_evidence: null,
      weakest_reasoning: null,
      comparative_point: null,
    },
    selectedVerdict: null,
    activeQuotePopoverId: null,
    activeOutlineSlot: 'strongest_evidence',
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

class VerdictByEvidenceApp {
  private canvasDesk: CourtroomCanvas;
  private scaleRenderer = new BalanceScaleRenderer();
  private audio = new CourtroomAudio();
  private uiRoot: HTMLElement;

  private screen: ScreenMode = 'title';
  private selectedTitleCase = 0;
  private work: CaseWorkState = createInitialWork(0);
  private currentEval: CaseEvaluation | null = null;
  private sessionEvals: Record<string, CaseEvaluation> = {};
  private progress: SavedProgress = {
    schemaVersion: 1,
    completedCaseIds: [],
    bestScores: {},
    highestTotalScore: 0,
  };

  private paused = false;
  private lastRafTime = 0;
  private rafId = 0;
  private unsubscribeAutoSave: (() => void) | null = null;
  private gamepadCooldown = 0;

  constructor() {
    const canvas = document.getElementById('courtroom-canvas') as HTMLCanvasElement | null;
    const uiRoot = document.getElementById('ui-root');
    if (!canvas || !uiRoot) {
      throw new Error('Missing #courtroom-canvas or #ui-root');
    }
    this.uiRoot = uiRoot;
    this.canvasDesk = new CourtroomCanvas(canvas);

    this.bindGlobalEvents();
    this.registerWindowHandle();
    void this.initAsync();

    this.renderUI();
    this.lastRafTime = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private async initAsync(): Promise<void> {
    await this.audio.preload();
    this.progress = await loadProgress();
    this.unsubscribeAutoSave = attachAutoSave(() => this.progress);
    this.syncHandleState();
    if (this.screen === 'title') {
      this.renderUI();
    }
  }

  private bindGlobalEvents(): void {
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startCase(this.selectedTitleCase);
        return;
      }
      if (this.screen === 'playing' && !this.currentEval && !this.canvasDesk.isGavelAnimating()) {
        if (e.key === '1') this.setPhase('briefs');
        else if (e.key === '2') this.setPhase('scales');
        else if (e.key === '3') this.setPhase('outline');
      }
    });

    window.addEventListener('pagehide', () => {
      this.unsubscribeAutoSave?.();
    });
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: 0,
        lives: 3,
        player: {
          caseIndex: this.work.caseIndex,
          phase: this.work.phase,
          lockedCount: 0,
          outlineCount: 0,
          verdict: null,
        },
        casesCompleted: 0,
        muted: this.audio.isMuted(),
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.canvasDesk.render();
        this.drawLiveScaleIfMounted();
      },
      pause: () => {
        this.paused = true;
        this.canvasDesk.setPaused(true);
      },
      resume: () => {
        this.paused = false;
        this.canvasDesk.setPaused(false);
      },
      selectCase: (index: number) => {
        const safe = Math.max(0, Math.min(CASES.length - 1, Math.floor(index)));
        this.startCase(safe);
      },
    };
  }

  private syncHandleState(): void {
    if (!window.game) return;
    const totalScore = Object.values(this.sessionEvals).reduce((a, b) => a + b.totalScore, 0);
    const lockedCount = Object.keys(this.work.lockedQuotes).length;
    const outlineCount = Object.values(this.work.outline).filter(Boolean).length;
    window.game.state = {
      screen: this.screen,
      score: totalScore || this.progress.highestTotalScore,
      lives: 3,
      player: {
        caseIndex: this.work.caseIndex,
        phase: this.work.phase,
        lockedCount,
        outlineCount,
        verdict: this.work.selectedVerdict,
      },
      casesCompleted: this.progress.completedCaseIds.length,
      muted: this.audio.isMuted(),
    };
  }

  private get currentCase(): CaseData {
    return CASES[this.work.caseIndex];
  }

  private startCase(caseIndex: number): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('paper_flip');
    this.screen = 'playing';
    this.currentEval = null;
    this.work = createInitialWork(caseIndex);
    this.scaleRenderer.setScores(9, 9);
    this.syncHandleState();
    this.renderUI();
  }

  private setPhase(phase: DeskPhase): void {
    if (this.work.phase === phase) return;
    this.audio.play('paper_flip', { volume: 0.55 });
    this.work.phase = phase;
    this.work.activeQuotePopoverId = null;
    if (phase === 'scales') {
      this.scaleRenderer.setScores(
        totalPassageScore(this.work.scores.A),
        totalPassageScore(this.work.scores.B)
      );
    }
    this.syncHandleState();
    this.renderUI();
    this.drawLiveScaleIfMounted();
  }

  private setCriterionScore(passage: PassageId, key: keyof CriterionScores, value: number): void {
    this.audio.play('scale_tick');
    this.work.scores[passage][key] = Math.max(1, Math.min(5, value));
    this.scaleRenderer.setScores(
      totalPassageScore(this.work.scores.A),
      totalPassageScore(this.work.scores.B)
    );
    this.syncHandleState();
    this.renderUI();
    this.drawLiveScaleIfMounted();
  }

  private lockQuote(quoteId: string, category: QuoteCategory): void {
    this.audio.play('quote_lock');
    this.work.lockedQuotes[quoteId] = { quoteId, playerCategory: category };
    this.work.activeQuotePopoverId = null;
    this.syncHandleState();
    this.renderUI();
  }

  private unlockQuote(quoteId: string): void {
    this.audio.play('ui_click');
    delete this.work.lockedQuotes[quoteId];
    // Clear from outline if assigned
    (Object.keys(this.work.outline) as OutlineSlotKey[]).forEach((slot) => {
      if (this.work.outline[slot] === quoteId) {
        this.work.outline[slot] = null;
      }
    });
    this.work.activeQuotePopoverId = null;
    this.syncHandleState();
    this.renderUI();
  }

  private assignOutlineQuote(slot: OutlineSlotKey, quoteId: string): void {
    this.audio.play('quote_lock', { volume: 0.7 });
    this.work.outline[slot] = quoteId;
    // Advance active slot to next empty slot for smooth UX
    const order: OutlineSlotKey[] = ['strongest_evidence', 'weakest_reasoning', 'comparative_point'];
    const nextEmpty = order.find((s) => !this.work.outline[s]);
    this.work.activeOutlineSlot = nextEmpty ?? slot;
    this.syncHandleState();
    this.renderUI();
  }

  private deliverVerdict(): void {
    if (!this.work.selectedVerdict || this.canvasDesk.isGavelAnimating()) return;
    this.audio.unlockAndStartBgm();
    this.uiRoot.innerHTML = ''; // Clear desk panels cleanly so the gavel slam shines!
    const evaluation = evaluateCase(this.currentCase, this.work);
    this.sessionEvals[this.currentCase.id] = evaluation;

    // Update persistent progress
    if (!this.progress.completedCaseIds.includes(this.currentCase.id)) {
      this.progress.completedCaseIds.push(this.currentCase.id);
    }
    const prevBest = this.progress.bestScores[this.currentCase.id] ?? 0;
    this.progress.bestScores[this.currentCase.id] = Math.max(prevBest, evaluation.totalScore);
    const totalBest = Object.values(this.progress.bestScores).reduce((a, b) => a + b, 0);
    this.progress.highestTotalScore = Math.max(this.progress.highestTotalScore, totalBest);
    void persistProgress(this.progress);

    this.canvasDesk.triggerGavelSlam(
      () => {
        this.audio.play('gavel_slam', { volume: 0.95 });
        navigator.vibrate?.(25);
      },
      () => {
        this.audio.play('case_closed', { volume: 0.72 });
        this.currentEval = evaluation;
        this.syncHandleState();
        this.renderUI();
      }
    );
  }

  private showFinalSummary(): void {
    this.audio.play('case_closed', { volume: 0.65 });
    this.screen = 'gameover';
    this.currentEval = null;
    this.syncHandleState();
    this.renderUI();
  }

  private pollGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      return;
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;
    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    if (this.screen === 'title' && (pressed(0) || pressed(9))) {
      this.gamepadCooldown = 0.35;
      this.startCase(this.selectedTitleCase);
    } else if (this.screen === 'playing' && !this.currentEval) {
      if (pressed(4)) {
        // LB previous phase
        this.gamepadCooldown = 0.25;
        const order: DeskPhase[] = ['briefs', 'scales', 'outline'];
        const i = order.indexOf(this.work.phase);
        if (i > 0) this.setPhase(order[i - 1]);
      } else if (pressed(5)) {
        // RB next phase
        this.gamepadCooldown = 0.25;
        const order: DeskPhase[] = ['briefs', 'scales', 'outline'];
        const i = order.indexOf(this.work.phase);
        if (i < order.length - 1) this.setPhase(order[i + 1]);
      }
    }
  }

  private step(dt: number): void {
    this.canvasDesk.step(dt);
    this.scaleRenderer.step(dt);
    this.pollGamepad(dt);
  }

  private drawLiveScaleIfMounted(): void {
    const scaleCanvas = document.getElementById('balance-scale-canvas') as HTMLCanvasElement | null;
    if (scaleCanvas) {
      this.scaleRenderer.drawTo(
        scaleCanvas,
        totalPassageScore(this.work.scores.A),
        totalPassageScore(this.work.scores.B)
      );
    }
  }

  private loop(ts: number): void {
    const dt = Math.min(0.05, Math.max(0, (ts - this.lastRafTime) / 1000));
    this.lastRafTime = ts;
    if (!this.paused) {
      this.step(dt);
    }
    this.canvasDesk.render();
    this.drawLiveScaleIfMounted();
    this.rafId = requestAnimationFrame((next) => this.loop(next));
  }

  // ==================== UI RENDERING ====================
  private renderUI(): void {
    if (this.canvasDesk.isGavelAnimating()) {
      this.uiRoot.innerHTML = '';
      return;
    }
    if (this.screen === 'title') {
      this.renderTitleScreen();
    } else if (this.screen === 'gameover') {
      this.renderGameOverScreen();
    } else if (this.currentEval) {
      this.renderRubricModal(this.currentEval);
    } else {
      this.renderDeskWorkspace();
    }
  }

  private renderTitleScreen(): void {
    const pillsHtml = CASES.map((c, idx) => {
      const best = this.progress.bestScores[c.id];
      const badge = best != null ? `Best ${best}/100` : `Case ${c.caseNumber}`;
      return `
        <button class="case-pill ${idx === this.selectedTitleCase ? 'selected' : ''}" data-select-case="${idx}">
          <div class="case-pill-top">
            <span>${escapeHtml(c.docketNumber)}</span>
            <span>${escapeHtml(badge)}</span>
          </div>
          <div class="case-pill-title">${escapeHtml(c.title)}</div>
        </button>
      `;
    }).join('');

    this.uiRoot.innerHTML = `
      <div class="title-screen">
        <div class="title-plaque">
          <img class="title-emblem" src="assets/sprites/scales_emblem.png" alt="Scales of Justice" />
          <div class="title-kicker">GED Reasoning Through Language Arts • Evidence Arena</div>
          <h1 class="title-heading">Verdict by Evidence</h1>
          <p class="title-subtitle">
            Weigh opposing policy briefs strictly on <strong>verifiable evidence</strong>,
            <strong>logical soundness</strong>, and <strong>fallacy avoidance</strong>—not personal opinion.
            Lock key quotes, balance the scales, build your comparative outline, and slam the gavel.
          </p>
          <div class="case-pills">${pillsHtml}</div>
          <div class="title-actions">
            <button class="btn-primary" id="btn-start-bench">Take the Bench</button>
            <button class="btn-secondary" id="btn-title-mute">${this.audio.isMuted() ? 'Audio: Muted' : 'Audio: On'}</button>
          </div>
        </div>
      </div>
    `;

    this.uiRoot.querySelectorAll<HTMLButtonElement>('[data-select-case]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('ui_click');
        this.selectedTitleCase = Number(btn.dataset.selectCase || 0);
        this.renderTitleScreen();
      });
    });

    this.uiRoot.querySelector('#btn-start-bench')?.addEventListener('click', () => {
      this.startCase(this.selectedTitleCase);
    });

    this.uiRoot.querySelector('#btn-title-mute')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.syncHandleState();
      this.renderTitleScreen();
    });
  }

  private renderDeskWorkspace(): void {
    const c = this.currentCase;
    const scoreA = totalPassageScore(this.work.scores.A);
    const scoreB = totalPassageScore(this.work.scores.B);
    const lockedCount = Object.keys(this.work.lockedQuotes).length;
    const outlineCount = Object.values(this.work.outline).filter(Boolean).length;

    const topBar = `
      <header class="topbar">
        <div class="topbar-case">
          <span class="docket-badge">${escapeHtml(c.docketNumber)}</span>
          <span class="topbar-title">${escapeHtml(c.title)}</span>
        </div>
        <nav class="phase-tabs" aria-label="Evaluation steps">
          <button class="phase-tab ${this.work.phase === 'briefs' ? 'active' : ''}" data-phase="briefs">
            1. Briefs &amp; Quotes <span class="tab-count">${lockedCount}/6</span>
          </button>
          <button class="phase-tab ${this.work.phase === 'scales' ? 'active' : ''}" data-phase="scales">
            2. Scoring Scales
          </button>
          <button class="phase-tab ${this.work.phase === 'outline' ? 'active' : ''}" data-phase="outline">
            3. Outline &amp; Verdict <span class="tab-count">${outlineCount}/3</span>
          </button>
        </nav>
        <div class="topbar-actions">
          <span class="balance-pill">Scale A ${scoreA} • B ${scoreB}</span>
          <button class="btn-secondary" id="btn-mute">${this.audio.isMuted() ? 'Unmute' : 'Mute'}</button>
          <button class="btn-secondary" id="btn-docket-menu">Cases</button>
        </div>
      </header>
    `;

    let bodyHtml = '';
    if (this.work.phase === 'briefs') {
      bodyHtml = this.buildBriefsPhaseHtml(c);
    } else if (this.work.phase === 'scales') {
      bodyHtml = this.buildScalesPhaseHtml(c, scoreA, scoreB);
    } else {
      bodyHtml = this.buildOutlinePhaseHtml(c, scoreA, scoreB);
    }

    this.uiRoot.innerHTML = `
      <div class="desk-shell">
        ${topBar}
        <main class="desk-body">
          ${bodyHtml}
        </main>
      </div>
    `;

    this.bindDeskListeners();
  }

  private buildBriefsPhaseHtml(c: CaseData): string {
    const renderPassage = (p: CaseData['passageA']) => {
      const paras = p.paragraphs
        .map((para) => {
          const q = c.quotes.find((item) => item.id === para.quoteId)!;
          const locked = this.work.lockedQuotes[q.id];
          const isActive = this.work.activeQuotePopoverId === q.id;
          const lockedClass = locked ? `locked-${locked.playerCategory}` : '';
          const badge = locked
            ? `<span class="quote-tag-badge badge-${locked.playerCategory}">${escapeHtml(formatCategoryLabel(locked.playerCategory))}</span>`
            : '';
          return `
            <p class="brief-para">
              ${escapeHtml(para.before)}<span class="quote-span ${lockedClass} ${isActive ? 'active' : ''}" data-quote-id="${q.id}" role="button" tabindex="0">“${escapeHtml(q.text)}”${badge}</span>${escapeHtml(para.after)}
            </p>
          `;
        })
        .join('');

      return `
        <article class="brief-card">
          <div class="brief-header">
            <span class="brief-author">${escapeHtml(p.authorTitle)}</span>
            <span class="brief-stance">${escapeHtml(p.stanceLabel)}</span>
          </div>
          <div class="brief-scroll">
            <h2 class="brief-headline">${escapeHtml(p.headline)}</h2>
            ${paras}
          </div>
        </article>
      `;
    };

    const activeQuote = this.work.activeQuotePopoverId
      ? c.quotes.find((q) => q.id === this.work.activeQuotePopoverId) ?? null
      : null;

    const lockedEntries = Object.values(this.work.lockedQuotes);
    const chipsHtml =
      lockedEntries.length > 0
        ? lockedEntries
            .map((entry) => {
              const q = c.quotes.find((item) => item.id === entry.quoteId);
              if (!q) return '';
              return `<button class="locker-chip cat-${entry.playerCategory}" data-inspect-quote="${q.id}" title="Click to re-tag">Brief ${q.passage}: “${escapeHtml(q.text.slice(0, 42))}…”</button>`;
            })
            .join('')
        : `<span class="locker-hint">Click any highlighted quote above to classify and lock it into your Quote Locker.</span>`;

    const taggerHtml = activeQuote
      ? `
        <div class="tagger-bar">
          <span class="tagger-excerpt">Brief ${activeQuote.passage}: “${escapeHtml(activeQuote.text)}”</span>
          <button class="tag-btn strong" data-tag-cat="strong_evidence">Strong Evidence</button>
          <button class="tag-btn weak" data-tag-cat="weak_anecdote">Weak / Anecdotal</button>
          <button class="tag-btn fallacy" data-tag-cat="fallacy">Logical Fallacy</button>
          ${this.work.lockedQuotes[activeQuote.id] ? `<button class="tag-btn remove" data-unlock-quote="${activeQuote.id}">Remove</button>` : ''}
        </div>
      `
      : '';

    return `
      <div class="briefs-grid">
        ${renderPassage(c.passageA)}
        ${renderPassage(c.passageB)}
      </div>
      <section class="locker-dock">
        <div class="locker-left">
          <div class="locker-header-row">
            <span class="locker-title">Quote Locker (${lockedEntries.length}/6 Locked)</span>
            <span class="locker-hint">${escapeHtml(c.promptSummary)}</span>
          </div>
          ${taggerHtml}
          <div class="locker-chips">${chipsHtml}</div>
        </div>
        <button class="btn-primary" id="btn-next-scales">Score Passages →</button>
      </section>
    `;
  }

  private buildScalesPhaseHtml(c: CaseData, scoreA: number, scoreB: number): string {
    const leanText =
      scoreA === scoreB
        ? 'Scales are currently even. Adjust the 1–5 criteria below based on evidence and logic.'
        : scoreA > scoreB
        ? `Scales tilt toward Brief A (${scoreA} vs. ${scoreB}).`
        : `Scales tilt toward Brief B (${scoreB} vs. ${scoreA}).`;

    const criteria: Array<{ key: keyof CriterionScores; name: string; desc: string }> = [
      {
        key: 'evidence',
        name: 'Evidence Quality',
        desc: '1 = unsupported opinion • 5 = verifiable audits, studies & statistics',
      },
      {
        key: 'logic',
        name: 'Logical Soundness',
        desc: '1 = leaps & gaps • 5 = coherent reasoning that addresses counterpoints',
      },
      {
        key: 'fallacy',
        name: 'Bias & Fallacy Avoidance',
        desc: '1 = heavy fallacies/attacks • 5 = objective, fallacy-free tone',
      },
    ];

    const renderScoreCard = (pid: PassageId, title: string, total: number) => {
      const s = this.work.scores[pid];
      const rows = criteria
        .map((cr) => {
          const val = s[cr.key];
          const pips = [1, 2, 3, 4, 5]
            .map(
              (n) =>
                `<button class="pip-btn ${n <= val ? 'filled' : ''}" data-score-p="${pid}" data-score-k="${cr.key}" data-score-v="${n}">${n}</button>`
            )
            .join('');
          return `
            <div class="criterion-row">
              <div class="criterion-label-row">
                <span class="criterion-name">${cr.name}</span>
                <span class="criterion-desc">${cr.desc}</span>
              </div>
              <div class="pip-group">${pips}</div>
            </div>
          `;
        })
        .join('');

      return `
        <section class="score-card">
          <div class="score-card-head">
            <h3 class="score-card-title">${escapeHtml(title)}</h3>
            <span class="score-total-badge">${total} / 15</span>
          </div>
          ${rows}
        </section>
      `;
    };

    return `
      <div class="scales-layout">
        <div class="scale-stage">
          <div class="scale-canvas-wrap">
            <canvas id="balance-scale-canvas" aria-label="Dynamic Brass Balance Scales"></canvas>
          </div>
          <div class="scale-status">
            <div class="scale-status-title">Live Courtroom Evidence Scales</div>
            <p class="scale-status-sub">${escapeHtml(leanText)}</p>
          </div>
          <button class="btn-primary" id="btn-next-outline">Build Outline →</button>
        </div>
        <div class="scales-grid">
          ${renderScoreCard('A', c.passageA.authorTitle, scoreA)}
          ${renderScoreCard('B', c.passageB.authorTitle, scoreB)}
        </div>
      </div>
    `;
  }

  private buildOutlinePhaseHtml(c: CaseData, scoreA: number, scoreB: number): string {
    const slots: OutlineSlotKey[] = ['strongest_evidence', 'weakest_reasoning', 'comparative_point'];
    const slotsHtml = slots
      .map((slot) => {
        const meta = OUTLINE_SLOT_META[slot];
        const qId = this.work.outline[slot];
        const q = qId ? c.quotes.find((item) => item.id === qId) : null;
        const active = this.work.activeOutlineSlot === slot;
        return `
          <div class="outline-slot ${active ? 'active' : ''}" data-outline-slot="${slot}">
            <div class="slot-head">
              <span class="slot-label">${escapeHtml(meta.label)}</span>
              ${q ? `<button class="slot-clear" data-clear-slot="${slot}">Clear</button>` : `<span class="slot-placeholder">${active ? 'Select a quote →' : 'Click to fill'}</span>`}
            </div>
            ${
              q
                ? `<div class="slot-content"><strong>Brief ${q.passage}:</strong> “${escapeHtml(q.text)}”</div>`
                : `<div class="slot-placeholder">${escapeHtml(meta.hint)}</div>`
            }
          </div>
        `;
      })
      .join('');

    const lockedEntries = Object.values(this.work.lockedQuotes);
    const availableQuotes =
      lockedEntries.length > 0
        ? lockedEntries.map((entry) => ({
            quote: c.quotes.find((q) => q.id === entry.quoteId)!,
            cat: entry.playerCategory,
          }))
        : [];

    const lockerPickHtml =
      availableQuotes.length > 0
        ? availableQuotes
            .map(
              ({ quote, cat }) => `
            <button class="locker-pick-item cat-${cat}" data-assign-quote="${quote.id}">
              <strong>Brief ${quote.passage} • ${escapeHtml(formatCategoryLabel(cat))}:</strong>
              “${escapeHtml(quote.text)}”
            </button>
          `
            )
            .join('')
        : `
          <div class="slot-placeholder" style="padding: 8px 0;">
            Your Quote Locker is empty! Return to <strong>1. Briefs &amp; Quotes</strong> to lock quotes from both passages, or deliver your verdict directly.
          </div>
          <button class="btn-secondary" id="btn-back-briefs">← Return to Briefs</button>
        `;

    const verdictReady = this.work.selectedVerdict !== null;

    return `
      <div class="outline-layout">
        <section class="outline-panel">
          <h3 class="panel-heading">Structured Comparative Outline</h3>
          ${slotsHtml}
          <h3 class="panel-heading" style="margin-top: 4px;">Your Quote Locker (Click to Cite in Active Slot)</h3>
          <div class="locker-pick-list">${lockerPickHtml}</div>
        </section>

        <section class="verdict-panel">
          <h3 class="panel-heading">Deliver Final GED-RLA Verdict</h3>
          <p class="scale-status-sub">
            Based strictly on verifiable evidence, logical soundness, and fallacy avoidance—which brief is better supported?
          </p>
          <div class="verdict-choices">
            <button class="verdict-choice-btn ${this.work.selectedVerdict === 'A' ? 'selected' : ''}" data-pick-verdict="A">
              <span class="verdict-choice-title">Passage A Wins</span>
              <span class="verdict-choice-sub">${escapeHtml(c.passageA.stanceLabel)} • Your Score: ${scoreA}/15</span>
            </button>
            <button class="verdict-choice-btn ${this.work.selectedVerdict === 'B' ? 'selected' : ''}" data-pick-verdict="B">
              <span class="verdict-choice-title">Passage B Wins</span>
              <span class="verdict-choice-sub">${escapeHtml(c.passageB.stanceLabel)} • Your Score: ${scoreB}/15</span>
            </button>
          </div>
          <div class="readiness-card">
            <img class="readiness-emblem" src="assets/sprites/scales_emblem.png" alt="" />
            <div class="readiness-stats">
              <div class="readiness-title">Case Bench Checklist</div>
              <div class="readiness-row">
                <span>Quotes Locked:</span>
                <strong>${lockedEntries.length} / 6</strong>
              </div>
              <div class="readiness-row">
                <span>Scales Tally:</span>
                <strong>Brief A ${scoreA}/15 vs. Brief B ${scoreB}/15</strong>
              </div>
              <div class="readiness-row">
                <span>Outline Citations:</span>
                <strong>${Object.values(this.work.outline).filter(Boolean).length} / 3</strong>
              </div>
            </div>
          </div>
          <div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px; align-items: stretch;">
            <button class="btn-verdict" id="btn-deliver-verdict" ${verdictReady ? '' : 'disabled'}>
              <img src="assets/sprites/gavel.png" alt="" />
              <span>${verdictReady ? `DELIVER VERDICT: PASSAGE ${this.work.selectedVerdict}` : 'SELECT A PASSAGE ABOVE'}</span>
            </button>
          </div>
        </section>
      </div>
    `;
  }

  private renderRubricModal(ev: CaseEvaluation): void {
    const c = this.currentCase;
    const isLastCase = this.work.caseIndex >= CASES.length - 1;
    const pA = totalPassageScore(this.work.scores.A);
    const pB = totalPassageScore(this.work.scores.B);
    const eA = totalPassageScore(c.expertScores.A);
    const eB = totalPassageScore(c.expertScores.B);

    const auditsHtml = ev.quoteAudits
      .map((a) => {
        const tagInfo = a.locked
          ? `Your Tag: ${formatCategoryLabel(a.playerCategory!)} ${a.categoryCorrect ? '✓' : '✗'}`
          : 'Not locked';
        const fallacyTag = a.quote.fallacyName ? ` (${a.quote.fallacyName})` : '';
        return `
          <div class="audit-item cat-${a.quote.category}">
            <strong>Brief ${a.quote.passage} — ${escapeHtml(formatCategoryLabel(a.quote.category))}${escapeHtml(fallacyTag)}</strong>
            <span style="float:right; font-family:system-ui,sans-serif; font-size:11px; font-weight:700;">${escapeHtml(tagInfo)}</span>
            <div style="margin-top:3px; color:#364152;">${escapeHtml(a.quote.explanation)}</div>
          </div>
        `;
      })
      .join('');

    this.uiRoot.innerHTML = `
      <div class="modal-backdrop">
        <div class="rubric-card">
          <div class="rubric-head">
            <div class="rubric-head-left">
              <img class="rubric-seal-img" src="assets/sprites/verdict_seal.png" alt="Case Closed Seal" />
              <div>
                <div class="rubric-banner">
                  Case Closed: ${ev.verdictCorrect ? 'Verdict Upheld!' : `Expert Panel Ruled for Passage ${ev.expertWinner}`}
                </div>
                <div class="rubric-rank">
                  Rank Earned: ${escapeHtml(ev.rankTitle)} • ${escapeHtml(c.title)}
                </div>
              </div>
            </div>
            <div class="rubric-score-box">
              <div class="rubric-big-score">${ev.totalScore} / 100</div>
              <div class="rubric-score-sub">
                Verdict ${ev.verdictPoints}/40 • Rubric ${ev.rubricPoints}/30 • Quotes ${ev.lockerPoints}/15 • Outline ${ev.outlinePoints}/15
              </div>
            </div>
          </div>

          <div class="rubric-body">
            <div class="rubric-summary-grid">
              <div class="rubric-box">
                <h4>Why Passage ${ev.expertWinner} Is Better Supported</h4>
                <p>${escapeHtml(c.winnerRationale)}</p>
              </div>
              <div class="rubric-box">
                <h4>Fallacies &amp; Flaws in Passage ${ev.expertWinner === 'A' ? 'B' : 'A'}</h4>
                <p>${escapeHtml(c.loserWeakness)}</p>
              </div>
            </div>

            <div class="rubric-box">
              <h4>Your Scoring Scales vs. Expert GED Rubric</h4>
              <p>
                <strong>Passage A:</strong> Your Score ${pA}/15 (Evidence ${this.work.scores.A.evidence}, Logic ${this.work.scores.A.logic}, Fallacy Avoidance ${this.work.scores.A.fallacy})
                vs. Expert ${eA}/15 &nbsp;|&nbsp;
                <strong>Passage B:</strong> Your Score ${pB}/15 (Evidence ${this.work.scores.B.evidence}, Logic ${this.work.scores.B.logic}, Fallacy Avoidance ${this.work.scores.B.fallacy})
                vs. Expert ${eB}/15
              </p>
            </div>

            <div class="audit-list">${auditsHtml}</div>
          </div>

          <div class="rubric-footer">
            <button class="btn-secondary" id="btn-replay-case">Replay Case</button>
            <div style="display:flex; gap:8px;">
              <button class="btn-secondary" id="btn-return-title">Docket Menu</button>
              <button class="btn-primary" id="btn-next-case">
                ${isLastCase ? 'View Final Bench Summary →' : `Next Case: ${escapeHtml(CASES[this.work.caseIndex + 1].title)} →`}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.uiRoot.querySelector('#btn-replay-case')?.addEventListener('click', () => {
      this.startCase(this.work.caseIndex);
    });
    this.uiRoot.querySelector('#btn-return-title')?.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.screen = 'title';
      this.currentEval = null;
      this.syncHandleState();
      this.renderUI();
    });
    this.uiRoot.querySelector('#btn-next-case')?.addEventListener('click', () => {
      if (isLastCase) {
        this.showFinalSummary();
      } else {
        this.startCase(this.work.caseIndex + 1);
      }
    });
  }

  private renderGameOverScreen(): void {
    const scores = CASES.map((c) => this.sessionEvals[c.id]?.totalScore ?? this.progress.bestScores[c.id] ?? 0);
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / CASES.length);
    const overallRank = getRankTitle(avg);

    const rows = CASES.map((c, i) => `
      <div class="rubric-box">
        <h4>${escapeHtml(c.docketNumber)} — ${escapeHtml(c.title)}</h4>
        <p><strong>Score: ${scores[i]} / 100</strong> • Winner: Passage ${c.winner}</p>
      </div>
    `).join('');

    this.uiRoot.innerHTML = `
      <div class="title-screen">
        <div class="title-plaque">
          <img class="title-emblem" src="assets/sprites/verdict_seal.png" alt="Courtroom Seal" />
          <div class="title-kicker">Docket Complete • GED RLA Evidence Arena</div>
          <h1 class="title-heading">${escapeHtml(overallRank)}</h1>
          <p class="title-subtitle">
            Average Evaluation Score: <strong>${avg} / 100</strong> across all ${CASES.length} civic policy cases.
          </p>
          <div class="rubric-summary-grid" style="width:100%; grid-template-columns: repeat(3, 1fr);">
            ${rows}
          </div>
          <div class="title-actions">
            <button class="btn-primary" id="btn-play-again">Start New Docket</button>
            <button class="btn-secondary" id="btn-summary-menu">Return to Title</button>
          </div>
        </div>
      </div>
    `;

    this.uiRoot.querySelector('#btn-play-again')?.addEventListener('click', () => {
      this.sessionEvals = {};
      this.startCase(0);
    });
    this.uiRoot.querySelector('#btn-summary-menu')?.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.screen = 'title';
      this.syncHandleState();
      this.renderUI();
    });
  }

  private bindDeskListeners(): void {
    this.uiRoot.querySelectorAll<HTMLButtonElement>('[data-phase]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setPhase(btn.dataset.phase as DeskPhase);
      });
    });

    this.uiRoot.querySelector('#btn-mute')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.syncHandleState();
      this.renderUI();
    });

    this.uiRoot.querySelector('#btn-docket-menu')?.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.screen = 'title';
      this.syncHandleState();
      this.renderUI();
    });

    // Briefs phase listeners
    this.uiRoot.querySelectorAll<HTMLElement>('[data-quote-id]').forEach((el) => {
      const open = () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('ui_click');
        const qId = el.dataset.quoteId!;
        this.work.activeQuotePopoverId = this.work.activeQuotePopoverId === qId ? null : qId;
        this.renderUI();
      };
      el.addEventListener('click', open);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    this.uiRoot.querySelectorAll<HTMLButtonElement>('[data-inspect-quote]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.play('ui_click');
        this.work.activeQuotePopoverId = btn.dataset.inspectQuote!;
        this.renderUI();
      });
    });

    this.uiRoot.querySelectorAll<HTMLButtonElement>('[data-tag-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!this.work.activeQuotePopoverId) return;
        this.lockQuote(this.work.activeQuotePopoverId, btn.dataset.tagCat as QuoteCategory);
      });
    });

    this.uiRoot.querySelectorAll<HTMLButtonElement>('[data-unlock-quote]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.unlockQuote(btn.dataset.unlockQuote!);
      });
    });

    this.uiRoot.querySelector('#btn-next-scales')?.addEventListener('click', () => {
      this.setPhase('scales');
    });

    // Scales phase listeners
    this.uiRoot.querySelectorAll<HTMLButtonElement>('[data-score-p]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setCriterionScore(
          btn.dataset.scoreP as PassageId,
          btn.dataset.scoreK as keyof CriterionScores,
          Number(btn.dataset.scoreV)
        );
      });
    });

    this.uiRoot.querySelector('#btn-next-outline')?.addEventListener('click', () => {
      this.setPhase('outline');
    });

    // Outline & Verdict phase listeners
    this.uiRoot.querySelectorAll<HTMLElement>('[data-outline-slot]').forEach((el) => {
      el.addEventListener('click', () => {
        this.audio.play('ui_click');
        this.work.activeOutlineSlot = el.dataset.outlineSlot as OutlineSlotKey;
        this.renderUI();
      });
    });

    this.uiRoot.querySelectorAll<HTMLButtonElement>('[data-clear-slot]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.play('ui_click');
        const slot = btn.dataset.clearSlot as OutlineSlotKey;
        this.work.outline[slot] = null;
        this.work.activeOutlineSlot = slot;
        this.syncHandleState();
        this.renderUI();
      });
    });

    this.uiRoot.querySelectorAll<HTMLButtonElement>('[data-assign-quote]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = this.work.activeOutlineSlot ?? 'strongest_evidence';
        this.assignOutlineQuote(slot, btn.dataset.assignQuote!);
      });
    });

    this.uiRoot.querySelector('#btn-back-briefs')?.addEventListener('click', () => {
      this.setPhase('briefs');
    });

    this.uiRoot.querySelectorAll<HTMLButtonElement>('[data-pick-verdict]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.play('scale_tick');
        this.work.selectedVerdict = btn.dataset.pickVerdict as PassageId;
        this.syncHandleState();
        this.renderUI();
      });
    });

    this.uiRoot.querySelector('#btn-deliver-verdict')?.addEventListener('click', () => {
      this.deliverVerdict();
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  void document.fonts?.ready.catch(() => undefined);
  new VerdictByEvidenceApp();
});
