import { arcadePixelGlow } from './arcadePixelCanvas';
import { drawPixelNebula, drawPixelRock, drawPixelSprite } from './arcadePixelArt';

const TAU = Math.PI * 2;
const PLAYER_SPRITE = [
  '.......C........',
  '......CCC.......',
  '....DDSSSCC.....',
  '..DDSSSSSSCC....',
  'EEWWSSSSSSSSSCC.',
  '..DDSSSSSSCC....',
  '....DDSSSCC.....',
  '......CCC.......',
  '.......C........'
];
const PLAYER_COLORS = { C: '#39dfff', D: '#31445f', S: '#9eafbf', W: '#edfaff', E: '#47baff' };
const MAX_PARTICLES = 120;
const STAR_COLORS = ['#dff8ff', '#a8d7ff', '#dbc2ff', '#fff2d6'];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function makeStarfield(width, height) {
  return Array.from({ length: 150 }, () => {
    const depth = Math.random();
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      depth,
      radius: 0.35 + depth * 1.15,
      twinkle: Math.random() * TAU,
      color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)]
    };
  });
}

export function createStarDriftRun(width, height) {
  return {
    width,
    height,
    elapsed: 0,
    score: 0,
    starsCollected: 0,
    gemsCollected: 0,
    powerupsCollected: 0,
    asteroids: [],
    collectibles: [],
    particles: [],
    starfield: makeStarfield(width, height),
    player: {
      x: width * 0.2,
      y: height * 0.5,
      vx: 0,
      vy: 0,
      radius: 14,
      invulnerable: 0,
      roll: 0
    },
    power: null,
    asteroidTimer: 0.55,
    collectibleTimer: 1.1,
    powerTimer: 8,
    shake: 0,
    ended: false
  };
}

export function resizeStarDriftRun(run, width, height) {
  const deltaY = height - run.height;
  run.player.x = clamp(run.player.x, 34, width - 34);
  run.player.y = clamp(run.player.y + deltaY * 0.5, 34, height - 34);
  run.width = width;
  run.height = height;
}

function spawnAsteroid(run, difficulty, offset = 0) {
  const radius = randomBetween(18, 38 + difficulty * 5);
  const speed = randomBetween(155, 220) + difficulty * 34;
  run.asteroids.push({
    x: run.width + radius + 24 + offset,
    y: randomBetween(42, Math.max(43, run.height - 42)),
    radius,
    vx: -speed,
    rotation: randomBetween(0, TAU),
    spin: randomBetween(-1.25, 1.25),
    seed: Math.random(),
    tint: ['#676b83', '#727487', '#777083', '#626c7a'][Math.floor(Math.random() * 4)]
  });
}

function spawnCollectible(run, type) {
  const radius = type === 'gem' ? 12 : type === 'orb' ? 11 : 9;
  const powerType = type === 'orb'
    ? ['shield', 'slow', 'magnet'][Math.floor(Math.random() * 3)]
    : null;
  run.collectibles.push({
    x: run.width + 28,
    y: randomBetween(48, Math.max(49, run.height - 48)),
    radius,
    vx: -randomBetween(145, 190),
    type,
    powerType,
    phase: randomBetween(0, TAU),
    collected: false
  });
}

function burst(run, x, y, color, count = 12) {
  const available = Math.max(0, MAX_PARTICLES - run.particles.length);
  for (let index = 0; index < Math.min(count, available); index++) {
    const angle = randomBetween(0, TAU);
    const speed = randomBetween(38, 170);
    run.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: randomBetween(1.3, 3.1),
      color,
      life: randomBetween(0.35, 0.8),
      maxLife: 0.8
    });
  }
}

