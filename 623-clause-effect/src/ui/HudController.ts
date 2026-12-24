import EventEmitter from 'eventemitter3';
import { CONTRACTS } from '../data/contracts';
import { THEMES } from '../data/themes';
import type { ContractLevelDef, FeedbackTone, ThemeId } from '../types';

export interface HudEvents {
  startGame: () => void;
  selectChip: (chipId: string | null) => void;
  selectContract: (index: number) => void;
  nextContract: () => void;
  resetContract: () => void;
  cycleTheme: () => void;
  toggleMute: () => void;
  replayAll: () => void;
}

export class HudController extends EventEmitter<HudEvents> {
  private titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private topBar = document.getElementById('top-bar') as HTMLDivElement;
  private bottomDock = document.getElementById('bottom-dock') as HTMLDivElement;
  private approvalOverlay = document.getElementById('approval-overlay') as HTMLDivElement;
  private victoryOverlay = document.getElementById('victory-overlay') as HTMLDivElement;
  private themeToast = document.getElementById('theme-toast') as HTMLDivElement;

  private contractBadge = document.getElementById('contract-badge') as HTMLSpanElement;
  private contractTitle = document.getElementById('contract-title') as HTMLSpanElement;
  private contractPills = document.getElementById('contract-pills') as HTMLDivElement;
  private clarityFill = document.getElementById('clarity-fill') as HTMLDivElement;
  private clarityPct = document.getElementById('clarity-pct') as HTMLSpanElement;
  private scoreVal = document.getElementById('score-val') as HTMLSpanElement;
  private themeName = document.getElementById('theme-name') as HTMLSpanElement;
  private btnTheme = document.getElementById('btn-theme') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnNext = document.getElementById('btn-next-contract') as HTMLButtonElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;

  private feedbackBanner = document.getElementById('feedback-banner') as HTMLDivElement;
  private chipTrayWrap = document.getElementById('chip-tray-wrap') as HTMLDivElement;
  private chipList = document.getElementById('chip-list') as HTMLDivElement;
  private approvalDetail = document.getElementById('approval-detail') as HTMLDivElement;

  private finalScore = document.getElementById('final-score') as HTMLElement;
  private finalAccuracy = document.getElementById('final-accuracy') as HTMLElement;
  private finalThemes = document.getElementById('final-themes') as HTMLElement;

  private selectedChipId: string | null = null;
  private usedChipIds = new Set<string>();
  private toastTimer: number | null = null;
  private currentContract: ContractLevelDef = CONTRACTS[0];

  constructor() {
    super();

    this.btnStart.addEventListener('click', () => {
      this.emit('startGame');
    });

    this.btnReset.addEventListener('click', () => {
      this.emit('resetContract');
    });

    this.btnTheme.addEventListener('click', () => {
      this.emit('cycleTheme');
    });

    this.btnMute.addEventListener('click', () => {
      this.emit('toggleMute');
    });

    this.btnNext.addEventListener('click', () => {
      this.emit('nextContract');
    });

    this.btnReplay.addEventListener('click', () => {
      this.emit('replayAll');
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (ev) => {
      if (ev.repeat) return;
      if (ev.key === 'r' || ev.key === 'R') {
        if (this.topBar.classList.contains('visible')) {
          this.emit('resetContract');
        }
      } else if (ev.key === 'm' || ev.key === 'M') {
        this.emit('toggleMute');
      } else if (ev.key === 't' || ev.key === 'T') {
        this.emit('cycleTheme');
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        if (!this.titleOverlay.classList.contains('hidden')) {
          ev.preventDefault();
          this.emit('startGame');
        } else if (this.approvalOverlay.classList.contains('visible')) {
          ev.preventDefault();
          this.emit('nextContract');
        }
      }
    });
  }

  showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.topBar.classList.remove('visible');
    this.bottomDock.classList.remove('visible');
    this.approvalOverlay.classList.remove('visible');
    this.victoryOverlay.classList.remove('visible');
  }

  showPlaying(): void {
    this.titleOverlay.classList.add('hidden');
    this.topBar.classList.add('visible');
    this.bottomDock.classList.add('visible');
    this.victoryOverlay.classList.remove('visible');
  }

