import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { CLAIM_BANK, FALLACY_MAP } from '../data/claims';
import { DeskAudio } from '../audio';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import type {
  ActiveCardSnapshot,
  CardStage,
  ClaimTemplate,
  CorrectionOption,
  FallacyId,
  FeedbackBanner,
  GameScreen,
  HudSnapshot,
  MissedEntry,
} from '../types';

interface ConveyorCardEntity {
  uid: number;
  template: ClaimTemplate;
  stage: CardStage;
  progress: number;
  timeLeft: number;
  maxTime: number;
  isBreaking: boolean;
  laneOffset: number;
  shuffledCorrections: CorrectionOption[];
  wrongTagAttempts: number;
  container: Phaser.GameObjects.Container;
  cardSprite: Phaser.GameObjects.Image;
  focusFrame: Phaser.GameObjects.Graphics;
  timerFill: Phaser.GameObjects.Graphics;
  stageBadge: Phaser.GameObjects.Text;
  headlineText: Phaser.GameObjects.Text;
  sourceText: Phaser.GameObjects.Text;
  breakingTag?: Phaser.GameObjects.Text;
}

interface ClogEntity {
  uid: number;
  hitsLeft: number;
  maxHits: number;
  xNorm: number;
  yOffset: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
}

interface AmbientCard {
  sprite: Phaser.GameObjects.Image;
  progress: number;
  speed: number;
  rot: number;
}

export class DeskScene extends Phaser.Scene {
  public readonly eventsBus = new EventEmitter();
  private audio!: DeskAudio;

  // Background & world objects
  private deskBg!: Phaser.GameObjects.Image;
  private conveyorBelt!: Phaser.GameObjects.TileSprite;
  private scannerGate!: Phaser.GameObjects.Image;
  private gateLaser!: Phaser.GameObjects.Rectangle;
  private peerBeam!: Phaser.GameObjects.Rectangle;
  private alertOverlay!: Phaser.GameObjects.Rectangle;

  // Layout metrics
  private beltY = 220;
  private beltHeight = 160;
  private beltLeft = 40;
  private gateX = 1120;

  // Game state
  private screen: GameScreen = 'title';
  private shift = 1;
  private score = 0;
  private highScore = 0;
  private credibility = 100;
  private readonly maxCredibility = 100;
  private streak = 0;
  private bestStreak = 0;
  private clearedInShift = 0;
  private shiftTarget = 6;
  private totalAudited = 0;
  private totalCorrect = 0;
  private peerCharges = 2;
  private readonly maxPeerCharges = 3;
  private peerCooldown = 0;
  private readonly peerCooldownMax = 14;
  private lastShiftBonus = 0;

  // Spawning & events
  private nextUid = 1;
  private deck: ClaimTemplate[] = [];
  private cards: ConveyorCardEntity[] = [];
  private focusedUid: number | null = null;
  private clogs: ClogEntity[] = [];
  private ambientCards: AmbientCard[] = [];
  private spawnTimer = 0;
  private breakingTimer = 0;
  private breakingCooldown = 16;
  private missedLog: MissedEntry[] = [];
  private hudEmitAccum = 0;

  constructor() {
    super({ key: 'DeskScene' });
  }

  public attachAudio(audio: DeskAudio): void {
    this.audio = audio;
  }

  public init(): void {
    this.cards = [];
    this.clogs = [];
    this.ambientCards = [];
    this.focusedUid = null;
    this.screen = 'title';
  }

  public preload(): void {
    this.load.image('desk_bg', 'assets/backgrounds/desk_bg.png');
    this.load.image('conveyor_strip', 'assets/backgrounds/conveyor_strip.png');
    this.load.image('card_podcast', 'assets/sprites/card_podcast.png');
    this.load.image('card_oped', 'assets/sprites/card_oped.png');
    this.load.image('card_chart', 'assets/sprites/card_chart.png');
    this.load.image('rebuttal_clog', 'assets/sprites/rebuttal_clog.png');
    this.load.image('scanner_gate', 'assets/sprites/scanner_gate.png');
  }

