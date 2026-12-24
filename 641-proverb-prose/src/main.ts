import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { EditorialAudio } from './audio';
import { ROUNDS } from './data/rounds';
import { DeskScene } from './scenes/DeskScene';
import { EditorialUI } from './ui/EditorialUI';
import type { GameScreen, GameStateSnapshot, PersistedProgress } from './types';

const MAX_STRIKES = 3;
const COFFEE_BOOST_DURATION = 10;
const COFFEE_TIME_SCALE = 0.35;
const COFFEE_CHARGE_THRESHOLD = 2;
const MAX_COFFEE_CUPS = 3;

class ProverbProseGame {
  private phaserGame!: Phaser.Game;
  private deskScene!: DeskScene;
  private ui!: EditorialUI;
  private audio = new EditorialAudio();

  private screen: GameScreen = 'title';
  private paused = false;
  private roundIndex = 0;
  private score = 0;
  private bestScore = 0;
  private highestRound = 1;
  private strikes = 0;
  private streak = 0;
  private coffeeCups = 0;
  private coffeeCharge = 0;
  private coffeeActiveRemaining = 0;
  private timeLeft = ROUNDS[0].timeLimitSeconds;
  private timeLimit = ROUNDS[0].timeLimitSeconds;

  private matchedSlipIds = new Set<string>();
  private solvedCardIds = new Set<string>();
  private roundAttempts = 0;
  private roundCorrect = 0;
  private rejectionPending = false;

