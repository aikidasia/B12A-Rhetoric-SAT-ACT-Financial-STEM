import EventEmitter from 'eventemitter3';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { AMBIENT_TICKER_ITEMS, createShiftCases } from './cases';
import type {
  ActiveCaseState,
  CaseOutcome,
  ChecklistState,
  GameScreen,
  GameSnapshot,
  SaveData,
  StoryCase,
  TickerItem,
} from './types';

export interface GameEvents {
  stateChange: () => void;
  caseLoaded: (active: ActiveCaseState) => void;
  corroborationUpdate: (success: boolean, note: string) => void;
  rivalScoop: (headline: string, burned: boolean) => void;
  verdictReady: (outcome: CaseOutcome) => void;
  shiftEnded: (outcomes: CaseOutcome[], finalTrust: number, grade: string) => void;
  tickerAdded: (item: TickerItem) => void;
  fxPopup: (text: string, color: string) => void;
}

const DEFAULT_SAVE: SaveData = {
  bestTrust: 0,
  bestGrade: '—',
  shiftsCompleted: 0,
  totalCleanReports: 0,
};

const INITIAL_TRUST = 75;
const SHIFT_DURATION_SECONDS = 240; // 4:00 newsroom deadline

export class VerificationDeskGame extends EventEmitter<GameEvents> {
  public screen: GameScreen = 'title';
  public publicTrust = INITIAL_TRUST;
  public shiftTimeRemaining = SHIFT_DURATION_SECONDS;
  public cases: StoryCase[] = [];
  public caseIndex = 0;
  public activeCase: ActiveCaseState | null = null;
  public outcomes: CaseOutcome[] = [];
  public lastOutcome: CaseOutcome | null = null;
  public ticker: TickerItem[] = [];
  public saveData: SaveData = { ...DEFAULT_SAVE };
  public paused = false;

  private tickerSeq = 1;
  private ambientTickerTimer = 0;
  private ambientIdx = 0;

  constructor() {
    super();
    this.seedAmbientTicker();
    void this.hydrateSave();
  }

  private async hydrateSave(): Promise<void> {
    this.saveData = await loadState<SaveData>('verification_desk_save_v1', { ...DEFAULT_SAVE });
    this.emit('stateChange');
  }

  private seedAmbientTicker(): void {
    this.ticker = [];
    for (const item of AMBIENT_TICKER_ITEMS.slice(0, 3)) {
      this.ticker.push({ id: this.tickerSeq++, tag: item.tag, text: item.text });
    }
  }

  public pushTicker(tag: TickerItem['tag'], text: string): void {
    const item: TickerItem = { id: this.tickerSeq++, tag, text };
    this.ticker.unshift(item);
    if (this.ticker.length > 10) this.ticker.pop();
    this.emit('tickerAdded', item);
  }

  public startShift(): void {
    this.cases = createShiftCases();
    this.caseIndex = 0;
    this.publicTrust = INITIAL_TRUST;
    this.shiftTimeRemaining = SHIFT_DURATION_SECONDS;
    this.outcomes = [];
    this.lastOutcome = null;
    this.paused = false;
    this.screen = 'playing';
    this.seedAmbientTicker();
    this.pushTicker('LIVE', 'MORNING SHIFT LIVE AT THE HARBOR LEDGER CITY DESK — DEADLINE CLOCK STARTED.');
    this.loadCase(0);
    this.emit('stateChange');
  }

  private loadCase(index: number): void {
    const c = this.cases[index];
    if (!c) {
      this.finishShift();
      return;
    }
    this.caseIndex = index;
    const active: ActiveCaseState = {
      caseData: c,
      sources: c.initialSources.map((s) => ({ ...s })),
      phrases: c.phrases.map((p) => ({ ...p })),
      photo: { ...c.photo, exif: { ...c.photo.exif } },
      audioClip: c.audioClip ? { ...c.audioClip } : undefined,
      corroborationRequested: false,
      corroborationPendingTimer: 0,
      corroborationResolved: !c.needsCorroboration,
      corroborationFailed: false,
      corroborationNote: null,
      checklist: {
        attribution: false,
        corroboration: false,
        photoVerified: false,
        neutralLanguage: false,
      },
      rivalProgress: 0,
      rivalScooped: false,
      elapsedOnCase: 0,
    };
    this.recomputeChecklist(active);
    this.activeCase = active;
    this.emit('caseLoaded', active);
    this.emit('stateChange');
  }

