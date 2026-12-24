import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { PUZZLES, EDITION_TITLES } from '../puzzles';
import { StudioAudio } from '../audio';
import type { GameStateSnapshot, HeadlinePuzzle, SaveProgress } from '../types';

const DEFAULT_SAVE: SaveProgress = {
  highScore: 0,
  bestStreak: 0,
  editionsCleared: 0,
};

const PALETTE = {
  ink: 0x1b1714,
  inkStr: '#1B1714',
  cream: 0xfbf5e6,
  creamStr: '#FBF5E6',
  paperDark: 0xf0e2c3,
  paperDarkStr: '#F0E2C3',
  amber: 0xe0911e,
  amberStr: '#E0911E',
  amberBright: 0xf6c445,
  amberBrightStr: '#F6C445',
  crimson: 0xc93228,
  crimsonStr: '#C93228',
  emerald: 0x237a4b,
  emeraldStr: '#237A4B',
  muted: 0x6b5c4d,
  mutedStr: '#6B5C4D',
};

interface SlotVisual {
  index: number;
  container: Phaser.GameObjects.Container;
  hitRect: Phaser.GameObjects.Rectangle;
  bgGfx: Phaser.GameObjects.Graphics;
  dashText: Phaser.GameObjects.Text;
  x: number;
  y: number;
  w: number;
  h: number;
}

export class StudioScene extends Phaser.Scene {
  private audio!: StudioAudio;
  private save: SaveProgress = { ...DEFAULT_SAVE };

  // Game state
  private screen: 'title' | 'playing' | 'golden' | 'gameover' = 'title';
  private puzzleIndex = 0;
  private slotValues: boolean[] = [];
  private score = 0;
  private streak = 0;
  private lives = 3;
  private puzzleSolved = false;
  private hadMistakeOnPuzzle = false;
  private lastResult: 'idle' | 'backfire' | 'clear' | 'golden' = 'idle';
  private rulesOpen = false;
  private elapsedSim = 0;

  // Root visual layers
  private bgImage!: Phaser.GameObjects.Image;
  private bgVignette!: Phaser.GameObjects.Graphics;
  private hudLayer!: Phaser.GameObjects.Container;
  private pressLayer!: Phaser.GameObjects.Container;
  private comicLayer!: Phaser.GameObjects.Container;
  private controlLayer!: Phaser.GameObjects.Container;
  private stampLayer!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;
  private overlayLayer!: Phaser.GameObjects.Container;
  private rulesLayer!: Phaser.GameObjects.Container;

  // Dynamic references inside layers
  private slotVisuals: SlotVisual[] = [];
  private comicImg!: Phaser.GameObjects.Image;
  private comicFrameGfx!: Phaser.GameObjects.Graphics;
  private comicStatusBg!: Phaser.GameObjects.Graphics;
  private comicStatusText!: Phaser.GameObjects.Text;
  private comicCaptionText!: Phaser.GameObjects.Text;
  private comicBackfireBanner!: Phaser.GameObjects.Container;
  private comicBackfireText!: Phaser.GameObjects.Text;
  private comicBoxRect = { x: 0, y: 0, w: 400, h: 300 };

  // HUD texts
  private hudEditionText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudStreakText!: Phaser.GameObjects.Text;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Control panel dynamic references
  private liveProofText!: Phaser.GameObjects.Text;
  private statusNoteText!: Phaser.GameObjects.Text;
  private primaryBtnText!: Phaser.GameObjects.Text;
  private primaryBtnBg!: Phaser.GameObjects.Graphics;
  private primaryBtnDims = { w: 220, h: 52 };
  private goldenBannerGfx?: Phaser.GameObjects.Graphics;
  private pressBoxRect = { x: 0, y: 0, w: 800, h: 120 };

  // Stamp hint prop
  private stampSprite!: Phaser.GameObjects.Image;
  private stampMarkContainer!: Phaser.GameObjects.Container;

