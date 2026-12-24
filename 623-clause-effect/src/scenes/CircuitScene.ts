import Phaser from 'phaser';
import { CONTRACTS } from '../data/contracts';
import { THEMES } from '../data/themes';
import { labAudio } from '../systems/audio';
import type {
  ClauseNodeDef,
  ContractConnectionDef,
  ContractLevelDef,
  FeedbackTone,
  ThemeId,
  ThemePalette,
} from '../types';

export interface TerminalRef {
  nodeId: string;
  optionId?: string;
  x: number;
  y: number;
  pinX: number;
  pinY: number;
  pinSide: 'top' | 'bottom';
}

interface RenderedOption {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  bg: Phaser.GameObjects.Graphics;
  text: Phaser.GameObjects.Text;
  pinX: number;
  pinY: number;
  hitZone: Phaser.GameObjects.Zone;
}

interface RenderedNode {
  def: ClauseNodeDef;
  x: number;
  y: number;
  w: number;
  h: number;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  mainText?: Phaser.GameObjects.Text;
  tagText?: Phaser.GameObjects.Text;
  slotText?: Phaser.GameObjects.Text;
  hitZone?: Phaser.GameObjects.Zone;
  pinX: number;
  pinY: number;
  pinSide: 'top' | 'bottom';
  options?: RenderedOption[];
}

interface AmbientPulse {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  t: number;
  speed: number;
}

export interface CircuitCallbacks {
  onFeedback: (msg: string, tone: FeedbackTone) => void;
  onClarityChange: (pct: number, lockedCount: number, total: number) => void;
  onScoreDelta: (delta: number) => void;
  onMistake: () => void;
  onChipConsumed: (chipId: string) => void;
  onClearChipSelection: () => void;
  onContractApproved: (contract: ContractLevelDef, mistakesInContract: number) => void;
}

export class CircuitScene extends Phaser.Scene {
  private bgTile!: Phaser.GameObjects.TileSprite;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private ambientGfx!: Phaser.GameObjects.Graphics;
  private baseWireGfx!: Phaser.GameObjects.Graphics;
  private lockedTraceGfx!: Phaser.GameObjects.Graphics;
  private packetGfx!: Phaser.GameObjects.Graphics;
  private dragWireGfx!: Phaser.GameObjects.Graphics;
  private boardContainer!: Phaser.GameObjects.Container;
  private sealSprite?: Phaser.GameObjects.Image;

  private theme: ThemePalette = THEMES.midnight;
  private contract: ContractLevelDef = CONTRACTS[0];
  private callbacks!: CircuitCallbacks;

  private renderedNodes = new Map<string, RenderedNode>();
  private lockedConnections = new Set<string>();
  private groundedVagueNodes = new Map<string, string>(); // nodeId -> chip label
  private selectedChipId: string | null = null;
  private selectedTerminal: TerminalRef | null = null;
  private isDraggingWire = false;
  private pointerWorld = { x: 0, y: 0 };
  private dragStartPos = { x: 0, y: 0 };

