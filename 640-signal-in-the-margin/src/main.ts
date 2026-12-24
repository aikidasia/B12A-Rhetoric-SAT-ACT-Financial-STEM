import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { ManuscriptAudio } from './audio';
import { ManuscriptFxCanvas, type LinkAnchor } from './fxCanvas';
import { CATEGORIES, CATEGORY_ORDER, MANUSCRIPTS } from './manuscripts';
import type {
  GameHandle,
  GameScreen,
  GameStateSnapshot,
  ManuscriptDef,
  PhraseSegment,
  PlacedTag,
  PlaySubPhase,
  TagCategory,
} from './types';

const TAG_BUDGET = 8;
const WRONG_CATEGORY_PENALTY = 12;
const FILLER_PENALTY = 15;
const MIN_PUBLISH_STRENGTH = 55;
const STORAGE_KEY = 'signal_in_the_margin_save_v1';

interface SavedProgress {
  publishedIds: string[];
  bestScore: number;
}

class SignalInTheMarginGame {
  private root: HTMLElement;
  private fx: ManuscriptFxCanvas;
  private audio: ManuscriptAudio;

  private screen: GameScreen = 'title';
  private phase: PlaySubPhase = 'annotate';
  private manuscriptIndex = 0;
  private activeCategory: TagCategory = 'claim';
  private activeSlotCategory: TagCategory = 'claim';
  private placedTags = new Map<string, PlacedTag>();
  private tagHistory: Array<{ isCorrect: boolean }> = [];
  private linkedSlots: Partial<Record<TagCategory, string>> = {};
  private claimStrength = 100;
  private score = 0;
  private publishedIds = new Set<string>();
  private bestScore = 0;

  private feedbackText = 'Select a luminous margin tab above, then click or tap high-signal phrases in the text.';
  private feedbackTone: 'info' | 'good' | 'bad' = 'info';
  private shakingPhraseId: string | null = null;
  private paused = false;
  private rafId = 0;
  private lastTs = 0;

  constructor(root: HTMLElement, canvas: HTMLCanvasElement) {
    this.root = root;
    this.fx = new ManuscriptFxCanvas(canvas);
    this.audio = new ManuscriptAudio();

    this.loadSavedProgress();
    this.bindGlobalEvents();
    this.registerWindowHandle();
    this.render();
    this.startLoop();
  }

  private async loadSavedProgress(): Promise<void> {
    try {
      const saved = await loadState<SavedProgress>(STORAGE_KEY, {
        publishedIds: [],
        bestScore: 0,
      });
      if (saved && Array.isArray(saved.publishedIds)) {
        saved.publishedIds.forEach((id) => this.publishedIds.add(id));
      }
      if (saved && typeof saved.bestScore === 'number') {
        this.bestScore = saved.bestScore;
      }
    } catch {
      // Safe fallback
    }
  }

  private persistProgress(): void {
    saveState<SavedProgress>(STORAGE_KEY, {
      publishedIds: Array.from(this.publishedIds),
      bestScore: this.bestScore,
    }).catch(() => {
      // Ignore storage failures
    });
  }

  private get manuscript(): ManuscriptDef {
    return MANUSCRIPTS[this.manuscriptIndex];
  }

  private get tagsUsed(): number {
    return this.tagHistory.length;
  }

  private get tagsRemaining(): number {
    return Math.max(0, TAG_BUDGET - this.tagsUsed);
  }

  private getValidTagsByCategory(cat: TagCategory): PlacedTag[] {
    const list: PlacedTag[] = [];
    for (const tag of this.placedTags.values()) {
      if (tag.isCorrect && tag.chosenCategory === cat) {
        list.push(tag);
      }
    }
    return list;
  }

  private get validTagsCount(): number {
    let n = 0;
    for (const tag of this.placedTags.values()) {
      if (tag.isCorrect) n++;
    }
    return n;
  }

