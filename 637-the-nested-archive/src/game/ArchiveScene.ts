import Phaser from 'phaser';
import { ARCHIVE_DRAWERS, ALL_DOCS_MAP } from '../data/archiveData';
import type { DocStack } from '../types';
import type { SoundManager } from '../audio/SoundManager';

export interface ArchiveSceneCallbacks {
  onSelectStack: (stackId: string) => void;
  onDropStackOnTimeline: (stackId: string, clientX: number, clientY: number) => boolean;
  onSceneReady: () => void;
}

interface TileVisual {
  stackId: string;
  container: Phaser.GameObjects.Container;
  shadowSprite: Phaser.GameObjects.Image;
  mainSprite: Phaser.GameObjects.Image;
  outerFrameHalo: Phaser.GameObjects.Graphics;
  labelBg: Phaser.GameObjects.Graphics;
  codeText: Phaser.GameObjects.Text;
  dateText: Phaser.GameObjects.Text;
  layerPips: Phaser.GameObjects.Graphics;
  sealSprite: Phaser.GameObjects.Image;
  gridCol: number;
  gridRow: number;
  dragStartX: number;
  dragStartY: number;
  wasDragged: boolean;
}

export class ArchiveScene extends Phaser.Scene {
  private soundMgr!: SoundManager;
  private callbacks!: ArchiveSceneCallbacks;

  private bgImage!: Phaser.GameObjects.Image;
  private boardContainer!: Phaser.GameObjects.Container;
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private bleedGraphics!: Phaser.GameObjects.Graphics;
  private dustParticles: Array<{
    dot: Phaser.GameObjects.Arc;
    vx: number;
    vy: number;
    baseAlpha: number;
    phase: number;
  }> = [];

  private tiles = new Map<string, TileVisual>();
  private currentDrawerIndex = 0;
  private peeledLevels: Record<string, number> = {};
  private conflictedDocIds = new Set<string>();
  private selectedStackId: string | null = null;
  private timelineOpen = false;
  private isPlaying = false;

