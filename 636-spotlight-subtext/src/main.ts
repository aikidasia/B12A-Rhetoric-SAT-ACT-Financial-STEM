import * as THREE from 'three';
import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { PLAYBOOKS, ZONE_MAP } from './playbooks';
import { StageScene } from './stageScene';
import type {
  ActorId,
  BeatDef,
  FacingDir,
  PieceType,
  PlaybookDef,
  PropId,
  SaveData,
  SelectablePiece,
  SpotlightId,
  ZoneId,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  applause: 0,
  unlockedPlaybooks: ['heirs_ledger'],
  completedPlaybooks: [],
  highScore: 0,
};

const FACING_ORDER: FacingDir[] = ['audience', 'right', 'upstage', 'left'];
const FACING_LABELS: Record<FacingDir, string> = {
  audience: 'Audience',
  upstage: 'Upstage',
  left: 'Left',
  right: 'Right',
};

const PROP_LABELS: Record<PropId, string> = {
  armchair: 'Armchair',
  desk: 'Writing Desk',
  screen: 'Folding Screen',
  pillar: 'Marble Pillar',
};

const ACTOR_COLORS: Record<ActorId, string> = {
  lord: '#b82a34',
  lady: '#3e53a8',
  confidant: '#2e7d57',
};

class DirectorGame {
  private stage: StageScene;
  private audio = createAudio({ bgmVolume: 0.38, sfxVolume: 0.72, muteStorageKey: 'spotlight_mute' });
  private audioUnlocked = false;
  private save: SaveData = structuredClone(DEFAULT_SAVE);

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;
  private currentPlaybook: PlaybookDef = PLAYBOOKS[0];
  private beatIndex = 0;
  private tension = 80;
  private sessionApplauseEarned = 0;
  private beatCleared = false;
  private citedLineId: string | null = null;

  // Live stage state for current beat
  private actorState = new Map<ActorId, { zone: ZoneId; facing: FacingDir }>();
  private propState = new Map<PropId, ZoneId>();
  private lightState = new Map<SpotlightId, ZoneId | null>();
  private activePieces: SelectablePiece[] = [];
  private selectedPiece: SelectablePiece | null = null;

  private timer = new THREE.Timer();
  private feedbackTimeout: number | null = null;

  // DOM references
  private elTitleOverlay = document.getElementById('title-overlay')!;
  private elBtnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private elHudTop = document.getElementById('stage-hud-top')!;
  private elStageTray = document.getElementById('stage-tray')!;
  private elSidebar = document.getElementById('script-sidebar')!;
  private elZoneTooltip = document.getElementById('zone-tooltip')!;
  private elTensionFill = document.getElementById('tension-fill')!;
  private elTensionVal = document.getElementById('tension-val')!;
  private elApplauseVal = document.getElementById('applause-val')!;
  private elShopApplauseVal = document.getElementById('shop-applause-val')!;
  private elSelectionHint = document.getElementById('selection-hint')!;
  private elPieceButtons = document.getElementById('piece-buttons')!;
  private elFacingControls = document.getElementById('facing-controls')!;
  private elSpotlightControls = document.getElementById('spotlight-controls')!;
  private elFeedbackBanner = document.getElementById('feedback-banner')!;
  private elFeedbackTitle = document.getElementById('feedback-title')!;
  private elFeedbackBody = document.getElementById('feedback-body')!;
  private elPlaybookTag = document.getElementById('playbook-tag')!;
  private elBeatCounter = document.getElementById('beat-counter')!;
  private elPlaybookTitle = document.getElementById('playbook-title')!;
  private elBeatTitle = document.getElementById('beat-title')!;
  private elBeatConcept = document.getElementById('beat-concept')!;
  private elDirectorBrief = document.getElementById('director-brief')!;
  private elScriptLines = document.getElementById('script-lines')!;
  private elCiteStatus = document.getElementById('cite-status')!;
  private elFocalStatus = document.getElementById('focal-status')!;
  private elBtnAction = document.getElementById('btn-action') as HTMLButtonElement;
  private elBtnNextCue = document.getElementById('btn-next-cue') as HTMLButtonElement;
  private elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private elShopModal = document.getElementById('shop-modal')!;
  private elPlaybookList = document.getElementById('playbook-list')!;
  private elCurtainModal = document.getElementById('curtain-modal')!;
  private elCurtainTitle = document.getElementById('curtain-title')!;
  private elCurtainSummary = document.getElementById('curtain-summary')!;
  private elCurtainTension = document.getElementById('curtain-tension')!;
  private elCurtainEarned = document.getElementById('curtain-earned')!;

