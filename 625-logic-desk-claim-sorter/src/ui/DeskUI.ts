import { FALLACY_DEFS, FALLACY_MAP } from '../data/claims';
import type { DeskScene } from '../scenes/DeskScene';
import type { FallacyId, FeedbackBanner, HudSnapshot } from '../types';

export class DeskUI {
  private scene: DeskScene;
  private isCoarse: boolean;
  private feedbackTimeout: number | null = null;
  private lastFocusedUid: number | null = null;
  private lastFocusedStage: string | null = null;

  // DOM elements
  private titleOverlay: HTMLElement;
  private hudTop: HTMLElement;
  private consoleBottom: HTMLElement;
  private modalOverlay: HTMLElement;
  private feedbackPill: HTMLElement;

  // HUD counters
  private elShift: HTMLElement;
  private elScore: HTMLElement;
  private elStreak: HTMLElement;
  private elAccuracy: HTMLElement;
  private elCredVal: HTMLElement;
  private elCredFill: HTMLElement;
  private elPeerBtn: HTMLButtonElement;
  private elClogBtn: HTMLButtonElement;
  private elMuteBtn: HTMLButtonElement;
  private elPauseBtn: HTMLButtonElement;
  private elBreakingBanner: HTMLElement;

  // Dossier elements
  private elMediaPill: HTMLElement;
  private elSourceName: HTMLElement;
  private elCardProgress: HTMLElement;
  private elClaimText: HTMLElement;
  private elTimerBar: HTMLElement;
  private elActionHeader: HTMLElement;
  private elBadgeGrid: HTMLElement;
  private elCorrectionList: HTMLElement;
  private elSwitchBtn: HTMLButtonElement;

  private boundKeyDown: (e: KeyboardEvent) => void;

  constructor(scene: DeskScene) {
    this.scene = scene;
    this.isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudTop = document.getElementById('hud-top')!;
    this.consoleBottom = document.getElementById('desk-console')!;
    this.modalOverlay = document.getElementById('modal-overlay')!;
    this.feedbackPill = document.getElementById('feedback-pill')!;

    this.elShift = document.getElementById('hud-shift')!;
    this.elScore = document.getElementById('hud-score')!;
    this.elStreak = document.getElementById('hud-streak')!;
    this.elAccuracy = document.getElementById('hud-accuracy')!;
    this.elCredVal = document.getElementById('hud-cred-val')!;
    this.elCredFill = document.getElementById('hud-cred-fill')!;
    this.elPeerBtn = document.getElementById('btn-peer') as HTMLButtonElement;
    this.elClogBtn = document.getElementById('btn-clog') as HTMLButtonElement;
    this.elMuteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
    this.elPauseBtn = document.getElementById('btn-pause') as HTMLButtonElement;
    this.elBreakingBanner = document.getElementById('breaking-banner')!;

    this.elMediaPill = document.getElementById('dossier-media')!;
    this.elSourceName = document.getElementById('dossier-source')!;
    this.elCardProgress = document.getElementById('dossier-step')!;
    this.elClaimText = document.getElementById('dossier-claim')!;
    this.elTimerBar = document.getElementById('dossier-timer-fill')!;
    this.elActionHeader = document.getElementById('action-header')!;
    this.elBadgeGrid = document.getElementById('badge-grid')!;
    this.elCorrectionList = document.getElementById('correction-list')!;
    this.elSwitchBtn = document.getElementById('btn-switch-card') as HTMLButtonElement;

    this.buildTitleLegend();
    this.buildBadgeButtons();
    this.bindControls();

    this.boundKeyDown = (e: KeyboardEvent) => this.handleKeyDown(e);
    window.addEventListener('keydown', this.boundKeyDown);

    this.scene.eventsBus.on('hud', (snap: HudSnapshot) => this.render(snap));
    this.scene.eventsBus.on('feedback', (fb: FeedbackBanner) => this.showFeedback(fb));

    // Render initial snapshot
    this.render(this.scene.getHudSnapshot());
  }

  private buildTitleLegend(): void {
    const legend = document.getElementById('title-legend');
    if (!legend) return;
    legend.innerHTML = FALLACY_DEFS.map(
      (f) => `
      <div class="legend-chip" style="--badge-color:${f.color};--badge-glow:${f.glow}">
        <span class="legend-key">${f.key}</span>
        <div>
          <div class="legend-name">${f.name}</div>
          <div class="legend-hint">${f.hint}</div>
        </div>
      </div>`
    ).join('');

    const hintEl = document.getElementById('title-control-hint');
    if (hintEl) {
      hintEl.textContent = this.isCoarse
        ? 'Tap cards on the conveyor, tap a Bias Badge, then pick the crisp 1-sentence correction.'
        : 'Click cards (or Tab) • Keys 1–6 tag fallacies • Keys 1–3 pick corrections • R = Peer Review';
    }
  }