  // Grid layout metrics recomputed on resize
  private gridCols = 4;
  private gridRows = 2;
  private cellW = 160;
  private cellH = 148;
  private gridOriginX = 0;
  private gridOriginY = 0;
  private boardCenterX = 640;
  private boardCenterY = 360;
  private elapsedSec = 0;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ArchiveScene' });
  }

  configure(soundMgr: SoundManager, callbacks: ArchiveSceneCallbacks): void {
    this.soundMgr = soundMgr;
    this.callbacks = callbacks;
  }

  preload(): void {
    this.load.image('archival_desk', 'assets/backgrounds/archival_desk.png');
    this.load.image('sleeve_outer', 'assets/sprites/sleeve_outer.png');
    this.load.image('sleeve_middle', 'assets/sprites/sleeve_middle.png');
    this.load.image('sleeve_inner', 'assets/sprites/sleeve_inner.png');
    this.load.image('wax_seal_crimson', 'assets/sprites/wax_seal_crimson.png');
  }

  create(): void {
    this.tiles.clear();
    this.dustParticles = [];
    this.elapsedSec = 0;

    // 1. Background archival desk
    this.bgImage = this.add.image(0, 0, 'archival_desk').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Board container (slides horizontally/vertically like an archive drawer)
    this.boardContainer = this.add.container(0, 0).setDepth(5);
    this.gridGraphics = this.add.graphics();
    this.bleedGraphics = this.add.graphics();
    this.boardContainer.add([this.gridGraphics, this.bleedGraphics]);

    // 3. Subtle warm archival dust motes floating in desk lamplight
    for (let i = 0; i < 18; i++) {
      const dot = this.add
        .circle(
          Phaser.Math.Between(60, Math.max(200, this.scale.width - 60)),
          Phaser.Math.Between(60, Math.max(200, this.scale.height - 60)),
          Phaser.Math.FloatBetween(1.2, 2.6),
          0xf5dfb4,
          0.22
        )
        .setDepth(25);
      this.dustParticles.push({
        dot,
        vx: Phaser.Math.FloatBetween(-6, 6),
        vy: Phaser.Math.FloatBetween(-5, -1.5),
        baseAlpha: Phaser.Math.FloatBetween(0.12, 0.32),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    // 4. Layout and render Drawer I
    this.layoutBoard();
    this.loadDrawer(0, false);

    // 5. Responsive resize listener (cleaned up on shutdown)
    this.resizeHandler = () => {
      this.layoutBoard();
      this.repositionTiles();
      this.redrawBleedLinks();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    this.callbacks?.onSceneReady();
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.stepSimulation(dt);
  }

  /** Deterministic simulation step usable by both update() and window.game.sim() */
  stepSimulation(dt: number): void {
    this.elapsedSec += dt;
    this.soundMgr?.update(dt, this.isPlaying);

    const w = this.scale.width;
    const h = this.scale.height;
    for (const p of this.dustParticles) {
      p.dot.x += p.vx * dt;
      p.dot.y += p.vy * dt;
      p.dot.alpha = p.baseAlpha * (0.65 + 0.35 * Math.sin(this.elapsedSec * 1.4 + p.phase));
      if (p.dot.y < -10) p.dot.y = h + 10;
      if (p.dot.x < -10) p.dot.x = w + 10;
      if (p.dot.x > w + 10) p.dot.x = -10;
    }
  }

  setPlaying(playing: boolean): void {
    this.isPlaying = playing;
  }

  setTimelineOpen(open: boolean): void {
    this.timelineOpen = open;
    this.layoutBoard();
    this.repositionTiles(true);
    this.redrawBleedLinks();
  }

  setSelectedStack(stackId: string | null): void {
    this.selectedStackId = stackId;
    for (const [id, tile] of this.tiles.entries()) {
      this.drawTileHighlight(tile, id === stackId);
    }
  }

  setStateFromController(
    peeledLevels: Record<string, number>,
    conflictedDocIds: Set<string>
  ): void {
    this.peeledLevels = { ...peeledLevels };
    this.conflictedDocIds = new Set(conflictedDocIds);
    this.refreshAllTileVisuals();
    this.redrawBleedLinks();
  }

  loadDrawer(drawerIndex: number, animateSlide = true): void {
    this.currentDrawerIndex = drawerIndex;
    const drawer = ARCHIVE_DRAWERS[drawerIndex];
    if (!drawer) return;

    // Clear old tiles
    for (const tile of this.tiles.values()) {
      tile.container.destroy(true);
    }
    this.tiles.clear();
    this.bleedGraphics.clear();

    // Build tile visuals for each stack in this drawer
    for (const stack of drawer.stacks) {
      const visual = this.createStackTile(stack);
      this.tiles.set(stack.id, visual);
      this.boardContainer.add(visual.container);
    }

    this.repositionTiles(false);
    this.refreshAllTileVisuals();
    this.redrawBleedLinks();

    if (animateSlide) {
      this.boardContainer.y = this.scale.height * 0.22;
      this.boardContainer.alpha = 0.25;
      this.tweens.add({
        targets: this.boardContainer,
        y: 0,
        alpha: 1,
        duration: 460,
        ease: 'Cubic.easeOut',
      });
    }
  }

  /** Animates peeling the outer translucent sleeve off a stack on the archival desk */
  animatePeelStack(stackId: string, newLevel: number): void {
    this.peeledLevels[stackId] = newLevel;
    const tile = this.tiles.get(stackId);
    if (!tile) return;

    // Spawn a ghost translucent sleeve that peels away to the upper-right
    const ghost = this.add
      .image(tile.container.x, tile.container.y, tile.mainSprite.texture.key)
      .setScale(tile.mainSprite.scaleX, tile.mainSprite.scaleY)
      .setAlpha(0.78)
      .setDepth(20);
    this.boardContainer.add(ghost);

    this.tweens.add({
      targets: ghost,
      x: ghost.x + 85,
      y: ghost.y - 54,
      angle: 16,
      alpha: 0,
      scaleX: ghost.scaleX * 1.08,
      scaleY: ghost.scaleY * 0.92,
      duration: 420,
      ease: 'Quad.easeOut',
      onComplete: () => ghost.destroy(),
    });

    // Update the underlying tile immediately with a crisp pop
    this.refreshTileVisual(tile);
    this.tweens.add({
      targets: tile.container,
      scaleX: { from: 0.92, to: 1 },
      scaleY: { from: 0.92, to: 1 },
      duration: 280,
      ease: 'Back.easeOut',
    });
  }

  /** Dramatic crimson ink bleed + wax seal slam on the desk when a contradiction is exposed */
  triggerCrimsonBleed(docIds: [string, string]): void {
    for (const docId of docIds) {
      this.conflictedDocIds.add(docId);
    }
    this.refreshAllTileVisuals();
    this.redrawBleedLinks();

    // Subtle camera shake
    this.cameras.main.shake(260, 0.0045);

    // Slam wax seals on affected stacks
    const affectedStacks = new Set<string>();
    for (const id of docIds) {
      const doc = ALL_DOCS_MAP[id];
      if (doc) affectedStacks.add(doc.stackId);
    }
    for (const stackId of affectedStacks) {
      const tile = this.tiles.get(stackId);
      if (!tile) continue;
      tile.sealSprite.setVisible(true);
      tile.sealSprite.setScale(0.42);
      tile.sealSprite.setAlpha(0);
      this.tweens.add({
        targets: tile.sealSprite,
        scale: 0.22,
        alpha: 0.95,
        duration: 320,
        ease: 'Back.easeOut',
      });
    }
  }

  getActiveStackPosition(): { x: number; y: number } {
    if (this.selectedStackId && this.tiles.has(this.selectedStackId)) {
      const t = this.tiles.get(this.selectedStackId)!;
      return { x: Math.round(t.container.x), y: Math.round(t.container.y) };
    }
    return { x: Math.round(this.boardCenterX), y: Math.round(this.boardCenterY) };
  }

  private layoutBoard(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Cover viewport with archival desk background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Reserve top HUD space and bottom timeline space when open
    const topSafe = Math.max(66, h * 0.11);
    const bottomSafe = this.timelineOpen ? Math.min(238, h * 0.42) : Math.max(26, h * 0.06);
    const availH = Math.max(170, h - topSafe - bottomSafe);
    const availW = Math.min(w * 0.84, 980);

    this.cellW = Math.min(210, Math.max(122, availW / this.gridCols));
    this.cellH = Math.min(186, Math.max(106, availH / this.gridRows));

    const totalGridW = this.cellW * this.gridCols;
    const totalGridH = this.cellH * this.gridRows;

    this.boardCenterX = w / 2;
    this.boardCenterY = topSafe + availH / 2;
    this.gridOriginX = this.boardCenterX - totalGridW / 2;
    this.gridOriginY = this.boardCenterY - totalGridH / 2;

    this.drawArchivalGrid(totalGridW, totalGridH);
  }

  private drawArchivalGrid(totalW: number, totalH: number): void {
    const g = this.gridGraphics;
    g.clear();

    // Subtle brass-ruled archival grid slots on the blotter mat
    const pad = 10;
    g.fillStyle(0x16120c, 0.24);
    g.fillRoundedRect(
      this.gridOriginX - pad,
      this.gridOriginY - pad,
      totalW + pad * 2,
      totalH + pad * 2,
      8
    );
    g.lineStyle(1.5, 0xc49a47, 0.35);
    g.strokeRoundedRect(
      this.gridOriginX - pad,
      this.gridOriginY - pad,
      totalW + pad * 2,
      totalH + pad * 2,
      8
    );

    const slotPad = 7;
    for (let r = 0; r < this.gridRows; r++) {
      for (let c = 0; c < this.gridCols; c++) {
        const sx = this.gridOriginX + c * this.cellW + slotPad;
        const sy = this.gridOriginY + r * this.cellH + slotPad;
        const sw = this.cellW - slotPad * 2;
        const sh = this.cellH - slotPad * 2;

        g.lineStyle(1, 0xd4b26a, 0.22);
        g.strokeRoundedRect(sx, sy, sw, sh, 5);

        // Tiny brass corner L-ticks inside each archival grid cell
        const tick = 8;
        g.lineStyle(1.5, 0xc49a47, 0.45);
        g.beginPath();
        g.moveTo(sx, sy + tick);
        g.lineTo(sx, sy);
        g.lineTo(sx + tick, sy);
        g.moveTo(sx + sw - tick, sy);
        g.lineTo(sx + sw, sy);
        g.lineTo(sx + sw, sy + tick);
        g.moveTo(sx, sy + sh - tick);
        g.lineTo(sx, sy + sh);
        g.lineTo(sx + tick, sy + sh);
        g.moveTo(sx + sw - tick, sy + sh);
        g.lineTo(sx + sw, sy + sh);
        g.lineTo(sx + sw, sy + sh - tick);
        g.strokePath();
      }
    }
  }

  private getSlotCenter(col: number, row: number): { x: number; y: number } {
    return {
      x: this.gridOriginX + (col + 0.5) * this.cellW,
      y: this.gridOriginY + (row + 0.5) * this.cellH,
    };
  }

  private createStackTile(stack: DocStack): TileVisual {
    const pos = this.getSlotCenter(stack.gridCol, stack.gridRow);
    const container = this.add.container(pos.x, pos.y).setDepth(10);

    // Subtle highlight halo
    const outerFrameHalo = this.add.graphics();

    // Nested backing sheet shadow (visible when inner layers are still tucked underneath)
    const shadowSprite = this.add
      .image(7, 6, 'sleeve_inner')
      .setTint(0x2e1e12)
      .setAlpha(0.55);

    const mainSprite = this.add.image(0, -6, stack.docs[0].spriteKey);

    // Compact brass/ink catalog label plate at bottom of tile
    const labelBg = this.add.graphics();
    const codeText = this.add
      .text(0, 0, stack.code, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#f5e6c8',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    const dateText = this.add
      .text(0, 0, stack.docs[0].calendarDate, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        color: '#e5c375',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    const layerPips = this.add.graphics();

    const sealSprite = this.add
      .image(28, -26, 'wax_seal_crimson')
      .setScale(0.22)
      .setVisible(false);

    container.add([
      outerFrameHalo,
      shadowSprite,
      mainSprite,
      labelBg,
      codeText,
      dateText,
      layerPips,
      sealSprite,
    ]);

    const visual: TileVisual = {
      stackId: stack.id,
      container,
      shadowSprite,
      mainSprite,
      outerFrameHalo,
      labelBg,
      codeText,
      dateText,
      layerPips,
      sealSprite,
      gridCol: stack.gridCol,
      gridRow: stack.gridRow,
      dragStartX: pos.x,
      dragStartY: pos.y,
      wasDragged: false,
    };

    const hitW = Math.max(96, this.cellW - 18);
    const hitH = Math.max(92, this.cellH - 16);
    container.setSize(hitW, hitH);
    container.setInteractive({ useHandCursor: true, draggable: true });
    this.input.setDraggable(container);

    container.on('pointerover', () => {
      if (!visual.wasDragged) {
        this.tweens.add({
          targets: container,
          scaleX: 1.04,
          scaleY: 1.04,
          duration: 120,
          ease: 'Quad.easeOut',
        });
      }
    });

    container.on('pointerout', () => {
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 120,
        ease: 'Quad.easeOut',
      });
    });

    container.on('dragstart', () => {
      visual.dragStartX = container.x;
      visual.dragStartY = container.y;
      visual.wasDragged = false;
      container.setDepth(30);
    });

    container.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      const dist = Phaser.Math.Distance.Between(visual.dragStartX, visual.dragStartY, dragX, dragY);
      if (dist > 10) {
        visual.wasDragged = true;
      }
      if (visual.wasDragged) {
        container.setPosition(dragX, dragY);
      }
    });

    container.on('dragend', (pointer: Phaser.Input.Pointer) => {
      container.setDepth(10);
      if (!visual.wasDragged) {
        // Treat as tap/click to inspect
        this.callbacks?.onSelectStack(stack.id);
        return;
      }

      // Check if dropped onto the Timeline dock via DOM client coords
      const evt = pointer.event as MouseEvent | TouchEvent | PointerEvent | undefined;
      let clientX = pointer.x;
      let clientY = pointer.y;
      if (evt) {
        if ('clientX' in evt) {
          clientX = evt.clientX;
          clientY = evt.clientY;
        } else if ('changedTouches' in evt && evt.changedTouches.length > 0) {
          clientX = evt.changedTouches[0].clientX;
          clientY = evt.changedTouches[0].clientY;
        }
      }

      const pinned = this.callbacks?.onDropStackOnTimeline(stack.id, clientX, clientY);
      if (pinned) {
        // Snap tile back to its archival grid cell cleanly
        const home = this.getSlotCenter(visual.gridCol, visual.gridRow);
        this.tweens.add({
          targets: container,
          x: home.x,
          y: home.y,
          duration: 200,
          ease: 'Cubic.easeOut',
        });
        return;
      }

      // Otherwise snap to nearest unoccupied 2D archival grid slot!
      const targetCol = Phaser.Math.Clamp(
        Math.floor((container.x - this.gridOriginX) / this.cellW),
        0,
        this.gridCols - 1
      );
      const targetRow = Phaser.Math.Clamp(
        Math.floor((container.y - this.gridOriginY) / this.cellH),
        0,
        this.gridRows - 1
      );

      let occupied = false;
      for (const other of this.tiles.values()) {
        if (other.stackId !== visual.stackId && other.gridCol === targetCol && other.gridRow === targetRow) {
          occupied = true;
          break;
        }
      }

      if (!occupied) {
        visual.gridCol = targetCol;
        visual.gridRow = targetRow;
        this.soundMgr?.playPlace();
      }
      const snapPos = this.getSlotCenter(visual.gridCol, visual.gridRow);
      this.tweens.add({
        targets: container,
        x: snapPos.x,
        y: snapPos.y,
        duration: 180,
        ease: 'Cubic.easeOut',
        onComplete: () => this.redrawBleedLinks(),
      });
    });

    return visual;
  }

  private repositionTiles(animate = false): void {
    for (const tile of this.tiles.values()) {
      const pos = this.getSlotCenter(tile.gridCol, tile.gridRow);
      const spriteTargetH = Math.min(this.cellH * 0.68, 114);
      const scale = spriteTargetH / 512;

      tile.mainSprite.setScale(scale);
      tile.shadowSprite.setScale(scale * 0.96);

      const labelY = spriteTargetH * 0.52 + 8;
      tile.labelBg.clear();
      tile.labelBg.fillStyle(0x21140b, 0.9);
      tile.labelBg.fillRoundedRect(-69, labelY - 14, 138, 30, 4);
      tile.labelBg.lineStyle(1, 0xc49a47, 0.68);
      tile.labelBg.strokeRoundedRect(-69, labelY - 14, 138, 30, 4);

      tile.codeText.setPosition(0, labelY - 5);
      tile.dateText.setPosition(0, labelY + 8);
      tile.sealSprite.setPosition(spriteTargetH * 0.28, -spriteTargetH * 0.26);

      const hitW = Math.max(96, this.cellW - 18);
      const hitH = Math.max(92, this.cellH - 16);
      tile.container.setSize(hitW, hitH);

      if (animate) {
        this.tweens.add({
          targets: tile.container,
          x: pos.x,
          y: pos.y,
          duration: 240,
          ease: 'Cubic.easeOut',
        });
      } else {
        tile.container.setPosition(pos.x, pos.y);
      }

      this.drawTileHighlight(tile, tile.stackId === this.selectedStackId);
      this.refreshTileVisual(tile);
    }
  }

  private refreshAllTileVisuals(): void {
    for (const tile of this.tiles.values()) {
      this.refreshTileVisual(tile);
    }
  }

  private refreshTileVisual(tile: TileVisual): void {
    const drawer = ARCHIVE_DRAWERS[this.currentDrawerIndex];
    const stack = drawer?.stacks.find((s) => s.id === tile.stackId);
    if (!stack) return;

    const level = Math.min(this.peeledLevels[stack.id] ?? 0, stack.docs.length - 1);
    const activeDoc = stack.docs[level];
    const hasInnerUnpeeled = level < stack.docs.length - 1;

    tile.mainSprite.setTexture(activeDoc.spriteKey);
    tile.shadowSprite.setVisible(hasInnerUnpeeled);

    tile.codeText.setText(stack.code + (hasInnerUnpeeled ? ' · SEALED' : ' · OPEN'));
    tile.dateText.setText(activeDoc.calendarDate.toUpperCase());

    // Draw nested layer pips at top-left of tile
    const pips = tile.layerPips;
    pips.clear();
    const totalLayers = stack.docs.length;
    const pipStartX = -((totalLayers - 1) * 12) / 2;
    const pipY = -Math.min(this.cellH * 0.38, 62);
    for (let i = 0; i < totalLayers; i++) {
      const unlocked = i <= level;
      pips.fillStyle(unlocked ? 0xe5c375 : 0x3a2819, unlocked ? 0.95 : 0.7);
      pips.fillCircle(pipStartX + i * 12, pipY, 4);
      pips.lineStyle(1, 0xc49a47, 0.9);
      pips.strokeCircle(pipStartX + i * 12, pipY, 4);
    }

    // Show crimson wax seal if any doc in this stack is part of an exposed contradiction
    const isConflicted = stack.docs.some((d) => this.conflictedDocIds.has(d.id));
    tile.sealSprite.setVisible(isConflicted);
  }

  private drawTileHighlight(tile: TileVisual, selected: boolean): void {
    const g = tile.outerFrameHalo;
    g.clear();
    if (!selected) return;
    const hw = Math.min(this.cellW * 0.44, 72);
    const hh = Math.min(this.cellH * 0.44, 72);
    g.lineStyle(2.5, 0xf2cf7e, 0.95);
    g.strokeRoundedRect(-hw, -hh - 2, hw * 2, hh * 2 + 12, 8);
    g.fillStyle(0xe5c375, 0.11);
    g.fillRoundedRect(-hw, -hh - 2, hw * 2, hh * 2 + 12, 8);
  }

  private redrawBleedLinks(): void {
    const g = this.bleedGraphics;
    g.clear();
    const drawer = ARCHIVE_DRAWERS[this.currentDrawerIndex];
    if (!drawer) return;

    for (const c of drawer.contradictions) {
      const [idA, idB] = c.docIds;
      if (!this.conflictedDocIds.has(idA) || !this.conflictedDocIds.has(idB)) continue;
      const docA = ALL_DOCS_MAP[idA];
      const docB = ALL_DOCS_MAP[idB];
      if (!docA || !docB) continue;

      const tileA = this.tiles.get(docA.stackId);
      const tileB = this.tiles.get(docB.stackId);
      if (!tileA || !tileB) continue;

      const ax = tileA.container.x;
      const ay = tileA.container.y;
      const bx = tileB.container.x;
      const by = tileB.container.y;

      // Crimson ink bleed pools under conflicting tiles
      g.fillStyle(0x961218, 0.28);
      g.fillCircle(ax, ay, 58);
      g.fillCircle(bx, by, 58);

      // Dramatic crimson thread/vein linking the two tiles if distinct stacks
      if (docA.stackId !== docB.stackId) {
        g.lineStyle(3.5, 0xc4232a, 0.78);
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(bx, by);
        g.strokePath();
      }
    }
  }
}