  public recomputeChecklist(active: ActiveCaseState = this.activeCase!): ChecklistState {
    if (!active) {
      return { attribution: false, corroboration: false, photoVerified: false, neutralLanguage: false };
    }
    const hasUnattributedPhrase = active.phrases.some((p) => !p.fixed && p.issueType === 'unattributed');
    const audioContextMissing = Boolean(
      active.audioClip && active.audioClip.isOutOfContext && !active.audioClip.contextRestored,
    );
    const hasNamedOrOfficialSource = active.sources.some(
      (s) => s.status === 'on-record' || s.status === 'official-doc',
    );

    const independentCount = active.sources.filter((s) => s.independent).length;
    const corroborationOk =
      !active.corroborationFailed &&
      (!active.caseData.needsCorroboration || (active.corroborationResolved && independentCount >= 2));

    const photoOk = active.photo.isManipulatedOrRecycled
      ? active.photo.flaggedRemoved
      : active.photo.inspected;

    const neutralOk = active.phrases.every((p) => p.fixed || p.issueType === 'unattributed');

    active.checklist = {
      attribution: hasNamedOrOfficialSource && !hasUnattributedPhrase && !audioContextMissing,
      corroboration: corroborationOk,
      photoVerified: photoOk,
      neutralLanguage: neutralOk,
    };
    return active.checklist;
  }

  public toggleEditPhrase(phraseId: string): boolean {
    if (this.screen !== 'playing' || !this.activeCase) return false;
    const p = this.activeCase.phrases.find((item) => item.id === phraseId);
    if (!p || p.fixed) return false;
    p.fixed = true;
    this.recomputeChecklist(this.activeCase);
    this.emit('stateChange');
    return true;
  }

  public inspectPhotoExif(): boolean {
    if (this.screen !== 'playing' || !this.activeCase) return false;
    if (!this.activeCase.photo.inspected) {
      this.activeCase.photo.inspected = true;
      this.recomputeChecklist(this.activeCase);
      this.emit('stateChange');
      return true;
    }
    return false;
  }

  public toggleFlagPhoto(): boolean {
    if (this.screen !== 'playing' || !this.activeCase) return false;
    this.activeCase.photo.inspected = true;
    this.activeCase.photo.flaggedRemoved = !this.activeCase.photo.flaggedRemoved;
    this.recomputeChecklist(this.activeCase);
    this.emit('stateChange');
    return true;
  }

  public inspectAudioClip(): boolean {
    if (this.screen !== 'playing' || !this.activeCase?.audioClip) return false;
    this.activeCase.audioClip.inspected = true;
    this.recomputeChecklist(this.activeCase);
    this.emit('stateChange');
    return true;
  }

  public restoreAudioContext(): boolean {
    if (this.screen !== 'playing' || !this.activeCase?.audioClip) return false;
    const clip = this.activeCase.audioClip;
    clip.inspected = true;
    if (clip.isOutOfContext && !clip.contextRestored) {
      clip.contextRestored = true;
      // Also auto-fix any phrase tied to an out-of-context quote if present
      for (const p of this.activeCase.phrases) {
        if (p.id === 'tr_p1') p.fixed = true;
      }
      this.recomputeChecklist(this.activeCase);
      this.emit('stateChange');
      return true;
    }
    return false;
  }

  /** HOLD / CORROBORATE action: costs deadline time and requests independent confirmation */
  public requestCorroboration(): boolean {
    if (this.screen !== 'playing' || !this.activeCase) return false;
    const ac = this.activeCase;
    if (ac.corroborationRequested) return false;

    ac.corroborationRequested = true;
    const cost = ac.caseData.corroborationResult.costSeconds;
    // Deduct deadline time immediately and run a crisp 1.4s verification callout timer
    this.shiftTimeRemaining = Math.max(0, this.shiftTimeRemaining - cost);
    ac.rivalProgress = Math.min(100, ac.rivalProgress + cost * ac.caseData.rivalSpeedPerSec * 0.75);
    ac.corroborationPendingTimer = 1.35;
    this.emit('fxPopup', `-${cost}s CHECKING SOURCES`, '#fbbf24');
    this.emit('stateChange');
    return true;
  }

