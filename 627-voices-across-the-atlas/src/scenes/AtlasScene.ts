import Phaser from 'phaser';
import { REGIONS, STORIES, getStoriesByRegion } from '../data/stories';
import { gameEvents } from '../events';
import type { RegionId, StoryPinData } from '../types';

interface PinVisual {
  story: StoryPinData;
  container: Phaser.GameObjects.Container;
  glowOuter: Phaser.GameObjects.Arc;
  glowInner: Phaser.GameObjects.Arc;
  sprite: Phaser.GameObjects.Image;
  labelBg: Phaser.GameObjects.Rectangle;
  labelText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  pulsePhase: number;
  hovered: boolean;
}

interface TapestryVisual {
  regionId: RegionId;
  sprite: Phaser.GameObjects.Image;
  unfurled: boolean;
  baseScale: number;
}

interface DustMote {
  dot: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
}

export class AtlasScene extends Phaser.Scene {
  private mapImage!: Phaser.GameObjects.Image;
  private lineGraphics!: Phaser.GameObjects.Graphics;
  private pins: Map<string, PinVisual> = new Map();
  private tapestries: Map<RegionId, TapestryVisual> = new Map();
  private dustMotes: DustMote[] = [];

  private curatedIds: Set<string> = new Set();
  private unfurledRegions: Set<RegionId> = new Set();

  private mapRect = { x: 0, y: 0, width: 1280, height: 640 };
  private elapsed = 0;
  private isInteractiveEnabled = false;
  private highlightedRegion: RegionId | null = null;
  private highlightTimer = 0;

  private boundOnResize?: () => void;
  private boundOnPinCurated?: (storyId: string, regionId: RegionId) => void;
  private boundOnRegionUnfurl?: (regionId: RegionId) => void;
  private boundOnRegionFocus?: (regionId: RegionId) => void;
  private boundOnReset?: () => void;

  constructor() {
    super('AtlasScene');
  }

  public setInitialProgress(curatedIds: string[], unfurledRegions: RegionId[]): void {
    this.curatedIds = new Set(curatedIds);
    this.unfurledRegions = new Set(unfurledRegions);
  }

  public setInteractiveEnabled(enabled: boolean): void {
    this.isInteractiveEnabled = enabled;
  }

  public preload(): void {
    this.load.image('world_atlas', 'assets/backgrounds/world_atlas.png');
    this.load.image('pin_unsettled', 'assets/sprites/pin_unsettled.png');
    this.load.image('pin_curated', 'assets/sprites/pin_curated.png');
    for (const region of REGIONS) {
      this.load.image(region.tapestryKey, `assets/sprites/${region.tapestryKey}.png`);
    }
  }

  public create(): void {
    this.pins.clear();
    this.tapestries.clear();
    this.dustMotes = [];
    this.elapsed = 0;

    this.cameras.main.setBackgroundColor('#1d140e');

    // Main illustrated world atlas map
    this.mapImage = this.add.image(0, 0, 'world_atlas').setOrigin(0.5, 0.5).setDepth(1);

    // Golden-ink connecting lines between curated stories in each region
    this.lineGraphics = this.add.graphics().setDepth(3);

    // Regional historical tapestries (hidden until unfurled)
    for (const region of REGIONS) {
      const sprite = this.add
        .image(0, 0, region.tapestryKey)
        .setOrigin(0.5, 0.5)
        .setDepth(4);
      const alreadyUnfurled = this.unfurledRegions.has(region.id);
      sprite.setVisible(alreadyUnfurled);
      sprite.setAlpha(alreadyUnfurled ? 0.92 : 0);
      this.tapestries.set(region.id, {
        regionId: region.id,
        sprite,
        unfurled: alreadyUnfurled,
        baseScale: region.tapestryScale,
      });
    }

    // Create 8 interactive story pins
    STORIES.forEach((story, index) => {
      const container = this.add.container(0, 0).setDepth(10 + index * 0.1);
      const isCurated = this.curatedIds.has(story.id);

      const glowOuter = this.add.circle(0, -14, 34, 0xf2cb6c, 0.24);
      const glowInner = this.add.circle(0, -14, 21, 0xffdf80, 0.42);
      if (isCurated) {
        glowOuter.setFillStyle(0x7bd3a1, 0.16);
        glowInner.setFillStyle(0xd8a642, 0.2);
      }

      const sprite = this.add
        .image(0, 0, isCurated ? 'pin_curated' : 'pin_unsettled')
        .setOrigin(0.5, isCurated ? 0.5 : 0.88);

      const labelText = this.add
        .text(0, 18, story.title, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#fdf3dc',
          align: 'center',
        })
        .setOrigin(0.5, 0.5);

      const padX = 10;
      const labelBg = this.add
        .rectangle(0, 18, labelText.width + padX * 2, 22, 0x24160d, 0.88)
        .setStrokeStyle(1, 0xd8a642, 0.75)
        .setOrigin(0.5, 0.5);

      // Generous 56x56 hit area for comfortable desktop & mobile tapping
      const hitZone = this.add
        .zone(0, -10, 64, 68)
        .setOrigin(0.5, 0.5)
        .setInteractive({ useHandCursor: true });

      container.add([glowOuter, glowInner, sprite, labelBg, labelText, hitZone]);

      const visual: PinVisual = {
        story,
        container,
        glowOuter,
        glowInner,
        sprite,
        labelBg,
        labelText,
        hitZone,
        pulsePhase: index * 0.85,
        hovered: false,
      };

      hitZone.on('pointerover', () => {
        if (!this.isInteractiveEnabled) return;
        visual.hovered = true;
        container.setDepth(30);
      });

      hitZone.on('pointerout', () => {
        visual.hovered = false;
        container.setDepth(10 + index * 0.1);
      });

      hitZone.on('pointerdown', () => {
        if (!this.isInteractiveEnabled) return;
        gameEvents.emit('audio:sfx', 'page_turn');
        gameEvents.emit('pin:select', story.id);
      });

      this.pins.set(story.id, visual);
    });

