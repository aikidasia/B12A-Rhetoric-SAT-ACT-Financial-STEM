import EventEmitter from 'eventemitter3';
import { POLICY_ROUNDS, STAKEHOLDERS } from './data/scenarios';
import type {
  BriefCard,
  BriefOutcome,
  GameScreen,
  GameSnapshot,
  PlayPhase,
  PolicyRound,
  SentimentTier,
  StakeholderId,
  StakeholderState,
  TwistEvent,
} from './types';

export interface NegotiationEvents {
  stateChanged: (snapshot: GameSnapshot) => void;
  roundReady: (round: PolicyRound, concessions: BriefCard[], evidences: BriefCard[]) => void;
  twistTriggered: (twist: TwistEvent, deltas: Partial<Record<StakeholderId, number>>) => void;
  briefResolved: (outcome: BriefOutcome) => void;
  sessionEnded: (snapshot: GameSnapshot, reason: 'consensus' | 'deadlock' | 'credibility') => void;
  selectionChanged: (concession: BriefCard | null, evidence: BriefCard | null) => void;
}

export function sentimentToTier(val: number): SentimentTier {
  if (val >= 70) return 'consensus';
  if (val >= 40) return 'undecided';
  return 'opposed';
}

function clampSentiment(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

function shuffleCards<T>(items: T[], seedOffset: number): T[] {
  const arr = [...items];
  // Deterministic-friendly light shuffle mixed with session entropy
  let s = (Date.now() ^ (seedOffset * 2654435761)) >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export class NegotiationEngine extends EventEmitter<NegotiationEvents> {
  public screen: GameScreen = 'title';
  public phase: PlayPhase = 'crafting';
  public roundIndex = 0;
  public score = 0;
  public lives = 3;
  public readonly maxLives = 3;
  public gavelCount = 0;
  public won = false;
  public endReason: 'consensus' | 'deadlock' | 'credibility' = 'consensus';

  public stakeholders: Record<StakeholderId, StakeholderState>;
  public currentConcessions: BriefCard[] = [];
  public currentEvidences: BriefCard[] = [];
  public selectedConcessionId: string | null = null;
  public selectedEvidenceId: string | null = null;
  public lastOutcome: BriefOutcome | null = null;
  public activeTwist: TwistEvent | null = null;

  constructor() {
    super();
    this.stakeholders = this.createInitialStakeholders();
  }

  private createInitialStakeholders(): Record<StakeholderId, StakeholderState> {
    const map = {} as Record<StakeholderId, StakeholderState>;
    for (const cfg of STAKEHOLDERS) {
      map[cfg.id] = {
        ...cfg,
        sentiment: cfg.initialSentiment,
        tier: sentimentToTier(cfg.initialSentiment),
      };
    }
    return map;
  }

  get currentRound(): PolicyRound {
    return POLICY_ROUNDS[Math.min(this.roundIndex, POLICY_ROUNDS.length - 1)];
  }

  getAvgConsensus(): number {
    const vals = Object.values(this.stakeholders).map((s) => s.sentiment);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }

  getConsensusSeats(): number {
    return Object.values(this.stakeholders).filter((s) => s.sentiment >= 70).length;
  }

  snapshot(): GameSnapshot {
    const st = {} as Record<StakeholderId, { sentiment: number; tier: SentimentTier }>;
    for (const [id, s] of Object.entries(this.stakeholders) as [StakeholderId, StakeholderState][]) {
      st[id] = { sentiment: s.sentiment, tier: s.tier };
    }
    return {
      screen: this.screen,
      phase: this.phase,
      roundIndex: this.roundIndex,
      totalRounds: POLICY_ROUNDS.length,
      score: this.score,
      lives: this.lives,
      maxLives: this.maxLives,
      gavelCount: this.gavelCount,
      avgConsensus: this.getAvgConsensus(),
      consensusSeats: this.getConsensusSeats(),
      won: this.won,
      player: {
        selectedConcessionId: this.selectedConcessionId,
        selectedEvidenceId: this.selectedEvidenceId,
      },
      stakeholders: st,
    };
  }

  startSession(): void {
    this.stakeholders = this.createInitialStakeholders();
    this.screen = 'playing';
    this.roundIndex = 0;
    this.score = 0;
    this.lives = this.maxLives;
    this.gavelCount = 0;
    this.won = false;
    this.lastOutcome = null;
    this.activeTwist = null;
    this.beginRound(0);
  }

  private beginRound(index: number): void {
    this.roundIndex = index;
    const round = this.currentRound;
    this.selectedConcessionId = null;
    this.selectedEvidenceId = null;
    this.currentConcessions = shuffleCards(round.concessions, index * 7 + 1);
    this.currentEvidences = shuffleCards(round.evidences, index * 7 + 3);

    if (round.twist) {
      this.phase = 'twist';
      this.activeTwist = round.twist;
      for (const [id, delta] of Object.entries(round.twist.impacts) as [StakeholderId, number][]) {
        const s = this.stakeholders[id];
        s.sentiment = clampSentiment(s.sentiment + delta);
        s.tier = sentimentToTier(s.sentiment);
      }
      this.emit('twistTriggered', round.twist, round.twist.impacts);
      this.emit('stateChanged', this.snapshot());
    } else {
      this.activeTwist = null;
      this.enterCraftingPhase();
    }
  }

  acknowledgeTwist(): void {
    if (this.screen !== 'playing' || this.phase !== 'twist') return;
    this.activeTwist = null;
    this.enterCraftingPhase();
  }

  private enterCraftingPhase(): void {
    this.phase = 'crafting';
    this.emit('roundReady', this.currentRound, this.currentConcessions, this.currentEvidences);
    this.emit('selectionChanged', null, null);
    this.emit('stateChanged', this.snapshot());
  }

  selectConcession(cardId: string): void {
    if (this.screen !== 'playing' || this.phase !== 'crafting') return;
    if (!this.currentConcessions.some((c) => c.id === cardId)) return;
    this.selectedConcessionId = cardId;
    this.emitSelection();
  }

  selectEvidence(cardId: string): void {
    if (this.screen !== 'playing' || this.phase !== 'crafting') return;
    if (!this.currentEvidences.some((c) => c.id === cardId)) return;
    this.selectedEvidenceId = cardId;
    this.emitSelection();
  }

  private emitSelection(): void {
    const c = this.currentConcessions.find((x) => x.id === this.selectedConcessionId) ?? null;
    const e = this.currentEvidences.find((x) => x.id === this.selectedEvidenceId) ?? null;
    this.emit('selectionChanged', c, e);
    this.emit('stateChanged', this.snapshot());
  }

  deliverBrief(): BriefOutcome | null {
    if (this.screen !== 'playing' || this.phase !== 'crafting') return null;
    const concession = this.currentConcessions.find((x) => x.id === this.selectedConcessionId);
    const evidence = this.currentEvidences.find((x) => x.id === this.selectedEvidenceId);
    if (!concession || !evidence) return null;

    const round = this.currentRound;
    const combinedSentence = `"${concession.text} ${evidence.text}"`;
    const deltas: Record<StakeholderId, number> = {
      vance: 0,
      morales: 0,
      chen: 0,
      okafor: 0,
    };

    let verdict: 'gavel' | 'partial' | 'pushback';
    let verdictKicker: string;
    let verdictTitle: string;
    let analysis: string;
    let credibilityDelta = 0;
    let scoreDelta = 0;
    let gavelStrike = false;

    const isStrongC = concession.quality === 'strong';
    const isStrongE = evidence.quality === 'strong';
    const isBrittle = concession.quality === 'brittle';

    if (isStrongC && isStrongE) {
      verdict = 'gavel';
      verdictKicker = 'Gavel Strike — Council Support Surges';
      verdictTitle = 'Balanced Concession & Pivot';
      analysis = round.strongFeedback;
      gavelStrike = true;
      this.gavelCount += 1;
      scoreDelta = 300;

      // Strong persuasive brief swings speaker strongly and lifts sympathetic + other undecided councilors
      deltas[round.speakerId] = 28;
      for (const id of round.sympatheticIds) {
        deltas[id] = 15;
      }
      for (const id of Object.keys(deltas) as StakeholderId[]) {
        if (deltas[id] === 0) deltas[id] = 8;
      }
    } else if (isBrittle) {
      verdict = 'pushback';
      verdictKicker = 'Order! Brittle Rhetoric Rejected';
      verdictTitle = 'All-or-Nothing Backfire';
      analysis = `${round.brittleFeedback} (${concession.feedbackTag})`;
      credibilityDelta = -1;
      scoreDelta = 0;

      deltas[round.speakerId] = -14;
      for (const id of round.sympatheticIds) {
        deltas[id] = -6;
      }
    } else if (isStrongC || isStrongE) {
      verdict = 'partial';
      verdictKicker = 'Partial Movement — Undecided Hold';
      verdictTitle = isStrongC ? 'Fair Concession, Soft Pivot' : 'Good Evidence, Missed Concession';
      const detail = isStrongC ? evidence.feedbackTag : concession.feedbackTag;
      analysis = `${round.partialFeedback} Note: ${detail}`;
      scoreDelta = 120;

      deltas[round.speakerId] = 9;
      for (const id of round.sympatheticIds) {
        deltas[id] = 5;
      }
    } else {
      verdict = 'pushback';
      verdictKicker = 'Brief Falls Flat';
      verdictTitle = 'Unpersuasive Pairing';
      analysis = `${round.weakFeedback}`;
      credibilityDelta = -1;
      scoreDelta = 25;

      deltas[round.speakerId] = -10;
      for (const id of round.sympatheticIds) {
        deltas[id] = -4;
      }
    }

    // Apply deltas
    for (const [id, delta] of Object.entries(deltas) as [StakeholderId, number][]) {
      const s = this.stakeholders[id];
      s.sentiment = clampSentiment(s.sentiment + delta);
      s.tier = sentimentToTier(s.sentiment);
    }

    this.lives = Math.max(0, this.lives + credibilityDelta);
    this.score += scoreDelta;

    const outcome: BriefOutcome = {
      roundNumber: round.roundNumber,
      policyTitle: round.policyTitle,
      combinedSentence,
      verdict,
      verdictTitle,
      verdictKicker,
      analysis,
      deltas,
      credibilityDelta,
      scoreDelta,
      gavelStrike,
    };

    this.lastOutcome = outcome;
    this.phase = 'debrief';
    this.emit('briefResolved', outcome);
    this.emit('stateChanged', this.snapshot());
    return outcome;
  }

  proceedAfterDebrief(): void {
    if (this.screen !== 'playing' || this.phase !== 'debrief') return;

    // Early loss if all Credibility Seals are lost
    if (this.lives <= 0) {
      this.finishSession('credibility');
      return;
    }

    // Advance to next round or finish session
    if (this.roundIndex + 1 < POLICY_ROUNDS.length) {
      this.beginRound(this.roundIndex + 1);
    } else {
      const avg = this.getAvgConsensus();
      const seats = this.getConsensusSeats();
      const passed = avg >= 70 || seats >= 3;
      this.finishSession(passed ? 'consensus' : 'deadlock');
    }
  }

  private finishSession(reason: 'consensus' | 'deadlock' | 'credibility'): void {
    this.screen = 'gameover';
    this.endReason = reason;
    this.won = reason === 'consensus';
    if (this.won) {
      this.score += this.lives * 100 + this.getAvgConsensus() * 5;
    }
    const snap = this.snapshot();
    this.emit('sessionEnded', snap, reason);
    this.emit('stateChanged', snap);
  }
}