  private resolveCorroboration(ac: ActiveCaseState): void {
    const res = ac.caseData.corroborationResult;
    ac.corroborationPendingTimer = 0;
    ac.corroborationNote = res.note;
    if (res.success) {
      ac.corroborationResolved = true;
      if (res.newSource && !ac.sources.some((s) => s.id === res.newSource!.id)) {
        ac.sources.push({ ...res.newSource });
      }
      this.pushTicker('LIVE', `DESK UPDATE: ${res.note.toUpperCase()}`);
    } else {
      ac.corroborationFailed = true;
      ac.corroborationResolved = false;
      this.pushTicker('ALERT', `CORROBORATION FAILED ON ${ac.caseData.wireCode}: NO INDEPENDENT CONFIRMATION.`);
    }
    this.recomputeChecklist(ac);
    this.emit('corroborationUpdate', res.success, res.note);
    this.emit('stateChange');
  }

  public submitDecision(decision: 'publish' | 'kill'): CaseOutcome | null {
    if (this.screen !== 'playing' || !this.activeCase) return null;
    const ac = this.activeCase;
    // If corroboration was still ticking, resolve it cleanly first
    if (ac.corroborationPendingTimer > 0) {
      this.resolveCorroboration(ac);
    }

    const c = ac.caseData;
    const beatRival = !ac.rivalScooped;
    const issuesCaught: string[] = [];
    const issuesMissed: string[] = [];
    let trustDelta = 0;
    let grade: CaseOutcome['grade'] = 'CLEAN';
    let summary = '';

    if (decision === 'publish') {
      // Check every single verification requirement
      if (c.idealDecision === 'kill') {
        // Published an unverified/fabricated rumor!
        issuesMissed.push('Published an uncorroborated anonymous rumor that failed verification.');
        if (ac.audioClip?.isOutOfContext && !ac.audioClip.contextRestored) {
          issuesMissed.push('Quoted an out-of-context audio clip.');
        }
        trustDelta = -22;
        grade = 'FLAWED';
        summary =
          'Retraction required! The anonymous tip was baseless and the audio quote was taken out of context. Single-source rumors must be killed when corroboration fails.';
        this.pushTicker('CORRECTION', c.retractionHeadline);
      } else {
        // Story is publishable if issues are cleaned up
        for (const p of ac.phrases) {
          if (p.fixed) {
            issuesCaught.push(`Edited ${p.issueType} copy to neutral attributed wording.`);
          } else {
            issuesMissed.push(p.reason);
          }
        }

        if (c.needsCorroboration) {
          if (ac.corroborationResolved) {
            issuesCaught.push('Secured a second independent on-record source before publication.');
          } else {
            issuesMissed.push('Published a single anonymous source without independent corroboration.');
          }
        } else {
          issuesCaught.push('Confirmed multiple independent on-record sources.');
        }

        if (ac.photo.isManipulatedOrRecycled) {
          if (ac.photo.flaggedRemoved) {
            issuesCaught.push('Caught and removed recycled out-of-context photo via EXIF metadata.');
          } else {
            issuesMissed.push(ac.photo.mismatchReason || 'Published a recycled out-of-context photograph.');
          }
        } else if (ac.photo.flaggedRemoved) {
          issuesMissed.push('Removed a legitimate, verified staff photograph unnecessarily.');
        } else {
          issuesCaught.push('Verified authentic photo timestamp and district metadata.');
        }

        if (ac.audioClip?.isOutOfContext) {
          if (ac.audioClip.contextRestored) {
            issuesCaught.push('Restored full on-record audio context and fair attribution.');
          } else {
            issuesMissed.push(ac.audioClip.contextIssueReason || 'Omitted critical on-record audio context.');
          }
        }

        if (issuesMissed.length === 0) {
          trustDelta = beatRival ? 12 : 8;
          grade = beatRival ? 'SCOOP_WIN' : 'CLEAN';
          summary = beatRival
            ? 'Clean, verified breaking report—and The Harbor Ledger beat FlashWire to print! Public Trust surges.'
            : 'Rock-solid verified journalism! FlashWire rushed ahead, but readers trust The Harbor Ledger for accuracy.';
          this.pushTicker('LEDGER', c.cleanHeadline);
        } else {
          trustDelta = -7 * issuesMissed.length;
          grade = 'FLAWED';
          summary = `Published with ${issuesMissed.length} verification error${issuesMissed.length > 1 ? 's' : ''}. A correction notice was issued on the wire.`;
          this.pushTicker('CORRECTION', c.retractionHeadline);
        }
      }
    } else {
      // KILL / REJECT decision
      if (c.idealDecision === 'kill') {
        trustDelta = 11;
        grade = 'KILLED_BAD';
        issuesCaught.push('Correctly spiked an unverifiable single-source rumor.');
        if (ac.audioClip?.inspected) {
          issuesCaught.push('Identified out-of-context audio manipulation.');
        }
        summary =
          'Outstanding editorial restraint! You killed a fabricated rumor before it damaged credibility—while FlashWire rushed it out and got burned.';
        this.pushTicker('LEDGER', c.cleanHeadline);
      } else {
        trustDelta = -6;
        grade = 'KILLED_GOOD';
        issuesMissed.push('Killed a verifiable breaking news story that could have been safely edited and published.');
        summary =
          'You killed a legitimate Metro Harbor story. Public Trust was protected from errors, but readers missed important verified news.';
        this.pushTicker('FLASHWIRE', c.rivalHeadline);
      }
    }

    this.publicTrust = Math.max(0, Math.min(100, this.publicTrust + trustDelta));

    const outcome: CaseOutcome = {
      caseId: c.id,
      headline: c.headline,
      decision,
      grade,
      trustDelta,
      beatRival,
      rivalBurned: ac.rivalScooped && c.rivalGetsBurned,
      issuesCaught,
      issuesMissed,
      summary,
    };

    this.outcomes.push(outcome);
    this.lastOutcome = outcome;
    this.screen = 'verdict';

    const popupColor = trustDelta >= 0 ? '#4ade80' : '#f87171';
    const popupSign = trustDelta >= 0 ? '+' : '';
    this.emit('fxPopup', `${popupSign}${trustDelta} PUBLIC TRUST`, popupColor);
    this.emit('verdictReady', outcome);
    this.emit('stateChange');
    return outcome;
  }

