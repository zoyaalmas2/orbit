import { arcadePixelGlow } from './arcadePixelCanvas';
import { drawPixelNebula, drawPixelRock, drawPixelSprite } from './arcadePixelArt';

const TAU = Math.PI * 2;
const MAX_PARTICLES = 180;
const PLAYER_SPRITE = [
  '.......C.......',
  '......CCC......',
  '....DDSSSCC....',
  '..DDSSSSSSCC...',
  'EEWWSSSSSSSSCC.',
  '..DDSSSSSSCC...',
  '....DDSSSCC....',
  '......CCC......',
  '.......C.......'
];
const ENEMY_SPRITES = {
  scout: ['....PP....', '...PPPP...', '..PPDPPP..', '.PPPPPPPP.', 'PPPPPPPPPP', '..PPPPPP..', '.PP....PP.', 'PP......PP'],
  fighter: ['....OO....', '..OOOOOO..', '.OODOODOO.', 'OOOOOOOOOO', '.OOOOOOOO.', '..OO..OO..', '.OO....OO.', 'OO......OO'],
  heavy: ['...VVVV...', '..VVVVVV..', '.VVDDDDVV.', 'VVVVVVVVVV', 'VVVVCVVVVV', '.VVVVVVVV.', '..VV..VV..', '.VV....VV.'],
  elite: ['....RR....', '..RRRRRR..', '.RRDWWDRR.', 'RRRRRRRRRR', '.RRRRRRRR.', '..RR..RR..', '.RR....RR.', 'RR......RR']
};
const ENEMY_PALETTES = {
  scout: { P: '#db69ff', D: '#54236d' },
  fighter: { O: '#ffb24b', D: '#713d2f' },
  heavy: { V: '#a874ff', D: '#3e326c', C: '#45eaff' },
  elite: { R: '#ff538c', D: '#74264e', W: '#ffe6ff' }
};
const LEVELS = [
  { name: 'FIRST CONTACT', enemies: 4, asteroids: 7, enemyRate: 3.2, asteroidRate: 2.1 },
  { name: 'ALIEN INVASION', enemies: 5, asteroids: 8, enemyRate: 2.9, asteroidRate: 1.9 },
  { name: 'SPACE AMBUSH', enemies: 6, asteroids: 9, enemyRate: 2.6, asteroidRate: 1.8 },
  { name: 'THE ASTEROID BELT', enemies: 7, asteroids: 11, enemyRate: 2.4, asteroidRate: 1.55 },
  { name: 'HEAVY ASSAULT', enemies: 8, asteroids: 11, enemyRate: 2.25, asteroidRate: 1.5 },
  { name: 'DEEP SPACE DANGER', enemies: 9, asteroids: 12, enemyRate: 2.05, asteroidRate: 1.4 },
  { name: 'ELITE INVASION', enemies: 10, asteroids: 13, enemyRate: 1.9, asteroidRate: 1.3 },
  { name: 'THE FINAL FRONTIER', enemies: 11, asteroids: 14, enemyRate: 1.78, asteroidRate: 1.2 },
  { name: 'LAST DEFENSE', enemies: 12, asteroids: 15, enemyRate: 1.62, asteroidRate: 1.1 },
  { name: 'THE ALIEN OVERLORD', enemies: 0, asteroids: 0, enemyRate: 0, asteroidRate: 0 }
];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const rand = (min, max) => min + Math.random() * (max - min);

export const ASTEROID_SMASH_LEVELS = LEVELS;

function createStarfield(width, height) {
  return Array.from({ length: 140 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    depth: Math.random(),
    size: 0.4 + Math.random() * 1.25,
    phase: Math.random() * TAU
  }));
}