    // Ambient warm library dust motes
    for (let i = 0; i < 24; i++) {
      const dot = this.add
        .circle(
          Phaser.Math.Between(0, this.scale.width),
          Phaser.Math.Between(0, this.scale.height),
          Phaser.Math.FloatBetween(1.4, 3.0),
          0xf7dca0,
          0.25
        )
        .setDepth(20);
      this.dustMotes.push({
        dot,
        vx: Phaser.Math.FloatBetween(-6, 8),
        vy: Phaser.Math.FloatBetween(-10, -3),
        baseAlpha: Phaser.Math.FloatBetween(0.12, 0.34),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    // Bind events cleanly and unsubscribe on shutdown
    this.boundOnResize = () => this.layoutAtlas();
    this.scale.on('resize', this.boundOnResize);

    this.boundOnPinCurated = (storyId: string) => this.markPinCurated(storyId);
    this.boundOnRegionUnfurl = (regionId: RegionId) => this.unfurlTapestry(regionId);
    this.boundOnRegionFocus = (regionId: RegionId) => this.pulseRegion(regionId);
    this.boundOnReset = () => this.resetVisuals();

    gameEvents.on('pin:curated', this.boundOnPinCurated);
    gameEvents.on('region:unfurl', this.boundOnRegionUnfurl);
    gameEvents.on('region:focus', this.boundOnRegionFocus);
    gameEvents.on('atlas:reset', this.boundOnReset);

    this.events.once('shutdown', () => {
      if (this.boundOnResize) this.scale.off('resize', this.boundOnResize);
      if (this.boundOnPinCurated) gameEvents.off('pin:curated', this.boundOnPinCurated);
      if (this.boundOnRegionUnfurl) gameEvents.off('region:unfurl', this.boundOnRegionUnfurl);
      if (this.boundOnRegionFocus) gameEvents.off('region:focus', this.boundOnRegionFocus);
      if (this.boundOnReset) gameEvents.off('atlas:reset', this.boundOnReset);
    });

    this.layoutAtlas();
    gameEvents.emit('atlas:ready');
  }

  public layoutAtlas(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (w <= 0 || h <= 0 || !this.mapImage) return;

    // Fit 2:1 world_atlas cleanly inside viewport with subtle top breathing room for HUD
    const topMargin = h < 450 ? 44 : 56;
    const bottomMargin = h < 450 ? 28 : 38;
    const availW = Math.max(320, w - 16);
    const availH = Math.max(220, h - topMargin - bottomMargin);

    const imgW = 2048;
    const imgH = 1024;
    const scale = Math.min(availW / imgW, availH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;

    const centerX = w * 0.5;
    const centerY = topMargin + availH * 0.5;

    this.mapImage.setPosition(centerX, centerY).setDisplaySize(drawW, drawH);
    this.mapRect = {
      x: centerX - drawW * 0.5,
      y: centerY - drawH * 0.5,
      width: drawW,
      height: drawH,
    };

    const pinScaleBase = Phaser.Math.Clamp(drawW / 1200, 0.58, 1.08);

    // Position tapestries
    for (const region of REGIONS) {
      const tap = this.tapestries.get(region.id);
      if (!tap) continue;
      const tx = this.mapRect.x + region.tapestryX * this.mapRect.width;
      const ty = this.mapRect.y + region.tapestryY * this.mapRect.height;
      tap.sprite.setPosition(tx, ty);
      const s = tap.baseScale * pinScaleBase;
      if (tap.unfurled) {
        tap.sprite.setScale(s, s);
      } else {
        tap.sprite.setScale(0.05, s);
      }
    }

    // Position story pins
    for (const visual of this.pins.values()) {
      const px = this.mapRect.x + visual.story.mapX * this.mapRect.width;
      const py = this.mapRect.y + visual.story.mapY * this.mapRect.height;
      visual.container.setPosition(px, py);

      const isCurated = this.curatedIds.has(visual.story.id);
      const spriteScale = (isCurated ? 0.17 : 0.22) * pinScaleBase;
      visual.sprite.setScale(spriteScale);

      // Show concise labels cleanly on desktop, compact on narrow phone screens
      const compact = w < 680;
      visual.labelText.setFontSize(compact ? '11px' : '12.5px');
      visual.labelBg.setSize(visual.labelText.width + (compact ? 12 : 16), compact ? 18 : 21);
      visual.labelBg.setPosition(0, isCurated ? 24 * pinScaleBase : 15 * pinScaleBase);
      visual.labelText.setPosition(0, isCurated ? 24 * pinScaleBase : 15 * pinScaleBase);
    }

    this.redrawConnections();
  }

  private redrawConnections(): void {
    if (!this.lineGraphics) return;
    this.lineGraphics.clear();

    for (const region of REGIONS) {
      const regionStories = getStoriesByRegion(region.id);
      if (regionStories.length < 2) continue;

      const s0 = regionStories[0];
      const s1 = regionStories[1];
      const bothCurated = this.curatedIds.has(s0.id) && this.curatedIds.has(s1.id);
      const x0 = this.mapRect.x + s0.mapX * this.mapRect.width;
      const y0 = this.mapRect.y + s0.mapY * this.mapRect.height;
      const x1 = this.mapRect.x + s1.mapX * this.mapRect.width;
      const y1 = this.mapRect.y + s1.mapY * this.mapRect.height;

      const mx = (x0 + x1) * 0.5;
      const my = (y0 + y1) * 0.5 - 26;

      this.lineGraphics.lineStyle(
        bothCurated ? 2.5 : 1.5,
        bothCurated ? 0xf2cb6c : 0x7c5528,
        bothCurated ? 0.72 : 0.28
      );
      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(x0, y0),
        new Phaser.Math.Vector2(mx, my),
        new Phaser.Math.Vector2(x1, y1)
      );
      curve.draw(this.lineGraphics, 24);
    }
  }

  private markPinCurated(storyId: string): void {
    this.curatedIds.add(storyId);
    const visual = this.pins.get(storyId);
    if (!visual) return;

    visual.sprite.setTexture('pin_curated').setOrigin(0.5, 0.5);
    visual.glowOuter.setFillStyle(0x7bd3a1, 0.18).setPosition(0, 0);
    visual.glowInner.setFillStyle(0xf2cb6c, 0.22).setPosition(0, 0);
    this.layoutAtlas();

    // Celebratory golden sparkle burst on the curated pin
    this.spawnGoldenBurst(visual.container.x, visual.container.y, 14);
  }

  private unfurlTapestry(regionId: RegionId): void {
    this.unfurledRegions.add(regionId);
    const tap = this.tapestries.get(regionId);
    if (!tap) return;

    tap.unfurled = true;
    const pinScaleBase = Phaser.Math.Clamp(this.mapRect.width / 1200, 0.58, 1.08);
    const targetScale = tap.baseScale * pinScaleBase;

    tap.sprite.setVisible(true);
    tap.sprite.setAlpha(0);
    tap.sprite.setScale(0.05, targetScale * 0.92);

    this.tweens.add({
      targets: tap.sprite,
      scaleX: targetScale,
      scaleY: targetScale,
      alpha: 0.92,
      duration: 900,
      ease: 'Back.easeOut',
    });

    this.spawnGoldenBurst(tap.sprite.x, tap.sprite.y, 26);
    this.redrawConnections();
  }

  private pulseRegion(regionId: RegionId): void {
    this.highlightedRegion = regionId;
    this.highlightTimer = 2.4;
    const regionStories = getStoriesByRegion(regionId);
    for (const s of regionStories) {
      const v = this.pins.get(s.id);
      if (v) {
        this.spawnGoldenBurst(v.container.x, v.container.y - 10, 8);
      }
    }
  }

  private resetVisuals(): void {
    this.curatedIds.clear();
    this.unfurledRegions.clear();

    for (const visual of this.pins.values()) {
      visual.sprite.setTexture('pin_unsettled').setOrigin(0.5, 0.88);
      visual.glowOuter.setFillStyle(0xf2cb6c, 0.24).setPosition(0, -14);
      visual.glowInner.setFillStyle(0xffdf80, 0.42).setPosition(0, -14);
    }

    for (const tap of this.tapestries.values()) {
      tap.unfurled = false;
      tap.sprite.setVisible(false).setAlpha(0);
    }

    this.layoutAtlas();
  }

  private spawnGoldenBurst(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.2, 0.2);
      const dist = Phaser.Math.FloatBetween(26, 76);
      const p = this.add
        .circle(x, y, Phaser.Math.FloatBetween(2.2, 4.5), i % 2 === 0 ? 0xf7d87c : 0xfff4cf, 0.95)
        .setDepth(35);

      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(520, 920),
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  public stepSimulation(dtSeconds: number): void {
    this.elapsed += dtSeconds;
    if (this.highlightTimer > 0) {
      this.highlightTimer = Math.max(0, this.highlightTimer - dtSeconds);
      if (this.highlightTimer === 0) this.highlightedRegion = null;
    }

    const pinScaleBase = Phaser.Math.Clamp(this.mapRect.width / 1200, 0.58, 1.08);

    // Animate golden pulsing glow around unsettled pins & gentle hover lift
    for (const visual of this.pins.values()) {
      const isCurated = this.curatedIds.has(visual.story.id);
      const isRegionHighlighted = this.highlightedRegion === visual.story.regionId;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * (isRegionHighlighted ? 6.5 : 2.7) + visual.pulsePhase);

      if (!isCurated) {
        const outerScale = (0.94 + pulse * 0.52) * pinScaleBase * (visual.hovered ? 1.2 : 1);
        const innerScale = (0.92 + pulse * 0.30) * pinScaleBase * (visual.hovered ? 1.15 : 1);
        visual.glowOuter.setScale(outerScale).setAlpha(0.24 + pulse * 0.30);
        visual.glowInner.setScale(innerScale).setAlpha(0.36 + pulse * 0.34);
        visual.sprite.y = Math.sin(this.elapsed * 2.2 + visual.pulsePhase) * 2.4 - (visual.hovered ? 5 : 0);
      } else {
        visual.glowOuter.setScale((0.92 + pulse * 0.14) * pinScaleBase).setAlpha(0.12 + pulse * 0.1);
        visual.glowInner.setScale(0.95 * pinScaleBase).setAlpha(0.16);
        visual.sprite.y = visual.hovered ? -3 : 0;
      }

      const targetLabelAlpha = visual.hovered || !isCurated || isRegionHighlighted ? 0.96 : 0.72;
      visual.labelBg.setAlpha(targetLabelAlpha);
      visual.labelText.setAlpha(targetLabelAlpha);
    }

    // Drift warm dust motes across the atlas
    const w = this.scale.width;
    const h = this.scale.height;
    for (const mote of this.dustMotes) {
      mote.dot.x += mote.vx * dtSeconds;
      mote.dot.y += mote.vy * dtSeconds;
      if (mote.dot.y < -10) mote.dot.y = h + 10;
      if (mote.dot.x < -10) mote.dot.x = w + 10;
      if (mote.dot.x > w + 10) mote.dot.x = -10;
      const twinkle = 0.6 + 0.4 * Math.sin(this.elapsed * 1.4 + mote.phase);
      mote.dot.setAlpha(mote.baseAlpha * twinkle);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.stepSimulation(dt);
  }
}
