import { arcadePixelGlow } from './arcadePixelCanvas';
import { drawPixelNebula, drawPixelSprite } from './arcadePixelArt';

const TAU = Math.PI * 2;
const MAX_PARTICLES = 180;
const ALIEN_SPRITES = {
  small: [
    '....gggg....',
    '..gggggggg..',
    '..ggghhhgg..',
    'gggggggggggg',
    'gggdeeeegggg',
    '..gggggggg..',
    '.gg..gg..gg.',
    '..gg......gg'
  ],
  armored: [
    '....bbbb....',
    '..bbbbbbbb..',
    '.bbbhhhbbb..',
    'bbbbccccbbbb',
    'bbddccccddbb',
    '..bbccbbcc..',
    '.bb..bb..bb.',
    'bb........bb'
  ],
  ufo: [
    '....oooo....',
    '..oooooooo..',
    '.oooccccooo.',
    'oooooooooooo',
    'ooooddddoooo',
    '..oo....oo..',
    '.oo......oo.',
    '..oo......oo'
  ]
};
const ALIEN_COLORS = {
  small: { g: '#49e45e', d: '#173a38', h: '#b5ff84', e: '#102d24' },
  armored: { b: '#8f68f2', c: '#55dfff', d: '#252247', h: '#e1c4ff' },
  ufo: { o: '#ff9e43', c: '#ffe071', d: '#713d35', h: '#fff3a0' }
};
const POWERUPS = ['shield', 'rapid', 'triple', 'life'];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const rand = (min, max) => min + Math.random() * (max - min);

function createFormation(run) {
  if (run.level >= 10) {
    run.boss = {
      x: run.width + 90,
      y: run.height * 0.28,
      health: 140,
      maxHealth: 140,
      fireTimer: 1.2,
      phase: 0,
      entered: false
    };
    run.aliens = [];
    return;
  }
  run.boss = null;
  const rows = Math.min(7, 3 + Math.floor((run.level - 1) / 2));
  const columns = Math.min(9, 5 + Math.floor((run.level - 1) / 2));
  const spacingX = Math.min(43, (run.width - 44) / columns);
  const spacingY = Math.min(43, (run.height - 180) / rows);
  const formationWidth = (columns - 1) * spacingX + 30;
  const special = run.level === 5;
  const aliens = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      if (special && Math.abs(column - (columns - 1) / 2) > row + 1) continue;
      let type = 'small';
      if (run.level >= 2 && (row + column) % 4 === 0) type = 'armored';
      if (run.level >= 3 && (row * 2 + column) % 7 === 0) type = 'ufo';
      const hp = type === 'armored' ? Math.min(4, 2 + Math.floor(run.level / 4)) : 1;
      aliens.push({
        column,
        row,
        type,
        hp,
        maxHp: hp,
        points: type === 'small' ? 10 : type === 'armored' ? 30 : 50,
        phase: Math.random() * TAU,
        alive: true,
        x: 0,
        y: 0
      });
    }
  }
  run.formation = {
    x: Math.max(12, (run.width - formationWidth) / 2),
    y: 68,
    columns,
    rows,
    spacingX,
    spacingY,
    width: formationWidth,
    direction: 1,
    speed: 24 + run.level * 8 + (special ? 12 : 0)
  };
  run.aliens = aliens;
  positionAliens(run, 0);
}

function positionAliens(run, time) {
  if (!run.formation) return;
  run.aliens.forEach(alien => {
    alien.x = run.formation.x + alien.column * run.formation.spacingX;
    alien.y = run.formation.y + alien.row * run.formation.spacingY;
    if (alien.type === 'ufo') {
      alien.x += Math.sin(time * 1.7 + alien.phase) * 7;
      alien.y += Math.sin(time * 2.4 + alien.phase) * 9;
    }
  });
}

export function createAlienInvasionRun(width, height) {
  const run = {
    width,
    height,
    level: 1,
    score: 0,
    lives: 3,
    aliens: [],
    formation: null,
    player: { x: width / 2, y: height - 46, radius: 24, speed: 400, fireTimer: 0, invulnerable: 0 },
    playerShots: [],
    enemyShots: [],
    powerups: [],
    particles: [],
    stars: Array.from({ length: 130 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      depth: 0.25 + Math.random() * 0.75,
      size: Math.random() < 0.2 ? 2 : 1,
      phase: Math.random() * TAU
    })),
    power: null,
    powerSpawnTimer: rand(9, 14),
    enemyFireTimer: 1.4,
    waveTimer: 0,
    elapsed: 0,
    shake: 0,
    boss: null,
    ended: false,
    won: false
  };
  createFormation(run);
  return run;
}

