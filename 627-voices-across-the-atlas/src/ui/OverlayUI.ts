import { REGIONS, STORIES, getRegionById, getStoriesByRegion, getStoryById } from '../data/stories';
import { gameEvents } from '../events';
import type {
  CuratorSaveData,
  DossierCategory,
  GameScreen,
  InterpretationChoice,
  RegionId,
  StoryPinData,
} from '../types';

export interface OverlayCallbacks {
  onStart: (resume: boolean) => void;
  onCurateStory: (story: StoryPinData, consultedCount: number) => { regionUnfurled: RegionId | null; atlasComplete: boolean };
  onRecordDossier: (storyId: string, category: DossierCategory) => void;
  onRecordMisread: () => void;
  onToggleMute: () => boolean;
  onReset: () => void;
  getSave: () => CuratorSaveData;
  setScreen: (screen: GameScreen) => void;
  setActiveStoryId: (id: string | null) => void;
}

export class OverlayUI {
  private callbacks: OverlayCallbacks;
  private activeStory: StoryPinData | null = null;
  private activeDossierCategory: DossierCategory | null = null;
  private bannerTimeout: number | null = null;

  // DOM elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnContinue = document.getElementById('btn-continue') as HTMLButtonElement;

  private hudBar = document.getElementById('hud-bar')!;
  private hudCurated = document.getElementById('hud-curated')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudRegions = document.getElementById('hud-regions')!;
  private btnSummary = document.getElementById('btn-summary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private atlasHint = document.getElementById('atlas-hint')!;

  private tapestryBanner = document.getElementById('tapestry-banner')!;
  private bannerTitle = document.getElementById('banner-title')!;
  private bannerSub = document.getElementById('banner-sub')!;

  private storyBackdrop = document.getElementById('story-modal-backdrop')!;
  private cardRegionBadge = document.getElementById('card-region-badge')!;
  private cardForceBadge = document.getElementById('card-force-badge')!;
  private cardCuratedBadge = document.getElementById('card-curated-badge')!;
  private cardTitle = document.getElementById('card-title')!;
  private cardByline = document.getElementById('card-byline')!;
  private cardExcerpt = document.getElementById('card-excerpt')!;
  private cardPivotal = document.getElementById('card-pivotal')!;
  private dossierProgressLabel = document.getElementById('dossier-progress-label')!;
  private dossierTabs = document.getElementById('dossier-tabs')!;
  private dossierPanel = document.getElementById('dossier-panel')!;
  private interpretationSection = document.getElementById('interpretation-section')!;
  private choiceList = document.getElementById('choice-list')!;
  private resultSection = document.getElementById('result-section')!;
  private btnCloseCard = document.getElementById('btn-close-card') as HTMLButtonElement;

  private summaryBackdrop = document.getElementById('summary-modal-backdrop')!;
  private summaryStatsCopy = document.getElementById('summary-stats-copy')!;
  private summaryRegionsGrid = document.getElementById('summary-regions-grid')!;
  private btnAdmire = document.getElementById('btn-admire') as HTMLButtonElement;
  private btnNewCuration = document.getElementById('btn-new-curation') as HTMLButtonElement;

  constructor(callbacks: OverlayCallbacks) {
    this.callbacks = callbacks;
    this.bindEvents();
    this.refreshTitleButtons();
    this.refreshHud();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      const save = this.callbacks.getSave();
      const hasProgress = save.curatedIds.length > 0;
      if (hasProgress) {
        this.callbacks.onReset();
      }
      this.enterAtlas(false);
    });

    this.btnContinue.addEventListener('click', () => {
      this.enterAtlas(true);
    });

    this.btnCloseCard.addEventListener('click', () => this.closeStoryModal());
    this.storyBackdrop.addEventListener('click', (ev) => {
      if (ev.target === this.storyBackdrop) {
        this.closeStoryModal();
      }
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.updateMuteLabel(muted);
    });

    this.btnSummary.addEventListener('click', () => {
      gameEvents.emit('audio:sfx', 'page_turn');
      this.openSummaryModal();
    });

