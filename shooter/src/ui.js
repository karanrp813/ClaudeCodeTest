import { LOGICAL_W, LOGICAL_H } from './utils.js';
import { LEVELS } from './level.js';

export class UI {
  constructor(ctx) {
    this.ctx = ctx;
    this._blinkTimer = 0;
    this._blinkOn = true;
  }

  update(dt) {
    this._blinkTimer += dt;
    if (this._blinkTimer > 0.55) {
      this._blinkTimer = 0;
      this._blinkOn = !this._blinkOn;
    }
  }

  drawMenu(highScore) {
    const ctx = this.ctx;
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    this._drawStars(ctx);

    // Title glow
    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 30;
    ctx.font = 'bold 58px "Courier New", monospace';
    ctx.fillStyle = '#00ffcc';
    ctx.textAlign = 'center';
    ctx.fillText('RETRO', LOGICAL_W / 2, 160);
    ctx.fillText('BLASTER', LOGICAL_W / 2, 220);
    ctx.shadowBlur = 0;

    // Subtitle
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText('— TOP DOWN SURVIVAL —', LOGICAL_W / 2, 252);

    // Controls box
    const bx = LOGICAL_W / 2 - 200, by = 280, bw = 400, bh = 120;
    ctx.fillStyle = 'rgba(0,255,204,0.05)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#223344';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.fillStyle = '#556';
    ctx.font = '11px "Courier New", monospace';
    ctx.textAlign = 'left';
    const controls = [
      ['MOVE',   'ARROW KEYS'],
      ['AIM',    'MOUSE'],
      ['SHOOT',  'LEFT CLICK'],
      ['WEAPON', '1 / 2 / 3 / 4'],
      ['PAUSE',  'ESCAPE'],
    ];
    controls.forEach(([label, key], i) => {
      ctx.fillStyle = '#445566';
      ctx.fillText(label, bx + 30, by + 22 + i * 20);
      ctx.fillStyle = '#00ffcc';
      ctx.fillText(key, bx + 130, by + 22 + i * 20);
    });

    // Weapons preview
    ctx.textAlign = 'center';
    ctx.fillStyle = '#334';
    ctx.font = '10px "Courier New", monospace';
    ctx.fillText('UNLOCK BETTER WEAPONS AS YOU SCORE HIGHER!', LOGICAL_W / 2, by + bh + 20);

    // High score
    if (highScore > 0) {
      ctx.fillStyle = '#f1c40f';
      ctx.font = '14px "Courier New", monospace';
      ctx.fillText(`HIGH SCORE: ${highScore}`, LOGICAL_W / 2, by + bh + 42);
    }

    // Blink prompt
    if (this._blinkOn) {
      ctx.shadowColor = '#fff';
      ctx.shadowBlur = 6;
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px "Courier New", monospace';
      ctx.fillText('PRESS  SPACE  TO  START', LOGICAL_W / 2, 480);
      ctx.shadowBlur = 0;
    }

    this._drawScanlines(ctx);
  }

