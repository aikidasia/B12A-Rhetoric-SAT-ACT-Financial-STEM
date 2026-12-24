import { PEERS } from '../data/seminars';
import type { SeminarAudio } from '../audio';
import type { SeminarEngine } from '../game/SeminarEngine';
import type { ClaimQuality, MoveCategory, SeminarSnapshot } from '../types';

const CLAIM_TAG_META: Record<ClaimQuality, { label: string; className: string }> = {
  superficial: { label: 'Superficial / Closed Claim', className: 'tag-superficial' },
  emerging: { label: 'Emerging Claim', className: 'tag-emerging' },
  nuanced: { label: 'Nuanced Claim', className: 'tag-nuanced' },
};

const MOVE_PILL_CLASS: Record<MoveCategory, string> = {
  clarify: 'pill-clarify',
  evidence: 'pill-evidence',
  assumption: 'pill-assumption',
  connect: 'pill-connect',
  nudge: 'pill-nudge',
  curveball: 'pill-curveball',
  closed: 'pill-closed',
};

export class SeminarUI {
  private engine: SeminarEngine;
  private audio: SeminarAudio;

  private hudBar: HTMLElement;
  private hudTopicBadge: HTMLElement;
  private hudTopicTitle: HTMLElement;
  private hudGaugeWrap: HTMLElement;
  private hudDepthStage: HTMLElement;
  private hudDepthValue: HTMLElement;
  private hudGaugeFill: HTMLElement;
  private notesCountBadge: HTMLElement;
  private muteLabel: HTMLElement;

  private feedbackBanner: HTMLElement;
  private feedbackTag: HTMLElement;
  private feedbackText: HTMLElement;
  private feedbackTimer: number | null = null;

  private claimStage: HTMLElement;
  private claimSpeakerDot: HTMLElement;
  private claimSpeakerName: HTMLElement;
  private claimSpeakerRole: HTMLElement;
  private claimQualityTag: HTMLElement;
  private claimText: HTMLElement;

  private claimResponseBox: HTMLElement;
  private responseMovePill: HTMLElement;
  private responseSpeakerLabel: HTMLElement;
  private responseText: HTMLElement;
  private responseInsightNote: HTMLElement;
  private btnNextTurn: HTMLButtonElement;

  private deckDock: HTMLElement;
  private deckPromptLabel: HTMLElement;
  private deckGrid: HTMLElement;

  private titleOverlay: HTMLElement;
  private topicPicker: HTMLElement;
  private btnStart: HTMLButtonElement;

  private conclusionOverlay: HTMLElement;
  private conclusionTitle: HTMLElement;
  private conclusionSummary: HTMLElement;
  private badgesGrid: HTMLElement;
  private conclusionStats: HTMLElement;
  private transcriptList: HTMLElement;
  private copyToast: HTMLElement;

  private notesModal: HTMLElement;
  private notesList: HTMLElement;

  constructor(engine: SeminarEngine, audio: SeminarAudio) {
    this.engine = engine;
    this.audio = audio;

    this.hudBar = this.mustGet('hud-bar');
    this.hudTopicBadge = this.mustGet('hud-topic-badge');
    this.hudTopicTitle = this.mustGet('hud-topic-title');
    this.hudGaugeWrap = document.querySelector('.hud-gauge-wrap') as HTMLElement;
    this.hudDepthStage = this.mustGet('hud-depth-stage');
    this.hudDepthValue = this.mustGet('hud-depth-value');
    this.hudGaugeFill = this.mustGet('hud-gauge-fill');
    this.notesCountBadge = this.mustGet('notes-count-badge');
    this.muteLabel = this.mustGet('mute-label');

    this.feedbackBanner = this.mustGet('feedback-banner');
    this.feedbackTag = this.mustGet('feedback-tag');
    this.feedbackText = this.mustGet('feedback-text');

    this.claimStage = this.mustGet('claim-stage');
    this.claimSpeakerDot = this.mustGet('claim-speaker-dot');
    this.claimSpeakerName = this.mustGet('claim-speaker-name');
    this.claimSpeakerRole = this.mustGet('claim-speaker-role');
    this.claimQualityTag = this.mustGet('claim-quality-tag');
    this.claimText = this.mustGet('claim-text');

    this.claimResponseBox = this.mustGet('claim-response-box');
    this.responseMovePill = this.mustGet('response-move-pill');
    this.responseSpeakerLabel = this.mustGet('response-speaker-label');
    this.responseText = this.mustGet('response-text');
    this.responseInsightNote = this.mustGet('response-insight-note');
    this.btnNextTurn = this.mustGet('btn-next-turn') as HTMLButtonElement;

    this.deckDock = this.mustGet('deck-dock');
    this.deckPromptLabel = this.mustGet('deck-prompt-label');
    this.deckGrid = this.mustGet('deck-grid');

    this.titleOverlay = this.mustGet('title-overlay');
    this.topicPicker = this.mustGet('topic-picker');
    this.btnStart = this.mustGet('btn-start') as HTMLButtonElement;

    this.conclusionOverlay = this.mustGet('conclusion-overlay');
    this.conclusionTitle = this.mustGet('conclusion-title');
    this.conclusionSummary = this.mustGet('conclusion-summary');
    this.badgesGrid = this.mustGet('badges-grid');
    this.conclusionStats = this.mustGet('conclusion-stats');
    this.transcriptList = this.mustGet('transcript-list');
    this.copyToast = this.mustGet('copy-toast');

    this.notesModal = this.mustGet('notes-modal');
    this.notesList = this.mustGet('notes-list');

    this.bindEvents();
    this.renderTopicPicker();
    this.updateMuteLabel();
  }

