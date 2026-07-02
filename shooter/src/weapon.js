export const WEAPON_LIST = [
  {
    id: 0, name: 'PISTOL',
    damage: 25, fireRate: 0.38,
    bulletSpeed: 520, bulletCount: 1, spread: 0.04,
    ammoMax: Infinity,
    color: '#f1c40f', bulletRadius: 3, bulletLength: 10,
    unlockScore: 0,
    holdFire: false // click only
  },
  {
    id: 1, name: 'SHOTGUN',
    damage: 22, fireRate: 0.85,
    bulletSpeed: 420, bulletCount: 6, spread: 0.32,
    ammoMax: 40,
    color: '#e67e22', bulletRadius: 3, bulletLength: 7,
    unlockScore: 500,
    holdFire: false
  },
  {
    id: 2, name: 'MACHINE GUN',
    damage: 13, fireRate: 0.09,
    bulletSpeed: 620, bulletCount: 1, spread: 0.1,
    ammoMax: 200,
    color: '#3498db', bulletRadius: 2.5, bulletLength: 12,
    unlockScore: 1500,
    holdFire: true // hold to fire
  },
  {
    id: 3, name: 'ROCKETS',
    damage: 85, fireRate: 1.5,
    bulletSpeed: 280, bulletCount: 1, spread: 0,
    ammoMax: 15,
    color: '#e74c3c', bulletRadius: 5, bulletLength: 16,
    unlockScore: 3500,
    isExplosive: true, explosionRadius: 72,
    holdFire: false
  }
];

export class WeaponSystem {
  constructor() {
    this.unlockedWeapons = [true, false, false, false];
    this.currentIndex = 0;
    this.cooldown = 0;
    this.ammo = [Infinity, 40, 200, 15];
    this.justUnlocked = null;
    this._unlockBannerTimer = 0;
    this.shotsFired = 0;
  }

  get current() { return WEAPON_LIST[this.currentIndex]; }

  checkUnlocks(score) {
    for (let i = 1; i < WEAPON_LIST.length; i++) {
      if (!this.unlockedWeapons[i] && score >= WEAPON_LIST[i].unlockScore) {
        this.unlockedWeapons[i] = true;
        this.justUnlocked = i;
        this._unlockBannerTimer = 3.0;
      }
    }
  }

  switchTo(index) {
    if (index >= 0 && index < WEAPON_LIST.length && this.unlockedWeapons[index]) {
      this.currentIndex = index;
    }
  }

  canFire() {
    return this.cooldown <= 0 && (this.ammo[this.currentIndex] === Infinity || this.ammo[this.currentIndex] > 0);
  }

  fire(x, y, angle, bulletManager, particles) {
    const w = this.current;
    for (let i = 0; i < w.bulletCount; i++) {
      const a = angle + (Math.random() - 0.5) * w.spread;
      bulletManager.spawn({
        x, y,
        vx: Math.cos(a) * w.bulletSpeed,
        vy: Math.sin(a) * w.bulletSpeed,
        damage: w.damage,
        radius: w.bulletRadius,
        length: w.bulletLength,
        color: w.color,
        owner: 'player',
        isExplosive: w.isExplosive || false,
        explosionRadius: w.explosionRadius || 0
      });
    }

    // Muzzle flash offset along gun barrel
    const muzzleX = x + Math.cos(angle) * 30;
    const muzzleY = y + Math.sin(angle) * 30;
    particles.spawnMuzzleFlash(muzzleX, muzzleY, angle);

    this.cooldown = w.fireRate;
    if (this.ammo[this.currentIndex] !== Infinity) {
      this.ammo[this.currentIndex]--;
      if (this.ammo[this.currentIndex] <= 0) {
        this._autoSwitchToAvailable();
      }
    }
    this.shotsFired++;
  }

  _autoSwitchToAvailable() {
    // Switch to pistol (always available)
    this.currentIndex = 0;
  }

  update(dt, input, score, bulletManager, particles, player) {
    if (this.cooldown > 0) this.cooldown -= dt;

    // Weapon switching
    if (input.isDown('Digit1')) this.switchTo(0);
    if (input.isDown('Digit2')) this.switchTo(1);
    if (input.isDown('Digit3')) this.switchTo(2);
    if (input.isDown('Digit4')) this.switchTo(3);

    // Firing
    const w = this.current;
    const wantFire = w.holdFire ? input.mouse.leftDown : input.mouse.leftJustPressed;
    if (wantFire && this.canFire()) {
      this.fire(player.x, player.y, player.angle, bulletManager, particles);
      player.triggerShootFlash();
    }

    this.checkUnlocks(score);

    if (this._unlockBannerTimer > 0) {
      this._unlockBannerTimer -= dt;
      if (this._unlockBannerTimer <= 0) this.justUnlocked = null;
    }
  }

  reset() {
    this.unlockedWeapons = [true, false, false, false];
    this.currentIndex = 0;
    this.cooldown = 0;
    this.ammo = [Infinity, 40, 200, 15];
    this.justUnlocked = null;
    this._unlockBannerTimer = 0;
    this.shotsFired = 0;
  }
}
