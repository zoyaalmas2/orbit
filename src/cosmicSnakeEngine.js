import { arcadePixelGlow } from './arcadePixelCanvas';
import { drawPixelNebula, drawPixelSprite } from './arcadePixelArt';

const TAU = Math.PI * 2;
const COLUMNS = 24;
const ROWS = 16;
const MAX_PARTICLES = 100;
const PLANETS = [
  { name: 'EARTH', sprite: ['..bbbb..', '.bbGGgb.', 'bbGGGgbb', 'bBBbGGbb', 'bBBBBBbb', '.bBBBBb.', '..bbbb..', '...bb...'] },
  { name: 'MARS', sprite: ['..rrrr..', '.rroorr.', 'rroorrrr', 'rroorrrr', 'rrrorrrr', '.rrrrrr.', '..rrrr..', '...rr...'] },
  { name: 'SATURN', sprite: ['..yyyy..', '.yyyyyy.', 'yyyooyyy', 'yyoooyyy', 'yyyyyyyy', '.yyyyyy.', '..yyyy..', '...yy...'] },
  { name: 'NEPTUNE', sprite: ['..dddd..', '.ddccdd.', 'ddccccdd', 'dccddcdd', 'ddccccdd', '.dddddd.', '..dddd..', '...dd...'] },
  { name: 'JUPITER', sprite: ['..oooo..', '.ooccco.', 'ooccccoo', 'ooocccoo', 'occcoooo', '.oooooo.', '..oooo..', '...oo...'] },
  { name: 'VIOLET', sprite: ['..pppp..', '.ppllpp.', 'pplllppp', 'pplppppp', 'ppppplpp', '.pppppp.', '..pppp..', '...pp...'] }
];
const COLORS = {
  b: '#1679bd', B: '#0f4e8d', G: '#69ce69', g: '#a2ed79',
  r: '#c74734', o: '#f18548', y: '#e9bd50', d: '#2455c7',
  c: '#5d9fff', O: '#ed8e44', l: '#e7a9ff', p: '#9e55e9'
};
const SNAKE_HEAD_SPRITE = [
  '..ddddd.',
  '.dgggggd',
  'dggggggd',
  'dggghggd',
  'dgmggggd',
  'dggggggd',
  '.dggggd.',
  '..dddd..'
];
const SNAKE_BODY_SPRITE = [
  '..dddd..',
  '.dggggd.',
  'dggggggd',
  'dggghggd',
  'dggggggd',
  'dgmggggd',
  '.dggggd.',
  '..dddd..'
];
const SNAKE_COLORS = { d: '#18713d', g: '#48d45b', m: '#36bd51', h: '#a9ff79' };
const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

const opposite = (first, second) => first.x + second.x === 0 && first.y + second.y === 0;
const randomInt = max => Math.floor(Math.random() * max);

function spawnPlanet(run) {
  const occupied = new Set(run.snake.map(segment => `${segment.x},${segment.y}`));
  const free = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLUMNS; x++) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (!free.length) return null;
  const position = free[randomInt(free.length)];
  const rare = Math.random() < 0.07;
  const planet = PLANETS[randomInt(PLANETS.length)];
  return {
    ...position,
    name: rare ? 'GOLDEN' : planet.name,
    sprite: rare ? ['..yyyy..', '.yywwyy.', 'yywyywyy', 'ywywwywy', 'yywyywyy', '.yywyyy.', '..yyyy..', '...yy...'] : planet.sprite,
    rare,
    phase: Math.random() * TAU
  };
}

export function createCosmicSnakeRun(width, height) {
  const startX = Math.floor(COLUMNS / 2);
  const startY = Math.floor(ROWS / 2);
  const run = {
    width,
    height,
    columns: COLUMNS,
    rows: ROWS,
    snake: [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY }
    ],
    direction: DIRECTIONS.right,
    queuedDirection: DIRECTIONS.right,
    score: 0,
    eaten: 0,
    accumulator: 0,
    elapsed: 0,
    stars: Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() < 0.2 ? 2 : 1,
      phase: Math.random() * TAU
    })),
    particles: [],
    popups: [],
    planet: null,
    ended: false,
    won: false,
    shake: 0
  };
  run.planet = spawnPlanet(run);
  return run;
}