export function createAsteroidSmashRun(level, width, height, campaign = {}) {
  const stage = LEVELS[level - 1];
  const run = {
    level,
    stage,
    width,
    height,
    elapsed: 0,
    score: campaign.score || 0,
    enemiesDestroyed: campaign.enemiesDestroyed || 0,
    asteroidsDestroyed: campaign.asteroidsDestroyed || 0,
    health: campaign.health || 3,
    maxHealth: 3,
    asteroids: [],
    enemies: [],
    playerShots: [],
    enemyShots: [],
    powerups: [],
    particles: [],
    starfield: createStarfield(width, height),
    pickups: [],
    player: { x: width * 0.5, y: height * 0.84, vx: 0, vy: 0, radius: 15, fireTimer: 0, invulnerable: 2, roll: 0 },
    power: null,
    spawnAsteroidTimer: 1.05,
    spawnEnemyTimer: 1.45,
    spawnedAsteroids: 0,
    spawnedEnemies: 0,
    starsCollected: campaign.starsCollected || 0,
    boss: null,
    bossIntro: 0,
    starTimer: rand(4, 7),
    shake: 0,
    ended: false,
    cleared: false
  };
  if (level < 10) {
    run.spawnedAsteroids = Math.min(4, stage.asteroids);
    for (let index = 0; index < run.spawnedAsteroids; index++) {
      createAsteroid(
        run,
        level,
        null,
        rand(42, width - 42),
        rand(76, height * 0.55),
        rand(30, 75)
      );
    }
    run.spawnedEnemies = Math.min(2, stage.enemies);
    for (let index = 0; index < run.spawnedEnemies; index++) {
      createEnemy(run, enemyKind(level, index));
      const enemy = run.enemies[run.enemies.length - 1];
      enemy.y = rand(70, height * 0.3);
      enemy.vy = rand(18, 38);
    }
  }
  return run;
}

export function resizeAsteroidSmashRun(run, width, height) {
  const yShift = (height - run.height) * 0.5;
  run.player.x = clamp(run.player.x, 36, width - 36);
  run.player.y = clamp(run.player.y + yShift, 36, height - 36);
  run.width = width;
  run.height = height;
}

function particleBurst(run, x, y, color, count = 14, speedScale = 1) {
  const openSlots = Math.max(0, MAX_PARTICLES - run.particles.length);
  for (let index = 0; index < Math.min(count, openSlots); index++) {
    const angle = Math.random() * TAU;
    const speed = rand(40, 190) * speedScale;
    run.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: rand(1.3, 3.4),
      color,
      life: rand(0.35, 0.95),
      maxLife: 0.95
    });
  }
}

function createAsteroid(run, level, size = null, x = null, y = null, vy = null) {
  const radius = size || rand(19, 38 + level * 1.2);
  const large = radius > 34;
  run.asteroids.push({
    x: x ?? rand(radius + 22, run.width - radius - 22),
    y: y ?? -radius - 24,
    radius,
    size: large ? 'large' : radius > 24 ? 'medium' : 'small',
    vx: rand(-34, 34),
    vy: vy ?? rand(82, 132) + level * 8,
    rotation: rand(0, TAU),
    spin: rand(-1.35, 1.35),
    seed: Math.random(),
    tint: ['#676b83', '#727487', '#777083', '#626c7a'][Math.floor(Math.random() * 4)],
    hp: large ? 3 : radius > 24 ? 2 : 1
  });
}

function enemyKind(level, index) {
  if (level <= 2 || index % 4 === 0) return 'scout';
  if (level <= 4 || index % 4 === 1) return 'fighter';
  if (level <= 6 || index % 4 === 2) return 'heavy';
  return index % 3 === 0 ? 'elite' : index % 3 === 1 ? 'heavy' : 'fighter';
}

function createEnemy(run, kind) {
  const size = { scout: 17, fighter: 23, heavy: 31, elite: 22 }[kind];
  const levelFactor = run.level;
  const health = { scout: 1, fighter: 2, heavy: 4, elite: 3 }[kind] + Math.floor(levelFactor / 5);
  const color = { scout: '#fa79bb', fighter: '#ff855d', heavy: '#b789ff', elite: '#ff547e' }[kind];
  const x = rand(size + 24, run.width - size - 24);
  run.enemies.push({
    kind,
    x,
    y: -size - 22,
    homeX: x,
    radius: size,
    vx: rand(-18, 18),
    vy: (kind === 'scout' ? 82 : kind === 'elite' ? 68 : 48) + levelFactor * 5,
    health,
    maxHealth: health,
    color,
    phase: Math.random() * TAU,
    fireTimer: rand(1.2, 2.8),
    seed: Math.random()
  });
}

