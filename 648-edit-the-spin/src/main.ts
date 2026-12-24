import { SEGMENTS, TOTAL_BIAS_WEIGHT, TOTAL_DURATION_SEC, TOTAL_MANIPULATIONS } from './data/commercialData';
import { SoundEngine } from './audio/SoundEngine';
import { MonitorRenderer } from './render/MonitorRenderer';
import { TimelineRenderer } from './render/TimelineRenderer';
import type { GameHandle, GameStateSnapshot, TrackId } from './types';

const TRACKS: TrackId[] = ['script', 'visual', 'music'];

class EditTheSpinGame {
  private sound = new SoundEngine();
  private monitor: MonitorRenderer;
  private timeline: TimelineRenderer;

  // Core simulation state
  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private playheadSec = 0;
  private isPlaying = false;
  private selectedSegmentIndex = 0;
  private elapsedTime = 0;
  private lastRafMs = 0;
  private rafId = 0;
  private paused = false;
  private isScrubbing = false;
  private toastTimer = 0;

  private soloTracks: Record<TrackId, boolean> = { script: false, visual: false, music: false };
  private muteTracks: Record<TrackId, boolean> = { script: false, visual: false, music: false };
  private flaggedSegments: Record<string, boolean> = {};
  private swappedClips: Record<string, Record<TrackId, boolean>> = {};

  // DOM elements
  private titleOverlay = document.getElementById('titleOverlay') as HTMLDivElement;
  private completeOverlay = document.getElementById('completeOverlay') as HTMLDivElement;
  private spinBarFill = document.getElementById('spinBarFill') as HTMLDivElement;
  private spinVal = document.getElementById('spinVal') as HTMLSpanElement;
  private balanceBarFill = document.getElementById('balanceBarFill') as HTMLDivElement;
  private balanceVal = document.getElementById('balanceVal') as HTMLSpanElement;
  private flagsVal = document.getElementById('flagsVal') as HTMLSpanElement;
  private publishBtn = document.getElementById('publishBtn') as HTMLButtonElement;
  private muteAllBtn = document.getElementById('muteAllBtn') as HTMLButtonElement;
  private playPauseBtn = document.getElementById('playPauseBtn') as HTMLButtonElement;
  private prevSegBtn = document.getElementById('prevSegBtn') as HTMLButtonElement;
  private nextSegBtn = document.getElementById('nextSegBtn') as HTMLButtonElement;
  private timecodeDisplay = document.getElementById('timecodeDisplay') as HTMLSpanElement;
  private segmentBadge = document.getElementById('segmentBadge') as HTMLSpanElement;
  private activeLayersTag = document.getElementById('activeLayersTag') as HTMLSpanElement;
  private inspTimeRange = document.getElementById('inspTimeRange') as HTMLSpanElement;
  private inspSegTitle = document.getElementById('inspSegTitle') as HTMLDivElement;
  private inspStatusChip = document.getElementById('inspStatusChip') as HTMLSpanElement;
  private inspFeedback = document.getElementById('inspFeedback') as HTMLDivElement;
  private flagBtn = document.getElementById('flagBtn') as HTMLButtonElement;
  private swapList = document.getElementById('swapList') as HTMLDivElement;
  private toastBanner = document.getElementById('toastBanner') as HTMLDivElement;
  private finalSpinText = document.getElementById('finalSpinText') as HTMLElement;
  private finalBalanceText = document.getElementById('finalBalanceText') as HTMLElement;
  private finalFixesText = document.getElementById('finalFixesText') as HTMLElement;
  private timelineCanvas = document.getElementById('timelineCanvas') as HTMLCanvasElement;
  private monitorCanvas = document.getElementById('monitorCanvas') as HTMLCanvasElement;

  constructor() {
    this.monitor = new MonitorRenderer(this.monitorCanvas);
    this.timeline = new TimelineRenderer(this.timelineCanvas);

    // Preload all 9 scene images
    const allImages: string[] = [];
    for (const seg of SEGMENTS) {
      allImages.push(seg.visual.original.imagePath, seg.visual.balanced.imagePath);
    }
    this.monitor.preloadImages(allImages);

    this.resetAuditState();
    this.bindEvents();
    this.registerWindowHandle();
    this.updateAllUI();
    this.startLoop();
  }

