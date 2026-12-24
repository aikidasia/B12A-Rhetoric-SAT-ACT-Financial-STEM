import { GameStateSnapshot, TreatyArticle } from '../types';

export interface OverlayCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onSelectComparison: (optionId: string) => void;
  onSelectClause: (optionId: string) => void;
  onSealSection: (section: 'scale' | 'clause') => void;
  onToggleMute: () => void;
}

export class OverlayController {
  private hudBar: HTMLElement;
  private workspace: HTMLElement;
  private feedbackBar: HTMLElement;
  private titleModal: HTMLElement;
  private endModal: HTMLElement;

  private hudArticle: HTMLElement;
  private hudScore: HTMLElement;
  private energyText: HTMLElement;
  private energyFill: HTMLElement;
  private distortionText: HTMLElement;
  private distortionFill: HTMLElement;
  private integritySeals: HTMLElement;
  private muteBtn: HTMLButtonElement;

  private scaleStatus: HTMLElement;
  private comparisonSentence: HTMLElement;
  private leftPanText: HTMLElement;
  private rightPanText: HTMLElement;
  private rightPanDrop: HTMLElement;
  private comparisonSlips: HTMLElement;
  private sealScaleBtn: HTMLButtonElement;
  private scaleSealBadge: HTMLElement;

  private folioTitle: HTMLElement;
  private folioSubtitle: HTMLElement;
  private clauseTypeTag: HTMLElement;
  private clauseStatus: HTMLElement;
  private clauseSentence: HTMLElement;
  private clauseDropZone: HTMLElement;
  private clauseSlips: HTMLElement;
  private sealClauseBtn: HTMLButtonElement;
  private clauseSealBadge: HTMLElement;

  private endTitle: HTMLElement;
  private endSubtitle: HTMLElement;
  private statScore: HTMLElement;
  private statArticles: HTMLElement;
  private statAccuracy: HTMLElement;

  private callbacks: OverlayCallbacks;
  private isCoarsePointer = false;

  constructor(callbacks: OverlayCallbacks) {
    this.callbacks = callbacks;
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    this.hudBar = this.mustGet('hud-bar');
    this.workspace = this.mustGet('workspace');
    this.feedbackBar = this.mustGet('feedback-bar');
    this.titleModal = this.mustGet('title-modal');
    this.endModal = this.mustGet('end-modal');

    this.hudArticle = this.mustGet('hud-article');
    this.hudScore = this.mustGet('hud-score');
    this.energyText = this.mustGet('energy-text');
    this.energyFill = this.mustGet('energy-fill');
    this.distortionText = this.mustGet('distortion-text');
    this.distortionFill = this.mustGet('distortion-fill');
    this.integritySeals = this.mustGet('integrity-seals');
    this.muteBtn = this.mustGet('mute-btn') as HTMLButtonElement;

    this.scaleStatus = this.mustGet('scale-status');
    this.comparisonSentence = this.mustGet('comparison-sentence');
    this.leftPanText = this.mustGet('left-pan-text');
    this.rightPanText = this.mustGet('right-pan-text');
    this.rightPanDrop = this.mustGet('right-pan-drop');
    this.comparisonSlips = this.mustGet('comparison-slips');
    this.sealScaleBtn = this.mustGet('seal-scale-btn') as HTMLButtonElement;
    this.scaleSealBadge = this.mustGet('scale-seal-badge');

    this.folioTitle = this.mustGet('folio-article-title');
    this.folioSubtitle = this.mustGet('folio-article-subtitle');
    this.clauseTypeTag = this.mustGet('clause-type-tag');
    this.clauseStatus = this.mustGet('clause-status');
    this.clauseSentence = this.mustGet('clause-sentence');
    this.clauseDropZone = this.mustGet('clause-drop-zone');
    this.clauseSlips = this.mustGet('clause-slips');
    this.sealClauseBtn = this.mustGet('seal-clause-btn') as HTMLButtonElement;
    this.clauseSealBadge = this.mustGet('clause-seal-badge');

    this.endTitle = this.mustGet('end-title');
    this.endSubtitle = this.mustGet('end-subtitle');
    this.statScore = this.mustGet('stat-score');
    this.statArticles = this.mustGet('stat-articles');
    this.statAccuracy = this.mustGet('stat-accuracy');

    this.bindStaticEvents();
    this.updatePointerCopy();
  }

  private mustGet(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required UI element #${id}`);
    return el;
  }

  private updatePointerCopy(): void {
    const scaleHint = document.getElementById('scale-tray-hint');
    const clauseHint = document.getElementById('clause-tray-hint');
    if (this.isCoarsePointer) {
      if (scaleHint) scaleHint.textContent = 'Tap a comparison slip to weigh on the right pan:';
      if (clauseHint) clauseHint.textContent = 'Tap the formal clause to insert into the treaty slot:';
    }
  }

