import { DeskCanvasFx, drawAudioWaveform } from './canvasFx';
import type { VerificationDeskGame } from './game';
import type { NewsroomAudio } from './sfx';
import type { ActiveCaseState, CaseOutcome } from './types';

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing DOM element #${id}`);
  return node as T;
}

export class NewsroomUI {
  private game: VerificationDeskGame;
  private audio: NewsroomAudio;
  private fx: DeskCanvasFx;

  private audioPlayingTimer = 0;
  private waveTime = 0;
  private lastTickerHash = '';

  // Cached DOM references
  private hudCaseCounter = el<HTMLElement>('hud-case-counter');
  private hudTrustVal = el<HTMLElement>('hud-trust-val');
  private hudTrustFill = el<HTMLElement>('hud-trust-fill');
  private hudRivalVal = el<HTMLElement>('hud-rival-val');
  private hudRivalFill = el<HTMLElement>('hud-rival-fill');
  private hudClock = el<HTMLElement>('hud-clock');
  private btnMute = el<HTMLButtonElement>('btn-mute');
  private btnHelp = el<HTMLButtonElement>('btn-help');

  private dossierCard = el<HTMLElement>('dossier-card');
  private dossierUrgency = el<HTMLElement>('dossier-urgency');
  private dossierWire = el<HTMLElement>('dossier-wire');
  private dossierDistrict = el<HTMLElement>('dossier-district');
  private dossierTime = el<HTMLElement>('dossier-time');
  private dossierHeadline = el<HTMLElement>('dossier-headline');
  private dossierBody = el<HTMLElement>('dossier-body');
  private dossierEditHint = el<HTMLElement>('dossier-edit-hint');

  private btnPublish = el<HTMLButtonElement>('btn-publish');
  private btnHold = el<HTMLButtonElement>('btn-hold');
  private btnHoldSub = el<HTMLElement>('btn-hold-sub');
  private btnKill = el<HTMLButtonElement>('btn-kill');

  private sourceCountBadge = el<HTMLElement>('source-count-badge');
  private sourceList = el<HTMLElement>('source-list');
  private corroborationBanner = el<HTMLElement>('corroboration-banner');

  private photoStatusBadge = el<HTMLElement>('photo-status-badge');
  private photoFrame = el<HTMLElement>('photo-frame');
  private photoImg = el<HTMLImageElement>('photo-img');
  private photoRemovedStamp = el<HTMLElement>('photo-removed-stamp');
  private photoCaption = el<HTMLElement>('photo-caption');
  private exifPanel = el<HTMLElement>('exif-panel');
  private btnInspectExif = el<HTMLButtonElement>('btn-inspect-exif');
  private btnFlagPhoto = el<HTMLButtonElement>('btn-flag-photo');

  private audioCard = el<HTMLElement>('audio-card');
  private audioSpeaker = el<HTMLElement>('audio-speaker');
  private audioWaveCanvas = el<HTMLCanvasElement>('audio-wave-canvas');
  private btnPlayClip = el<HTMLButtonElement>('btn-play-clip');
  private audioDraftQuote = el<HTMLElement>('audio-draft-quote');
  private audioTranscript = el<HTMLElement>('audio-transcript');
  private btnInspectAudio = el<HTMLButtonElement>('btn-inspect-audio');
  private btnRestoreAudio = el<HTMLButtonElement>('btn-restore-audio');

  private chkAttribution = el<HTMLElement>('chk-attribution');
  private chkCorroboration = el<HTMLElement>('chk-corroboration');
  private chkPhoto = el<HTMLElement>('chk-photo');
  private chkNeutral = el<HTMLElement>('chk-neutral');
  private deskNoteText = el<HTMLElement>('desk-note-text');

  private tickerTrack = el<HTMLElement>('ticker-track');

  private overlayTitle = el<HTMLElement>('overlay-title');
  private titleBestRecord = el<HTMLElement>('title-best-record');
  private btnStart = el<HTMLButtonElement>('btn-start');

  private overlayVerdict = el<HTMLElement>('overlay-verdict');
  private verdictStampBadge = el<HTMLElement>('verdict-stamp-badge');
  private verdictHeadline = el<HTMLElement>('verdict-headline');
  private verdictSummary = el<HTMLElement>('verdict-summary');
  private verdictTrustPill = el<HTMLElement>('verdict-trust-pill');
  private verdictCaughtList = el<HTMLElement>('verdict-caught-list');
  private verdictMissedList = el<HTMLElement>('verdict-missed-list');
  private verdictMissedBox = el<HTMLElement>('verdict-missed-box');
  private btnNextCase = el<HTMLButtonElement>('btn-next-case');

