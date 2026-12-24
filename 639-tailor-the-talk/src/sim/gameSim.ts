import EventEmitter from 'eventemitter3';
import {
  DROWSY_COMP_THRESHOLD,
  GREEN_ZONE_MIN,
  ROOMS,
  TOTAL_SEATS,
  UPGRADES,
} from '../data/gameData';
import type {
  ActiveHeckler,
  DialKey,
  DialSelection,
  GameSnapshot,
  RoomDef,
  RoomResult,
  ScreenState,
  SeatMood,
  UpgradeId,
} from '../types';

export interface SimEvents {
  snapshot: (snap: GameSnapshot) => void;
  dialChanged: (key: DialKey, value: string) => void;
  greenZoneEntered: () => void;
  drowsyAlert: () => void;
  hecklerTriggered: (heckler: ActiveHeckler) => void;
  hecklerResolved: (quality: 'best' | 'ok' | 'miss', feedback: string) => void;
  roundComplete: (result: RoomResult) => void;
  tourComplete: (results: RoomResult[], totalScore: number) => void;
  upgradePurchased: (id: UpgradeId) => void;
}

const WAVEFORM_POINTS = 72;

export class GameSim extends EventEmitter<SimEvents> {
  screen: ScreenState = 'title';
  paused = false;

  roomIndex = 0;
  segmentIndex = 0;
  roomElapsed = 0;
  timeRemaining = ROOMS[0].durationSec;

  engagement = 58;
  comprehension = 58;
  engDelta = 0;
  compDelta = 0;

  inGreenZone = false;
  wasInGreenZone = false;
  isDrowsy = false;
  wasDrowsy = false;

  score = 0;
  roomScore = 0;
  presentationPoints = 0;
  greenStreakSec = 0;
  peakStreak = 1.0;
  streakMultiplier = 1.0;
  greenTimeAccum = 0;
  sleepySecondsAccum = 0;
  hecklersWonThisRoom = 0;

  dials: DialSelection = {
    jargon: 'balanced',
    signposts: 'roadmap',
    hook: 'story_analogy',
    evidence: 'budget_roi',
  };

  upgrades: Record<UpgradeId, boolean> = {
    stage_charisma: false,
    laser_pointer: false,
    quick_wit: false,
  };

  roomResults: RoomResult[] = [];
  highScore = 0;

  activeHeckler: ActiveHeckler | null = null;
  private hecklerSchedule: number[] = [];
  private nextHecklerIdx = 0;

  bannerText = '';
  bannerTimer = 0;

  /** Ring buffers (0..100) for live auditorium waveforms */
  readonly engWave: number[] = new Array(WAVEFORM_POINTS).fill(58);
  readonly compWave: number[] = new Array(WAVEFORM_POINTS).fill(58);
  private waveSampleAccum = 0;
  private simTime = 0;

  /** Per-seat current mood for auditorium rendering */
  readonly seatMoods: SeatMood[] = new Array(TOTAL_SEATS).fill('neutral');
  private seatSeeds: number[] = Array.from({ length: TOTAL_SEATS }, (_, i) => ((i * 37) % 100) / 100);

  setHighScore(val: number): void {
    this.highScore = Math.max(this.highScore, Math.floor(val));
  }

  get currentRoom(): RoomDef {
    return ROOMS[Math.min(this.roomIndex, ROOMS.length - 1)];
  }

  startTour(): void {
    this.score = 0;
    this.presentationPoints = 0;
    this.roomResults = [];
    this.upgrades = {
      stage_charisma: false,
      laser_pointer: false,
      quick_wit: false,
    };
    this.startRoom(0);
  }

