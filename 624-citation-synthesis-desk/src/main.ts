import { DeskAudio } from './audio';
import {
  CREDIBILITY_TIERS,
  METHODOLOGIES,
  SOURCES,
  SYNTHESIZED_THESIS,
} from './data/sources';
import { PendingLinkRequest, SynthesisGame } from './game/SynthesisGame';
import { CredibilityTier, Methodology, RelationType, SourceData } from './types';

const SOURCE_MAP = new Map<string, SourceData>(SOURCES.map((s) => [s.id, s]));

function getEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing required element #${id}`);
  return el as T;
}

async function boot(): Promise<void> {
  // Wait briefly for offline Spectral font so Canvas text renders crisply
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // Fallback font still works cleanly
  }

  const canvas = getEl<HTMLCanvasElement>('desk-canvas');
  const titleOverlay = getEl<HTMLDivElement>('title-overlay');
  const btnStart = getEl<HTMLButtonElement>('btn-start');
  const hudTop = getEl<HTMLElement>('hud-top');

  const statTagged = getEl<HTMLElement>('stat-tagged');
  const statThreads = getEl<HTMLElement>('stat-threads');
  const statPillars = getEl<HTMLElement>('stat-pillars');

  const btnLinkMode = getEl<HTMLButtonElement>('btn-link-mode');
  const btnCheck = getEl<HTMLButtonElement>('btn-check');
  const btnPillars = getEl<HTMLButtonElement>('btn-pillars');
  const btnGuide = getEl<HTMLButtonElement>('btn-guide');
  const btnMute = getEl<HTMLButtonElement>('btn-mute');
  const btnReset = getEl<HTMLButtonElement>('btn-reset');

  const inspectorPanel = getEl<HTMLElement>('inspector-panel');
  const inspectorReopen = getEl<HTMLButtonElement>('inspector-reopen');
  const btnCloseInspector = getEl<HTMLButtonElement>('btn-close-inspector');
  const inspCode = getEl<HTMLElement>('insp-code');
  const inspVenue = getEl<HTMLElement>('insp-venue');
  const inspTitle = getEl<HTMLElement>('insp-title');
  const inspAuthor = getEl<HTMLElement>('insp-author');
  const inspAbstract = getEl<HTMLElement>('insp-abstract');
  const inspLimitation = getEl<HTMLElement>('insp-limitation');
  const inspMethodStatus = getEl<HTMLElement>('insp-method-status');
  const inspCredStatus = getEl<HTMLElement>('insp-cred-status');
  const inspMethodGrid = getEl<HTMLDivElement>('insp-method-grid');
  const inspCredStack = getEl<HTMLDivElement>('insp-cred-stack');
  const inspFeedback = getEl<HTMLDivElement>('insp-feedback');
  const btnInspLink = getEl<HTMLButtonElement>('btn-insp-link');

  const linkPicker = getEl<HTMLDivElement>('link-picker');
  const pickerTitle = getEl<HTMLElement>('picker-title');
  const btnPickerClose = getEl<HTMLButtonElement>('btn-picker-close');
  const btnPickerRemove = getEl<HTMLButtonElement>('btn-picker-remove');

  const guideBanner = getEl<HTMLDivElement>('guide-banner');
  const btnDismissGuide = getEl<HTMLButtonElement>('btn-dismiss-guide');
  const toastBanner = getEl<HTMLDivElement>('toast-banner');

  const pillarsModal = getEl<HTMLDivElement>('pillars-modal');
  const pillarsList = getEl<HTMLDivElement>('pillars-list');
  const btnClosePillars = getEl<HTMLButtonElement>('btn-close-pillars');

  const audio = new DeskAudio();
  void audio.init();

  let toastTimer: number | null = null;
  let pendingLink: PendingLinkRequest | null = null;
  let guideDismissed = false;

  const showToast = (
    message: string,
    tone: 'neutral' | 'good' | 'hint' | 'celebrate'
  ) => {
    toastBanner.textContent = message;
    toastBanner.className = `visible ${tone}`;
    if (toastTimer !== null) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toastBanner.classList.remove('visible');
    }, 4600);
  };

  const renderLinkPicker = (req: PendingLinkRequest | null) => {
    pendingLink = req;
    if (!req) {
      linkPicker.classList.add('hidden');
      return;
    }
    const sA = SOURCE_MAP.get(req.fromId);
    const sB = SOURCE_MAP.get(req.toId);
    pickerTitle.textContent = `Connect ${sA?.code ?? req.fromId} ↔ ${sB?.code ?? req.toId}`;

    if (req.existingThreadId) {
      btnPickerRemove.classList.remove('hidden');
    } else {
      btnPickerRemove.classList.add('hidden');
    }

    linkPicker.classList.remove('hidden');
    const pw = 252;
    const ph = req.existingThreadId ? 245 : 210;
    const left = Math.max(12, Math.min(window.innerWidth - pw - 12, req.screenX - pw / 2));
    const top = Math.max(64, Math.min(window.innerHeight - ph - 12, req.screenY - ph / 2));
    linkPicker.style.left = `${Math.round(left)}px`;
    linkPicker.style.top = `${Math.round(top)}px`;
  };

  const renderPillarsModal = () => {
    pillarsList.innerHTML = '';

    for (const pillar of game.pillars) {
      const item = document.createElement('div');
      item.className = `pillar-item${pillar.unlocked ? ' unlocked' : ''}`;
      item.innerHTML = `
        <div class="pillar-top">
          <strong>Pillar ${pillar.number}: ${pillar.title}</strong>
          <span class="pillar-status">${pillar.unlocked ? 'Unlocked ✓' : 'Locked'}</span>
        </div>
        <p class="pillar-text">
          ${pillar.unlocked ? pillar.thesisContribution : `<em>Unlock condition:</em> ${pillar.requirementText}`}
        </p>
      `;
      pillarsList.appendChild(item);
    }

    if (game.completed) {
      const thesis = document.createElement('div');
      thesis.className = 'thesis-box';
      thesis.innerHTML = `
        <h3>★ Complete Synthesized Seminar Thesis</h3>
        <p>${SYNTHESIZED_THESIS}</p>
      `;
      pillarsList.appendChild(thesis);
    }
  };

  const syncUI = () => {
    const snap = game.getStateSnapshot();

    if (snap.screen === 'title') {
      titleOverlay.classList.remove('hidden');
      hudTop.classList.add('hidden');
      inspectorPanel.classList.add('hidden');
      inspectorReopen.classList.add('hidden');
      guideBanner.classList.add('hidden');
      return;
    }

    titleOverlay.classList.add('hidden');
    hudTop.classList.remove('hidden');
    inspectorPanel.classList.remove('hidden');

    if (!guideDismissed && window.innerWidth >= 820 && window.innerHeight >= 500) {
      guideBanner.classList.remove('hidden');
    } else {
      guideBanner.classList.add('hidden');
    }

    // Update HUD stats
    statTagged.textContent = `${snap.taggedCount}/${snap.totalSources}`;
    statThreads.textContent = `${snap.validThreadsCount}`;
    statPillars.textContent = `${snap.pillarsUnlocked}/${snap.totalPillars}`;

    btnLinkMode.classList.toggle('active', game.linkMode);
    btnLinkMode.textContent = game.linkMode ? 'Linking… (Cancel)' : 'Link Sources';
    btnPillars.classList.toggle('pillar-ready', snap.pillarsUnlocked > 0);
    btnPillars.textContent =
      snap.pillarsUnlocked === snap.totalPillars
        ? '★ Essay Thesis Ready'
        : `Essay Pillars (${snap.pillarsUnlocked}/3)`;

    btnMute.textContent = audio.isMuted() ? '🔇' : '🔊';

    // Inspector open/collapsed state
    inspectorPanel.classList.toggle('collapsed', !game.inspectorOpen);
    inspectorReopen.classList.toggle('hidden', game.inspectorOpen);

    // Populate selected card in Inspector
    const card = game.cards.find((c) => c.id === game.selectedCardId) ?? game.cards[0];
    const src = SOURCE_MAP.get(card.id)!;
    const fullyVerified = card.methodologyCorrect && card.credibilityCorrect;

    inspCode.textContent = src.code;
    inspCode.className = `source-badge${fullyVerified ? ' verified' : ''}`;
    inspVenue.textContent = src.peerReviewed
      ? `${src.venue} · Peer-Reviewed`
      : `${src.venue}`;
    inspVenue.className = `venue-pill${src.peerReviewed ? '' : ' preprint'}`;
    inspTitle.textContent = src.title;
    inspAuthor.textContent = `${src.authors} (${src.year}) · ${src.sampleSummary}`;
    inspAbstract.textContent = src.abstract;
    inspLimitation.textContent = src.limitation;

    inspMethodStatus.textContent = card.methodologyCorrect
      ? '✓ Accurate'
      : card.taggedMethodology
      ? 'Check clue'
      : '';
    inspMethodStatus.style.color = card.methodologyCorrect ? '#1b7f67' : '#b86f14';

    inspCredStatus.textContent = card.credibilityCorrect
      ? '✓ Accurate'
      : card.taggedCredibility
      ? 'Check clue'
      : '';
    inspCredStatus.style.color = card.credibilityCorrect ? '#1b7f67' : '#b86f14';

    // Methodology choices
    inspMethodGrid.innerHTML = '';
    for (const method of METHODOLOGIES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tag-choice';
      if (card.taggedMethodology === method) {
        btn.classList.add(card.methodologyCorrect ? 'selected-correct' : 'selected-hint');
      }
      btn.textContent = method;
      btn.addEventListener('click', () => {
        game.tagCard(card.id, method, undefined);
      });
      inspMethodGrid.appendChild(btn);
    }

    // Credibility choices
    inspCredStack.innerHTML = '';
    for (const tier of CREDIBILITY_TIERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tag-choice';
      if (card.taggedCredibility === tier) {
        btn.classList.add(card.credibilityCorrect ? 'selected-correct' : 'selected-hint');
      }
      btn.textContent = tier;
      btn.addEventListener('click', () => {
        game.tagCard(card.id, undefined, tier);
      });
      inspCredStack.appendChild(btn);
    }

    inspFeedback.textContent = card.feedbackText;
    inspFeedback.className = `feedback-box ${card.feedbackTone}`;

    btnInspLink.textContent = `Weave Thread from ${src.code} →`;

    if (!pillarsModal.classList.contains('hidden')) {
      renderPillarsModal();
    }
  };

  const game = new SynthesisGame(canvas, audio, {
    onStateChange: syncUI,
    onToast: showToast,
    onPendingLink: renderLinkPicker,
    onPillarUnlocked: (pillar) => {
      showToast(
        `★ Unlocked Pillar ${pillar.number}: ${pillar.title}! Open Essay Pillars to review.`,
        'celebrate'
      );
    },
    onAllComplete: () => {
      renderPillarsModal();
      pillarsModal.classList.remove('hidden');
    },
  });

  // Wire controls
  btnStart.addEventListener('click', () => {
    game.startGame();
    handleResize();
  });

  btnLinkMode.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    game.toggleLinkMode();
  });

  btnCheck.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    game.checkSynthesisFeedback();
  });

  btnPillars.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    audio.play('tag', { volume: 0.45 });
    renderPillarsModal();
    pillarsModal.classList.remove('hidden');
  });

  btnClosePillars.addEventListener('click', () => {
    pillarsModal.classList.add('hidden');
  });

  pillarsModal.addEventListener('click', (e) => {
    if (e.target === pillarsModal) {
      pillarsModal.classList.add('hidden');
    }
  });

  btnGuide.addEventListener('click', () => {
    guideDismissed = false;
    guideBanner.classList.toggle('hidden');
  });

  btnDismissGuide.addEventListener('click', () => {
    guideDismissed = true;
    guideBanner.classList.add('hidden');
  });

  btnMute.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    audio.toggleMute();
    syncUI();
  });

  btnReset.addEventListener('click', () => {
    game.resetDesk();
  });

  btnCloseInspector.addEventListener('click', () => {
    game.setInspectorOpen(false);
  });

  inspectorReopen.addEventListener('click', () => {
    if (!game.selectedCardId) {
      game.selectCard('s1');
    } else {
      game.setInspectorOpen(true);
    }
  });

  btnInspLink.addEventListener('click', () => {
    const id = game.selectedCardId ?? 's1';
    if (window.innerWidth < 820) {
      game.setInspectorOpen(false);
    }
    game.startLinkFromCard(id);
  });

  // Relationship Picker actions
  linkPicker.querySelectorAll<HTMLButtonElement>('.rel-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!pendingLink) return;
      const rel = btn.dataset.rel as RelationType;
      game.connectCards(pendingLink.fromId, pendingLink.toId, rel);
    });
  });

  btnPickerClose.addEventListener('click', () => {
    renderLinkPicker(null);
  });

  btnPickerRemove.addEventListener('click', () => {
    if (pendingLink?.existingThreadId) {
      game.removeThread(pendingLink.existingThreadId);
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (game.screen !== 'playing') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        game.startGame();
        handleResize();
      }
      return;
    }
    if (e.key === 'Escape') {
      renderLinkPicker(null);
      pillarsModal.classList.add('hidden');
      if (game.linkMode) game.toggleLinkMode(false);
    } else if (e.key.toLowerCase() === 'l') {
      game.toggleLinkMode();
    } else if (e.key.toLowerCase() === 'm') {
      audio.toggleMute();
      syncUI();
    }
  });

  // Responsive resize
  const handleResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const inspW = w <= 960 ? 300 : 344;
    const topH = hudTop.classList.contains('hidden') ? 54 : Math.max(50, hudTop.offsetHeight);
    game.resize(w, h, inspW, topH);
  };
  window.addEventListener('resize', handleResize);
  handleResize();

  // Register deterministic window.game handle
  window.game = {
    get state() {
      return game.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        game.step(dt);
      }
      game.render();
    },
    pause() {
      game.paused = true;
    },
    resume() {
      game.paused = false;
    },
    startGame() {
      game.startGame();
      handleResize();
    },
    resetDesk() {
      game.resetDesk();
    },
    selectCard(id: string | null) {
      game.selectCard(id);
    },
    tagCard(id: string, methodology?: Methodology, credibility?: CredibilityTier) {
      game.tagCard(id, methodology, credibility);
    },
    connectCards(fromId: string, toId: string, type: RelationType) {
      game.connectCards(fromId, toId, type);
    },
  };

  syncUI();

  // Main animation loop
  let lastTime = performance.now();
  const loop = (now: number) => {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    if (!game.paused) {
      game.step(dt);
    }
    game.render();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

void boot();