  updateContract(
    contract: ContractLevelDef,
    activeIndex: number,
    clearedIds: string[]
  ): void {
    this.currentContract = contract;
    this.selectedChipId = null;
    this.usedChipIds.clear();
    this.approvalOverlay.classList.remove('visible');
    if (this.topBar.classList.contains('visible')) {
      this.bottomDock.classList.add('visible');
    }

    const numStr = String(contract.number).padStart(2, '0');
    const totStr = String(CONTRACTS.length).padStart(2, '0');
    this.contractBadge.textContent = `CONTRACT ${numStr}/${totStr}`;
    this.contractTitle.textContent = contract.title;

    // Render contract selector pills
    this.contractPills.innerHTML = '';
    CONTRACTS.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'c-pill';
      if (idx === activeIndex) btn.classList.add('active');
      if (clearedIds.includes(c.id)) btn.classList.add('cleared');
      btn.textContent = String(c.number);
      btn.title = `Contract ${c.number}: ${c.title}`;
      btn.addEventListener('click', () => {
        this.emit('selectContract', idx);
      });
      this.contractPills.appendChild(btn);
    });

    // Render summary noun chip tray
    this.renderChips();
    this.setFeedback(contract.briefing, 'info');
  }

  private renderChips(): void {
    const chips = this.currentContract.chips;
    if (!chips || chips.length === 0) {
      this.chipTrayWrap.classList.add('hidden');
      this.chipList.innerHTML = '';
      return;
    }
    this.chipTrayWrap.classList.remove('hidden');
    this.chipList.innerHTML = '';
    for (const chip of chips) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'noun-chip';
      if (this.usedChipIds.has(chip.id)) {
        btn.classList.add('used');
      } else if (this.selectedChipId === chip.id) {
        btn.classList.add('selected');
      }
      btn.textContent = `+ ${chip.label}`;
      btn.addEventListener('click', () => {
        if (this.usedChipIds.has(chip.id)) return;
        this.selectedChipId = this.selectedChipId === chip.id ? null : chip.id;
        this.renderChips();
        this.emit('selectChip', this.selectedChipId);
      });
      this.chipList.appendChild(btn);
    }
  }

  markChipUsed(chipId: string): void {
    this.usedChipIds.add(chipId);
    if (this.selectedChipId === chipId) {
      this.selectedChipId = null;
    }
    this.renderChips();
  }

  clearSelectedChip(): void {
    if (this.selectedChipId !== null) {
      this.selectedChipId = null;
      this.renderChips();
    }
  }

  setClarity(pct: number): void {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    this.clarityFill.style.width = `${clamped}%`;
    this.clarityPct.textContent = `${clamped}%`;
  }

  setScore(score: number): void {
    this.scoreVal.textContent = String(score);
  }

  setThemeDisplay(themeId: ThemeId, unlockedCount: number, totalThemes: number): void {
    this.themeName.textContent = `${THEMES[themeId].name} (${unlockedCount}/${totalThemes})`;
  }

  setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Audio: OFF' : 'Audio: ON';
  }

  setFeedback(message: string, tone: FeedbackTone = 'info'): void {
    this.feedbackBanner.textContent = message;
    this.feedbackBanner.className = `hud-interactive ${tone}`;
  }

  showApproval(isLastContract: boolean, detail: string): void {
    this.bottomDock.classList.remove('visible');
    this.approvalDetail.textContent = detail;
    this.btnNext.innerHTML = isLastContract
      ? 'Complete Audit &rarr;'
      : 'Next Contract &rarr;';
    this.approvalOverlay.classList.add('visible');
  }

  hideApproval(): void {
    this.approvalOverlay.classList.remove('visible');
    if (this.topBar.classList.contains('visible')) {
      this.bottomDock.classList.add('visible');
    }
  }

  showVictory(score: number, accuracyPct: number, unlockedThemes: number, totalThemes: number): void {
    this.approvalOverlay.classList.remove('visible');
    this.finalScore.textContent = String(score);
    this.finalAccuracy.textContent = `${Math.round(accuracyPct)}%`;
    this.finalThemes.textContent = `${unlockedThemes}/${totalThemes}`;
    this.victoryOverlay.classList.add('visible');
  }

  showThemeToast(message: string): void {
    this.themeToast.textContent = message;
    this.themeToast.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.themeToast.classList.remove('visible');
      this.toastTimer = null;
    }, 2800);
  }
}
