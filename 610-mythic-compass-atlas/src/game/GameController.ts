import { loadState, saveState } from '@pillowfort/web-kit/platform';
import type { AtlasAudio } from '../audio';
import type { AtlasRenderer } from '../canvas/AtlasRenderer';
import { ARCHETYPES, STORY_CASES, THRESHOLDS } from '../data/stories';
import type {
  ArchetypeId,
  GameScreen,
  GameSnapshot,
  OwlMood,
  PlacedNode,
  SaveData,
  StoryCase,
  StoryNode,
  ThresholdId,
  ToastMessage,
} from '../types';

const SECTOR_COUNT = THRESHOLDS.length;
const SECTOR_ARC = (Math.PI * 2) / SECTOR_COUNT;
const INITIAL_TIME = 95;
const SAVE_KEY = 'mythic_compass_records_v1';

const DEFAULT_SAVE: SaveData = {
  highScore: 0,
  casesCompleted: 0,
  bestStreak: 0,
};

function shuffleArray<T>(items: T[], avoidSameFirstId?: string): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (
    arr.length > 1 &&
    avoidSameFirstId &&
    (arr[0] as unknown as { id?: string }).id === avoidSameFirstId
  ) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

function normalizeAngle(a: number): number {
  let res = a % (Math.PI * 2);
  if (res > Math.PI) res -= Math.PI * 2;
  if (res < -Math.PI) res += Math.PI * 2;
  return res;
}

export class GameController {
  private readonly renderer: AtlasRenderer;
  private readonly audio: AtlasAudio;
  private listeners = new Set<(snap: GameSnapshot) => void>();

  private screen: GameScreen = 'title';
  private paused = false;
  private score = 0;
  private highScore = 0;
  private savedBestStreak = 0;
  private savedCasesCompleted = 0;
  private lives = 3;
  private streak = 0;
  private bestStreak = 0;
  private timeRemaining = INITIAL_TIME;

  private caseIndex = 0;
  private unplacedNodes: StoryNode[] = [];
  private placedNodes: PlacedNode[] = [];
  private selectedNodeId: string | null = null;
  private selectedArchetype: ArchetypeId | null = null;
  private subversionTagged = false;

  private wheelAngle = 0;
  private targetWheelAngle = 0;
  private isWheelDragging = false;

  private owlMood: OwlMood = 'idle';
  private owlTimer = 0;

  private scrambling = false;
  private scrambleTimer = 0;
  private scrambleSeed = 0;

  private correctCount = 0;
  private mistakeCount = 0;
  private subversionsFound = 0;
  private casesCleared = 0;
  private endReason: 'victory' | 'timeout' | null = null;

  private toast: ToastMessage | null = null;
  private elapsedClock = 0;
  private timePopupSeq = 0;
  private lastTimePopup: { text: string; id: number } | null = null;
  private lastTimePopupTimer = 0;

  constructor(renderer: AtlasRenderer, audio: AtlasAudio) {
    this.renderer = renderer;
    this.audio = audio;
    this.loadCase(0, false);
    void this.hydrateSave();
  }

  private async hydrateSave(): Promise<void> {
    try {
      const data = await loadState<SaveData>(SAVE_KEY, DEFAULT_SAVE);
      if (data && typeof data === 'object') {
        this.highScore = Number.isFinite(data.highScore) ? data.highScore : 0;
        this.savedCasesCompleted = Number.isFinite(data.casesCompleted) ? data.casesCompleted : 0;
        this.savedBestStreak = Number.isFinite(data.bestStreak) ? data.bestStreak : 0;
        this.emit();
      }
    } catch {
      // Ignore storage errors
    }
  }

  private persistRecords(): void {
    this.highScore = Math.max(this.highScore, this.score);
    this.savedBestStreak = Math.max(this.savedBestStreak, this.bestStreak);
    this.savedCasesCompleted = Math.max(this.savedCasesCompleted, this.casesCleared);
    void saveState<SaveData>(SAVE_KEY, {
      highScore: this.highScore,
      casesCompleted: this.savedCasesCompleted,
      bestStreak: this.savedBestStreak,
    });
  }