    this.btnAdmire.addEventListener('click', () => {
      gameEvents.emit('audio:sfx', 'page_turn');
      this.summaryBackdrop.classList.add('hidden');
      this.callbacks.setScreen('playing');
    });

    this.btnNewCuration.addEventListener('click', () => {
      gameEvents.emit('audio:sfx', 'page_turn');
      this.summaryBackdrop.classList.add('hidden');
      this.callbacks.onReset();
      this.refreshHud();
      this.callbacks.setScreen('playing');
    });

    this.titleOverlay.addEventListener('click', (ev) => {
      if (ev.target === this.titleOverlay) {
        const save = this.callbacks.getSave();
        this.enterAtlas(save.curatedIds.length > 0);
      }
    });

    window.addEventListener('keydown', (ev) => {
      if (!this.titleOverlay.classList.contains('hidden') && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        const save = this.callbacks.getSave();
        this.enterAtlas(save.curatedIds.length > 0);
        return;
      }
      if (ev.key === 'Escape') {
        if (!this.storyBackdrop.classList.contains('hidden')) {
          this.closeStoryModal();
        } else if (!this.summaryBackdrop.classList.contains('hidden')) {
          this.summaryBackdrop.classList.add('hidden');
          this.callbacks.setScreen('playing');
        }
      }
    });