export function updateStarDriftRun(run, delta, controls) {
  if (run.ended) return [];
  const dt = Math.min(delta, 0.035);
  const events = [];
  const player = run.player;
  const difficulty = Math.min(2.5, run.elapsed / 32);
  const slowFactor = run.power?.type === 'slow' ? 0.48 : 1;
  const bounds = 24;
  const maxSpeed = 300;
  const acceleration = 930;

  run.elapsed += dt;
  run.score += dt * 6;

  let axisX = Number(controls.right) - Number(controls.left);
  let axisY = Number(controls.down) - Number(controls.up);
  if (axisX && axisY) {
    axisX *= Math.SQRT1_2;
    axisY *= Math.SQRT1_2;
  }

  if (controls.pointerActive) {
    const dx = controls.pointerX - player.x;
    const dy = controls.pointerY - player.y;
    player.vx += (clamp(dx * 3.3, -maxSpeed, maxSpeed) - player.vx) * Math.min(1, dt * 5.2);
    player.vy += (clamp(dy * 3.3, -maxSpeed, maxSpeed) - player.vy) * Math.min(1, dt * 5.2);
  } else {
    player.vx += axisX * acceleration * dt;
    player.vy += axisY * acceleration * dt;
    if (!axisX) player.vx *= Math.exp(-4.3 * dt);
    if (!axisY) player.vy *= Math.exp(-4.3 * dt);
  }

  const speed = Math.hypot(player.vx, player.vy);
  if (speed > maxSpeed) {
    player.vx = (player.vx / speed) * maxSpeed;
    player.vy = (player.vy / speed) * maxSpeed;
  }
  player.x = clamp(player.x + player.vx * dt, bounds, run.width - bounds);
  player.y = clamp(player.y + player.vy * dt, bounds, run.height - bounds);
  player.roll += (clamp(player.vy / maxSpeed, -1, 1) * 0.24 - player.roll) * Math.min(1, dt * 5);
  player.invulnerable = Math.max(0, player.invulnerable - dt);

  if (run.power) {
    run.power.remaining -= dt;
    if (run.power.remaining <= 0) run.power = null;
  }

  run.asteroidTimer -= dt;
  if (run.asteroidTimer <= 0) {
    spawnAsteroid(run, difficulty);
    if (run.elapsed > 10 && Math.random() < 0.22 + difficulty * 0.12) {
      spawnAsteroid(run, difficulty, randomBetween(55, 100));
    }
    run.asteroidTimer = Math.max(0.58, randomBetween(1.18, 1.62) - difficulty * 0.16);
  }

  run.collectibleTimer -= dt;
  if (run.collectibleTimer <= 0) {
    const roll = Math.random();
    spawnCollectible(run, roll < 0.11 ? 'gem' : roll < 0.28 ? 'orb' : 'star');
    run.collectibleTimer = randomBetween(1.05, 1.65) + difficulty * 0.08;
  }

  run.powerTimer -= dt;
  if (run.powerTimer <= 0) {
    if (Math.random() < 0.82) spawnCollectible(run, 'orb');
    run.powerTimer = randomBetween(9, 13);
  }

  run.asteroids.forEach(asteroid => {
    asteroid.x += asteroid.vx * slowFactor * dt;
    asteroid.rotation += asteroid.spin * dt;
  });
  run.asteroids = run.asteroids.filter(asteroid => asteroid.x + asteroid.radius > -20);

  run.collectibles.forEach(item => {
    item.phase += dt * 2.4;
    item.x += item.vx * slowFactor * dt;
    if (run.power?.type === 'magnet') {
      const dx = player.x - item.x;
      const dy = player.y - item.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 220 && distance > 1) {
        const pull = (1 - distance / 220) * 530 * dt;
        item.x += (dx / distance) * pull;
        item.y += (dy / distance) * pull;
      }
    }
  });

  run.asteroids.forEach(asteroid => {
    if (run.ended || player.invulnerable > 0) return;
    const dx = player.x - asteroid.x;
    const dy = player.y - asteroid.y;
    const collisionRadius = player.radius + asteroid.radius * 0.78;
    if (dx * dx + dy * dy > collisionRadius * collisionRadius) return;

    if (run.power?.type === 'shield' && run.power.charges > 0) {
      run.power = null;
      player.invulnerable = 1.45;
      run.shake = 5;
      burst(run, player.x, player.y, '#7cecff', 20);
      events.push({ type: 'shield-hit' });
      return;
    }

    run.ended = true;
    run.shake = 13;
    burst(run, player.x, player.y, '#b7a4ff', 32);
    events.push({ type: 'gameover' });
  });

  run.collectibles.forEach(item => {
    if (item.collected) return;
    const dx = player.x - item.x;
    const dy = player.y - item.y;
    const collectRadius = player.radius + item.radius + 3;
    if (dx * dx + dy * dy > collectRadius * collectRadius) return;

    item.collected = true;
    if (item.type === 'star') {
      run.starsCollected += 1;
      run.score += 100;
      burst(run, item.x, item.y, '#ffd86f', 12);
      events.push({ type: 'star' });
    } else if (item.type === 'gem') {
      run.gemsCollected += 1;
      run.score += 350;
      burst(run, item.x, item.y, '#d39cff', 18);
      events.push({ type: 'gem' });
    } else {
      run.powerupsCollected += 1;
      run.score += 75;
      run.power = { type: item.powerType, remaining: item.powerType === 'magnet' ? 8 : 6, charges: 1 };
      burst(run, item.x, item.y, '#83f1fa', 18);
      events.push({ type: 'powerup', power: item.powerType });
    }
  });
  run.collectibles = run.collectibles.filter(item => !item.collected && item.x > -30);

  run.particles.forEach(particle => {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= Math.exp(-2.2 * dt);
    particle.vy *= Math.exp(-2.2 * dt);
    particle.life -= dt;
  });
  run.particles = run.particles.filter(particle => particle.life > 0);
  run.shake = Math.max(0, run.shake - dt * 18);
  return events;
}

