import { clamp, LOGICAL_W, LOGICAL_H } from './utils.js';

export class Player {
  constructor() {
    this.x = LOGICAL_W / 2;
    this.y = LOGICAL_H / 2;
    this.radius = 12;
    this.speed = 200;
    this.angle = 0;
    this.hp = 100;
    this.maxHp = 100;
    this.invincibleTimer = 0;
    this.hitThisFrame = false;
    this.INVINCIBLE_DURATION = 1.2;
    this.walkCycle = 0;
    this.isMoving = false;
    this.shootFlash = 0; // brief flash on shoot
  }

  reset() {
    this.x = LOGICAL_W / 2;
    this.y = LOGICAL_H / 2;
    this.hp = 100;
    this.invincibleTimer = 0;
    this.walkCycle = 0;
    this.angle = 0;
    this.hitThisFrame = false;
    this.shootFlash = 0;
  }

  takeDamage(amount) {
    if (this.invincibleTimer > 0) return;
    this.hp = Math.max(0, this.hp - amount);
    this.invincibleTimer = this.INVINCIBLE_DURATION;
    this.hitThisFrame = true;
  }

  update(dt, input) {
    let dx = 0, dy = 0;
    if (input.isDown('ArrowLeft'))  dx -= 1;
    if (input.isDown('ArrowRight')) dx += 1;
    if (input.isDown('ArrowUp'))    dy -= 1;
    if (input.isDown('ArrowDown'))  dy += 1;

    if (dx !== 0 && dy !== 0) { dx *= 0.7071; dy *= 0.7071; }

    this.x = clamp(this.x + dx * this.speed * dt, this.radius, LOGICAL_W - this.radius);
    this.y = clamp(this.y + dy * this.speed * dt, this.radius, LOGICAL_H - this.radius);

    this.hitThisFrame = false;
    this.isMoving = (dx !== 0 || dy !== 0);
    if (this.isMoving) {
      this.walkCycle += dt * 7;
    } else {
      this.walkCycle *= 0.8; // settle
    }

    this.angle = Math.atan2(input.mouse.y - this.y, input.mouse.x - this.x);

    if (this.invincibleTimer > 0) this.invincibleTimer -= dt;
    if (this.shootFlash > 0) this.shootFlash -= dt;
  }

  triggerShootFlash() {
    this.shootFlash = 0.06;
  }

  draw(ctx) {
    // Skip draw every other frame during i-frames for flicker
    if (this.invincibleTimer > 0 && Math.floor(this.invincibleTimer * 12) % 2 === 0) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    const legSwing = Math.sin(this.walkCycle * Math.PI * 2) * 5;

    // Shadow
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(2, 4, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Left leg
    ctx.fillStyle = '#1a6b2a';
    ctx.save();
    ctx.translate(-5, 8);
    ctx.rotate(legSwing * 0.08);
    ctx.fillRect(-3, 0, 5, 10);
    // Boot
    ctx.fillStyle = '#333';
    ctx.fillRect(-4, 9, 7, 4);
    ctx.restore();

    // Right leg
    ctx.fillStyle = '#1a6b2a';
    ctx.save();
    ctx.translate(5, 8);
    ctx.rotate(-legSwing * 0.08);
    ctx.fillRect(-2, 0, 5, 10);
    // Boot
    ctx.fillStyle = '#333';
    ctx.fillRect(-3, 9, 7, 4);
    ctx.restore();

    // Body / torso
    ctx.fillStyle = this.shootFlash > 0 ? '#aaffcc' : '#2ecc71';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();

    // Vest detail
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(-5, -6, 10, 12);
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(-3, -6, 6, 12);

    // Head
    ctx.fillStyle = '#f0c080';
    ctx.beginPath();
    ctx.arc(0, -3, 7, 0, Math.PI * 2);
    ctx.fill();

    // Helmet
    ctx.fillStyle = '#1a6b2a';
    ctx.beginPath();
    ctx.arc(0, -5, 7, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-7, -5, 14, 3);

    // Eyes
    ctx.fillStyle = '#fff';
    ctx.fillRect(-4, -5, 3, 2);
    ctx.fillRect(1, -5, 3, 2);
    ctx.fillStyle = '#111';
    ctx.fillRect(-3, -5, 2, 2);
    ctx.fillRect(2, -5, 2, 2);

    // Arm holding gun
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(4, -3, 9, 5);

    // Gun body
    ctx.fillStyle = '#bdc3c7';
    ctx.fillRect(10, -3, 10, 5);

    // Gun barrel
    ctx.fillStyle = '#7f8c8d';
    ctx.fillRect(18, -2, 10, 3);

    // Muzzle
    ctx.fillStyle = '#555';
    ctx.fillRect(26, -2, 3, 3);

    ctx.restore();
  }

  get isDead() { return this.hp <= 0; }
}
