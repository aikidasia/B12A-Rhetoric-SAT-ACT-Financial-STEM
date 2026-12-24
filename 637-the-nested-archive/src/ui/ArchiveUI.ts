import { ARCHIVE_DRAWERS, ALL_DOCS_MAP, TOTAL_CONTRADICTIONS } from '../data/archiveData';
import type { ArchiveDoc, ContradictionDef, GameStateSnapshot } from '../types';
import type { SoundManager } from '../audio/SoundManager';
import type { ArchiveScene } from '../game/ArchiveScene';

export class ArchiveUI {
  private sound: SoundManager;
  private scene: ArchiveScene;

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private currentDrawer = 0;
  private unlockedDrawers = 1;
  private peeledLevels: Record<string, number> = {};
  private pinnedDates: Record<string, string[]> = {};
  private resolvedContradictions = new Set<string>();
  private conflictedDocIds = new Set<string>();

  private timelineOpen = false;
  private inspectedStackId: string | null = null;
  private inspectedLayerIndex = 0;
  private selectedTrayDocId: string | null = null;
  private pendingDrawerUnlock: number | null = null;
  private nudgeTimer: number | null = null;

  // DOM refs
  private titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private hudTop = document.getElementById('hud-top') as HTMLDivElement;
  private drawerTabsEl = document.getElementById('drawer-tabs') as HTMLDivElement;
  private hudContradictions = document.getElementById('hud-contradictions') as HTMLElement;
  private hudObjective = document.getElementById('hud-objective-text') as HTMLSpanElement;
  private btnTimeline = document.getElementById('btn-timeline') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private inspectModal = document.getElementById('inspect-modal') as HTMLElement;
  private inspectCode = document.getElementById('inspect-code') as HTMLDivElement;
  private inspectTitle = document.getElementById('inspect-title') as HTMLHeadingElement;
  private inspectLayers = document.getElementById('inspect-layers') as HTMLDivElement;
  private inspectMeta = document.getElementById('inspect-meta') as HTMLDivElement;
  private inspectNarrator = document.getElementById('inspect-narrator') as HTMLDivElement;
  private inspectExcerpt = document.getElementById('inspect-excerpt') as HTMLDivElement;
  private inspectBias = document.getElementById('inspect-bias') as HTMLDivElement;
  private btnCloseInspect = document.getElementById('btn-close-inspect') as HTMLButtonElement;
  private btnPeelLayer = document.getElementById('btn-peel-layer') as HTMLButtonElement;
  private btnPinTimeline = document.getElementById('btn-pin-timeline') as HTMLButtonElement;

  private timelineDock = document.getElementById('timeline-dock') as HTMLDivElement;
  private timelineDrawerLabel = document.getElementById('timeline-drawer-label') as HTMLSpanElement;
  private calendarGrid = document.getElementById('calendar-grid') as HTMLDivElement;
  private timelineTray = document.getElementById('timeline-tray') as HTMLDivElement;

  private crimsonVignette = document.getElementById('crimson-vignette') as HTMLDivElement;
  private verdictToast = document.getElementById('verdict-toast') as HTMLDivElement;
  private verdictTitle = document.getElementById('verdict-title') as HTMLHeadingElement;
  private verdictBody = document.getElementById('verdict-body') as HTMLParagraphElement;
  private verdictSilence = document.getElementById('verdict-silence') as HTMLDivElement;
  private btnVerdictContinue = document.getElementById('btn-verdict-continue') as HTMLButtonElement;

  private nudgeToast = document.getElementById('nudge-toast') as HTMLDivElement;
  private victoryOverlay = document.getElementById('victory-overlay') as HTMLDivElement;
  private victoryList = document.getElementById('victory-contradictions') as HTMLUListElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;

  constructor(sound: SoundManager, scene: ArchiveScene) {
    this.sound = sound;
    this.scene = scene;
    this.bindEvents();
    this.renderHud();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.startGame());
    this.btnReplay.addEventListener('click', () => this.resetAndStart());

    this.btnTimeline.addEventListener('click', () => {
      this.sound.playClick();
      this.setTimelineOpen(!this.timelineOpen);
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'Sound On';
    });

    this.btnCloseInspect.addEventListener('click', () => {
      this.sound.playClick();
      this.closeInspection();
    });

