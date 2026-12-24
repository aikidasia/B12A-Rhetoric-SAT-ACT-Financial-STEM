import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { StationId, DossierGameState } from '../types';
import { STATION_META } from '../data/dossierData';

interface StationNode {
  id: StationId;
  container: Phaser.GameObjects.Container;
  glow: Phaser.GameObjects.Image;
  sprite: Phaser.GameObjects.Image;
  plaqueBg: Phaser.GameObjects.Graphics;
  titleText: Phaser.GameObjects.Text;
  statusText: Phaser.GameObjects.Text;
  sealBg: Phaser.GameObjects.Arc;
  sealText: Phaser.GameObjects.Text;
  baseScale: number;
  hovered: boolean;
}

interface DustMote {
  dot: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  phase: number;
}

export class NewsroomScene extends Phaser.Scene {
  private bus!: EventEmitter;
  private getState!: () => DossierGameState;

  private deskBg!: Phaser.GameObjects.Image;
  private lampGlow!: Phaser.GameObjects.Image;
  private stations: Partial<Record<StationId, StationNode>> = {};

  private centerContainer!: Phaser.GameObjects.Container;
  private centerGlow!: Phaser.GameObjects.Image;
  private centerRing!: Phaser.GameObjects.Graphics;
  private centerBinder!: Phaser.GameObjects.Image;
  private centerLabel!: Phaser.GameObjects.Text;
  private centerSubLabel!: Phaser.GameObjects.Text;

  private dustMotes: DustMote[] = [];
  private simTime = 0;
  private onResizeBound?: () => void;

  constructor() {
    super({ key: 'NewsroomScene' });
  }

  init(data: { bus: EventEmitter; getState: () => DossierGameState }): void {
    this.bus = data.bus;
    this.getState = data.getState;
    this.stations = {};
    this.dustMotes = [];
    this.simTime = 0;
  }

  preload(): void {
    this.load.image('newsroom_desk', 'assets/backgrounds/newsroom_desk.png');
    this.load.image('station_evidence', 'assets/sprites/station_evidence.png');
    this.load.image('station_stats', 'assets/sprites/station_stats.png');
    this.load.image('station_syntax', 'assets/sprites/station_syntax.png');
    this.load.image('station_forum', 'assets/sprites/station_forum.png');
    this.load.image('dossier_binder', 'assets/sprites/dossier_binder.png');
  }