  public advanceToNextCase(): void {
    if (this.screen !== 'verdict') return;
    if (this.publicTrust <= 0 || this.shiftTimeRemaining <= 0 || this.caseIndex + 1 >= this.cases.length) {
      this.finishShift();
      return;
    }
    this.screen = 'playing';
    this.loadCase(this.caseIndex + 1);
  }

  private finishShift(): void {
    this.screen = 'gameover';
    this.activeCase = null;
    const grade = this.computeEditorialGrade();

    const cleanCount = this.outcomes.filter(
      (o) => o.grade === 'CLEAN' || o.grade === 'SCOOP_WIN' || o.grade === 'KILLED_BAD',
    ).length;

    const updatedSave: SaveData = {
      bestTrust: Math.max(this.saveData.bestTrust, this.publicTrust),
      bestGrade: this.publicTrust >= this.saveData.bestTrust ? grade : this.saveData.bestGrade,
      shiftsCompleted: this.saveData.shiftsCompleted + 1,
      totalCleanReports: this.saveData.totalCleanReports + cleanCount,
    };
    this.saveData = updatedSave;
    void saveState('verification_desk_save_v1', updatedSave);

    this.emit('shiftEnded', this.outcomes, this.publicTrust, grade);
    this.emit('stateChange');
  }

