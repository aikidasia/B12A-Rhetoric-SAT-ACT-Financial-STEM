import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { EXHIBITIONS } from './data/exhibitions';
import { GalleryCanvas } from './canvas/GalleryCanvas';
import { GalleryAudio } from './audio/GalleryAudio';
import type {
  ComparisonToken,
  Exhibition,
  GameStateSnapshot,
  SaveData,
  ScreenState,
  SynthesisZoneId,
  WingId,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedWings: ['winter'],
  completedWings: [],
  bestScore: 0,
};

const ZONE_META: Record<
  SynthesisZoneId,
  { name: string; desc: string; icon: string; color: string }
> = {
  imagery: {
    name: 'Shared Imagery',
    desc: 'Where both poems converge visually',
    icon: 'assets/sprites/token_imagery.png',
    color: '#f5c969',
  },
  philosophy: {
    name: 'Divergent Philosophy',
    desc: 'Where the speakers’ attitudes clash',
    icon: 'assets/sprites/token_philosophy.png',
    color: '#6da3db',
  },
  form: {
    name: 'Form & Resolution',
    desc: 'How craft shapes each poem’s ending',
    icon: 'assets/sprites/token_form.png',
    color: '#5ec29b',
  },
};

const ZONE_ORDER: SynthesisZoneId[] = ['imagery', 'philosophy', 'form'];

class TwinVerseGalleryApp {
  private canvasRenderer: GalleryCanvas;
  private audio: GalleryAudio;

  private screen: ScreenState = 'title';
  private paused = false;
  private rafId = 0;
  private lastTimestamp = 0;

  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private currentWingIndex = 0;
  private score = 0;
  private wingScore = 0;
  private mistakesInWing = 0;

  private phase: 'grid' | 'thesis' | 'complete' = 'grid';
  private placedByZone: Record<SynthesisZoneId, ComparisonToken[]> = {
    imagery: [],
    philosophy: [],
    form: [],
  };
  private unplacedTokens: ComparisonToken[] = [];
  private selectedTokenId: string | null = null;
  private selectedThesisOptions: (string | null)[] = [null, null, null];

  // Pointer drag state
  private draggingToken: ComparisonToken | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private isActivelyDragging = false;
  private hoveredZone: SynthesisZoneId | null = null;

  // DOM references
  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private wingTabsEl: HTMLElement;
  private hudScoreEl: HTMLElement;
  private hudProgressEl: HTMLElement;
  private muteBtn: HTMLButtonElement;

  private poemATitle: HTMLElement;
  private poemAPoet: HTMLElement;
  private poemAForm: HTMLElement;
  private poemATone: HTMLElement;
  private poemALinesEl: HTMLElement;
  private poemANoteEl: HTMLElement;

  private poemBTitle: HTMLElement;
  private poemBPoet: HTMLElement;
  private poemBForm: HTMLElement;
  private poemBTone: HTMLElement;
  private poemBLinesEl: HTMLElement;
  private poemBNoteEl: HTMLElement;

  private wingHeadingEl: HTMLElement;
  private wingSubtitleEl: HTMLElement;
  private tabGridBtn: HTMLButtonElement;
  private tabThesisBtn: HTMLButtonElement;
  private curatorPlaqueEl: HTMLElement;
  private gridStageEl: HTMLElement;
  private zonesStackEl: HTMLElement;
  private tokenTrayEl: HTMLElement;
  private thesisStageEl: HTMLElement;
  private synthesisMeterEl: HTMLElement;
  private thesisSentenceEl: HTMLElement;
  private thesisSlotsListEl: HTMLElement;
  private sealThesisBtn: HTMLButtonElement;

  private dragGhostEl: HTMLElement;
  private ghostTitleEl: HTMLElement;
  private ghostSubEl: HTMLElement;

  private completeModalEl: HTMLElement;
  private completeKickerEl: HTMLElement;
  private completeTitleEl: HTMLElement;
  private completeSummaryEl: HTMLElement;
  private completeQuoteEl: HTMLElement;
  private completeWingScoreEl: HTMLElement;
  private completeTotalScoreEl: HTMLElement;
  private completeStayBtn: HTMLButtonElement;
  private completeNextBtn: HTMLButtonElement;

