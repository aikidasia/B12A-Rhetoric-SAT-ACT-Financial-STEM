import './styles.css';
import { StarforgeAudio } from './audio';
import { StarfieldRenderer } from './canvas/StarfieldRenderer';
import {
  AFFIX_MAP,
  CHAPTER_MAP,
  CHAPTERS,
  EXCERPTS,
  getWordsForChapter,
  ROOT_MAP,
  ROOTS,
  WORD_MAP,
  WORDS,
} from './data/lexicon';
import { attachAutoSave, loadProgress, persistProgress } from './storage';
import type { ExcerptEntry, ExcerptWordTarget, GameMode, GameScreen, SaveData, WordEntry } from './types';

class LexiconStarforgeApp {
  private canvas: HTMLCanvasElement;
  private renderer: StarfieldRenderer;
  private audio: StarforgeAudio;

  private screen: GameScreen = 'title';
  private mode: GameMode = 'forge';
  private paused = false;
  private lastTs = 0;
  private rafId = 0;

  // Progression state
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private forgedIds: Set<string> = new Set();
  private excavatedIds: Set<string> = new Set();
  private currentChapterId = 'light_belief';

  // Forge active state
  private currentWordId: string | null = null;
  private slottedRootId: string | null = null;
  private slottedAffixId: string | null = null;
  private showingDiscovery = false;
  private fuseTimer: number | null = null;

  // Excerpt active state
  private currentExcerptId: string = EXCERPTS[0].id;
  private activeTargetId: string | null = null;
  private rootStepSolved = false;

  // Dragging state
  private dragState: {
    kind: 'root' | 'affix';
    id: string;
    label: string;
    startX: number;
    startY: number;
    curX: number;
    curY: number;
    moved: boolean;
  } | null = null;

  // DOM references
  private titleOverlay = document.getElementById('title-overlay')!;
  private hudRoot = document.getElementById('hud-root')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudProgress = document.getElementById('hud-progress')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private viewForge = document.getElementById('view-forge')!;
  private viewAtlas = document.getElementById('view-atlas')!;
  private viewExcavate = document.getElementById('view-excavate')!;

  private forgeChaptersEl = document.getElementById('forge-chapters')!;
  private defPosEl = document.getElementById('def-pos')!;
  private defCounterEl = document.getElementById('def-counter')!;
  private defTextEl = document.getElementById('def-text')!;
  private cruciblePanelEl = document.getElementById('crucible-panel')!;
  private slotRootEl = document.getElementById('slot-root')!;
  private slotRootValEl = document.getElementById('slot-root-val')!;
  private slotRootGlossEl = document.getElementById('slot-root-gloss')!;
  private slotAffixEl = document.getElementById('slot-affix')!;
  private slotAffixValEl = document.getElementById('slot-affix-val')!;
  private slotAffixGlossEl = document.getElementById('slot-affix-gloss')!;
  private shadowHintEl = document.getElementById('shadow-hint')!;
  private discoveryCardEl = document.getElementById('discovery-card')!;
  private discoveryWordEl = document.getElementById('discovery-word')!;
  private discoveryFormulaEl = document.getElementById('discovery-formula')!;
  private discoveryNoteEl = document.getElementById('discovery-note')!;
  private chapterCompleteCardEl = document.getElementById('chapter-complete-card')!;
  private chapterCompleteTitleEl = document.getElementById('chapter-complete-title')!;
  private trayRootsEl = document.getElementById('tray-roots')!;
  private trayAffixesEl = document.getElementById('tray-affixes')!;

  private atlasFiltersEl = document.getElementById('atlas-filters')!;
  private folioTitleEl = document.getElementById('folio-title')!;
  private folioMetaEl = document.getElementById('folio-meta')!;
  private folioBodyEl = document.getElementById('folio-body')!;
  private folioCognatesEl = document.getElementById('folio-cognates')!;
  private folioActionsEl = document.getElementById('folio-actions')!;

  private excerptTabsEl = document.getElementById('excerpt-tabs')!;
  private passageDisciplineEl = document.getElementById('passage-discipline')!;
  private passageSourceEl = document.getElementById('passage-source')!;
  private passageTitleEl = document.getElementById('passage-title')!;
  private passageTextEl = document.getElementById('passage-text')!;
  private analyzerWordEl = document.getElementById('analyzer-word')!;
  private analyzerPromptEl = document.getElementById('analyzer-prompt')!;
  private analyzerStepRootEl = document.getElementById('analyzer-step-root')!;
  private analyzerRootChoicesEl = document.getElementById('analyzer-root-choices')!;
  private analyzerStepMeaningEl = document.getElementById('analyzer-step-meaning')!;
  private analyzerMeaningChoicesEl = document.getElementById('analyzer-meaning-choices')!;
  private analyzerHintEl = document.getElementById('analyzer-hint')!;
  private analyzerResultEl = document.getElementById('analyzer-result')!;