  private buildBadgeButtons(): void {
    this.elBadgeGrid.innerHTML = '';
    for (const def of FALLACY_DEFS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bias-badge-btn';
      btn.dataset.fallacy = def.id;
      btn.style.setProperty('--badge-color', def.color);
      btn.style.setProperty('--badge-glow', def.glow);
      btn.innerHTML = `
        <span class="badge-hotkey">${def.key}</span>
        <span class="badge-copy">
          <span class="badge-name">${def.name}</span>
          <span class="badge-hint">${def.hint}</span>
        </span>
      `;
      btn.addEventListener('click', () => {
        this.scene.tagFallacy(def.id as FallacyId);
      });
      this.elBadgeGrid.appendChild(btn);
    }
  }

  private bindControls(): void {
    const startBtn = document.getElementById('btn-start');
    startBtn?.addEventListener('click', () => this.scene.startNewGame());

    this.elPeerBtn.addEventListener('click', () => this.scene.usePeerReview());
    this.elClogBtn.addEventListener('click', () => this.scene.clearFrontClog());
    this.elMuteBtn.addEventListener('click', () => this.scene.toggleMute());
    this.elPauseBtn.addEventListener('click', () => {
      const snap = this.scene.getHudSnapshot();
      if (snap.screen === 'playing') this.scene.pauseGame();
      else if (snap.screen === 'paused') this.scene.resumeGame();
    });
    this.elSwitchBtn.addEventListener('click', () => this.scene.focusNextCard());
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const snap = this.scene.getHudSnapshot();
    if (e.key === 'm' || e.key === 'M') {
      this.scene.toggleMute();
      return;
    }

    if (snap.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.scene.startNewGame();
      return;
    }

    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
      if (snap.screen === 'playing') this.scene.pauseGame();
      else if (snap.screen === 'paused') this.scene.resumeGame();
      return;
    }

    if (snap.screen !== 'playing') return;

    if (e.key === 'Tab') {
      e.preventDefault();
      this.scene.focusNextCard();
      return;
    }

    if (e.key === 'r' || e.key === 'R') {
      this.scene.usePeerReview();
      return;
    }

    if (e.key === ' ') {
      if (snap.clogsCount > 0) {
        e.preventDefault();
        this.scene.clearFrontClog();
      }
      return;
    }

    const fc = snap.focusedCard;
    if (!fc) return;

