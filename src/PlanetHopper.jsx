import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, Maximize2, Minimize2, Pause, Play, RotateCcw, Settings, Sparkles, Trophy, X } from 'lucide-react';
import { arcadePixelGlow, resizeArcadePixelCanvas } from './arcadePixelCanvas';
import { drawPixelNebula, drawPixelRock, drawPixelSprite } from './arcadePixelArt';

const BEST_SCORE_KEY = 'planet-hopper-best-score';
const SETTINGS_KEY = 'planet-hopper-settings';
const SKIN_KEY = 'planet-hopper-skin';

const PLANET_STYLES = [
  { name: 'Terra', kind: 'earth', base: '#123d6d', accent: '#4caa68', glow: '#63caff' },
  { name: 'Mars', kind: 'mars', base: '#7c342d', accent: '#e8864c', glow: '#ff9c6a' },
  { name: 'Glaciera', kind: 'ice', base: '#5797c9', accent: '#d9f5ff', glow: '#9ee5ff' },
  { name: 'Cinder', kind: 'lava', base: '#44212a', accent: '#ff733f', glow: '#ff754c' },
  { name: 'Nyx', kind: 'purple', base: '#492671', accent: '#c677ed', glow: '#c592ff' },
  { name: 'Aurelia', kind: 'ringed', base: '#9b7955', accent: '#f0d7a1', glow: '#f4c783' }
];

const ASTRONAUT_SKINS = [
  { name: 'Explorer', unlockAt: 0, suit: '#e8eef5', accent: '#53d9f4' },
  { name: 'Nebula', unlockAt: 3, suit: '#b59be9', accent: '#f1a6ff' },
  { name: 'Solar', unlockAt: 8, suit: '#f2a45c', accent: '#ffe293' },
  { name: 'Aurora', unlockAt: 15, suit: '#72c7a6', accent: '#b7fff0' }
];