export function queueCosmicSnakeDirection(run, name) {
  const next = DIRECTIONS[name];
  if (!next || run.ended || run.won || run.queuedDirection !== run.direction) return false;
  if (opposite(run.direction, next)) return false;
  run.queuedDirection = next;
  return true;
}

function addBurst(run, x, y, color, count) {
  const available = Math.max(0, MAX_PARTICLES - run.particles.length);
  for (let index = 0; index < Math.min(count, available); index++) {
    const angle = Math.random() * TAU;
    const speed = 0.6 + Math.random() * 1.8;
    const life = 0.35 + Math.random() * 0.4;
    run.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life,
      maxLife: life,
      color,
      size: 2 + Math.random() * 2
    });
  }
}

function moveSnake(run, events) {
  run.direction = run.queuedDirection;
  const head = run.snake[0];
  const next = { x: head.x + run.direction.x, y: head.y + run.direction.y };
  const eating = next.x === run.planet.x && next.y === run.planet.y;
  const bodyLength = eating ? run.snake.length : run.snake.length - 1;
  const hitsBody = run.snake.slice(0, bodyLength).some(segment => segment.x === next.x && segment.y === next.y);
  if (next.x < 0 || next.x >= COLUMNS || next.y < 0 || next.y >= ROWS || hitsBody) {
    run.ended = true;
    events.push({ type: 'gameover' });
    return;
  }
  run.snake.unshift(next);
  if (eating) {
    run.score += run.planet.rare ? 50 : 10;
    run.eaten += 1;
    run.popups.push({ text: run.planet.rare ? '+50' : '+10', x: next.x, y: next.y, life: 0.75 });
    addBurst(run, next.x, next.y, run.planet.rare ? '#ffe580' : '#9bffc8', 16);
    events.push({ type: 'planet', rare: run.planet.rare, score: run.score, eaten: run.eaten });
    run.planet = spawnPlanet(run);
    if (!run.planet) {
      run.won = true;
      events.push({ type: 'victory' });
    }
  } else {
    run.snake.pop();
  }
}

export function updateCosmicSnakeRun(run, delta, speed = 'normal') {
  if (run.ended || run.won) return [];
  const speedScale = { easy: 1.22, normal: 1, fast: 0.82 }[speed] || 1;
  const baseStep = 0.145 * speedScale;
  const interval = Math.max(0.074, baseStep * Math.pow(0.93, Math.floor(run.eaten / 5)));
  const dt = Math.min(delta, 0.1);
  run.elapsed += dt;
  run.accumulator += dt;
  run.shake = Math.max(0, run.shake - dt * 18);

  run.particles.forEach(particle => {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.life -= dt;
  });
  run.particles = run.particles.filter(particle => particle.life > 0);
  run.popups.forEach(popup => { popup.life -= dt; });
  run.popups = run.popups.filter(popup => popup.life > 0);

  const events = [];
  let steps = 0;
  while (run.accumulator >= interval && steps < 4 && !run.ended && !run.won) {
    run.accumulator -= interval;
    moveSnake(run, events);
    steps++;
  }
  return events;
}

