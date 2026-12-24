import { SCENARIOS } from '../data/scenarios';
import { warRoomAudio } from '../audio';
import { DIAL_KEYS, type GameController } from '../state';
import type { AudienceId, DialKey } from '../types';

const DIAL_LABELS: Record<DialKey, string> = {
  speaker: '1 · Speaker',
  audience: '2 · Audience',
  purpose: '3 · Purpose',
  exigence: '4 · Exigence',
  context: '5 · Context',
};

export class ConsoleOverlay {
  private root: HTMLElement;
  private controller: GameController;
  private showArchive = false;
  private showHelp = false;
  private compactLeftTab: 'dials' | 'briefing' = 'dials';
  private compactRightTab: 'audience' | 'opening' | 'evidence' = 'audience';
  private lastRenderKey = '';

  constructor(root: HTMLElement, controller: GameController) {
    this.root = root;
    this.controller = controller;
    this.controller.on('change', () => this.render());
    window.addEventListener('resize', () => this.forceRender());
    this.bindKeyboard();
    this.render();
  }

  private isCompactHeight(): boolean {
    return window.innerHeight <= 460;
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      const snap = this.controller.getSnapshot();
      if (e.key === 'm' || e.key === 'M') {
        warRoomAudio.toggleMute();
        this.forceRender();
        return;
      }
      if (snap.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.controller.startCampaign();
        return;
      }
      if (snap.screen === 'playing' && snap.phase === 'calibrate') {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < DIAL_KEYS.length) {
          this.controller.cycleDial(DIAL_KEYS[idx], 1);
        }
      }
      if (snap.screen === 'playing' && snap.phase === 'result' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.controller.advanceAfterResult();
      }
    });
  }

  public forceRender(): void {
    this.lastRenderKey = '';
    this.render();
  }

  public render(): void {
    const snap = this.controller.getSnapshot();
    const s = this.controller.getScenario();

    // Update only timer bar smoothly if only disruption timer changed
    const stateKey = JSON.stringify({
      screen: snap.screen,
      phase: snap.phase,
      score: snap.score,
      lives: snap.lives,
      ovations: snap.ovations,
      scenarioId: snap.scenarioId,
      activeAudience: snap.activeAudience,
      dials: this.controller.selectedDials,
      dialsLocked: snap.dialsLocked,
      openId: this.controller.selectedOpeningId,
      evId: this.controller.selectedEvidenceId,
      showArchive: this.showArchive,
      showHelp: this.showHelp,
      compact: this.isCompactHeight(),
      compactLeftTab: this.compactLeftTab,
      compactRightTab: this.compactRightTab,
      muted: warRoomAudio.isMuted(),
      unlocked: this.controller.progress.unlockedBlueprints.length,
    });

    if (stateKey === this.lastRenderKey) {
      // Fast-path: update countdown timer bar without tearing down DOM focus/scroll
      const timerFill = this.root.querySelector<HTMLElement>('.timer-bar-fill');
      const timerTxt = this.root.querySelector<HTMLElement>('.disruption-clock');
      if (timerFill && timerTxt && snap.disruptionActive) {
        const pct = Math.max(0, Math.min(100, (snap.disruptionRemainingSec / s.disruption.timeLimitSec) * 100));
        timerFill.style.width = `${pct}%`;
        timerTxt.textContent = `${Math.ceil(snap.disruptionRemainingSec)}s`;
      }
      return;
    }
    this.lastRenderKey = stateKey;

    if (snap.screen === 'title') {
      this.renderTitle();
      return;
    }

    if (snap.screen === 'gameover' || snap.screen === 'victory') {
      this.renderEndScreen(snap.screen === 'victory');
      return;
    }

    this.renderGameplay();
  }

  private renderTitle(): void {
    const unlockedCount = this.controller.progress.unlockedBlueprints.length;
    const bestScore = this.controller.progress.bestScore;
    this.root.innerHTML = `
      <div class="title-backdrop">
        <div class="title-card">
          <img class="title-crest" src="assets/sprites/blueprint_crest.png" alt="Rhetorical Triangle Crest" />
          <div class="title-kicker">CIVIC-EDITORIAL WAR ROOM · AP LANG &amp; RHETORIC</div>
          <h1 class="title-heading">Rhetorical Triangle Console</h1>
          <p class="title-desc">
            Inspect urgent civic briefings, lock in the five rhetorical-situation dials, and tune your opening &amp; evidence to win a Standing Ovation—even when breaking news shifts the room.
          </p>
          <div class="title-steps">
            <div class="title-step">
              <span class="title-step-num">01 · CALIBRATE</span>
              <span class="title-step-text">Lock Speaker, Audience, Purpose, Exigence &amp; Context</span>
            </div>
            <div class="title-step">
              <span class="title-step-num">02 · SHIFT &amp; DRAFT</span>
              <span class="title-step-text">Test Audience shifts and pair Opening + Evidence</span>
            </div>
            <div class="title-step">
              <span class="title-step-num">03 · RECALIBRATE</span>
              <span class="title-step-text">Counter breaking flashes &amp; rival challengers live</span>
            </div>
          </div>
          <div class="title-actions">
            <button class="btn-primary" id="btn-start-game" type="button">Enter War Room</button>
            <button class="btn-secondary" id="btn-open-archive-title" type="button">Blueprints (${unlockedCount}/2)</button>
            <button class="btn-secondary" id="btn-mute-title" type="button">${warRoomAudio.isMuted() ? 'Audio: Off' : 'Audio: On'}</button>
          </div>
          <div class="title-meta">BEST SCORE: ${bestScore} &nbsp;·&nbsp; OVATIONS EARNED: ${this.controller.progress.totalOvations}</div>
        </div>
      </div>
      ${this.showArchive ? this.renderArchiveModalHtml() : ''}
    `;

    this.root.querySelector('#btn-start-game')?.addEventListener('click', () => {
      this.controller.startCampaign();
    });
    this.root.querySelector('#btn-open-archive-title')?.addEventListener('click', () => {
      void warRoomAudio.unlockAndStart();
      warRoomAudio.playSfx('card_flip');
      this.showArchive = true;
      this.forceRender();
    });
    this.root.querySelector('#btn-mute-title')?.addEventListener('click', () => {
      warRoomAudio.toggleMute();
      this.forceRender();
    });
    this.bindModalCloseHandlers();
  }

  private renderGameplay(): void {
    const snap = this.controller.getSnapshot();
    const s = this.controller.getScenario();
    const queue = this.controller.getCampaignQueue();
    const activeAud = s.audiences.find((a) => a.id === snap.activeAudience) ?? s.audiences[0];
    const isCalibrating = snap.phase === 'calibrate';
    const isDrafting = snap.phase === 'draft' || snap.phase === 'disruption';
    const canDeliver =
      isDrafting && Boolean(this.controller.selectedOpeningId && this.controller.selectedEvidenceId);

    const sealsHtml = Array.from({ length: snap.maxLives }, (_, i) =>
      `<span class="seal-dot ${i >= snap.lives ? 'lost' : ''}" title="Credibility Seal"></span>`
    ).join('');

    const dialsHtml = DIAL_KEYS.map((key) => {
      const opts = s.dials[key];
      const selectedId = this.controller.selectedDials[key];
      const selectedOpt = opts.find((o) => o.id === selectedId) ?? opts[0];
      const isCorrect = selectedId === s.correctDials[key];
      const rowCls = snap.dialsLocked
        ? isCorrect
          ? 'dial-matched-locked'
          : 'dial-missed-locked'
        : '';

      const statusBadge = snap.dialsLocked
        ? `<span class="dial-status-pill ${isCorrect ? 'ok' : 'miss'}">${isCorrect ? 'ALIGNED' : 'OFF'}</span>`
        : `<div class="dial-controls">
             <button class="dial-btn" data-dial="${key}" data-dir="-1" type="button" aria-label="Previous ${key}">‹</button>
             <button class="dial-btn" data-dial="${key}" data-dir="1" type="button" aria-label="Next ${key}">›</button>
           </div>`;

      return `
        <div class="dial-row ${rowCls}">
          <div class="dial-meta">
            <span class="dial-name">${DIAL_LABELS[key]}</span>
            <span class="dial-value">${selectedOpt.label}</span>
          </div>
          ${statusBadge}
        </div>
      `;
    }).join('');

    const audTabsHtml = s.audiences
      .map((a) => {
        const isActive = a.id === snap.activeAudience;
        const isForced = snap.disruptionActive && s.disruption.forcedAudience === a.id;
        return `
          <button
            class="aud-tab ${isActive ? 'active' : ''} ${isForced ? 'forced-target' : ''}"
            data-aud="${a.id}"
            type="button"
            ${isCalibrating ? 'disabled' : ''}
          >${a.shortName}</button>
        `;
      })
      .join('');

    const openingsHtml = s.openings
      .map((o) => {
        const sel = this.controller.selectedOpeningId === o.id;
        return `
          <button class="choice-card ${sel ? 'selected' : ''}" data-open="${o.id}" type="button" ${isCalibrating ? 'disabled' : ''}>
            <div class="choice-top">
              <span class="choice-title">${o.title}</span>
              <span class="choice-appeal">${o.appeal}</span>
            </div>
            <p class="choice-excerpt">${o.excerpt}</p>
          </button>
        `;
      })
      .join('');

    const evidencesHtml = s.evidences
      .map((ev) => {
        const sel = this.controller.selectedEvidenceId === ev.id;
        return `
          <button class="choice-card ${sel ? 'selected' : ''}" data-ev="${ev.id}" type="button" ${isCalibrating ? 'disabled' : ''}>
            <div class="choice-top">
              <span class="choice-title">${ev.title}</span>
              <span class="choice-appeal">${ev.appeal}</span>
            </div>
            <p class="choice-excerpt">${ev.excerpt}</p>
          </button>
        `;
      })
      .join('');

    const fulcrumBalanced = Math.abs(snap.fulcrumTilt) < 0.08;
    const resonancePct = Math.round(snap.resonance * 100);
    const phaseHint = isCalibrating
      ? 'STEP 1: Read the briefing and calibrate all 5 dials, then Lock Dials.'
      : snap.disruptionActive
        ? `ALERT: Audience shifted to ${activeAud.name}! Swap Opening & Evidence to match.`
        : 'STEP 2: Test Audience shifts, pick matching Opening & Evidence, then Deliver.';

    const disruptionHtml = snap.disruptionActive
      ? `
        <div class="disruption-banner ${s.disruption.kind === 'news_flash' ? 'kind-news' : ''}">
          <div class="disruption-top">
            <img class="disruption-badge-img" src="${s.disruption.kind === 'rival_challenger' ? 'assets/sprites/rival_badge.png' : 'assets/sprites/civic_seal.png'}" alt="Alert" />
            <div style="flex:1">
              <div class="disruption-headline">${s.disruption.headline} · <span class="disruption-clock">${Math.ceil(snap.disruptionRemainingSec)}s</span></div>
              <div style="font-family:'Space Mono',monospace;font-size:10px;color:#f2cf88;">${s.disruption.source}</div>
            </div>
          </div>
          <p class="disruption-detail">${s.disruption.detail}</p>
          <div class="timer-bar-wrap">
            <div class="timer-bar-fill" style="width:${Math.max(0, Math.min(100, (snap.disruptionRemainingSec / s.disruption.timeLimitSec) * 100))}%"></div>
          </div>
        </div>
      `
      : '<div></div>';

    const compact = this.isCompactHeight();
    const leftTabsHtml = compact
      ? `<div class="compact-tab-bar">
           <button class="compact-tab ${this.compactLeftTab === 'dials' ? 'active' : ''}" data-left-tab="dials" type="button">5 Dials</button>
           <button class="compact-tab ${this.compactLeftTab === 'briefing' ? 'active' : ''}" data-left-tab="briefing" type="button">Briefing</button>
         </div>`
      : '';
    const rightTabsHtml = compact
      ? `<div class="compact-tab-bar">
           <button class="compact-tab ${this.compactRightTab === 'audience' ? 'active' : ''}" data-right-tab="audience" type="button">Audience</button>
           <button class="compact-tab ${this.compactRightTab === 'opening' ? 'active' : ''}" data-right-tab="opening" type="button">Opening</button>
           <button class="compact-tab ${this.compactRightTab === 'evidence' ? 'active' : ''}" data-right-tab="evidence" type="button">Evidence</button>
         </div>`
      : '';

    const showBriefing = !compact || this.compactLeftTab === 'briefing';
    const showDials = !compact || this.compactLeftTab === 'dials';
    const showAudience = !compact || this.compactRightTab === 'audience';
    const showOpening = !compact || this.compactRightTab === 'opening';
    const showEvidence = !compact || this.compactRightTab === 'evidence';

    this.root.innerHTML = `
      <div class="hud-shell">
        <header class="topbar">
          <div class="topbar-left">
            <span class="tier-pill ${s.tier === 3 ? 'tier-3' : ''}">${s.tier === 3 ? 'BLUEPRINT T3' : `BRIEFING ${snap.scenarioIndex + 1}/${queue.length}`}</span>
            <span class="scenario-heading">${s.title}</span>
          </div>
          <div class="topbar-stats">
            <div class="stat-chip"><span class="stat-label">CREDIBILITY</span><span class="seal-dots">${sealsHtml}</span></div>
            <div class="stat-chip"><span class="stat-label">SCORE</span><span>${snap.score}</span></div>
            <div class="stat-chip"><span class="stat-label">OVATIONS</span><span>${snap.ovations}</span></div>
          </div>
          <div class="topbar-actions">
            <button class="btn-secondary" id="btn-archive" type="button" title="Blueprint Archive">Archive</button>
            <button class="btn-secondary" id="btn-help" type="button" title="Strategy Guide">?</button>
            <button class="btn-secondary" id="btn-mute" type="button" title="Toggle Audio">${warRoomAudio.isMuted() ? 'Muted' : 'Audio'}</button>
          </div>
        </header>

        <div class="workspace-grid">
          <section class="panel-col">
            ${leftTabsHtml}
            ${
              showBriefing
                ? `<div class="card-box">
                    <div class="card-header">
                      <span class="section-kicker">Briefing Excerpt</span>
                      <span class="dateline-badge">${s.dateline}</span>
                    </div>
                    <p class="briefing-excerpt">${s.briefingExcerpt}</p>
                  </div>`
                : ''
            }
            ${
              showDials
                ? `<div class="card-box">
                    <div class="card-header">
                      <span class="section-kicker">5 Rhetorical Dials</span>
                      <span class="dateline-badge">${snap.dialsLocked ? `LOCKED · ${snap.dialAccuracy}%` : 'CALIBRATING'}</span>
                    </div>
                    <div class="dial-list">${dialsHtml}</div>
                    ${
                      isCalibrating
                        ? `<button class="btn-primary full-width-cta" id="btn-lock-dials" type="button">Lock 5 Dials</button>`
                        : ''
                    }
                  </div>`
                : ''
            }
          </section>

          <section class="center-stage">
            ${disruptionHtml}
            <div class="telemetry-strip">
              <div class="telemetry-row">
                <span>RESONANCE: <strong style="color:${resonancePct >= 85 ? 'var(--cyan)' : 'var(--brass-bright)'}">${resonancePct}%</strong></span>
                <span>FULCRUM: <strong style="color:${fulcrumBalanced ? 'var(--cyan)' : 'var(--amber)'}">${fulcrumBalanced ? 'BALANCED' : 'TILTED'}</strong></span>
                <span>HALL: <strong style="color:var(--cream)">${activeAud.shortName.toUpperCase()}</strong></span>
              </div>
              <div class="telemetry-hint">${phaseHint}</div>
            </div>
          </section>

          <section class="panel-col">
            ${rightTabsHtml}
            ${
              showAudience
                ? `<div class="card-box ${isCalibrating ? 'locked-dim' : ''}">
                    <div class="card-header">
                      <span class="section-kicker">Audience Shift Lab</span>
                      <span class="dateline-badge">${activeAud.mood}</span>
                    </div>
                    <div class="audience-tabs">${audTabsHtml}</div>
                    <div class="aud-values-box">
                      <strong>CORE VALUES:</strong> ${activeAud.coreValues}<br />
                      <strong>TONE CUE:</strong> ${activeAud.toneCue}
                    </div>
                  </div>`
                : ''
            }
            ${
              showOpening
                ? `<div class="card-box ${isCalibrating ? 'locked-dim' : ''}">
                    <div class="card-header">
                      <span class="section-kicker">1 · Opening Hook</span>
                      <span class="dateline-badge">${this.controller.selectedOpeningId ? 'SELECTED' : 'CHOOSE 1'}</span>
                    </div>
                    <div class="choice-group">${openingsHtml}</div>
                  </div>`
                : ''
            }
            ${
              showEvidence
                ? `<div class="card-box ${isCalibrating ? 'locked-dim' : ''}">
                    <div class="card-header">
                      <span class="section-kicker">2 · Core Evidence</span>
                      <span class="dateline-badge">${this.controller.selectedEvidenceId ? 'SELECTED' : 'CHOOSE 1'}</span>
                    </div>
                    <div class="choice-group">${evidencesHtml}</div>
                    <button
                      class="btn-primary full-width-cta ${snap.disruptionActive ? 'btn-alert' : ''}"
                      id="btn-deliver"
                      type="button"
                      ${canDeliver ? '' : 'disabled'}
                    >${snap.disruptionActive ? 'Deliver Recalibrated Address' : 'Deliver Address'}</button>
                  </div>`
                : ''
            }
          </section>
        </div>
      </div>

      ${snap.phase === 'result' ? this.renderResultModalHtml() : ''}
      ${this.showArchive ? this.renderArchiveModalHtml() : ''}
      ${this.showHelp ? this.renderHelpModalHtml() : ''}
    `;

    // Compact tab handlers
    this.root.querySelectorAll<HTMLButtonElement>('[data-left-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.compactLeftTab = btn.dataset.leftTab as 'dials' | 'briefing';
        warRoomAudio.playSfx('card_flip');
        this.forceRender();
      });
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-right-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.compactRightTab = btn.dataset.rightTab as 'audience' | 'opening' | 'evidence';
        warRoomAudio.playSfx('card_flip');
        this.forceRender();
      });
    });

    // Bind interactive controls
    this.root.querySelectorAll<HTMLButtonElement>('.dial-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dial = btn.dataset.dial as DialKey;
        const dir = Number(btn.dataset.dir) === -1 ? -1 : 1;
        this.controller.cycleDial(dial, dir);
      });
    });

    this.root.querySelector('#btn-lock-dials')?.addEventListener('click', () => {
      this.controller.lockDials();
    });

    this.root.querySelectorAll<HTMLButtonElement>('.aud-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const aud = btn.dataset.aud as AudienceId;
        this.controller.shiftAudience(aud);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.controller.selectOpening(btn.dataset.open!);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-ev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.controller.selectEvidence(btn.dataset.ev!);
      });
    });

    this.root.querySelector('#btn-deliver')?.addEventListener('click', () => {
      this.controller.deliverAddress();
    });

    this.root.querySelector('#btn-archive')?.addEventListener('click', () => {
      warRoomAudio.playSfx('card_flip');
      this.showArchive = true;
      this.forceRender();
    });

    this.root.querySelector('#btn-help')?.addEventListener('click', () => {
      warRoomAudio.playSfx('card_flip');
      this.showHelp = true;
      this.forceRender();
    });

    this.root.querySelector('#btn-mute')?.addEventListener('click', () => {
      warRoomAudio.toggleMute();
      this.forceRender();
    });

    this.root.querySelector('#btn-next-briefing')?.addEventListener('click', () => {
      this.controller.advanceAfterResult();
    });

    this.root.querySelector('#btn-retry-briefing')?.addEventListener('click', () => {
      this.controller.retryCurrentBriefing();
    });

    this.bindModalCloseHandlers();
  }

  private renderResultModalHtml(): string {
    const res = this.controller.lastResult;
    if (!res) return '';
    const snap = this.controller.getSnapshot();
    const emblem =
      res.tier === 'ovation'
        ? 'assets/sprites/civic_seal.png'
        : res.tier === 'heckle'
          ? 'assets/sprites/rival_badge.png'
          : 'assets/sprites/blueprint_crest.png';

    const unlockHtml = res.unlockedBlueprintTitle
      ? `<div class="unlock-banner">★ HIGH-TIER BLUEPRINT UNLOCKED: ${res.unlockedBlueprintTitle}</div>`
      : '';

    const canRetry = res.tier === 'heckle' && snap.lives > 0;
    const nextLabel = snap.lives <= 0 ? 'View Recall Report' : 'Next Briefing';

    return `
      <div class="modal-backdrop">
        <div class="modal-card tier-${res.tier}">
          <div class="modal-header-row">
            <img class="modal-emblem" src="${emblem}" alt="${res.headline}" />
            <div>
              <div class="section-kicker">${res.tier === 'ovation' ? 'AUDITORIUM REACTION' : res.tier === 'heckle' ? 'CRITICAL MISALIGNMENT' : 'EDITORIAL REPORT'}</div>
              <h2 class="modal-title">${res.headline}</h2>
            </div>
          </div>

          <div class="modal-scores">
            <div class="score-tile">
              <span class="score-tile-val">${res.alignmentPct}%</span>
              <span class="score-tile-lbl">ALIGNMENT</span>
            </div>
            <div class="score-tile">
              <span class="score-tile-val">${res.dialScorePct}%</span>
              <span class="score-tile-lbl">5 DIALS</span>
            </div>
            <div class="score-tile">
              <span class="score-tile-val">+${res.pointsEarned}</span>
              <span class="score-tile-lbl">POINTS</span>
            </div>
          </div>

          <div class="modal-quote">${res.quote}</div>
          <p style="font-size:14px;line-height:1.42;color:var(--muted);margin:0;">${res.explanation}</p>
          ${unlockHtml}

          <div class="modal-actions">
            ${canRetry ? `<button class="btn-secondary" id="btn-retry-briefing" type="button">Retry Briefing</button>` : ''}
            <button class="btn-primary" id="btn-next-briefing" type="button">${nextLabel}</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderArchiveModalHtml(): string {
    const unlocked = this.controller.progress.unlockedBlueprints;
    const itemsHtml = SCENARIOS.map((sc) => {
      const isUnlocked = sc.tier < 3 || unlocked.includes(sc.id);
      const isDone = this.controller.progress.completedScenarios.includes(sc.id);
      const badge =
        sc.tier === 3
          ? isUnlocked
            ? 'TIER 3 · UNLOCKED'
            : `LOCKED (${sc.blueprintUnlockOvations} OVATION${sc.blueprintUnlockOvations === 1 ? '' : 'S'})`
          : isDone
            ? 'COMPLETED'
            : `TIER ${sc.tier}`;
      return `
        <div class="bp-item ${isUnlocked ? '' : 'locked'}">
          <div>
            <div style="font-weight:700;font-size:14px;color:var(--cream);">${sc.title}</div>
            <div style="font-size:12px;color:var(--muted);">${sc.subtitle}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-family:'Space Mono',monospace;font-size:10px;color:${isUnlocked ? 'var(--cyan)' : 'var(--muted)'};">${badge}</span>
            ${
              isUnlocked
                ? `<button class="btn-secondary btn-play-scenario" data-play-sc="${sc.id}" type="button">Load</button>`
                : ''
            }
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header-row">
            <img class="modal-emblem" src="assets/sprites/blueprint_crest.png" alt="Blueprints" />
            <div>
              <div class="section-kicker">SPEECHWRITING ARCHIVE</div>
              <h2 class="modal-title">Historical Speech Blueprints</h2>
            </div>
          </div>
          <p style="font-size:13.5px;color:var(--muted);margin:0 0 8px;">
            Earn Standing Ovations (85%+ alignment) to unlock high-tier Tier 3 civic blueprints.
          </p>
          <div class="bp-list">${itemsHtml}</div>
          <div class="modal-actions">
            <button class="btn-primary" id="btn-close-modal" type="button">Close</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderHelpModalHtml(): string {
    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="section-kicker">STRATEGIST MANUAL</div>
          <h2 class="modal-title" style="margin-bottom:10px;">How the Rhetorical Console Works</h2>
          <p style="font-size:14px;line-height:1.45;color:var(--cream);">
            <strong>1. Calibrate the 5 Dials:</strong> Read the Briefing Excerpt carefully to identify the exact <em>Speaker</em>, <em>Audience</em>, <em>Purpose</em>, <em>Exigence</em> (urgent trigger), and <em>Context</em>. Click <strong>Lock 5 Dials</strong> when balanced.
          </p>
          <p style="font-size:14px;line-height:1.45;color:var(--cream);">
            <strong>2. Audience Shift Lab:</strong> Switch between audiences (e.g., <em>Skeptical Lawmakers</em> vs. <em>Supportive Students</em> vs. <em>Undecided Town Hall</em>) to inspect their Core Values and watch the luminous Balance Fulcrum tilt or level as you select Opening Hooks &amp; Evidence.
          </p>
          <p style="font-size:14px;line-height:1.45;color:var(--cream);">
            <strong>3. Survive Breaking Disruptions:</strong> Mid-session News Flashes and Rival Veteran Challengers will shift the room right before delivery—recalibrate your Opening &amp; Evidence to the new audience before time runs out!
          </p>
          <div class="modal-actions">
            <button class="btn-primary" id="btn-close-modal" type="button">Back to Desk</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderEndScreen(isVictory: boolean): void {
    const snap = this.controller.getSnapshot();
    const emblem = isVictory ? 'assets/sprites/civic_seal.png' : 'assets/sprites/rival_badge.png';
    this.root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card ${isVictory ? 'tier-ovation' : 'tier-heckle'}">
          <div class="modal-header-row">
            <img class="modal-emblem" src="${emblem}" alt="End Emblem" />
            <div>
              <div class="section-kicker">${isVictory ? 'CAMPAIGN COMPLETE' : 'EDITORIAL RECALL'}</div>
              <h2 class="modal-title">${isVictory ? 'Standing Ovation Campaign!' : 'Credibility Depleted'}</h2>
            </div>
          </div>
          <p style="font-size:14.5px;line-height:1.45;color:var(--muted);">
            ${
              isVictory
                ? `You commanded the war room with precision and earned the rank of ${snap.player.rank}.`
                : 'Repeated audience misalignments triggered scathing critiques and depleted your Credibility Seals. Recalibrate and return to the podium!'
            }
          </p>
          <div class="modal-scores">
            <div class="score-tile">
              <span class="score-tile-val">${snap.score}</span>
              <span class="score-tile-lbl">FINAL SCORE</span>
            </div>
            <div class="score-tile">
              <span class="score-tile-val">${snap.ovations}</span>
              <span class="score-tile-lbl">OVATIONS</span>
            </div>
            <div class="score-tile">
              <span class="score-tile-val">${this.controller.progress.unlockedBlueprints.length}/2</span>
              <span class="score-tile-lbl">BLUEPRINTS</span>
            </div>
          </div>
          <div class="modal-actions">
            <button class="btn-secondary" id="btn-end-title" type="button">Title Desk</button>
            <button class="btn-primary" id="btn-end-retry" type="button">${isVictory ? 'Play Again' : 'Retry Campaign'}</button>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-end-retry')?.addEventListener('click', () => {
      this.controller.startCampaign();
    });
    this.root.querySelector('#btn-end-title')?.addEventListener('click', () => {
      this.controller.screen = 'title';
      this.forceRender();
    });
  }

  private bindModalCloseHandlers(): void {
    this.root.querySelector('#btn-close-modal')?.addEventListener('click', () => {
      this.showArchive = false;
      this.showHelp = false;
      this.forceRender();
    });
    this.root.querySelectorAll<HTMLButtonElement>('.btn-play-scenario').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.playSc;
        this.showArchive = false;
        this.controller.startCampaign(id);
      });
    });
  }
}
