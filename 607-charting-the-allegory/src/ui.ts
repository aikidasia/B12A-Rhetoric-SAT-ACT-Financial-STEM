import { ALLEGORY_MAPS } from './data/maps';
import type { AllegoryGame } from './game';

export class GameUI {
  private game: AllegoryGame;

  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private hudRoot: HTMLElement;
  private mapTabsEl: HTMLElement;
  private integrityValueEl: HTMLElement;
  private integrityFillEl: HTMLElement;
  private linksCounterEl: HTMLElement;
  private codexBtn: HTMLButtonElement;
  private codexCountEl: HTMLElement;
  private muteBtn: HTMLButtonElement;

  private marginaliaBadgeEl: HTMLElement;
  private marginaliaTitleEl: HTMLElement;
  private marginaliaClueEl: HTMLElement;
  private verifyBtn: HTMLButtonElement;
  private clearBtn: HTMLButtonElement;

  private codexModal: HTMLElement;
  private codexTabsEl: HTMLElement;
  private codexBodyEl: HTMLElement;
  private codexCloseBtn: HTMLButtonElement;

  private completeModal: HTMLElement;
  private completeTitleEl: HTMLElement;
  private completeRankEl: HTMLElement;
  private completeIntegrityEl: HTMLElement;
  private completeUnlockEl: HTMLElement;
  private completeCodexBtn: HTMLButtonElement;
  private completeNextBtn: HTMLButtonElement;

  constructor(game: AllegoryGame) {
    this.game = game;

    this.titleOverlay = this.req('title-overlay');
    this.startBtn = this.req('btn-start') as HTMLButtonElement;
    this.hudRoot = this.req('hud-root');
    this.mapTabsEl = this.req('map-tabs');
    this.integrityValueEl = this.req('integrity-value');
    this.integrityFillEl = this.req('integrity-fill');
    this.linksCounterEl = this.req('links-counter');
    this.codexBtn = this.req('btn-codex') as HTMLButtonElement;
    this.codexCountEl = this.req('codex-count');
    this.muteBtn = this.req('btn-mute') as HTMLButtonElement;

    this.marginaliaBadgeEl = this.req('marginalia-badge');
    this.marginaliaTitleEl = this.req('marginalia-title');
    this.marginaliaClueEl = this.req('marginalia-clue');
    this.verifyBtn = this.req('btn-verify') as HTMLButtonElement;
    this.clearBtn = this.req('btn-clear') as HTMLButtonElement;

    this.codexModal = this.req('codex-modal');
    this.codexTabsEl = this.req('codex-tabs');
    this.codexBodyEl = this.req('codex-body');
    this.codexCloseBtn = this.req('btn-codex-close') as HTMLButtonElement;

    this.completeModal = this.req('complete-modal');
    this.completeTitleEl = this.req('complete-title');
    this.completeRankEl = this.req('complete-rank');
    this.completeIntegrityEl = this.req('complete-integrity');
    this.completeUnlockEl = this.req('complete-unlock');
    this.completeCodexBtn = this.req('btn-complete-codex') as HTMLButtonElement;
    this.completeNextBtn = this.req('btn-complete-next') as HTMLButtonElement;

    this.bindEvents();
  }

