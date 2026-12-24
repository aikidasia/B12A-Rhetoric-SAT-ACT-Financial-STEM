import type { ChamberAudio } from '../audio';
import type { NegotiationEngine } from '../state';
import type { BriefCard, BriefOutcome, GameSnapshot, PolicyRound, StakeholderId, TwistEvent } from '../types';

export class DeskUI {
  private readonly engine: NegotiationEngine;
  private readonly audio: ChamberAudio;

  // HUD
  private readonly topHud = document.getElementById('top-hud')!;
  private readonly hudRound = document.getElementById('hud-round')!;
  private readonly hudPolicy = document.getElementById('hud-policy')!;
  private readonly hudConsensusFill = document.getElementById('hud-consensus-fill')!;
  private readonly hudConsensusVal = document.getElementById('hud-consensus-val')!;
  private readonly btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private readonly sealDots = [
    document.getElementById('seal-0')!,
    document.getElementById('seal-1')!,
    document.getElementById('seal-2')!,
  ];

  // Desk
  private readonly deskArea = document.getElementById('desk-area')!;
  private readonly objectionSpeaker = document.getElementById('objection-speaker')!;
  private readonly objectionQuote = document.getElementById('objection-quote')!;
  private readonly concessionList = document.getElementById('concession-list')!;
  private readonly evidenceList = document.getElementById('evidence-list')!;
  private readonly briefPreviewText = document.getElementById('brief-preview-text')!;
  private readonly btnDeliver = document.getElementById('btn-deliver') as HTMLButtonElement;

  // Modals
  private readonly modalTitle = document.getElementById('modal-title')!;
  private readonly btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private readonly modalTwist = document.getElementById('modal-twist')!;
  private readonly twistKicker = document.getElementById('twist-kicker')!;
  private readonly twistTitle = document.getElementById('twist-title')!;
  private readonly twistDesc = document.getElementById('twist-desc')!;
  private readonly twistImpacts = document.getElementById('twist-impacts')!;
  private readonly btnTwistContinue = document.getElementById('btn-twist-continue') as HTMLButtonElement;

  private readonly modalDebrief = document.getElementById('modal-debrief')!;
  private readonly debriefKicker = document.getElementById('debrief-kicker')!;
  private readonly debriefTitle = document.getElementById('debrief-title')!;
  private readonly debriefQuote = document.getElementById('debrief-quote')!;
  private readonly debriefAnalysis = document.getElementById('debrief-analysis')!;
  private readonly debriefImpacts = document.getElementById('debrief-impacts')!;
  private readonly btnDebriefNext = document.getElementById('btn-debrief-next') as HTMLButtonElement;

  private readonly modalSummary = document.getElementById('modal-summary')!;
  private readonly summaryKicker = document.getElementById('summary-kicker')!;
  private readonly summaryTitle = document.getElementById('summary-title')!;
  private readonly summaryDesc = document.getElementById('summary-desc')!;
  private readonly statConsensus = document.getElementById('stat-consensus')!;
  private readonly statGavel = document.getElementById('stat-gavel')!;
  private readonly statScore = document.getElementById('stat-score')!;
  private readonly summaryCouncil = document.getElementById('summary-council')!;
  private readonly btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

  private sceneReady = false;

  constructor(engine: NegotiationEngine, audio: ChamberAudio) {
    this.engine = engine;
    this.audio = audio;

    this.bindDomEvents();
    this.bindEngineEvents();
    this.updateMuteLabel();
  }

  public markSceneReady(): void {
    this.sceneReady = true;
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Take Your Seat';
  }