  drawPaused() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 20;
    ctx.font = 'bold 48px "Courier New", monospace';
    ctx.fillStyle = '#00ffcc';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', LOGICAL_W / 2, LOGICAL_H / 2 - 20);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#aaa';
    ctx.font = '16px "Courier New", monospace';
    ctx.fillText('PRESS  ESC  TO  RESUME', LOGICAL_W / 2, LOGICAL_H / 2 + 20);
  }

  drawWaveBanner(levelManager) {
    if (levelManager.waveBannerTimer <= 0) return;
    const ctx = this.ctx;
    const alpha = Math.min(1, levelManager.waveBannerTimer / 0.4) *
                  Math.min(1, (levelManager.waveBannerTimer) / 0.3);

    ctx.globalAlpha = alpha * 0.9;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(200, LOGICAL_H / 2 - 50, 400, 90);

    ctx.fillStyle = '#00ffcc';
    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 16;
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(levelManager.currentLevel.name, LOGICAL_W / 2, LOGICAL_H / 2 - 16);

    ctx.font = 'bold 30px "Courier New", monospace';
    ctx.fillText(`WAVE  ${levelManager.waveIndex + 1}`, LOGICAL_W / 2, LOGICAL_H / 2 + 20);

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  drawLevelComplete(game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    const levelName = LEVELS[game.levelManager.levelIndex]?.name || 'SECTOR ?';

    ctx.shadowColor = '#f1c40f';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 40px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LEVEL COMPLETE!', LOGICAL_W / 2, 160);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#aaa';
    ctx.font = '16px "Courier New", monospace';
    ctx.fillText(levelName, LOGICAL_W / 2, 195);

    // Stats
    const bx = LOGICAL_W / 2 - 160, by = 220, bw = 320, bh = 140;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#f1c40f44';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, bh);

    const accuracy = game.weaponSystem.shotsFired > 0
      ? Math.round((game.shotsHit / game.weaponSystem.shotsFired) * 100)
      : 0;

    const stats = [
      ['KILLS',      game.totalKills],
      ['ACCURACY',   `${accuracy}%`],
      ['SCORE',      game.score],
      ['BEST COMBO', `x${game.bestCombo}`],
    ];
    ctx.textAlign = 'left';
    stats.forEach(([label, val], i) => {
      ctx.fillStyle = '#556';
      ctx.font = '14px "Courier New", monospace';
      ctx.fillText(label, bx + 24, by + 30 + i * 28);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'right';
      ctx.fillText(val, bx + bw - 24, by + 30 + i * 28);
      ctx.textAlign = 'left';
    });

    if (this._blinkOn) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PRESS  SPACE  FOR  NEXT  LEVEL', LOGICAL_W / 2, 400);
    }
    ctx.textAlign = 'left';
  }

  drawGameOver(game, highScore, isNewHighScore) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    ctx.shadowColor = '#e74c3c';
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 52px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', LOGICAL_W / 2, 150);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#fff';
    ctx.font = '22px "Courier New", monospace';
    ctx.fillText(`SCORE: ${game.score}`, LOGICAL_W / 2, 205);

    if (isNewHighScore) {
      ctx.shadowColor = '#f1c40f';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#f1c40f';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.fillText('★  NEW HIGH SCORE!  ★', LOGICAL_W / 2, 236);
      ctx.shadowBlur = 0;
    } else if (highScore > 0) {
      ctx.fillStyle = '#666';
      ctx.font = '14px "Courier New", monospace';
      ctx.fillText(`BEST: ${highScore}`, LOGICAL_W / 2, 236);
    }

    const accuracy = game.weaponSystem.shotsFired > 0
      ? Math.round((game.shotsHit / game.weaponSystem.shotsFired) * 100)
      : 0;

    const bx = LOGICAL_W / 2 - 140, by = 258, bw = 280, bh = 116;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(bx, by, bw, bh);

    const stats = [
      ['KILLS',      game.totalKills],
      ['ACCURACY',   `${accuracy}%`],
      ['BEST COMBO', `x${game.bestCombo}`],
      ['LEVEL',      game.levelManager.levelIndex + 1],
    ];
    ctx.textAlign = 'left';
    stats.forEach(([label, val], i) => {
      ctx.fillStyle = '#556';
      ctx.font = '14px "Courier New", monospace';
      ctx.fillText(label, bx + 20, by + 26 + i * 24);
      ctx.fillStyle = '#aaa';
      ctx.textAlign = 'right';
      ctx.fillText(val, bx + bw - 20, by + 26 + i * 24);
      ctx.textAlign = 'left';
    });

    if (this._blinkOn) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PRESS  SPACE  TO  PLAY  AGAIN', LOGICAL_W / 2, 415);
    }
    ctx.textAlign = 'left';
    this._drawScanlines(ctx);
  }

  drawGameWon(game, highScore, isNewHighScore) {
    const ctx = this.ctx;
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    this._drawStars(ctx);

    ctx.shadowColor = '#f1c40f';
    ctx.shadowBlur = 36;
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 46px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('YOU WIN!', LOGICAL_W / 2, 140);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillText('ALL SECTORS CLEARED', LOGICAL_W / 2, 178);

    ctx.fillStyle = '#fff';
    ctx.font = '24px "Courier New", monospace';
    ctx.fillText(`FINAL SCORE: ${game.score}`, LOGICAL_W / 2, 220);

    if (isNewHighScore) {
      ctx.shadowColor = '#f1c40f';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#f1c40f';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.fillText('★  NEW HIGH SCORE!  ★', LOGICAL_W / 2, 252);
      ctx.shadowBlur = 0;
    }

    const accuracy = game.weaponSystem.shotsFired > 0
      ? Math.round((game.shotsHit / game.weaponSystem.shotsFired) * 100)
      : 0;

    ctx.textAlign = 'center';
    ctx.fillStyle = '#aaa';
    ctx.font = '14px "Courier New", monospace';
    ctx.fillText(`KILLS: ${game.totalKills}   ACCURACY: ${accuracy}%   BEST COMBO: x${game.bestCombo}`, LOGICAL_W / 2, 290);

    if (this._blinkOn) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px "Courier New", monospace';
      ctx.fillText('PRESS  SPACE  TO  RETURN  TO  MENU', LOGICAL_W / 2, 380);
    }
    ctx.textAlign = 'left';
    this._drawScanlines(ctx);
  }

  _drawScanlines(ctx) {
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = '#000';
    for (let y = 0; y < LOGICAL_H; y += 4) {
      ctx.fillRect(0, y, LOGICAL_W, 2);
    }
    ctx.globalAlpha = 1;
  }

  _drawStars(ctx) {
    // Simple static stars
    ctx.fillStyle = '#ffffff';
    const stars = [
      [50,30,1],[120,80,1.5],[200,40,1],[310,70,1],[450,25,1.5],[560,60,1],
      [670,35,1],[750,85,1.5],[780,150,1],[40,200,1.5],[100,300,1],[700,250,1],
      [650,400,1.5],[730,480,1],[80,500,1],[200,550,1.5],[400,520,1],[600,510,1],
      [350,150,1],[480,320,1.5],[560,200,1],[130,450,1],[300,380,1.5]
    ];
    for (const [x, y, r] of stars) {
      ctx.globalAlpha = 0.3 + Math.random() * 0.1;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