function spawnPowerup(run) {
  const roll = Math.random();
  const type = roll < 0.3 ? 'shield' : roll < 0.6 ? 'rapid' : roll < 0.86 ? 'triple' : 'health';
  run.powerups.push({
    type,
    x: rand(50, run.width - 50),
    y: -26,
    radius: 13,
    vx: rand(-22, 22),
    vy: 82 + run.level * 5,
    phase: Math.random() * TAU
  });
}

function hitPlayer(run, events) {
  if (run.player.invulnerable > 0) return;
  if (run.power?.type === 'shield') {
    run.power = null;
    run.player.invulnerable = 1.8;
    run.shake = 5;
    particleBurst(run, run.player.x, run.player.y, '#80e7ff', 22);
    events.push({ type: 'shield-hit' });
    return;
  }
  run.health -= 1;
  run.player.invulnerable = 1.8;
  run.shake = 8;
  particleBurst(run, run.player.x, run.player.y, '#ff789b', 18);
  events.push({ type: 'player-hit' });
  if (run.health <= 0) {
    run.ended = true;
    events.push({ type: 'gameover' });
  }
}

function damageAsteroid(run, asteroid, events) {
  asteroid.hp -= 1;
  if (asteroid.hp > 0) {
    particleBurst(run, asteroid.x, asteroid.y, '#c3c4d2', 4, 0.45);
    return false;
  }
  run.score += asteroid.size === 'large' ? 90 : asteroid.size === 'medium' ? 55 : 30;
  run.asteroidsDestroyed += 1;
  particleBurst(run, asteroid.x, asteroid.y, '#c4b7aa', 16);
  events.push({ type: 'asteroid-destroyed', size: asteroid.size });
  if (asteroid.size === 'large') {
    createAsteroid(run, run.level, asteroid.radius * 0.52, asteroid.x - 8, asteroid.y, asteroid.vy * 1.18);
    createAsteroid(run, run.level, asteroid.radius * 0.48, asteroid.x + 8, asteroid.y, asteroid.vy * 0.92);
  }
  return true;
}

function shootPlayer(run, triple) {
  const player = run.player;
  const spread = triple ? [-0.18, 0, 0.18] : [-0.025, 0.025];
  spread.forEach(angle => {
    run.playerShots.push({
      x: player.x + Math.sin(angle) * 19 + (triple ? 0 : Math.sign(angle) * 7),
      y: player.y - Math.cos(angle) * 19,
      vx: Math.sin(angle) * 500,
      vy: -Math.cos(angle) * 500,
      damage: 1,
      radius: 4.5,
      life: 1.8
    });
  });
}

function fireEnemyShot(run, enemy, count = 1, spread = 0.16, speed = 220) {
  const baseAngle = Math.atan2(run.player.y - enemy.y, run.player.x - enemy.x);
  for (let index = 0; index < count; index++) {
    const offset = count === 1 ? 0 : (index - (count - 1) / 2) * spread;
    const angle = baseAngle + offset;
    run.enemyShots.push({
      x: enemy.x,
      y: enemy.y + enemy.radius * 0.7,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: enemy.kind === 'heavy' ? 5 : 4,
      life: 5,
      color: enemy.kind === 'elite' ? '#ff5d9c' : '#f57fbb'
    });
  }
}

function createBoss(run) {
  run.boss = {
    x: run.width * 0.5,
    y: -140,
    radius: 82,
    health: 110,
    maxHealth: 110,
    phase: 0,
    fireTimer: 1.1,
    intro: 1.8,
    hitFlash: 0,
    pattern: 0
  };
  run.bossIntro = 1.8;
}

