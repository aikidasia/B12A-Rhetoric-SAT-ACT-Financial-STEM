import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { QUESTION_BANK } from './questions';
import type { SoundController } from './audio';
import type { ConveyorScene } from './scenes/ConveyorScene';
import type { ExamHUD } from './ui';
import type {
  GameMode,
  GameStateSnapshot,
  GrammarQuestion,
  MissedItem,
  SaveData,
  ScreenState,
} from './types';

const SAVE_KEY = 'syntax_gate_records_v1';
const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  bestStreak: 0,
  totalCleared: 0,
};

export class GameController {
  private screen: ScreenState = 'title';
  private mode: GameMode = 'standard';
  private paused = false;

  private score = 0;
  private multiplier = 1;
  private streak = 0;
  private bestStreak = 0;
  private shields = 0;
  private lives = 3;
  private maxLives = 3;
  private wave = 1;
  private cleared = 0;
  private attempted = 0;

  private beltProgress = 0;
  private cardDuration = 12.0;
  private transitionDelay = 0;
  private currentQuestion: GrammarQuestion | null = null;
  private currentOptionOrder: number[] = [];
  private deck: GrammarQuestion[] = [];
  private missedItems: MissedItem[] = [];

  private saveData: SaveData = { ...DEFAULT_SAVE };
  private lastGamepadButtons: boolean[] = [];

  private readonly scene: ConveyorScene;
  private readonly hud: ExamHUD;
  private readonly sound: SoundController;

  constructor(scene: ConveyorScene, hud: ExamHUD, sound: SoundController) {
    this.scene = scene;
    this.hud = hud;
    this.sound = sound;

    this.bindKeyboard();
    this.hydrateSave();
  }

  private async hydrateSave(): Promise<void> {
    const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    this.saveData = {
      schemaVersion: 1,
      bestScore: Number.isFinite(raw?.bestScore) ? Math.max(0, raw.bestScore!) : 0,
      bestStreak: Number.isFinite(raw?.bestStreak) ? Math.max(0, raw.bestStreak!) : 0,
      totalCleared: Number.isFinite(raw?.totalCleared) ? Math.max(0, raw.totalCleared!) : 0,
    };
    this.hud.updateRecords(this.saveData.bestScore, this.saveData.bestStreak);

    registerAutoSave(
      () => ({
        [SAVE_KEY]: {
          schemaVersion: 1,
          bestScore: Math.max(this.saveData.bestScore, this.score),
          bestStreak: Math.max(this.saveData.bestStreak, this.bestStreak),
          totalCleared: this.saveData.totalCleared,
        },
      }),
      { intervalMs: 12000 }
    );
  }