  constructor() {
    const canvas = document.getElementById('gallery-canvas') as HTMLCanvasElement;
    const vfxCanvas = document.getElementById('vfx-canvas') as HTMLCanvasElement | null;
    this.canvasRenderer = new GalleryCanvas(canvas, vfxCanvas);
    this.audio = new GalleryAudio();

    this.titleOverlay = this.mustEl('title-overlay');
    this.startBtn = this.mustEl('start-btn') as HTMLButtonElement;
    this.wingTabsEl = this.mustEl('wing-tabs');
    this.hudScoreEl = this.mustEl('hud-score');
    this.hudProgressEl = this.mustEl('hud-progress');
    this.muteBtn = this.mustEl('mute-btn') as HTMLButtonElement;

    this.poemATitle = this.mustEl('poem-a-title');
    this.poemAPoet = this.mustEl('poem-a-poet');
    this.poemAForm = this.mustEl('poem-a-form');
    this.poemATone = this.mustEl('poem-a-tone');
    this.poemALinesEl = this.mustEl('poem-a-lines');
    this.poemANoteEl = this.mustEl('poem-a-note');

    this.poemBTitle = this.mustEl('poem-b-title');
    this.poemBPoet = this.mustEl('poem-b-poet');
    this.poemBForm = this.mustEl('poem-b-form');
    this.poemBTone = this.mustEl('poem-b-tone');
    this.poemBLinesEl = this.mustEl('poem-b-lines');
    this.poemBNoteEl = this.mustEl('poem-b-note');

    this.wingHeadingEl = this.mustEl('wing-heading');
    this.wingSubtitleEl = this.mustEl('wing-subtitle');
    this.tabGridBtn = this.mustEl('tab-grid') as HTMLButtonElement;
    this.tabThesisBtn = this.mustEl('tab-thesis') as HTMLButtonElement;
    this.curatorPlaqueEl = this.mustEl('curator-plaque');
    this.gridStageEl = this.mustEl('grid-stage');
    this.zonesStackEl = this.mustEl('zones-stack');
    this.tokenTrayEl = this.mustEl('token-tray');
    this.thesisStageEl = this.mustEl('thesis-stage');
    this.synthesisMeterEl = this.mustEl('synthesis-meter');
    this.thesisSentenceEl = this.mustEl('thesis-sentence');
    this.thesisSlotsListEl = this.mustEl('thesis-slots-list');
    this.sealThesisBtn = this.mustEl('seal-thesis-btn') as HTMLButtonElement;

    this.dragGhostEl = this.mustEl('drag-ghost');
    this.ghostTitleEl = this.mustEl('ghost-title');
    this.ghostSubEl = this.mustEl('ghost-sub');

    this.completeModalEl = this.mustEl('complete-modal');
    this.completeKickerEl = this.mustEl('complete-kicker');
    this.completeTitleEl = this.mustEl('complete-title');
    this.completeSummaryEl = this.mustEl('complete-summary');
    this.completeQuoteEl = this.mustEl('complete-thesis-quote');
    this.completeWingScoreEl = this.mustEl('complete-wing-score');
    this.completeTotalScoreEl = this.mustEl('complete-total-score');
    this.completeStayBtn = this.mustEl('complete-stay-btn') as HTMLButtonElement;
    this.completeNextBtn = this.mustEl('complete-next-btn') as HTMLButtonElement;

    this.adaptTouchCopy();
    this.bindEvents();
    this.registerWindowHandle();
    this.loadExhibition(0);
    this.hydrateSave();
    this.startLoop();
  }

  private mustEl(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }

