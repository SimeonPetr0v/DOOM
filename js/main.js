import { Player } from "./player.js";
import { Enemy } from "./enemy.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d", { alpha: false });
ctx.imageSmoothingEnabled = false;

const RENDER_SCALE = 0.42;
const MAX_RENDER_WIDTH = 640;
const MAX_RENDER_HEIGHT = 360;
const RAY_STRIP_WIDTH = 2;
const PLAYER_MOVE_SPEED = 2.05;
const KEY_TURN_SPEED = 1.6;
const MOUSE_SENSITIVITY = 0.00125;
const FIELD_OF_VIEW = Math.PI / 3;

const ui = {
  menu: document.getElementById("menu"),
  startButton: document.getElementById("startButton"),
  health: document.getElementById("health"),
  armor: document.getElementById("armor"),
  ammo: document.getElementById("ammo"),
  kills: document.getElementById("kills"),
  keys: document.getElementById("keys"),
  fps: document.getElementById("fps"),
  statusText: document.getElementById("statusText"),
  muzzleFlash: document.getElementById("muzzleFlash"),
  damageFlash: document.getElementById("damageFlash"),
};

const images = {};
const audio = {};
let audioUnlocked = false;

const TILE = {
  EMPTY: 0,
  WALL: 1,
  START: 2,
  EXIT: 3,
  AMMO: 4,
  MEDKIT: 5,
  ARMOR: 6,
  KEY: 7,
};