function fireBossPattern(run, boss) {
  const phase = boss.health / boss.maxHealth;
  boss.pattern = (boss.pattern + 1) % 3;
  if (boss.pattern === 0) {
    fireEnemyShot(run, { ...boss, kind: 'heavy' }, 5, 0.2, 245 + run.level * 4);
  } else if (boss.pattern === 1) {
    fireEnemyShot(run, { ...boss, kind: 'elite' }, phase < 0.5 ? 7 : 5, 0.13, 270 + run.level * 5);
  } else {
    for (let index = 0; index < 3; index++) {
      run.enemyShots.push({
        x: boss.x + (index - 1) * 28,
        y: boss.y + boss.radius * 0.62,
        vx: (index - 1) * (phase < 0.5 ? 58 : 40),
        vy: 290 + run.level * 4,
        radius: 5,
        life: 4,
        color: '#ff4e90'
      });
    }
  }
}

export function updateAsteroidSmashRun(run, delta, controls) {
  if (run.ended || run.cleared) return [];
  const dt = Math.min(delta, 0.035);
  const events = [];
  const player = run.player;
  const level = run.level;
  const accel = 900;
  const maxSpeed = 310;
  run.elapsed += dt;
  player.invulnerable = Math.max(0, player.invulnerable - dt);
  if (run.power) {
    run.power.remaining -= dt;
    if (run.power.remaining <= 0) run.power = null;
  }

  let axisX = Number(controls.right) - Number(controls.left);
  let axisY = Number(controls.down) - Number(controls.up);
  if (axisX && axisY) {
    axisX *= Math.SQRT1_2;
    axisY *= Math.SQRT1_2;
  }
  if (controls.pointerActive) {
    const desiredX = clamp((controls.pointerX - player.x) * 3.2, -maxSpeed, maxSpeed);
    const desiredY = clamp((controls.pointerY - player.y) * 3.2, -maxSpeed, maxSpeed);
    player.vx += (desiredX - player.vx) * Math.min(1, dt * 5);
    player.vy += (desiredY - player.vy) * Math.min(1, dt * 5);
  } else {
    player.vx = (player.vx + axisX * accel * dt) * (axisX ? 1 : Math.exp(-4.2 * dt));
    player.vy = (player.vy + axisY * accel * dt) * (axisY ? 1 : Math.exp(-4.2 * dt));
  }
  const velocity = Math.hypot(player.vx, player.vy);
  if (velocity > maxSpeed) {
    player.vx = (player.vx / velocity) * maxSpeed;
    player.vy = (player.vy / velocity) * maxSpeed;
  }
  player.x = clamp(player.x + player.vx * dt, 28, run.width - 28);
  player.y = clamp(player.y + player.vy * dt, 28, run.height - 28);
  player.roll += (clamp(player.vx / maxSpeed, -1, 1) * 0.22 - player.roll) * Math.min(1, dt * 5);

  player.fireTimer -= dt;
  if (controls.shoot && player.fireTimer <= 0) {
    shootPlayer(run, run.power?.type === 'triple');
    player.fireTimer = run.power?.type === 'rapid' ? 0.105 : 0.24;
    events.push({ type: 'laser' });
  }

  if (level < 10) {
    const stage = run.stage;
    if (run.spawnedAsteroids < stage.asteroids) {
      run.spawnAsteroidTimer -= dt;
      if (run.spawnAsteroidTimer <= 0) {
        createAsteroid(run, level);
        run.spawnedAsteroids += 1;
        if (Math.random() < 0.16) createAsteroid(run, level, rand(15, 23), rand(40, run.width - 40), -rand(40, 100));
        run.spawnAsteroidTimer = Math.max(0.72, stage.asteroidRate - level * 0.045 + rand(-0.2, 0.35));
      }
    }
    if (run.spawnedEnemies < stage.enemies) {
      run.spawnEnemyTimer -= dt;
      if (run.spawnEnemyTimer <= 0) {
        createEnemy(run, enemyKind(level, run.spawnedEnemies));
        run.spawnedEnemies += 1;
        run.spawnEnemyTimer = Math.max(1.05, stage.enemyRate - level * 0.04 + rand(-0.25, 0.4));
      }
    }
    if (run.elapsed > 5 && run.elapsed % 11 < dt && run.powerups.length < 2) spawnPowerup(run);
    if (run.spawnedEnemies >= stage.enemies && run.enemies.length === 0) {
      run.cleared = true;
      events.push({ type: 'level-complete' });
      return events;
    }
  } else {
    if (!run.boss && run.bossIntro <= 0) {
      createBoss(run);
      events.push({ type: 'boss-enter' });
    } else if (!run.boss) {
      run.bossIntro -= dt;
    }
  }

  run.starTimer -= dt;
  if (run.starTimer <= 0) {
    run.pickups.push({
      type: 'star',
      x: rand(40, run.width - 40),
      y: -20,
      radius: 9,
      vx: rand(-16, 16),
      vy: 112 + level * 4,
      phase: Math.random() * TAU
    });
    run.starTimer = rand(7, 11);
  }
  run.pickups.forEach(pickup => {
    pickup.x += pickup.vx * dt;
    pickup.y += pickup.vy * dt;
    pickup.phase += dt * 2.4;
    if (Math.hypot(player.x - pickup.x, player.y - pickup.y) < player.radius + pickup.radius + 3) {
      pickup.collected = true;
      run.starsCollected += 1;
      run.score += 150;
      particleBurst(run, pickup.x, pickup.y, '#ffdc72', 14);
      events.push({ type: 'star-collected' });
    }
  });
  run.pickups = run.pickups.filter(pickup => !pickup.collected && pickup.y < run.height + 24);

  run.asteroids.forEach(asteroid => {
    asteroid.x += asteroid.vx * dt;
    asteroid.y += asteroid.vy * dt;
    asteroid.rotation += asteroid.spin * dt;
    if (asteroid.x < asteroid.radius || asteroid.x > run.width - asteroid.radius) asteroid.vx *= -1;
    const dx = player.x - asteroid.x;
    const dy = player.y - asteroid.y;
    const hitRadius = player.radius + asteroid.radius * 0.68;
    if (dx * dx + dy * dy < hitRadius * hitRadius) {
      hitPlayer(run, events);
    }
  });
  run.asteroids = run.asteroids.filter(asteroid => asteroid.hp > 0 && asteroid.y - asteroid.radius < run.height + 40);

  run.enemies.forEach(enemy => {
    enemy.phase += dt * (enemy.kind === 'scout' || enemy.kind === 'elite' ? 2.4 : 1.3);
    enemy.x += (enemy.homeX + Math.sin(enemy.phase) * (enemy.kind === 'scout' ? 58 : 34) - enemy.x) * Math.min(1, dt * 2.2);
    enemy.y += enemy.vy * dt;
    if (enemy.y > run.height * 0.68) enemy.vy = Math.max(34, enemy.vy * Math.exp(-0.5 * dt));
    enemy.fireTimer -= dt;
    if (enemy.fireTimer <= 0 && enemy.y > -enemy.radius) {
      const count = enemy.kind === 'fighter' || enemy.kind === 'heavy' || enemy.kind === 'elite' ? (level >= 5 ? 3 : 2) : 1;
      fireEnemyShot(run, enemy, count, 0.2, enemy.kind === 'scout' ? 190 : 220 + level * 5);
      enemy.fireTimer = Math.max(0.75, rand(1.6, 2.5) - level * 0.05);
    }
    if (Math.hypot(player.x - enemy.x, player.y - enemy.y) < player.radius + enemy.radius * 0.75) {
      hitPlayer(run, events);
      enemy.health = 0;
    }
  });
  run.enemies = run.enemies.filter(enemy => enemy.health > 0 && enemy.y - enemy.radius < run.height + 45);

  run.playerShots.forEach(shot => {
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.life -= dt;
    run.asteroids.forEach(asteroid => {
      if (asteroid.hp <= 0 || shot.life <= 0) return;
      const dx = shot.x - asteroid.x;
      const dy = shot.y - asteroid.y;
      if (dx * dx + dy * dy <= (shot.radius + asteroid.radius * 0.82) ** 2) {
        shot.life = 0;
        if (damageAsteroid(run, asteroid, events)) asteroid.hp = 0;
      }
    });
    run.enemies.forEach(enemy => {
      if (enemy.health <= 0 || shot.life <= 0) return;
      const dx = shot.x - enemy.x;
      const dy = shot.y - enemy.y;
      if (dx * dx + dy * dy <= (shot.radius + enemy.radius) ** 2) {
        shot.life = 0;
        enemy.health -= shot.damage;
        particleBurst(run, shot.x, shot.y, enemy.color, 4, 0.35);
        if (enemy.health <= 0) {
          run.score += enemy.kind === 'heavy' ? 240 : enemy.kind === 'elite' ? 300 : enemy.kind === 'fighter' ? 160 : 100;
          run.enemiesDestroyed += 1;
          particleBurst(run, enemy.x, enemy.y, enemy.color, 22);
          events.push({ type: 'enemy-destroyed' });
          if (Math.random() < 0.2 && run.powerups.length < 3) spawnPowerup(run);
        }
      }
    });
    if (level === 10 && run.boss && run.boss.intro <= 0 && shot.life > 0) {
      const dx = shot.x - run.boss.x;
      const dy = shot.y - run.boss.y;
      if (dx * dx + dy * dy <= (shot.radius + run.boss.radius * 0.78) ** 2) {
        shot.life = 0;
        run.boss.health -= shot.damage;
        run.boss.hitFlash = 0.12;
        particleBurst(run, shot.x, shot.y, '#ff77da', 3, 0.35);
        if (run.boss.health <= 0) {
          run.boss = null;
          run.cleared = true;
          run.score += 3000;
          run.shake = 15;
          particleBurst(run, run.width * 0.5, run.height * 0.22, '#d985ff', 100, 1.8);
          events.push({ type: 'boss-defeated' });
          events.push({ type: 'victory' });
        }
      }
    }
  });
  run.playerShots = run.playerShots.filter(shot => shot.life > 0 && shot.y > -40 && shot.x > -30 && shot.x < run.width + 30);

  run.enemyShots.forEach(shot => {
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.life -= dt;
    if (Math.hypot(player.x - shot.x, player.y - shot.y) < player.radius + shot.radius) {
      shot.life = 0;
      hitPlayer(run, events);
    }
  });
  run.enemyShots = run.enemyShots.filter(shot => shot.life > 0 && shot.x > -30 && shot.y > -30 && shot.y < run.height + 30);

  run.powerups.forEach(powerup => {
    powerup.x += powerup.vx * dt;
    powerup.y += powerup.vy * dt;
    powerup.phase += dt * 2.4;
    if (Math.hypot(player.x - powerup.x, player.y - powerup.y) < player.radius + powerup.radius) {
      powerup.collected = true;
      if (powerup.type === 'health') run.health = Math.min(run.maxHealth, run.health + 1);
      else run.power = { type: powerup.type, remaining: 8 };
      run.score += powerup.type === 'health' ? 75 : 125;
      particleBurst(run, powerup.x, powerup.y, '#78eaff', 18);
      events.push({ type: 'powerup', power: powerup.type });
    }
  });
  run.powerups = run.powerups.filter(powerup => !powerup.collected && powerup.y < run.height + 30);

  if (level === 10 && run.boss) {
    const boss = run.boss;
    boss.phase += dt;
    boss.intro = Math.max(0, boss.intro - dt);
    boss.hitFlash = Math.max(0, boss.hitFlash - dt);
    boss.x = run.width * 0.5 + Math.sin(boss.phase * 0.7) * run.width * 0.24;
    boss.y += (112 + Math.sin(boss.phase * (boss.health < boss.maxHealth * 0.5 ? 1.6 : 1)) * 38 - boss.y) * Math.min(1, dt * 1.5);
    boss.fireTimer -= dt;
    if (boss.fireTimer <= 0 && boss.intro <= 0) {
      fireBossPattern(run, boss);
      boss.fireTimer = boss.health < boss.maxHealth * 0.5 ? 0.78 : 1.15;
      events.push({ type: 'boss-fire' });
    }
    if (Math.hypot(player.x - boss.x, player.y - boss.y) < player.radius + boss.radius * 0.78) hitPlayer(run, events);
  }

  run.particles.forEach(particle => {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= Math.exp(-2.1 * dt);
    particle.vy *= Math.exp(-2.1 * dt);
    particle.life -= dt;
  });
  run.particles = run.particles.filter(particle => particle.life > 0);
  run.shake = Math.max(0, run.shake - dt * 19);
  return events;
}

