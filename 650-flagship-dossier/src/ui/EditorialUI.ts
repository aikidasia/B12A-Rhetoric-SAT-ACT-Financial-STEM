import EventEmitter from 'eventemitter3';
import { DossierGameState, StationId } from '../types';
import {
  EVIDENCE_SLOTS,
  EVIDENCE_SPEECH_INTRO,
  FORUM_COMMENTS,
  PUBLISHED_BRIEF_DATA,
  RESEARCH_EXCERPTS,
  STAT_CHARTS,
  STATION_META,
  SYNTAX_PARAGRAPH,
  SYNTAX_SLOTS,
  StatChartCard,
} from '../data/dossierData';
import { SoundEngine } from '../audio/soundEngine';

export interface WorkspaceProgress {
  evidenceSolved: Record<string, string>; // slotId -> excerptId
  statsSolved: Record<string, 'keep' | 'filter'>;
  syntaxSolved: Record<string, string>; // slotId -> mark
  forumSolved: Record<string, string>; // commentId -> optionId
  wrongAttemptsByItem: Record<string, number>;
}

export class EditorialUI {
  private bus: EventEmitter;
  private sound: SoundEngine;
  private getState: () => DossierGameState;
  private getProgress: () => WorkspaceProgress;
  private onScoreDelta: (points: number, itemKey: string, correct: boolean) => void;
  private onProgressUpdated: () => void;

  // DOM elements
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private hudBar = document.getElementById('hud-bar') as HTMLElement;
  private deskDock = document.getElementById('desk-dock') as HTMLElement;
  private hudScore = document.getElementById('hud-score') as HTMLElement;
  private readinessCount = document.getElementById('readiness-count') as HTMLElement;
  private readinessPips = document.getElementById('readiness-pips') as HTMLElement;
  private btnHelp = document.getElementById('btn-help') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnPublish = document.getElementById('btn-publish-brief') as HTMLButtonElement;

  private wsBackdrop = document.getElementById('workspace-backdrop') as HTMLElement;
  private wsKicker = document.getElementById('ws-kicker') as HTMLElement;
  private wsTitle = document.getElementById('ws-title') as HTMLElement;
  private wsProgressTag = document.getElementById('ws-progress-tag') as HTMLElement;
  private wsCloseBtn = document.getElementById('ws-close-btn') as HTMLButtonElement;
  private wsBody = document.getElementById('ws-body') as HTMLElement;

  // Transient selection states
  private selectedSpinSlotId: string | null = null;
  private selectedExcerptId: string | null = null;
  private selectedSyntaxSlotId: string | null = null;
  private selectedPunctMark: ',' | ';' | ':' | '—' | null = null;
  private activeForumIdx = 0;

  constructor(opts: {
    bus: EventEmitter;
    sound: SoundEngine;
    getState: () => DossierGameState;
    getProgress: () => WorkspaceProgress;
    onScoreDelta: (points: number, itemKey: string, correct: boolean) => void;
    onProgressUpdated: () => void;
  }) {
    this.bus = opts.bus;
    this.sound = opts.sound;
    this.getState = opts.getState;
    this.getProgress = opts.getProgress;
    this.onScoreDelta = opts.onScoreDelta;
    this.onProgressUpdated = opts.onProgressUpdated;

    this.bindGlobalControls();
  }

