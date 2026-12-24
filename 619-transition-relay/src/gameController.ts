import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { RelayAudio } from './audio';
import { QUESTION_BANK } from './questions';
import { CircuitScene } from './scenes/CircuitScene';
import {
  BusChannel,
  GameScreen,
  GameStateSnapshot,
  RELATION_META,
  RelationType,
  RelayQuestion,
  TransitionChoice,
} from './types';

const RELATIONS: RelationType[] = ['continue', 'contrast', 'cause', 'example'];
const BEST_SCORE_KEY = 'transition_relay_best_v1';

interface SavedStats {
  bestScore: number;
}

export class GameController {
  private scene: CircuitScene;
  private audio: RelayAudio;

  private screen: GameScreen = 'title';
  private paused = false;
  private score = 0;
  private bestScore = 0;
  private lives = 3;
  private round = 1;
  private streak = 0;
  private maxStreak = 0;
  private solvedCount = 0;

  private buses: BusChannel[] = [];
  private activeBusIndex = 0;
  private jamTimer = 0;
  private advanceDelay = 0;

  private deck: RelayQuestion[] = [];
  private deckCursor = 0;

  // Gamepad edge-detection state
  private lastGamepadButtons: boolean[] = [];

  // DOM elements
  private elHudBar!: HTMLElement;
  private elPlayOverlay!: HTMLElement;
  private elTitleScreen!: HTMLElement;
  private elGameOverScreen!: HTMLElement;
  private elBtnStart!: HTMLButtonElement;
  private elBtnRestart!: HTMLButtonElement;
  private elBtnMute!: HTMLButtonElement;

  private elHudRound!: HTMLElement;
  private elHudBusMode!: HTMLElement;
  private elHudScore!: HTMLElement;
  private elHudStreak!: HTMLElement;
  private elHudShields!: HTMLElement;
  private elHudStabilityFill!: HTMLElement;

  private elBridgePanel!: HTMLElement;
  private elBusTabs!: HTMLElement;
  private elSentenceDisplay!: HTMLElement;
  private elFeedbackBanner!: HTMLElement;
  private elFeedbackText!: HTMLElement;
  private elStepBadge!: HTMLElement;
  private elArrowStatusHint!: HTMLElement;
  private elWordStatusHint!: HTMLElement;

  private arrowButtons: HTMLButtonElement[] = [];
  private wordButtons: HTMLButtonElement[] = [];

  private elGoReason!: HTMLElement;
  private elGoScore!: HTMLElement;
  private elGoBest!: HTMLElement;
  private elGoSolved!: HTMLElement;
  private elGoStreak!: HTMLElement;

  private rafId = 0;
  private lastTickMs = 0;

  constructor(scene: CircuitScene, audio: RelayAudio) {
    this.scene = scene;
    this.audio = audio;
    this.bindDom();
    this.setupInputs();
    this.hydrateBestScore();
    this.startLoop();
  }

  private async hydrateBestScore(): Promise<void> {
    const saved = await loadState<SavedStats>(BEST_SCORE_KEY, { bestScore: 0 });
    this.bestScore = Math.max(this.bestScore, saved.bestScore || 0);
  }

