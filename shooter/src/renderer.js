import { LOGICAL_W, LOGICAL_H } from './utils.js';

export class ScreenEffects {
  constructor(ctx) {
    this.ctx = ctx;
    this.shakeIntensity = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  addShake(intensity) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  update(dt) {
    if (this.shakeIntensity > 0) {
      this.shakeX = (Math.random() - 0.5) * this.shakeIntensity * 2;
      this.shakeY = (Math.random() - 0.5) * this.shakeIntensity * 2;
      this.shakeIntensity *= 0.82;
      if (this.shakeIntensity < 0.4) { this.shakeIntensity = 0; this.shakeX = 0; this.shakeY = 0; }
    }
  }

  beginFrame() {
    this.ctx.save();
    this.ctx.translate(this.shakeX, this.shakeY);
  }

  endFrame() {
    this.ctx.restore();
  }

  drawBackground() {
    const ctx = this.ctx;
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle grid
    ctx.strokeStyle = '#111122';
    ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = 0; x <= LOGICAL_W; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, LOGICAL_H);
      ctx.stroke();
    }
    for (let y = 0; y <= LOGICAL_H; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_W, y);
      ctx.stroke();
    }
  }

  drawVignette() {
    const ctx = this.ctx;
    const grad = ctx.createRadialGradient(LOGICAL_W / 2, LOGICAL_H / 2, 160, LOGICAL_W / 2, LOGICAL_H / 2, 520);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.65)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  }

  drawScanlines() {
    const ctx = this.ctx;
    ctx.globalAlpha = 0.04;
    ctx.fillStyle = '#000';
    for (let y = 0; y < LOGICAL_H; y += 4) {
      ctx.fillRect(0, y, LOGICAL_W, 2);
    }
    ctx.globalAlpha = 1;
  }

  drawCrosshair(ctx, mx, my) {
    const size = 10;
    const gap = 4;
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.85;

    ctx.beginPath();
    ctx.moveTo(mx - size - gap, my);
    ctx.lineTo(mx - gap, my);
    ctx.moveTo(mx + gap, my);
    ctx.lineTo(mx + size + gap, my);
    ctx.moveTo(mx, my - size - gap);
    ctx.lineTo(mx, my - gap);
    ctx.moveTo(mx, my + gap);
    ctx.lineTo(mx, my + size + gap);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(mx, my, 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = 1;
  }
}
