import { randRange } from './utils.js';

class Particle {
  constructor({ x, y, vx, vy, color, radius, life, gravity = 0 }) {
    this.x = x; this.y = y;
    this.vx = vx; this.vy = vy;
    this.color = color;
    this.radius = radius;
    this.life = life;
    this.maxLife = life;
    this.gravity = gravity;
    this.dead = false;
  }

  update(dt) {
    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
    if (this.life <= 0) this.dead = true;
  }

  draw(ctx) {
    const alpha = Math.max(0, this.life / this.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, Math.max(0.5, this.radius * alpha), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.onExplosion = null;
  }

  spawnMuzzleFlash(x, y, angle) {
    for (let i = 0; i < 10; i++) {
      const spread = (Math.random() - 0.5) * 0.7;
      const speed = randRange(80, 220);
      const a = angle + spread;
      this.particles.push(new Particle({
        x, y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        color: Math.random() > 0.5 ? '#fff7aa' : '#ffcc00',
        radius: randRange(1, 3),
        life: randRange(0.04, 0.12)
      }));
    }
  }

  spawnHitSparks(x, y, color) {
    for (let i = 0; i < 7; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = randRange(40, 150);
      this.particles.push(new Particle({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        radius: randRange(1.5, 3.5),
        life: randRange(0.15, 0.35)
      }));
    }
  }

  spawnDeathBurst(x, y, color) {
    for (let i = 0; i < 22; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = randRange(40, 200);
      this.particles.push(new Particle({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        radius: randRange(2, 6),
        life: randRange(0.3, 0.7),
        gravity: 30
      }));
    }
    // Extra white flash
    for (let i = 0; i < 6; i++) {
      const angle = Math.random() * Math.PI * 2;
      this.particles.push(new Particle({
        x, y,
        vx: Math.cos(angle) * randRange(60, 120),
        vy: Math.sin(angle) * randRange(60, 120),
        color: '#ffffff',
        radius: randRange(1, 3),
        life: randRange(0.1, 0.2)
      }));
    }
  }

  spawnExplosion(x, y) {
    const colors = ['#ff4500', '#ff8c00', '#ffd700', '#fff', '#ff6600'];
    for (let i = 0; i < 35; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = randRange(60, 280);
      this.particles.push(new Particle({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: colors[Math.floor(Math.random() * colors.length)],
        radius: randRange(3, 9),
        life: randRange(0.4, 1.0),
        gravity: 25
      }));
    }
    // Smoke ring
    for (let i = 0; i < 12; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = randRange(20, 80);
      this.particles.push(new Particle({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: '#555',
        radius: randRange(5, 12),
        life: randRange(0.5, 1.2),
        gravity: -10
      }));
    }
    if (this.onExplosion) this.onExplosion(x, y);
  }

  spawnBloodSplatter(x, y) {
    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = randRange(30, 100);
      this.particles.push(new Particle({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: '#8b0000',
        radius: randRange(2, 5),
        life: randRange(0.4, 0.8),
        gravity: 40
      }));
    }
  }

  update(dt) {
    for (const p of this.particles) p.update(dt);
    this.particles = this.particles.filter(p => !p.dead);
  }

  draw(ctx) {
    for (const p of this.particles) p.draw(ctx);
  }
}
