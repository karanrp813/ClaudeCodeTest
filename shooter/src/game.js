import { LOGICAL_W, LOGICAL_H } from './utils.js';
import { InputHandler } from './input.js';
import { Player } from './player.js';
import { WeaponSystem } from './weapon.js';
import { BulletManager } from './bullet.js';
import { EnemyManager } from './enemy.js';
import { ParticleSystem } from './particle.js';
import { LevelManager } from './level.js';
import { ScreenEffects } from './renderer.js';
import { HUD } from './hud.js';
import { UI } from './ui.js';

const STATE = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  WAVE_COMPLETE: 'WAVE_COMPLETE',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
  GAME_WON: 'GAME_WON'
});

const HS_KEY = 'retroblaster_highscore';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    // Resize handling
    this._scale = 1;
    this._handleResize();
    window.addEventListener('resize', () => this._handleResize());

    // Systems
    this.input = new InputHandler(canvas);
    this.player = new Player();
    this.weaponSystem = new WeaponSystem();
    this.bulletManager = new BulletManager();
    this.enemyManager = new EnemyManager();
    this.particles = new ParticleSystem();
    this.levelManager = new LevelManager(this.enemyManager);
    this.screenEffects = new ScreenEffects(this.ctx);
    this.hud = new HUD(this.ctx);
    this.ui = new UI(this.ctx);

    // Wire up explosion → screen shake
    this.particles.onExplosion = () => this.screenEffects.addShake(12);

    // Game state
    this.state = STATE.MENU;
    this.score = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.COMBO_TIMEOUT = 3.0;
    this.bestCombo = 0;
    this.totalKills = 0;
    this.shotsHit = 0;

    this.highScore = parseInt(localStorage.getItem(HS_KEY) || '0', 10);
    this._isNewHighScore = false;

    this._escWasDown = false;
    this._spaceWasDown = false;
  }

  _handleResize() {
    const scaleX = window.innerWidth / LOGICAL_W;
    const scaleY = window.innerHeight / LOGICAL_H;
    this._scale = Math.min(scaleX, scaleY);
    this.canvas.width = LOGICAL_W;
    this.canvas.height = LOGICAL_H;
    this.canvas.style.width = `${LOGICAL_W * this._scale}px`;
    this.canvas.style.height = `${LOGICAL_H * this._scale}px`;
    if (this.input) this.input.setScale(this._scale);
  }

  start() {
    this._lastTime = performance.now();
    requestAnimationFrame(ts => this._loop(ts));
  }

  _loop(timestamp) {
    const dt = Math.min((timestamp - this._lastTime) / 1000, 0.05);
    this._lastTime = timestamp;
    this._update(dt);
    this._draw();
    requestAnimationFrame(ts => this._loop(ts));
  }

  _update(dt) {
    this.ui.update(dt);

    const spaceNow = this.input.isDown('Space');
    const spaceJustPressed = spaceNow && !this._spaceWasDown;
    this._spaceWasDown = spaceNow;

    const escNow = this.input.isDown('Escape');
    const escJustPressed = escNow && !this._escWasDown;
    this._escWasDown = escNow;

    switch (this.state) {
      case STATE.MENU:
        if (spaceJustPressed) this._startGame();
        break;

      case STATE.PLAYING:
        if (escJustPressed) { this.state = STATE.PAUSED; break; }
        this._updatePlaying(dt);
        break;

      case STATE.PAUSED:
        if (escJustPressed) this.state = STATE.PLAYING;
        break;

      case STATE.WAVE_COMPLETE:
        // advanceWave already called; wave banner timer in levelManager handles the pause
        this.state = STATE.PLAYING;
        break;

      case STATE.LEVEL_COMPLETE:
        if (spaceJustPressed) {
          const hasMore = this.levelManager.advanceLevel();
          if (!hasMore) {
            this._endGame(true);
          } else {
            this.state = STATE.PLAYING;
          }
        }
        break;

      case STATE.GAME_OVER:
      case STATE.GAME_WON:
        if (spaceJustPressed) this.state = STATE.MENU;
        break;
    }

    this.input.endFrame();
  }

  _updatePlaying(dt) {
    this.screenEffects.update(dt);
    this.player.update(dt, this.input);

    this.weaponSystem.update(dt, this.input, this.score, this.bulletManager, this.particles, this.player);

    this.bulletManager.update(
      dt, this.player, this.enemyManager, this.particles,
      (e) => this._onKill(e),      // onKill
      () => { this.shotsHit++; }   // onHit
    );

    // Enemies update (Shooter enemies fire via bulletManager; kills tracked via onKill callback above)
    this.enemyManager.update(dt, this.player, this.bulletManager, this.particles);

    // Screen shake + sparks on player damage (checked after all damage sources)
    if (this.player.hitThisFrame) {
      this.screenEffects.addShake(6);
      this.particles.spawnHitSparks(this.player.x, this.player.y, '#ff4444');
    }

    this.levelManager.update(dt);
    this.particles.update(dt);

    // Combo timer
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
      }
    }

    // Check player death
    if (this.player.isDead) {
      this._endGame(false);
      return;
    }

    // Wave complete check
    if (this.levelManager.waveComplete && this.state === STATE.PLAYING) {
      this.levelManager.advanceWave(); // sets levelComplete if last wave
      if (this.levelManager.levelComplete) {
        this._saveHighScore();
        this.state = STATE.LEVEL_COMPLETE;
      } else {
        // Go immediately back to PLAYING; waveBannerTimer in levelManager pauses spawning
        this.state = STATE.WAVE_COMPLETE;
      }
    }

    // All levels done (triggered after last advanceLevel())
    if (this.levelManager.allLevelsComplete) {
      this._endGame(true);
    }
  }

  _onKill(enemy) {
    this.comboTimer = this.COMBO_TIMEOUT;
    this.comboCount++;
    if (this.comboCount > this.bestCombo) this.bestCombo = this.comboCount;
    const mult = Math.min(this.comboCount, 8);
    this.score += Math.floor(enemy.scoreValue * mult);
    this.totalKills++;
  }

  _startGame() {
    this.score = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.bestCombo = 0;
    this.totalKills = 0;
    this.shotsHit = 0;
    this._isNewHighScore = false;

    this.player.reset();
    this.weaponSystem.reset();
    this.bulletManager.clear();
    this.enemyManager.clear();
    this.levelManager.reset();
    this.levelManager.startLevel(0);

    this.state = STATE.PLAYING;
  }

  _endGame(won) {
    this._saveHighScore();
    this.state = won ? STATE.GAME_WON : STATE.GAME_OVER;
  }

  _saveHighScore() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this._isNewHighScore = true;
      localStorage.setItem(HS_KEY, String(this.highScore));
    }
  }

  _draw() {
    const ctx = this.ctx;

    if (this.state === STATE.MENU) {
      this.ui.drawMenu(this.highScore);
      return;
    }

    if (this.state === STATE.GAME_OVER) {
      this.ui.drawGameOver(this, this.highScore, this._isNewHighScore);
      return;
    }

    if (this.state === STATE.GAME_WON) {
      this.ui.drawGameWon(this, this.highScore, this._isNewHighScore);
      return;
    }

    // Playing / Paused / Wave/Level complete — draw game world
    this.screenEffects.beginFrame();
    this.screenEffects.drawBackground();

    // Particles (ground layer)
    this.particles.draw(ctx);

    // Enemies
    this.enemyManager.draw(ctx);

    // Player
    this.player.draw(ctx);

    // Bullets
    this.bulletManager.draw(ctx);

    // Overlays
    this.screenEffects.drawVignette();
    this.screenEffects.drawScanlines();

    this.screenEffects.endFrame();

    // HUD (no shake)
    if (this.state !== STATE.MENU) {
      this.hud.draw(this);
    }

    // Crosshair
    this.screenEffects.drawCrosshair(ctx, this.input.mouse.x, this.input.mouse.y);

    // UI overlays
    if (this.state === STATE.PLAYING || this.state === STATE.WAVE_COMPLETE) {
      this.ui.drawWaveBanner(this.levelManager);
    }

    if (this.state === STATE.PAUSED) {
      this.ui.drawPaused();
    }

    if (this.state === STATE.LEVEL_COMPLETE) {
      this.ui.drawLevelComplete(this);
    }
  }
}