  private dragGhostEl = document.getElementById('drag-ghost')!;

  private totalExcavationTargets = EXCERPTS.reduce((sum, e) => sum + e.targets.length, 0);

  constructor() {
    this.canvas = document.getElementById('starfield-canvas') as HTMLCanvasElement;
    this.renderer = new StarfieldRenderer(this.canvas);
    this.audio = new StarforgeAudio(false);

    this.bindEvents();
    this.registerWindowHandle();
    void this.bootstrap();
  }

  private async bootstrap(): Promise<void> {
    try {
      await document.fonts.ready;
    } catch {
      // Fonts fallback safely
    }

    const saved = await loadProgress();
    this.score = saved.score;
    this.streak = saved.streak;
    this.bestStreak = saved.bestStreak;
    this.forgedIds = new Set(saved.forgedIds);
    this.excavatedIds = new Set(saved.excavatedIds);
    this.currentChapterId = saved.currentChapterId;
    this.audio.setMuted(saved.muted);
    this.updateMuteButton();

    void this.audio.init();

    attachAutoSave(() => this.buildSaveSnapshot());

    this.selectChapter(this.currentChapterId, false);
    this.renderAtlasFilters();
    this.renderExcerptTabs();
    this.syncRendererState();
    this.updateHudStats();
    this.startLoop();
  }

  private buildSaveSnapshot(): SaveData {
    return {
      schemaVersion: 1,
      score: this.score,
      streak: this.streak,
      bestStreak: this.bestStreak,
      forgedIds: Array.from(this.forgedIds),
      excavatedIds: Array.from(this.excavatedIds),
      currentChapterId: this.currentChapterId,
      muted: this.audio.isMuted(),
    };
  }