    this.btnPeelLayer.addEventListener('click', () => {
      if (this.inspectedStackId) {
        this.peelStack(this.inspectedStackId);
      }
    });

    this.btnPinTimeline.addEventListener('click', () => {
      const doc = this.getCurrentlyInspectedDoc();
      if (!doc) return;
      this.setTimelineOpen(true);
      this.pinDocToDate(doc.id, doc.calendarDate);
    });

    this.btnVerdictContinue.addEventListener('click', () => {
      this.sound.playClick();
      this.verdictToast.classList.remove('visible');
      this.verdictToast.classList.add('hidden');
      this.crimsonVignette.classList.remove('active');

      if (this.resolvedContradictions.size >= TOTAL_CONTRADICTIONS) {
        this.showVictory();
        return;
      }

      if (this.pendingDrawerUnlock !== null) {
        const nextDrawer = this.pendingDrawerUnlock;
        this.pendingDrawerUnlock = null;
        this.openDrawer(nextDrawer);
        this.showNudge(`Drawer ${ARCHIVE_DRAWERS[nextDrawer].roman} unlocked — deeper archival layers revealed!`);
      }
    });

    // Keyboard shortcuts (Escape closes sheet, T toggles timeline, Enter/Space starts from title)
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;
      if (e.key === 'Escape') {
        this.closeInspection();
      } else if (e.key.toLowerCase() === 't') {
        this.setTimelineOpen(!this.timelineOpen);
      }
    });
  }

  startGame(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.sound.unlockAndStart();
    this.sound.playDrawerOpen();
    this.titleOverlay.classList.add('hidden');
    this.hudTop.classList.add('visible');
    this.scene.setPlaying(true);
    this.btnMute.textContent = this.sound.isMuted() ? 'Muted' : 'Sound On';
    this.setTimelineOpen(true);
    this.renderHud();
    this.renderTimeline();
  }

  resetAndStart(): void {
    this.currentDrawer = 0;
    this.unlockedDrawers = 1;
    this.peeledLevels = {};
    this.pinnedDates = {};
    this.resolvedContradictions.clear();
    this.conflictedDocIds.clear();
    this.inspectedStackId = null;
    this.selectedTrayDocId = null;
    this.pendingDrawerUnlock = null;

    this.victoryOverlay.classList.add('hidden');
    this.verdictToast.classList.add('hidden');
    this.verdictToast.classList.remove('visible');
    this.crimsonVignette.classList.remove('active');
    this.closeInspection();

    this.screen = 'playing';
    this.scene.setPlaying(true);
    this.scene.setStateFromController(this.peeledLevels, this.conflictedDocIds);
    this.scene.loadDrawer(0, true);
    this.sound.playDrawerOpen();
    this.setTimelineOpen(true);
    this.renderHud();
    this.renderTimeline();
  }

  openDrawer(drawerIndex: number): void {
    if (drawerIndex < 0 || drawerIndex >= this.unlockedDrawers) return;
    if (this.currentDrawer !== drawerIndex) {
      this.currentDrawer = drawerIndex;
      this.selectedTrayDocId = null;
      this.closeInspection();
      this.sound.playDrawerOpen();
      this.scene.setStateFromController(this.peeledLevels, this.conflictedDocIds);
      this.scene.loadDrawer(drawerIndex, true);
    }
    this.renderHud();
    this.renderTimeline();
  }

  selectStack(stackId: string): void {
    if (this.screen !== 'playing') return;
    const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
    const stack = drawer?.stacks.find((s) => s.id === stackId);
    if (!stack) return;

    this.sound.playPen();
    this.inspectedStackId = stackId;
    this.inspectedLayerIndex = Math.min(this.peeledLevels[stackId] ?? 0, stack.docs.length - 1);
    this.scene.setSelectedStack(stackId);
    this.renderInspectModal();
    this.renderHud();
  }

  closeInspection(): void {
    this.inspectedStackId = null;
    this.inspectModal.classList.add('hidden');
    this.scene.setSelectedStack(null);
  }

  peelStack(stackId: string): boolean {
    const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
    const stack = drawer?.stacks.find((s) => s.id === stackId);
    if (!stack) return false;

    const currentLevel = this.peeledLevels[stackId] ?? 0;
    if (currentLevel >= stack.docs.length - 1) return false;

    const nextLevel = currentLevel + 1;
    this.peeledLevels[stackId] = nextLevel;
    this.sound.playPeel();
    this.scene.animatePeelStack(stackId, nextLevel);

    if (this.inspectedStackId === stackId) {
      this.inspectedLayerIndex = nextLevel;
      this.renderInspectModal();
    }
    this.renderTimeline();
    this.renderHud();
    this.showNudge(`Peeled outer sleeve: revealed ${stack.docs[nextLevel].title}`);
    return true;
  }

  /** Called when player drags a 2D desk tile down onto the Timeline dock */
  handleCanvasDropOnTimeline(stackId: string, clientX: number, clientY: number): boolean {
    if (!this.timelineOpen) return false;
    const dockRect = this.timelineDock.getBoundingClientRect();
    if (
      clientX < dockRect.left ||
      clientX > dockRect.right ||
      clientY < dockRect.top ||
      clientY > dockRect.bottom
    ) {
      return false;
    }

    const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
    const stack = drawer?.stacks.find((s) => s.id === stackId);
    if (!stack) return false;

    const level = Math.min(this.peeledLevels[stackId] ?? 0, stack.docs.length - 1);
    const activeDoc = stack.docs[level];

    // Check which date slot the pointer is over
    const slotEls = this.calendarGrid.querySelectorAll<HTMLElement>('.date-slot');
    for (const el of slotEls) {
      const r = el.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        const dateKey = el.dataset.date;
        if (dateKey) {
          return this.pinDocToDate(activeDoc.id, dateKey);
        }
      }
    }

    // Dropped generally on timeline dock -> snap to its stamped calendar date
    return this.pinDocToDate(activeDoc.id, activeDoc.calendarDate);
  }

  pinDocToDate(docId: string, dateKey: string): boolean {
    const doc = ALL_DOCS_MAP[docId];
    if (!doc || doc.drawerIndex !== this.currentDrawer) return false;

    // Validate date matches the document's stamped date
    if (doc.calendarDate !== dateKey) {
      this.sound.playClick();
      this.showNudge(`Check the date: "${doc.title}" is stamped ${doc.calendarDate}, not ${dateKey}.`);
      return false;
    }

    const slotKey = `${this.currentDrawer}:${dateKey}`;
    if (!this.pinnedDates[slotKey]) {
      this.pinnedDates[slotKey] = [];
    }
    if (this.pinnedDates[slotKey].includes(docId)) {
      this.showNudge(`"${doc.title}" is already pinned to ${dateKey}.`);
      return true;
    }

    this.pinnedDates[slotKey].push(docId);
    this.selectedTrayDocId = null;
    this.sound.playPlace();

    this.checkContradictions();
    this.renderTimeline();
    this.renderInspectModal();
    this.renderHud();
    return true;
  }

  private checkContradictions(): void {
    const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
    if (!drawer) return;

    const allPinnedInDrawer = new Set<string>();
    for (const dateKey of drawer.calendarDates) {
      const arr = this.pinnedDates[`${this.currentDrawer}:${dateKey}`] ?? [];
      for (const id of arr) allPinnedInDrawer.add(id);
    }

    for (const c of drawer.contradictions) {
      if (this.resolvedContradictions.has(c.id)) continue;
      const [a, b] = c.docIds;
      if (allPinnedInDrawer.has(a) && allPinnedInDrawer.has(b)) {
        this.exposeContradiction(c);
        break;
      }
    }
  }

  private exposeContradiction(c: ContradictionDef): void {
    this.resolvedContradictions.add(c.id);
    this.conflictedDocIds.add(c.docIds[0]);
    this.conflictedDocIds.add(c.docIds[1]);

    // Trigger dramatic dead silence + crimson ink bleed on both canvas and UI!
    this.sound.triggerDeadSilence(3400);
    this.scene.triggerCrimsonBleed(c.docIds);
    this.crimsonVignette.classList.add('active');

    // Check if all contradictions in this drawer are now resolved
    const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
    const drawerSolved = drawer.contradictions.every((item) =>
      this.resolvedContradictions.has(item.id)
    );
    if (drawerSolved && this.unlockedDrawers < ARCHIVE_DRAWERS.length) {
      this.unlockedDrawers = Math.max(this.unlockedDrawers, this.currentDrawer + 2);
      this.pendingDrawerUnlock = this.currentDrawer + 1;
    }

    this.verdictTitle.textContent = c.title;
    this.verdictBody.textContent = c.explanation;
    this.verdictSilence.textContent = `FRAME ANALYSIS: ${c.literaryConcept.toUpperCase()} · CLOCK HALTED`;
    this.btnVerdictContinue.textContent =
      this.resolvedContradictions.size >= TOTAL_CONTRADICTIONS
        ? 'Unseal Final Truth'
        : this.pendingDrawerUnlock !== null
          ? `Unlock Drawer ${ARCHIVE_DRAWERS[this.pendingDrawerUnlock].roman}`
          : 'Acknowledge & Continue';

    this.verdictToast.classList.remove('hidden');
    requestAnimationFrame(() => this.verdictToast.classList.add('visible'));
  }

  private showVictory(): void {
    this.screen = 'gameover';
    this.scene.setPlaying(false);
    this.closeInspection();
    this.setTimelineOpen(false);
    this.sound.playDrawerOpen();

    this.victoryList.innerHTML = '';
    for (const drawer of ARCHIVE_DRAWERS) {
      for (const c of drawer.contradictions) {
        const li = document.createElement('li');
        li.innerHTML = `<strong>Drawer ${drawer.roman} — ${c.title}:</strong> ${c.literaryConcept}`;
        this.victoryList.appendChild(li);
      }
    }
    this.victoryOverlay.classList.remove('hidden');
  }

  setTimelineOpen(open: boolean): void {
    this.timelineOpen = open;
    this.timelineDock.classList.toggle('collapsed', !open);
    this.btnTimeline.classList.toggle('active', open);
    this.btnTimeline.textContent = open ? 'Hide Timeline' : 'Timeline';
    this.scene.setTimelineOpen(open);
  }

  private getCurrentlyInspectedDoc(): ArchiveDoc | null {
    if (!this.inspectedStackId) return null;
    const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
    const stack = drawer?.stacks.find((s) => s.id === this.inspectedStackId);
    if (!stack) return null;
    return stack.docs[this.inspectedLayerIndex] ?? stack.docs[0];
  }

  private renderInspectModal(): void {
    if (!this.inspectedStackId) {
      this.inspectModal.classList.add('hidden');
      return;
    }
    const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
    const stack = drawer?.stacks.find((s) => s.id === this.inspectedStackId);
    if (!stack) return;

    const maxUnlocked = this.peeledLevels[stack.id] ?? 0;
    const doc = stack.docs[this.inspectedLayerIndex] ?? stack.docs[0];
    const canPeel = maxUnlocked < stack.docs.length - 1;

    this.inspectModal.classList.remove('hidden');
    this.inspectCode.textContent = `${stack.code} · ${doc.layerLabel}`;
    this.inspectTitle.textContent = doc.title;

    // Layer breadcrumb tabs
    this.inspectLayers.innerHTML = '';
    stack.docs.forEach((d, idx) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      const unlocked = idx <= maxUnlocked;
      chip.className = `layer-chip ${idx === this.inspectedLayerIndex ? 'active' : ''} ${unlocked ? '' : 'locked'}`;
      chip.textContent = unlocked
        ? `${idx + 1}. ${d.layer.toUpperCase()}`
        : `${idx + 1}. SEALED`;
      if (unlocked) {
        chip.addEventListener('click', () => {
          this.sound.playClick();
          this.inspectedLayerIndex = idx;
          this.renderInspectModal();
        });
      }
      this.inspectLayers.appendChild(chip);
    });

    // Meta badges
    const relLabel =
      doc.reliability === 'firsthand'
        ? 'Firsthand Witness'
        : doc.reliability === 'secondhand'
          ? 'Secondhand Report'
          : 'Thirdhand Frame';
    this.inspectMeta.innerHTML = `
      <span class="badge date-badge">${doc.dateLabel}</span>
      <span class="badge ${doc.reliability}">${relLabel}</span>
    `;
    this.inspectNarrator.textContent = `Narrator: ${doc.narrator}`;
    this.inspectExcerpt.innerHTML = doc.excerptHtml;
    this.inspectExcerpt.classList.toggle('bleed', this.conflictedDocIds.has(doc.id));
    this.inspectBias.textContent = doc.framingNote;

    // Peel button
    if (canPeel) {
      this.btnPeelLayer.style.display = 'inline-flex';
      this.btnPeelLayer.textContent = 'Peel Translucent Sleeve';
    } else {
      this.btnPeelLayer.style.display = 'none';
    }

    // Pin button
    const slotKey = `${this.currentDrawer}:${doc.calendarDate}`;
    const alreadyPinned = (this.pinnedDates[slotKey] ?? []).includes(doc.id);
    this.btnPinTimeline.textContent = alreadyPinned
      ? `Pinned to ${doc.calendarDate}`
      : `Pin to ${doc.calendarDate}`;
    this.btnPinTimeline.disabled = alreadyPinned;
  }

  private renderTimeline(): void {
    const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
    if (!drawer) return;

    this.timelineDrawerLabel.textContent = `Timeline Overlay — ${drawer.name}`;

    // Identify which calendar dates are bleeding crimson
    const bleedingDates = new Set<string>();
    for (const c of drawer.contradictions) {
      if (this.resolvedContradictions.has(c.id)) {
        for (const d of c.bleedDates) bleedingDates.add(d);
      }
    }

    // Render 4 calendar date slots
    this.calendarGrid.innerHTML = '';
    for (const dateKey of drawer.calendarDates) {
      const slot = document.createElement('div');
      slot.className = `date-slot ${bleedingDates.has(dateKey) ? 'crimson-bleed' : ''}`;
      slot.dataset.date = dateKey;

      const label = document.createElement('div');
      label.className = 'date-slot-label';
      label.innerHTML = `<span>${dateKey}</span>${bleedingDates.has(dateKey) ? '<span style="color:#ff9094">● BLEED</span>' : ''}`;
      slot.appendChild(label);

      const itemsWrap = document.createElement('div');
      itemsWrap.className = 'date-slot-items';

      const pinnedIds = this.pinnedDates[`${this.currentDrawer}:${dateKey}`] ?? [];
      for (const id of pinnedIds) {
        const doc = ALL_DOCS_MAP[id];
        if (!doc) continue;
        const chip = document.createElement('div');
        const conflicted = this.conflictedDocIds.has(id);
        chip.className = `pinned-chip ${doc.reliability} ${conflicted ? 'conflicted' : ''}`;
        chip.innerHTML = `<span>${doc.title}</span><span style="font-family:SpaceMono,monospace;font-size:10px;opacity:.75">${doc.reliability.slice(0, 3).toUpperCase()}</span>`;
        chip.addEventListener('click', (e) => {
          e.stopPropagation();
          this.selectStack(doc.stackId);
        });
        itemsWrap.appendChild(chip);
      }
      slot.appendChild(itemsWrap);

      // Drag & drop handlers for desktop
      slot.addEventListener('dragover', (e) => {
        e.preventDefault();
        slot.classList.add('drop-hover');
      });
      slot.addEventListener('dragleave', () => {
        slot.classList.remove('drop-hover');
      });
      slot.addEventListener('drop', (e) => {
        e.preventDefault();
        slot.classList.remove('drop-hover');
        const droppedDocId = e.dataTransfer?.getData('text/plain');
        if (droppedDocId) {
          this.pinDocToDate(droppedDocId, dateKey);
        }
      });

      // Tap-to-place support (mobile & desktop friendly)
      slot.addEventListener('click', () => {
        if (this.selectedTrayDocId) {
          this.pinDocToDate(this.selectedTrayDocId, dateKey);
        }
      });

      this.calendarGrid.appendChild(slot);
    }

    // Render revealed unpinned documents tray
    this.timelineTray.innerHTML = '<span class="tray-label">Unpinned Clues:</span>';
    const pinnedSet = new Set<string>();
    for (const dateKey of drawer.calendarDates) {
      for (const id of this.pinnedDates[`${this.currentDrawer}:${dateKey}`] ?? []) {
        pinnedSet.add(id);
      }
    }

    let unpinnedCount = 0;
    for (const stack of drawer.stacks) {
      const unlockedMax = this.peeledLevels[stack.id] ?? 0;
      for (let i = 0; i <= unlockedMax; i++) {
        const doc = stack.docs[i];
        if (pinnedSet.has(doc.id)) continue;
        unpinnedCount++;

        const pill = document.createElement('button');
        pill.type = 'button';
        pill.draggable = true;
        pill.className = `doc-pill ${this.selectedTrayDocId === doc.id ? 'selected' : ''}`;
        pill.innerHTML = `
          <span class="pill-dot ${doc.reliability}"></span>
          <span>${doc.title}</span>
          <span class="pill-date">${doc.calendarDate}</span>
        `;

        pill.addEventListener('dragstart', (e) => {
          e.dataTransfer?.setData('text/plain', doc.id);
          this.selectedTrayDocId = doc.id;
        });

        pill.addEventListener('click', () => {
          this.sound.playClick();
          this.selectedTrayDocId = this.selectedTrayDocId === doc.id ? null : doc.id;
          this.renderTimeline();
        });

        this.timelineTray.appendChild(pill);
      }
    }

    if (unpinnedCount === 0) {
      const doneMsg = document.createElement('span');
      doneMsg.className = 'tray-label';
      doneMsg.style.color = '#e5c375';
      doneMsg.textContent = 'Peel sealed sleeves on the desk to reveal more documents.';
      this.timelineTray.appendChild(doneMsg);
    }
  }

  private renderHud(): void {
    // Drawer tabs
    this.drawerTabsEl.innerHTML = '';
    for (const drawer of ARCHIVE_DRAWERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const unlocked = drawer.index < this.unlockedDrawers;
      const solved = drawer.contradictions.every((c) => this.resolvedContradictions.has(c.id));
      btn.className = `drawer-tab ${drawer.index === this.currentDrawer ? 'active' : ''} ${solved ? 'solved' : ''}`;
      btn.disabled = !unlocked;
      btn.textContent = unlocked ? `Drawer ${drawer.roman}` : `Locked ${drawer.roman}`;
      if (unlocked) {
        btn.addEventListener('click', () => this.openDrawer(drawer.index));
      }
      this.drawerTabsEl.appendChild(btn);
    }

    this.hudContradictions.textContent = `${this.resolvedContradictions.size} / ${TOTAL_CONTRADICTIONS}`;

    // Context-sensitive concise objective hint
    const drawer = ARCHIVE_DRAWERS[this.currentDrawer];
    const unpeeledInDrawer = drawer.stacks.some(
      (s) => (this.peeledLevels[s.id] ?? 0) < s.docs.length - 1
    );
    const drawerResolvedCount = drawer.contradictions.filter((c) =>
      this.resolvedContradictions.has(c.id)
    ).length;

    if (drawerResolvedCount >= drawer.contradictions.length) {
      this.hudObjective.textContent =
        this.currentDrawer < ARCHIVE_DRAWERS.length - 1
          ? `Drawer ${drawer.roman} complete! Open Drawer ${ARCHIVE_DRAWERS[this.currentDrawer + 1].roman} above.`
          : 'All contradictions exposed — the archive is unsealed.';
    } else if (unpeeledInDrawer) {
      this.hudObjective.textContent =
        'Click sealed document sleeves on the desk to peel outer frames, then drag clues onto the Timeline.';
    } else {
      this.hudObjective.textContent =
        'Drag revealed letters onto their stamped Timeline dates to expose conflicting accounts.';
    }
  }

  private showNudge(msg: string): void {
    this.nudgeToast.textContent = msg;
    this.nudgeToast.classList.add('visible');
    if (this.nudgeTimer !== null) window.clearTimeout(this.nudgeTimer);
    this.nudgeTimer = window.setTimeout(() => {
      this.nudgeToast.classList.remove('visible');
    }, 2800);
  }

  getStateSnapshot(): GameStateSnapshot {
    const doc = this.getCurrentlyInspectedDoc();
    return {
      screen: this.screen,
      score: this.resolvedContradictions.size * 100,
      lives: 3,
      currentDrawer: this.currentDrawer,
      unlockedDrawers: this.unlockedDrawers,
      resolvedContradictions: Array.from(this.resolvedContradictions),
      peeledStackIds: { ...this.peeledLevels },
      pinnedDates: { ...this.pinnedDates },
      timelineOpen: this.timelineOpen,
      inspectedDocId: doc ? doc.id : null,
      player: this.scene.getActiveStackPosition(),
    };
  }
}
