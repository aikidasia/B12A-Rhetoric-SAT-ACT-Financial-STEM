import EventEmitter from 'eventemitter3';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { MOVE_COLORS, PEERS, SEMINAR_TOPICS } from '../data/seminars';
import type {
  IdeaLink,
  MoveOption,
  PeerId,
  ScreenMode,
  SeminarSnapshot,
  SeminarTopic,
  SeminarTurn,
  SkillCounts,
  TranscriptEntry,
} from '../types';

export interface EngineEvents {
  stateChange: (snapshot: SeminarSnapshot) => void;
  moveResolved: (payload: {
    option: MoveOption;
    fromPeerId: PeerId;
    toPeerId: PeerId;
    reachedMilestone: boolean;
  }) => void;
  milestoneReached: (snapshot: SeminarSnapshot) => void;
}

interface PersistedProgress {
  completedTopics: string[];
  bestScore: number;
}

const STORAGE_KEY = 'socratic_seminar_circle_v1';
const MAX_DEPTH = 100;

export class SeminarEngine extends EventEmitter<EngineEvents> {
  private screen: ScreenMode = 'title';
  private topicIndex = 0;
  private turnIndex = 0;
  private turnsTaken = 0;
  private depth = 0;
  private score = 0;
  private awaitingContinue = false;
  private lastSelectedOption: MoveOption | null = null;
  private activeSpeakerId: PeerId = 'devon';
  private lastResponderId: PeerId | null = null;
  private links: IdeaLink[] = [];
  private transcript: TranscriptEntry[] = [];
  private skills: SkillCounts = this.emptySkills();
  private completedTopics: string[] = [];
  private paused = false;

  constructor() {
    super();
    this.activeSpeakerId = SEMINAR_TOPICS[0].turns[0].speakerId;
    void this.hydrateProgress();
  }

  private emptySkills(): SkillCounts {
    return {
      clarify: 0,
      evidence: 0,
      assumption: 0,
      connect: 0,
      catalyst: 0,
      closed: 0,
    };
  }

  private async hydrateProgress(): Promise<void> {
    try {
      const saved = await loadState<PersistedProgress>(STORAGE_KEY, {
        completedTopics: [],
        bestScore: 0,
      });
      if (saved && Array.isArray(saved.completedTopics)) {
        this.completedTopics = saved.completedTopics;
        this.emitState();
      }
    } catch {
      // Safe fallback if storage unavailable
    }
  }

  private persistProgress(): void {
    const payload: PersistedProgress = {
      completedTopics: this.completedTopics,
      bestScore: this.score,
    };
    void saveState(STORAGE_KEY, payload).catch(() => {});
  }

  public getTopics(): SeminarTopic[] {
    return SEMINAR_TOPICS;
  }

  public getCurrentTopic(): SeminarTopic {
    return SEMINAR_TOPICS[this.topicIndex] ?? SEMINAR_TOPICS[0];
  }

  public getCurrentTurn(): SeminarTurn {
    const topic = this.getCurrentTopic();
    return topic.turns[this.turnIndex % topic.turns.length];
  }

  public getLastSelectedOption(): MoveOption | null {
    return this.lastSelectedOption;
  }

  public getLinks(): IdeaLink[] {
    return this.links;
  }

  public getTranscript(): TranscriptEntry[] {
    return this.transcript;
  }

  public selectTopic(index: number): void {
    if (index < 0 || index >= SEMINAR_TOPICS.length) return;
    this.topicIndex = index;
    this.activeSpeakerId = SEMINAR_TOPICS[index].turns[0].speakerId;
    this.emitState();
  }

  public startSeminar(topicIndex?: number): void {
    if (typeof topicIndex === 'number' && topicIndex >= 0 && topicIndex < SEMINAR_TOPICS.length) {
      this.topicIndex = topicIndex;
    }
    this.screen = 'playing';
    this.turnIndex = 0;
    this.turnsTaken = 0;
    this.depth = 0;
    this.score = 0;
    this.awaitingContinue = false;
    this.lastSelectedOption = null;
    this.links = [];
    this.transcript = [];
    this.skills = this.emptySkills();
    const firstTurn = this.getCurrentTurn();
    this.activeSpeakerId = firstTurn.speakerId;
    this.lastResponderId = null;
    this.emitState();
  }

  public openTitle(): void {
    this.screen = 'title';
    this.awaitingContinue = false;
    this.lastSelectedOption = null;
    this.emitState();
  }