  public computeEditorialGrade(): string {
    const clean = this.outcomes.filter(
      (o) => o.grade === 'CLEAN' || o.grade === 'SCOOP_WIN' || o.grade === 'KILLED_BAD',
    ).length;
    if (this.publicTrust >= 90 && clean >= 5) return 'A+ PULITZER DESK';
    if (this.publicTrust >= 80 && clean >= 4) return 'A  TRUSTED EDITOR';
    if (this.publicTrust >= 65) return 'B  SOLID STANDARDS';
    if (this.publicTrust >= 45) return 'C  NEEDS FACT-CHECK';
    return 'D  CREDIBILITY CRISIS';
  }

  public update(dt: number): void {
    if (this.paused || this.screen !== 'playing' || !this.activeCase) return;
    const step = Math.min(dt, 0.25);

    this.shiftTimeRemaining = Math.max(0, this.shiftTimeRemaining - step);
    const ac = this.activeCase;
    ac.elapsedOnCase += step;

    // Corroboration resolution countdown
    if (ac.corroborationPendingTimer > 0) {
      ac.corroborationPendingTimer -= step;
      if (ac.corroborationPendingTimer <= 0) {
        this.resolveCorroboration(ac);
      }
    }

    // FlashWire rival pressure bar
    if (!ac.rivalScooped) {
      ac.rivalProgress = Math.min(100, ac.rivalProgress + ac.caseData.rivalSpeedPerSec * step);
      if (ac.rivalProgress >= 100) {
        ac.rivalScooped = true;
        const burned = ac.caseData.rivalGetsBurned;
        this.pushTicker('FLASHWIRE', ac.caseData.rivalHeadline);
        if (burned) {
          this.pushTicker(
            'CORRECTION',
            'FLASHWIRE ISSUES URGENT RETRACTION AFTER PUBLISHING UNVERIFIED CONTENT.',
          );
        }
        this.emit('rivalScoop', ac.caseData.rivalHeadline, burned);
      }
    }

    // Periodic ambient ticker chatter
    this.ambientTickerTimer += step;
    if (this.ambientTickerTimer >= 16) {
      this.ambientTickerTimer = 0;
      const item = AMBIENT_TICKER_ITEMS[this.ambientIdx % AMBIENT_TICKER_ITEMS.length];
      this.ambientIdx++;
      this.pushTicker(item.tag, item.text);
    }

    // Deadline expiry
    if (this.shiftTimeRemaining <= 0) {
      this.finishShift();
      return;
    }

    this.emit('stateChange');
  }

  /** Deterministic simulation advance for pf-playtest */
  public sim(seconds: number): void {
    const steps = Math.max(1, Math.ceil(seconds / 0.05));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.update(dt);
    }
  }

  public getSnapshot(): GameSnapshot {
    const cleanPublished = this.outcomes.filter(
      (o) => o.grade === 'CLEAN' || o.grade === 'SCOOP_WIN',
    ).length;
    const retractions = this.outcomes.filter((o) => o.grade === 'FLAWED').length;
    const goodKills = this.outcomes.filter((o) => o.grade === 'KILLED_BAD').length;
    const badKills = this.outcomes.filter((o) => o.grade === 'KILLED_GOOD').length;
    const scoopsWon = this.outcomes.filter((o) => o.grade === 'SCOOP_WIN').length;

    return {
      screen: this.screen,
      score: this.publicTrust,
      publicTrust: this.publicTrust,
      lives: Math.max(0, 3 - retractions),
      caseIndex: this.caseIndex,
      totalCases: this.cases.length || 6,
      shiftTimeRemaining: Math.round(this.shiftTimeRemaining * 10) / 10,
      rivalProgress: this.activeCase ? Math.round(this.activeCase.rivalProgress) : 0,
      corroborationResolved: Boolean(this.activeCase?.corroborationResolved),
      corroborationFailed: Boolean(this.activeCase?.corroborationFailed),
      cleanPublished,
      retractions,
      badKills,
      goodKills,
      scoopsWon,
      player: {
        activeCaseId: this.activeCase?.caseData.id ?? null,
        publicTrust: this.publicTrust,
      },
    };
  }
}