export function drawCosmicSnake(context, run, width, height, time, darkTheme = true, showBoard = true) {
  context.clearRect(0, 0, width, height);
  context.fillStyle = darkTheme ? '#040713' : '#10172d';
  context.fillRect(0, 0, width, height);
  if (darkTheme) drawPixelNebula(context, width, height, time, 17, 1);

  run.stars.forEach(star => {
    const twinkle = 0.3 + (Math.sin(time * 0.0014 + star.phase) + 1) * 0.32;
    context.globalAlpha = twinkle;
    context.fillStyle = star.size > 1 ? '#bdeaff' : '#dfe9ff';
    context.fillRect(star.x * width, star.y * height, star.size, star.size);
  });
  context.globalAlpha = 1;

  if (darkTheme) {
    const nebula = context.createRadialGradient(width * 0.78, height * 0.24, 4, width * 0.78, height * 0.24, width * 0.56);
    nebula.addColorStop(0, 'rgba(80, 52, 150, 0.12)');
    nebula.addColorStop(1, 'rgba(28, 54, 118, 0)');
    context.fillStyle = nebula;
    context.fillRect(0, 0, width, height);
  }

  if (!showBoard) return;

  const cell = Math.min((width - 34) / COLUMNS, (height - 110) / ROWS);
  const boardWidth = cell * COLUMNS;
  const boardHeight = cell * ROWS;
  const boardX = (width - boardWidth) / 2;
  const boardY = (height - boardHeight) / 2 + 23;
  context.fillStyle = 'rgba(5, 9, 20, 0.74)';
  context.fillRect(boardX, boardY, boardWidth, boardHeight);
  context.strokeStyle = 'rgba(104, 119, 190, 0.19)';
  context.lineWidth = 1;
  context.beginPath();
  for (let x = 0; x <= COLUMNS; x++) {
    const position = Math.round(boardX + x * cell) + 0.5;
    context.moveTo(position, boardY);
    context.lineTo(position, boardY + boardHeight);
  }
  for (let y = 0; y <= ROWS; y++) {
    const position = Math.round(boardY + y * cell) + 0.5;
    context.moveTo(boardX, position);
    context.lineTo(boardX + boardWidth, position);
  }
  context.stroke();
  context.strokeStyle = 'rgba(142, 177, 235, 0.38)';
  context.strokeRect(boardX, boardY, boardWidth, boardHeight);

  if (run.shake > 0) {
    context.save();
    context.translate((Math.random() - 0.5) * run.shake, (Math.random() - 0.5) * run.shake);
  }
  if (run.planet) drawPlanet(context, run.planet, boardX, boardY, cell, time);
  drawSnakeBody(context, run.snake, boardX, boardY, cell);
  drawSnakeHead(context, run.snake[0], run.direction, boardX, boardY, cell);
  context.shadowBlur = 0;

  run.particles.forEach(particle => {
    context.globalAlpha = particle.life / particle.maxLife;
    context.fillStyle = particle.color;
    context.fillRect(boardX + particle.x * cell, boardY + particle.y * cell, particle.size, particle.size);
  });
  context.globalAlpha = 1;
  run.popups.forEach(popup => {
    context.globalAlpha = Math.min(1, popup.life * 1.5);
    context.fillStyle = '#fff2aa';
    context.font = `bold ${Math.max(10, cell * 0.55)}px monospace`;
    context.textAlign = 'center';
    context.fillText(popup.text, boardX + (popup.x + 0.5) * cell, boardY + (popup.y + 0.18 - (0.75 - popup.life)) * cell);
  });
  context.globalAlpha = 1;
  if (run.shake > 0) context.restore();
}

function drawSnakeBody(context, snake, boardX, boardY, cell) {
  if (snake.length < 2) return;
  const centers = snake.map(segment => ({
    x: boardX + (segment.x + 0.5) * cell,
    y: boardY + (segment.y + 0.5) * cell
  }));
  const width = Math.round(cell * 0.8);
  context.save();
  context.shadowColor = '#48ed69';
  context.shadowBlur = arcadePixelGlow(6);
  context.fillStyle = '#39c95a';
  for (let index = 1; index < centers.length; index++) {
    const previous = centers[index - 1];
    const current = centers[index];
    if (previous.x !== current.x) {
      context.fillRect(Math.min(previous.x, current.x), current.y - width / 2, Math.abs(previous.x - current.x), width);
    } else {
      context.fillRect(current.x - width / 2, Math.min(previous.y, current.y), width, Math.abs(previous.y - current.y));
    }
  }
  context.shadowBlur = 0;
  snake.slice(1).forEach((segment, offset) => {
    const centerX = boardX + (segment.x + 0.5) * cell;
    const centerY = boardY + (segment.y + 0.5) * cell;
    const size = cell * 0.88;
    const colors = {
      ...SNAKE_COLORS,
      g: offset < 2 ? '#5bea59' : SNAKE_COLORS.g
    };
    context.shadowColor = '#48ed69';
    context.shadowBlur = arcadePixelGlow(4);
    drawPixelSprite(context, SNAKE_BODY_SPRITE, centerX, centerY, size / 8, colors);
  });
  context.restore();
}