  // Resize handler ref
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'StudioScene' });
  }

  public preload(): void {
    this.load.image('desk_bg', 'assets/backgrounds/desk_bg.png');
    this.load.image('gold_seal', 'assets/sprites/gold_seal.png');
    this.load.image('ink_stamp', 'assets/sprites/ink_stamp.png');

    for (const p of PUZZLES) {
      const clearPath = `assets/comics/${p.id}_clear.jpg`;
      const absurdPath = `assets/comics/${p.id}_absurd.jpg`;
      this.load.image(p.clearComicKey, clearPath);
      this.load.image(p.absurdComicKey, absurdPath);
    }
  }

  public create(): void {
    // Reset singleton scene state cleanly
    this.screen = 'title';
    this.puzzleIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.lives = 3;
    this.puzzleSolved = false;
    this.hadMistakeOnPuzzle = false;
    this.lastResult = 'idle';
    this.rulesOpen = false;
    this.slotVisuals = [];

    this.audio = new StudioAudio();
    this.hydrateSave();

    // Create particle texture once globally
    if (!this.textures.exists('spark_dot')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(6, 6, 6);
      g.generateTexture('spark_dot', 12, 12);
      g.destroy();
    }

    // Background layer
    this.bgImage = this.add.image(0, 0, 'desk_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.bgVignette = this.add.graphics().setDepth(1);

    // Main gameplay containers
    this.hudLayer = this.add.container(0, 0).setDepth(10);
    this.pressLayer = this.add.container(0, 0).setDepth(15);
    this.comicLayer = this.add.container(0, 0).setDepth(15);
    this.controlLayer = this.add.container(0, 0).setDepth(15);
    this.stampLayer = this.add.container(0, 0).setDepth(25);
    this.fxLayer = this.add.container(0, 0).setDepth(30);
    this.overlayLayer = this.add.container(0, 0).setDepth(40);
    this.rulesLayer = this.add.container(0, 0).setDepth(50).setVisible(false);

    // Prepare stamp sprite (hidden until Hint or Backfire)
    this.stampMarkContainer = this.add.container(0, 0).setVisible(false);
    this.stampSprite = this.add.image(0, 0, 'ink_stamp').setOrigin(0.5, 0.85).setVisible(false);
    this.stampLayer.add([this.stampMarkContainer, this.stampSprite]);

    // Initialize puzzle 0 slot state so live preview works immediately
    this.loadPuzzleState(0);

    // First-gesture audio unlock
    this.input.once('pointerdown', () => {
      void this.audio.unlockAndStart();
    });

    // Keyboard controls
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      void this.audio.unlockAndStart();
      if (this.rulesOpen) {
        if (ev.code === 'Escape' || ev.code === 'Enter' || ev.code === 'Space') {
          this.toggleRules(false);
        }
        return;
      }
      if (this.screen === 'title') {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          this.startShift();
        }
        return;
      }
      if (this.screen === 'golden' || this.screen === 'gameover') {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          this.advanceAfterGolden();
        }
        return;
      }
      if (this.screen === 'playing') {
        if (ev.code === 'Digit1') this.toggleSlot(0);
        else if (ev.code === 'Digit2') this.toggleSlot(1);
        else if (ev.code === 'KeyH') this.requestHint();
        else if (ev.code === 'KeyR') this.resetCurrentSlots();
        else if (ev.code === 'KeyM') this.handleToggleMute();
        else if (ev.code === 'Enter' || ev.code === 'Space') {
          if (this.puzzleSolved) this.nextPuzzle();
          else this.submitHeadline();
        }
      }
    });

    // Layout now + subscribe to resize
    this.rebuildAllUI(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene || !this.sys.isActive()) return;
      this.rebuildAllUI(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
        this.onResizeBound = undefined;
      }
    });

    // Expose deterministic window.game handle
    this.syncWindowHandle();
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<SaveProgress>('headline_hyphen_save', DEFAULT_SAVE);
      if (loaded && typeof loaded === 'object') {
        this.save = {
          highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
          bestStreak: Number.isFinite(loaded.bestStreak) ? loaded.bestStreak : 0,
          editionsCleared: Number.isFinite(loaded.editionsCleared) ? loaded.editionsCleared : 0,
        };
      }
      this.syncWindowHandle();
    } catch {
      // ignore storage errors
    }
  }

  private persistSave(): void {
    this.save.highScore = Math.max(this.save.highScore, this.score);
    this.save.bestStreak = Math.max(this.save.bestStreak, this.streak);
    void saveState('headline_hyphen_save', this.save);
  }

  private currentPuzzle(): HeadlinePuzzle {
    return PUZZLES[Math.min(this.puzzleIndex, PUZZLES.length - 1)];
  }

  private loadPuzzleState(idx: number): void {
    this.puzzleIndex = Math.max(0, Math.min(idx, PUZZLES.length - 1));
    const p = this.currentPuzzle();
    this.slotValues = p.slots.map((s) => s.initialHyphen);
    this.puzzleSolved = false;
    this.hadMistakeOnPuzzle = false;
    this.lastResult = 'idle';
    this.hideStampHint();
  }

  private isCurrentConfigCorrect(): boolean {
    const p = this.currentPuzzle();
    return p.slots.every((s, idx) => this.slotValues[idx] === s.targetHyphen);
  }

  private findFirstWrongSlot(): number {
    const p = this.currentPuzzle();
    for (let i = 0; i < p.slots.length; i++) {
      if (this.slotValues[i] !== p.slots[i].targetHyphen) return i;
    }
    return -1;
  }

  // ─── PUBLIC ACTIONS (also exposed on window.game) ─────────────────────────

  public startShift(): void {
    if (this.screen !== 'title') return;
    void this.audio.unlockAndStart();
    this.audio.playClick();
    this.screen = 'playing';
    this.score = 0;
    this.streak = 0;
    this.lives = 3;
    this.loadPuzzleState(0);
    this.rebuildAllUI(this.scale.width, this.scale.height);
    this.syncWindowHandle();
  }

  public toggleSlot(slotIdx: number): void {
    if (this.screen !== 'playing' || this.puzzleSolved) return;
    if (slotIdx < 0 || slotIdx >= this.slotValues.length) return;

    void this.audio.unlockAndStart();
    const nextVal = !this.slotValues[slotIdx];
    this.slotValues[slotIdx] = nextVal;
    this.lastResult = 'idle';
    this.hideStampHint();

    if (nextVal) {
      this.audio.playSnap();
    } else {
      this.audio.playDetach();
    }

    // Visual tactile bounce on the slot
    const vis = this.slotVisuals[slotIdx];
    if (vis) {
      this.redrawSingleSlot(vis, nextVal);
      this.tweens.killTweensOf(vis.container);
      vis.container.setScale(nextVal ? 1.2 : 0.85);
      this.tweens.add({
        targets: vis.container,
        scaleX: 1,
        scaleY: 1,
        duration: 180,
        ease: 'Back.easeOut',
      });
      this.spawnSparkBurst(
        this.pressLayer.x + vis.x,
        this.pressLayer.y + vis.y,
        nextVal ? PALETTE.amberBright : PALETTE.ink,
        8
      );
    }

    this.refreshLiveComic(true);
    this.syncWindowHandle();
  }

  public resetCurrentSlots(): void {
    if (this.screen !== 'playing' || this.puzzleSolved) return;
    void this.audio.unlockAndStart();
    this.audio.playDetach();
    const p = this.currentPuzzle();
    this.slotValues = p.slots.map((s) => s.initialHyphen);
    this.hideStampHint();
    this.slotVisuals.forEach((v, idx) => this.redrawSingleSlot(v, this.slotValues[idx]));
    this.refreshLiveComic(true);
    this.syncWindowHandle();
  }

  public requestHint(): void {
    if (this.screen !== 'playing' || this.puzzleSolved) return;
    void this.audio.unlockAndStart();
    const wrongIdx = this.findFirstWrongSlot();
    if (wrongIdx === -1) {
      this.audio.playClick();
      this.statusNoteText?.setText('Looks spotless! Hit PRINT HEADLINE to send it to press.');
      return;
    }
    this.showRedInkStamp(wrongIdx);
    this.syncWindowHandle();
  }

  public submitHeadline(): void {
    if (this.screen !== 'playing' || this.puzzleSolved) return;
    void this.audio.unlockAndStart();

    if (this.isCurrentConfigCorrect()) {
      // SUCCESS!
      this.puzzleSolved = true;
      const cleanBonus = this.hadMistakeOnPuzzle ? 100 : 150;
      this.streak = this.hadMistakeOnPuzzle ? 1 : this.streak + 1;
      const streakBonus = this.streak >= 2 ? (this.streak - 1) * 25 : 0;
      this.score += cleanBonus + streakBonus;
      this.lastResult = this.hadMistakeOnPuzzle ? 'clear' : 'golden';
      this.hideStampHint();
      this.persistSave();

      // Audio & Golden Ink Press Juice
      if (!this.hadMistakeOnPuzzle) {
        this.audio.playGoldenFanfare();
      } else {
        this.audio.playPrintSuccess();
      }

      this.playGoldenHeadlineEffect(!this.hadMistakeOnPuzzle);
      this.refreshHudTexts();

      const p = this.currentPuzzle();
      this.statusNoteText?.setText(`PRINTED! ${p.ruleSummary}`);
      this.primaryBtnText?.setText(
        this.isEndOfEdition(this.puzzleIndex) ? 'GOLDEN EDITION →' : 'NEXT HEADLINE →'
      );
      this.redrawPrimaryButton(true);
      this.refreshLiveComic(false);

      // Update edition progress badge
      this.rebuildControlPanel(this.scale.width, this.scale.height);
      this.syncWindowHandle();
    } else {
      // COMIC BACKFIRE!
      this.hadMistakeOnPuzzle = true;
      this.streak = 0;
      this.lastResult = 'backfire';
      this.audio.playBackfire();
      this.refreshHudTexts();

      this.triggerComicBackfireAnimation();

      const wrongIdx = this.findFirstWrongSlot();
      if (wrongIdx !== -1) {
        this.time.delayedCall(260, () => {
          if (this.screen === 'playing' && !this.puzzleSolved) {
            this.showRedInkStamp(wrongIdx);
          }
        });
      }
      this.syncWindowHandle();
    }
  }

  public nextPuzzle(): void {
    if (this.screen !== 'playing' || !this.puzzleSolved) return;
    void this.audio.unlockAndStart();
    this.audio.playClick();

    if (this.isEndOfEdition(this.puzzleIndex)) {
      // Celebrate Golden Edition!
      this.screen = 'golden';
      this.save.editionsCleared = Math.max(this.save.editionsCleared, this.currentPuzzle().edition);
      this.persistSave();
      this.audio.playGoldenFanfare();
      this.rebuildAllUI(this.scale.width, this.scale.height);
      this.spawnGoldenConfetti();
      this.syncWindowHandle();
      return;
    }

    this.loadPuzzleState(this.puzzleIndex + 1);
    this.rebuildAllUI(this.scale.width, this.scale.height);
    this.syncWindowHandle();
  }

  public advanceAfterGolden(): void {
    if (this.screen !== 'golden' && this.screen !== 'gameover') return;
    void this.audio.unlockAndStart();
    this.audio.playClick();

    if (this.puzzleIndex >= PUZZLES.length - 1) {
      // Completed all 3 editions -> play again from Edition 1
      this.screen = 'playing';
      this.score = 0;
      this.streak = 0;
      this.loadPuzzleState(0);
    } else {
      this.screen = 'playing';
      this.loadPuzzleState(this.puzzleIndex + 1);
    }
    this.rebuildAllUI(this.scale.width, this.scale.height);
    this.syncWindowHandle();
  }

  private isEndOfEdition(idx: number): boolean {
    const cur = PUZZLES[idx];
    const next = PUZZLES[idx + 1];
    return !next || next.edition !== cur.edition;
  }

  private handleToggleMute(): void {
    void this.audio.unlockAndStart();
    const muted = this.audio.toggleMute();
    this.muteBtnText?.setText(muted ? 'SFX: OFF' : 'SFX: ON');
  }

  private toggleRules(force?: boolean): void {
    void this.audio.unlockAndStart();
    this.audio.playClick();
    this.rulesOpen = force !== undefined ? force : !this.rulesOpen;
    this.rulesLayer.setVisible(this.rulesOpen);
  }

  // ─── FULL RESPONSIVE LAYOUT BUILDER ───────────────────────────────────────

  private rebuildAllUI(w: number, h: number): void {
    // 1. Scale desk background to cover viewport
    const bgScale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Subtle warm ink vignette around outer edges
    this.bgVignette.clear();
    this.bgVignette.fillStyle(0x1b120b, 0.22);
    this.bgVignette.fillRect(0, 0, w, h);

    // Clear & rebuild layers
    this.hudLayer.removeAll(true);
    this.pressLayer.removeAll(true);
    this.comicLayer.removeAll(true);
    this.controlLayer.removeAll(true);
    this.overlayLayer.removeAll(true);
    this.rulesLayer.removeAll(true);
    this.slotVisuals = [];
    this.hideStampHint();

    const isCompact = h < 480 || w < 860;
    const marginX = isCompact ? 14 : 24;
    const topBarH = isCompact ? 46 : 56;

    // 2. Build Top HUD Bar
    this.buildHudBar(w, topBarH, isCompact);

    // 3. Build Printing-Press Headline Grid
    const pressY = topBarH + (isCompact ? 8 : 14);
    const pressW = Math.min(w - marginX * 2, 1180);
    const pressH = isCompact ? 92 : 128;
    const pressX = (w - pressW) / 2;
    this.pressBoxRect = { x: pressX, y: pressY, w: pressW, h: pressH };
    this.buildPressGrid(pressX, pressY, pressW, pressH, isCompact);

    // 4. Lower Split Area (Comic Preview on Left, Editor Desk Controls on Right)
    const lowerY = pressY + pressH + (isCompact ? 8 : 14);
    const lowerH = Math.max(180, h - lowerY - (isCompact ? 10 : 18));
    const colGap = isCompact ? 12 : 18;
    const comicW = Math.floor(pressW * (isCompact ? 0.54 : 0.57));
    const ctrlW = pressW - comicW - colGap;
    const comicX = pressX;
    const ctrlX = comicX + comicW + colGap;

    this.comicBoxRect = { x: comicX, y: lowerY, w: comicW, h: lowerH };
    this.buildComicPanel(comicX, lowerY, comicW, lowerH, isCompact);
    this.buildControlPanel(ctrlX, lowerY, ctrlW, lowerH, isCompact);

    // 5. Build Rules Modal (hidden unless toggled)
    this.buildRulesModal(w, h, isCompact);

    // 6. Show/hide active gameplay vs overlays
    const showDesk = this.screen === 'playing';
    this.hudLayer.setVisible(showDesk);
    this.pressLayer.setVisible(showDesk);
    this.comicLayer.setVisible(showDesk);
    this.controlLayer.setVisible(showDesk);

    if (this.screen === 'title') {
      this.buildTitleOverlay(w, h, isCompact);
    } else if (this.screen === 'golden') {
      this.buildGoldenOverlay(w, h, isCompact);
    }
  }

  private buildHudBar(w: number, barH: number, isCompact: boolean): void {
    const barBg = this.add.graphics();
    barBg.fillStyle(PALETTE.ink, 0.94);
    barBg.fillRect(0, 0, w, barH);
    barBg.lineStyle(3, PALETTE.amber, 1);
    barBg.lineBetween(0, barH - 1.5, w, barH - 1.5);
    this.hudLayer.add(barBg);

    const p = this.currentPuzzle();
    const safeLeft = w < 900 ? 60 : 20;
    const fontSize = isCompact ? '13px' : '15px';

    this.hudEditionText = this.add
      .text(safeLeft, barH / 2, `ED. ${p.edition} · #${p.headlineNumber}/3`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize,
        color: PALETTE.amberBrightStr,
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    const edTitle = this.add
      .text(
        safeLeft + (isCompact ? 130 : 165),
        barH / 2,
        isCompact ? '' : p.editionTitle.toUpperCase(),
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '16px',
          color: PALETTE.creamStr,
          fontStyle: 'bold',
        }
      )
      .setOrigin(0, 0.5);

    // Right side buttons: RULES & SOUND (44px touch-friendly height)
    const btnH = Math.min(barH - 8, 40);
    const btnY = barH / 2;
    const muteW = isCompact ? 82 : 94;
    const rulesW = isCompact ? 76 : 88;
    const muteX = w - 16 - muteW / 2;
    const rulesX = muteX - muteW / 2 - 10 - rulesW / 2;

    const muteBtn = this.makePillButton(
      muteX,
      btnY,
      muteW,
      btnH,
      this.audio.isMuted() ? 'SFX: OFF' : 'SFX: ON',
      0x2f2620,
      PALETTE.amber,
      PALETTE.creamStr,
      isCompact ? '12px' : '13px',
      () => this.handleToggleMute()
    );
    this.muteBtnText = muteBtn.label;

    const rulesBtn = this.makePillButton(
      rulesX,
      btnY,
      rulesW,
      btnH,
      'RULES',
      PALETTE.amber,
      PALETTE.ink,
      PALETTE.inkStr,
      isCompact ? '12px' : '13px',
      () => this.toggleRules()
    );

    // Score & Streak to the left of Rules button
    const statsRight = rulesX - rulesW / 2 - (isCompact ? 14 : 24);
    this.hudStreakText = this.add
      .text(statsRight, barH / 2, `STREAK ×${this.streak}`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize,
        color: '#9BE5B4',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0.5);

    this.hudScoreText = this.add
      .text(statsRight - (isCompact ? 102 : 126), barH / 2, `SCORE ${this.score}`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize,
        color: PALETTE.creamStr,
        fontStyle: 'bold',
      })
      .setOrigin(1, 0.5);

    this.hudLayer.add([
      this.hudEditionText,
      edTitle,
      this.hudScoreText,
      this.hudStreakText,
      rulesBtn.container,
      muteBtn.container,
    ]);
  }

  private refreshHudTexts(): void {
    const p = this.currentPuzzle();
    this.hudEditionText?.setText(`ED. ${p.edition} · #${p.headlineNumber}/3`);
    this.hudScoreText?.setText(`SCORE ${this.score}`);
    this.hudStreakText?.setText(`STREAK ×${this.streak}`);
  }

  private buildPressGrid(x: number, y: number, w: number, h: number, isCompact: boolean): void {
    this.pressLayer.setPosition(x, y);

    // Newsprint typesetting bed
    const bg = this.add.graphics();
    bg.fillStyle(PALETTE.ink, 0.22);
    bg.fillRoundedRect(4, 5, w, h, 10);
    bg.fillStyle(PALETTE.cream, 0.98);
    bg.fillRoundedRect(0, 0, w, h, 10);
    bg.lineStyle(3, PALETTE.ink, 1);
    bg.strokeRoundedRect(0, 0, w, h, 10);
    bg.lineStyle(1, PALETTE.amber, 0.75);
    bg.strokeRoundedRect(6, 6, w - 12, h - 12, 6);

    // Subtle press grid lines inside
    bg.lineStyle(1, PALETTE.ink, 0.08);
    for (let gx = 28; gx < w - 20; gx += 32) {
      bg.lineBetween(gx, 10, gx, h - 10);
    }
    bg.lineBetween(10, h / 2, w - 10, h / 2);

    // Brass corner rivets
    bg.fillStyle(PALETTE.amber, 1);
    const rOff = 13;
    bg.fillCircle(rOff, rOff, 3);
    bg.fillCircle(w - rOff, rOff, 3);
    bg.fillCircle(rOff, h - rOff, 3);
    bg.fillCircle(w - rOff, h - rOff, 3);
    this.pressLayer.add(bg);

    // Golden edition flash overlay (used when solved cleanly)
    this.goldenBannerGfx = this.add.graphics();
    this.pressLayer.add(this.goldenBannerGfx);

    // Top kicker label
    const kicker = this.add
      .text(w / 2, isCompact ? 13 : 17, 'TYPESETTING GRID — TAP BRASS SLOTS TO SNAP OR DETACH HYPHENS', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: isCompact ? '10px' : '11px',
        color: PALETTE.mutedStr,
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    this.pressLayer.add(kicker);

    // Measure & lay out word blocks + interactive hyphen slots
    const p = this.currentPuzzle();
    const slotMap = new Map<number, number>();
    p.slots.forEach((s, idx) => slotMap.set(s.afterWordIndex, idx));

    const baseFontSize = isCompact ? 22 : 30;
    const tilePadX = isCompact ? 12 : 16;
    const tileH = isCompact ? 46 : 58;
    const slotW = isCompact ? 44 : 52;
    const normalGap = isCompact ? 8 : 12;

    // Build items list to measure total width
    type RowItem =
      | { kind: 'word'; text: string; w: number; isModifierAdjacent: boolean }
      | { kind: 'slot'; slotIndex: number; w: number };

    const items: RowItem[] = [];
    const tempMeasurer = this.add
      .text(-9999, -9999, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: `${baseFontSize}px`,
        fontStyle: 'bold',
      })
      .setVisible(false);

    for (let i = 0; i < p.words.length; i++) {
      const word = p.words[i];
      tempMeasurer.setText(word);
      const tw = Math.ceil(tempMeasurer.width) + tilePadX * 2;
      const isModAdj = slotMap.has(i) || slotMap.has(i - 1);
      items.push({ kind: 'word', text: word, w: tw, isModifierAdjacent: isModAdj });

      if (slotMap.has(i)) {
        items.push({ kind: 'slot', slotIndex: slotMap.get(i)!, w: slotW });
      }
    }
    tempMeasurer.destroy();

    // Compute total width
    let totalW = 0;
    items.forEach((it, idx) => {
      totalW += it.w;
      if (idx < items.length - 1) {
        const next = items[idx + 1];
        // Tighter gap directly adjacent to a hyphen slot so it reads like a compound tile!
        totalW += it.kind === 'slot' || next.kind === 'slot' ? 4 : normalGap;
      }
    });

    const maxInnerW = w - 34;
    const rowScale = totalW > maxInnerW ? maxInnerW / totalW : 1;
    const rowContainer = this.add.container(w / 2, isCompact ? h * 0.6 : h * 0.58);
    rowContainer.setScale(rowScale);
    this.pressLayer.add(rowContainer);

    let cursorX = -totalW / 2;
    this.slotVisuals = [];

    items.forEach((it, idx) => {
      if (it.kind === 'word') {
        const cx = cursorX + it.w / 2;
        const wordBg = this.add.graphics();
        // Shadow
        wordBg.fillStyle(PALETTE.ink, 0.25);
        wordBg.fillRoundedRect(cx - it.w / 2 + 2, -tileH / 2 + 3, it.w, tileH, 6);

        // Modifier-adjacent words get a warm amber-tinted press block, standard words crisp charcoal-black
        if (it.isModifierAdjacent) {
          wordBg.fillStyle(0x28211b, 1);
          wordBg.fillRoundedRect(cx - it.w / 2, -tileH / 2, it.w, tileH, 6);
          wordBg.lineStyle(2.5, PALETTE.amber, 1);
          wordBg.strokeRoundedRect(cx - it.w / 2, -tileH / 2, it.w, tileH, 6);
        } else {
          wordBg.fillStyle(PALETTE.paperDark, 1);
          wordBg.fillRoundedRect(cx - it.w / 2, -tileH / 2, it.w, tileH, 6);
          wordBg.lineStyle(2, PALETTE.ink, 1);
          wordBg.strokeRoundedRect(cx - it.w / 2, -tileH / 2, it.w, tileH, 6);
        }

        const txt = this.add
          .text(cx, 0, it.text, {
            fontFamily: 'Spectral, Georgia, serif',
            fontSize: `${baseFontSize}px`,
            color: it.isModifierAdjacent ? PALETTE.creamStr : PALETTE.inkStr,
            fontStyle: 'bold',
          })
          .setOrigin(0.5, 0.5);

        rowContainer.add([wordBg, txt]);
      } else {
        const cx = cursorX + it.w / 2;
        const slotContainer = this.add.container(cx, 0);
        const bgGfx = this.add.graphics();
        const dashText = this.add
          .text(0, -1, '—', {
            fontFamily: 'SpaceMono, monospace',
            fontSize: `${isCompact ? 24 : 30}px`,
            color: PALETTE.inkStr,
            fontStyle: 'bold',
          })
          .setOrigin(0.5, 0.5);

        // Generous hit area (>= 44x44)
        const hitRect = this.add
          .rectangle(0, 0, Math.max(it.w, 46), Math.max(tileH, 48), 0x000000, 0)
          .setInteractive({ useHandCursor: true });

        slotContainer.add([bgGfx, dashText, hitRect]);
        rowContainer.add(slotContainer);

        const worldCenterX = w / 2 + cx * rowScale;
        const worldCenterY = (isCompact ? h * 0.6 : h * 0.58);

        const vis: SlotVisual = {
          index: it.slotIndex,
          container: slotContainer,
          hitRect,
          bgGfx,
          dashText,
          x: worldCenterX,
          y: worldCenterY,
          w: it.w * rowScale,
          h: tileH * rowScale,
        };
        this.slotVisuals[it.slotIndex] = vis;
        this.redrawSingleSlot(vis, this.slotValues[it.slotIndex]);

        hitRect.on('pointerdown', () => {
          this.toggleSlot(it.slotIndex);
        });
        hitRect.on('pointerover', () => {
          if (!this.puzzleSolved) slotContainer.setScale(1.08);
        });
        hitRect.on('pointerout', () => {
          slotContainer.setScale(1);
        });
      }

      const next = items[idx + 1];
      cursorX += it.w + (next && (it.kind === 'slot' || next.kind === 'slot') ? 4 : normalGap);
    });
  }

  private redrawSingleSlot(vis: SlotVisual, active: boolean): void {
    const g = vis.bgGfx;
    g.clear();
    const sw = 44;
    const sh = 44;

    if (active) {
      // Snapped brass-amber hyphen block!
      g.fillStyle(PALETTE.ink, 0.35);
      g.fillRoundedRect(-sw / 2 + 2, -sh / 2 + 3, sw, sh, 8);
      g.fillStyle(PALETTE.amberBright, 1);
      g.fillRoundedRect(-sw / 2, -sh / 2, sw, sh, 8);
      g.lineStyle(2.5, PALETTE.ink, 1);
      g.strokeRoundedRect(-sw / 2, -sh / 2, sw, sh, 8);
      vis.dashText.setText('—').setColor(PALETTE.inkStr).setAlpha(1);
    } else {
      // Recessed empty hyphen slot
      g.fillStyle(0xe8d9b8, 0.9);
      g.fillRoundedRect(-sw / 2, -sh / 2, sw, sh, 8);
      g.lineStyle(2, PALETTE.amber, 0.85);
      g.strokeRoundedRect(-sw / 2, -sh / 2, sw, sh, 8);
      vis.dashText.setText('+').setColor(PALETTE.mutedStr).setAlpha(0.55);
    }
  }

  // ─── LIVE LITERAL COMIC PREVIEW PANEL ─────────────────────────────────────

  private buildComicPanel(x: number, y: number, w: number, h: number, isCompact: boolean): void {
    this.comicLayer.setPosition(x, y);

    const p = this.currentPuzzle();
    const headerH = isCompact ? 26 : 32;
    const captionH = isCompact ? 34 : 44;
    const pad = isCompact ? 8 : 12;

    this.comicFrameGfx = this.add.graphics();
    this.drawComicFrame(w, h, this.isCurrentConfigCorrect());
    this.comicLayer.add(this.comicFrameGfx);

    // Header label
    const hdrText = this.add
      .text(pad + 4, headerH / 2 + 2, 'LIVE LITERAL COMIC PREVIEW', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: isCompact ? '10px' : '12px',
        color: PALETTE.inkStr,
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    // Status pill in top-right of comic panel
    this.comicStatusBg = this.add.graphics();
    this.comicStatusText = this.add
      .text(w - pad - 8, headerH / 2 + 2, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: isCompact ? '10px' : '11px',
        color: PALETTE.creamStr,
        fontStyle: 'bold',
      })
      .setOrigin(1, 0.5);

    // Comic image area
    const imgAreaY = headerH + 4;
    const imgAreaH = Math.max(80, h - headerH - captionH - 12);
    const imgAreaW = w - pad * 2;
    const imgCenterX = w / 2;
    const imgCenterY = imgAreaY + imgAreaH / 2;

    const initialKey = this.isCurrentConfigCorrect() ? p.clearComicKey : p.absurdComicKey;
    this.comicImg = this.add.image(imgCenterX, imgCenterY, initialKey).setOrigin(0.5, 0.5);
    this.fitComicImage(imgAreaW, imgAreaH);

    // Inner comic ink border
    const borderGfx = this.add.graphics();
    const dispW = this.comicImg.displayWidth;
    const dispH = this.comicImg.displayHeight;
    borderGfx.lineStyle(2.5, PALETTE.ink, 1);
    borderGfx.strokeRect(imgCenterX - dispW / 2, imgCenterY - dispH / 2, dispW, dispH);

    // Bottom caption plate
    const capBg = this.add.graphics();
    capBg.fillStyle(PALETTE.ink, 0.94);
    capBg.fillRoundedRect(pad, h - captionH - 6, w - pad * 2, captionH, 6);

    this.comicCaptionText = this.add
      .text(w / 2, h - captionH / 2 - 6, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: isCompact ? '13px' : '15px',
        color: PALETTE.creamStr,
        fontStyle: 'bold',
        align: 'center',
        wordWrap: { width: w - pad * 2 - 16 },
      })
      .setOrigin(0.5, 0.5);

    // Comic Backfire dramatic banner (hidden until backfire)
    this.comicBackfireBanner = this.add.container(imgCenterX, imgCenterY - dispH * 0.28).setVisible(false);
    const bfBg = this.add.graphics();
    bfBg.fillStyle(PALETTE.crimson, 0.96);
    bfBg.fillRoundedRect(-dispW * 0.46, -20, dispW * 0.92, 40, 6);
    bfBg.lineStyle(2.5, PALETTE.cream, 1);
    bfBg.strokeRoundedRect(-dispW * 0.46, -20, dispW * 0.92, 40, 6);
    this.comicBackfireText = this.add
      .text(0, 0, 'COMIC BACKFIRE!', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: isCompact ? '11px' : '14px',
        color: PALETTE.creamStr,
        fontStyle: 'bold',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);
    this.comicBackfireBanner.add([bfBg, this.comicBackfireText]);
    this.comicBackfireBanner.setAngle(-3);

    this.comicLayer.add([
      hdrText,
      this.comicStatusBg,
      this.comicStatusText,
      this.comicImg,
      borderGfx,
      capBg,
      this.comicCaptionText,
      this.comicBackfireBanner,
    ]);

    this.refreshLiveComic(false);
  }

  private drawComicFrame(w: number, h: number, isClear: boolean): void {
    const g = this.comicFrameGfx;
    g.clear();
    g.fillStyle(PALETTE.ink, 0.22);
    g.fillRoundedRect(4, 5, w, h, 10);
    g.fillStyle(PALETTE.cream, 0.98);
    g.fillRoundedRect(0, 0, w, h, 10);
    g.lineStyle(3, isClear ? PALETTE.emerald : PALETTE.ink, 1);
    g.strokeRoundedRect(0, 0, w, h, 10);
  }

  private fitComicImage(maxW: number, maxH: number): void {
    const natW = this.comicImg.width || 1200;
    const natH = this.comicImg.height || 896;
    const scale = Math.min(maxW / natW, maxH / natH);
    this.comicImg.setScale(scale);
  }

  private refreshLiveComic(animateFlip: boolean): void {
    if (!this.comicImg) return;
    const p = this.currentPuzzle();
    const isClear = this.isCurrentConfigCorrect();
    const targetKey = isClear ? p.clearComicKey : p.absurdComicKey;

    if (this.comicImg.texture.key !== targetKey) {
      const prevScale = this.comicImg.scaleX;
      this.comicImg.setTexture(targetKey);
      this.comicImg.setScale(prevScale);
      if (animateFlip) {
        this.tweens.killTweensOf(this.comicImg);
        this.comicImg.setScale(prevScale * 0.92);
        this.tweens.add({
          targets: this.comicImg,
          scaleX: prevScale,
          scaleY: prevScale,
          duration: 200,
          ease: 'Back.easeOut',
        });
      }
    }

    this.drawComicFrame(this.comicBoxRect.w, this.comicBoxRect.h, isClear);
    this.comicCaptionText.setText(isClear ? p.clearCaption : p.absurdCaption);

    // Status pill
    const pillLabel = this.puzzleSolved
      ? 'PRINTED!'
      : isClear
      ? 'CLEAR READ'
      : 'LITERAL / AMBIGUOUS';
    this.comicStatusText.setText(pillLabel);
    const pillW = this.comicStatusText.width + 16;
    const pillH = 20;
    const pillX = this.comicBoxRect.w - 12 - pillW;
    const pillY = this.comicStatusText.y - pillH / 2;

    this.comicStatusBg.clear();
    this.comicStatusBg.fillStyle(
      this.puzzleSolved ? PALETTE.amber : isClear ? PALETTE.emerald : PALETTE.crimson,
      1
    );
    this.comicStatusBg.fillRoundedRect(pillX, pillY, pillW, pillH, 4);
    this.comicStatusText.setColor(this.puzzleSolved ? PALETTE.inkStr : PALETTE.creamStr);

    if (isClear) {
      this.comicBackfireBanner.setVisible(false);
    }

    if (this.liveProofText) {
      this.liveProofText.setText(`"${this.buildAssembledHeadline()}"`);
    }
  }

  private buildAssembledHeadline(): string {
    const p = this.currentPuzzle();
    const slotMap = new Map<number, number>();
    p.slots.forEach((s, idx) => slotMap.set(s.afterWordIndex, idx));
    let out = '';
    for (let i = 0; i < p.words.length; i++) {
      out += p.words[i];
      if (i < p.words.length - 1) {
        const slotIdx = slotMap.get(i);
        if (slotIdx !== undefined && this.slotValues[slotIdx]) {
          out += '-';
        } else {
          out += ' ';
        }
      }
    }
    return out;
  }

  private triggerComicBackfireAnimation(): void {
    const p = this.currentPuzzle();
    this.comicBackfireText.setText(p.backfireHeadline).setScale(1);
    const maxBannerTextW = Math.max(120, this.comicImg.displayWidth * 0.86);
    if (this.comicBackfireText.width > maxBannerTextW) {
      this.comicBackfireText.setScale(maxBannerTextW / this.comicBackfireText.width);
    }
    this.comicBackfireBanner.setVisible(true).setScale(0.4);

    this.tweens.killTweensOf(this.comicBackfireBanner);
    this.tweens.add({
      targets: this.comicBackfireBanner,
      scaleX: 1,
      scaleY: 1,
      duration: 240,
      ease: 'Back.easeOut',
    });

    // Shake comic layer playfully
    const baseX = this.comicBoxRect.x;
    this.tweens.killTweensOf(this.comicLayer);
    this.comicLayer.x = baseX;
    this.tweens.add({
      targets: this.comicLayer,
      x: baseX + 8,
      duration: 45,
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        this.comicLayer.x = baseX;
      },
    });

    this.statusNoteText?.setText(
      `BACKFIRE! Watch the cartoon—tap the stamped red slot to fix the headline!`
    );
  }

  // ─── EDITOR CONTROL & RULE DESK (RIGHT COLUMN) ────────────────────────────

  private rebuildControlPanel(w: number, h: number): void {
    const isCompact = h < 480 || w < 860;
    const colGap = isCompact ? 12 : 18;
    const ctrlX = this.comicBoxRect.x + this.comicBoxRect.w + colGap;
    const ctrlW = this.pressBoxRect.w - this.comicBoxRect.w - colGap;
    this.controlLayer.removeAll(true);
    this.buildControlPanel(ctrlX, this.comicBoxRect.y, ctrlW, this.comicBoxRect.h, isCompact);
  }

  private buildControlPanel(x: number, y: number, w: number, h: number, isCompact: boolean): void {
    this.controlLayer.setPosition(x, y);
    const pad = isCompact ? 10 : 14;

    // Panel backing
    const bg = this.add.graphics();
    bg.fillStyle(PALETTE.ink, 0.22);
    bg.fillRoundedRect(4, 5, w, h, 10);
    bg.fillStyle(PALETTE.paperDark, 0.97);
    bg.fillRoundedRect(0, 0, w, h, 10);
    bg.lineStyle(3, PALETTE.ink, 1);
    bg.strokeRoundedRect(0, 0, w, h, 10);
    this.controlLayer.add(bg);

    // 1. Edition Progress Header (labeled H1 / H2 / H3 pips)
    const p = this.currentPuzzle();
    const editionPuzzles = PUZZLES.filter((q) => q.edition === p.edition);
    const pipY = pad + (isCompact ? 12 : 16);
    const deskLabel = this.add
      .text(pad, pipY, 'COPY DESK', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: isCompact ? '11px' : '13px',
        color: PALETTE.inkStr,
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);
    this.controlLayer.add(deskLabel);

    const pipW = isCompact ? 34 : 40;
    const pipH = isCompact ? 20 : 24;
    editionPuzzles.forEach((ep, i) => {
      const globalIdx = PUZZLES.indexOf(ep);
      const px = w - pad - (editionPuzzles.length - i) * (pipW + 6) + 6;
      const done = globalIdx < this.puzzleIndex || (globalIdx === this.puzzleIndex && this.puzzleSolved);
      const active = globalIdx === this.puzzleIndex;

      const pg = this.add.graphics();
      pg.fillStyle(done ? PALETTE.emerald : active ? PALETTE.amber : 0xd9caa8, 1);
      pg.fillRoundedRect(px, pipY - pipH / 2, pipW, pipH, 4);
      pg.lineStyle(1.5, PALETTE.ink, 1);
      pg.strokeRoundedRect(px, pipY - pipH / 2, pipW, pipH, 4);

      const pt = this.add
        .text(px + pipW / 2, pipY, `H${i + 1}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: isCompact ? '10px' : '11px',
          color: done ? PALETTE.creamStr : PALETTE.inkStr,
          fontStyle: 'bold',
        })
        .setOrigin(0.5, 0.5);
      this.controlLayer.add([pg, pt]);
    });

    // 2. Editorial Proof & Rule Card
    const noteY = pipY + (isCompact ? 18 : 24);
    const btnSectionH = isCompact ? 98 : 122;
    const noteH = Math.max(64, h - noteY - btnSectionH - pad);

    const noteBg = this.add.graphics();
    noteBg.fillStyle(PALETTE.cream, 0.96);
    noteBg.fillRoundedRect(pad, noteY, w - pad * 2, noteH, 8);
    noteBg.lineStyle(2, PALETTE.ink, 0.8);
    noteBg.strokeRoundedRect(pad, noteY, w - pad * 2, noteH, 8);
    this.controlLayer.add(noteBg);

    const innerW = w - pad * 2 - 20;
    const innerX = pad + 10;

    if (!isCompact && noteH >= 150) {
      const proofKicker = this.add
        .text(innerX, noteY + 14, 'LIVE PRINT PROOF', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: PALETTE.crimsonStr,
          fontStyle: 'bold',
        })
        .setOrigin(0, 0);

      this.liveProofText = this.add
        .text(innerX, noteY + 34, `"${this.buildAssembledHeadline()}"`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '20px',
          color: PALETTE.inkStr,
          fontStyle: 'bold',
          wordWrap: { width: innerW },
          lineSpacing: 2,
        })
        .setOrigin(0, 0);

      const divY = noteY + Math.min(106, noteH * 0.42);
      noteBg.lineStyle(1.5, PALETTE.amber, 0.85);
      noteBg.lineBetween(innerX, divY, w - pad - 10, divY);

      const noteCopy = this.puzzleSolved
        ? `PRINTED! ${p.ruleSummary}`
        : 'Snap hyphens between pre-noun modifiers ("man-eating shark"); detach after nouns or "-ly" adverbs.';

      this.statusNoteText = this.add
        .text(innerX, divY + 12, noteCopy, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '15px',
          color: this.puzzleSolved ? PALETTE.emeraldStr : PALETTE.inkStr,
          fontStyle: 'bold',
          wordWrap: { width: innerW },
          lineSpacing: 3,
        })
        .setOrigin(0, 0);

      const tipsY = noteY + noteH - 58;
      if (tipsY > divY + 62) {
        const tipsBg = this.add.graphics();
        tipsBg.fillStyle(PALETTE.paperDark, 0.85);
        tipsBg.fillRoundedRect(innerX, tipsY, innerW, 48, 6);
        const tipsTxt = this.add
          .text(
            innerX + 8,
            tipsY + 24,
            '• Before noun: HYPHEN  • After noun: OPEN\n• -ly adverb ("highly trained"): NEVER HYPHEN',
            {
              fontFamily: 'SpaceMono, monospace',
              fontSize: '10.5px',
              color: PALETTE.mutedStr,
              fontStyle: 'bold',
              lineSpacing: 4,
            }
          )
          .setOrigin(0, 0.5);
        this.controlLayer.add([tipsBg, tipsTxt]);
      }

      this.controlLayer.add([proofKicker, this.liveProofText, this.statusNoteText]);
    } else {
      const noteCopy = this.puzzleSolved
        ? `PRINTED! ${p.ruleSummary}`
        : `"${this.buildAssembledHeadline()}"`;

      this.liveProofText = this.add
        .text(innerX, noteY + 10, `"${this.buildAssembledHeadline()}"`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '14px',
          color: PALETTE.inkStr,
          fontStyle: 'bold',
          wordWrap: { width: innerW },
        })
        .setOrigin(0, 0)
        .setVisible(!this.puzzleSolved);

      this.statusNoteText = this.add
        .text(innerX, this.puzzleSolved ? noteY + noteH / 2 : noteY + noteH - 12, noteCopy, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '12px',
          color: this.puzzleSolved ? PALETTE.emeraldStr : PALETTE.mutedStr,
          fontStyle: 'bold',
          wordWrap: { width: innerW },
        })
        .setOrigin(0, this.puzzleSolved ? 0.5 : 1);

      if (!this.puzzleSolved) {
        this.statusNoteText.setText('Tap brass slots to snap/detach, then print!');
      }
      this.controlLayer.add([this.liveProofText, this.statusNoteText]);
    }

    // 3. Primary PRINT / NEXT Button
    const primaryH = isCompact ? 44 : 54;
    const primaryW = w - pad * 2;
    const primaryY = h - pad - (isCompact ? 44 : 52) - (isCompact ? 8 : 10) - primaryH / 2;
    this.primaryBtnDims = { w: primaryW, h: primaryH };

    const primaryContainer = this.add.container(w / 2, primaryY);
    this.primaryBtnBg = this.add.graphics();
    this.redrawPrimaryButton(this.puzzleSolved);

    const primaryLabel = this.puzzleSolved
      ? this.isEndOfEdition(this.puzzleIndex)
        ? 'GOLDEN EDITION →'
        : 'NEXT HEADLINE →'
      : 'PRINT HEADLINE';

    this.primaryBtnText = this.add
      .text(0, 0, primaryLabel, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: isCompact ? '14px' : '16px',
        color: this.puzzleSolved ? PALETTE.creamStr : PALETTE.inkStr,
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    const primaryHit = this.add
      .rectangle(0, 0, primaryW, primaryH, 0x000000, 0)
      .setInteractive({ useHandCursor: true });

    primaryHit.on('pointerdown', () => {
      primaryContainer.setScale(0.96);
      this.time.delayedCall(100, () => primaryContainer.setScale(1));
      if (this.puzzleSolved) this.nextPuzzle();
      else this.submitHeadline();
    });

    primaryContainer.add([this.primaryBtnBg, this.primaryBtnText, primaryHit]);
    this.controlLayer.add(primaryContainer);

    // 4. Secondary Row: HINT STAMP & RESET
    const secH = isCompact ? 42 : 46;
    const secY = h - pad - secH / 2;
    const secGap = 8;
    const hintW = Math.floor((primaryW - secGap) * 0.6);
    const resetW = primaryW - secGap - hintW;

    const hintBtn = this.makePillButton(
      pad + hintW / 2,
      secY,
      hintW,
      secH,
      'RED STAMP HINT',
      PALETTE.crimson,
      PALETTE.ink,
      PALETTE.creamStr,
      isCompact ? '12px' : '13px',
      () => this.requestHint()
    );

    const resetBtn = this.makePillButton(
      pad + hintW + secGap + resetW / 2,
      secY,
      resetW,
      secH,
      'RESET',
      PALETTE.cream,
      PALETTE.ink,
      PALETTE.inkStr,
      isCompact ? '12px' : '13px',
      () => this.resetCurrentSlots()
    );

    this.controlLayer.add([hintBtn.container, resetBtn.container]);
  }

  private redrawPrimaryButton(solved: boolean): void {
    const g = this.primaryBtnBg;
    if (!g) return;
    const { w, h } = this.primaryBtnDims;
    g.clear();
    g.fillStyle(PALETTE.ink, 0.35);
    g.fillRoundedRect(-w / 2 + 2, -h / 2 + 4, w, h, 8);
    g.fillStyle(solved ? PALETTE.emerald : PALETTE.amberBright, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    g.lineStyle(3, PALETTE.ink, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
  }

  // ─── RED INK STAMP HINT ───────────────────────────────────────────────────

  private showRedInkStamp(slotIdx: number): void {
    const vis = this.slotVisuals[slotIdx];
    const p = this.currentPuzzle();
    if (!vis || !p.slots[slotIdx]) return;

    this.audio.playStamp();

    const wx = this.pressLayer.x + vis.x;
    const wy = this.pressLayer.y + vis.y;

    this.stampMarkContainer.removeAll(true);
    this.stampMarkContainer.setPosition(wx, wy).setVisible(true).setAlpha(0);

    // Crimson ink ring around slot
    const ring = this.add.graphics();
    ring.lineStyle(4, PALETTE.crimson, 0.92);
    ring.strokeCircle(0, 0, Math.max(vis.w, vis.h) * 0.62);
    ring.lineStyle(2, PALETTE.crimson, 0.55);
    ring.strokeCircle(0, 0, Math.max(vis.w, vis.h) * 0.72);

    // Crimson ink stamp badge cleanly below the slot (clear of top kicker)
    const labelStr = p.slots[slotIdx].hintLabel;
    const tagBg = this.add.graphics();
    const tw = Math.max(100, labelStr.length * 8 + 18);
    const badgeY = vis.h * 0.5 + 14;
    tagBg.fillStyle(PALETTE.crimson, 0.96);
    tagBg.fillRoundedRect(-tw / 2, badgeY - 11, tw, 22, 4);
    tagBg.lineStyle(1.5, PALETTE.cream, 1);
    tagBg.strokeRoundedRect(-tw / 2, badgeY - 11, tw, 22, 4);

    const tagTxt = this.add
      .text(0, badgeY, labelStr, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: PALETTE.creamStr,
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    this.stampMarkContainer.add([ring, tagBg, tagTxt]);

    // Animate wooden rubber stamp slamming down then lifting away
    this.stampSprite.setVisible(true).setScale(0.36).setPosition(wx + 24, wy - 56).setAlpha(1);
    this.tweens.killTweensOf(this.stampSprite);
    this.tweens.add({
      targets: this.stampSprite,
      x: wx + 6,
      y: wy + 6,
      duration: 130,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.stampMarkContainer.setAlpha(1);
        this.spawnSparkBurst(wx, wy, PALETTE.crimson, 10);
        this.tweens.add({
          targets: this.stampSprite,
          y: wy - 44,
          alpha: 0,
          duration: 320,
          delay: 140,
          ease: 'Quad.easeOut',
          onComplete: () => this.stampSprite.setVisible(false),
        });
      },
    });
  }

  private hideStampHint(): void {
    this.stampMarkContainer?.setVisible(false);
    this.stampSprite?.setVisible(false);
  }

  // ─── GOLDEN EDITION & PARTICLE JUICE ──────────────────────────────────────

  private playGoldenHeadlineEffect(isCleanGolden: boolean): void {
    if (this.goldenBannerGfx) {
      const { w, h } = this.pressBoxRect;
      this.goldenBannerGfx.clear();
      this.goldenBannerGfx.lineStyle(5, isCleanGolden ? PALETTE.amberBright : PALETTE.emerald, 0.95);
      this.goldenBannerGfx.strokeRoundedRect(2, 2, w - 4, h - 4, 10);
      this.goldenBannerGfx.fillStyle(PALETTE.amberBright, isCleanGolden ? 0.16 : 0.08);
      this.goldenBannerGfx.fillRoundedRect(4, 4, w - 8, h - 8, 8);
    }

    const cx = this.pressBoxRect.x + this.pressBoxRect.w / 2;
    const cy = this.pressBoxRect.y + this.pressBoxRect.h / 2;
    this.spawnSparkBurst(cx - 120, cy, PALETTE.amberBright, 12);
    this.spawnSparkBurst(cx + 120, cy, PALETTE.amberBright, 12);
    this.spawnSparkBurst(cx, cy, 0xffffff, 10);
  }

  private spawnSparkBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.3, 0.3);
      const speed = Phaser.Math.FloatBetween(35, 110);
      const dot = this.add.image(x, y, 'spark_dot').setTint(color).setScale(Phaser.Math.FloatBetween(0.35, 0.85));
      this.fxLayer.add(dot);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed - 12,
        alpha: 0,
        scale: 0.1,
        duration: Phaser.Math.Between(340, 560),
        ease: 'Cubic.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private spawnGoldenConfetti(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const colors = [PALETTE.amberBright, PALETTE.amber, PALETTE.cream, PALETTE.crimson];
    for (let i = 0; i < 36; i++) {
      const startX = Phaser.Math.Between(w * 0.15, w * 0.85);
      const startY = Phaser.Math.Between(-20, h * 0.25);
      const rect = this.add
        .rectangle(startX, startY, Phaser.Math.Between(8, 14), Phaser.Math.Between(5, 9), colors[i % colors.length])
        .setAngle(Phaser.Math.Between(0, 360));
      this.fxLayer.add(rect);
      this.tweens.add({
        targets: rect,
        x: startX + Phaser.Math.Between(-90, 90),
        y: h + 30,
        angle: rect.angle + Phaser.Math.Between(180, 540),
        alpha: 0.2,
        duration: Phaser.Math.Between(1100, 1900),
        delay: Phaser.Math.Between(0, 400),
        ease: 'Sine.easeIn',
        onComplete: () => rect.destroy(),
      });
    }
  }

  // ─── TITLE, GOLDEN EDITION & RULES OVERLAYS ───────────────────────────────

  private buildTitleOverlay(w: number, h: number, isCompact: boolean): void {
    const dim = this.add.rectangle(w / 2, h / 2, w, h, PALETTE.ink, 0.42);
    const cardW = Math.min(w - 32, isCompact ? 560 : 660);
    const cardH = Math.min(h - 24, isCompact ? 330 : 440);
    const cx = w / 2;
    const cy = h / 2;

    const cardBg = this.add.graphics();
    cardBg.fillStyle(PALETTE.ink, 0.42);
    cardBg.fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 12);
    cardBg.fillStyle(PALETTE.cream, 0.99);
    cardBg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 12);
    cardBg.lineStyle(4, PALETTE.ink, 1);
    cardBg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 12);
    cardBg.lineStyle(2, PALETTE.amber, 1);
    cardBg.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 8);

    // Top masthead banner
    const kicker = this.add
      .text(cx, cy - cardH / 2 + (isCompact ? 26 : 34), 'THE DAILY CLARITY · TYPESETTING DESK', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: isCompact ? '11px' : '13px',
        color: PALETTE.crimsonStr,
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    const title = this.add
      .text(cx, cy - cardH / 2 + (isCompact ? 58 : 74), 'HEADLINE HYPHEN STUDIO', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: isCompact ? '28px' : '40px',
        color: PALETTE.inkStr,
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    // Decorative rule line
    cardBg.lineStyle(2, PALETTE.ink, 0.85);
    cardBg.lineBetween(cx - cardW * 0.4, cy - cardH / 2 + (isCompact ? 80 : 104), cx + cardW * 0.4, cy - cardH / 2 + (isCompact ? 80 : 104));

    // Mini teaser: shark_clear vs shark_absurd side-by-side!
    const thumbY = cy - (isCompact ? 10 : 8);
    const thumbH = isCompact ? 96 : 138;
    const thumbW = Math.round(thumbH * (4 / 3));
    const thumbGap = isCompact ? 26 : 36;

    const leftThumb = this.add.image(cx - thumbW / 2 - thumbGap / 2, thumbY, 'comic_shark_absurd');
    leftThumb.setDisplaySize(thumbW, thumbH);
    const rightThumb = this.add.image(cx + thumbW / 2 + thumbGap / 2, thumbY, 'comic_shark_clear');
    rightThumb.setDisplaySize(thumbW, thumbH);

    cardBg.lineStyle(2, PALETTE.crimson, 1);
    cardBg.strokeRect(leftThumb.x - thumbW / 2, leftThumb.y - thumbH / 2, thumbW, thumbH);
    cardBg.lineStyle(2, PALETTE.emerald, 1);
    cardBg.strokeRect(rightThumb.x - thumbW / 2, rightThumb.y - thumbH / 2, thumbW, thumbH);

    const leftLbl = this.add
      .text(leftThumb.x, thumbY + thumbH / 2 + 12, '"man eating shark"', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: isCompact ? '11px' : '12px',
        color: PALETTE.crimsonStr,
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    const rightLbl = this.add
      .text(rightThumb.x, thumbY + thumbH / 2 + 12, '"man-eating shark"', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: isCompact ? '11px' : '12px',
        color: PALETTE.emeraldStr,
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    const vsText = this.add
      .text(cx, thumbY, 'VS', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: isCompact ? '13px' : '15px',
        color: PALETTE.inkStr,
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    // Subtitle premise
    const premise = this.add
      .text(
        cx,
        thumbY + thumbH / 2 + (isCompact ? 34 : 42),
        'Snap hyphens before nouns · Detach after nouns & -ly adverbs',
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: isCompact ? '14px' : '16px',
          color: PALETTE.inkStr,
          fontStyle: 'bold',
          align: 'center',
        }
      )
      .setOrigin(0.5, 0.5);

    // Big START SHIFT button
    const startBtn = this.makePillButton(
      cx,
      cy + cardH / 2 - (isCompact ? 36 : 46),
      isCompact ? 220 : 260,
      isCompact ? 46 : 54,
      'START SHIFT',
      PALETTE.amberBright,
      PALETTE.ink,
      PALETTE.inkStr,
      isCompact ? '16px' : '18px',
      () => this.startShift()
    );

    // Gold seal accent in top-right corner of card
    const seal = this.add
      .image(cx + cardW / 2 - 22, cy - cardH / 2 + 24, 'gold_seal')
      .setScale(isCompact ? 0.24 : 0.3)
      .setAngle(12);

    this.overlayLayer.add([
      dim,
      cardBg,
      kicker,
      title,
      leftThumb,
      rightThumb,
      leftLbl,
      rightLbl,
      vsText,
      premise,
      startBtn.container,
      seal,
    ]);
  }

  private buildGoldenOverlay(w: number, h: number, isCompact: boolean): void {
    const dim = this.add.rectangle(w / 2, h / 2, w, h, PALETTE.ink, 0.55);
    const cardW = Math.min(w - 32, isCompact ? 500 : 580);
    const cardH = Math.min(h - 24, isCompact ? 300 : 380);
    const cx = w / 2;
    const cy = h / 2;

    const p = this.currentPuzzle();
    const isFinal = this.puzzleIndex >= PUZZLES.length - 1;

    const cardBg = this.add.graphics();
    cardBg.fillStyle(PALETTE.ink, 0.45);
    cardBg.fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 12);
    cardBg.fillStyle(0xfff8df, 0.99);
    cardBg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 12);
    cardBg.lineStyle(5, PALETTE.amberBright, 1);
    cardBg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 12);
    cardBg.lineStyle(2.5, PALETTE.ink, 1);
    cardBg.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 8);

    const seal = this.add
      .image(cx, cy - cardH / 2 + (isCompact ? 54 : 70), 'gold_seal')
      .setScale(isCompact ? 0.34 : 0.44);

    this.tweens.add({
      targets: seal,
      angle: { from: -6, to: 6 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const headline = this.add
      .text(
        cx,
        cy - (isCompact ? 18 : 16),
        isFinal ? 'ALL EDITIONS GOLDEN!' : 'GOLDEN EDITION PRINTED!',
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: isCompact ? '26px' : '34px',
          color: PALETTE.inkStr,
          fontStyle: 'bold',
        }
      )
      .setOrigin(0.5, 0.5);

    const sub = this.add
      .text(
        cx,
        cy + (isCompact ? 14 : 22),
        `${EDITION_TITLES[p.edition]} — Front page shines in gold ink!`,
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: isCompact ? '14px' : '17px',
          color: PALETTE.mutedStr,
          fontStyle: 'bold',
          align: 'center',
          wordWrap: { width: cardW - 48 },
        }
      )
      .setOrigin(0.5, 0.5);

    const stats = this.add
      .text(
        cx,
        cy + (isCompact ? 46 : 62),
        `SCORE: ${this.score}   ·   BEST: ${Math.max(this.save.highScore, this.score)}   ·   STREAK: ×${this.streak}`,
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: isCompact ? '13px' : '15px',
          color: PALETTE.emeraldStr,
          fontStyle: 'bold',
        }
      )
      .setOrigin(0.5, 0.5);

    const nextBtn = this.makePillButton(
      cx,
      cy + cardH / 2 - (isCompact ? 38 : 48),
      isCompact ? 220 : 250,
      isCompact ? 46 : 52,
      isFinal ? 'PLAY AGAIN' : 'NEXT EDITION →',
      PALETTE.amberBright,
      PALETTE.ink,
      PALETTE.inkStr,
      isCompact ? '15px' : '17px',
      () => this.advanceAfterGolden()
    );

    this.overlayLayer.add([dim, cardBg, seal, headline, sub, stats, nextBtn.container]);
  }

  private buildRulesModal(w: number, h: number, isCompact: boolean): void {
    const dim = this.add
      .rectangle(w / 2, h / 2, w, h, PALETTE.ink, 0.55)
      .setInteractive();
    dim.on('pointerdown', () => this.toggleRules(false));

    const cardW = Math.min(w - 32, 540);
    const cardH = Math.min(h - 32, isCompact ? 290 : 340);
    const cx = w / 2;
    const cy = h / 2;

    const bg = this.add.graphics();
    bg.fillStyle(PALETTE.cream, 0.99);
    bg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 10);
    bg.lineStyle(3.5, PALETTE.ink, 1);
    bg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 10);

    const hdr = this.add
      .text(cx, cy - cardH / 2 + 28, 'COPY-DESK HYPHEN RULES (G9–G12)', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: isCompact ? '13px' : '15px',
        color: PALETTE.crimsonStr,
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    const body = this.add
      .text(
        cx - cardW / 2 + 24,
        cy - cardH / 2 + 56,
        '1. BEFORE A NOUN → HYPHENATE\n' +
          '   "a man-eating shark" · "a twenty-story tower"\n\n' +
          '2. AFTER A NOUN → NO HYPHEN\n' +
          '   "the author is well known" · "the train was fast moving"\n\n' +
          '3. -LY ADVERBS → NEVER HYPHENATE\n' +
          '   "a highly trained chef" · "a brightly lit hall"',
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: isCompact ? '14px' : '16px',
          color: PALETTE.inkStr,
          fontStyle: 'bold',
          lineSpacing: 4,
          wordWrap: { width: cardW - 48 },
        }
      )
      .setOrigin(0, 0);

    const closeBtn = this.makePillButton(
      cx,
      cy + cardH / 2 - 34,
      140,
      44,
      'GOT IT',
      PALETTE.amberBright,
      PALETTE.ink,
      PALETTE.inkStr,
      '14px',
      () => this.toggleRules(false)
    );

    this.rulesLayer.add([dim, bg, hdr, body, closeBtn.container]);
  }

  // ─── HELPER: TACTILE NEWSPAPER BUTTON ─────────────────────────────────────

  private makePillButton(
    x: number,
    y: number,
    w: number,
    h: number,
    text: string,
    fillColor: number,
    strokeColor: number,
    textColor: string,
    fontSize: string,
    onClick: () => void
  ): { container: Phaser.GameObjects.Container; label: Phaser.GameObjects.Text } {
    const container = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(PALETTE.ink, 0.3);
    g.fillRoundedRect(-w / 2 + 2, -h / 2 + 3, w, h, 7);
    g.fillStyle(fillColor, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 7);
    g.lineStyle(2.5, strokeColor, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 7);

    const label = this.add
      .text(0, 0, text, {
        fontFamily: 'SpaceMono, monospace',
        fontSize,
        color: textColor,
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    const hit = this.add
      .rectangle(0, 0, Math.max(w, 44), Math.max(h, 44), 0x000000, 0)
      .setInteractive({ useHandCursor: true });

    hit.on('pointerdown', () => {
      container.setScale(0.95);
      this.time.delayedCall(90, () => container.setScale(1));
      onClick();
    });

    container.add([g, label, hit]);
    return { container, label };
  }

  // ─── DETERMINISTIC SIMULATION & WINDOW.GAME HANDLE ────────────────────────

  public update(_time: number, delta: number): void {
    this.elapsedSim += delta / 1000;
  }

  private getSnapshot(): GameStateSnapshot {
    const p = this.currentPuzzle();
    return {
      screen: this.screen,
      score: this.score,
      highScore: Math.max(this.save.highScore, this.score),
      lives: this.lives,
      streak: this.streak,
      edition: p.edition,
      puzzleIndex: this.puzzleIndex,
      totalPuzzles: PUZZLES.length,
      slots: [...this.slotValues],
      lastResult: this.lastResult,
      player: {
        x: Math.round(this.scale.width / 2),
        y: Math.round(this.scale.height / 2),
      },
    };
  }

  private syncWindowHandle(): void {
    const sceneRef = this;
    window.game = {
      get state(): GameStateSnapshot {
        return sceneRef.getSnapshot();
      },
      sim(seconds: number): void {
        const ms = Math.max(0, seconds * 1000);
        sceneRef.elapsedSim += seconds;
        sceneRef.time.update(sceneRef.time.now + ms, ms);
        sceneRef.tweens.update();
      },
      pause(): void {
        sceneRef.scene.pause();
      },
      resume(): void {
        sceneRef.scene.resume();
      },
      toggleSlot(slotIdx: number): void {
        sceneRef.toggleSlot(slotIdx);
      },
      submitHeadline(): void {
        sceneRef.submitHeadline();
      },
      requestHint(): void {
        sceneRef.requestHint();
      },
      startShift(): void {
        sceneRef.startShift();
      },
      nextPuzzle(): void {
        sceneRef.nextPuzzle();
      },
    };
  }
}
