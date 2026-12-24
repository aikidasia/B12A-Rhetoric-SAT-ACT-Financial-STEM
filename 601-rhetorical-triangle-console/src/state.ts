import EventEmitter from 'eventemitter3';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { SCENARIOS } from './data/scenarios';
import { warRoomAudio } from './audio';
import type {
  AudienceId,
  DeliveryResult,
  DialKey,
  GameScreen,
  GameSnapshot,
  RoundPhase,
  SaveProgress,
  ScenarioData,
} from './types';

export const DIAL_KEYS: DialKey[] = ['speaker', 'audience', 'purpose', 'exigence', 'context'];

const DEFAULT_PROGRESS: SaveProgress = {
  schemaVersion: 1,
  bestScore: 0,
  totalOvations: 0,
  unlockedBlueprints: [],
  completedScenarios: [],
};

export interface GameEvents {
  change: (snapshot: GameSnapshot) => void;
  reaction: (tier: 'ovation' | 'measured' | 'heckle', result: DeliveryResult) => void;
  disruption: (kind: 'news_flash' | 'rival_challenger') => void;
  dialPulse: (dial: DialKey, matched: boolean) => void;
}

export class GameController extends EventEmitter<GameEvents> {
  public screen: GameScreen = 'title';
  public phase: RoundPhase = 'calibrate';
  public score = 0;
  public lives = 3;
  public readonly maxLives = 3;
  public ovations = 0;
  public streak = 0;
  public scenarioIndex = 0;
  public paused = false;

  public selectedDials: Record<DialKey, string> = {
    speaker: '',
    audience: '',
    purpose: '',
    exigence: '',
    context: '',
  };
  public dialsLocked = false;
  public dialAccuracy = 0;

  public activeAudience: AudienceId = 'dockworkers';
  public selectedOpeningId: string | null = null;
  public selectedEvidenceId: string | null = null;

  public disruptionTriggered = false;
  public disruptionRemainingSec = 0;

  public lastResult: DeliveryResult | null = null;
  public progress: SaveProgress = { ...DEFAULT_PROGRESS };

  private unsubscribeAutoSave: (() => void) | null = null;

  constructor() {
    super();
    this.loadScenarioState(0);
    void this.hydrateProgress();
  }

  private async hydrateProgress(): Promise<void> {
    try {
      const raw = await loadState<Partial<SaveProgress>>('rtc_progress_v1', DEFAULT_PROGRESS);
      if (raw && typeof raw === 'object') {
        this.progress = {
          schemaVersion: 1,
          bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
          totalOvations: Number.isFinite(raw.totalOvations) ? Number(raw.totalOvations) : 0,
          unlockedBlueprints: Array.isArray(raw.unlockedBlueprints) ? [...raw.unlockedBlueprints] : [],
          completedScenarios: Array.isArray(raw.completedScenarios) ? [...raw.completedScenarios] : [],
        };
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({ rtc_progress_v1: this.progress }),
        { intervalMs: 12000, key: 'rtc_progress_v1' }
      );
      this.emitChange();
    } catch {
      // Keep defaults
    }
  }

  private persistProgress(): void {
    this.progress.bestScore = Math.max(this.progress.bestScore, this.score);
    void saveState('rtc_progress_v1', this.progress).catch(() => {});
  }

  public getCampaignQueue(): ScenarioData[] {
    return SCENARIOS.filter(
      (s) =>
        s.tier < 3 ||
        this.progress.unlockedBlueprints.includes(s.id) ||
        (s.blueprintUnlockOvations !== undefined && this.ovations >= s.blueprintUnlockOvations)
    );
  }

  public getScenario(): ScenarioData {
    const queue = this.getCampaignQueue();
    const idx = Math.max(0, Math.min(this.scenarioIndex, queue.length - 1));
    return queue[idx];
  }