  private bindGlobalControls(): void {
    this.btnStart.addEventListener('click', () => {
      this.bus.emit('game:start');
    });

    this.btnHelp.addEventListener('click', () => {
      this.sound.playClick();
      this.bus.emit('station:open', 'help');
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.btnMute.textContent = muted ? 'Audio: Off' : 'Audio: On';
    });

    this.wsCloseBtn.addEventListener('click', () => {
      this.sound.playPaperRustle();
      this.bus.emit('station:open', null);
    });

    this.wsBackdrop.addEventListener('click', (ev) => {
      if (ev.target === this.wsBackdrop) {
        this.sound.playPaperRustle();
        this.bus.emit('station:open', null);
      }
    });

    this.deskDock.querySelectorAll<HTMLButtonElement>('[data-open-station]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.openStation as StationId;
        this.bus.emit('station:open', id);
      });
    });

    this.btnPublish.addEventListener('click', () => {
      if (this.getState().player.readyToPublish) {
        this.bus.emit('brief:publish');
      } else {
        this.sound.playErrorBuzz();
        this.bus.emit('desk:nudge-publish');
      }
    });
  }

  public syncHud(): void {
    const st = this.getState();

    if (st.screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      this.hudBar.classList.add('hidden');
      this.deskDock.classList.add('hidden');
      this.wsBackdrop.classList.add('hidden');
      return;
    }

    this.titleOverlay.classList.add('hidden');
    this.hudBar.classList.remove('hidden');

    if (st.activeStation === null) {
      this.deskDock.classList.remove('hidden');
      this.wsBackdrop.classList.add('hidden');
    } else {
      this.deskDock.classList.add('hidden');
      this.wsBackdrop.classList.remove('hidden');
    }

    this.hudScore.textContent = `${st.score} pts`;
    this.btnMute.textContent = this.sound.isMuted() ? 'Audio: Off' : 'Audio: On';

    let verifiedCount = 0;
    (['evidence', 'stats', 'syntax', 'forum'] as StationId[]).forEach((id) => {
      const prog = st.stations[id];
      if (prog.completed) verifiedCount++;

      const pip = this.readinessPips.querySelector(`[data-station="${id}"]`);
      if (pip) pip.classList.toggle('done', prog.completed);

      const badge = document.getElementById(`badge-${id}`);
      if (badge) {
        badge.textContent = prog.completed ? '✓' : `${prog.solvedCount}/${prog.totalCount}`;
      }
      const pill = this.deskDock.querySelector(`[data-open-station="${id}"]`);
      if (pill) pill.classList.toggle('verified', prog.completed);
    });

    this.readinessCount.textContent = `${verifiedCount}/4`;

    if (st.player.readyToPublish) {
      this.btnPublish.classList.add('ready');
      this.btnPublish.textContent = st.published ? 'View Published Brief' : 'Publish Brief ★';
    } else {
      this.btnPublish.classList.remove('ready');
      this.btnPublish.textContent = `Publish Brief (${verifiedCount}/4)`;
    }
  }

  public openWorkspace(target: StationId | 'brief' | 'help' | null): void {
    this.selectedSpinSlotId = null;
    this.selectedExcerptId = null;
    this.selectedSyntaxSlotId = null;
    this.selectedPunctMark = null;

    this.syncHud();
    if (!target) return;

    if (target === 'evidence') this.renderEvidenceStation();
    else if (target === 'stats') this.renderStatsStation();
    else if (target === 'syntax') this.renderSyntaxStation();
    else if (target === 'forum') this.renderForumStation();
    else if (target === 'brief') this.renderPublishedBrief();
    else if (target === 'help') this.renderGuideModal();
  }

  public showDeskNudge(): void {
    // Open brief-locked info banner inside Help or toast? Let's show a clean inline toast on the desk.
    const existing = document.getElementById('desk-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.id = 'desk-toast';
    toast.style.cssText =
      'position:fixed;bottom:78px;left:50%;transform:translateX(-50%);z-index:50;background:#181614;color:#f6efe0;border:1.5px solid #c8963e;padding:10px 18px;border-radius:8px;font-size:13.5px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,0.55);pointer-events:none;text-align:center;';
    const remaining = (['evidence', 'stats', 'syntax', 'forum'] as StationId[]).filter(
      (id) => !this.getState().stations[id].completed,
    ).length;
    toast.textContent = `Verify all 4 editorial stations (${remaining} remaining) to unlock Publication.`;
    document.body.appendChild(toast);
    window.setTimeout(() => toast.remove(), 2600);
  }

  private setFeedback(el: HTMLElement | null, type: 'success' | 'error' | 'info', msg: string): void {
    if (!el) return;
    el.className = `feedback-banner show ${type}`;
    el.innerHTML = msg;
  }

  // =========================================================================
  // STATION I: EVIDENCE SWAP
  // =========================================================================
  private renderEvidenceStation(feedback?: { type: 'success' | 'error' | 'info'; msg: string }): void {
    const prog = this.getProgress();
    const solvedCount = Object.keys(prog.evidenceSolved).length;
    const total = EVIDENCE_SLOTS.length;

    this.wsKicker.textContent = 'Station I • Rhetorical Spin & Study Audit';
    this.wsTitle.textContent = 'Evidence Swap';
    this.wsProgressTag.textContent = solvedCount === total ? 'VERIFIED ✓' : `${solvedCount} / ${total} Swapped`;
    this.wsProgressTag.classList.toggle('done', solvedCount === total);

    const usedExcerptIds = new Set(Object.values(prog.evidenceSolved));

    const speechHtml = EVIDENCE_SLOTS.map((slot, idx) => {
      const isSolved = Boolean(prog.evidenceSolved[slot.id]);
      const isSelected = this.selectedSpinSlotId === slot.id;
      const label = isSolved ? slot.verifiedReplacement : slot.flawedQuote;
      const cls = isSolved ? 'spin-slot verified' : `spin-slot${isSelected ? ' selected' : ''}`;
      return `<p style="margin:0 0 12px 0;"><strong>Claim ${idx + 1}:</strong> <span class="${cls}" data-spin-slot="${slot.id}">${label}</span></p>`;
    }).join('');

    const excerptsHtml = RESEARCH_EXCERPTS.map((ex) => {
      const isUsed = usedExcerptIds.has(ex.id);
      const isSelected = this.selectedExcerptId === ex.id;
      return `
        <button type="button" class="evidence-card${isUsed ? ' used' : ''}${isSelected ? ' selected' : ''}" data-excerpt-id="${ex.id}" draggable="${!isUsed}">
          <div class="evidence-source">${ex.source} ${isUsed ? '• VERIFIED' : ''}</div>
          <div class="evidence-quote">“${ex.quote}”</div>
        </button>
      `;
    }).join('');

    this.wsBody.innerHTML = `
      <div class="ws-instruction">
        <strong>Editorial Task:</strong> ${EVIDENCE_SPEECH_INTRO}
        <em>Click a highlighted red claim (or drag a verified study card onto it) to swap spin for empirical data.</em>
      </div>
      <div id="ev-feedback" class="feedback-banner"></div>
      <div class="split-grid">
        <div class="editorial-box">
          <div class="box-label"><span>Public Speech Transcript</span><span>Councilmember Elena Vance</span></div>
          <div class="speech-prose">${speechHtml}</div>
        </div>
        <div class="editorial-box">
          <div class="box-label"><span>Paired Research Archive</span><span>Select or Drag to Swap</span></div>
          <div class="evidence-list">${excerptsHtml}</div>
        </div>
      </div>
      ${
        solvedCount === total
          ? `<div class="footer-btn-row"><button type="button" class="primary-cta" id="btn-ev-done" style="font-size:15px;padding:10px 22px;">Station Verified — Return to Desk</button></div>`
          : ''
      }
    `;

    const fb = document.getElementById('ev-feedback');
    if (feedback) this.setFeedback(fb, feedback.type, feedback.msg);

    // Click & Drag-Drop bindings
    this.wsBody.querySelectorAll<HTMLElement>('[data-spin-slot]').forEach((slotEl) => {
      const slotId = slotEl.dataset.spinSlot!;
      if (prog.evidenceSolved[slotId]) return;

      slotEl.addEventListener('click', () => {
        this.sound.playClick();
        if (this.selectedExcerptId) {
          this.attemptEvidenceSwap(slotId, this.selectedExcerptId);
        } else {
          this.selectedSpinSlotId = this.selectedSpinSlotId === slotId ? null : slotId;
          this.renderEvidenceStation({
            type: 'info',
            msg: '<strong>Claim selected.</strong> Now click the matching verified research study excerpt on the right to replace this rhetorical spin.',
          });
        }
      });

      slotEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        slotEl.classList.add('selected');
      });
      slotEl.addEventListener('dragleave', () => {
        slotEl.classList.remove('selected');
      });
      slotEl.addEventListener('drop', (e) => {
        e.preventDefault();
        const exId = e.dataTransfer?.getData('text/plain');
        if (exId) this.attemptEvidenceSwap(slotId, exId);
      });
    });

    this.wsBody.querySelectorAll<HTMLButtonElement>('[data-excerpt-id]').forEach((cardEl) => {
      const exId = cardEl.dataset.excerptId!;
      if (usedExcerptIds.has(exId)) return;

      cardEl.addEventListener('click', () => {
        this.sound.playClick();
        if (this.selectedSpinSlotId) {
          this.attemptEvidenceSwap(this.selectedSpinSlotId, exId);
        } else {
          this.selectedExcerptId = this.selectedExcerptId === exId ? null : exId;
          this.renderEvidenceStation({
            type: 'info',
            msg: '<strong>Research excerpt selected.</strong> Now click the highlighted red speech claim it refutes.',
          });
        }
      });

      cardEl.addEventListener('dragstart', (e) => {
        e.dataTransfer?.setData('text/plain', exId);
      });
    });

    document.getElementById('btn-ev-done')?.addEventListener('click', () => {
      this.sound.playPaperRustle();
      this.bus.emit('station:open', null);
    });
  }

  private attemptEvidenceSwap(slotId: string, excerptId: string): void {
    const slot = EVIDENCE_SLOTS.find((s) => s.id === slotId);
    const excerpt = RESEARCH_EXCERPTS.find((e) => e.id === excerptId);
    if (!slot || !excerpt) return;

    this.selectedSpinSlotId = null;
    this.selectedExcerptId = null;

    if (slot.correctExcerptId === excerptId) {
      this.getProgress().evidenceSolved[slotId] = excerptId;
      this.onScoreDelta(100, `ev_${slotId}`, true);
      this.sound.playVerifyChime();
      this.onProgressUpdated();
      this.renderEvidenceStation({
        type: 'success',
        msg: `<strong>Verified Swap (${slot.fallacyLabel} exposed)!</strong> ${slot.explanation}`,
      });
    } else {
      this.onScoreDelta(0, `ev_${slotId}`, false);
      this.sound.playErrorBuzz();
      const reason = excerpt.isDistractor
        ? excerpt.distractorReason!
        : 'That dataset is verified, but it addresses a different claim in the speech. Match the topic (gridlock, retail revenue, or air quality).';
      this.renderEvidenceStation({
        type: 'error',
        msg: `<strong>Mismatch:</strong> ${reason}`,
      });
    }
  }

  // =========================================================================
  // STATION II: MISLEADING STATISTICS
  // =========================================================================
  private renderStatsStation(feedback?: { type: 'success' | 'error' | 'info'; msg: string }): void {
    const prog = this.getProgress();
    const solvedCount = Object.keys(prog.statsSolved).length;
    const total = STAT_CHARTS.length;

    this.wsKicker.textContent = 'Station II • Data & Polling Audit';
    this.wsTitle.textContent = 'Misleading Statistics';
    this.wsProgressTag.textContent = solvedCount === total ? 'VERIFIED ✓' : `${solvedCount} / ${total} Audited`;
    this.wsProgressTag.classList.toggle('done', solvedCount === total);

    const cardsHtml = STAT_CHARTS.map((card) => {
      const verdict = prog.statsSolved[card.id];
      const cls = verdict
        ? verdict === 'keep'
          ? 'chart-card resolved-valid'
          : 'chart-card resolved-filtered'
        : 'chart-card';

      return `
        <div class="${cls}">
          <h3 class="chart-title">${card.title}</h3>
          <div class="chart-svg-wrap">${this.buildChartSvg(card.chartType)}</div>
          <div class="chart-meta">${card.methodology}</div>
          ${
            verdict
              ? `<div class="verdict-pill ${verdict === 'keep' ? 'valid' : 'filtered'}">${
                  verdict === 'keep' ? '✓ KEPT: ' : '✕ FILTERED OUT: '
                }${card.flawName}</div>`
              : `<div class="chart-actions">
                  <button type="button" class="btn-keep" data-chart-id="${card.id}" data-action="keep">Keep (Valid)</button>
                  <button type="button" class="btn-filter" data-chart-id="${card.id}" data-action="filter">Filter Out (Biased)</button>
                </div>`
          }
        </div>
      `;
    }).join('');

    this.wsBody.innerHTML = `
      <div class="ws-instruction">
        <strong>Editorial Task:</strong> Inspect all four policy charts and polls. <strong>Filter Out</strong> manipulated graphics (truncated axes, biased samples, or spurious correlations) and <strong>Keep</strong> the representative longitudinal dataset.
      </div>
      <div id="st-feedback" class="feedback-banner"></div>
      <div class="charts-grid">${cardsHtml}</div>
      ${
        solvedCount === total
          ? `<div class="footer-btn-row"><button type="button" class="primary-cta" id="btn-st-done" style="font-size:15px;padding:10px 22px;">Data Verified — Return to Desk</button></div>`
          : ''
      }
    `;

    const fb = document.getElementById('st-feedback');
    if (feedback) this.setFeedback(fb, feedback.type, feedback.msg);

    this.wsBody.querySelectorAll<HTMLButtonElement>('[data-chart-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.chartId!;
        const action = btn.dataset.action as 'keep' | 'filter';
        const card = STAT_CHARTS.find((c) => c.id === id);
        if (!card) return;

        const isCorrect = (action === 'keep' && card.isValid) || (action === 'filter' && !card.isValid);
        if (isCorrect) {
          this.getProgress().statsSolved[id] = action;
          this.onScoreDelta(100, `st_${id}`, true);
          this.sound.playVerifyChime();
          this.onProgressUpdated();
          this.renderStatsStation({
            type: 'success',
            msg: `<strong>${card.flawName}:</strong> ${card.explanation}`,
          });
        } else {
          this.onScoreDelta(0, `st_${id}`, false);
          this.sound.playErrorBuzz();
          const hint = card.isValid
            ? 'Look closely at the Y-axis baseline (starts at 0), 5-year timeframe, and control corridor—this dataset is actually rigorous and valid!'
            : `Look closer at the chart’s scale, sample, or causal claim: watch out for a <strong>${card.flawName}</strong>.`;
          this.renderStatsStation({
            type: 'error',
            msg: `<strong>Audit Warning:</strong> ${hint}`,
          });
        }
      });
    });

    document.getElementById('btn-st-done')?.addEventListener('click', () => {
      this.sound.playPaperRustle();
      this.bus.emit('station:open', null);
    });
  }

  private buildChartSvg(type: StatChartCard['chartType']): string {
    if (type === 'truncated-bar') {
      return `
        <svg viewBox="0 0 280 118" width="100%" height="84" aria-label="Truncated Y-axis bar chart">
          <line x1="42" y1="12" x2="42" y2="92" stroke="#333" stroke-width="1.5"/>
          <line x1="42" y1="92" x2="265" y2="92" stroke="#333" stroke-width="1.5"/>
          <text x="36" y="18" font-size="10" text-anchor="end" fill="#a8322d" font-weight="bold">100%</text>
          <text x="36" y="55" font-size="10" text-anchor="end" fill="#a8322d" font-weight="bold">98%</text>
          <text x="36" y="92" font-size="10" text-anchor="end" fill="#a8322d" font-weight="bold">96%</text>
          <rect x="74" y="18" width="48" height="74" fill="#c8963e"/>
          <rect x="166" y="64" width="48" height="28" fill="#a8322d"/>
          <text x="98" y="106" font-size="10" text-anchor="middle" fill="#222">Before (99.6%)</text>
          <text x="190" y="106" font-size="10" text-anchor="middle" fill="#222">After (98.4%)</text>
          <text x="155" y="12" font-size="9.5" text-anchor="middle" fill="#a8322d" font-weight="bold">Y-Axis starts at 96%!</text>
        </svg>
      `;
    }
    if (type === 'longitudinal-dual') {
      return `
        <svg viewBox="0 0 280 118" width="100%" height="84" aria-label="Zero-based 5-year longitudinal chart">
          <line x1="40" y1="14" x2="40" y2="92" stroke="#333" stroke-width="1.5"/>
          <line x1="40" y1="92" x2="265" y2="92" stroke="#333" stroke-width="1.5"/>
          <text x="34" y="18" font-size="10" text-anchor="end" fill="#266a4a">100</text>
          <text x="34" y="55" font-size="10" text-anchor="end" fill="#266a4a">50</text>
          <text x="34" y="92" font-size="10" text-anchor="end" fill="#266a4a">0</text>
          <polyline fill="none" stroke="#266a4a" stroke-width="2.5" points="58,28 110,30 162,40 214,48 250,52"/>
          <polyline fill="none" stroke="#c8963e" stroke-width="2.5" stroke-dasharray="4 3" points="58,34 110,36 162,48 214,55 250,59"/>
          <text x="58" y="106" font-size="9.5" text-anchor="middle" fill="#333">Yr 1</text>
          <text x="162" y="106" font-size="9.5" text-anchor="middle" fill="#333">Yr 3 (Pilot)</text>
          <text x="250" y="106" font-size="9.5" text-anchor="middle" fill="#333">Yr 5</text>
          <text x="156" y="14" font-size="9.5" text-anchor="middle" fill="#266a4a" font-weight="bold">NO₂ (-19%) &amp; Delay (-22%) • Base = 0</text>
        </svg>
      `;
    }
    if (type === 'biased-poll') {
      return `
        <svg viewBox="0 0 280 118" width="100%" height="84" aria-label="Biased online poll chart">
          <rect x="24" y="34" width="212" height="26" rx="4" fill="#a8322d"/>
          <rect x="236" y="34" width="20" height="26" rx="4" fill="#266a4a"/>
          <text x="130" y="51" font-size="11" text-anchor="middle" fill="#fff" font-weight="bold">92% OPPOSE</text>
          <text x="140" y="20" font-size="10" text-anchor="middle" fill="#222" font-weight="bold">“Should greedy tolls punish drivers?”</text>
          <text x="140" y="84" font-size="10" text-anchor="middle" fill="#6e1c18">Sample: 114 Garage Passholders Only</text>
          <text x="140" y="100" font-size="9.5" text-anchor="middle" fill="#555">(0 transit riders or residents surveyed)</text>
        </svg>
      `;
    }
    return `
      <svg viewBox="0 0 280 118" width="100%" height="84" aria-label="Spurious correlation chart">
        <line x1="36" y1="16" x2="36" y2="92" stroke="#333" stroke-width="1.5"/>
        <line x1="36" y1="92" x2="262" y2="92" stroke="#333" stroke-width="1.5"/>
        <polyline fill="none" stroke="#c8963e" stroke-width="2.5" points="54,80 118,58 184,32 246,24"/>
        <polyline fill="none" stroke="#a8322d" stroke-width="2.5" stroke-dasharray="5 3" points="54,84 118,62 184,37 246,28"/>
        <text x="54" y="106" font-size="9.5" text-anchor="middle" fill="#333">May</text>
        <text x="118" y="106" font-size="9.5" text-anchor="middle" fill="#333">Jun</text>
        <text x="184" y="106" font-size="9.5" text-anchor="middle" fill="#333">Jul</text>
        <text x="246" y="106" font-size="9.5" text-anchor="middle" fill="#333">Aug</text>
        <text x="150" y="14" font-size="9.5" text-anchor="middle" fill="#a8322d" font-weight="bold">Ice Cream ($) vs. Bike Incidents</text>
      </svg>
    `;
  }

  // =========================================================================
  // STATION III: PUNCTUATION PUZZLE
  // =========================================================================
  private renderSyntaxStation(feedback?: { type: 'success' | 'error' | 'info'; msg: string }): void {
    const prog = this.getProgress();
    const total = Object.keys(SYNTAX_SLOTS).length;
    const solvedCount = Object.keys(prog.syntaxSolved).length;

    this.wsKicker.textContent = 'Station III • SAT/ACT-Grade Syntax';
    this.wsTitle.textContent = 'Punctuation Puzzle';
    this.wsProgressTag.textContent = solvedCount === total ? 'VERIFIED ✓' : `${solvedCount} / ${total} Fixed`;
    this.wsProgressTag.classList.toggle('done', solvedCount === total);

    const paragraphHtml = SYNTAX_PARAGRAPH.map((seg) => {
      if (seg.text) return seg.text;
      const slotId = seg.slotId!;
      const solvedMark = prog.syntaxSolved[slotId];
      const isSelected = this.selectedSyntaxSlotId === slotId;
      if (solvedMark) {
        return `<span class="syntax-slot solved" title="Verified">${solvedMark}</span>`;
      }
      return `<button type="button" class="syntax-slot${isSelected ? ' selected' : ''}" data-syntax-slot="${slotId}" aria-label="Punctuation slot ${slotId}">?</button>`;
    }).join('');

    const marks: Array<{ mark: ',' | ';' | ':' | '—'; name: string }> = [
      { mark: ',', name: 'Comma' },
      { mark: ';', name: 'Semicolon' },
      { mark: ':', name: 'Colon' },
      { mark: '—', name: 'Em-Dash' },
    ];

    const trayHtml = marks
      .map(
        (m) => `
        <button type="button" class="punct-tile${this.selectedPunctMark === m.mark ? ' selected' : ''}" data-punct-mark="${m.mark}" draggable="true">
          <span class="punct-symbol">${m.mark}</span>
          <span class="punct-name">${m.name}</span>
        </button>
      `,
      )
      .join('');

    this.wsBody.innerHTML = `
      <div class="ws-instruction">
        <strong>Editorial Task:</strong> Drag a brass punctuation block into each highlighted slot (or click a slot and then click a punctuation mark) to repair comma splices, non-restrictive appositives, and formal lists.
      </div>
      <div id="sy-feedback" class="feedback-banner"></div>
      <div class="galley-proof">${paragraphHtml}</div>
      <div class="typesetter-tray">
        <span class="tray-label">Brass Typesetter Tray:</span>
        ${trayHtml}
      </div>
      ${
        solvedCount === total
          ? `<div class="footer-btn-row"><button type="button" class="primary-cta" id="btn-sy-done" style="font-size:15px;padding:10px 22px;">Copy Cleared — Return to Desk</button></div>`
          : ''
      }
    `;

    const fb = document.getElementById('sy-feedback');
    if (feedback) this.setFeedback(fb, feedback.type, feedback.msg);

    // Slot interactions (click + drop)
    this.wsBody.querySelectorAll<HTMLButtonElement>('[data-syntax-slot]').forEach((slotEl) => {
      const slotId = slotEl.dataset.syntaxSlot!;
      slotEl.addEventListener('click', () => {
        this.sound.playClick();
        if (this.selectedPunctMark) {
          this.attemptPunctuationPlace(slotId, this.selectedPunctMark);
        } else {
          this.selectedSyntaxSlotId = this.selectedSyntaxSlotId === slotId ? null : slotId;
          this.renderSyntaxStation({
            type: 'info',
            msg: '<strong>Slot selected.</strong> Choose a punctuation mark from the Brass Typesetter Tray below.',
          });
        }
      });

      slotEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        slotEl.classList.add('drag-over');
      });
      slotEl.addEventListener('dragleave', () => {
        slotEl.classList.remove('drag-over');
      });
      slotEl.addEventListener('drop', (e) => {
        e.preventDefault();
        slotEl.classList.remove('drag-over');
        const mark = e.dataTransfer?.getData('text/plain') as ',' | ';' | ':' | '—';
        if (mark) this.attemptPunctuationPlace(slotId, mark);
      });
    });

    // Tile interactions (click + drag)
    this.wsBody.querySelectorAll<HTMLButtonElement>('[data-punct-mark]').forEach((tileEl) => {
      const mark = tileEl.dataset.punctMark as ',' | ';' | ':' | '—';
      tileEl.addEventListener('click', () => {
        this.sound.playClick();
        if (this.selectedSyntaxSlotId) {
          this.attemptPunctuationPlace(this.selectedSyntaxSlotId, mark);
        } else {
          this.selectedPunctMark = this.selectedPunctMark === mark ? null : mark;
          this.renderSyntaxStation({
            type: 'info',
            msg: `<strong>Selected “${mark}”.</strong> Now click the syntax slot where it belongs.`,
          });
        }
      });

      tileEl.addEventListener('dragstart', (e) => {
        e.dataTransfer?.setData('text/plain', mark);
      });
    });

    document.getElementById('btn-sy-done')?.addEventListener('click', () => {
      this.sound.playPaperRustle();
      this.bus.emit('station:open', null);
    });
  }

  private attemptPunctuationPlace(slotId: string, mark: ',' | ';' | ':' | '—'): void {
    const slot = SYNTAX_SLOTS[slotId];
    if (!slot) return;
    this.selectedSyntaxSlotId = null;
    this.selectedPunctMark = null;

    if (slot.correctMark === mark) {
      this.getProgress().syntaxSolved[slotId] = mark;
      this.onScoreDelta(80, `sy_${slotId}`, true);
      this.sound.playVerifyChime();
      this.onProgressUpdated();
      this.renderSyntaxStation({
        type: 'success',
        msg: `<strong>${slot.ruleTitle}:</strong> ${slot.explanation}`,
      });
    } else {
      this.onScoreDelta(0, `sy_${slotId}`, false);
      this.sound.playErrorBuzz();
      const hint = slot.wrongHints[mark] || 'Re-read the clauses before and after this slot to check independence and modifiers.';
      this.renderSyntaxStation({
        type: 'error',
        msg: `<strong>Syntax Check:</strong> ${hint}`,
      });
    }
  }

  // =========================================================================
  // STATION IV: PUBLIC FORUM
  // =========================================================================
  private renderForumStation(feedback?: { type: 'success' | 'error' | 'info'; msg: string }): void {
    const st = this.getState();
    const prog = this.getProgress();
    const solvedCount = Object.keys(prog.forumSolved).length;
    const total = FORUM_COMMENTS.length;

    this.wsKicker.textContent = 'Station IV • Thesis Defense & Synthesis';
    this.wsTitle.textContent = 'Public Forum';
    this.wsProgressTag.textContent = solvedCount === total ? 'VERIFIED ✓' : `${solvedCount} / ${total} Defended`;
    this.wsProgressTag.classList.toggle('done', solvedCount === total);

    const lockerTags = (['evidence', 'stats', 'syntax'] as StationId[])
      .map((id) => {
        const done = st.stations[id].completed;
        const meta = STATION_META[id];
        return `<span class="finding-tag${done ? ' unlocked' : ''}">${done ? '✓ ' : '○ '}${meta.findingBadge}</span>`;
      })
      .join('');

    const current = FORUM_COMMENTS[this.activeForumIdx] || FORUM_COMMENTS[0];
    const chosenId = prog.forumSolved[current.id];

    const stepDotsHtml = FORUM_COMMENTS.map((c, idx) => {
      const done = Boolean(prog.forumSolved[c.id]);
      const active = idx === this.activeForumIdx;
      return `<button type="button" class="step-dot${active ? ' active' : ''}${done ? ' done' : ''}" data-forum-idx="${idx}">Reader ${idx + 1} ${done ? '✓' : ''}</button>`;
    }).join('');

    const optionsHtml = current.options
      .map((opt) => {
        const isChosen = chosenId === opt.id;
        const cls = isChosen ? 'response-btn correct' : 'response-btn';
        return `<button type="button" class="${cls}" data-forum-opt="${opt.id}" ${chosenId ? 'disabled' : ''}>${opt.text}</button>`;
      })
      .join('');

    this.wsBody.innerHTML = `
      <div class="ws-instruction">
        <strong>Editorial Task:</strong> Respond to live reader comments and editorial pushback by selecting the nuanced, evidence-backed synthesis thesis response.
      </div>
      <div class="evidence-locker">
        <span class="locker-label">Verified Evidence Locker:</span>
        ${lockerTags}
      </div>
      <div class="forum-nav">
        <div class="forum-step-dots">${stepDotsHtml}</div>
        <span style="font-size:12px;color:var(--ink-muted);font-weight:600;">Focus: ${current.requiredFindingLabel}</span>
      </div>
      <div id="fm-feedback" class="feedback-banner"></div>
      <div class="forum-comment-card">
        <div class="comment-author">${current.author} &bull; ${current.role}</div>
        <p class="comment-text">${current.comment}</p>
        <div class="response-options">${optionsHtml}</div>
      </div>
      ${
        solvedCount === total
          ? `<div class="footer-btn-row"><button type="button" class="primary-cta" id="btn-fm-done" style="font-size:15px;padding:10px 22px;">Forum Verified — Return to Desk</button></div>`
          : ''
      }
    `;

    const fb = document.getElementById('fm-feedback');
    if (feedback) this.setFeedback(fb, feedback.type, feedback.msg);

    this.wsBody.querySelectorAll<HTMLButtonElement>('[data-forum-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.playClick();
        this.activeForumIdx = Number(btn.dataset.forumIdx);
        this.renderForumStation();
      });
    });

    this.wsBody.querySelectorAll<HTMLButtonElement>('[data-forum-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const optId = btn.dataset.forumOpt!;
        const opt = current.options.find((o) => o.id === optId);
        if (!opt) return;

        if (opt.isCorrect) {
          this.getProgress().forumSolved[current.id] = opt.id;
          this.onScoreDelta(120, `fm_${current.id}`, true);
          this.sound.playVerifyChime();
          this.onProgressUpdated();

          // Auto-advance to next unsolved comment if any
          const nextIdx = FORUM_COMMENTS.findIndex((c) => !this.getProgress().forumSolved[c.id]);
          if (nextIdx !== -1) {
            this.activeForumIdx = nextIdx;
          }
          this.renderForumStation({
            type: 'success',
            msg: `<strong>Editorial Defense Accepted!</strong> ${opt.feedback}`,
          });
        } else {
          this.onScoreDelta(0, `fm_${current.id}`, false);
          this.sound.playErrorBuzz();
          btn.classList.add('wrong');
          this.setFeedback(
            document.getElementById('fm-feedback'),
            'error',
            `<strong>Weak Response:</strong> ${opt.feedback}`,
          );
        }
      });
    });

    document.getElementById('btn-fm-done')?.addEventListener('click', () => {
      this.sound.playPaperRustle();
      this.bus.emit('station:open', null);
    });
  }

  // =========================================================================
  // FINAL PUBLISHED INTERACTIVE BRIEF
  // =========================================================================
  private renderPublishedBrief(): void {
    const st = this.getState();
    const totalTasks =
      EVIDENCE_SLOTS.length +
      STAT_CHARTS.length +
      Object.keys(SYNTAX_SLOTS).length +
      FORUM_COMMENTS.length;
    const accuracy = Math.round((st.firstTryCorrect / Math.max(1, totalTasks)) * 100);

    this.wsKicker.textContent = 'Flagship Special Report • Edition Published';
    this.wsTitle.textContent = 'Published Interactive Brief';
    this.wsProgressTag.textContent = 'PUBLISHED ★';
    this.wsProgressTag.classList.add('done');

    const bulletsHtml = PUBLISHED_BRIEF_DATA.verifiedBullets.map((b) => `<li>${b}</li>`).join('');

    this.wsBody.innerHTML = `
      <div class="broadsheet">
        <div class="broadsheet-masthead">
          <div class="broadsheet-kicker">THE FLAGSHIP DOSSIER &bull; VERIFIED POLICY INVESTIGATION</div>
          <h3 class="broadsheet-headline">${PUBLISHED_BRIEF_DATA.headline}</h3>
          <p class="broadsheet-deck">${PUBLISHED_BRIEF_DATA.deck}</p>
        </div>

        <div class="broadsheet-cols">
          <div class="broadsheet-article">
            <p style="margin-top:0;"><strong>Flagship Synthesis Thesis:</strong> ${PUBLISHED_BRIEF_DATA.thesis}</p>
            <p style="margin-bottom:0;"><strong>Copy-Edited Investigative Lead:</strong> ${PUBLISHED_BRIEF_DATA.cleanLead}</p>
          </div>
          <div class="broadsheet-sidebar">
            <h4>Verified Findings &amp; Audit Trail</h4>
            <ul>${bulletsHtml}</ul>
          </div>
        </div>

        <div class="score-summary-bar">
          <div>
            <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:rgba(246,239,224,0.7);">Editorial Standing</div>
            <div class="rank-title">${st.player.rank}</div>
          </div>
          <div class="summary-stats">
            <span>Score: <strong>${st.score} pts</strong></span>
            <span>First-Try Accuracy: <strong>${accuracy}%</strong></span>
            <span>Stations: <strong>4 / 4 Verified</strong></span>
          </div>
        </div>
      </div>

      <div class="footer-btn-row">
        <button type="button" class="secondary-btn" id="btn-brief-desk">Return to Newsroom Desk</button>
        <button type="button" class="primary-cta" id="btn-brief-replay" style="font-size:15px;padding:10px 22px;">Start New Edition</button>
      </div>
    `;

    document.getElementById('btn-brief-desk')?.addEventListener('click', () => {
      this.sound.playPaperRustle();
      this.bus.emit('station:open', null);
    });
    document.getElementById('btn-brief-replay')?.addEventListener('click', () => {
      this.sound.playClick();
      this.bus.emit('game:reset');
    });
  }

  // =========================================================================
  // QUICK GUIDE / HOW TO PLAY
  // =========================================================================
  private renderGuideModal(): void {
    this.wsKicker.textContent = 'Newsroom Handbook';
    this.wsTitle.textContent = 'How to Play Flagship Dossier';
    this.wsProgressTag.textContent = 'G12 ELA Capstone';
    this.wsProgressTag.classList.remove('done');

    this.wsBody.innerHTML = `
      <div class="ws-instruction">
        Complete all <strong>four interlocking editorial stations</strong> on the newsroom desk to verify the evidence, filter bad statistics, polish the lead syntax, and defend your synthesis thesis. Once all four are stamped <strong>VERIFIED</strong>, click <strong>Publish Brief</strong>!
      </div>
      <div class="charts-grid">
        <div class="editorial-box">
          <div class="box-label"><span>Station I</span><span>Rhetoric &amp; Research</span></div>
          <strong>Evidence Swap:</strong> Click a highlighted red claim in the speech transcript, then click (or drag) the verified research study excerpt that replaces the rhetorical spin.
        </div>
        <div class="editorial-box">
          <div class="box-label"><span>Station II</span><span>Data Literacy</span></div>
          <strong>Misleading Statistics:</strong> Inspect each chart’s Y-axis, sample, and causal logic. Filter out manipulated graphics and keep the valid longitudinal dataset.
        </div>
        <div class="editorial-box">
          <div class="box-label"><span>Station III</span><span>SAT/ACT Syntax</span></div>
          <strong>Punctuation Puzzle:</strong> Drag or click brass commas, semicolons, colons, and em-dashes into the highlighted galley-proof slots to fix run-ons and appositives.
        </div>
        <div class="editorial-box">
          <div class="box-label"><span>Station IV</span><span>Synthesis Defense</span></div>
          <strong>Public Forum:</strong> Use your verified evidence locker to pick nuanced synthesis responses that acknowledge counterarguments and cite real data.
        </div>
      </div>
      <div style="font-size:13px;color:var(--ink-muted);text-align:center;">
        Shortcuts: Press <strong>1–4</strong> to open stations, <strong>Esc</strong> to return to the desk, <strong>M</strong> to toggle audio.
      </div>
      <div class="footer-btn-row">
        <button type="button" class="primary-cta" id="btn-guide-close" style="font-size:15px;padding:10px 24px;">Back to Desk</button>
      </div>
    `;

    document.getElementById('btn-guide-close')?.addEventListener('click', () => {
      this.sound.playClick();
      this.bus.emit('station:open', null);
    });
  }
}