  async boot(): Promise<void> {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const saved = await loadState<PersistedProgress>('proverb_prose_save_v1', {
      bestScore: 0,
      highestRound: 1
    });
    this.bestScore = saved.bestScore || 0;
    this.highestRound = saved.highestRound || 1;

    this.ui = new EditorialUI({
      onStartGame: () => this.startNewRun(),
      onNextRound: () => this.advanceRound(),
      onRetryRound: () => this.retryCurrentRound(),
      onRestartAll: () => this.startNewRun(),
      onAttemptMatch: (slipId, cardId, x, y) => this.handleMatchAttempt(slipId, cardId, x, y),
      onActivateCoffee: (x, y) => this.activateCoffeeBoost(x, y),
      onToggleMute: () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.ui.setMuteVisual(muted);
      },
      onSelectSlipSound: () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('paper_rustle', { volume: 0.65, jitter: 0.08 });
      }
    });

    this.ui.updateTitleBestScore(this.bestScore);
    this.ui.setMuteVisual(this.audio.isMuted());

    this.deskScene = new DeskScene();
    this.deskScene.setTickCallback((dt) => this.step(dt));

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-canvas-host',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#5a3d28',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
      },
      scene: [this.deskScene]
    });

    const canvas = this.phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }

    this.bindKeyboardShortcuts();
    this.registerWindowHandle();
    this.ui.showScreen('title');

    // Preload audio buffers in background
    void this.audio.init();
  }

  private bindKeyboardShortcuts(): void {
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.code === 'KeyC' && this.screen === 'playing') {
        const btn = document.getElementById('btn-coffee');
        const rect = btn?.getBoundingClientRect();
        this.activateCoffeeBoost(
          rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.8,
          rect ? rect.top + rect.height * 0.5 : 40
        );
      } else if (e.code === 'KeyM') {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.ui.setMuteVisual(muted);
      } else if ((e.code === 'Enter' || e.code === 'Space') && this.screen === 'title') {
        e.preventDefault();
        this.startNewRun();
      }
    });
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.getSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.syncSnapshot();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => this.startNewRun(),
      startRound: (idx: number) => this.loadRound(Math.max(0, Math.min(ROUNDS.length - 1, idx))),
      submitMatch: (slipId: string, cardId: string) =>
        this.handleMatchAttempt(slipId, cardId, window.innerWidth * 0.5, window.innerHeight * 0.5),
      activateCoffeeBoost: () => this.activateCoffeeBoost(window.innerWidth * 0.8, 44)
    };
  }

  private getSnapshot(): GameStateSnapshot {
    const currentRound = ROUNDS[this.roundIndex] ?? ROUNDS[0];
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.max(0, MAX_STRIKES - this.strikes),
      strikes: this.strikes,
      maxStrikes: MAX_STRIKES,
      round: this.roundIndex + 1,
      totalRounds: ROUNDS.length,
      timeLeft: Number(this.timeLeft.toFixed(2)),
      timeLimit: this.timeLimit,
      streak: this.streak,
      coffeeCups: this.coffeeCups,
      coffeeCharge: this.coffeeCharge,
      coffeeActiveRemaining: Number(this.coffeeActiveRemaining.toFixed(2)),
      matchedCount: this.matchedSlipIds.size,
      totalSlips: currentRound.slips.length,
      player: {
        x: Math.round(window.innerWidth * 0.5),
        y: Math.round(window.innerHeight * 0.5)
      }
    };
  }

  private syncSnapshot(): void {
    const snap = this.getSnapshot();
    if (window.game) {
      window.game.state = snap;
    }
    this.ui.syncHud(snap);
  }

  private startNewRun(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('ui_click');
    this.score = 0;
    this.streak = 0;
    this.coffeeCups = 1; // Start with 1 complimentary espresso boost so players can try it immediately
    this.coffeeCharge = 0;
    this.loadRound(0);
  }

  private retryCurrentRound(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('ui_click');
    this.streak = 0;
    this.loadRound(this.roundIndex);
  }

  private advanceRound(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('ui_click');
    if (this.roundIndex + 1 < ROUNDS.length) {
      this.loadRound(this.roundIndex + 1);
    } else {
      this.triggerVictory();
    }
  }

  private loadRound(idx: number): void {
    this.roundIndex = idx;
    const round = ROUNDS[idx];
    this.screen = 'playing';
    this.rejectionPending = false;
    this.strikes = 0;
    this.timeLimit = round.timeLimitSeconds;
    this.timeLeft = round.timeLimitSeconds;
    this.coffeeActiveRemaining = 0;
    this.matchedSlipIds.clear();
    this.solvedCardIds.clear();
    this.roundAttempts = 0;
    this.roundCorrect = 0;

    this.deskScene?.setCoffeeBoostVisual(false);
    this.ui.renderRound(round, this.matchedSlipIds, this.solvedCardIds);
    this.ui.showScreen('playing');
    this.syncSnapshot();
  }

  private step(dt: number): void {
    if (this.paused || this.screen !== 'playing' || this.rejectionPending) return;

    let timeScale = 1.0;
    if (this.coffeeActiveRemaining > 0) {
      this.coffeeActiveRemaining = Math.max(0, this.coffeeActiveRemaining - dt);
      timeScale = COFFEE_TIME_SCALE;
      if (this.coffeeActiveRemaining === 0) {
        this.deskScene?.setCoffeeBoostVisual(false);
        this.ui.setFeedback('Coffee Boost wore off — editorial clock back to normal speed.', 'neutral');
      }
    }

    this.timeLeft = Math.max(0, this.timeLeft - dt * timeScale);
    this.syncSnapshot();

    if (this.timeLeft <= 0) {
      this.triggerDraftRejection('Deadline expired! The press rolled without your revision and the draft crumpled into sad confetti.');
    }
  }

  private handleMatchAttempt(slipId: string, cardId: string, dropX: number, dropY: number): boolean {
    if (this.screen !== 'playing' || this.rejectionPending) return false;
    this.audio.unlockAndStartBgm();

    const round = ROUNDS[this.roundIndex];
    const slip = round.slips.find((s) => s.id === slipId);
    const card = round.cards.find((c) => c.id === cardId);
    if (!slip || !card || this.matchedSlipIds.has(slipId) || this.solvedCardIds.has(cardId)) {
      return false;
    }

    this.roundAttempts += 1;

    if (slip.correctCardId === cardId) {
      this.roundCorrect += 1;
      this.matchedSlipIds.add(slipId);
      this.solvedCardIds.add(cardId);
      this.streak += 1;

      const streakBonus = (this.streak - 1) * 35;
      this.score += 150 + streakBonus;

      // Charge Coffee Boost via streaks
      if (this.coffeeCups < MAX_COFFEE_CUPS) {
        this.coffeeCharge += 1;
        if (this.coffeeCharge >= COFFEE_CHARGE_THRESHOLD) {
          this.coffeeCharge = 0;
          this.coffeeCups = Math.min(MAX_COFFEE_CUPS, this.coffeeCups + 1);
        }
      }

      this.audio.playSfx('stamp_correct', { volume: 0.78, jitter: 0.04 });
      this.deskScene?.burstCorrect(dropX, dropY);
      const remaining = round.slips.length - this.matchedSlipIds.size;
      this.ui.markMatched(slipId, cardId, remaining);
      this.ui.setFeedback(`✓ ${slip.successFeedback}`, 'ok');
      this.persistIfBest();
      this.syncSnapshot();

      if (remaining === 0) {
        this.completeCurrentRound();
      }
      return true;
    }

    // Incorrect match
    this.strikes += 1;
    this.streak = 0;
    this.audio.playSfx('error_mark', { volume: 0.75 });
    this.deskScene?.burstMistake(dropX, dropY);
    this.ui.shakeCardError(cardId);

    const specificMsg = slip.specificWrongFeedback?.[cardId];
    const msg = specificMsg ?? card.trapFeedback;
    this.ui.setFeedback(`✕ ${msg}`, 'err');
    this.syncSnapshot();

    if (this.strikes >= MAX_STRIKES) {
      this.triggerDraftRejection('Three editorial red marks! The chief editor rejected this draft into sad confetti.');
    }
    return false;
  }

  private activateCoffeeBoost(x: number, y: number): boolean {
    if (this.screen !== 'playing' || this.rejectionPending) return false;
    if (this.coffeeCups <= 0 || this.coffeeActiveRemaining > 0) return false;

    this.audio.unlockAndStartBgm();
    this.coffeeCups -= 1;
    this.coffeeActiveRemaining = COFFEE_BOOST_DURATION;
    this.audio.playSfx('coffee_boost', { volume: 0.8 });
    this.deskScene?.burstCoffeeBoost(x, y);
    this.deskScene?.setCoffeeBoostVisual(true);
    this.ui.setFeedback('☕ Coffee Boost active! Countdown slowed to 0.35× for 10 seconds.', 'boost');
    this.syncSnapshot();
    return true;
  }

  private completeCurrentRound(): void {
    const round = ROUNDS[this.roundIndex];
    const timeBonus = Math.round(this.timeLeft * 6);
    this.score += timeBonus;
    const accuracy = this.roundAttempts > 0 ? Math.round((this.roundCorrect / this.roundAttempts) * 100) : 100;
    this.highestRound = Math.max(this.highestRound, Math.min(ROUNDS.length, this.roundIndex + 2));
    this.persistIfBest();

    this.audio.playSfx('round_complete', { volume: 0.82 });
    this.deskScene?.setCoffeeBoostVisual(false);
    this.deskScene?.burstRoundPublished();

    if (this.roundIndex + 1 >= ROUNDS.length) {
      this.triggerVictory();
      return;
    }

    this.screen = 'round_complete';
    this.ui.showScreen('round_complete', {
      roundNumber: round.number,
      roundTitle: round.title,
      timeBonus,
      accuracy,
      score: this.score
    });
    this.syncSnapshot();
  }

  private triggerDraftRejection(reason: string): void {
    if (this.rejectionPending) return;
    this.rejectionPending = true;
    this.coffeeActiveRemaining = 0;
    this.deskScene?.setCoffeeBoostVisual(false);
    this.audio.playSfx('paper_crumple', { volume: 0.88 });
    this.ui.triggerPaperCrumple();
    this.deskScene?.triggerDraftRejection();
    this.persistIfBest();

    window.setTimeout(() => {
      this.screen = 'gameover';
      this.rejectionPending = false;
      this.ui.showScreen('gameover', {
        roundNumber: this.roundIndex + 1,
        score: this.score,
        bestScore: this.bestScore,
        rejectionReason: reason
      });
      this.syncSnapshot();
    }, 780);
  }

  private triggerVictory(): void {
    this.screen = 'victory';
    this.persistIfBest();
    const rank =
      this.score >= 3400 ? 'Chief Editor' : this.score >= 2600 ? 'Senior Advisor' : 'Managing Proofreader';
    this.ui.showScreen('victory', {
      score: this.score,
      bestScore: this.bestScore,
      rank
    });
    this.syncSnapshot();
  }

  private persistIfBest(): void {
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.ui.updateTitleBestScore(this.bestScore);
    }
    void saveState<PersistedProgress>('proverb_prose_save_v1', {
      bestScore: this.bestScore,
      highestRound: this.highestRound
    });
  }
}

const app = new ProverbProseGame();
void app.boot();