  public startCampaign(specificScenarioId?: string): void {
    void warRoomAudio.unlockAndStart();
    warRoomAudio.playSfx('card_flip');
    this.screen = 'playing';
    this.score = 0;
    this.lives = this.maxLives;
    this.ovations = 0;
    this.streak = 0;
    this.paused = false;

    const queue = this.getCampaignQueue();
    let startIdx = 0;
    if (specificScenarioId) {
      const found = queue.findIndex((s) => s.id === specificScenarioId);
      if (found >= 0) startIdx = found;
    }
    this.loadScenarioState(startIdx);
    this.emitChange();
  }

  public loadScenarioState(index: number): void {
    const queue = this.getCampaignQueue();
    this.scenarioIndex = Math.max(0, Math.min(index, queue.length - 1));
    const s = queue[this.scenarioIndex];
    this.phase = 'calibrate';
    this.dialsLocked = false;
    this.dialAccuracy = 0;
    this.activeAudience = s.primaryAudience;
    this.selectedOpeningId = null;
    this.selectedEvidenceId = null;
    this.disruptionTriggered = false;
    this.disruptionRemainingSec = 0;
    this.lastResult = null;

    // Initialize each dial to a non-correct option so player calibrates intentionally
    for (const key of DIAL_KEYS) {
      const opts = s.dials[key];
      const nonCorrect = opts.find((o) => o.id !== s.correctDials[key]);
      this.selectedDials[key] = nonCorrect ? nonCorrect.id : opts[0].id;
    }
  }

  public cycleDial(key: DialKey, dir: 1 | -1 = 1): void {
    if (this.screen !== 'playing' || this.dialsLocked || this.phase !== 'calibrate') return;
    const s = this.getScenario();
    const opts = s.dials[key];
    const currIdx = opts.findIndex((o) => o.id === this.selectedDials[key]);
    const nextIdx = (currIdx + dir + opts.length) % opts.length;
    this.selectedDials[key] = opts[nextIdx].id;
    const matched = this.selectedDials[key] === s.correctDials[key];
    warRoomAudio.playSfx('dial_click', { rate: matched ? 1.12 : 0.96 });
    this.emit('dialPulse', key, matched);
    this.emitChange();
  }

  public setDialOption(key: DialKey, optionId: string): void {
    if (this.screen !== 'playing' || this.dialsLocked || this.phase !== 'calibrate') return;
    const s = this.getScenario();
    if (!s.dials[key].some((o) => o.id === optionId)) return;
    this.selectedDials[key] = optionId;
    const matched = optionId === s.correctDials[key];
    warRoomAudio.playSfx('dial_click', { rate: matched ? 1.12 : 0.96 });
    this.emit('dialPulse', key, matched);
    this.emitChange();
  }

  public getMatchedDialCount(): number {
    const s = this.getScenario();
    let count = 0;
    for (const key of DIAL_KEYS) {
      if (this.selectedDials[key] === s.correctDials[key]) count++;
    }
    return count;
  }

  public lockDials(): void {
    if (this.screen !== 'playing' || this.phase !== 'calibrate') return;
    const s = this.getScenario();
    this.dialsLocked = true;
    const matched = this.getMatchedDialCount();
    this.dialAccuracy = Math.round((matched / DIAL_KEYS.length) * 100);
    // Sync active audience to the audience dial they locked if valid in scenario, else primary
    const dialAud = this.selectedDials.audience as AudienceId;
    if (s.audiences.some((a) => a.id === dialAud)) {
      this.activeAudience = dialAud;
    } else {
      this.activeAudience = s.primaryAudience;
    }
    this.phase = 'draft';
    warRoomAudio.playSfx('dial_lock');
    this.emitChange();
  }

  public shiftAudience(audienceId: AudienceId): void {
    if (this.screen !== 'playing' || (this.phase !== 'draft' && this.phase !== 'disruption')) return;
    const s = this.getScenario();
    if (!s.audiences.some((a) => a.id === audienceId)) return;
    if (this.activeAudience === audienceId) return;
    this.activeAudience = audienceId;
    warRoomAudio.playSfx('audience_shift');
    this.emitChange();
  }