  public chooseMove(optionIndex: number): void {
    if (this.screen !== 'playing' || this.awaitingContinue || this.paused) return;
    const turn = this.getCurrentTurn();
    const option = turn.options[optionIndex];
    if (!option) return;

    const fromPeerId = turn.speakerId;
    const toPeerId = option.responderId;

    this.turnsTaken += 1;
    this.depth = Math.min(MAX_DEPTH, this.depth + option.depthDelta);
    this.score += option.depthDelta * 10 + (option.isBreakthrough ? 50 : 0);
    this.lastSelectedOption = option;
    this.lastResponderId = toPeerId;
    this.awaitingContinue = true;

    // Increment skill badges
    switch (option.category) {
      case 'clarify':
        this.skills.clarify += 1;
        break;
      case 'evidence':
        this.skills.evidence += 1;
        break;
      case 'assumption':
        this.skills.assumption += 1;
        break;
      case 'connect':
        this.skills.connect += 1;
        break;
      case 'nudge':
      case 'curveball':
        this.skills.catalyst += 1;
        break;
      case 'closed':
        this.skills.closed += 1;
        break;
    }

    // Add luminous idea link across the roundtable
    this.links.push({
      id: `${turn.id}-${option.id}-${this.turnsTaken}`,
      fromPeerId,
      toPeerId,
      category: option.category,
      color: MOVE_COLORS[option.category],
      isBreakthrough: option.isBreakthrough,
      isShallow: option.category === 'closed',
      progress: 0.02,
      pulsePhase: 0,
    });

    // Record constructive moments in the seminar transcript
    if (option.category !== 'closed') {
      this.transcript.push({
        turnNumber: this.turnsTaken,
        speakerName: PEERS[fromPeerId].name,
        responderName: PEERS[toPeerId].name,
        moveCategory: option.category,
        moveLabel: option.label,
        facilitatorPrompt: option.prompt,
        insightText: option.transcriptInsight ?? option.peerResponse.replace(/^"|"$/g, ''),
        depthGain: option.depthDelta,
        isBreakthrough: option.isBreakthrough,
      });
    }

    const reachedMilestone = this.depth >= MAX_DEPTH;
    this.emit('moveResolved', {
      option,
      fromPeerId,
      toPeerId,
      reachedMilestone,
    });
    this.emitState();
  }

  public nextTurn(): void {
    if (this.screen !== 'playing' || !this.awaitingContinue) return;

    if (this.depth >= MAX_DEPTH) {
      this.screen = 'gameover';
      this.awaitingContinue = false;
      const topic = this.getCurrentTopic();
      if (!this.completedTopics.includes(topic.id)) {
        this.completedTopics.push(topic.id);
      }
      this.persistProgress();
      this.emit('milestoneReached', this.getSnapshot());
      this.emitState();
      return;
    }

    const topic = this.getCurrentTopic();
    this.turnIndex = (this.turnIndex + 1) % topic.turns.length;
    this.awaitingContinue = false;
    this.lastSelectedOption = null;
    this.activeSpeakerId = this.getCurrentTurn().speakerId;
    this.lastResponderId = null;
    this.emitState();
  }

  public startNextTopic(): void {
    const nextIdx = (this.topicIndex + 1) % SEMINAR_TOPICS.length;
    this.startSeminar(nextIdx);
  }

  public formatPlainTextTranscript(): string {
    const topic = this.getCurrentTopic();
    const lines: string[] = [
      `SOCRATIC SEMINAR CIRCLE — BREAKTHROUGH TRANSCRIPT`,
      `${topic.badge}: ${topic.title}`,
      `${topic.textATitle}  |  ${topic.textBTitle}`,
      `Depth of Inquiry: ${this.depth}/${MAX_DEPTH}  |  Score: ${this.score}`,
      `------------------------------------------------------------`,
      `MILESTONE CONCLUSION: ${topic.conclusionTitle}`,
      topic.conclusionSummary,
      ``,
      `KEY BREAKTHROUGH MOMENTS:`,
    ];

    if (this.transcript.length === 0) {
      lines.push('No constructive moves recorded yet.');
    } else {
      for (const entry of this.transcript) {
        lines.push(
          `[Turn ${entry.turnNumber} · ${entry.moveLabel} (+${entry.depthGain} Depth)]`,
          `  Facilitator -> ${entry.speakerName}: "${entry.facilitatorPrompt}"`,
          `  ${entry.responderName}'s Insight: ${entry.insightText}`,
          ``
        );
      }
    }

    lines.push(
      `SKILL BADGE BREAKDOWN:`,
      `  Clarifier: ${this.skills.clarify} | Evidence Seeker: ${this.skills.evidence} | Assumption Prober: ${this.skills.assumption} | Synthesizer: ${this.skills.connect} | Dilemma Catalyst: ${this.skills.catalyst}`
    );

    return lines.join('\n');
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public getSnapshot(): SeminarSnapshot {
    const breakthroughs = this.transcript.filter((t) => t.isBreakthrough).length;
    return {
      screen: this.screen,
      score: this.score,
      depth: this.depth,
      maxDepth: MAX_DEPTH,
      topicId: this.getCurrentTopic().id,
      topicIndex: this.topicIndex,
      turnIndex: this.turnIndex,
      turnsTaken: this.turnsTaken,
      awaitingContinue: this.awaitingContinue,
      activeSpeakerId: this.activeSpeakerId,
      lastResponderId: this.lastResponderId,
      skills: { ...this.skills },
      transcriptCount: this.transcript.length,
      completedTopics: [...this.completedTopics],
      player: {
        role: 'Socratic Facilitator',
        depth: this.depth,
        breakthroughs,
      },
    };
  }

  private emitState(): void {
    this.emit('stateChange', this.getSnapshot());
  }
}