function drawBackground(context, run, width, height, time, reducedMotion) {
  context.fillStyle = '#040713';
  context.fillRect(0, 0, width, height);
  drawPixelNebula(context, width, height, reducedMotion ? 0 : time, 2, reducedMotion ? 0 : 1);
  run.starfield.forEach(star => {
    const drift = reducedMotion ? 0 : run.elapsed * (8 + star.depth * 26);
    const x = ((star.x - drift) % width + width) % width;
    context.globalAlpha = 0.35 + (Math.sin(time * 0.0018 + star.phase) + 1) * 0.24;
    context.fillStyle = star.depth > 0.8 ? '#d9c9ff' : '#d7eaff';
    const size = Math.max(1, Math.round(star.size));
    context.fillRect(Math.round(x), Math.round(star.y), size, size);
  });
  context.globalAlpha = 1;
}

function drawAsteroid(context, asteroid) {
  drawPixelRock(context, asteroid.x, asteroid.y, asteroid.radius, asteroid.rotation, asteroid.seed);
  if (asteroid.hp <= 1) return;
  context.save();
  context.translate(asteroid.x, asteroid.y);
  context.strokeStyle = 'rgba(235,240,255,0.75)';
  context.lineWidth = 1;
  context.beginPath();
  context.arc(0, 0, asteroid.radius + 3, -Math.PI / 2, -Math.PI / 2 + TAU * (asteroid.hp / (asteroid.size === 'large' ? 3 : 2)));
  context.stroke();
  context.restore();
}