  private ambientPulses: AmbientPulse[] = [];
  private simTime = 0;
  private mistakesInContract = 0;
  private approved = false;
  private isInteractive = false;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'CircuitScene' });
  }

  setCallbacks(cb: CircuitCallbacks): void {
    this.callbacks = cb;
  }

  preload(): void {
    this.load.image('blueprint_board', 'assets/backgrounds/blueprint_board.png');
    this.load.image('seal_approved', 'assets/sprites/seal_approved.png');
    this.load.image('auditor_emblem', 'assets/sprites/auditor_emblem.png');
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.bgTile = this.add.tileSprite(0, 0, w, h, 'blueprint_board').setOrigin(0, 0);
    this.bgTile.setDepth(0);

    this.gridGfx = this.add.graphics().setDepth(1);
    this.ambientGfx = this.add.graphics().setDepth(2);
    this.baseWireGfx = this.add.graphics().setDepth(3);
    this.boardContainer = this.add.container(0, 0).setDepth(5);
    this.lockedTraceGfx = this.add.graphics().setDepth(8);
    this.packetGfx = this.add.graphics().setDepth(9);
    this.dragWireGfx = this.add.graphics().setDepth(12);

    this.initAmbientPulses(w, h);
    this.applyThemeVisuals();

    // Pointer events for drag-to-wire & click-to-wire
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.pointerWorld.x = pointer.x;
      this.pointerWorld.y = pointer.y;
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.isInteractive || !this.isDraggingWire || !this.selectedTerminal) {
        this.isDraggingWire = false;
        return;
      }
      const dist = Phaser.Math.Distance.Between(
        this.dragStartPos.x,
        this.dragStartPos.y,
        pointer.x,
        pointer.y
      );
      this.isDraggingWire = false;

      // If user dragged onto another terminal, connect immediately!
      if (dist > 18) {
        const dropTarget = this.findTerminalAt(pointer.x, pointer.y);
        if (
          dropTarget &&
          (dropTarget.nodeId !== this.selectedTerminal.nodeId ||
            dropTarget.optionId !== this.selectedTerminal.optionId)
        ) {
          this.attemptWire(this.selectedTerminal, dropTarget);
          this.selectedTerminal = null;
          this.redrawAllNodes();
        } else {
          // Released in empty space after dragging -> cancel drag
          this.selectedTerminal = null;
          this.redrawAllNodes();
        }
      }
    });

    // Click on empty background cancels selection
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      this.pointerWorld.x = pointer.x;
      this.pointerWorld.y = pointer.y;
      if (currentlyOver.length === 0 && this.selectedTerminal) {
        this.selectedTerminal = null;
        this.isDraggingWire = false;
        this.redrawAllNodes();
      }
    });

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      const nw = Math.max(320, gameSize.width);
      const nh = Math.max(240, gameSize.height);
      this.bgTile.setSize(nw, nh);
      this.initAmbientPulses(nw, nh);
      this.drawBlueprintGrid(nw, nh);
      this.rebuildBoard();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    this.drawBlueprintGrid(w, h);
    this.rebuildBoard();
  }

  setInteractiveMode(enabled: boolean): void {
    this.isInteractive = enabled;
  }

  setTheme(themeId: ThemeId): void {
    this.theme = THEMES[themeId];
    this.applyThemeVisuals();
    this.drawBlueprintGrid(this.scale.width, this.scale.height);
    this.rebuildBoard();
  }

  setSelectedChip(chipId: string | null): void {
    this.selectedChipId = chipId;
    if (chipId && this.selectedTerminal) {
      const node = this.renderedNodes.get(this.selectedTerminal.nodeId);
      if (node && node.def.kind === 'vague' && !this.groundedVagueNodes.has(node.def.id)) {
        this.attemptGroundVagueNode(node.def, chipId);
        this.selectedTerminal = null;
      }
    }
    this.redrawAllNodes();
  }

  loadContract(contract: ContractLevelDef): void {
    this.contract = contract;
    this.lockedConnections.clear();
    this.groundedVagueNodes.clear();
    this.selectedChipId = null;
    this.selectedTerminal = null;
    this.isDraggingWire = false;
    this.mistakesInContract = 0;
    this.approved = false;

    if (this.sealSprite) {
      this.sealSprite.destroy();
      this.sealSprite = undefined;
    }

    this.rebuildBoard();
    this.emitClarity();
  }

  solveCurrentContract(): void {
    // Helper for deterministic testing / debug
    for (const node of this.contract.nodes) {
      if (node.kind === 'vague' && node.requiredChipId) {
        const chip = this.contract.chips.find((c) => c.id === node.requiredChipId);
        if (chip) {
          this.groundedVagueNodes.set(node.id, chip.label);
          this.callbacks?.onChipConsumed(chip.id);
        }
      }
    }
    for (const conn of this.contract.connections) {
      this.lockedConnections.add(conn.id);
    }
    this.redrawAllNodes();
    this.emitClarity();
    this.checkApproval();
  }

  getProgressSnapshot(): {
    clarityPct: number;
    lockedCount: number;
    totalConnections: number;
    mistakes: number;
    approved: boolean;
  } {
    const total = this.contract.connections.length;
    const locked = this.lockedConnections.size;
    return {
      clarityPct: total > 0 ? Math.round((locked / total) * 100) : 100,
      lockedCount: locked,
      totalConnections: total,
      mistakes: this.mistakesInContract,
      approved: this.approved,
    };
  }

  stepSimulation(dtSec: number): void {
    this.simTime += dtSec;
    if (!this.bgTile || !this.ambientGfx) return;

    // Gentle parallax drift on blueprint
    this.bgTile.tilePositionX += dtSec * 5;
    this.bgTile.tilePositionY += dtSec * 2.5;

    // Update ambient background pulses
    this.ambientGfx.clear();
    for (const p of this.ambientPulses) {
      p.t += dtSec * p.speed;
      if (p.t > 1.35) p.t = -0.35;
      const clamped = Phaser.Math.Clamp(p.t, 0, 1);
      const px = Phaser.Math.Linear(p.x0, p.x1, clamped);
      const py = Phaser.Math.Linear(p.y0, p.y1, clamped);
      const alpha = p.t >= 0 && p.t <= 1 ? Math.sin(clamped * Math.PI) * 0.45 : 0;
      if (alpha > 0.01) {
        this.ambientGfx.lineStyle(1.5, this.theme.gridColor, alpha * 0.35);
        this.ambientGfx.lineBetween(p.x0, p.y0, p.x1, p.y1);
        this.ambientGfx.fillStyle(this.theme.traceActive, alpha);
        this.ambientGfx.fillCircle(px, py, 2.5);
      }
    }

    // Draw locked glowing PCB trace lines + moving energy packets
    this.drawLockedTraces();

    // Draw active drag/selection preview wire
    this.drawActiveWire();
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.stepSimulation(dt);
  }

  private applyThemeVisuals(): void {
    if (!this.bgTile) return;
    this.cameras.main.setBackgroundColor(this.theme.bgBase);
    this.bgTile.setTint(this.theme.bgTint);
    this.bgTile.setAlpha(this.theme.isLight ? 0.14 : 0.42);
  }

  private initAmbientPulses(w: number, h: number): void {
    this.ambientPulses = [];
    const lines = 10;
    for (let i = 0; i < lines; i++) {
      const horiz = i % 2 === 0;
      if (horiz) {
        const y = ((i + 1) / (lines + 1)) * h;
        this.ambientPulses.push({
          x0: 0,
          y0: y,
          x1: w,
          y1: y,
          t: (i * 0.23) % 1,
          speed: 0.14 + (i % 3) * 0.04,
        });
      } else {
        const x = ((i + 1) / (lines + 1)) * w;
        this.ambientPulses.push({
          x0: x,
          y0: 0,
          x1: x,
          y1: h,
          t: (i * 0.31) % 1,
          speed: 0.12 + (i % 3) * 0.04,
        });
      }
    }
  }

  private drawBlueprintGrid(w: number, h: number): void {
    if (!this.gridGfx) return;
    this.gridGfx.clear();
    const step = 44;
    this.gridGfx.lineStyle(1, this.theme.gridColor, this.theme.gridAlpha);
    for (let x = 0; x <= w; x += step) {
      this.gridGfx.lineBetween(x, 0, x, h);
    }
    for (let y = 0; y <= h; y += step) {
      this.gridGfx.lineBetween(0, y, w, y);
    }
    // Corner registration crosshairs
    this.gridGfx.lineStyle(1.5, this.theme.gridColor, this.theme.gridAlpha * 2.5);
    for (let x = step * 2; x < w; x += step * 4) {
      for (let y = step * 2; y < h; y += step * 4) {
        this.gridGfx.lineBetween(x - 4, y, x + 4, y);
        this.gridGfx.lineBetween(x, y - 4, x, y + 4);
      }
    }
  }

  private rebuildBoard(): void {
    if (!this.boardContainer) return;
    this.boardContainer.removeAll(true);
    this.renderedNodes.clear();
    this.baseWireGfx.clear();

    const vw = this.scale.width;
    const vh = this.scale.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Safe vertical space between top HUD bar and bottom dock/chip tray
    const isCompact = vw < 860 || vh < 480;
    const topSafe = isCompact ? 68 : 88;
    const bottomSafe =
      this.contract.chips.length > 0
        ? isCompact
          ? 112
          : 136
        : isCompact
          ? 74
          : 92;
    const sideSafe = isCompact ? 20 : 48;

    const availW = Math.max(300, vw - sideSafe * 2);
    const availH = Math.max(180, vh - topSafe - bottomSafe);

    // Group nodes by row
    const rowsMap = new Map<number, ClauseNodeDef[]>();
    for (const node of this.contract.nodes) {
      const list = rowsMap.get(node.row) ?? [];
      list.push(node);
      rowsMap.set(node.row, list);
    }
    const rowIndices = Array.from(rowsMap.keys()).sort((a, b) => a - b);
    const numRows = rowIndices.length;

    const fontSize = isCompact ? 15 : 18;
    const tagFontSize = isCompact ? 10 : 11;
    const nodeH = isCompact ? 46 : 54;
    const gapX = isCompact ? 14 : 20;

    // Measure every node's natural width using temporary text measurement
    const measuredWidths = new Map<string, number>();
    const optionWidths = new Map<string, number[]>();

    for (const node of this.contract.nodes) {
      if (node.kind === 'choice' && node.options) {
        const optWs: number[] = [];
        let totalW = 14;
        for (const opt of node.options) {
          const tmp = this.add.text(0, 0, opt.label, {
            fontFamily: '"Chakra Petch", sans-serif',
            fontSize: `${fontSize}px`,
            fontStyle: 'bold',
          });
          const ow = Math.max(isCompact ? 54 : 66, Math.ceil(tmp.width) + 24);
          tmp.destroy();
          optWs.push(ow);
          totalW += ow + 8;
        }
        totalW += 6;
        optionWidths.set(node.id, optWs);
        measuredWidths.set(node.id, totalW);
      } else {
        const displayStr = this.getNodeDisplayLabel(node);
        const tmp = this.add.text(0, 0, displayStr, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: `${fontSize}px`,
          fontStyle: node.kind === 'text' ? 'normal' : 'bold',
        });
        const extraPad = node.kind === 'vague' ? 54 : node.kind === 'text' ? 20 : 34;
        const nw = Math.max(isCompact ? 56 : 68, Math.ceil(tmp.width) + extraPad);
        tmp.destroy();
        measuredWidths.set(node.id, nw);
      }
    }

    // Compute max row width to determine horizontal scale if needed
    let maxRowW = 0;
    for (const r of rowIndices) {
      const list = rowsMap.get(r)!;
      const rw =
        list.reduce((acc, n) => acc + (measuredWidths.get(n.id) ?? 80), 0) +
        Math.max(0, list.length - 1) * gapX;
      if (rw > maxRowW) maxRowW = rw;
    }

    const rowSpacing = Math.min(isCompact ? 96 : 128, Math.max(nodeH + 38, availH / Math.max(1, numRows)));
    const totalContentH = (numRows - 1) * rowSpacing + nodeH;
    const scaleX = maxRowW > availW ? availW / maxRowW : 1;
    const scaleY = totalContentH > availH ? availH / totalContentH : 1;
    const boardScale = Math.min(1, scaleX, scaleY);

    const startY = topSafe + availH / 2 - ((numRows - 1) * rowSpacing * boardScale) / 2;

    // Position and build each row
    rowIndices.forEach((rowIdx, rPos) => {
      const list = rowsMap.get(rowIdx)!;
      const rawRowW =
        list.reduce((acc, n) => acc + (measuredWidths.get(n.id) ?? 80), 0) +
        Math.max(0, list.length - 1) * gapX;
      const scaledRowW = rawRowW * boardScale;
      let cursorX = vw / 2 - scaledRowW / 2;
      const centerY = startY + rPos * rowSpacing * boardScale;

      // Subtle baseline PCB bus connecting nodes in the same clause row
      this.baseWireGfx.lineStyle(2, this.theme.textPlateStroke, 0.55);
      this.baseWireGfx.lineBetween(cursorX + 12, centerY, cursorX + scaledRowW - 12, centerY);

      for (const def of list) {
        const w = (measuredWidths.get(def.id) ?? 80) * boardScale;
        const h = nodeH * boardScale;
        const cx = cursorX + w / 2;
        const cy = centerY;
        cursorX += w + gapX * boardScale;

        const container = this.add.container(cx, cy);
        this.boardContainer.add(container);

        const bg = this.add.graphics();
        container.add(bg);

        const pinSide: 'top' | 'bottom' = rPos === 0 ? 'bottom' : 'top';
        const pinX = cx;
        const pinY = pinSide === 'bottom' ? cy + h / 2 : cy - h / 2;

        const rNode: RenderedNode = {
          def,
          x: cx,
          y: cy,
          w,
          h,
          container,
          bg,
          pinX,
          pinY,
          pinSide,
        };

        if (def.tag && def.kind !== 'text') {
          const tagOffsetY =
            pinSide === 'bottom' ? -h / 2 - 11 * boardScale : h / 2 + 12 * boardScale;
          const tag = this.add
            .text(0, tagOffsetY, def.tag, {
              fontFamily: '"Space Mono", monospace',
              fontSize: `${Math.max(9, Math.round(tagFontSize * boardScale))}px`,
              color: this.theme.badgeTextColor,
            })
            .setOrigin(0.5, 0.5)
            .setResolution(dpr);
          container.add(tag);
          rNode.tagText = tag;
        }

        if (def.kind === 'choice' && def.options) {
          const optWs = optionWidths.get(def.id)!;
          const renderedOpts: RenderedOption[] = [];
          let ox = -w / 2 + 10 * boardScale;
          const oh = h - 14 * boardScale;

          def.options.forEach((opt, idx) => {
            const ow = optWs[idx] * boardScale;
            const ocx = ox + ow / 2;
            const ocy = 0;
            ox += ow + 8 * boardScale;

            const obg = this.add.graphics();
            container.add(obg);

            const otext = this.add
              .text(ocx, ocy, opt.label, {
                fontFamily: '"Chakra Petch", sans-serif',
                fontSize: `${Math.max(12, Math.round(fontSize * boardScale))}px`,
                fontStyle: 'bold',
                color: this.theme.nodeTextColor,
              })
              .setOrigin(0.5, 0.5)
              .setResolution(dpr);
            container.add(otext);

            const hitZone = this.add
              .zone(ocx, ocy, ow, oh)
              .setInteractive({ useHandCursor: true });
            container.add(hitZone);

            const worldOptX = cx + ocx;
            const worldOptY = cy + ocy;
            const optPinY = pinSide === 'bottom' ? cy + h / 2 : cy - h / 2;

            hitZone.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
              this.onTerminalPointerDown(
                {
                  nodeId: def.id,
                  optionId: opt.id,
                  x: worldOptX,
                  y: worldOptY,
                  pinX: worldOptX,
                  pinY: optPinY,
                  pinSide,
                },
                ptr
              );
            });

            renderedOpts.push({
              id: opt.id,
              label: opt.label,
              x: ocx,
              y: ocy,
              w: ow,
              h: oh,
              bg: obg,
              text: otext,
              pinX: worldOptX,
              pinY: optPinY,
              hitZone,
            });
          });

          rNode.options = renderedOpts;
        } else {
          const label = this.getNodeDisplayLabel(def);
          const text = this.add
            .text(0, 0, label, {
              fontFamily: '"Chakra Petch", sans-serif',
              fontSize: `${Math.max(12, Math.round(fontSize * boardScale))}px`,
              fontStyle: def.kind === 'text' ? 'normal' : 'bold',
              color: def.kind === 'text' ? this.theme.nodeMutedColor : this.theme.nodeTextColor,
            })
            .setOrigin(0.5, 0.5)
            .setResolution(dpr);
          container.add(text);
          rNode.mainText = text;

          if (def.kind !== 'text') {
            const hitZone = this.add
              .zone(0, 0, w, h)
              .setInteractive({ useHandCursor: true });
            container.add(hitZone);
            rNode.hitZone = hitZone;

            hitZone.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
              this.onTerminalPointerDown(
                {
                  nodeId: def.id,
                  x: cx,
                  y: cy,
                  pinX,
                  pinY,
                  pinSide,
                },
                ptr
              );
            });
          }
        }

        this.renderedNodes.set(def.id, rNode);
      }
    });

    this.redrawAllNodes();

    // Reposition approval seal if already approved
    if (this.approved) {
      this.placeSealSprite(false);
    }
  }

  private getNodeDisplayLabel(def: ClauseNodeDef): string {
    if (def.kind === 'vague') {
      const grounded = this.groundedVagueNodes.get(def.id);
      if (grounded) {
        return `${def.baseDemonstrative ?? def.text} ${grounded}`;
      }
      return `${def.text} [ + NOUN ]`;
    }
    return def.text;
  }

  private isNodeFullyLocked(nodeId: string): boolean {
    const related = this.contract.connections.filter(
      (c) => c.fromNodeId === nodeId || c.toNodeId === nodeId
    );
    if (related.length === 0) return false;
    return related.every((c) => this.lockedConnections.has(c.id));
  }

  private isChoiceOptionLocked(nodeId: string, optionId: string): boolean {
    return this.contract.connections.some(
      (c) =>
        c.toNodeId === nodeId &&
        c.requiredOptionId === optionId &&
        this.lockedConnections.has(c.id)
    );
  }

  private redrawAllNodes(): void {
    const t = this.theme;
    for (const rNode of this.renderedNodes.values()) {
      const { def, bg, w, h } = rNode;
      bg.clear();

      const locked = this.isNodeFullyLocked(def.id);
      const isSelected =
        this.selectedTerminal?.nodeId === def.id && !this.selectedTerminal.optionId;

      if (def.kind === 'text') {
        bg.fillStyle(t.textPlateFill, 0.84);
        bg.lineStyle(1, t.textPlateStroke, 0.7);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
        continue;
      }

      if (def.kind === 'choice' && rNode.options) {
        const stroke = locked ? t.lockedStroke : t.choiceStroke;
        bg.fillStyle(locked ? t.lockedFill : t.choiceFill, 0.94);
        bg.lineStyle(locked ? 2.5 : 2, stroke, 1);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);

        for (const opt of rNode.options) {
          opt.bg.clear();
          const optLocked = this.isChoiceOptionLocked(def.id, opt.id);
          const optSel =
            this.selectedTerminal?.nodeId === def.id &&
            this.selectedTerminal?.optionId === opt.id;

          const fill = optLocked
            ? t.lockedStroke
            : optSel
              ? t.traceActive
              : t.textPlateFill;
          const border = optLocked
            ? t.lockedStroke
            : optSel
              ? t.traceActive
              : t.choiceStroke;

          opt.bg.fillStyle(fill, optLocked || optSel ? 0.28 : 0.9);
          opt.bg.lineStyle(optSel || optLocked ? 2 : 1.5, border, 1);
          opt.bg.fillRoundedRect(opt.x - opt.w / 2, opt.y - opt.h / 2, opt.w, opt.h, 7);
          opt.bg.strokeRoundedRect(opt.x - opt.w / 2, opt.y - opt.h / 2, opt.w, opt.h, 7);

          // Dim non-selected option once the switch is locked
          opt.text.setAlpha(locked && !optLocked ? 0.35 : 1);

          // Draw terminal pin socket
          const localPinY = rNode.pinSide === 'bottom' ? h / 2 : -h / 2;
          bg.fillStyle(optLocked ? t.lockedStroke : optSel ? t.traceActive : t.choiceStroke, 1);
          bg.fillCircle(opt.x, localPinY, 4.5);
        }
        continue;
      }

      // Antecedent, Pronoun, or Vague node
      let fill = t.antecedentFill;
      let stroke = t.antecedentStroke;

      if (locked) {
        fill = t.lockedFill;
        stroke = t.lockedStroke;
      } else if (def.kind === 'pronoun') {
        fill = t.pronounFill;
        stroke = t.pronounStroke;
      } else if (def.kind === 'vague') {
        const grounded = this.groundedVagueNodes.has(def.id);
        fill = grounded ? t.pronounFill : t.vagueFill;
        stroke = grounded ? t.pronounStroke : t.vagueStroke;
      }

      if (isSelected) {
        stroke = t.traceActive;
      }

      // Outer glow halo for selected or ready-to-ground vague node
      if (
        isSelected ||
        (this.selectedChipId && def.kind === 'vague' && !this.groundedVagueNodes.has(def.id))
      ) {
        bg.lineStyle(6, t.traceActive, 0.28);
        bg.strokeRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 11);
      }

      bg.fillStyle(fill, 0.95);
      bg.lineStyle(isSelected || locked ? 2.5 : 2, stroke, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);

      // Terminal pin socket
      const localPinY = rNode.pinSide === 'bottom' ? h / 2 : -h / 2;
      bg.fillStyle(stroke, 1);
      bg.fillCircle(0, localPinY, 5);
      bg.fillStyle(t.bgBase, 1);
      bg.fillCircle(0, localPinY, 2);

      // Update label text for vague nodes if grounded
      if (rNode.mainText) {
        rNode.mainText.setText(this.getNodeDisplayLabel(def));
      }
      if (rNode.tagText && def.kind === 'vague') {
        rNode.tagText.setText(
          this.groundedVagueNodes.has(def.id) ? 'GROUNDED REF' : 'VAGUE REF'
        );
      }
    }
  }

  private onTerminalPointerDown(term: TerminalRef, ptr: Phaser.Input.Pointer): void {
    if (!this.isInteractive || this.approved) return;
    labAudio.unlockAndStartBgm();

    const rNode = this.renderedNodes.get(term.nodeId);
    if (!rNode) return;

    // Case 1: A summary noun chip is selected and player clicked a vague node -> ground it!
    if (
      this.selectedChipId &&
      rNode.def.kind === 'vague' &&
      !this.groundedVagueNodes.has(rNode.def.id)
    ) {
      this.attemptGroundVagueNode(rNode.def, this.selectedChipId);
      return;
    }

    // Case 2: Player clicked an ungrounded vague node with no chip selected -> prompt clearly
    if (
      rNode.def.kind === 'vague' &&
      !this.groundedVagueNodes.has(rNode.def.id)
    ) {
      if (this.selectedTerminal) {
        // Player tried to wire an antecedent to an ungrounded vague node!
        this.triggerError(
          rNode,
          'Ungrounded demonstrative! Attach a Summary Noun chip from the bottom tray first.'
        );
        this.selectedTerminal = null;
        this.redrawAllNodes();
        return;
      }
      labAudio.playSfx('click');
      this.selectedTerminal = term;
      this.callbacks?.onFeedback(
        `Select a Summary Noun chip below to ground bare "${rNode.def.text}" before wiring.`,
        'warn'
      );
      this.redrawAllNodes();
      return;
    }

    // Case 3: Click-to-wire when a different terminal is already selected
    if (
      this.selectedTerminal &&
      (this.selectedTerminal.nodeId !== term.nodeId ||
        this.selectedTerminal.optionId !== term.optionId)
    ) {
      const first = this.selectedTerminal;
      this.selectedTerminal = null;
      this.isDraggingWire = false;
      this.attemptWire(first, term);
      this.redrawAllNodes();
      return;
    }

    // Case 4: Select this terminal and begin drag preview
    labAudio.playSfx('wire_start', { rate: 1.0, jitter: 0.04 });
    this.selectedTerminal = term;
    this.isDraggingWire = true;
    this.dragStartPos = { x: ptr.x, y: ptr.y };
    this.pointerWorld = { x: ptr.x, y: ptr.y };
    this.redrawAllNodes();
  }

  private attemptGroundVagueNode(def: ClauseNodeDef, chipId: string): void {
    const rNode = this.renderedNodes.get(def.id);
    const chip = this.contract.chips.find((c) => c.id === chipId);
    if (!rNode || !chip) return;

    if (def.requiredChipId === chipId) {
      this.groundedVagueNodes.set(def.id, chip.label);
      this.selectedChipId = null;
      this.callbacks?.onChipConsumed(chipId);
      this.callbacks?.onScoreDelta(75);
      labAudio.playSfx('chip_snap');
      this.spawnSparks(rNode.x, rNode.y, this.theme.traceActive, 14);
      this.rebuildBoard();
      this.callbacks?.onFeedback(
        `Grounded as "${def.baseDemonstrative ?? def.text} ${chip.label}"! Now wire it back to its concrete antecedent.`,
        'success'
      );
    } else {
      this.callbacks?.onClearChipSelection();
      this.selectedChipId = null;
      this.triggerError(
        rNode,
        `"${def.baseDemonstrative ?? def.text} ${chip.label}" doesn't accurately summarize the clause. Pick the precise summary noun.`
      );
    }
  }

  private findTerminalAt(wx: number, wy: number): TerminalRef | null {
    for (const rNode of this.renderedNodes.values()) {
      if (rNode.def.kind === 'text') continue;
      if (rNode.def.kind === 'choice' && rNode.options) {
        for (const opt of rNode.options) {
          const ox = rNode.x + opt.x;
          const oy = rNode.y + opt.y;
          if (
            Math.abs(wx - ox) <= opt.w / 2 + 8 &&
            Math.abs(wy - oy) <= opt.h / 2 + 10
          ) {
            return {
              nodeId: rNode.def.id,
              optionId: opt.id,
              x: ox,
              y: oy,
              pinX: opt.pinX,
              pinY: opt.pinY,
              pinSide: rNode.pinSide,
            };
          }
        }
      } else {
        if (
          Math.abs(wx - rNode.x) <= rNode.w / 2 + 8 &&
          Math.abs(wy - rNode.y) <= rNode.h / 2 + 10
        ) {
          return {
            nodeId: rNode.def.id,
            x: rNode.x,
            y: rNode.y,
            pinX: rNode.pinX,
            pinY: rNode.pinY,
            pinSide: rNode.pinSide,
          };
        }
      }
    }
    return null;
  }

  private attemptWire(a: TerminalRef, b: TerminalRef): void {
    const nodeA = this.renderedNodes.get(a.nodeId);
    const nodeB = this.renderedNodes.get(b.nodeId);
    if (!nodeA || !nodeB) return;

    // Check if either endpoint is an ungrounded vague node
    for (const rn of [nodeA, nodeB]) {
      if (rn.def.kind === 'vague' && !this.groundedVagueNodes.has(rn.def.id)) {
        this.triggerError(
          rn,
          'Ungrounded demonstrative! Attach a Summary Noun chip from the tray before wiring.'
        );
        return;
      }
    }

    // Match against contract connections (bidirectional!)
    const matchingConn = this.contract.connections.find(
      (c) =>
        (c.fromNodeId === a.nodeId && c.toNodeId === b.nodeId) ||
        (c.fromNodeId === b.nodeId && c.toNodeId === a.nodeId)
    );

    if (!matchingConn) {
      // Check if one side has a helpful hint
      const related = this.contract.connections.find(
        (c) =>
          !this.lockedConnections.has(c.id) &&
          (c.toNodeId === a.nodeId || c.toNodeId === b.nodeId)
      );
      this.triggerError(
        nodeB,
        related
          ? related.ruleHint
          : 'Mismatched circuit! Wire each pronoun or agreement switch to its exact subject/antecedent.'
      );
      return;
    }

    if (this.lockedConnections.has(matchingConn.id)) {
      this.callbacks?.onFeedback('That circuit trace is already locked!', 'info');
      return;
    }

    // Check required option if connecting to a choice node
    if (matchingConn.requiredOptionId) {
      const chosenOptionId =
        a.nodeId === matchingConn.toNodeId ? a.optionId : b.optionId;
      if (chosenOptionId !== matchingConn.requiredOptionId) {
        this.triggerError(nodeB, matchingConn.ruleHint);
        return;
      }
    }

    // SUCCESS — Lock the circuit trace!
    this.lockedConnections.add(matchingConn.id);
    labAudio.playSfx('lock', { rate: 0.98 + this.lockedConnections.size * 0.04 });

    // Subtle crisp screen flash
    const flashRgb = Phaser.Display.Color.IntegerToRGB(this.theme.traceLocked);
    this.cameras.main.flash(160, flashRgb.r, flashRgb.g, flashRgb.b, false, undefined, undefined);

    // Particle burst at both terminals
    this.spawnSparks(a.pinX, a.pinY, this.theme.traceLocked, 12);
    this.spawnSparks(b.pinX, b.pinY, this.theme.traceLocked, 12);

    // Pop animation on locked target node
    const targetNode = this.renderedNodes.get(matchingConn.toNodeId);
    if (targetNode) {
      this.tweens.add({
        targets: targetNode.container,
        scaleX: 1.07,
        scaleY: 1.07,
        duration: 95,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    }

    this.callbacks?.onScoreDelta(150);
    this.callbacks?.onFeedback(matchingConn.lockNote, 'success');
    this.redrawAllNodes();
    this.emitClarity();
    this.checkApproval();
  }

  private triggerError(rNode: RenderedNode, message: string): void {
    this.mistakesInContract += 1;
    labAudio.playSfx('error');
    this.callbacks?.onMistake();
    this.callbacks?.onFeedback(message, 'error');
    this.spawnSparks(rNode.x, rNode.y, this.theme.traceError, 10);

    // Quick horizontal shake on node
    const origX = rNode.x;
    this.tweens.add({
      targets: rNode.container,
      x: origX - 7,
      duration: 45,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        rNode.container.x = origX;
      },
    });
  }

  private emitClarity(): void {
    const total = this.contract.connections.length;
    const locked = this.lockedConnections.size;
    const pct = total > 0 ? Math.round((locked / total) * 100) : 100;
    this.callbacks?.onClarityChange(pct, locked, total);
  }

  private checkApproval(): void {
    if (this.approved) return;
    if (this.lockedConnections.size >= this.contract.connections.length) {
      this.approved = true;
      labAudio.playSfx('stamp');
      this.cameras.main.shake(150, 0.004);
      this.placeSealSprite(true);
      this.callbacks?.onContractApproved(this.contract, this.mistakesInContract);
    }
  }

  private placeSealSprite(animate: boolean): void {
    if (this.sealSprite) {
      this.sealSprite.destroy();
    }
    const vw = this.scale.width;
    const vh = this.scale.height;
    const isCompact = vw < 860 || vh < 480;
    const targetScale = isCompact ? 0.18 : 0.25;
    const sx = vw - (isCompact ? 68 : 110);
    const sy = isCompact ? vh * 0.42 : vh * 0.32;

    this.sealSprite = this.add
      .image(sx, sy, 'seal_approved')
      .setDepth(14)
      .setAngle(-12);

    if (animate) {
      this.sealSprite.setScale(targetScale * 2.1).setAlpha(0);
      this.tweens.add({
        targets: this.sealSprite,
        scale: targetScale,
        alpha: 0.96,
        duration: 240,
        ease: 'Back.easeOut',
      });
      this.spawnSparks(sx, sy, this.theme.traceLocked, 24);
    } else {
      this.sealSprite.setScale(targetScale).setAlpha(0.96);
    }
  }

  private spawnSparks(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.2, 0.2);
      const speed = Phaser.Math.FloatBetween(36, 115);
      const dot = this.add.circle(x, y, Phaser.Math.FloatBetween(2, 4), color, 1).setDepth(15);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed,
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(240, 420),
        ease: 'Cubic.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private getConnectionEndpoints(conn: ContractConnectionDef): {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  } | null {
    const fromNode = this.renderedNodes.get(conn.fromNodeId);
    const toNode = this.renderedNodes.get(conn.toNodeId);
    if (!fromNode || !toNode) return null;

    let x1 = toNode.pinX;
    let y1 = toNode.pinY;
    if (toNode.def.kind === 'choice' && toNode.options && conn.requiredOptionId) {
      const opt = toNode.options.find((o) => o.id === conn.requiredOptionId);
      if (opt) {
        x1 = opt.pinX;
        y1 = opt.pinY;
      }
    }
    return {
      x0: fromNode.pinX,
      y0: fromNode.pinY,
      x1,
      y1,
    };
  }

  private buildOrthogonalPath(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    laneOffset: number
  ): Phaser.Math.Vector2[] {
    const midY =
      Math.abs(y1 - y0) < 24
        ? y0 + (y0 < this.scale.height * 0.5 ? 26 + laneOffset : -26 - laneOffset)
        : (y0 + y1) / 2 + laneOffset;

    return [
      new Phaser.Math.Vector2(x0, y0),
      new Phaser.Math.Vector2(x0, midY),
      new Phaser.Math.Vector2(x1, midY),
      new Phaser.Math.Vector2(x1, y1),
    ];
  }

  private drawLockedTraces(): void {
    this.lockedTraceGfx.clear();
    this.packetGfx.clear();

    let laneIdx = 0;
    for (const conn of this.contract.connections) {
      if (!this.lockedConnections.has(conn.id)) continue;
      const pts = this.getConnectionEndpoints(conn);
      if (!pts) continue;

      const offset = ((laneIdx % 3) - 1) * 9;
      laneIdx++;
      const path = this.buildOrthogonalPath(pts.x0, pts.y0, pts.x1, pts.y1, offset);

      // Outer glow pass
      this.lockedTraceGfx.lineStyle(8, this.theme.traceLocked, 0.22);
      this.strokePolyline(this.lockedTraceGfx, path);

      // Inner bright core
      this.lockedTraceGfx.lineStyle(3, this.theme.traceLocked, 0.96);
      this.strokePolyline(this.lockedTraceGfx, path);

      // Solder vias at elbows
      this.lockedTraceGfx.fillStyle(this.theme.traceLocked, 1);
      for (const p of path) {
        this.lockedTraceGfx.fillCircle(p.x, p.y, 3.5);
      }

      // Animated energy packet flowing along the circuit trace
      const t = (this.simTime * 0.65 + laneIdx * 0.27) % 1;
      const pos = this.samplePolyline(path, t);
      this.packetGfx.fillStyle(0xffffff, 0.95);
      this.packetGfx.fillCircle(pos.x, pos.y, 4);
      this.packetGfx.fillStyle(this.theme.traceLocked, 0.45);
      this.packetGfx.fillCircle(pos.x, pos.y, 8);
    }
  }

  private drawActiveWire(): void {
    this.dragWireGfx.clear();
    if (!this.selectedTerminal) return;

    const sx = this.selectedTerminal.pinX;
    const sy = this.selectedTerminal.pinY;
    const tx = this.pointerWorld.x || sx;
    const ty = this.pointerWorld.y || sy;

    const path = this.buildOrthogonalPath(sx, sy, tx, ty, 0);

    // Outer glow
    this.dragWireGfx.lineStyle(7, this.theme.traceActive, 0.24);
    this.strokePolyline(this.dragWireGfx, path);

    // Core line
    this.dragWireGfx.lineStyle(2.5, this.theme.traceActive, 0.95);
    this.strokePolyline(this.dragWireGfx, path);

    // Pulsing cursor terminal
    const pulse = 5 + Math.sin(this.simTime * 10) * 1.5;
    this.dragWireGfx.fillStyle(this.theme.traceActive, 0.95);
    this.dragWireGfx.fillCircle(tx, ty, pulse);
  }

  private strokePolyline(gfx: Phaser.GameObjects.Graphics, pts: Phaser.Math.Vector2[]): void {
    if (pts.length < 2) return;
    gfx.beginPath();
    gfx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      gfx.lineTo(pts[i].x, pts[i].y);
    }
    gfx.strokePath();
  }

  private samplePolyline(pts: Phaser.Math.Vector2[], t: number): { x: number; y: number } {
    const segLens: number[] = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = Phaser.Math.Distance.Between(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
      segLens.push(d);
      total += d;
    }
    if (total <= 0.001) return { x: pts[0].x, y: pts[0].y };

    let target = t * total;
    for (let i = 0; i < segLens.length; i++) {
      if (target <= segLens[i] || i === segLens.length - 1) {
        const localT = segLens[i] > 0 ? target / segLens[i] : 0;
        return {
          x: Phaser.Math.Linear(pts[i].x, pts[i + 1].x, localT),
          y: Phaser.Math.Linear(pts[i].y, pts[i + 1].y, localT),
        };
      }
      target -= segLens[i];
    }
    return { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y };
  }
}