  private bindStaticEvents(): void {
    const startBtn = this.mustGet('start-btn');
    const restartBtn = this.mustGet('restart-btn');

    startBtn.addEventListener('click', () => this.callbacks.onStart());
    restartBtn.addEventListener('click', () => this.callbacks.onRestart());
    this.muteBtn.addEventListener('click', () => this.callbacks.onToggleMute());

    this.sealScaleBtn.addEventListener('click', () => this.callbacks.onSealSection('scale'));
    this.sealClauseBtn.addEventListener('click', () => this.callbacks.onSealSection('clause'));

    // Drag-and-drop support for Right Scale Pan
    this.rightPanDrop.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.rightPanDrop.classList.add('drag-over');
    });
    this.rightPanDrop.addEventListener('dragleave', () => {
      this.rightPanDrop.classList.remove('drag-over');
    });
    this.rightPanDrop.addEventListener('drop', (e) => {
      e.preventDefault();
      this.rightPanDrop.classList.remove('drag-over');
      const payload = e.dataTransfer?.getData('text/plain');
      if (payload && payload.startsWith('cmp:')) {
        this.callbacks.onSelectComparison(payload.slice(4));
      }
    });

    // Drag-and-drop support for Treaty Clause Drop Zone
    this.clauseDropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.clauseDropZone.classList.add('drag-over');
    });
    this.clauseDropZone.addEventListener('dragleave', () => {
      this.clauseDropZone.classList.remove('drag-over');
    });
    this.clauseDropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      this.clauseDropZone.classList.remove('drag-over');
      const payload = e.dataTransfer?.getData('text/plain');
      if (payload && payload.startsWith('cls:')) {
        this.callbacks.onSelectClause(payload.slice(4));
      }
    });
  }

  public setFeedback(text: string, tone: 'neutral' | 'ok' | 'err' = 'neutral'): void {
    this.feedbackBar.textContent = text;
    this.feedbackBar.classList.remove('ok', 'err');
    if (tone === 'ok') this.feedbackBar.classList.add('ok');
    if (tone === 'err') this.feedbackBar.classList.add('err');
  }

  public render(state: GameStateSnapshot, article: TreatyArticle): void {
    const isTitle = state.screen === 'title';
    const isPlaying = state.screen === 'playing';
    const isOver = state.screen === 'gameover';

    this.titleModal.classList.toggle('hidden', !isTitle);
    this.endModal.classList.toggle('hidden', !isOver);
    this.hudBar.classList.toggle('hidden', !isPlaying);
    this.workspace.classList.toggle('hidden', !isPlaying);
    this.feedbackBar.classList.toggle('hidden', !isPlaying);

    this.muteBtn.textContent = state.muted ? 'SFX OFF' : 'SFX ON';

    if (isOver) {
      const ratified = state.outcome === 'ratified';
      this.endTitle.textContent = ratified ? 'Treaty Ratified' : 'Treaty Rejected';
      this.endSubtitle.textContent = ratified
        ? 'Every clause and comparison passed diplomatic muster and bears your crimson seal.'
        : 'Distortion corrupted the unsealed articles. Re-draft the accord with steadier seals.';
      this.statScore.textContent = String(state.score);
      this.statArticles.textContent = `${state.player.articlesSealed} / ${state.totalArticles}`;
      const acc = state.attempts > 0 ? Math.round((state.correctChecks / state.attempts) * 100) : 100;
      this.statAccuracy.textContent = `${acc}%`;
      return;
    }

    if (!isPlaying) return;

    // HUD Counters & Meters
    this.hudArticle.textContent = `${article.numeral} / V`;
    this.hudScore.textContent = String(state.score);
    this.energyText.textContent = `${Math.round(state.energy)}`;
    this.energyFill.style.width = `${(state.energy / state.maxEnergy) * 100}%`;
    const distPct = Math.round(state.distortion);
    this.distortionText.textContent = `${distPct}%`;
    this.distortionFill.style.width = `${distPct}%`;

    const dots = this.integritySeals.querySelectorAll('.integrity-dot');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('lost', idx >= state.lives);
    });

    // Section I: Parity Balance Scale
    this.leftPanText.textContent = `${article.comparison.leftPanText} (${article.comparison.leftCategory})`;
    const chosenCmp = article.comparison.options.find((o) => o.id === state.selectedComparisonId);

    this.scaleStatus.className = 'status-badge';
    if (state.scaleState === 'sealed') {
      this.scaleStatus.textContent = 'Sealed';
      this.scaleStatus.classList.add('sealed');
    } else if (state.scaleState === 'verified') {
      this.scaleStatus.textContent = 'Balanced · Seal Now';
      this.scaleStatus.classList.add('verified');
    } else {
      this.scaleStatus.textContent = 'Unbalanced';
    }

    const cmpBlankClass =
      state.scaleState === 'verified' || state.scaleState === 'sealed'
        ? 'blank-highlight filled'
        : chosenCmp && !chosenCmp.valid
          ? 'blank-highlight error'
          : 'blank-highlight';

    this.comparisonSentence.innerHTML = `${this.escapeHtml(article.comparison.sentenceBefore)}<span class="${cmpBlankClass}">${this.escapeHtml(chosenCmp ? chosenCmp.text : '___________')}</span>${this.escapeHtml(article.comparison.sentenceAfter)}`;

    this.rightPanDrop.classList.toggle('balanced', state.scaleState === 'verified' || state.scaleState === 'sealed');
    if (chosenCmp) {
      this.rightPanText.textContent = `${chosenCmp.text} (${chosenCmp.category})`;
    } else {
      this.rightPanText.textContent = 'Awaiting match…';
    }

    const canSealScale = state.scaleState === 'verified' && state.energy >= 20;
    this.sealScaleBtn.classList.toggle('hidden', state.scaleState !== 'verified');
    this.sealScaleBtn.disabled = !canSealScale;
    this.sealScaleBtn.classList.toggle('pulse', canSealScale);
    this.scaleSealBadge.classList.toggle('hidden', state.scaleState !== 'sealed');

    this.renderComparisonSlips(state, article);

    // Section II: Treaty Folio Clause
    this.folioTitle.textContent = article.title;
    this.folioSubtitle.textContent = article.subtitle;
    this.clauseTypeTag.textContent = `Section II · ${article.clause.grammarLabel}`;

    this.clauseStatus.className = 'status-badge';
    if (state.clauseState === 'sealed') {
      this.clauseStatus.textContent = 'Sealed';
      this.clauseStatus.classList.add('sealed');
    } else if (state.clauseState === 'verified') {
      this.clauseStatus.textContent = 'Verified · Seal Now';
      this.clauseStatus.classList.add('verified');
    } else {
      this.clauseStatus.textContent = 'Draft';
    }

    const chosenCls = article.clause.options.find((o) => o.id === state.selectedClauseId);
    const clsBlankClass =
      state.clauseState === 'verified' || state.clauseState === 'sealed'
        ? 'blank-highlight filled'
        : chosenCls && !chosenCls.valid
          ? 'blank-highlight error'
          : 'blank-highlight';

    this.clauseSentence.innerHTML = `${this.escapeHtml(article.clause.sentenceBefore)}<span class="${clsBlankClass}">${this.escapeHtml(chosenCls ? chosenCls.text : '___________')}</span>${this.escapeHtml(article.clause.sentenceAfter)}`;

    const canSealClause = state.clauseState === 'verified' && state.energy >= 20;
    this.sealClauseBtn.classList.toggle('hidden', state.clauseState !== 'verified');
    this.sealClauseBtn.disabled = !canSealClause;
    this.sealClauseBtn.classList.toggle('pulse', canSealClause);
    this.clauseSealBadge.classList.toggle('hidden', state.clauseState !== 'sealed');

    const ledgerScaleDot = document.getElementById('ledger-scale-dot');
    const ledgerClauseDot = document.getElementById('ledger-clause-dot');
    ledgerScaleDot?.classList.toggle('done', state.scaleState === 'sealed');
    ledgerClauseDot?.classList.toggle('done', state.clauseState === 'sealed');

    this.renderClauseSlips(state, article);
  }

  private renderComparisonSlips(state: GameStateSnapshot, article: TreatyArticle): void {
    const locked = state.scaleState === 'sealed';
    const highDistortion = state.distortion >= 60 && state.scaleState === 'verified';
    this.comparisonSlips.innerHTML = '';

    for (const opt of article.comparison.options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-slip';
      btn.textContent = opt.text;
      btn.disabled = locked;
      btn.draggable = !locked;

      if (state.selectedComparisonId === opt.id) {
        btn.classList.add(opt.valid ? 'selected-ok' : 'selected-err');
      }
      if (highDistortion && opt.valid) {
        btn.classList.add('distorted');
      }

      btn.addEventListener('dragstart', (e) => {
        e.dataTransfer?.setData('text/plain', `cmp:${opt.id}`);
      });
      btn.addEventListener('click', () => {
        if (!locked) this.callbacks.onSelectComparison(opt.id);
      });
      this.comparisonSlips.appendChild(btn);
    }
  }

  private renderClauseSlips(state: GameStateSnapshot, article: TreatyArticle): void {
    const locked = state.clauseState === 'sealed';
    const highDistortion = state.distortion >= 60 && state.clauseState === 'verified';
    this.clauseSlips.innerHTML = '';

    for (const opt of article.clause.options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-slip';
      btn.textContent = opt.text;
      btn.disabled = locked;
      btn.draggable = !locked;

      if (state.selectedClauseId === opt.id) {
        btn.classList.add(opt.valid ? 'selected-ok' : 'selected-err');
      }
      if (highDistortion && opt.valid) {
        btn.classList.add('distorted');
      }

      btn.addEventListener('dragstart', (e) => {
        e.dataTransfer?.setData('text/plain', `cls:${opt.id}`);
      });
      btn.addEventListener('click', () => {
        if (!locked) this.callbacks.onSelectClause(opt.id);
      });
      this.clauseSlips.appendChild(btn);
    }
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