  private adaptTouchCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      const hint = document.getElementById('control-hint');
      if (hint) hint.textContent = 'Drag or tap tokens onto the treaty table · Tap any poem line to inspect';
      const trayHint = document.getElementById('tray-hint');
      if (trayHint) trayHint.textContent = 'Drag or tap token → tap zone';
    }
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<SaveData>('twin_verse_save', DEFAULT_SAVE);
      const validIds: WingId[] = ['winter', 'ambition', 'memory'];
      const unlocked: WingId[] = Array.isArray(loaded.unlockedWings)
        ? loaded.unlockedWings.filter((w): w is WingId => validIds.includes(w))
        : ['winter'];
      if (!unlocked.includes('winter')) unlocked.unshift('winter');

      const completed: WingId[] = Array.isArray(loaded.completedWings)
        ? loaded.completedWings.filter((w): w is WingId => validIds.includes(w))
        : [];

      this.save = {
        schemaVersion: 1,
        unlockedWings: unlocked,
        completedWings: completed,
        bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0,
      };
      this.renderWingTabs();
    } catch {
      this.save = structuredClone(DEFAULT_SAVE);
    }

    registerAutoSave(
      () => ({
        twin_verse_save: {
          ...this.save,
          bestScore: Math.max(this.save.bestScore, this.score),
        },
      }),
      { intervalMs: 12000 }
    );
  }

  private persistSave(): void {
    this.save.bestScore = Math.max(this.save.bestScore, this.score);
    void saveState('twin_verse_save', this.save);
  }

  private getCurrentExhibition(): Exhibition {
    return EXHIBITIONS[this.currentWingIndex];
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.canvasRenderer.resize());

    this.startBtn.addEventListener('click', () => {
      void this.audio.initAndUnlock();
      this.audio.playShimmer();
      this.enterExhibition();
    });

    // Allow tapping anywhere on title plaque or pressing Enter/Space on title; arrow keys inspect lines during play
    let kbLineIdx = 0;
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        void this.audio.initAndUnlock();
        this.audio.playShimmer();
        this.enterExhibition();
        return;
      }
      if (this.screen === 'playing' && (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowLeft')) {
        const linesA = this.poemALinesEl.querySelectorAll<HTMLElement>('.poem-line');
        const linesB = this.poemBLinesEl.querySelectorAll<HTMLElement>('.poem-line');
        if (linesA.length > 0 && linesB.length > 0) {
          const delta = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 1;
          kbLineIdx = (kbLineIdx + delta + linesA.length) % linesA.length;
          linesA[kbLineIdx].click();
          linesB[kbLineIdx].click();
        }
      }
    });

    this.muteBtn.addEventListener('click', () => {
      void this.audio.initAndUnlock();
      const muted = this.audio.toggleMute();
      this.muteBtn.textContent = muted ? '🔇' : '🔊';
    });

    this.tabGridBtn.addEventListener('click', () => {
      this.audio.playDrop();
      this.switchStageView('grid');
    });

    this.tabThesisBtn.addEventListener('click', () => {
      if (this.tabThesisBtn.disabled) return;
      this.audio.playDrop();
      this.switchStageView('thesis');
    });

    this.sealThesisBtn.addEventListener('click', () => {
      this.submitThesis();
    });

    this.completeStayBtn.addEventListener('click', () => {
      this.audio.playDrop();
      this.completeModalEl.classList.remove('open');
      this.screen = 'playing';
      this.syncHandleState();
    });

    this.completeNextBtn.addEventListener('click', () => {
      this.audio.playShimmer();
      this.completeModalEl.classList.remove('open');
      const nextIdx = (this.currentWingIndex + 1) % EXHIBITIONS.length;
      this.screen = 'playing';
      this.loadExhibition(nextIdx);
    });

    // Global pointer drag listeners
    window.addEventListener('pointermove', (e) => this.handlePointerMove(e));
    window.addEventListener('pointerup', (e) => this.handlePointerUp(e));
    window.addEventListener('pointercancel', () => this.cancelDrag());
  }

  private enterExhibition(): void {
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    document.getElementById('ui-root')?.classList.remove('hidden-on-title');
    this.syncHandleState();
  }

  public loadExhibition(index: number): void {
    this.currentWingIndex = Math.max(0, Math.min(index, EXHIBITIONS.length - 1));
    const ex = this.getCurrentExhibition();

    this.canvasRenderer.setAccent(ex.accentHex);
    this.phase = 'grid';
    this.wingScore = 0;
    this.mistakesInWing = 0;
    this.placedByZone = { imagery: [], philosophy: [], form: [] };
    // Deterministic interleaved token order so zones aren't grouped trivially
    this.unplacedTokens = [
      ex.tokens[0],
      ex.tokens[2],
      ex.tokens[4],
      ex.tokens[1],
      ex.tokens[3],
      ex.tokens[5],
    ];
    this.selectedTokenId = null;
    this.selectedThesisOptions = [null, null, null];

    this.wingHeadingEl.textContent = `${ex.wingNumber}: ${ex.wingTitle}`;
    this.wingSubtitleEl.textContent = ex.subtitle;
    this.tabThesisBtn.disabled = true;
    this.switchStageView('grid');
    this.setCuratorPlaque(
      `Exhibition "${ex.subject}": Map all 6 comparison tokens onto the treaty table to unlock the Comparative Thesis plaque.`,
      'neutral'
    );

    this.renderWingTabs();
    this.renderPoems(ex);
    this.renderSynthesisGrid();
    this.renderTokenTray();
    this.renderThesisBuilder();
    this.updateHud();
    this.syncHandleState();
  }

  private renderWingTabs(): void {
    this.wingTabsEl.innerHTML = '';
    EXHIBITIONS.forEach((ex, idx) => {
      const unlocked = this.save.unlockedWings.includes(ex.id);
      const completed = this.save.completedWings.includes(ex.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wing-tab';
      if (idx === this.currentWingIndex) btn.classList.add('active');
      if (completed) btn.classList.add('completed');
      btn.disabled = !unlocked;

      const statusIcon = completed ? '✦' : unlocked ? '◆' : '🔒';
      btn.textContent = `${statusIcon} ${ex.wingNumber}: ${ex.subject}`;
      btn.addEventListener('click', () => {
        if (!unlocked || idx === this.currentWingIndex) return;
        void this.audio.initAndUnlock();
        this.audio.playDrop();
        this.loadExhibition(idx);
      });
      this.wingTabsEl.appendChild(btn);
    });
  }

  private renderPoems(ex: Exhibition): void {
    this.renderSinglePoem(
      ex.poemA,
      this.poemATitle,
      this.poemAPoet,
      this.poemAForm,
      this.poemATone,
      this.poemALinesEl,
      this.poemANoteEl
    );
    this.renderSinglePoem(
      ex.poemB,
      this.poemBTitle,
      this.poemBPoet,
      this.poemBForm,
      this.poemBTone,
      this.poemBLinesEl,
      this.poemBNoteEl
    );
  }

  private renderSinglePoem(
    poem: Exhibition['poemA'],
    titleEl: HTMLElement,
    poetEl: HTMLElement,
    formEl: HTMLElement,
    toneEl: HTMLElement,
    linesEl: HTMLElement,
    noteEl: HTMLElement
  ): void {
    titleEl.textContent = poem.title;
    poetEl.textContent = `by ${poem.poetAlias}`;
    formEl.textContent = poem.formLabel;
    toneEl.textContent = poem.toneLabel;

    linesEl.innerHTML = '';
    poem.lines.forEach((line, idx) => {
      const row = document.createElement('div');
      row.className = 'poem-line';
      row.dataset.poem = poem.id;
      row.dataset.lineIndex = String(idx);
      row.innerHTML = `<span class="line-num">${idx + 1}</span><span>${line.text}</span>`;

      const showNote = (playAudio: boolean) => {
        linesEl.querySelectorAll('.poem-line.inspected').forEach((n) => n.classList.remove('inspected'));
        row.classList.add('inspected');
        noteEl.innerHTML = `<span class="lens-tag">${line.tag}</span><span>${line.note}</span>`;
        if (playAudio) this.audio.playHover();
      };

      row.addEventListener('mouseenter', () => showNote(true));
      row.addEventListener('click', () => {
        void this.audio.initAndUnlock();
        showNote(true);
      });

      linesEl.appendChild(row);
    });

    noteEl.innerHTML = `<span class="lens-tag">Inspect</span><span>Hover or click any line to inspect its imagery, form, or speaker attitude.</span>`;
  }

  private renderSynthesisGrid(): void {
    this.zonesStackEl.innerHTML = '';
    for (const zoneId of ZONE_ORDER) {
      const meta = ZONE_META[zoneId];
      const placed = this.placedByZone[zoneId];

      const zoneEl = document.createElement('div');
      zoneEl.className = 'synthesis-zone';
      zoneEl.dataset.zone = zoneId;
      if (placed.length >= 2) zoneEl.classList.add('zone-complete');
      if (this.selectedTokenId && placed.length < 2) zoneEl.classList.add('drop-ready');

      const slotsHtml = [0, 1]
        .map((slotIdx) => {
          const tok = placed[slotIdx];
          if (tok) {
            return `
              <div class="placed-slot filled" data-placed-token="${tok.id}">
                <img src="${meta.icon}" alt="">
                <div class="placed-slot-text">
                  <span class="placed-slot-label">${tok.label}</span>
                  <span class="placed-slot-sub">${tok.subtext}</span>
                </div>
              </div>
            `;
          }
          return `<div class="placed-slot">Drop comparison token…</div>`;
        })
        .join('');

      zoneEl.innerHTML = `
        <div class="zone-head">
          <div class="zone-title-group">
            <img class="zone-icon" src="${meta.icon}" alt="">
            <div>
              <div class="zone-name">${meta.name}</div>
              <div class="zone-desc">${meta.desc}</div>
            </div>
          </div>
          <span class="zone-count">${placed.length}/2</span>
        </div>
        <div class="zone-slots">${slotsHtml}</div>
      `;

      // Tap-to-place when a token is selected
      zoneEl.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        const placedCard = target.closest('[data-placed-token]') as HTMLElement | null;
        if (placedCard && !this.selectedTokenId) {
          const tokId = placedCard.dataset.placedToken;
          const tok = placed.find((t) => t.id === tokId);
          if (tok) {
            this.audio.playHover();
            this.highlightTokenLines(tok, zoneEl);
            this.setCuratorPlaque(tok.curatorInsight, 'success');
          }
          return;
        }
        if (this.selectedTokenId) {
          this.attemptPlaceToken(this.selectedTokenId, zoneId, zoneEl);
        }
      });

      this.zonesStackEl.appendChild(zoneEl);
    }
  }

  private renderTokenTray(): void {
    this.tokenTrayEl.innerHTML = '';
    if (this.unplacedTokens.length === 0) {
      const doneBanner = document.createElement('div');
      doneBanner.style.gridColumn = '1 / -1';
      doneBanner.style.textAlign = 'center';
      doneBanner.style.padding = '8px 4px';
      doneBanner.innerHTML = `
        <button id="proceed-thesis-btn" class="btn-primary" type="button" style="min-height:42px;padding:8px 20px;font-size:15px;">
          Proceed to Comparative Thesis →
        </button>
      `;
      this.tokenTrayEl.appendChild(doneBanner);
      doneBanner.querySelector('#proceed-thesis-btn')?.addEventListener('click', () => {
        this.audio.playShimmer();
        this.switchStageView('thesis');
      });
      return;
    }

    for (const token of this.unplacedTokens) {
      const card = document.createElement('div');
      card.className = 'token-card';
      if (this.selectedTokenId === token.id) card.classList.add('selected');
      card.dataset.tokenId = token.id;
      card.innerHTML = `
        <div class="token-card-title">${token.label}</div>
        <div class="token-card-sub">${token.subtext}</div>
      `;

      card.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        void this.audio.initAndUnlock();
        this.draggingToken = token;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.isActivelyDragging = false;
      });

      this.tokenTrayEl.appendChild(card);
    }
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.draggingToken) return;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;

    if (!this.isActivelyDragging && Math.hypot(dx, dy) > 6) {
      this.isActivelyDragging = true;
      this.audio.playPickup();
      this.ghostTitleEl.textContent = this.draggingToken.label;
      this.ghostSubEl.textContent = this.draggingToken.subtext;
      this.dragGhostEl.style.display = 'block';
      const orig = this.tokenTrayEl.querySelector(`[data-token-id="${this.draggingToken.id}"]`);
      orig?.classList.add('dragging');
      this.zonesStackEl.querySelectorAll('.synthesis-zone').forEach((z) => {
        const zId = (z as HTMLElement).dataset.zone as SynthesisZoneId;
        if (this.placedByZone[zId].length < 2) z.classList.add('drop-ready');
      });
    }

    if (this.isActivelyDragging) {
      this.dragGhostEl.style.left = `${e.clientX}px`;
      this.dragGhostEl.style.top = `${e.clientY}px`;
      this.updateHoveredZone(e.clientX, e.clientY);
    }
  }

  private updateHoveredZone(clientX: number, clientY: number): void {
    let found: SynthesisZoneId | null = null;
    this.zonesStackEl.querySelectorAll('.synthesis-zone').forEach((el) => {
      const rect = el.getBoundingClientRect();
      const zId = (el as HTMLElement).dataset.zone as SynthesisZoneId;
      const inside =
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom;
      if (inside && this.placedByZone[zId].length < 2) {
        found = zId;
        el.classList.add('drop-hover');
      } else {
        el.classList.remove('drop-hover');
      }
    });
    this.hoveredZone = found;
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.draggingToken) return;
    const tok = this.draggingToken;
    const wasDragging = this.isActivelyDragging;
    const dropZone = this.hoveredZone;

    this.cancelDrag();

    if (wasDragging) {
      if (dropZone) {
        const zoneEl = this.zonesStackEl.querySelector(`[data-zone="${dropZone}"]`) as HTMLElement | null;
        this.attemptPlaceToken(tok.id, dropZone, zoneEl ?? undefined);
      } else {
        this.audio.playDrop();
      }
    } else {
      // Treat as a tap/click to select or deselect the token
      this.audio.playPickup();
      this.selectedTokenId = this.selectedTokenId === tok.id ? null : tok.id;
      this.renderTokenTray();
      this.renderSynthesisGrid();
      if (this.selectedTokenId) {
        this.setCuratorPlaque(
          `Selected "${tok.label}" — tap a synthesis zone above to place it.`,
          'neutral'
        );
      }
    }
    void e;
  }

  private cancelDrag(): void {
    this.draggingToken = null;
    this.isActivelyDragging = false;
    this.hoveredZone = null;
    this.dragGhostEl.style.display = 'none';
    this.tokenTrayEl.querySelectorAll('.token-card.dragging').forEach((c) => c.classList.remove('dragging'));
    this.zonesStackEl.querySelectorAll('.synthesis-zone').forEach((z) => {
      z.classList.remove('drop-hover', 'drop-ready');
    });
  }

  public attemptPlaceToken(
    tokenId: string,
    zoneId: SynthesisZoneId,
    zoneEl?: HTMLElement
  ): boolean {
    const idx = this.unplacedTokens.findIndex((t) => t.id === tokenId);
    if (idx === -1) return false;
    const token = this.unplacedTokens[idx];

    if (token.zone !== zoneId) {
      this.mistakesInWing += 1;
      this.audio.playError();
      const targetEl =
        zoneEl ??
        (this.zonesStackEl.querySelector(`[data-zone="${zoneId}"]`) as HTMLElement | null);
      if (targetEl) {
        targetEl.classList.remove('shake');
        void targetEl.offsetWidth;
        targetEl.classList.add('shake');
      }
      const hintMap: Record<SynthesisZoneId, string> = {
        imagery: `"${token.label}" is not shared visual imagery—check whether it contrasts speaker philosophy or poetic form/ending.`,
        philosophy: `"${token.label}" isn't a philosophical clash—consider if it maps shared imagery or poetic structure/resolution.`,
        form: `"${token.label}" focuses more on imagery or speaker attitude than poetic structure or closing turn.`,
      };
      this.setCuratorPlaque(hintMap[zoneId], 'error');
      return false;
    }

    // Correct placement!
    this.unplacedTokens.splice(idx, 1);
    this.placedByZone[zoneId].push(token);
    this.selectedTokenId = null;

    const points = this.mistakesInWing === 0 ? 100 : 80;
    this.score += points;
    this.wingScore += points;
    this.audio.playShimmer();

    this.renderSynthesisGrid();
    this.renderTokenTray();
    this.updateHud();

    const freshZoneEl = this.zonesStackEl.querySelector(`[data-zone="${zoneId}"]`) as HTMLElement | null;
    this.highlightTokenLines(token, freshZoneEl ?? undefined);
    this.setCuratorPlaque(token.curatorInsight, 'success');

    if (this.unplacedTokens.length === 0) {
      this.phase = 'thesis';
      this.tabThesisBtn.disabled = false;
      this.setCuratorPlaque(
        `${token.curatorInsight} — Synthesis Grid complete! Click "2. Thesis" to craft your comparative thesis.`,
        'success'
      );
    }

    this.syncHandleState();
    return true;
  }

  private highlightTokenLines(token: ComparisonToken, targetZoneEl?: HTMLElement): void {
    document.querySelectorAll('.poem-line.shimmer').forEach((el) => el.classList.remove('shimmer'));

    const zoneRect = targetZoneEl?.getBoundingClientRect();
    const destX = zoneRect ? zoneRect.left + zoneRect.width * 0.5 : window.innerWidth * 0.5;
    const destY = zoneRect ? zoneRect.top + zoneRect.height * 0.5 : window.innerHeight * 0.45;
    const arcColor = ZONE_META[token.zone].color;

    const triggerFromLine = (container: HTMLElement, lineIndex: number, isLeft: boolean) => {
      const lineEl = container.querySelector(`[data-line-index="${lineIndex}"]`) as HTMLElement | null;
      if (!lineEl) return;
      lineEl.classList.add('shimmer');
      const r = lineEl.getBoundingClientRect();
      const fromX = isLeft ? r.right - 8 : r.left + 8;
      const fromY = r.top + r.height * 0.5;
      this.canvasRenderer.triggerInkShimmer(fromX, fromY, destX, destY, arcColor);
    };

    token.poemALines.forEach((li) => triggerFromLine(this.poemALinesEl, li, true));
    token.poemBLines.forEach((li) => triggerFromLine(this.poemBLinesEl, li, false));
  }

  private switchStageView(view: 'grid' | 'thesis'): void {
    if (view === 'grid') {
      this.gridStageEl.classList.remove('hidden');
      this.thesisStageEl.classList.add('hidden');
      this.tabGridBtn.classList.add('active');
      this.tabThesisBtn.classList.remove('active');
    } else {
      this.gridStageEl.classList.add('hidden');
      this.thesisStageEl.classList.remove('hidden');
      this.tabGridBtn.classList.remove('active');
      this.tabThesisBtn.classList.add('active');
      this.renderThesisBuilder();
    }
  }

  private renderThesisBuilder(): void {
    const ex = this.getCurrentExhibition();
    this.thesisSlotsListEl.innerHTML = '';

    let unifiedCount = 0;
    const sentenceParts: string[] = [];

    ex.thesisSlots.forEach((slot, slotIdx) => {
      const chosenId = this.selectedThesisOptions[slotIdx];
      const chosenOpt = slot.options.find((o) => o.id === chosenId) ?? null;

      if (chosenOpt) {
        if (chosenOpt.isComparative) unifiedCount += 1;
        sentenceParts.push(
          `<span class="thesis-filled ${chosenOpt.isComparative ? 'good' : 'weak'}">${chosenOpt.text}</span>`
        );
      } else {
        sentenceParts.push(`<span class="thesis-blank">[${slot.roleLabel}]</span>`);
      }

      const card = document.createElement('div');
      card.className = 'thesis-slot-card';
      card.innerHTML = `
        <div class="thesis-slot-header">
          <span class="thesis-slot-role">${slot.roleLabel}</span>
          <span class="thesis-slot-hint">${slot.promptHint}</span>
        </div>
        <div class="thesis-options"></div>
      `;

      const optsWrap = card.querySelector('.thesis-options') as HTMLElement;
      slot.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'clause-btn';
        btn.textContent = opt.text;
        if (chosenId === opt.id) {
          btn.classList.add(opt.isComparative ? 'selected-good' : 'selected-weak');
        }
        btn.addEventListener('click', () => {
          void this.audio.initAndUnlock();
          this.selectThesisOption(slotIdx, opt.id);
        });
        optsWrap.appendChild(btn);
      });

      this.thesisSlotsListEl.appendChild(card);
    });

    this.thesisSentenceEl.innerHTML = sentenceParts.join(' ');
    this.synthesisMeterEl.textContent = `${unifiedCount}/3 Unified`;
    this.synthesisMeterEl.classList.toggle('ready', unifiedCount === 3);
    this.sealThesisBtn.disabled = unifiedCount < 3;
  }

  public selectThesisOption(slotIndex: number, optionId: string): void {
    const ex = this.getCurrentExhibition();
    const slot = ex.thesisSlots[slotIndex];
    if (!slot) return;
    const opt = slot.options.find((o) => o.id === optionId);
    if (!opt) return;

    this.selectedThesisOptions[slotIndex] = optionId;
    if (opt.isComparative) {
      this.audio.playShimmer();
      this.setCuratorPlaque(opt.feedback, 'success');
    } else {
      this.audio.playError();
      this.setCuratorPlaque(opt.feedback, 'error');
    }
    this.renderThesisBuilder();
    this.syncHandleState();
  }

  public submitThesis(): boolean {
    const ex = this.getCurrentExhibition();
    const allGood = ex.thesisSlots.every((slot, i) => {
      const opt = slot.options.find((o) => o.id === this.selectedThesisOptions[i]);
      return Boolean(opt?.isComparative);
    });
    if (!allGood) return false;

    const thesisBonus = 250;
    this.score += thesisBonus;
    this.wingScore += thesisBonus;
    this.phase = 'complete';

    if (!this.save.completedWings.includes(ex.id)) {
      this.save.completedWings.push(ex.id);
    }
    const nextEx = EXHIBITIONS[this.currentWingIndex + 1];
    if (nextEx && !this.save.unlockedWings.includes(nextEx.id)) {
      this.save.unlockedWings.push(nextEx.id);
    }
    this.persistSave();
    this.renderWingTabs();
    this.updateHud();

    // Celebration audio & golden ink burst
    this.audio.playComplete();
    this.canvasRenderer.spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, 42, '#f7d680');
    this.canvasRenderer.spawnBurst(window.innerWidth * 0.25, window.innerHeight * 0.5, 22, ex.accentHex);
    this.canvasRenderer.spawnBurst(window.innerWidth * 0.75, window.innerHeight * 0.5, 22, ex.accentHex);

    const fullThesis = ex.thesisSlots
      .map((slot, i) => slot.options.find((o) => o.id === this.selectedThesisOptions[i])?.text ?? '')
      .join(' ');

    const isGrandFinale = this.save.completedWings.length >= EXHIBITIONS.length;
    this.completeKickerEl.textContent = isGrandFinale
      ? 'Grand Anthology Complete'
      : nextEx
        ? `Unlocked ${nextEx.wingNumber}: ${nextEx.wingTitle}`
        : 'Exhibition Sealed';
    this.completeTitleEl.textContent = `${ex.wingTitle} Sealed`;
    this.completeSummaryEl.textContent = ex.curatorPlaqueSummary;
    this.completeQuoteEl.textContent = `“${fullThesis}”`;
    this.completeWingScoreEl.textContent = `+${this.wingScore}`;
    this.completeTotalScoreEl.textContent = String(this.score);
    this.completeNextBtn.textContent = nextEx
      ? `Open ${nextEx.wingNumber}: ${nextEx.subject} →`
      : 'Revisit Wing I: Winter →';

    this.completeModalEl.classList.add('open');
    this.screen = isGrandFinale ? 'gameover' : 'playing';
    this.syncHandleState();
    return true;
  }

  private setCuratorPlaque(text: string, tone: 'neutral' | 'success' | 'error'): void {
    this.curatorPlaqueEl.textContent = text;
    this.curatorPlaqueEl.classList.remove('success', 'error');
    if (tone === 'success') this.curatorPlaqueEl.classList.add('success');
    if (tone === 'error') this.curatorPlaqueEl.classList.add('error');
  }

  private updateHud(): void {
    const placedCount =
      this.placedByZone.imagery.length +
      this.placedByZone.philosophy.length +
      this.placedByZone.form.length;
    this.hudScoreEl.textContent = String(this.score);
    this.hudProgressEl.textContent =
      placedCount < 6 ? `${placedCount}/6 Mapped` : this.phase === 'complete' ? 'Sealed ✦' : 'Thesis Ready';
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const ex = this.getCurrentExhibition();
    const placedCount =
      this.placedByZone.imagery.length +
      this.placedByZone.philosophy.length +
      this.placedByZone.form.length;

    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      player: {
        wingId: ex.id,
        phase: this.phase,
        placedTokens: placedCount,
        totalTokens: ex.tokens.length,
        unlockedCount: this.save.unlockedWings.length,
        completedCount: this.save.completedWings.length,
      },
    };
  }

  private syncHandleState(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.canvasRenderer.step(dt);
        }
        this.canvasRenderer.render();
        this.syncHandleState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startExhibition: (wingId?: WingId) => {
        this.enterExhibition();
        if (wingId) {
          const idx = EXHIBITIONS.findIndex((e) => e.id === wingId);
          if (idx >= 0) this.loadExhibition(idx);
        }
      },
      placeToken: (tokenId: string, zoneId: SynthesisZoneId) => {
        return this.attemptPlaceToken(tokenId, zoneId);
      },
      selectThesisOption: (slotIndex: number, optionId: string) => {
        this.switchStageView('thesis');
        this.selectThesisOption(slotIndex, optionId);
      },
      submitThesis: () => {
        return this.submitThesis();
      },
    };
  }

  private startLoop(): void {
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - this.lastTimestamp) / 1000, 0.1);
      this.lastTimestamp = now;
      if (!this.paused) {
        this.canvasRenderer.step(dt);
        this.canvasRenderer.render();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  void document.fonts?.ready.then(() => {
    new TwinVerseGalleryApp();
  });
});