const LEVELS = [
  {
    name: "Level 1 - Breach Entry",
    intro: "Find the keycard and clear the base.",
    complete: "Breach Entry cleared.",
    exitText: "Reach the exit elevator.",
    exitPosition: { x: 13.5, y: 1.5 },
    map: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,2,0,0,0,0,1,0,0,0,0,0,7,3,1],
      [1,0,1,1,1,0,1,0,1,1,1,0,1,0,1],
      [1,0,1,4,0,0,1,0,0,0,1,0,1,0,1],
      [1,0,1,0,1,1,1,1,1,0,1,0,1,0,1],
      [1,0,0,0,1,5,0,0,1,0,1,0,0,0,1],
      [1,0,1,0,1,1,1,0,1,0,1,1,1,0,1],
      [1,0,1,0,0,0,1,0,1,0,0,0,1,0,1],
      [1,0,1,1,1,0,1,0,1,1,1,0,1,0,1],
      [1,0,0,0,1,0,0,0,0,0,1,0,0,4,1],
      [1,0,1,0,1,1,1,1,1,0,1,1,1,0,1],
      [1,0,1,0,0,0,6,0,1,0,0,0,1,0,1],
      [1,0,1,1,1,0,1,0,1,1,1,0,1,0,1],
      [1,0,0,0,0,0,1,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    enemies: [
      { x: 4.5, y: 1.5, health: 40, speed: 0.95, damage: 8 },
      { x: 3.5, y: 5.5, health: 50, speed: 0.95, damage: 10 },
      { x: 11.5, y: 3.5, health: 55, speed: 1.0, damage: 9 },
      { x: 9.5, y: 7.5, health: 60, speed: 0.85, damage: 11 },
      { x: 12.5, y: 11.5, health: 70, speed: 0.8, damage: 12 },
      { x: 5.5, y: 13.5, health: 45, speed: 1.0, damage: 8 },
    ],
  },
  {
    name: "Level 2 - Reactor Hall",
    intro: "Power through the reactor maze and collect the keycard.",
    complete: "Reactor Hall secured.",
    exitText: "Reactor unlocked. Enter the tunnel exit.",
    exitPosition: { x: 13.5, y: 13.5 },
    map: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,2,0,0,1,0,0,0,0,0,1,0,0,0,1],
      [1,0,1,0,1,0,1,1,1,0,1,0,1,0,1],
      [1,0,1,0,0,0,1,4,1,0,0,0,1,0,1],
      [1,0,1,1,1,0,1,0,1,1,1,0,1,0,1],
      [1,0,0,0,1,0,0,0,0,0,1,0,1,0,1],
      [1,1,1,0,1,1,1,6,1,0,1,0,1,0,1],
      [1,0,0,0,0,0,1,0,1,0,1,0,0,0,1],
      [1,0,1,1,1,0,1,0,1,0,1,1,1,0,1],
      [1,0,1,5,0,0,1,0,0,0,0,0,1,0,1],
      [1,0,1,1,1,0,1,1,1,1,1,0,1,0,1],
      [1,0,0,0,1,0,0,0,0,0,1,0,1,7,1],
      [1,0,1,0,1,1,1,1,1,0,1,0,1,0,1],
      [1,0,1,0,0,0,0,4,0,0,0,0,0,3,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    enemies: [
      { x: 3.5, y: 1.5, health: 44, speed: 0.95, damage: 8 },
      { x: 5.5, y: 5.5, health: 52, speed: 1.0, damage: 9 },
      { x: 11.5, y: 3.5, health: 58, speed: 0.95, damage: 10 },
      { x: 2.5, y: 9.5, health: 48, speed: 1.0, damage: 9 },
      { x: 8.5, y: 11.5, health: 62, speed: 0.9, damage: 11 },
      { x: 12.5, y: 13.5, health: 72, speed: 0.82, damage: 12 },
      { x: 7.5, y: 7.5, health: 66, speed: 0.88, damage: 11 },
    ],
  },
  {
    name: "Level 3 - Command Core",
    intro: "Final sweep. Clear the command core and escape alive.",
    complete: "Command Core destroyed.",
    exitText: "All hostiles neutralized. Reach extraction.",
    exitPosition: { x: 13.5, y: 1.5 },
    map: [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,2,0,0,0,1,0,0,0,1,0,0,0,3,1],
      [1,0,1,1,0,1,0,1,0,1,0,1,1,0,1],
      [1,0,0,1,0,0,0,1,0,0,0,1,4,0,1],
      [1,1,0,1,1,1,0,1,1,1,0,1,0,0,1],
      [1,0,0,0,0,1,0,0,0,1,0,0,0,1,1],
      [1,0,1,1,0,1,1,1,0,1,1,1,0,0,1],
      [1,0,0,1,0,0,0,1,0,0,0,1,0,5,1],
      [1,1,0,1,1,1,0,1,1,1,0,1,1,0,1],
      [1,0,0,0,0,1,0,0,0,1,0,0,0,0,1],
      [1,0,1,1,0,1,1,1,0,1,1,1,1,0,1],
      [1,0,1,7,0,0,0,1,0,0,0,0,1,0,1],
      [1,0,1,1,1,1,0,1,1,1,1,0,1,6,1],
      [1,0,0,4,0,0,0,0,0,0,1,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    enemies: [
      { x: 3.5, y: 1.5, health: 48, speed: 0.98, damage: 9 },
      { x: 7.5, y: 1.5, health: 52, speed: 1.0, damage: 9 },
      { x: 11.5, y: 3.5, health: 60, speed: 0.95, damage: 10 },
      { x: 2.5, y: 5.5, health: 58, speed: 0.95, damage: 10 },
      { x: 12.5, y: 6.5, health: 62, speed: 0.9, damage: 11 },
      { x: 5.5, y: 9.5, health: 68, speed: 0.88, damage: 11 },
      { x: 8.5, y: 11.5, health: 72, speed: 0.84, damage: 12 },
      { x: 12.5, y: 13.5, health: 80, speed: 0.8, damage: 13 },
    ],
  },
];

let currentLevelIndex = 0;
let currentLevel = LEVELS[0];
let map = currentLevel.map.map((row) => [...row]);
const pickups = [];
let exitUnlocked = false;
let pointerLocked = false;
let paused = true;
let gameOver = false;
let win = false;
let kills = 0;
let totalEnemies = 0;
let frameCounter = 0;
let fpsTimer = 0;
let displayedFps = 0;

const keysDown = new Set();
const player = new Player(1.5, 1.5);
let enemies = [];

const spriteAssets = {
  wall: "./assets/images/wall.svg",
  enemy: "./assets/images/enemy_zombie.svg",
  medkit: "./assets/images/medkit.svg",
  ammo: "./assets/images/ammo.svg",
  armor: "./assets/images/armor.svg",
  key: "./assets/images/keycard.svg",
  exit: "./assets/images/exit.svg",
  sky: "./assets/images/sky.svg",
  floor: "./assets/images/floor.svg",
};

const soundAssets = {
  shoot: "./assets/sounds/shoot.wav",
  hit: "./assets/sounds/hit.wav",
  pickup: "./assets/sounds/pickup.wav",
  enemyDeath: "./assets/sounds/enemy_death.wav",
  playerHurt: "./assets/sounds/player_hurt.wav",
  win: "./assets/sounds/win.wav",
  music: "./assets/sounds/music.wav",
};

function resizeCanvas() {
  const scaledWidth = Math.floor(window.innerWidth * RENDER_SCALE);
  const scaledHeight = Math.floor(window.innerHeight * RENDER_SCALE);
  canvas.width = Math.max(320, Math.min(MAX_RENDER_WIDTH, scaledWidth));
  canvas.height = Math.max(180, Math.min(MAX_RENDER_HEIGHT, scaledHeight));
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function imageLoader(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve([src, img]);
    img.src = src;
  });
}