  private get misappliedCount(): number {
    let n = 0;
    for (const tag of this.placedTags.values()) {
      if (!tag.isCorrect) n++;
    }
    return n;
  }

  private get hasAllFourCategories(): boolean {
    return CATEGORY_ORDER.every((cat) => this.getValidTagsByCategory(cat).length > 0);
  }

  private get linkedSlotsCount(): number {
    return CATEGORY_ORDER.filter((cat) => Boolean(this.linkedSlots[cat])).length;
  }

  private findPhraseById(phraseId: string): PhraseSegment | null {
    for (const para of this.manuscript.paragraphs) {
      for (const seg of para) {
        if (seg.id === phraseId) return seg;
      }
    }
    return null;
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playRustle();
    this.screen = 'playing';
    this.phase = 'annotate';
    this.render();
  }

  public selectCategory(cat: TagCategory): void {
    this.audio.unlockAndStartBgm();
    if (this.activeCategory !== cat) {
      this.activeCategory = cat;
      this.audio.playTab();
      this.render();
    }
  }

  public tagPhrase(phraseId: string): boolean {
    this.audio.unlockAndStartBgm();
    if (this.screen !== 'playing' || this.phase !== 'annotate') return false;
    if (this.tagsRemaining <= 0) return false;
    if (this.placedTags.has(phraseId)) return false;

    const seg = this.findPhraseById(phraseId);
    if (!seg || !seg.id) return false;

    const chosen = this.activeCategory;
    const expected = seg.expected ?? null;
    const isCorrect = expected !== null && expected === chosen;
    const penalty = isCorrect ? 0 : expected === null ? FILLER_PENALTY : WRONG_CATEGORY_PENALTY;

    if (penalty > 0) {
      this.claimStrength = Math.max(15, this.claimStrength - penalty);
    }

    const placed: PlacedTag = {
      phraseId,
      chosenCategory: chosen,
      expectedCategory: expected,
      isCorrect,
      penalty,
      snippet: seg.snippet || seg.text,
    };

    this.placedTags.set(phraseId, placed);
    this.tagHistory.push({ isCorrect });

    // Spawn particle burst at phrase coordinates
    const el = document.querySelector(`[data-phrase-id="${phraseId}"]`);
    if (el) {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      this.fx.spawnTagBurst(cx, cy, isCorrect ? CATEGORIES[chosen].color : '#e04f5f', isCorrect);
    }

    if (isCorrect) {
      this.score += 125;
      this.audio.playTagGood();
      this.feedbackTone = 'good';
      this.feedbackText = seg.signalNote || `Strong signal tagged under ${CATEGORIES[chosen].label}.`;
      this.shakingPhraseId = null;

      // Auto-select next uncollected category for smooth flow if this category now has 2 tags
      if (this.getValidTagsByCategory(chosen).length >= 2) {
        const nextMissing = CATEGORY_ORDER.find((c) => this.getValidTagsByCategory(c).length === 0);
        if (nextMissing) {
          this.activeCategory = nextMissing;
        }
      }
    } else {
      this.audio.playTagBad();
      this.feedbackTone = 'bad';
      this.shakingPhraseId = phraseId;
      if (expected === null) {
        this.feedbackText = `${seg.fillerNote || 'Low-signal filler.'} (-${penalty}% Claim Strength)`;
      } else {
        this.feedbackText = `Misapplied tag: this is ${CATEGORIES[expected].label}, not ${CATEGORIES[chosen].label}. (-${penalty}% Claim Strength)`;
      }
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(18);
      }
    }