  private persistBestScore(): void {
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      void saveState<SavedStats>(BEST_SCORE_KEY, { bestScore: this.bestScore });
    }
  }

  public markSceneReady(): void {
    this.elBtnStart.disabled = false;
    this.elBtnStart.textContent = 'START RELAY';
  }

  private bindDom(): void {
    const req = <T extends HTMLElement>(id: string): T => {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el as T;
    };

    this.elHudBar = req('hud-bar');
    this.elPlayOverlay = req('play-overlay');
    this.elTitleScreen = req('title-screen');
    this.elGameOverScreen = req('gameover-screen');
    this.elBtnStart = req<HTMLButtonElement>('btn-start');
    this.elBtnRestart = req<HTMLButtonElement>('btn-restart');
    this.elBtnMute = req<HTMLButtonElement>('btn-mute');

    this.elHudRound = req('hud-round');
    this.elHudBusMode = req('hud-bus-mode');
    this.elHudScore = req('hud-score');
    this.elHudStreak = req('hud-streak');
    this.elHudShields = req('hud-shields');
    this.elHudStabilityFill = req('hud-stability-fill');

    this.elBridgePanel = req('bridge-panel');
    this.elBusTabs = req('bus-tabs');
    this.elSentenceDisplay = req('sentence-display');
    this.elFeedbackBanner = req('feedback-banner');
    this.elFeedbackText = req('feedback-text');
    this.elStepBadge = req('step-badge');
    this.elArrowStatusHint = req('arrow-status-hint');
    this.elWordStatusHint = req('word-status-hint');

    this.arrowButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('#arrow-row .arrow-btn')
    );
    this.wordButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('#word-row .word-btn')
    );

    this.elGoReason = req('gameover-reason');
    this.elGoScore = req('go-score');
    this.elGoBest = req('go-best');
    this.elGoSolved = req('go-solved');
    this.elGoStreak = req('go-streak');

    // Update control hint for touch devices
    const hint = document.getElementById('title-control-hint');
    if (hint && window.matchMedia('(pointer: coarse)').matches) {
      hint.textContent = 'Tap logic arrows & connector nodes to route power';
    }

    this.updateMuteLabel();
  }

  private setupInputs(): void {
    this.elBtnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.start();
    });

    this.elBtnRestart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.restart();
    });

    this.elBtnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    for (const btn of this.arrowButtons) {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        const rel = btn.dataset.rel as RelationType;
        if (rel) this.selectArrow(rel);
      });
    }

    for (const btn of this.wordButtons) {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        const idx = Number(btn.dataset.idx);
        if (!Number.isNaN(idx)) this.selectWord(idx);
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;

      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        if (!this.elBtnStart.disabled) {
          this.audio.unlockAndStartBgm();
          this.start();
        }
        return;
      }

      if (this.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.restart();
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteLabel();
        return;
      }

      if (this.screen !== 'playing' || this.paused) return;

      if (e.key === 'Tab' || e.key === 'q' || e.key === 'Q' || e.key === 'e' || e.key === 'E') {
        if (this.buses.length > 1) {
          e.preventDefault();
          const dir = e.key === 'q' || e.key === 'Q' ? -1 : 1;
          this.switchBus((this.activeBusIndex + dir + this.buses.length) % this.buses.length);
        }
        return;
      }

      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= 4) {
        this.audio.unlockAndStartBgm();
        const bus = this.getActiveBus();
        if (!bus || bus.locked) return;
        if (bus.step === 1) {
          this.selectArrow(RELATIONS[num - 1]);
        } else {
          this.selectWord(num - 1);
        }
      }
    });
  }

  private updateMuteLabel(): void {
    this.elBtnMute.textContent = this.audio.isMuted() ? 'SFX OFF' : 'SFX ON';
  }

  private startLoop(): void {
    this.lastTickMs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - this.lastTickMs) / 1000, 0.05);
      this.lastTickMs = now;
      if (!this.paused) {
        this.pollGamepad();
        this.stepGameplay(dt);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private pollGamepad(): void {
    if (!navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const pressed = pad.buttons.map((b) => b.pressed);
    const justPressed = (idx: number): boolean =>
      Boolean(pressed[idx] && !this.lastGamepadButtons[idx]);

    if (this.screen === 'title' && (justPressed(0) || justPressed(9))) {
      this.audio.unlockAndStartBgm();
      this.start();
    } else if (this.screen === 'gameover' && (justPressed(0) || justPressed(9))) {
      this.audio.unlockAndStartBgm();
      this.restart();
    } else if (this.screen === 'playing') {
      // Face buttons A/B/X/Y map to 0..3
      const mapIdx = [0, 1, 2, 3];
      for (let i = 0; i < 4; i++) {
        if (justPressed(mapIdx[i])) {
          const bus = this.getActiveBus();
          if (bus && !bus.locked) {
            if (bus.step === 1) this.selectArrow(RELATIONS[i]);
            else this.selectWord(i);
          }
        }
      }
      // L1/R1 switch parallel bus
      if (justPressed(4) && this.buses.length > 1) {
        this.switchBus((this.activeBusIndex - 1 + this.buses.length) % this.buses.length);
      }
      if (justPressed(5) && this.buses.length > 1) {
        this.switchBus((this.activeBusIndex + 1) % this.buses.length);
      }
    }

    this.lastGamepadButtons = pressed;
  }

  public start(): void {
    this.resetRun();
    this.screen = 'playing';
    this.elTitleScreen.classList.remove('active');
    this.elGameOverScreen.classList.remove('active');
    this.elHudBar.classList.add('visible');
    this.elPlayOverlay.classList.add('active');
    this.spawnRound(1);
    this.audio.playTagClick();
  }

  public restart(): void {
    this.start();
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
  }

  public sim(seconds: number): void {
    const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.stepGameplay(dt);
      this.scene.stepSimulation(dt);
    }
  }

  private resetRun(): void {
    this.score = 0;
    this.lives = 3;
    this.round = 1;
    this.streak = 0;
    this.maxStreak = 0;
    this.solvedCount = 0;
    this.jamTimer = 0;
    this.advanceDelay = 0;
    this.deck = this.shuffleArray([...QUESTION_BANK]);
    this.deckCursor = 0;
  }

  private drawNextQuestion(): RelayQuestion {
    if (this.deckCursor >= this.deck.length) {
      this.deck = this.shuffleArray([...QUESTION_BANK]);
      this.deckCursor = 0;
    }
    return this.deck[this.deckCursor++];
  }

  private shuffleArray<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  private getBusCountForRound(round: number): number {
    if (round >= 7) return 3; // Tri-Bus Overdrive
    if (round >= 4) return 2; // Dual Parallel Relay
    return 1; // Single Relay
  }

  private spawnRound(round: number): void {
    this.round = round;
    const prevBusCount = this.buses.length;
    const busCount = this.getBusCountForRound(round);
    const labels = ['BUS A', 'BUS B', 'BUS C'];

    // Stability time scales generously for reading SAT/ACT prose while keeping urgency
    const baseStability = busCount === 1 ? 26 : busCount === 2 ? 42 : 56;

    this.buses = [];
    for (let i = 0; i < busCount; i++) {
      const q = this.drawNextQuestion();
      const shuffledChoices = this.shuffleArray([...q.choices]);
      this.buses.push({
        index: i,
        label: labels[i],
        question: q,
        shuffledChoices,
        step: 1,
        taggedRelation: null,
        eliminatedIndices: [],
        wrongPickedIndices: [],
        locked: false,
        stability: baseStability,
        maxStability: baseStability,
      });
    }

    this.activeBusIndex = 0;
    this.advanceDelay = 0;

    if (busCount > prevBusCount && round > 1) {
      this.audio.playBranchOpen();
      this.setFeedback(
        busCount === 2
          ? 'PARALLEL BRANCH OPEN: Route BUS A & BUS B before stability drains!'
          : 'TRI-BUS OVERDRIVE: 3 parallel logic rails online!',
        'trap'
      );
    } else {
      this.setFeedback(
        'STEP 1: Tag the logical relationship arrow between Sentence A and Sentence B.',
        'normal'
      );
    }

    this.syncSceneState();
    this.renderUI();
  }

  private getActiveBus(): BusChannel | undefined {
    return this.buses[this.activeBusIndex];
  }

  public switchBus(index: number): void {
    if (this.screen !== 'playing') return;
    if (index < 0 || index >= this.buses.length) return;
    this.activeBusIndex = index;
    this.audio.playTagClick();
    this.syncSceneState();
    this.renderUI();
  }

  public selectArrow(relation: RelationType): void {
    if (this.screen !== 'playing' || this.advanceDelay > 0) return;
    const bus = this.getActiveBus();
    if (!bus || bus.locked || bus.step !== 1) return;

    if (this.jamTimer > 0) {
      this.setFeedback('PIPE JAMMED BY STATIC SPARKS — HOLD 1 SECOND!', 'warn');
      return;
    }

    if (relation === bus.question.relation) {
      // Correct Step 1: route packets & eliminate synonym-pair traps!
      bus.step = 2;
      bus.taggedRelation = relation;
      bus.eliminatedIndices = [];
      bus.shuffledChoices.forEach((choice: TransitionChoice, idx: number) => {
        if (choice.isSynonymTrap) {
          bus.eliminatedIndices.push(idx);
        }
      });

      this.audio.playTagClick();
      this.audio.playTrapZap();
      this.scene.triggerTagPulse(relation);
      navigator.vibrate?.(12);

      this.setFeedback(`⚡ SYNONYM TRAP SHORTED: ${bus.question.trapNote}`, 'trap');
      this.syncSceneState();
      this.renderUI();
    } else {
      // Incorrect Step 1: Glitch Overload!
      this.triggerGlitchPenalty(
        `GLITCH OVERLOAD! Not ${RELATION_META[relation].label} — static sparks jammed the relay!`
      );
    }
  }

  public selectWord(index: number): void {
    if (this.screen !== 'playing' || this.advanceDelay > 0) return;
    const bus = this.getActiveBus();
    if (!bus || bus.locked) return;

    if (this.jamTimer > 0) {
      this.setFeedback('PIPE JAMMED BY STATIC SPARKS — WAIT FOR CLEAR!', 'warn');
      return;
    }

    // Must complete Step 1 first
    if (bus.step === 1) {
      this.setFeedback('TAG THE LOGIC ARROW FIRST (STEP 1) TO SHORT-CIRCUIT TRAPS!', 'warn');
      this.pulseArrowHint();
      this.audio.playTagClick();
      return;
    }

    if (bus.eliminatedIndices.includes(index) || bus.wrongPickedIndices.includes(index)) {
      return;
    }

    const chosen = bus.shuffledChoices[index];
    if (!chosen) return;

    if (chosen.isCorrect) {
      // Power Surge Lock-In!
      bus.locked = true;
      bus.stability = bus.maxStability;
      this.streak += 1;
      this.maxStreak = Math.max(this.maxStreak, this.streak);
      this.solvedCount += 1;

      const mult = Math.min(5, 1 + Math.floor(this.streak / 2));
      const speedBonus = Math.round((bus.stability / bus.maxStability) * 50);
      const busBonus = this.buses.length * 40;
      this.score += (100 + speedBonus + busBonus) * mult;
      this.persistBestScore();

      this.audio.playSurgeLock(this.streak);
      this.scene.triggerPowerSurge(bus.question.relation);
      navigator.vibrate?.([15, 30, 15]);

      this.flashBridgePanel('surge');
      this.setFeedback(`✓ POWER SURGE LOCKED · ${bus.question.explanation}`, 'good');

      // Check if any parallel bus is still open
      const nextOpen = this.buses.findIndex((b) => !b.locked);
      if (nextOpen !== -1) {
        // Recharge open sibling buses slightly on lock-in
        for (const b of this.buses) {
          if (!b.locked) {
            b.stability = Math.min(b.maxStability, b.stability + 4);
          }
        }
        this.activeBusIndex = nextOpen;
      } else {
        // All buses in this round locked! Brief beat before next round
        this.advanceDelay = 0.85;
      }

      this.syncSceneState();
      this.renderUI();
    } else {
      bus.wrongPickedIndices.push(index);
      this.triggerGlitchPenalty(
        `GLITCH OVERLOAD! "${chosen.word}" breaks the ${RELATION_META[bus.question.relation].label} bridge.`
      );
    }
  }

  private triggerGlitchPenalty(message: string): void {
    this.lives = Math.max(0, this.lives - 1);
    this.streak = 0;
    this.jamTimer = 1.05;

    const bus = this.getActiveBus();
    if (bus) {
      bus.stability = Math.max(2, bus.stability - 4.5);
    }

    this.audio.playGlitch();
    this.scene.triggerGlitchOverload();
    navigator.vibrate?.(35);
    this.flashBridgePanel('glitch');
    this.setFeedback(message, 'warn');

    if (this.lives <= 0) {
      this.triggerGameOver('SHIELDS DEPLETED · GLITCH OVERLOAD');
      return;
    }

    this.renderUI();
  }

  private triggerGameOver(reason: string): void {
    this.screen = 'gameover';
    this.persistBestScore();
    this.audio.playGameOver();

    this.elPlayOverlay.classList.remove('active');
    this.elGameOverScreen.classList.add('active');
    this.elGoReason.textContent = reason;
    this.elGoScore.textContent = String(this.score);
    this.elGoBest.textContent = String(this.bestScore);
    this.elGoSolved.textContent = String(this.solvedCount);
    this.elGoStreak.textContent = `x${Math.max(1, this.maxStreak)}`;
    this.renderHud();
  }

  private stepGameplay(dt: number): void {
    if (this.screen !== 'playing') return;

    if (this.jamTimer > 0) {
      this.jamTimer = Math.max(0, this.jamTimer - dt);
    }

    if (this.advanceDelay > 0) {
      this.advanceDelay -= dt;
      if (this.advanceDelay <= 0) {
        this.spawnRound(this.round + 1);
      }
      return;
    }

    // Drain stability on unlocked buses (gentle pace so players can read carefully)
    const drainRate = this.buses.length === 1 ? 1.0 : this.buses.length === 2 ? 0.72 : 0.62;
    for (const bus of this.buses) {
      if (bus.locked) continue;
      bus.stability -= dt * drainRate;
      if (bus.stability <= 0) {
        bus.stability = 0;
        this.triggerGameOver(`${bus.label} STABILITY COLLAPSED`);
        return;
      }
    }

    this.updateStabilityBars();
  }

  private flashBridgePanel(cls: 'glitch' | 'surge'): void {
    this.elBridgePanel.classList.remove('glitch', 'surge');
    void this.elBridgePanel.offsetWidth;
    this.elBridgePanel.classList.add(cls);
    window.setTimeout(() => {
      this.elBridgePanel.classList.remove(cls);
    }, 520);
  }

  private pulseArrowHint(): void {
    for (const btn of this.arrowButtons) {
      btn.classList.remove('pulse-hint');
      void btn.offsetWidth;
      btn.classList.add('pulse-hint');
    }
  }

  private setFeedback(text: string, tone: 'normal' | 'warn' | 'trap' | 'good'): void {
    this.elFeedbackText.textContent = text;
    this.elFeedbackBanner.classList.remove('warn', 'trap', 'good');
    if (tone !== 'normal') {
      this.elFeedbackBanner.classList.add(tone);
    }
  }

  private syncSceneState(): void {
    const bus = this.getActiveBus();
    this.scene.setCircuitState(
      bus?.taggedRelation ?? null,
      this.buses.length,
      this.activeBusIndex,
      this.buses.map((b) => b.locked)
    );
  }

  private renderUI(): void {
    this.renderHud();
    this.renderBusTabs();
    this.renderSentenceAndControls();
    this.updateStabilityBars();
  }

  private renderHud(): void {
    this.elHudRound.textContent = String(this.round);
    const busCount = Math.max(1, this.buses.length);
    this.elHudBusMode.textContent =
      busCount === 1 ? 'SINGLE' : busCount === 2 ? 'DUAL ×2' : 'TRI-BUS ×3';
    this.elHudScore.textContent = String(this.score);
    const mult = Math.min(5, 1 + Math.floor(this.streak / 2));
    this.elHudStreak.textContent = `${this.streak} (×${mult})`;

    const pips = this.elHudShields.querySelectorAll('.shield-pip');
    pips.forEach((pip, idx) => {
      pip.classList.toggle('lost', idx >= this.lives);
    });
  }

  private renderBusTabs(): void {
    if (this.buses.length <= 1) {
      this.elBusTabs.classList.remove('visible');
      this.elBusTabs.innerHTML = '';
      return;
    }

    this.elBusTabs.classList.add('visible');
    this.elBusTabs.innerHTML = '';

    for (const bus of this.buses) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bus-tab';
      if (bus.index === this.activeBusIndex) btn.classList.add('active');
      if (bus.locked) btn.classList.add('locked');

      const statusText = bus.locked ? 'LOCKED ✓' : bus.step === 2 ? 'STEP 2' : 'LIVE';
      const pct = Math.max(0, Math.min(100, (bus.stability / bus.maxStability) * 100));

      btn.innerHTML = `
        <span class="bus-tab-top">
          <span>${bus.label}</span>
          <span>${statusText}</span>
        </span>
        <span class="bus-mini-bar">
          <span class="bus-mini-fill" data-bus-fill="${bus.index}" style="width: ${pct}%"></span>
        </span>
      `;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.switchBus(bus.index);
      });
      this.elBusTabs.appendChild(btn);
    }
  }

  private renderSentenceAndControls(): void {
    const bus = this.getActiveBus();
    if (!bus) return;

    const q = bus.question;
    let slotClass = 'blank-slot';
    let slotContent = '______';

    if (bus.locked) {
      const correctChoice = bus.shuffledChoices.find((c) => c.isCorrect);
      slotClass += ' locked';
      slotContent = `${correctChoice?.word ?? ''},`;
    } else if (bus.taggedRelation) {
      const meta = RELATION_META[bus.taggedRelation];
      slotClass += ` tagged-${bus.taggedRelation}`;
      slotContent = `${meta.glyph} ${meta.label} · ______`;
    }

    this.elSentenceDisplay.innerHTML = `${q.sentenceA} <span class="${slotClass}">${slotContent}</span> ${q.sentenceB}`;
    this.elStepBadge.textContent = bus.locked ? 'LOCKED' : `STEP ${bus.step} / 2`;

    // Arrow buttons (Step 1)
    this.elArrowStatusHint.textContent =
      bus.step === 1 ? 'SELECT LOGIC DIRECTION' : `LOCKED: ${RELATION_META[bus.taggedRelation!].label}`;

    for (const btn of this.arrowButtons) {
      const rel = btn.dataset.rel as RelationType;
      btn.classList.remove('selected', 'dimmed', 'pulse-hint');
      if (bus.step === 2 || bus.locked) {
        if (rel === bus.taggedRelation) {
          btn.classList.add('selected');
        } else {
          btn.classList.add('dimmed');
        }
      }
    }

    // Word connector nodes (Step 2)
    this.elWordStatusHint.textContent =
      bus.step === 1
        ? 'TAG ARROW FIRST'
        : bus.locked
          ? 'CONNECTION LOCKED'
          : 'SELECT UNIQUE MATCH';

    this.wordButtons.forEach((btn, idx) => {
      const choice = bus.shuffledChoices[idx];
      const labelEl = btn.querySelector('.word-label');
      const tagEl = btn.querySelector('.word-tag');
      if (!choice || !labelEl || !tagEl) return;

      labelEl.textContent = choice.word;
      btn.classList.remove(
        'step1-locked',
        'ready',
        'trap-eliminated',
        'wrong-picked',
        'correct-locked'
      );
      btn.disabled = false;

      if (bus.step === 1) {
        btn.classList.add('step1-locked');
        tagEl.textContent = 'STEP 1 FIRST';
      } else if (bus.locked && choice.isCorrect) {
        btn.classList.add('correct-locked');
        tagEl.textContent = 'LOCKED ✓';
        btn.disabled = true;
      } else if (bus.eliminatedIndices.includes(idx)) {
        btn.classList.add('trap-eliminated');
        tagEl.textContent = '⚡ SYNONYM TRAP';
        btn.disabled = true;
      } else if (bus.wrongPickedIndices.includes(idx)) {
        btn.classList.add('wrong-picked');
        tagEl.textContent = 'GLITCHED';
        btn.disabled = true;
      } else {
        btn.classList.add('ready');
        tagEl.textContent = 'LOCK IN';
      }
    });
  }

  private updateStabilityBars(): void {
    const bus = this.getActiveBus();
    if (!bus) return;
    const pct = Math.max(0, Math.min(100, (bus.stability / bus.maxStability) * 100));
    this.elHudStabilityFill.style.width = `${pct}%`;
    this.elHudStabilityFill.classList.toggle('warn', pct < 30);

    // Update mini bars on parallel tabs
    for (const b of this.buses) {
      const fill = this.elBusTabs.querySelector<HTMLElement>(`[data-bus-fill="${b.index}"]`);
      if (fill) {
        const bpct = Math.max(0, Math.min(100, (b.stability / b.maxStability) * 100));
        fill.style.width = `${bpct}%`;
      }
    }
  }

  public getStateSnapshot(): GameStateSnapshot {
    const bus = this.getActiveBus();
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      lives: this.lives,
      round: this.round,
      streak: this.streak,
      maxStreak: this.maxStreak,
      solvedCount: this.solvedCount,
      activeBusIndex: this.activeBusIndex,
      busCount: this.buses.length,
      step: bus?.step ?? 1,
      stability: bus ? Math.round((bus.stability / bus.maxStability) * 100) : 100,
      jamTimer: Number(this.jamTimer.toFixed(2)),
      player: {
        shields: this.lives,
        combo: this.streak,
        activeRelation: bus?.taggedRelation ?? null,
      },
    };
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
  }
}
