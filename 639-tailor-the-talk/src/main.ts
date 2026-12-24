import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { StudioAudio } from './audio/sfx';
import { AuditoriumScene } from './scenes/AuditoriumScene';
import { GameSim } from './sim/gameSim';
import type { DialKey, GameHandle } from './types';
import { ConsoleUI } from './ui/consoleUI';

const SAVE_KEY = 'tailor_the_talk_save_v1';

interface SaveData {
  highScore: number;
}

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Ignore font readiness errors in restricted environments
  }

  const audio = new StudioAudio();
  const sim = new GameSim();

  const saved = await loadState<SaveData>(SAVE_KEY, { highScore: 0 });
  if (saved && typeof saved.highScore === 'number') {
    sim.setHighScore(saved.highScore);
  }

  sim.on('tourComplete', (_results, totalScore) => {
    if (totalScore >= sim.highScore) {
      void saveState<SaveData>(SAVE_KEY, { highScore: sim.highScore });
    }
  });

  const ui = new ConsoleUI(sim, audio);

  const container = document.getElementById('game-container')!;
  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#090e1a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [AuditoriumScene],
  });

  phaserGame.scene.start('AuditoriumScene', { sim });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  const handle: GameHandle = {
    get state() {
      const snap = sim.getSnapshot();
      return {
        screen: snap.screen,
        score: snap.score,
        lives: Math.max(0, snap.totalSeats - snap.sleepySeats),
        roomIndex: snap.roomIndex,
        engagement: Math.round(snap.engagement),
        comprehension: Math.round(snap.comprehension),
        inGreenZone: snap.inGreenZone,
        sleepySeats: snap.sleepySeats,
        player: { x: 0, y: 0 },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      ui.render(sim.getSnapshot());
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startTour() {
      sim.startTour();
    },
    setDial(key: DialKey, value: string) {
      sim.setDial(key, value);
    },
  };

  window.game = handle;
}

void boot();