  private saveNow(): void {
    void persistProgress(this.buildSaveSnapshot());
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.renderer.resize();
      this.syncCrucibleCenter();
    });

    this.canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());

    // Start CTA
    this.btnStart.addEventListener('click', () => this.startGame());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) this.startGame();
    });

    // Mode tabs
    document.querySelectorAll<HTMLButtonElement>('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mode as GameMode | undefined;
        if (mode) {
          this.audio.unlockAndStartBgm();
          this.audio.play('ui_click');
          this.setMode(mode);
        }
      });
    });

    // Mute button
    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteButton();
      this.saveNow();
    });

    // Crucible buttons & slot click-to-clear
    document.getElementById('btn-clear-slots')!.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.clearSlots();
    });
    document.getElementById('btn-skip-term')!.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.advanceToNextWord(true);
    });
    this.slotRootEl.addEventListener('click', () => {
      if (this.slottedRootId) {
        this.slottedRootId = null;
        this.audio.play('ui_click');
        this.renderCrucibleSlots();
        this.renderMorphemeTrays();
      }
    });
    this.slotAffixEl.addEventListener('click', () => {
      if (this.slottedAffixId) {
        this.slottedAffixId = null;
        this.audio.play('ui_click');
        this.renderCrucibleSlots();
        this.renderMorphemeTrays();
      }
    });

    // Discovery actions
    document.getElementById('btn-next-term')!.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.advanceToNextWord(false);
    });
    document.getElementById('btn-view-atlas-from-forge')!.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.renderer.atlasFilterChapter = this.currentChapterId;
      if (this.currentWordId) {
        this.renderer.selectedAtlasNodeId = this.currentWordId;
      }
      this.setMode('atlas');
    });
    document.getElementById('btn-go-excavate')!.addEventListener('click', () => {
      this.audio.play('ui_click');
      const chEx = EXCERPTS.find((e) => e.chapterId === this.currentChapterId);
      if (chEx) this.currentExcerptId = chEx.id;
      this.setMode('excavate');
    });
    document.getElementById('btn-next-chapter')!.addEventListener('click', () => {
      this.audio.play('ui_click');
      const idx = CHAPTERS.findIndex((c) => c.id === this.currentChapterId);
      const next = CHAPTERS[(idx + 1) % CHAPTERS.length];
      this.selectChapter(next.id, true);
    });

    // Global pointer handlers for drag-and-drop
    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    window.addEventListener('pointercancel', () => this.cancelDrag());

    // Atlas canvas interaction
    this.canvas.addEventListener('pointermove', (e) => {
      if (this.mode !== 'atlas' || this.screen !== 'playing') return;
      const hit = this.renderer.hitTestAtlas(e.clientX, e.clientY);
      this.renderer.hoveredAtlasNodeId = hit ? hit.id : null;
      this.canvas.style.cursor = hit ? 'pointer' : 'default';
    });
    this.canvas.addEventListener('click', (e) => {
      if (this.mode !== 'atlas' || this.screen !== 'playing') return;
      const hit = this.renderer.hitTestAtlas(e.clientX, e.clientY);
      if (hit) {
        this.audio.unlockAndStartBgm();
        this.audio.play('ui_click');
        this.renderer.selectedAtlasNodeId = hit.id;
        this.renderAtlasFolio(hit.type, hit.id);
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;
      if (e.key === '1') this.setMode('forge');
      else if (e.key === '2') this.setMode('atlas');
      else if (e.key === '3') this.setMode('excavate');
      else if (e.key === 'Escape' && this.mode === 'forge') this.clearSlots();
      else if ((e.key === 'Enter' || e.key === ' ') && this.mode === 'forge' && this.showingDiscovery) {
        e.preventDefault();
        this.advanceToNextWord(false);
      } else if (e.key.toLowerCase() === 'm') {
        this.audio.toggleMute();
        this.updateMuteButton();
        this.saveNow();
      }
    });
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.audio.unlockAndStartBgm();
    this.audio.play('ui_click');
    this.titleOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('hidden');
    this.setMode('forge');
    this.syncRendererState();
    requestAnimationFrame(() => this.syncCrucibleCenter());
  }

  public setMode(mode: GameMode): void {
    this.mode = mode;
    document.querySelectorAll<HTMLButtonElement>('.mode-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    this.viewForge.classList.toggle('hidden', mode !== 'forge');
    this.viewAtlas.classList.toggle('hidden', mode !== 'atlas');
    this.viewExcavate.classList.toggle('hidden', mode !== 'excavate');

    if (mode === 'forge') {
      this.renderForgeView();
      requestAnimationFrame(() => this.syncCrucibleCenter());
    } else if (mode === 'atlas') {
      this.renderAtlasFilters();
      if (this.renderer.selectedAtlasNodeId) {
        const isRoot = ROOT_MAP.has(this.renderer.selectedAtlasNodeId);
        this.renderAtlasFolio(isRoot ? 'root' : 'word', this.renderer.selectedAtlasNodeId);
      } else {
        this.renderAtlasFolio('root', ROOTS[0].id);
      }
    } else if (mode === 'excavate') {
      this.renderExcerptTabs();
      this.renderCurrentExcerpt();
    }

    this.syncRendererState();
  }

  public selectChapter(chapterId: string, playFx = true): void {
    if (!CHAPTER_MAP.has(chapterId)) return;
    this.currentChapterId = chapterId;
    this.showingDiscovery = false;
    this.clearSlots(false);

    const chWords = getWordsForChapter(chapterId);
    const nextUnforged = chWords.find((w) => !this.forgedIds.has(w.id));
    this.currentWordId = nextUnforged ? nextUnforged.id : chWords[0]?.id ?? null;

    if (playFx) {
      this.audio.play('ui_click');
      this.saveNow();
    }
    this.renderForgeView();
    this.syncRendererState();
  }

  private renderForgeView(): void {
    this.renderChapterStrip();
    const chWords = getWordsForChapter(this.currentChapterId);
    const allChapterForged = chWords.every((w) => this.forgedIds.has(w.id));

    if (!this.currentWordId || !chWords.some((w) => w.id === this.currentWordId)) {
      const next = chWords.find((w) => !this.forgedIds.has(w.id)) ?? chWords[0];
      this.currentWordId = next?.id ?? null;
    }

    const target = this.currentWordId ? WORD_MAP.get(this.currentWordId) : null;
    const ch = CHAPTER_MAP.get(this.currentChapterId)!;

    if (allChapterForged && !this.showingDiscovery) {
      this.defPosEl.textContent = `CHAPTER ${ch.roman}`;
      this.defCounterEl.textContent = `${chWords.length}/${chWords.length} FORGED`;
      this.defTextEl.textContent = `All ${chWords.length} terms in ${ch.title} have been forged into your constellation.`;
      this.cruciblePanelEl.classList.add('hidden');
      this.discoveryCardEl.classList.add('hidden');
      this.chapterCompleteCardEl.classList.remove('hidden');
      this.chapterCompleteTitleEl.textContent = ch.title;
    } else if (target) {
      const idx = chWords.findIndex((w) => w.id === target.id);
      this.defPosEl.textContent = target.pos;
      this.defCounterEl.textContent = `TERM ${idx + 1} OF ${chWords.length}`;
      this.defTextEl.textContent = target.definition;

      this.chapterCompleteCardEl.classList.add('hidden');
      this.cruciblePanelEl.classList.toggle('hidden', this.showingDiscovery);
      this.discoveryCardEl.classList.toggle('hidden', !this.showingDiscovery);
    }

    this.renderCrucibleSlots();
    this.renderMorphemeTrays();
    requestAnimationFrame(() => this.syncCrucibleCenter());
  }

  private renderChapterStrip(): void {
    this.forgeChaptersEl.innerHTML = '';
    for (const ch of CHAPTERS) {
      const chWords = getWordsForChapter(ch.id);
      const done = chWords.filter((w) => this.forgedIds.has(w.id)).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chapter-pill${ch.id === this.currentChapterId ? ' active' : ''}`;
      btn.innerHTML = `<span>${ch.roman}. ${ch.title}</span><span class="ch-count">${done}/${chWords.length}</span>`;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.selectChapter(ch.id, true);
      });
      this.forgeChaptersEl.appendChild(btn);
    }
  }

  private renderCrucibleSlots(): void {
    const root = this.slottedRootId ? ROOT_MAP.get(this.slottedRootId) : null;
    const affix = this.slottedAffixId ? AFFIX_MAP.get(this.slottedAffixId) : null;

    this.slotRootEl.classList.toggle('filled', Boolean(root));
    this.slotRootValEl.textContent = root ? root.label : 'Drag or Tap Root';
    this.slotRootGlossEl.textContent = root ? root.meaning : 'Latin / Greek core';

    this.slotAffixEl.classList.toggle('filled', Boolean(affix));
    this.slotAffixValEl.textContent = affix ? affix.shortTag : 'Drag or Tap Affix';
    this.slotAffixGlossEl.textContent = affix ? affix.meaning : 'Nuance modifier';
  }

  private renderMorphemeTrays(): void {
    const ch = CHAPTER_MAP.get(this.currentChapterId);
    if (!ch) return;

    this.trayRootsEl.innerHTML = '';
    for (const rootId of ch.rootIds) {
      const root = ROOT_MAP.get(rootId);
      if (!root) continue;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `morpheme-node root-node${this.slottedRootId === root.id ? ' selected' : ''}`;
      el.innerHTML = `<span class="node-token">${root.label}</span><span class="node-meaning">${root.meaning}</span>`;
      el.addEventListener('pointerdown', (e) => this.beginDrag(e, 'root', root.id, root.label));
      this.trayRootsEl.appendChild(el);
    }

    this.trayAffixesEl.innerHTML = '';
    for (const affixId of ch.affixIds) {
      const affix = AFFIX_MAP.get(affixId);
      if (!affix) continue;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `morpheme-node affix-node${this.slottedAffixId === affix.id ? ' selected' : ''}`;
      el.innerHTML = `<span class="node-token">${affix.shortTag}</span><span class="node-meaning">${affix.meaning}</span>`;
      el.addEventListener('pointerdown', (e) => this.beginDrag(e, 'affix', affix.id, affix.shortTag));
      this.trayAffixesEl.appendChild(el);
    }
  }

  private beginDrag(e: PointerEvent, kind: 'root' | 'affix', id: string, label: string): void {
    if (this.showingDiscovery) return;
    this.audio.unlockAndStartBgm();
    this.audio.play('pickup');
    this.dragState = {
      kind,
      id,
      label,
      startX: e.clientX,
      startY: e.clientY,
      curX: e.clientX,
      curY: e.clientY,
      moved: false,
    };
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.dragState) return;
    const dx = e.clientX - this.dragState.startX;
    const dy = e.clientY - this.dragState.startY;
    if (!this.dragState.moved && dx * dx + dy * dy > 36) {
      this.dragState.moved = true;
      this.dragGhostEl.textContent = this.dragState.label;
      this.dragGhostEl.classList.remove('hidden');
    }
    this.dragState.curX = e.clientX;
    this.dragState.curY = e.clientY;

    if (this.dragState.moved) {
      this.dragGhostEl.style.left = `${e.clientX}px`;
      this.dragGhostEl.style.top = `${e.clientY}px`;
      this.renderer.dragTether = {
        fromX: this.dragState.startX,
        fromY: this.dragState.startY,
        toX: e.clientX,
        toY: e.clientY,
        color: this.dragState.kind === 'root' ? '#F7D57E' : '#D99B52',
      };

      const targetSlot = this.dragState.kind === 'root' ? this.slotRootEl : this.slotAffixEl;
      const isOver = this.isPointInsideElement(e.clientX, e.clientY, this.cruciblePanelEl);
      targetSlot.classList.toggle('drag-over', isOver);
    }
  }

  private onPointerUp(e: PointerEvent): void {
    if (!this.dragState) return;
    const state = this.dragState;
    this.cancelDrag();

    // Either a clean tap/click OR dropped over the crucible panel
    const droppedOnCrucible = !state.moved || this.isPointInsideElement(e.clientX, e.clientY, this.cruciblePanelEl);
    if (droppedOnCrucible) {
      this.slotMorpheme(state.kind, state.id);
    }
  }

  private cancelDrag(): void {
    this.dragState = null;
    this.dragGhostEl.classList.add('hidden');
    this.renderer.dragTether = null;
    this.slotRootEl.classList.remove('drag-over');
    this.slotAffixEl.classList.remove('drag-over');
  }

  private isPointInsideElement(x: number, y: number, el: HTMLElement): boolean {
    const r = el.getBoundingClientRect();
    return x >= r.left - 18 && x <= r.right + 18 && y >= r.top - 18 && y <= r.bottom + 18;
  }

  private slotMorpheme(kind: 'root' | 'affix', id: string): void {
    if (this.showingDiscovery) return;
    this.hideShadowHint();

    if (kind === 'root') {
      this.slottedRootId = id;
    } else {
      this.slottedAffixId = id;
    }
    this.audio.play('slot');
    this.renderCrucibleSlots();
    this.renderMorphemeTrays();

    if (this.slottedRootId && this.slottedAffixId) {
      if (this.fuseTimer !== null) window.clearTimeout(this.fuseTimer);
      const rId = this.slottedRootId;
      const aId = this.slottedAffixId;
      this.fuseTimer = window.setTimeout(() => {
        this.fuseTimer = null;
        this.attemptFuse(rId, aId);
      }, 170);
    }
  }

  public attemptFuse(rootId: string, affixId: string): { success: boolean; hint?: string } {
    const target = this.currentWordId ? WORD_MAP.get(this.currentWordId) : null;
    if (!target) return { success: false, hint: 'No active target term.' };

    if (rootId === target.rootId && affixId === target.affixId) {
      // SUCCESS!
      const alreadyForged = this.forgedIds.has(target.id);
      this.forgedIds.add(target.id);
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      if (!alreadyForged) {
        this.score += 100 + Math.min(50, (this.streak - 1) * 10);
      }

      this.showingDiscovery = true;
      this.audio.play('forge_success');
      this.syncCrucibleCenter();
      this.renderer.triggerGoldBurst(this.renderer.crucibleCenter.x, this.renderer.crucibleCenter.y, 40);
      this.renderer.triggerConstellationSnap(target.id);

      this.discoveryWordEl.textContent = target.word;
      this.discoveryFormulaEl.textContent = target.formula;
      this.discoveryNoteEl.textContent = `${target.etymologyNote} “${target.exampleSentence}”`;

      this.clearSlots(false);
      this.updateHudStats();
      this.syncRendererState();
      this.renderForgeView();
      this.saveNow();

      navigator.vibrate?.(18);
      return { success: true };
    }

    // MISTAKEN FUSION -> Subtle Shadow Hint
    this.streak = 0;
    this.audio.play('shadow_hint');
    this.syncCrucibleCenter();
    this.renderer.triggerShadowPulse(this.renderer.crucibleCenter.x, this.renderer.crucibleCenter.y);

    const chosenRoot = ROOT_MAP.get(rootId);
    const targetRoot = ROOT_MAP.get(target.rootId);
    const chosenAffix = AFFIX_MAP.get(affixId);
    const targetAffix = AFFIX_MAP.get(target.affixId);

    let hint = '';
    if (rootId !== target.rootId && chosenRoot && targetRoot) {
      hint = `Shadow Hint: “${chosenRoot.label}” means "${chosenRoot.meaning}", whereas this definition centers on "${targetRoot.meaning}".`;
      this.shakeSlot(this.slotRootEl);
      this.slottedRootId = null;
    } else if (chosenAffix && targetAffix) {
      hint = `Shadow Hint: Your root “${targetRoot?.label}” is right! However, “${chosenAffix.shortTag}” signals "${chosenAffix.meaning}"—look for an affix expressing "${targetAffix.meaning}".`;
      this.shakeSlot(this.slotAffixEl);
      this.slottedAffixId = null;
    }

    this.showShadowHint(hint);
    this.renderCrucibleSlots();
    this.renderMorphemeTrays();
    return { success: false, hint };
  }

  private shakeSlot(el: HTMLElement): void {
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }

  private showShadowHint(text: string): void {
    this.shadowHintEl.textContent = text;
    this.shadowHintEl.classList.remove('hidden');
  }

  private hideShadowHint(): void {
    this.shadowHintEl.classList.add('hidden');
  }

  private clearSlots(hideHint = true): void {
    if (this.fuseTimer !== null) {
      window.clearTimeout(this.fuseTimer);
      this.fuseTimer = null;
    }
    this.slottedRootId = null;
    this.slottedAffixId = null;
    if (hideHint) this.hideShadowHint();
    this.renderCrucibleSlots();
    this.renderMorphemeTrays();
  }

  private advanceToNextWord(allowWrapToForged: boolean): void {
    this.showingDiscovery = false;
    this.clearSlots(true);

    const chWords = getWordsForChapter(this.currentChapterId);
    const curIdx = chWords.findIndex((w) => w.id === this.currentWordId);

    // Prefer next unforged word in this chapter
    for (let offset = 1; offset <= chWords.length; offset++) {
      const candidate = chWords[(curIdx + offset) % chWords.length];
      if (!this.forgedIds.has(candidate.id)) {
        this.currentWordId = candidate.id;
        this.renderForgeView();
        return;
      }
    }

    if (allowWrapToForged && chWords.length > 0) {
      this.currentWordId = chWords[(curIdx + 1) % chWords.length].id;
    }
    this.renderForgeView();
  }

  /* ==================== CONSTELLATION ATLAS ==================== */
  private renderAtlasFilters(): void {
    this.atlasFiltersEl.innerHTML = '';
    const items: Array<{ id: string | 'all'; label: string }> = [
      { id: 'all', label: 'All Constellations' },
      ...CHAPTERS.map((c) => ({ id: c.id, label: `${c.roman}. ${c.title}` })),
    ];

    for (const item of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chapter-pill${this.renderer.atlasFilterChapter === item.id ? ' active' : ''}`;
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        this.audio.play('ui_click');
        this.renderer.atlasFilterChapter = item.id;
        this.renderAtlasFilters();
      });
      this.atlasFiltersEl.appendChild(btn);
    }
  }

  private renderAtlasFolio(type: 'root' | 'word', id: string): void {
    this.folioCognatesEl.innerHTML = '';
    this.folioActionsEl.innerHTML = '';

    if (type === 'root') {
      const root = ROOT_MAP.get(id);
      if (!root) return;
      const related = WORDS.filter((w) => w.rootId === root.id || w.secondaryRootId === root.id);
      this.folioTitleEl.textContent = `Root: ${root.label.toUpperCase()}`;
      this.folioMetaEl.textContent = `${root.origin} · "${root.meaning}"`;
      this.folioBodyEl.textContent = `This stellar root anchors ${related.length} academic cognates. Select a word star below or on the chart to examine its formation.`;

      for (const w of related) {
        const forged = this.forgedIds.has(w.id);
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `cognate-chip${forged ? '' : ' locked'}`;
        chip.textContent = forged ? `✦ ${w.word}` : '???';
        chip.addEventListener('click', () => {
          this.audio.play('ui_click');
          this.renderer.selectedAtlasNodeId = w.id;
          this.renderAtlasFolio('word', w.id);
        });
        this.folioCognatesEl.appendChild(chip);
      }

      const jumpBtn = document.createElement('button');
      jumpBtn.type = 'button';
      jumpBtn.className = 'btn-gold-sm';
      jumpBtn.textContent = 'Forge This Family →';
      jumpBtn.addEventListener('click', () => {
        this.selectChapter(root.chapterId, true);
        this.setMode('forge');
      });
      this.folioActionsEl.appendChild(jumpBtn);
    } else {
      const word = WORD_MAP.get(id);
      if (!word) return;
      const forged = this.forgedIds.has(word.id);
      const ch = CHAPTER_MAP.get(word.chapterId);

      if (forged) {
        this.folioTitleEl.textContent = word.word;
        this.folioMetaEl.textContent = `${word.pos} · ${word.formula}`;
        this.folioBodyEl.textContent = `${word.definition} ${word.etymologyNote} “${word.exampleSentence}”`;
      } else {
        this.folioTitleEl.textContent = 'Unforged Star';
        this.folioMetaEl.textContent = `${word.pos} · Chapter ${ch?.roman ?? ''}`;
        this.folioBodyEl.textContent = `Definition clue: "${word.definition}" Forge this term in ${ch?.title ?? 'the Word Forge'} to illuminate its constellation beam.`;
        const jumpBtn = document.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.className = 'btn-gold-sm';
        jumpBtn.textContent = 'Forge Now →';
        jumpBtn.addEventListener('click', () => {
          this.selectChapter(word.chapterId, true);
          this.currentWordId = word.id;
          this.setMode('forge');
        });
        this.folioActionsEl.appendChild(jumpBtn);
      }
    }
  }

  /* ==================== EXCERPT EXCAVATION ==================== */
  private renderExcerptTabs(): void {
    this.excerptTabsEl.innerHTML = '';
    for (const ex of EXCERPTS) {
      const solvedCount = ex.targets.filter((t) => this.excavatedIds.has(t.id)).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chapter-pill${ex.id === this.currentExcerptId ? ' active' : ''}`;
      btn.innerHTML = `<span>${ex.title}</span><span class="ch-count">${solvedCount}/${ex.targets.length}</span>`;
      btn.addEventListener('click', () => {
        this.audio.play('ui_click');
        this.currentExcerptId = ex.id;
        this.activeTargetId = null;
        this.rootStepSolved = false;
        this.renderExcerptTabs();
        this.renderCurrentExcerpt();
      });
      this.excerptTabsEl.appendChild(btn);
    }
  }

  private renderCurrentExcerpt(): void {
    const excerpt: ExcerptEntry = EXCERPTS.find((e) => e.id === this.currentExcerptId) ?? EXCERPTS[0];
    this.passageDisciplineEl.textContent = excerpt.discipline.toUpperCase();
    this.passageSourceEl.textContent = excerpt.sourceLabel;
    this.passageTitleEl.textContent = excerpt.title;

    // Parse [[word]] tokens into interactive highlighted spans
    this.passageTextEl.innerHTML = '';
    const parts = excerpt.text.split(/(\[\[[^\]]+\]\])/g);
    for (const part of parts) {
      const match = part.match(/^\[\[(.+)\]\]$/);
      if (match) {
        const wordText = match[1];
        const target = excerpt.targets.find((t) => t.word.toLowerCase() === wordText.toLowerCase());
        if (target) {
          const solved = this.excavatedIds.has(target.id);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `excerpt-word-btn${solved ? ' solved' : ''}${this.activeTargetId === target.id ? ' active' : ''}`;
          btn.textContent = solved ? `${wordText} ✦` : wordText;
          btn.addEventListener('click', () => {
            this.audio.unlockAndStartBgm();
            this.audio.play('ui_click');
            this.selectExcerptTarget(target);
          });
          this.passageTextEl.appendChild(btn);
          continue;
        }
      }
      this.passageTextEl.appendChild(document.createTextNode(part));
    }

    // Auto-select first unsolved target if none selected
    if (!this.activeTargetId || !excerpt.targets.some((t) => t.id === this.activeTargetId)) {
      const firstUnsolved = excerpt.targets.find((t) => !this.excavatedIds.has(t.id)) ?? excerpt.targets[0];
      if (firstUnsolved) {
        this.selectExcerptTarget(firstUnsolved);
      }
    } else {
      const cur = excerpt.targets.find((t) => t.id === this.activeTargetId);
      if (cur) this.renderAnalyzer(cur);
    }
  }

  private selectExcerptTarget(target: ExcerptWordTarget): void {
    this.activeTargetId = target.id;
    this.rootStepSolved = this.excavatedIds.has(target.id);
    this.analyzerHintEl.classList.add('hidden');
    this.renderCurrentExcerptHighlight();
    this.renderAnalyzer(target);
  }

  private renderCurrentExcerptHighlight(): void {
    const excerpt = EXCERPTS.find((e) => e.id === this.currentExcerptId);
    if (!excerpt) return;
    this.passageTextEl.querySelectorAll<HTMLButtonElement>('.excerpt-word-btn').forEach((btn) => {
      const clean = btn.textContent?.replace(/\s*✦$/, '').trim().toLowerCase();
      const t = excerpt.targets.find((item) => item.word.toLowerCase() === clean);
      if (t) {
        btn.classList.toggle('active', t.id === this.activeTargetId);
        btn.classList.toggle('solved', this.excavatedIds.has(t.id));
        btn.textContent = this.excavatedIds.has(t.id) ? `${t.word} ✦` : t.word;
      }
    });
  }

  private renderAnalyzer(target: ExcerptWordTarget): void {
    const solved = this.excavatedIds.has(target.id);
    this.analyzerWordEl.textContent = target.word;

    if (solved) {
      this.analyzerPromptEl.textContent = 'Excavation complete! This academic term is illuminated in your scholarly archive.';
      this.analyzerStepRootEl.classList.add('hidden');
      this.analyzerStepMeaningEl.classList.add('hidden');
      this.analyzerHintEl.classList.add('hidden');
      this.analyzerResultEl.textContent = `✦ ${target.breakdown}`;
      this.analyzerResultEl.classList.remove('hidden');
      return;
    }

    this.analyzerResultEl.classList.add('hidden');
    this.analyzerPromptEl.textContent = 'Dissect the highlighted word by identifying its classical root, then choose its contextual meaning.';

    // Step 1: Root Choices
    this.analyzerStepRootEl.classList.remove('hidden');
    this.analyzerRootChoicesEl.innerHTML = '';
    for (const rId of target.rootChoices) {
      const root = ROOT_MAP.get(rId);
      if (!root) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-btn${this.rootStepSolved && rId === target.rootId ? ' correct' : ''}`;
      btn.textContent = `${root.label} — "${root.meaning}"`;
      btn.disabled = this.rootStepSolved;
      btn.addEventListener('click', () => {
        if (rId === target.rootId) {
          this.rootStepSolved = true;
          this.audio.play('slot');
          this.analyzerHintEl.classList.add('hidden');
          this.renderAnalyzer(target);
        } else {
          this.audio.play('shadow_hint');
          this.analyzerHintEl.textContent = `Shadow Hint: Look closely inside “${target.word}” — "${root.label}" (${root.meaning}) is not the core root here.`;
          this.analyzerHintEl.classList.remove('hidden');
        }
      });
      this.analyzerRootChoicesEl.appendChild(btn);
    }

    // Step 2: Contextual Meaning
    this.analyzerStepMeaningEl.classList.toggle('hidden', !this.rootStepSolved);
    if (this.rootStepSolved) {
      this.analyzerMeaningChoicesEl.innerHTML = '';
      target.meaningChoices.forEach((choice, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.textContent = choice;
        btn.addEventListener('click', () => {
          if (idx === target.correctMeaningIndex) {
            this.excavatedIds.add(target.id);
            this.score += 150;
            this.audio.play('excavate_unlock');
            this.renderer.triggerGoldBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, 36);
            this.updateHudStats();
            this.renderExcerptTabs();
            this.renderCurrentExcerptHighlight();
            this.renderAnalyzer(target);
            this.saveNow();
          } else {
            this.audio.play('shadow_hint');
            const root = ROOT_MAP.get(target.rootId);
            this.analyzerHintEl.textContent = `Shadow Hint: Remember that "${root?.label}" means "${root?.meaning}". Re-read the surrounding sentence for context clues.`;
            this.analyzerHintEl.classList.remove('hidden');
          }
        });
        this.analyzerMeaningChoicesEl.appendChild(btn);
      });
    }
  }

  /* ==================== HUD & LOOP ==================== */
  private updateHudStats(): void {
    this.hudScore.textContent = String(this.score);
    this.hudProgress.textContent = `${this.forgedIds.size}/${WORDS.length}`;
  }

  private updateMuteButton(): void {
    const muted = this.audio.isMuted();
    this.btnMute.classList.toggle('muted', muted);
    this.btnMute.setAttribute('aria-pressed', String(muted));
  }

  private syncCrucibleCenter(): void {
    const rect = this.cruciblePanelEl.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      this.renderer.crucibleCenter = {
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
        radius: Math.min(rect.width * 0.28, 108),
      };
    } else {
      this.renderer.crucibleCenter = {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.48,
        radius: 96,
      };
    }
  }

  private syncRendererState(): void {
    this.renderer.screen = this.screen;
    this.renderer.mode = this.mode;
    this.renderer.chapterId = this.currentChapterId;
    this.renderer.forgedIds = this.forgedIds;
  }

  private startLoop(): void {
    const tick = (ts: number) => {
      if (!this.lastTs) this.lastTs = ts;
      const dt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      if (!this.paused) {
        this.renderer.update(dt);
        this.renderer.render();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return {
          screen: self.screen,
          mode: self.mode,
          score: self.score,
          lives: 3,
          streak: self.streak,
          forgedCount: self.forgedIds.size,
          totalWords: WORDS.length,
          excavatedCount: self.excavatedIds.size,
          totalExcavations: self.totalExcavationTargets,
          chapterId: self.currentChapterId,
          currentTargetWord: self.currentWordId,
          player: {
            x: Math.round(self.renderer.crucibleCenter.x),
            y: Math.round(self.renderer.crucibleCenter.y),
            slottedRoot: self.slottedRootId,
            slottedAffix: self.slottedAffixId,
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.renderer.update(dt);
        }
        self.renderer.render();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startGame() {
        self.startGame();
      },
      setMode(mode: GameMode) {
        self.setMode(mode);
      },
      selectChapter(chapterId: string) {
        self.selectChapter(chapterId, false);
      },
      attemptFuse(rootId: string, affixId: string) {
        return self.attemptFuse(rootId, affixId);
      },
    };
  }
}

new LexiconStarforgeApp();