export function resizeAlienInvasionRun(run, width, height) {
  const ratioX = width / Math.max(1, run.width);
  const ratioY = height / Math.max(1, run.height);
  run.player.x *= ratioX;
  run.player.y = height - (run.height - run.player.y) * ratioY;
  run.width = width;
  run.height = height;
  run.player.x = clamp(run.player.x, run.player.radius + 3, width - run.player.radius - 3);
  run.player.y = height - 46;
  run.stars.forEach(star => {
    star.x *= ratioX;
    star.y *= ratioY;
  });
  if (run.formation) {
    const formationWidth = run.formation.width;
    run.formation.x = clamp(run.formation.x * ratioX, 12, Math.max(12, width - formationWidth - 12));
  }
  if (run.boss) {
    run.boss.x = Math.min(run.boss.x * ratioX, width - 85);
    run.boss.y *= ratioY;
  }
}

function burst(run, x, y, color, count = 14, speedScale = 1) {
  const openSlots = Math.max(0, MAX_PARTICLES - run.particles.length);
  for (let index = 0; index < Math.min(count, openSlots); index++) {
    const angle = Math.random() * TAU;
    const speed = rand(45, 210) * speedScale;
    const life = rand(0.3, 0.85);
    run.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: rand(1.2, 3.2),
      color,
      life,
      maxLife: life
    });
  }
}

function firePlayer(run, triple) {
  const { x, y } = run.player;
  const angles = triple ? [-0.2, 0, 0.2] : [0];
  angles.forEach(angle => {
    run.playerShots.push({
      x, y: y - 20,
      vx: Math.sin(angle) * 130,
      vy: -590,
      radius: 4,
      life: 1.4
    });
  });
}

function fireEnemy(run, alien, count = 1, speed = 180) {
  const dx = run.player.x - alien.x;
  const dy = run.player.y - alien.y;
  const base = Math.atan2(dy, dx);
  for (let index = 0; index < count; index++) {
    const spread = count === 1 ? 0 : (index - (count - 1) / 2) * 0.2;
    const angle = base + spread + (alien.type === 'ufo' ? Math.sin(run.elapsed * 3 + alien.phase) * 0.12 : 0);
    run.enemyShots.push({
      x: alien.x,
      y: alien.y + 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 4,
      life: 5,
      color: alien.type === 'armored' ? '#b293ff' : '#ff7793'
    });
  }
}

function spawnPowerup(run, x = rand(30, run.width - 30), y = -20) {
  let type = POWERUPS[Math.floor(Math.random() * POWERUPS.length)];
  if (type === 'life' && run.lives >= 5) type = POWERUPS[Math.floor(Math.random() * 3)];
  run.powerups.push({ type, x, y, vy: 90, phase: Math.random() * TAU, radius: 12 });
}

function activatePower(run, type) {
  if (type === 'life') {
    run.lives = Math.min(5, run.lives + 1);
    return;
  }
  run.power = { type, remaining: type === 'shield' ? 7 : 8 };
}

function damagePlayer(run, events) {
  const player = run.player;
  if (player.invulnerable > 0) return;
  if (run.power?.type === 'shield') {
    run.power = null;
    player.invulnerable = 0.8;
    run.shake = 5;
    burst(run, player.x, player.y, '#7cecff', 20);
    events.push({ type: 'shield-hit' });
    return;
  }
  run.lives -= 1;
  player.invulnerable = 1.4;
  run.shake = 8;
  burst(run, player.x, player.y, '#ff668b', 22);
  events.push({ type: 'player-hit', lives: run.lives });
  if (run.lives <= 0) {
    run.ended = true;
    events.push({ type: 'gameover' });
  }
}

function hitAlien(run, alien, events) {
  alien.hp -= 1;
  burst(run, alien.x, alien.y, alien.type === 'small' ? '#70ff82' : alien.type === 'ufo' ? '#ffc06f' : '#9d8aff', 5, 0.5);
  if (alien.hp > 0) return;
  alien.alive = false;
  run.score += alien.points;
  burst(run, alien.x, alien.y, alien.type === 'small' ? '#70ff82' : alien.type === 'ufo' ? '#ffc06f' : '#9d8aff', 18);
  events.push({ type: 'alien-destroyed', score: run.score });
  if (Math.random() < 0.09 && run.powerups.length < 2) spawnPowerup(run, alien.x, alien.y);
}