function drawBackground(context, run, width, height, time, reducedMotion) {
  context.fillStyle = '#040713';
  context.fillRect(0, 0, width, height);
  drawPixelNebula(context, width, height, reducedMotion ? 0 : time, 7, reducedMotion ? 0 : 1);

  run.starfield.forEach(star => {
    const parallax = reducedMotion ? 0 : run.elapsed * (9 + star.depth * 28);
    const x = ((star.x - parallax) % width + width) % width;
    const shimmer = 0.42 + (Math.sin(time * 0.0014 + star.twinkle) + 1) * 0.23;
    context.globalAlpha = shimmer;
    context.fillStyle = star.color;
    const size = Math.max(1, Math.round(star.radius * 1.5));
    context.fillRect(Math.round(x), Math.round(star.y), size, size);
    if (star.depth > 0.87) {
      context.globalAlpha = shimmer * 0.35;
      context.fillRect(Math.round(x - 3), Math.round(star.y), 7, 1);
      context.fillRect(Math.round(x), Math.round(star.y - 3), 1, 7);
    }
  });
  context.globalAlpha = 1;

  const shootingPhase = run.elapsed % 9;
  if (shootingPhase < 0.34 && !reducedMotion) {
    const progress = shootingPhase / 0.34;
    const x = width * (0.92 - progress * 0.47);
    const y = height * (0.16 + progress * 0.22);
    context.fillStyle = '#739dcc';
    for (let index = 0; index < 6; index++) {
      context.globalAlpha = 1 - index / 7;
      context.fillRect(Math.round(x - index * 7), Math.round(y - index * 4), 3, 3);
    }
    context.globalAlpha = 1;
  }
}

function drawAsteroid(context, asteroid) {
  drawPixelRock(context, asteroid.x, asteroid.y, asteroid.radius, asteroid.rotation, asteroid.seed);
}

