import { DIAL_CATEGORIES, GREEN_ZONE_MIN, ROOMS, UPGRADES } from '../data/gameData';
import type { StudioAudio } from '../audio/sfx';
import type { GameSim } from '../sim/gameSim';
import type { DialKey, GameSnapshot, RoomResult } from '../types';

export class ConsoleUI {
  private sim: GameSim;
  private audio: StudioAudio;

  // Containers
  private hudTop = document.getElementById('hud-top')!;
  private consoleDeck = document.getElementById('console-deck')!;
  private titleModal = document.getElementById('title-modal')!;
  private upgradeModal = document.getElementById('upgrade-modal')!;
  private summaryModal = document.getElementById('summary-modal')!;
  private hecklerModal = document.getElementById('heckler-modal')!;
  private segmentBanner = document.getElementById('segment-banner')!;

  // HUD fields
  private hudRoomPill = document.getElementById('hud-room-pill')!;
  private hudRoomName = document.getElementById('hud-room-name')!;
  private hudRoomSegment = document.getElementById('hud-room-segment')!;
  private hudTimer = document.getElementById('hud-timer')!;
  private hudStreak = document.getElementById('hud-streak')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudPp = document.getElementById('hud-pp')!;
  private btnMute = document.getElementById('btn-mute')!;

  // Gauges
  private cardEng = document.getElementById('card-engagement')!;
  private cardComp = document.getElementById('card-comprehension')!;
  private valEng = document.getElementById('val-engagement')!;
  private valComp = document.getElementById('val-comprehension')!;
  private deltaEng = document.getElementById('delta-engagement')!;
  private deltaComp = document.getElementById('delta-comprehension')!;
  private fillEng = document.getElementById('fill-engagement')!;
  private fillComp = document.getElementById('fill-comprehension')!;
  private statusPill = document.getElementById('card-status-pill')!;
  private statusBadge = document.getElementById('status-badge')!;
  private statusSub = document.getElementById('status-sub')!;

  // Heckler elements
  private hecklerTimerText = document.getElementById('heckler-timer-text')!;
  private hecklerTimerFill = document.getElementById('heckler-timer-fill')!;
  private hecklerQuestion = document.getElementById('heckler-question')!;
  private hecklerChoices = document.getElementById('heckler-choices')!;
  private renderedHecklerId: string | null = null;

  // Modals
  private titleHighscore = document.getElementById('title-highscore')!;
  private btnStart = document.getElementById('btn-start-keynote')!;
  private btnNextRoom = document.getElementById('btn-next-room')!;
  private btnPlayAgain = document.getElementById('btn-play-again')!;

  private dialButtons = new Map<string, HTMLButtonElement>();
  private dialSignals = new Map<DialKey, HTMLElement>();
  private lastScreen = '';

  constructor(sim: GameSim, audio: StudioAudio) {
    this.sim = sim;
    this.audio = audio;

    this.buildConsoleDeck();
    this.bindEvents();
    this.updateMuteButton();
    this.render(this.sim.getSnapshot());
  }

