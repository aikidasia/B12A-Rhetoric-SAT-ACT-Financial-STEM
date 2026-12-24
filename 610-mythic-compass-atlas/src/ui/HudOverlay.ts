import type { AtlasRenderer } from '../canvas/AtlasRenderer';
import { ARCHETYPES, THRESHOLDS } from '../data/stories';
import type { GameController } from '../game/GameController';
import type { ArchetypeId, GameSnapshot, StoryNode } from '../types';

export class HudOverlay {
  private readonly root: HTMLElement;
  private readonly controller: GameController;
  private readonly renderer: AtlasRenderer;
  private lastSnap: GameSnapshot | null = null;

  // Pointer drag state for story cards
  private draggingNode: StoryNode | null = null;
  private dragGhostEl: HTMLDivElement | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  // Pointer drag state for spinning the wheel on the canvas
  private wheelPointerId: number | null = null;
  private wheelDownX = 0;
  private wheelDownY = 0;
  private wheelLastAngle = 0;
  private wheelDragged = false;

  constructor(root: HTMLElement, canvas: HTMLCanvasElement, controller: GameController, renderer: AtlasRenderer) {
    this.root = root;
    this.controller = controller;
    this.renderer = renderer;
    this.bindCanvasPointers(canvas);
    this.bindGlobalDragPointers();
  }

  private bindCanvasPointers(canvas: HTMLCanvasElement): void {
    canvas.addEventListener('pointerdown', (ev) => {
      const snap = this.lastSnap;
      if (!snap || snap.screen !== 'playing') return;
      if (!this.renderer.isNearWheelRing(ev.clientX, ev.clientY, snap.screen)) return;

      this.wheelPointerId = ev.pointerId;
      this.wheelDownX = ev.clientX;
      this.wheelDownY = ev.clientY;
      this.wheelDragged = false;
      const geom = this.renderer.getWheelGeometry(snap.screen);
      this.wheelLastAngle = Math.atan2(ev.clientY - geom.cy, ev.clientX - geom.cx);
      canvas.setPointerCapture(ev.pointerId);
    });

    canvas.addEventListener('pointermove', (ev) => {
      const snap = this.lastSnap;
      if (!snap || snap.screen !== 'playing') return;

      if (this.wheelPointerId === ev.pointerId) {
        const distMoved = Math.hypot(ev.clientX - this.wheelDownX, ev.clientY - this.wheelDownY);
        if (distMoved > 10 && !this.wheelDragged) {
          this.wheelDragged = true;
          this.controller.beginWheelDrag();
        }
        if (this.wheelDragged) {
          const geom = this.renderer.getWheelGeometry(snap.screen);
          const curAngle = Math.atan2(ev.clientY - geom.cy, ev.clientX - geom.cx);
          let delta = curAngle - this.wheelLastAngle;
          if (delta > Math.PI) delta -= Math.PI * 2;
          if (delta < -Math.PI) delta += Math.PI * 2;
          this.wheelLastAngle = curAngle;
          this.controller.dragWheelBy(delta);
        }
        return;
      }

      const hit = this.renderer.hitTestSector(ev.clientX, ev.clientY, snap.wheelAngle, snap.screen);
      this.renderer.setHoveredThreshold(hit);
      canvas.style.cursor = hit ? 'pointer' : 'default';
    });

    const endWheelPointer = (ev: PointerEvent): void => {
      if (this.wheelPointerId !== ev.pointerId) return;
      this.wheelPointerId = null;
      const snap = this.lastSnap;
      if (this.wheelDragged) {
        this.controller.endWheelDrag();
      } else if (snap && snap.screen === 'playing') {
        const hit = this.renderer.hitTestSector(ev.clientX, ev.clientY, snap.wheelAngle, snap.screen);
        if (hit) {
          this.controller.attemptPlace(hit);
        }
      }
      this.wheelDragged = false;
    };

    canvas.addEventListener('pointerup', endWheelPointer);
    canvas.addEventListener('pointercancel', endWheelPointer);
    canvas.addEventListener('pointerleave', () => {
      this.renderer.setHoveredThreshold(null);
    });
  }