async function loadAssets() {
  const imageEntries = await Promise.all(Object.values(spriteAssets).map(imageLoader));
  for (const [src, img] of imageEntries) images[src] = img;

  for (const [name, src] of Object.entries(soundAssets)) {
    const a = new Audio(src);
    a.preload = "auto";
    a.loop = name === "music";
    audio[name] = a;
  }
}

function unlockAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  Object.values(audio).forEach((a) => {
    a.volume = a.loop ? 0.18 : 0.5;
  });
  audio.music.play().catch(() => {});
}

function playSound(name, volume = 1) {
  const source = audio[name];
  if (!source) return;
  try {
    const s = source.cloneNode();
    s.volume = Math.min(1, volume * (name === "music" ? 0.18 : 0.5));
    s.play().catch(() => {});
  } catch {}
}

function setStatus(text) {
  ui.statusText.textContent = `L${currentLevelIndex + 1}: ${text}`;
}

function buildEnemies(enemyConfigs) {
  enemies = enemyConfigs.map((config) => new Enemy(config, map));
  totalEnemies = enemies.length;
}

function loadLevel(index, keepStats = true) {
  currentLevelIndex = index;
  currentLevel = LEVELS[currentLevelIndex];
  map = currentLevel.map.map((row) => [...row]);
  exitUnlocked = false;
  kills = 0;
  win = false;
  gameOver = false;
  paused = false;

  initPickups();
  buildEnemies(currentLevel.enemies);

  const preservedHealth = player.health;
  const preservedArmor = player.armor;
  const preservedAmmo = player.ammo;

  player.reset();
  if (keepStats) {
    player.health = Math.max(35, preservedHealth);
    player.armor = preservedArmor;
    player.ammo = Math.max(10, preservedAmmo);
  }
  player.x = player.spawnX;
  player.y = player.spawnY;
  player.angle = -Math.PI / 2;

  setStatus(currentLevel.intro);
}

function initPickups() {
  pickups.length = 0;
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      const type = map[y][x];
      if ([TILE.AMMO, TILE.MEDKIT, TILE.ARMOR, TILE.KEY].includes(type)) {
        pickups.push({ x: x + 0.5, y: y + 0.5, type, active: true });
      } else if (type === TILE.START) {
        player.spawnX = x + 0.5;
        player.spawnY = y + 0.5;
      }
    }
  }
}

function resetGame() {
  loadLevel(0, false);
}

function isWall(x, y) {
  const tx = Math.floor(x);
  const ty = Math.floor(y);
  if (tx < 0 || ty < 0 || ty >= map.length || tx >= map[0].length) return true;
  const tile = map[ty][tx];
  if (tile === TILE.EXIT) return !exitUnlocked;
  return tile === TILE.WALL;
}

function getTile(x, y) {
  const tx = Math.floor(x);
  const ty = Math.floor(y);
  if (tx < 0 || ty < 0 || ty >= map.length || tx >= map[0].length) return TILE.WALL;
  return map[ty][tx];
}

