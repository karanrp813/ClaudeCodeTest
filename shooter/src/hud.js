import { LOGICAL_W, LOGICAL_H } from './utils.js';
import { WEAPON_LIST } from './weapon.js';

export class HUD {
  constructor(ctx) {
    this.ctx = ctx;
  }

  draw(game) {
    const ctx = this.ctx;
    const { player, weaponSystem, levelManager } = game;

    this._drawScore(game);
    this._drawHealthBar(player);
    this._drawWeaponSlots(weaponSystem);
    this._drawCombo(game);
    this._drawWaveInfo(game);

    if (weaponSystem.justUnlocked !== null) {
      this._drawUnlockBanner(weaponSystem);
    }
  }

  _drawScore(game) {
    const ctx = this.ctx;
    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 12;
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillStyle = '#00ffcc';
    ctx.textAlign = 'center';
    ctx.fillText(`SCORE: ${game.score}`, LOGICAL_W / 2, 28);
    ctx.shadowBlur = 0;
  }

  _drawHealthBar(player) {
    const ctx = this.ctx;
    const x = 14, y = LOGICAL_H - 44, w = 170, h = 18;

    ctx.fillStyle = '#111';
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = '#300';
    ctx.fillRect(x, y, w, h);

    const pct = player.hp / player.maxHp;
    const color = pct > 0.5 ? '#2ecc71' : pct > 0.25 ? '#f39c12' : '#e74c3c';
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 6;
    ctx.fillRect(x, y, w * pct, h);
    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#444';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = '#fff';
    ctx.font = '11px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`HP  ${player.hp} / ${player.maxHp}`, x + w / 2, y + 13);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#aaa';
    ctx.font = '10px "Courier New", monospace';
    ctx.fillText('HEALTH', x, y - 4);
  }

  _drawWeaponSlots(ws) {
    const ctx = this.ctx;
    const slotW = 72, slotH = 52, gap = 5;
    const totalW = 4 * slotW + 3 * gap;
    const startX = LOGICAL_W - totalW - 10;
    const startY = LOGICAL_H - 62;

    ctx.font = '10px "Courier New", monospace';
    ctx.fillStyle = '#aaa';
    ctx.textAlign = 'left';
    ctx.fillText('WEAPONS', startX, startY - 4);

    WEAPON_LIST.forEach((w, i) => {
      const sx = startX + i * (slotW + gap);
      const active = ws.currentIndex === i;
      const unlocked = ws.unlockedWeapons[i];

      // Slot background
      ctx.fillStyle = active ? '#0a1a2a' : '#0a0a12';
      ctx.fillRect(sx, startY, slotW, slotH);

      // Border
      ctx.strokeStyle = active ? '#00ffcc' : (unlocked ? '#445' : '#222');
      ctx.lineWidth = active ? 2 : 1;
      if (active) {
        ctx.shadowColor = '#00ffcc';
        ctx.shadowBlur = 8;
      }
      ctx.strokeRect(sx, startY, slotW, slotH);
      ctx.shadowBlur = 0;

      // Weapon name
      ctx.fillStyle = unlocked ? (active ? '#00ffcc' : w.color) : '#333';
      ctx.font = `${active ? 'bold ' : ''}9px "Courier New", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(w.name, sx + slotW / 2, startY + 15);

      // Key hint
      ctx.fillStyle = unlocked ? '#666' : '#222';
      ctx.font = '9px "Courier New", monospace';
      ctx.fillText(`[${i + 1}]`, sx + slotW / 2, startY + 27);

      // Ammo
      if (unlocked) {
        const ammo = ws.ammo[i];
        ctx.fillStyle = active ? '#fff' : '#888';
        ctx.font = '10px "Courier New", monospace';
        if (ammo === Infinity) {
          ctx.fillText('∞', sx + slotW / 2, startY + 42);
        } else {
          ctx.fillText(`${ammo}/${w.ammoMax}`, sx + slotW / 2, startY + 42);
        }
      } else {
        // Lock icon
        ctx.fillStyle = '#333';
        ctx.fillText(`${w.unlockScore}`, sx + slotW / 2, startY + 42);
      }
    });

    ctx.textAlign = 'left';
  }

  _drawCombo(game) {
    if (game.comboCount < 2) return;
    const ctx = this.ctx;
    const mult = Math.min(game.comboCount, 8);
    const hue = Math.max(0, 55 - mult * 7);
    ctx.font = `bold ${14 + mult}px "Courier New", monospace`;
    ctx.fillStyle = `hsl(${hue}, 100%, 60%)`;
    ctx.shadowColor = `hsl(${hue}, 100%, 60%)`;
    ctx.shadowBlur = 10;
    ctx.textAlign = 'center';
    ctx.fillText(`x${mult} COMBO!`, LOGICAL_W / 2, 56);
    ctx.shadowBlur = 0;

    // Combo timer bar
    const barW = 120;
    const pct = game.comboTimer / game.COMBO_TIMEOUT;
    ctx.fillStyle = '#222';
    ctx.fillRect(LOGICAL_W / 2 - barW / 2, 60, barW, 4);
    ctx.fillStyle = `hsl(${hue}, 100%, 55%)`;
    ctx.fillRect(LOGICAL_W / 2 - barW / 2, 60, barW * pct, 4);
  }

  _drawWaveInfo(game) {
    const ctx = this.ctx;
    const { levelManager } = game;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#aaa';
    ctx.font = '13px "Courier New", monospace';
    ctx.fillText(levelManager.currentLevel.name, 10, 18);
    ctx.fillStyle = '#666';
    ctx.font = '11px "Courier New", monospace';
    ctx.fillText(`WAVE  ${levelManager.waveIndex + 1} / ${levelManager.totalWaves}`, 10, 34);

    // Enemy count
    const ec = game.enemyManager.count + levelManager.spawnQueue.length;
    ctx.fillStyle = ec > 0 ? '#e74c3c' : '#2ecc71';
    ctx.fillText(`ENEMIES: ${ec}`, 10, 50);
  }

  _drawUnlockBanner(ws) {
    const ctx = this.ctx;
    const w = WEAPON_LIST[ws.justUnlocked];
    const bw = 380, bh = 66;
    const bx = LOGICAL_W / 2 - bw / 2;
    const by = LOGICAL_H / 2 - bh / 2 - 60;

    ctx.fillStyle = 'rgba(0,0,0,0.82)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 14;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NEW WEAPON UNLOCKED!', LOGICAL_W / 2, by + 22);

    ctx.fillStyle = w.color;
    ctx.shadowColor = w.color;
    ctx.shadowBlur = 10;
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText(w.name, LOGICAL_W / 2, by + 50);
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
  }
}