  private bindGlobalDragPointers(): void {
    window.addEventListener('pointermove', (ev) => {
      if (!this.draggingNode || !this.lastSnap) return;
      const dist = Math.hypot(ev.clientX - this.dragStartX, ev.clientY - this.dragStartY);
      if (!this.dragMoved && dist > 8) {
        this.dragMoved = true;
        this.createDragGhost(this.draggingNode);
      }
      if (this.dragMoved && this.dragGhostEl) {
        this.dragGhostEl.style.left = `${ev.clientX}px`;
        this.dragGhostEl.style.top = `${ev.clientY}px`;
        const hit = this.renderer.hitTestSector(
          ev.clientX,
          ev.clientY,
          this.lastSnap.wheelAngle,
          this.lastSnap.screen,
        );
        this.renderer.setDragHoverThreshold(hit);
      }
    });

    const finishDrag = (ev: PointerEvent): void => {
      if (!this.draggingNode) return;
      const node = this.draggingNode;
      const wasDrag = this.dragMoved;
      this.draggingNode = null;
      this.dragMoved = false;
      this.removeDragGhost();
      this.renderer.setDragHoverThreshold(null);

      if (wasDrag && this.lastSnap && this.lastSnap.screen === 'playing') {
        const hit = this.renderer.hitTestSector(
          ev.clientX,
          ev.clientY,
          this.lastSnap.wheelAngle,
          this.lastSnap.screen,
        );
        if (hit) {
          this.controller.selectNode(node.id);
          this.controller.attemptPlace(hit, node.id);
        }
      }
    };

    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
  }

  private createDragGhost(node: StoryNode): void {
    this.removeDragGhost();
    const el = document.createElement('div');
    el.className = 'drag-ghost';
    el.innerHTML = `<div class="card-title">${this.escapeHtml(node.title)}</div><div class="card-cue">${this.escapeHtml(node.characterCue)}</div>`;
    document.body.appendChild(el);
    this.dragGhostEl = el;
  }

  private removeDragGhost(): void {
    if (this.dragGhostEl) {
      this.dragGhostEl.remove();
      this.dragGhostEl = null;
    }
  }