function updateBoss(run, dt, events) {
  const boss = run.boss;
  if (!boss) return;
  boss.phase += dt;
  if (!boss.entered) {
    boss.x -= 100 * dt;
    if (boss.x <= run.width - 110) {
      boss.x = run.width - 110;
      boss.entered = true;
      events.push({ type: 'boss-enter' });
    }
  } else {
    boss.x = run.width - 110 + Math.sin(boss.phase * 0.72) * Math.min(100, run.width * 0.12);
    boss.y = run.height * 0.22 + Math.sin(boss.phase * 1.3) * Math.min(65, run.height * 0.11);
    boss.fireTimer -= dt;
    if (boss.fireTimer <= 0) {
      const volleys = boss.health < boss.maxHealth * 0.4 ? 7 : 5;
      const speed = 205 + Math.floor(run.level * 2);
      for (let index = 0; index < volleys; index++) {
        const angle = 0.35 + (index / Math.max(1, volleys - 1)) * 2.45;
        run.enemyShots.push({
          x: boss.x - 55,
          y: boss.y + 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 5,
          life: 5,
          color: '#ff4f8d'
        });
      }
      boss.fireTimer = boss.health < boss.maxHealth * 0.4 ? 0.72 : 1.08;
      events.push({ type: 'boss-fire' });
    }
  }
}

function nextLevel(run, events) {
  if (run.level >= 10) return;
  run.level += 1;
  run.waveTimer = 1.25;
  run.aliens = [];
  run.formation = null;
  run.enemyShots.length = 0;
  events.push({ type: 'level', level: run.level });
}

export function updateAlienInvasionRun(run, delta, controls) {
  if (run.ended || run.won) return [];
  const dt = Math.min(delta, 0.04);
  const events = [];
  const player = run.player;
  run.elapsed += dt;
  run.shake = Math.max(0, run.shake - dt * 18);
  player.invulnerable = Math.max(0, player.invulnerable - dt);
  if (run.power) {
    run.power.remaining -= dt;
    if (run.power.remaining <= 0) run.power = null;
  }

  player.x += (Number(controls.right) - Number(controls.left)) * player.speed * dt;
  player.x = clamp(player.x, player.radius + 3, run.width - player.radius - 3);
  player.fireTimer -= dt;
  if (controls.shoot && player.fireTimer <= 0) {
    firePlayer(run, run.power?.type === 'triple');
    player.fireTimer = run.power?.type === 'rapid' ? 0.11 : 0.25;
    events.push({ type: 'shoot' });
  }

  if (run.waveTimer > 0) {
    run.waveTimer -= dt;
    if (run.waveTimer <= 0) createFormation(run);
  }
  if (run.formation) {
    const formation = run.formation;
    const dx = formation.direction * formation.speed * dt;
    const nextX = formation.x + dx;
    if (nextX < 12 || nextX + formation.width > run.width - 12) {
      formation.direction *= -1;
      formation.y += 15;
      formation.speed += 4 + run.level * 0.8;
    } else {
      formation.x = nextX;
    }
    positionAliens(run, run.elapsed);
    if (run.aliens.length && run.aliens.every(alien => !alien.alive)) nextLevel(run, events);

    run.enemyFireTimer -= dt;
    if (run.enemyFireTimer <= 0 && run.aliens.some(alien => alien.alive)) {
      const living = run.aliens.filter(alien => alien.alive);
      const shooter = living[Math.floor(Math.random() * living.length)];
      const count = run.level >= 6 && shooter.type === 'armored' ? 3 : 1;
      fireEnemy(run, shooter, count, 150 + run.level * 10);
      run.enemyFireTimer = Math.max(0.48, rand(1.5, 2.4) - run.level * 0.09);
    }
    const invasionLine = player.y - 26;
    if (run.aliens.some(alien => alien.alive && alien.y + 16 >= invasionLine)) {
      run.ended = true;
      events.push({ type: 'gameover', reason: 'invasion' });
    }
  }

  updateBoss(run, dt, events);
  run.powerSpawnTimer -= dt;
  if (run.powerSpawnTimer <= 0 && run.powerups.length < 2) {
    spawnPowerup(run);
    run.powerSpawnTimer = Math.max(8, rand(13, 19) - run.level * 0.35);
  }

  run.playerShots.forEach(shot => {
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.life -= dt;
    if (run.boss?.entered && Math.abs(shot.x - run.boss.x) < 70 && Math.abs(shot.y - run.boss.y) < 46) {
      shot.hit = true;
      run.boss.health -= 1;
      run.boss.hitFlash = 0.08;
      burst(run, shot.x, shot.y, '#9ff9ff', 3, 0.45);
      if (run.boss.health <= 0) {
        run.boss.health = 0;
        run.won = true;
        run.score += 1000;
        burst(run, run.boss.x, run.boss.y, '#db71ff', 80, 1.7);
        events.push({ type: 'victory', score: run.score });
      }
    } else if (!run.boss) {
      const alien = run.aliens.find(item => item.alive && Math.abs(shot.x - item.x) < 15 && Math.abs(shot.y - item.y) < 13);
      if (alien) {
        shot.hit = true;
        hitAlien(run, alien, events);
      }
    }
  });
  run.playerShots = run.playerShots.filter(shot => !shot.hit && shot.life > 0 && shot.y > -20);

  run.enemyShots.forEach(shot => {
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.life -= dt;
    if (Math.hypot(player.x - shot.x, player.y - shot.y) < player.radius + shot.radius) {
      shot.hit = true;
      damagePlayer(run, events);
    }
  });
  run.enemyShots = run.enemyShots.filter(shot => !shot.hit && shot.life > 0 && shot.y < run.height + 20 && shot.x > -20 && shot.x < run.width + 20);

  run.powerups.forEach(powerup => {
    powerup.y += powerup.vy * dt;
    powerup.phase += dt * 3;
    if (Math.hypot(player.x - powerup.x, player.y - powerup.y) < player.radius + powerup.radius) {
      powerup.collected = true;
      activatePower(run, powerup.type);
      events.push({ type: 'powerup', power: powerup.type });
      burst(run, powerup.x, powerup.y, '#8eefff', 20);
    }
  });
  run.powerups = run.powerups.filter(powerup => !powerup.collected && powerup.y < run.height + 24);

  run.particles.forEach(particle => {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.life -= dt;
  });
  run.particles = run.particles.filter(particle => particle.life > 0);
  return events;
}