  private bindDomEvents(): void {
    const startGame = () => {
      if (!this.sceneReady) return;
      void this.audio.initAndUnlock();
      this.audio.playCard();
      this.modalTitle.classList.add('hidden');
      this.modalSummary.classList.add('hidden');
      this.engine.startSession();
    };

    this.btnStart.addEventListener('click', startGame);
    this.btnPlayAgain.addEventListener('click', startGame);

    this.btnMute.addEventListener('click', () => {
      void this.audio.initAndUnlock();
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    this.btnTwistContinue.addEventListener('click', () => {
      this.audio.playCard();
      this.modalTwist.classList.add('hidden');
      this.engine.acknowledgeTwist();
    });

    this.btnDeliver.addEventListener('click', () => {
      this.engine.deliverBrief();
    });

    this.btnDebriefNext.addEventListener('click', () => {
      this.audio.playCard();
      this.modalDebrief.classList.add('hidden');
      this.engine.proceedAfterDebrief();
    });

    // Keyboard shortcuts for desktop diplomacy speed
    window.addEventListener('keydown', (e) => {
      if (this.engine.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        if (this.sceneReady) {
          e.preventDefault();
          startGame();
        }
        return;
      }
      if (this.engine.screen !== 'playing') return;

      if (this.engine.phase === 'twist' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.btnTwistContinue.click();
        return;
      }

      if (this.engine.phase === 'debrief' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.btnDebriefNext.click();
        return;
      }

      if (this.engine.phase === 'crafting') {
        if (e.key === '1' || e.key === '2' || e.key === '3') {
          const idx = Number(e.key) - 1;
          const card = this.engine.currentConcessions[idx];
          if (card) {
            this.audio.playCard();
            this.engine.selectConcession(card.id);
          }
        } else if (e.key.toLowerCase() === 'q' || e.key.toLowerCase() === 'w' || e.key.toLowerCase() === 'e') {
          const map: Record<string, number> = { q: 0, w: 1, e: 2 };
          const card = this.engine.currentEvidences[map[e.key.toLowerCase()]];
          if (card) {
            this.audio.playCard();
            this.engine.selectEvidence(card.id);
          }
        } else if (e.key === 'Enter' && !this.btnDeliver.disabled) {
          e.preventDefault();
          this.engine.deliverBrief();
        }
      }
    });
  }

  private bindEngineEvents(): void {
    this.engine.on('stateChanged', (snap) => this.renderHud(snap));
    this.engine.on('roundReady', (round, concessions, evidences) =>
      this.renderCraftingRound(round, concessions, evidences)
    );
    this.engine.on('selectionChanged', (concession, evidence) =>
      this.renderSelection(concession, evidence)
    );
    this.engine.on('twistTriggered', (twist, deltas) => this.renderTwist(twist, deltas));
    this.engine.on('briefResolved', (outcome) => this.renderDebrief(outcome));
    this.engine.on('sessionEnded', (snap, reason) => this.renderSummary(snap, reason));
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Muted' : 'Sound On';
  }

  private renderHud(snap: GameSnapshot): void {
    const inGame = snap.screen === 'playing';
    this.topHud.classList.toggle('hidden', !inGame);

    if (!inGame) {
      this.deskArea.classList.add('hidden');
      return;
    }

    const round = this.engine.currentRound;
    this.hudRound.textContent = `Round ${round.roundNumber} / ${snap.totalRounds}`;
    this.hudPolicy.textContent = round.policyTitle;
    this.hudConsensusFill.style.width = `${snap.avgConsensus}%`;
    this.hudConsensusVal.textContent = `${snap.avgConsensus}%`;

    this.sealDots.forEach((dot, idx) => {
      dot.classList.toggle('lost', idx >= snap.lives);
    });
  }

  private renderTwist(twist: TwistEvent, deltas: Partial<Record<StakeholderId, number>>): void {
    this.audio.playNewsFlash();
    this.deskArea.classList.add('hidden');
    this.modalDebrief.classList.add('hidden');
    this.modalTwist.classList.remove('hidden');

    this.twistKicker.textContent = twist.kicker;
    this.twistTitle.textContent = twist.title;
    this.twistDesc.textContent = twist.description;

    this.twistImpacts.innerHTML = '';
    for (const [id, delta] of Object.entries(deltas) as [StakeholderId, number][]) {
      if (!delta) continue;
      const st = this.engine.stakeholders[id];
      const pill = document.createElement('span');
      pill.className = `impact-pill ${delta > 0 ? 'pos' : 'neg'}`;
      pill.textContent = `${st.name} ${delta > 0 ? '+' : ''}${delta}%`;
      this.twistImpacts.appendChild(pill);
    }
  }

  private renderCraftingRound(
    round: PolicyRound,
    concessions: BriefCard[],
    evidences: BriefCard[]
  ): void {
    this.modalTwist.classList.add('hidden');
    this.modalDebrief.classList.add('hidden');
    this.deskArea.classList.remove('hidden');

    const speaker = this.engine.stakeholders[round.speakerId];
    this.objectionSpeaker.textContent = `${speaker.name} • ${speaker.role}`;
    this.objectionQuote.textContent = round.objection;

    this.concessionList.innerHTML = '';
    concessions.forEach((card, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'brief-card';
      btn.dataset.cardId = card.id;
      btn.innerHTML = `<span class="card-key">${idx + 1}</span><span>${card.text}</span>`;
      btn.addEventListener('click', () => {
        this.audio.playCard();
        this.engine.selectConcession(card.id);
      });
      this.concessionList.appendChild(btn);
    });

    const evKeys = ['Q', 'W', 'E'];
    this.evidenceList.innerHTML = '';
    evidences.forEach((card, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'brief-card';
      btn.dataset.cardId = card.id;
      btn.innerHTML = `<span class="card-key">${evKeys[idx]}</span><span>${card.text}</span>`;
      btn.addEventListener('click', () => {
        this.audio.playCard();
        this.engine.selectEvidence(card.id);
      });
      this.evidenceList.appendChild(btn);
    });

    this.renderSelection(null, null);
  }

  private renderSelection(concession: BriefCard | null, evidence: BriefCard | null): void {
    this.concessionList.querySelectorAll<HTMLButtonElement>('.brief-card').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.cardId === concession?.id);
    });
    this.evidenceList.querySelectorAll<HTMLButtonElement>('.brief-card').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.cardId === evidence?.id);
    });

    if (!concession && !evidence) {
      this.briefPreviewText.innerHTML =
        '<span class="preview-placeholder">Select 1 Concession Clause and 1 Counter-Evidence card to assemble your brief…</span>';
    } else {
      const cHtml = concession
        ? `<span class="preview-concession">"${concession.text}</span>`
        : '<span class="preview-placeholder">"[Choose Concession Clause],</span>';
      const eHtml = evidence
        ? `<span class="preview-evidence">${evidence.text}"</span>`
        : '<span class="preview-placeholder">[Choose Counter-Evidence]"</span>';
      this.briefPreviewText.innerHTML = `${cHtml} ${eHtml}`;
    }

    this.btnDeliver.disabled = !(concession && evidence);
  }

  private renderDebrief(outcome: BriefOutcome): void {
    this.deskArea.classList.add('hidden');

    if (outcome.gavelStrike) {
      this.audio.playGavel();
      window.setTimeout(() => this.audio.playShiftUp(), 160);
    } else if (outcome.verdict === 'pushback') {
      this.audio.playShiftDown();
    } else {
      this.audio.playShiftUp();
    }

    this.debriefKicker.textContent = outcome.verdictKicker;
    this.debriefTitle.textContent = outcome.verdictTitle;
    this.debriefQuote.textContent = outcome.combinedSentence;
    this.debriefAnalysis.textContent = outcome.analysis;

    this.debriefImpacts.innerHTML = '';
    for (const [id, delta] of Object.entries(outcome.deltas) as [StakeholderId, number][]) {
      if (!delta) continue;
      const st = this.engine.stakeholders[id];
      const pill = document.createElement('span');
      pill.className = `impact-pill ${delta > 0 ? 'pos' : 'neg'}`;
      pill.textContent = `${st.name} ${delta > 0 ? '+' : ''}${delta}%`;
      this.debriefImpacts.appendChild(pill);
    }
    if (outcome.credibilityDelta < 0) {
      const pill = document.createElement('span');
      pill.className = 'impact-pill neg';
      pill.textContent = `Credibility ${outcome.credibilityDelta} Seal`;
      this.debriefImpacts.appendChild(pill);
    }

    const isLast =
      this.engine.lives <= 0 || this.engine.roundIndex + 1 >= this.engine.snapshot().totalRounds;
    this.btnDebriefNext.textContent = isLast ? 'View Final Treaty' : 'Next Policy Round';

    // Short delay when a gavel strike happens so the player sees the dramatic table flash first!
    const delayMs = outcome.gavelStrike ? 620 : 280;
    window.setTimeout(() => {
      if (this.engine.screen === 'playing' && this.engine.phase === 'debrief') {
        this.modalDebrief.classList.remove('hidden');
      }
    }, delayMs);
  }

  private renderSummary(
    snap: GameSnapshot,
    reason: 'consensus' | 'deadlock' | 'credibility'
  ): void {
    this.modalDebrief.classList.add('hidden');
    this.modalTwist.classList.add('hidden');
    this.deskArea.classList.add('hidden');
    this.modalSummary.classList.remove('hidden');

    if (reason === 'consensus') {
      this.audio.playVictory();
      this.summaryKicker.textContent = 'Treaty Ratified — Consensus Achieved';
      this.summaryTitle.textContent = 'Council Accord Signed';
      this.summaryDesc.textContent =
        'Your balanced concessions and evidence-backed pivots bridged rival factions and carried the municipal treaty across the threshold.';
    } else if (reason === 'credibility') {
      this.audio.playShiftDown();
      this.summaryKicker.textContent = 'Vote of No Confidence';
      this.summaryTitle.textContent = 'Credibility Exhausted';
      this.summaryDesc.textContent =
        'Brittle all-or-nothing rhetoric eroded trust at the table before the final vote. Acknowledge legitimate concerns first, then pivot with proof.';
    } else {
      this.audio.playShiftDown();
      this.summaryKicker.textContent = 'Council Deadlocked';
      this.summaryTitle.textContent = 'Short of Consensus';
      this.summaryDesc.textContent =
        'The session ended below the 70% consensus threshold. Sharpen your concession-and-pivot pairings to sway undecided councilors.';
    }

    this.statConsensus.textContent = `${snap.avgConsensus}%`;
    this.statGavel.textContent = `${snap.gavelCount} / ${snap.totalRounds}`;
    this.statScore.textContent = `${snap.score}`;

    this.summaryCouncil.innerHTML = '';
    for (const st of Object.values(this.engine.stakeholders)) {
      const row = document.createElement('div');
      row.className = 'summary-member';
      row.innerHTML = `<span><strong>${st.name}</strong> (${st.sentiment}%)</span><span class="tier-badge tier-${st.tier}">${st.tier}</span>`;
      this.summaryCouncil.appendChild(row);
    }
  }
}
