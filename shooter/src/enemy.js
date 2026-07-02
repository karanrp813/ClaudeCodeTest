import { distance, angleBetween, randRange, randomEdgePosition, LOGICAL_W, LOGICAL_H } from './utils.js';

// ─── Base Enemy ────────────────────────────────────────────────────────────────
class Enemy {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.hp = 30; this.maxHp = 30;
    this.speed = 65;
    this.radius = 13;
    this.damage = 10;
    this.scoreValue = 100;
    this.color = '#e74c3c';
    this.angle = 0;
    this.dead = false;
    this.walkCycle = Math.random() * Math.PI * 2;
    this._hitFlash = 0;
  }

  update(dt, player, bulletManager, particles) {
    this._moveTowardPlayer(dt, player);
    this._checkPlayerCollision(player);
    if (this._hitFlash > 0) this._hitFlash -= dt;
    this.walkCycle += dt * 5;
  }

  _moveTowardPlayer(dt, player) {
    const a = angleBetween(this, player);
    this.angle = a;
    this.x += Math.cos(a) * this.speed * dt;
    this.y += Math.sin(a) * this.speed * dt;
  }

  _checkPlayerCollision(player) {
    if (player.isDead) return;
    if (distance(this, player) < this.radius + player.radius) {
      player.takeDamage(this.damage);
    }
  }

  // Returns true if this kill happened
  takeDamage(amount, particles) {
    this.hp -= amount;
    this._hitFlash = 0.08;
    if (particles) particles.spawnHitSparks(this.x, this.y, this.color);
    if (this.hp <= 0 && !this.dead) {
      this.dead = true;
      if (particles) particles.spawnDeathBurst(this.x, this.y, this.color);
      return true;
    }
    return false;
  }

  draw(ctx) {
    this._drawBody(ctx);
    this._drawHpBar(ctx);
  }

  _drawBody(ctx) {
    const flash = this._hitFlash > 0;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Shadow
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(1, 3, this.radius + 1, this.radius - 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Body
    ctx.fillStyle = flash ? '#ffffff' : this.color;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#ff0000';
    ctx.beginPath();
    ctx.arc(this.radius * 0.35, -this.radius * 0.25, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(this.radius * 0.35, -this.radius * 0.25, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _drawHpBar(ctx) {
    if (this.hp >= this.maxHp) return;
    const bw = this.radius * 2 + 6;
    const bh = 4;
    const bx = this.x - bw / 2;
    const by = this.y - this.radius - 10;
    ctx.fillStyle = '#300';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(bx, by, bw * Math.max(0, this.hp / this.maxHp), bh);
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(bx, by, bw, bh);
  }
}

// ─── BasicWalker ───────────────────────────────────────────────────────────────
export class BasicWalker extends Enemy {
  constructor(x, y) {
    super(x, y);
    this.hp = 30; this.maxHp = 30;
    this.speed = 65;
    this.radius = 13;
    this.damage = 10;
    this.scoreValue = 100;
    this.color = '#e74c3c';
  }

  _drawBody(ctx) {
    const flash = this._hitFlash > 0;
    const legSwing = Math.sin(this.walkCycle) * 4;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    ctx.globalAlpha = 0.2;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(1, 5, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Legs
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(-7, 8, 5, 10 + legSwing);
    ctx.fillRect(2, 8, 5, 10 - legSwing);

    // Body
    ctx.fillStyle = flash ? '#fff' : '#e74c3c';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();

    // Shirt
    ctx.fillStyle = flash ? '#ffaaaa' : '#c0392b';
    ctx.fillRect(-7, -4, 14, 10);

    // Head
    ctx.fillStyle = flash ? '#fff' : '#f39c12';
    ctx.beginPath();
    ctx.arc(0, -8, 7, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (angry)
    ctx.fillStyle = '#fff';
    ctx.fillRect(-5, -11, 4, 3);
    ctx.fillRect(1, -11, 4, 3);
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(-4, -11, 3, 3);
    ctx.fillRect(2, -11, 3, 3);
    // angry brow
    ctx.fillStyle = '#000';
    ctx.fillRect(-6, -13, 5, 2);
    ctx.fillRect(1, -13, 5, 2);

    ctx.restore();
  }
}

// ─── FastRunner ────────────────────────────────────────────────────────────────
export class FastRunner extends Enemy {
  constructor(x, y) {
    super(x, y);
    this.hp = 18; this.maxHp = 18;
    this.speed = 145;
    this.radius = 10;
    this.damage = 8;
    this.scoreValue = 150;
    this.color = '#f1c40f';
    this._trail = [];
  }

  update(dt, player, bulletManager, particles) {
    // Store trail positions
    this._trail.push({ x: this.x, y: this.y });
    if (this._trail.length > 5) this._trail.shift();
    super.update(dt, player, bulletManager, particles);
  }

  _drawBody(ctx) {
    const flash = this._hitFlash > 0;

    // Motion trail
    for (let i = 0; i < this._trail.length; i++) {
      const t = this._trail[i];
      ctx.globalAlpha = (i / this._trail.length) * 0.18;
      ctx.fillStyle = '#f1c40f';
      ctx.beginPath();
      ctx.arc(t.x, t.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Body — sleek diamond shape
    ctx.fillStyle = flash ? '#fff' : '#f1c40f';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(0, -9);
    ctx.lineTo(-10, 0);
    ctx.lineTo(0, 9);
    ctx.closePath();
    ctx.fill();

    // Inner detail
    ctx.fillStyle = flash ? '#ffe' : '#e67e22';
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(0, -5);
    ctx.lineTo(-6, 0);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();

    // Eye
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(5, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff0';
    ctx.beginPath();
    ctx.arc(5, 0, 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

// ─── Tank ──────────────────────────────────────────────────────────────────────
export class Tank extends Enemy {
  constructor(x, y) {
    super(x, y);
    this.hp = 120; this.maxHp = 120;
    this.speed = 35;
    this.radius = 20;
    this.damage = 25;
    this.scoreValue = 300;
    this.color = '#7f8c8d';
  }

  _drawBody(ctx) {
    const flash = this._hitFlash > 0;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(2, 6, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Tank body
    ctx.fillStyle = flash ? '#fff' : '#7f8c8d';
    ctx.fillRect(-18, -14, 36, 28);

    // Armor plates
    ctx.fillStyle = flash ? '#eee' : '#95a5a6';
    ctx.fillRect(-16, -12, 32, 10);
    ctx.fillRect(-16, 2, 32, 10);

    // Treads
    ctx.fillStyle = flash ? '#bbb' : '#555';
    ctx.fillRect(-20, -16, 6, 32);
    ctx.fillRect(14, -16, 6, 32);

    // Tread detail
    ctx.fillStyle = '#333';
    for (let i = -3; i <= 3; i++) {
      ctx.fillRect(-20, i * 5 - 1, 6, 2);
      ctx.fillRect(14, i * 5 - 1, 6, 2);
    }

    // Turret
    ctx.fillStyle = flash ? '#fff' : '#636e72';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    // Gun barrel
    ctx.fillStyle = flash ? '#ddd' : '#2d3436';
    ctx.fillRect(6, -3, 16, 6);

    // Eye slit
    ctx.fillStyle = '#ff3300';
    ctx.fillRect(-4, -2, 8, 4);

    ctx.restore();
  }
}

// ─── Shooter ───────────────────────────────────────────────────────────────────
export class Shooter extends Enemy {
  constructor(x, y) {
    super(x, y);
    this.hp = 30; this.maxHp = 30;
    this.speed = 50;
    this.radius = 12;
    this.damage = 8;
    this.scoreValue = 200;
    this.color = '#9b59b6';
    this.fireTimer = Math.random() * 2;
    this.FIRE_RATE = 2.5;
    this.PREFERRED_MIN = 180;
    this.PREFERRED_MAX = 300;
  }

  update(dt, player, bulletManager, particles) {
    const dist = distance(this, player);
    const a = angleBetween(this, player);
    this.angle = a;

    // Maintain preferred range
    if (dist < this.PREFERRED_MIN) {
      // Too close — back away
      this.x -= Math.cos(a) * this.speed * dt;
      this.y -= Math.sin(a) * this.speed * dt;
    } else if (dist > this.PREFERRED_MAX) {
      // Too far — approach
      this.x += Math.cos(a) * this.speed * dt;
      this.y += Math.sin(a) * this.speed * dt;
    } else {
      // Strafe
      const strafe = Math.cos(this.walkCycle * 0.5) * this.speed * 0.6;
      this.x += Math.cos(a + Math.PI / 2) * strafe * dt;
      this.y += Math.sin(a + Math.PI / 2) * strafe * dt;
    }

    // Shoot at player
    this.fireTimer -= dt;
    if (this.fireTimer <= 0) {
      this.fireTimer = this.FIRE_RATE + (Math.random() - 0.5) * 0.5;
      if (bulletManager) {
        // Slight aim error
        const aimError = (Math.random() - 0.5) * 0.15;
        bulletManager.spawnEnemyBullet(this.x, this.y, a + aimError);
      }
    }

    this._checkPlayerCollision(player);
    if (this._hitFlash > 0) this._hitFlash -= dt;
    this.walkCycle += dt * 5;
  }

  _drawBody(ctx) {
    const flash = this._hitFlash > 0;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    ctx.globalAlpha = 0.2;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(1, 3, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Robe / cloak
    ctx.fillStyle = flash ? '#fff' : '#6c3483';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-8, -14);
    ctx.lineTo(-12, 0);
    ctx.lineTo(-8, 14);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.fillStyle = flash ? '#eee' : '#9b59b6';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();

    // Hood
    ctx.fillStyle = flash ? '#ddd' : '#6c3483';
    ctx.beginPath();
    ctx.arc(0, -4, 8, Math.PI, 0);
    ctx.fill();

    // Glowing eye
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#ff00ff';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(5, -2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff00ff';
    ctx.beginPath();
    ctx.arc(5, -2, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Staff / gun
    ctx.fillStyle = flash ? '#fff' : '#8e44ad';
    ctx.fillRect(6, -2, 14, 3);
    // Orb at tip
    ctx.fillStyle = flash ? '#fff' : '#ff00ff';
    ctx.shadowColor = '#ff00ff';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(20, -0.5, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();
  }
}

// ─── EnemyManager ──────────────────────────────────────────────────────────────
export class EnemyManager {
  constructor() {
    this.enemies = [];
  }

  spawn(EnemyClass, x, y) {
    this.enemies.push(new EnemyClass(x, y));
  }

  update(dt, player, bulletManager, particles) {
    const killed = [];
    for (const e of this.enemies) {
      if (!e.dead) e.update(dt, player, bulletManager, particles);
    }
    // Collect killed after update
    for (const e of this.enemies) {
      if (e.dead) killed.push(e);
    }
    this.enemies = this.enemies.filter(e => !e.dead);
    return killed;
  }

  draw(ctx) {
    for (const e of this.enemies) e.draw(ctx);
  }

  clear() {
    this.enemies = [];
  }

  get count() { return this.enemies.length; }
}

export const ENEMY_TYPES = {
  BasicWalker,
  FastRunner,
  Tank,
  Shooter
};