  private mustGet(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('card_select', 0.7);
      this.engine.startSeminar();
    });

    this.btnNextTurn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('card_select', 0.65);
      this.engine.nextTurn();
    });

    this.mustGet('btn-mute').addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    this.mustGet('btn-topics').addEventListener('click', () => {
      this.audio.playSfx('card_select', 0.6);
      this.notesModal.classList.add('hidden');
      this.engine.openTitle();
    });

    this.mustGet('btn-transcript-peek').addEventListener('click', () => {
      this.audio.playSfx('card_select', 0.6);
      this.renderNotesList();
      this.notesModal.classList.remove('hidden');
    });

    this.mustGet('btn-close-notes').addEventListener('click', () => {
      this.notesModal.classList.add('hidden');
    });

    this.mustGet('btn-replay-round').addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('card_select', 0.7);
      this.engine.startSeminar();
    });

    this.mustGet('btn-next-topic').addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('card_select', 0.7);
      this.engine.startNextTopic();
    });

    this.mustGet('btn-copy-transcript').addEventListener('click', () => {
      const text = this.engine.formatPlainTextTranscript();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => this.showCopyToast('Transcript copied to clipboard!'))
          .catch(() => this.showCopyToast('Transcript ready — use Save .txt to download.'));
      } else {
        this.showCopyToast('Use Save .txt to download your transcript.');
      }
    });

    this.mustGet('btn-download-transcript').addEventListener('click', () => {
      const text = this.engine.formatPlainTextTranscript();
      const topic = this.engine.getCurrentTopic();
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `socratic-seminar-${topic.id}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      this.showCopyToast('Saved seminar transcript (.txt)!');
    });

    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'm' || ev.key === 'M') {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteLabel();
        return;
      }

      const snap = this.engine.getSnapshot();
      if (snap.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('card_select', 0.7);
        this.engine.startSeminar();
        return;
      }

      if (snap.screen === 'playing') {
        if (snap.awaitingContinue && (ev.key === 'Enter' || ev.key === ' ')) {
          ev.preventDefault();
          this.audio.playSfx('card_select', 0.65);
          this.engine.nextTurn();
          return;
        }
        if (!snap.awaitingContinue && ['1', '2', '3', '4'].includes(ev.key)) {
          const idx = Number(ev.key) - 1;
          this.audio.unlockAndStartBgm();
          this.engine.chooseMove(idx);
        }
      }
    });
  }

  private updateMuteLabel(): void {
    this.muteLabel.textContent = this.audio.isMuted() ? 'Muted' : 'Sound On';
  }

  private showCopyToast(msg: string): void {
    this.copyToast.textContent = msg;
    window.setTimeout(() => {
      if (this.copyToast.textContent === msg) {
        this.copyToast.textContent = '';
      }
    }, 3000);
  }

  public showMoveFeedback(tag: string, message: string, kind: 'breakthrough' | 'normal' | 'shallow'): void {
    this.feedbackTag.textContent = tag;
    this.feedbackText.textContent = message;
    this.feedbackBanner.classList.remove('hidden', 'feedback-shallow', 'feedback-breakthrough');
    if (kind === 'shallow') this.feedbackBanner.classList.add('feedback-shallow');
    if (kind === 'breakthrough') this.feedbackBanner.classList.add('feedback-breakthrough');

    if (this.feedbackTimer !== null) {
      window.clearTimeout(this.feedbackTimer);
    }
    this.feedbackTimer = window.setTimeout(() => {
      this.feedbackBanner.classList.add('hidden');
    }, 4500);
  }

  public render(snapshot: SeminarSnapshot): void {
    const topic = this.engine.getCurrentTopic();

    // Toggle screens cleanly
    this.titleOverlay.classList.toggle('hidden', snapshot.screen !== 'title');
    this.hudBar.classList.toggle('hidden', snapshot.screen === 'title');
    this.claimStage.classList.toggle('hidden', snapshot.screen !== 'playing');
    this.deckDock.classList.toggle('hidden', snapshot.screen !== 'playing');
    this.conclusionOverlay.classList.toggle('hidden', snapshot.screen !== 'gameover');

    if (snapshot.screen === 'title') {
      this.renderTopicPicker();
      this.feedbackBanner.classList.add('hidden');
      return;
    }

    // Update Top HUD
    this.hudTopicBadge.textContent = topic.badge;
    this.hudTopicTitle.textContent = topic.title;
    const pct = Math.min(100, Math.round((snapshot.depth / snapshot.maxDepth) * 100));
    this.hudGaugeFill.style.width = `${pct}%`;
    this.hudDepthValue.textContent = `${snapshot.depth} / ${snapshot.maxDepth}`;
    this.hudGaugeWrap.setAttribute('aria-valuenow', String(snapshot.depth));
    this.hudDepthStage.textContent = this.depthStageLabel(snapshot.depth);
    this.notesCountBadge.textContent = String(snapshot.transcriptCount);

    if (snapshot.screen === 'playing') {
      this.renderActiveTurn(snapshot);
    } else if (snapshot.screen === 'gameover') {
      this.feedbackBanner.classList.add('hidden');
      this.notesModal.classList.add('hidden');
      this.renderConclusion(snapshot);
    }
  }

  private depthStageLabel(depth: number): string {
    if (depth >= 100) return 'Milestone';
    if (depth >= 75) return 'Synthesis';
    if (depth >= 40) return 'Probing';
    return 'Surface';
  }

  private renderTopicPicker(): void {
    const snap = this.engine.getSnapshot();
    const topics = this.engine.getTopics();
    this.topicPicker.innerHTML = '';

    topics.forEach((topic, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `topic-option${idx === snap.topicIndex ? ' selected' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(idx === snap.topicIndex));
      const completedMark = snap.completedTopics.includes(topic.id) ? ' · Completed' : '';

      btn.innerHTML = `
        <span class="topic-opt-num">${topic.badge}${completedMark}</span>
        <span class="topic-opt-name">${topic.title}</span>
        <span class="topic-opt-texts">${topic.textATitle.replace('Text A: ', '')} vs. ${topic.textBTitle.replace('Text B: ', '')}</span>
      `;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('card_select', 0.6);
        this.engine.selectTopic(idx);
      });
      this.topicPicker.appendChild(btn);
    });
  }

  private renderActiveTurn(snapshot: SeminarSnapshot): void {
    const turn = this.engine.getCurrentTurn();
    const speaker = PEERS[turn.speakerId];
    const tagMeta = CLAIM_TAG_META[turn.claimQuality];

    this.claimSpeakerDot.style.background = speaker.accentColor;
    this.claimSpeakerName.textContent = speaker.name;
    this.claimSpeakerRole.textContent = speaker.role;
    this.claimQualityTag.textContent = tagMeta.label;
    this.claimQualityTag.className = `claim-tag ${tagMeta.className}`;
    this.claimText.textContent = turn.claimText;

    const chosen = this.engine.getLastSelectedOption();
    if (snapshot.awaitingContinue && chosen) {
      const responder = PEERS[chosen.responderId];
      this.claimResponseBox.classList.remove('hidden');
      this.responseMovePill.textContent = chosen.label;
      this.responseSpeakerLabel.textContent = `${responder.name} responds:`;
      this.responseText.textContent = chosen.peerResponse;
      this.responseInsightNote.textContent = chosen.facilitatorFeedback;
      this.btnNextTurn.textContent =
        snapshot.depth >= snapshot.maxDepth ? 'View Milestone Conclusion' : 'Continue Dialogue';
    } else {
      this.claimResponseBox.classList.add('hidden');
    }

    this.deckPromptLabel.textContent =
      turn.claimQuality === 'superficial'
        ? 'Surface claim detected! Use a Gentle Nudge, Curveball Dilemma, or Probing Move:'
        : 'Choose a Socratic follow-up move to deepen the circle:';

    this.deckGrid.innerHTML = '';
    turn.options.forEach((opt, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `move-card${opt.isSpecial ? ' card-special' : ''}`;
      card.disabled = snapshot.awaitingContinue;

      const pillClass = MOVE_PILL_CLASS[opt.category];
      card.innerHTML = `
        <div class="move-card-top">
          <span class="move-type-pill ${pillClass}">${opt.label}</span>
          <span class="move-key-hint">${idx + 1}</span>
        </div>
        <span class="move-prompt-text">"${opt.prompt}"</span>
      `;
      card.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.engine.chooseMove(idx);
      });
      this.deckGrid.appendChild(card);
    });
  }

  private renderNotesList(): void {
    const entries = this.engine.getTranscript();
    this.notesList.innerHTML = '';
    if (entries.length === 0) {
      this.notesList.innerHTML = `<p class="response-note">Play a constructive Socratic move to capture your first breakthrough note.</p>`;
      return;
    }
    for (const entry of entries) {
      const div = document.createElement('div');
      div.className = 'transcript-item';
      div.innerHTML = `
        <div class="transcript-item-meta">Turn ${entry.turnNumber} · ${entry.moveLabel} (+${entry.depthGain} Depth) · ${entry.responderName}</div>
        <div class="transcript-item-quote">${entry.insightText}</div>
      `;
      this.notesList.appendChild(div);
    }
  }

  private renderConclusion(snapshot: SeminarSnapshot): void {
    const topic = this.engine.getCurrentTopic();
    this.conclusionTitle.textContent = topic.conclusionTitle;
    this.conclusionSummary.textContent = topic.conclusionSummary;

    const badgeDefs = [
      {
        name: 'Clarifier',
        count: snapshot.skills.clarify,
        desc: 'Sharpened terms & distinctions',
      },
      {
        name: 'Evidence Seeker',
        count: snapshot.skills.evidence,
        desc: 'Anchored claims in Text A/B',
      },
      {
        name: 'Assumption Prober',
        count: snapshot.skills.assumption,
        desc: 'Uncovered hidden premises',
      },
      {
        name: 'Synthesizer',
        count: snapshot.skills.connect,
        desc: 'Bridged perspectives across texts',
      },
      {
        name: 'Dilemma Catalyst',
        count: snapshot.skills.catalyst,
        desc: 'Nudged closed claims into depth',
      },
    ];

    this.badgesGrid.innerHTML = '';
    for (const b of badgeDefs) {
      const tile = document.createElement('div');
      tile.className = `badge-tile${b.count > 0 ? ' earned' : ''}`;
      const tier = b.count >= 2 ? 'Gold Tier' : b.count === 1 ? 'Earned' : 'Unexplored';
      tile.innerHTML = `
        <span class="badge-name">${b.name} (${b.count})</span>
        <span class="badge-meta">${tier} · ${b.desc}</span>
      `;
      this.badgesGrid.appendChild(tile);
    }

    this.conclusionStats.textContent = `Seminar Score: ${snapshot.score} · Breakthroughs: ${snapshot.player.breakthroughs} · Turns Guided: ${snapshot.turnsTaken} · Closed Dead-Ends Avoided: ${snapshot.skills.closed === 0 ? 'Perfect!' : `${snapshot.skills.closed} encountered`}`;

    this.transcriptList.innerHTML = '';
    const entries = this.engine.getTranscript();
    if (entries.length === 0) {
      this.transcriptList.innerHTML = `<p class="response-note">No breakthrough entries captured this round.</p>`;
    } else {
      for (const entry of entries) {
        const item = document.createElement('div');
        item.className = 'transcript-item';
        const startsWithName = entry.insightText.startsWith(entry.responderName);
        const quoteHtml = startsWithName
          ? entry.insightText
          : `<strong>${entry.responderName}:</strong> ${entry.insightText}`;
        item.innerHTML = `
          <div class="transcript-item-meta">Turn ${entry.turnNumber} · ${entry.moveLabel} (+${entry.depthGain} Depth)</div>
          <div class="transcript-item-quote">${quoteHtml}</div>
        `;
        this.transcriptList.appendChild(item);
      }
    }
  }
}
