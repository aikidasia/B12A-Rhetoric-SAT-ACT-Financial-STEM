import Phaser from 'phaser';
import { STAKEHOLDERS } from '../data/scenarios';
import type { NegotiationEngine } from '../state';
import type { BriefOutcome, StakeholderId, StakeholderState } from '../types';

interface SeatVisual {
  id: StakeholderId;
  container: Phaser.GameObjects.Container;
  glowRing: Phaser.GameObjects.Arc;
  portrait: Phaser.GameObjects.Sprite;
  namePlateBg: Phaser.GameObjects.Graphics;
  nameText: Phaser.GameObjects.Text;
  roleText: Phaser.GameObjects.Text;
  meterBg: Phaser.GameObjects.Graphics;
  meterFill: Phaser.GameObjects.Graphics;
  statusText: Phaser.GameObjects.Text;
  pctText: Phaser.GameObjects.Text;
  tooltipPlate: Phaser.GameObjects.Container;
  displayedPct: number;
  targetPct: number;
  baseX: number;
  baseY: number;
}

const SEAT_ANCHORS: Record<StakeholderId, { nx: number; ny: number }> = {
  // Positioned cleanly around the upper & side blotters of the mahogany table,
  // leaving the bottom ~42% free for the player's Brief-Crafting Desk.
  vance: { nx: 0.16, ny: 0.43 },
  morales: { nx: 0.37, ny: 0.24 },
  chen: { nx: 0.63, ny: 0.24 },
  okafor: { nx: 0.84, ny: 0.43 },
};

export class ChamberScene extends Phaser.Scene {
  private engine!: NegotiationEngine;
  private onReadyCallback?: () => void;