function seededRandom(seed) {
  let state = (seed % 2147483646) + 1;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function makePlanet(index, previous = null, difficulty = 0) {
  const random = seededRandom(4817 + index * 7919);
  const style = PLANET_STYLES[index % PLANET_STYLES.length];
  if (!previous) {
    return { ...style, id: 0, x: 0, y: 0, radius: 68, gravity: 230, seed: 8723 };
  }
  const gap = 235 + Math.min(42, difficulty * 3) + random() * 48;
  const verticalShift = (random() - 0.5) * (112 + Math.min(35, difficulty * 2));
  return {
    ...style,
    id: index,
    x: previous.x + gap,
    y: previous.y + verticalShift,
    radius: Math.max(43, 61 + random() * 15 - Math.min(13, difficulty * 0.6)),
    gravity: Math.max(150, 230 - difficulty * 2.2),
    seed: Math.floor(random() * 1000000) + index * 13
  };
}

function addPlanetToRun(run) {
  const previous = run.planets[run.planets.length - 1];
  const index = run.planets.length;
  const next = makePlanet(index, previous, run.landings);
  run.planets.push(next);
  const random = seededRandom(next.seed + 741);
  const collectibleType = random() > 0.8 ? 'gem' : random() > 0.72 ? 'orb' : 'star';
  run.collectibles.push({
    id: `pickup-${index}`,
    type: collectibleType,
    x: (previous.x + next.x) * 0.5,
    y: (previous.y + next.y) * 0.5 - 76 - random() * 54,
    radius: collectibleType === 'gem' ? 10 : 9,
    collected: false,
    phase: random() * Math.PI * 2
  });
  if (index > 2 && (index % 2 === 0 || random() > 0.57)) {
    run.obstacles.push({
      id: `asteroid-${index}`,
      x: (previous.x + next.x) * 0.5 + (random() - 0.5) * 54,
      y: (previous.y + next.y) * 0.5 - 24 - random() * 38,
      radius: 11 + random() * 5,
      phase: random() * Math.PI * 2,
      drift: 14 + random() * 22
    });
  }
}

function createRun() {
  const run = {
    planets: [],
    collectibles: [],
    obstacles: [],
    particles: [],
    player: { x: 0, y: -81, vx: 0, vy: 0, radius: 11, angle: -Math.PI / 2, planetId: 0, lastPlanetId: 0, grounded: true },
    cameraX: 0,
    cameraY: 0,
    score: 0,
    stars: 0,
    distance: 0,
    landings: 0,
    elapsed: 0,
    hudTimer: 0,
    ended: false
  };
  run.planets.push(makePlanet(0));
  for (let index = 0; index < 7; index++) addPlanetToRun(run);
  return run;
}

function drawPlanet(context, planet, x, y, time) {
  const radius = planet.radius;
  if (planet.kind === 'ringed') {
    context.save();
    context.translate(x, y);
    context.rotate(-0.15);
    context.scale(1, 0.34);
    context.strokeStyle = 'rgba(238,216,174,0.65)';
    context.lineWidth = 9;
    context.beginPath();
    context.ellipse(0, 0, radius * 1.65, radius * 1.65, 0, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = 'rgba(255,244,218,0.4)';
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(0, 0, radius * 1.84, radius * 1.84, 0, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  context.save();
  context.shadowColor = planet.glow;
  context.shadowBlur = arcadePixelGlow(12);
  context.strokeStyle = `${planet.glow}66`;
  context.lineWidth = 2.2;
  context.beginPath();
  context.arc(x, y, radius + 1, 0, Math.PI * 2);
  context.stroke();
  context.restore();

  const surface = context.createRadialGradient(x - radius * 0.38, y - radius * 0.42, radius * 0.04, x, y, radius * 1.12);
  surface.addColorStop(0, planet.accent);
  surface.addColorStop(0.52, planet.base);
  surface.addColorStop(1, '#080d1a');
  context.fillStyle = surface;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();

  context.save();
  context.beginPath();
  context.arc(x, y, radius - 1, 0, Math.PI * 2);
  context.clip();
  context.translate(x, y);
  context.rotate(time * 0.000018);
  context.translate(-x, -y);
  const random = seededRandom(planet.seed);

  if (planet.kind === 'earth' || planet.kind === 'mars') {
    const landColor = planet.kind === 'earth' ? '#6ab875' : '#db7049';
    for (let index = 0; index < 9; index++) {
      const px = x + (random() - 0.5) * radius * 1.55;
      const py = y + (random() - 0.5) * radius * 1.45;
      const size = radius * (0.12 + random() * 0.22);
      context.fillStyle = `${landColor}${planet.kind === 'earth' ? 'b0' : '9c'}`;
      context.beginPath();
      context.ellipse(px, py, size, size * (0.38 + random() * 0.5), random() * 2, 0, Math.PI * 2);
      context.fill();
    }
  } else if (planet.kind === 'ringed') {
    for (let index = 0; index < 8; index++) {
      const bandY = y - radius + index * radius * 0.28;
      context.fillStyle = index % 2 ? 'rgba(255,228,180,0.18)' : 'rgba(79,48,35,0.12)';
      context.fillRect(x - radius, bandY, radius * 2, radius * 0.16);
    }
  } else if (planet.kind === 'ice') {
    context.strokeStyle = 'rgba(231,251,255,0.52)';
    context.lineWidth = 1.2;
    for (let index = 0; index < 10; index++) {
      const px = x + (random() - 0.5) * radius * 1.4;
      const py = y + (random() - 0.5) * radius * 1.4;
      context.beginPath();
      context.moveTo(px, py);
      context.lineTo(px + (random() - 0.5) * radius * 0.62, py + (random() - 0.5) * radius * 0.62);
      context.lineTo(px + (random() - 0.5) * radius * 0.82, py + (random() - 0.5) * radius * 0.82);
      context.stroke();
    }
  } else if (planet.kind === 'lava') {
    context.strokeStyle = 'rgba(255,135,68,0.76)';
    context.shadowColor = '#ff6a3b';
    context.shadowBlur = arcadePixelGlow(5);
    context.lineWidth = 2;
    for (let index = 0; index < 7; index++) {
      const px = x + (random() - 0.5) * radius * 1.3;
      const py = y + (random() - 0.5) * radius * 1.3;
      context.beginPath();
      context.moveTo(px, py);
      context.lineTo(px + (random() - 0.5) * radius * 0.3, py + (random() - 0.5) * radius * 0.3);
      context.lineTo(px + (random() - 0.5) * radius * 0.5, py + (random() - 0.5) * radius * 0.5);
      context.stroke();
    }
  } else {
    for (let index = 0; index < 6; index++) {
      const px = x + (random() - 0.5) * radius * 1.4;
      const py = y + (random() - 0.5) * radius * 1.4;
      context.fillStyle = 'rgba(222,162,255,0.26)';
      context.beginPath();
      context.ellipse(px, py, radius * (0.12 + random() * 0.16), radius * 0.07, random() * 2, 0, Math.PI * 2);
      context.fill();
    }
  }

  for (let index = 0; index < 7; index++) {
    const craterX = x + (random() - 0.5) * radius * 1.5;
    const craterY = y + (random() - 0.5) * radius * 1.5;
    const craterRadius = radius * (0.035 + random() * 0.045);
    context.strokeStyle = 'rgba(7,12,25,0.24)';
    context.lineWidth = 1;
    context.beginPath();
    context.arc(craterX, craterY, craterRadius, 0, Math.PI * 2);
    context.stroke();
  }

  const shade = context.createLinearGradient(x - radius, y, x + radius, y);
  shade.addColorStop(0, 'rgba(1,4,12,0.58)');
  shade.addColorStop(0.38, 'rgba(2,5,14,0.02)');
  shade.addColorStop(1, 'rgba(1,4,12,0.43)');
  context.fillStyle = shade;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  context.restore();

  context.strokeStyle = 'rgba(223,244,255,0.38)';
  context.lineWidth = 1;
  context.beginPath();
  context.arc(x, y, radius, -Math.PI * 0.88, -Math.PI * 0.1);
  context.stroke();
  if (planet.kind === 'ringed') {
    context.save();
    context.translate(x, y);
    context.rotate(-0.15);
    context.scale(1, 0.34);
    context.strokeStyle = 'rgba(255,235,194,0.84)';
    context.lineWidth = 4;
    context.beginPath();
    context.ellipse(0, 0, radius * 1.65, radius * 1.65, 0, 0.08, Math.PI - 0.08);
    context.stroke();
    context.restore();
  }
  drawPixelPlanetSurface(context, planet, x, y, radius);
}

function drawPixelPlanetSurface(context, planet, x, y, radius) {
  const cells = 20;
  const cellSize = radius * 2 / cells;
  const palettes = {
    earth: { sea: ['#071d42', '#0e3c74', '#1c63a0', '#2c86b8'], land: ['#234936', '#397946', '#55a64f', '#8bcf67'] },
    mars: { sea: ['#40212b', '#77332d', '#b64f35', '#ed8250'] },
    ice: { sea: ['#193b69', '#3371a6', '#7fc0e2', '#def7ff'] },
    lava: { sea: ['#21182b', '#5b2637', '#b83c32', '#ff813d'] },
    purple: { sea: ['#241536', '#44246a', '#7f44a8', '#d08bea'] },
    ringed: { sea: ['#483c34', '#82705a', '#c1a17a', '#f0d7a1'] }
  };
  const palette = palettes[planet.kind] || palettes.purple;
  const seed = planet.seed || 0;

  context.save();
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.clip();
  for (let row = 0; row < cells; row++) {
    for (let column = 0; column < cells; column++) {
      const u = (column + 0.5 - cells / 2) / (cells / 2);
      const v = (row + 0.5 - cells / 2) / (cells / 2);
      const distance = u * u + v * v;
      if (distance > 1) continue;

      const terrain = Math.sin((column + seed * 0.00013) * 0.78)
        + Math.cos((row - seed * 0.00017) * 0.67)
        + Math.sin((column + row + seed * 0.00007) * 0.43);
      const shade = Math.max(0, Math.min(3, Math.floor((0.95 - distance * 0.58 + terrain * 0.13) * 3.1)));
      const banded = planet.kind === 'ringed' && Math.floor(row / 2) % 2 === 0;
      let color = palette.sea[shade];
      if (planet.kind === 'earth' && terrain > 0.28) color = palette.land[Math.max(0, shade - 1)];
      else if (planet.kind === 'mars' && terrain > 0.78) color = '#f59a63';
      else if (planet.kind === 'ice' && terrain > 0.94) color = '#e8fbff';
      else if (planet.kind === 'lava' && terrain > 1.08) color = '#ffae4d';
      else if (planet.kind === 'purple' && terrain > 0.96) color = '#edb4ff';
      else if (banded) color = palette.sea[Math.max(0, shade - 1)];

      context.fillStyle = color;
      context.fillRect(
        x - radius + column * cellSize,
        y - radius + row * cellSize,
        cellSize + 0.5,
        cellSize + 0.5
      );
    }
  }
  context.restore();

  context.strokeStyle = `${planet.glow}88`;
  context.lineWidth = Math.max(1, cellSize * 0.18);
  context.beginPath();
  context.arc(x, y, radius - cellSize * 0.12, -Math.PI * 0.88, -Math.PI * 0.1);
  context.stroke();

  if (planet.kind === 'ringed') {
    context.save();
    context.translate(x, y);
    context.rotate(-0.15);
    for (let index = 0; index < 36; index++) {
      const angle = index / 36 * Math.PI * 2;
      const ringX = Math.cos(angle) * radius * 1.65;
      const ringY = Math.sin(angle) * radius * 0.58;
      context.fillStyle = index % 3 === 0 ? '#f0d7a1' : '#aa8c65';
      context.fillRect(ringX, ringY, cellSize * 0.72, cellSize * 0.4);
    }
    context.restore();
  }
}

function drawCollectible(context, item, screenX, screenY, time) {
  const bob = Math.sin(time * 3 + item.phase) * 4;
  const y = screenY + bob;
  const scale = Math.max(2, Math.round(item.radius / 4));
  context.save();
  if (item.type === 'gem') {
    drawPixelSprite(context, ['...P...', '..PPP..', '.PPWPP.', 'PPWWWWP', '.PPWWP.', '..PPP..', '..P.P..'], screenX, y, scale, { P: '#b59bff', W: '#f5eaff' });
  } else if (item.type === 'orb') {
    drawPixelSprite(context, ['..CCC..', '.CCWCC.', 'CCWWWWC', 'CCWWWWC', '.CCWCC.', '..CCC..'], screenX, y, scale, { C: '#55bce9', W: '#edffff' });
  } else {
    drawPixelSprite(context, ['...Y...', '..YYY..', 'YYYYYYY', '.YYYYY.', '..YYY..', '..Y.Y..', '..Y.Y..'], screenX, y, scale, { Y: '#ffd668' });
  }
  context.restore();
}

function drawAstronaut(context, player, x, y, time, skin) {
  const walk = player.grounded && Math.sin(time * 12) > 0;
  context.save();
  context.translate(x, y);
  context.rotate(player.angle + Math.PI / 2);
  const legs = walk
    ? ['.DSS..SD.', '..D...D..', '.AA...AA.']
    : ['.DSSSSSD.', '..D...D..', '..A...A..'];
  const astronaut = [
    '...SSS...',
    '..SCCCS..',
    '.SSCCCSS.',
    '..SSCSS..',
    '...SSS...',
    '.DSSSSSD.',
    '.DSSHHSD.',
    '.DSSSSSD.',
    ...legs
  ];
  drawPixelSprite(context, astronaut, 0, 0, 3, {
    S: skin.suit,
    C: '#18364e',
    H: skin.accent,
    D: '#7d91a4',
    A: '#d8e4ed'
  });
  context.restore();
}

function PlanetHopper() {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const screenRef = useRef('menu');
  const inputRef = useRef({ left: false, right: false, jumpPressed: false });
  const settingsRef = useRef({ sensitivity: 1, reducedMotion: false });
  const skinRef = useRef(ASTRONAUT_SKINS[0]);
  const bestScoreRef = useRef(0);
  if (!gameRef.current) gameRef.current = createRun();

  const [screen, setScreen] = useState('menu');
  const [expanded, setExpanded] = useState(false);
  const [hud, setHud] = useState({ score: 0, stars: 0, distance: 0 });
  const [bestScore, setBestScore] = useState(() => Number(window.localStorage.getItem(BEST_SCORE_KEY) || 0));
  const [settings, setSettings] = useState(() => {
    const stored = window.localStorage.getItem(SETTINGS_KEY);
    return stored ? { sensitivity: 1, reducedMotion: false, ...JSON.parse(stored) } : { sensitivity: 1, reducedMotion: false };
  });
  const [selectedSkin, setSelectedSkin] = useState(() => window.localStorage.getItem(SKIN_KEY) || 'Explorer');

  const changeScreen = nextScreen => {
    screenRef.current = nextScreen;
    setScreen(nextScreen);
  };
  const startRun = () => {
    gameRef.current = createRun();
    inputRef.current = { left: false, right: false, jumpPressed: false };
    setHud({ score: 0, stars: 0, distance: 0 });
    changeScreen('playing');
  };

  useEffect(() => {
    bestScoreRef.current = bestScore;
    window.localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
  }, [bestScore]);
  useEffect(() => {
    settingsRef.current = settings;
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);
  useEffect(() => {
    const unlocked = ASTRONAUT_SKINS.filter(skin => skin.unlockAt <= bestScore);
    const active = unlocked.find(skin => skin.name === selectedSkin) || unlocked[0];
    skinRef.current = active;
    if (active.name !== selectedSkin) setSelectedSkin(active.name);
    window.localStorage.setItem(SKIN_KEY, active.name);
  }, [bestScore, selectedSkin]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const context = canvas.getContext('2d');
    if (!context) return undefined;
    let width = 1;
    let height = 1;
    let frameId = 0;
    let lastTime = performance.now();
    let uiTime = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      resizeArcadePixelCanvas(canvas, context, width, height);
    };

    const endRun = run => {
      if (run.ended) return;
      run.ended = true;
      changeScreen('gameover');
      setHud({ score: run.score, stars: run.stars, distance: Math.floor(run.distance) });
      if (run.score > bestScoreRef.current) setBestScore(run.score);
    };

    const update = delta => {
      const run = gameRef.current;
      if (!run || screenRef.current !== 'playing') return;
      const dt = Math.min(delta, 0.035);
      const player = run.player;
      run.elapsed += dt;
      const input = inputRef.current;
      const direction = Number(input.right) - Number(input.left);

      if (player.grounded) {
        const planet = run.planets.find(item => item.id === player.planetId);
        if (!planet) {
          endRun(run);
          return;
        }
        player.angle += direction * 1.7 * settingsRef.current.sensitivity * dt;
        player.x = planet.x + Math.cos(player.angle) * (planet.radius + player.radius);
        player.y = planet.y + Math.sin(player.angle) * (planet.radius + player.radius);
        if (input.jumpPressed) {
          input.jumpPressed = false;
          const travelDirection = direction || 1;
          const normalX = Math.cos(player.angle);
          const normalY = Math.sin(player.angle);
          const tangentX = -Math.sin(player.angle);
          const tangentY = Math.cos(player.angle);
          player.vx = normalX * 190 + tangentX * 218 * travelDirection;
          player.vy = normalY * 190 + tangentY * 218 * travelDirection;
          player.grounded = false;
          player.lastPlanetId = planet.id;
          player.planetId = null;
        }
      } else {
        player.vx += direction * 74 * settingsRef.current.sensitivity * dt;
        let gravityX = 0;
        let gravityY = 0;
        run.planets.forEach(planet => {
          const dx = planet.x - player.x;
          const dy = planet.y - player.y;
          const distanceSquared = dx * dx + dy * dy;
          const distance = Math.sqrt(distanceSquared) || 1;
          const strength = planet.gravity * planet.radius * planet.radius / Math.max(distanceSquared, planet.radius * planet.radius);
          gravityX += (dx / distance) * strength;
          gravityY += (dy / distance) * strength;
        });
        const gravityMagnitude = Math.hypot(gravityX, gravityY);
        if (gravityMagnitude > 420) {
          gravityX *= 420 / gravityMagnitude;
          gravityY *= 420 / gravityMagnitude;
        }
        player.vx += gravityX * dt;
        player.vy += gravityY * dt;
        player.x += player.vx * dt;
        player.y += player.vy * dt;

        for (const obstacle of run.obstacles) {
          const obstacleY = obstacle.y + Math.sin(run.elapsed * 1.7 + obstacle.phase) * obstacle.drift;
          if (Math.hypot(player.x - obstacle.x, player.y - obstacleY) < player.radius + obstacle.radius * 0.72) {
            endRun(run);
            return;
          }
        }

        for (const planet of run.planets) {
          const dx = player.x - planet.x;
          const dy = player.y - planet.y;
          const distance = Math.hypot(dx, dy) || 1;
          const nx = dx / distance;
          const ny = dy / distance;
          if (distance <= planet.radius + player.radius && player.vx * nx + player.vy * ny < 15) {
            player.angle = Math.atan2(dy, dx);
            player.x = planet.x + nx * (planet.radius + player.radius);
            player.y = planet.y + ny * (planet.radius + player.radius);
            player.vx = 0;
            player.vy = 0;
            player.grounded = true;
            player.planetId = planet.id;
            if (planet.id !== player.lastPlanetId) {
              run.landings += 1;
              run.score += 100;
            }
            for (let count = 0; count < 10; count++) {
              const angle = Math.random() * Math.PI * 2;
              run.particles.push({ x: player.x, y: player.y, vx: Math.cos(angle) * (20 + Math.random() * 55), vy: Math.sin(angle) * (20 + Math.random() * 55), life: 0.55, color: '#a5eaff' });
            }
            break;
          }
        }
      }

      run.collectibles.forEach(item => {
        if (item.collected) return;
        if (Math.hypot(player.x - item.x, player.y - item.y) < player.radius + item.radius + 5) {
          item.collected = true;
          run.stars += item.type === 'star' ? 1 : 0;
          run.score += item.type === 'gem' ? 250 : item.type === 'orb' ? 150 : 100;
          for (let count = 0; count < 9; count++) {
            const angle = Math.random() * Math.PI * 2;
            run.particles.push({ x: item.x, y: item.y, vx: Math.cos(angle) * (24 + Math.random() * 62), vy: Math.sin(angle) * (24 + Math.random() * 62), life: 0.48, color: item.type === 'gem' ? '#c29cff' : '#ffd76c' });
          }
        }
      });

      run.collectibles = run.collectibles.filter(item => !item.collected && item.x > run.cameraX - width);
      run.obstacles = run.obstacles.filter(item => item.x > run.cameraX - width);
      run.particles = run.particles.filter(particle => particle.life > 0);
      run.particles.forEach(particle => {
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vx *= 0.97;
        particle.vy *= 0.97;
        particle.life -= dt;
      });

      run.distance = Math.max(run.distance, player.x);
      run.cameraX += (player.x - run.cameraX) * Math.min(1, dt * 3.2);
      run.cameraY += (player.y - run.cameraY) * Math.min(1, dt * 2.5);
      while (run.planets[run.planets.length - 1].x < player.x + width * 1.65) addPlanetToRun(run);

      const lastPlanet = run.planets.find(planet => planet.id === player.lastPlanetId);
      const distanceFromLastPlanet = lastPlanet ? Math.hypot(player.x - lastPlanet.x, player.y - lastPlanet.y) : 0;
      if ((!player.grounded && distanceFromLastPlanet > (lastPlanet?.radius || 60) + 390) || player.x < run.cameraX - width * 0.75) {
        endRun(run);
        return;
      }

      run.hudTimer += dt;
      if (run.hudTimer > 0.12) {
        run.hudTimer = 0;
        setHud({ score: run.score, stars: run.stars, distance: Math.floor(run.distance) });
      }
    };

    const draw = time => {
      const run = gameRef.current;
      if (!run) return;
      const motion = settingsRef.current.reducedMotion ? 0.25 : 1;
      context.clearRect(0, 0, width, height);
      context.fillStyle = '#040713';
      context.fillRect(0, 0, width, height);
      drawPixelNebula(context, width, height, time, 23, motion);

      const starRandom = seededRandom(531);
      const starCount = settingsRef.current.reducedMotion ? 48 : 100;
      for (let index = 0; index < starCount; index++) {
        const sx = (starRandom() * width * 2 - run.cameraX * 0.08 + width * 10) % width;
        const sy = starRandom() * height;
        const radius = 1 + Math.round(starRandom() * 1.5);
        const alpha = 0.32 + (Math.sin(time * 0.001 * motion + index) + 1) * 0.24;
        context.globalAlpha = alpha;
        context.fillStyle = '#d7eaff';
        context.fillRect(Math.round(sx), Math.round(sy), radius, radius);
      }
      context.globalAlpha = 1;

      const toScreen = (x, y) => [width * 0.34 + x - run.cameraX, height * 0.53 + y - run.cameraY];
      run.planets.forEach(planet => {
        const [x, y] = toScreen(planet.x, planet.y);
        if (x + planet.radius * 2 > -20 && x - planet.radius * 2 < width + 20) drawPlanet(context, planet, x, y, time);
      });
      run.collectibles.forEach(item => {
        if (item.collected) return;
        const [x, y] = toScreen(item.x, item.y);
        drawCollectible(context, item, x, y, time * 0.001 * motion);
      });
      run.obstacles.forEach(obstacle => {
        const [x, y] = toScreen(obstacle.x, obstacle.y + Math.sin(run.elapsed * 1.7 + obstacle.phase) * obstacle.drift);
        drawPixelRock(context, x, y, obstacle.radius, run.elapsed * 0.3 + obstacle.phase, obstacle.phase);
      });
      run.particles.forEach(particle => {
        const [x, y] = toScreen(particle.x, particle.y);
        context.globalAlpha = Math.min(1, particle.life * 2);
        context.fillStyle = particle.color;
        context.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, 3, 3);
        context.shadowBlur = 0;
      });
      context.globalAlpha = 1;

      const [playerX, playerY] = toScreen(run.player.x, run.player.y);
      drawAstronaut(context, run.player, playerX, playerY, time * 0.001 * motion, skinRef.current);
    };

    const frame = time => {
      const delta = Math.min(0.04, (time - lastTime) / 1000);
      lastTime = time;
      update(delta);
      draw(time);
      frameId = requestAnimationFrame(frame);
    };

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    observer?.observe(canvas);
    window.addEventListener('resize', resize);
    resize();
    frameId = requestAnimationFrame(frame);

    const onKeyDown = event => {
      const key = event.key.toLowerCase();
      if ([' ', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
      if (key === 'escape') {
        if (screenRef.current === 'playing') changeScreen('paused');
        else if (screenRef.current === 'paused') changeScreen('playing');
        else if (screenRef.current !== 'menu') changeScreen('menu');
      }
      if (screenRef.current === 'gameover' && key === 'r') startRun();
      if (screenRef.current !== 'playing') return;
      if (key === 'a' || key === 'arrowleft') inputRef.current.left = true;
      if (key === 'd' || key === 'arrowright') inputRef.current.right = true;
      if ((key === ' ' || key === 'w' || key === 'arrowup') && !event.repeat) inputRef.current.jumpPressed = true;
    };
    const onKeyUp = event => {
      const key = event.key.toLowerCase();
      if (key === 'a' || key === 'arrowleft') inputRef.current.left = false;
      if (key === 'd' || key === 'arrowright') inputRef.current.right = false;
    };
    const releaseKeys = () => { inputRef.current.left = false; inputRef.current.right = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseKeys);

    return () => {
      cancelAnimationFrame(frameId);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', releaseKeys);
    };
  }, []);

  const unlockedSkins = ASTRONAUT_SKINS.filter(skin => skin.unlockAt <= bestScore);
  const cycleSkin = () => {
    const index = unlockedSkins.findIndex(skin => skin.name === selectedSkin);
    const next = unlockedSkins[(index + 1) % unlockedSkins.length];
    setSelectedSkin(next.name);
  };
  const changeTouchControl = (key, active) => {
    inputRef.current[key] = active;
  };

  return (
    <div className={`arcade-pixel-game planet-hopper planet-hopper-${screen}${expanded ? ' planet-hopper-expanded' : ''}`}>
      <canvas ref={canvasRef} className="planet-hopper-canvas" aria-label="Planet Hopper animated space game" />
      <button
        type="button"
        className="hopper-expand-button"
        onClick={() => setExpanded(current => !current)}
        aria-label={expanded ? 'Return game to the page' : 'Expand game to full screen'}
        aria-pressed={expanded}
      >
        {expanded ? <Minimize2 size={15}/> : <Maximize2 size={15}/>}
      </button>

      {screen === 'menu' && (
        <div className="hopper-menu-screen">
          <div className="hopper-menu-copy">
            <small><Sparkles size={13}/> A LITTLE ADVENTURE THROUGH THE COSMOS</small>
            <h2>PLANET<br/><em>HOPPER</em></h2>
            <p>Leap between tiny worlds, catch falling starlight, and see how far your astronaut can travel.</p>
            <div className="hopper-menu-actions">
              <button type="button" className="hopper-primary-button" onClick={startRun}><Play size={15} fill="currentColor"/> PLAY</button>
              <button type="button" onClick={() => changeScreen('howto')}>HOW TO PLAY <ChevronRight size={14}/></button>
              <button type="button" onClick={() => changeScreen('settings')}><Settings size={14}/> SETTINGS</button>
            </div>
            <button type="button" className="hopper-skin-select" onClick={cycleSkin}>ASTRONAUT SUIT <b>{selectedSkin.toUpperCase()}</b><span>{unlockedSkins.length} / {ASTRONAUT_SKINS.length} UNLOCKED</span></button>
            {bestScore > 0 && <div className="hopper-best-record"><Trophy size={13}/> BEST SCORE <b>{bestScore.toLocaleString()}</b></div>}
          </div>
          <div className="hopper-menu-mark"><span className="hopper-menu-orbit"/><span className="hopper-menu-planet"/><span className="hopper-menu-astronaut">✦</span></div>
        </div>
      )}

      {screen === 'playing' && (
        <>
          <div className="arcade-pixel-hud hopper-hud">
            <div className="pixel-hud-group pixel-hud-left">
              <div className="pixel-hud-stat"><small>SCORE</small><b>{hud.score.toLocaleString()}</b></div>
              <div className="pixel-hud-stat"><small>STARS</small><b>✦ {hud.stars}</b></div>
              <div className="pixel-hud-stat pixel-hud-secondary"><small>DISTANCE</small><b>{hud.distance} m</b></div>
            </div>
            <h2 className="arcade-pixel-title">PLANET HOPPER</h2>
            <button type="button" className="hopper-pause-button" onClick={() => changeScreen('paused')} aria-label="Pause game"><Pause size={16}/></button>
          </div>
          <div className="hopper-touch-controls">
            <button type="button" onPointerDown={event => { event.preventDefault(); changeTouchControl('left', true); }} onPointerUp={() => changeTouchControl('left', false)} onPointerLeave={() => changeTouchControl('left', false)} aria-label="Move left">←</button>
            <button type="button" onPointerDown={event => { event.preventDefault(); changeTouchControl('right', true); }} onPointerUp={() => changeTouchControl('right', false)} onPointerLeave={() => changeTouchControl('right', false)} aria-label="Move right">→</button>
            <button type="button" className="hopper-jump-button" onPointerDown={event => { event.preventDefault(); changeTouchControl('jumpPressed', true); }} aria-label="Jump">JUMP</button>
          </div>
        </>
      )}

      {screen === 'paused' && (
        <div className="hopper-overlay">
          <section className="hopper-dialog">
            <button className="hopper-close" type="button" onClick={() => changeScreen('playing')} aria-label="Resume game"><X size={16}/></button>
            <small>FLIGHT PAUSED</small><h2>Take a breath.</h2><p>Your astronaut is safely waiting.</p>
            <button type="button" className="hopper-primary-button" onClick={() => changeScreen('playing')}><Play size={14} fill="currentColor"/> RESUME</button>
            <button type="button" onClick={startRun}><RotateCcw size={14}/> RESTART</button>
            <button type="button" onClick={() => changeScreen('menu')}><ArrowLeft size={14}/> MAIN MENU</button>
          </section>
        </div>
      )}

      {screen === 'gameover' && (
        <div className="hopper-overlay">
          <section className="hopper-dialog">
            <small>FLIGHT COMPLETE</small><h2>Space is waiting.</h2>
            <div className="hopper-result-stats">
              <div><small>FINAL SCORE</small><b>{hud.score.toLocaleString()}</b></div>
              <div><small>BEST SCORE</small><b>{bestScore.toLocaleString()}</b></div>
              <div><small>STARS FOUND</small><b>✦ {hud.stars}</b></div>
              <div><small>DISTANCE</small><b>{hud.distance} m</b></div>
            </div>
            <button type="button" className="hopper-primary-button" onClick={startRun}><RotateCcw size={14}/> PLAY AGAIN</button>
            <button type="button" onClick={() => changeScreen('menu')}><ArrowLeft size={14}/> MAIN MENU</button>
            <p className="hopper-restart-hint">PRESS R TO FLY AGAIN</p>
          </section>
        </div>
      )}

      {screen === 'howto' && (
        <div className="hopper-overlay">
          <section className="hopper-dialog hopper-help-dialog">
            <button className="hopper-close" type="button" onClick={() => changeScreen('menu')} aria-label="Close instructions"><X size={16}/></button>
            <small>MISSION BRIEFING</small><h2>How to play</h2>
            <p>Walk around a planet, then jump toward the next world. Its gravity will pull you in; land safely to continue your trip.</p>
            <div className="hopper-control-list">
              <div><kbd>A</kbd><kbd>D</kbd><span>Walk around a planet / steer in flight</span></div>
              <div><kbd>←</kbd><kbd>→</kbd><span>Move left and right</span></div>
              <div><kbd>SPACE</kbd><span>Jump toward the next planet</span></div>
              <div><kbd>ESC</kbd><span>Pause or resume the game</span></div>
              <div><kbd>R</kbd><span>Restart after a flight ends</span></div>
            </div>
            <button type="button" className="hopper-primary-button" onClick={() => changeScreen('menu')}>GOT IT <ChevronRight size={14}/></button>
          </section>
        </div>
      )}

      {screen === 'settings' && (
        <div className="hopper-overlay">
          <section className="hopper-dialog hopper-settings-dialog">
            <button className="hopper-close" type="button" onClick={() => changeScreen('menu')} aria-label="Close settings"><X size={16}/></button>
            <small>FLIGHT OPTIONS</small><h2>Settings</h2>
            <label className="hopper-setting-range"><span>CONTROL SENSITIVITY <b>{settings.sensitivity.toFixed(1)}×</b></span><input type="range" min="0.6" max="1.8" step="0.1" value={settings.sensitivity} onChange={event => setSettings(current => ({ ...current, sensitivity: Number(event.target.value) }))}/></label>
            <label className="hopper-setting-toggle"><input type="checkbox" checked={settings.reducedMotion} onChange={event => setSettings(current => ({ ...current, reducedMotion: event.target.checked }))}/><span>Reduce background motion</span></label>
            <button type="button" className="hopper-primary-button" onClick={() => changeScreen('menu')}>DONE <ChevronRight size={14}/></button>
          </section>
        </div>
      )}
    </div>
  );
}

export default PlanetHopper;