  public selectOpening(id: string): void {
    if (this.screen !== 'playing' || (this.phase !== 'draft' && this.phase !== 'disruption')) return;
    this.selectedOpeningId = id;
    warRoomAudio.playSfx('card_flip', { rate: 1.04 });
    this.emitChange();
  }

  public selectEvidence(id: string): void {
    if (this.screen !== 'playing' || (this.phase !== 'draft' && this.phase !== 'disruption')) return;
    this.selectedEvidenceId = id;
    warRoomAudio.playSfx('card_flip', { rate: 0.94 });
    this.emitChange();
  }

  public triggerDisruption(): void {
    if (this.screen !== 'playing' || this.disruptionTriggered) return;
    const s = this.getScenario();
    this.disruptionTriggered = true;
    this.phase = 'disruption';
    this.disruptionRemainingSec = s.disruption.timeLimitSec;
    // Shift the active hall audience to the disrupted audience so the player immediately sees the new room
    this.activeAudience = s.disruption.forcedAudience;
    warRoomAudio.playSfx('news_flash');
    this.emit('disruption', s.disruption.kind);
    this.emitChange();
  }

  public deliverAddress(): void {
    if (this.screen !== 'playing') return;
    if (this.phase === 'calibrate') {
      this.lockDials();
      return;
    }
    if (!this.selectedOpeningId || !this.selectedEvidenceId) return;

    // On first delivery attempt in draft phase, trigger the mid-session disruption!
    if (this.phase === 'draft' && !this.disruptionTriggered) {
      this.triggerDisruption();
      return;
    }

    if (this.phase !== 'disruption' && this.phase !== 'draft') return;
    this.evaluateDelivery();
  }