  private bg!: Phaser.GameObjects.Image;
  private tableFlash!: Phaser.GameObjects.Rectangle;
  private vignette!: Phaser.GameObjects.Graphics;
  private treatyScroll!: Phaser.GameObjects.Image;
  private gavelSprite!: Phaser.GameObjects.Image;
  private shockwaveRing!: Phaser.GameObjects.Arc;
  private shockwaveRing2!: Phaser.GameObjects.Arc;
  private seats: Map<StakeholderId, SeatVisual> = new Map();
  private dustMotes: { sprite: Phaser.GameObjects.Arc; vx: number; vy: number; phase: number }[] = [];
  private activeSpeakerId: StakeholderId | null = null;
  private elapsed = 0;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ChamberScene' });
  }

  setDependencies(engine: NegotiationEngine, onReady: () => void): void {
    this.engine = engine;
    this.onReadyCallback = onReady;
  }

  preload(): void {
    this.load.image('chamber_bg', 'assets/backgrounds/chamber_bg.png');
    this.load.image('gavel', 'assets/sprites/gavel.png');
    this.load.image('treaty_scroll', 'assets/sprites/treaty_scroll.png');
    this.load.spritesheet('councilors', 'assets/sprites/councilors_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  create(): void {
    this.seats.clear();
    this.dustMotes = [];
    this.elapsed = 0;

    // 1. Background mahogany council chamber
    this.bg = this.add.image(0, 0, 'chamber_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle warm radial vignette overlay
    this.vignette = this.add.graphics().setDepth(1);

    // 2. Center table props: Treaty Folio & Ceremonial Gavel
    this.treatyScroll = this.add.image(0, 0, 'treaty_scroll').setOrigin(0.5, 0.5).setDepth(4);
    this.gavelSprite = this.add.image(0, 0, 'gavel').setOrigin(0.5, 0.5).setDepth(6);

    // Expanding shockwave rings for Gavel Strike
    this.shockwaveRing = this.add
      .circle(0, 0, 24, 0xf2c86b, 0)
      .setStrokeStyle(5, 0xffdf8e, 0)
      .setDepth(5);
    this.shockwaveRing2 = this.add
      .circle(0, 0, 24, 0xffffff, 0)
      .setStrokeStyle(3, 0xfff5d6, 0)
      .setDepth(5);

    // Dramatic table flash overlay
    this.tableFlash = this.add
      .rectangle(0, 0, 100, 100, 0xffdc8a, 0)
      .setOrigin(0, 0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(18);

    // 3. Ambient warm chandelier dust motes
    for (let i = 0; i < 16; i++) {
      const mote = this.add
        .circle(
          Phaser.Math.Between(100, 1180),
          Phaser.Math.Between(80, 520),
          Phaser.Math.FloatBetween(1.4, 2.8),
          0xf5d48a,
          Phaser.Math.FloatBetween(0.12, 0.32)
        )
        .setDepth(7);
      this.dustMotes.push({
        sprite: mote,
        vx: Phaser.Math.FloatBetween(-6, 6),
        vy: Phaser.Math.FloatBetween(-4, 4),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    // 4. Create the 4 interactive stakeholder seats around the council table
    for (const cfg of STAKEHOLDERS) {
      const state = this.engine.stakeholders[cfg.id];
      this.createSeatVisual(state);
    }

    // Bind responsive layout
    this.layoutScene(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Bind engine events
    this.engine.on('roundReady', this.handleRoundReady, this);
    this.engine.on('twistTriggered', this.handleTwistTriggered, this);
    this.engine.on('briefResolved', this.handleBriefResolved, this);
    this.engine.on('stateChanged', this.handleStateChanged, this);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.engine.off('roundReady', this.handleRoundReady, this);
      this.engine.off('twistTriggered', this.handleTwistTriggered, this);
      this.engine.off('briefResolved', this.handleBriefResolved, this);
      this.engine.off('stateChanged', this.handleStateChanged, this);
    });

    this.onReadyCallback?.();
  }

  private createSeatVisual(state: StakeholderState): void {
    const container = this.add.container(0, 0).setDepth(10);

    // Golden speaking highlight ring behind portrait
    const glowRing = this.add.circle(0, 0, 52, 0xecc464, 0).setStrokeStyle(3, 0xffdf88, 0);

    // Portrait medallion sprite
    const portrait = this.add.sprite(0, 0, 'councilors', state.portraitFrame).setDisplaySize(90, 90);
    portrait.setInteractive({ useHandCursor: true });

    // Diegetic dark mahogany nameplate + sentiment meter right below portrait
    const namePlateBg = this.add.graphics();
    namePlateBg.fillStyle(0x1b0e08, 0.92);
    namePlateBg.lineStyle(1.5, 0xc99d4b, 0.95);
    namePlateBg.fillRoundedRect(-74, 44, 148, 52, 7);
    namePlateBg.strokeRoundedRect(-74, 44, 148, 52, 7);

    const nameText = this.add
      .text(0, 52, state.name, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f5ebd6',
      })
      .setOrigin(0.5, 0.5);

    const roleText = this.add
      .text(0, 65, state.role, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '11px',
        color: '#d9b87c',
      })
      .setOrigin(0.5, 0.5);

    const meterBg = this.add.graphics();
    meterBg.fillStyle(0x0c0604, 0.95);
    meterBg.lineStyle(1, 0x8f6c36, 0.8);
    meterBg.fillRoundedRect(-64, 75, 92, 9, 4);
    meterBg.strokeRoundedRect(-64, 75, 92, 9, 4);

    const meterFill = this.add.graphics();

    const pctText = this.add
      .text(65, 79, `${state.sentiment}%`, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f5ebd6',
      })
      .setOrigin(1, 0.5);

    const statusText = this.add
      .text(-64, 89, 'UNDECIDED', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#e3b35c',
      })
      .setOrigin(0, 0.5);

    // Interactive priority tooltip when clicking/hovering a councilor
    const tooltipPlate = this.add.container(0, -64).setVisible(false);
    const tipBg = this.add.graphics();
    tipBg.fillStyle(0x22120b, 0.96);
    tipBg.lineStyle(1.5, 0xe7c47a, 1);
    tipBg.fillRoundedRect(-96, -18, 192, 34, 6);
    tipBg.strokeRoundedRect(-96, -18, 192, 34, 6);
    const tipTxt = this.add
      .text(0, -1, `Priority: ${state.priority}`, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '11px',
        color: '#f5ebd6',
        align: 'center',
        wordWrap: { width: 180 },
      })
      .setOrigin(0.5, 0.5);
    tooltipPlate.add([tipBg, tipTxt]);

    portrait.on('pointerover', () => tooltipPlate.setVisible(true));
    portrait.on('pointerout', () => tooltipPlate.setVisible(false));
    portrait.on('pointerdown', () => {
      tooltipPlate.setVisible(!tooltipPlate.visible);
    });

    container.add([
      glowRing,
      portrait,
      namePlateBg,
      nameText,
      roleText,
      meterBg,
      meterFill,
      pctText,
      statusText,
      tooltipPlate,
    ]);

    const seat: SeatVisual = {
      id: state.id,
      container,
      glowRing,
      portrait,
      namePlateBg,
      nameText,
      roleText,
      meterBg,
      meterFill,
      statusText,
      pctText,
      tooltipPlate,
      displayedPct: state.sentiment,
      targetPct: state.sentiment,
      baseX: 0,
      baseY: 0,
    };

    this.drawSeatMeter(seat, state.sentiment);
    this.seats.set(state.id, seat);
  }

  private drawSeatMeter(seat: SeatVisual, value: number): void {
    const pct = Phaser.Math.Clamp(value, 0, 100);
    let fillColor = 0xc9862c; // Undecided amber
    let label = 'UNDECIDED';
    let labelColor = '#f0c46c';

    if (pct >= 70) {
      fillColor = 0x3ea36a; // Consensus emerald
      label = 'CONSENSUS';
      labelColor = '#8ce8b3';
    } else if (pct < 40) {
      fillColor = 0xc44242; // Opposed crimson
      label = 'OPPOSED';
      labelColor = '#ff9c9c';
    }

    seat.meterFill.clear();
    const w = Math.max(4, Math.round((pct / 100) * 90));
    seat.meterFill.fillStyle(fillColor, 1);
    seat.meterFill.fillRoundedRect(-63, 76, w, 7, 3);

    // 70% threshold tick mark on meter
    seat.meterFill.fillStyle(0xfff4d6, 0.9);
    seat.meterFill.fillRect(-63 + Math.round(0.7 * 90), 75, 1.5, 9);

    seat.pctText.setText(`${Math.round(pct)}%`);
    seat.statusText.setText(label).setColor(labelColor);
  }

  private layoutScene(width: number, height: number): void {
    const w = Math.max(320, width);
    const h = Math.max(240, height);

    // Cover-scale the 2048x1024 council chamber background, biased slightly upward so the table sits in the upper playfield
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w * 0.5, h * 0.44).setScale(bgScale);

    // Vignette & table flash
    this.vignette.clear();
    this.vignette.fillStyle(0x100704, 0.28);
    this.vignette.fillRect(0, 0, w, h);

    this.tableFlash.setPosition(0, 0).setSize(w, h);

    // Compact scale factor for smaller / mobile landscape viewports
    const isShort = h < 500;
    const uiScale = Phaser.Math.Clamp(Math.min(w / 1180, h / 660), 0.54, 1.05);

    // Center table props (Treaty Folio + Ceremonial Gavel)
    const tableCenterX = w * 0.5;
    const tableCenterY = isShort ? h * 0.24 : h * 0.42;

    this.treatyScroll
      .setPosition(tableCenterX - (isShort ? 38 : 54) * uiScale, tableCenterY + 4 * uiScale)
      .setScale((isShort ? 0.34 : 0.46) * uiScale)
      .setAngle(-4);

    this.gavelSprite
      .setPosition(tableCenterX + (isShort ? 44 : 64) * uiScale, tableCenterY + 4 * uiScale)
      .setScale((isShort ? 0.34 : 0.46) * uiScale)
      .setAngle(-12);

    this.shockwaveRing.setPosition(this.gavelSprite.x, this.gavelSprite.y);
    this.shockwaveRing2.setPosition(this.gavelSprite.x, this.gavelSprite.y);

    // Position the 4 councilor seats cleanly above the bottom desk area
    const shortAnchors: Record<StakeholderId, { nx: number; ny: number }> = {
      vance: { nx: 0.13, ny: 0.23 },
      morales: { nx: 0.34, ny: 0.22 },
      chen: { nx: 0.66, ny: 0.22 },
      okafor: { nx: 0.87, ny: 0.23 },
    };

    for (const [id, seat] of this.seats.entries()) {
      const anchor = isShort ? shortAnchors[id] : SEAT_ANCHORS[id];
      const sx = w * anchor.nx;
      const sy = h * anchor.ny;
      seat.baseX = sx;
      seat.baseY = sy;
      seat.container.setPosition(sx, sy).setScale(uiScale * (isShort ? 0.88 : 0.92));
    }
  }

  private handleRoundReady(): void {
    this.activeSpeakerId = this.engine.currentRound.speakerId;
    this.syncAllSeats();
  }

  private handleStateChanged(): void {
    if (this.engine.screen === 'title') {
      this.activeSpeakerId = null;
    }
    this.syncAllSeats();
  }

  private syncAllSeats(): void {
    for (const [id, seat] of this.seats.entries()) {
      const st = this.engine.stakeholders[id];
      seat.targetPct = st.sentiment;
    }
  }

  private handleTwistTriggered(
    _twist: unknown,
    deltas: Partial<Record<StakeholderId, number>>
  ): void {
    // Dramatic crimson/amber chamber alert pulse + shake
    this.cameras.main.shake(260, 0.0045);
    this.tableFlash.setFillStyle(0xd94b38, 0.32);
    this.tweens.add({
      targets: this.tableFlash,
      alpha: { from: 0.32, to: 0 },
      duration: 520,
      ease: 'Cubic.easeOut',
    });

    for (const [id, delta] of Object.entries(deltas) as [StakeholderId, number][]) {
      if (delta !== 0) {
        this.spawnDeltaPopup(id, delta);
      }
    }
    this.syncAllSeats();
  }

  private handleBriefResolved(outcome: BriefOutcome): void {
    if (outcome.gavelStrike) {
      this.triggerGavelStrike();
    } else if (outcome.verdict === 'pushback') {
      this.cameras.main.shake(220, 0.004);
      this.tableFlash.setFillStyle(0xb83232, 0.26);
      this.tweens.add({
        targets: this.tableFlash,
        alpha: { from: 0.26, to: 0 },
        duration: 420,
        ease: 'Quad.easeOut',
      });
    } else {
      this.tableFlash.setFillStyle(0xd9a246, 0.16);
      this.tweens.add({
        targets: this.tableFlash,
        alpha: { from: 0.16, to: 0 },
        duration: 340,
        ease: 'Quad.easeOut',
      });
    }

    for (const [id, delta] of Object.entries(outcome.deltas) as [StakeholderId, number][]) {
      if (delta !== 0) {
        this.spawnDeltaPopup(id, delta);
      }
    }
    this.syncAllSeats();
  }

  public triggerGavelStrike(): void {
    const baseScale = this.gavelSprite.scaleX;
    const gx = this.gavelSprite.x;
    const gy = this.gavelSprite.y;

    this.tweens.killTweensOf(this.gavelSprite);

    // 1. Lift gavel back, then slam sharply onto sounding block
    this.tweens.chain({
      targets: this.gavelSprite,
      tweens: [
        {
          scaleX: baseScale * 1.24,
          scaleY: baseScale * 1.24,
          angle: -34,
          y: gy - 14,
          duration: 130,
          ease: 'Back.easeOut',
        },
        {
          scaleX: baseScale * 0.94,
          scaleY: baseScale * 0.94,
          angle: 8,
          y: gy + 3,
          duration: 75,
          ease: 'Expo.easeIn',
          onComplete: () => {
            // Dramatic table flash + camera impact thump + expanding golden shockwaves
            this.cameras.main.shake(240, 0.006);
            this.tableFlash.setFillStyle(0xffe194, 0.45);
            this.tweens.add({
              targets: this.tableFlash,
              alpha: { from: 0.45, to: 0 },
              duration: 560,
              ease: 'Cubic.easeOut',
            });

            this.shockwaveRing
              .setPosition(gx, gy)
              .setScale(0.5)
              .setAlpha(1)
              .setStrokeStyle(5, 0xffdf8e, 0.95);
            this.tweens.add({
              targets: this.shockwaveRing,
              scale: 12,
              alpha: 0,
              duration: 620,
              ease: 'Cubic.easeOut',
            });

            this.shockwaveRing2
              .setPosition(gx, gy)
              .setScale(0.35)
              .setAlpha(0.9)
              .setStrokeStyle(3, 0xfff5d6, 0.85);
            this.tweens.add({
              targets: this.shockwaveRing2,
              scale: 8.5,
              alpha: 0,
              duration: 460,
              delay: 45,
              ease: 'Quad.easeOut',
            });

            // Gold ink/sparkle burst radiating from the gavel block
            for (let i = 0; i < 14; i++) {
              const ang = (Math.PI * 2 * i) / 14 + Phaser.Math.FloatBetween(-0.15, 0.15);
              const dist = Phaser.Math.FloatBetween(55, 145);
              const spark = this.add
                .circle(gx, gy, Phaser.Math.FloatBetween(2.2, 4.2), 0xffe49e, 0.95)
                .setDepth(16);
              this.tweens.add({
                targets: spark,
                x: gx + Math.cos(ang) * dist,
                y: gy + Math.sin(ang) * dist,
                alpha: 0,
                scale: 0.2,
                duration: Phaser.Math.Between(360, 620),
                ease: 'Cubic.easeOut',
                onComplete: () => spark.destroy(),
              });
            }
          },
        },
        {
          scaleX: baseScale,
          scaleY: baseScale,
          angle: -12,
          y: gy,
          duration: 210,
          ease: 'Bounce.easeOut',
        },
      ],
    });
  }

  private spawnDeltaPopup(id: StakeholderId, delta: number): void {
    const seat = this.seats.get(id);
    if (!seat) return;

    const isPos = delta > 0;
    const text = this.add
      .text(seat.baseX, seat.baseY - 46, `${isPos ? '+' : ''}${delta}%`, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: isPos ? '#94f2bc' : '#ff9898',
        stroke: '#1a0c07',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(22);

    this.tweens.add({
      targets: text,
      y: seat.baseY - 92,
      alpha: { from: 1, to: 0 },
      duration: 1250,
      ease: 'Cubic.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    // Gentle chandelier dust motes drift
    const w = this.scale.width;
    const h = this.scale.height;
    for (const m of this.dustMotes) {
      m.sprite.x += m.vx * dt;
      m.sprite.y += m.vy * dt;
      m.sprite.alpha = 0.14 + 0.14 * Math.sin(this.elapsed * 1.4 + m.phase);
      if (m.sprite.x < 0) m.sprite.x = w;
      if (m.sprite.x > w) m.sprite.x = 0;
      if (m.sprite.y < 0) m.sprite.y = h * 0.65;
      if (m.sprite.y > h * 0.65) m.sprite.y = 0;
    }

    // Smoothly animate each stakeholder's sentiment bar + active speaker golden pulse
    for (const [id, seat] of this.seats.entries()) {
      const diff = seat.targetPct - seat.displayedPct;
      if (Math.abs(diff) > 0.15) {
        seat.displayedPct += diff * Math.min(1, dt * 6.5);
        this.drawSeatMeter(seat, seat.displayedPct);
      }

      const isSpeaker =
        this.engine.screen === 'playing' &&
        this.engine.phase === 'crafting' &&
        id === this.activeSpeakerId;

      if (isSpeaker) {
        const pulse = 0.55 + 0.35 * Math.sin(this.elapsed * 4.2);
        seat.glowRing.setFillStyle(0xecc464, 0.16 * pulse);
        seat.glowRing.setStrokeStyle(3.5, 0xffe08a, 0.85 * pulse);
        seat.glowRing.setScale(1.0 + 0.06 * Math.sin(this.elapsed * 4.2));
      } else {
        seat.glowRing.setFillStyle(0xecc464, 0);
        seat.glowRing.setStrokeStyle(0, 0xffe08a, 0);
      }
    }
  }
}