function movePlayer(dx, dy) {
  const r = player.radius;
  const nx = player.x + dx;
  const ny = player.y + dy;

  if (!isWall(nx - r, player.y - r) && !isWall(nx + r, player.y - r) && !isWall(nx - r, player.y + r) && !isWall(nx + r, player.y + r)) {
    player.x = nx;
  }
  if (!isWall(player.x - r, ny - r) && !isWall(player.x + r, ny - r) && !isWall(player.x - r, ny + r) && !isWall(player.x + r, ny + r)) {
    player.y = ny;
  }
}

function normalizeAngle(angle) {
  while (angle < -Math.PI) angle += Math.PI * 2;
  while (angle > Math.PI) angle -= Math.PI * 2;
  return angle;
}

function hasLineOfSight(x1, y1, x2, y2) {
  const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 18);
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t;
    if (isWall(x, y)) return false;
  }
  return true;
}

function shoot() {
  if (paused || gameOver || win) return;
  if (player.fireCooldown > 0) return;
  if (player.ammo <= 0) {
    setStatus("Out of ammo.");
    return;
  }

  unlockAudio();
  player.ammo -= 1;
  player.fireCooldown = 0.28;
  player.weaponKick = 1;
  ui.muzzleFlash.classList.add("active");
  setTimeout(() => ui.muzzleFlash.classList.remove("active"), 60);
  playSound("shoot", 1);

  let hitEnemy = null;
  let hitDistance = Infinity;
  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    const dx = enemy.x - player.x;
    const dy = enemy.y - player.y;
    const dist = Math.hypot(dx, dy);
    const angle = normalizeAngle(Math.atan2(dy, dx) - player.angle);
    const widthAllowance = Math.max(0.08, 0.32 / Math.max(dist, 0.1));
    if (Math.abs(angle) < widthAllowance && dist < hitDistance && hasLineOfSight(player.x, player.y, enemy.x, enemy.y)) {
      hitEnemy = enemy;
      hitDistance = dist;
    }
  }

  if (hitEnemy) {
    const damage = 18 + Math.random() * 18;
    const died = hitEnemy.takeDamage(damage);
    playSound("hit", 0.7);
    if (died) {
      kills += hitEnemy.scoreValue;
      playSound("enemyDeath", 0.8);
      setStatus("Enemy down.");
      if (kills >= totalEnemies) {
        exitUnlocked = true;
        setStatus(currentLevel.exitText);
      }
    }
  }
}

function completeLevel() {
  playSound("win", 0.8);
  if (currentLevelIndex < LEVELS.length - 1) {
    paused = true;
    document.exitPointerLock?.();
    ui.menu.classList.add("visible");
    ui.menu.querySelector("h1").textContent = currentLevel.complete;
    ui.menu.querySelector("p").textContent = `Press Start Game for ${LEVELS[currentLevelIndex + 1].name}.`;
    setStatus(`${currentLevel.complete} Next: ${LEVELS[currentLevelIndex + 2 - 1].name}.`);
    win = true;
  } else {
    win = true;
    paused = true;
    document.exitPointerLock?.();
    ui.menu.classList.add("visible");
    ui.menu.querySelector("h1").textContent = "ALL LEVELS COMPLETE";
    ui.menu.querySelector("p").textContent = "You survived every sector of Infernal Breach.";
    setStatus("Campaign complete. Press R to restart from Level 1.");
  }
}

function interact() {
  for (const pickup of pickups) {
    if (!pickup.active) continue;
    if (Math.hypot(player.x - pickup.x, player.y - pickup.y) > 0.7) continue;

    pickup.active = false;
    if (pickup.type === TILE.AMMO) {
      player.addAmmo(12);
      setStatus("Ammo acquired.");
    } else if (pickup.type === TILE.MEDKIT) {
      player.heal(28);
      setStatus("Medkit used.");
    } else if (pickup.type === TILE.ARMOR) {
      player.addArmor(30);
      setStatus("Armor acquired.");
    } else if (pickup.type === TILE.KEY) {
      player.hasKey = true;
      setStatus("Keycard acquired.");
    }
    playSound("pickup", 0.7);
    return;
  }

  const currentTile = getTile(player.x, player.y);
  if (currentTile === TILE.EXIT && exitUnlocked && player.hasKey) {
    completeLevel();
  } else if (currentTile === TILE.EXIT && exitUnlocked && !player.hasKey) {
    setStatus("The exit needs a keycard.");
  }
}