function drawShip(context, x, y, roll, time, invulnerable) {
  context.save();
  context.translate(x, y);
  context.rotate(roll);
  const flicker = 0.78 + (Math.sin(time * 0.025) + 1) * 0.14;
  drawPixelSprite(context, PLAYER_SPRITE, 0, 0, 3, {
    ...PLAYER_COLORS,
    E: flicker > 0.9 ? '#67faff' : '#308cff'
  });
  if (invulnerable > 0) {
    context.globalAlpha = 0.35 + (Math.sin(time * 0.035) + 1) * 0.2;
    context.strokeStyle = '#dffcff';
    context.lineWidth = 1;
    context.strokeRect(-33, -24, 66, 48);
  }
  context.restore();
}

function drawCollectible(context, item, time) {
  const bob = Math.sin(item.phase + time * 0.003) * 3;
  const y = item.y + bob;
  const scale = Math.max(2, Math.round(item.radius / 4));
  context.save();
  const color = item.type === 'star' ? '#ffd770' : item.type === 'gem' ? '#5adfff' : '#7de9ff';
  context.shadowColor = color;
  context.shadowBlur = arcadePixelGlow(16);
  if (item.type === 'star') {
    drawPixelSprite(context, ['...Y...', '..YYY..', 'YYYYYYY', '.YYYYY.', '..YYY..', '..Y.Y..', '..Y.Y..'], item.x, y, scale, { Y: color, '.': null });
  } else if (item.type === 'gem') {
    drawPixelSprite(context, ['...C...', '..CCC..', '.CCWCC.', 'CCWWWWC', '.CCWWC.', '..CCC..', '..C.C..'], item.x, y, scale, { C: color, W: '#eaffff' });
  } else {
    drawPixelSprite(context, ['..CCC..', '.CCWCC.', 'CCWWWWC', 'CCWWWWC', '.CCWCC.', '..CCC..'], item.x, y, scale, { C: color, W: '#f2ffff' });
  }
  context.restore();
}

function drawPower(context, run, time) {
  if (!run.power) return;
  const { player, power } = run;
  const colors = { shield: '#83eaff', slow: '#b7a4ff', magnet: '#ff9bd1' };
  const color = colors[power.type];
  context.save();
  context.globalAlpha = 0.38 + Math.sin(time * 0.008) * 0.12;
  context.strokeStyle = color;
  context.lineWidth = power.type === 'shield' ? 2 : 1.5;
  context.shadowColor = color;
  context.shadowBlur = arcadePixelGlow(17);
  const radius = power.type === 'magnet' ? 47 : 31;
  context.beginPath();
  context.arc(player.x, player.y, radius + Math.sin(time * 0.004) * 2, 0, TAU);
  context.stroke();
  if (power.type === 'magnet') {
    context.beginPath();
    context.arc(player.x, player.y, radius - 7, 0, TAU);
    context.stroke();
  }
  context.restore();
}

export function drawStarDrift(context, run, width, height, time, reducedMotion = false) {
  context.clearRect(0, 0, width, height);
  drawBackground(context, run, width, height, time, reducedMotion);

  context.save();
  if (run.shake > 0) {
    context.translate(Math.sin(time * 0.07) * run.shake, Math.cos(time * 0.09) * run.shake * 0.55);
  }
  run.collectibles.forEach(item => drawCollectible(context, item, time));
  run.asteroids.forEach(asteroid => drawAsteroid(context, asteroid));
  run.particles.forEach(particle => {
    context.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
    context.fillStyle = particle.color;
    const size = Math.max(2, Math.round(particle.radius * 1.5));
    context.fillRect(Math.round(particle.x / 2) * 2, Math.round(particle.y / 2) * 2, size, size);
  });
  context.globalAlpha = 1;
  context.shadowBlur = 0;
  drawPower(context, run, time);
  drawShip(context, run.player.x, run.player.y, run.player.roll, time, run.player.invulnerable);
  context.restore();
}