  private evaluateDelivery(): void {
    const s = this.getScenario();
    const targetAudience: AudienceId = this.disruptionTriggered
      ? s.disruption.forcedAudience
      : this.activeAudience;

    const opening = s.openings.find((o) => o.id === this.selectedOpeningId) ?? s.openings[0];
    const evidence = s.evidences.find((e) => e.id === this.selectedEvidenceId) ?? s.evidences[0];

    let openingPts = 0;
    if (opening.bestFor === targetAudience) openingPts = 50;
    else if (opening.secondaryFor === targetAudience) openingPts = 25;

    let evidencePts = 0;
    if (evidence.bestFor === targetAudience) evidencePts = 50;
    else if (evidence.secondaryFor === targetAudience) evidencePts = 25;

    const draftScorePct = openingPts + evidencePts;
    // Penalize slightly if player manually shifted away from the disrupted audience
    const audiencePenalty =
      this.disruptionTriggered && this.activeAudience !== targetAudience ? 15 : 0;

    const alignmentPct = Math.max(
      0,
      Math.min(100, Math.round(this.dialAccuracy * 0.35 + draftScorePct * 0.65) - audiencePenalty)
    );

    const audName = s.audiences.find((a) => a.id === targetAudience)?.name ?? targetAudience;
    let tier: 'ovation' | 'measured' | 'heckle';
    let pointsEarned = 0;
    let headline = '';
    let quote = '';
    let explanation = '';
    let unlockedBlueprintTitle: string | undefined;

    if (alignmentPct >= 85) {
      tier = 'ovation';
      this.ovations += 1;
      this.streak += 1;
      const speedBonus = this.disruptionTriggered ? Math.round(this.disruptionRemainingSec * 12) : 0;
      pointsEarned = 400 + alignmentPct * 4 + this.streak * 75 + speedBonus;
      this.score += pointsEarned;
      headline = 'STANDING OVATION';
      quote = s.ovationQuote;
      explanation = `${opening.feedbackHit} ${evidence.feedbackHit}`;

      if (!this.progress.completedScenarios.includes(s.id)) {
        this.progress.completedScenarios.push(s.id);
      }
      this.progress.totalOvations += 1;

      // Check high-tier blueprint unlocks
      for (const bp of SCENARIOS) {
        if (
          bp.tier === 3 &&
          bp.blueprintUnlockOvations !== undefined &&
          this.ovations >= bp.blueprintUnlockOvations &&
          !this.progress.unlockedBlueprints.includes(bp.id)
        ) {
          this.progress.unlockedBlueprints.push(bp.id);
          unlockedBlueprintTitle = bp.title;
        }
      }

      warRoomAudio.playSfx('ovation');
      if (unlockedBlueprintTitle) {
        setTimeout(() => warRoomAudio.playSfx('blueprint_unlock'), 450);
      }
    } else if (alignmentPct >= 60) {
      tier = 'measured';
      this.streak = 0;
      pointsEarned = 180 + alignmentPct * 2;
      this.score += pointsEarned;
      headline = 'MEASURED RECEPTION';
      quote = s.editorialCritiques[targetAudience] || 'POLITE APPLAUSE · MIXED REVIEWS';
      const openNote = opening.bestFor === targetAudience ? opening.feedbackHit : opening.feedbackMiss;
      const evNote = evidence.bestFor === targetAudience ? evidence.feedbackHit : evidence.feedbackMiss;
      explanation = `Audience (${audName}) wanted tighter alignment: ${openNote} ${evNote}`;
      if (!this.progress.completedScenarios.includes(s.id)) {
        this.progress.completedScenarios.push(s.id);
      }
      warRoomAudio.playSfx('dial_lock', { rate: 0.85 });
    } else {
      tier = 'heckle';
      this.streak = 0;
      this.lives = Math.max(0, this.lives - 1);
      pointsEarned = 40;
      this.score += pointsEarned;
      headline = 'HECKLER OUTBURST & EDITORIAL CRITIQUE';
      quote = `${s.hecklerQuotes[targetAudience]}  —  ${s.editorialCritiques[targetAudience]}`;
      const openNote = opening.bestFor === targetAudience ? opening.feedbackHit : opening.feedbackMiss;
      const evNote = evidence.bestFor === targetAudience ? evidence.feedbackHit : evidence.feedbackMiss;
      explanation = `Missed core values of ${audName}: ${openNote} ${evNote}`;
      warRoomAudio.playSfx('heckle');
    }

    this.lastResult = {
      alignmentPct,
      dialScorePct: this.dialAccuracy,
      draftScorePct,
      tier,
      pointsEarned,
      headline,
      quote,
      explanation,
      unlockedBlueprintTitle,
    };

    this.phase = 'result';
    this.persistProgress();
    this.emit('reaction', tier, this.lastResult);
    this.emitChange();
  }

  public advanceAfterResult(): void {
    if (this.screen !== 'playing' || this.phase !== 'result') return;
    if (this.lives <= 0) {
      this.screen = 'gameover';
      this.persistProgress();
      this.emitChange();
      return;
    }

    const queue = this.getCampaignQueue();
    if (this.scenarioIndex + 1 < queue.length) {
      warRoomAudio.playSfx('card_flip');
      this.loadScenarioState(this.scenarioIndex + 1);
    } else {
      this.screen = 'victory';
      this.persistProgress();
      warRoomAudio.playSfx('ovation');
    }
    this.emitChange();
  }

  public retryCurrentBriefing(): void {
    if (this.screen !== 'playing' || this.lives <= 0) return;
    warRoomAudio.playSfx('card_flip');
    this.loadScenarioState(this.scenarioIndex);
    this.emitChange();
  }

  public step(dtSeconds: number): void {
    if (this.paused || this.screen !== 'playing') return;
    if (this.phase === 'disruption' && this.disruptionRemainingSec > 0) {
      this.disruptionRemainingSec = Math.max(0, this.disruptionRemainingSec - dtSeconds);
      if (this.disruptionRemainingSec <= 0) {
        // Time expired during disruption: auto-deliver current speech
        this.evaluateDelivery();
      } else {
        this.emitChange();
      }
    }
  }