function updateEnemies(dt) {
  for (const enemy of enemies) {
    enemy.hitFlash = Math.max(0, enemy.hitFlash - dt * 3);
    enemy.cooldown = Math.max(0, enemy.cooldown - dt);
    if (!enemy.alive) continue;

    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const dist = Math.hypot(dx, dy);
    const seesPlayer = dist < 9 && hasLineOfSight(enemy.x, enemy.y, player.x, player.y);

    if (seesPlayer && dist > enemy.attackRange) {
      enemy.fsm.set("chase");
      const dirX = dx / dist;
      const dirY = dy / dist;
      const step = enemy.speed * dt;
      const nextX = enemy.x + dirX * step;
      const nextY = enemy.y + dirY * step;
      if (!isWall(nextX, enemy.y)) enemy.x = nextX;
      if (!isWall(enemy.x, nextY)) enemy.y = nextY;
    } else if (seesPlayer && dist <= enemy.attackRange) {
      enemy.fsm.set("attack");
      if (enemy.cooldown <= 0) {
        player.applyDamage(enemy.damage);
        playSound("playerHurt", 0.5);
        enemy.cooldown = enemy.attackCooldownMax;
        if (player.health <= 0) {
          gameOver = true;
          paused = true;
          setStatus("You died. Press R to restart.");
          document.exitPointerLock?.();
          ui.menu.classList.add("visible");
          ui.menu.querySelector("h1").textContent = "YOU DIED";
          ui.menu.querySelector("p").textContent = "The breach consumed you.";
        }
      }
    } else {
      enemy.fsm.set("idle");
    }
  }
}

function updatePickups() {
  for (const pickup of pickups) {
    if (!pickup.active) continue;
    if (Math.hypot(player.x - pickup.x, pickup.y - player.y) < 0.45) {
      interact();
    }
  }
}

function castRay(angle) {
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  let d = 0;
  while (d < 20) {
    d += 0.05;
    const x = player.x + cos * d;
    const y = player.y + sin * d;
    if (isWall(x, y)) return { distance: d, x, y };
  }
  return { distance: 20, x: player.x + cos * 20, y: player.y + sin * 20 };
}

function drawBackground() {
  const sky = images[spriteAssets.sky];
  const floor = images[spriteAssets.floor];
  if (sky) ctx.drawImage(sky, 0, 0, canvas.width, canvas.height / 2);
  if (floor) ctx.drawImage(floor, 0, canvas.height / 2, canvas.width, canvas.height / 2);
}