  public subscribe(fn: (snap: GameSnapshot) => void): () => void {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const fn of this.listeners) {
      fn(snap);
    }
  }

  public getCurrentCase(): StoryCase {
    return STORY_CASES[Math.min(this.caseIndex, STORY_CASES.length - 1)];
  }

  public getAlignedThreshold(): ThresholdId {
    // Sector i is at TOP_ANGLE + wheelAngle + i * SECTOR_ARC.
    // The sector closest to TOP_ANGLE has wheelAngle + i * SECTOR_ARC ≈ 0 (mod 2π).
    const rawIdx = Math.round(-this.wheelAngle / SECTOR_ARC);
    const idx = ((rawIdx % SECTOR_COUNT) + SECTOR_COUNT) % SECTOR_COUNT;
    return THRESHOLDS[idx].id;
  }

  public getSnapshot(): GameSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.highScore,
      lives: this.lives,
      streak: this.streak,
      bestStreak: this.bestStreak,
      timeRemaining: Math.max(0, Math.ceil(this.timeRemaining)),
      caseIndex: this.caseIndex,
      totalCases: STORY_CASES.length,
      currentCase: this.getCurrentCase(),
      unplacedNodes: this.unplacedNodes,
      placedNodes: this.placedNodes,
      selectedNodeId: this.selectedNodeId,
      selectedArchetype: this.selectedArchetype,
      subversionTagged: this.subversionTagged,
      wheelAngle: this.wheelAngle,
      alignedThreshold: this.getAlignedThreshold(),
      owlMood: this.owlMood,
      scrambling: this.scrambling,
      scrambleSeed: this.scrambleSeed,
      muted: this.audio.isMuted(),
      correctCount: this.correctCount,
      mistakeCount: this.mistakeCount,
      subversionsFound: this.subversionsFound,
      casesCleared: this.casesCleared,
      endReason: this.endReason,
      toast: this.toast,
      lastTimePopup: this.lastTimePopup,
    };
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.screen = 'playing';
    this.paused = false;
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.bestStreak = 0;
    this.timeRemaining = INITIAL_TIME;
    this.correctCount = 0;
    this.mistakeCount = 0;
    this.subversionsFound = 0;
    this.casesCleared = 0;
    this.endReason = null;
    this.toast = null;
    this.lastTimePopup = null;
    this.owlMood = 'applaud';
    this.owlTimer = 1.1;
    this.loadCase(0, true);
    this.emit();
  }

  private loadCase(index: number, shuffle: boolean): void {
    this.caseIndex = index;
    const c = this.getCurrentCase();
    this.unplacedNodes = shuffle ? shuffleArray(c.nodes) : [...c.nodes];
    this.placedNodes = [];
    this.selectedNodeId = this.unplacedNodes[0]?.id ?? null;
    this.selectedArchetype = null;
    this.subversionTagged = false;
    this.wheelAngle = 0;
    this.targetWheelAngle = 0;
  }

  public nextCase(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    if (this.caseIndex + 1 >= STORY_CASES.length) {
      this.endReason = 'victory';
      this.screen = 'gameover';
      this.persistRecords();
      this.emit();
      return;
    }
    this.screen = 'playing';
    this.loadCase(this.caseIndex + 1, true);
    this.owlMood = 'idle';
    this.owlTimer = 0;
    this.emit();
  }

  public selectNode(nodeId: string): void {
    if (this.screen !== 'playing') return;
    if (!this.unplacedNodes.some((n) => n.id === nodeId)) return;
    this.audio.unlockAndStartBgm();
    if (this.selectedNodeId !== nodeId) {
      this.audio.playClick();
      this.selectedNodeId = nodeId;
      this.subversionTagged = false;
      this.emit();
    }
  }

  public cycleSelectedNode(delta: number): void {
    if (this.screen !== 'playing' || this.unplacedNodes.length === 0) return;
    const idx = this.unplacedNodes.findIndex((n) => n.id === this.selectedNodeId);
    const nextIdx = ((idx + delta) % this.unplacedNodes.length + this.unplacedNodes.length) % this.unplacedNodes.length;
    this.selectNode(this.unplacedNodes[nextIdx].id);
  }

  public selectArchetype(archetype: ArchetypeId): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.selectedArchetype = archetype;
    this.emit();
  }

  public toggleSubversion(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    this.subversionTagged = !this.subversionTagged;
    if (this.subversionTagged) {
      this.audio.playSubversion();
    } else {
      this.audio.playClick();
    }
    this.emit();
  }

  public toggleMute(): void {
    this.audio.unlockAndStartBgm();
    this.audio.toggleMute();
    this.emit();
  }

  public rotateWheel(deltaSectors: number): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    this.audio.playWheel();
    this.targetWheelAngle += deltaSectors * SECTOR_ARC;
    this.emit();
  }

  public rotateWheelToThreshold(threshold: ThresholdId): void {
    const idx = THRESHOLDS.findIndex((t) => t.id === threshold);
    if (idx < 0) return;
    const desired = -idx * SECTOR_ARC;
    const diff = normalizeAngle(desired - this.targetWheelAngle);
    this.targetWheelAngle += diff;
  }

  public beginWheelDrag(): void {
    this.isWheelDragging = true;
  }

  public dragWheelBy(deltaRad: number): void {
    if (this.screen !== 'playing') return;
    const prevAligned = this.getAlignedThreshold();
    this.wheelAngle += deltaRad;
    this.targetWheelAngle = this.wheelAngle;
    const nextAligned = this.getAlignedThreshold();
    if (prevAligned !== nextAligned) {
      this.audio.playWheel();
      this.emit();
    }
  }

  public endWheelDrag(): void {
    if (!this.isWheelDragging) return;
    this.isWheelDragging = false;
    // Snap cleanly to nearest sector detent
    const snapped = Math.round(this.wheelAngle / SECTOR_ARC) * SECTOR_ARC;
    this.targetWheelAngle = snapped;
    this.emit();
  }

  public attemptPlace(targetThreshold: ThresholdId, overrideNodeId?: string): boolean {
    if (this.screen !== 'playing') return false;
    this.audio.unlockAndStartBgm();

    const nodeId = overrideNodeId ?? this.selectedNodeId;
    const node = this.unplacedNodes.find((n) => n.id === nodeId);
    if (!node) return false;

    // Prevent placing onto an already-occupied sector
    if (this.placedNodes.some((p) => p.threshold === targetThreshold)) {
      this.setToast('bonus', 'Sector Already Charted', 'Choose an open star socket on the Journey Wheel.', 2.6);
      this.audio.playClick();
      this.emit();
      return false;
    }

    // Require archetype medallion selection first (gentle prompt, no penalty)
    if (!this.selectedArchetype) {
      this.setToast(
        'bonus',
        'Select an Archetype Medallion',
        'Pick one of the 5 bronze medallions below the story cards before plotting.',
        3.2,
      );
      this.audio.playClick();
      this.emit();
      return false;
    }

    // Rotate wheel gently toward the clicked/dropped sector for satisfying alignment
    this.rotateWheelToThreshold(targetThreshold);

    const thresholdOk = node.threshold === targetThreshold;
    const archetypeOk = node.archetype === this.selectedArchetype;

    if (thresholdOk && archetypeOk) {
      this.handleCorrectPlacement(node);
      return true;
    } else {
      this.handleMisplacement(node, thresholdOk, archetypeOk);
      return false;
    }
  }

  private handleCorrectPlacement(node: StoryNode): void {
    const subversionBonus = node.isSubverted && this.subversionTagged;
    this.unplacedNodes = this.unplacedNodes.filter((n) => n.id !== node.id);
    this.placedNodes.push({
      node,
      threshold: node.threshold,
      placedAt: this.elapsedClock,
      wasSubversionBonus: subversionBonus,
    });

    this.correctCount += 1;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);

    let points = 150 + Math.min(this.streak - 1, 5) * 30;
    let timeAdded = 0;

    if (subversionBonus) {
      points += 150;
      timeAdded += 6;
      this.subversionsFound += 1;
      this.audio.playSubversion();
      this.renderer.spawnSectorBurst(node.threshold, this.targetWheelAngle, this.screen, '#ff7b89', 32);
    } else {
      this.audio.playPlace();
      this.renderer.spawnSectorBurst(node.threshold, this.targetWheelAngle, this.screen, '#f2d085', 24);
    }

    if (node.isAdvanced) {
      timeAdded += 8;
    }

    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }

    if (timeAdded > 0) {
      this.addTimeBonus(timeAdded);
    }

    // Clockwork Owl applauds on streaks, subversions, or case completion!
    const completedCase = this.unplacedNodes.length === 0;
    if (completedCase || subversionBonus || this.streak >= 2) {
      this.owlMood = 'applaud';
      this.owlTimer = completedCase ? 2.8 : 1.6;
      this.renderer.spawnOwlSparkles(this.screen);
      if (completedCase) {
        this.audio.playComplete();
      } else {
        this.audio.playOwl();
      }
    }

    // Scholar's Note toast
    if (subversionBonus) {
      this.setToast(
        'subversion',
        `Subversion Caught! +${points} pts${timeAdded ? ` · +${timeAdded}s` : ''}`,
        node.scholarNote,
        4.8,
      );
    } else if (node.isSubverted && !this.subversionTagged) {
      this.setToast(
        'success',
        `Charted (+${points} pts) — Trope Was Subverted!`,
        `${node.scholarNote} (Tip: Tag the Subverted Seal for bonus points!)`,
        5.0,
      );
    } else {
      this.setToast(
        'success',
        `Scholar's Note · +${points} pts${timeAdded ? ` · +${timeAdded}s` : ''}`,
        node.scholarNote,
        4.4,
      );
    }

    // Auto-select next unplaced card
    this.selectedNodeId = this.unplacedNodes[0]?.id ?? null;
    this.selectedArchetype = null;
    this.subversionTagged = false;

    if (completedCase) {
      const c = this.getCurrentCase();
      this.casesCleared += 1;
      this.addTimeBonus(c.timeBonusOnClear);
      this.score += 300;
      this.persistRecords();
      if (this.caseIndex + 1 >= STORY_CASES.length) {
        this.endReason = 'victory';
        this.screen = 'gameover';
      } else {
        this.screen = 'case_complete';
      }
    }

    this.emit();
  }

  private handleMisplacement(node: StoryNode, thresholdOk: boolean, archetypeOk: boolean): void {
    this.mistakeCount += 1;
    this.streak = 0;
    this.audio.playScramble();

    // Mischievous Trickster Card Scramble!
    this.scrambling = true;
    this.scrambleTimer = 0.65;
    this.scrambleSeed += 1;
    if (this.unplacedNodes.length > 1) {
      this.unplacedNodes = shuffleArray(this.unplacedNodes, node.id);
      this.selectedNodeId = this.unplacedNodes[0].id;
    }

    this.owlMood = 'quizzical';
    this.owlTimer = 1.4;

    const chosenArch = ARCHETYPES.find((a) => a.id === this.selectedArchetype)?.shortLabel ?? 'Archetype';
    let diagnosis = 'Trickster Scramble!';
    if (!thresholdOk && !archetypeOk) {
      diagnosis = 'Trickster Scramble! Both Threshold & Archetype missed.';
    } else if (!thresholdOk) {
      diagnosis = `Trickster Scramble! ${chosenArch} is right, but try another Threshold.`;
    } else {
      diagnosis = 'Trickster Scramble! Right Threshold, but try another Archetype.';
    }

    this.renderer.spawnSectorBurst(this.getAlignedThreshold(), this.wheelAngle, this.screen, '#b975ff', 22);
    this.setToast('scramble', diagnosis, node.hint, 4.8);
    this.emit();
  }

  private addTimeBonus(seconds: number): void {
    this.timeRemaining += seconds;
    this.timePopupSeq += 1;
    this.lastTimePopup = { text: `+${seconds}s`, id: this.timePopupSeq };
    this.lastTimePopupTimer = 1.25;
  }

  private setToast(kind: ToastMessage['kind'], title: string, body: string, duration: number): void {
    this.toast = {
      kind,
      title,
      body,
      expiresAt: this.elapsedClock + duration,
    };
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
  }

  public step(dt: number): void {
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.elapsedClock += safeDt;

    let needsEmit = false;
    const prevAligned = this.getAlignedThreshold();

    // Gentle idle compass drift on title screen
    if (this.screen === 'title') {
      this.wheelAngle += safeDt * 0.14;
      this.targetWheelAngle = this.wheelAngle;
    } else if (!this.isWheelDragging) {
      // Smooth spring interpolation toward target angle
      const diff = this.targetWheelAngle - this.wheelAngle;
      if (Math.abs(diff) > 0.0005) {
        this.wheelAngle += diff * Math.min(1, safeDt * 11);
      } else {
        this.wheelAngle = this.targetWheelAngle;
      }
      if (this.getAlignedThreshold() !== prevAligned) {
        needsEmit = true;
      }
    }

    if (this.owlTimer > 0) {
      this.owlTimer -= safeDt;
      if (this.owlTimer <= 0) {
        this.owlTimer = 0;
        this.owlMood = 'idle';
      }
    }

    if (this.scrambleTimer > 0) {
      this.scrambleTimer -= safeDt;
      if (this.scrambleTimer <= 0) {
        this.scrambleTimer = 0;
        this.scrambling = false;
        needsEmit = true;
      }
    }

    if (this.lastTimePopupTimer > 0) {
      this.lastTimePopupTimer -= safeDt;
      if (this.lastTimePopupTimer <= 0) {
        this.lastTimePopup = null;
        needsEmit = true;
      }
    }

    if (this.toast && this.elapsedClock >= this.toast.expiresAt) {
      this.toast = null;
      needsEmit = true;
    }

    if (this.screen === 'playing' && !this.paused) {
      const prevSec = Math.ceil(this.timeRemaining);
      this.timeRemaining -= safeDt;
      const nextSec = Math.ceil(this.timeRemaining);
      if (this.timeRemaining <= 0) {
        this.timeRemaining = 0;
        this.endReason = 'timeout';
        this.screen = 'gameover';
        this.persistRecords();
        needsEmit = true;
      } else if (nextSec !== prevSec) {
        needsEmit = true;
      }
    }

    this.renderer.step(safeDt);
    this.renderer.render(this.getSnapshot());

    if (needsEmit) {
      this.emit();
    }
  }
}
