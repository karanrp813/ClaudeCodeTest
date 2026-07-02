import { distance, LOGICAL_W, LOGICAL_H } from './utils.js';

class Bullet {
  constructor({ x, y, vx, vy, damage, radius, length, color, owner, isExplosive = false, explosionRadius = 0 }) {
    this.x = x; this.y = y;
    this.vx = vx; this.vy = vy;
    this.damage = damage;
    this.radius = radius;
    this.length = length;
    this.color = color;
    this.owner = owner; // 'player' or 'enemy'
    this.isExplosive = isExplosive;
    this.explosionRadius = explosionRadius;
    this.dead = false;
    this.lifetime = 4;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.lifetime -= dt;
    if (this.lifetime <= 0 || this._outOfBounds()) this.dead = true;
  }

  _outOfBounds() {
    return this.x < -60 || this.x > LOGICAL_W + 60 || this.y < -60 || this.y > LOGICAL_H + 60;
  }

  draw(ctx) {
    const angle = Math.atan2(this.vy, this.vx);
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(angle);

    // Glow
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 8;

    ctx.fillStyle = this.color;
    ctx.fillRect(-this.length / 2, -this.radius / 2, this.length, this.radius);

    // Bright core
    ctx.fillStyle = '#fff';
    ctx.fillRect(-this.length / 2 + 2, -1, this.length - 4, 2);

    ctx.shadowBlur = 0;
    ctx.restore();
  }
}

export class BulletManager {
  constructor() {
    this.bullets = [];
  }

  spawn(params) {
    this.bullets.push(new Bullet(params));
  }

  spawnEnemyBullet(x, y, angle) {
    const speed = 200;
    this.bullets.push(new Bullet({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      damage: 8,
      radius: 3,
      length: 8,
      color: '#ff00ff',
      owner: 'enemy'
    }));
  }

  update(dt, player, enemyManager, particles, onKill, onHit) {
    for (const b of this.bullets) {
      b.update(dt);
      if (b.dead) continue;

      if (b.owner === 'player') {
        for (const e of enemyManager.enemies) {
          if (e.dead) continue;
          if (distance(b, e) < b.radius + e.radius) {
            if (b.isExplosive) {
              this._explode(b, enemyManager, particles, onKill);
            } else {
              const killed = e.takeDamage(b.damage, particles);
              if (killed && onKill) onKill(e);
              particles.spawnHitSparks(b.x, b.y, e.color);
            }
            if (onHit) onHit();
            b.dead = true;
            break;
          }
        }
      } else {
        // enemy bullet vs player
        if (!player.isDead && distance(b, player) < b.radius + player.radius) {
          player.takeDamage(b.damage);
          particles.spawnHitSparks(b.x, b.y, '#ff6b6b');
          b.dead = true;
        }
      }
    }

    this.bullets = this.bullets.filter(b => !b.dead);
  }

  _explode(bullet, enemyManager, particles, onKill) {
    particles.spawnExplosion(bullet.x, bullet.y);
    for (const e of enemyManager.enemies) {
      if (e.dead) continue;
      const dist = distance(bullet, e);
      if (dist < bullet.explosionRadius) {
        const falloff = 1 - dist / bullet.explosionRadius;
        const killed = e.takeDamage(bullet.damage * falloff, particles);
        if (killed && onKill) onKill(e);
      }
    }
  }

  clear() {
    this.bullets = [];
  }

  draw(ctx) {
    for (const b of this.bullets) b.draw(ctx);
  }
}