  private persistRecords(): void {
    const next: SaveData = {
      schemaVersion: 1,
      bestScore: Math.max(this.saveData.bestScore, this.score),
      bestStreak: Math.max(this.saveData.bestStreak, this.bestStreak),
      totalCleared: this.saveData.totalCleared,
    };
    this.saveData = next;
    this.hud.updateRecords(next.bestScore, next.bestStreak);
    void saveState(SAVE_KEY, next);
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();

      if (key === 'm') {
        const muted = this.sound.toggleMute();
        this.hud.setMuteVisual(muted);
        return;
      }

      if (this.screen === 'title' && (key === 'enter' || key === ' ')) {
        e.preventDefault();
        this.startGame(this.mode);
        return;
      }

      if (this.screen === 'gameover' && (key === 'enter' || key === ' ')) {
        e.preventDefault();
        this.startGame(this.mode);
        return;
      }

      if (this.screen !== 'playing' || this.paused) return;

      const directMap: Record<string, number> = {
        '1': 0,
        a: 0,
        '2': 1,
        s: 1,
        '3': 2,
        d: 2,
        '4': 3,
        f: 3,
      };

      if (key in directMap) {
        e.preventDefault();
        this.selectGate(directMap[key]);
      } else if (key === 'arrowleft') {
        e.preventDefault();
        this.hud.setFocusedGate(this.hud.getFocusedGateIndex() - 1);
      } else if (key === 'arrowright') {
        e.preventDefault();
        this.hud.setFocusedGate(this.hud.getFocusedGateIndex() + 1);
      } else if (key === 'enter' || key === ' ') {
        e.preventDefault();
        this.selectGate(this.hud.getFocusedGateIndex());
      }
    });
  }

  private pollGamepad(): void {
    if (this.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    // Map A/B/X/Y (buttons 0..3) to gates 0..3
    for (let i = 0; i < 4; i++) {
      const pressed = Boolean(pad.buttons[i]?.pressed);
      if (pressed && !this.lastGamepadButtons[i]) {
        this.selectGate(i);
      }
      this.lastGamepadButtons[i] = pressed;
    }
  }

  startGame(mode: GameMode = 'standard'): void {
    this.mode = mode;
    this.screen = 'playing';
    this.paused = false;

    this.score = 0;
    this.multiplier = 1;
    this.streak = 0;
    this.bestStreak = 0;
    this.shields = 0;
    this.maxLives = mode === 'speed' ? 2 : 3;
    this.lives = this.maxLives;
    this.wave = 1;
    this.cleared = 0;
    this.attempted = 0;
    this.missedItems = [];
    this.transitionDelay = 0;

    this.refillDeck();
    this.sound.unlockAndStartBgm();
    this.sound.playClick();

    this.hud.setScreen('playing');
    this.hud.updateStats(this.getSnapshot());
    this.spawnNextCard();
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  private refillDeck(): void {
    const copy = [...QUESTION_BANK];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    this.deck = copy;
  }

  private computeCardDuration(): number {
    const base = this.mode === 'speed' ? 8.8 : 13.0;
    const waveReduction = (this.wave - 1) * (this.mode === 'speed' ? 0.55 : 0.72);
    const floor = this.mode === 'speed' ? 4.4 : 5.8;
    return Math.max(floor, base - waveReduction);
  }

  private spawnNextCard(): void {
    if (this.deck.length === 0) {
      this.refillDeck();
    }
    const q = this.deck.pop()!;
    this.currentQuestion = q;
    this.beltProgress = 0;
    this.cardDuration = this.computeCardDuration();

    // Shuffle option presentation order while keeping track of original indices
    const order = q.options.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    this.currentOptionOrder = order;

    this.hud.renderQuestion(q, order);
    this.hud.updateBeltPosition(0, this.scene.getGateScreenX());
  }

  selectGate(btnIndex: number): void {
    if (this.screen !== 'playing' || this.paused || this.transitionDelay > 0 || !this.currentQuestion) {
      return;
    }
    if (btnIndex < 0 || btnIndex >= this.currentOptionOrder.length) return;

    this.sound.unlockAndStartBgm();
    const chosenOrigIdx = this.currentOptionOrder[btnIndex];
    const q = this.currentQuestion;
    const isCorrect = chosenOrigIdx === q.correctIndex;

    this.attempted += 1;

    if (isCorrect) {
      this.handleCorrect(btnIndex, q);
    } else {
      this.handleMistake(btnIndex, q, q.options[chosenOrigIdx]);
    }
  }

  private handleCorrect(btnIndex: number, q: GrammarQuestion): void {
    this.cleared += 1;
    this.saveData.totalCleared += 1;
    this.streak += 1;
    if (this.streak > this.bestStreak) {
      this.bestStreak = this.streak;
    }

    // Multiplier scales: 1x (0-2), 2x (3-5), 3x (6-9), 4x (10+)
    if (this.streak >= 10) this.multiplier = 4;
    else if (this.streak >= 6) this.multiplier = 3;
    else if (this.streak >= 3) this.multiplier = 2;
    else this.multiplier = 1;

    // Award protective Shield every 5 consecutive clears (max 2)
    let gainedShield = false;
    if (this.streak > 0 && this.streak % 5 === 0 && this.shields < 2) {
      this.shields += 1;
      gainedShield = true;
    }

    // Speed bonus + mode bonus
    const speedRemaining = Math.max(0, 1 - this.beltProgress);
    const modeFactor = this.mode === 'speed' ? 1.5 : 1.0;
    const points = Math.round((100 + speedRemaining * 65) * this.multiplier * modeFactor);
    this.score += points;

    // Advance wave every 5 cleared gates
    this.wave = 1 + Math.floor(this.cleared / 5);

    this.hud.flashGateResult(btnIndex, true, q.options[q.correctIndex]);
    this.scene.triggerGateClear(this.streak);
    this.sound.playPass(this.streak);

    if (gainedShield) {
      this.sound.playShieldGain();
      this.hud.showToast(`SHIELD CHARGED! +${points} pts · ${this.streak} Streak`, 'shield');
    } else {
      this.hud.showToast(`GATE CLEARED +${points} pts (${this.multiplier}x)`, 'ok');
    }

    this.hud.updateStats(this.getSnapshot());
    this.transitionDelay = 0.24;
  }

  private handleMistake(btnIndex: number, q: GrammarQuestion, chosenLabel: string): void {
    const preview = q.segments
      .map((s) => (s.role === 'slot' ? `[${q.options[q.correctIndex]}]` : s.text))
      .join(' ');

    this.missedItems.push({
      questionId: q.id,
      categoryLabel: q.categoryLabel,
      chosen: chosenLabel,
      correct: q.options[q.correctIndex],
      ruleSummary: q.ruleSummary,
      sentencePreview: preview,
    });

    if (btnIndex >= 0) {
      this.hud.flashGateResult(btnIndex, false);
    }

    if (this.shields > 0) {
      // Protective Shield absorbs the mistake without losing streak or life!
      this.shields -= 1;
      this.scene.triggerShieldAbsorb();
      this.sound.playShieldAbsorb();
      this.hud.showToast(`SHIELD ABSORBED! Rule: ${q.ruleSummary}`, 'shield');
      this.hud.updateStats(this.getSnapshot());
      this.transitionDelay = 0.42;
      return;
    }

    // Standard miss: reset streak/multiplier and lose 1 integrity
    this.streak = 0;
    this.multiplier = 1;
    this.lives = Math.max(0, this.lives - 1);

    this.scene.triggerGateError();
    this.sound.playError();
    this.hud.showToast(`RULE: ${q.ruleSummary}`, 'err');
    this.hud.updateStats(this.getSnapshot());

    if (this.lives <= 0) {
      this.endShift();
    } else {
      this.transitionDelay = 0.45;
    }
  }

  private endShift(): void {
    this.screen = 'gameover';
    this.currentQuestion = null;
    this.sound.playGameOver();
    this.persistRecords();
    const snap = this.getSnapshot();
    this.hud.setScreen('gameover');
    this.hud.renderSummary(snap, this.missedItems);
  }

  step(dt: number): void {
    this.pollGamepad();
    if (this.screen !== 'playing' || this.paused) return;

    if (this.transitionDelay > 0) {
      this.transitionDelay -= dt;
      if (this.transitionDelay <= 0) {
        this.transitionDelay = 0;
        this.spawnNextCard();
      }
      return;
    }

    if (!this.currentQuestion) return;

    this.beltProgress += dt / this.cardDuration;
    if (this.beltProgress >= 1.0) {
      this.beltProgress = 1.0;
      this.attempted += 1;
      this.handleMistake(-1, this.currentQuestion, 'Timed Out');
      return;
    }

    this.hud.updateBeltPosition(this.beltProgress, this.scene.getGateScreenX());
  }

  getBeltSpeedPx(): number {
    if (this.screen !== 'playing') return 42;
    const base = this.mode === 'speed' ? 145 : 95;
    return base + (this.wave - 1) * 16;
  }

  getSnapshot(): GameStateSnapshot {
    const accuracy =
      this.attempted > 0 ? Math.round((this.cleared / this.attempted) * 100) : 100;
    return {
      screen: this.screen,
      mode: this.mode,
      score: this.score,
      highScore: Math.max(this.saveData.bestScore, this.score),
      multiplier: this.multiplier,
      streak: this.streak,
      bestStreak: this.bestStreak,
      shields: this.shields,
      lives: this.lives,
      maxLives: this.maxLives,
      wave: this.wave,
      cleared: this.cleared,
      attempted: this.attempted,
      accuracy,
      beltProgress: Math.round(this.beltProgress * 1000) / 1000,
      currentQuestionId: this.currentQuestion?.id ?? null,
      player: {
        x: Math.round(this.beltProgress * 1000),
        y: 0,
        shielded: this.shields > 0,
        streak: this.streak,
      },
    };
  }
}
