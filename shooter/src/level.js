import { shuffle, randomEdgePosition } from './utils.js';
import { ENEMY_TYPES } from './enemy.js';

export const LEVELS = [
  {
    id: 1, name: 'SECTOR 1',
    waves: [
      { enemies: [{ type: 'BasicWalker', count: 6 }], spawnRate: 1.4 },
      { enemies: [{ type: 'BasicWalker', count: 9 }], spawnRate: 1.1 },
      { enemies: [{ type: 'BasicWalker', count: 7 }, { type: 'FastRunner', count: 3 }], spawnRate: 0.9 }
    ]
  },
  {
    id: 2, name: 'SECTOR 2',
    waves: [
      { enemies: [{ type: 'BasicWalker', count: 8 }, { type: 'FastRunner', count: 4 }], spawnRate: 1.0 },
      { enemies: [{ type: 'Tank', count: 2 }, { type: 'BasicWalker', count: 6 }], spawnRate: 1.1 },
      { enemies: [{ type: 'Shooter', count: 3 }, { type: 'FastRunner', count: 5 }], spawnRate: 0.85 }
    ]
  },
  {
    id: 3, name: 'SECTOR 3',
    waves: [
      { enemies: [{ type: 'Tank', count: 3 }, { type: 'Shooter', count: 3 }], spawnRate: 0.95 },
      { enemies: [{ type: 'FastRunner', count: 12 }, { type: 'Shooter', count: 4 }], spawnRate: 0.65 },
      { enemies: [{ type: 'Tank', count: 2 }, { type: 'BasicWalker', count: 10 }], spawnRate: 0.75 },
      { enemies: [{ type: 'Shooter', count: 6 }, { type: 'FastRunner', count: 7 }], spawnRate: 0.55 }
    ]
  },
  {
    id: 4, name: 'SECTOR 4',
    waves: [
      { enemies: [{ type: 'Tank', count: 4 }, { type: 'Shooter', count: 5 }], spawnRate: 0.8 },
      { enemies: [{ type: 'FastRunner', count: 16 }], spawnRate: 0.38 },
      { enemies: [{ type: 'Tank', count: 3 }, { type: 'Shooter', count: 6 }, { type: 'FastRunner', count: 8 }], spawnRate: 0.55 },
      { enemies: [{ type: 'BasicWalker', count: 20 }], spawnRate: 0.28 }
    ]
  },
  {
    id: 5, name: 'SECTOR 5 — FINAL',
    waves: [
      { enemies: [{ type: 'Tank', count: 6 }, { type: 'Shooter', count: 6 }], spawnRate: 0.7 },
      { enemies: [{ type: 'FastRunner', count: 22 }, { type: 'Shooter', count: 8 }], spawnRate: 0.28 },
      { enemies: [{ type: 'Tank', count: 5 }, { type: 'FastRunner', count: 14 }, { type: 'Shooter', count: 8 }], spawnRate: 0.38 },
      { enemies: [{ type: 'BasicWalker', count: 30 }], spawnRate: 0.18 },
      { enemies: [{ type: 'Tank', count: 8 }, { type: 'Shooter', count: 10 }, { type: 'FastRunner', count: 12 }], spawnRate: 0.22 }
    ]
  }
];

export class LevelManager {
  constructor(enemyManager) {
    this.enemyManager = enemyManager;
    this.levelIndex = 0;
    this.waveIndex = 0;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.currentSpawnRate = 1.0;
    this.waveComplete = false;
    this.levelComplete = false;
    this.waveBannerTimer = 0;
    this.allLevelsComplete = false;
  }

  get currentLevel() { return LEVELS[this.levelIndex]; }
  get currentWave() { return this.currentLevel.waves[this.waveIndex]; }
  get totalWaves() { return this.currentLevel.waves.length; }

  startLevel(levelIndex = 0) {
    this.levelIndex = Math.min(levelIndex, LEVELS.length - 1);
    this.waveIndex = 0;
    this.levelComplete = false;
    this.allLevelsComplete = false;
    this._startWave();
  }

  _startWave() {
    const wave = this.currentWave;
    this.spawnQueue = [];
    for (const entry of wave.enemies) {
      for (let i = 0; i < entry.count; i++) {
        this.spawnQueue.push(entry.type);
      }
    }
    this.spawnQueue = shuffle(this.spawnQueue);
    this.currentSpawnRate = wave.spawnRate;
    this.spawnTimer = 0.5; // small initial delay
    this.waveComplete = false;
    this.waveBannerTimer = 2.5;
  }

  update(dt) {
    if (this.waveBannerTimer > 0) {
      this.waveBannerTimer -= dt;
      return;
    }

    if (this.spawnQueue.length > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const typeName = this.spawnQueue.shift();
        const EnemyClass = ENEMY_TYPES[typeName];
        const pos = randomEdgePosition();
        this.enemyManager.spawn(EnemyClass, pos.x, pos.y);
        this.spawnTimer = this.currentSpawnRate;
      }
    }

    // Wave ends when all spawned and all dead
    if (this.spawnQueue.length === 0 && this.enemyManager.count === 0 && !this.waveComplete) {
      this.waveComplete = true;
    }
  }

  advanceWave() {
    this.waveIndex++;
    if (this.waveIndex >= this.currentLevel.waves.length) {
      this.levelComplete = true;
    } else {
      this.waveComplete = false;
      this._startWave();
    }
  }

  advanceLevel() {
    this.levelIndex++;
    if (this.levelIndex >= LEVELS.length) {
      this.allLevelsComplete = true;
      return false;
    }
    this.waveIndex = 0;
    this.levelComplete = false;
    this._startWave();
    return true;
  }

  reset() {
    this.levelIndex = 0;
    this.waveIndex = 0;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.waveComplete = false;
    this.levelComplete = false;
    this.waveBannerTimer = 0;
    this.allLevelsComplete = false;
    this.enemyManager.clear();
  }
}
