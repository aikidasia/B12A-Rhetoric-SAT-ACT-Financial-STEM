import { CIVIC_DOCUMENTS } from '../data/documents';
import {
  FUNCTIONAL_PART_META,
  type ArchiveSaveData,
  type CaseProgress,
  type CivicDocument,
  type DocumentClause,
  type FunctionalPart,
  type GamePhase,
  type PlainOption,
  type ScreenMode,
} from '../types';
import { archiveAudio } from '../systems/audio';
import { deskEvents } from '../systems/events';
import { persistArchiveSave } from '../systems/storage';

interface FeedbackState {
  tone: 'success' | 'hint';
  title: string;
  body: string;
}

const PART_ORDER: FunctionalPart[] = [
  'preamble',
  'grievances',
  'powers',
  'limitations',
];

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export class ArchiveUI {
  private root: HTMLElement;
  private saveData: ArchiveSaveData;
  private screen: ScreenMode = 'title';
  private activePhase: GamePhase = 'unpack';
  private activeClauseId: string;
  private selectedPart: FunctionalPart | null = null;
  private selectedOptionId: string | null = null;
  private selectedCheckClauseId: string | null = null;
  private activeScenarioIndex = 0;
  private feedback: FeedbackState | null = null;
  private showArchiveModal = false;
  private showGuideModal = false;
  private onStateChanged: () => void;

  private boundKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (this.showGuideModal) {
        this.showGuideModal = false;
        this.render();
      } else if (this.showArchiveModal) {
        this.showArchiveModal = false;
        this.render();
      }
    }
  };

  private boundResize = () => {
    if (this.screen === 'playing' && this.activePhase === 'checks') {
      this.drawCheckThreads();
    }
  };

  constructor(
    root: HTMLElement,
    initialSave: ArchiveSaveData,
    onStateChanged: () => void,
  ) {
    this.root = root;
    this.saveData = initialSave;
    this.onStateChanged = onStateChanged;

    const doc = this.getActiveDocument();
    this.activeClauseId = this.findFirstUndecodedClauseId(doc);
    this.syncPhaseFromProgress(doc);

    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('resize', this.boundResize);

    this.render();
  }

  public getSnapshot(): ArchiveSaveData {
    return this.saveData;
  }

  public getScreen(): ScreenMode {
    return this.screen;
  }

  public getActivePhase(): GamePhase {
    return this.activePhase;
  }

  public getScore(): number {
    return this.saveData.score;
  }

  public getCompletedCaseCount(): number {
    return CIVIC_DOCUMENTS.filter((d) => this.saveData.cases[d.id]?.completed).length;
  }

  public getTotalDecodedClauses(): number {
    let total = 0;
    for (const doc of CIVIC_DOCUMENTS) {
      total += this.saveData.cases[doc.id]?.decodedClauseIds.length ?? 0;
    }
    return total;
  }

  public getActiveCaseId(): string {
    return this.saveData.activeCaseId;
  }

  public openCase(caseId: string): void {
    const doc = CIVIC_DOCUMENTS.find((d) => d.id === caseId);
    if (!doc) return;
    this.saveData.activeCaseId = doc.id;
    this.screen = 'playing';
    this.showArchiveModal = false;
    this.selectedPart = null;
    this.selectedOptionId = null;
    this.selectedCheckClauseId = null;
    this.feedback = null;
    this.activeClauseId = this.findFirstUndecodedClauseId(doc);
    this.syncPhaseFromProgress(doc);
    this.activeScenarioIndex = this.findFirstUnsolvedScenarioIndex(doc);
    archiveAudio.playSfx('paper_turn');
    deskEvents.emit('desk:case-opened', CIVIC_DOCUMENTS.indexOf(doc));
    this.saveAndNotify();
    this.render();
  }

  public startFromTitle(): void {
    void archiveAudio.ensureUnlockedAndPlaying();
    archiveAudio.playSfx('paper_turn');
    this.screen = 'playing';
    this.showGuideModal = false;
    this.showArchiveModal = false;
    this.onStateChanged();
    this.render();
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('resize', this.boundResize);
  }

  private getActiveDocument(): CivicDocument {
    return (
      CIVIC_DOCUMENTS.find((d) => d.id === this.saveData.activeCaseId) ??
      CIVIC_DOCUMENTS[0]
    );
  }

  private getProgress(docId: string): CaseProgress {
    if (!this.saveData.cases[docId]) {
      this.saveData.cases[docId] = {
        decodedClauseIds: [],
        matchedCheckIds: [],
        solvedScenarioIds: [],
        completed: false,
      };
    }
    return this.saveData.cases[docId];
  }

  private findFirstUndecodedClauseId(doc: CivicDocument): string {
    const prog = this.getProgress(doc.id);
    const next = doc.clauses.find((c) => !prog.decodedClauseIds.includes(c.id));
    return next ? next.id : doc.clauses[0].id;
  }

  private findFirstUnsolvedScenarioIndex(doc: CivicDocument): number {
    const prog = this.getProgress(doc.id);
    const idx = doc.scenarios.findIndex((s) => !prog.solvedScenarioIds.includes(s.id));
    return idx >= 0 ? idx : 0;
  }

  private syncPhaseFromProgress(doc: CivicDocument): void {
    const prog = this.getProgress(doc.id);
    if (prog.completed) {
      this.activePhase = 'complete';
    } else if (prog.decodedClauseIds.length < doc.clauses.length) {
      this.activePhase = 'unpack';
    } else if (prog.matchedCheckIds.length < doc.checks.length) {
      this.activePhase = 'checks';
    } else if (prog.solvedScenarioIds.length < doc.scenarios.length) {
      this.activePhase = 'scenarios';
    } else {
      this.activePhase = 'complete';
    }
  }

  private saveAndNotify(): void {
    void persistArchiveSave(this.saveData);
    this.onStateChanged();
  }

  private render(): void {
    const doc = this.getActiveDocument();
    const prog = this.getProgress(doc.id);
    const completedCases = this.getCompletedCaseCount();
    const hasProgress = this.getTotalDecodedClauses() > 0 || completedCases > 0;

    if (this.screen === 'title') {
      this.root.innerHTML = `
        <div class="title-stage">
          <div class="title-folio" role="dialog" aria-label="Parchment and Precedent Title">
            <img class="title-seal" src="assets/sprites/prop_wax_seal.png" alt="Archive Wax Seal" />
            <div class="title-kicker">CIVIC ARCHIVE &amp; EVIDENCE DESK · G10–G12</div>
            <h1 class="title-heading">Parchment &amp; Precedent</h1>
            <p class="title-sub">
              Unpack landmark charters, treaties, and constitutional clauses into plain-English obligations, trace checks and balances, and apply governing precedent—at your own unhurried pace.
            </p>
            <div class="title-pillars">
              <span><strong>4</strong> Historical Folios</span>
              <span><strong>3</strong> Desk Investigations</span>
              <span><strong>Untimed</strong> Study Mode</span>
            </div>
            <div class="title-actions">
              <button class="btn-primary btn-lg" id="btn-start-archive" type="button">
                ${hasProgress ? 'Continue Decoding' : 'Enter Archive Desk'}
              </button>
              <button class="btn-secondary" id="btn-title-guide" type="button">
                How to Decode
              </button>
            </div>
          </div>
        </div>
        ${this.showGuideModal ? this.renderGuideModal() : ''}
      `;
      this.bindTitleEvents();
      return;
    }

    const clausesDone = prog.decodedClauseIds.length;
    const clausesTotal = doc.clauses.length;
    const checksDone = prog.matchedCheckIds.length;
    const checksTotal = doc.checks.length;
    const scenariosDone = prog.solvedScenarioIds.length;
    const scenariosTotal = doc.scenarios.length;

    const checksUnlocked = clausesDone === clausesTotal;
    const scenariosUnlocked = checksUnlocked && checksDone === checksTotal;

    this.root.innerHTML = `
      <div class="desk-shell">
        <header class="desk-topbar">
          <div class="topbar-left">
            <button class="case-switcher-btn" id="btn-open-archive" type="button" title="Select Archive Folio">
              <span class="case-num">${doc.romanNumeral}</span>
              <span class="case-title-text">${doc.title}</span>
              <span class="case-caret" aria-hidden="true">▾</span>
            </button>
          </div>

          <nav class="phase-stepper" aria-label="Investigation Steps">
            <button class="step-pill ${this.activePhase === 'unpack' ? 'is-active' : ''} ${clausesDone === clausesTotal ? 'is-done' : ''}" data-phase="unpack" type="button">
              <span class="step-idx">1</span>
              <span class="step-label">Clauses</span>
              <span class="step-count">${clausesDone}/${clausesTotal}</span>
            </button>
            <button class="step-pill ${this.activePhase === 'checks' ? 'is-active' : ''} ${checksDone === checksTotal ? 'is-done' : ''}" data-phase="checks" ${!checksUnlocked ? 'disabled' : ''} type="button">
              <span class="step-idx">2</span>
              <span class="step-label">Checks</span>
              <span class="step-count">${checksDone}/${checksTotal}</span>
            </button>
            <button class="step-pill ${this.activePhase === 'scenarios' ? 'is-active' : ''} ${scenariosDone === scenariosTotal ? 'is-done' : ''}" data-phase="scenarios" ${!scenariosUnlocked ? 'disabled' : ''} type="button">
              <span class="step-idx">3</span>
              <span class="step-label">Scenarios</span>
              <span class="step-count">${scenariosDone}/${scenariosTotal}</span>
            </button>
          </nav>

          <div class="topbar-right">
            <div class="score-badge" title="Archivist Precedent Points">
              <span class="score-val">${this.saveData.score}</span>
              <span class="score-lbl">PTS</span>
            </div>
            <button class="icon-btn" id="btn-guide" type="button" title="How to Decode">Guide</button>
            <button class="icon-btn" id="btn-mute" type="button" title="Toggle Sound">
              ${archiveAudio.isMuted() ? 'Muted' : 'Sound'}
            </button>
          </div>
        </header>

        <main class="desk-workspace">
          ${this.renderWorkspaceBody(doc, prog)}
        </main>
      </div>

      ${this.showArchiveModal ? this.renderArchiveModal() : ''}
      ${this.showGuideModal ? this.renderGuideModal() : ''}
    `;

    this.bindDeskEvents(doc, prog);

    if (this.activePhase === 'checks') {
      requestAnimationFrame(() => this.drawCheckThreads());
    }
  }

  private renderWorkspaceBody(doc: CivicDocument, prog: CaseProgress): string {
    if (this.activePhase === 'unpack') {
      return this.renderUnpackPhase(doc, prog);
    }
    if (this.activePhase === 'checks') {
      return this.renderChecksPhase(doc, prog);
    }
    if (this.activePhase === 'scenarios') {
      return this.renderScenariosPhase(doc, prog);
    }
    return this.renderCompletePhase(doc);
  }

  private renderParchmentSheet(
    doc: CivicDocument,
    prog: CaseProgress,
    mode: 'unpack' | 'scenarios',
    activeScenarioClauseTarget?: string,
  ): string {
    const clausesHtml = doc.clauses
      .map((clause) => {
        const isDecoded = prog.decodedClauseIds.includes(clause.id);
        const isActive = mode === 'unpack' && clause.id === this.activeClauseId;
        const isScenarioMatched =
          mode === 'scenarios' && activeScenarioClauseTarget === clause.id;
        const partMeta = FUNCTIONAL_PART_META[clause.part];

        const highlightedText = this.highlightKeyPhrase(
          clause.archaicText,
          clause.keyPhrase,
          isActive || isDecoded || isScenarioMatched,
        );

        return `
          <button
            type="button"
            class="parchment-clause ${isActive ? 'is-active' : ''} ${isDecoded ? 'is-decoded' : ''} ${mode === 'scenarios' ? 'is-scenario-target' : ''} ${isScenarioMatched ? 'is-ruled' : ''}"
            data-clause-id="${clause.id}"
          >
            <div class="clause-header-row">
              <span class="clause-section">${clause.sectionLabel}</span>
              ${
                isDecoded
                  ? `<span class="clause-part-tag" style="--tag-color:${partMeta.color}">${partMeta.shortLabel}</span>`
                  : `<span class="clause-pending-tag">Undecoded</span>`
              }
            </div>
            <p class="clause-archaic">&ldquo;${highlightedText}&rdquo;</p>
            ${
              isDecoded
                ? `<div class="clause-decoded-note">
                     <span class="seal-dot" aria-hidden="true"></span>
                     <span>${clause.plainSummary}</span>
                   </div>`
                : ''
            }
          </button>
        `;
      })
      .join('');

    return `
      <section class="parchment-panel" aria-label="Historical Document">
        <div class="parchment-sheet">
          <div class="parchment-meta-row">
            <span class="parchment-era">${doc.eraLabel}</span>
            <span class="parchment-code">${doc.archiveCode}</span>
          </div>
          <h2 class="parchment-title">${doc.title}</h2>
          <p class="parchment-subtitle">${doc.subtitle}</p>
          <div class="parchment-divider" aria-hidden="true"></div>
          <div class="parchment-clauses">
            ${clausesHtml}
          </div>
        </div>
      </section>
    `;
  }

  private highlightKeyPhrase(text: string, phrase: string, active: boolean): string {
    if (!active || !phrase) return text;
    const idx = text.toLowerCase().indexOf(phrase.toLowerCase());
    if (idx < 0) return text;
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + phrase.length);
    const after = text.slice(idx + phrase.length);
    return `${before}<mark class="quill-mark">${match}</mark>${after}`;
  }

  private renderUnpackPhase(doc: CivicDocument, prog: CaseProgress): string {
    const activeClause: DocumentClause =
      doc.clauses.find((c) => c.id === this.activeClauseId) ?? doc.clauses[0];
    const isAlreadyDecoded = prog.decodedClauseIds.includes(activeClause.id);
    const allDecoded = prog.decodedClauseIds.length === doc.clauses.length;
    const shuffledOptions: PlainOption[] = deterministicShuffle(
      activeClause.options,
      activeClause.id,
    );

    const partButtons = PART_ORDER.map((partKey) => {
      const meta = FUNCTIONAL_PART_META[partKey];
      const selected =
        isAlreadyDecoded
          ? activeClause.part === partKey
          : this.selectedPart === partKey;
      return `
        <button
          type="button"
          class="part-choice-btn ${selected ? 'is-selected' : ''}"
          style="--part-accent:${meta.color}"
          data-part="${partKey}"
          ${isAlreadyDecoded ? 'disabled' : ''}
        >
          <span class="part-choice-title">${meta.label}</span>
        </button>
      `;
    }).join('');

    const optionCards = shuffledOptions
      .map((opt) => {
        const selected = isAlreadyDecoded
          ? opt.isCorrect
          : this.selectedOptionId === opt.id;
        return `
          <button
            type="button"
            class="plain-option-card ${selected ? 'is-selected' : ''} ${isAlreadyDecoded && opt.isCorrect ? 'is-verified' : ''}"
            data-option-id="${opt.id}"
            ${isAlreadyDecoded ? 'disabled' : ''}
          >
            <span class="option-bullet" aria-hidden="true"></span>
            <span class="option-text">${opt.text}</span>
          </button>
        `;
      })
      .join('');

    const canSubmit = !isAlreadyDecoded && Boolean(this.selectedPart && this.selectedOptionId);

    return `
      <div class="two-col-layout">
        ${this.renderParchmentSheet(doc, prog, 'unpack')}
        <aside class="sidebar-panel" aria-label="Plain-English Decoder">
          <div class="sidebar-card">
            <div class="sidebar-header">
              <span class="sidebar-kicker">STEP 1 · CLAUSE DECODER</span>
              <h3 class="sidebar-title">${activeClause.sectionLabel}</h3>
            </div>

            <div class="decoder-block">
              <div class="decoder-label">1. Identify Functional Part</div>
              <div class="part-grid">${partButtons}</div>
            </div>

            <div class="decoder-block">
              <div class="decoder-label">2. Select Plain-English Obligation or Right</div>
              <div class="option-stack">${optionCards}</div>
            </div>

            ${this.renderFeedbackBanner(
              isAlreadyDecoded
                ? {
                    tone: 'success',
                    title: `Stamped · ${FUNCTIONAL_PART_META[activeClause.part].label}`,
                    body: activeClause.explanation,
                  }
                : this.feedback,
            )}

            <div class="sidebar-footer-actions">
              ${
                !isAlreadyDecoded
                  ? `<button class="btn-primary" id="btn-verify-clause" type="button" ${canSubmit ? '' : 'disabled'}>
                       Verify &amp; Stamp Clause
                     </button>`
                  : allDecoded
                    ? `<button class="btn-primary" id="btn-goto-checks" type="button">
                         Proceed to Checks &amp; Balances &rarr;
                       </button>`
                    : `<button class="btn-primary" id="btn-next-clause" type="button">
                         Next Undecoded Clause &rarr;
                       </button>`
              }
            </div>
          </div>
        </aside>
      </div>
    `;
  }

  private renderChecksPhase(doc: CivicDocument, prog: CaseProgress): string {
    const allMatched = prog.matchedCheckIds.length === doc.checks.length;
    const shuffledOversights = deterministicShuffle(doc.checks, `${doc.id}-oversights`);

    const clauseNodesHtml = doc.checks
      .map((pair, idx) => {
        const matched = prog.matchedCheckIds.includes(pair.id);
        const selected = this.selectedCheckClauseId === pair.id;
        return `
          <button
            type="button"
            class="evidence-node clause-node ${selected ? 'is-selected' : ''} ${matched ? 'is-matched' : ''}"
            data-check-clause="${pair.id}"
            ${matched ? 'disabled' : ''}
          >
            <div class="node-kicker">CLAUSE ${idx + 1}</div>
            <div class="node-body">${pair.clauseSummary}</div>
            <span class="node-pin right-pin" aria-hidden="true"></span>
          </button>
        `;
      })
      .join('');

    const oversightNodesHtml = shuffledOversights
      .map((pair) => {
        const matched = prog.matchedCheckIds.includes(pair.id);
        return `
          <button
            type="button"
            class="evidence-node oversight-node ${matched ? 'is-matched' : ''} ${this.selectedCheckClauseId && !matched ? 'is-ready' : ''}"
            data-check-oversight="${pair.oversightId}"
            ${matched ? 'disabled' : ''}
          >
            <span class="node-pin left-pin" aria-hidden="true"></span>
            <div class="node-kicker">INSTITUTIONAL CHECK</div>
            <div class="node-title">${pair.oversightTitle}</div>
            <div class="node-body">${pair.oversightDetail}</div>
          </button>
        `;
      })
      .join('');

    return `
      <section class="checks-board-wrap" aria-label="Checks and Balances Evidence Board">
        <div class="checks-header-bar">
          <div>
            <span class="sidebar-kicker">STEP 2 · CHECKS &amp; BALANCES TRACING</span>
            <h2 class="checks-title">Connect each governing clause to the institutional check that balances it.</h2>
          </div>
          <div class="checks-instruction-pill">
            ${
              allMatched
                ? 'All institutional checks verified'
                : this.selectedCheckClauseId
                  ? 'Now select the matching Institutional Check on the right'
                  : 'Select a Clause node on the left to begin a trace'
            }
          </div>
        </div>

        <div class="checks-stage" id="checks-stage">
          <svg class="checks-svg" id="checks-svg" aria-hidden="true"></svg>
          <div class="checks-col">
            <div class="checks-col-heading">Governing Clauses</div>
            ${clauseNodesHtml}
          </div>
          <div class="checks-col">
            <div class="checks-col-heading">Oversight &amp; Institutional Balances</div>
            ${oversightNodesHtml}
          </div>
        </div>

        <div class="checks-footer">
          <div class="checks-feedback-slot">
            ${this.renderFeedbackBanner(this.feedback)}
          </div>
          ${
            allMatched
              ? `<button class="btn-primary" id="btn-goto-scenarios" type="button">
                   Proceed to Civic Scenarios &rarr;
                 </button>`
              : ''
          }
        </div>
      </section>
    `;
  }

  private renderScenariosPhase(doc: CivicDocument, prog: CaseProgress): string {
    const scenario =
      doc.scenarios[this.activeScenarioIndex] ?? doc.scenarios[0];
    const isSolved = prog.solvedScenarioIds.includes(scenario.id);
    const allSolved = prog.solvedScenarioIds.length === doc.scenarios.length;

    return `
      <div class="two-col-layout">
        ${this.renderParchmentSheet(
          doc,
          prog,
          'scenarios',
          isSolved ? scenario.governingClauseId : undefined,
        )}
        <aside class="sidebar-panel" aria-label="Civic Scenario Evidence Card">
          <div class="sidebar-card">
            <div class="sidebar-header">
              <span class="sidebar-kicker">STEP 3 · CIVIC SCENARIO (${this.activeScenarioIndex + 1} OF ${doc.scenarios.length})</span>
              <h3 class="sidebar-title">${scenario.title}</h3>
              <span class="scenario-tag">${scenario.contextTag}</span>
            </div>

            <div class="scenario-card-body">
              <p class="scenario-narrative">${scenario.narrative}</p>
            </div>

            <div class="scenario-prompt-box">
              <strong>Archivist Task:</strong> Select the exact governing clause on the parchment sheet to the left that resolves this civic scenario.
            </div>

            ${this.renderFeedbackBanner(
              isSolved
                ? {
                    tone: 'success',
                    title: 'Precedent Established',
                    body: scenario.rulingExplanation,
                  }
                : this.feedback,
            )}

            <div class="sidebar-footer-actions">
              ${
                isSolved && !allSolved
                  ? `<button class="btn-primary" id="btn-next-scenario" type="button">
                       Next Civic Scenario &rarr;
                     </button>`
                  : ''
              }
              ${
                allSolved
                  ? `<button class="btn-primary" id="btn-seal-case" type="button">
                       Seal Archive Case &rarr;
                     </button>`
                  : ''
              }
            </div>
          </div>
        </aside>
      </div>
    `;
  }

  private renderCompletePhase(doc: CivicDocument): string {
    const currentIndex = CIVIC_DOCUMENTS.findIndex((d) => d.id === doc.id);
    const nextDoc =
      CIVIC_DOCUMENTS.find(
        (d, idx) => idx > currentIndex && !this.getProgress(d.id).completed,
      ) ?? CIVIC_DOCUMENTS.find((d) => !this.getProgress(d.id).completed);
    const allComplete = this.getCompletedCaseCount() === CIVIC_DOCUMENTS.length;

    return `
      <section class="complete-stage" aria-label="Case Sealed Summary">
        <div class="complete-card">
          <img class="complete-seal-img" src="assets/sprites/prop_wax_seal.png" alt="Crimson Wax Seal" />
          <div class="sidebar-kicker">${allComplete ? 'FULL ARCHIVE MASTERED' : 'CASE FOLIO SEALED'}</div>
          <h2 class="complete-title">${doc.title}</h2>
          <p class="complete-sub">
            All ${doc.clauses.length} clauses unpacked, ${doc.checks.length} institutional checks traced, and ${doc.scenarios.length} civic precedents established.
          </p>

          <div class="complete-summary-grid">
            ${doc.clauses
              .map(
                (c) => `
                  <div class="summary-chip">
                    <span class="summary-part" style="color:${FUNCTIONAL_PART_META[c.part].color}">
                      ${FUNCTIONAL_PART_META[c.part].label}
                    </span>
                    <span class="summary-text">${c.plainSummary}</span>
                  </div>
                `,
              )
              .join('')}
          </div>

          <div class="complete-actions">
            ${
              nextDoc
                ? `<button class="btn-primary" id="btn-next-case" data-next-case="${nextDoc.id}" type="button">
                     Open ${nextDoc.romanNumeral}: ${nextDoc.title} &rarr;
                   </button>`
                : ''
            }
            <button class="btn-secondary" id="btn-review-archive" type="button">
              Browse Archive Folios (${this.getCompletedCaseCount()}/${CIVIC_DOCUMENTS.length})
            </button>
          </div>
        </div>
      </section>
    `;
  }

  private renderFeedbackBanner(fb: FeedbackState | null): string {
    if (!fb) return '';
    return `
      <div class="feedback-banner is-${fb.tone}" role="status" aria-live="polite">
        <div class="feedback-title">${fb.title}</div>
        <div class="feedback-body">${fb.body}</div>
      </div>
    `;
  }

  private renderArchiveModal(): string {
    const cards = CIVIC_DOCUMENTS.map((doc) => {
      const prog = this.getProgress(doc.id);
      const isCurrent = doc.id === this.saveData.activeCaseId;
      const decoded = prog.decodedClauseIds.length;
      const total = doc.clauses.length;

      return `
        <button
          type="button"
          class="folio-card ${isCurrent ? 'is-current' : ''} ${prog.completed ? 'is-complete' : ''}"
          data-open-case="${doc.id}"
        >
          <div class="folio-thumb-wrap">
            <img class="folio-thumb" src="assets/sprites/prop_dossier_folio.png" alt="" />
            ${
              prog.completed
                ? `<img class="folio-seal-overlay" src="assets/sprites/prop_wax_seal.png" alt="Sealed" />`
                : ''
            }
          </div>
          <div class="folio-meta">
            <div class="folio-kicker">${doc.romanNumeral} · ${doc.archiveCode}</div>
            <div class="folio-title">${doc.title}</div>
            <div class="folio-sub">${doc.eraLabel}</div>
            <div class="folio-status">
              ${
                prog.completed
                  ? '<span class="status-sealed">Sealed &amp; Verified</span>'
                  : `<span>${decoded}/${total} Clauses Decoded</span>`
              }
            </div>
          </div>
        </button>
      `;
    }).join('');

    return `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-sheet modal-wide" role="dialog" aria-label="Civic Archive Index">
          <div class="modal-header">
            <div>
              <div class="sidebar-kicker">CIVIC ARCHIVE INDEX</div>
              <h2 class="modal-title">Select a Historical Document Folio</h2>
            </div>
            <button class="icon-btn" id="btn-close-modal" type="button">Close</button>
          </div>
          <div class="folio-grid">${cards}</div>
        </div>
      </div>
    `;
  }

  private renderGuideModal(): string {
    const partsHtml = PART_ORDER.map((key) => {
      const meta = FUNCTIONAL_PART_META[key];
      return `
        <div class="guide-part-row">
          <span class="clause-part-tag" style="--tag-color:${meta.color}">${meta.label}</span>
          <span>${meta.description}</span>
        </div>
      `;
    }).join('');

    return `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-sheet" role="dialog" aria-label="How to Decode Civic Documents">
          <div class="modal-header">
            <div>
              <div class="sidebar-kicker">ARCHIVIST FIELD GUIDE</div>
              <h2 class="modal-title">How to Decode Civic Documents</h2>
            </div>
            <button class="icon-btn" id="btn-close-modal" type="button">Close</button>
          </div>
          <div class="guide-body">
            <p class="guide-intro">
              Work through each historical document at your own unhurried pace—there are no timers or penalties.
            </p>
            <div class="guide-steps">
              <div><strong>1. Unpack Clauses:</strong> Read the highlighted archaic clause on the parchment, classify its functional part, and match its plain-English meaning.</div>
              <div><strong>2. Trace Checks &amp; Balances:</strong> Connect governing clauses to the institutional oversight mechanism that balances them.</div>
              <div><strong>3. Apply Precedent:</strong> Read a grounded real-world civic scenario and click the exact governing clause on the parchment.</div>
            </div>
            <div class="guide-section-heading">Four Functional Parts</div>
            <div class="guide-parts">${partsHtml}</div>
          </div>
        </div>
      </div>
    `;
  }

  private bindTitleEvents(): void {
    this.root
      .querySelector('#btn-start-archive')
      ?.addEventListener('click', () => this.startFromTitle());

    this.root.querySelector('#btn-title-guide')?.addEventListener('click', () => {
      void archiveAudio.ensureUnlockedAndPlaying();
      archiveAudio.playSfx('select');
      this.showGuideModal = true;
      this.render();
    });

    this.bindModalClose();
  }

  private bindModalClose(): void {
    this.root.querySelector('#btn-close-modal')?.addEventListener('click', () => {
      archiveAudio.playSfx('select');
      this.showArchiveModal = false;
      this.showGuideModal = false;
      this.render();
    });

    this.root.querySelector('#modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        archiveAudio.playSfx('select');
        this.showArchiveModal = false;
        this.showGuideModal = false;
        this.render();
      }
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-open-case]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.openCase;
        if (id) this.openCase(id);
      });
    });
  }

  private bindDeskEvents(doc: CivicDocument, prog: CaseProgress): void {
    this.root.querySelector('#btn-open-archive')?.addEventListener('click', () => {
      void archiveAudio.ensureUnlockedAndPlaying();
      archiveAudio.playSfx('paper_turn');
      this.showArchiveModal = true;
      this.render();
    });

    this.root.querySelector('#btn-guide')?.addEventListener('click', () => {
      void archiveAudio.ensureUnlockedAndPlaying();
      archiveAudio.playSfx('select');
      this.showGuideModal = true;
      this.render();
    });

    this.root.querySelector('#btn-mute')?.addEventListener('click', () => {
      archiveAudio.toggleMute();
      this.render();
    });

    // Phase navigation pills
    this.root.querySelectorAll<HTMLButtonElement>('[data-phase]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const phase = btn.dataset.phase as GamePhase;
        if (!phase || btn.disabled) return;
        archiveAudio.playSfx('paper_turn');
        this.activePhase = phase;
        this.feedback = null;
        this.selectedCheckClauseId = null;
        if (phase === 'scenarios') {
          this.activeScenarioIndex = this.findFirstUnsolvedScenarioIndex(doc);
        }
        this.onStateChanged();
        this.render();
      });
    });

    // Clause clicks on parchment
    this.root.querySelectorAll<HTMLButtonElement>('[data-clause-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const clauseId = btn.dataset.clauseId;
        if (!clauseId) return;
        if (this.activePhase === 'unpack') {
          archiveAudio.playSfx('select');
          this.activeClauseId = clauseId;
          this.selectedPart = null;
          this.selectedOptionId = null;
          this.feedback = null;
          this.render();
        } else if (this.activePhase === 'scenarios') {
          this.handleScenarioClausePick(doc, prog, clauseId);
        }
      });
    });

    // Unpack phase controls
    this.root.querySelectorAll<HTMLButtonElement>('[data-part]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        archiveAudio.playSfx('select');
        this.selectedPart = btn.dataset.part as FunctionalPart;
        this.feedback = null;
        this.render();
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-option-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        archiveAudio.playSfx('select');
        this.selectedOptionId = btn.dataset.optionId ?? null;
        this.feedback = null;
        this.render();
      });
    });

    this.root.querySelector('#btn-verify-clause')?.addEventListener('click', () => {
      this.handleVerifyClause(doc, prog);
    });

    this.root.querySelector('#btn-next-clause')?.addEventListener('click', () => {
      archiveAudio.playSfx('paper_turn');
      this.activeClauseId = this.findFirstUndecodedClauseId(doc);
      this.selectedPart = null;
      this.selectedOptionId = null;
      this.feedback = null;
      this.render();
    });

    this.root.querySelector('#btn-goto-checks')?.addEventListener('click', () => {
      archiveAudio.playSfx('paper_turn');
      this.activePhase = 'checks';
      this.feedback = null;
      this.selectedCheckClauseId = null;
      this.onStateChanged();
      this.render();
    });

    // Checks & Balances controls
    this.root.querySelectorAll<HTMLButtonElement>('[data-check-clause]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.checkClause;
        if (!id || btn.disabled) return;
        archiveAudio.playSfx('select');
        this.selectedCheckClauseId = id;
        this.feedback = null;
        this.render();
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-check-oversight]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oversightId = btn.dataset.checkOversight;
        if (!oversightId || btn.disabled) return;
        this.handleOversightPick(doc, prog, oversightId);
      });
    });

    this.root.querySelector('#btn-goto-scenarios')?.addEventListener('click', () => {
      archiveAudio.playSfx('paper_turn');
      this.activePhase = 'scenarios';
      this.activeScenarioIndex = this.findFirstUnsolvedScenarioIndex(doc);
      this.feedback = null;
      this.onStateChanged();
      this.render();
    });

    // Scenarios controls
    this.root.querySelector('#btn-next-scenario')?.addEventListener('click', () => {
      archiveAudio.playSfx('paper_turn');
      this.activeScenarioIndex = this.findFirstUnsolvedScenarioIndex(doc);
      this.feedback = null;
      this.render();
    });

    this.root.querySelector('#btn-seal-case')?.addEventListener('click', () => {
      prog.completed = true;
      this.activePhase = 'complete';
      this.feedback = null;
      archiveAudio.playSfx('case_sealed', { volume: 0.72 });
      deskEvents.emit('desk:case-sealed');
      this.saveAndNotify();
      this.render();
    });

    // Complete screen controls
    this.root.querySelector<HTMLButtonElement>('#btn-next-case')?.addEventListener('click', (e) => {
      const nextId = (e.currentTarget as HTMLButtonElement).dataset.nextCase;
      if (nextId) this.openCase(nextId);
    });

    this.root.querySelector('#btn-review-archive')?.addEventListener('click', () => {
      archiveAudio.playSfx('paper_turn');
      this.showArchiveModal = true;
      this.render();
    });

    this.bindModalClose();
  }

  private handleVerifyClause(doc: CivicDocument, prog: CaseProgress): void {
    const clause = doc.clauses.find((c) => c.id === this.activeClauseId);
    if (!clause || !this.selectedPart || !this.selectedOptionId) return;

    const chosenOption = clause.options.find((o) => o.id === this.selectedOptionId);
    if (!chosenOption) return;

    const partRight = this.selectedPart === clause.part;
    const optionRight = chosenOption.isCorrect;

    if (partRight && optionRight) {
      if (!prog.decodedClauseIds.includes(clause.id)) {
        prog.decodedClauseIds.push(clause.id);
        this.saveData.score += 30;
      }
      this.feedback = {
        tone: 'success',
        title: `Stamped · ${FUNCTIONAL_PART_META[clause.part].label}`,
        body: clause.explanation,
      };
      archiveAudio.playSfx('quill_chime');
      archiveAudio.playSfx('stamp_thud', { volume: 0.45 });
      deskEvents.emit('desk:stamp', { xNorm: 0.34, yNorm: 0.5 });
      this.saveAndNotify();
      this.render();
      return;
    }

    archiveAudio.playSfx('retry');
    if (!partRight && !optionRight) {
      this.feedback = {
        tone: 'hint',
        title: 'Re-examine Both the Part & Meaning',
        body: `${chosenOption.hint} Also consider whether the clause states a broad purpose, names a grievance/principle, grants an authority, or restricts power.`,
      };
    } else if (!partRight) {
      const selectedLabel = FUNCTIONAL_PART_META[this.selectedPart].label;
      this.feedback = {
        tone: 'hint',
        title: `Plain-English Meaning Fits — Check the Functional Part`,
        body: `Your translation is accurate, but this clause is not "${selectedLabel}". Look closely at the underlined phrase "${clause.keyPhrase}" to see what structural role it plays.`,
      };
    } else {
      this.feedback = {
        tone: 'hint',
        title: `Functional Part Correct — Refine the Translation`,
        body: chosenOption.hint,
      };
    }
    this.render();
  }

  private handleOversightPick(
    doc: CivicDocument,
    prog: CaseProgress,
    oversightId: string,
  ): void {
    if (!this.selectedCheckClauseId) {
      archiveAudio.playSfx('select');
      this.feedback = {
        tone: 'hint',
        title: 'Choose a Clause First',
        body: 'Select one of the Governing Clause nodes on the left, then click the Institutional Check on the right that balances it.',
      };
      this.render();
      return;
    }

    const pair = doc.checks.find((c) => c.id === this.selectedCheckClauseId);
    if (!pair) return;

    if (pair.oversightId === oversightId) {
      if (!prog.matchedCheckIds.includes(pair.id)) {
        prog.matchedCheckIds.push(pair.id);
        this.saveData.score += 35;
      }
      this.selectedCheckClauseId = null;
      this.feedback = {
        tone: 'success',
        title: `Check Verified · ${pair.oversightTitle}`,
        body: pair.explanation,
      };
      archiveAudio.playSfx('quill_chime');
      deskEvents.emit('desk:shimmer', { xNorm: 0.5, yNorm: 0.5, color: 0xe2bc70 });
      this.saveAndNotify();
      this.render();
    } else {
      archiveAudio.playSfx('retry');
      this.feedback = {
        tone: 'hint',
        title: 'Not That Institutional Balance',
        body: `Think about which body or safeguard directly restrains or enforces: "${pair.clauseSummary}"`,
      };
      this.render();
    }
  }

  private handleScenarioClausePick(
    doc: CivicDocument,
    prog: CaseProgress,
    clauseId: string,
  ): void {
    const scenario = doc.scenarios[this.activeScenarioIndex];
    if (!scenario) return;

    if (prog.solvedScenarioIds.includes(scenario.id)) {
      return;
    }

    if (clauseId === scenario.governingClauseId) {
      prog.solvedScenarioIds.push(scenario.id);
      this.saveData.score += 40;
      this.feedback = {
        tone: 'success',
        title: 'Precedent Established',
        body: scenario.rulingExplanation,
      };
      archiveAudio.playSfx('quill_chime');
      archiveAudio.playSfx('stamp_thud', { volume: 0.48 });
      deskEvents.emit('desk:stamp', { xNorm: 0.35, yNorm: 0.52 });
      this.saveAndNotify();
      this.render();
    } else {
      archiveAudio.playSfx('retry');
      this.feedback = {
        tone: 'hint',
        title: 'Different Clause Applies Here',
        body: scenario.wrongHint,
      };
      this.render();
    }
  }

  private drawCheckThreads(): void {
    const stage = this.root.querySelector<HTMLElement>('#checks-stage');
    const svg = this.root.querySelector<SVGSVGElement>('#checks-svg');
    if (!stage || !svg) return;

    const doc = this.getActiveDocument();
    const prog = this.getProgress(doc.id);
    const stageRect = stage.getBoundingClientRect();

    svg.setAttribute('width', `${stageRect.width}`);
    svg.setAttribute('height', `${stageRect.height}`);
    svg.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);

    const lines: string[] = [];
    for (const pair of doc.checks) {
      if (!prog.matchedCheckIds.includes(pair.id)) continue;
      const leftEl = stage.querySelector<HTMLElement>(
        `[data-check-clause="${pair.id}"]`,
      );
      const rightEl = stage.querySelector<HTMLElement>(
        `[data-check-oversight="${pair.oversightId}"]`,
      );
      if (!leftEl || !rightEl) continue;

      const lr = leftEl.getBoundingClientRect();
      const rr = rightEl.getBoundingClientRect();
      const x1 = lr.right - stageRect.left;
      const y1 = lr.top + lr.height * 0.5 - stageRect.top;
      const x2 = rr.left - stageRect.left;
      const y2 = rr.top + rr.height * 0.5 - stageRect.top;
      const cx = (x1 + x2) * 0.5;

      lines.push(
        `<path d="M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}" fill="none" stroke="rgba(216,180,106,0.9)" stroke-width="3.5" stroke-linecap="round" />`,
      );
      lines.push(
        `<path d="M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}" fill="none" stroke="rgba(148,42,42,0.85)" stroke-width="1.5" stroke-dasharray="6 4" />`,
      );
    }

    svg.innerHTML = lines.join('');
  }
}