  private overlayGameover = el<HTMLElement>('overlay-gameover');
  private summaryGrade = el<HTMLElement>('summary-grade');
  private statTrust = el<HTMLElement>('stat-trust');
  private statClean = el<HTMLElement>('stat-clean');
  private statKills = el<HTMLElement>('stat-kills');
  private statRetractions = el<HTMLElement>('stat-retractions');
  private summaryLedger = el<HTMLElement>('summary-ledger');
  private btnRestart = el<HTMLButtonElement>('btn-restart');

  private overlayHelp = el<HTMLElement>('overlay-help');
  private btnCloseHelp = el<HTMLButtonElement>('btn-close-help');

  constructor(game: VerificationDeskGame, audio: NewsroomAudio, fx: DeskCanvasFx) {
    this.game = game;
    this.audio = audio;
    this.fx = fx;

    this.bindControls();
    this.bindGameEvents();
    this.updateMuteLabel();
    this.renderAll();
  }

  private bindControls(): void {
    const startAction = () => {
      this.audio.unlockAndStartBgm();
      this.audio.playPaper();
      this.game.startShift();
    };

    this.btnStart.addEventListener('click', startAction);
    this.btnRestart.addEventListener('click', startAction);

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    this.btnHelp.addEventListener('click', () => {
      this.audio.playClick();
      this.overlayHelp.classList.remove('hidden');
      this.game.paused = true;
    });

    this.btnCloseHelp.addEventListener('click', () => {
      this.audio.playClick();
      this.overlayHelp.classList.add('hidden');
      this.game.paused = false;
    });

    this.btnPublish.addEventListener('click', (e) => {
      this.audio.unlockAndStartBgm();
      this.audio.playStamp('publish');
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      this.fx.spawnStampBurst(rect.left + rect.width / 2, rect.top, '#16a34a');
      this.game.submitDecision('publish');
    });

    this.btnHold.addEventListener('click', (e) => {
      this.audio.unlockAndStartBgm();
      if (this.game.requestCorroboration()) {
        this.audio.playStamp('hold');
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        this.fx.spawnStampBurst(rect.left + rect.width / 2, rect.top, '#d97706');
      }
    });

    this.btnKill.addEventListener('click', (e) => {
      this.audio.unlockAndStartBgm();
      this.audio.playStamp('kill');
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      this.fx.spawnStampBurst(rect.left + rect.width / 2, rect.top, '#dc2626');
      this.game.submitDecision('kill');
    });

    this.btnInspectExif.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.game.inspectPhotoExif();
      this.renderPhotoEvidence(this.game.activeCase);
    });

    this.btnFlagPhoto.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playEditFix();
      this.game.toggleFlagPhoto();
    });

    this.btnPlayClip.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playTapeCue();
      this.audioPlayingTimer = 1.6;
      this.game.inspectAudioClip();
    });

    this.btnInspectAudio.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.game.inspectAudioClip();
    });

    this.btnRestoreAudio.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      if (this.game.restoreAudioContext()) {
        this.audio.playChime();
      }
    });

    this.btnNextCase.addEventListener('click', () => {
      this.audio.playPaper();
      this.game.advanceToNextCase();
    });

    // Keyboard shortcuts for fast desktop play
    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.audio.toggleMute();
        this.updateMuteLabel();
      } else if (e.key === 'Escape' && !this.overlayHelp.classList.contains('hidden')) {
        this.overlayHelp.classList.add('hidden');
        this.game.paused = false;
      } else if (e.key === 'Enter' && this.game.screen === 'title') {
        startAction();
      } else if ((e.key === 'Enter' || e.key === ' ') && this.game.screen === 'verdict') {
        e.preventDefault();
        this.audio.playPaper();
        this.game.advanceToNextCase();
      }
    });
  }

  private bindGameEvents(): void {
    this.game.on('stateChange', () => this.renderHudAndDynamic());

    this.game.on('caseLoaded', (active) => {
      this.audioPlayingTimer = 0;
      this.dossierCard.classList.remove('slide-in');
      void this.dossierCard.offsetWidth;
      this.dossierCard.classList.add('slide-in');
      this.renderCaseFull(active);
    });

    this.game.on('corroborationUpdate', (success) => {
      if (success) {
        this.audio.playChime();
      } else {
        this.audio.playAlert();
      }
      if (this.game.activeCase) {
        this.renderSources(this.game.activeCase);
        this.renderChecklist(this.game.activeCase);
      }
    });

    this.game.on('rivalScoop', (_headline, burned) => {
      if (burned) {
        this.audio.playChime();
        this.fx.spawnFloatingPopup(window.innerWidth * 0.5, 92, 'FLASHWIRE BURNED!', '#4ade80');
      } else {
        this.audio.playAlert();
        this.fx.spawnFloatingPopup(window.innerWidth * 0.5, 92, 'FLASHWIRE SCOOPED!', '#fb923c');
      }
    });

    this.game.on('verdictReady', (outcome) => {
      if (outcome.trustDelta >= 0) {
        this.audio.playChime();
      } else {
        this.audio.playAlert();
      }
      this.renderVerdictModal(outcome);
    });

    this.game.on('shiftEnded', (outcomes, finalTrust, grade) => {
      this.audio.playShiftComplete(finalTrust >= 70);
      this.renderSummaryModal(outcomes, finalTrust, grade);
    });

    this.game.on('tickerAdded', () => this.renderTicker());

    this.game.on('fxPopup', (text, color) => {
      this.fx.spawnFloatingPopup(window.innerWidth * 0.5, window.innerHeight * 0.42, text, color);
    });
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'MUTE' : 'SFX';
  }

  public tick(dt: number): void {
    this.waveTime += dt;
    if (this.audioPlayingTimer > 0) {
      this.audioPlayingTimer = Math.max(0, this.audioPlayingTimer - dt);
    }
    const clip = this.game.activeCase?.audioClip;
    if (clip && this.game.screen === 'playing') {
      drawAudioWaveform(
        this.audioWaveCanvas,
        this.waveTime,
        this.audioPlayingTimer > 0,
        clip.isOutOfContext,
        clip.contextRestored,
      );
    }
  }

  private renderAll(): void {
    this.renderHudAndDynamic();
    this.renderTicker();
    if (this.game.activeCase) {
      this.renderCaseFull(this.game.activeCase);
    }
  }

  private renderHudAndDynamic(): void {
    const snap = this.game.getSnapshot();
    this.hudCaseCounter.textContent = `WIRE ${Math.min(snap.caseIndex + 1, snap.totalCases)} / ${snap.totalCases}`;

    this.hudTrustVal.textContent = `${snap.publicTrust}%`;
    this.hudTrustFill.style.width = `${snap.publicTrust}%`;
    this.hudTrustFill.classList.toggle('low', snap.publicTrust < 45);

    this.hudRivalVal.textContent = `${snap.rivalProgress}%`;
    this.hudRivalFill.style.width = `${snap.rivalProgress}%`;

    const mins = Math.floor(snap.shiftTimeRemaining / 60);
    const secs = Math.floor(snap.shiftTimeRemaining % 60);
    this.hudClock.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    this.hudClock.classList.toggle('urgent', snap.shiftTimeRemaining <= 35);

    // Overlay visibility
    const deskWorkspace = document.getElementById('desk-workspace');
    if (deskWorkspace) {
      deskWorkspace.style.visibility = snap.screen === 'title' ? 'hidden' : 'visible';
    }
    this.overlayTitle.classList.toggle('hidden', snap.screen !== 'title');
    this.overlayVerdict.classList.toggle('hidden', snap.screen !== 'verdict');
    this.overlayGameover.classList.toggle('hidden', snap.screen !== 'gameover');

    if (snap.screen === 'title' && this.game.saveData.shiftsCompleted > 0) {
      this.titleBestRecord.classList.remove('hidden');
      this.titleBestRecord.textContent = `DESK RECORD: ${this.game.saveData.bestTrust}% TRUST (${this.game.saveData.bestGrade}) • ${this.game.saveData.shiftsCompleted} SHIFT${this.game.saveData.shiftsCompleted > 1 ? 'S' : ''}`;
    }

    if (this.game.activeCase && snap.screen === 'playing') {
      this.renderChecklist(this.game.activeCase);
      this.renderHoldButton(this.game.activeCase);
      this.renderPhotoEvidence(this.game.activeCase);
      this.renderAudioEvidence(this.game.activeCase);
      this.renderDossierBody(this.game.activeCase);
      this.renderSources(this.game.activeCase);
    }
  }

  private renderCaseFull(active: ActiveCaseState): void {
    const c = active.caseData;
    this.dossierUrgency.textContent = c.urgency;
    this.dossierUrgency.className = `urgency-tag ${c.urgency}`;
    this.dossierWire.textContent = c.wireCode;
    this.dossierDistrict.textContent = c.district;
    this.dossierTime.textContent = c.receivedTime;
    this.dossierHeadline.textContent = c.headline;
    this.deskNoteText.textContent = c.deskNote;

    this.photoImg.src = c.photo.imagePath;
    this.photoCaption.textContent = c.photo.caption;

    this.renderDossierBody(active);
    this.renderSources(active);
    this.renderPhotoEvidence(active);
    this.renderAudioEvidence(active);
    this.renderChecklist(active);
    this.renderHoldButton(active);
  }

  private renderDossierBody(active: ActiveCaseState): void {
    const c = active.caseData;
    this.dossierBody.innerHTML = '';

    for (const seg of c.bodySegments) {
      if (typeof seg === 'string') {
        this.dossierBody.appendChild(document.createTextNode(seg));
      } else {
        const phrase = active.phrases.find((p) => p.id === seg.phraseId);
        if (!phrase) continue;
        if (phrase.fixed) {
          const span = document.createElement('span');
          span.className = 'phrase-fixed';
          span.textContent = phrase.neutral;
          span.title = 'Edited to neutral, attributed reporting';
          this.dossierBody.appendChild(span);
        } else {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'phrase-btn';
          btn.textContent = phrase.original;
          btn.title = 'Click to edit out bias / unattributed claim';
          btn.addEventListener('click', () => {
            this.audio.unlockAndStartBgm();
            if (this.game.toggleEditPhrase(phrase.id)) {
              this.audio.playEditFix();
              this.fx.spawnFloatingPopup(
                window.innerWidth * 0.25,
                window.innerHeight * 0.45,
                'COPY EDITED',
                '#4ade80',
              );
            }
          });
          this.dossierBody.appendChild(btn);
        }
      }
    }

    const unfixed = active.phrases.filter((p) => !p.fixed).length;
    if (active.phrases.length === 0) {
      this.dossierEditHint.textContent = 'Draft copy reads neutral and attributed—verify sources and evidence before stamping.';
      this.dossierEditHint.classList.add('all-clean');
    } else if (unfixed === 0) {
      this.dossierEditHint.textContent = 'All flagged phrasing cleaned to neutral, attributed reporting.';
      this.dossierEditHint.classList.add('all-clean');
    } else {
      this.dossierEditHint.textContent = `${unfixed} suspect phrase${unfixed > 1 ? 's' : ''} highlighted in amber — click to rewrite neutrally.`;
      this.dossierEditHint.classList.remove('all-clean');
    }
  }

  private renderSources(active: ActiveCaseState): void {
    const count = active.sources.length;
    this.sourceCountBadge.textContent = `${count} SOURCE${count === 1 ? '' : 'S'}`;
    if (active.corroborationFailed) {
      this.sourceCountBadge.className = 'status-pill bad';
      this.sourceCountBadge.textContent = 'UNVERIFIED';
    } else if (active.checklist.corroboration) {
      this.sourceCountBadge.className = 'status-pill ok';
    } else {
      this.sourceCountBadge.className = 'status-pill warn';
    }

    this.sourceList.innerHTML = '';
    for (const s of active.sources) {
      const row = document.createElement('div');
      row.className = 'source-row';
      const statusLabel =
        s.status === 'anonymous' ? 'ANONYMOUS' : s.status === 'official-doc' ? 'OFFICIAL DOC' : 'ON-RECORD';
      row.innerHTML = `
        <div class="source-top">
          <span class="source-name">${s.name}</span>
          <span class="source-tag ${s.status}">${statusLabel}</span>
        </div>
        <div class="source-role">${s.role}</div>
        <div class="source-summary">${s.summary}</div>
      `;
      this.sourceList.appendChild(row);
    }

    if (active.corroborationPendingTimer > 0) {
      this.corroborationBanner.className = 'corroboration-banner pending';
      this.corroborationBanner.textContent = 'Contacting independent sources & checking public records...';
    } else if (active.corroborationNote) {
      this.corroborationBanner.className = `corroboration-banner ${active.corroborationFailed ? 'fail' : 'success'}`;
      this.corroborationBanner.textContent = active.corroborationNote;
    } else {
      this.corroborationBanner.className = 'corroboration-banner hidden';
    }
  }

  private renderPhotoEvidence(active: ActiveCaseState | null): void {
    if (!active) return;
    const photo = active.photo;

    this.photoFrame.classList.toggle('removed', photo.flaggedRemoved);
    this.photoRemovedStamp.classList.toggle('hidden', !photo.flaggedRemoved);
    this.btnFlagPhoto.textContent = photo.flaggedRemoved ? 'Restore Photo' : 'Flag & Remove';

    if (photo.flaggedRemoved) {
      this.photoStatusBadge.textContent = 'REMOVED';
      this.photoStatusBadge.className = photo.isManipulatedOrRecycled ? 'status-pill ok' : 'status-pill warn';
    } else if (photo.inspected) {
      this.photoStatusBadge.textContent = photo.isManipulatedOrRecycled ? 'MISMATCH!' : 'EXIF VERIFIED';
      this.photoStatusBadge.className = photo.isManipulatedOrRecycled ? 'status-pill bad' : 'status-pill ok';
    } else {
      this.photoStatusBadge.textContent = 'UNINSPECTED';
      this.photoStatusBadge.className = 'status-pill neutral';
    }

    if (photo.inspected) {
      this.exifPanel.classList.remove('hidden');
      this.exifPanel.classList.toggle('mismatch', photo.isManipulatedOrRecycled);
      this.exifPanel.innerHTML = `
        <div class="exif-row"><span class="exif-key">DATE:</span><span>${photo.exif.timestamp}</span></div>
        <div class="exif-row"><span class="exif-key">LOC:</span><span>${photo.exif.location}</span></div>
        <div class="exif-row"><span class="exif-key">LIGHT:</span><span>${photo.exif.lighting}</span></div>
        <div class="exif-row"><span class="exif-key">TAG:</span><span>${photo.exif.sourceTag}</span></div>
        ${photo.isManipulatedOrRecycled ? `<div class="exif-alert">⚠ ${photo.mismatchReason}</div>` : ''}
      `;
    } else {
      this.exifPanel.classList.add('hidden');
    }
  }

  private renderAudioEvidence(active: ActiveCaseState | null): void {
    if (!active || !active.audioClip) {
      this.audioCard.classList.add('hidden');
      return;
    }
    const clip = active.audioClip;
    this.audioCard.classList.remove('hidden');
    this.audioSpeaker.textContent = `${clip.speaker} (${clip.durationLabel})`;
    this.audioSpeaker.className =
      clip.contextRestored || (clip.inspected && !clip.isOutOfContext)
        ? 'status-pill ok'
        : clip.inspected && clip.isOutOfContext
          ? 'status-pill bad'
          : 'status-pill neutral';

    this.audioDraftQuote.textContent = clip.contextRestored && clip.fixedQuote
      ? `Updated Attribution: ${clip.fixedQuote}`
      : `Draft Quote: ${clip.draftQuote}`;

    if (clip.inspected) {
      this.audioTranscript.classList.remove('hidden');
      this.audioTranscript.classList.toggle('clean', !clip.isOutOfContext || clip.contextRestored);
      this.audioTranscript.innerHTML = `
        <strong>Full Verbatim Transcript:</strong> ${clip.fullTranscript}
        ${clip.isOutOfContext && !clip.contextRestored ? `<div class="exif-alert">⚠ ${clip.contextIssueReason}</div>` : ''}
      `;
    } else {
      this.audioTranscript.classList.add('hidden');
    }

    this.btnRestoreAudio.classList.toggle('hidden', !(clip.inspected && clip.isOutOfContext && !clip.contextRestored));
  }

  private renderChecklist(active: ActiveCaseState): void {
    const c = active.checklist;
    const setRow = (row: HTMLElement, ok: boolean, failed = false) => {
      row.classList.toggle('checked', ok && !failed);
      row.classList.toggle('failed', failed);
      const box = row.querySelector('.chk-box');
      if (box) box.textContent = failed ? '✕' : ok ? '✓' : '○';
    };

    setRow(this.chkAttribution, c.attribution);
    setRow(this.chkCorroboration, c.corroboration, active.corroborationFailed);
    setRow(this.chkPhoto, c.photoVerified);
    setRow(this.chkNeutral, c.neutralLanguage);
  }

  private renderHoldButton(active: ActiveCaseState): void {
    const cost = active.caseData.corroborationResult.costSeconds;
    if (active.corroborationPendingTimer > 0) {
      this.btnHold.disabled = true;
      this.btnHoldSub.textContent = 'Calling Sources...';
    } else if (active.corroborationRequested) {
      this.btnHold.disabled = true;
      this.btnHoldSub.textContent = active.corroborationFailed ? 'No Confirmation Found' : 'Corroboration Complete';
    } else {
      this.btnHold.disabled = false;
      this.btnHoldSub.textContent = active.caseData.needsCorroboration
        ? `Request 2nd Source (-${cost}s)`
        : `Double-Check (-${cost}s)`;
    }
  }

  private renderTicker(): void {
    const hash = this.game.ticker.map((t) => `${t.id}:${t.tag}`).join('|');
    if (hash === this.lastTickerHash) return;
    this.lastTickerHash = hash;

    const items = [...this.game.ticker, ...this.game.ticker]; // duplicate for seamless marquee loop
    this.tickerTrack.innerHTML = items
      .map(
        (t) =>
          `<span class="ticker-seg"><span class="ticker-tag ${t.tag}">${t.tag}</span><span>${t.text}</span></span>`,
      )
      .join('');
  }

  private renderVerdictModal(outcome: CaseOutcome): void {
    const badgeMap: Record<CaseOutcome['grade'], { label: string; bad: boolean }> = {
      SCOOP_WIN: { label: 'CLEAN SCOOP!', bad: false },
      CLEAN: { label: 'PUBLISHED CLEAN', bad: false },
      KILLED_BAD: { label: 'RUMOR KILLED', bad: false },
      KILLED_GOOD: { label: 'STORY SPIKED', bad: true },
      FLAWED: { label: 'RETRACTION ISSUED', bad: true },
    };
    const b = badgeMap[outcome.grade];
    this.verdictStampBadge.textContent = b.label;
    this.verdictStampBadge.classList.toggle('bad', b.bad);

    this.verdictHeadline.textContent = outcome.headline;
    this.verdictSummary.textContent = outcome.summary;

    const sign = outcome.trustDelta >= 0 ? '+' : '';
    this.verdictTrustPill.textContent = `${sign}${outcome.trustDelta} PUBLIC TRUST (NOW ${this.game.publicTrust}%)`;
    this.verdictTrustPill.classList.toggle('neg', outcome.trustDelta < 0);

    this.verdictCaughtList.innerHTML = outcome.issuesCaught.length
      ? outcome.issuesCaught.map((t) => `<li>${t}</li>`).join('')
      : '<li>No verification checks completed.</li>';

    if (outcome.issuesMissed.length > 0) {
      this.verdictMissedBox.classList.remove('hidden');
      this.verdictMissedList.innerHTML = outcome.issuesMissed.map((t) => `<li>${t}</li>`).join('');
    } else {
      this.verdictMissedBox.classList.remove('hidden');
      this.verdictMissedList.innerHTML = '<li>Zero ethics errors — spotless editorial desk!</li>';
    }

    const isLast = this.game.caseIndex + 1 >= this.game.cases.length || this.game.publicTrust <= 0;
    this.btnNextCase.textContent = isLast ? 'VIEW SHIFT SUMMARY' : 'NEXT WIRE REPORT';
  }

  private renderSummaryModal(outcomes: CaseOutcome[], finalTrust: number, grade: string): void {
    this.summaryGrade.textContent = grade;
    this.statTrust.textContent = `${finalTrust}%`;
    this.statClean.textContent = String(
      outcomes.filter((o) => o.grade === 'CLEAN' || o.grade === 'SCOOP_WIN').length,
    );
    this.statKills.textContent = String(outcomes.filter((o) => o.grade === 'KILLED_BAD').length);
    this.statRetractions.textContent = String(outcomes.filter((o) => o.grade === 'FLAWED').length);

    this.summaryLedger.innerHTML = outcomes
      .map((o) => {
        const sign = o.trustDelta >= 0 ? '+' : '';
        const pillClass = o.trustDelta >= 0 ? 'ok' : 'bad';
        return `
          <div class="ledger-row">
            <span>${o.headline}</span>
            <span class="status-pill ${pillClass}">${sign}${o.trustDelta}%</span>
          </div>
        `;
      })
      .join('');
  }
}