function drawSnakeHead(context, head, direction, boardX, boardY, cell) {
  const centerX = boardX + (head.x + 0.5) * cell;
  const centerY = boardY + (head.y + 0.5) * cell;
  const size = cell * 0.94;
  const angle = Math.atan2(direction.y, direction.x);
  context.save();
  context.translate(centerX, centerY);
  context.rotate(angle);
  context.shadowColor = '#79ff68';
  context.shadowBlur = arcadePixelGlow(12);
  drawPixelSprite(context, SNAKE_HEAD_SPRITE, 0, 0, size / 8, {
    ...SNAKE_COLORS,
    g: '#83fa5c'
  });
  context.shadowBlur = 0;
  drawEyes(context, DIRECTIONS.right, -size / 2, -size / 2, size, cell);
  context.restore();
}

function drawEyes(context, direction, x, y, size, cell) {
  const eyeSize = Math.max(2, cell * 0.1);
  const centerX = x + size / 2;
  const centerY = y + size / 2;
  const frontX = direction.x * size * 0.18;
  const frontY = direction.y * size * 0.18;
  const sideX = direction.y * size * 0.19;
  const sideY = -direction.x * size * 0.19;
  context.shadowBlur = arcadePixelGlow(4);
  context.shadowColor = '#faffc4';
  context.fillStyle = '#fbffe0';
  context.fillRect(centerX + frontX + sideX - eyeSize / 2, centerY + frontY + sideY - eyeSize / 2, eyeSize, eyeSize);
  context.fillRect(centerX + frontX - sideX - eyeSize / 2, centerY + frontY - sideY - eyeSize / 2, eyeSize, eyeSize);
}

function drawPlanet(context, planet, boardX, boardY, cell, time) {
  const centerX = boardX + (planet.x + 0.5) * cell;
  const centerY = boardY + (planet.y + 0.5) * cell;
  const unit = cell / 8;
  const pulse = 0.75 + (Math.sin(time * 0.004 + planet.phase) + 1) * 0.12;
  context.save();
  context.globalAlpha = pulse;
  context.shadowColor = planet.rare ? '#ffe66e' : '#9e9dff';
  context.shadowBlur = arcadePixelGlow(planet.rare ? 22 : 10);
  if (planet.name === 'SATURN') {
    for (let index = 0; index < 36; index++) {
      const angle = index / 36 * TAU;
      const ringX = centerX + Math.cos(angle) * cell * 0.53;
      const ringY = centerY + Math.sin(angle) * cell * 0.19;
      context.fillStyle = index % 3 === 0 ? '#fff0a5' : '#c9913e';
      context.fillRect(Math.round(ringX / 3) * 3, Math.round(ringY / 3) * 3, 3, 3);
    }
  }
  planet.sprite.forEach((row, y) => {
    Array.from(row).forEach((pixel, x) => {
      if (pixel === '.') return;
      context.fillStyle = pixel === 'w' ? '#fff7b2' : COLORS[pixel] || '#ffe66e';
      context.fillRect(centerX - cell / 2 + x * unit, centerY - cell / 2 + y * unit, unit + 0.2, unit + 0.2);
    });
  });
  if (planet.rare) {
    context.strokeStyle = '#fff0a0';
    context.lineWidth = 1;
    context.strokeRect(centerX - cell * 0.61, centerY - cell * 0.61, cell * 1.22, cell * 1.22);
  }
  context.restore();
}