  private resetAuditState(): void {
    this.playheadSec = 0;
    this.isPlaying = false;
    this.selectedSegmentIndex = 0;
    this.soloTracks = { script: false, visual: false, music: false };
    this.muteTracks = { script: false, visual: false, music: false };
    this.flaggedSegments = {};
    this.swappedClips = {};
    for (const seg of SEGMENTS) {
      this.flaggedSegments[seg.id] = false;
      this.swappedClips[seg.id] = { script: false, visual: false, music: false };
    }
  }

  private bindEvents(): void {
    // Title start button & click anywhere on title card button
    const startBtn = document.getElementById('startAuditBtn') as HTMLButtonElement;
    startBtn.addEventListener('click', () => this.startGame());

    const restartBtn = document.getElementById('restartAuditBtn') as HTMLButtonElement;
    restartBtn.addEventListener('click', () => {
      this.sound.unlock();
      this.sound.playUiClick();
      this.resetAuditState();
      this.screen = 'playing';
      this.completeOverlay.classList.add('hidden');
      document.body.classList.remove('modal-open');
      this.isPlaying = true;
      this.updateAllUI();
    });

    const reviewBtn = document.getElementById('reviewTimelineBtn') as HTMLButtonElement;
    reviewBtn.addEventListener('click', () => {
      this.sound.unlock();
      this.sound.playUiClick();
      this.screen = 'playing';
      this.completeOverlay.classList.add('hidden');
      document.body.classList.remove('modal-open');
      this.updateAllUI();
    });

    this.playPauseBtn.addEventListener('click', () => {
      this.sound.unlock();
      this.sound.playUiClick();
      this.togglePlay();
    });

    this.prevSegBtn.addEventListener('click', () => {
      this.sound.unlock();
      this.sound.playUiClick();
      this.selectSegment(Math.max(0, this.selectedSegmentIndex - 1));
    });

    this.nextSegBtn.addEventListener('click', () => {
      this.sound.unlock();
      this.sound.playUiClick();
      this.selectSegment(Math.min(SEGMENTS.length - 1, this.selectedSegmentIndex + 1));
    });

    this.flagBtn.addEventListener('click', () => {
      this.sound.unlock();
      this.flagCurrentSegment();
    });

    this.publishBtn.addEventListener('click', () => {
      this.sound.unlock();
      this.publishEdit();
    });

    this.muteAllBtn.addEventListener('click', () => {
      this.sound.unlock();
      const muted = this.sound.toggleMute();
      this.muteAllBtn.textContent = muted ? '🔇' : '🔊';
      if (!muted) this.sound.playUiClick();
    });

    // Solo / Mute buttons
    document.querySelectorAll<HTMLButtonElement>('.sm-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.unlock();
        this.sound.playUiClick();
        const track = btn.dataset.track as TrackId;
        const mode = btn.dataset.mode as 'solo' | 'mute';
        if (mode === 'solo') {
          this.soloTracks[track] = !this.soloTracks[track];
          if (this.soloTracks[track]) this.muteTracks[track] = false;
        } else {
          this.muteTracks[track] = !this.muteTracks[track];
          if (this.muteTracks[track]) this.soloTracks[track] = false;
        }
        this.updateSoloMuteUI();
      });
    });

    // Timeline scrubbing & segment selection
    const handlePointer = (clientX: number) => {
      const sec = this.timeline.clientXToSeconds(clientX);
      this.playheadSec = sec;
      const segIdx = Math.min(SEGMENTS.length - 1, Math.floor(sec / 12));
      if (segIdx !== this.selectedSegmentIndex) {
        this.selectedSegmentIndex = segIdx;
        this.updateInspectorUI();
      }
      this.updateTimecodeUI();
    };

    this.timelineCanvas.addEventListener('pointerdown', (e) => {
      this.sound.unlock();
      this.isScrubbing = true;
      this.timelineCanvas.setPointerCapture(e.pointerId);
      handlePointer(e.clientX);
      this.sound.playUiClick();
    });

    this.timelineCanvas.addEventListener('pointermove', (e) => {
      if (!this.isScrubbing) return;
      handlePointer(e.clientX);
    });

    const endScrub = () => {
      this.isScrubbing = false;
    };
    this.timelineCanvas.addEventListener('pointerup', endScrub);
    this.timelineCanvas.addEventListener('pointercancel', endScrub);

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;
      if (e.code === 'Space') {
        e.preventDefault();
        this.sound.unlock();
        this.togglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        this.selectSegment(Math.min(SEGMENTS.length - 1, this.selectedSegmentIndex + 1));
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        this.selectSegment(Math.max(0, this.selectedSegmentIndex - 1));
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        this.sound.unlock();
        this.flagCurrentSegment();
      }
    });

    // Resize listener
    window.addEventListener('resize', () => {
      this.monitor.resize();
      this.timeline.resize();
    });
  }

  private async startGame(): Promise<void> {
    this.sound.unlock();
    await this.sound.init();
    this.sound.playUiClick();
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    document.body.classList.remove('modal-open');
    this.isPlaying = true;
    this.updateAllUI();
    this.showToast('Audit started! Isolate tracks (S/M), flag the 4 manipulative segments, and swap in balanced clips.');
  }

  private togglePlay(): void {
    this.isPlaying = !this.isPlaying;
    this.playPauseBtn.textContent = this.isPlaying ? '⏸ PAUSE' : '▶ PLAY';
    if (!this.isPlaying) {
      this.sound.syncMusic(false, 'neutral');
    }
  }

  public selectSegment(index: number): void {
    const clamped = Math.max(0, Math.min(SEGMENTS.length - 1, index));
    this.selectedSegmentIndex = clamped;
    this.playheadSec = SEGMENTS[clamped].startSec + 0.1;
    this.updateInspectorUI();
    this.updateTimecodeUI();
  }

  public flagCurrentSegment(): boolean {
    const seg = SEGMENTS[this.selectedSegmentIndex];
    if (!seg) return false;

    if (!seg.isManipulative) {
      this.sound.playCleanBuzz();
      this.inspFeedback.className = 'feedback-box is-clean';
      this.inspFeedback.textContent = seg.cleanExplanation;
      this.showToast('Segment 1 is already factual & balanced! Inspect Segments 2–5.');
      return false;
    }

    if (this.flaggedSegments[seg.id]) {
      this.showToast('Already flagged! Use the swap buttons below to re-edit the biased tracks.');
      return true;
    }

    this.flaggedSegments[seg.id] = true;
    this.sound.playFlagChime();
    navigator.vibrate?.(18);
    this.updateAllUI();
    this.showToast(`Flagged: ${seg.manipulationType}! Now re-edit the biased tracks below.`);
    return true;
  }

  public swapTrack(segmentIndex: number, track: TrackId): boolean {
    const seg = SEGMENTS[segmentIndex];
    if (!seg || !seg.isManipulative) return false;
    if (!this.flaggedSegments[seg.id]) {
      this.flaggedSegments[seg.id] = true;
    }
    this.swappedClips[seg.id][track] = !this.swappedClips[seg.id][track];
    this.sound.playSwapSfx();
    navigator.vibrate?.(12);
    this.updateAllUI();

    const stats = this.computeScores();
    if (stats.canPublish) {
      this.showToast('100% Balanced! Click "PUBLISH EDIT" to replace the biased ad in the database.');
    }
    return true;
  }

  public publishEdit(): boolean {
    const stats = this.computeScores();
    if (!stats.canPublish) return false;
    this.isPlaying = false;
    this.sound.syncMusic(false, 'neutral');
    this.sound.playPublishFanfare();
    this.screen = 'gameover';

    this.finalSpinText.textContent = `${stats.spinScore}%`;
    this.finalBalanceText.textContent = `${stats.transparencyScore}%`;
    this.finalFixesText.textContent = `${stats.flaggedCount}/${TOTAL_MANIPULATIONS}`;
    this.completeOverlay.classList.remove('hidden');
    document.body.classList.add('modal-open');
    this.updateAllUI();
    return true;
  }

  private getTrackActiveMap(): Record<TrackId, boolean> {
    const anySolo = TRACKS.some((t) => this.soloTracks[t]);
    const res: Record<TrackId, boolean> = { script: true, visual: true, music: true };
    for (const t of TRACKS) {
      if (anySolo) {
        res[t] = this.soloTracks[t] && !this.muteTracks[t];
      } else {
        res[t] = !this.muteTracks[t];
      }
    }
    return res;
  }

  private computeScores() {
    let remainingBias = 0;
    let flaggedCount = 0;
    let swappedCount = 0;
    const totalSwapsNeeded = TOTAL_MANIPULATIONS * 3;

    for (const seg of SEGMENTS) {
      if (!seg.isManipulative) continue;
      if (this.flaggedSegments[seg.id]) flaggedCount++;
      const swaps = this.swappedClips[seg.id];
      if (swaps.script) swappedCount++;
      else remainingBias += seg.script.original.biasWeight;

      if (swaps.visual) swappedCount++;
      else remainingBias += seg.visual.original.biasWeight;

      if (swaps.music) swappedCount++;
      else remainingBias += seg.music.original.biasWeight;
    }

    // Scale spin from 84% down to 0%, balance from 16% up to 100%
    const biasRatio = TOTAL_BIAS_WEIGHT > 0 ? remainingBias / TOTAL_BIAS_WEIGHT : 0;
    const spinScore = Math.round(biasRatio * 84);
    const transparencyScore = 100 - spinScore;
    const canPublish = flaggedCount === TOTAL_MANIPULATIONS && transparencyScore >= 85;

    return {
      spinScore,
      transparencyScore,
      flaggedCount,
      swappedCount,
      totalSwapsNeeded,
      canPublish,
    };
  }

  private updateAllUI(): void {
    const stats = this.computeScores();
    this.spinBarFill.style.width = `${stats.spinScore}%`;
    this.spinVal.textContent = `${stats.spinScore}%`;
    this.balanceBarFill.style.width = `${stats.transparencyScore}%`;
    this.balanceVal.textContent = `${stats.transparencyScore}%`;
    this.flagsVal.textContent = `${stats.flaggedCount}/${TOTAL_MANIPULATIONS}`;
    this.publishBtn.disabled = !stats.canPublish;
    this.playPauseBtn.textContent = this.isPlaying ? '⏸ PAUSE' : '▶ PLAY';
    this.muteAllBtn.textContent = this.sound.isMuted() ? '🔇' : '🔊';

    this.updateSoloMuteUI();
    this.updateTimecodeUI();
    this.updateInspectorUI();
  }

  private updateSoloMuteUI(): void {
    document.querySelectorAll<HTMLButtonElement>('.sm-btn').forEach((btn) => {
      const track = btn.dataset.track as TrackId;
      const mode = btn.dataset.mode as 'solo' | 'mute';
      btn.classList.toggle('solo-on', mode === 'solo' && this.soloTracks[track]);
      btn.classList.toggle('mute-on', mode === 'mute' && this.muteTracks[track]);
    });

    const active = this.getTrackActiveMap();
    const names: string[] = [];
    if (active.script) names.push('SCRIPT');
    if (active.visual) names.push('VISUAL');
    if (active.music) names.push('MUSIC');
    this.activeLayersTag.textContent =
      names.length === 3
        ? 'ALL 3 TRACKS LIVE'
        : names.length === 0
          ? 'ALL TRACKS MUTED'
          : `ISOLATED: ${names.join(' + ')}`;
  }

  private updateTimecodeUI(): void {
    const fmt = (sec: number) => {
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      const tenths = Math.floor((sec % 1) * 10);
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths}`;
    };
    this.timecodeDisplay.textContent = `${fmt(this.playheadSec)} / 01:00.0`;
    this.segmentBadge.textContent = `SEG ${this.selectedSegmentIndex + 1}/${SEGMENTS.length}`;
  }

  private updateInspectorUI(): void {
    const seg = SEGMENTS[this.selectedSegmentIndex];
    const isFlagged = !!this.flaggedSegments[seg.id];
    const swaps = this.swappedClips[seg.id];
    const allSwapped = !seg.isManipulative || (swaps.script && swaps.visual && swaps.music);

    this.inspSegTitle.textContent = seg.title;
    this.inspTimeRange.textContent = `00:${String(seg.startSec).padStart(2, '0')}–${seg.endSec === 60 ? '01:00' : `00:${String(seg.endSec).padStart(2, '0')}`}`;

    if (!seg.isManipulative) {
      this.inspStatusChip.className = 'status-chip chip-balanced';
      this.inspStatusChip.textContent = 'CLEAN BASELINE';
      this.inspFeedback.className = 'feedback-box is-clean';
      this.inspFeedback.textContent = seg.cleanExplanation;
      this.flagBtn.textContent = '⚑ CHECK SEGMENT';
      this.flagBtn.disabled = false;
    } else if (!isFlagged) {
      this.inspStatusChip.className = 'status-chip chip-unflagged';
      this.inspStatusChip.textContent = 'UNAUDITED';
      this.inspFeedback.className = 'feedback-box';
      this.inspFeedback.textContent =
        'Audit this segment: isolate the Spoken Script, Visual Cutaway, and Musical Score using S/M. Does the framing or music manipulate emotion?';
      this.flagBtn.textContent = '⚑ FLAG MANIPULATION';
      this.flagBtn.disabled = false;
    } else if (!allSwapped) {
      this.inspStatusChip.className = 'status-chip chip-flagged';
      this.inspStatusChip.textContent = `FLAGGED: ${seg.manipulationType}`;
      this.inspFeedback.className = 'feedback-box is-warning';
      this.inspFeedback.textContent = seg.flagExplanation;
      this.flagBtn.textContent = '✓ MANIPULATION FLAGGED';
      this.flagBtn.disabled = true;
    } else {
      this.inspStatusChip.className = 'status-chip chip-balanced';
      this.inspStatusChip.textContent = 'BALANCED EDIT';
      this.inspFeedback.className = 'feedback-box is-clean';
      this.inspFeedback.textContent =
        'Transparent & Balanced! All three tracks in this segment now present verified facts with neutral documentary scoring.';
      this.flagBtn.textContent = '✓ SEGMENT BALANCED';
      this.flagBtn.disabled = true;
    }

    // Build swap cards
    this.swapList.innerHTML = '';
    if (!seg.isManipulative) return;

    const trackMeta: { id: TrackId; name: string; color: string }[] = [
      { id: 'script', name: 'Spoken Script', color: 'var(--cyan)' },
      { id: 'visual', name: 'Visual Cutaway', color: 'var(--purple)' },
      { id: 'music', name: 'Musical Score', color: 'var(--amber)' },
    ];

    for (const meta of trackMeta) {
      const isSwapped = swaps[meta.id];
      const clipSpec =
        meta.id === 'script'
          ? isSwapped
            ? seg.script.balanced
            : seg.script.original
          : meta.id === 'visual'
            ? isSwapped
              ? seg.visual.balanced
              : seg.visual.original
            : isSwapped
              ? seg.music.balanced
              : seg.music.original;

      const card = document.createElement('div');
      card.className = `swap-card${isSwapped ? ' is-swapped' : ''}`;

      const info = document.createElement('div');
      info.className = 'swap-info';

      const tag = document.createElement('div');
      tag.className = 'swap-track-tag';
      tag.style.color = meta.color;
      tag.textContent = `${meta.name} // ${isSwapped ? 'BALANCED' : 'BIASED'}`;

      const label = document.createElement('div');
      label.className = 'swap-clip-label';
      label.textContent = clipSpec.label;

      info.appendChild(tag);
      info.appendChild(label);

      const btn = document.createElement('button');
      btn.className = `btn swap-btn ${isSwapped ? '' : 'btn-primary'}`;
      btn.disabled = !isFlagged;
      btn.textContent = isSwapped ? '↺ REVERT' : '⇄ BALANCE';
      btn.title = isFlagged
        ? 'Swap between biased commercial clip and balanced documentary clip'
        : 'Flag manipulation in this segment first to unlock re-editing';
      btn.addEventListener('click', () => {
        this.sound.unlock();
        this.swapTrack(seg.index, meta.id);
      });

      card.appendChild(info);
      card.appendChild(btn);
      this.swapList.appendChild(card);
    }
  }

  private showToast(msg: string): void {
    this.toastBanner.textContent = msg;
    this.toastBanner.classList.add('show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('show');
    }, 3400);
  }

  private stepSimulation(dtSec: number): void {
    this.elapsedTime += dtSec;

    if (this.screen === 'playing' && this.isPlaying && !this.isScrubbing) {
      this.playheadSec += dtSec;
      if (this.playheadSec >= TOTAL_DURATION_SEC) {
        this.playheadSec = 0;
      }
      const newSegIdx = Math.min(SEGMENTS.length - 1, Math.floor(this.playheadSec / 12));
      if (newSegIdx !== this.selectedSegmentIndex) {
        this.selectedSegmentIndex = newSegIdx;
        this.updateInspectorUI();
      }
      this.updateTimecodeUI();
    }

    // Sync live audio
    const seg = SEGMENTS[this.selectedSegmentIndex];
    const swaps = this.swappedClips[seg.id];
    const active = this.getTrackActiveMap();
    const musicClip = swaps.music ? seg.music.balanced : seg.music.original;
    const scriptClip = swaps.script ? seg.script.balanced : seg.script.original;

    const shouldPlayMusic = this.screen === 'playing' && this.isPlaying && active.music;
    this.sound.syncMusic(shouldPlayMusic, musicClip.mood);

    const shouldPlayVoice = this.screen === 'playing' && this.isPlaying && active.script;
    this.sound.syncVoiceCadence(shouldPlayVoice, this.playheadSec, scriptClip.biased);

    // Render both canvases
    const visualClip = swaps.visual ? seg.visual.balanced : seg.visual.original;
    this.monitor.render({
      segment: seg,
      scriptClip,
      visualClip,
      musicClip,
      scriptActive: active.script,
      visualActive: active.visual,
      musicActive: active.music,
      playheadSec: this.playheadSec,
      isPlaying: this.isPlaying,
      isFlagged: !!this.flaggedSegments[seg.id],
      timeSec: this.elapsedTime,
    });

    this.timeline.render({
      playheadSec: this.playheadSec,
      selectedSegmentIndex: this.selectedSegmentIndex,
      isPlaying: this.isPlaying,
      timeSec: this.elapsedTime,
      flaggedSegments: this.flaggedSegments,
      swappedClips: this.swappedClips,
      trackActive: active,
      getImage: (path) => this.monitor.getImage(path),
    });
  }

  private startLoop(): void {
    const tick = (nowMs: number) => {
      if (!this.lastRafMs) this.lastRafMs = nowMs;
      const dt = Math.min(0.1, Math.max(0, (nowMs - this.lastRafMs) / 1000));
      this.lastRafMs = nowMs;
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private getSnapshot(): GameStateSnapshot {
    const stats = this.computeScores();
    return {
      screen: this.screen,
      score: stats.transparencyScore,
      lives: 1,
      player: {
        playheadSec: Number(this.playheadSec.toFixed(2)),
        selectedSegment: this.selectedSegmentIndex,
        isPlaying: this.isPlaying,
      },
      spinScore: stats.spinScore,
      transparencyScore: stats.transparencyScore,
      flaggedCount: stats.flaggedCount,
      totalManipulations: TOTAL_MANIPULATIONS,
      swappedCount: stats.swappedCount,
      totalSwapsNeeded: stats.totalSwapsNeeded,
      soloTracks: { ...this.soloTracks },
      muteTracks: { ...this.muteTracks },
      canPublish: stats.canPublish,
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      selectSegment(index: number) {
        self.selectSegment(index);
      },
      flagCurrentSegment() {
        return self.flagCurrentSegment();
      },
      swapTrack(segmentIndex: number, track: TrackId) {
        return self.swapTrack(segmentIndex, track);
      },
      publishEdit() {
        return self.publishEdit();
      },
    };
    window.game = handle;
  }
}

async function boot() {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  new EditTheSpinGame();
}

boot();