  startRoom(index: number): void {
    this.roomIndex = Math.max(0, Math.min(index, ROOMS.length - 1));
    const room = this.currentRoom;
    this.screen = 'playing';
    this.paused = false;
    this.roomElapsed = 0;
    this.timeRemaining = room.durationSec;
    this.segmentIndex = 0;

    // Start deliberately slightly off-center so player must tune the console!
    this.engagement = 54 + (this.upgrades.stage_charisma ? 8 : 0);
    this.comprehension = 56;
    this.engDelta = 0;
    this.compDelta = 0;
    this.inGreenZone = false;
    this.wasInGreenZone = false;
    this.isDrowsy = false;
    this.wasDrowsy = false;

    this.roomScore = 0;
    this.greenStreakSec = 0;
    this.peakStreak = 1.0;
    this.streakMultiplier = 1.0;
    this.greenTimeAccum = 0;
    this.sleepySecondsAccum = 0;
    this.hecklersWonThisRoom = 0;
    this.activeHeckler = null;

    // Default neutral starting dials so each room requires active tailoring
    this.dials = {
      jargon: 'balanced',
      signposts: 'minimal',
      hook: 'story_analogy',
      evidence: 'budget_roi',
    };

    // Schedule 2 hecklers around 32% and 70% through the talk
    this.hecklerSchedule = [
      room.durationSec * 0.32,
      room.durationSec * 0.68,
    ];
    this.nextHecklerIdx = 0;

    this.bannerText = room.segments[0].callout;
    this.bannerTimer = 4.2;

    this.engWave.fill(this.engagement);
    this.compWave.fill(this.comprehension);
    this.updateSeatMoods();
    this.emit('snapshot', this.getSnapshot());
  }

  setDial(key: DialKey, value: string): void {
    if (this.screen !== 'playing') return;
    const prev = this.dials[key];
    if (prev === value) return;
    (this.dials as unknown as Record<string, string>)[key] = value;
    this.emit('dialChanged', key, value);
    this.emit('snapshot', this.getSnapshot());
  }

  resolveHeckler(choiceIdx: number): void {
    if (!this.activeHeckler || this.screen !== 'playing') return;
    const choice = this.activeHeckler.def.choices[choiceIdx];
    if (!choice) return;

    const witMult = this.upgrades.quick_wit ? 1.5 : 1.0;
    if (choice.quality === 'best') {
      this.engagement = Math.min(100, this.engagement + 14 * witMult);
      this.comprehension = Math.min(100, this.comprehension + 11 * witMult);
      const bonus = Math.round(250 * this.streakMultiplier * witMult);
      this.roomScore += bonus;
      this.score += bonus;
      this.presentationPoints += Math.round(35 * witMult);
      this.hecklersWonThisRoom += 1;
      this.bannerText = `WITTY PIVOT! +${bonus} · ${choice.feedback}`;
    } else if (choice.quality === 'ok') {
      this.engagement = Math.min(100, this.engagement + 4);
      this.comprehension = Math.min(100, this.comprehension + 4);
      const bonus = 80;
      this.roomScore += bonus;
      this.score += bonus;
      this.bannerText = `STEADY RECOVERY · ${choice.feedback}`;
    } else {
      this.engagement = Math.max(8, this.engagement - 12);
      this.comprehension = Math.max(8, this.comprehension - 10);
      this.greenStreakSec = Math.max(0, this.greenStreakSec - 4);
      this.bannerText = `ROUGH LANDING · ${choice.feedback}`;
    }

    this.bannerTimer = 3.6;
    this.activeHeckler = null;
    this.emit('hecklerResolved', choice.quality, choice.feedback);
    this.updateSeatMoods();
    this.emit('snapshot', this.getSnapshot());
  }

  buyUpgrade(id: UpgradeId): boolean {
    if (this.screen !== 'upgrade') return false;
    if (this.upgrades[id]) return false;
    const def = UPGRADES.find((u) => u.id === id);
    if (!def || this.presentationPoints < def.cost) return false;

    this.presentationPoints -= def.cost;
    this.upgrades[id] = true;
    this.emit('upgradePurchased', id);
    this.emit('snapshot', this.getSnapshot());
    return true;
  }

  advanceFromUpgrade(): void {
    if (this.screen !== 'upgrade') return;
    if (this.roomIndex + 1 < ROOMS.length) {
      this.startRoom(this.roomIndex + 1);
    } else {
      this.screen = 'gameover';
      this.emit('tourComplete', this.roomResults, this.score);
      this.emit('snapshot', this.getSnapshot());
    }
  }