function drawPlayer(context, player, time, shielded) {
  context.save();
  context.translate(player.x, player.y);
  context.rotate(player.roll - Math.PI / 2);
  const engine = Math.sin(time * 0.025) > 0 ? '#3eeaff' : '#4a91ff';
  drawPixelSprite(context, PLAYER_SPRITE, 0, 0, 3, {
    C: '#43dfff', D: '#334762', S: '#9bacbf', W: '#e2f2f7', E: engine
  });
  if (shielded) {
    context.strokeStyle = 'rgba(101,229,255,0.72)';
    context.lineWidth = 1;
    context.shadowColor = '#65dfff';
    context.shadowBlur = arcadePixelGlow(6);
    context.beginPath();
    context.rect(-31, -24, 62, 48);
    context.stroke();
  }
  if (player.invulnerable > 0) {
    context.globalAlpha = 0.45;
    context.strokeStyle = '#e3faff';
    context.strokeRect(-33, -26, 66, 52);
  }
  context.restore();
}

function drawEnemy(context, enemy, time) {
  const { x, y, radius, kind } = enemy;
  context.save();
  context.translate(x, y);
  context.rotate(Math.PI / 2);
  context.rotate(Math.sin(time * 0.002 + enemy.phase) * 0.035);
  drawPixelSprite(context, ENEMY_SPRITES[kind], 0, 0, Math.max(2, Math.round(radius / 6)), ENEMY_PALETTES[kind]);
  const healthWidth = radius * 1.6;
  context.fillStyle = 'rgba(4,8,18,0.8)';
  context.fillRect(-healthWidth / 2, -radius - 8, healthWidth, 2);
  context.fillStyle = enemy.color;
  context.fillRect(-healthWidth / 2, -radius - 8, healthWidth * Math.max(0, enemy.health / enemy.maxHealth), 2);
  context.restore();
}

