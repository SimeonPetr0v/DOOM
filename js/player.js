export class Player {
  constructor(spawnX, spawnY) {
    this.spawnX = spawnX;
    this.spawnY = spawnY;
    this.reset();
  }

  reset() {
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.angle = -Math.PI / 2;
    this.radius = 0.18;
    this.health = 100;
    this.armor = 25;
    this.ammo = 32;
    this.fireCooldown = 0;
    this.weaponKick = 0;
    this.damageFlash = 0;
    this.hasKey = false;
  }

  applyDamage(amount) {
    const armorAbsorb = Math.min(this.armor, Math.ceil(amount * 0.35));
    this.armor -= armorAbsorb;
    this.health = Math.max(0, this.health - (amount - armorAbsorb));
    this.damageFlash = 1;
  }

  heal(amount) {
    this.health = Math.min(100, this.health + amount);
  }

  addArmor(amount) {
    this.armor = Math.min(100, this.armor + amount);
  }

  addAmmo(amount) {
    this.ammo += amount;
  }
}