export function drawAlienInvasion(context, run, width, height, time, showActors = true) {
  context.clearRect(0, 0, width, height);
  context.fillStyle = '#040713';
  context.fillRect(0, 0, width, height);
  drawPixelNebula(context, width, height, time, 11, 1);

  run.stars.forEach(star => {
    const alpha = 0.24 + (Math.sin(time * 0.0015 * star.depth + star.phase) + 1) * 0.32;
    context.globalAlpha = alpha;
    context.fillStyle = star.depth > 0.7 ? '#b6faff' : '#d7e5ff';
    context.fillRect(star.x, star.y, star.size, star.size);
  });
  context.globalAlpha = 1;
  if (!showActors) return;

  context.save();
  if (run.shake > 0) context.translate((Math.random() - 0.5) * run.shake, (Math.random() - 0.5) * run.shake);
  run.aliens.forEach(alien => {
    if (alien.alive) drawAlien(context, alien, time);
  });
  run.playerShots.forEach(shot => drawBolt(context, shot.x, shot.y, '#77f9ff', -1));
  run.enemyShots.forEach(shot => drawBolt(context, shot.x, shot.y, shot.color, 1));
  run.powerups.forEach(powerup => drawPowerup(context, powerup, time));
  if (run.boss) drawBoss(context, run.boss, time);
  run.particles.forEach(particle => {
    context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    context.fillStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = arcadePixelGlow(10);
    context.fillRect(particle.x, particle.y, particle.radius * 1.5, particle.radius * 1.5);
  });
  context.globalAlpha = 1;
  context.shadowBlur = 0;
  drawPlayer(context, run.player, run.power, time);
  context.restore();
}

function drawAlien(context, alien, time) {
  const size = alien.type === 'armored' ? 34 : alien.type === 'ufo' ? 31 : 28;
  const sprite = ALIEN_SPRITES[alien.type];
  const columns = Math.max(...sprite.map(row => row.length));
  const colors = ALIEN_COLORS[alien.type];
  const color = alien.type === 'small' ? '#73ff7f' : alien.type === 'armored' ? '#a58aff' : '#ffac57';
  context.save();
  context.translate(alien.x, alien.y + (alien.type === 'ufo' ? Math.sin(time * 0.003 + alien.phase) * 2 : 0));
  context.shadowColor = color;
  context.shadowBlur = arcadePixelGlow(16);
  drawPixelSprite(context, sprite, 0, 0, size / columns, colors);
  context.shadowBlur = 0;
  if (alien.type === 'armored' && alien.hp < alien.maxHp) {
    context.fillStyle = 'rgba(255,255,255,.82)';
    context.fillRect(-size * 0.36, -size * 0.58, size * 0.72 * (alien.hp / alien.maxHp), 2);
  }
  context.restore();
}

