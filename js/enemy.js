import { StateMachine } from "./fsm.js";

function isWallAtMap(x, y, map) {
  const tx = Math.floor(x);
  const ty = Math.floor(y);
  if (!map || ty < 0 || ty >= map.length || tx < 0 || tx >= map[0].length) return true;
  return map[ty][tx] === 1;
}

function getValidSpawn(x, y, map) {
  if (!isWallAtMap(x, y, map)) return { x, y };

  const offsets = [
    [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5],
    [0.5, 0.5], [-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5],
    [1, 0], [-1, 0], [0, 1], [0, -1]
  ];

  for (const [ox, oy] of offsets) {
    const nx = x + ox;
    const ny = y + oy;
    if (!isWallAtMap(nx, ny, map)) return { x: nx, y: ny };
  }

  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      if (map[row][col] !== 1) return { x: col + 0.5, y: row + 0.5 };
    }
  }

  return { x: 1.5, y: 1.5 };
}

export class Enemy {
  constructor(config, map = null) {
    const spawn = getValidSpawn(config.x, config.y, map);
    this.spawn = { x: spawn.x, y: spawn.y };
    this.radius = config.radius ?? 0.22;
    this.maxHealth = config.health ?? 45;
    this.speed = config.speed ?? 0.88;
    this.attackRange = config.attackRange ?? 1.2;
    this.attackCooldownMax = config.attackCooldown ?? 0.95;
    this.damage = config.damage ?? 8;
    this.scoreValue = config.scoreValue ?? 1;
    this.sprite = config.sprite ?? "enemy_zombie";
    this.fsm = new StateMachine("idle", {
      idle: ["chase", "attack", "dead"],
      chase: ["attack", "idle", "dead"],
      attack: ["chase", "idle", "dead"],
      dead: []
    });
    this.reset();
  }

  reset() {
    this.x = this.spawn.x;
    this.y = this.spawn.y;
    this.health = this.maxHealth;
    this.cooldown = 0;
    this.alive = true;
    this.fsm.set("idle");
    this.hitFlash = 0;
    this.walkPhase = Math.random() * Math.PI * 2;
  }

  takeDamage(amount) {
    this.health -= amount;
    this.hitFlash = 1;
    if (this.health <= 0) {
      this.alive = false;
      this.fsm.set("dead");
      return true;
    }
    return false;
  }
}