  create(): void {
    // 0. Create reusable soft radial gradient texture for warm lamp & station illumination
    if (!this.textures.exists('soft_glow')) {
      const tex = this.textures.createCanvas('soft_glow', 256, 256);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.42)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);
        tex.refresh();
      }
    }

    // 1. Background desk (cover viewport smoothly)
    this.deskBg = this.add.image(0, 0, 'newsroom_desk').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Warm banker's lamp ambient pool at top-center
    this.lampGlow = this.add
      .image(0, 0, 'soft_glow')
      .setTint(0xf2c56b)
      .setAlpha(0.26)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(1);

    // 3. Create 4 interactive desk stations
    const defs: Array<{ id: StationId; tex: string }> = [
      { id: 'evidence', tex: 'station_evidence' },
      { id: 'stats', tex: 'station_stats' },
      { id: 'syntax', tex: 'station_syntax' },
      { id: 'forum', tex: 'station_forum' },
    ];

    defs.forEach((def) => {
      const meta = STATION_META[def.id];
      const container = this.add.container(0, 0).setDepth(5);

      const glow = this.add
        .image(0, -6, 'soft_glow')
        .setScale(0.88)
        .setTint(0xe5b85c)
        .setAlpha(0.32)
        .setBlendMode(Phaser.BlendModes.ADD);

      const sprite = this.add.image(0, -8, def.tex).setOrigin(0.5, 0.5);

      const plaqueBg = this.add.graphics();
      this.drawPlaque(plaqueBg, false, false);

      const titleText = this.add
        .text(0, 56, `${meta.roman}. ${meta.title}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#f6efe0',
          align: 'center',
        })
        .setOrigin(0.5, 0.5);

      const statusText = this.add
        .text(0, 74, 'OPEN STATION', {
          fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#e5b85c',
          letterSpacing: 1,
        })
        .setOrigin(0.5, 0.5);

      const sealBg = this.add.circle(46, -42, 16, 0x266a4a, 1).setStrokeStyle(2, 0xe5b85c);
      const sealText = this.add
        .text(46, -42, '✓', {
          fontFamily: 'sans-serif',
          fontSize: '17px',
          fontStyle: 'bold',
          color: '#f6efe0',
        })
        .setOrigin(0.5, 0.5);
      sealBg.setVisible(false);
      sealText.setVisible(false);

      container.add([glow, sprite, plaqueBg, titleText, statusText, sealBg, sealText]);

      const hitArea = new Phaser.Geom.Rectangle(-88, -76, 176, 166);
      container.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);
      if (container.input) {
        container.input.cursor = 'pointer';
      }

      const node: StationNode = {
        id: def.id,
        container,
        glow,
        sprite,
        plaqueBg,
        titleText,
        statusText,
        sealBg,
        sealText,
        baseScale: 1,
        hovered: false,
      };
      this.stations[def.id] = node;

      container.on('pointerover', () => {
        if (this.getState().screen !== 'playing' || this.getState().activeStation) return;
        node.hovered = true;
        this.drawPlaque(plaqueBg, this.getState().stations[def.id].completed, true);
        glow.setAlpha(0.58);
      });

      container.on('pointerout', () => {
        node.hovered = false;
        this.drawPlaque(plaqueBg, this.getState().stations[def.id].completed, false);
        glow.setAlpha(this.getState().stations[def.id].completed ? 0.44 : 0.3);
      });

      container.on('pointerdown', () => {
        if (this.getState().screen !== 'playing' || this.getState().activeStation) return;
        this.bus.emit('station:open', def.id);
      });
    });

    // 4. Center Dossier Binder + Readiness Ring
    this.centerContainer = this.add.container(0, 0).setDepth(6);
    this.centerGlow = this.add
      .image(0, -6, 'soft_glow')
      .setScale(0.95)
      .setTint(0xe5b85c)
      .setAlpha(0.24)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.centerRing = this.add.graphics();
    this.centerBinder = this.add.image(0, -8, 'dossier_binder').setOrigin(0.5, 0.5);

    const centerPlate = this.add.graphics();
    centerPlate.fillStyle(0x181614, 0.92);
    centerPlate.fillRoundedRect(-88, 52, 176, 40, 7);
    centerPlate.lineStyle(1.5, 0xc8963e, 0.85);
    centerPlate.strokeRoundedRect(-88, 52, 176, 40, 7);

    this.centerLabel = this.add
      .text(0, 64, 'FLAGSHIP DOSSIER', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e5b85c',
      })
      .setOrigin(0.5, 0.5);

    this.centerSubLabel = this.add
      .text(0, 81, '0 / 4 VERIFIED', {
        fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#f6efe0',
      })
      .setOrigin(0.5, 0.5);

    this.centerContainer.add([
      this.centerGlow,
      this.centerRing,
      this.centerBinder,
      centerPlate,
      this.centerLabel,
      this.centerSubLabel,
    ]);

    const centerHit = new Phaser.Geom.Rectangle(-88, -76, 176, 172);
    this.centerContainer.setInteractive(centerHit, Phaser.Geom.Rectangle.Contains);
    if (this.centerContainer.input) {
      this.centerContainer.input.cursor = 'pointer';
    }
    this.centerContainer.on('pointerdown', () => {
      const st = this.getState();
      if (st.screen !== 'playing' || st.activeStation) return;
      if (st.player.readyToPublish) {
        this.bus.emit('brief:publish');
      } else {
        this.bus.emit('desk:nudge-publish');
      }
    });

    // 5. Subtle drifting warm dust motes
    for (let i = 0; i < 20; i++) {
      const dot = this.add
        .circle(
          Phaser.Math.Between(0, this.scale.width),
          Phaser.Math.Between(0, this.scale.height),
          Phaser.Math.FloatBetween(1.2, 2.6),
          0xf7dca1,
          Phaser.Math.FloatBetween(0.12, 0.35),
        )
        .setDepth(8);
      this.dustMotes.push({
        dot,
        vx: Phaser.Math.FloatBetween(-6, 6),
        vy: Phaser.Math.FloatBetween(-8, -2),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    // 6. Responsive layout + event listeners
    this.layoutScene();
    this.refreshStateVisuals();

    this.onResizeBound = () => this.layoutScene();
    this.scale.on('resize', this.onResizeBound);

    const onStateChanged = () => this.refreshStateVisuals();
    this.bus.on('state:changed', onStateChanged);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      this.bus.off('state:changed', onStateChanged);
    });

    this.bus.emit('scene:ready');
  }

  private drawPlaque(g: Phaser.GameObjects.Graphics, completed: boolean, hovered: boolean): void {
    g.clear();
    g.fillStyle(completed ? 0x162b20 : 0x181614, 0.92);
    g.fillRoundedRect(-86, 44, 172, 42, 7);
    const borderCol = completed ? 0x55c488 : hovered ? 0xf2ca74 : 0xc8963e;
    g.lineStyle(hovered ? 2 : 1.5, borderCol, hovered ? 1 : 0.78);
    g.strokeRoundedRect(-86, 44, 172, 42, 7);
  }

  private layoutScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const cx = w * 0.5;
    const cy = h * 0.5;

    // Cover background seamlessly
    if (this.deskBg) {
      const tex = this.deskBg.texture.getSourceImage();
      const tw = tex ? tex.width : 2048;
      const th = tex ? tex.height : 1024;
      const bgScale = Math.max(w / tw, h / th);
      this.deskBg.setPosition(cx, cy).setScale(bgScale);
    }

    if (this.lampGlow) {
      this.lampGlow.setPosition(cx, h * 0.14).setScale(Math.max(0.8, w / 900));
    }

    // Safe central workspace area between top HUD (64px) and bottom dock (76px)
    const topMargin = 72;
    const bottomMargin = 80;
    const usableH = Math.max(240, h - topMargin - bottomMargin);
    const midY = topMargin + usableH * 0.5;

    const isCompact = w < 720 || usableH < 360;
    const unitScale = Phaser.Math.Clamp(Math.min(w / 1080, usableH / 520), 0.58, 1.08);

    const dx = Math.min(w * 0.31, isCompact ? w * 0.33 : 330);
    const dy = Math.min(usableH * 0.27, isCompact ? usableH * 0.26 : 138);

    const positions: Record<StationId, { x: number; y: number }> = {
      evidence: { x: cx - dx, y: midY - dy },
      stats: { x: cx + dx, y: midY - dy },
      syntax: { x: cx - dx, y: midY + dy },
      forum: { x: cx + dx, y: midY + dy },
    };

    (Object.keys(positions) as StationId[]).forEach((id) => {
      const node = this.stations[id];
      if (!node) return;
      const pos = positions[id];
      node.baseScale = unitScale;
      node.container.setPosition(pos.x, pos.y).setScale(unitScale);

      // Fit sprite nicely inside ~118px box regardless of 512x512 vs 256x512
      const sw = node.sprite.width || 512;
      const sh = node.sprite.height || 512;
      const spScale = 128 / Math.max(sw, sh);
      node.sprite.setScale(spScale);
    });

    if (this.centerContainer) {
      const centerScale = unitScale * 0.96;
      this.centerContainer.setPosition(cx, midY).setScale(centerScale);
      const bw = this.centerBinder.width || 256;
      const bh = this.centerBinder.height || 512;
      this.centerBinder.setScale(132 / Math.max(bw, bh));
    }
  }

  public refreshStateVisuals(): void {
    const st = this.getState();
    let doneCount = 0;

    (Object.keys(this.stations) as StationId[]).forEach((id) => {
      const node = this.stations[id];
      if (!node) return;
      const prog = st.stations[id];
      if (prog.completed) doneCount++;

      this.drawPlaque(node.plaqueBg, prog.completed, node.hovered);
      node.statusText.setText(
        prog.completed
          ? 'VERIFIED ✓'
          : `${prog.solvedCount}/${prog.totalCount} AUDITED`,
      );
      node.statusText.setColor(prog.completed ? '#82e3ac' : '#e5b85c');
      node.sealBg.setVisible(prog.completed);
      node.sealText.setVisible(prog.completed);
      node.glow.setTint(prog.completed ? 0x4fb37c : 0xe5b85c).setAlpha(prog.completed ? 0.44 : 0.3);
    });

    if (this.centerRing && this.centerSubLabel) {
      this.centerRing.clear();
      // Background track
      this.centerRing.lineStyle(5, 0x3b3124, 0.75);
      this.centerRing.strokeCircle(0, -8, 66);

      // Progress arc
      if (doneCount > 0) {
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + (Math.PI * 2 * doneCount) / 4;
        this.centerRing.lineStyle(5, doneCount === 4 ? 0xffd778 : 0xc8963e, 1);
        this.centerRing.beginPath();
        this.centerRing.arc(0, -8, 66, startAngle, endAngle, false);
        this.centerRing.strokePath();
      }

      if (doneCount === 4) {
        this.centerLabel.setText('READY TO PUBLISH');
        this.centerSubLabel.setText('CLICK TO PRINT BRIEF');
        this.centerSubLabel.setColor('#ffe29e');
        this.centerGlow.setAlpha(0.42);
      } else {
        this.centerLabel.setText('FLAGSHIP DOSSIER');
        this.centerSubLabel.setText(`${doneCount} / 4 VERIFIED`);
        this.centerSubLabel.setColor('#f6efe0');
        this.centerGlow.setAlpha(0.14);
      }
    }
  }

  public stepSim(dt: number): void {
    this.simTime += dt;
    const w = this.scale.width;
    const h = this.scale.height;

    // Gentle hover/breathing animation on stations
    (Object.keys(this.stations) as StationId[]).forEach((id, idx) => {
      const node = this.stations[id];
      if (!node) return;
      const targetScale = node.baseScale * (node.hovered ? 1.07 : 1.0);
      const cur = node.container.scaleX;
      node.container.setScale(Phaser.Math.Linear(cur, targetScale, Math.min(1, dt * 10)));
      node.sprite.y = -8 + Math.sin(this.simTime * 1.8 + idx * 1.3) * 2.2;
    });

    // Pulse central binder glow when ready
    if (this.centerGlow) {
      const ready = this.getState().player.readyToPublish;
      if (ready) {
        const pulse = 0.34 + Math.sin(this.simTime * 3.2) * 0.14;
        this.centerGlow.setAlpha(pulse);
      }
    }

    // Drift dust motes
    for (const m of this.dustMotes) {
      m.dot.x += m.vx * dt + Math.sin(this.simTime + m.phase) * 4 * dt;
      m.dot.y += m.vy * dt;
      if (m.dot.y < -10) {
        m.dot.y = h + 10;
        m.dot.x = Phaser.Math.Between(0, w);
      }
      if (m.dot.x < -10) m.dot.x = w + 10;
      if (m.dot.x > w + 10) m.dot.x = -10;
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSim(dt);
  }
}