function drawWorld() {
  drawBackground();
  const width = canvas.width;
  const height = canvas.height;
  const zBuffer = new Array(width);
  const wall = images[spriteAssets.wall];

  for (let x = 0; x < width; x += RAY_STRIP_WIDTH) {
    const cameraX = x / width - 0.5;
    const rayAngle = player.angle + cameraX * FIELD_OF_VIEW;
    const ray = castRay(rayAngle);
    const corrected = ray.distance * Math.cos(rayAngle - player.angle);

    for (let i = 0; i < RAY_STRIP_WIDTH && x + i < width; i++) zBuffer[x + i] = corrected;

    const wallHeight = Math.min(height, height / Math.max(corrected, 0.0001));
    const top = (height - wallHeight) / 2;

    if (wall) {
      let textureX = Math.floor(((ray.x + ray.y) * 32) % wall.width);
      if (textureX < 0) textureX += wall.width;
      ctx.drawImage(wall, textureX, 0, 1, wall.height, x, top, RAY_STRIP_WIDTH, wallHeight);
    } else {
      const shade = Math.max(50, 200 - corrected * 18);
      ctx.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.35)}, ${Math.floor(shade * 0.22)})`;
      ctx.fillRect(x, top, RAY_STRIP_WIDTH, wallHeight);
    }
  }

  const sprites = [];
  for (const enemy of enemies) if (enemy.alive) sprites.push({ type: "enemy", obj: enemy, img: images[spriteAssets.enemy] });
  for (const pickup of pickups) {
    if (!pickup.active) continue;
    const imgMap = {
      [TILE.AMMO]: spriteAssets.ammo,
      [TILE.MEDKIT]: spriteAssets.medkit,
      [TILE.ARMOR]: spriteAssets.armor,
      [TILE.KEY]: spriteAssets.key,
    };
    sprites.push({ type: "pickup", obj: pickup, img: images[imgMap[pickup.type]] });
  }
  if (exitUnlocked) {
    sprites.push({ type: "exit", obj: currentLevel.exitPosition, img: images[spriteAssets.exit] });
  }

  sprites.sort((a, b) => {
    const da = Math.hypot(a.obj.x - player.x, a.obj.y - player.y);
    const db = Math.hypot(b.obj.x - player.x, b.obj.y - player.y);
    return db - da;
  });

  for (const sprite of sprites) {
    const dx = sprite.obj.x - player.x;
    const dy = sprite.obj.y - player.y;
    const dist = Math.hypot(dx, dy);
    const angle = normalizeAngle(Math.atan2(dy, dx) - player.angle);
    if (Math.abs(angle) > FIELD_OF_VIEW * 0.85) continue;
    const screenX = (0.5 + angle / FIELD_OF_VIEW) * width;
    const size = (height / Math.max(dist, 0.0001)) * (sprite.type === "enemy" ? 0.72 : 0.52);
    const left = screenX - size / 2;
    const top = height / 2 - size / 2;
    const sampleX = Math.floor(screenX);
    if (sampleX >= 0 && sampleX < width && dist > zBuffer[sampleX]) continue;
    if (!sprite.img) continue;

    if (sprite.type === "enemy" && sprite.obj.hitFlash > 0) {
      ctx.drawImage(sprite.img, left, top, size, size);
      ctx.fillStyle = `rgba(255,80,80,${sprite.obj.hitFlash * 0.35})`;
      ctx.fillRect(left, top, size, size);
    } else {
      ctx.drawImage(sprite.img, left, top, size, size);
    }
  }
}

function drawMinimap() {
  if (canvas.width < 500) return;
  const scale = 8;
  const padding = 18;
  const w = map[0].length * scale;
  const h = map.length * scale;
  const x0 = canvas.width - w - padding;
  const y0 = canvas.height - h - padding;

  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = "rgba(0,0,0,0.56)";
  ctx.fillRect(x0 - 8, y0 - 8, w + 16, h + 16);

  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      const t = map[y][x];
      ctx.fillStyle = t === TILE.WALL ? "#6b2b20" : "#1c1c22";
      if (t === TILE.EXIT && exitUnlocked) ctx.fillStyle = "#4ce0d2";
      ctx.fillRect(x0 + x * scale, y0 + y * scale, scale - 1, scale - 1);
    }
  }

  for (const pickup of pickups) {
    if (!pickup.active) continue;
    ctx.fillStyle = pickup.type === TILE.KEY ? "#f2dd4c" : "#ffffff";
    ctx.fillRect(x0 + pickup.x * scale - 2, y0 + pickup.y * scale - 2, 4, 4);
  }

  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    ctx.fillStyle = "#ff4c3d";
    ctx.fillRect(x0 + enemy.x * scale - 2, y0 + enemy.y * scale - 2, 4, 4);
  }

  ctx.fillStyle = "#68b3ff";
  ctx.beginPath();
  ctx.arc(x0 + player.x * scale, y0 + player.y * scale, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#68b3ff";
  ctx.beginPath();
  ctx.moveTo(x0 + player.x * scale, y0 + player.y * scale);
  ctx.lineTo(x0 + (player.x + Math.cos(player.angle) * 0.8) * scale, y0 + (player.y + Math.sin(player.angle) * 0.8) * scale);
  ctx.stroke();
  ctx.restore();
}

function updateHUD() {
  ui.health.textContent = `HEALTH ${Math.round(player.health)}`;
  ui.armor.textContent = `ARMOR ${Math.round(player.armor)}`;
  ui.ammo.textContent = `AMMO ${player.ammo}`;
  ui.kills.textContent = `L${currentLevelIndex + 1} KILLS ${kills}/${totalEnemies}`;
  ui.keys.textContent = `KEYCARD ${player.hasKey ? "YES" : "NO"}`;
  ui.fps.textContent = `FPS ${displayedFps}`;
  ui.damageFlash.style.opacity = String(player.damageFlash * 0.9);
}

function update(dt) {
  frameCounter += 1;
  fpsTimer += dt;
  if (fpsTimer >= 0.5) {
    displayedFps = Math.round(frameCounter / fpsTimer);
    frameCounter = 0;
    fpsTimer = 0;
  }

  player.fireCooldown = Math.max(0, player.fireCooldown - dt);
  player.weaponKick = Math.max(0, player.weaponKick - dt * 6);
  player.damageFlash = Math.max(0, player.damageFlash - dt * 2.5);

  if (!paused) {
    let moveX = 0;
    let moveY = 0;
    const forwardX = Math.cos(player.angle);
    const forwardY = Math.sin(player.angle);
    const sideX = Math.cos(player.angle + Math.PI / 2);
    const sideY = Math.sin(player.angle + Math.PI / 2);

    if (keysDown.has("w") || keysDown.has("arrowup")) { moveX += forwardX; moveY += forwardY; }
    if (keysDown.has("s") || keysDown.has("arrowdown")) { moveX -= forwardX; moveY -= forwardY; }
    if (keysDown.has("a")) { moveX -= sideX; moveY -= sideY; }
    if (keysDown.has("d")) { moveX += sideX; moveY += sideY; }
    if (keysDown.has("arrowleft")) player.angle -= dt * KEY_TURN_SPEED;
    if (keysDown.has("arrowright")) player.angle += dt * KEY_TURN_SPEED;

    const length = Math.hypot(moveX, moveY);
    if (length > 0) {
      moveX /= length;
      moveY /= length;
      movePlayer(moveX * PLAYER_MOVE_SPEED * dt, moveY * PLAYER_MOVE_SPEED * dt);
    }

    updateEnemies(dt);
    updatePickups();
  }

  drawWorld();
  drawMinimap();
  updateHUD();
}

let previous = performance.now();
function loop(now) {
  const rawDt = (now - previous) / 1000;
  const dt = Math.min(0.05, Math.max(0.001, rawDt));
  previous = now;
  update(dt);
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  keysDown.add(key);
  if (key === " ") shoot();
  if (key === "e") interact();
  if (key === "r") {
    ui.menu.classList.remove("visible");
    ui.menu.querySelector("h1").textContent = "Infernal Breach";
    ui.menu.querySelector("p").textContent = "A legal DOOM-inspired raycasting shooter demo built with plain HTML, CSS, and JavaScript.";
    resetGame();
    canvas.requestPointerLock?.();
  }
  if (key === "escape") paused = true;
});

window.addEventListener("keyup", (e) => keysDown.delete(e.key.toLowerCase()));

canvas.addEventListener("click", () => {
  if (paused && !gameOver && !win) {
    canvas.requestPointerLock?.();
  } else {
    shoot();
  }
});

document.addEventListener("pointerlockchange", () => {
  pointerLocked = document.pointerLockElement === canvas;
  if (pointerLocked) {
    paused = false;
    ui.menu.classList.remove("visible");
    unlockAudio();
  } else if (!gameOver && !win) {
    paused = true;
    ui.menu.classList.add("visible");
  }
});

document.addEventListener("mousemove", (e) => {
  if (!pointerLocked || paused) return;
  player.angle += e.movementX * MOUSE_SENSITIVITY;
});

ui.startButton.addEventListener("click", () => {
  ui.menu.classList.remove("visible");
  if (win && currentLevelIndex < LEVELS.length - 1) {
    loadLevel(currentLevelIndex + 1, true);
  } else if (gameOver || (win && currentLevelIndex === LEVELS.length - 1)) {
    resetGame();
  } else if (paused) {
    if (currentLevelIndex === 0 && kills === 0 && player.health === 100 && player.ammo === 32) {
      resetGame();
    }
  }
  canvas.requestPointerLock?.();
});

await loadAssets();
resetGame();
requestAnimationFrame(loop);