  private req(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required UI element #${id}`);
    return el;
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => this.game.startGame());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.game.startGame();
      }
    });

    this.codexBtn.addEventListener('click', () => this.game.openCodex());
    this.muteBtn.addEventListener('click', () => this.game.toggleMute());
    this.verifyBtn.addEventListener('click', () => this.game.verifyLinks());
    this.clearBtn.addEventListener('click', () => this.game.clearUnverifiedRays());

    this.codexCloseBtn.addEventListener('click', () => this.game.closeCodex());
    this.codexModal.addEventListener('click', (e) => {
      if (e.target === this.codexModal) this.game.closeCodex();
    });

    this.completeCodexBtn.addEventListener('click', () => {
      this.game.openCodex(this.game.getSnapshot().mapIndex);
    });
    this.completeNextBtn.addEventListener('click', () => {
      const snap = this.game.getSnapshot();
      if (snap.mapIndex + 1 < ALLEGORY_MAPS.length) {
        this.game.selectMap(snap.mapIndex + 1);
      } else {
        this.game.resetCurrentMap();
      }
    });
  }

  sync(): void {
    const snap = this.game.getSnapshot();
    const save = this.game.getSaveData();

    // Title vs Playing
    this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
    this.hudRoot.classList.toggle('hidden', snap.screen === 'title');

    // Map selector pills
    this.mapTabsEl.innerHTML = '';
    for (const map of ALLEGORY_MAPS) {
      const unlocked = map.index < save.unlockedMapCount;
      const completed = Boolean(save.completedMaps[map.id]?.completed);
      const active = map.index === snap.mapIndex;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `map-pill${active ? ' active' : ''}${unlocked ? '' : ' locked'}${
        completed ? ' completed' : ''
      }`;
      btn.disabled = !unlocked;
      btn.textContent = completed
        ? `✓ ${map.shortTitle}`
        : unlocked
        ? map.shortTitle
        : `🔒 ${map.shortTitle}`;
      btn.title = unlocked
        ? map.title
        : `Complete the previous map to unlock ${map.title}`;
      btn.addEventListener('click', () => this.game.selectMap(map.index));
      this.mapTabsEl.appendChild(btn);
    }

    // Integrity gauge & links counter
    this.integrityValueEl.textContent = `${snap.integrity}%`;
    this.integrityFillEl.style.width = `${snap.integrity}%`;
    this.integrityFillEl.classList.toggle('warn', snap.integrity < 75 && snap.integrity >= 50);
    this.integrityFillEl.classList.toggle('low', snap.integrity < 50);
    this.linksCounterEl.textContent = `${snap.verifiedCount}/${snap.totalPairs}`;

    // Codex & Mute
    this.codexCountEl.textContent = `${snap.unlockedCodex}/${ALLEGORY_MAPS.length}`;
    this.muteBtn.textContent = snap.muted ? 'Muted' : 'Audio';
    this.muteBtn.setAttribute('aria-label', snap.muted ? 'Unmute audio' : 'Mute audio');

    // Marginalia strip
    const marg = this.game.getMarginalia();
    this.marginaliaBadgeEl.textContent = `${marg.planeLabel} · ${marg.category}`;
    this.marginaliaBadgeEl.className = `marginalia-badge tone-${marg.tone}`;
    this.marginaliaTitleEl.textContent = marg.title;
    this.marginaliaClueEl.textContent = marg.clue;

    // Verify & Clear buttons
    this.verifyBtn.disabled = snap.pendingCount === 0;
    this.verifyBtn.textContent =
      snap.pendingCount > 0
        ? `Verify Links (${snap.pendingCount})`
        : 'Verify Links';
    this.clearBtn.disabled = snap.pendingCount === 0;

    // Codex Modal
    this.codexModal.classList.toggle('hidden', !snap.codexOpen);
    if (snap.codexOpen) {
      this.renderCodex();
    }

    // Map Complete Modal
    this.completeModal.classList.toggle('hidden', !snap.mapCompleteOpen);
    if (snap.mapCompleteOpen) {
      const map = this.game.currentMap;
      this.completeTitleEl.textContent = `${map.title} — Charted`;
      const rank =
        snap.integrity >= 95
          ? 'Master Cartographer'
          : snap.integrity >= 75
          ? 'Royal Cartographer'
          : 'Apprentice Scribe';
      this.completeRankEl.textContent = rank;
      this.completeIntegrityEl.textContent = `${snap.integrity}% Conceit Integrity`;
      this.completeUnlockEl.textContent = `Unlocked Source Text: “${map.codex.title}”`;
      this.completeNextBtn.textContent =
        snap.mapIndex + 1 < ALLEGORY_MAPS.length ? 'Next Map →' : 'Replay Map';
    }
  }

  private renderCodex(): void {
    const save = this.game.getSaveData();
    const activeTab = this.game.getCodexTabIndex();

    this.codexTabsEl.innerHTML = '';
    for (const map of ALLEGORY_MAPS) {
      const unlocked = save.unlockedCodexIds.includes(map.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `codex-tab${map.index === activeTab ? ' active' : ''}`;
      btn.textContent = unlocked ? map.shortTitle : `🔒 ${map.shortTitle}`;
      btn.addEventListener('click', () => this.game.setCodexTabIndex(map.index));
      this.codexTabsEl.appendChild(btn);
    }

    const map = ALLEGORY_MAPS[activeTab] ?? ALLEGORY_MAPS[0];
    const unlocked = save.unlockedCodexIds.includes(map.id);

    if (!unlocked) {
      this.codexBodyEl.innerHTML = `
        <div class="codex-locked">
          <div class="codex-wax-seal">SEALED FOLIO</div>
          <h3>${map.title}</h3>
          <p>Complete all allegorical correspondences in <strong>${map.title}</strong> to unseal its historical source text and comparative treatise.</p>
        </div>
      `;
      return;
    }

    const pairsHtml = map.nodes
      .filter((n) => n.plane === 'surface')
      .map((s) => {
        const target = map.nodes.find((a) => a.id === s.targetId);
        return `<li><span class="pair-surface">${s.label}</span><span class="pair-arrow">↔</span><span class="pair-allegory">${target?.label ?? ''}</span></li>`;
      })
      .join('');

    const paragraphsHtml = map.codex.paragraphs.map((p) => `<p>${p}</p>`).join('');

    this.codexBodyEl.innerHTML = `
      <div class="codex-era">${map.codex.era}</div>
      <h3 class="codex-entry-title">${map.codex.title}</h3>
      <div class="codex-entry-subtitle">${map.codex.subtitle}</div>
      <blockquote class="codex-epigraph">${map.codex.epigraph}</blockquote>
      <div class="codex-prose">${paragraphsHtml}</div>
      <div class="codex-summary">
        <strong>Extended Metaphor Synthesis:</strong> ${map.codex.conceitSummary}
      </div>
      <div class="codex-pairs-heading">Verified Allegorical Correspondences</div>
      <ul class="codex-pairs">${pairsHtml}</ul>
    `;
  }
}
