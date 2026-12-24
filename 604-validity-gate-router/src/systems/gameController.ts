import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { ARGUMENT_BANK, getShiftConfig } from '../data/arguments';
import type { BenchScene } from '../scenes/BenchScene';
import type {
  ArgumentItem,
  CircuitType,
  DeductiveVerdict,
  FeedbackInfo,
  GameMode,
  GameStateSnapshot,
  InductiveVerdict,
  SaveData,
  ScreenState,
  StepPhase,
} from '../types';
import type { LabSound } from './sound';

const SAVE_KEY = 'validity_gate_router_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  highestShift: 1,
  totalProcessed: 0,
  totalCorrect: 0,
};

export class GameController {
  private scene: BenchScene;
  private sound: LabSound;

  private screen: ScreenState = 'title';
  private mode: GameMode = 'shift';
  private shift = 1;
  private score = 0;
  private streak = 0;
  private multiplier = 1;
  private lives = 3;
  private readonly maxLives = 3;
  private processed = 0;
  private shiftCorrect = 0;
  private shiftTarget = 6;
  private bypassCharges = 3;
  private readonly maxBypassCharges = 3;
  private phase: StepPhase = 'route';
  private activeCircuit: CircuitType | 'bus' | 'sandbox' = 'bus';

  private saveData: SaveData = { ...DEFAULT_SAVE };
  private deck: ArgumentItem[] = [];
  private currentArg: ArgumentItem | null = null;
  private feedback: FeedbackInfo | null = null;

  private packetTimer = 0;
  private speedWindowSec = 14;
  private paused = false;
  private isTouch = false;

  // Gamepad edge-trigger state
  private prevGamepadButtons: boolean[] = [];
  private rafId = 0;
  private lastTickMs = 0;
  private unsubscribeAutoSave?: () => void;

  // Cached DOM references
  private elTitleOverlay!: HTMLElement;
  private elHudBar!: HTMLElement;
  private elBenchPanel!: HTMLElement;
  private elModalOverlay!: HTMLElement;

  private elHudShift!: HTMLElement;
  private elHudProgress!: HTMLElement;
  private elHudScore!: HTMLElement;
  private elHudMultiplier!: HTMLElement;
  private elHudShields!: HTMLElement;
  private elMuteBtn!: HTMLButtonElement;
  private elMenuBtn!: HTMLButtonElement;

  private elTitleRecord!: HTMLElement;
  private elStartShiftBtn!: HTMLButtonElement;
  private elStartEndlessBtn!: HTMLButtonElement;

  private elPhaseBadge!: HTMLElement;
  private elSpeedBarFill!: HTMLElement;
  private elSpeedBonusText!: HTMLElement;
  private elPremisesList!: HTMLElement;
  private elConclusionText!: HTMLElement;
  private elInductiveTelemetry!: HTMLElement;
  private elActionArea!: HTMLElement;
  private elFeedbackArea!: HTMLElement;

  private elModalTitle!: HTMLElement;
  private elModalSubtitle!: HTMLElement;
  private elModalStats!: HTMLElement;
  private elModalPrimaryBtn!: HTMLButtonElement;
  private elModalSecondaryBtn!: HTMLButtonElement;