function drawBoss(context, boss, time) {
  const { x, y, radius, health, maxHealth } = boss;
  const body = [
    '........PPPPP........',
    '......PPPPPPPPP......',
    '....PPPPPPPPPPPPP....',
    '..PPPPPPPPPPPPPPPPP..',
    '.PPPPDDDDDDDDDDDPPPP.',
    'PPPPDDDPPPPPPDDDDPPPPP',
    'PPPPDDPPRRRPPDDDDPPPP.',
    'PPPPDDDPRRRPDDDDPPPPP.',
    '..PPPPDDDDDDDDDPPPP...',
    '....PPPPDDDDDPPPP......',
    '......PPPPPPPPP.........'
  ];
  context.save();
  context.translate(x, y);
  drawPixelSprite(context, body, 0, 0, radius * 2 / 21, {
    P: boss.hitFlash > 0 ? '#b896c8' : '#5a3876',
    D: '#21283f',
    R: Math.sin(time * 0.006) > 0 ? '#ff4b78' : '#ff9d57'
  });
  const pixel = radius * 2 / 21;
  context.fillStyle = '#8ff7ff';
  context.fillRect(-radius * 0.68, -pixel, pixel * 2, pixel);
  context.fillRect(radius * 0.49, -pixel, pixel * 2, pixel);
  context.restore();
}