function drawPlayer(context, player, power, time) {
  context.save();
  context.translate(player.x, player.y);
  if (player.invulnerable > 0 && Math.floor(time / 90) % 2) context.globalAlpha = 0.45;
  context.shadowColor = '#47eaff';
  context.shadowBlur = arcadePixelGlow(14);
  const flameLength = 5 + Math.floor((Math.sin(time * 0.025) + 1) * 2);
  context.fillStyle = '#ffb84d';
  context.fillRect(-11, 14, 5, 4);
  context.fillRect(6, 14, 5, 4);
  context.fillStyle = '#4feaff';
  context.fillRect(-9, 18, 2, flameLength);
  context.fillRect(8, 18, 2, flameLength);
  context.shadowBlur = 0;
  drawPixelSprite(context, [
    '......w......',
    '.....wcw.....',
    '.....ccc.....',
    '....ccccc....',
    '...ccbbbcc...',
    '..ccbbbbbcc..',
    '.ccbbbbbbbcc.',
    'ccbbbbbbbbbcc',
    'ccbbbgggbbbcc',
    '...ppppppp...'
  ], 0, -2, 48 / 13, {
    c: '#58edff',
    b: '#344e9b',
    w: '#e5ffff',
    g: '#298fd7',
    p: '#e85e76'
  });
  if (power?.type === 'shield') {
    context.strokeStyle = `rgba(94, 224, 255, ${0.5 + Math.sin(time * 0.008) * 0.2})`;
    context.lineWidth = 2;
    context.shadowColor = '#61ddff';
    context.shadowBlur = arcadePixelGlow(14);
    context.beginPath();
    context.arc(0, 0, 31, 0, TAU);
    context.stroke();
  }
  context.restore();
}

function drawBolt(context, x, y, color, direction) {
  context.save();
  context.fillStyle = color;
  context.shadowColor = color;
  context.shadowBlur = arcadePixelGlow(14);
  context.fillRect(x - 2, y + (direction < 0 ? -10 : 0), 4, 10);
  context.fillStyle = '#f1ffff';
  context.fillRect(x - 1, y + (direction < 0 ? -8 : 2), 2, 5);
  context.restore();
}

function drawPowerup(context, powerup, time) {
  const color = {
    shield: '#68dbff',
    rapid: '#ff9c64',
    triple: '#d99aff',
    life: '#ff7190'
  }[powerup.type];
  const letter = { shield: 'S', rapid: 'R', triple: 'T', life: '+' }[powerup.type];
  const pulse = 1 + Math.sin(time * 0.006 + powerup.phase) * 0.1;
  context.save();
  context.translate(powerup.x, powerup.y);
  context.scale(pulse, pulse);
  context.fillStyle = 'rgba(8, 17, 35, .9)';
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.shadowColor = color;
  context.shadowBlur = arcadePixelGlow(17);
  context.beginPath();
  context.rect(-11, -11, 22, 22);
  context.fill();
  context.stroke();
  context.shadowBlur = 0;
  context.fillStyle = color;
  context.font = 'bold 14px monospace';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(letter, 0, 1);
  context.restore();
}

function drawBoss(context, boss, time) {
  context.save();
  context.translate(boss.x, boss.y);
  const body = [
    '...........MMM...........',
    '........MMMMMMMMM........',
    '.....MMMMMMMMMMMMMMM.....',
    '..MMMMMMMMMMMMMMMMMMMMM..',
    '.DDDDDDDDLLLLLLLDDDDDDDD.',
    'DDDDDDDLLLLCCCLLLLDDDDDDD',
    'DDDDDDDDDDRRRDDDDDDDDDDDD',
    '..MMMMMMMMMMMMMMMMMMMMM..',
    '...MMM.....MMM.....MMM...'
  ];
  drawPixelSprite(context, body, 0, 0, 6, {
    M: '#566879',
    D: '#242c3a',
    L: '#91a4b0',
    C: '#55e6f4',
    R: Math.sin(time * 0.006) > 0 ? '#ff6680' : '#c53b64'
  });
  context.shadowColor = '#73f4ff';
  context.shadowBlur = arcadePixelGlow(12);
  context.fillStyle = '#66e8f4';
  context.fillRect(-58, 24, 10, 7);
  context.fillRect(48, 24, 10, 7);
  context.restore();
}