    gameEvents.on('pin:select', (storyId: string) => {
      this.openStoryModal(storyId);
    });
  }

  public updateMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  public refreshTitleButtons(): void {
    const save = this.callbacks.getSave();
    if (save.curatedIds.length > 0) {
      this.btnContinue.classList.remove('hidden');
      this.btnStart.textContent = 'New Curation';
      this.btnContinue.textContent = `Continue (${save.curatedIds.length}/${STORIES.length})`;
    } else {
      this.btnContinue.classList.add('hidden');
      this.btnStart.textContent = 'Start Curation';
    }
  }

  public enterAtlas(resume: boolean): void {
    this.titleOverlay.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.atlasHint.classList.remove('hidden');
    this.callbacks.onStart(resume);
    this.refreshHud();
    if (matchMedia('(pointer: coarse)').matches) {
      this.atlasHint.textContent = 'Tap a glowing golden map pin to open its story card & dossiers';
    }
  }

  public refreshHud(): void {
    const save = this.callbacks.getSave();
    this.hudCurated.textContent = `${save.curatedIds.length} / ${STORIES.length}`;
    this.hudScore.textContent = String(save.score);

    this.hudRegions.innerHTML = '';
    for (const region of REGIONS) {
      const regionStories = getStoriesByRegion(region.id);
      const doneCount = regionStories.filter((s) => save.curatedIds.includes(s.id)).length;
      const complete = doneCount === regionStories.length;

      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `region-pill${complete ? ' complete' : ''}`;
      pill.innerHTML = `<span class="region-dot"></span><span>${region.name} (${doneCount}/${regionStories.length})</span>`;
      pill.addEventListener('click', () => {
        gameEvents.emit('audio:sfx', 'quill_scratch');
        gameEvents.emit('region:focus', region.id);
      });
      this.hudRegions.appendChild(pill);
    }

    if (save.curatedIds.length === STORIES.length) {
      this.btnSummary.classList.remove('hidden');
      this.atlasHint.textContent = 'All 4 regional tapestries unfurled! Revisit any seal or open the Atlas Summary.';
    } else {
      this.btnSummary.classList.add('hidden');
    }
  }

  public openStoryModal(storyId: string): void {
    const story = getStoryById(storyId);
    if (!story) return;

    this.activeStory = story;
    this.activeDossierCategory = null;
    this.callbacks.setActiveStoryId(story.id);

    const save = this.callbacks.getSave();
    const isCurated = save.curatedIds.includes(story.id);
    const region = getRegionById(story.regionId);

    this.cardRegionBadge.textContent = region ? region.name : story.regionId;
    this.cardForceBadge.textContent = story.historicalForce;
    this.cardCuratedBadge.classList.toggle('hidden', !isCurated);

    this.cardTitle.textContent = story.title;
    this.cardByline.textContent = `By ${story.author} · ${story.setting}, ${story.era}`;

    this.cardExcerpt.innerHTML = story.excerpt.map((p) => `<p>${p}</p>`).join('');
    this.cardPivotal.textContent = story.pivotalMoment;

    this.renderDossiers(story);

    if (isCurated) {
      const correct = story.choices.find((c) => c.isCorrect)!;
      this.showCuratedInsight(story, correct, null, false);
    } else {
      this.showInterpretationChoices(story);
    }

    this.storyBackdrop.classList.remove('hidden');
  }

  public closeStoryModal(): void {
    if (this.storyBackdrop.classList.contains('hidden')) return;
    gameEvents.emit('audio:sfx', 'page_turn');
    this.storyBackdrop.classList.add('hidden');
    this.activeStory = null;
    this.callbacks.setActiveStoryId(null);
  }

  private renderDossiers(story: StoryPinData): void {
    const save = this.callbacks.getSave();
    const inspected = save.inspectedDossiers[story.id] ?? [];
    this.dossierProgressLabel.textContent = `${inspected.length} / ${story.dossiers.length} Inspected`;

    this.dossierTabs.innerHTML = '';
    for (const d of story.dossiers) {
      const isInspected = inspected.includes(d.category);
      const isActive = this.activeDossierCategory === d.category;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dossier-tab${isActive ? ' active' : ''}${isInspected ? ' inspected' : ''}`;
      btn.dataset.category = d.category;
      btn.innerHTML = `<span>${d.label}</span><span class="dossier-status">${isInspected ? 'Unsealed' : 'Sealed'}</span>`;
      btn.addEventListener('click', () => this.selectDossier(d.category));
      this.dossierTabs.appendChild(btn);
    }

    if (this.activeDossierCategory) {
      const current = story.dossiers.find((d) => d.category === this.activeDossierCategory);
      if (current) {
        this.dossierPanel.innerHTML = `<div class="dossier-panel-title">${current.title}</div><div>${current.body}</div>`;
      }
    } else {
      this.dossierPanel.innerHTML =
        '<div class="dossier-empty">Select a sealed dossier above to examine customs, idioms, or historical shifts before interpreting the scene.</div>';
    }
  }

  public selectDossier(category: DossierCategory): void {
    if (!this.activeStory) return;
    this.activeDossierCategory = category;
    this.callbacks.onRecordDossier(this.activeStory.id, category);
    gameEvents.emit('audio:sfx', 'dossier_unseal');
    this.renderDossiers(this.activeStory);
  }

  private showInterpretationChoices(story: StoryPinData): void {
    this.interpretationSection.classList.remove('hidden');
    this.resultSection.classList.add('hidden');
    this.resultSection.innerHTML = '';

    this.choiceList.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    story.choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.innerHTML = `<span class="choice-letter">${letters[idx] ?? idx + 1}</span><span>${choice.text}</span>`;
      btn.addEventListener('click', () => this.handleChoice(idx));
      this.choiceList.appendChild(btn);
    });
  }

  public handleChoice(choiceIndex: number): void {
    if (!this.activeStory) return;
    const choice = this.activeStory.choices[choiceIndex];
    if (!choice) return;

    if (!choice.isCorrect) {
      this.callbacks.onRecordMisread();
      gameEvents.emit('audio:sfx', 'misread_note');
      this.showNarrativeConsequence(choice);
      return;
    }

    const save = this.callbacks.getSave();
    const consultedCount = (save.inspectedDossiers[this.activeStory.id] ?? []).length;
    const { regionUnfurled, atlasComplete } = this.callbacks.onCurateStory(this.activeStory, consultedCount);

    this.cardCuratedBadge.classList.remove('hidden');
    this.refreshHud();
    gameEvents.emit('audio:sfx', 'pin_chime');
    this.showCuratedInsight(this.activeStory, choice, regionUnfurled, atlasComplete);
  }

  private showNarrativeConsequence(choice: InterpretationChoice): void {
    this.interpretationSection.classList.add('hidden');
    this.resultSection.classList.remove('hidden');

    this.resultSection.innerHTML = `
      <div class="result-card consequence">
        <div class="result-eyebrow">Narrative Consequence — Cultural Misreading</div>
        <h3 class="result-title">${choice.consequenceTitle ?? 'An Unintended Outcome'}</h3>
        <p class="result-scene">${choice.consequenceScene ?? ''}</p>
        <p class="result-note"><strong>Curator's Note:</strong> ${choice.curatorNote ?? ''}</p>
        <div class="result-actions">
          <button id="btn-retry-interpretation" class="btn btn-primary" type="button">Revisit Dossiers &amp; Try Again</button>
        </div>
      </div>
    `;

    const retryBtn = document.getElementById('btn-retry-interpretation');
    retryBtn?.addEventListener('click', () => {
      if (!this.activeStory) return;
      gameEvents.emit('audio:sfx', 'page_turn');
      this.showInterpretationChoices(this.activeStory);
    });
  }

  private showCuratedInsight(
    story: StoryPinData,
    choice: InterpretationChoice,
    regionUnfurled: RegionId | null,
    atlasComplete: boolean
  ): void {
    this.interpretationSection.classList.add('hidden');
    this.resultSection.classList.remove('hidden');

    const regionMeta = regionUnfurled ? getRegionById(regionUnfurled) : null;
    const buttonLabel = regionUnfurled
      ? `Unfurl ${regionMeta?.name ?? 'Regional'} Tapestry`
      : atlasComplete
        ? 'View Complete Atlas'
        : 'Return to Atlas';

    this.resultSection.innerHTML = `
      <div class="result-card insight">
        <div class="result-eyebrow">Story Curated · Context Linked</div>
        <h3 class="result-title">${choice.insightTitle ?? 'Cultural Illumination'}</h3>
        <p class="result-note">${choice.insightExplanation ?? ''}</p>
        <p class="result-note"><strong>Historical Force:</strong> ${story.historicalForce}</p>
        <div class="result-actions">
          <button id="btn-return-atlas" class="btn btn-primary" type="button">${buttonLabel}</button>
        </div>
      </div>
    `;

    const returnBtn = document.getElementById('btn-return-atlas');
    returnBtn?.addEventListener('click', () => {
      this.closeStoryModal();
      if (regionUnfurled) {
        this.triggerTapestryCelebration(regionUnfurled);
      }
      if (atlasComplete) {
        window.setTimeout(() => this.openSummaryModal(), regionUnfurled ? 1500 : 300);
      }
    });
  }

  public triggerTapestryCelebration(regionId: RegionId): void {
    const region = getRegionById(regionId);
    if (!region) return;

    gameEvents.emit('region:unfurl', regionId);
    gameEvents.emit('audio:sfx', 'tapestry_unfurl');

    this.bannerTitle.textContent = region.tapestryTitle;
    this.bannerSub.textContent = region.tapestrySubtitle;
    this.tapestryBanner.classList.remove('hidden');

    if (this.bannerTimeout !== null) {
      window.clearTimeout(this.bannerTimeout);
    }
    this.bannerTimeout = window.setTimeout(() => {
      this.tapestryBanner.classList.add('hidden');
    }, 4200);
  }

  public openSummaryModal(): void {
    const save = this.callbacks.getSave();
    this.callbacks.setScreen('gameover');

    this.summaryStatsCopy.textContent =
      `You curated all ${STORIES.length} stories across four continents with ${save.score} Curator Insight points` +
      (save.misreads === 0
        ? ' and zero cultural misreadings!'
        : ` after navigating ${save.misreads} narrative consequence${save.misreads === 1 ? '' : 's'}.`);

    this.summaryRegionsGrid.innerHTML = REGIONS.map(
      (r) => `
      <div class="summary-region-box">
        <div class="summary-region-name">${r.name} · ${r.tapestryTitle}</div>
        <div class="summary-region-theme">${r.themeSummary}</div>
      </div>`
    ).join('');

    this.summaryBackdrop.classList.remove('hidden');
  }
}