    // Check budget exhaustion
    if (this.tagsRemaining === 0) {
      if (this.hasAllFourCategories && this.claimStrength >= MIN_PUBLISH_STRENGTH) {
        this.phase = 'link';
        this.activeSlotCategory = CATEGORY_ORDER.find((c) => !this.linkedSlots[c]) || 'claim';
        this.feedbackTone = 'info';
        this.feedbackText = 'Tag budget complete! Link your 4 evidence categories into the Analytical Claim.';
        this.audio.playRustle();
      } else {
        this.phase = 'weakened';
        this.feedbackTone = 'bad';
        this.feedbackText =
          this.claimStrength < MIN_PUBLISH_STRENGTH
            ? 'Too many misapplied tags weakened your analytical claim below publication standard.'
            : 'Tag budget exhausted without capturing all 4 close-reading signals.';
      }
    } else if (this.hasAllFourCategories && this.phase === 'annotate') {
      // Hint that the linker is unlocked
      if (isCorrect) {
        this.feedbackText = `${seg.signalNote || 'Strong signal!'} All 4 lenses ready — draft your claim anytime or tag remaining signals.`;
      }
    }

    this.syncFxLinks();
    this.render();
    return isCorrect;
  }

  public openLinker(): void {
    this.audio.unlockAndStartBgm();
    if (this.screen !== 'playing') return;
    if (!this.hasAllFourCategories) return;
    this.phase = 'link';
    this.activeSlotCategory = CATEGORY_ORDER.find((c) => !this.linkedSlots[c]) || 'claim';
    this.audio.playRustle();
    this.feedbackTone = 'info';
    this.feedbackText = 'Click or tap your tagged evidence below to link each clause into the Analytical Claim.';
    this.syncFxLinks();
    this.render();
  }

  public openAnnotate(): void {
    this.audio.unlockAndStartBgm();
    if (this.screen !== 'playing' || this.phase === 'published') return;
    if (this.tagsRemaining === 0 && !this.hasAllFourCategories) return;
    this.phase = 'annotate';
    this.audio.playTab();
    this.syncFxLinks();
    this.render();
  }

  public linkEvidence(phraseId: string): boolean {
    this.audio.unlockAndStartBgm();
    if (this.screen !== 'playing' || this.phase !== 'link') return false;
    const tag = this.placedTags.get(phraseId);
    if (!tag || !tag.isCorrect) return false;

    const cat = tag.chosenCategory;
    this.linkedSlots[cat] = phraseId;
    this.audio.playSlotLink();

    // Advance active slot highlight to next empty slot
    const nextEmpty = CATEGORY_ORDER.find((c) => !this.linkedSlots[c]);
    if (nextEmpty) {
      this.activeSlotCategory = nextEmpty;
    } else {
      this.feedbackTone = 'good';
      this.feedbackText = 'All 4 evidence threads linked! Submit your analytical paragraph for publication.';
    }

    this.syncFxLinks();
    this.render();
    return true;
  }

  public submitClaim(): boolean {
    this.audio.unlockAndStartBgm();
    if (this.screen !== 'playing' || this.phase !== 'link') return false;
    if (this.linkedSlotsCount < 4) return false;

    if (this.claimStrength < MIN_PUBLISH_STRENGTH) {
      this.phase = 'weakened';
      this.audio.playTagBad();
      this.render();
      return false;
    }

    this.phase = 'published';
    const bonus = Math.round(this.claimStrength * 5) + this.validTagsCount * 50;
    this.score += bonus;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
    }
    this.publishedIds.add(this.manuscript.id);
    this.persistProgress();

    this.audio.playGoldenSeal();
    this.feedbackTone = 'good';
    this.feedbackText = 'Publication-Ready! Your analytical claim has been stamped with the Golden Seal.';
    this.syncFxLinks();
    this.render();

    // Trigger golden seal particle burst over the margin panel
    requestAnimationFrame(() => {
      const sealEl = document.querySelector('.seal-medallion-wrap') || document.querySelector('.margin-panel');
      if (sealEl) {
        const rect = sealEl.getBoundingClientRect();
        this.fx.spawnGoldenSealCelebration(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
      } else {
        this.fx.spawnGoldenSealCelebration(window.innerWidth * 0.72, window.innerHeight * 0.42);
      }
    });
    return true;
  }

  public resetManuscript(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playRustle();
    this.placedTags.clear();
    this.tagHistory = [];
    this.linkedSlots = {};
    this.claimStrength = 100;
    this.phase = 'annotate';
    this.activeCategory = 'claim';
    this.activeSlotCategory = 'claim';
    this.shakingPhraseId = null;
    this.feedbackTone = 'info';
    this.feedbackText = 'Fresh margin ready. Tag high-signal phrases carefully within your 8-tag budget.';
    this.fx.setGoldenGlow(false);
    this.syncFxLinks();
    this.render();
  }

  public nextManuscript(): void {
    this.manuscriptIndex = (this.manuscriptIndex + 1) % MANUSCRIPTS.length;
    this.resetManuscript();
  }

  private syncFxLinks(): void {
    const links: LinkAnchor[] = [];
    if (this.phase === 'link' || this.phase === 'published') {
      for (const cat of CATEGORY_ORDER) {
        const pid = this.linkedSlots[cat];
        if (pid) {
          links.push({ phraseId: pid, category: cat });
        }
      }
    }
    this.fx.setLinks(links);
    this.fx.setGoldenGlow(this.phase === 'published');
  }

  private bindGlobalEvents(): void {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (this.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.startGame();
        }
        return;
      }

      if (e.key === '1') this.selectCategory('claim');
      else if (e.key === '2') this.selectCategory('shift');
      else if (e.key === '3') this.selectCategory('diction');
      else if (e.key === '4') this.selectCategory('question');
      else if (e.key.toLowerCase() === 'm') {
        this.audio.toggleMute();
        this.render();
      } else if (e.key.toLowerCase() === 'r') {
        this.resetManuscript();
      } else if (e.key === 'Enter' && this.phase === 'link' && this.linkedSlotsCount === 4) {
        this.submitClaim();
      }
    });
  }

  private getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      phase: this.phase,
      manuscriptIndex: this.manuscriptIndex,
      manuscriptId: this.manuscript.id,
      activeCategory: this.activeCategory,
      tagsRemaining: this.tagsRemaining,
      tagsUsed: this.tagsUsed,
      validTagsCount: this.validTagsCount,
      misappliedCount: this.misappliedCount,
      claimStrength: this.claimStrength,
      linkedSlotsCount: this.linkedSlotsCount,
      score: this.score,
      lives: this.tagsRemaining,
      publishedCount: this.publishedIds.size,
      player: {
        activeCategory: this.activeCategory,
        tagsRemaining: this.tagsRemaining,
        claimStrength: this.claimStrength,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state() {
        return self.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.fx.step(dt);
        }
        self.fx.render();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startGame: () => self.startGame(),
      selectCategory: (cat) => self.selectCategory(cat),
      tagPhrase: (id) => self.tagPhrase(id),
      openLinker: () => self.openLinker(),
      linkEvidence: (id) => self.linkEvidence(id),
      submitClaim: () => self.submitClaim(),
      resetManuscript: () => self.resetManuscript(),
      nextManuscript: () => self.nextManuscript(),
    };
    window.game = handle;
  }

  private startLoop(): void {
    const tick = (ts: number) => {
      if (!this.lastTs) this.lastTs = ts;
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      if (!this.paused) {
        this.fx.step(dt);
        this.fx.render();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  private renderBudgetPips(): string {
    let html = '';
    for (let i = 0; i < TAG_BUDGET; i++) {
      const entry = this.tagHistory[i];
      const cls = entry ? (entry.isCorrect ? 'budget-pip used-good' : 'budget-pip used-bad') : 'budget-pip';
      html += `<span class="${cls}" aria-hidden="true"></span>`;
    }
    return html;
  }

  private wrapPhraseWords(text: string): string {
    return text
      .split(/(\s+)/)
      .map((part) => {
        if (!part) return '';
        if (/^\s+$/.test(part)) return part;
        return `<span class="pw">${this.escapeHtml(part)}</span>`;
      })
      .join('');
  }

  private renderParagraphs(): string {
    return this.manuscript.paragraphs
      .map((para) => {
        const inner = para
          .map((seg) => {
            if (!seg.id) {
              return this.escapeHtml(seg.text);
            }
            const placed = this.placedTags.get(seg.id);
            const classes = ['phrase-span'];
            if (placed) {
              classes.push('tagged');
              if (placed.isCorrect) {
                classes.push(`tagged-${placed.chosenCategory}`);
              } else {
                classes.push('tagged-bad');
              }
            }
            if (this.shakingPhraseId === seg.id) {
              classes.push('shake-bad');
            }
            const isLinked = Object.values(this.linkedSlots).includes(seg.id);
            if (isLinked) {
              classes.push('linked-pulse');
            }
            return `<span class="${classes.join(' ')}" data-phrase-id="${seg.id}">${this.wrapPhraseWords(seg.text)}</span>`;
          })
          .join('');
        return `<p class="manuscript-p">${inner}</p>`;
      })
      .join('');
  }

  private renderMarginBody(): string {
    if (this.phase === 'published') {
      const grade =
        this.claimStrength >= 95
          ? 'Summa Cum Laude'
          : this.claimStrength >= 80
            ? 'Magna Cum Laude'
            : 'Editorial Approval';

      const assembled = this.manuscript.claimTemplate
        .map((part) => {
          if (part.type === 'text') return this.escapeHtml(part.text || '');
          const cat = part.category!;
          const pid = this.linkedSlots[cat];
          const tag = pid ? this.placedTags.get(pid) : null;
          return `<span class="claim-slot filled" data-cat="${cat}" data-slot-cat="${cat}">${this.escapeHtml(tag?.snippet || '')}</span>`;
        })
        .join('');

      return `
        <div class="seal-card">
          <div class="seal-medallion-wrap">
            <img class="seal-medallion" src="assets/golden_seal.png" alt="Publication-Ready Golden Seal">
          </div>
          <span class="seal-ribbon">Publication-Ready</span>
          <h3 class="seal-headline">${grade}</h3>
          <div class="seal-stats">
            <div class="seal-stat">
              <div class="seal-stat-val">${this.claimStrength}%</div>
              <div class="seal-stat-lbl">Strength</div>
            </div>
            <div class="seal-stat">
              <div class="seal-stat-val">${this.validTagsCount}/${this.tagsUsed}</div>
              <div class="seal-stat-lbl">Signal</div>
            </div>
            <div class="seal-stat">
              <div class="seal-stat-val">${this.score}</div>
              <div class="seal-stat-lbl">Score</div>
            </div>
          </div>
        </div>
        <div class="claim-draft-box">${assembled}</div>
      `;
    }

    if (this.phase === 'weakened') {
      return `
        <div class="seal-card">
          <span class="seal-ribbon" style="background: linear-gradient(90deg,#991b1b,#e04f5f,#991b1b); color: #fff;">Draft Weakened</span>
          <h3 class="seal-headline" style="color: #fda4af;">Not Yet Publication-Ready</h3>
          <p class="lens-card-desc" style="text-align:center;">
            ${this.claimStrength < MIN_PUBLISH_STRENGTH
              ? `Misapplied tags dropped Claim Strength to ${this.claimStrength}% (minimum ${MIN_PUBLISH_STRENGTH}% required).`
              : `You ran out of your 8-tag budget before capturing at least one signal in all 4 lenses.`}
          </p>
          <div class="seal-stats">
            <div class="seal-stat">
              <div class="seal-stat-val">${this.claimStrength}%</div>
              <div class="seal-stat-lbl">Strength</div>
            </div>
            <div class="seal-stat">
              <div class="seal-stat-val">${this.validTagsCount}</div>
              <div class="seal-stat-lbl">Valid</div>
            </div>
            <div class="seal-stat">
              <div class="seal-stat-val">${this.misappliedCount}</div>
              <div class="seal-stat-lbl">Misapplied</div>
            </div>
          </div>
        </div>
      `;
    }

    if (this.phase === 'link') {
      const templateHtml = this.manuscript.claimTemplate
        .map((part) => {
          if (part.type === 'text') return this.escapeHtml(part.text || '');
          const cat = part.category!;
          const pid = this.linkedSlots[cat];
          const tag = pid ? this.placedTags.get(pid) : null;
          const isActive = this.activeSlotCategory === cat;
          const cls = ['claim-slot'];
          if (tag) cls.push('filled');
          if (isActive) cls.push('active-slot');
          return `<button type="button" class="${cls.join(' ')}" data-cat="${cat}" data-slot-cat="${cat}" data-select-slot="${cat}">${this.escapeHtml(tag ? tag.snippet : part.placeholder || `[ ${CATEGORIES[cat].shortLabel} ]`)}</button>`;
        })
        .join('');

      const activeCat = this.activeSlotCategory;
      const matchingTags = this.getValidTagsByCategory(activeCat);
      const allValid = CATEGORY_ORDER.flatMap((c) => this.getValidTagsByCategory(c));

      const trayHtml = (matchingTags.length > 0 ? matchingTags : allValid)
        .map((t) => {
          const isLinked = this.linkedSlots[t.chosenCategory] === t.phraseId;
          const meta = CATEGORIES[t.chosenCategory];
          const formattedSnippet = t.snippet.startsWith('“') ? t.snippet : `“${t.snippet}”`;
          return `
            <button type="button" class="ev-chip selectable ${isLinked ? 'linked' : ''}" data-link-phrase="${t.phraseId}">
              <span>${this.escapeHtml(formattedSnippet)}</span>
              <span class="ev-chip-badge" style="background:${meta.color}; color:#1d1510;">${isLinked ? 'Linked' : `Link ${meta.shortLabel}`}</span>
            </button>
          `;
        })
        .join('');

      return `
        <div class="claim-draft-box">${templateHtml}</div>
        <div class="linker-tray-title">Tagged Evidence — ${CATEGORIES[activeCat].label} (tap to link)</div>
        <div class="linker-tray">${trayHtml}</div>
      `;
    }

    // Default: Annotate mode
    const activeMeta = CATEGORIES[this.activeCategory];
    const groupsHtml = CATEGORY_ORDER.map((cat) => {
      const meta = CATEGORIES[cat];
      const items = this.getValidTagsByCategory(cat);
      const chips =
        items.length === 0
          ? `<div class="ev-empty">No ${meta.shortLabel.toLowerCase()} tagged yet</div>`
          : items
              .map((t) => {
                const formattedSnippet = t.snippet.startsWith('“') ? t.snippet : `“${t.snippet}”`;
                return `
              <div class="ev-chip">
                <span>${this.escapeHtml(formattedSnippet)}</span>
              </div>
            `;
              })
              .join('');

      return `
        <div class="ev-group" data-cat="${cat}">
          <div class="ev-group-head">
            <span>${meta.label}</span>
            <span>${items.length} / 2</span>
          </div>
          <div class="ev-chip-list">${chips}</div>
        </div>
      `;
    }).join('');

    return `
      <div class="lens-card" data-cat="${activeMeta.id}">
        <div class="lens-card-title">Active Lens [${activeMeta.hotkey}]: ${activeMeta.label}</div>
        <p class="lens-card-desc">${activeMeta.guide}</p>
      </div>
      <div class="evidence-groups">${groupsHtml}</div>
    `;
  }

  private renderMarginFooter(): string {
    if (this.phase === 'published') {
      return `
        <button type="button" class="secondary-cta" data-action="reset">Replay</button>
        <button type="button" class="primary-cta" data-action="next">Next Manuscript →</button>
      `;
    }
    if (this.phase === 'weakened') {
      return `
        <button type="button" class="primary-cta" data-action="reset">Revise Manuscript</button>
      `;
    }
    if (this.phase === 'link') {
      const ready = this.linkedSlotsCount === 4;
      return `
        <button type="button" class="primary-cta" data-action="submit" ${ready ? '' : 'disabled'}>
          ${ready ? 'Stamp & Submit Claim' : `Link Evidence (${this.linkedSlotsCount} / 4)`}
        </button>
      `;
    }
    const canLink = this.hasAllFourCategories;
    return `
      <button type="button" class="primary-cta" data-action="open-linker" ${canLink ? '' : 'disabled'}>
        ${canLink ? 'Draft Analytical Claim →' : 'Tag 1+ Signal in All 4 Lenses'}
      </button>
    `;
  }

  private renderTitleOverlay(): string {
    if (this.screen !== 'title') return '';
    const isCoarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
    const swatches = CATEGORY_ORDER.map((cat) => {
      const meta = CATEGORIES[cat];
      return `
        <div class="swatch-pill">
          <span class="swatch-dot" style="background:${meta.color}; box-shadow: 0 0 8px ${meta.glow};"></span>
          <span>${meta.label}</span>
        </div>
      `;
    }).join('');

    return `
      <div class="title-overlay" id="title-overlay">
        <div class="title-folio">
          <img class="title-emblem" src="assets/quill_emblem.png" alt="Fountain Pen Nib">
          <div class="title-kicker">Digital Seminar Close-Reading</div>
          <h1 class="title-heading">Signal in the Margin</h1>
          <p class="title-subtitle">
            Curate 8 high-signal annotations across a dense 250-word manuscript, avoid low-signal filler, and link your evidence into a publication-ready claim.
          </p>
          <div class="title-swatches">${swatches}</div>
          <button type="button" class="primary-cta title-start-btn" data-action="start">Open Manuscript</button>
          <p class="title-hint">${isCoarse ? 'Tap a color tab, then tap phrases in the manuscript' : 'Click tabs (or press 1–4) to switch lenses • 8-tag budget'}</p>
        </div>
      </div>
    `;
  }

  private render(): void {
    if (this.screen === 'title') {
      this.root.innerHTML = this.renderTitleOverlay();
      this.attachDomListeners();
      return;
    }

    const strengthCls =
      this.claimStrength < MIN_PUBLISH_STRENGTH
        ? 'strength-bar-fill danger'
        : this.claimStrength < 80
          ? 'strength-bar-fill warn'
          : 'strength-bar-fill';

    const tabsHtml = CATEGORY_ORDER.map((cat) => {
      const meta = CATEGORIES[cat];
      const count = this.getValidTagsByCategory(cat).length;
      const active = this.activeCategory === cat ? 'active' : '';
      return `
        <button type="button" class="cat-tab ${active}" data-cat="${cat}" data-select-cat="${cat}">
          <span class="tab-dot"></span>
          <span class="tab-label">${meta.label}</span>
          <span class="tab-count">${count}/2</span>
        </button>
      `;
    }).join('');

    const publishedCls = this.phase === 'published' ? 'published-glow' : '';

    this.root.innerHTML = `
      <header class="hud-bar">
        <div class="hud-brand">
          <img class="hud-pen-icon" src="assets/quill_emblem.png" alt="">
          <div class="hud-title-group">
            <span class="hud-game-title">Signal in the Margin</span>
            <span class="hud-manuscript-name">${this.manuscript.roman}: ${this.escapeHtml(this.manuscript.title)}</span>
          </div>
        </div>
        <div class="hud-meters">
          <div class="meter-block" title="Remaining annotation tags out of 8">
            <span class="meter-label">Budget</span>
            <div class="budget-pips">${this.renderBudgetPips()}</div>
            <span class="budget-count">${this.tagsRemaining}/${TAG_BUDGET}</span>
          </div>
          <div class="meter-block" title="Claim Strength permanently drops on misapplied tags">
            <span class="meter-label">Strength</span>
            <div class="strength-bar-wrap">
              <div class="${strengthCls}" style="width: ${this.claimStrength}%;"></div>
            </div>
            <span class="strength-val">${this.claimStrength}%</span>
          </div>
        </div>
        <div class="hud-actions">
          <button type="button" class="hud-btn" data-action="cycle-ms" title="Switch Manuscript">${this.manuscriptIndex + 1}/${MANUSCRIPTS.length}</button>
          <button type="button" class="hud-btn" data-action="reset" title="Reset Manuscript">Reset</button>
          <button type="button" class="hud-btn" data-action="mute" title="Toggle Audio">${this.audio.isMuted() ? 'Muted' : 'Sound'}</button>
        </div>
      </header>

      <main class="desk-workspace">
        <section class="manuscript-column">
          <div class="category-tabs" role="tablist" aria-label="Close-Reading Lenses">
            ${tabsHtml}
          </div>
          <article class="parchment-sheet ${publishedCls}">
            <div class="parchment-header">
              <h2 class="parchment-title">${this.escapeHtml(this.manuscript.title)}</h2>
              <span class="parchment-meta">${this.escapeHtml(this.manuscript.authorNote)}</span>
            </div>
            <div class="parchment-body">
              ${this.renderParagraphs()}
            </div>
            <div class="parchment-footer">
              <span class="feedback-toast ${this.feedbackTone}">${this.escapeHtml(this.feedbackText)}</span>
            </div>
          </article>
        </section>

        <aside class="margin-panel ${publishedCls}">
          <div class="margin-header">
            <div class="margin-mode-tabs">
              <button type="button" class="mode-pill ${this.phase === 'annotate' ? 'active' : ''}" data-action="open-annotate" ${this.phase === 'published' ? 'disabled' : ''}>Margin Notes</button>
              <button type="button" class="mode-pill ${this.phase === 'link' || this.phase === 'published' ? 'active' : ''} ${this.phase === 'annotate' && this.hasAllFourCategories ? 'ready-pulse' : ''}" data-action="open-linker" ${this.hasAllFourCategories ? '' : 'disabled'}>Claim Linker</button>
            </div>
          </div>
          <div class="margin-body">
            ${this.renderMarginBody()}
          </div>
          <div class="margin-footer">
            ${this.renderMarginFooter()}
          </div>
        </aside>
      </main>

      ${this.renderTitleOverlay()}
    `;

    this.attachDomListeners();
  }

  private attachDomListeners(): void {
    this.root.querySelectorAll<HTMLElement>('[data-select-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.selectCat as TagCategory;
        if (cat) this.selectCategory(cat);
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-phrase-id]').forEach((span) => {
      span.addEventListener('click', () => {
        const pid = span.dataset.phraseId;
        if (pid) this.tagPhrase(pid);
      });
      span.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const pid = span.dataset.phraseId;
          if (pid) this.tagPhrase(pid);
        }
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-select-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.selectSlot as TagCategory;
        if (cat && this.phase === 'link') {
          this.activeSlotCategory = cat;
          this.audio.playTab();
          this.render();
        }
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-link-phrase]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.linkPhrase;
        if (pid) this.linkEvidence(pid);
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        if (action === 'start') this.startGame();
        else if (action === 'open-linker') this.openLinker();
        else if (action === 'open-annotate') this.openAnnotate();
        else if (action === 'submit') this.submitClaim();
        else if (action === 'reset') this.resetManuscript();
        else if (action === 'next' || action === 'cycle-ms') this.nextManuscript();
        else if (action === 'mute') {
          this.audio.unlockAndStartBgm();
          this.audio.toggleMute();
          this.render();
        }
      });
    });
  }
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => {});
  }
  const root = document.getElementById('app');
  const canvas = document.getElementById('fx-canvas') as HTMLCanvasElement | null;
  if (!root || !canvas) return;
  new SignalInTheMarginGame(root, canvas);
}

boot();