  private buildConsoleDeck(): void {
    this.consoleDeck.innerHTML = '';
    for (const cat of DIAL_CATEGORIES) {
      const mod = document.createElement('div');
      mod.className = 'dial-module';

      const header = document.createElement('div');
      header.className = 'dial-header';

      const title = document.createElement('span');
      title.className = 'dial-title';
      title.textContent = cat.title;

      const sig = document.createElement('span');
      sig.className = 'dial-signal';
      sig.textContent = 'TUNING';
      this.dialSignals.set(cat.key, sig);

      header.append(title, sig);
      mod.appendChild(header);

      const opts = document.createElement('div');
      opts.className = 'dial-options';

      for (const opt of cat.options) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dial-btn';
        btn.dataset.dial = cat.key;
        btn.dataset.value = opt.id;
        btn.innerHTML = `<span>${opt.label}</span><span class="dial-led"></span>`;
        btn.addEventListener('click', () => {
          this.audio.unlockAndStartBgm();
          this.sim.setDial(cat.key, opt.id);
        });
        this.dialButtons.set(`${cat.key}:${opt.id}`, btn);
        opts.appendChild(btn);
      }

      mod.appendChild(opts);
      this.consoleDeck.appendChild(mod);
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playDialClick();
      this.sim.startTour();
    });

    this.btnNextRoom.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playDialClick();
      this.sim.advanceFromUpgrade();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playDialClick();
      this.sim.startTour();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    window.addEventListener('keydown', (ev) => {
      if (ev.repeat) return;
      const key = ev.key.toLowerCase();
      if (key === 'm') {
        this.audio.toggleMute();
        this.updateMuteButton();
        return;
      }
      if (this.sim.screen === 'title' && (key === 'enter' || key === ' ')) {
        ev.preventDefault();
        this.audio.unlockAndStartBgm();
        this.sim.startTour();
        return;
      }
      if (this.sim.screen === 'playing' && this.sim.activeHeckler) {
        if (key === '1' || key === '2' || key === '3') {
          this.sim.resolveHeckler(Number(key) - 1);
        }
      }
    });

    this.sim.on('snapshot', (snap) => this.render(snap));
    this.sim.on('dialChanged', () => this.audio.playDialClick());
    this.sim.on('greenZoneEntered', () => this.audio.playGreenLock());
    this.sim.on('drowsyAlert', () => this.audio.playDrowsyWarning());
    this.sim.on('hecklerTriggered', () => this.audio.playHecklerAlert());
    this.sim.on('hecklerResolved', (quality) => {
      if (quality === 'best') this.audio.playApplause();
      else if (quality === 'ok') this.audio.playDialClick();
      else this.audio.playMiss();
    });
    this.sim.on('upgradePurchased', () => this.audio.playUpgradeBuy());
    this.sim.on('roundComplete', () => this.audio.playApplause());
  }

  private updateMuteButton(): void {
    const muted = this.audio.isMuted();
    this.btnMute.innerHTML = muted
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    this.btnMute.title = muted ? 'Unmute Audio (M)' : 'Mute Audio (M)';
  }

  render(snap: GameSnapshot): void {
    // Toggle major screens
    const isTitle = snap.screen === 'title';
    const isPlaying = snap.screen === 'playing';
    const isUpgrade = snap.screen === 'upgrade';
    const isGameOver = snap.screen === 'gameover';

    this.titleModal.classList.toggle('hidden', !isTitle);
    this.hudTop.classList.toggle('hidden', !isPlaying);
    this.consoleDeck.classList.toggle('hidden', !isPlaying);
    this.upgradeModal.classList.toggle('hidden', !isUpgrade);
    this.summaryModal.classList.toggle('hidden', !isGameOver);

    if (isTitle) {
      this.titleHighscore.textContent =
        snap.highScore > 0 ? `BEST TOUR SCORE: ${snap.highScore.toLocaleString()}` : '';
    }

    if (isUpgrade && this.lastScreen !== 'upgrade') {
      this.renderUpgradeScreen(snap);
    } else if (isUpgrade) {
      this.refreshUpgradeButtons(snap);
    }

    if (isGameOver && this.lastScreen !== 'gameover') {
      this.renderSummaryScreen(snap);
    }

    this.lastScreen = snap.screen;

    if (!isPlaying) {
      this.hecklerModal.classList.add('hidden');
      this.segmentBanner.classList.add('hidden');
      this.renderedHecklerId = null;
      return;
    }

    // Update top HUD telemetry
    this.hudRoomPill.textContent = `ROOM ${snap.roomIndex + 1}/${ROOMS.length}`;
    this.hudRoomName.textContent = snap.roomName;
    this.hudRoomSegment.textContent = `Segment ${snap.segmentIndex + 1}/4 · ${snap.segmentName}`;

    const secs = Math.ceil(snap.timeRemaining);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    this.hudTimer.textContent = `${mm}:${ss}`;
    this.hudTimer.className = `metric-val ${secs <= 8 ? 'rose' : 'cyan'}`;

    this.hudStreak.textContent = `${snap.streakMultiplier.toFixed(1)}×`;
    this.hudStreak.className = `metric-val ${snap.inGreenZone ? 'green' : ''}`;
    this.hudScore.textContent = snap.score.toLocaleString();
    this.hudPp.textContent = `${snap.presentationPoints} PP`;

    // Update Gauges
    this.updateGauge(
      snap.engagement,
      snap.engDelta,
      this.cardEng,
      this.valEng,
      this.deltaEng,
      this.fillEng,
      false
    );
    this.updateGauge(
      snap.comprehension,
      snap.compDelta,
      this.cardComp,
      this.valComp,
      this.deltaComp,
      this.fillComp,
      snap.isDrowsy
    );

    // Status pill
    this.statusPill.classList.remove('green-lock', 'drowsy-alert');
    if (snap.inGreenZone) {
      this.statusPill.classList.add('green-lock');
      this.statusBadge.textContent = 'GREEN LOCK';
      this.statusSub.textContent = `Streak ${snap.streakMultiplier.toFixed(1)}× active`;
    } else if (snap.isDrowsy) {
      this.statusPill.classList.add('drowsy-alert');
      this.statusBadge.textContent = `${snap.sleepySeats} SLEEPING`;
      this.statusSub.textContent = 'Raise Comprehension!';
    } else {
      this.statusBadge.textContent = 'CALIBRATING';
      this.statusSub.textContent = `Target both ≥ ${GREEN_ZONE_MIN}%`;
    }

    // Segment / feedback banner
    if (snap.bannerText && !snap.activeHeckler) {
      this.segmentBanner.textContent = snap.bannerText;
      this.segmentBanner.classList.remove('hidden');
    } else {
      this.segmentBanner.classList.add('hidden');
    }

    // Heckler popup
    if (snap.activeHeckler) {
      this.hecklerModal.classList.remove('hidden');
      this.hecklerTimerText.textContent = `${snap.activeHeckler.timeRemaining.toFixed(1)}s`;
      const pct = Math.max(0, (snap.activeHeckler.timeRemaining / snap.activeHeckler.maxTime) * 100);
      this.hecklerTimerFill.style.width = `${pct}%`;

      if (this.renderedHecklerId !== snap.activeHeckler.def.id) {
        this.renderedHecklerId = snap.activeHeckler.def.id;
        this.hecklerQuestion.textContent = `${snap.activeHeckler.def.speaker}: ${snap.activeHeckler.def.question}`;
        this.hecklerChoices.innerHTML = '';
        snap.activeHeckler.def.choices.forEach((choice, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'heckler-choice-btn';
          btn.innerHTML = `<span class="choice-key">${idx + 1}</span><span>${choice.text}</span>`;
          btn.addEventListener('click', () => {
            this.audio.unlockAndStartBgm();
            this.sim.resolveHeckler(idx);
          });
          this.hecklerChoices.appendChild(btn);
        });
      }
    } else {
      this.hecklerModal.classList.add('hidden');
      this.renderedHecklerId = null;
    }

    // Sync active dial buttons and live signal badges
    for (const cat of DIAL_CATEGORIES) {
      const currentVal = snap.dials[cat.key];
      const fb = snap.dialFeedback[cat.key];
      const sigEl = this.dialSignals.get(cat.key);
      if (sigEl) {
        sigEl.className = `dial-signal ${fb}`;
        sigEl.textContent = fb === 'good' ? 'MATCH' : fb === 'warn' ? 'OK' : 'CLASH';
      }
      for (const opt of cat.options) {
        const btn = this.dialButtons.get(`${cat.key}:${opt.id}`);
        if (btn) {
          btn.classList.toggle('active', currentVal === opt.id);
        }
      }
    }
  }

  private updateGauge(
    val: number,
    delta: number,
    card: HTMLElement,
    valEl: HTMLElement,
    deltaEl: HTMLElement,
    fillEl: HTMLElement,
    isDanger: boolean
  ): void {
    const rounded = Math.round(val);
    valEl.textContent = `${rounded}%`;
    fillEl.style.width = `${rounded}%`;

    const inGreen = val >= GREEN_ZONE_MIN;
    card.classList.toggle('in-green', inGreen);
    card.classList.toggle('in-danger', isDanger);

    fillEl.className = 'gauge-fill';
    if (inGreen) fillEl.classList.add('green');
    else if (isDanger || val < 40) fillEl.classList.add('rose');
    else if (val < 55) fillEl.classList.add('amber');

    if (delta > 1.2) {
      deltaEl.textContent = '▲';
      deltaEl.style.color = '#34d399';
    } else if (delta < -1.2) {
      deltaEl.textContent = '▼';
      deltaEl.style.color = '#fb7185';
    } else {
      deltaEl.textContent = '•';
      deltaEl.style.color = '#94a3b8';
    }
  }

  private renderUpgradeScreen(snap: GameSnapshot): void {
    const lastRes: RoomResult | undefined = snap.roomResults[snap.roomResults.length - 1];
    const nextRoom = ROOMS[snap.roomIndex + 1];

    document.getElementById('upgrade-eyebrow')!.textContent = `ROOM ${snap.roomIndex + 1}/3 COMPLETE · GREENROOM PREP`;
    document.getElementById('upgrade-heading')!.textContent = lastRes
      ? `${lastRes.roomName.toUpperCase()} — GRADE ${lastRes.grade}`
      : 'ROOM COMPLETE';

    const statsBar = document.getElementById('upgrade-stats-bar')!;
    statsBar.innerHTML = lastRes
      ? `
        <div class="stat-tile"><div class="stat-tile-label">Room Score</div><div class="stat-tile-val" style="color:#38bdf8">${lastRes.score.toLocaleString()}</div></div>
        <div class="stat-tile"><div class="stat-tile-label">Green Zone</div><div class="stat-tile-val" style="color:#34d399">${Math.round(lastRes.greenRatio * 100)}%</div></div>
        <div class="stat-tile"><div class="stat-tile-label">Sleepy Penalty</div><div class="stat-tile-val" style="color:#fb7185">-${lastRes.sleepyPenalty}</div></div>
        <div class="stat-tile"><div class="stat-tile-label">Earned</div><div class="stat-tile-val" style="color:#fbbf24">+${lastRes.ppEarned} PP</div></div>
      `
      : '';

    const grid = document.getElementById('upgrade-grid')!;
    grid.innerHTML = '';
    for (const upg of UPGRADES) {
      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.dataset.upgradeId = upg.id;
      card.innerHTML = `
        <div>
          <div class="upgrade-name">${upg.name}</div>
          <div class="upgrade-desc">${upg.description}</div>
        </div>
        <button class="upgrade-buy-btn" type="button" data-buy="${upg.id}">${upg.cost} PP</button>
      `;
      const buyBtn = card.querySelector('button')!;
      buyBtn.addEventListener('click', () => {
        this.sim.buyUpgrade(upg.id);
      });
      grid.appendChild(card);
    }

    this.refreshUpgradeButtons(snap);

    const brief = document.getElementById('next-room-brief')!;
    if (nextRoom) {
      brief.innerHTML = `<strong>NEXT UP — ${nextRoom.name}:</strong> ${nextRoom.briefing}`;
      this.btnNextRoom.textContent = `Take Stage: ${nextRoom.shortName} →`;
    }
  }

  private refreshUpgradeButtons(snap: GameSnapshot): void {
    document.getElementById('upgrade-pp-balance')!.textContent = `${snap.presentationPoints} PP Available`;
    for (const upg of UPGRADES) {
      const card = document.querySelector(`.upgrade-card[data-upgrade-id="${upg.id}"]`);
      const btn = document.querySelector(`button[data-buy="${upg.id}"]`) as HTMLButtonElement | null;
      if (!card || !btn) continue;
      const owned = snap.upgrades[upg.id];
      card.classList.toggle('owned', owned);
      if (owned) {
        btn.textContent = 'INSTALLED ✓';
        btn.disabled = true;
      } else {
        btn.textContent = `UNLOCK · ${upg.cost} PP`;
        btn.disabled = snap.presentationPoints < upg.cost;
      }
    }
  }

  private renderSummaryScreen(snap: GameSnapshot): void {
    const totalGreen =
      snap.roomResults.reduce((acc, r) => acc + r.greenRatio, 0) / Math.max(1, snap.roomResults.length);
    const totalHecklers = snap.roomResults.reduce((acc, r) => acc + r.hecklersWon, 0);
    const totalSleepy = snap.roomResults.reduce((acc, r) => acc + r.sleepyPenalty, 0);

    let tourRank = 'B';
    if (totalGreen >= 0.7 && totalSleepy < 150) tourRank = 'S';
    else if (totalGreen >= 0.55) tourRank = 'A';
    else if (totalGreen < 0.32) tourRank = 'C';

    document.getElementById('summary-heading')!.textContent = `TOUR RANK: ${tourRank}`;
    document.getElementById('summary-stats-bar')!.innerHTML = `
      <div class="stat-tile"><div class="stat-tile-label">Total Score</div><div class="stat-tile-val" style="color:#38bdf8">${snap.score.toLocaleString()}</div></div>
      <div class="stat-tile"><div class="stat-tile-label">Avg Green</div><div class="stat-tile-val" style="color:#34d399">${Math.round(totalGreen * 100)}%</div></div>
      <div class="stat-tile"><div class="stat-tile-label">Pivots Won</div><div class="stat-tile-val" style="color:#fbbf24">${totalHecklers}</div></div>
      <div class="stat-tile"><div class="stat-tile-label">Sleepy Loss</div><div class="stat-tile-val" style="color:#fb7185">-${totalSleepy}</div></div>
    `;

    const list = document.getElementById('summary-rooms-list')!;
    list.innerHTML = snap.roomResults
      .map(
        (r) => `
      <div class="summary-room-row">
        <div>
          <strong style="font-size:15px;color:#f8fafc;">${r.roomName}</strong>
          <div style="font-size:12px;color:#94a3b8;">Green Zone: ${Math.round(r.greenRatio * 100)}% · Peak Streak: ${r.peakStreak.toFixed(1)}× · Sleepy Penalty: -${r.sleepyPenalty}</div>
        </div>
        <div style="display:flex;align-items:center;gap:14px;">
          <span style="font-family:var(--font-mono);font-size:16px;color:#38bdf8;font-weight:700;">${r.score.toLocaleString()}</span>
          <span class="summary-grade">${r.grade}</span>
        </div>
      </div>`
      )
      .join('');

    document.getElementById('summary-highscore-note')!.textContent =
      `PERSONAL BEST: ${snap.highScore.toLocaleString()} PTS`;
  }
}