  constructor() {
    const canvas = document.getElementById('stage-canvas') as HTMLCanvasElement;
    const viewport = document.getElementById('stage-viewport') as HTMLElement;

    this.stage = new StageScene(canvas, viewport, {
      onSelectPiece: (type, id) => this.selectPieceById(type, id),
      onClickZone: (zone) => this.handleZoneClick(zone),
      onHoverZone: (zone, x, y) => this.handleHoverZone(zone, x, y),
    });

    this.bindUI();
    this.registerGameHandle();
    void this.boot();
  }

  private async boot(): Promise<void> {
    await Promise.all([
      this.stage.loadAssets(),
      this.hydrateSave(),
      this.audio.load({
        bgm: 'assets/audio/bgm_chamber.mp3',
        spotlight: 'assets/audio/sfx_spotlight.wav',
        place: 'assets/audio/sfx_place.wav',
        rotate: 'assets/audio/sfx_rotate.wav',
        paper: 'assets/audio/sfx_paper.wav',
        murmur: 'assets/audio/sfx_murmur.wav',
        applause: 'assets/audio/sfx_applause.wav',
        chime: 'assets/audio/sfx_chime.wav',
      }),
    ]);

    this.updateMuteLabel();
    this.updateCurrencyUI();

    registerAutoSave(() => ({ spotlight_save_v1: this.save }), { intervalMs: 12000 });

    // Ready gate for host/playtests
    this.elBtnStart.disabled = false;
    this.elBtnStart.textContent = 'Start Rehearsal';
    this.elTitleOverlay.setAttribute('data-gate', 'ready');

    requestAnimationFrame(this.tick);
  }