  public computeFulcrumTilt(): number {
    const s = this.getScenario();
    if (this.phase === 'calibrate') {
      // Tilt smoothly based on miscalibrated dials
      const matched = this.getMatchedDialCount();
      if (matched === DIAL_KEYS.length) return 0;
      const err = (DIAL_KEYS.length - matched) / DIAL_KEYS.length;
      const dir = this.selectedDials.speaker === s.correctDials.speaker ? 1 : -1;
      return Math.max(-0.85, Math.min(0.85, dir * err * 0.78));
    }

    if (this.phase === 'result' && this.lastResult) {
      if (this.lastResult.tier === 'ovation') return 0;
      if (this.lastResult.tier === 'measured') return 0.24;
      return -0.78;
    }

    // In draft or disruption: fulcrum reflects live alignment with activeAudience!
    const opening = s.openings.find((o) => o.id === this.selectedOpeningId);
    const evidence = s.evidences.find((e) => e.id === this.selectedEvidenceId);

    let leftWeight = 0;
    if (!opening) leftWeight = -0.35;
    else if (opening.bestFor === this.activeAudience) leftWeight = 0;
    else if (opening.secondaryFor === this.activeAudience) leftWeight = -0.22;
    else leftWeight = -0.52;

    let rightWeight = 0;
    if (!evidence) rightWeight = 0.35;
    else if (evidence.bestFor === this.activeAudience) rightWeight = 0;
    else if (evidence.secondaryFor === this.activeAudience) rightWeight = 0.22;
    else rightWeight = 0.52;

    if (!opening && !evidence) return -0.38;
    if (leftWeight === 0 && rightWeight === 0) return 0;
    return Math.max(-0.85, Math.min(0.85, leftWeight + rightWeight + (leftWeight !== 0 && rightWeight !== 0 ? -0.18 : 0)));
  }

  public computeResonance(): number {
    const s = this.getScenario();
    if (this.phase === 'calibrate') {
      return this.getMatchedDialCount() / DIAL_KEYS.length;
    }
    if (this.phase === 'result' && this.lastResult) {
      return this.lastResult.alignmentPct / 100;
    }
    const opening = s.openings.find((o) => o.id === this.selectedOpeningId);
    const evidence = s.evidences.find((e) => e.id === this.selectedEvidenceId);
    let draftScore = 0;
    if (opening) {
      draftScore += opening.bestFor === this.activeAudience ? 0.5 : opening.secondaryFor === this.activeAudience ? 0.25 : 0.05;
    }
    if (evidence) {
      draftScore += evidence.bestFor === this.activeAudience ? 0.5 : evidence.secondaryFor === this.activeAudience ? 0.25 : 0.05;
    }
    return Math.min(1, (this.dialAccuracy / 100) * 0.35 + draftScore * 0.65);
  }

  public getRank(): string {
    if (this.ovations >= 4) return 'Chief Speechwriter';
    if (this.ovations >= 2) return 'Senior Strategist';
    if (this.ovations >= 1) return 'Lead Rhetorician';
    return 'Editorial Fellow';
  }

  public getSnapshot(): GameSnapshot {
    const s = this.getScenario();
    return {
      screen: this.screen,
      phase: this.phase,
      score: this.score,
      lives: this.lives,
      maxLives: this.maxLives,
      ovations: this.ovations,
      streak: this.streak,
      scenarioIndex: this.scenarioIndex,
      scenarioId: s.id,
      scenarioTitle: s.title,
      activeAudience: this.activeAudience,
      dialsLocked: this.dialsLocked,
      dialAccuracy: this.dialAccuracy,
      fulcrumTilt: this.computeFulcrumTilt(),
      resonance: this.computeResonance(),
      disruptionActive: this.phase === 'disruption',
      disruptionRemainingSec: Math.round(this.disruptionRemainingSec * 10) / 10,
      player: {
        rank: this.getRank(),
        credibility: this.lives,
        unlockedBlueprints: this.progress.unlockedBlueprints.length,
      },
    };
  }

  private emitChange(): void {
    this.emit('change', this.getSnapshot());
  }

  public dispose(): void {
    this.unsubscribeAutoSave?.();
  }
}
