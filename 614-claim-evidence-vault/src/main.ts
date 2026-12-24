import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { CASES } from './cases';
import { TerminalAudio } from './audio';
import { TerminalCanvasFx } from './canvasFx';
import type {
  CaseItem,
  CaseResult,
  EvidenceCard,
  GameStateSnapshot,
  MatchSpan,
  SavedRecords,
  ScreenMode,
} from './types';

const MAX_TIME_PER_CASE = 60;
const LOW_TIME_THRESHOLD = 15;
const MAX_LIVES = 3;
const RECORDS_KEY = 'claim_vault_records_v1';

const DEFAULT_RECORDS: SavedRecords = {
  highScore: 0,
  bestAccuracy: 0,
  casesAudited: 0,
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHighlightedText(text: string, highlights: MatchSpan[], enabled: boolean): string {
  let html = escapeHtml(text);
  if (!enabled || highlights.length === 0) return html;
  for (const span of highlights) {
    const escapedPhrase = escapeHtml(span.phrase);
    if (!escapedPhrase) continue;
    const regex = new RegExp(escapedPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const cls = span.kind === 'cyan' ? 'hl-cyan' : 'hl-amber';
    html = html.replace(regex, (match) => `<span class="${cls}">${match}</span>`);
  }
  return html;
}

class ClaimEvidenceVaultApp {
  private audio = new TerminalAudio();
  private fx: TerminalCanvasFx;

  // Game state
  private screen: ScreenMode = 'title';
  private score = 0;
  private lives = MAX_LIVES;
  private streak = 0;
  private caseIndex = 0;
  private pinned = false;
  private wrongChipIds = new Set<string>();
  private shreddedIds = new Set<string>();
  private timeLeft = MAX_TIME_PER_CASE;
  private lastTickSecond = -1;
  private overlay: 'none' | 'verified' | 'lockdown' = 'none';
  private paused = false;
  private caseMistakes = 0;
  private totalShredded = 0;
  private results: CaseResult[] = [];
  private records: SavedRecords = { ...DEFAULT_RECORDS };
  private lastFrameTime = 0;
  private rafId = 0;

  // DOM refs
  private appEl: HTMLElement;
  private hudBarEl: HTMLElement;
  private deskGridEl: HTMLElement;
  private titleOverlayEl: HTMLElement;
  private feedbackOverlayEl: HTMLElement;
  private feedbackModalEl: HTMLElement;
  private feedbackStampEl: HTMLElement;
  private feedbackDiagEl: HTMLElement;
  private feedbackBreakdownEl: HTMLElement;
  private feedbackActionBtn: HTMLButtonElement;
  private debriefOverlayEl: HTMLElement;
  private hudCaseEl: HTMLElement;
  private hudScoreEl: HTMLElement;
  private hudStreakEl: HTMLElement;
  private hudSealsEl: HTMLElement;
  private hudTimerEl: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private titleRecordsEl: HTMLElement;
  private controlHintEl: HTMLElement;

  // Desk DOM refs
  private modeBadgeEl: HTMLElement;
  private catTagEl: HTMLElement;
  private researcherEl: HTMLElement;
  private hypothesisEl: HTMLElement;
  private pinStatusTagEl: HTMLElement;
  private pinChipsEl: HTMLElement;
  private pinFeedbackEl: HTMLElement;
  private sourceTitleEl: HTMLElement;
  private sourceContentEl: HTMLElement;
  private scanPillEl: HTMLElement;
  private cardsGridEl: HTMLElement;

  // Debrief refs
  private debriefTitleEl: HTMLElement;
  private debriefSubEl: HTMLElement;
  private statScoreEl: HTMLElement;
  private statAccEl: HTMLElement;
  private statClearedEl: HTMLElement;
  private statShreddedEl: HTMLElement;
  private debriefLedgerEl: HTMLElement;

  constructor() {
    const canvas = document.getElementById('fx-canvas') as HTMLCanvasElement;
    this.fx = new TerminalCanvasFx(canvas);

    this.appEl = this.mustGet('app');
    this.hudBarEl = this.mustGet('hud-bar');
    this.deskGridEl = this.mustGet('desk-grid');
    this.titleOverlayEl = this.mustGet('title-overlay');
    this.feedbackOverlayEl = this.mustGet('feedback-overlay');
    this.feedbackModalEl = this.mustGet('feedback-modal');
    this.feedbackStampEl = this.mustGet('feedback-stamp');
    this.feedbackDiagEl = this.mustGet('feedback-diagnostic');
    this.feedbackBreakdownEl = this.mustGet('feedback-breakdown');
    this.feedbackActionBtn = this.mustGet('btn-feedback-action') as HTMLButtonElement;
    this.debriefOverlayEl = this.mustGet('debrief-overlay');

    this.hudCaseEl = this.mustGet('hud-case');
    this.hudScoreEl = this.mustGet('hud-score');
    this.hudStreakEl = this.mustGet('hud-streak');
    this.hudSealsEl = this.mustGet('hud-seals');
    this.hudTimerEl = this.mustGet('hud-timer');
    this.muteBtn = this.mustGet('btn-mute') as HTMLButtonElement;
    this.titleRecordsEl = this.mustGet('title-records');
    this.controlHintEl = this.mustGet('control-hint');

    this.modeBadgeEl = this.mustGet('claim-mode-badge');
    this.catTagEl = this.mustGet('claim-cat-tag');
    this.researcherEl = this.mustGet('claim-researcher');
    this.hypothesisEl = this.mustGet('claim-hypothesis');
    this.pinStatusTagEl = this.mustGet('pin-status-tag');
    this.pinChipsEl = this.mustGet('pin-chips');
    this.pinFeedbackEl = this.mustGet('pin-feedback');
    this.sourceTitleEl = this.mustGet('source-title');
    this.sourceContentEl = this.mustGet('source-content');
    this.scanPillEl = this.mustGet('scan-pill');
    this.cardsGridEl = this.mustGet('cards-grid');

    this.debriefTitleEl = this.mustGet('debrief-title');
    this.debriefSubEl = this.mustGet('debrief-sub');
    this.statScoreEl = this.mustGet('stat-score');
    this.statAccEl = this.mustGet('stat-accuracy');
    this.statClearedEl = this.mustGet('stat-cleared');
    this.statShreddedEl = this.mustGet('stat-shredded');
    this.debriefLedgerEl = this.mustGet('debrief-ledger');

    this.setupEvents();
    this.updateControlCopy();
    this.syncMuteButton();
    void this.hydrateRecords();
    this.registerWindowHandle();

    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  private mustGet(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required element #${id}`);
    return el;
  }

  private updateControlCopy(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    this.controlHintEl.textContent = isTouch
      ? 'Tap variable chips & evidence cards to audit'
      : 'Click chips & cards · Keys: 1–4 Lock In · Enter Continue · M Mute';
  }

  private async hydrateRecords(): Promise<void> {
    try {
      const saved = await loadState<SavedRecords>(RECORDS_KEY, DEFAULT_RECORDS);
      if (saved && typeof saved === 'object') {
        this.records = {
          highScore: Number.isFinite(saved.highScore) ? saved.highScore : 0,
          bestAccuracy: Number.isFinite(saved.bestAccuracy) ? saved.bestAccuracy : 0,
          casesAudited: Number.isFinite(saved.casesAudited) ? saved.casesAudited : 0,
        };
      }
    } catch {
      this.records = { ...DEFAULT_RECORDS };
    }
    this.renderTitleRecords();
  }

  private renderTitleRecords(): void {
    if (this.records.highScore > 0) {
      this.titleRecordsEl.textContent = `VAULT RECORD: ${this.records.highScore} PTS · BEST ACCURACY: ${this.records.bestAccuracy}%`;
    } else {
      this.titleRecordsEl.textContent = '10 CASES · QUANTITATIVE TABLES & LITERARY EVIDENCE';
    }
  }

  private setupEvents(): void {
    window.addEventListener('resize', () => this.fx.resize());

    const startBtn = this.mustGet('btn-start');
    startBtn.addEventListener('click', () => {
      void this.audio.unlockAndStart();
      this.audio.playClick();
      this.startNewShift();
    });

    const replayBtn = this.mustGet('btn-replay');
    replayBtn.addEventListener('click', () => {
      void this.audio.unlockAndStart();
      this.audio.playClick();
      this.startNewShift();
    });

    this.muteBtn.addEventListener('click', () => {
      this.audio.toggleMute();
      this.syncMuteButton();
    });

    this.feedbackActionBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.handleFeedbackContinue();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.audio.toggleMute();
        this.syncMuteButton();
        return;
      }
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        void this.audio.unlockAndStart();
        this.audio.playClick();
        this.startNewShift();
        return;
      }
      if (this.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.playClick();
        this.startNewShift();
        return;
      }
      if (this.screen === 'playing') {
        if (this.overlay !== 'none' && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          this.audio.playClick();
          this.handleFeedbackContinue();
          return;
        }
        if (this.overlay === 'none') {
          const idx = ['1', '2', '3', '4'].indexOf(e.key);
          if (idx >= 0) {
            const c = this.currentCase();
            const card = c.cards[idx];
            if (card && !this.shreddedIds.has(card.id)) {
              this.handleLockIn(card);
            }
          }
        }
      }
    });
  }

  private syncMuteButton(): void {
    this.muteBtn.textContent = this.audio.isMuted() ? 'AUDIO OFF' : 'AUDIO ON';
  }

  private currentCase(): CaseItem {
    return CASES[Math.min(this.caseIndex, CASES.length - 1)];
  }

  private startNewShift(): void {
    this.screen = 'playing';
    this.score = 0;
    this.lives = MAX_LIVES;
    this.streak = 0;
    this.caseIndex = 0;
    this.totalShredded = 0;
    this.results = [];
    this.overlay = 'none';

    this.titleOverlayEl.classList.add('hidden');
    this.debriefOverlayEl.classList.add('hidden');
    this.feedbackOverlayEl.classList.add('hidden');
    this.hudBarEl.style.display = 'flex';
    this.deskGridEl.classList.remove('hidden');

    this.loadCase(0);
  }

  private loadCase(index: number): void {
    this.caseIndex = index;
    this.pinned = false;
    this.wrongChipIds.clear();
    this.shreddedIds.clear();
    this.timeLeft = MAX_TIME_PER_CASE;
    this.lastTickSecond = -1;
    this.caseMistakes = 0;
    this.overlay = 'none';
    this.appEl.classList.remove('low-time-fade');
    this.fx.setLowTimeIntensity(0);

    this.renderHud();
    this.renderCurrentCase();
  }

  private renderHud(): void {
    const numStr = String(this.caseIndex + 1).padStart(2, '0');
    const totalStr = String(CASES.length).padStart(2, '0');
    this.hudCaseEl.textContent = `${numStr}/${totalStr}`;
    this.hudScoreEl.textContent = String(this.score);
    this.hudStreakEl.textContent = `${this.streak}x`;

    this.hudSealsEl.innerHTML = '';
    for (let i = 0; i < MAX_LIVES; i++) {
      const dot = document.createElement('span');
      dot.className = i < this.lives ? 'seal-dot' : 'seal-dot lost';
      this.hudSealsEl.appendChild(dot);
    }

    const secs = Math.max(0, Math.ceil(this.timeLeft));
    this.hudTimerEl.textContent = `${secs}s`;
    if (secs <= LOW_TIME_THRESHOLD && this.screen === 'playing' && this.overlay === 'none') {
      this.hudTimerEl.classList.add('low');
    } else {
      this.hudTimerEl.classList.remove('low');
    }
  }

  private renderCurrentCase(): void {
    const item = this.currentCase();

    this.modeBadgeEl.textContent =
      item.mode === 'SUPPORT' ? 'GOAL: SUPPORT CLAIM' : 'GOAL: WEAKEN CLAIM';
    this.modeBadgeEl.className = `mode-badge ${item.mode === 'SUPPORT' ? 'support' : 'weaken'}`;
    this.catTagEl.textContent = `${item.code} · ${item.category}`;
    this.researcherEl.textContent = `${item.title} — ${item.researcher}`;
    this.hypothesisEl.textContent = item.hypothesis;

    this.pinStatusTagEl.textContent = this.pinned ? 'LOCKED ON' : 'UNPINNED';
    this.pinStatusTagEl.style.color = this.pinned ? '#34d399' : '#22d3ee';

    this.scanPillEl.textContent = this.pinned
      ? `SCAN ACTIVE · ${item.coreVariableSummary}`
      : 'PIN VARIABLE TO ENABLE SCAN';
    this.scanPillEl.className = this.pinned ? 'scan-pill active' : 'scan-pill';

    // Render Step 1 variable chips
    this.pinChipsEl.innerHTML = '';
    for (const chip of item.variables) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'var-chip';
      if (!this.pinned && !this.wrongChipIds.has(chip.id)) {
        btn.classList.add('pulse-guide');
      }
      if (this.pinned && chip.isCore) {
        btn.classList.add('pinned');
      } else if (this.wrongChipIds.has(chip.id)) {
        btn.classList.add('wrong-chip');
      }
      btn.textContent = this.pinned && chip.isCore ? `PINNED: ${chip.label}` : chip.label;
      btn.disabled = this.pinned;
      btn.addEventListener('click', (ev) => this.handlePinClick(chip.id, ev));
      this.pinChipsEl.appendChild(btn);
    }

    if (!this.pinned && this.wrongChipIds.size === 0) {
      this.pinFeedbackEl.className = 'pin-feedback';
      this.pinFeedbackEl.textContent =
        'Select the core relationship tested by the hypothesis to activate variable-match highlights.';
    }

    // Render source data table or passage excerpt
    this.renderSourcePanel(item);

    // Render 4 candidate evidence cards
    this.renderEvidenceCards(item);
  }

  private renderSourcePanel(item: CaseItem): void {
    this.sourceContentEl.innerHTML = '';
    if (item.table) {
      this.sourceTitleEl.textContent = item.table.title;
      const table = document.createElement('table');
      table.className = 'data-table';
      const thead = document.createElement('thead');
      const trHead = document.createElement('tr');
      item.table.columns.forEach((col, cIdx) => {
        const th = document.createElement('th');
        th.textContent = col;
        if (this.pinned && item.table!.highlightCols.includes(cIdx)) {
          th.classList.add('col-hl');
        }
        trHead.appendChild(th);
      });
      thead.appendChild(trHead);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      for (const row of item.table.rows) {
        const tr = document.createElement('tr');
        row.forEach((cell, cIdx) => {
          const td = document.createElement('td');
          td.textContent = cell;
          if (this.pinned && item.table!.highlightCols.includes(cIdx)) {
            td.classList.add('col-hl');
          }
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);
      this.sourceContentEl.appendChild(table);
    } else if (item.excerpt) {
      this.sourceTitleEl.textContent = item.excerpt.source;
      const box = document.createElement('div');
      box.className = 'excerpt-box';
      box.innerHTML = renderHighlightedText(
        item.excerpt.text,
        item.excerpt.highlights,
        this.pinned,
      );
      this.sourceContentEl.appendChild(box);
    }
  }

  private renderEvidenceCards(item: CaseItem): void {
    this.cardsGridEl.innerHTML = '';
    for (const card of item.cards) {
      const cardEl = document.createElement('article');
      cardEl.className = 'evidence-card';
      cardEl.dataset.cardId = card.id;

      if (this.shreddedIds.has(card.id)) {
        cardEl.classList.add('shredded');
        cardEl.innerHTML = `
          <div class="shredded-stamp">SHREDDED · ${card.label}</div>
          <div class="shredded-sub">Distractor eliminated (+25 audit bonus)</div>
        `;
        this.cardsGridEl.appendChild(cardEl);
        continue;
      }

      const top = document.createElement('div');
      top.className = 'card-top';
      top.innerHTML = `
        <span class="card-letter">${card.label}</span>
        <span class="card-source-tag">${escapeHtml(card.sourceTag)}</span>
      `;

      const body = document.createElement('div');
      body.className = 'card-body';
      body.innerHTML = renderHighlightedText(card.text, card.highlights, this.pinned);

      const actions = document.createElement('div');
      actions.className = 'card-actions';

      const shredBtn = document.createElement('button');
      shredBtn.type = 'button';
      shredBtn.className = 'btn-shred';
      shredBtn.textContent = 'SHRED';
      shredBtn.addEventListener('click', () => this.handleShred(card, cardEl));

      const lockBtn = document.createElement('button');
      lockBtn.type = 'button';
      lockBtn.className = 'btn-lock';
      lockBtn.textContent = 'LOCK IN';
      lockBtn.addEventListener('click', () => this.handleLockIn(card));

      actions.appendChild(shredBtn);
      actions.appendChild(lockBtn);

      cardEl.appendChild(top);
      cardEl.appendChild(body);
      cardEl.appendChild(actions);
      this.cardsGridEl.appendChild(cardEl);
    }
  }

  private handlePinClick(chipId: string, ev: MouseEvent): void {
    if (this.pinned || this.overlay !== 'none') return;
    const item = this.currentCase();
    const chip = item.variables.find((v) => v.id === chipId);
    if (!chip) return;

    if (chip.isCore) {
      this.pinned = true;
      this.audio.playPin();
      this.fx.spawnPinPulse(ev.clientX || window.innerWidth * 0.25, ev.clientY || window.innerHeight * 0.35);
      this.pinFeedbackEl.className = 'pin-feedback ok';
      this.pinFeedbackEl.textContent = `VARIABLE PINNED (+50): ${chip.hint}`;
      this.renderCurrentCase();
    } else {
      this.wrongChipIds.add(chip.id);
      this.audio.playPinReject();
      this.pinFeedbackEl.className = 'pin-feedback warn';
      this.pinFeedbackEl.textContent = `Not the core variable — ${chip.hint}`;
      this.renderCurrentCase();
    }
  }

  private handleShred(card: EvidenceCard, cardEl: HTMLElement): void {
    if (this.overlay !== 'none' || this.shreddedIds.has(card.id)) return;

    const rect = cardEl.getBoundingClientRect();
    this.fx.spawnShredStrips(rect);
    this.audio.playShred();

    if (card.isCorrect) {
      this.triggerLockdown(
        `CRITICAL SHRED: Card ${card.label} was the direct evidence! ${card.diagnostic}`,
      );
      return;
    }

    this.shreddedIds.add(card.id);
    this.totalShredded += 1;
    this.renderEvidenceCards(this.currentCase());
  }

  private handleLockIn(card: EvidenceCard): void {
    if (this.overlay !== 'none') return;

    if (!card.isCorrect) {
      this.triggerLockdown(
        `VARIABLE MISMATCH (Card ${card.label}): ${card.diagnostic}`,
      );
      return;
    }

    // Success!
    this.overlay = 'verified';
    this.appEl.classList.remove('low-time-fade');
    this.fx.setLowTimeIntensity(0);
    this.audio.playVerify();
    this.fx.spawnVerifyWave(window.innerWidth * 0.5, window.innerHeight * 0.5);

    const basePts = 200;
    const pinPts = this.pinned ? 50 : 0;
    const shredPts = this.shreddedIds.size * 25;
    const timeBonus = Math.round(Math.max(0, this.timeLeft) * 2);
    this.streak += 1;
    const streakBonus = (this.streak - 1) * 35;
    const earned = basePts + pinPts + shredPts + timeBonus + streakBonus;
    this.score += earned;

    const item = this.currentCase();
    this.results.push({
      caseCode: item.code,
      title: item.title,
      mode: item.mode,
      category: item.category,
      mistakes: this.caseMistakes,
      shreddedCount: this.shreddedIds.size,
      timeUsed: Math.round(MAX_TIME_PER_CASE - this.timeLeft),
      pointsEarned: earned,
    });

    this.renderHud();

    this.feedbackModalEl.className = 'result-modal verified';
    this.feedbackStampEl.className = 'stamp-badge verified';
    this.feedbackStampEl.textContent = 'VERIFIED';
    this.feedbackDiagEl.textContent = card.diagnostic;

    const pills = [
      `+${basePts} PROOF`,
      pinPts > 0 ? `+${pinPts} PINNED` : null,
      shredPts > 0 ? `+${shredPts} SHRED` : null,
      `+${timeBonus} SPEED`,
      streakBonus > 0 ? `+${streakBonus} STREAK` : null,
    ].filter(Boolean) as string[];

    this.feedbackBreakdownEl.innerHTML = pills
      .map((p) => `<span class="score-pill">${p}</span>`)
      .join('');

    this.feedbackActionBtn.textContent =
      this.caseIndex + 1 < CASES.length ? 'NEXT CASE' : 'VIEW SHIFT DEBRIEF';
    this.feedbackOverlayEl.classList.remove('hidden');
  }

  private triggerLockdown(reason: string): void {
    this.overlay = 'lockdown';
    this.caseMistakes += 1;
    this.lives = Math.max(0, this.lives - 1);
    this.streak = 0;
    this.appEl.classList.remove('low-time-fade');
    this.fx.setLowTimeIntensity(0);
    this.fx.spawnLockdownFlash();
    this.audio.playLockdown();
    this.renderHud();

    this.feedbackModalEl.className = 'result-modal lockdown';
    this.feedbackStampEl.className = 'stamp-badge lockdown';
    this.feedbackStampEl.textContent = 'TERMINAL LOCKDOWN';
    this.feedbackDiagEl.textContent = reason;
    this.feedbackBreakdownEl.innerHTML = `<span class="score-pill" style="border-color:#ef4444;color:#fca5a5;">-1 INTEGRITY SEAL (${this.lives} LEFT)</span>`;
    this.feedbackActionBtn.textContent =
      this.lives > 0 ? 'RESET & RETRY CLAIM' : 'VIEW SHIFT DEBRIEF';
    this.feedbackOverlayEl.classList.remove('hidden');
  }

  private handleFeedbackContinue(): void {
    this.feedbackOverlayEl.classList.add('hidden');
    if (this.overlay === 'verified') {
      if (this.caseIndex + 1 < CASES.length) {
        this.loadCase(this.caseIndex + 1);
      } else {
        this.finishShift(true);
      }
      return;
    }

    if (this.overlay === 'lockdown') {
      if (this.lives <= 0) {
        this.finishShift(false);
      } else {
        // Claim reset: restore shredded cards and timer if expired
        this.shreddedIds.clear();
        if (this.timeLeft <= 0) {
          this.timeLeft = MAX_TIME_PER_CASE;
          this.lastTickSecond = -1;
        }
        this.overlay = 'none';
        this.renderHud();
        this.renderCurrentCase();
      }
    }
  }

  private finishShift(completedAll: boolean): void {
    this.screen = 'gameover';
    this.overlay = 'none';
    this.appEl.classList.remove('low-time-fade');
    this.fx.setLowTimeIntensity(0);
    this.deskGridEl.classList.add('hidden');
    this.hudBarEl.style.display = 'none';

    const firstTryClean = this.results.filter((r) => r.mistakes === 0).length;
    const denom = Math.max(1, this.results.length + (completedAll ? 0 : 1));
    const accuracy = Math.round((firstTryClean / denom) * 100);

    this.debriefTitleEl.textContent = completedAll ? 'AUDIT SHIFT COMPLETE' : 'TERMINAL LOCKED OUT';
    this.debriefSubEl.textContent = completedAll
      ? 'All ten research claims verified with precision variable alignment.'
      : 'Integrity seals depleted before shift completion. Review your ledger and retry.';

    this.statScoreEl.textContent = String(this.score);
    this.statAccEl.textContent = `${accuracy}%`;
    this.statClearedEl.textContent = `${this.results.length}/${CASES.length}`;
    this.statShreddedEl.textContent = String(this.totalShredded);

    if (this.results.length === 0) {
      this.debriefLedgerEl.innerHTML =
        '<div class="ledger-row"><span>No cases verified this shift.</span><span>—</span></div>';
    } else {
      this.debriefLedgerEl.innerHTML = this.results
        .map(
          (r) => `
          <div class="ledger-row">
            <span><strong>${r.caseCode}</strong> · ${escapeHtml(r.title)} (${r.mode})</span>
            <span style="color:${r.mistakes === 0 ? '#34d399' : '#fcd34d'};">
              ${r.mistakes === 0 ? 'CLEAN' : `${r.mistakes} ERR`} · +${r.pointsEarned}
            </span>
          </div>`,
        )
        .join('');
    }

    this.debriefOverlayEl.classList.remove('hidden');

    // Persist records
    const nextRecords: SavedRecords = {
      highScore: Math.max(this.records.highScore, this.score),
      bestAccuracy: Math.max(this.records.bestAccuracy, accuracy),
      casesAudited: this.records.casesAudited + this.results.length,
    };
    this.records = nextRecords;
    this.renderTitleRecords();
    void saveState(RECORDS_KEY, nextRecords);
  }

  private stepSimulation(dt: number): void {
    this.fx.step(dt);

    if (this.screen === 'playing' && this.overlay === 'none' && !this.paused) {
      const prevSec = Math.ceil(this.timeLeft);
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      const currSec = Math.ceil(this.timeLeft);

      if (this.timeLeft <= LOW_TIME_THRESHOLD && this.timeLeft > 0) {
        const intensity = 1 - this.timeLeft / LOW_TIME_THRESHOLD;
        this.fx.setLowTimeIntensity(0.35 + intensity * 0.65);
        this.appEl.classList.add('low-time-fade');
        if (currSec !== this.lastTickSecond && currSec <= LOW_TIME_THRESHOLD) {
          this.lastTickSecond = currSec;
          this.audio.playTick(currSec <= 5);
        }
      } else {
        this.fx.setLowTimeIntensity(0);
        this.appEl.classList.remove('low-time-fade');
      }

      if (currSec !== prevSec) {
        this.renderHud();
      }

      if (this.timeLeft <= 0) {
        this.triggerLockdown(
          'AUDIT CLOCK EXPIRED: The case timer ran out before evidence was locked in. Claim clock reset.',
        );
      }
    }
  }

  private loop(now: number): void {
    const dt = Math.min(0.1, Math.max(0, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;
    this.stepSimulation(dt);
    this.fx.render();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  private getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.records.highScore,
      lives: this.lives,
      maxLives: MAX_LIVES,
      streak: this.streak,
      caseIndex: this.caseIndex,
      totalCases: CASES.length,
      pinned: this.pinned,
      timeLeft: Number(this.timeLeft.toFixed(2)),
      maxTime: MAX_TIME_PER_CASE,
      shreddedIds: Array.from(this.shreddedIds),
      overlay: this.overlay,
      paused: this.paused,
      muted: this.audio.isMuted(),
      player: { x: 0, y: 0 },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(Math.abs(seconds) / 0.05));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
        self.fx.render();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
    };
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const boot = () => new ClaimEvidenceVaultApp();
  if (document.fonts && document.fonts.ready) {
    void document.fonts.ready.then(boot);
  } else {
    boot();
  }
});
