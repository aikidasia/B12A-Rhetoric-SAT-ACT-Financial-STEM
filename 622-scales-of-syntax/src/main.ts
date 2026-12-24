import Phaser from 'phaser';
import { TREATY_ARTICLES } from './data/articles';
import { DiplomaticAudio } from './audio';
import { DeskScene } from './scenes/DeskScene';
import { OverlayController } from './ui/OverlayController';
import { GameHandle, GameStateSnapshot } from './types';

const SEAL_ENERGY_COST = 20;
const ENERGY_REGEN_PER_SEC = 4.2;

class ScalesOfSyntaxApp {
  private audio: DiplomaticAudio;
  private scene: DeskScene;
  private overlay: OverlayController;
  private phaserGame: Phaser.Game;
  private rafId = 0;
  private lastTime = 0;
  private advanceTimer: number | null = null;
  private state: GameStateSnapshot;

  constructor() {
    this.audio = new DiplomaticAudio();
    this.state = this.createInitialState();

    this.overlay = new OverlayController({
      onStart: () => this.startGame(),
      onRestart: () => this.startGame(),
      onSelectComparison: (id) => this.selectComparison(id),
      onSelectClause: (id) => this.selectClause(id),
      onSealSection: (sec) => this.sealSection(sec),
      onToggleMute: () => this.toggleMute()
    });

    this.scene = new DeskScene(() => {
      this.scene.setMode(this.state.screen === 'playing');
    });

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#1d120c',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER
      },
      render: {
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
        antialias: true
      },
      scene: [this.scene]
    });

    // Handle WebGL context loss gracefully
    const canvas = this.phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }

    this.bindKeyboard();
    this.registerGameHandle();
    this.audio.preload();
    this.syncUI();

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private createInitialState(): GameStateSnapshot {
    return {
      screen: 'title',
      outcome: 'none',
      score: 0,
      lives: 3,
      maxLives: 3,
      energy: 100,
      maxEnergy: 100,
      distortion: 0,
      articleIndex: 0,
      totalArticles: TREATY_ARTICLES.length,
      scaleState: 'unverified',
      clauseState: 'unverified',
      selectedComparisonId: null,
      selectedClauseId: null,
      attempts: 0,
      correctChecks: 0,
      muted: this.audio.isMuted(),
      paused: false,
      player: {
        energy: 100,
        integrity: 3,
        articlesSealed: 0
      }
    };
  }

  private currentArticle() {
    return TREATY_ARTICLES[Math.min(this.state.articleIndex, TREATY_ARTICLES.length - 1)];
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (this.state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.state.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.state.screen !== 'playing') return;

      if (e.key === 'm' || e.key === 'M') {
        this.toggleMute();
      } else if (e.key === 's' || e.key === 'S') {
        if (this.state.scaleState === 'verified') {
          this.sealSection('scale');
        } else if (this.state.clauseState === 'verified') {
          this.sealSection('clause');
        }
      }
    });
  }

  public startGame(): void {
    if (this.advanceTimer !== null) {
      window.clearTimeout(this.advanceTimer);
      this.advanceTimer = null;
    }
    this.audio.unlockAndStartBgm();
    this.audio.playParchment();

    this.state = this.createInitialState();
    this.state.screen = 'playing';

    this.scene.setMode(true);
    this.scene.resetScaleForArticle();
    this.scene.setDistortionLevel(0);

    this.overlay.setFeedback(
      'Article I ready: Balance identical grammatical categories on the brass scale, verify the formal clause, then stamp crimson wax seals.',
      'neutral'
    );
    this.syncUI();
  }

  public selectComparison(optionId: string): void {
    if (this.state.screen !== 'playing' || this.state.scaleState === 'sealed') return;
    const article = this.currentArticle();
    const opt = article.comparison.options.find((o) => o.id === optionId);
    if (!opt) return;

    this.audio.unlockAndStartBgm();
    this.audio.playClink();
    this.state.selectedComparisonId = opt.id;
    this.state.attempts += 1;

    if (opt.valid) {
      this.state.scaleState = 'verified';
      this.state.correctChecks += 1;
      this.state.score += 100;
      this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + 12);
      this.scene.applyScaleComparison(true, 0);
      this.audio.playBalance();
      this.overlay.setFeedback(opt.feedback, 'ok');
    } else {
      this.state.scaleState = 'unverified';
      this.state.distortion = Math.min(100, this.state.distortion + 14);
      this.state.energy = Math.max(0, this.state.energy - 8);
      this.scene.applyScaleComparison(false, opt.weightBias);
      this.audio.playError();
      this.overlay.setFeedback(opt.feedback, 'err');
      this.checkDistortionOverflow();
    }

    this.syncUI();
  }

  public selectClause(optionId: string): void {
    if (this.state.screen !== 'playing' || this.state.clauseState === 'sealed') return;
    const article = this.currentArticle();
    const opt = article.clause.options.find((o) => o.id === optionId);
    if (!opt) return;

    this.audio.unlockAndStartBgm();
    this.audio.playParchment();
    this.state.selectedClauseId = opt.id;
    this.state.attempts += 1;

    if (opt.valid) {
      this.state.clauseState = 'verified';
      this.state.correctChecks += 1;
      this.state.score += 100;
      this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + 12);
      this.audio.playBalance();
      this.overlay.setFeedback(opt.feedback, 'ok');
    } else {
      this.state.clauseState = 'unverified';
      this.state.distortion = Math.min(100, this.state.distortion + 14);
      this.state.energy = Math.max(0, this.state.energy - 8);
      this.audio.playError();
      this.overlay.setFeedback(opt.feedback, 'err');
      this.checkDistortionOverflow();
    }

    this.syncUI();
  }

  public sealSection(section: 'scale' | 'clause'): void {
    if (this.state.screen !== 'playing') return;
    const isScale = section === 'scale';
    const current = isScale ? this.state.scaleState : this.state.clauseState;
    if (current !== 'verified') return;

    if (this.state.energy < SEAL_ENERGY_COST) {
      this.audio.playError();
      this.overlay.setFeedback('Insufficient Ink Energy (need 20). Wait briefly for ink to replenish.', 'err');
      return;
    }

    this.audio.unlockAndStartBgm();
    this.state.energy = Math.max(0, this.state.energy - SEAL_ENERGY_COST);
    this.state.distortion = Math.max(0, this.state.distortion - 32);
    this.state.score += 150;

    if (isScale) {
      this.state.scaleState = 'sealed';
    } else {
      this.state.clauseState = 'sealed';
    }

    this.audio.playSeal();
    this.scene.triggerWaxSealEffect(section);
    navigator.vibrate?.(18);

    const bothSealed = this.state.scaleState === 'sealed' && this.state.clauseState === 'sealed';
    if (bothSealed) {
      this.state.player.articlesSealed += 1;
      this.state.score += 200;
      this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + 25);
      this.state.distortion = 0;

      if (this.state.articleIndex + 1 >= TREATY_ARTICLES.length) {
        this.state.screen = 'gameover';
        this.state.outcome = 'ratified';
        this.audio.playFanfare();
        this.scene.setDistortionLevel(0);
        this.syncUI();
        return;
      }

      this.overlay.setFeedback(
        `Article ${this.currentArticle().numeral} sealed and ratified! Preparing next diplomatic folio…`,
        'ok'
      );
      this.syncUI();

      this.advanceTimer = window.setTimeout(() => {
        this.advanceTimer = null;
        if (this.state.screen !== 'playing') return;
        this.advanceToNextArticle();
      }, 950);
      return;
    }

    this.overlay.setFeedback(
      isScale
        ? 'Crimson wax seal stamped on Parity Scale! Now verify and seal Section II.'
        : 'Crimson wax seal stamped on Treaty Clause! Now balance and seal Section I.',
      'ok'
    );
    this.syncUI();
  }

  private advanceToNextArticle(): void {
    this.state.articleIndex += 1;
    this.state.scaleState = 'unverified';
    this.state.clauseState = 'unverified';
    this.state.selectedComparisonId = null;
    this.state.selectedClauseId = null;
    this.state.distortion = 0;
    this.scene.resetScaleForArticle();
    this.scene.setDistortionLevel(0);
    this.audio.playParchment();
    this.overlay.setFeedback(
      `Article ${this.currentArticle().numeral}: ${this.currentArticle().subtitle}.`,
      'neutral'
    );
    this.syncUI();
  }

  private checkDistortionOverflow(): void {
    if (this.state.distortion < 100) return;

    this.state.distortion = 0;
    this.state.lives = Math.max(0, this.state.lives - 1);
    this.audio.playDistort();

    // Corrupt any unsealed verified sections
    if (this.state.scaleState === 'verified') {
      this.state.scaleState = 'unverified';
      this.state.selectedComparisonId = null;
      this.scene.resetScaleForArticle();
    }
    if (this.state.clauseState === 'verified') {
      this.state.clauseState = 'unverified';
      this.state.selectedClauseId = null;
    }

    if (this.state.lives <= 0) {
      this.state.screen = 'gameover';
      this.state.outcome = 'rejected';
      this.scene.setDistortionLevel(0);
      this.overlay.setFeedback('Treaty Integrity lost. The accord has been rejected.', 'err');
    } else {
      this.overlay.setFeedback(
        'Scribal Distortion! An unsealed section was scrambled and 1 Integrity seal broke. Stamp wax seals promptly!',
        'err'
      );
    }
  }

  public toggleMute(): void {
    this.state.muted = this.audio.toggleMute();
    this.syncUI();
  }

  public stepSimulation(dtSeconds: number): void {
    if (this.state.paused || this.state.screen !== 'playing') return;

    // Gentle Ink Energy regeneration
    this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + ENERGY_REGEN_PER_SEC * dtSeconds);

    // Distortion pressure builds gently, faster when a verified section is left unsealed
    const unsealedVerifiedCount =
      (this.state.scaleState === 'verified' ? 1 : 0) +
      (this.state.clauseState === 'verified' ? 1 : 0);
    const articleEscalation = 1 + this.state.articleIndex * 0.16;
    const baseRate = unsealedVerifiedCount > 0 ? 5.2 * unsealedVerifiedCount : 1.15;
    this.state.distortion = Math.min(100, this.state.distortion + baseRate * articleEscalation * dtSeconds);

    this.scene.setDistortionLevel(this.state.distortion / 100);
    this.checkDistortionOverflow();
    this.syncUI();
  }

  private loop = (now: number): void => {
    const dt = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;
    if (this.state.screen === 'playing' && !this.state.paused) {
      this.stepSimulation(dt);
    }
    this.rafId = window.requestAnimationFrame(this.loop);
  };

  private syncUI(): void {
    this.state.player.energy = Math.round(this.state.energy);
    this.state.player.integrity = this.state.lives;
    this.overlay.render(this.state, this.currentArticle());
  }

  private registerGameHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state() {
        return self.state;
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
      },
      pause() {
        self.state.paused = true;
      },
      resume() {
        self.state.paused = false;
      },
      startGame() {
        self.startGame();
      },
      selectComparison(optionId: string) {
        self.selectComparison(optionId);
      },
      selectClause(optionId: string) {
        self.selectClause(optionId);
      },
      sealSection(section: 'scale' | 'clause') {
        self.sealSection(section);
      }
    };
    window.game = handle;
  }

  public destroy(): void {
    window.cancelAnimationFrame(this.rafId);
    this.audio.dispose();
    this.phaserGame.destroy(true);
  }
}

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback serif
    }
  }
  new ScalesOfSyntaxApp();
}

bootstrap();