function drawPowerup(context, item, time) {
  const colors = { shield: '#76e8ff', rapid: '#ffd36e', triple: '#d493ff', health: '#78edb4' };
  const color = colors[item.type];
  context.save();
  context.translate(item.x, item.y + Math.sin(item.phase + time * 0.003) * 3);
  context.shadowColor = color;
  context.shadowBlur = arcadePixelGlow(14);
  context.fillStyle = 'rgba(11,20,42,0.82)';
  context.strokeStyle = color;
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(0, 0, item.radius, 0, TAU);
  context.fill();
  context.stroke();
  context.fillStyle = color;
  if (item.type === 'health') {
    context.fillRect(-2, -7, 4, 14);
    context.fillRect(-7, -2, 14, 4);
  } else if (item.type === 'triple') {
    context.beginPath();
    context.moveTo(-5, -6); context.lineTo(0, 0); context.lineTo(-5, 6);
    context.moveTo(0, -6); context.lineTo(5, 0); context.lineTo(0, 6);
    context.stroke();
  } else {
    context.beginPath();
    context.arc(0, 0, 5, 0, TAU);
    context.fill();
  }
  context.restore();
}

export function drawAsteroidSmash(context, run, width, height, time, reducedMotion = false) {
  context.clearRect(0, 0, width, height);
  drawBackground(context, run, width, height, time, reducedMotion);
  context.save();
  if (run.shake > 0) context.translate(Math.sin(time * 0.08) * run.shake, Math.cos(time * 0.1) * run.shake * 0.55);
  run.asteroids.forEach(asteroid => drawAsteroid(context, asteroid));
  run.pickups.forEach(pickup => {
    const y = pickup.y + Math.sin(pickup.phase + time * 0.003) * 3;
    drawPixelSprite(context, ['...Y...', '..YYY..', 'YYYYYYY', '.YYYYY.', '..YYY..', '..Y.Y..'], pickup.x, y, 3, { Y: '#ffdb71' });
  });
  run.powerups.forEach(powerup => drawPowerup(context, powerup, time));
  run.playerShots.forEach(shot => {
    context.save();
    context.fillStyle = '#32cfff';
    context.fillRect(Math.round(shot.x - 2), Math.round(shot.y - 10), 4, 20);
    context.fillStyle = '#e9ffff';
    context.fillRect(Math.round(shot.x - 1), Math.round(shot.y - 7), 2, 13);
    context.restore();
  });
  run.enemyShots.forEach(shot => {
    context.fillStyle = shot.color;
    const size = Math.max(4, Math.round(shot.radius * 2));
    context.fillRect(Math.round(shot.x - size / 2), Math.round(shot.y - size / 2), size, size);
  });
  context.shadowBlur = 0;
  run.enemies.forEach(enemy => drawEnemy(context, enemy, time));
  if (run.boss && run.boss.intro <= 0) drawBoss(context, run.boss, time);
  run.particles.forEach(particle => {
    context.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
    context.fillStyle = particle.color;
    const size = Math.max(2, Math.round(particle.radius * 1.5));
    context.fillRect(Math.round(particle.x / 2) * 2, Math.round(particle.y / 2) * 2, size, size);
  });
  context.globalAlpha = 1;
  context.shadowBlur = 0;
  drawPlayer(context, run.player, time, run.power?.type === 'shield');
  context.restore();
}