  private async hydrateSave(): Promise<void> {
    const raw = await loadState<Partial<SaveData>>('spotlight_save_v1', DEFAULT_SAVE);
    if (raw && typeof raw === 'object') {
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...raw,
        applause: Number.isFinite(raw.applause) ? Math.max(0, Number(raw.applause)) : 0,
        highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
        unlockedPlaybooks: Array.isArray(raw.unlockedPlaybooks) && raw.unlockedPlaybooks.length > 0
          ? Array.from(new Set(['heirs_ledger', ...raw.unlockedPlaybooks]))
          : ['heirs_ledger'],
        completedPlaybooks: Array.isArray(raw.completedPlaybooks) ? raw.completedPlaybooks : [],
      };
    }
  }

  private persistSave(): void {
    void saveState('spotlight_save_v1', this.save);
  }

  private unlockAudioOnce(): void {
    if (this.audioUnlocked) return;
    this.audioUnlocked = true;
    this.audio.unlock();
    this.audio.playBgm('bgm', { loop: true, volume: 0.38, fadeMs: 700 });
  }

  private bindUI(): void {
    const handleStart = () => {
      if (this.elBtnStart.disabled || this.screen !== 'title') return;
      this.unlockAudioOnce();
      this.audio.playSfx('chime', { volume: 0.65 });
      this.startPlaybook(this.currentPlaybook.id);
    };
    this.elBtnStart.addEventListener('click', handleStart);
    this.elTitleOverlay.addEventListener('click', handleStart);

    document.getElementById('btn-cam-reset')!.addEventListener('click', () => {
      this.unlockAudioOnce();
      this.audio.playSfx('rotate', { volume: 0.45 });
      this.stage.resetCamera();
    });

    document.getElementById('btn-shop')!.addEventListener('click', () => {
      this.unlockAudioOnce();
      this.audio.playSfx('paper', { volume: 0.55 });
      this.openShop();
    });

    document.getElementById('btn-close-shop')!.addEventListener('click', () => {
      this.elShopModal.classList.add('hidden');
    });

    this.elBtnMute.addEventListener('click', () => {
      this.unlockAudioOnce();
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    document.getElementById('btn-toggle-script')!.addEventListener('click', () => {
      this.elSidebar.classList.toggle('drawer-collapsed');
      setTimeout(() => this.stage.resize(), 240);
    });

    this.elFacingControls.querySelectorAll<HTMLButtonElement>('.face-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.unlockAudioOnce();
        const dir = btn.dataset.dir as FacingDir | undefined;
        if (dir && this.selectedPiece?.type === 'actor') {
          this.setActorFacing(this.selectedPiece.id as ActorId, dir);
        }
      });
    });

    document.getElementById('btn-light-off')!.addEventListener('click', () => {
      this.unlockAudioOnce();
      if (this.selectedPiece?.type === 'spotlight') {
        const lid = this.selectedPiece.id as SpotlightId;
        this.lightState.set(lid, null);
        this.stage.setSpotlightZone(lid, null);
        this.audio.playSfx('spotlight', { volume: 0.6 });
        this.updateTrayUI();
      }
    });

    this.elBtnAction.addEventListener('click', () => {
      this.unlockAudioOnce();
      this.evaluateBeat();
    });

    this.elBtnNextCue.addEventListener('click', () => {
      this.unlockAudioOnce();
      this.audio.playSfx('paper', { volume: 0.65 });
      this.advanceBeat();
    });

    document.getElementById('btn-curtain-shop')!.addEventListener('click', () => {
      this.elCurtainModal.classList.add('hidden');
      this.openShop();
    });

    document.getElementById('btn-curtain-replay')!.addEventListener('click', () => {
      this.elCurtainModal.classList.add('hidden');
      this.startPlaybook(this.currentPlaybook.id);
    });

    // Keyboard shortcuts: R to rotate selected actor, Enter to check/advance
    window.addEventListener('keydown', (e) => {
      if (this.screen !== 'playing' || !this.elShopModal.classList.contains('hidden')) return;
      if (e.key === 'r' || e.key === 'R') {
        if (this.selectedPiece?.type === 'actor') {
          const aid = this.selectedPiece.id as ActorId;
          const cur = this.actorState.get(aid)?.facing ?? 'audience';
          const next = FACING_ORDER[(FACING_ORDER.indexOf(cur) + 1) % FACING_ORDER.length];
          this.setActorFacing(aid, next);
        }
      }
    });
  }

  private startPlaybook(playbookId: string): void {
    const pb = PLAYBOOKS.find((p) => p.id === playbookId) ?? PLAYBOOKS[0];
    this.currentPlaybook = pb;
    this.beatIndex = 0;
    this.tension = 80;
    this.sessionApplauseEarned = 0;
    this.screen = 'playing';

    this.elTitleOverlay.classList.add('hidden');
    this.elShopModal.classList.add('hidden');
    this.elCurtainModal.classList.add('hidden');
    this.elHudTop.classList.remove('hidden');
    this.elStageTray.classList.remove('hidden');
    this.elSidebar.classList.remove('hidden');

    // On narrow phones, start with script collapsed? No, keep stage clearly visible if very short viewport
    if (window.innerWidth <= 780 || window.innerHeight <= 460) {
      this.elSidebar.classList.add('drawer-collapsed');
    }

    this.stage.setTitleMode(false);
    this.stage.resize();
    this.loadBeat(0);
    this.syncGameHandle();
  }

  private getCurrentBeat(): BeatDef {
    return this.currentPlaybook.beats[this.beatIndex];
  }

  private loadBeat(index: number): void {
    this.beatIndex = index;
    this.beatCleared = false;
    this.citedLineId = null;
    this.hideFeedback();

    const beat = this.getCurrentBeat();
    this.actorState.clear();
    this.propState.clear();
    this.lightState.clear();

    // Hide all first
    (['lord', 'lady', 'confidant'] as ActorId[]).forEach((aid) => {
      this.stage.setActorState(aid, 'downstage_center', 'audience', false, true);
    });
    (['armchair', 'desk', 'screen', 'pillar'] as PropId[]).forEach((pid) => {
      this.stage.setPropState(pid, 'upstage_right', false, true);
    });
    (['key_light', 'fill_light'] as SpotlightId[]).forEach((lid) => {
      this.lightState.set(lid, null);
      this.stage.setSpotlightZone(lid, null);
    });

    // Apply initial beat positions
    for (const a of beat.initialActors) {
      this.actorState.set(a.actorId, { zone: a.zone, facing: a.facing });
      this.stage.setActorState(a.actorId, a.zone, a.facing, true, true);
    }
    for (const p of beat.initialProps) {
      this.propState.set(p.propId, p.zone);
      this.stage.setPropState(p.propId, p.zone, true, true);
    }
    for (const l of beat.initialLights) {
      this.lightState.set(l.lightId, l.zone);
      this.stage.setSpotlightZone(l.lightId, l.zone);
    }

    this.stage.setFocalPair(beat.focalPair, beat.focalStyle);

    // Build piece palette for this beat
    this.activePieces = [];
    for (const a of beat.initialActors) {
      this.activePieces.push({
        type: 'actor',
        id: a.actorId,
        label: this.currentPlaybook.castNames[a.actorId],
        color: ACTOR_COLORS[a.actorId],
      });
    }
    for (const p of beat.initialProps) {
      this.activePieces.push({
        type: 'prop',
        id: p.propId,
        label: PROP_LABELS[p.propId],
        color: '#8c6239',
      });
    }
    this.activePieces.push({
      type: 'spotlight',
      id: 'key_light',
      label: 'Key Spotlight',
      color: '#f2cf7e',
    });
    // Include second spotlight if beat needs 2 lit actors or dual focus
    const litCount = beat.actors.filter((a) => a.lit === true).length;
    if (litCount >= 2 || beat.initialLights.some((l) => l.lightId === 'fill_light')) {
      this.activePieces.push({
        type: 'spotlight',
        id: 'fill_light',
        label: '2nd Spotlight',
        color: '#ffbe82',
      });
    }

    this.selectedPiece = this.activePieces[0] ?? null;
    this.stage.setSelectedPiece(this.selectedPiece ? { type: this.selectedPiece.type, id: this.selectedPiece.id } : null);

    this.renderSidebar(beat);
    this.updateTrayUI();
    this.updateTensionUI();
    this.updateChecklistUI();
    this.elBtnAction.classList.remove('hidden');
    this.elBtnNextCue.classList.add('hidden');
    this.syncGameHandle();
  }

  private renderSidebar(beat: BeatDef): void {
    this.elPlaybookTag.textContent = this.currentPlaybook.actLabel;
    this.elBeatCounter.textContent = `Cue ${this.beatIndex + 1} / ${this.currentPlaybook.beats.length}`;
    this.elPlaybookTitle.textContent = this.currentPlaybook.title;
    this.elBeatTitle.textContent = beat.title;
    this.elBeatConcept.textContent = `Focus: ${beat.concept}`;
    this.elDirectorBrief.textContent = beat.directorBrief;

    this.elScriptLines.innerHTML = '';
    for (const line of beat.lines) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'script-line-btn';
      btn.dataset.lineId = line.id;

      if (line.speaker) {
        const sp = document.createElement('span');
        sp.className = 'line-speaker';
        sp.textContent = line.speaker;
        btn.appendChild(sp);
      }
      if (line.direction) {
        const dir = document.createElement('div');
        dir.className = 'line-direction';
        dir.textContent = line.direction;
        btn.appendChild(dir);
      }
      if (line.text) {
        const txt = document.createElement('div');
        txt.textContent = line.text;
        btn.appendChild(txt);
      }

      btn.addEventListener('click', () => {
        this.unlockAudioOnce();
        this.audio.playSfx('paper', { volume: 0.6 });
        this.citedLineId = line.id;
        this.elScriptLines.querySelectorAll('.script-line-btn').forEach((el) => {
          el.classList.toggle('cited', (el as HTMLElement).dataset.lineId === line.id);
        });
        this.updateChecklistUI();
        this.syncGameHandle();
      });

      this.elScriptLines.appendChild(btn);
    }
  }

  private selectPieceById(type: PieceType, id: string): void {
    const found = this.activePieces.find((p) => p.type === type && p.id === id);
    if (!found) return;
    this.unlockAudioOnce();
    this.selectedPiece = found;
    this.stage.setSelectedPiece({ type: found.type, id: found.id });
    this.audio.playSfx('rotate', { volume: 0.35 });
    this.updateTrayUI();
  }

  private setActorFacing(actorId: ActorId, facing: FacingDir): void {
    const cur = this.actorState.get(actorId);
    if (!cur) return;
    cur.facing = facing;
    this.stage.setActorState(actorId, cur.zone, facing, true);
    this.audio.playSfx('rotate', { volume: 0.55 });
    this.updateTrayUI();
  }

  private handleZoneClick(zone: ZoneId): void {
    if (!this.selectedPiece || this.beatCleared) return;
    this.unlockAudioOnce();

    if (this.selectedPiece.type === 'actor') {
      const aid = this.selectedPiece.id as ActorId;
      const cur = this.actorState.get(aid);
      if (cur) {
        cur.zone = zone;
        this.stage.setActorState(aid, zone, cur.facing, true);
        this.audio.playSfx('place', { volume: 0.72 });
      }
    } else if (this.selectedPiece.type === 'prop') {
      const pid = this.selectedPiece.id as PropId;
      this.propState.set(pid, zone);
      this.stage.setPropState(pid, zone, true);
      this.audio.playSfx('place', { volume: 0.78 });
    } else if (this.selectedPiece.type === 'spotlight') {
      const lid = this.selectedPiece.id as SpotlightId;
      this.lightState.set(lid, zone);
      this.stage.setSpotlightZone(lid, zone);
      this.audio.playSfx('spotlight', { volume: 0.7 });
    }

    this.updateTrayUI();
    this.syncGameHandle();
  }

  private handleHoverZone(zone: ZoneId | null, x: number, y: number): void {
    if (!zone) {
      this.elZoneTooltip.classList.add('hidden');
      return;
    }
    const def = ZONE_MAP[zone];
    this.elZoneTooltip.textContent = def.label;
    this.elZoneTooltip.style.left = `${x}px`;
    this.elZoneTooltip.style.top = `${y}px`;
    this.elZoneTooltip.classList.remove('hidden');
  }

  private updateTrayUI(): void {
    this.elPieceButtons.innerHTML = '';
    for (const p of this.activePieces) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'piece-btn' + (this.selectedPiece?.id === p.id ? ' selected' : '');
      const dot = document.createElement('span');
      dot.className = 'piece-dot';
      dot.style.background = p.color;
      btn.appendChild(dot);

      let suffix = '';
      if (p.type === 'spotlight') {
        const lz = this.lightState.get(p.id as SpotlightId);
        suffix = lz ? ` (${ZONE_MAP[lz].shortLabel})` : ' (Off)';
      }
      const txt = document.createElement('span');
      txt.textContent = p.label + suffix;
      btn.appendChild(txt);

      btn.addEventListener('click', () => {
        this.selectPieceById(p.type, p.id);
      });
      this.elPieceButtons.appendChild(btn);
    }

    if (this.selectedPiece?.type === 'actor') {
      const cur = this.actorState.get(this.selectedPiece.id as ActorId);
      this.elFacingControls.classList.remove('hidden');
      this.elSpotlightControls.classList.add('hidden');
      this.elFacingControls.querySelectorAll<HTMLButtonElement>('.face-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.dir === cur?.facing);
      });
      const zLabel = cur ? ZONE_MAP[cur.zone].label : '';
      this.elSelectionHint.textContent = `${this.selectedPiece.label} at ${zLabel} (facing ${FACING_LABELS[cur?.facing ?? 'audience']}) — click a floor mark to move, or press R to turn.`;
    } else if (this.selectedPiece?.type === 'spotlight') {
      this.elFacingControls.classList.add('hidden');
      this.elSpotlightControls.classList.remove('hidden');
      this.elSelectionHint.textContent = `${this.selectedPiece.label} selected — click a floor mark to cast a warm light pool, or click Dim / Off.`;
    } else if (this.selectedPiece?.type === 'prop') {
      this.elFacingControls.classList.add('hidden');
      this.elSpotlightControls.classList.add('hidden');
      const pz = this.propState.get(this.selectedPiece.id as PropId);
      this.elSelectionHint.textContent = `${this.selectedPiece.label} at ${pz ? ZONE_MAP[pz].label : 'Stage'} — click a floor mark to reposition.`;
    }
  }

  private isZoneLit(zone: ZoneId): boolean {
    for (const lz of this.lightState.values()) {
      if (lz === zone) return true;
    }
    return false;
  }

  private evaluateBeat(): void {
    const beat = this.getCurrentBeat();
    const errors: string[] = [];

    // 1. Check actors (position, facing, lighting)
    for (const req of beat.actors) {
      const cur = this.actorState.get(req.actorId);
      const name = this.currentPlaybook.castNames[req.actorId];
      if (!cur || cur.zone !== req.zone) {
        errors.push(req.hint);
        continue;
      }
      if (req.facing && cur.facing !== req.facing) {
        errors.push(`${name} is in the right spot, but should face ${FACING_LABELS[req.facing]}.`);
        continue;
      }
      const lit = this.isZoneLit(cur.zone);
      if (req.lit === true && !lit) {
        errors.push(`${name} needs a warm Spotlight Pool illuminating ${ZONE_MAP[cur.zone].label}.`);
      } else if (req.lit === false && lit) {
        errors.push(`${name} is caught in the light! Move or dim the spotlight so ${name} stays in shadow.`);
      }
    }

    // 2. Check props
    for (const req of beat.props) {
      const cur = this.propState.get(req.propId);
      if (cur !== req.zone) {
        errors.push(req.hint);
      }
    }

    // 3. Check script citation
    if (!this.citedLineId) {
      errors.push('Select a line in the Script Excerpt to cite textual evidence for your staging.');
    } else if (this.citedLineId !== beat.correctCitationId) {
      errors.push(beat.citationHint);
    }

    if (errors.length > 0) {
      // Mistake: restless audience murmurs & tension drops slightly
      this.tension = Math.max(20, this.tension - 10);
      this.updateTensionUI();
      this.audio.playSfx('murmur', { volume: 0.72 });
      this.stage.triggerMurmurShake();
      this.showFeedback('error', 'Audience Murmurs — Adjust Blocking', errors[0]);
      this.syncGameHandle();
      return;
    }

    // Success!
    this.beatCleared = true;
    this.tension = Math.min(100, this.tension + 10);
    const reward = Math.round(45 + this.tension * 0.35);
    this.save.applause += reward;
    this.sessionApplauseEarned += reward;
    this.save.highScore = Math.max(this.save.highScore, this.save.applause);
    this.persistSave();

    this.updateTensionUI();
    this.updateCurrencyUI();
    this.audio.playSfx('applause', { volume: 0.8 });
    this.stage.triggerCelebration();
    this.showFeedback('success', `Bravo! +${reward} Curtain Call Applause`, beat.successNote);

    this.elBtnAction.classList.add('hidden');
    this.elBtnNextCue.classList.remove('hidden');
    this.elBtnNextCue.textContent =
      this.beatIndex + 1 < this.currentPlaybook.beats.length ? 'Next Cue →' : 'Take Curtain Call ★';
    this.syncGameHandle();
  }

  private advanceBeat(): void {
    if (this.beatIndex + 1 < this.currentPlaybook.beats.length) {
      this.loadBeat(this.beatIndex + 1);
      return;
    }

    // Scene / Playbook complete!
    if (!this.save.completedPlaybooks.includes(this.currentPlaybook.id)) {
      this.save.completedPlaybooks.push(this.currentPlaybook.id);
    }
    this.persistSave();

    this.audio.playSfx('chime', { volume: 0.8 });
    this.elCurtainTitle.textContent = `${this.currentPlaybook.title} — Curtain Call!`;
    this.elCurtainSummary.textContent =
      'The house rises to its feet! Spend your Curtain Call Applause in the Playbook Shop to unlock new classic scripts.';
    this.elCurtainTension.textContent = `${this.tension}%`;
    this.elCurtainEarned.textContent = `+${this.sessionApplauseEarned}`;
    this.elCurtainModal.classList.remove('hidden');
    this.syncGameHandle();
  }

  private openShop(): void {
    this.elShopApplauseVal.textContent = String(this.save.applause);
    this.elPlaybookList.innerHTML = '';

    for (const pb of PLAYBOOKS) {
      const unlocked = this.save.unlockedPlaybooks.includes(pb.id);
      const completed = this.save.completedPlaybooks.includes(pb.id);
      const isCurrent = this.currentPlaybook.id === pb.id && this.screen === 'playing';

      const card = document.createElement('div');
      card.className = 'playbook-item' + (isCurrent ? ' active-book' : '');

      const info = document.createElement('div');
      info.innerHTML = `
        <div class="playbook-genre mono">${pb.actLabel} · ${pb.genre}${completed ? ' · ✓ Directed' : ''}</div>
        <h3>${pb.title}</h3>
        <p>${pb.synopsis}</p>
      `;

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      if (unlocked) {
        actionBtn.className = 'icon-btn gold-btn';
        actionBtn.textContent = isCurrent ? 'Rehearse' : 'Direct';
        actionBtn.addEventListener('click', () => {
          this.audio.playSfx('chime', { volume: 0.6 });
          this.startPlaybook(pb.id);
        });
      } else {
        const canAfford = this.save.applause >= pb.cost;
        actionBtn.className = canAfford ? 'icon-btn gold-btn' : 'icon-btn';
        actionBtn.textContent = `Unlock ★ ${pb.cost}`;
        actionBtn.disabled = !canAfford;
        actionBtn.style.opacity = canAfford ? '1' : '0.55';
        actionBtn.addEventListener('click', () => {
          if (this.save.applause < pb.cost) return;
          this.save.applause -= pb.cost;
          this.save.unlockedPlaybooks.push(pb.id);
          this.persistSave();
          this.updateCurrencyUI();
          this.audio.playSfx('applause', { volume: 0.65 });
          this.openShop();
        });
      }

      card.appendChild(info);
      card.appendChild(actionBtn);
      this.elPlaybookList.appendChild(card);
    }

    this.elShopModal.classList.remove('hidden');
  }

  private showFeedback(kind: 'success' | 'error', title: string, body: string): void {
    if (this.feedbackTimeout !== null) {
      window.clearTimeout(this.feedbackTimeout);
      this.feedbackTimeout = null;
    }
    this.elFeedbackBanner.className = `feedback-banner ${kind}`;
    this.elFeedbackTitle.textContent = title;
    this.elFeedbackBody.textContent = body;
    this.elFeedbackBanner.classList.remove('hidden');

    if (kind === 'error') {
      this.feedbackTimeout = window.setTimeout(() => this.hideFeedback(), 6500);
    }
  }

  private hideFeedback(): void {
    this.elFeedbackBanner.classList.add('hidden');
  }

  private updateTensionUI(): void {
    this.elTensionFill.style.width = `${this.tension}%`;
    this.elTensionVal.textContent = `${this.tension}%`;
  }

  private updateCurrencyUI(): void {
    this.elApplauseVal.textContent = String(this.save.applause);
    this.elShopApplauseVal.textContent = String(this.save.applause);
  }

  private updateChecklistUI(): void {
    const cited = this.citedLineId !== null;
    this.elCiteStatus.textContent = cited ? 'Citation: Selected ✓' : 'Citation: None';
    this.elCiteStatus.classList.toggle('ready', cited);

    const focalActive = this.stage.getFocalLineActive();
    this.elFocalStatus.textContent = focalActive ? 'Focal Line: Active' : 'Focal Line: Standby';
    this.elFocalStatus.classList.toggle('ready', focalActive);
  }

  private updateMuteLabel(): void {
    this.elBtnMute.textContent = this.audio.isMuted() ? 'Sound Off' : 'Sound On';
  }

  private stepSimulation(dt: number): void {
    if (this.paused) return;
    this.stage.update(dt);
  }

  private tick = (now: number): void => {
    this.timer.update(now);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    this.stepSimulation(dt);
    this.stage.render();
    requestAnimationFrame(this.tick);
  };

  private solveCurrentBeat(): void {
    if (this.screen !== 'playing') return;
    const beat = this.getCurrentBeat();
    // Place all required actors
    for (const req of beat.actors) {
      const facing = req.facing ?? 'audience';
      this.actorState.set(req.actorId, { zone: req.zone, facing });
      this.stage.setActorState(req.actorId, req.zone, facing, true, true);
    }
    // Place all required props
    for (const req of beat.props) {
      this.propState.set(req.propId, req.zone);
      this.stage.setPropState(req.propId, req.zone, true, true);
    }
    // Assign lights to lit actors only
    const litZones = beat.actors.filter((a) => a.lit === true).map((a) => a.zone);
    const lightIds: SpotlightId[] = ['key_light', 'fill_light'];
    lightIds.forEach((lid, i) => {
      const targetZone = litZones[i] ?? null;
      this.lightState.set(lid, targetZone);
      this.stage.setSpotlightZone(lid, targetZone);
    });
    // Cite correct line
    this.citedLineId = beat.correctCitationId;
    this.elScriptLines.querySelectorAll('.script-line-btn').forEach((el) => {
      el.classList.toggle('cited', (el as HTMLElement).dataset.lineId === beat.correctCitationId);
    });
    this.updateTrayUI();
    this.updateChecklistUI();
    this.syncGameHandle();
  }

  private registerGameHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: this.save.applause,
        lives: 3,
        tension: this.tension,
        applause: this.save.applause,
        playbookId: this.currentPlaybook.id,
        beatIndex: this.beatIndex,
        citedLineId: this.citedLineId,
        beatCleared: this.beatCleared,
        player: { x: 0, y: 0.5, z: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(Math.min(dt, 0.05));
        }
        this.syncGameHandle();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      solveCurrentBeat: () => {
        this.solveCurrentBeat();
      },
    };
  }

  private syncGameHandle(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.score = this.save.applause;
    window.game.state.tension = this.tension;
    window.game.state.applause = this.save.applause;
    window.game.state.playbookId = this.currentPlaybook.id;
    window.game.state.beatIndex = this.beatIndex;
    window.game.state.citedLineId = this.citedLineId;
    window.game.state.beatCleared = this.beatCleared;
  }
}

new DirectorGame();