  public render(snap: GameSnapshot): void {
    this.lastSnap = snap;
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    if (snap.screen === 'title') {
      this.root.innerHTML = this.renderTitle(snap, isCoarse);
      this.wireTitleActions();
      return;
    }

    const alignedInfo = THRESHOLDS.find((t) => t.id === snap.alignedThreshold) ?? THRESHOLDS[0];
    const alignedOccupied = snap.placedNodes.some((p) => p.threshold === snap.alignedThreshold);
    const canPlotAligned =
      snap.screen === 'playing' &&
      Boolean(snap.selectedNodeId) &&
      Boolean(snap.selectedArchetype) &&
      !alignedOccupied;

    const timerClass = snap.timeRemaining <= 15 ? 'hud-stat-value timer-low' : 'hud-stat-value';
    const streakClass = snap.streak >= 2 ? 'hud-stat-value streak-hot' : 'hud-stat-value';

    this.root.innerHTML = `
      <header class="hud-bar">
        <div class="hud-group">
          <div class="hud-plate">
            <div class="hud-case-badge">
              <span class="hud-era">Case ${snap.caseIndex + 1}/${snap.totalCases} · ${this.escapeHtml(snap.currentCase.era)}</span>
              <span class="hud-work">${this.escapeHtml(snap.currentCase.workTitle)}</span>
            </div>
          </div>
        </div>
        <div class="hud-group">
          <div class="hud-plate">
            <div class="hud-stat">
              <span class="hud-stat-label">Score</span>
              <span class="hud-stat-value">${snap.score}</span>
            </div>
            <div class="hud-stat">
              <span class="hud-stat-label">Streak</span>
              <span class="${streakClass}">${snap.streak}×</span>
            </div>
            <div class="hud-stat">
              <span class="hud-stat-label">Time</span>
              <span class="${timerClass}">${snap.timeRemaining}s</span>
            </div>
          </div>
          <button class="icon-btn" id="btn-mute" type="button" aria-label="Toggle audio">
            ${snap.muted ? '🔇' : '🔊'}
          </button>
        </div>
      </header>

      ${snap.lastTimePopup ? `<div class="time-popup" data-popup-id="${snap.lastTimePopup.id}">${this.escapeHtml(snap.lastTimePopup.text)}</div>` : ''}

      <main class="play-layout">
        <section class="wheel-stage">
          <div class="wheel-controls">
            <button class="wheel-spin-btn" id="btn-spin-left" type="button" aria-label="Spin wheel counter-clockwise">⟲</button>
            <span class="wheel-aligned-label">Aligned: <strong>${this.escapeHtml(alignedInfo.label)}</strong></span>
            <button class="wheel-spin-btn" id="btn-spin-right" type="button" aria-label="Spin wheel clockwise">⟳</button>
            <button class="plot-aligned-btn" id="btn-plot-aligned" type="button" ${canPlotAligned ? '' : 'disabled'}>
              Plot Here
            </button>
          </div>
        </section>

        <aside class="scholar-desk" aria-label="Scholar's Desk">
          <div class="desk-section-header">
            <span class="desk-heading">Story Nodes (${snap.unplacedNodes.length} left)</span>
            <span class="desk-hint">${isCoarse ? 'Tap medallion, then tap wheel' : 'Pick medallion, then click or drag to wheel'}</span>
          </div>

          <div class="cards-deck" id="cards-deck">
            ${snap.unplacedNodes
              .map((node) => {
                const selected = node.id === snap.selectedNodeId;
                const classes = ['story-card'];
                if (selected) classes.push('selected');
                if (snap.scrambling) classes.push('scrambling');
                return `
                  <div class="${classes.join(' ')}" data-node-id="${node.id}" data-scramble="${snap.scrambleSeed}">
                    <div class="card-top-row">
                      <span class="card-title">${this.escapeHtml(node.title)}</span>
                      ${node.isAdvanced ? '<span class="card-badge-bonus">+8s Bonus</span>' : ''}
                    </div>
                    <p class="card-excerpt">${this.escapeHtml(node.excerpt)}</p>
                    <div class="card-cue">${this.escapeHtml(node.characterCue)}</div>
                  </div>
                `;
              })
              .join('')}
          </div>

          <div class="medallions-section">
            <div class="desk-section-header">
              <span class="desk-heading">Archetype Medallion</span>
              <span class="desk-hint">${snap.selectedArchetype ? ARCHETYPES.find((a) => a.id === snap.selectedArchetype)?.label : 'Select one'}</span>
            </div>
            <div class="medallion-grid">
              ${ARCHETYPES.map((arch) => {
                const active = snap.selectedArchetype === arch.id;
                return `
                  <button
                    type="button"
                    class="medallion-btn ${active ? 'selected' : ''}"
                    data-archetype="${arch.id}"
                    title="${this.escapeHtml(arch.label)}: ${this.escapeHtml(arch.description)}"
                  >
                    <img src="${arch.spritePath}" alt="${this.escapeHtml(arch.label)}" />
                    <span class="medallion-name">${this.escapeHtml(arch.shortLabel)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="subversion-row">
              <button
                type="button"
                id="btn-subversion"
                class="subversion-toggle ${snap.subversionTagged ? 'active' : ''}"
              >
                <img src="assets/sprites/subversion_seal.png" alt="Subverted Trope Seal" />
                <span class="subversion-text">
                  <span class="subversion-title">Subverted Trope Seal</span>
                  <span class="subversion-sub">Tag when the author flips a classic mythic pattern (+150 pts)</span>
                </span>
                <span class="subversion-pill">${snap.subversionTagged ? 'SEALED' : 'CLASSIC'}</span>
              </button>
            </div>
          </div>
        </aside>
      </main>

      ${
        snap.toast
          ? `
        <div class="scholar-toast ${snap.toast.kind}" role="status">
          <div class="toast-title">${this.escapeHtml(snap.toast.title)}</div>
          <div class="toast-body">${this.escapeHtml(snap.toast.body)}</div>
        </div>
      `
          : ''
      }

      ${snap.screen === 'case_complete' ? this.renderCaseCompleteModal(snap) : ''}
      ${snap.screen === 'gameover' ? this.renderSummaryModal(snap) : ''}
    `;

    this.wirePlayActions(snap);
  }

  private renderTitle(snap: GameSnapshot, isCoarse: boolean): string {
    return `
      <div class="modal-backdrop">
        <div class="atlas-modal">
          <span class="modal-kicker">Comparative Mythology · Interactive Astrolabe</span>
          <h1 class="modal-title">Mythic Compass Atlas</h1>
          <p class="modal-subtitle">
            Chart protagonists from ancient epics to modern sci-fi across the 5 narrative thresholds, classify bronze archetype medallions, and stamp subverted tropes.
          </p>
          <div class="modal-rules-grid">
            <div class="rule-chip">
              <strong>1. Classify Archetype</strong>
              <span>Select a bronze medallion for the active story node.</span>
            </div>
            <div class="rule-chip">
              <strong>2. Spot Subversions</strong>
              <span>Seal the crimson badge when an author flips a classic trope.</span>
            </div>
            <div class="rule-chip">
              <strong>3. Plot the Wheel</strong>
              <span>${isCoarse ? 'Tap or drag onto the matching threshold sector.' : 'Click or drag onto a sector—wrong moves trigger a Trickster Scramble!'}</span>
            </div>
          </div>
          <button class="primary-cta" id="btn-begin" type="button">Begin Expedition</button>
          ${snap.highScore > 0 ? `<div class="modal-highscore">Scholar's Record: ${snap.highScore} pts</div>` : ''}
        </div>
      </div>
    `;
  }

  private renderCaseCompleteModal(snap: GameSnapshot): string {
    return `
      <div class="modal-backdrop">
        <div class="atlas-modal">
          <span class="modal-kicker">Constellation Charted · +${snap.currentCase.timeBonusOnClear}s Bonus</span>
          <h2 class="modal-title">${this.escapeHtml(snap.currentCase.workTitle)} Complete</h2>
          <p class="modal-subtitle">
            Your clockwork owl applauds! All 5 thresholds for <strong>${this.escapeHtml(snap.currentCase.protagonist)}</strong> are aligned in the celestial atlas.
          </p>
          <div class="summary-stats">
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.score}</div>
              <div class="summary-stat-lbl">Score</div>
            </div>
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.streak}×</div>
              <div class="summary-stat-lbl">Streak</div>
            </div>
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.subversionsFound}</div>
              <div class="summary-stat-lbl">Subversions</div>
            </div>
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.timeRemaining}s</div>
              <div class="summary-stat-lbl">Time Left</div>
            </div>
          </div>
          <button class="primary-cta" id="btn-next-case" type="button">Chart Next Era</button>
        </div>
      </div>
    `;
  }

  private renderSummaryModal(snap: GameSnapshot): string {
    const totalAttempts = snap.correctCount + snap.mistakeCount;
    const accuracy = totalAttempts > 0 ? Math.round((snap.correctCount / totalAttempts) * 100) : 100;
    const isVictory = snap.endReason === 'victory';

    return `
      <div class="modal-backdrop">
        <div class="atlas-modal">
          <span class="modal-kicker">${isVictory ? 'All Eras Charted · Master Scholar' : 'Expedition Complete · Hourglass Spent'}</span>
          <h2 class="modal-title">${isVictory ? 'Atlas Completed!' : 'Time Expired'}</h2>
          <p class="modal-subtitle">
            ${
              isVictory
                ? 'From Bronze Age epics to orbital archives, you mapped every recurring mythic threshold and literary subversion.'
                : 'The celestial clockwork paused, yet your comparative-literature notes remain etched in the atlas.'
            }
          </p>
          <div class="summary-stats">
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.score}</div>
              <div class="summary-stat-lbl">Score</div>
            </div>
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.casesCleared}/${snap.totalCases}</div>
              <div class="summary-stat-lbl">Eras</div>
            </div>
            <div class="summary-stat">
              <div class="summary-stat-val">${snap.subversionsFound}</div>
              <div class="summary-stat-lbl">Subversions</div>
            </div>
            <div class="summary-stat">
              <div class="summary-stat-val">${accuracy}%</div>
              <div class="summary-stat-lbl">Accuracy</div>
            </div>
          </div>
          <div class="modal-highscore">Best Record: ${snap.highScore} pts · Best Streak: ${snap.bestStreak}×</div>
          <button class="primary-cta" id="btn-play-again" type="button">Play Again</button>
        </div>
      </div>
    `;
  }

  private wireTitleActions(): void {
    const btnBegin = this.root.querySelector<HTMLButtonElement>('#btn-begin');
    btnBegin?.addEventListener('click', () => this.controller.startGame());
  }

  private wirePlayActions(snap: GameSnapshot): void {
    this.root.querySelector('#btn-mute')?.addEventListener('click', () => {
      this.controller.toggleMute();
    });

    this.root.querySelector('#btn-spin-left')?.addEventListener('click', () => {
      this.controller.rotateWheel(-1);
    });

    this.root.querySelector('#btn-spin-right')?.addEventListener('click', () => {
      this.controller.rotateWheel(1);
    });

    this.root.querySelector('#btn-plot-aligned')?.addEventListener('click', () => {
      this.controller.attemptPlace(snap.alignedThreshold);
    });

    this.root.querySelector('#btn-subversion')?.addEventListener('click', () => {
      this.controller.toggleSubversion();
    });

    this.root.querySelector('#btn-next-case')?.addEventListener('click', () => {
      this.controller.nextCase();
    });

    this.root.querySelector('#btn-play-again')?.addEventListener('click', () => {
      this.controller.startGame();
    });

    // Medallion buttons
    this.root.querySelectorAll<HTMLButtonElement>('.medallion-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const arch = btn.dataset.archetype as ArchetypeId | undefined;
        if (arch) this.controller.selectArchetype(arch);
      });
    });

    // Story cards: click to select OR drag directly onto wheel sector
    this.root.querySelectorAll<HTMLDivElement>('.story-card').forEach((card) => {
      const nodeId = card.dataset.nodeId;
      if (!nodeId) return;

      card.addEventListener('pointerdown', (ev) => {
        if (ev.button !== 0) return;
        const node = snap.unplacedNodes.find((n) => n.id === nodeId);
        if (!node) return;
        this.controller.selectNode(nodeId);
        this.draggingNode = node;
        this.dragStartX = ev.clientX;
        this.dragStartY = ev.clientY;
        this.dragMoved = false;
      });
    });
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