  public create(): void {
    // Load persisted high score safely
    loadState<number>('logic_desk_highscore', 0).then((val) => {
      if (typeof val === 'number' && val > this.highScore) {
        this.highScore = val;
        this.emitHud();
      }
    });

    // Background desk
    this.deskBg = this.add.image(0, 0, 'desk_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Conveyor belt TileSprite (1024x256 power-of-two seamless horizontal strip)
    this.conveyorBelt = this.add
      .tileSprite(0, 0, 1280, 160, 'conveyor_strip')
      .setOrigin(0.5, 0.5)
      .setDepth(2);

    // Subtle breaking-story red/amber vignette strip over belt
    this.alertOverlay = this.add
      .rectangle(0, 0, 1280, 160, 0xf59e0b, 0)
      .setOrigin(0.5, 0.5)
      .setDepth(3);

    // Gate optical laser beam
    this.gateLaser = this.add
      .rectangle(0, 0, 8, 160, 0x38bdf8, 0.45)
      .setOrigin(0.5, 0.5)
      .setDepth(18);

    // Scanner gate arch rotated 90 deg so the brass arch straddles the horizontal belt vertically
    this.scannerGate = this.add
      .image(0, 0, 'scanner_gate')
      .setOrigin(0.5, 0.5)
      .setAngle(90)
      .setDepth(20);

    // Peer review emerald sweep beam
    this.peerBeam = this.add
      .rectangle(0, 0, 28, 220, 0x10b981, 0)
      .setOrigin(0.5, 0.5)
      .setDepth(25);

    // Ambient decorative cards gliding smoothly on the title screen
    this.spawnAmbientCards();

    this.layoutDesk(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    this.emitHud();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutDesk(gameSize.width, gameSize.height);
  }

  private layoutDesk(width: number, height: number): void {
    const w = Math.max(320, width);
    const h = Math.max(320, height);
    const isShort = h < 480;

    // Cover background proportionally
    const bgTex = this.textures.get('desk_bg').getSourceImage();
    const bgScale = Math.max(w / (bgTex.width || 2048), h / (bgTex.height || 1024));
    this.deskBg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Belt sits in the upper-middle band so the bottom Inspection Console never occludes it
    const topHudReserve = isShort ? 44 : 58;
    const bottomConsoleReserve = isShort ? Math.min(204, h * 0.52) : Math.min(305, h * 0.43);
    const availH = Math.max(104, h - topHudReserve - bottomConsoleReserve);

    this.beltY = topHudReserve + availH * 0.52;
    this.beltHeight = Phaser.Math.Clamp(availH * 0.72, 92, 178);
    this.beltLeft = Math.max(36, w * 0.04);
    this.gateX = w - Math.max(56, w * 0.075);

    const tileScaleY = this.beltHeight / 256;
    this.conveyorBelt
      .setPosition(w * 0.5, this.beltY)
      .setSize(w, 256)
      .setScale(1, tileScaleY);

    this.alertOverlay.setPosition(w * 0.5, this.beltY).setSize(w, this.beltHeight);

    // Scanner gate scaled cleanly to straddle the belt
    const gateScale = (this.beltHeight * 1.48) / 270;
    this.scannerGate.setPosition(this.gateX + 10, this.beltY).setScale(gateScale);

    this.gateLaser.setPosition(this.gateX - 18, this.beltY).setSize(6, this.beltHeight * 0.86);
    this.peerBeam.setPosition(w * 0.5, this.beltY).setSize(34, this.beltHeight * 1.2);

    // Reposition active cards & clogs
    const cardScale = this.getCardScale();
    for (const c of this.cards) {
      c.container.setScale(cardScale);
      this.positionCard(c);
    }
    for (const clog of this.clogs) {
      const clogScale = (this.beltHeight * 0.52) / 256;
      clog.container.setScale(clogScale);
      clog.container.setPosition(
        Phaser.Math.Linear(this.beltLeft + 80, this.gateX - 90, clog.xNorm),
        this.beltY + clog.yOffset * (this.beltHeight * 0.24)
      );
    }
    this.updateAmbientPositions();
  }

  private getCardScale(): number {
    return Phaser.Math.Clamp(this.beltHeight / 172, 0.58, 1.05);
  }

  private spawnAmbientCards(): void {
    const keys = ['card_podcast', 'card_oped', 'card_chart'];
    for (let i = 0; i < 4; i++) {
      const sp = this.add
        .image(0, 0, keys[i % keys.length])
        .setDepth(6)
        .setAlpha(0.82);
      this.ambientCards.push({
        sprite: sp,
        progress: i * 0.27,
        speed: 0.045,
        rot: (i % 2 === 0 ? 1 : -1) * 0.04,
      });
    }
    this.updateAmbientPositions();
  }

  private updateAmbientPositions(): void {
    const sc = (this.beltHeight * 0.68) / 256;
    for (const ac of this.ambientCards) {
      ac.sprite.setVisible(this.screen === 'title');
      ac.sprite.setScale(sc);
      ac.sprite.setRotation(ac.rot);
      ac.sprite.setPosition(
        Phaser.Math.Linear(this.beltLeft - 40, this.gateX - 10, ac.progress),
        this.beltY
      );
    }
  }

  // ==================== PUBLIC GAME CONTROLS ====================

  public startNewGame(): void {
    this.audio?.unlockAndStartBgm();
    this.clearAllEntities();
    this.shift = 1;
    this.score = 0;
    this.credibility = this.maxCredibility;
    this.streak = 0;
    this.bestStreak = 0;
    this.totalAudited = 0;
    this.totalCorrect = 0;
    this.peerCharges = 2;
    this.peerCooldown = 0;
    this.missedLog = [];
    this.lastShiftBonus = 0;
    this.refillDeck();
    this.beginShift(1);
    this.audio?.play('slide', { volume: 0.65 });
  }

  public startNextShift(): void {
    this.audio?.unlockAndStartBgm();
    this.clearAllEntities();
    this.credibility = Math.min(this.maxCredibility, this.credibility + 15);
    this.peerCharges = Math.min(this.maxPeerCharges, this.peerCharges + 1);
    this.peerCooldown = 0;
    this.beginShift(this.shift + 1);
    this.audio?.play('peer', { volume: 0.65 });
  }

  private beginShift(shiftNum: number): void {
    this.shift = shiftNum;
    this.clearedInShift = 0;
    this.shiftTarget = 5 + shiftNum * 2; // Shift 1: 7, Shift 2: 9, Shift 3: 11...
    this.breakingTimer = 0;
    this.breakingCooldown = Math.max(10, 17 - shiftNum * 2);
    this.screen = 'playing';
    this.updateAmbientPositions();

    // Immediately spawn first card so gameplay starts with zero dead air
    this.spawnClaimCard(false);
    this.spawnTimer = this.getSpawnInterval() * 0.72;
    this.emitHud();
  }

  public pauseGame(): void {
    if (this.screen === 'playing') {
      this.screen = 'paused';
      this.emitHud();
    }
  }

  public resumeGame(): void {
    if (this.screen === 'paused') {
      this.screen = 'playing';
      this.emitHud();
    }
  }

  public toggleMute(): boolean {
    const muted = this.audio ? this.audio.toggleMute() : false;
    this.emitHud();
    return muted;
  }

  public focusNextCard(): void {
    const active = this.cards.filter((c) => c.stage === 'inspect' || c.stage === 'correct');
    if (active.length <= 1) return;
    active.sort((a, b) => b.progress - a.progress);
    const idx = active.findIndex((c) => c.uid === this.focusedUid);
    const next = active[(idx + 1) % active.length];
    this.setFocusedCard(next.uid);
    this.audio?.play('slide', { volume: 0.55 });
  }

  public setFocusedCard(uid: number): void {
    if (this.focusedUid === uid) return;
    this.focusedUid = uid;
    for (const c of this.cards) {
      this.redrawCardFocus(c);
    }
    this.emitHud();
  }

  public tagFallacy(fallacyId: FallacyId): void {
    if (this.screen !== 'playing') return;
    const card = this.getFocusedCard();
    if (!card || card.stage !== 'inspect') return;

    this.audio?.unlockAndStartBgm();

    if (card.template.fallacy === fallacyId) {
      // Correct fallacy tag! Move to Step 2: 1-sentence correction
      card.stage = 'correct';
      card.timeLeft = Math.min(card.maxTime, card.timeLeft + 3.0);
      card.stageBadge.setText('STEP 2: CORRECT').setColor('#38bdf8');
      this.redrawCardFocus(card);
      this.audio?.play('badge', { volume: 0.8 });

      this.tweens.add({
        targets: card.container,
        scaleX: this.getCardScale() * 1.09,
        scaleY: this.getCardScale() * 1.09,
        duration: 95,
        yoyo: true,
        ease: 'Quad.easeOut',
      });

      this.emitFeedback({
        tone: 'success',
        title: `TAGGED: ${FALLACY_MAP[fallacyId].name.toUpperCase()}`,
        detail: 'Now pick the 1-sentence correction without ad hominem attacks.',
      });
      this.emitHud();
    } else {
      // Wrong fallacy tag
      card.wrongTagAttempts += 1;
      this.audio?.play('error', { volume: 0.8 });
      this.applyCredibilityHit(12, card.template, `Tagged as ${FALLACY_MAP[fallacyId].name}`);
      this.shakeCard(card);
      this.emitFeedback({
        tone: 'error',
        title: 'WRONG FALLACY TAG (-12 CREDIBILITY)',
        detail: `Not ${FALLACY_MAP[fallacyId].name}. Re-read the claim's reasoning jump.`,
      });
      this.emitHud();
    }
  }

  public pickCorrection(index: number): void {
    if (this.screen !== 'playing') return;
    const card = this.getFocusedCard();
    if (!card || card.stage !== 'correct') return;
    const opt = card.shuffledCorrections[index];
    if (!opt) return;

    this.audio?.unlockAndStartBgm();
    this.totalAudited += 1;

    if (opt.kind === 'correct') {
      this.totalCorrect += 1;
      this.streak += 1;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;

      const speedBonus = Math.round((card.timeLeft / card.maxTime) * 60);
      const breakingBonus = card.isBreaking ? 100 : 0;
      const gained = 150 + Math.min(this.streak * 25, 200) + speedBonus + breakingBonus;
      this.addScore(gained);

      this.credibility = Math.min(this.maxCredibility, this.credibility + 4);
      if (this.streak > 0 && this.streak % 4 === 0 && this.peerCharges < this.maxPeerCharges) {
        this.peerCharges += 1;
      }

      this.audio?.play('stamp', { volume: 0.85 });
      this.audio?.play('success', { volume: 0.78 });

      this.stampAndRouteCard(card, 'DEBUNKED!', '#10b981', true);
      this.emitFeedback({
        tone: 'success',
        title: `DEBUNKED! +${gained} PTS`,
        detail: opt.feedback,
      });
      this.onClaimCleared();
    } else if (opt.kind === 'ad_hominem') {
      this.audio?.play('error', { volume: 0.85 });
      this.applyCredibilityHit(14, card.template, 'Issued an ad hominem attack');
      this.shakeCard(card);
      this.emitFeedback({
        tone: 'error',
        title: 'AD HOMINEM PENALTY (-14 CREDIBILITY)',
        detail: opt.feedback,
      });
    } else {
      this.audio?.play('error', { volume: 0.8 });
      this.applyCredibilityHit(10, card.template, 'Selected a weak/off-target rebuttal');
      this.shakeCard(card);
      this.emitFeedback({
        tone: 'warn',
        title: 'WEAK REBUTTAL (-10 CREDIBILITY)',
        detail: opt.feedback,
      });
    }

    this.emitHud();
  }

  public usePeerReview(): void {
    if (this.screen !== 'playing') return;
    if (this.peerCharges <= 0 || this.peerCooldown > 0) return;
    const card = this.getFocusedCard();
    if (!card || (card.stage !== 'inspect' && card.stage !== 'correct')) return;

    this.audio?.unlockAndStartBgm();
    this.peerCharges -= 1;
    this.peerCooldown = this.peerCooldownMax;
    this.totalAudited += 1;
    this.totalCorrect += 1;
    this.streak += 1;
    if (this.streak > this.bestStreak) this.bestStreak = this.streak;

    const gained = 120 + (card.isBreaking ? 80 : 0);
    this.addScore(gained);

    this.audio?.play('peer', { volume: 0.85 });
    this.audio?.play('stamp', { volume: 0.7 });

    // Emerald laser sweep across the card
    this.peerBeam.setPosition(card.container.x, this.beltY).setAlpha(0.75);
    this.tweens.add({
      targets: this.peerBeam,
      alpha: 0,
      scaleX: 2.2,
      duration: 420,
      ease: 'Cubic.easeOut',
      onComplete: () => this.peerBeam.setScale(1, 1),
    });

    const fName = FALLACY_MAP[card.template.fallacy].name;
    this.stampAndRouteCard(card, 'PEER CLEARED', '#34d399', true);
    this.emitFeedback({
      tone: 'peer',
      title: `PEER REVIEW: ${fName.toUpperCase()} (+${gained})`,
      detail: card.template.explanation,
    });
    this.onClaimCleared();
    this.emitHud();
  }

  public clearFrontClog(): void {
    if (this.screen !== 'playing' || this.clogs.length === 0) return;
    this.hitClog(this.clogs[0]);
  }

  private hitClog(clog: ClogEntity): void {
    this.audio?.unlockAndStartBgm();
    clog.hitsLeft -= 1;
    this.audio?.play('clear', { volume: 0.75 });

    this.tweens.add({
      targets: clog.container,
      angle: Phaser.Math.Between(-12, 12),
      scaleX: clog.container.scaleX * 0.88,
      scaleY: clog.container.scaleY * 0.88,
      duration: 85,
      yoyo: true,
    });

    if (clog.hitsLeft <= 0) {
      this.spawnPaperParticles(clog.container.x, clog.container.y, 0xf43f5e, 10);
      clog.container.destroy();
      this.clogs = this.clogs.filter((c) => c.uid !== clog.uid);
      this.addScore(35);
      this.emitFeedback({
        tone: 'success',
        title: 'REBUTTAL CLOG SHREDDED (+35)',
        detail: 'Conveyor desk lane cleared.',
      });
    } else {
      clog.label.setText(`SHRED (${clog.hitsLeft})`);
    }
    this.emitHud();
  }

  // ==================== SIMULATION LOOP ====================

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (dt <= 0) return;

    // Title screen ambient conveyor animation
    if (this.screen === 'title') {
      this.conveyorBelt.tilePositionX -= 44 * dt;
      for (const ac of this.ambientCards) {
        ac.progress += ac.speed * dt;
        if (ac.progress > 1.08) ac.progress = -0.12;
      }
      this.updateAmbientPositions();
      return;
    }

    if (this.screen !== 'playing') return;

    // Belt scrolling speed increases during Breaking Story surges and slows slightly if clogged
    const clogSlow = this.clogs.length > 0 ? 0.86 : 1.0;
    const surgeMult = this.breakingTimer > 0 ? 1.42 : 1.0;
    const baseBeltSpeed = (48 + this.shift * 7) * surgeMult * clogSlow;
    this.conveyorBelt.tilePositionX -= baseBeltSpeed * dt;

    // Pulse gate laser
    this.gateLaser.setAlpha(0.35 + 0.25 * Math.sin(this.time.now * 0.008));

    // Cooldowns
    if (this.peerCooldown > 0) {
      this.peerCooldown = Math.max(0, this.peerCooldown - dt);
    }

    // Breaking story interruption timer
    if (this.breakingTimer > 0) {
      this.breakingTimer = Math.max(0, this.breakingTimer - dt);
      this.alertOverlay.setAlpha(0.08 + 0.06 * Math.sin(this.time.now * 0.015));
    } else {
      this.alertOverlay.setAlpha(0);
      this.breakingCooldown -= dt;
      if (this.breakingCooldown <= 0 && this.clearedInShift < this.shiftTarget - 1) {
        this.triggerBreakingStory();
      }
    }

    // Card spawning
    this.spawnTimer -= dt;
    const activeCount = this.cards.filter(
      (c) => c.stage === 'inspect' || c.stage === 'correct'
    ).length;
    const maxConcurrent = Math.min(4, 2 + Math.floor(this.shift / 2));

    if ((this.spawnTimer <= 0 && activeCount < maxConcurrent) || activeCount === 0) {
      this.spawnClaimCard(false);
      this.spawnTimer = this.getSpawnInterval();
    }

    // Advance cards along conveyor
    const clogDrainMult = 1 + this.clogs.length * 0.14;
    const speedRate = surgeMult * clogDrainMult;

    for (const card of [...this.cards]) {
      if (card.stage !== 'inspect' && card.stage !== 'correct') continue;

      card.timeLeft -= dt * speedRate;
      card.progress = Phaser.Math.Clamp(1 - card.timeLeft / card.maxTime, 0, 1);
      this.positionCard(card);
      this.redrawCardTimer(card);

      if (card.timeLeft <= 0) {
        this.expireCard(card);
      }
    }

    // Ensure valid focus
    this.ensureFocus();

    // Throttled HUD updates (~15 Hz) so timer bars in DOM stay crisp without spam
    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.066) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private triggerBreakingStory(): void {
    this.breakingTimer = 10.5;
    this.breakingCooldown = Math.max(16, 25 - this.shift * 2);
    this.audio?.play('alert', { volume: 0.78 });
    this.spawnClaimCard(true);
    this.emitFeedback({
      tone: 'warn',
      title: 'BREAKING STORY SURGE!',
      detail: 'Priority viral claim incoming — conveyor accelerated for +100 bonus!',
    });
    this.emitHud();
  }

  private getSpawnInterval(): number {
    return Math.max(4.8, 9.5 - this.shift * 0.9);
  }

  private getCardDuration(isBreaking: boolean): number {
    const base = Math.max(15.5, 25.5 - (this.shift - 1) * 1.8);
    return isBreaking ? base * 0.85 : base;
  }

  private refillDeck(): void {
    this.deck = Phaser.Utils.Array.Shuffle([...CLAIM_BANK]);
  }

  private drawTemplate(): ClaimTemplate {
    if (this.deck.length === 0) this.refillDeck();
    return this.deck.pop()!;
  }

  private spawnClaimCard(isBreaking: boolean): void {
    const template = this.drawTemplate();
    const uid = this.nextUid++;
    const maxTime = this.getCardDuration(isBreaking);
    const shuffledCorrections = Phaser.Utils.Array.Shuffle([...template.corrections]);

    const textureKey =
      template.mediaType === 'podcast'
        ? 'card_podcast'
        : template.mediaType === 'oped'
          ? 'card_oped'
          : 'card_chart';

    const container = this.add.container(this.beltLeft, this.beltY).setDepth(10);
    const cardScale = this.getCardScale();

    // Subtle drop shadow
    const shadow = this.add
      .rectangle(6, 7, 134, 152, 0x090d16, 0.42)
      .setOrigin(0.5, 0.5);

    const cardSprite = this.add.image(0, 0, textureKey).setScale(0.62);

    const focusFrame = this.add.graphics();
    const timerFill = this.add.graphics();

    // Crisp source pill & headline on the physical conveyor card
    const pillBg = this.add
      .rectangle(0, -58, 128, 18, isBreaking ? 0xb45309 : 0x0f172a, 0.92)
      .setOrigin(0.5, 0.5);
    const sourceText = this.add
      .text(0, -58, template.source.toUpperCase(), {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '8.5px',
        color: isBreaking ? '#fef08a' : '#94a3b8',
      })
      .setOrigin(0.5, 0.5);
    if (sourceText.width > 120) {
      sourceText.setScale(120 / sourceText.width);
    }

    const headBg = this.add
      .rectangle(0, 32, 126, 34, 0x0f172a, 0.88)
      .setOrigin(0.5, 0.5);
    const headlineText = this.add
      .text(0, 32, template.headline, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#f8fafc',
        align: 'center',
        wordWrap: { width: 118 },
      })
      .setOrigin(0.5, 0.5);

    const stageBadge = this.add
      .text(0, 58, 'TAG FALLACY', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '9px',
        color: '#fbbf24',
        backgroundColor: '#0f172a',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 0.5);

    container.add([shadow, cardSprite, pillBg, sourceText, headBg, headlineText, stageBadge, timerFill, focusFrame]);

    let breakingTag: Phaser.GameObjects.Text | undefined;
    if (isBreaking) {
      breakingTag = this.add
        .text(0, -76, 'BREAKING +100', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '9px',
          color: '#0f172a',
          backgroundColor: '#facc15',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 0.5);
      container.add(breakingTag);
    }

    container.setScale(cardScale);
    container.setSize(142, 166);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerdown', () => {
      this.audio?.unlockAndStartBgm();
      this.setFocusedCard(uid);
      this.audio?.play('slide', { volume: 0.55 });
    });

    const laneOffset = isBreaking ? -0.14 : (uid % 2 === 0 ? 0.06 : -0.06);

    const entity: ConveyorCardEntity = {
      uid,
      template,
      stage: 'inspect',
      progress: 0,
      timeLeft: maxTime,
      maxTime,
      isBreaking,
      laneOffset,
      shuffledCorrections,
      wrongTagAttempts: 0,
      container,
      cardSprite,
      focusFrame,
      timerFill,
      stageBadge,
      headlineText,
      sourceText,
      breakingTag,
    };

    this.cards.push(entity);
    this.positionCard(entity);
    this.redrawCardTimer(entity);

    if (this.focusedUid === null) {
      this.focusedUid = uid;
    }
    this.redrawCardFocus(entity);

    // Subtle pop-in
    container.setAlpha(0);
    this.tweens.add({
      targets: container,
      alpha: 1,
      duration: 220,
      ease: 'Quad.easeOut',
    });
  }

  private positionCard(card: ConveyorCardEntity): void {
    const x = Phaser.Math.Linear(this.beltLeft + 24, this.gateX - 54, card.progress);
    const y = this.beltY + card.laneOffset * (this.beltHeight * 0.45);
    card.container.setPosition(x, y);
    card.container.setDepth(card.uid === this.focusedUid ? 15 : 10 + Math.round(card.progress * 3));
  }

  private redrawCardFocus(card: ConveyorCardEntity): void {
    card.focusFrame.clear();
    const isFocused = card.uid === this.focusedUid && (card.stage === 'inspect' || card.stage === 'correct');
    if (!isFocused) return;

    const color = card.stage === 'correct' ? 0x38bdf8 : 0xfacc15;
    card.focusFrame.lineStyle(3.5, color, 0.95);
    card.focusFrame.strokeRoundedRect(-72, -82, 144, 164, 8);
  }

  private redrawCardTimer(card: ConveyorCardEntity): void {
    card.timerFill.clear();
    const ratio = Phaser.Math.Clamp(card.timeLeft / card.maxTime, 0, 1);
    const barW = 120;
    const barX = -barW / 2;
    const barY = 72;

    card.timerFill.fillStyle(0x0f172a, 0.9);
    card.timerFill.fillRoundedRect(barX - 1, barY - 1, barW + 2, 8, 3);

    const col = ratio > 0.45 ? 0x10b981 : ratio > 0.22 ? 0xf59e0b : 0xf43f5e;
    card.timerFill.fillStyle(col, 1);
    card.timerFill.fillRoundedRect(barX, barY, Math.max(2, barW * ratio), 6, 2);
  }

  private expireCard(card: ConveyorCardEntity): void {
    card.stage = 'failed';
    this.totalAudited += 1;
    this.audio?.play('error', { volume: 0.88 });
    this.applyCredibilityHit(18, card.template, 'Claim reached broadcast gate unverified');
    this.stampAndRouteCard(card, 'EXPIRED!', '#f43f5e', false);
    this.emitFeedback({
      tone: 'error',
      title: 'CLAIM SLIPPED PAST GATE (-18 CREDIBILITY)',
      detail: `Missed ${FALLACY_MAP[card.template.fallacy].name}: ${card.template.headline}`,
    });
    this.emitHud();
  }

  private stampAndRouteCard(
    card: ConveyorCardEntity,
    stampLabel: string,
    colorHex: string,
    success: boolean
  ): void {
    card.stage = success ? 'clearing' : 'failed';
    card.focusFrame.clear();

    const colorNum = Phaser.Display.Color.HexStringToColor(colorHex).color;
    const stamp = this.add
      .text(0, -6, stampLabel, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: colorHex,
        backgroundColor: '#0b1120',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setAngle(Phaser.Math.Between(-14, -6))
      .setScale(2.1);

    // Sharp border around stamp
    const border = this.add.graphics();
    border.lineStyle(3, colorNum, 1);
    const bw = stamp.width + 8;
    const bh = stamp.height + 6;
    border.strokeRoundedRect(-bw / 2, -6 - bh / 2, bw, bh, 4);
    border.setAngle(stamp.angle).setScale(2.1);

    card.container.add([border, stamp]);
    card.container.setDepth(17);

    // Stamp slam tween
    this.tweens.add({
      targets: [stamp, border],
      scaleX: 1,
      scaleY: 1,
      duration: 140,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.spawnPaperParticles(card.container.x, card.container.y, colorNum, success ? 12 : 8);
        if (success) {
          this.gateLaser.setFillStyle(0x10b981, 0.9);
          this.time.delayedCall(260, () => this.gateLaser.setFillStyle(0x38bdf8, 0.45));
        }

        // Rocket card through scanner gate and destroy
        this.tweens.add({
          targets: card.container,
          x: this.gateX + 75,
          alpha: 0,
          duration: 360,
          ease: 'Cubic.easeIn',
          onComplete: () => {
            card.container.destroy();
            this.cards = this.cards.filter((c) => c.uid !== card.uid);
            this.ensureFocus();
            this.emitHud();
          },
        });
      },
    });

    if (this.focusedUid === card.uid) {
      this.focusedUid = null;
      this.ensureFocus();
    }
  }

  private applyCredibilityHit(amount: number, template: ClaimTemplate, reason: string): void {
    this.streak = 0;
    this.credibility = Math.max(0, this.credibility - amount);
    this.missedLog.unshift({
      headline: template.headline,
      fallacy: template.fallacy,
      reason,
    });
    if (this.missedLog.length > 6) this.missedLog.pop();

    this.cameras.main.shake(150, 0.005);

    // Hostile source rebuttal clogs the desk!
    if (this.clogs.length < 3 && this.credibility > 0) {
      this.spawnRebuttalClog();
    }

    if (this.credibility <= 0) {
      this.triggerGameOver();
    }
  }

  private spawnRebuttalClog(): void {
    const uid = this.nextUid++;
    const xNorm = Phaser.Math.FloatBetween(0.26, 0.72);
    const yOffset = this.clogs.length % 2 === 0 ? -0.82 : 0.82;
    const x = Phaser.Math.Linear(this.beltLeft + 80, this.gateX - 90, xNorm);
    const y = this.beltY + yOffset * (this.beltHeight * 0.24);

    const container = this.add.container(x, y).setDepth(16);
    const sprite = this.add.image(0, 0, 'rebuttal_clog').setOrigin(0.5, 0.5);
    const label = this.add
      .text(0, 74, 'SHRED (2)', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#fef2f2',
        backgroundColor: '#dc2626',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5, 0.5);

    container.add([sprite, label]);
    const clogScale = (this.beltHeight * 0.52) / 256;
    container.setScale(clogScale * 1.35);
    container.setSize(220, 220);
    container.setInteractive({ useHandCursor: true });

    const clog: ClogEntity = {
      uid,
      hitsLeft: 2,
      maxHits: 2,
      xNorm,
      yOffset,
      container,
      sprite,
      label,
    };

    container.on('pointerdown', () => this.hitClog(clog));

    this.tweens.add({
      targets: container,
      scaleX: clogScale,
      scaleY: clogScale,
      duration: 180,
      ease: 'Back.easeOut',
    });

    this.clogs.push(clog);
  }

  private onClaimCleared(): void {
    this.clearedInShift += 1;
    if (this.clearedInShift >= this.shiftTarget && this.screen === 'playing') {
      const bonus = Math.round(this.credibility * 4 + this.shift * 100);
      this.lastShiftBonus = bonus;
      this.addScore(bonus);
      this.screen = 'shift_clear';
      this.audio?.play('peer', { volume: 0.9 });
      this.emitHud();
    }
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    this.persistHighScore();
    this.emitHud();
  }

  private addScore(points: number): void {
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.persistHighScore();
    }
  }

  private persistHighScore(): void {
    saveState('logic_desk_highscore', this.highScore).catch(() => {});
  }

  private shakeCard(card: ConveyorCardEntity): void {
    const baseX = card.container.x;
    this.tweens.add({
      targets: card.container,
      x: baseX + 8,
      duration: 50,
      yoyo: true,
      repeat: 2,
    });
  }

  private spawnPaperParticles(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.add
        .rectangle(x, y, Phaser.Math.Between(5, 10), Phaser.Math.Between(4, 8), color, 0.95)
        .setDepth(26);
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.FloatBetween(28, 76);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        angle: Phaser.Math.Between(-180, 180),
        alpha: 0,
        duration: Phaser.Math.Between(280, 460),
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private ensureFocus(): void {
    const current = this.getFocusedCard();
    if (current && (current.stage === 'inspect' || current.stage === 'correct')) {
      return;
    }
    const candidates = this.cards.filter((c) => c.stage === 'inspect' || c.stage === 'correct');
    if (candidates.length === 0) {
      this.focusedUid = null;
      return;
    }
    candidates.sort((a, b) => b.progress - a.progress);
    this.focusedUid = candidates[0].uid;
    for (const c of this.cards) {
      this.redrawCardFocus(c);
    }
  }

  private getFocusedCard(): ConveyorCardEntity | null {
    if (this.focusedUid === null) return null;
    return this.cards.find((c) => c.uid === this.focusedUid) ?? null;
  }

  private clearAllEntities(): void {
    for (const c of this.cards) c.container.destroy();
    this.cards = [];
    for (const clog of this.clogs) clog.container.destroy();
    this.clogs = [];
    this.focusedUid = null;
  }

  private emitFeedback(banner: FeedbackBanner): void {
    this.eventsBus.emit('feedback', banner);
  }

  public getHudSnapshot(): HudSnapshot {
    const fc = this.getFocusedCard();
    const focusedCard: ActiveCardSnapshot | null = fc
      ? {
          uid: fc.uid,
          template: fc.template,
          stage: fc.stage,
          progress: fc.progress,
          timeLeft: fc.timeLeft,
          maxTime: fc.maxTime,
          isBreaking: fc.isBreaking,
          shuffledCorrections: fc.shuffledCorrections,
          wrongTagAttempts: fc.wrongTagAttempts,
        }
      : null;

    const accuracy =
      this.totalAudited > 0 ? Math.round((this.totalCorrect / this.totalAudited) * 100) : 100;

    return {
      screen: this.screen,
      shift: this.shift,
      score: this.score,
      highScore: this.highScore,
      credibility: Math.round(this.credibility),
      maxCredibility: this.maxCredibility,
      streak: this.streak,
      bestStreak: this.bestStreak,
      clearedInShift: this.clearedInShift,
      shiftTarget: this.shiftTarget,
      totalAudited: this.totalAudited,
      totalCorrect: this.totalCorrect,
      accuracy,
      peerCharges: this.peerCharges,
      maxPeerCharges: this.maxPeerCharges,
      peerCooldown: this.peerCooldown,
      peerCooldownMax: this.peerCooldownMax,
      breakingActive: this.breakingTimer > 0,
      breakingTimer: this.breakingTimer,
      clogsCount: this.clogs.length,
      focusedCard,
      activeCardsCount: this.cards.filter(
        (c) => c.stage === 'inspect' || c.stage === 'correct'
      ).length,
      muted: this.audio ? this.audio.isMuted() : false,
      missedLog: [...this.missedLog],
      lastShiftBonus: this.lastShiftBonus,
    };
  }

  private emitHud(): void {
    this.eventsBus.emit('hud', this.getHudSnapshot());
  }
}