  constructor(scene: BenchScene, sound: LabSound) {
    this.scene = scene;
    this.sound = sound;
    this.isTouch =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)')?.matches || 'ontouchstart' in window);
  }

  public async init(): Promise<void> {
    this.bindDom();
    this.bindEvents();
    await this.hydrateSave();

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        [SAVE_KEY]: this.buildSaveSnapshot(),
      }),
      { intervalMs: 12000 },
    );

    this.registerWindowHandle();
    this.renderAll();

    this.lastTickMs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTickMs) / 1000));
      this.lastTickMs = now;
      if (!this.paused) {
        this.updateTimer(dt);
        this.pollGamepad();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private async hydrateSave(): Promise<void> {
    try {
      const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        this.saveData = {
          schemaVersion: 1,
          highScore: Number.isFinite(raw.highScore) ? Math.max(0, raw.highScore!) : 0,
          bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, raw.bestStreak!) : 0,
          highestShift: Number.isFinite(raw.highestShift) ? Math.max(1, raw.highestShift!) : 1,
          totalProcessed: Number.isFinite(raw.totalProcessed)
            ? Math.max(0, raw.totalProcessed!)
            : 0,
          totalCorrect: Number.isFinite(raw.totalCorrect) ? Math.max(0, raw.totalCorrect!) : 0,
        };
      }
    } catch {
      this.saveData = { ...DEFAULT_SAVE };
    }
  }

  private buildSaveSnapshot(): SaveData {
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    this.saveData.bestStreak = Math.max(this.saveData.bestStreak, this.streak);
    this.saveData.highestShift = Math.max(this.saveData.highestShift, this.shift);
    return { ...this.saveData };
  }

  private persistSave(): void {
    const snap = this.buildSaveSnapshot();
    void saveState(SAVE_KEY, snap);
  }

  private bindDom(): void {
    const req = <T extends HTMLElement>(id: string): T => {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el as T;
    };

    this.elTitleOverlay = req('title-overlay');
    this.elHudBar = req('hud-bar');
    this.elBenchPanel = req('bench-panel');
    this.elModalOverlay = req('modal-overlay');

    this.elHudShift = req('hud-shift');
    this.elHudProgress = req('hud-progress');
    this.elHudScore = req('hud-score');
    this.elHudMultiplier = req('hud-multiplier');
    this.elHudShields = req('hud-shields');
    this.elMuteBtn = req<HTMLButtonElement>('btn-mute');
    this.elMenuBtn = req<HTMLButtonElement>('btn-menu');

    this.elTitleRecord = req('title-record');
    this.elStartShiftBtn = req<HTMLButtonElement>('start-btn');
    this.elStartEndlessBtn = req<HTMLButtonElement>('endless-btn');

    this.elPhaseBadge = req('phase-badge');
    this.elSpeedBarFill = req('speed-bar-fill');
    this.elSpeedBonusText = req('speed-bonus-text');
    this.elPremisesList = req('premises-list');
    this.elConclusionText = req('conclusion-text');
    this.elInductiveTelemetry = req('inductive-telemetry');
    this.elActionArea = req('action-area');
    this.elFeedbackArea = req('feedback-area');

    this.elModalTitle = req('modal-title');
    this.elModalSubtitle = req('modal-subtitle');
    this.elModalStats = req('modal-stats');
    this.elModalPrimaryBtn = req<HTMLButtonElement>('modal-primary-btn');
    this.elModalSecondaryBtn = req<HTMLButtonElement>('modal-secondary-btn');
  }

  private bindEvents(): void {
    const unlockGesture = () => {
      this.sound.unlockAndStartBgm();
    };
    window.addEventListener('pointerdown', unlockGesture, { passive: true });
    window.addEventListener('keydown', unlockGesture, { passive: true });

    this.elStartShiftBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.startNewGame('shift');
    });

    this.elStartEndlessBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.startNewGame('endless');
    });

    this.elMuteBtn.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.updateMuteButton(muted);
    });

    this.elMenuBtn.addEventListener('click', () => {
      this.sound.playClick();
      this.returnToTitle();
    });

    this.elModalPrimaryBtn.addEventListener('click', () => {
      this.sound.playClick();
      if (this.screen === 'shift_clear') {
        this.startShift(this.shift + 1);
      } else {
        this.startNewGame(this.mode);
      }
    });

    this.elModalSecondaryBtn.addEventListener('click', () => {
      this.sound.playClick();
      this.returnToTitle();
    });

    // Delegate clicks inside action & feedback areas
    this.elActionArea.addEventListener('click', (e) => {
      const target = (e.target as HTMLElement).closest('button[data-action]') as HTMLButtonElement | null;
      if (!target || target.disabled) return;
      this.handleAction(target.dataset.action || '');
    });

    this.elFeedbackArea.addEventListener('click', (e) => {
      const target = (e.target as HTMLElement).closest('button[data-action]') as HTMLButtonElement | null;
      if (!target) return;
      if (target.dataset.action === 'next') {
        this.sound.playClick();
        this.advanceAfterFeedback();
      }
    });

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();

      if (key === 'm') {
        const muted = this.sound.toggleMute();
        this.updateMuteButton(muted);
        return;
      }

      if (this.screen === 'title') {
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          this.sound.unlockAndStartBgm();
          this.sound.playClick();
          this.startNewGame('shift');
        }
        return;
      }

      if (this.screen === 'shift_clear' || this.screen === 'gameover') {
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          this.elModalPrimaryBtn.click();
        }
        return;
      }

      if (this.screen !== 'playing') return;

      if (this.phase === 'route') {
        if (key === '1' || key === 'arrowup' || key === 'w') {
          e.preventDefault();
          this.handleAction('route:deductive');
        } else if (key === '2' || key === 'arrowdown' || key === 's') {
          e.preventDefault();
          this.handleAction('route:inductive');
        } else if (key === 'b' || key === ' ') {
          e.preventDefault();
          this.handleAction('bypass');
        }
      } else if (this.phase === 'deductive_eval') {
        if (key === '1') {
          this.handleAction('ded:valid_sound');
        } else if (key === '2') {
          this.handleAction('ded:valid_unsound');
        } else if (key === '3') {
          this.handleAction('ded:invalid');
        } else if (key === 'b') {
          this.handleAction('bypass');
        }
      } else if (this.phase === 'inductive_eval') {
        if (key === '1') {
          this.handleAction('ind:strong');
        } else if (key === '2') {
          this.handleAction('ind:hasty');
        } else if (key === 'b') {
          this.handleAction('bypass');
        }
      } else if (this.phase === 'feedback') {
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          this.sound.playClick();
          this.advanceAfterFeedback();
        }
      }
    });
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const cur = Boolean(pad.buttons[idx]?.pressed);
      const prev = Boolean(this.prevGamepadButtons[idx]);
      return cur && !prev;
    };

    if (this.screen === 'title' && (pressed(0) || pressed(9))) {
      this.sound.unlockAndStartBgm();
      this.startNewGame('shift');
    } else if ((this.screen === 'shift_clear' || this.screen === 'gameover') && pressed(0)) {
      this.elModalPrimaryBtn.click();
    } else if (this.screen === 'playing') {
      if (this.phase === 'route') {
        if (pressed(12) || pressed(3)) this.handleAction('route:deductive');
        else if (pressed(13) || pressed(0)) this.handleAction('route:inductive');
        else if (pressed(2) || pressed(1)) this.handleAction('bypass');
      } else if (this.phase === 'deductive_eval') {
        if (pressed(0)) this.handleAction('ded:valid_sound');
        else if (pressed(2)) this.handleAction('ded:valid_unsound');
        else if (pressed(1)) this.handleAction('ded:invalid');
      } else if (this.phase === 'inductive_eval') {
        if (pressed(0)) this.handleAction('ind:strong');
        else if (pressed(1)) this.handleAction('ind:hasty');
      } else if (this.phase === 'feedback') {
        if (pressed(0) || pressed(9)) this.advanceAfterFeedback();
      }
    }

    this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
  }

  private updateMuteButton(muted: boolean): void {
    this.elMuteBtn.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
    this.elMuteBtn.classList.toggle('is-muted', muted);
  }

  public startNewGame(mode: GameMode): void {
    this.mode = mode;
    this.score = 0;
    this.streak = 0;
    this.multiplier = 1;
    this.lives = this.maxLives;
    this.bypassCharges = this.maxBypassCharges;
    this.startShift(1);
  }

  private startShift(shiftNum: number): void {
    this.shift = shiftNum;
    const cfg = getShiftConfig(shiftNum);
    this.shiftTarget = this.mode === 'shift' ? cfg.targetCount : 999;
    this.speedWindowSec = cfg.speedWindowSec;
    this.processed = 0;
    this.shiftCorrect = 0;
    this.lives = this.maxLives;
    this.bypassCharges = this.maxBypassCharges;
    this.screen = 'playing';
    this.feedback = null;

    this.deck = this.buildShuffledDeck(cfg.allowedTiers);
    this.loadNextArgument();
    this.renderAll();
  }

  private buildShuffledDeck(allowedTiers: Array<1 | 2 | 3>): ArgumentItem[] {
    const pool = ARGUMENT_BANK.filter((item) => allowedTiers.includes(item.tier));
    const ded = pool.filter((a) => a.circuit === 'deductive');
    const ind = pool.filter((a) => a.circuit === 'inductive');
    this.shuffle(ded);
    this.shuffle(ind);

    // Interleave deductive and inductive roughly evenly with slight randomness
    const combined: ArgumentItem[] = [];
    const maxLen = Math.max(ded.length, ind.length);
    for (let i = 0; i < maxLen; i++) {
      const pair: ArgumentItem[] = [];
      if (ded[i]) pair.push(ded[i]);
      if (ind[i]) pair.push(ind[i]);
      if (Math.random() < 0.5) pair.reverse();
      combined.push(...pair);
    }
    return combined;
  }

  private shuffle<T>(arr: T[]): void {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  private loadNextArgument(): void {
    if (this.deck.length === 0) {
      const cfg = getShiftConfig(this.shift);
      this.deck = this.buildShuffledDeck(cfg.allowedTiers);
    }
    this.currentArg = this.deck.shift() || ARGUMENT_BANK[0];
    this.phase = 'route';
    this.activeCircuit = 'bus';
    this.feedback = null;
    this.packetTimer = 0;

    this.scene.presentNewPacket();
    this.renderAll();
  }

  private handleAction(action: string): void {
    if (this.screen !== 'playing' || !this.currentArg) return;

    if (action === 'bypass') {
      this.triggerEmergencyBypass();
      return;
    }

    if (this.phase === 'route' && action.startsWith('route:')) {
      const chosen = action.split(':')[1] as CircuitType;
      this.evaluateRoute(chosen);
      return;
    }

    if (this.phase === 'deductive_eval' && action.startsWith('ded:')) {
      const verdict = action.split(':')[1] as DeductiveVerdict;
      this.evaluateDeductive(verdict);
      return;
    }

    if (this.phase === 'inductive_eval' && action.startsWith('ind:')) {
      const verdict = action.split(':')[1] as InductiveVerdict;
      this.evaluateInductive(verdict);
    }
  }

  private evaluateRoute(chosen: CircuitType): void {
    if (!this.currentArg) return;

    if (chosen === this.currentArg.circuit) {
      this.activeCircuit = chosen;
      this.sound.playRoute(chosen);

      if (chosen === 'deductive') {
        this.phase = 'deductive_eval';
        this.scene.routePacket('deductive');
      } else {
        this.phase = 'inductive_eval';
        const conf = this.currentArg.inductiveMetrics?.confidence ?? 50;
        this.scene.routePacket('inductive', conf);
        this.sound.playNeedleSweep(conf);
      }
      this.renderAll();
    } else {
      // Routing error
      this.registerError(
        true,
        chosen === 'deductive' ? 'MISROUTED TO DEDUCTIVE' : 'MISROUTED TO INDUCTIVE',
        this.currentArg.circuit === 'deductive'
          ? `This argument uses top-down formal rules (${this.currentArg.tag}), so it belongs in the Deductive Circuit.`
          : `This argument generalizes from sample observations (${this.currentArg.tag}), so it belongs in the Inductive Circuit.`,
      );
    }
  }

  private evaluateDeductive(verdict: DeductiveVerdict): void {
    if (!this.currentArg) return;
    const expected = this.currentArg.deductiveVerdict;

    if (verdict === expected) {
      const validityPass = expected !== 'invalid';
      const soundnessPass = expected === 'valid_sound';
      this.scene.showCorrectOutcome('deductive', { validityPass, soundnessPass });
      this.registerCorrect(
        expected === 'valid_sound'
          ? 'VALID & SOUND · GATE CLEARED'
          : expected === 'valid_unsound'
            ? 'VALID, UNSOUND · FLAGGED'
            : 'INVALID FORM · BLOCKED',
      );
    } else {
      const expectedLabel =
        expected === 'valid_sound'
          ? 'Valid & Sound'
          : expected === 'valid_unsound'
            ? 'Valid, Unsound'
            : 'Invalid';
      this.registerError(
        false,
        `GATE FAULT · EXPECTED ${expectedLabel.toUpperCase()}`,
        this.currentArg.explanation,
      );
    }
  }

  private evaluateInductive(verdict: InductiveVerdict): void {
    if (!this.currentArg) return;
    const expected = this.currentArg.inductiveVerdict;

    if (verdict === expected) {
      this.scene.showCorrectOutcome('inductive', { cogencyPass: expected === 'strong' });
      this.registerCorrect(
        expected === 'strong' ? 'STRONG / COGENT · VERIFIED' : 'HASTY / BIASED · QUARANTINED',
      );
    } else {
      const expectedLabel = expected === 'strong' ? 'Strong / Cogent' : 'Hasty / Biased';
      this.registerError(
        false,
        `GAUGE FAULT · EXPECTED ${expectedLabel.toUpperCase()}`,
        this.currentArg.explanation,
      );
    }
  }

  private triggerEmergencyBypass(): void {
    if (this.bypassCharges <= 0 || !this.currentArg) return;
    if (this.phase !== 'route' && this.phase !== 'deductive_eval' && this.phase !== 'inductive_eval') {
      return;
    }

    this.bypassCharges -= 1;
    this.activeCircuit = 'sandbox';
    this.sound.playBypass();
    this.scene.showBypassOutcome();
    this.vibrate(15);

    this.phase = 'feedback';
    this.feedback = {
      outcome: 'bypass',
      title: 'SANDBOX BUFFER ENGAGED',
      tag: this.currentArg.tag,
      detail: `Packet safely diverted without breaking your x${this.multiplier} chain. (${this.currentArg.explanation})`,
      pointsAwarded: 0,
      speedBonus: 0,
    };
    this.renderAll();
  }

  private computeSpeedBonus(): number {
    const ratio = Math.max(0, 1 - this.packetTimer / this.speedWindowSec);
    return Math.round(ratio * 15) * 10; // 0..150 in steps of 10
  }

  private registerCorrect(title: string): void {
    if (!this.currentArg) return;

    this.streak += 1;
    this.multiplier = Math.min(5, 1 + Math.floor(this.streak / 2));
    const basePoints = 100 * this.multiplier;
    const speedBonus = this.computeSpeedBonus();
    const total = basePoints + speedBonus;

    this.score += total;
    this.processed += 1;
    this.shiftCorrect += 1;
    this.saveData.totalProcessed += 1;
    this.saveData.totalCorrect += 1;

    // Recharge 1 Emergency Bypass every 5-streak
    if (this.streak > 0 && this.streak % 5 === 0 && this.bypassCharges < this.maxBypassCharges) {
      this.bypassCharges += 1;
    }
    // In Endless mode, repair 1 shield every 8-streak
    if (this.mode === 'endless' && this.streak > 0 && this.streak % 8 === 0 && this.lives < this.maxLives) {
      this.lives += 1;
    }

    this.sound.playValid(this.streak);
    this.vibrate(12);
    this.persistSave();

    this.phase = 'feedback';
    this.feedback = {
      outcome: 'correct',
      title,
      tag: this.currentArg.tag,
      detail: this.currentArg.explanation,
      pointsAwarded: total,
      speedBonus,
    };
    this.renderAll();
  }

  private registerError(atRouter: boolean, title: string, detail: string): void {
    if (!this.currentArg) return;

    this.streak = 0;
    this.multiplier = 1;
    this.lives = Math.max(0, this.lives - 1);
    this.saveData.totalProcessed += 1;

    this.scene.showErrorOutcome(atRouter);
    this.sound.playError();
    this.vibrate(30);
    this.persistSave();

    this.phase = 'feedback';
    this.feedback = {
      outcome: 'error',
      title,
      tag: this.currentArg.tag,
      detail,
      pointsAwarded: 0,
      speedBonus: 0,
    };
    this.renderAll();
  }

  private advanceAfterFeedback(): void {
    if (this.lives <= 0) {
      this.screen = 'gameover';
      this.sound.playGameOver();
      this.persistSave();
      this.renderAll();
      return;
    }

    if (this.mode === 'shift' && this.processed >= this.shiftTarget) {
      this.screen = 'shift_clear';
      this.sound.playShiftClear();
      this.persistSave();
      this.renderAll();
      return;
    }

    this.loadNextArgument();
  }

  private returnToTitle(): void {
    this.screen = 'title';
    this.currentArg = null;
    this.feedback = null;
    this.scene.resetToTitle();
    this.renderAll();
  }

  private updateTimer(dt: number): void {
    if (this.screen !== 'playing') return;
    if (this.phase === 'route' || this.phase === 'deductive_eval' || this.phase === 'inductive_eval') {
      this.packetTimer += dt;
      const ratio = Math.max(0, 1 - this.packetTimer / this.speedWindowSec);
      this.elSpeedBarFill.style.width = `${Math.round(ratio * 100)}%`;
      const bonus = this.computeSpeedBonus();
      this.elSpeedBonusText.textContent = bonus > 0 ? `+${bonus} SPEED` : 'STANDARD';
    }
  }

  private vibrate(ms: number): void {
    try {
      navigator.vibrate?.(ms);
    } catch {
      // ignore unsupported
    }
  }

  private renderAll(): void {
    this.updateMuteButton(this.sound.isMuted());

    // Visibility toggles
    this.elTitleOverlay.classList.toggle('hidden', this.screen !== 'title');
    this.elHudBar.classList.toggle('hidden', this.screen === 'title');
    this.elBenchPanel.classList.toggle('hidden', this.screen !== 'playing');
    this.elModalOverlay.classList.toggle(
      'hidden',
      this.screen !== 'shift_clear' && this.screen !== 'gameover',
    );

    if (this.screen === 'title') {
      if (this.saveData.highScore > 0) {
        this.elTitleRecord.textContent = `BEST SCORE: ${this.saveData.highScore.toLocaleString()}  ·  MAX CHAIN: ${this.saveData.bestStreak}`;
        this.elTitleRecord.classList.remove('hidden');
      } else {
        this.elTitleRecord.classList.add('hidden');
      }
      return;
    }

    // Update HUD
    const cfg = getShiftConfig(this.shift);
    this.elHudShift.textContent = this.mode === 'shift' ? cfg.title : 'ENDLESS LAB';
    this.elHudProgress.textContent =
      this.mode === 'shift'
        ? `PACKETS ${this.processed}/${this.shiftTarget}`
        : `CLEARED ${this.processed}`;
    this.elHudScore.textContent = `SCORE ${this.score.toLocaleString()}`;
    this.elHudMultiplier.textContent = `x${this.multiplier} · ${this.streak} CHAIN`;
    this.elHudMultiplier.classList.toggle('is-hot', this.multiplier >= 3);

    this.elHudShields.innerHTML = Array.from({ length: this.maxLives }, (_, i) => {
      const intact = i < this.lives;
      return `<span class="shield-cell ${intact ? 'intact' : 'damaged'}" aria-label="${intact ? 'Circuit OK' : 'Fault'}"></span>`;
    }).join('');

    if (this.screen === 'shift_clear' || this.screen === 'gameover') {
      this.renderModal();
      return;
    }

    // Update Bench Panel
    this.renderBench();
  }

  private renderBench(): void {
    if (!this.currentArg) return;
    const arg = this.currentArg;
    const kbd = !this.isTouch;

    // Phase badge
    if (this.phase === 'route') {
      this.elPhaseBadge.textContent = 'STEP 1 · ROUTE CIRCUIT';
      this.elPhaseBadge.className = 'phase-badge phase-route';
    } else if (this.phase === 'deductive_eval') {
      this.elPhaseBadge.textContent = 'STEP 2 · DEDUCTIVE GATES';
      this.elPhaseBadge.className = 'phase-badge phase-ded';
    } else if (this.phase === 'inductive_eval') {
      this.elPhaseBadge.textContent = 'STEP 2 · INDUCTIVE GAUGE';
      this.elPhaseBadge.className = 'phase-badge phase-ind';
    } else if (this.phase === 'feedback') {
      const out = this.feedback?.outcome;
      this.elPhaseBadge.textContent =
        out === 'correct'
          ? 'CIRCUIT VERIFIED'
          : out === 'bypass'
            ? 'SANDBOX DIVERTED'
            : 'CIRCUIT FAULT';
      this.elPhaseBadge.className = `phase-badge ${
        out === 'correct' ? 'phase-pass' : out === 'bypass' ? 'phase-bypass' : 'phase-fail'
      }`;
    }

    // Argument premises & conclusion
    this.elPremisesList.innerHTML = arg.premises
      .map(
        (p, idx) =>
          `<div class="premise-row"><span class="premise-num">P${idx + 1}</span><span>${this.escapeHtml(p)}</span></div>`,
      )
      .join('');
    this.elConclusionText.textContent = arg.conclusion;

    // Show Inductive Telemetry only inside inductive_eval (or feedback for inductive items)
    const showTelemetry =
      arg.circuit === 'inductive' &&
      arg.inductiveMetrics &&
      (this.phase === 'inductive_eval' || this.phase === 'feedback');
    if (showTelemetry && arg.inductiveMetrics) {
      const m = arg.inductiveMetrics;
      const confClass = m.confidence >= 65 ? 'val-good' : 'val-bad';
      const biasClass = m.biasRisk === 'Low' ? 'val-good' : 'val-bad';
      this.elInductiveTelemetry.innerHTML = `
        <div class="telemetry-chip"><span class="t-lbl">SAMPLE</span><span class="t-val">${this.escapeHtml(m.sampleSize)}</span></div>
        <div class="telemetry-chip"><span class="t-lbl">DIVERSITY</span><span class="t-val ${m.diversity === 'High' ? 'val-good' : 'val-bad'}">${m.diversity}</span></div>
        <div class="telemetry-chip"><span class="t-lbl">BIAS RISK</span><span class="t-val ${biasClass}">${m.biasRisk}</span></div>
        <div class="telemetry-chip"><span class="t-lbl">PROBABILITY</span><span class="t-val ${confClass}">${m.confidence}%</span></div>
      `;
      this.elInductiveTelemetry.classList.remove('hidden');
    } else {
      this.elInductiveTelemetry.classList.add('hidden');
    }

    // Action area vs Feedback area
    if (this.phase === 'feedback' && this.feedback) {
      this.elActionArea.classList.add('hidden');
      this.elFeedbackArea.classList.remove('hidden');

      const f = this.feedback;
      const ptsHtml =
        f.pointsAwarded > 0
          ? `<span class="fb-points">+${f.pointsAwarded} PTS${f.speedBonus > 0 ? ` (+${f.speedBonus} SPEED)` : ''}</span>`
          : '';
      this.elFeedbackArea.className = `feedback-area fb-${f.outcome}`;
      this.elFeedbackArea.innerHTML = `
        <div class="fb-head">
          <div class="fb-title-group">
            <span class="fb-title">${this.escapeHtml(f.title)}</span>
            <span class="fb-tag">${this.escapeHtml(f.tag)}</span>
          </div>
          ${ptsHtml}
        </div>
        <p class="fb-detail">${this.escapeHtml(f.detail)}</p>
        <button class="btn-primary fb-next-btn" data-action="next">
          ${this.lives <= 0 ? 'VIEW DIAGNOSTIC REPORT' : this.mode === 'shift' && this.processed >= this.shiftTarget ? 'COMPLETE SHIFT' : 'NEXT PACKET'}
          ${kbd ? '<span class="kbd-hint">SPACE</span>' : ''}
        </button>
      `;
      return;
    }

    this.elFeedbackArea.classList.add('hidden');
    this.elActionArea.classList.remove('hidden');

    const bypassBtnHtml = `
      <button class="btn-bypass" data-action="bypass" ${this.bypassCharges <= 0 ? 'disabled' : ''}>
        <span class="btn-main">SANDBOX BYPASS (${this.bypassCharges})</span>
        ${kbd ? '<span class="kbd-hint">B</span>' : ''}
      </button>
    `;

    if (this.phase === 'route') {
      this.elActionArea.innerHTML = `
        <div class="action-grid cols-2">
          <button class="btn-circuit btn-deductive" data-action="route:deductive">
            <div class="btn-top">
              <span class="btn-main">TOP-DOWN DEDUCTIVE</span>
              ${kbd ? '<span class="kbd-hint">1 / ↑</span>' : ''}
            </div>
            <span class="btn-sub">Formal rules &amp; syllogisms → guaranteed conclusion</span>
          </button>
          <button class="btn-circuit btn-inductive" data-action="route:inductive">
            <div class="btn-top">
              <span class="btn-main">BOTTOM-UP INDUCTIVE</span>
              ${kbd ? '<span class="kbd-hint">2 / ↓</span>' : ''}
            </div>
            <span class="btn-sub">Samples &amp; observations → probable conclusion</span>
          </button>
        </div>
        <div class="bypass-row">${bypassBtnHtml}</div>
      `;
    } else if (this.phase === 'deductive_eval') {
      this.elActionArea.innerHTML = `
        <div class="action-grid cols-3">
          <button class="btn-gate gate-green" data-action="ded:valid_sound">
            <div class="btn-top">
              <span class="btn-main">VALID &amp; SOUND</span>
              ${kbd ? '<span class="kbd-hint">1</span>' : ''}
            </div>
            <div class="gate-leds">
              <span class="led led-pass">VALID ✓</span>
              <span class="led led-pass">TRUE PREMISES ✓</span>
            </div>
          </button>
          <button class="btn-gate gate-cyan" data-action="ded:valid_unsound">
            <div class="btn-top">
              <span class="btn-main">VALID, UNSOUND</span>
              ${kbd ? '<span class="kbd-hint">2</span>' : ''}
            </div>
            <div class="gate-leds">
              <span class="led led-pass">VALID ✓</span>
              <span class="led led-fail">FALSE PREMISE ✗</span>
            </div>
          </button>
          <button class="btn-gate gate-red" data-action="ded:invalid">
            <div class="btn-top">
              <span class="btn-main">INVALID FORM</span>
              ${kbd ? '<span class="kbd-hint">3</span>' : ''}
            </div>
            <div class="gate-leds">
              <span class="led led-fail">LOGIC FLAW ✗</span>
              <span class="led led-fail">UNSOUND ✗</span>
            </div>
          </button>
        </div>
        <div class="bypass-row">${bypassBtnHtml}</div>
      `;
    } else if (this.phase === 'inductive_eval') {
      this.elActionArea.innerHTML = `
        <div class="action-grid cols-2">
          <button class="btn-gate gate-green" data-action="ind:strong">
            <div class="btn-top">
              <span class="btn-main">STRONG / COGENT</span>
              ${kbd ? '<span class="kbd-hint">1</span>' : ''}
            </div>
            <span class="btn-sub">Large, diverse, low-bias sample supports claim</span>
          </button>
          <button class="btn-gate gate-red" data-action="ind:hasty">
            <div class="btn-top">
              <span class="btn-main">HASTY / BIASED</span>
              ${kbd ? '<span class="kbd-hint">2</span>' : ''}
            </div>
            <span class="btn-sub">Tiny, cherry-picked, or biased sample</span>
          </button>
        </div>
        <div class="bypass-row">${bypassBtnHtml}</div>
      `;
    }
  }

  private renderModal(): void {
    const isClear = this.screen === 'shift_clear';
    this.elModalTitle.textContent = isClear
      ? `SHIFT ${String(this.shift).padStart(2, '0')} COMPLETE`
      : 'CIRCUIT OVERLOAD';
    this.elModalTitle.className = isClear ? 'modal-title title-pass' : 'modal-title title-fail';
    this.elModalSubtitle.textContent = isClear
      ? 'All reasoning packets verified within tolerance. Ready for higher-tier arguments.'
      : 'Three logic faults tripped the breaker. Recalibrate and run the bench again.';

    const accuracy =
      this.saveData.totalProcessed > 0
        ? Math.round((this.saveData.totalCorrect / this.saveData.totalProcessed) * 100)
        : 100;

    this.elModalStats.innerHTML = `
      <div class="stat-box"><span class="stat-lbl">SCORE</span><span class="stat-val">${this.score.toLocaleString()}</span></div>
      <div class="stat-box"><span class="stat-lbl">BEST SCORE</span><span class="stat-val">${Math.max(this.saveData.highScore, this.score).toLocaleString()}</span></div>
      <div class="stat-box"><span class="stat-lbl">BEST CHAIN</span><span class="stat-val">${Math.max(this.saveData.bestStreak, this.streak)}</span></div>
      <div class="stat-box"><span class="stat-lbl">LAB ACCURACY</span><span class="stat-val">${accuracy}%</span></div>
    `;

    this.elModalPrimaryBtn.textContent = isClear
      ? `START SHIFT ${String(this.shift + 1).padStart(2, '0')}`
      : 'RETRY BENCH';
    this.elModalSecondaryBtn.textContent = 'MAIN BENCH';
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  private getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      mode: this.mode,
      shift: this.shift,
      score: this.score,
      highScore: Math.max(this.saveData.highScore, this.score),
      streak: this.streak,
      bestStreak: Math.max(this.saveData.bestStreak, this.streak),
      multiplier: this.multiplier,
      lives: this.lives,
      maxLives: this.maxLives,
      processed: this.processed,
      shiftTarget: this.shiftTarget,
      bypassCharges: this.bypassCharges,
      maxBypassCharges: this.maxBypassCharges,
      phase: this.phase,
      currentArgumentId: this.currentArg?.id ?? null,
      player: {
        activeCircuit: this.activeCircuit,
        streak: this.streak,
        score: this.score,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.updateTimer(dt);
          self.scene.stepSim(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
        self.lastTickMs = performance.now();
      },
    };
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.unsubscribeAutoSave?.();
    this.sound.dispose();
  }
}