    if (fc.stage === 'inspect') {
      const idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && idx < FALLACY_DEFS.length) {
        this.scene.tagFallacy(FALLACY_DEFS[idx].id);
      }
    } else if (fc.stage === 'correct') {
      const lower = e.key.toLowerCase();
      if (lower === '1' || lower === 'a') this.scene.pickCorrection(0);
      else if (lower === '2' || lower === 'b') this.scene.pickCorrection(1);
      else if (lower === '3' || lower === 'c') this.scene.pickCorrection(2);
    }
  }

  private showFeedback(fb: FeedbackBanner): void {
    if (this.feedbackTimeout !== null) {
      window.clearTimeout(this.feedbackTimeout);
    }
    this.feedbackPill.className = `feedback-pill visible tone-${fb.tone}`;
    this.feedbackPill.innerHTML = `<strong>${fb.title}</strong><span>${fb.detail}</span>`;
    this.feedbackTimeout = window.setTimeout(() => {
      this.feedbackPill.classList.remove('visible');
    }, 2800);
  }

  public render(snap: HudSnapshot): void {
    const isTitle = snap.screen === 'title';
    const isPlaying = snap.screen === 'playing';
    const isModal =
      snap.screen === 'paused' || snap.screen === 'shift_clear' || snap.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudTop.classList.toggle('hidden', isTitle);
    this.consoleBottom.classList.toggle('hidden', isTitle);
    this.modalOverlay.classList.toggle('hidden', !isModal);

    // Top HUD stats
    this.elShift.textContent = `SHIFT ${snap.shift} (${snap.clearedInShift}/${snap.shiftTarget})`;
    this.elScore.textContent = `${snap.score.toLocaleString()}`;
    this.elStreak.textContent = `×${snap.streak}`;
    this.elAccuracy.textContent = `${snap.accuracy}%`;

    this.elCredVal.textContent = `${snap.credibility}%`;
    this.elCredFill.style.width = `${snap.credibility}%`;
    this.elCredFill.dataset.level =
      snap.credibility > 55 ? 'high' : snap.credibility > 28 ? 'mid' : 'low';

    // Peer review button
    const peerReady = snap.peerCharges > 0 && snap.peerCooldown <= 0 && !!snap.focusedCard;
    this.elPeerBtn.disabled = !peerReady || !isPlaying;
    const cdText = snap.peerCooldown > 0 ? ` ${Math.ceil(snap.peerCooldown)}s` : '';
    const keyHint = this.isCoarse ? '' : ' [R]';
    this.elPeerBtn.textContent = `PEER REVIEW (${snap.peerCharges})${cdText}${keyHint}`;

    // Rebuttal clog clear button
    this.elClogBtn.classList.toggle('hidden', snap.clogsCount === 0);
    if (snap.clogsCount > 0) {
      this.elClogBtn.textContent = this.isCoarse
        ? `SHRED CLOG (${snap.clogsCount})`
        : `SHRED CLOG (${snap.clogsCount}) [SPACE]`;
    }

    this.elMuteBtn.textContent = snap.muted ? 'MUTED' : 'AUDIO';
    this.elPauseBtn.textContent = snap.screen === 'paused' ? 'RESUME' : 'PAUSE';

    this.elBreakingBanner.classList.toggle('hidden', !snap.breakingActive);

    // Dossier panel
    const fc = snap.focusedCard;
    this.elSwitchBtn.classList.toggle('hidden', snap.activeCardsCount <= 1);

    if (!fc) {
      this.elMediaPill.textContent = 'STANDBY';
      this.elMediaPill.dataset.media = 'none';
      this.elSourceName.textContent = 'INCOMING QUEUE';
      this.elCardProgress.textContent = 'AWAITING CLAIM';
      this.elClaimText.textContent = 'Next public claim arriving on the conveyor belt...';
      this.elTimerBar.style.width = '100%';
      this.elBadgeGrid.classList.remove('hidden');
      this.elCorrectionList.classList.add('hidden');
      this.lastFocusedUid = null;
      this.lastFocusedStage = null;
    } else {
      const mediaLabel =
        fc.template.mediaType === 'podcast'
          ? 'PODCAST'
          : fc.template.mediaType === 'oped'
            ? 'OP-ED'
            : 'DATA CHART';

      this.elMediaPill.textContent = fc.isBreaking ? `BREAKING ${mediaLabel}` : mediaLabel;
      this.elMediaPill.dataset.media = fc.template.mediaType;
      this.elSourceName.textContent = `${fc.template.source} — ${fc.template.headline}`;

      const ratio = Math.max(0, Math.min(100, (fc.timeLeft / fc.maxTime) * 100));
      this.elTimerBar.style.width = `${ratio}%`;
      this.elTimerBar.dataset.level = ratio > 45 ? 'high' : ratio > 22 ? 'mid' : 'low';

      this.elClaimText.textContent = fc.template.claim;

      if (fc.stage === 'inspect') {
        this.elCardProgress.textContent = 'STEP 1 / 2 • TAG FALLACY';
        this.elCardProgress.dataset.step = '1';
        this.elActionHeader.textContent = this.isCoarse
          ? 'TAP THE EXACT FALLACY OR COGNITIVE BIAS:'
          : 'TAG THE EXACT FALLACY OR BIAS (KEYS 1–6):';
        this.elBadgeGrid.classList.remove('hidden');
        this.elCorrectionList.classList.add('hidden');
      } else if (fc.stage === 'correct') {
        const fDef = FALLACY_MAP[fc.template.fallacy];
        this.elCardProgress.textContent = `STEP 2 / 2 • ${fDef.shortName}`;
        this.elCardProgress.dataset.step = '2';
        this.elActionHeader.textContent = this.isCoarse
          ? 'PICK THE 1-SENTENCE CORRECTION (NO AD HOMINEM):'
          : 'ISSUE 1-SENTENCE CORRECTION — NO AD HOMINEM (KEYS 1–3):';
        this.elBadgeGrid.classList.add('hidden');
        this.elCorrectionList.classList.remove('hidden');

        // Only rebuild correction buttons when card or stage changed so hover/click stays rock solid
        if (this.lastFocusedUid !== fc.uid || this.lastFocusedStage !== fc.stage) {
          this.buildCorrectionButtons(fc.shuffledCorrections);
        }
      }

      this.lastFocusedUid = fc.uid;
      this.lastFocusedStage = fc.stage;
    }

    // Modal content (only rebuild when screen changes)
    if (isModal) {
      this.renderModal(snap);
    } else {
      this.modalOverlay.dataset.mode = '';
    }
  }

  private buildCorrectionButtons(options: { id: string; text: string }[]): void {
    this.elCorrectionList.innerHTML = '';
    const labels = ['1', '2', '3'];
    options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'correction-btn';
      btn.innerHTML = `
        <span class="corr-key">${labels[i]}</span>
        <span class="corr-text">${opt.text}</span>
      `;
      btn.addEventListener('click', () => this.scene.pickCorrection(i));
      this.elCorrectionList.appendChild(btn);
    });
  }

  private renderModal(snap: HudSnapshot): void {
    const modeKey = `${snap.screen}_${snap.shift}_${snap.score}`;
    if (this.modalOverlay.dataset.mode === modeKey) return;
    this.modalOverlay.dataset.mode = modeKey;

    if (snap.screen === 'paused') {
      this.modalOverlay.innerHTML = `
        <div class="modal-card">
          <div class="modal-kicker">DESK PAUSED</div>
          <h2 class="modal-title">Shift ${snap.shift} on Hold</h2>
          <p class="modal-sub">Conveyor stopped. Credibility at ${snap.credibility}% • Accuracy ${snap.accuracy}%.</p>
          <div class="modal-actions">
            <button type="button" id="modal-resume" class="cta-btn primary">RESUME SHIFT</button>
            <button type="button" id="modal-restart" class="cta-btn secondary">RESTART</button>
          </div>
        </div>
      `;
      document.getElementById('modal-resume')?.addEventListener('click', () => this.scene.resumeGame());
      document.getElementById('modal-restart')?.addEventListener('click', () => this.scene.startNewGame());
      return;
    }

    if (snap.screen === 'shift_clear') {
      this.modalOverlay.innerHTML = `
        <div class="modal-card">
          <div class="modal-kicker success">SHIFT ${snap.shift} COMPLETE</div>
          <h2 class="modal-title">Public Record Defended</h2>
          <div class="stat-grid">
            <div class="stat-box"><span>SCORE</span><strong>${snap.score.toLocaleString()}</strong></div>
            <div class="stat-box"><span>SHIFT BONUS</span><strong>+${snap.lastShiftBonus}</strong></div>
            <div class="stat-box"><span>ACCURACY</span><strong>${snap.accuracy}%</strong></div>
            <div class="stat-box"><span>BEST STREAK</span><strong>×${snap.bestStreak}</strong></div>
          </div>
          <p class="modal-sub">+15% Credibility restored & +1 Peer Review charge ready for Shift ${snap.shift + 1}.</p>
          <div class="modal-actions">
            <button type="button" id="modal-next" class="cta-btn primary">START SHIFT ${snap.shift + 1}</button>
          </div>
        </div>
      `;
      document.getElementById('modal-next')?.addEventListener('click', () => this.scene.startNextShift());
      return;
    }

    // Game Over
    const missedHtml =
      snap.missedLog.length > 0
        ? `<div class="missed-list">
            <div class="missed-title">RECENT FALLACIES TO REVIEW</div>
            ${snap.missedLog
              .slice(0, 3)
              .map(
                (m) => `
                <div class="missed-row">
                  <span class="missed-tag" style="color:${FALLACY_MAP[m.fallacy].color}">${FALLACY_MAP[m.fallacy].shortName}</span>
                  <span class="missed-desc">${m.headline} — ${m.reason}</span>
                </div>`
              )
              .join('')}
          </div>`
        : '';

    this.modalOverlay.innerHTML = `
      <div class="modal-card">
        <div class="modal-kicker danger">CREDIBILITY DEPLETED</div>
        <h2 class="modal-title">Desk Watchdog Report</h2>
        <div class="stat-grid">
          <div class="stat-box"><span>FINAL SCORE</span><strong>${snap.score.toLocaleString()}</strong></div>
          <div class="stat-box"><span>HIGH SCORE</span><strong>${snap.highScore.toLocaleString()}</strong></div>
          <div class="stat-box"><span>ACCURACY</span><strong>${snap.accuracy}%</strong></div>
          <div class="stat-box"><span>SHIFTS</span><strong>${snap.shift}</strong></div>
        </div>
        ${missedHtml}
        <div class="modal-actions">
          <button type="button" id="modal-replay" class="cta-btn primary">PLAY AGAIN</button>
        </div>
      </div>
    `;
    document.getElementById('modal-replay')?.addEventListener('click', () => this.scene.startNewGame());
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.boundKeyDown);
  }
}