  step(dt: number): void {
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.simTime += safeDt;

    // Idle gentle waveform motion on title/upgrade/gameover screens
    if (this.screen !== 'playing' || this.paused) {
      this.waveSampleAccum += safeDt;
      if (this.waveSampleAccum >= 0.08) {
        this.waveSampleAccum = 0;
        const idleEng = 62 + Math.sin(this.simTime * 1.9) * 14 + Math.cos(this.simTime * 0.7) * 6;
        const idleComp = 68 + Math.cos(this.simTime * 1.5) * 10 + Math.sin(this.simTime * 2.3) * 4;
        this.pushWaveSample(idleEng, idleComp);
      }
      return;
    }

    const room = this.currentRoom;

    // Banner timer
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - safeDt);
      if (this.bannerTimer === 0) this.bannerText = '';
    }

    // Active heckler countdown (slows main talk clock slightly while player responds)
    if (this.activeHeckler) {
      this.activeHeckler.timeRemaining -= safeDt;
      if (this.activeHeckler.timeRemaining <= 0) {
        // Timed out on heckler
        this.engagement = Math.max(8, this.engagement - 11);
        this.comprehension = Math.max(8, this.comprehension - 10);
        this.greenStreakSec = 0;
        this.bannerText = 'HESITATED! The heckler stole the room momentum.';
        this.bannerTimer = 3.2;
        this.activeHeckler = null;
        this.emit('hecklerResolved', 'miss', 'Timed out');
      }
    }

    // Advance talk timer (half-speed while heckler popup is up so player isn't punished twice)
    const clockScale = this.activeHeckler ? 0.35 : 1.0;
    this.roomElapsed += safeDt * clockScale;
    this.timeRemaining = Math.max(0, room.durationSec - this.roomElapsed);

    // Check segment transition
    const newSeg = this.computeSegmentIndex(room, this.roomElapsed / room.durationSec);
    if (newSeg !== this.segmentIndex) {
      this.segmentIndex = newSeg;
      const segDef = room.segments[newSeg];
      this.bannerText = segDef.callout;
      this.bannerTimer = 4.2;
      // Small natural mood dip on segment transition to keep player actively steering
      this.engagement = Math.max(15, this.engagement - 4.5);
      this.comprehension = Math.max(15, this.comprehension - 3.5);
    }

    // Check heckler trigger
    if (
      !this.activeHeckler &&
      this.nextHecklerIdx < this.hecklerSchedule.length &&
      this.nextHecklerIdx < room.hecklers.length &&
      this.roomElapsed >= this.hecklerSchedule[this.nextHecklerIdx]
    ) {
      const def = room.hecklers[this.nextHecklerIdx];
      this.nextHecklerIdx += 1;
      const maxTime = 8.5 + (this.upgrades.quick_wit ? 3.5 : 0);
      this.activeHeckler = { def, timeRemaining: maxTime, maxTime };
      this.emit('hecklerTriggered', this.activeHeckler);
    }

    // Compute dial-driven target velocities for Engagement and Comprehension
    const seg = room.segments[this.segmentIndex];
    const rates = this.evaluateDialRates(room, seg);
    this.engDelta = rates.engRate;
    this.compDelta = rates.compRate;

    // Apply rates with subtle natural fatigue drift
    const compDecayScale = this.upgrades.laser_pointer ? 0.75 : 1.0;
    const naturalEngDrift = -1.6;
    const naturalCompDrift = -1.35 * compDecayScale;

    this.engagement = clamp(this.engagement + (rates.engRate + naturalEngDrift) * safeDt, 4, 100);
    this.comprehension = clamp(this.comprehension + (rates.compRate + naturalCompDrift) * safeDt, 4, 100);

    // Green zone & streak logic
    this.inGreenZone = this.engagement >= GREEN_ZONE_MIN && this.comprehension >= GREEN_ZONE_MIN;
    if (this.inGreenZone) {
      if (!this.wasInGreenZone) {
        this.emit('greenZoneEntered');
      }
      this.greenTimeAccum += safeDt;
      this.greenStreakSec += safeDt;
      this.streakMultiplier = Math.min(4.0, 1.0 + Math.floor(this.greenStreakSec / 3.0) * 0.5);
      this.peakStreak = Math.max(this.peakStreak, this.streakMultiplier);

      const tickPoints = 48 * this.streakMultiplier * safeDt;
      this.roomScore += tickPoints;
      this.score += tickPoints;
    } else {
      this.greenStreakSec = Math.max(0, this.greenStreakSec - safeDt * 1.5);
      this.streakMultiplier = Math.max(1.0, 1.0 + Math.floor(this.greenStreakSec / 3.0) * 0.5);
      // Small baseline score if not sleepy
      if (this.comprehension >= DROWSY_COMP_THRESHOLD) {
        const baseTick = 10 * safeDt;
        this.roomScore += baseTick;
        this.score += baseTick;
      }
    }
    this.wasInGreenZone = this.inGreenZone;

    // Drowsy / sleepy seat tracking
    this.isDrowsy = this.comprehension < DROWSY_COMP_THRESHOLD;
    if (this.isDrowsy) {
      if (!this.wasDrowsy) {
        this.emit('drowsyAlert');
      }
      this.sleepySecondsAccum += safeDt;
    }
    this.wasDrowsy = this.isDrowsy;

    this.updateSeatMoods();

    // Sample live waveforms
    this.waveSampleAccum += safeDt;
    if (this.waveSampleAccum >= 0.08) {
      this.waveSampleAccum = 0;
      const jitterE = Math.sin(this.simTime * 8.5) * 1.8;
      const jitterC = Math.cos(this.simTime * 7.1) * 1.6;
      this.pushWaveSample(clamp(this.engagement + jitterE, 4, 100), clamp(this.comprehension + jitterC, 4, 100));
    }

    // Check room end
    if (this.timeRemaining <= 0) {
      this.finishCurrentRoom();
      return;
    }

    this.emit('snapshot', this.getSnapshot());
  }

  private pushWaveSample(eng: number, comp: number): void {
    this.engWave.shift();
    this.engWave.push(eng);
    this.compWave.shift();
    this.compWave.push(comp);
  }

  private computeSegmentIndex(room: RoomDef, progress: number): number {
    let acc = 0;
    for (let i = 0; i < room.segments.length; i++) {
      acc += room.segments[i].durationRatio;
      if (progress <= acc || i === room.segments.length - 1) {
        return i;
      }
    }
    return room.segments.length - 1;
  }

  private evaluateDialRates(
    room: RoomDef,
    seg: RoomDef['segments'][number]
  ): { engRate: number; compRate: number } {
    const j = room.matrix.jargon[this.dials.jargon];
    const s = room.matrix.signposts[this.dials.signposts];
    const h = room.matrix.hook[this.dials.hook];
    const e = room.matrix.evidence[this.dials.evidence];

    const charismaMult = this.upgrades.stage_charisma ? 1.25 : 1.0;
    const laserMult = this.upgrades.laser_pointer ? 1.3 : 1.0;

    let bonusEng = 0;
    let bonusComp = 0;
    if (seg.bonusPreference) {
      if (seg.bonusPreference.hook && this.dials.hook === seg.bonusPreference.hook) {
        bonusEng += 0.35;
        bonusComp += 0.25;
      }
      if (seg.bonusPreference.signposts && this.dials.signposts === seg.bonusPreference.signposts) {
        bonusEng += 0.25;
        bonusComp += 0.35;
      }
      if (seg.bonusPreference.evidence && this.dials.evidence === seg.bonusPreference.evidence) {
        bonusEng += 0.3;
        bonusComp += 0.3;
      }
    }

    const totalWeight =
      seg.dialWeights.jargon +
      seg.dialWeights.signposts +
      seg.dialWeights.hook +
      seg.dialWeights.evidence;

    const weightedEng =
      (j.eng * seg.dialWeights.jargon +
        s.eng * seg.dialWeights.signposts * laserMult +
        h.eng * seg.dialWeights.hook * charismaMult +
        e.eng * seg.dialWeights.evidence) /
        totalWeight +
      bonusEng;

    const weightedComp =
      (j.comp * seg.dialWeights.jargon +
        s.comp * seg.dialWeights.signposts * laserMult +
        h.comp * seg.dialWeights.hook * charismaMult +
        e.comp * seg.dialWeights.evidence) /
        totalWeight +
      bonusComp;

    // Scale into clear, responsive %/sec rates (around -11 to +12 %/sec)
    return {
      engRate: weightedEng * 12.5,
      compRate: weightedComp * 12.5,
    };
  }

  private evaluateDialFeedback(): Record<DialKey, 'good' | 'warn' | 'bad'> {
    const room = this.currentRoom;
    const scoreOf = (v: { eng: number; comp: number }): 'good' | 'warn' | 'bad' => {
      const avg = (v.eng + v.comp) * 0.5;
      if (avg >= 0.55) return 'good';
      if (avg >= 0.05) return 'warn';
      return 'bad';
    };
    return {
      jargon: scoreOf(room.matrix.jargon[this.dials.jargon]),
      signposts: scoreOf(room.matrix.signposts[this.dials.signposts]),
      hook: scoreOf(room.matrix.hook[this.dials.hook]),
      evidence: scoreOf(room.matrix.evidence[this.dials.evidence]),
    };
  }

  private updateSeatMoods(): void {
    const sleepyRatio =
      this.comprehension < DROWSY_COMP_THRESHOLD
        ? clamp((DROWSY_COMP_THRESHOLD - this.comprehension) / 34, 0.12, 0.92)
        : 0;
    const confusedRatio =
      this.comprehension < 62 ? clamp((62 - this.comprehension) / 38, 0, 0.55) : 0;
    const engagedRatio =
      this.engagement >= 62 && this.comprehension >= 56
        ? clamp(((this.engagement + this.comprehension) * 0.5 - 55) / 35, 0.15, 1.0)
        : 0;

    for (let i = 0; i < TOTAL_SEATS; i++) {
      const r = this.seatSeeds[i];
      if (r < sleepyRatio) {
        this.seatMoods[i] = 'sleepy';
      } else if (r < sleepyRatio + confusedRatio) {
        this.seatMoods[i] = 'confused';
      } else if (r < engagedRatio) {
        this.seatMoods[i] = 'engaged';
      } else {
        this.seatMoods[i] = 'neutral';
      }
    }
  }

  private countSleepySeats(): number {
    let count = 0;
    for (let i = 0; i < this.seatMoods.length; i++) {
      if (this.seatMoods[i] === 'sleepy') count++;
    }
    return count;
  }

  private finishCurrentRoom(): void {
    const room = this.currentRoom;
    const greenRatio = clamp(this.greenTimeAccum / room.durationSec, 0, 1);

    // Sleepy rows drastically lower final presentation score
    const sleepyPenalty = Math.round(this.sleepySecondsAccum * 42);
    const netRoomScore = Math.max(100, Math.round(this.roomScore) - sleepyPenalty);
    const scoreDiff = netRoomScore - Math.round(this.roomScore);
    this.score = Math.max(0, Math.round(this.score) + scoreDiff);

    let grade: RoomResult['grade'] = 'C';
    if (greenRatio >= 0.72 && sleepyPenalty < 80) grade = 'S';
    else if (greenRatio >= 0.55 && sleepyPenalty < 180) grade = 'A';
    else if (greenRatio >= 0.36) grade = 'B';
    else if (greenRatio < 0.18 && sleepyPenalty > 240) grade = 'D';

    const ppEarned = Math.max(55, Math.round(80 + greenRatio * 95 + this.hecklersWonThisRoom * 20));
    this.presentationPoints += ppEarned;

    const result: RoomResult = {
      roomId: room.id,
      roomName: room.name,
      score: netRoomScore,
      grade,
      greenRatio,
      sleepyPenalty,
      peakStreak: this.peakStreak,
      hecklersWon: this.hecklersWonThisRoom,
      ppEarned,
    };

    this.roomResults.push(result);
    this.activeHeckler = null;

    if (this.roomIndex + 1 < ROOMS.length) {
      this.screen = 'upgrade';
      this.emit('roundComplete', result);
    } else {
      this.screen = 'gameover';
      if (this.score > this.highScore) {
        this.highScore = Math.round(this.score);
      }
      this.emit('roundComplete', result);
      this.emit('tourComplete', this.roomResults, Math.round(this.score));
    }

    this.emit('snapshot', this.getSnapshot());
  }

  getSnapshot(): GameSnapshot {
    const room = this.currentRoom;
    const seg = room.segments[this.segmentIndex] || room.segments[0];
    return {
      screen: this.screen,
      roomIndex: this.roomIndex,
      roomName: room.name,
      segmentIndex: this.segmentIndex,
      segmentName: seg.name,
      timeRemaining: this.timeRemaining,
      engagement: this.engagement,
      comprehension: this.comprehension,
      engDelta: this.engDelta,
      compDelta: this.compDelta,
      inGreenZone: this.inGreenZone,
      isDrowsy: this.isDrowsy,
      sleepySeats: this.countSleepySeats(),
      totalSeats: TOTAL_SEATS,
      score: Math.round(this.score),
      roomScore: Math.round(this.roomScore),
      presentationPoints: Math.round(this.presentationPoints),
      streakMultiplier: this.streakMultiplier,
      greenStreakSec: this.greenStreakSec,
      dials: { ...this.dials },
      dialFeedback: this.evaluateDialFeedback(),
      activeHeckler: this.activeHeckler ? { ...this.activeHeckler } : null,
      upgrades: { ...this.upgrades },
      roomResults: [...this.roomResults],
      highScore: this.highScore,
      bannerText: this.bannerText,
      bannerTimer: this.bannerTimer,
    };
  }
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
