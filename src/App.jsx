import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import {
  Activity, ArrowLeft, Atom, ChevronRight, Compass, Gauge, Globe2,
  History, Home, Maximize2, Menu, Minimize2, Moon, Orbit, Pause, Play,
  Rocket, Satellite, Settings, Sparkles, Telescope, Trophy, User, Zap,
  Volume2, VolumeX, X
} from 'lucide-react';
import sputnik1Image from './assets/space-history/sputnik-1.jpg';
import hubbleDeploymentImage from './assets/space-history/hubble-deployment.jpg';
import webbLaunchImage from './assets/space-history/webb-launch.jpg';
import webbDeepFieldImage from './assets/space-history/webb-first-science-image.webp';
import spaceQuizThumbnail from './assets/arcade/space-quiz.svg';
import planetHopperThumbnail from './assets/arcade/planet-hopper.png';
import starDriftThumbnail from './assets/arcade/stardrift.png';
import asteroidSmashThumbnail from './assets/arcade/asteroid-smash.png';
import cosmicSnakeThumbnail from './assets/arcade/cosmic-snake.png';
import alienInvasionThumbnail from './assets/arcade/alien-invasion.png';
import missionPhotoGalleries from './missionPhotoGalleries';
import PlanetHopper from './PlanetHopper';
import StarDrift from './StarDrift';
import AsteroidSmash from './AsteroidSmash';
import CosmicSnake from './CosmicSnake';
import AlienInvasion from './AlienInvasion';

const COSMOS_API_URL = (import.meta.env.VITE_COSMOS_API_URL || 'http://127.0.0.1:3001').replace(/\/+$/, '');
const CMB_MAP_URL = 'https://assets.science.nasa.gov/dynamicimage/assets/science/missions/wmap/ilc_9yr_moll4096.png?w=1600&h=900&fit=clip';

const historyMissions = [
  {
    id: 'sputnik-1',
    year: '1957',
    title: 'Sputnik 1',
    summary: 'The first artificial satellite opened the space age and proved that a human-made object could orbit Earth.',
    image: sputnik1Image,
    alt: 'NASA photograph of a Sputnik 1 display model at the Korolev Museum.',
    credit: 'NASA / Victor Zelentsov · MODEL',
    model: 'sputnik',
    modelLabel: 'SPUTNIK 1 · PS-1',
    spacecraft: 'PS-1 satellite · R-7 launch vehicle',
    designers: 'Developed by the Soviet OKB-1 design bureau under chief designer Sergei Korolev.',
    launch: '4 October 1957 · Tyuratam launch site, Kazakh SSR',
    duration: 'Radio beacons transmitted for 21 days; the satellite remained in orbit for about three months.',
    mass: '83.6 kg',
    overview: 'Sputnik 1 was a polished aluminum sphere about 58 cm across, fitted with four whip antennas. Its radio beacons let ground stations track the satellite and study how radio signals traveled through the ionosphere.',
    crew: [],
    timeline: [
      ['4 OCT 1957', 'An R-7 rocket places Sputnik 1 into an elliptical orbit around Earth.'],
      ['FIRST 21 DAYS', 'The satellite broadcasts its characteristic radio pulses while stations track its orbit.'],
      ['4 JAN 1958', 'Atmospheric drag lowers the orbit until Sputnik 1 re-enters Earth’s atmosphere.']
    ],
    science: [
      ['A new orbital era', 'Sputnik demonstrated the practical capability to launch and track an artificial satellite, beginning the space age.'],
      ['Upper-atmosphere clues', 'Changes in orbital drag helped researchers estimate the density of the upper atmosphere.'],
      ['Radio through the ionosphere', 'The changing radio signal provided observations of how the ionosphere affected transmissions.']
    ],
    related: ['Sputnik 2 · the next Soviet satellite mission', 'Explorer 1 · first successful U.S. satellite', 'Vanguard 1 · early U.S. orbital science satellite'],
    archiveNote: 'NASA’s public Sputnik 1 photo record includes display-model imagery rather than a complete set of launch photographs. Related early satellite records are labeled as historical context.',
    images: missionPhotoGalleries['sputnik-1']
  },
  {
    id: 'apollo-11',
    year: '1969',
    title: 'Apollo 11 Moon landing',
    summary: 'Apollo 11 landed the first two people on the Moon and returned them safely to Earth.',
    image: `${import.meta.env.BASE_URL}images/apollo-moon.jpg`,
    alt: 'Apollo 11 U.S. flag on the lunar surface during the Moon landing mission.',
    credit: 'NASA / JSC · AS11-37-5545',
    model: 'apollo',
    modelLabel: 'SATURN V · COLUMBIA · EAGLE',
    spacecraft: 'Saturn V launch vehicle · CSM-107 Columbia · LM-5 Eagle',
    designers: 'NASA led Apollo; North American Aviation built the command and service module, Grumman built the lunar module, and NASA Marshall Space Flight Center developed the Saturn V.',
    launch: '16 July 1969 · Kennedy Space Center, Florida',
    duration: '8 days, 3 hours, 18 minutes from launch to splashdown.',
    mass: '21.5 kg of lunar samples returned',
    overview: 'The Saturn V carried commander Neil Armstrong, lunar module pilot Edwin “Buzz” Aldrin, and command module pilot Michael Collins toward the Moon. Armstrong and Aldrin landed in Eagle while Collins remained in lunar orbit aboard Columbia.',
    crew: [
      ['Neil Armstrong', 'Commander · first person to walk on the Moon'],
      ['Edwin “Buzz” Aldrin', 'Lunar module pilot · second person to walk on the Moon'],
      ['Michael Collins', 'Command module pilot · remained in lunar orbit']
    ],
    timeline: [
      ['16 JUL 1969', 'Saturn V launches Apollo 11 from Kennedy Space Center.'],
      ['20 JUL 1969', 'Eagle lands in the Sea of Tranquility; Armstrong and Aldrin explore the surface.'],
      ['21 JUL 1969', 'The ascent stage lifts off from the Moon to rendezvous with Columbia.'],
      ['24 JUL 1969', 'The crew splashes down in the Pacific Ocean and is recovered.']
    ],
    science: [
      ['Returned lunar samples', 'The crew brought back about 21.5 kg (47.5 lb) of lunar rocks and soil for laboratory study on Earth.'],
      ['Surface experiments', 'The astronauts deployed a seismometer, a laser-ranging retroreflector, and a solar-wind composition experiment.'],
      ['Human exploration', 'The mission demonstrated lunar landing, surface operations, ascent, rendezvous, and safe return as one integrated system.']
    ],
    related: ['Apollo 10 · full lunar-landing rehearsal', 'Apollo 12 · second crewed lunar landing', 'Gemini 8 · Armstrong’s earlier orbital rendezvous mission'],
    images: missionPhotoGalleries['apollo-11']
  },
  {
    id: 'hubble-sts-31',
    year: '1990',
    title: 'Hubble begins observations',
    summary: 'Space Shuttle Discovery deployed the Hubble Space Telescope, beginning a decades-long observatory mission.',
    image: hubbleDeploymentImage,
    alt: 'The Hubble Space Telescope being deployed from Space Shuttle Discovery during STS-31.',
    credit: 'NASA · STS-31 DEPLOYMENT',
    model: 'hubble',
    modelLabel: 'DISCOVERY · HUBBLE SPACE TELESCOPE',
    spacecraft: 'Space Shuttle Discovery (OV-103) · Hubble Space Telescope',
    designers: 'NASA and the European Space Agency developed Hubble. Lockheed was the spacecraft contractor; Perkin-Elmer built the optical telescope assembly and primary mirror.',
    launch: '24 April 1990 · Kennedy Space Center, Florida',
    duration: 'STS-31 lasted 5 days; Hubble has operated in low Earth orbit since its deployment on 25 April 1990.',
    mass: 'Hubble: about 10,800 kg at launch · primary mirror: 2.4 m',
    overview: 'The five-person STS-31 crew used Discovery’s robotic arm to release Hubble into low Earth orbit. Hubble observes ultraviolet, visible, and near-infrared light above the blurring effects of Earth’s atmosphere.',
    crew: [
      ['Loren Shriver', 'Commander'],
      ['Charles Bolden', 'Pilot'],
      ['Steven Hawley', 'Mission specialist · Hubble deployment'],
      ['Bruce McCandless II', 'Mission specialist'],
      ['Kathryn Sullivan', 'Mission specialist']
    ],
    timeline: [
      ['24 APR 1990', 'Discovery launches on STS-31 with Hubble secured in its payload bay.'],
      ['25 APR 1990', 'The crew deploys Hubble into orbit using the shuttle’s robotic arm.'],
      ['1993 · STS-61', 'Astronauts install corrective optics and new instruments during the first servicing mission.'],
      ['2009 · STS-125', 'The final shuttle servicing mission installs the Wide Field Camera 3 and extends Hubble’s capabilities.']
    ],
    science: [
      ['A clearer view of the universe', 'Above atmospheric distortion, Hubble observes ultraviolet through near-infrared light with a 2.4 m primary mirror.'],
      ['Cosmic expansion', 'Hubble observations of distant supernovae contributed to evidence that the expansion of the universe is accelerating.'],
      ['Worlds beyond the Solar System', 'Over its lifetime, Hubble has studied exoplanet atmospheres, star-forming regions, galaxies, and objects in our own Solar System.']
    ],
    related: ['STS-61 · first Hubble servicing mission', 'STS-82 · second servicing mission', 'STS-125 · final shuttle servicing mission', 'James Webb Space Telescope · complementary infrared observatory'],
    images: missionPhotoGalleries['hubble-sts-31']
  },
  {
    id: 'webb-launch',
    year: '2021',
    title: 'James Webb launches',
    summary: 'The James Webb Space Telescope launched aboard Ariane 5 and unfolded into a powerful infrared observatory.',
    image: webbLaunchImage,
    alt: 'Ariane 5 rocket lifting off with the James Webb Space Telescope from Kourou.',
    credit: 'NASA / BILL INGALLS · NHQ202112250016',
    model: 'webb',
    modelLabel: 'ARIANE 5 · JAMES WEBB SPACE TELESCOPE',
    spacecraft: 'James Webb Space Telescope · Ariane 5 ECA launch vehicle',
    designers: 'NASA, ESA, and the Canadian Space Agency partnered on Webb; Northrop Grumman was the observatory’s prime contractor. Ariane 5 was provided by ESA and operated by Arianespace.',
    launch: '25 December 2021 · Europe’s Spaceport, Kourou, French Guiana',
    duration: 'Webb arrived at the Sun–Earth L2 region on 24 January 2022 and continues its science mission there.',
    mass: '6,200 kg at launch · 6.5 m segmented primary mirror',
    overview: 'Webb launched folded inside the Ariane 5 fairing, then completed a complex deployment sequence in space. Its five-layer sunshield keeps the infrared telescope cold while it observes the universe from near the Sun–Earth L2 point.',
    crew: [],
    timeline: [
      ['25 DEC 2021', 'Ariane 5 launches Webb from Europe’s Spaceport in French Guiana.'],
      ['8 JAN 2022', 'The final primary mirror wing unfolds, completing the major observatory deployments.'],
      ['24 JAN 2022', 'Webb performs its insertion burn and enters a halo orbit around the Sun–Earth L2 region.'],
      ['JUL 2022', 'NASA, ESA, and CSA release Webb’s first full-colour science images and spectra.']
    ],
    science: [
      ['First galaxies', 'Webb’s infrared observations reveal galaxies from the early universe and help trace how they formed and evolved.'],
      ['Exoplanet atmospheres', 'Spectroscopy measures atmospheric molecules and clouds on planets orbiting other stars.'],
      ['Stars and planetary systems', 'Infrared instruments peer through dust to study stellar birth, planet-forming disks, and objects in our Solar System.']
    ],
    related: ['Hubble Space Telescope · visible, ultraviolet, and near-infrared observatory', 'Spitzer Space Telescope · NASA’s earlier space-based infrared observatory', 'Herschel Space Observatory · ESA far-infrared observatory', 'Nancy Grace Roman Space Telescope · upcoming NASA survey observatory'],
    images: missionPhotoGalleries['webb-launch']
  }
];

const planetData = [
  { name: 'Mercury', type: 'Terrestrial planet', radius: 0.19, distance: 1.5, period: '88 days', moons: 0, temp: '167 C avg', gravity: '3.70 m/s2', color: '#a89f91', accent: '#d8d0c4', fact: 'Mercury has an ancient, heavily cratered surface and almost no atmosphere to soften temperature extremes. Despite being closest to the Sun, it is not the hottest planet.', composition: 'Silicate rock and a proportionally large iron-rich core.' },
  { name: 'Venus', type: 'Terrestrial planet', radius: 0.3, distance: 2.2, period: '224.7 days', moons: 0, temp: '464 C avg', gravity: '8.87 m/s2', color: '#c9a66b', accent: '#ead6a4', fact: 'Venus is wrapped in thick clouds of sulfuric acid. A powerful greenhouse effect makes its surface the hottest of any planet in the Solar System.', composition: 'Rocky interior beneath a dense carbon-dioxide atmosphere.' },
  { name: 'Earth', type: 'Terrestrial planet', radius: 0.36, distance: 3.0, period: '365.25 days', moons: 1, temp: '15 C avg', gravity: '9.81 m/s2', color: '#346ea3', accent: '#7dd3fc', fact: 'Earth is the only world currently known to support life. Its liquid-water oceans, active geology and protective atmosphere shape a remarkably varied surface.', composition: 'Iron-rich core, silicate mantle, oceans and a nitrogen-oxygen atmosphere.' },
  { name: 'Mars', type: 'Terrestrial planet', radius: 0.26, distance: 3.9, period: '687 days', moons: 2, temp: '-63 C avg', gravity: '3.71 m/s2', color: '#b45c3d', accent: '#e6a184', fact: 'Mars preserves ancient river channels and lake beds. Today it is cold and dry, with a thin atmosphere and two small moons, Phobos and Deimos.', composition: 'Basaltic rock, iron-rich dust and a thin carbon-dioxide atmosphere.' },
  { name: 'Jupiter', type: 'Gas giant', radius: 0.72, distance: 5.2, period: '11.86 years', moons: '95+', temp: '-110 C avg', gravity: '24.79 m/s2', color: '#c5a47d', accent: '#8e5b44', fact: 'Jupiter is the largest planet. Its colorful cloud bands are driven by powerful atmospheric jets, and the Great Red Spot is a long-lived storm.', composition: 'Mostly hydrogen and helium, with no solid surface like Earth.' },
  { name: 'Saturn', type: 'Gas giant', radius: 0.62, distance: 6.7, period: '29.45 years', moons: '274+', temp: '-140 C avg', gravity: '10.44 m/s2', color: '#d5bd86', accent: '#eee0af', ring: true, fact: 'Saturn’s rings are made of countless pieces of water ice and rocky debris. They are broad but extremely thin compared with their span.', composition: 'Hydrogen and helium with a deep atmosphere and an icy ring system.' },
  { name: 'Uranus', type: 'Ice giant', radius: 0.46, distance: 8.0, period: '84 years', moons: '28+', temp: '-195 C avg', gravity: '8.69 m/s2', color: '#82b7c6', accent: '#c1e4e9', tilted: true, fact: 'Uranus rotates on its side, giving it unusually extreme seasons. Methane in its atmosphere absorbs red light and contributes to its blue-green appearance.', composition: 'Hydrogen, helium and an interior rich in water, ammonia and methane.' },
  { name: 'Neptune', type: 'Ice giant', radius: 0.44, distance: 9.2, period: '164.8 years', moons: '16+', temp: '-200 C avg', gravity: '11.15 m/s2', color: '#3d63b8', accent: '#74a0ff', fact: 'Neptune is a distant, dynamic world with very fast winds and changing dark storms. It was the first planet located through mathematical prediction.', composition: 'Hydrogen, helium and volatile-rich interior beneath a blue atmosphere.' },
  { name: 'Pluto', type: 'Dwarf planet', radius: 0.24, distance: 10.3, period: '248 years', moons: 5, temp: '-229 C avg', gravity: '0.62 m/s2', color: '#a99076', accent: '#f3e8d5', tilted: true, fact: 'Pluto is a dwarf planet in the Kuiper Belt, with bright nitrogen-ice plains, rugged mountains and five known moons.', composition: 'Water-ice crust over rock, with surface frost made largely of nitrogen and methane.' }
];

const sunData = {
  name: 'The Sun', type: 'G-type main-sequence star', radius: 0.95, color: '#ffb84d', accent: '#fff2bb',
  period: 'About 225–250 million years around the Milky Way', moons: '8',
  temp: 'About 5,500 C at the visible surface', gravity: '274 m/s2 at the photosphere',
  composition: 'Primarily hydrogen and helium, powered by nuclear fusion in its core.',
  fact: 'The Sun is the star at the centre of our Solar System. Its gravity holds the planets in orbit, while energy from fusion sustains life on Earth.'
};

const SOLAR_TEXTURE_ENTRIES = [
  ['Sun', '2k_sun.jpg'],
  ['Mercury', '2k_mercury.jpg'],
  ['Venus', '2k_venus_atmosphere.jpg'],
  ['Mars', '2k_mars.jpg'],
  ['Jupiter', '2k_jupiter.jpg'],
  ['Saturn', '2k_saturn.jpg'],
  ['SaturnRing', '2k_saturn_ring_alpha.png'],
  ['Uranus', '2k_uranus.jpg'],
  ['Neptune', '2k_neptune.jpg']
];

function useStoredState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

const planetTextureCache = new Map();
const uranusTextureCache = new WeakMap();

function createDetailedUranusTexture(sourceTexture) {
  if (!sourceTexture?.image) return sourceTexture;
  const cachedTexture = uranusTextureCache.get(sourceTexture);
  if (cachedTexture) return cachedTexture;

  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return sourceTexture;
  ctx.drawImage(sourceTexture.image, 0, 0, width, height);

  const image = ctx.getImageData(0, 0, width, height);
  const storms = [
    { u: 0.16, v: 0.29, x: 0.012, y: 0.009 },
    { u: 0.43, v: 0.39, x: 0.018, y: 0.006 },
    { u: 0.69, v: 0.55, x: 0.011, y: 0.008 },
    { u: 0.91, v: 0.67, x: 0.016, y: 0.006 }
  ];
  const wrapDistance = (a, b) => Math.min(Math.abs(a - b), 1 - Math.abs(a - b));

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    const latitude = Math.abs(v - 0.5) * 2;
    const polarHood = Math.max(0, Math.min(1, (latitude - 0.76) / 0.2));
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const band = Math.sin(
        v * Math.PI * 42
        + Math.sin(u * Math.PI * 5 + v * 19) * 0.42
        + Math.sin(u * Math.PI * 16 - v * 7) * 0.12
      );
      const cloudDetail = Math.sin(v * Math.PI * 128 + Math.sin(u * Math.PI * 14 + v * 22) * 0.5);
      const turbulence = Math.sin(u * Math.PI * 62 + v * 19) * Math.sin(v * Math.PI * 94 - u * 11);
      const streaks = Math.pow(Math.max(0, cloudDetail), 14) * 5;
      let stormBrightness = 0;

      for (const storm of storms) {
        const dx = wrapDistance(u, storm.u) / storm.x;
        const dy = (v - storm.v) / storm.y;
        stormBrightness += Math.exp(-(dx * dx * 1.2 + dy * dy * 2.4)) * 18;
      }

      const brightness = band * 8 + cloudDetail * 1.8 + turbulence * 2.2 + streaks + polarHood * 9 + stormBrightness;
      const offset = (y * width + x) * 4;
      image.data[offset] = Math.max(0, Math.min(255, image.data[offset] + brightness * 0.92));
      image.data[offset + 1] = Math.max(0, Math.min(255, image.data[offset + 1] + brightness));
      image.data[offset + 2] = Math.max(0, Math.min(255, image.data[offset + 2] + brightness * 1.05));
    }
  }
  ctx.putImageData(image, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  uranusTextureCache.set(sourceTexture, texture);
  return texture;
}

function createPlanetTexture(name, base, accent) {
  const cacheKey = `${name}:${base}:${accent}`;
  if (planetTextureCache.has(cacheKey)) return planetTextureCache.get(cacheKey);
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const width = canvas.width;
  const height = canvas.height;
  const seed = name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const hash = (x, y, salt = 0) => {
    const n = Math.sin((x * 127.1 + y * 311.7 + seed * 74.7 + salt * 19.19)) * 43758.5453;
    return n - Math.floor(n);
  };
  const smooth = value => value * value * (3 - 2 * value);
  const noiseFields = new Map();
  const noise = (u, v, sx, sy, salt = 0) => {
    const key = `${sx}:${sy}:${salt}`;
    let grid = noiseFields.get(key);
    if (!grid) {
      grid = new Float32Array(sx * (sy + 1));
      for (let gy = 0; gy <= sy; gy++) {
        for (let gx = 0; gx < sx; gx++) grid[gy * sx + gx] = hash(gx, gy, salt);
      }
      noiseFields.set(key, grid);
    }
    const x = u * sx;
    const y = v * sy;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = smooth(x - x0);
    const fy = smooth(y - y0);
    const x1 = (x0 + 1) % sx;
    const ix0 = ((x0 % sx) + sx) % sx;
    const a = grid[y0 * sx + ix0] * (1 - fx) + grid[y0 * sx + x1] * fx;
    const b = grid[(y0 + 1) * sx + ix0] * (1 - fx) + grid[(y0 + 1) * sx + x1] * fx;
    return a * (1 - fy) + b * fy;
  };
  const color = (hex) => {
    const value = Number.parseInt(hex.slice(1), 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
  };
  const mix = (a, b, t) => a.map((channel, index) => channel * (1 - t) + b[index] * t);
  const palettes = {
    Mercury: ['#302d2a','#6e6960','#a59c8d','#d5c9b8'],
    Venus: ['#735438','#b38b51','#d1b879','#f0dda0'],
    Earth: ['#071c3b','#124a79','#3182a5','#517c48','#9b9b66','#e4e6d9'],
    Mars: ['#4b211b','#873b2b','#bf6744','#d99762'],
    Jupiter: ['#88624a','#b48765','#e0c49d','#f0dfc0'],
    Saturn: ['#82735a','#b5a17b','#dfc99a','#f0e2bd'],
    Uranus: ['#387f91','#62aabd','#9ad2d8','#c5e6e5'],
    Neptune: ['#172e76','#2646a2','#3766c7','#73a3df'],
    Pluto: ['#74675b','#a3937e','#c5b7a3','#e5dac8']
  };
  const palette = (palettes[name] || ['#304b73', base || '#587aa4', accent || '#b9c9da']).map(color);
  const marsIce = color('#eee4d6');
  const image = ctx.createImageData(width, height);
  const banded = ['Jupiter', 'Saturn', 'Uranus', 'Neptune'].includes(name);
  for (let y = 0; y < height; y++) {
    const v = y / height;
    const latitude = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const broad = noise(u, v, name === 'Earth' ? 5 : 8, 4, 1);
      const medium = noise(u, v, 18, 9, 2);
      const fine = noise(u, v, 64, 32, 3);
      const detail = noise(u, v, 150, 75, 4);
      const offset = (y * width + x) * 4;
      let result;
      if (banded) {
        const wave = Math.sin(v * Math.PI * (name === 'Jupiter' ? 40 : 30) + broad * 4) * 0.025;
        const stripe = Math.sin((v + wave) * Math.PI * (name === 'Jupiter' ? 25 : 19));
        const t = Math.max(0, Math.min(0.999, (stripe + 1) * 0.5 + (medium - 0.5) * 0.42));
        result = mix(palette[Math.floor(t * (palette.length - 1))], palette[Math.ceil(t * (palette.length - 1))], (t * (palette.length - 1)) % 1);
        result = mix(result, palette[0], Math.max(0, latitude - 0.87) * 0.35);
        result = mix(result, palette[3] || palette[palette.length - 1], fine * 0.08);
      } else if (name === 'Earth') {
        const terrain = broad * 0.55 + medium * 0.3 + fine * 0.15;
        const land = terrain > 0.515 + latitude * 0.035;
        const index = land
          ? (terrain > 0.66 ? 4 : 3)
          : (terrain < 0.34 ? 0 : terrain < 0.48 ? 1 : 2);
        result = palette[index];
        result = mix(result, palette[5], Math.max(0, latitude - 0.91) * 5);
        result = mix(result, palette[0], detail * 0.08);
      } else {
        const terrain = broad * 0.38 + medium * 0.34 + fine * 0.2 + detail * 0.08;
        const index = Math.min(palette.length - 1, Math.floor(terrain * palette.length));
        result = mix(palette[index], palette[Math.min(index + 1, palette.length - 1)], (terrain * palette.length) % 1);
        if (name === 'Venus') {
          const streak = Math.sin((v + broad * 0.025) * 118) * 0.07;
          result = mix(result, palette[palette.length - 1], Math.max(0, streak));
        }
      }
      if (name === 'Mars') {
        const polarCap = Math.max(0, Math.min(1, (latitude - 0.89) / 0.1));
        result = mix(result, marsIce, polarCap * 0.88);
      }
      if (name === 'Jupiter') {
        const dx = (u - 0.72) * Math.cos(v * Math.PI);
        const dy = (v - 0.59) * 1.8;
        if ((dx * dx + dy * dy) < 0.0035) result = mix(result, color('#b85e3e'), 0.82);
      }
      const shade = 0.92 + medium * 0.13;
      image.data[offset] = Math.min(255, result[0] * shade);
      image.data[offset + 1] = Math.min(255, result[1] * shade);
      image.data[offset + 2] = Math.min(255, result[2] * shade);
      image.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  if (name === 'Jupiter') {
    ctx.save();
    ctx.translate(width * 0.72, height * 0.59);
    ctx.rotate(-0.08);
    const spot = ctx.createRadialGradient(-5, -2, 2, 0, 0, 42);
    spot.addColorStop(0, 'rgba(151,65,41,.95)');
    spot.addColorStop(0.58, 'rgba(190,91,57,.92)');
    spot.addColorStop(0.86, 'rgba(226,157,111,.82)');
    spot.addColorStop(1, 'rgba(226,157,111,0)');
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(248,216,184,.64)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-3, -1, 25, 8, 0, 0.12, Math.PI * 1.84);
    ctx.stroke();
    ctx.restore();
  }
  if (name === 'Pluto') {
    const heart = ctx.createRadialGradient(width * 0.51, height * 0.49, 3, width * 0.51, height * 0.51, 92);
    heart.addColorStop(0, 'rgba(250,243,226,.96)');
    heart.addColorStop(0.72, 'rgba(228,215,193,.88)');
    heart.addColorStop(1, 'rgba(211,194,167,0)');
    ctx.fillStyle = heart;
    ctx.beginPath();
    ctx.moveTo(width * 0.51, height * 0.66);
    ctx.bezierCurveTo(width * 0.34, height * 0.55, width * 0.4, height * 0.39, width * 0.51, height * 0.48);
    ctx.bezierCurveTo(width * 0.63, height * 0.37, width * 0.7, height * 0.55, width * 0.51, height * 0.66);
    ctx.fill();
  }
  if (['Mercury', 'Mars'].includes(name)) {
    for (let i = 0; i < (name === 'Mercury' ? 210 : 150); i++) {
      const x = hash(i, 3) * width;
      const y = hash(i, 7) * height;
      const radius = 2 + hash(i, 11) * (name === 'Mercury' ? 17 : 10);
      const crater = ctx.createRadialGradient(x - radius * 0.22, y - radius * 0.22, radius * 0.12, x, y, radius);
      crater.addColorStop(0, 'rgba(20,18,17,.32)');
      crater.addColorStop(0.72, 'rgba(35,28,24,.14)');
      crater.addColorStop(0.91, 'rgba(238,216,189,.28)');
      crater.addColorStop(1, 'rgba(30,25,22,.12)');
      ctx.fillStyle = crater;
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (name === 'Earth' || name === 'Venus') {
    for (let i = 0; i < (name === 'Earth' ? 190 : 130); i++) {
      const x = hash(i, 23) * width;
      const y = hash(i, 29) * height;
      const cloudWidth = 10 + hash(i, 31) * 80;
      const cloud = ctx.createRadialGradient(x, y, 1, x, y, cloudWidth);
      cloud.addColorStop(0, name === 'Earth' ? 'rgba(235,245,255,.23)' : 'rgba(255,240,199,.20)');
      cloud.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cloud;
      ctx.beginPath();
      ctx.ellipse(x, y, cloudWidth, 2 + hash(i, 37) * 7, hash(i, 41) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  planetTextureCache.set(cacheKey, texture);
  return texture;
}

function createSunTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const image = ctx.createImageData(canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const turbulence = Math.sin(x * 0.12 + Math.sin(y * 0.09) * 3) * Math.cos(y * 0.17 + Math.sin(x * 0.04) * 4);
      const granule = Math.sin(x * 0.63 + y * 1.13) * Math.cos(y * 0.71 - x * 0.29);
      const heat = Math.max(0, Math.min(1, 0.54 + turbulence * 0.24 + granule * 0.12));
      const offset = (y * canvas.width + x) * 4;
      image.data[offset] = 238 + heat * 17;
      image.data[offset + 1] = 52 + heat * 194;
      image.data[offset + 2] = 2 + heat * 78;
      image.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  let seed = 87;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 11; i++) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    const radius = 2 + random() * 7;
    const spot = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius * 1.7);
    spot.addColorStop(0, 'rgba(89,20,0,.72)');
    spot.addColorStop(0.55, 'rgba(154,43,3,.52)');
    spot.addColorStop(0.8, 'rgba(255,213,94,.7)');
    spot.addColorStop(1, 'rgba(255,213,94,0)');
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.ellipse(x, y, radius * 1.7, radius, random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createCloudTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  let seed = 41;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 260; i++) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    const width = 8 + random() * 48;
    const height = 2 + random() * 8;
    for (const wrapX of [-canvas.width, 0, canvas.width]) {
      const gradient = ctx.createRadialGradient(x + wrapX, y, 0, x + wrapX, y, width);
      gradient.addColorStop(0, `rgba(255,255,255,${0.18 + random() * 0.35})`);
      gradient.addColorStop(0.55, 'rgba(255,255,255,.12)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(x + wrapX, y, width, height, random() * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function useEarthTextureMaps() {
  const [surfaceTexture, normalTexture, cloudTexture] = useLoader(THREE.TextureLoader, [
    `${import.meta.env.BASE_URL}textures/earth_day_4096.jpg`,
    `${import.meta.env.BASE_URL}textures/earth_normal_2048.jpg`,
    `${import.meta.env.BASE_URL}textures/earth_clouds_1024.png`
  ]);
  useMemo(() => {
    for (const texture of [surfaceTexture, normalTexture, cloudTexture]) {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
    }
    surfaceTexture.colorSpace = THREE.SRGBColorSpace;
    normalTexture.colorSpace = THREE.NoColorSpace;
    cloudTexture.colorSpace = THREE.NoColorSpace;
  }, [surfaceTexture, normalTexture, cloudTexture]);
  return { surfaceTexture, normalTexture, cloudTexture };
}

function useSolarTextureMaps() {
  const textures = useLoader(THREE.TextureLoader, SOLAR_TEXTURE_ENTRIES.map(([, file]) => (
    `${import.meta.env.BASE_URL}textures/${file}`
  )));
  useMemo(() => {
    textures.forEach((texture, index) => {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.anisotropy = 8;
      texture.colorSpace = SOLAR_TEXTURE_ENTRIES[index][0] === 'SaturnRing'
        ? THREE.NoColorSpace
        : THREE.SRGBColorSpace;
      texture.needsUpdate = true;
    });
  }, [textures]);
  return Object.fromEntries(SOLAR_TEXTURE_ENTRIES.map(([name], index) => [name, textures[index]]));
}

function Atmosphere({ radius, color }) {
  return (
    <mesh scale={radius}>
      <sphereGeometry args={[1.035, 48, 32]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={`varying vec3 vNormal; varying vec3 vView; void main(){ vec4 mvPosition=modelViewMatrix*vec4(position,1.0); vNormal=normalize(normalMatrix*normal); vView=normalize(-mvPosition.xyz); gl_Position=projectionMatrix*mvPosition; }`}
        fragmentShader={`uniform vec3 glowColor; varying vec3 vNormal; varying vec3 vView; void main(){ float rim=pow(1.0-max(dot(normalize(vNormal),normalize(vView)),0.0),2.6); gl_FragColor=vec4(glowColor,rim*0.68); }`}
        uniforms={{ glowColor: { value: new THREE.Color(color) } }}
      />
    </mesh>
  );
}

function Planet({
  data, position, onSelect, selected, autoSpin = true, orbitSpeed = 0, cloudOpacity = 0.75,
  surfaceTexture, normalTexture, cloudMapTexture, ringTexture,
  castShadow = false, receiveShadow = false, showAtmosphere = true
}) {
  const ref = useRef();
  const cloudRef = useRef();
  const orbitRef = useRef();
  const texture = useMemo(() => {
    if (data.name === 'Uranus' && surfaceTexture) return createDetailedUranusTexture(surfaceTexture);
    return surfaceTexture || createPlanetTexture(data.name, data.color, data.accent);
  }, [data.name, data.color, data.accent, surfaceTexture]);
  const cloudTexture = useMemo(() => cloudMapTexture || (data.name === 'Earth' ? createCloudTexture() : null), [data.name, cloudMapTexture]);
  const surfaceMaterialProps = {
    map: texture,
    normalMap: normalTexture,
    normalScale: normalTexture ? [0.24, 0.24] : [1, 1],
    bumpMap: normalTexture || surfaceTexture ? null : texture,
    bumpScale: surfaceTexture ? 0 : data.type?.includes('Terrestrial') ? 0.025 : 0.008,
    roughness: surfaceTexture ? 0.76 : data.name === 'Venus' ? 0.92 : 0.84,
    metalness: 0.01
  };
  useFrame((_, delta) => {
    if (!ref.current) return;
    if (autoSpin) ref.current.rotation.y += delta * 0.035;
    if (cloudRef.current && autoSpin) cloudRef.current.rotation.y += delta * 0.041;
    if (orbitRef.current && autoSpin && orbitSpeed) orbitRef.current.rotation.y += delta * orbitSpeed;
    const targetScale = selected ? 1.13 : 1;
    ref.current.scale.setScalar(THREE.MathUtils.damp(ref.current.scale.x, targetScale, 7, delta));
  });
  return (
    <group ref={orbitRef}>
      <group position={position} rotation={data.tilted ? [0, 0, -0.5] : [0, 0, 0]}>
        <mesh ref={ref} castShadow={castShadow} receiveShadow={receiveShadow} onClick={(e) => { e.stopPropagation(); onSelect?.(data); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
          <sphereGeometry args={[data.radius, 96, 64]} />
          {surfaceTexture ? (
            <meshPhysicalMaterial {...surfaceMaterialProps} clearcoat={0.14} clearcoatRoughness={0.42} specularIntensity={0.48} />
          ) : (
            <meshStandardMaterial {...surfaceMaterialProps} />
          )}
        </mesh>
        {cloudTexture && (
          <mesh ref={cloudRef} scale={data.radius * 1.012} raycast={() => null}>
            <sphereGeometry args={[1, 96, 64]} />
            <meshStandardMaterial
              map={cloudMapTexture ? null : cloudTexture}
              alphaMap={cloudMapTexture || null}
              color="#ffffff"
              transparent
              opacity={cloudOpacity}
              roughness={1}
              metalness={0}
              depthWrite={false}
            />
          </mesh>
        )}
        {showAtmosphere && ['Earth', 'Venus'].includes(data.name) && <Atmosphere radius={data.radius} color={data.name === 'Earth' ? '#4ca8ff' : '#f6c77d'} />}
        {data.ring && (
          <mesh rotation={[Math.PI / 2.35, 0, 0]} onClick={(e) => { e.stopPropagation(); onSelect?.(data); }}>
            <ringGeometry args={[data.radius * 1.28, data.radius * 2.25, 160]} />
            <shaderMaterial
              transparent
              side={THREE.DoubleSide}
              depthWrite={false}
              uniforms={{
                ringMap: { value: ringTexture },
                ringColor: { value: new THREE.Color('#e3d2ad') },
                shadowColor: { value: new THREE.Color('#66563f') },
                innerRadius: { value: data.radius * 1.28 },
                ringWidth: { value: data.radius * (2.25 - 1.28) }
              }}
              vertexShader={`varying vec3 vPosition; void main(){vPosition=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`}
              fragmentShader={`uniform sampler2D ringMap; uniform vec3 ringColor; uniform vec3 shadowColor; uniform float innerRadius; uniform float ringWidth; varying vec3 vPosition; void main(){float radial=length(vPosition.xy); float radialUv=clamp((radial-innerRadius)/ringWidth,0.0,1.0); float profile=texture2D(ringMap,vec2(radialUv,0.5)).r; float cassini=smoothstep(0.004,0.012,abs(radialUv-0.58)); float alpha=(0.08+profile*0.78)*cassini; vec3 color=mix(shadowColor,ringColor,profile); gl_FragColor=vec4(color,alpha);}`}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}

function Sun({ onSelect, selected, running, surfaceTexture }) {
  const ref = useRef();
  const proceduralTexture = useMemo(createSunTexture, []);
  const texture = surfaceTexture || proceduralTexture;
  useFrame((_, delta) => {
    if (ref.current && running) ref.current.rotation.y += delta * 0.012;
  });
  return (
    <group>
      <mesh ref={ref} onClick={(event) => { event.stopPropagation(); onSelect(sunData); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
        <sphereGeometry args={[sunData.radius, 96, 64]} />
        <meshBasicMaterial map={texture} />
      </mesh>
      <Atmosphere radius={sunData.radius * (selected ? 1.34 : 1.22)} color="#ff9d38" />
      <pointLight position={[0, 0, 0]} intensity={100} distance={22} decay={1.6} />
    </group>
  );
}

function TwinklingStars({ count, radius, depth, factor, saturation }) {
  const { geometry, uniforms } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const frequencies = new Float32Array(count);
    const twinkleStrengths = new Float32Array(count);
    const starColor = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const distance = radius + Math.random() * depth;
      const vertical = Math.random() * 2 - 1;
      const horizontal = Math.sqrt(1 - vertical * vertical);
      const angle = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(angle) * horizontal * distance;
      positions[i * 3 + 1] = vertical * distance;
      positions[i * 3 + 2] = Math.sin(angle) * horizontal * distance;

      const warmStar = Math.random() < 0.18;
      starColor.setHSL(warmStar ? 0.1 + Math.random() * 0.06 : 0.56 + Math.random() * 0.16, saturation, 0.82 + Math.random() * 0.16);
      colors[i * 3] = starColor.r;
      colors[i * 3 + 1] = starColor.g;
      colors[i * 3 + 2] = starColor.b;
      sizes[i] = (0.45 + Math.random() * 0.9) * factor;
      phases[i] = Math.random() * Math.PI * 2;
      frequencies[i] = 0.45 + Math.random() * 1.25;
      twinkleStrengths[i] = 0.35 + Math.random() * 0.65;
    }

    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    starGeometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    starGeometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    starGeometry.setAttribute('aFrequency', new THREE.BufferAttribute(frequencies, 1));
    starGeometry.setAttribute('aTwinkleStrength', new THREE.BufferAttribute(twinkleStrengths, 1));
    return { geometry: starGeometry, uniforms: { uTime: { value: 0 } } };
  }, [count, radius, depth, factor, saturation]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        uniforms={uniforms}
        vertexShader={`
          uniform float uTime;
          attribute vec3 aColor;
          attribute float aSize;
          attribute float aPhase;
          attribute float aFrequency;
          attribute float aTwinkleStrength;
          varying vec3 vColor;
          varying float vTwinkle;
          void main() {
            float pulse = 0.62 + 0.38 * (0.5 + 0.5 * sin(uTime * aFrequency + aPhase));
            float shimmer = 0.94 + 0.06 * sin(uTime * aFrequency * 2.1 + aPhase * 1.7);
            vTwinkle = mix(0.9, pulse * shimmer, aTwinkleStrength);
            vColor = aColor;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * (90.0 / max(-mvPosition.z, 1.0)) * (0.82 + vTwinkle * 0.3);
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={`
          varying vec3 vColor;
          varying float vTwinkle;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            float core = 1.0 - smoothstep(0.06, 0.24, d);
            float halo = exp(-d * 9.0) * 0.2;
            float alpha = min(1.0, (core + halo) * vTwinkle);
            gl_FragColor = vec4(vColor * (0.8 + vTwinkle * 0.35), alpha);
          }
        `}
      />
    </points>
  );
}

function SystemScene({ selected, onSelect, compact = false, running = true, showOrbits = true }) {
  const earthTextures = useEarthTextureMaps();
  const solarTextures = useSolarTextureMaps();
  return (
    <>
      <TwinklingStars radius={80} depth={50} count={compact ? 1200 : 4800} factor={3.2} saturation={0.24} />
      <TwinklingStars radius={42} depth={28} count={compact ? 180 : 700} factor={4.4} saturation={0.38} />
      <ambientLight intensity={0.32} />
      <Sun onSelect={onSelect} selected={selected?.name === sunData.name} running={running} surfaceTexture={solarTextures.Sun} />
      {showOrbits && planetData.map((planet) => (
        <mesh key={`orbit-${planet.name}`} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[planet.distance - 0.006, planet.distance + 0.006, 160]} />
          <meshBasicMaterial color="#8fb5c1" transparent opacity={0.15} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {planetData.map((planet, index) => (
        <Planet
          key={planet.name}
          data={planet}
          position={[Math.cos(index * 0.78) * planet.distance, 0, Math.sin(index * 0.78) * planet.distance]}
          onSelect={onSelect}
          selected={selected?.name === planet.name}
          autoSpin={running}
          orbitSpeed={compact ? 0 : 0.025 / Math.sqrt(planet.distance)}
          cloudOpacity={planet.name === 'Earth' ? 0.28 : 0.75}
          surfaceTexture={planet.name === 'Earth' ? earthTextures.surfaceTexture : solarTextures[planet.name]}
          normalTexture={planet.name === 'Earth' ? earthTextures.normalTexture : undefined}
          cloudMapTexture={planet.name === 'Earth' ? earthTextures.cloudTexture : undefined}
          ringTexture={planet.name === 'Saturn' ? solarTextures.SaturnRing : undefined}
        />
      ))}
    </>
  );
}

function ObjectPreviewScene({ object }) {
  const earthTextures = useEarthTextureMaps();
  const solarTextures = useSolarTextureMaps();
  if (object.name === sunData.name) {
    return <><ambientLight intensity={0.12} /><Sun onSelect={() => {}} selected={false} running surfaceTexture={solarTextures.Sun} /></>;
  }
  const previewData = { ...object, radius: object.ring ? 0.48 : 0.92 };
  return (
    <>
      <ambientLight intensity={0.16} />
      <pointLight position={[4, 3, 5]} intensity={34} distance={14} decay={2} />
      <Planet
        data={previewData}
        position={[0, 0, 0]}
        autoSpin
        surfaceTexture={object.name === 'Earth' ? earthTextures.surfaceTexture : solarTextures[object.name]}
        normalTexture={object.name === 'Earth' ? earthTextures.normalTexture : undefined}
        cloudMapTexture={object.name === 'Earth' ? earthTextures.cloudTexture : undefined}
        cloudOpacity={object.name === 'Earth' ? 0.34 : 0.75}
        ringTexture={object.name === 'Saturn' ? solarTextures.SaturnRing : undefined}
      />
    </>
  );
}

function ObjectPreview({ object }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 3.5], fov: 38 }} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
      <Suspense fallback={null}><ObjectPreviewScene object={object} /></Suspense>
    </Canvas>
  );
}

function LibraryPlanetModel({ object }) {
  const textureFiles = {
    earth: ['earth_day_4096.jpg', 'earth_normal_2048.jpg', 'earth_clouds_1024.png'],
    mars: ['2k_mars.jpg'],
    europa: ['images/europa-galileo-mosaic.jpg'],
    titan: ['images/titan-cassini-mosaic.jpg'],
    sun: ['2k_sun.jpg'],
    moon: ['moon_1024.jpg']
  }[object.model];
  const textures = useLoader(THREE.TextureLoader, textureFiles.map(file => (
    file.startsWith('images/')
      ? `${import.meta.env.BASE_URL}${file}`
      : `${import.meta.env.BASE_URL}textures/${file}`
  )));
  const maps = useMemo(() => {
    textures.forEach((texture, index) => {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.anisotropy = 8;
      texture.colorSpace = object.model === 'earth' && index > 0
        ? THREE.NoColorSpace
        : THREE.SRGBColorSpace;
      texture.needsUpdate = true;
    });
    return textures;
  }, [object.model, textures]);

  if (object.model === 'sun') {
    return <><ambientLight intensity={0.08} /><Sun onSelect={() => {}} selected={false} running surfaceTexture={maps[0]} /></>;
  }

  const basePlanet = object.model === 'earth'
    ? planetData.find(planet => planet.name === 'Earth')
    : object.model === 'mars'
      ? planetData.find(planet => planet.name === 'Mars')
      : object.model === 'moon'
        ? { name: 'Moon', type: 'Terrestrial satellite', color: '#a9a9a6', accent: '#e4e0d6' }
      : {
        name: object.model === 'europa' ? 'Europa' : 'Titan',
        type: 'Icy moon',
        color: object.model === 'europa' ? '#b7c3c4' : '#c9833e',
        accent: object.model === 'europa' ? '#edf1e9' : '#e5b46d'
      };
  const data = { ...basePlanet, radius: 1, ring: false };

  return (
    <>
      <ambientLight intensity={0.19} />
      <pointLight position={[4, 3, 5]} intensity={35} distance={14} decay={2} />
      <Planet
        data={data}
        position={[0, 0, 0]}
        autoSpin
        surfaceTexture={maps[0]}
        normalTexture={object.model === 'earth' ? maps[1] : undefined}
        cloudMapTexture={object.model === 'earth' ? maps[2] : undefined}
        cloudOpacity={0.38}
      />
      {object.model === 'titan' && <Atmosphere radius={1} color="#d58c43" />}
    </>
  );
}

function BlackHoleModel() {
  const diskRef = useRef();
  const diskMaterialRef = useRef();
  useFrame((_, delta) => {
    if (diskRef.current) diskRef.current.rotation.z += delta * 0.12;
    if (diskMaterialRef.current) diskMaterialRef.current.uniforms.uTime.value += delta;
  });
  return (
    <group rotation={[1.02, 0, -0.12]}>
      <ambientLight intensity={0.04} />
      <pointLight position={[0, 0, 1.2]} color="#ffb05a" intensity={2.2} distance={6} />
      <group ref={diskRef}>
        <mesh>
          <ringGeometry args={[0.61, 1.72, 256]} />
          <shaderMaterial
            ref={diskMaterialRef}
            transparent
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            uniforms={{ uTime: { value: 0 } }}
            vertexShader={`varying vec3 vPosition; varying vec2 vUv; void main(){vPosition=position;vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`}
            fragmentShader={`uniform float uTime; varying vec3 vPosition; varying vec2 vUv; float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),f.y);} float fbm(vec2 p){float v=0.0;float a=0.5;for(int i=0;i<4;i++){v+=noise(p)*a;p=p*2.03+vec2(7.1,3.7);a*=0.5;}return v;} void main(){float r=length(vPosition.xy);float a=atan(vPosition.y,vPosition.x);float turbulence=fbm(vec2(a*3.1,r*12.0-uTime*0.34));float warp=(turbulence-0.5)*0.12;float t=clamp((r-0.61+warp)/1.11,0.0,1.0);float inner=pow(1.0-t,1.65);float edge=smoothstep(0.0,0.035,t)*(1.0-smoothstep(0.82,1.0,t));float beaming=0.38+0.62*smoothstep(-0.35,0.9,cos(a+0.32));float filaments=0.55+turbulence*0.9;vec3 outer=vec3(0.47,0.035,0.02);vec3 mid=vec3(1.0,0.18,0.025);vec3 hot=vec3(1.0,0.8,0.46);vec3 color=mix(outer,mid,smoothstep(0.0,0.64,inner));color=mix(color,hot,pow(inner,5.0)*0.82);color*=beaming*filaments;float alpha=edge*(0.3+inner*0.78)*filaments;gl_FragColor=vec4(color,alpha);}`}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[0.585, 0.018, 16, 160]} />
          <shaderMaterial
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            vertexShader={`varying vec3 vPosition;void main(){vPosition=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`}
            fragmentShader={`varying vec3 vPosition;void main(){float a=atan(vPosition.y,vPosition.x);float doppler=0.28+0.72*smoothstep(-0.45,0.9,cos(a+0.28));vec3 dim=vec3(1.0,0.25,0.04);vec3 hot=vec3(1.0,0.91,0.68);gl_FragColor=vec4(mix(dim,hot,doppler),0.38+doppler*0.58);}`}
          />
        </mesh>
      </group>
      <mesh>
        <sphereGeometry args={[0.55, 96, 64]} />
        <meshBasicMaterial color="#000104" />
      </mesh>
      <mesh position={[0, 0, 1.03]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.055, 0.82, 32, 1, true]} />
        <meshBasicMaterial color="#8bdcff" transparent opacity={0.08} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, -1.03]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.04, 0.68, 32, 1, true]} />
        <meshBasicMaterial color="#79d9ff" transparent opacity={0.025} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function NebulaModel() {
  const cloudRef = useRef();
  useFrame((_, delta) => {
    if (cloudRef.current) {
      cloudRef.current.rotation.y += delta * 0.009;
      cloudRef.current.rotation.z += delta * 0.003;
    }
  });
  return (
    <group>
      <NebulaBackground />
      <Stars radius={18} depth={16} count={2600} factor={2.2} fade />
      <NebulaCloudField ref={cloudRef} />
    </group>
  );
}

const NebulaCloudField = React.forwardRef(function NebulaCloudField(_, ref) {
  const geometry = useMemo(() => {
    const count = 36000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const opacities = new Float32Array(count);
    const clumps = [
      { center: [-0.92, 0.02, -0.1], spread: [0.34, 0.34, 0.27] },
      { center: [-0.54, 0.36, 0.12], spread: [0.34, 0.36, 0.26] },
      { center: [-0.12, 0.14, -0.12], spread: [0.42, 0.39, 0.31] },
      { center: [0.38, -0.22, 0.12], spread: [0.39, 0.36, 0.29] },
      { center: [0.86, 0.12, -0.08], spread: [0.3, 0.34, 0.25] },
      { center: [0.02, -0.5, 0.02], spread: [0.46, 0.24, 0.3] }
    ];
    let seed = 739391;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const gaussian = () => Math.sqrt(-2 * Math.log(Math.max(random(), 0.00001))) * Math.cos(random() * Math.PI * 2);

    for (let index = 0; index < count; index++) {
      const sample = random();
      let x;
      let y;
      let z;
      if (sample < 0.88) {
        const clump = clumps[Math.floor(random() * clumps.length)];
        x = clump.center[0] + gaussian() * clump.spread[0];
        y = clump.center[1] + gaussian() * clump.spread[1];
        z = clump.center[2] + gaussian() * clump.spread[2];
      } else {
        const t = random() * 2 - 1;
        x = t * 1.48;
        y = Math.sin(t * 2.8) * 0.35 + t * 0.16 + gaussian() * 0.14;
        z = gaussian() * 0.34;
      }
      y += Math.sin(x * 3.2 + z * 2.1) * 0.045;
      positions[index * 3] = x;
      positions[index * 3 + 1] = y;
      positions[index * 3 + 2] = z;

      const hue = y < -0.38
        ? 0.075 + random() * 0.045
        : y < 0.18
          ? 0.91 + random() * 0.09
          : 0.63 + random() * 0.08;
      const color = new THREE.Color().setHSL(
        hue,
        0.68 + random() * 0.24,
        0.34 + random() * 0.32
      );
      if (random() < 0.025) color.lerp(new THREE.Color('#d9edff'), 0.72);
      colors[index * 3] = color.r;
      colors[index * 3 + 1] = color.g;
      colors[index * 3 + 2] = color.b;
      sizes[index] = 0.055 + Math.pow(random(), 2.2) * 0.27;
      opacities[index] = 0.012 + random() * 0.05;
    }

    const points = new THREE.BufferGeometry();
    points.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    points.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    points.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    points.setAttribute('aOpacity', new THREE.BufferAttribute(opacities, 1));
    return points;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group ref={ref} position={[0, -0.06, 0]} scale={[0.84, 0.82, 0.84]} rotation={[0.16, 0.08, -0.12]}>
      <points geometry={geometry}>
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={`attribute vec3 color;attribute float aSize;attribute float aOpacity;varying vec3 vColor;varying float vOpacity;void main(){vColor=color;vOpacity=aOpacity;vec4 mvPosition=modelViewMatrix*vec4(position,1.0);gl_PointSize=clamp(aSize*(340.0/-mvPosition.z),2.0,35.0);gl_Position=projectionMatrix*mvPosition;}`}
          fragmentShader={`varying vec3 vColor;varying float vOpacity;void main(){vec2 p=gl_PointCoord-0.5;float r=length(p);if(r>0.5)discard;float cloud=exp(-r*r*8.0);float bright=exp(-r*r*32.0);gl_FragColor=vec4(vColor*(0.6+bright*0.9),cloud*vOpacity);}`}
        />
      </points>
      <mesh position={[-0.08, 0.08, 0.02]} scale={[0.055, 0.055, 0.055]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshBasicMaterial color="#dcecff" toneMapped={false} />
      </mesh>
      <mesh position={[0.56, -0.16, -0.08]} scale={[0.035, 0.035, 0.035]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial color="#f4d2ff" toneMapped={false} />
      </mesh>
    </group>
  );
});

function NebulaBackground() {
  return (
    <mesh scale={18} raycast={() => null}>
      <sphereGeometry args={[1, 48, 32]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        vertexShader={`varying vec3 vDirection;void main(){vDirection=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`}
        fragmentShader={`varying vec3 vDirection;float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float noise(vec3 p){vec3 i=floor(p);vec3 f=fract(p);f=f*f*(3.0-2.0*f);float a=hash(i);float b=hash(i+vec3(1.0,0.0,0.0));float c=hash(i+vec3(0.0,1.0,0.0));float d=hash(i+vec3(1.0,1.0,0.0));float e=hash(i+vec3(0.0,0.0,1.0));float f1=hash(i+vec3(1.0,0.0,1.0));float g=hash(i+vec3(0.0,1.0,1.0));float h=hash(i+vec3(1.0,1.0,1.0));return mix(mix(mix(a,b,f.x),mix(c,d,f.x),f.y),mix(mix(e,f1,f.x),mix(g,h,f.x),f.y),f.z);}void main(){vec3 d=normalize(vDirection);float clouds=noise(d*7.0)*0.7+noise(d*15.0)*0.3;float band=exp(-pow((d.y+0.08)*1.35,2.0));float haze=smoothstep(0.3,0.72,clouds)*0.38+band*0.12;vec3 navy=vec3(0.008,0.022,0.08);vec3 blue=vec3(0.018,0.065,0.2);vec3 indigo=vec3(0.035,0.105,0.31);vec3 color=mix(navy,blue,smoothstep(-0.75,0.7,d.y)*0.58+haze);color=mix(color,indigo,band*0.28);gl_FragColor=vec4(color,1.0);}`}
      />
    </mesh>
  );
}

function MilkyWayModel() {
  const galaxyRef = useRef();
  const geometry = useMemo(() => {
    const count = 24000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const color = new THREE.Color();
    let seed = 91027;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let index = 0; index < count; index++) {
      const radius = 0.06 + Math.sqrt(random()) * 1.78;
      const arm = Math.floor(random() * 4);
      const armSpread = (random() - 0.5) * (0.28 + radius * 0.16);
      const angle = arm * Math.PI / 2 + radius * 2.25 + armSpread;
      const clump = random() < 0.18 ? (random() - 0.5) * 0.3 : 0;
      const warpedRadius = radius + clump;
      positions[index * 3] = Math.cos(angle) * warpedRadius;
      positions[index * 3 + 1] = (random() - 0.5) * 0.12 * (1.8 - Math.min(radius, 1.7)) + Math.sin(angle * 2.0) * 0.018;
      positions[index * 3 + 2] = Math.sin(angle) * warpedRadius;
      const age = random();
      color.setHSL(radius < 0.48 ? 0.105 + random() * 0.035 : age < 0.16 ? 0.06 : 0.58 + random() * 0.12, radius < 0.48 ? 0.48 : 0.34 + random() * 0.35, 0.58 + random() * 0.35);
      colors[index * 3] = color.r;
      colors[index * 3 + 1] = color.g;
      colors[index * 3 + 2] = color.b;
      sizes[index] = (0.22 + Math.pow(random(), 4) * 1.5) * (radius < 0.42 ? 1.25 : 1);
    }
    const points = new THREE.BufferGeometry();
    points.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    points.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    points.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    return points;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, delta) => {
    if (galaxyRef.current) galaxyRef.current.rotation.y += delta * 0.025;
  });
  return (
    <group ref={galaxyRef} scale={0.72} rotation={[0.76, 0, 0.1]}>
      <Stars radius={15} depth={14} count={1800} factor={1.6} fade />
      <mesh position={[0, 0, -0.08]}>
        <planeGeometry args={[3.8, 3.8]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={`varying vec3 vPosition;void main(){vPosition=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`}
          fragmentShader={`varying vec3 vPosition;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),f.y);}float fbm(vec2 p){float v=0.0;float a=0.5;for(int i=0;i<4;i++){v+=noise(p)*a;p=p*2.02+vec2(4.3,8.1);a*=0.5;}return v;}void main(){float r=length(vPosition.xy);float a=atan(vPosition.y,vPosition.x);float fade=1.0-smoothstep(1.24,1.92,r);float phase=4.0*(a-0.78*log(r+0.075));float arm=pow(max(0.0,cos(phase)),1.15);float cloud=fbm(vPosition.xy*7.0+vec2(8.0,3.0));float clumps=0.35+0.65*cloud;float core=exp(-r*r*13.0);float halo=exp(-r*r*2.6);float spiral=arm*clumps;vec3 cool=vec3(0.18,0.34,0.92);vec3 rose=vec3(0.98,0.24,0.46);vec3 gold=vec3(1.0,0.68,0.32);vec3 color=mix(cool,rose,clumps*0.76);color=mix(color,gold,core*0.94);float alpha=fade*(spiral*0.78+core*0.58+halo*0.12);gl_FragColor=vec4(color,alpha);}`}
        />
      </mesh>
      <points geometry={geometry}>
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={`attribute vec3 color;attribute float aSize;varying vec3 vColor;void main(){vColor=color;vec4 mvPosition=modelViewMatrix*vec4(position,1.0);gl_PointSize=clamp(aSize*(11.0/-mvPosition.z),1.0,9.0);gl_Position=projectionMatrix*mvPosition;}`}
          fragmentShader={`varying vec3 vColor; void main(){vec2 p=gl_PointCoord-0.5;float r=length(p);float glow=exp(-r*r*34.0);float core=exp(-r*r*210.0);if(r>0.5)discard;gl_FragColor=vec4(vColor*(0.46+core*2.4),glow*0.85+core*0.15);}`}
        />
      </points>
      <mesh scale={[0.44, 0.28, 0.36]}>
        <sphereGeometry args={[1, 48, 32]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={`varying vec3 vNormal;varying vec3 vView;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vNormal=normalize(normalMatrix*normal);vView=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`}
          fragmentShader={`varying vec3 vNormal;varying vec3 vView;void main(){float rim=pow(1.0-max(dot(normalize(vNormal),normalize(vView)),0.0),2.0);vec3 c=mix(vec3(1.0,0.34,0.14),vec3(1.0,0.86,0.57),pow(rim,0.6));gl_FragColor=vec4(c,rim*0.66);}`}
        />
      </mesh>
      <mesh scale={[0.19, 0.15, 0.16]}>
        <sphereGeometry args={[1, 40, 28]} />
        <meshBasicMaterial color="#fff0c1" toneMapped={false} />
      </mesh>
      <pointLight color="#ffbc76" intensity={3} distance={5} />
    </group>
  );
}

function LibraryObjectScene({ object }) {
  if (object.model === 'black-hole') {
    return <><Stars radius={16} depth={16} count={1300} factor={1.8} fade /><BlackHoleModel /></>;
  }
  if (object.model === 'nebula') return <NebulaModel />;
  if (object.model === 'milky-way') return <MilkyWayModel />;
  return <LibraryPlanetModel object={object} />;
}

function LibraryObjectModel({ object }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4], fov: 38 }} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
      <Suspense fallback={null}>
        <LibraryObjectScene object={object} />
        <OrbitControls enablePan={false} enableDamping dampingFactor={0.08} minDistance={2.1} maxDistance={8} />
      </Suspense>
    </Canvas>
  );
}

const nav = [
  { id: 'explore', label: 'Explore Space', icon: Compass },
  { id: 'solar', label: 'Solar System', icon: Orbit },
  { id: 'library', label: 'Celestial Objects', icon: Telescope },
  { id: 'history', label: 'Space Missions', icon: History },
  { id: 'missions', label: 'Space History and Formation', icon: Rocket },
  { id: 'arcade', label: 'Cosmic Arcade', icon: Trophy },
  { id: 'cosmos', label: 'COSMOS AI', icon: Atom }
];

function TopBar({ page, onMenu, onStartup }) {
  return (
    <header className="topbar">
      <button className="icon-button menu-button" onClick={onMenu} aria-label="Open menu"><Menu size={18} /></button>
      <div className="breadcrumb"><span>ORBIT</span><ChevronRight size={13} /><strong>{nav.find(n => n.id === page)?.label}</strong></div>
      <div className="top-actions">
        <div className="system-status"><span className="status-dot" /> DATABASE READY</div>
        <button className="startup-return" onClick={onStartup} aria-label="Return to startup screen" title="Return to startup screen"><Home size={15}/><span>STARTUP</span></button>
        <button className="icon-button" aria-label="Audio"><Volume2 size={16} /></button>
        <button className="icon-button" aria-label="Settings"><Settings size={16} /></button>
        <button className="avatar" aria-label="Profile"><User size={16} /></button>
      </div>
    </header>
  );
}

function Sidebar({ page, setPage, open, setOpen }) {
  return (
    <>
      {open && <button className="sidebar-backdrop" onClick={() => setOpen(false)} aria-label="Close menu" />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <button className="brand" onClick={() => setPage('solar')}>
          <span className="brand-mark"><Orbit size={21} /></span>
          <span><b>ORBIT</b><small>EXPLORATION OS</small></span>
        </button>
        <nav>
          {nav.map(({ id, label, icon: Icon }) => (
            <button key={id} className={page === id ? 'active' : ''} onClick={() => { setPage(id); setOpen(false); }}>
              <Icon size={17} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="pilot-card">
          <div className="pilot-ring">07</div>
          <div><small>EXPLORER LEVEL</small><b>PILOT</b></div>
        </div>
      </aside>
    </>
  );
}

function SolarOrbitControls({ compact, enterSignal }) {
  const controlsRef = useRef();
  const camera = useThree(state => state.camera);
  const enteringOrbit = useRef(false);
  const targetPosition = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  useEffect(() => {
    if (enterSignal > 0) enteringOrbit.current = true;
  }, [enterSignal]);
  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !enteringOrbit.current) return;
    if (controls.getDistance() <= 18.6) {
      enteringOrbit.current = false;
      return;
    }
    direction.current.copy(camera.position).sub(controls.target).normalize();
    targetPosition.current.copy(controls.target).addScaledVector(direction.current, 18.5);
    camera.position.lerp(targetPosition.current, 1 - Math.exp(-delta * 2.2));
    controls.update();
  });
  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      minDistance={6}
      maxDistance={32}
      autoRotate={compact}
      autoRotateSpeed={0.18}
    />
  );
}

function SolarCanvas({ selected, onSelect, compact = false, running = true, showOrbits = true, enterSignal = 0 }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, compact ? 6 : 10, compact ? 10 : 17], fov: compact ? 42 : 48 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
      <Suspense fallback={null}>
        <SystemScene selected={selected} onSelect={onSelect} compact={compact} running={running} showOrbits={showOrbits} />
        <SolarOrbitControls compact={compact} enterSignal={enterSignal} />
      </Suspense>
    </Canvas>
  );
}

function SolarSystem() {
  const [selected, setSelected] = useState(planetData[2]);
  const [running, setRunning] = useState(true);
  const [showOrbits, setShowOrbits] = useState(true);
  const [enterSignal, setEnterSignal] = useState(0);
  const [immersive, setImmersive] = useState(false);

  useEffect(() => {
    if (!immersive) return undefined;
    const handleKeyDown = event => {
      if (event.key === 'Escape') setImmersive(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [immersive]);

  const enterOrbit = () => {
    setEnterSignal(signal => signal + 1);
    setImmersive(true);
  };

  if (immersive) {
    return (
      <section className="solar-immersive" aria-label="Solar System orbit view">
        <img
          className="solar-space-backdrop"
          src={`${import.meta.env.BASE_URL}images/carina-nebula.jpg`}
          alt=""
          aria-hidden="true"
          draggable="false"
        />
        <div className="solar-immersive-canvas">
          <SolarCanvas selected={selected} onSelect={setSelected} running={running} showOrbits={showOrbits} enterSignal={enterSignal} />
        </div>
        <div className="solar-immersive-controls">
          <span>DRAG TO ROTATE · SCROLL TO ZOOM</span>
          <button className="exit-orbit-button" onClick={() => setImmersive(false)}>EXIT ORBIT <X size={14}/></button>
        </div>
      </section>
    );
  }

  return (
    <div className="solar-layout">
      <section className="solar-canvas panel">
        <div className="canvas-toolbar">
          <span><span className="status-dot" /> ORBITAL VIEW · SELECT A WORLD TO LEARN</span>
          <div>
            <button className="enter-orbit-button" onClick={enterOrbit}><Orbit size={13}/> ENTER ORBIT</button>
            <button className="icon-button" aria-label={running ? 'Pause animation' : 'Resume animation'} title={running ? 'Pause animation' : 'Resume animation'} onClick={() => setRunning(!running)}>{running ? <Pause size={15}/> : <Play size={15}/>}</button>
            <button className={`icon-button ${showOrbits ? 'selected-control' : ''}`} aria-label={showOrbits ? 'Hide orbital paths' : 'Show orbital paths'} title={showOrbits ? 'Hide orbital paths' : 'Show orbital paths'} onClick={() => setShowOrbits(value => !value)}><Gauge size={15}/></button>
          </div>
        </div>
        <img
          className="solar-space-backdrop"
          src={`${import.meta.env.BASE_URL}images/carina-nebula.jpg`}
          alt=""
          aria-hidden="true"
          draggable="false"
        />
        <SolarCanvas selected={selected} onSelect={setSelected} running={running} showOrbits={showOrbits} enterSignal={enterSignal} />
        <div className="scale-note">NOT TO SCALE</div>
      </section>
      <aside className="object-panel panel">
        <div className="object-header">
          <div><small>SELECTED CELESTIAL OBJECT</small><h2>{selected.name}</h2></div>
          <span className="class-badge">{selected.type}</span>
        </div>
        <div className={`planet-large ${selected.name === sunData.name ? 'sun-preview' : ''}`} style={{ '--planet': selected.color, '--accent': selected.accent }}>
          <ObjectPreview object={selected} />
        </div>
        <div className="object-data">
          <div><small>ORBITAL PERIOD</small><b>{selected.period}</b></div>
          <div><small>AVERAGE TEMPERATURE</small><b>{selected.temp}</b></div>
          <div><small>SURFACE GRAVITY</small><b>{selected.gravity}</b></div>
          <div><small>{selected.name === sunData.name ? 'ORBITING PLANETS' : 'CONFIRMED MOONS'}</small><b>{selected.moons}</b></div>
        </div>
        <article className="object-learning">
          <small>FIELD GUIDE</small>
          <p>{selected.fact}</p>
          <small>COMPOSITION</small>
          <p>{selected.composition}</p>
          <span>VISUAL MODEL IS NOT TO SCALE · MOON COUNTS MAY CHANGE WITH NEW OBSERVATIONS</span>
        </article>
      </aside>
      <div className="planet-list panel">
        <button key={sunData.name} className={selected.name === sunData.name ? 'active' : ''} onClick={() => setSelected(sunData)}>
          <span className="sun-list-dot" />Sun
        </button>
        {planetData.map(p => (
          <button key={p.name} className={selected.name === p.name ? 'active' : ''} onClick={() => setSelected(p)}>
            <span style={{ '--dot': p.color }} />{p.name}
          </button>
        ))}
      </div>
    </div>
  );
}

const libraryObjects = [
  {
    id: 'earth', name: 'Earth', category: 'SOLAR SYSTEM', classification: 'TERRESTRIAL PLANET', model: 'earth',
    image: 'images/iss-earth.jpg', imageAlt: 'Earth observed from the International Space Station',
    imageCredit: 'NASA / Johnson Space Center', scale: '1 AU from the Sun · about 4.54 billion years old',
    summary: 'Earth is a differentiated rocky planet with liquid-water oceans, a dynamic atmosphere, and the only confirmed biosphere known to science.',
    formation: 'Earth accreted from rocky and metallic material in the inner Solar System about 4.54 billion years ago. Heating and impacts separated much of its dense metal into a core; a giant impact early in its history likely formed the Moon.',
    history: 'The planet’s surface is continually reshaped by plate tectonics, volcanism, erosion, and impacts. Geological records preserve evidence of ancient oceans and life extending back billions of years.',
    study: 'Scientists combine satellite imaging, seismology, ocean measurements, field geology, and atmospheric monitoring to understand Earth as an interconnected system.',
    examples: ['International Space Station observations', 'Landsat and Earth-observing satellites', 'Seismic and ocean monitoring']
  },
  {
    id: 'mars', name: 'Mars', category: 'SOLAR SYSTEM', classification: 'TERRESTRIAL PLANET', model: 'mars',
    image: 'textures/2k_mars.jpg', imageAlt: 'Mars surface texture map',
    imageCredit: 'Solar System Scope · CC BY 4.0', scale: '1.52 AU from the Sun · about 4.5 billion years old',
    summary: 'Mars is a cold, rocky world with a thin carbon-dioxide atmosphere, giant volcanoes, deep canyons, and geological evidence of ancient flowing water.',
    formation: 'Mars formed from rocky material in the young Solar System. It differentiated into a metal-rich core, silicate mantle, and crust, but its smaller size allowed it to cool more quickly than Earth.',
    history: 'Ancient valleys, lake deposits, and altered minerals indicate that liquid water once flowed or persisted on parts of the surface. Mars later became colder and drier as its atmosphere thinned; the full climate history remains an active research question.',
    study: 'Orbiters map the surface and atmosphere, while landers and rovers examine local rocks, weather, and chemistry. These missions investigate habitability, geology, and the planet’s climate history.',
    examples: ['Perseverance rover and Jezero crater', 'Curiosity rover in Gale crater', 'Mars Reconnaissance Orbiter']
  },
  {
    id: 'europa', name: 'Europa', category: 'SOLAR SYSTEM', classification: 'ICY JUPITER MOON', model: 'europa',
    image: 'images/europa-galileo-mosaic.jpg', imageAlt: 'Galileo spacecraft global color view of Europa’s fractured icy surface',
    imageCredit: 'NASA / JPL-Caltech / SETI Institute · PIA19048', scale: 'Jupiter’s moon · mean radius about 1,561 km',
    summary: 'Europa is an icy moon of Jupiter whose fractured surface and magnetic measurements support the possibility of a global saltwater ocean beneath its ice shell.',
    formation: 'Europa assembled from material orbiting the young Jupiter. Its rocky interior and icy exterior separated as the moon warmed; tidal flexing driven by Jupiter and neighboring moons may help maintain heat inside.',
    history: 'Galileo Galilei identified Europa in 1610. Voyager and Galileo spacecraft revealed a young-looking, cracked ice surface. Data from Galileo strongly support a conductive subsurface layer, most plausibly a salty ocean, though its exact properties are still unknown.',
    study: 'Galileo provided the main close-up observations so far. NASA’s Europa Clipper mission is designed to make repeated flybys and investigate the ice shell, composition, geology, and ocean’s potential habitability.',
    examples: ['Galileo spacecraft magnetometer data', 'Europa Clipper flyby investigations', 'Surface ridges and disrupted ice terrain']
  },
  {
    id: 'titan', name: 'Titan', category: 'SOLAR SYSTEM', classification: 'ICY SATURN MOON', model: 'titan',
    image: 'images/titan-cassini-mosaic.jpg', imageAlt: 'Cassini global near-infrared mosaic revealing Titan’s surface beneath haze',
    imageCredit: 'NASA / JPL-Caltech / University of Arizona · PIA22770', scale: 'Saturn’s moon · mean radius about 2,575 km',
    summary: 'Titan is Saturn’s largest moon, with a dense nitrogen-rich atmosphere, methane clouds, hydrocarbon lakes, and a water-ice crust over a rocky interior.',
    formation: 'Titan formed from material in Saturn’s circumplanetary disk. Its interior likely separated into rocky and icy layers, while its thick atmosphere and methane cycle evolved over geological time.',
    history: 'Christiaan Huygens discovered Titan in 1655. Voyager 1 revealed a thick atmosphere, and the Cassini-Huygens mission later mapped the surface with radar and infrared observations; the Huygens probe landed there in 2005.',
    study: 'Cassini radar and infrared instruments revealed dunes, channels, and polar lakes hidden by haze. NASA’s Dragonfly rotorcraft mission is planned to explore Titan’s chemistry and surface environments in the future.',
    examples: ['Cassini radar and infrared mapping', 'Huygens probe landing in 2005', 'Dragonfly future surface mission']
  },
  {
    id: 'sun', name: 'The Sun', category: 'SOLAR SYSTEM', classification: 'G-TYPE MAIN-SEQUENCE STAR', model: 'sun',
    image: 'images/sun-prominences.jpg', imageAlt: 'Solar Dynamics Observatory image of prominences extending above the Sun',
    imageCredit: 'NASA / Goddard Space Flight Center / Solar Dynamics Observatory · PIA22661', scale: 'About 4.6 billion years old · 1 AU from Earth',
    summary: 'The Sun is the star at the center of our planetary system. Nuclear fusion in its core releases energy that travels outward and powers the space environment around Earth.',
    formation: 'The Sun formed about 4.6 billion years ago when gravity collapsed part of a cold molecular cloud. The surrounding disk of gas and dust supplied the material from which the planets formed.',
    history: 'The Sun has steadily fused hydrogen into helium through most of its life. Its magnetic field reverses polarity roughly every 11 years as part of the solar cycle, producing changing numbers of sunspots, flares, and coronal mass ejections.',
    study: 'Spacecraft observe the Sun across many wavelengths and sample the solar wind. Missions such as SDO and Parker Solar Probe study solar activity, the corona, and how the Sun affects planetary space weather.',
    examples: ['Solar Dynamics Observatory', 'Parker Solar Probe', 'Solar flares and coronal mass ejections']
  },
  {
    id: 'black-holes', name: 'Black Holes', category: 'DEEP SPACE', classification: 'EXTREME GRAVITATIONAL OBJECTS', model: 'black-hole',
    image: 'images/m87-black-hole-system.jpg', imageAlt: 'NASA Spitzer view of galaxy M87, home to the black hole imaged by the Event Horizon Telescope',
    imageCredit: 'NASA / JPL-Caltech / IPAC / Event Horizon Telescope Collaboration · PIA23122', scale: 'M87 is about 55 million light-years away',
    summary: 'A black hole is a region where gravity is so strong that, inside its event horizon, no path leads back out. The image shown is of M87, the host galaxy of the first black hole imaged by the Event Horizon Telescope.',
    formation: 'Stellar-mass black holes can form when the cores of sufficiently massive stars collapse. The origins and growth histories of supermassive black holes are still being investigated; they can gain mass by accretion and mergers.',
    history: 'Black holes emerged as solutions to general relativity. Astronomers built evidence from stellar orbits, X-ray-emitting accretion flows, and gravitational waves. In 2019 the Event Horizon Telescope released the first image of the shadow of the supermassive black hole in M87.',
    study: 'Researchers combine radio, optical, X-ray, and gravitational-wave observations. The M87 image is a measurement of emission around a black hole, not a photograph of the event horizon itself.',
    examples: ['M87* Event Horizon Telescope image', 'Sagittarius A* at the Milky Way’s center', 'LIGO gravitational-wave detections']
  },
  {
    id: 'nebulae', name: 'Nebulae', category: 'DEEP SPACE', classification: 'INTERSTELLAR CLOUDS', model: 'nebula',
    image: 'images/carina-nebula.jpg', imageAlt: 'Webb telescope view of the Cosmic Cliffs in the Carina Nebula',
    imageCredit: 'NASA / ESA / CSA / STScI', scale: 'Carina Nebula star-forming region · about 7,600 light-years away',
    summary: 'Nebulae are clouds of gas and dust. Some are stellar nurseries, while others are material shed by dying stars or debris from stellar explosions.',
    formation: 'Nebulae form through several processes: cold gas clouds can collapse into stars, aging stars can expel their outer layers, and supernova explosions can disperse enriched material into space.',
    history: 'Early telescopes recorded nebulae as fuzzy patches. Spectroscopy and improved telescopes later distinguished nearby gas clouds from distant galaxies and revealed their compositions, temperatures, and star-forming regions.',
    study: 'Astronomers observe nebulae in visible, infrared, radio, and other wavelengths. Infrared observatories such as Webb can see through some dust and study young stars and their surrounding material.',
    examples: ['Carina Nebula star-forming region', 'Crab Nebula supernova remnant', 'Ring Nebula planetary nebula']
  },
  {
    id: 'milky-way', name: 'The Milky Way', category: 'DEEP SPACE', classification: 'BARRED SPIRAL GALAXY', model: 'milky-way',
    image: 'images/milky-way-spitzer.jpg', imageAlt: 'Spitzer infrared panorama showing stars and star-forming regions across the Milky Way',
    imageCredit: 'NASA / JPL-Caltech / University of Wisconsin · PIA17996', scale: 'Our Solar System lies about 26,000 light-years from the galactic center',
    summary: 'The Milky Way is the barred spiral galaxy that contains our Solar System. We see its disk edge-on from within, so dust and distance make its overall structure difficult to map.',
    formation: 'The Milky Way assembled over billions of years as gas formed stars and smaller systems merged into the growing galaxy. Its detailed formation history is reconstructed from stellar ages, motions, chemistry, and surviving satellite galaxies.',
    history: 'The galaxy’s broad structure became clearer through star counts, radio astronomy, and infrared observations that penetrate dust. The central radio source Sagittarius A* is associated with a supermassive black hole.',
    study: 'Missions such as Gaia measure the positions and motions of stars, while radio and infrared telescopes map obscured regions, gas, dust, and star formation across the disk.',
    examples: ['Gaia stellar position and motion catalogues', 'Sagittarius A* at the galactic center', 'Spitzer GLIMPSE infrared survey']
  }
];

function LibraryDetail({ object, onBack }) {
  const chatTopic = {
    label: object.classification,
    title: object.name,
    summary: object.summary,
    facts: [
      ['FORMATION', object.formation],
      ['HISTORY', object.history],
      ['SCIENTIFIC STUDY', object.study]
    ],
    examples: object.examples
  };
  return (
    <div className="library-detail">
      <button className="explore-back-button library-back" onClick={onBack}><ArrowLeft size={13} /> BACK TO LIBRARY</button>
      <header className="library-detail-heading">
        <div><small>{object.category} · CELESTIAL RECORD</small><h1>{object.name}</h1><p>{object.summary}</p></div>
        <span>{object.classification}</span>
      </header>
      <div className="library-detail-grid">
        <section className="library-model-panel panel">
          <div className="library-model-canvas">
            <LibraryObjectModel key={object.id} object={object} />
            <span className="library-model-label">INTERACTIVE 3D MODEL</span>
            <span className="library-model-controls">DRAG TO ORBIT · SCROLL TO ZOOM</span>
          </div>
          <p className="library-image-credit">{object.imageCredit}</p>
        </section>
        <aside className="library-object-facts panel">
          <small>OBJECT PROFILE</small>
          <h2>{object.classification}</h2>
          <p>{object.scale}</p>
          <img src={`${import.meta.env.BASE_URL}${object.image}`} alt={object.imageAlt} />
          <span>{object.imageAlt}</span>
        </aside>
      </div>
      <section className="library-history-section">
        <div className="library-history-heading"><small>FORMATION · HISTORY · OBSERVATION</small><h2>Explore the science</h2></div>
        <div className="library-history-grid">
          {[['FORMATION', object.formation], ['HISTORY', object.history], ['SCIENTIFIC STUDY', object.study]].map(([heading, text]) => (
            <article className="library-history-card panel" key={heading}><small>{heading}</small><p>{text}</p></article>
          ))}
        </div>
      </section>
      <ExploreTopicChat guide={{ id: `library-${object.id}`, title: 'Celestial Library' }} topic={chatTopic} />
    </div>
  );
}

function Library() {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const selectedObject = libraryObjects.find(object => object.id === selectedId);
  const filtered = libraryObjects.filter(object => (
    `${object.name} ${object.category} ${object.classification}`.toLowerCase().includes(query.toLowerCase())
  ));
  const backgroundUrl = `${import.meta.env.BASE_URL}images/celestial-library-background.jpg`;

  if (selectedObject) return <LibraryDetail object={selectedObject} onBack={() => setSelectedId(null)} />;

  return (
    <div className="library-layout" style={{ '--library-backdrop': `url("${backgroundUrl}")` }}>
      <div className="library-head">
        <div><small>ASTRONOMICAL DATABASE</small><h1>Celestial Library</h1><p>Explore observed worlds and structures across the cosmos.</p></div>
        <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search the library..." aria-label="Search celestial objects" />
      </div>
      <div className="library-grid">
        {filtered.map(object => (
          <article className="library-card panel" key={object.id}>
            <div className="library-card-visual">
              <img src={`${import.meta.env.BASE_URL}${object.image}`} alt={object.imageAlt} loading="lazy" />
              <div><small>{object.category}</small><span>{object.classification}</span></div>
            </div>
            <div className="library-card-copy">
              <h3>{object.name}</h3>
              <p>{object.summary}</p>
              <span className="library-card-credit">{object.imageCredit}</span>
              <button onClick={() => setSelectedId(object.id)} aria-label={`Open ${object.name} details`}>EXPLORE OBJECT <ChevronRight size={14} /></button>
            </div>
          </article>
        ))}
        {filtered.length === 0 && <p className="library-empty">No objects match “{query}”. Try a planet, moon, star, or deep-space object.</p>}
      </div>
    </div>
  );
}

function Arcade({ selectedGame, setSelectedGame }) {
  const [answer, setAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [index, setIndex] = useState(0);
  const [quizExpanded, setQuizExpanded] = useState(false);

  useEffect(() => {
    if (!quizExpanded) return undefined;
    const handleKey = event => { if (event.key === 'Escape') setQuizExpanded(false); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [quizExpanded]);
  const questions = [
    ['Which planet has the shortest orbital period around the Sun?', ['Venus','Mercury','Mars','Neptune'], 'Mercury', 'Mercury completes one orbit in about 88 Earth days.'],
    ['Which world has the largest confirmed ring system in the Solar System?', ['Uranus','Saturn','Neptune','Jupiter'], 'Saturn', 'Saturn is known for its prominent and extensive ring system.'],
    ['Which moon is associated with a subsurface ocean and active geysers?', ['Titan','Europa','Enceladus','Ganymede'], 'Enceladus', 'Cassini observed water-rich plumes erupting from Enceladus.'],
    ['What is the Sun primarily composed of?', ['Hydrogen and helium','Iron and nickel','Rock and ice','Carbon and oxygen'], 'Hydrogen and helium', 'Hydrogen and helium make up most of the Sun.'],
    ['Which region lies beyond Neptune?', ['Asteroid Belt','Kuiper Belt','Van Allen Belt','Photon Belt'], 'Kuiper Belt', 'The Kuiper Belt contains icy bodies and dwarf planets beyond Neptune.'],
    ['What kind of galaxy is the Milky Way?', ['Barred spiral','Elliptical','Irregular','Ring galaxy'], 'Barred spiral', 'The Milky Way is a barred spiral galaxy with a central bar and spiral arms.'],
    ['What is the cosmic microwave background?', ['Ancient light from the early universe','Light from the Sun','A nearby nebula','Radio signals from pulsars'], 'Ancient light from the early universe', 'The CMB is relic radiation released when the young universe became transparent.'],
    ['What process makes stars shine?', ['Nuclear fusion','Chemical burning','Radioactive decay','Friction with dust'], 'Nuclear fusion', 'Stars release energy as light and heat through nuclear fusion in their cores.'],
    ['What is the name of the black hole at the center of the Milky Way?', ['Cygnus X-1','Sagittarius A*','M87*','Kepler-452'], 'Sagittarius A*', 'Sagittarius A* is the supermassive black hole at the center of our galaxy.'],
    ['What does a nebula mainly contain?', ['Gas and dust','Liquid oceans','Solid iron','Only dark matter'], 'Gas and dust', 'Nebulae are interstellar clouds of gas and dust, including regions where stars can form.'],
    ['Which space telescope is designed to observe mainly in infrared?', ['James Webb Space Telescope','Hubble Space Telescope','Chandra X-ray Observatory','Kepler'], 'James Webb Space Telescope', 'Webb observes primarily infrared light, allowing it to study distant and dust-obscured objects.']
  ];
  const [question, options, correct, explanation] = questions[index];
  const choose = (option) => {
    if (answer) return;
    setAnswer(option);
    if (option === correct) setScore(s => s + 100);
  };
  return (
    <div className="arcade-page">
      <header className="arcade-page-heading">
        <div><small>PLAY · EXPLORE · REPEAT</small><h1>Cosmic Arcade</h1></div>
        <div className="arcade-game-tabs" role="tablist" aria-label="Cosmic Arcade games">
          <button id="arcade-tab-quiz" type="button" role="tab" aria-label="Space Quiz" aria-selected={selectedGame === 'quiz'} className={selectedGame === 'quiz' ? 'active' : ''} onClick={() => setSelectedGame('quiz')}>
            <img className="arcade-game-card-image" src={spaceQuizThumbnail} alt="" loading="lazy" decoding="async" />
            <span className="arcade-game-card-label">SPACE QUIZ</span>
          </button>
          <button id="arcade-tab-hopper" type="button" role="tab" aria-label="Planet Hopper" aria-selected={selectedGame === 'hopper'} className={selectedGame === 'hopper' ? 'active' : ''} onClick={() => setSelectedGame('hopper')}>
            <img className="arcade-game-card-image" src={planetHopperThumbnail} alt="" loading="lazy" decoding="async" />
            <span className="arcade-game-card-label">PLANET HOPPER</span>
          </button>
          <button id="arcade-tab-stardrift" type="button" role="tab" aria-label="StarDrift" aria-selected={selectedGame === 'stardrift'} className={selectedGame === 'stardrift' ? 'active' : ''} onClick={() => setSelectedGame('stardrift')}>
            <img className="arcade-game-card-image" src={starDriftThumbnail} alt="" loading="lazy" decoding="async" />
            <span className="arcade-game-card-label">STARDRIFT</span>
          </button>
          <button id="arcade-tab-asteroid-smash" type="button" role="tab" aria-label="Asteroid Smash" aria-selected={selectedGame === 'asteroid-smash'} className={selectedGame === 'asteroid-smash' ? 'active' : ''} onClick={() => setSelectedGame('asteroid-smash')}>
            <img className="arcade-game-card-image" src={asteroidSmashThumbnail} alt="" loading="lazy" decoding="async" />
            <span className="arcade-game-card-label">ASTEROID SMASH</span>
          </button>
          <button id="arcade-tab-cosmic-snake" type="button" role="tab" aria-label="Cosmic Snake" aria-selected={selectedGame === 'cosmic-snake'} className={selectedGame === 'cosmic-snake' ? 'active' : ''} onClick={() => setSelectedGame('cosmic-snake')}>
            <img className="arcade-game-card-image" src={cosmicSnakeThumbnail} alt="" loading="lazy" decoding="async" />
            <span className="arcade-game-card-label">COSMIC SNAKE</span>
          </button>
          <button id="arcade-tab-alien-invasion" type="button" role="tab" aria-label="Alien Invasion" aria-selected={selectedGame === 'alien-invasion'} className={selectedGame === 'alien-invasion' ? 'active' : ''} onClick={() => setSelectedGame('alien-invasion')}>
            <img className="arcade-game-card-image" src={alienInvasionThumbnail} alt="" loading="lazy" decoding="async" />
            <span className="arcade-game-card-label">ALIEN INVASION</span>
          </button>
        </div>
      </header>
      <div className="arcade-game-stage" role="tabpanel" aria-labelledby={selectedGame === 'quiz' ? 'arcade-tab-quiz' : selectedGame === 'hopper' ? 'arcade-tab-hopper' : selectedGame === 'stardrift' ? 'arcade-tab-stardrift' : selectedGame === 'asteroid-smash' ? 'arcade-tab-asteroid-smash' : selectedGame === 'cosmic-snake' ? 'arcade-tab-cosmic-snake' : 'arcade-tab-alien-invasion'}>
        {selectedGame === 'quiz' ? (
          <div className={`quiz-expanded-wrapper${quizExpanded ? ' quiz-expanded' : ''}`}>
            <div className="arcade-layout">
              <section className="quiz-panel panel">
                <div className="panel-heading"><div><small>COSMIC CHALLENGE</small><h2>Space Quiz</h2></div><b>SCORE {score}</b><button type="button" className="quiz-expand-button" aria-label={quizExpanded ? 'Exit full screen' : 'Full screen'} aria-pressed={quizExpanded} onClick={() => setQuizExpanded(v => !v)}>{quizExpanded ? <Minimize2 size={15}/> : <Maximize2 size={15}/>}</button></div>
              <div className="quiz-body">
                <div className="question-index">{String(index + 1).padStart(2,'0')} / {String(questions.length).padStart(2,'0')}</div>
                <h3>{question}</h3>
                <div className="answer-grid">
                  {options.map((option, i) => (
                    <button key={option} className={`quiz-answer-card ${answer === option ? (option === correct ? 'correct' : 'wrong') : ''}`} onClick={() => choose(option)}>
                      <span className="quiz-answer-number">{String(i + 1).padStart(2,'0')}</span>
                      <span className={`quiz-answer-world quiz-answer-world-${i % 4}`} aria-hidden="true"/>
                      <span className="quiz-answer-text">{option}</span>
                      <ChevronRight className="quiz-answer-arrow" size={16} aria-hidden="true"/>
                    </button>
                  ))}
                </div>
                {answer && <div className="quiz-result">
                  <p className={answer === correct ? 'correct-text' : 'wrong-text'}>{answer === correct ? 'Correct. ' : 'Not quite. '}{explanation}</p>
                  <button className="explore-button" onClick={() => { if (index < questions.length - 1) { setIndex(index + 1); setAnswer(null); } else { setIndex(0); setAnswer(null); } }}>
                    {index < questions.length - 1 ? 'NEXT QUESTION' : 'RESTART CHALLENGE'} <ChevronRight size={15}/>
                  </button>
                </div>}
              </div>
            </section>
            <aside className="rank-panel panel">
              <Trophy size={28}/><small>DAILY RANK</small><h2>42</h2><p>8 cosmic points from the next rank</p>
              <div className="rank-progress"><span /></div>
            </aside>
          </div>
          </div>
        ) : selectedGame === 'hopper' ? <PlanetHopper/> : selectedGame === 'stardrift' ? <StarDrift onBackToArcade={() => setSelectedGame('quiz')}/> : selectedGame === 'asteroid-smash' ? <AsteroidSmash onBackToArcade={() => setSelectedGame('quiz')}/> : selectedGame === 'cosmic-snake' ? <CosmicSnake onBackToArcade={() => setSelectedGame('quiz')}/> : <AlienInvasion onBackToArcade={() => setSelectedGame('quiz')}/>}
      </div>
    </div>
  );
}

function RotatingMissionModel({ mission }) {
  const modelRef = useRef();
  useFrame((_, delta) => {
    if (modelRef.current) {
      modelRef.current.rotation.y += delta * 0.12;
      modelRef.current.rotation.x = Math.sin(performance.now() * 0.00015) * 0.035;
    }
  });
  return (
    <group ref={modelRef} scale={mission.model === 'apollo' ? 0.92 : 1}>
      {mission.model === 'sputnik' && <SputnikModel />}
      {mission.model === 'apollo' && <ApolloModel />}
      {mission.model === 'hubble' && <HubbleModel />}
      {mission.model === 'webb' && <WebbModel />}
    </group>
  );
}

function SputnikModel() {
  return (
    <group>
      <group position={[-0.92, 0, 0]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.42, 48, 32]} />
          <meshStandardMaterial color="#c6ced0" metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.405, 0.012, 8, 64]} />
          <meshStandardMaterial color="#747f82" metalness={0.9} roughness={0.3} />
        </mesh>
        {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle, index) => (
          <group key={angle} rotation={[0, angle, 0]}>
            <mesh position={[0.93, index % 2 ? -0.15 : 0.15, 0]} rotation={[0, 0, Math.PI / 2 + (index % 2 ? -0.12 : 0.12)]}>
              <cylinderGeometry args={[0.004, 0.012, 1.35, 8]} />
              <meshStandardMaterial color="#d5dddc" metalness={0.85} roughness={0.24} />
            </mesh>
            <mesh position={[1.58, index % 2 ? -0.21 : 0.21, 0]}>
              <sphereGeometry args={[0.018, 8, 8]} />
              <meshStandardMaterial color="#edf2ed" metalness={0.6} roughness={0.3} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.425, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.025, 24]} />
          <meshStandardMaterial color="#7d898a" metalness={0.8} roughness={0.35} />
        </mesh>
      </group>
      <SputnikLauncher position={[1.35, -0.02, 0]} />
    </group>
  );
}

function SputnikLauncher({ position }) {
  return (
    <group position={position} scale={0.58}>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.14, 0.16, 1.85, 24]} />
        <meshStandardMaterial color="#e1e2db" metalness={0.24} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.03, 0]}>
        <coneGeometry args={[0.14, 0.28, 24]} />
        <meshStandardMaterial color="#f0eee6" metalness={0.2} roughness={0.44} />
      </mesh>
      {[0, 1, 2, 3].map(index => {
        const angle = index * Math.PI / 2;
        const x = Math.cos(angle) * 0.24;
        const z = Math.sin(angle) * 0.24;
        return (
          <group key={index} position={[x, -0.1, z]} rotation={[0, angle, 0]}>
            <mesh>
              <cylinderGeometry args={[0.075, 0.095, 1.25, 16]} />
              <meshStandardMaterial color="#dedfd9" metalness={0.3} roughness={0.48} />
            </mesh>
            <mesh position={[0, -0.68, 0]}>
              <coneGeometry args={[0.095, 0.3, 16]} />
              <meshStandardMaterial color="#aaa99f" metalness={0.45} roughness={0.42} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0, -1.05, 0]}>
        <cylinderGeometry args={[0.075, 0.12, 0.18, 12]} />
        <meshStandardMaterial color="#353c3b" metalness={0.6} roughness={0.38} />
      </mesh>
    </group>
  );
}

function ApolloModel() {
  const gold = '#c9a35a';
  return (
    <group>
      <mesh position={[0, -0.95, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.29, 0.34, 1.35, 32]} />
        <meshStandardMaterial color="#dedbd1" metalness={0.22} roughness={0.54} />
      </mesh>
      <mesh position={[0, -0.28, 0]}>
        <cylinderGeometry args={[0.31, 0.31, 0.08, 32]} />
        <meshStandardMaterial color="#242b2c" metalness={0.35} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.23, 0.29, 0.78, 32]} />
        <meshStandardMaterial color="#e8e4d8" metalness={0.18} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.54, 0]}>
        <cylinderGeometry args={[0.17, 0.23, 0.08, 32]} />
        <meshStandardMaterial color="#272d2e" metalness={0.25} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.15, 0.17, 0.52, 32]} />
        <meshStandardMaterial color="#ece9df" metalness={0.18} roughness={0.48} />
      </mesh>
      <mesh position={[0, 1.11, 0]}>
        <cylinderGeometry args={[0.14, 0.15, 0.06, 32]} />
        <meshStandardMaterial color="#a7752b" metalness={0.5} roughness={0.38} />
      </mesh>
      <mesh position={[0, 1.34, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 0.32, 32]} />
        <meshStandardMaterial color="#d8d6ca" metalness={0.2} roughness={0.42} />
      </mesh>
      <mesh position={[0, 1.52, 0]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.13, 0.18, 32]} />
        <meshStandardMaterial color="#f0eee6" metalness={0.16} roughness={0.38} />
      </mesh>
      {[-1, 1].map(side => (
        <group key={side}>
          <mesh position={[side * 0.22, -1.54, 0]} rotation={[0, 0, side * -0.15]}>
            <boxGeometry args={[0.12, 0.47, 0.055]} />
            <meshStandardMaterial color="#d5d3ca" metalness={0.25} roughness={0.5} />
          </mesh>
          <mesh position={[side * 0.11, -1.72, 0]}>
            <cylinderGeometry args={[0.06, 0.09, 0.32, 12]} />
            <meshStandardMaterial color="#3b4141" metalness={0.58} roughness={0.45} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.81, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.34, 8]} />
        <meshStandardMaterial color="#d8d8d1" metalness={0.55} roughness={0.4} />
      </mesh>
      <ApolloCommandModule position={[1.05, 0.62, 0]} />
      <ApolloLunarModule position={[1.05, -0.62, 0]} />
      <mesh position={[0.52, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.009, 0.009, 0.92, 8]} />
        <meshStandardMaterial color={gold} metalness={0.8} roughness={0.25} />
      </mesh>
    </group>
  );
}

function ApolloCommandModule({ position }) {
  return (
    <group position={position} scale={0.48}>
      <mesh position={[0, -0.08, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.35, 24]} />
        <meshStandardMaterial color="#b6b8b2" metalness={0.68} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.09, 0.2, 0.2, 24]} />
        <meshStandardMaterial color="#e0e0d9" metalness={0.42} roughness={0.32} />
      </mesh>
      <mesh position={[0, -0.29, 0]}>
        <cylinderGeometry args={[0.15, 0.19, 0.08, 20]} />
        <meshStandardMaterial color="#343b3c" metalness={0.45} roughness={0.42} />
      </mesh>
    </group>
  );
}

function ApolloLunarModule({ position }) {
  return (
    <group position={position} scale={0.38}>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.17, 0.12, 0.28, 6]} />
        <meshStandardMaterial color="#b89a56" metalness={0.62} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.22, 0.24, 0.16, 8]} />
        <meshStandardMaterial color="#c1a05b" metalness={0.58} roughness={0.42} />
      </mesh>
      {[0, 1, 2, 3].map(index => (
        <mesh key={index} position={[Math.cos(index * Math.PI / 2) * 0.26, -0.32, Math.sin(index * Math.PI / 2) * 0.26]} rotation={[0, 0, Math.cos(index * Math.PI / 2) * 0.22]}>
          <cylinderGeometry args={[0.012, 0.012, 0.48, 6]} />
          <meshStandardMaterial color="#d8c187" metalness={0.72} roughness={0.38} />
        </mesh>
      ))}
    </group>
  );
}

const discoveryWingShape = (() => {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.06);
  shape.lineTo(0.58, -0.32);
  shape.lineTo(0.48, -0.46);
  shape.lineTo(0.08, -0.25);
  shape.lineTo(-0.02, -0.1);
  shape.closePath();
  return shape;
})();

function DiscoveryOrbiter({ position }) {
  return (
    <group position={position} scale={0.48}>
      <mesh>
        <cylinderGeometry args={[0.095, 0.12, 0.78, 20]} />
        <meshStandardMaterial color="#dedfd9" metalness={0.25} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.47, 0]}>
        <coneGeometry args={[0.095, 0.22, 20]} />
        <meshStandardMaterial color="#f1f0e9" metalness={0.2} roughness={0.4} />
      </mesh>
      {[0, Math.PI].map(rotation => (
        <mesh key={rotation} position={[0, 0.04, 0.04]} rotation={[0, rotation, 0]}>
          <shapeGeometry args={[discoveryWingShape]} />
          <meshStandardMaterial color="#dbddd8" metalness={0.2} roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh position={[0, 0.3, 0.085]}>
        <boxGeometry args={[0.13, 0.09, 0.02]} />
        <meshStandardMaterial color="#12191e" metalness={0.1} roughness={0.5} />
      </mesh>
      <mesh position={[0.15, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.009, 0.009, 0.47, 8]} />
        <meshStandardMaterial color="#adb4b1" metalness={0.7} roughness={0.32} />
      </mesh>
    </group>
  );
}

function HubbleModel() {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.39, 1.65, 40]} />
        <meshStandardMaterial color="#c6c7bd" metalness={0.42} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <torusGeometry args={[0.34, 0.055, 12, 40]} />
        <meshStandardMaterial color="#8f9896" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.89, 0]}>
        <cylinderGeometry args={[0.29, 0.31, 0.06, 40]} />
        <meshStandardMaterial color="#12191e" metalness={0.15} roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.84, 0]}>
        <cylinderGeometry args={[0.25, 0.33, 0.16, 32]} />
        <meshStandardMaterial color="#9d9f99" metalness={0.44} roughness={0.45} />
      </mesh>
      {[-1, 1].map(side => (
        <group key={side} position={[side * 0.9, 0.05, 0]}>
          <mesh>
            <boxGeometry args={[0.92, 0.76, 0.035]} />
            <meshStandardMaterial color="#102844" metalness={0.54} roughness={0.38} />
          </mesh>
          {[-0.3, 0, 0.3].map(x => (
            <mesh key={x} position={[x, 0, 0.025]}>
              <boxGeometry args={[0.012, 0.75, 0.012]} />
              <meshStandardMaterial color="#d8b965" metalness={0.7} roughness={0.32} />
            </mesh>
          ))}
          {[-0.25, 0, 0.25].map(y => (
            <mesh key={y} position={[0, y, 0.026]}>
              <boxGeometry args={[0.9, 0.012, 0.012]} />
              <meshStandardMaterial color="#d8b965" metalness={0.7} roughness={0.32} />
            </mesh>
          ))}
          <mesh position={[0, -0.42, 0]}>
            <boxGeometry args={[0.05, 0.2, 0.05]} />
            <meshStandardMaterial color="#8c9696" metalness={0.55} roughness={0.4} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map(side => (
        <mesh key={`antenna-${side}`} position={[side * 0.34, 0.48, 0.1]} rotation={[0, 0, side * 0.42]}>
          <cylinderGeometry args={[0.018, 0.025, 0.42, 10]} />
          <meshStandardMaterial color="#d6d4c9" metalness={0.56} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0.1, -0.07, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.095, 0.012, 8, 20]} />
        <meshStandardMaterial color="#d9d4c5" metalness={0.65} roughness={0.34} />
      </mesh>
      <DiscoveryOrbiter position={[1.42, -0.72, 0.08]} />
    </group>
  );
}

const webbMirrorCells = [
  [0, 0],
  [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1],
  [2, 0], [2, -1], [2, -2], [1, -2], [0, -2], [-1, -1],
  [-2, 0], [-2, 1], [-2, 2], [-1, 2], [0, 2]
];

function WebbModel() {
  return (
    <group>
      <Ariane5Launcher position={[-1.42, -0.12, -0.08]} />
      {[0, 1, 2, 3, 4].map(layer => (
        <mesh key={layer} position={[0, -0.34 - layer * 0.055, -0.16 + layer * 0.025]} scale={[1 - layer * 0.035, 1 - layer * 0.025, 1]}>
          <shapeGeometry args={[webbShieldShape]} />
          <meshStandardMaterial color={['#a8aaa4', '#d1c9b2', '#8f9491', '#d2c9b7', '#aaa99e'][layer]} metalness={0.7} roughness={0.36} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh position={[0, 0.61, 0.03]}>
        <boxGeometry args={[1.3, 1.05, 0.06]} />
        <meshStandardMaterial color="#292b28" metalness={0.42} roughness={0.52} />
      </mesh>
      {webbMirrorCells.map(([q, r], index) => (
        <group key={index} position={[(q + r * 0.5) * 0.22, 0.61 + r * 0.19, 0.16]}>
          <mesh rotation={[Math.PI / 2, 0, Math.PI / 6]}>
            <cylinderGeometry args={[0.126, 0.126, 0.04, 6]} />
            <meshStandardMaterial color={index % 3 === 0 ? '#d9a83b' : '#bd8428'} metalness={0.82} roughness={0.23} />
          </mesh>
          <mesh position={[0, 0, 0.026]}>
            <torusGeometry args={[0.115, 0.005, 6, 6]} />
            <meshStandardMaterial color="#f1c75e" metalness={0.74} roughness={0.27} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.61, -0.08]}>
        <boxGeometry args={[0.28, 0.58, 0.22]} />
        <meshStandardMaterial color="#565953" metalness={0.58} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.77, -0.03]}>
        <boxGeometry args={[0.62, 0.24, 0.32]} />
        <meshStandardMaterial color="#a49b7d" metalness={0.54} roughness={0.43} />
      </mesh>
      <mesh position={[0, -0.53, -0.03]}>
        <cylinderGeometry args={[0.024, 0.024, 0.52, 8]} />
        <meshStandardMaterial color="#aca88f" metalness={0.72} roughness={0.33} />
      </mesh>
      <mesh position={[0.92, -0.22, -0.06]}>
        <boxGeometry args={[0.62, 0.34, 0.035]} />
        <meshStandardMaterial color="#132c46" metalness={0.58} roughness={0.34} />
      </mesh>
      {[-0.12, 0, 0.12].map(y => (
        <mesh key={y} position={[0.92, y - 0.22, -0.035]}>
          <boxGeometry args={[0.61, 0.012, 0.012]} />
          <meshStandardMaterial color="#dbc16f" metalness={0.76} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, -0.06, 0.06]}>
        <cylinderGeometry args={[0.028, 0.028, 0.62, 8]} />
        <meshStandardMaterial color="#a8a79a" metalness={0.62} roughness={0.38} />
      </mesh>
    </group>
  );
}

function Ariane5Launcher({ position }) {
  return (
    <group position={position} scale={0.54}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.16, 1.75, 24]} />
        <meshStandardMaterial color="#e2e2dc" metalness={0.2} roughness={0.48} />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <coneGeometry args={[0.14, 0.44, 24]} />
        <meshStandardMaterial color="#f0eee7" metalness={0.2} roughness={0.42} />
      </mesh>
      {[-1, 1].map(side => (
        <group key={side} position={[side * 0.23, -0.08, 0]}>
          <mesh>
            <cylinderGeometry args={[0.065, 0.085, 1.55, 16]} />
            <meshStandardMaterial color="#e7e5dd" metalness={0.2} roughness={0.48} />
          </mesh>
          <mesh position={[0, -0.83, 0]}>
            <cylinderGeometry args={[0.075, 0.11, 0.18, 12]} />
            <meshStandardMaterial color="#373d3e" metalness={0.52} roughness={0.44} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -0.95, 0]}>
        <cylinderGeometry args={[0.14, 0.18, 0.2, 20]} />
        <meshStandardMaterial color="#9b9a91" metalness={0.44} roughness={0.4} />
      </mesh>
      <mesh position={[0, -1.08, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.18, 12]} />
        <meshStandardMaterial color="#343a3b" metalness={0.58} roughness={0.4} />
      </mesh>
    </group>
  );
}

const webbShieldShape = (() => {
  const shape = new THREE.Shape();
  shape.moveTo(-0.88, 0.05);
  shape.lineTo(-0.63, -0.34);
  shape.lineTo(-0.34, -0.76);
  shape.lineTo(0.34, -0.76);
  shape.lineTo(0.63, -0.34);
  shape.lineTo(0.88, 0.05);
  shape.closePath();
  return shape;
})();

function MissionSpacecraftCanvas({ mission }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 5.3], fov: 40 }} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 5, 5]} intensity={2.6} color="#eaf3ff" />
      <pointLight position={[-4, -2, 2]} intensity={12} color="#69b7d1" />
      <Stars radius={28} depth={24} count={750} factor={1.6} fade />
      <RotatingMissionModel mission={mission} />
      <OrbitControls enablePan={false} enableDamping dampingFactor={0.08} minDistance={3.1} maxDistance={8} />
    </Canvas>
  );
}

function MissionPhotoGallery({ mission, onBack }) {
  return (
    <div className="mission-photo-gallery-page">
      <button className="explore-back-button mission-study-back" onClick={onBack}><ArrowLeft size={13} /> BACK TO MISSION STUDY</button>
      <header className="mission-study-heading">
        <small>{mission.year} · {mission.images.length} CURATED OFFLINE PHOTOGRAPHS</small>
        <h1>{mission.title} photo archive</h1>
        <p>Mission, spacecraft, crew, launch, engineering, and science imagery, with NASA credits and source records.</p>
        {mission.archiveNote && <p className="mission-photo-archive-note">{mission.archiveNote}</p>}
      </header>
      <div className="mission-photo-gallery-grid">
        {mission.images.map((image, index) => (
          <figure className="mission-photo-gallery-card panel" key={`${image.source}:${image.caption}`}>
            <div className="mission-photo-gallery-image">
              <img src={image.src} alt={image.alt} />
              <span>{image.category}</span>
              <small>{String(index + 1).padStart(2, '0')} / {String(mission.images.length).padStart(2, '0')}</small>
            </div>
            <figcaption>
              <strong>{image.caption}</strong>
              <span>{image.credit}</span>
              <a href={image.source} target="_blank" rel="noreferrer">NASA SOURCE RECORD <ChevronRight size={12} /></a>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function MissionStudy({ mission, onBack }) {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const chatTopic = {
    title: mission.title,
    label: mission.title,
    summary: `${mission.summary} ${mission.overview}`,
    facts: [
      ['SPACECRAFT AND LAUNCHER', mission.spacecraft],
      ['DESIGN AND BUILD', mission.designers],
      ['MISSION TIMELINE', mission.timeline.map(([date, event]) => `${date}: ${event}`).join(' ')],
      ['MISSION RESULTS', mission.science.map(([label, text]) => `${label}: ${text}`).join(' ')],
      ['RELATED MISSIONS', mission.related.join('; ')]
    ],
    examples: [`Explain how ${mission.spacecraft.split(' · ')[0]} worked`, 'What did this mission discover?', 'How does this mission connect to later space exploration?']
  };
  if (galleryOpen) return <MissionPhotoGallery mission={mission} onBack={() => setGalleryOpen(false)} />;
  return (
    <div className="mission-study">
      <button className="explore-back-button mission-study-back" onClick={onBack}><ArrowLeft size={13} /> BACK TO SPACE MISSIONS</button>
      <header className="mission-study-heading">
        <small>SPACE MISSIONS · {mission.year} · MISSION STUDY</small>
        <h1>{mission.title}</h1>
        <p>{mission.summary}</p>
      </header>
      <section className="mission-study-overview panel">
        <small>MISSION OVERVIEW</small>
        <p>{mission.overview}</p>
      </section>
      <div className="mission-study-main">
        <section className="mission-study-model panel">
          <div className="mission-study-model-canvas">
            <MissionSpacecraftCanvas mission={mission} />
            <span className="library-model-label">INTERACTIVE PROCEDURAL 3D MODEL</span>
            <span className="library-model-controls">DRAG TO ORBIT · SCROLL TO ZOOM</span>
            <span className="mission-study-model-name">{mission.modelLabel}</span>
          </div>
          <p className="library-image-credit">Scale and component layout are interpretive; use the model to explore the spacecraft visually.</p>
        </section>
        <aside className="mission-study-profile panel">
          <small>SPACECRAFT PROFILE</small>
          <h2>{mission.spacecraft}</h2>
          <dl>
            <div><dt>LAUNCH</dt><dd>{mission.launch}</dd></div>
            <div><dt>MISSION / ORBIT</dt><dd>{mission.duration}</dd></div>
            <div><dt>KEY FIGURE</dt><dd>{mission.mass}</dd></div>
          </dl>
          <h3>Design and construction</h3>
          <p>{mission.designers}</p>
        </aside>
      </div>
      {mission.crew.length > 0 ? (
        <section className="mission-study-section">
          <div className="mission-study-section-heading"><small>FLIGHT CREW</small><h2>The people aboard</h2></div>
          <div className="mission-study-crew">
            {mission.crew.map(([name, role]) => <article className="mission-study-crew-card panel" key={name}><small>ASTRONAUT</small><h3>{name}</h3><p>{role}</p></article>)}
          </div>
        </section>
      ) : (
        <section className="mission-study-uncrewed panel"><Satellite size={18} /><div><small>UNCREWED SPACECRAFT</small><p>No astronauts flew aboard. The spacecraft was operated and its data received by teams on Earth.</p></div></section>
      )}
      <section className="mission-study-section">
        <div className="mission-study-section-heading"><small>MISSION RECORD</small><h2>Flight and deployment timeline</h2></div>
        <div className="mission-study-timeline">
          {mission.timeline.map(([date, event]) => <article className="mission-study-timeline-card panel" key={date}><small>{date}</small><p>{event}</p></article>)}
        </div>
      </section>
      <section className="mission-study-section">
        <div className="mission-study-section-heading"><small>SCIENCE AND ENGINEERING</small><h2>What we learned</h2></div>
        <div className="mission-study-results">
          {mission.science.map(([heading, text]) => <article className="mission-study-result panel" key={heading}><small>{heading}</small><p>{text}</p></article>)}
        </div>
      </section>
      <section className="mission-study-section">
        <button className="mission-photo-archive-trigger panel" onClick={() => setGalleryOpen(true)} aria-label={`Open mission photographs for ${mission.title}`}>
          <span className="mission-photo-archive-thumbnails" aria-hidden="true">
            {mission.images.slice(0, 4).map(image => <img key={image.source} src={image.src} alt="" />)}
          </span>
          <span className="mission-photo-archive-copy"><small>NASA IMAGE ARCHIVE</small><strong>Mission photographs</strong><span>Explore {mission.images.length} curated images of the mission, spacecraft, crew, and discoveries.</span></span>
          <span className="mission-photo-archive-open">{mission.images.length} IMAGES <ChevronRight size={15} /></span>
        </button>
      </section>
      <section className="mission-study-section">
        <div className="mission-study-section-heading"><small>CONNECTED EXPLORATION</small><h2>Related missions</h2></div>
        <div className="mission-study-related">
          {mission.related.map((related, index) => <article className="mission-study-related-card panel" key={related}><span>{String(index + 1).padStart(2, '0')}</span><p>{related}</p></article>)}
        </div>
      </section>
      <ExploreTopicChat guide={{ id: `mission-${mission.id}`, title: `${mission.year} ${mission.title} mission study` }} topic={chatTopic} />
    </div>
  );
}

function CosmosPage() {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem('orbit-cosmos-messages') || 'null');
      if (Array.isArray(saved) && saved.every(message =>
        message && ['cosmos', 'user', 'error'].includes(message.role) && typeof message.text === 'string'
      )) return saved;
    } catch {
      return [{ role: 'cosmos', text: 'COSMOS is ready. Ask about planets, missions or the history of astronomy.' }];
    }
    return [{ role: 'cosmos', text: 'COSMOS is ready. Ask about planets, missions or the history of astronomy.' }];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatLogRef = useRef(null);

  useEffect(() => {
    sessionStorage.setItem('orbit-cosmos-messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    chatLogRef.current?.scrollTo({ top: chatLogRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const respond = async (event) => {
    event.preventDefault();
    if (loading) return;
    const question = input.trim();
    if (!question) return;
    const updatedMessages = [...messages, { role: 'user', text: question }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);
    try {
      const history = updatedMessages
        .filter(message => message.role === 'user' || message.role === 'cosmos')
        .slice(-60)
        .map(message => ({
          role: message.role === 'cosmos' ? 'assistant' : 'user',
          content: message.text
        }));
      const response = await fetch(`${COSMOS_API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || `Local AI request failed (${response.status}).`);
      if (typeof result.reply !== 'string' || !result.reply.trim()) {
        throw new Error('Gemma returned an empty response. Please try again.');
      }
      setMessages(current => [...current, { role: 'cosmos', text: result.reply.trim() }]);
    } catch (error) {
      const detail = error instanceof TypeError
        ? 'Cannot reach the local COSMOS API. Start the backend and make sure Ollama is running.'
        : error.message;
      setMessages(current => [...current, { role: 'error', text: `COSMOS could not respond: ${detail}` }]);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="cosmos-layout">
      <section
        className="chat-panel panel cosmos-chat-panel"
        style={{ '--cosmos-chat-background': `url("${webbDeepFieldImage}")` }}
      >
        <div className="panel-heading">
          <div><small>LOCAL KNOWLEDGE INTERFACE</small><h2>COSMOS</h2></div>
          <span className="live-tag"><span/> GEMMA 3:1B · LOCAL</span>
        </div>
        <div className="chat-log" ref={chatLogRef} aria-live="polite">
          {messages.map((message, index) => (
            <div key={`${index}-${message.role}`} className={`chat-message ${message.role}`}>{message.text}</div>
          ))}
          {loading && <div className="chat-message cosmos typing-indicator" role="status" aria-label="COSMOS is thinking">
            <span/><span/><span/>
          </div>}
        </div>
        <form className="chat-input" onSubmit={respond}>
          <input value={input} onChange={event => setInput(event.target.value)} placeholder="Ask COSMOS..." aria-label="Message COSMOS" disabled={loading}/>
          <button type="submit" disabled={loading || !input.trim()}>{loading ? 'THINKING' : 'SEND'}</button>
        </form>
      </section>
      <aside className="context-panel panel">
        <small>CONTEXT</small>
        <h3>Explorer Session</h3>
        <p>Gemma 3:1B runs locally through Ollama. Your conversation stays in this browser session.</p>
      </aside>
    </div>
  );
}

const exploreGuides = [
  {
    id: 'near-earth',
    title: 'Near-Earth Watch',
    label: 'EARTH ORBIT & NEAR-EARTH MISSIONS',
    description: 'Meet the spacecraft that observe, connect and support life around Earth. Learn how their orbits work, what they measure, and how operators keep this busy region safe.',
    image: 'iss-earth.jpg',
    cardDescription: 'Earth-orbit spacecraft, stations and the systems that keep them working.',
    topics: [
      { label: 'Orbit families', status: 'MISSION BASICS', title: 'A spacecraft’s orbit is its working address', summary: 'Orbit altitude and shape determine what a spacecraft can see, how quickly it circles Earth, and how it communicates.', facts: [['LOW EARTH ORBIT', 'Roughly 160–2,000 km up. A spacecraft here circles Earth in about 90 minutes and is ideal for crewed stations, imaging and many science missions.'], ['MEDIUM EARTH ORBIT', 'Navigation satellites use this region. GPS spacecraft orbit about 20,200 km above Earth, giving receivers visibility from much of the planet.'], ['GEOSTATIONARY ORBIT', 'At about 35,786 km above the equator, a circular orbit matches Earth’s rotation, keeping a satellite over nearly the same region.'], ['HIGH & ELLIPTICAL ORBITS', 'Long, tilted or elongated paths can favor communications at high latitudes, space science or repeated views of a chosen region.']], examples: ['ISS · low Earth orbit', 'GPS · medium Earth orbit', 'GOES · geostationary orbit'] },
      { label: 'Crewed stations', status: 'ACTIVE HUMAN SPACEFLIGHT', title: 'Permanent laboratories above Earth', summary: 'Space stations are spacecraft designed for people to live and work in orbit. Their microgravity laboratories help researchers study biology, materials and human health.', facts: [['INTERNATIONAL SPACE STATION', 'A multinational research outpost in low Earth orbit. Its crews run experiments, maintain the station and observe Earth.'], ['TIANGONG', 'China’s modular space station supports rotating crews and research in low Earth orbit.'], ['LIFE IN ORBIT', 'Crews need pressurized habitats, life-support systems, radiation monitoring, regular resupply and careful exercise to protect their health.'], ['WHY MICROGRAVITY?', 'Without the constant settling effect of gravity, researchers can study fluid behavior, combustion, cells and materials in unusual conditions.']], examples: ['ISS · international research station', 'Tiangong · Chinese space station', 'Cargo craft · resupply and waste return'] },
      { label: 'Earth observation', status: 'PLANETARY MONITORING', title: 'Spacecraft that measure a changing planet', summary: 'Earth-observing missions use cameras, radar and atmospheric sensors to track land, oceans, ice, clouds, fires and weather over time.', facts: [['LAND IMAGING', 'The Landsat program provides a long-running record of surface change, including forests, farms, cities and water.'], ['OPTICAL & RADAR', 'Optical imagers capture reflected sunlight; radar can map surfaces through clouds and at night. The two methods answer different questions.'], ['WEATHER WATCH', 'Geostationary weather satellites repeatedly view the same broad region, while polar-orbiting craft build global coverage as Earth turns beneath them.'], ['REPEATED MEASUREMENTS', 'Consistent observations let scientists compare seasons and years, helping distinguish short-lived events from long-term trends.']], examples: ['Landsat · land change', 'Sentinel-1 · radar imaging', 'GOES · weather monitoring'] },
      { label: 'Navigation & communications', status: 'GLOBAL INFRASTRUCTURE', title: 'Signals that connect the planet', summary: 'Satellite constellations deliver precise timing, navigation and communication to users far beyond the reach of ground networks.', facts: [['NAVIGATION CONSTELLATIONS', 'GPS, Galileo, GLONASS and BeiDou transmit timing signals. A receiver compares signals from several satellites to estimate its position.'], ['COMMUNICATION RELAYS', 'Geostationary satellites serve wide regions; low-orbit networks use many moving spacecraft and hand connections from one satellite to another.'], ['TIMING MATTERS', 'Navigation depends on extremely accurate clocks. Small timing errors can become large position errors after signals travel thousands of kilometers.'], ['GROUND SEGMENT', 'Antennas, control centers and fiber links on Earth are essential: satellites are one part of a larger communications system.']], examples: ['GPS · positioning and timing', 'Galileo · European navigation', 'Communications satellites · voice, data and broadcast'] },
      { label: 'Telescopes & science craft', status: 'SCIENCE IN ORBIT', title: 'Observatories and laboratories in space', summary: 'Spacecraft above the atmosphere can study wavelengths blocked or blurred by air, and small satellites can test new instruments at lower cost.', facts: [['HUBBLE SPACE TELESCOPE', 'Hubble orbits Earth and observes ultraviolet, visible and near-infrared light, producing detailed views of planets, stars and galaxies.'], ['ISS-BASED SCIENCE', 'Instruments such as NICER use the station as a platform to study high-energy cosmic sources and test technologies.'], ['CUBESATS', 'Small standardized satellites can demonstrate instruments, communications or Earth-science techniques, often as part of larger deployments.'], ['OBSERVATION IS A TEAM', 'Space telescopes still rely on ground stations, calibration, careful pointing and long-term data analysis.']], examples: ['Hubble · space telescope', 'NICER · X-ray astronomy', 'CubeSats · compact research spacecraft'] },
      { label: 'Traffic & space debris', status: 'ORBITAL SAFETY', title: 'Keeping a crowded orbital neighborhood safe', summary: 'Operators track spacecraft and debris, predict close approaches, and sometimes maneuver. Even small fragments can be hazardous at orbital speed.', facts: [['TRACKING', 'Ground radars and optical telescopes estimate the paths of many cataloged objects; measurements and predictions carry uncertainty.'], ['CONJUNCTIONS', 'A conjunction is a predicted close approach. Mission teams assess collision probability and decide whether a maneuver is warranted.'], ['DEBRIS SOURCES', 'Spent rocket stages, retired satellites and fragments from breakups add long-lived objects to some orbital regions.'], ['MITIGATION', 'Design-for-demise, passivation, responsible disposal and avoiding destructive debris events help limit future risk.']], examples: ['Conjunction screening · collision risk checks', 'Passivation · removing stored energy', 'Post-mission disposal · reducing long-term debris'] },
      { label: 'Planetary defense', status: 'MISSIONS & RESEARCH', title: 'Finding and understanding near-Earth asteroids', summary: 'Near-Earth objects are asteroids or comets whose paths bring them relatively close to Earth’s orbit. Survey telescopes discover them; spacecraft can investigate or test deflection methods.', facts: [['SURVEY FIRST', 'Repeated sky surveys measure moving points of light and refine an object’s orbit over time. A close approach does not by itself mean an impact threat.'], ['DART TEST', 'NASA’s DART mission intentionally struck the moonlet Dimorphos in 2022, demonstrating a kinetic-impact test and enabling follow-up measurements.'], ['FOLLOW-UP SCIENCE', 'Radar, telescopes and spacecraft observations improve estimates of size, shape, rotation and future trajectory.'], ['NO LIVE ALERTS HERE', 'This guide explains the science; it does not display live spacecraft telemetry or issue impact predictions.']], examples: ['DART · kinetic-impact demonstration', 'NEO surveys · discover and track objects', 'Radar astronomy · refine asteroid measurements'] }
    ]
  },
  {
    id: 'outer-worlds',
    title: 'Outer Worlds',
    label: 'PLANETS, DWARF PLANETS & OTHER SUNS',
    description: 'Compare the worlds in our Solar System with planets orbiting other stars. Explore giant planets, dwarf planets, Earth-sized exoplanets, unusual systems and the stars they orbit.',
    image: null,
    cardDescription: 'From icy dwarf planets to gas giants and worlds orbiting distant stars.',
    topics: [
      { label: 'Solar System atlas', status: 'OUR PLANETARY SYSTEM', title: 'Eight planets, many different environments', summary: 'The Solar System is organized around the Sun. Its planets range from small rocky worlds to enormous planets with deep atmospheres and extensive moon systems.', facts: [['INNER ROCKY WORLDS', 'Mercury, Venus, Earth and Mars have solid surfaces. Their atmospheres, geology, temperatures and histories differ dramatically.'], ['JUPITER & SATURN', 'These gas giants are made mostly of hydrogen and helium and host complex cloud systems, rings and large families of moons.'], ['URANUS & NEPTUNE', 'These ice giants have hydrogen-rich atmospheres and interiors containing compounds such as water, ammonia and methane under extreme pressure.'], ['DISTANCE & SCALE', 'Planet sizes and distances are often not shown to the same scale in diagrams. The real distances between outer planets are vast.']], examples: ['Mercury · cratered rocky world', 'Earth · ocean-bearing planet', 'Jupiter · largest planet', 'Neptune · distant ice giant'] },
      { label: 'Dwarf planets', status: 'RECOGNIZED CLASS', title: 'Small worlds with big histories', summary: 'A dwarf planet orbits the Sun and is rounded by its own gravity, but has not cleared its orbital neighborhood. Pluto is one member of a much larger population.', facts: [['CERES', 'The largest object in the asteroid belt and the only dwarf planet in the inner Solar System. NASA’s Dawn mission explored it.'], ['PLUTO', 'A Kuiper Belt world with nitrogen-ice plains, mountains and a large moon, Charon. New Horizons flew past in 2015.'], ['ERIS, HAUMEA & MAKEMAKE', 'Distant trans-Neptunian dwarf planets reveal the diversity of the icy outer Solar System. Haumea has an unusually elongated shape and a ring.'], ['CLASSIFICATION', 'The dwarf-planet category describes orbital dynamics as well as a body’s size; it is not simply another name for a small planet.']], examples: ['Ceres · asteroid belt', 'Pluto · Kuiper Belt', 'Eris · distant trans-Neptunian region', 'Haumea · fast-rotating dwarf planet'] },
      { label: 'Exoplanets', status: 'THOUSANDS CONFIRMED', title: 'Planets around other stars', summary: 'Exoplanets orbit stars beyond the Sun. They include compact multi-planet systems, giant planets close to their stars, and worlds with no close stellar companion.', facts: [['TRANSIT METHOD', 'A planet crossing in front of its star causes a tiny, repeating dip in brightness. The dip helps estimate the planet’s size.'], ['RADIAL VELOCITY', 'A planet’s gravity makes its star wobble. Measuring the star’s motion can reveal a planet’s minimum mass and orbit.'], ['OTHER METHODS', 'Direct imaging, gravitational microlensing and precise timing reveal planets that are difficult to find with transits alone.'], ['WHAT WE CAN MEASURE', 'Mass, radius, orbit and starlight-filtered atmosphere are measurable for some worlds; many details remain uncertain.']], examples: ['Hot Jupiters · giant planets close to stars', 'TRAPPIST-1 · compact multi-planet system', 'Kepler · planet-finding space telescope'] },
      { label: 'Earth-like & habitable', status: 'ACTIVE RESEARCH', title: 'Earth-sized does not mean Earth-like', summary: '“Earth-like” can refer to size, rocky composition or a temperate orbit. Habitability depends on many factors, and no known exoplanet is confirmed to host life.', facts: [['HABITABLE ZONE', 'A star’s habitable zone is where surface liquid water could be possible for a suitable atmosphere; it does not prove a planet is habitable.'], ['ATMOSPHERE MATTERS', 'Pressure, clouds, greenhouse gases, magnetic environment and stellar activity all affect a planet’s climate.'], ['PLANETARY CONTEXT', 'A world’s rotation, oceans, geology, age and neighboring planets may shape its long-term conditions.'], ['CAREFUL LANGUAGE', 'Potentially habitable means worth investigating—not that liquid water or life has been detected.']], examples: ['TRAPPIST-1e · rocky-world candidate', 'Proxima Centauri b · nearby exoplanet', 'Atmospheric spectra · clues, not proof of life'] },
      { label: 'Gas & ice giants', status: 'PLANET TYPES', title: 'Worlds with deep, dynamic atmospheres', summary: 'Giant planets are not all alike. Their masses, compositions, temperatures, cloud layers, winds and internal heat create a wide range of appearances.', facts: [['GAS GIANTS', 'Jupiter and Saturn are dominated by hydrogen and helium, with cloud bands, storms, powerful winds and extensive moon systems.'], ['ICE GIANTS', 'Uranus and Neptune contain larger proportions of heavier volatile compounds in their interiors than Jupiter and Saturn.'], ['EXOPLANET GIANTS', 'A hot Jupiter can orbit extremely close to its star; other giant exoplanets have long, cold or highly eccentric orbits.'], ['RINGS & MOONS', 'Rings can form around planets and moons; the satellites of giant planets include ocean, volcanic and icy worlds.']], examples: ['Jupiter · Great Red Spot', 'Saturn · broad icy rings', 'Uranus · extreme axial tilt', 'Neptune · fast winds'] },
      { label: 'Suns & stars', status: 'STELLAR SCIENCE', title: 'The stars that power planetary systems', summary: 'A “sun” is simply a star considered as the central star of a system. Stars form from gas and dust, shine through fusion, and evolve according to their mass.', facts: [['THE SUN', 'Our Sun is a G-type main-sequence star. It is the nearest star and the source of most energy driving Earth’s surface climate.'], ['STELLAR DIVERSITY', 'Stars range from cool red dwarfs to hot, massive blue stars. Their color, spectra, luminosity and mass help classify them.'], ['LIFECYCLES', 'Many stars expand into giants as they age. Lower-mass stars leave white dwarfs; massive stars can end in supernovae and compact remnants.'], ['PLANET FORMATION', 'Planets form in disks around young stars, but migration, collisions and stellar activity can reshape a system over time.']], examples: ['Sun · G-type main-sequence star', 'Red dwarfs · common, long-lived stars', 'White dwarfs · stellar remnants'] },
      { label: 'Rogue & “zombie” worlds', status: 'TERMS NEED CONTEXT', title: 'Worlds that do not fit the simple picture', summary: '“Rogue planet” is an established term for a planet not bound to a star. “Zombie planet” is informal: explain the specific research context rather than treating it as a formal class.', facts: [['ROGUE PLANETS', 'Some planets may be ejected from their systems or form in isolation. Without a nearby star, they are exceptionally faint and difficult to detect.'], ['STELLAR REMNANTS', 'Planets may survive or form around white dwarfs and neutron stars, but those systems face extreme evolutionary histories.'], ['PULSAR PLANETS', 'Planets have been discovered around a pulsar, a rapidly rotating neutron star; this is a rare and remarkable environment.'], ['“ZOMBIE PLANET”', 'Popular writing uses this phrase for different ideas, including worlds around stellar remnants. It is not a standard astronomical classification.']], examples: ['Rogue planets · not gravitationally bound to a star', 'Pulsar planets · orbit a neutron star', 'White-dwarf systems · planets after stellar evolution'] }
    ]
  },
  {
    id: 'deep-field',
    title: 'Deep Field',
    label: 'GALAXIES, NEBULAE & THE COSMOS',
    description: 'Look beyond individual stars into galaxies, stellar nurseries, explosive endings and the unseen structure of the universe. Separate established observations from ideas that remain hypothetical.',
    image: 'carina-nebula.jpg',
    cardDescription: 'Galaxies, nebulae, black holes and the observable universe.',
    topics: [
      { label: 'Galaxies', status: 'OBSERVED STRUCTURES', title: 'Cities of stars, gas and dark matter', summary: 'Galaxies are gravitationally bound systems containing stars, gas, dust and dark matter. They grow and change through star formation and interactions.', facts: [['SPIRAL GALAXIES', 'Disks, spiral arms and central bulges host stars of different ages. The Milky Way is a barred spiral galaxy.'], ['ELLIPTICAL & IRREGULAR', 'Elliptical galaxies have smoother shapes and often older stellar populations; irregular galaxies lack a simple form.'], ['GALAXY EVOLUTION', 'Galaxies collide and merge over cosmic time. Such encounters can trigger star formation and reshape their structure.'], ['LOOKBACK TIME', 'Because light takes time to travel, distant galaxies are seen as they were in the past.']], examples: ['Milky Way · our home galaxy', 'Andromeda · nearby large spiral', 'Galaxy clusters · groups bound by gravity'] },
      { label: 'Nebulae', status: 'OBSERVED CLOUDS', title: 'Clouds where stars are born—and where they end', summary: 'Nebulae are interstellar clouds of gas and dust. Some glow, some reflect starlight, and some block light behind them.', facts: [['EMISSION NEBULAE', 'Energetic nearby stars ionize gas, which emits light at characteristic wavelengths. These regions can host young stars.'], ['REFLECTION & DARK NEBULAE', 'Dust can scatter starlight blueward or block visible light entirely; infrared observations can reveal objects behind the dust.'], ['PLANETARY NEBULAE', 'Despite the name, these shells are cast off by aging Sun-like stars and have nothing to do with planets.'], ['SUPERNOVA REMNANTS', 'Expanding gas and enriched elements from stellar explosions interact with their surroundings and can seed future star formation.']], examples: ['Carina Nebula · active star-forming region', 'Crab Nebula · supernova remnant', 'Horsehead Nebula · dark cloud'] },
      { label: 'Black holes', status: 'OBSERVED INDIRECTLY & DIRECTLY', title: 'Gravity so intense that light cannot escape', summary: 'A black hole forms when enough mass is concentrated within a boundary called the event horizon. The surrounding material—not the hole itself—can shine brightly.', facts: [['EVENT HORIZON', 'Inside this boundary, every future path leads inward. It is not a solid surface.'], ['ACCRETION', 'Gas falling toward a black hole can heat up and radiate intensely before crossing the horizon.'], ['HOW WE DETECT THEM', 'Astronomers study nearby stars and hot gas, image the shadow of some black holes, and detect gravitational waves from mergers.'], ['MASS CLASSES', 'Stellar-mass and supermassive black holes are well established; the population of intermediate-mass objects is still being studied.']], examples: ['Sagittarius A* · Milky Way’s central black hole', 'M87* · imaged by the Event Horizon Telescope', 'Gravitational waves · merging black holes'] },
      { label: 'Supernovae', status: 'OBSERVED STELLAR EXPLOSIONS', title: 'Explosions that forge and disperse elements', summary: 'A supernova is a powerful stellar explosion. Different physical pathways produce different observable events and leave different remnants.', facts: [['CORE COLLAPSE', 'A massive star’s core can no longer support itself, collapsing and driving an explosion that may leave a neutron star or black hole.'], ['TYPE IA', 'A white dwarf in a binary system can undergo a thermonuclear explosion after gaining material or merging with a companion.'], ['COSMIC CHEMISTRY', 'Explosions distribute newly made elements into space, enriching gas from which later stars and planets can form.'], ['OBSERVATION', 'Brightness over time, spectra and remnants help astronomers infer the progenitor and explosion mechanism.']], examples: ['Crab Nebula · remnant of a historic supernova', 'Type Ia · thermonuclear white-dwarf explosion', 'Core-collapse · massive-star ending'] },
      { label: 'Quasars', status: 'OBSERVED ACTIVE GALAXIES', title: 'Brilliant beacons powered by feeding black holes', summary: 'A quasar is an extremely luminous active galactic nucleus. Its light comes from hot matter accreting around a supermassive black hole, not from the black hole emitting light.', facts: [['ACCRETION DISK', 'Gas spirals inward, heats through friction and gravity, and can outshine the combined stars of its host galaxy.'], ['RELATIVISTIC JETS', 'Some active galaxies launch narrow jets of particles moving close to the speed of light.'], ['DISTANT UNIVERSE', 'Many quasars are observed at great distances, allowing astronomers to study early galaxy growth.'], ['ENERGY SOURCE', 'The conversion of gravitational energy as matter falls inward is extraordinarily efficient compared with ordinary stellar fusion.']], examples: ['Active galactic nucleus · central engine', 'Quasar spectrum · redshift and composition clues', 'Relativistic jet · high-energy outflow'] },
      { label: 'Dark matter', status: 'STRONG GRAVITATIONAL EVIDENCE', title: 'The unseen mass shaping cosmic structure', summary: 'Dark matter does not emit, absorb or reflect light in ways we can detect directly. Its gravitational influence is inferred from how stars, galaxies and light move.', facts: [['GALAXY ROTATION', 'Stars in the outer regions of many galaxies move faster than visible matter alone would predict.'], ['GRAVITATIONAL LENSING', 'Mass bends light. Lensing maps can reveal more matter than is visible in stars and glowing gas.'], ['COSMIC WEB', 'Dark matter helps explain how large-scale structures formed and how galaxies cluster.'], ['OPEN QUESTION', 'Its particle identity remains unknown. Evidence for gravitational effects is strong, but the underlying nature is still under investigation.']], examples: ['Galaxy rotation curves · motion evidence', 'Gravitational lensing · mass maps', 'Cosmic microwave background · early-universe constraints'] },
      { label: 'Observable universe', status: 'MEASURED COSMOLOGY', title: 'The part of the cosmos whose light can reach us', summary: 'The observable universe is limited by the age of the cosmos and the distance light has traveled while space itself expanded.', facts: [['AGE', 'The universe is about 13.8 billion years old, based on measurements within the standard cosmological model.'], ['SIZE', 'The observable universe is about 93 billion light-years across today; expansion means its present-day radius exceeds 13.8 billion light-years.'], ['COSMIC HORIZON', 'Beyond the observable region, light has not had time to reach us. This limit is not the same as the edge of the entire universe.'], ['EVIDENCE', 'The cosmic microwave background, galaxy redshifts and the large-scale distribution of matter constrain the universe’s history.']], examples: ['Cosmic microwave background · early light', 'Redshift · expanding space traced through spectra', 'Observable horizon · limit of accessible information'] },
      { label: 'Wormholes', status: 'HYPOTHETICAL', title: 'A mathematical shortcut with no observed example', summary: 'Wormholes are speculative solutions to some equations of general relativity that would connect distant regions of spacetime. No wormhole has been detected.', facts: [['SPACETIME GEOMETRY', 'The idea describes a tunnel-like connection between locations, not a confirmed structure in space.'], ['STABILITY PROBLEM', 'Keeping a traversable wormhole open appears to require conditions or forms of energy not known to exist in the needed way.'], ['NOT A TRAVEL METHOD', 'There is no evidence that people or signals can travel through wormholes. They remain a topic in theoretical physics.'], ['SCIENCE FICTION VS SCIENCE', 'Stories often assume stable, traversable wormholes; those properties are not established by observations.']], examples: ['General relativity · mathematical framework', 'Traversable wormhole · speculative model', 'No confirmed astronomical detection'] },
      { label: 'White holes', status: 'HYPOTHETICAL', title: 'The time-reversed black hole idea', summary: 'A white hole is a hypothetical object that could not be entered from outside but could emit matter and light. None has been observed.', facts: [['THEORETICAL IDEA', 'White holes appear in certain mathematical extensions of solutions to Einstein’s equations.'], ['NO KNOWN FORMATION', 'There is no accepted astrophysical process known to create a stable white hole in our universe.'], ['DISTINCT FROM SUPERNOVAE', 'Bright explosions are not evidence of white holes; ordinary stellar and energetic processes explain observed events.'], ['OBSERVATIONAL STATUS', 'White holes remain speculative and should not be presented as confirmed cosmic objects.']], examples: ['Mathematical spacetime solutions', 'No confirmed white-hole candidate', 'Open theoretical question'] }
    ]
  }
];

function PlanetaryArtwork({ className = '' }) {
  const texturePath = `${import.meta.env.BASE_URL}textures/`;
  return (
    <div className={`planetary-artwork ${className}`} aria-hidden="true">
      {[
        ['jupiter', '2k_jupiter.jpg'],
        ['saturn', '2k_saturn.jpg'],
        ['earth', 'earth_day_4096.jpg'],
        ['neptune', '2k_neptune.jpg']
      ].map(([planet, texture]) => (
        <span className={`planet-art-sphere planet-art-${planet}`} key={planet}>
          <img src={`${texturePath}${texture}`} alt="" />
        </span>
      ))}
    </div>
  );
}

function ExploreTopicChat({ guide, topic }) {
  const storageKey = `orbit-explore-chat:${guide.id}:${topic.label}`;
  const greeting = { role: 'assistant', text: `Ask me about ${topic.title}. I’ll use this field guide as context and answer through the local COSMOS model.` };
  const [messages, setMessages] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
      if (Array.isArray(saved) && saved.every(message =>
        message && ['assistant', 'user', 'error'].includes(message.role) && typeof message.text === 'string'
      )) return saved;
    } catch {
      return [greeting];
    }
    return [greeting];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatLogRef = useRef(null);

  useEffect(() => {
    sessionStorage.setItem(storageKey, JSON.stringify(messages));
  }, [messages, storageKey]);

  useEffect(() => {
    chatLogRef.current?.scrollTo({ top: chatLogRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const clearChat = () => {
    sessionStorage.removeItem(storageKey);
    setMessages([greeting]);
    setInput('');
  };

  const respond = async event => {
    event.preventDefault();
    const question = input.trim();
    if (loading || !question) return;

    const updatedMessages = [...messages, { role: 'user', text: question }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);
    try {
      const history = updatedMessages
        .filter(message => message.role === 'user' || message.role === 'assistant')
        .slice(-60)
        .map(message => ({
          role: message.role,
          content: message.text
        }));
      const topicContext = [
        `You are answering a learner viewing the ORBIT ${guide.title} field guide.`,
        `Selected topic: ${topic.title}.`,
        `Topic summary: ${topic.summary}`,
        `Field guide notes: ${topic.facts.map(([label, text]) => `${label}: ${text}`).join(' ')}`,
        `Examples: ${topic.examples.join('; ')}`,
        'Use these notes as factual context, distinguish observations from hypotheses, and be explicit when something is unknown.'
      ].join('\n');

      const response = await fetch(`${COSMOS_API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, context: topicContext })
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error(`The local COSMOS API returned an unreadable response (${response.status}).`);
      }
      if (!response.ok) throw new Error(result.error || `Local AI request failed (${response.status}).`);
      if (typeof result.reply !== 'string' || !result.reply.trim()) {
        throw new Error('Gemma returned an empty response. Please try again.');
      }
      setMessages(current => [...current, { role: 'assistant', text: result.reply.trim() }]);
    } catch (error) {
      const detail = error instanceof TypeError
        ? 'Cannot reach the local COSMOS API. Start the backend and make sure Ollama is running.'
        : error.message;
      setMessages(current => [...current, { role: 'error', text: `COSMOS could not respond: ${detail}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="explore-topic-ai" aria-label={`Ask COSMOS about ${topic.title}`}>
      <header className="explore-topic-ai-header">
        <div><small>LOCAL ASTRONOMY ASSISTANT</small><h3>Ask COSMOS</h3></div>
        <span>GEMMA · OLLAMA LOCAL</span>
        <button type="button" onClick={clearChat} disabled={loading}>CLEAR CHAT</button>
      </header>
      <div className="explore-topic-ai-log" ref={chatLogRef} aria-live="polite">
        {messages.map((message, index) => (
          <div className={`explore-topic-ai-message ${message.role}`} key={`${index}-${message.role}`}>
            <small>{message.role === 'user' ? 'YOU' : message.role === 'error' ? 'CONNECTION' : 'COSMOS'}</small>
            <p>{message.text}</p>
          </div>
        ))}
        {loading && (
          <div className="explore-topic-ai-message assistant thinking" role="status" aria-label="COSMOS is thinking">
            <small>COSMOS</small><p><span/><span/><span/></p>
          </div>
        )}
      </div>
      <form className="explore-topic-ai-input" onSubmit={respond}>
        <input
          value={input}
          onChange={event => setInput(event.target.value)}
          placeholder={`Ask about ${topic.label.toLowerCase()}...`}
          aria-label={`Ask COSMOS about ${topic.title}`}
          maxLength={12000}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>{loading ? 'THINKING' : 'ASK'}</button>
      </form>
      <p className="explore-topic-ai-note">Runs locally through Ollama. Gemma responses may be incomplete or inaccurate; verify important facts.</p>
    </section>
  );
}

function ExploreSpace() {
  const [destinationId, setDestinationId] = useState(null);
  const [activeTopicId, setActiveTopicId] = useState(null);
  const selectedGuide = exploreGuides.find(guide => guide.id === destinationId);
  const activeTopic = selectedGuide?.topics.find(topic => topic.label === activeTopicId) || selectedGuide?.topics[0];
  const topicBackdrop = selectedGuide?.id === 'near-earth' ? 'iss-earth.jpg' : 'carina-nebula.jpg';

  if (!selectedGuide) {
    return (
      <div className="mission-layout mission-layout-explore">
        <section className="mission-hero panel mission-hero-explore">
          <img className="mission-hero-image" src={`${import.meta.env.BASE_URL}images/carina-nebula.jpg`} alt="" aria-hidden="true" />
          <div>
            <small>EXPLORE SPACE · FIELD GUIDES</small>
            <h1>Choose a destination</h1>
            <p>Explore curated guides to spacecraft around Earth, the worlds beyond, and the distant universe. Each destination opens a topic-by-topic learning atlas.</p>
          </div>
          <div className="mission-radar mission-radar-explore"><span/><Orbit size={44}/></div>
        </section>
        <section className="mission-grid explore-destination-grid" aria-label="Explore Space destinations">
          {exploreGuides.map((guide, index) => {
            const openGuide = () => {
              setDestinationId(guide.id);
              setActiveTopicId(guide.topics[0].label);
            };
            return (
            <article className="mission-card panel mission-card-explore" key={guide.id} onClick={openGuide}>
              {guide.image ? (
                <img
                  className="mission-card-image"
                  src={`${import.meta.env.BASE_URL}images/${guide.image}`}
                  alt=""
                  aria-hidden="true"
                />
              ) : (
                <PlanetaryArtwork className="planetary-artwork-card" />
              )}
              <span>{String(index + 1).padStart(2, '0')}</span>
              <small className="mission-card-kicker">{guide.label}</small>
              <h3>{guide.title}</h3>
              <p>{guide.cardDescription}</p>
              <button aria-label={`Open ${guide.title}`} onClick={event => { event.stopPropagation(); openGuide(); }}>
                <ChevronRight size={16}/>
              </button>
            </article>
            );
          })}
        </section>
      </div>
    );
  }

  return (
    <div className="explore-guide">
      <section className={`explore-guide-hero panel explore-guide-${selectedGuide.id}`}>
        {selectedGuide.image && (
          <img
            className="explore-guide-background"
            src={`${import.meta.env.BASE_URL}images/${selectedGuide.image}`}
            alt=""
            aria-hidden="true"
          />
        )}
        {selectedGuide.id === 'outer-worlds' && <PlanetaryArtwork className="planetary-artwork-hero" />}
        <div className="explore-guide-copy">
          <button className="explore-back-button" onClick={() => setDestinationId(null)}><ArrowLeft size={14}/> ALL DESTINATIONS</button>
          <small>{selectedGuide.label} · EDUCATIONAL FIELD GUIDE</small>
          <h1>{selectedGuide.title}</h1>
          <p>{selectedGuide.description}</p>
          <span className="explore-guide-note">{selectedGuide.topics.length} TOPICS <i/> CURATED REFERENCE · NOT LIVE TRACKING</span>
        </div>
      </section>
      <section className="explore-learning panel">
        <header className="explore-learning-heading">
          <div><small>FIELD GUIDE INDEX</small><h2>Choose a topic to explore</h2></div>
          <span>{String(selectedGuide.topics.length).padStart(2, '0')} MODULES</span>
        </header>
        <div className="explore-learning-layout">
          <nav className="explore-topic-nav" aria-label={`${selectedGuide.title} topics`}>
            {selectedGuide.topics.map((topic, index) => (
              <button
                key={topic.label}
                className={activeTopic?.label === topic.label ? 'active' : ''}
                aria-pressed={activeTopic?.label === topic.label}
                onClick={() => setActiveTopicId(topic.label)}
              >
                <span>{String(index + 1).padStart(2, '0')}</span>{topic.label}<ChevronRight size={13}/>
              </button>
            ))}
          </nav>
          {activeTopic && (
            <article
              className="explore-topic-content"
              style={{ '--topic-backdrop': `url("${import.meta.env.BASE_URL}images/${topicBackdrop}")` }}
            >
              <div className="explore-topic-title">
                <div><small>{activeTopic.status}</small><h2>{activeTopic.title}</h2></div>
                <span>{String(selectedGuide.topics.findIndex(topic => topic.label === activeTopic.label) + 1).padStart(2, '0')} / {String(selectedGuide.topics.length).padStart(2, '0')}</span>
              </div>
              <p className="explore-topic-summary">{activeTopic.summary}</p>
              <div className="explore-fact-grid">
                {activeTopic.facts.map(([label, text]) => (
                  <section className="explore-fact-card" key={label}>
                    <small>{label}</small>
                    <p>{text}</p>
                  </section>
                ))}
              </div>
              <div className="explore-examples">
                <small>EXAMPLES & KEY TERMS</small>
                <div>{activeTopic.examples.map(example => <span key={example}>{example}</span>)}</div>
              </div>
              <ExploreTopicChat key={`${selectedGuide.id}:${activeTopic.label}`} guide={selectedGuide} topic={activeTopic} />
            </article>
          )}
        </div>
      </section>
    </div>
  );
}

function CosmicMiniature({ type, label }) {
  const containerRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = containerRef.current;
    if (!target) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    }, { rootMargin: '120px 0px' });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="cosmic-miniature" ref={containerRef} role="img" aria-label={label}>
      {visible ? (
        <Canvas dpr={[1, 1.35]} camera={{ position: [0, 0, 4.2], fov: 40 }} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
          <Suspense fallback={null}>
            <ambientLight intensity={0.42} />
            <directionalLight position={[3, 4, 5]} intensity={1.8} color="#dcecff" />
            <pointLight position={[-3, -1, 2]} intensity={1.6} color="#5ebed4" />
            <Stars radius={9} depth={5} count={160} factor={1.2} fade speed={0.15} />
            <CosmicModelScene type={type} />
            <OrbitControls enablePan={false} enableZoom={false} enableDamping dampingFactor={0.12} autoRotate={type !== 'observable-universe'} autoRotateSpeed={0.55} />
          </Suspense>
        </Canvas>
      ) : <div className="cosmic-miniature-placeholder" />}
      <span className="cosmic-miniature-label">3D MODEL</span>
    </div>
  );
}

function CosmicModelScene({ type }) {
  const celestialObject = libraryObjects.find(object => object.model === type);
  if (celestialObject) return <LibraryObjectScene object={celestialObject} />;
  if (type === 'galaxy') {
    const milkyWay = libraryObjects.find(object => object.model === 'milky-way');
    return <LibraryObjectScene object={milkyWay} />;
  }
  if (type === 'moon') return <LibraryPlanetModel object={{ model: 'moon' }} />;
  if (type === 'voyager') return <VoyagerMiniModel />;
  if (type === 'ordinary-matter') return <OrdinaryMatterMiniModel />;
  if (type === 'observable-universe') return <ObservableUniverseMiniModel />;
  if (type === 'big-bang') return <BigBangMiniModel />;
  if (type === 'inflation') return <InflationMiniModel />;
  if (type === 'nuclei') return <AtomicNucleusMiniModel />;
  if (type === 'cmb') return <CmbGlobeMiniModel />;
  if (type === 'star') return <ProtostarMiniModel />;
  if (type === 'deep-field') return <DeepFieldMiniModel />;
  if (type === 'supernova') return <SupernovaMiniModel />;
  if (type === 'solar-system') return <SolarSystemMiniModel />;
  if (type === 'dark-matter') return <DarkMatterHaloMiniModel />;
  if (type === 'cosmic-web') return <CosmicWebMiniModel />;
  if (type === 'redshift') return <ExpandingUniverseMiniModel mode="redshift" />;
  if (type === 'dark-energy') return <ExpandingUniverseMiniModel mode="dark-energy" />;
  return <BigBangMiniModel />;
}

function OrdinaryMatterMiniModel() {
  const atomRef = useRef();
  useFrame((_, delta) => {
    if (atomRef.current) atomRef.current.rotation.y += delta * 0.12;
  });
  const nucleons = Array.from({ length: 10 }, (_, index) => {
    const angle = index * 2.39996;
    const y = ((index % 4) - 1.5) * 0.13;
    const radius = 0.13 + (index % 3) * 0.055;
    return {
      position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
      proton: index % 2 === 0
    };
  });
  return (
    <group ref={atomRef} rotation={[0.22, 0, -0.15]}>
      <pointLight color="#67b9ff" intensity={2.2} distance={4} />
      {[0.58, 0.82].map((radius, index) => (
        <mesh key={radius} rotation={[index * 0.9, index * 0.62, 0.48]}>
          <torusGeometry args={[radius, 0.012, 8, 96]} />
          <meshPhysicalMaterial color={index ? '#75c9e8' : '#c8a9ff'} emissive={index ? '#28708b' : '#543c9a'} emissiveIntensity={0.38} roughness={0.38} metalness={0.28} />
        </mesh>
      ))}
      <group>
        {nucleons.map((nucleon, index) => (
          <mesh key={index} position={nucleon.position}>
            <sphereGeometry args={[0.115, 28, 20]} />
            <meshPhysicalMaterial color={nucleon.proton ? '#e5a078' : '#9eb6c4'} roughness={0.3} metalness={0.12} clearcoat={0.42} />
          </mesh>
        ))}
      </group>
      {[0.58, 0.82].map((radius, index) => {
        const angle = index * 2.4 + 0.8;
        return (
          <mesh key={radius} position={[Math.cos(angle) * radius, Math.sin(angle) * 0.3, Math.sin(angle) * radius]}>
            <sphereGeometry args={[0.055, 20, 14]} />
            <meshBasicMaterial color={index ? '#8ee8ff' : '#e5d6ff'} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
}

function VoyagerMiniModel() {
  const probeRef = useRef();
  useFrame((_, delta) => {
    if (probeRef.current) probeRef.current.rotation.y += delta * 0.14;
  });
  return (
    <group ref={probeRef} scale={0.78} rotation={[0.34, 0.3, -0.16]}>
      <pointLight position={[2, 3, 4]} intensity={2.4} color="#ffe7bd" />
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.38, 0.34, 0.3]} />
        <meshPhysicalMaterial color="#b9a875" metalness={0.72} roughness={0.3} clearcoat={0.34} />
      </mesh>
      <mesh position={[0, 0.29, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[0.61, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#d7d4ca" metalness={0.76} roughness={0.27} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.29, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.6, 0.022, 10, 64]} />
        <meshStandardMaterial color="#e1cf9d" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.29, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.6, 12]} />
        <meshStandardMaterial color="#9b9b92" metalness={0.72} roughness={0.32} />
      </mesh>
      <mesh position={[0.42, -0.3, 0]}>
        <cylinderGeometry args={[0.028, 0.028, 0.82, 12]} />
        <meshStandardMaterial color="#aaa58e" metalness={0.75} roughness={0.35} />
      </mesh>
      {[-0.3, -0.06, 0.18, 0.42].map((offset, index) => (
        <mesh key={offset} position={[0.42, offset, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.13, 20]} />
          <meshPhysicalMaterial color={index % 2 ? '#c1a766' : '#8b8b83'} metalness={0.68} roughness={0.38} />
        </mesh>
      ))}
      <mesh position={[-0.48, -0.05, 0.22]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.85, 10]} />
        <meshStandardMaterial color="#a9a58f" metalness={0.72} roughness={0.36} />
      </mesh>
      <mesh position={[-0.88, -0.05, 0.22]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.1, 0.1, 0.42, 18]} />
        <meshPhysicalMaterial color="#b6a36c" metalness={0.76} roughness={0.31} />
      </mesh>
      <mesh position={[0, -0.28, 0.2]} rotation={[0, 0, -0.5]}>
        <cylinderGeometry args={[0.012, 0.012, 0.48, 8]} />
        <meshStandardMaterial color="#c6bd9d" metalness={0.55} roughness={0.42} />
      </mesh>
    </group>
  );
}

function BigBangMiniModel() {
  const coreRef = useRef();
  useFrame((_, delta) => {
    if (coreRef.current) coreRef.current.rotation.y += delta * 0.12;
  });
  const particles = Array.from({ length: 28 }, (_, index) => {
    const angle = index * 2.39996;
    const y = 1 - (index / 27) * 2;
    const radius = Math.sqrt(1 - y * y) * (0.72 + (index % 4) * 0.12);
    return [Math.cos(angle) * radius, y * radius, Math.sin(angle) * radius];
  });
  return (
    <group>
      <pointLight color="#ff9f4b" intensity={8} distance={5} decay={2} />
      <mesh>
        <sphereGeometry args={[0.48, 48, 32]} />
        <meshBasicMaterial color="#fff0bc" toneMapped={false} />
      </mesh>
      {[0.72, 1.05, 1.38].map((radius, index) => (
        <mesh key={radius} rotation={[index * 0.42, index * 0.57, 0.2]}>
          <torusGeometry args={[radius, 0.018, 8, 80]} />
          <meshBasicMaterial color={index === 0 ? '#fff1bb' : index === 1 ? '#ff9c54' : '#6fcbf0'} transparent opacity={0.68 - index * 0.12} />
        </mesh>
      ))}
      <group ref={coreRef}>
        {particles.map((position, index) => (
          <mesh key={index} position={position} scale={index % 5 === 0 ? 0.055 : 0.032}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshBasicMaterial color={index % 3 === 0 ? '#ffd48c' : '#9ad9ef'} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function InflationMiniModel() {
  return (
    <group rotation={[0.42, 0.3, -0.18]}>
      <mesh>
        <icosahedronGeometry args={[0.8, 2]} />
        <meshBasicMaterial color="#6e9ff0" wireframe transparent opacity={0.4} />
      </mesh>
      {[1.03, 1.28, 1.53].map((radius, index) => (
        <mesh key={radius} rotation={[index * 0.55, index * 0.38, index * 0.22]}>
          <torusGeometry args={[radius, 0.012, 8, 80]} />
          <meshBasicMaterial color={index === 1 ? '#a88cff' : '#66d5ea'} transparent opacity={0.58 - index * 0.09} />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[0.12, 24, 16]} />
        <meshBasicMaterial color="#f4e3b2" toneMapped={false} />
      </mesh>
    </group>
  );
}

function AtomicNucleusMiniModel() {
  const nucleusRef = useRef();
  const probabilityCloud = useMemo(() => {
    const count = 1800;
    const positions = new Float32Array(count * 3);
    let seed = 26719;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let index = 0; index < count; index++) {
      const z = random() * 2 - 1;
      const angle = random() * Math.PI * 2;
      const radius = 0.56 + random() * 0.4;
      const planar = Math.sqrt(1 - z * z) * radius;
      positions[index * 3] = Math.cos(angle) * planar;
      positions[index * 3 + 1] = z * radius;
      positions[index * 3 + 2] = Math.sin(angle) * planar;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, []);
  useEffect(() => () => probabilityCloud.dispose(), [probabilityCloud]);
  useFrame((_, delta) => {
    if (nucleusRef.current) nucleusRef.current.rotation.y += delta * 0.08;
  });
  const nucleons = Array.from({ length: 12 }, (_, index) => {
    const angle = index * 2.39996;
    const y = ((index % 4) - 1.5) * 0.17;
    const radius = 0.18 + (index % 3) * 0.055;
    return { position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius], proton: index % 2 === 0 };
  });
  return (
    <group ref={nucleusRef}>
      <pointLight color="#ff925d" intensity={3} distance={4} />
      <points geometry={probabilityCloud}>
        <pointsMaterial color="#73b9e8" size={0.018} transparent opacity={0.22} sizeAttenuation depthWrite={false} />
      </points>
      {nucleons.map((nucleon, index) => (
        <mesh key={index} position={nucleon.position}>
          <sphereGeometry args={[0.14, 20, 14]} />
          <meshStandardMaterial color={nucleon.proton ? '#e37a66' : '#9eb6c4'} roughness={0.46} metalness={0.08} />
        </mesh>
      ))}
    </group>
  );
}

function CmbGlobeMiniModel() {
  const map = useLoader(THREE.TextureLoader, CMB_MAP_URL);
  const globeRef = useRef();
  useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
  }, [map]);
  useFrame((_, delta) => {
    if (globeRef.current) globeRef.current.rotation.y += delta * 0.025;
  });
  return (
    <group ref={globeRef} rotation={[0.3, -0.25, 0.2]}>
      <mesh>
        <sphereGeometry args={[0.8, 48, 32]} />
        <meshPhysicalMaterial map={map} roughness={0.82} metalness={0.02} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.83, 40, 28]} />
        <meshBasicMaterial color="#dcecff" wireframe transparent opacity={0.07} />
      </mesh>
    </group>
  );
}

function ProtostarMiniModel() {
  const starRef = useRef();
  const texture = useLoader(THREE.TextureLoader, miniatureSolarTextureUrls[0]);
  useFrame((_, delta) => {
    if (starRef.current) starRef.current.rotation.y += delta * 0.04;
  });
  return (
    <group rotation={[0.2, 0, 0.24]}>
      <pointLight color="#ff9b54" intensity={6} distance={5} />
      <mesh rotation={[Math.PI / 2.7, 0, 0]}>
        <torusGeometry args={[0.78, 0.09, 12, 72]} />
        <meshPhysicalMaterial color="#bb4a8f" emissive="#721956" emissiveIntensity={0.55} transparent opacity={0.46} roughness={0.48} clearcoat={0.38} />
      </mesh>
      <mesh ref={starRef}>
        <sphereGeometry args={[0.43, 48, 32]} />
        <meshBasicMaterial map={texture} />
      </mesh>
      <Atmosphere radius={0.45} color="#ff9c46" />
      <mesh position={[0.13, 0.28, 0.03]} scale={[0.42, 0.14, 0.24]} rotation={[0.3, 0.2, -0.3]}>
        <sphereGeometry args={[1, 32, 20]} />
        <meshBasicMaterial color="#bd66d7" transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

const miniatureSolarTextureUrls = [
  `${import.meta.env.BASE_URL}textures/2k_sun.jpg`,
  `${import.meta.env.BASE_URL}textures/earth_day_4096.jpg`,
  `${import.meta.env.BASE_URL}textures/2k_mars.jpg`,
  `${import.meta.env.BASE_URL}textures/2k_saturn.jpg`
];

function SolarSystemMiniModel() {
  const [sunTexture, earthTexture, marsTexture, saturnTexture] = useLoader(THREE.TextureLoader, miniatureSolarTextureUrls);
  const orbitRef = useRef();
  useMemo(() => {
    [sunTexture, earthTexture, marsTexture, saturnTexture].forEach(texture => {
      texture.colorSpace = THREE.SRGBColorSpace;
    });
  }, [sunTexture, earthTexture, marsTexture, saturnTexture]);
  useFrame((_, delta) => {
    if (orbitRef.current) orbitRef.current.rotation.z += delta * 0.035;
  });
  return (
    <group ref={orbitRef} rotation={[0.18, 0, 0]} scale={0.68}>
      <pointLight color="#ffb24c" intensity={24} distance={5} decay={2} />
      {[0.68, 1.12, 1.55, 1.95].map((radius, index) => (
        <mesh key={radius}>
          <ringGeometry args={[radius - 0.006, radius + 0.006, 80]} />
          <meshBasicMaterial color="#9ab4c3" transparent opacity={0.22} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[0.31, 40, 28]} />
        <meshBasicMaterial map={sunTexture} />
      </mesh>
      <mesh position={[-0.68, 0, 0]}>
        <sphereGeometry args={[0.075, 24, 16]} />
        <meshStandardMaterial color="#a6a6a2" roughness={0.92} />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <sphereGeometry args={[0.13, 32, 24]} />
        <meshStandardMaterial map={earthTexture} roughness={0.86} />
      </mesh>
      <mesh position={[1.55, 0.08, 0]}>
        <sphereGeometry args={[0.105, 28, 20]} />
        <meshStandardMaterial map={marsTexture} roughness={0.92} />
      </mesh>
      <group position={[0, -1.95, 0]}>
        <mesh>
          <sphereGeometry args={[0.18, 32, 24]} />
          <meshStandardMaterial map={saturnTexture} roughness={0.9} />
        </mesh>
        <mesh rotation={[0.28, 0, -0.08]}>
          <ringGeometry args={[0.24, 0.4, 72]} />
          <meshStandardMaterial color="#cdbb98" transparent opacity={0.7} side={THREE.DoubleSide} roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

function DeepFieldMiniModel() {
  const deepField = useLoader(THREE.TextureLoader, webbDeepFieldImage);
  useMemo(() => {
    deepField.colorSpace = THREE.SRGBColorSpace;
  }, [deepField]);
  const galaxies = Array.from({ length: 18 }, (_, index) => {
    const angle = index * 2.39996;
    const radius = 0.2 + ((index * 17) % 9) * 0.12;
    return {
      position: [Math.cos(angle) * radius, Math.sin(angle * 1.7) * 0.62, Math.sin(angle) * radius],
      scale: 0.055 + (index % 4) * 0.018,
      color: ['#f3c878', '#a8d7f0', '#e9a1d6', '#9d9bea'][index % 4]
    };
  });
  return (
    <group rotation={[0.26, 0.28, -0.14]}>
      <mesh position={[0, 0, -0.66]}>
        <planeGeometry args={[3.15, 2.1]} />
        <meshBasicMaterial map={deepField} toneMapped={false} />
      </mesh>
      <mesh scale={[0.46, 0.46, 0.46]}>
        <sphereGeometry args={[1, 40, 28]} />
        <meshPhysicalMaterial color="#c7a978" metalness={0.16} roughness={0.65} emissive="#654622" emissiveIntensity={0.25} />
      </mesh>
      <mesh rotation={[0.4, 0.2, 0.16]}>
        <torusGeometry args={[0.62, 0.022, 10, 88]} />
        <meshBasicMaterial color="#f4d49b" transparent opacity={0.48} />
      </mesh>
      {galaxies.map((galaxy, index) => (
        <group key={index} position={galaxy.position} rotation={[0.4, index * 0.71, 0.16]} scale={galaxy.scale}>
          <mesh>
            <sphereGeometry args={[1, 18, 12]} />
            <meshBasicMaterial color={galaxy.color} />
          </mesh>
          <mesh>
            <torusGeometry args={[1.28, 0.07, 6, 24]} />
            <meshBasicMaterial color={galaxy.color} transparent opacity={0.45} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SupernovaMiniModel() {
  const shellRef = useRef();
  useFrame((_, delta) => {
    if (shellRef.current) shellRef.current.rotation.y += delta * 0.07;
  });
  return (
    <group>
      <pointLight color="#ff8849" intensity={8} distance={5} />
      <mesh>
        <sphereGeometry args={[0.3, 32, 24]} />
        <meshBasicMaterial color="#fff1cd" toneMapped={false} />
      </mesh>
      <group ref={shellRef}>
        {[0.65, 0.92, 1.2].map((radius, index) => (
          <mesh key={radius} rotation={[index * 0.63, index * 0.31, 0]}>
            <icosahedronGeometry args={[radius, 1]} />
            <meshBasicMaterial color={index === 1 ? '#ff814f' : '#d878c4'} wireframe transparent opacity={0.26} />
          </mesh>
        ))}
        {Array.from({ length: 22 }, (_, index) => {
          const angle = index * 2.39996;
          const y = 1 - (index / 21) * 2;
          const radius = Math.sqrt(1 - y * y);
          return (
            <mesh key={index} position={[Math.cos(angle) * radius, y, Math.sin(angle) * radius]} scale={0.035 + (index % 3) * 0.012}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshBasicMaterial color={index % 2 ? '#f5ad6a' : '#95d7ed'} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function DarkMatterHaloMiniModel() {
  return (
    <group rotation={[0.55, 0.24, -0.16]}>
      <mesh>
        <sphereGeometry args={[1.36, 36, 28]} />
        <meshBasicMaterial color="#2569a9" wireframe transparent opacity={0.11} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.12, 36, 28]} />
        <meshBasicMaterial color="#509ed2" wireframe transparent opacity={0.17} />
      </mesh>
      <mesh scale={[1.05, 0.12, 0.66]}>
        <torusGeometry args={[0.7, 0.12, 8, 64]} />
        <meshStandardMaterial color="#6989e9" emissive="#253ca1" emissiveIntensity={0.48} transparent opacity={0.78} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.2, 28, 20]} />
        <meshBasicMaterial color="#fff0c1" toneMapped={false} />
      </mesh>
    </group>
  );
}

function ExpandingUniverseMiniModel({ mode }) {
  const groupRef = useRef();
  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.035;
  });
  const colors = mode === 'redshift'
    ? ['#6cdef0', '#c19cff', '#ff727d', '#ff9a54']
    : ['#78cfe6', '#8ca6f2', '#d080e9', '#f0a36f'];
  return (
    <group ref={groupRef} rotation={[0.24, 0, -0.2]}>
      {[0.62, 1.03, 1.43].map((radius, index) => (
        <mesh key={radius} rotation={[index * 0.64, index * 0.43, index * 0.23]} scale={[1, 0.72, 1]}>
          <torusGeometry args={[radius, 0.012, 8, 72]} />
          <meshBasicMaterial color={colors[index]} transparent opacity={0.5 - index * 0.08} />
        </mesh>
      ))}
      {colors.map((color, index) => {
        const angle = index * Math.PI / 2 + 0.3;
        const radius = 0.65 + index * 0.22;
        return (
          <group key={color} position={[Math.cos(angle) * radius, Math.sin(angle * 1.4) * 0.45, Math.sin(angle) * radius]}>
            <mesh scale={0.1 + (index % 2) * 0.035}>
              <sphereGeometry args={[1, 18, 12]} />
              <meshBasicMaterial color={color} />
            </mesh>
            <mesh position={[-0.2, 0.02, -0.04]} scale={[0.22, 0.016, 0.016]} rotation={[0, 0, angle]}>
              <sphereGeometry args={[1, 12, 8]} />
              <meshBasicMaterial color={color} transparent opacity={0.55} />
            </mesh>
          </group>
        );
      })}
      <mesh>
        <sphereGeometry args={[0.14, 24, 16]} />
        <meshBasicMaterial color="#e8f4ff" toneMapped={false} />
      </mesh>
    </group>
  );
}

function CosmicWebMiniModel() {
  const nodes = [
    [-0.95, 0.55, -0.18], [-0.72, -0.48, 0.22], [-0.18, 0.18, 0.58],
    [0.16, -0.68, -0.24], [0.52, 0.64, 0.12], [0.92, -0.22, 0.38],
    [0.14, 0.52, -0.62]
  ];
  const links = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [2, 6], [3, 5], [3, 6], [4, 5], [4, 6], [5, 6]];
  const geometry = useMemo(() => {
    const positions = new Float32Array(links.flatMap(([start, end]) => [...nodes[start], ...nodes[end]]));
    const result = new THREE.BufferGeometry();
    result.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return result;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group rotation={[0.28, 0.35, -0.1]}>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color="#70d1e5" transparent opacity={0.46} />
      </lineSegments>
      {nodes.map((position, index) => (
        <mesh key={index} position={position} scale={index === 2 ? 0.13 : 0.085}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshStandardMaterial color={index === 2 ? '#f7d99c' : '#8dbce3'} emissive={index === 2 ? '#bd7d3e' : '#244c7a'} emissiveIntensity={0.5} roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
}

function ObservableUniverseMiniModel() {
  const universeRef = useRef();
  const geometry = useMemo(() => {
    const count = 22000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    let seed = 120391;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const warmRegions = [
      [0.32, 0.2, 0.92], [-0.68, 0.58, 0.42], [-0.82, -0.36, 0.42],
      [0.82, -0.28, -0.5], [0.06, -0.88, -0.46], [0.72, 0.62, 0.28]
    ].map(direction => new THREE.Vector3(...direction).normalize());
    const cool = new THREE.Color('#1768e8');
    const cyan = new THREE.Color('#48c9f4');
    const yellow = new THREE.Color('#ffd25a');
    const color = new THREE.Color();
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let index = 0; index < count; index++) {
      const y = 1 - 2 * ((index + 0.5) / count);
      const radial = Math.sqrt(1 - y * y);
      const angle = index * goldenAngle;
      const direction = new THREE.Vector3(Math.cos(angle) * radial, y, Math.sin(angle) * radial);
      const radius = 0.88 + (random() - 0.5) * 0.045;
      const particle = direction.clone().multiplyScalar(radius);
      positions[index * 3] = particle.x;
      positions[index * 3 + 1] = particle.y;
      positions[index * 3 + 2] = particle.z;

      const wave = Math.sin(particle.x * 7.2 + particle.z * 3.1)
        * Math.cos(particle.y * 6.1 - particle.x * 2.4)
        + Math.sin(particle.z * 9.3 + particle.y * 4.7) * 0.28;
      const warmSignal = Math.max(...warmRegions.map(region => direction.dot(region)));
      const warm = THREE.MathUtils.clamp((warmSignal - 0.82) * 4.6 + (wave - 0.15) * 0.12, 0, 1);
      color.copy(cool).lerp(cyan, 0.28 + (wave + 1) * 0.12).lerp(yellow, warm);
      colors[index * 3] = color.r;
      colors[index * 3 + 1] = color.g;
      colors[index * 3 + 2] = color.b;
      sizes[index] = 0.018 + Math.pow(random(), 3) * 0.04;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    return particleGeometry;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, delta) => {
    if (!universeRef.current) return;
    universeRef.current.rotation.y += delta * 0.035;
  });

  return (
    <group ref={universeRef} scale={[1.34, 0.74, 0.92]} rotation={[0.18, 0.22, -0.12]}>
      <mesh>
        <sphereGeometry args={[0.88, 48, 32]} />
        <meshBasicMaterial color="#071c4a" transparent opacity={0.58} depthWrite={false} />
      </mesh>
      <points geometry={geometry}>
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={`attribute vec3 color;attribute float aSize;varying vec3 vColor;void main(){vColor=color;vec4 mvPosition=modelViewMatrix*vec4(position,1.0);gl_PointSize=clamp(aSize*(235.0/-mvPosition.z),1.0,5.5);gl_Position=projectionMatrix*mvPosition;}`}
          fragmentShader={`varying vec3 vColor;void main(){vec2 p=gl_PointCoord-0.5;float r=length(p);if(r>0.5)discard;float halo=exp(-r*r*18.0);float core=exp(-r*r*80.0);gl_FragColor=vec4(vColor*(0.62+core*0.72),halo*0.11+core*0.19);}`}
        />
      </points>
    </group>
  );
}

function UniverseHistory() {
  const [selectedSnapshot, setSelectedSnapshot] = useState(null);
  const [galleryQuery, setGalleryQuery] = useState('');
  useEffect(() => {
    if (!selectedSnapshot) return undefined;
    const closeOnEscape = event => {
      if (event.key === 'Escape') setSelectedSnapshot(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selectedSnapshot]);

  const timeline = [
    {
      date: '~13.8 billion years ago',
      title: 'The hot Big Bang',
      status: 'ESTABLISHED COSMOLOGICAL MODEL',
      model: 'big-bang',
      text: 'Measurements show that the observable universe has expanded and cooled from an early hot, dense state for about 13.8 billion years. The Big Bang describes this evolution; it was not an explosion from one point into pre-existing empty space. What happened at the very earliest instant remains unknown.'
    },
    {
      date: 'An earliest proposed phase',
      title: 'Cosmic inflation',
      status: 'LEADING, UNCONFIRMED HYPOTHESIS',
      model: 'inflation',
      text: 'Some models propose a fleeting era of extraordinarily rapid expansion. Inflation could explain why space looks nearly flat on the largest scales and how tiny early density variations became the seeds of structure. Its physical cause and direct observational confirmation remain open questions.'
    },
    {
      date: 'The first seconds to minutes',
      title: 'Particles and the first elements',
      status: 'SUPPORTED BY ELEMENT ABUNDANCES',
      model: 'nuclei',
      text: 'As the universe cooled, particles formed and combined. During Big Bang nucleosynthesis, the first few minutes produced mostly hydrogen and helium nuclei, with small amounts of deuterium and lithium. Nearly all heavier elements were made later inside stars and in stellar explosions or mergers.'
    },
    {
      date: '~380,000 years after the beginning',
      title: 'The universe becomes transparent',
      status: 'THE OLDEST LIGHT WE CAN OBSERVE',
      model: 'cmb',
      text: 'Electrons joined atomic nuclei to make neutral atoms, allowing light to travel freely. That ancient glow is the cosmic microwave background (CMB), now cooled to microwave wavelengths. Its tiny temperature variations map the early density differences from which later structures grew.'
    },
    {
      date: 'Roughly 100-200 million years onward',
      title: 'Cosmic dawn: the first stars',
      status: 'TIMING IS STILL BEING REFINED',
      model: 'star',
      text: 'Gravity gathered hydrogen and helium into dense regions, where the first stars eventually ignited. Their ultraviolet light began to transform the surrounding gas. The exact timing and nature of the first stars are still active research topics.'
    },
    {
      date: 'The first billion years',
      title: 'Galaxies assemble and reionization unfolds',
      status: 'EARLY GALAXIES OBSERVED',
      model: 'deep-field',
      text: 'Stars collected into galaxies while gas, dark matter, and black holes shaped an evolving cosmic web. Radiation from early stars and galaxies gradually reionized much of the hydrogen between galaxies; this process was largely complete by about one billion years. Webb now observes galaxies from this era, helping scientists test how quickly they formed and grew.'
    },
    {
      date: 'Across billions of years',
      title: 'Stars build the elements and the cosmic web',
      status: 'OBSERVED ACROSS COSMIC TIME',
      model: 'supernova',
      text: 'Galaxies merged and evolved; stars forged elements such as carbon, oxygen, and iron. Stellar winds, supernovae, and neutron-star mergers returned enriched material to space, where later generations of stars and planets formed.'
    },
    {
      date: '~4.6 billion years ago',
      title: 'Our Solar System takes shape',
      status: 'EVIDENCE FROM PLANETS AND METEORITES',
      model: 'solar-system',
      text: 'A cloud of gas and dust collapsed around the young Sun. A rotating disk formed the planets, moons, asteroids, and comets. Earth formed about 4.54 billion years ago - a late chapter in a much older universe.'
    },
    {
      date: '~5 billion years ago to today',
      title: 'Expansion accelerates',
      status: 'OBSERVED; CAUSE UNKNOWN',
      model: 'dark-energy',
      text: 'Observations of distant supernovae showed that cosmic expansion is speeding up. Scientists call the unknown driver dark energy; its nature is not yet understood. Dark matter, which is inferred from gravity, is also unidentified.'
    }
  ];

  const evidence = [
    {
      icon: Orbit,
      title: 'Expansion and redshift',
      model: 'redshift',
      text: 'Light from most distant galaxies is stretched to longer wavelengths as space expands. Galaxy distances and redshifts trace the universe through time.'
    },
    {
      icon: Sparkles,
      title: 'The CMB afterglow',
      model: 'cmb',
      text: 'Satellite maps from COBE, WMAP, and Planck measured the CMB and its faint temperature variations - a precise record of the young universe.'
    },
    {
      icon: Atom,
      title: 'Ancient light elements',
      model: 'nuclei',
      text: 'The observed cosmic amounts of hydrogen, helium, and deuterium broadly match predictions for element formation in the first minutes.'
    },
    {
      icon: Telescope,
      title: 'Structure across time',
      model: 'cosmic-web',
      text: 'Deep-field images and galaxy surveys reveal how stars, galaxies, and clusters assembled from small early density differences.'
    }
  ];

  const cosmicBudget = [
    {
      share: '~5%',
      bar: '5%',
      title: 'Ordinary matter',
      model: 'solar-system',
      text: 'Atoms: stars, planets, gas, dust, and life. This is the matter that emits, absorbs, or reflects light.'
    },
    {
      share: '~27%',
      bar: '27%',
      title: 'Dark matter',
      model: 'dark-matter',
      text: 'Detected through its gravitational influence on galaxies, clusters, and the growth of large-scale structure. Its identity is unknown.'
    },
    {
      share: '~68%',
      bar: '68%',
      title: 'Dark energy',
      model: 'dark-energy',
      text: 'The name for whatever is associated with the accelerating expansion of the universe. Its physical nature remains unknown.'
    }
  ];

  const images = [
    {
      src: CMB_MAP_URL,
      alt: "Full-sky map of tiny temperature variations in the cosmic microwave background, measured by NASA's WMAP mission.",
      title: 'A map of the early universe',
      model: 'cmb',
      caption: 'WMAP mapped temperature variations in the CMB - the oldest light we can observe.',
      credit: 'NASA / WMAP Science Team',
      source: 'https://science.nasa.gov/mission/wmap/wmap-overview/'
    },
    {
      src: webbDeepFieldImage,
      alt: 'Webb deep-field image of the galaxy cluster SMACS 0723 and many distant background galaxies.',
      title: 'Looking back through deep space',
      model: 'deep-field',
      caption: "Webb's first deep field shows a foreground galaxy cluster lensing light from more distant galaxies.",
      credit: 'NASA / ESA / CSA / STScI',
      source: 'https://science.nasa.gov/mission/webb/science-overview/'
    },
    {
      src: `${import.meta.env.BASE_URL}images/carina-nebula.jpg`,
      alt: 'The Cosmic Cliffs in the Carina Nebula, a nearby region where stars are forming.',
      title: 'Stars in the making',
      model: 'nebula',
      caption: 'The Carina Nebula offers a close view of star formation - a process that has shaped galaxies for billions of years.',
      credit: 'NASA / ESA / CSA / STScI',
      source: 'https://images.nasa.gov/details/carina_nebula'
    },
    {
      src: `${import.meta.env.BASE_URL}images/milky-way-spitzer.jpg`,
      alt: 'Infrared panorama of the Milky Way, our home galaxy.',
      title: 'Our place in the cosmic story',
      model: 'galaxy',
      caption: 'An infrared view of the Milky Way reveals stars and dust across our home galaxy.',
      credit: 'NASA / JPL-Caltech / University of Wisconsin',
      source: 'https://images.nasa.gov/details/PIA17996'
    },
    {
      src: `${import.meta.env.BASE_URL}images/sun-prominences.jpg`,
      alt: 'Solar Dynamics Observatory image of glowing prominences extending above the Sun.',
      title: 'The Sun in motion',
      model: 'star',
      caption: 'Solar Dynamics Observatory captured immense magnetic loops of plasma rising above the Sun.',
      credit: 'NASA / GSFC / Solar Dynamics Observatory · PIA22661',
      source: 'https://images.nasa.gov/details/PIA22661'
    },
    {
      src: `${import.meta.env.BASE_URL}images/m87-black-hole-system.jpg`,
      alt: 'Infrared view of the giant elliptical galaxy Messier 87, home to the black hole imaged by the Event Horizon Telescope.',
      title: 'A galaxy shaped by a black hole',
      model: 'black-hole',
      caption: 'Spitzer observed the giant galaxy M87, whose central supermassive black hole has been imaged by the Event Horizon Telescope.',
      credit: 'NASA / JPL-Caltech / IPAC / Event Horizon Telescope Collaboration · PIA23122',
      source: 'https://images.nasa.gov/details/PIA23122'
    },
    {
      src: `${import.meta.env.BASE_URL}images/celestial-library-background.jpg`,
      alt: 'Hubble Frontier Fields image of a galaxy cluster and distant galaxies beyond it.',
      title: 'The Hubble Frontier Fields',
      model: 'deep-field',
      caption: 'Hubble used massive galaxy clusters as gravitational lenses to reveal more distant background galaxies.',
      credit: 'NASA / ESA / HST Frontier Fields Team',
      source: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e001651'
    },
    {
      src: `${import.meta.env.BASE_URL}images/europa-galileo-mosaic.jpg`,
      alt: 'Galileo spacecraft global color mosaic of Europa’s fractured icy surface.',
      title: 'Europa’s fractured ice',
      model: 'solar-system',
      caption: 'Galileo imagery reveals Europa’s complex icy crust, a world shaped by Jupiter’s gravity and internal processes.',
      credit: 'NASA / JPL-Caltech / SETI Institute · PIA19048',
      source: 'https://images.nasa.gov/details/PIA19048'
    },
    {
      src: `${import.meta.env.BASE_URL}images/titan-cassini-mosaic.jpg`,
      alt: 'Cassini near-infrared mosaic revealing Titan’s surface beneath its thick haze.',
      title: 'Titan beneath the haze',
      model: 'solar-system',
      caption: 'Cassini’s infrared view pierced Titan’s hazy atmosphere to map a complex surface shaped by methane and ethane.',
      credit: 'NASA / JPL-Caltech / University of Arizona · PIA22770',
      source: 'https://images.nasa.gov/details/PIA22770'
    },
    {
      src: `${import.meta.env.BASE_URL}images/apollo-moon.jpg`,
      alt: 'Apollo 11 photograph of the lunar surface during the first crewed Moon landing.',
      title: 'A close-up of another world',
      model: 'solar-system',
      caption: 'Apollo 11 surface observations helped establish the Moon’s geology and the history of the Earth-Moon system.',
      credit: 'NASA / Johnson Space Center · AS11-37-5545',
      source: 'https://images.nasa.gov/details/as11-37-5545'
    },
    {
      src: `${import.meta.env.BASE_URL}images/voyager-instruments.jpg`,
      alt: 'Scientific instruments aboard NASA’s Voyager 2 spacecraft.',
      title: 'Voyager’s view of the cosmos',
      model: 'cosmic-web',
      caption: 'Voyager spacecraft measurements extend our exploration from the planets into the space between the stars.',
      credit: 'NASA / JPL-Caltech · PIA22915',
      source: 'https://images.nasa.gov/details/PIA22915'
    },
    {
      src: `${import.meta.env.BASE_URL}images/iss-earth.jpg`,
      alt: 'Earth observed from the International Space Station.',
      title: 'Earth from orbit',
      model: 'solar-system',
      caption: 'Observations from low Earth orbit connect the cosmic story to the living planet we call home.',
      credit: 'NASA / Johnson Space Center · ISS045E013851',
      source: 'https://images.nasa.gov/details/iss045e013851'
    }
  ];

  const planetaryTextureImages = [
    { src: `${import.meta.env.BASE_URL}textures/2k_sun.jpg`, title: 'Sun surface texture', alt: 'Solar surface texture map used by the ORBIT Sun model.', caption: 'A texture map used to give the Sun model detailed surface color.', credit: 'Solar System Scope · CC BY 4.0', source: 'https://www.solarsystemscope.com/textures/', category: 'SOLAR SYSTEM' },
    { src: `${import.meta.env.BASE_URL}textures/2k_mercury.jpg`, title: 'Mercury surface texture', alt: 'Global surface texture map of Mercury used by the ORBIT planet model.', caption: 'A global texture map of Mercury’s cratered surface.', credit: 'Solar System Scope · CC BY 4.0', source: 'https://www.solarsystemscope.com/textures/', category: 'SOLAR SYSTEM' },
    { src: `${import.meta.env.BASE_URL}textures/2k_venus_atmosphere.jpg`, title: 'Venus atmosphere texture', alt: 'Cloud texture map used by the ORBIT Venus model.', caption: 'A cloud and atmosphere map for the Venus globe model.', credit: 'Solar System Scope · CC BY 4.0', source: 'https://www.solarsystemscope.com/textures/', category: 'SOLAR SYSTEM' },
    { src: `${import.meta.env.BASE_URL}textures/earth_day_4096.jpg`, title: 'Earth day-side texture', alt: 'Day-side global texture map of Earth used by the ORBIT planet model.', caption: 'The day-side surface map used by the ORBIT Earth model.', credit: 'Three.js planet texture set · see project texture attribution', source: 'https://github.com/mrdoob/three.js/tree/c795e463367abeb6928175e29e0ae8e2429c7970/examples/textures/planets', category: 'SOLAR SYSTEM' },
    { src: `${import.meta.env.BASE_URL}textures/moon_1024.jpg`, title: 'Moon surface texture', alt: 'Global lunar surface texture map used by the ORBIT Moon model.', caption: 'A global map of the Moon’s light and dark surface regions.', credit: 'Three.js planet texture set · see project texture attribution', source: 'https://github.com/mrdoob/three.js/tree/c795e463367abeb6928175e29e0ae8e2429c7970/examples/textures/planets', category: 'SOLAR SYSTEM' },
    { src: `${import.meta.env.BASE_URL}textures/2k_mars.jpg`, title: 'Mars surface texture', alt: 'Global surface texture map of Mars used by the ORBIT planet model.', caption: 'A global texture map of the red planet’s surface.', credit: 'Solar System Scope · CC BY 4.0', source: 'https://www.solarsystemscope.com/textures/', category: 'SOLAR SYSTEM' },
    { src: `${import.meta.env.BASE_URL}textures/2k_jupiter.jpg`, title: 'Jupiter atmosphere texture', alt: 'Cloud band texture map of Jupiter used by the ORBIT planet model.', caption: 'A cloud texture map showing Jupiter’s broad atmospheric bands.', credit: 'Solar System Scope · CC BY 4.0', source: 'https://www.solarsystemscope.com/textures/', category: 'SOLAR SYSTEM' },
    { src: `${import.meta.env.BASE_URL}textures/2k_saturn.jpg`, title: 'Saturn atmosphere texture', alt: 'Cloud band texture map of Saturn used by the ORBIT planet model.', caption: 'A global atmosphere map used by the Saturn model.', credit: 'Solar System Scope · CC BY 4.0', source: 'https://www.solarsystemscope.com/textures/', category: 'SOLAR SYSTEM' },
    { src: `${import.meta.env.BASE_URL}textures/2k_uranus.jpg`, title: 'Uranus atmosphere texture', alt: 'Atmosphere texture map of Uranus used by the ORBIT planet model.', caption: 'A color and atmosphere texture map for Uranus.', credit: 'Solar System Scope · CC BY 4.0', source: 'https://www.solarsystemscope.com/textures/', category: 'SOLAR SYSTEM' },
    { src: `${import.meta.env.BASE_URL}textures/2k_neptune.jpg`, title: 'Neptune atmosphere texture', alt: 'Atmosphere texture map of Neptune used by the ORBIT planet model.', caption: 'A global atmosphere map used by the Neptune model.', credit: 'Solar System Scope · CC BY 4.0', source: 'https://www.solarsystemscope.com/textures/', category: 'SOLAR SYSTEM' }
  ];

  const additionalSpaceImages = [
    { src: 'https://images-assets.nasa.gov/image/PIA14417/PIA14417~thumb.jpg', title: 'Dumbbell Nebula', alt: 'Infrared image of the Dumbbell Nebula, the remains of a Sun-like star.', caption: 'Spitzer infrared observations show the planetary nebula Messier 27, material shed by a dying star.', credit: 'NASA / JPL-Caltech / Harvard-Smithsonian CfA · PIA14417', source: 'https://images.nasa.gov/details/PIA14417', category: 'NEBULAE' },
    { src: 'https://images-assets.nasa.gov/image/PIA04216/PIA04216~thumb.jpg', title: 'Ant Nebula', alt: 'Hubble image of the Ant Nebula, a cloud of gas around an aging star.', caption: 'Hubble observations of the Ant Nebula help scientists study how Sun-like stars end their lives.', credit: 'NASA / Space Telescope Science Institute · PIA04216', source: 'https://images.nasa.gov/details/PIA04216', category: 'NEBULAE' },
    { src: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001465/GSFC_20171208_Archive_e001465~thumb.jpg', title: 'The Ring Nebula', alt: 'Hubble view of the Ring Nebula, a shell of gas surrounding a dying star.', caption: 'The Ring Nebula’s layered gas reveals the complex structure of a star’s expelled outer atmosphere.', credit: 'NASA / Hubble Heritage Team · GSFC_20171208_Archive_e001465', source: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e001465', category: 'NEBULAE' },
    { src: 'https://images-assets.nasa.gov/image/PIA04220/PIA04220~thumb.jpg', title: 'Trifid Nebula', alt: 'Infrared sky image of the Trifid Nebula, a star-forming region in Sagittarius.', caption: 'This wide-field mosaic shows the Trifid Nebula and its surrounding clouds of gas and dust.', credit: 'Two Micron All Sky Survey · PIA04220', source: 'https://images.nasa.gov/details/PIA04220', category: 'NEBULAE' },
    { src: 'https://images-assets.nasa.gov/image/PIA04225/PIA04225~thumb.jpg', title: 'N44C Nebula', alt: 'Hubble image of glowing filaments in the N44C nebula.', caption: 'Hubble resolves glowing gas and young stars in a nearby nebula.', credit: 'NASA / Hubble Heritage Team · PIA04225', source: 'https://images.nasa.gov/details/PIA04225', category: 'NEBULAE' },
    { src: 'https://images-assets.nasa.gov/image/PIA09917/PIA09917~thumb.jpg', title: 'Dione in Saturn’s system', alt: 'Cassini image of Saturn’s moon Dione against the planet’s rings.', caption: 'Cassini captured Dione against the changing light and structure of Saturn’s rings.', credit: 'NASA / JPL / Space Science Institute · PIA09917', source: 'https://images.nasa.gov/details/PIA09917', category: 'MOONS' },
    { src: 'https://images-assets.nasa.gov/image/PIA06604/PIA06604~thumb.jpg', title: 'Titan in natural color', alt: 'Cassini view of Titan, Saturn’s hazy moon.', caption: 'Cassini observed Titan’s thick atmosphere and surface during repeated close flybys.', credit: 'NASA / JPL / Space Science Institute · PIA06604', source: 'https://images.nasa.gov/details/PIA06604', category: 'MOONS' },
    { src: 'https://images-assets.nasa.gov/image/PIA14801/PIA14801~thumb.jpg', title: 'A sliver of Mercury', alt: 'MESSENGER spacecraft view of a sunlit section of Mercury.', caption: 'MESSENGER mapped Mercury’s surface and helped reveal its geological history.', credit: 'NASA / Johns Hopkins APL / Carnegie Institution · PIA14801', source: 'https://images.nasa.gov/details/PIA14801', category: 'PLANETS' },
    { src: 'https://images-assets.nasa.gov/image/PIA09844/PIA09844~thumb.jpg', title: 'Rhea and Saturn', alt: 'Cassini view of Saturn’s moon Rhea with Saturn in the background.', caption: 'Cassini’s distant view places the icy moon Rhea against its giant host planet.', credit: 'NASA / JPL / Space Science Institute · PIA09844', source: 'https://images.nasa.gov/details/PIA09844', category: 'MOONS' },
    { src: 'https://images-assets.nasa.gov/image/PIA05982/PIA05982~thumb.jpg', title: 'Saturn from near and far', alt: 'Hubble observations comparing Saturn’s appearance at different distances.', caption: 'Hubble tracked seasonal and atmospheric changes across Saturn’s cloud bands.', credit: 'NASA / ESA / Erich Karkoschka · PIA05982', source: 'https://images.nasa.gov/details/PIA05982', category: 'PLANETS' },
    { src: 'https://images-assets.nasa.gov/image/PIA01267/PIA01267~thumb.jpg', title: 'Volcanoes on Io', alt: 'Hubble observation of volcanic activity on Jupiter’s moon Io.', caption: 'Observations of Io reveal a moon continually reshaped by intense volcanic activity.', credit: 'NASA / JPL / STScI · PIA01267', source: 'https://images.nasa.gov/details/PIA01267', category: 'MOONS' },
    { src: 'https://images-assets.nasa.gov/image/PIA17666/PIA17666~thumb.jpg', title: 'Rosetta approaches a comet', alt: 'Artist’s illustration of the Rosetta spacecraft near comet 67P.', caption: 'An artist’s view of ESA’s Rosetta orbiter studying comet 67P/Churyumov–Gerasimenko.', credit: 'ESA / ATG Medialab · PIA17666', source: 'https://images.nasa.gov/details/PIA17666', category: 'COMETS' },
    { src: 'https://images-assets.nasa.gov/image/PIA19838/PIA19838~thumb.jpg', title: 'Comet 67P surface features', alt: 'Rosetta views of surface features on comet 67P/Churyumov–Gerasimenko.', caption: 'Rosetta’s close observations mapped the rugged terrain of comet 67P.', credit: 'ESA / Rosetta / OSIRIS Team · PIA19838', source: 'https://images.nasa.gov/details/PIA19838', category: 'COMETS' },
    { src: 'https://images-assets.nasa.gov/image/PIA21072/PIA21072~thumb.jpg', title: 'Comet 67P seen by Kepler', alt: 'Kepler spacecraft observation of comet 67P against a field of stars.', caption: 'Kepler followed the comet from afar, complementing Rosetta’s close-up study.', credit: 'NASA / Ames / JPL-Caltech / STScI · PIA21072', source: 'https://images.nasa.gov/details/PIA21072', category: 'COMETS' },
    { src: 'https://images-assets.nasa.gov/image/PIA23462/PIA23462~thumb.jpg', title: 'Interstellar comet candidate C/2019 Q4', alt: 'Telescope image of comet C/2019 Q4, later designated 2I/Borisov.', caption: 'This early observation helped astronomers track an object on an interstellar path through the Solar System.', credit: 'Canada-France-Hawaii Telescope · PIA23462', source: 'https://images.nasa.gov/details/PIA23462', category: 'COMETS' },
    { src: 'https://images-assets.nasa.gov/image/PIA18826/PIA18826~thumb.jpg', title: 'Rosetta’s comet selfie', alt: 'Rosetta lander camera image showing part of the spacecraft and comet 67P.', caption: 'A view from the Philae lander documents the spacecraft’s arrival at comet 67P.', credit: 'ESA / Rosetta / Philae / CIVA · PIA18826', source: 'https://images.nasa.gov/details/PIA18826', category: 'COMETS' },
    { src: 'https://images-assets.nasa.gov/image/PIA23644/PIA23644~thumb.jpg', title: 'Spitzer ready for launch', alt: 'NASA’s Spitzer Space Telescope prepared for launch.', caption: 'Spitzer’s infrared observations opened a view through cosmic dust to stars and galaxies.', credit: 'NASA · PIA23644', source: 'https://images.nasa.gov/details/PIA23644', category: 'MISSIONS' },
    { src: 'https://images-assets.nasa.gov/image/PIA23643/PIA23643~thumb.jpg', title: 'Spitzer in space', alt: 'Artist’s illustration of the Spitzer Space Telescope observing the infrared universe.', caption: 'An artist’s illustration shows Spitzer surveying the cosmos in infrared light.', credit: 'NASA / JPL-Caltech · PIA23643', source: 'https://images.nasa.gov/details/PIA23643', category: 'MISSIONS' }
  ];

  const gallerySources = [
    ...images,
    ...Object.values(missionPhotoGalleries).flat(),
    ...planetaryTextureImages,
    ...additionalSpaceImages
  ];
  const uniqueGalleryImages = new Map();
  gallerySources.forEach(image => {
    if (!uniqueGalleryImages.has(image.src)) {
      uniqueGalleryImages.set(image.src, {
        ...image,
        title: image.title || image.caption,
        category: image.category || 'COSMIC HISTORY'
      });
    }
  });
  const spaceGalleryImages = Array.from(uniqueGalleryImages.values());
  const normalizedGalleryQuery = galleryQuery.trim().toLowerCase();
  const visibleSpaceGalleryImages = normalizedGalleryQuery
    ? spaceGalleryImages.filter(image =>
      `${image.title} ${image.alt} ${image.caption} ${image.credit} ${image.category}`.toLowerCase().includes(normalizedGalleryQuery)
    )
    : spaceGalleryImages;

  const openQuestions = [
    { title: 'What happened at the earliest moments?', model: 'big-bang', text: 'Our tested theories do not yet provide a complete account of the beginning. A quantum theory of gravity may be needed.' },
    { title: 'What is dark matter?', model: 'dark-matter', text: 'Its gravity helps explain galaxy rotation and the growth of cosmic structure, but its underlying particles or nature are unknown.' },
    { title: 'What is dark energy?', model: 'dark-energy', text: 'The name describes whatever is driving accelerated expansion. Whether it is a property of space or something more complex is unresolved.' },
    { title: 'How did the first stars and galaxies form?', model: 'star', text: 'Observations are revealing the cosmic dawn, but the first objects are faint and distant. Their formation, growth, and role in reionization are still being studied.' }
  ];
  const historyGuide = { id: 'universe-history', title: 'Space History and Formation' };
  const historyTopic = {
    label: 'Cosmic history',
    title: 'Space History and Formation',
    summary: 'Explore the evidence-based history of the universe, from its early hot dense state through cosmic expansion, the first stars and galaxies, and the formation of our Solar System.',
    facts: [
      ['COSMIC TIMELINE', timeline.map(event => `${event.date}: ${event.title}. ${event.text}`).join(' ')],
      ['OBSERVATIONAL EVIDENCE', evidence.map(item => `${item.title}: ${item.text}`).join(' ')],
      ['COSMIC INVENTORY', cosmicBudget.map(item => `${item.title} (${item.share}): ${item.text}`).join(' ')],
      ['COSMIC SNAPSHOTS', images.map(image => `${image.title}: ${image.caption}`).join(' ')],
      ['OPEN QUESTIONS', openQuestions.map(question => `${question.title}: ${question.text}`).join(' ')]
    ],
    examples: ['Cosmic microwave background', 'Galaxy redshift and expansion', 'Cosmic dawn and early galaxies', 'Dark matter and dark energy', 'Solar System formation']
  };

  return (
    <div className="universe-history-page">
      <section className="universe-history-hero panel">
        <div className="universe-history-hero-copy">
          <small>SPACE HISTORY AND FORMATION · COSMIC TIMELINE</small>
          <h1>A history of the universe</h1>
          <p>From the hot early cosmos to stars, galaxies, and the world we call home - a guided account of what evidence tells us, and what remains unknown.</p>
          <a className="universe-history-ai-cta" href="#universe-history-cosmos">ASK COSMOS AI <Sparkles size={14} /></a>
        </div>
        <figure className="universe-history-hero-image">
          <div className="universe-history-hero-visual">
            <img src={images[0].src} alt={images[0].alt} />
            <CosmicMiniature type="observable-universe" label="Interactive horizontal oval of blue and yellow particles visualizing cosmic microwave background variations" />
          </div>
          <figcaption>WMAP COSMIC MICROWAVE BACKGROUND · HORIZONTAL OVAL PARTICLE MODEL · NOT TO SCALE</figcaption>
        </figure>
      </section>

      <section className="universe-history-facts" aria-label="Cosmic history at a glance">
        <article className="universe-history-fact panel">
          <div>
            <span>ESTIMATED AGE</span>
            <strong>~13.8 <small>billion years</small></strong>
            <p>Measured from the universe's expansion history and the cosmic microwave background.</p>
          </div>
          <CosmicMiniature type="big-bang" label="Expanding early universe" />
        </article>
        <article className="universe-history-fact panel">
          <div>
            <span>OLDEST LIGHT OBSERVED</span>
            <strong>~380,000 <small>years after the beginning</small></strong>
            <p>The CMB is a snapshot from when the early universe first became transparent.</p>
          </div>
          <CosmicMiniature type="cmb" label="Cosmic microwave background" />
        </article>
        <article className="universe-history-fact panel">
          <div>
            <span>OUR SOLAR SYSTEM</span>
            <strong>~4.6 <small>billion years old</small></strong>
            <p>Our Sun and planets formed long after the first stars and galaxies.</p>
          </div>
          <CosmicMiniature type="solar-system" label="Forming solar system" />
        </article>
      </section>

      <section className="universe-history-explainer panel">
        <div className="universe-history-explainer-copy">
          <div>
            <small>THE BIG BANG, EXPLAINED</small>
            <h2>Not an explosion into empty space</h2>
          </div>
          <p>The Big Bang model describes space itself expanding from an early hot, dense state. It does not identify a center of expansion or tell us with certainty what, if anything, came before the earliest moments our physics can describe.</p>
        </div>
        <CosmicMiniature type="inflation" label="Expanding spacetime model" />
      </section>

      <section className="universe-history-section">
        <header className="universe-history-section-heading">
          <div><small>01 / THE COSMIC TIMELINE</small><h2>How the universe changed</h2></div>
          <p>Dates are approximate. The earliest chapters are reconstructed from observations and physical models.</p>
        </header>
        <div className="universe-history-timeline">
          {timeline.map((event, index) => (
            <article className="universe-history-event" key={event.title}>
              <div className="universe-history-event-date">
                <span>{String(index + 1).padStart(2, '0')}</span>
                <time>{event.date}</time>
              </div>
              <div className="universe-history-event-card panel">
                <div className="universe-history-event-copy">
                  <small>{event.status}</small>
                  <h3>{event.title}</h3>
                  <p>{event.text}</p>
                </div>
                <CosmicMiniature type={event.model} label={`${event.title} 3D model`} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="universe-history-section">
        <header className="universe-history-section-heading">
          <div><small>02 / HOW WE KNOW</small><h2>Evidence written across the sky</h2></div>
          <p>Independent observations converge on a coherent history of an expanding, evolving universe.</p>
        </header>
        <div className="universe-history-evidence">
          {evidence.map(({ icon: Icon, title, model, text }) => (
            <article className="universe-history-evidence-card panel" key={title}>
              <div className="universe-history-evidence-copy">
                <Icon size={20} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
              <CosmicMiniature type={model} label={`${title} 3D model`} />
            </article>
          ))}
        </div>
      </section>

      <section className="universe-history-section">
        <header className="universe-history-section-heading">
          <div><small>03 / THE COSMIC INVENTORY</small><h2>Most of the universe is still mysterious</h2></div>
          <p>Approximate shares in the standard cosmological model. The two dark components are inferred from their effects, not directly identified.</p>
        </header>
        <div className="universe-history-budget">
          {cosmicBudget.map(item => (
            <article className="universe-history-budget-card panel" key={item.title}>
              <div className="universe-history-budget-copy">
                <strong>{item.share}</strong>
                <h3>{item.title}</h3>
                <div className="universe-history-budget-track" aria-hidden="true"><span style={{ width: item.bar }} /></div>
                <p>{item.text}</p>
              </div>
              <CosmicMiniature type={item.model} label={`${item.title} 3D model`} />
            </article>
          ))}
        </div>
      </section>

      <section className="universe-history-section">
        <header className="universe-history-section-heading">
          <div><small>04 / IMAGES FROM COSMIC HISTORY</small><h2>Snapshots across space and time</h2></div>
          <p>Each image is an observation or scientific map, not a photograph of the Big Bang itself.</p>
        </header>
        <div className="universe-history-gallery">
          {images.map(image => (
            <figure className="universe-history-image-card panel" key={image.title}>
              <div className="universe-history-image-visual">
                <button className="universe-history-image-open" type="button" onClick={() => setSelectedSnapshot(image)} aria-label={`Open ${image.title} with related cosmic snapshots`}>
                  <img src={image.src} alt={image.alt} loading="lazy" />
                  <span>OPEN SNAPSHOT</span>
                </button>
                <CosmicMiniature type={image.model} label={`${image.title} 3D model`} />
              </div>
              <figcaption>
                <small>{image.credit}</small>
                <h3>{image.title}</h3>
                <p>{image.caption}</p>
                <a href={image.source} target="_blank" rel="noreferrer">NASA SOURCE <ChevronRight size={13} /></a>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="universe-history-section">
        <header className="universe-history-section-heading">
          <div><small>05 / OPEN QUESTIONS</small><h2>The story is still unfolding</h2></div>
          <p>Cosmology has a powerful evidence-based framework - and important mysteries it has not solved.</p>
        </header>
        <div className="universe-history-questions">
          {openQuestions.map(({ title, model, text }) => (
            <article className="universe-history-question panel" key={title}>
              <div className="universe-history-question-copy">
                <Sparkles size={16} aria-hidden="true" />
                <div><h3>{title}</h3><p>{text}</p></div>
              </div>
              <CosmicMiniature type={model} label={`${title} 3D model`} />
            </article>
          ))}
        </div>
      </section>

      <section className="universe-history-section" id="universe-history-cosmos">
        <header className="universe-history-section-heading">
          <div><small>06 / LOCAL COSMOS AI</small><h2>Explore the cosmic story</h2></div>
          <p>Ask follow-up questions about the timeline, evidence, snapshots, or what scientists are still investigating.</p>
        </header>
        <ExploreTopicChat guide={historyGuide} topic={historyTopic} />
      </section>

      <footer className="universe-history-sources panel">
        <span>FURTHER READING</span>
        <a href="https://science.nasa.gov/universe/overview/" target="_blank" rel="noreferrer">NASA Cosmic History <ChevronRight size={13} /></a>
        <a href="https://science.nasa.gov/mission/wmap/wmap-overview/" target="_blank" rel="noreferrer">NASA WMAP and the CMB <ChevronRight size={13} /></a>
        <a href="https://science.nasa.gov/mission/webb/science-overview/" target="_blank" rel="noreferrer">NASA Webb science <ChevronRight size={13} /></a>
      </footer>
      <section className="universe-history-section space-gallery-section" id="space-gallery">
        <header className="universe-history-section-heading">
          <div><small>07 / SPACE IMAGE GALLERY</small><h2>Explore the universe in pictures</h2></div>
          <p>Browse {spaceGalleryImages.length} curated images from the ORBIT space-history archive, planetary models, and additional NASA and partner observatories.</p>
        </header>
        <div className="space-gallery-toolbar">
          <label><span>SEARCH THE GALLERY</span><input value={galleryQuery} onChange={event => setGalleryQuery(event.target.value)} placeholder="Search planets, missions, nebulae..." /></label>
          <span aria-live="polite">{visibleSpaceGalleryImages.length} / {spaceGalleryImages.length} IMAGES</span>
        </div>
        <div className="space-gallery-grid">
          {visibleSpaceGalleryImages.map(image => (
            <figure className="space-gallery-card panel" key={image.src}>
              <button type="button" className="space-gallery-open" onClick={() => setSelectedSnapshot(image)} aria-label={`Open ${image.title} image details`}>
                <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
                <span>{image.category}</span>
              </button>
              <figcaption>
                <h3>{image.title}</h3>
                <p>{image.caption}</p>
                <small>{image.credit}</small>
              </figcaption>
            </figure>
          ))}
        </div>
        {visibleSpaceGalleryImages.length === 0 && <p className="space-gallery-empty">No images match that search. Try another word.</p>}
      </section>
      {selectedSnapshot && (
        <div className="cosmic-snapshot-overlay" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedSnapshot(null); }}>
          <section className="cosmic-snapshot-modal panel" role="dialog" aria-modal="true" aria-labelledby="cosmic-snapshot-title">
            <header className="cosmic-snapshot-heading">
              <div><small>SPACE HISTORY · IMAGE DETAILS</small><h2 id="cosmic-snapshot-title">{selectedSnapshot.title}</h2></div>
              <button type="button" className="cosmic-snapshot-close" onClick={() => setSelectedSnapshot(null)} aria-label="Close snapshot gallery">×</button>
            </header>
            <div className="cosmic-snapshot-feature">
              <img src={selectedSnapshot.src} alt={selectedSnapshot.alt} />
              <div>
                <small>{selectedSnapshot.credit}</small>
                <p>{selectedSnapshot.caption}</p>
                <a href={selectedSnapshot.source} target="_blank" rel="noreferrer">IMAGE SOURCE <ChevronRight size={13} /></a>
              </div>
            </div>
            <section className="cosmic-snapshot-related" aria-label="Related cosmic snapshots">
              <h3>RELATED COSMIC SNAPSHOTS</h3>
              <div>
                {spaceGalleryImages.filter(image => image.src !== selectedSnapshot.src).slice(0, 12).map(image => (
                  <button type="button" key={image.src} className="cosmic-snapshot-related-card" onClick={() => setSelectedSnapshot(image)}>
                    <img src={image.src} alt={image.alt} loading="lazy" />
                    <span>{image.title}</span>
                  </button>
                ))}
              </div>
            </section>
          </section>
        </div>
      )}
    </div>
  );
}

function SimplePage({ page }) {
  const [selectedMissionId, setSelectedMissionId] = useState(null);
  if (page === 'cosmos') return <CosmosPage/>;
  if (page === 'explore') return <ExploreSpace />;
  if (page === 'missions') return <UniverseHistory />;
  if (page === 'history' && selectedMissionId) {
    const mission = historyMissions.find(item => item.id === selectedMissionId);
    if (mission) return <MissionStudy mission={mission} onBack={() => setSelectedMissionId(null)} />;
  }
  const content = {
    history: ['SPACE MISSIONS','Humanity beyond Earth','Major milestones in astronomy and spaceflight, from early observations to modern observatories.', historyMissions]
  }[page];

  return (
    <div className="mission-layout">
      <section className={`mission-hero panel${page === 'history' ? ' mission-hero-history' : ''}`}>
        {page === 'history' && <img className="mission-hero-image" src={webbLaunchImage} alt="" aria-hidden="true" />}
        <div>
          <small>{content[0]}</small>
          <h1>{content[1]}</h1>
          <p>{content[2]}</p>
        </div>
        <div className="mission-radar">
          <span/><Orbit size={44}/>
        </div>
      </section>
      <section className="mission-grid">
        {content[3].map((item, i) => (
          <article
            className={`mission-card mission-card-explore mission-history-slide${i === 0 ? ' mission-history-sputnik' : ''}`}
            key={item.year}
            role="button"
            tabIndex={0}
            aria-label={`Open ${item.year} ${item.title} mission study`}
            onClick={() => setSelectedMissionId(item.id)}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setSelectedMissionId(item.id);
              }
            }}
          >
            <img className="mission-card-image" src={item.image} alt={item.alt} loading="lazy" />
            <span>{item.year}</span>
            <small className="mission-card-kicker">{item.credit}</small>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
            <span className="mission-card-arrow" aria-hidden="true"><ChevronRight size={16}/></span>
          </article>
        ))}
      </section>
    </div>
  );
}

function StartupMoon({ moonTexture }) {
  const orbitRef = useRef();
  const moonRef = useRef();
  useFrame((_, delta) => {
    if (orbitRef.current) orbitRef.current.rotation.z += delta * 0.075;
    if (moonRef.current) moonRef.current.rotation.y += delta * 0.009;
  });
  return (
    <group position={[0.25, 0, 0]}>
      <mesh>
        <ringGeometry args={[2.25, 2.26, 192]} />
        <meshBasicMaterial color="#b4d7e2" transparent opacity={0.14} side={THREE.DoubleSide} />
      </mesh>
      <group ref={orbitRef}>
        <mesh ref={moonRef} position={[2.25, 0, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.31, 96, 64]} />
          <meshStandardMaterial map={moonTexture} bumpMap={moonTexture} bumpScale={0.035} roughness={0.98} metalness={0} />
        </mesh>
      </group>
    </group>
  );
}

function StartupSatellite() {
  const orbitRef = useRef();
  const spacecraftRef = useRef();
  useFrame((_, delta) => {
    if (orbitRef.current) orbitRef.current.rotation.y += delta * 0.035;
    if (spacecraftRef.current) spacecraftRef.current.rotation.z += delta * 0.006;
  });
  return (
    <group ref={orbitRef} position={[0.25, 0, 0]} rotation={[0.72, 0.1, 0.5]}>
      <mesh>
        <ringGeometry args={[2.05, 2.06, 192]} />
        <meshBasicMaterial color="#89aeb8" transparent opacity={0.1} side={THREE.DoubleSide} />
      </mesh>
      <group ref={spacecraftRef} position={[2.05, 0, 0]} scale={0.25} rotation={[-0.72, -0.1, -0.5]}>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 0.3, 0.32]} />
          <meshPhysicalMaterial color="#a98248" metalness={0.72} roughness={0.3} clearcoat={0.38} clearcoatRoughness={0.22} />
        </mesh>
        <mesh position={[0, 0, -0.18]} castShadow>
          <boxGeometry args={[0.27, 0.24, 0.08]} />
          <meshPhysicalMaterial color="#c2a36a" metalness={0.62} roughness={0.36} clearcoat={0.28} />
        </mesh>
        <mesh position={[0, 0.17, 0]} castShadow>
          <boxGeometry args={[0.24, 0.035, 0.22]} />
          <meshPhysicalMaterial color="#e2c987" metalness={0.58} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0, 0.18]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 0.09, 24]} />
          <meshPhysicalMaterial color="#9ca5a7" metalness={0.82} roughness={0.22} clearcoat={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.24]} castShadow>
          <circleGeometry args={[0.26, 48]} />
          <meshPhysicalMaterial color="#d5d9d7" metalness={0.76} roughness={0.2} clearcoat={0.5} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0, 0.26]}>
          <ringGeometry args={[0.23, 0.25, 48]} />
          <meshPhysicalMaterial color="#f1eee5" metalness={0.78} roughness={0.19} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0, 0.28]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.023, 0.16, 8]} />
          <meshPhysicalMaterial color="#d2d3cd" metalness={0.72} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.1, 0.2]} rotation={[0.2, 0, 0.25]} castShadow>
          <cylinderGeometry args={[0.008, 0.008, 0.32, 8]} />
          <meshStandardMaterial color="#d0d0c9" metalness={0.72} roughness={0.32} />
        </mesh>
        {[-1, 1].map(side => (
          <group key={side} position={[side * 0.76, 0, -0.02]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.62, 0.42, 0.025]} />
              <meshPhysicalMaterial color="#214b70" metalness={0.25} roughness={0.32} clearcoat={0.36} clearcoatRoughness={0.24} emissive="#0b2440" emissiveIntensity={0.28} />
            </mesh>
            {Array.from({ length: 4 }, (_, column) => Array.from({ length: 2 }, (_, row) => (
              <mesh key={`${column}-${row}`} position={[(column - 1.5) * 0.14, (row - 0.5) * 0.17, 0.017]} castShadow>
                <boxGeometry args={[0.125, 0.15, 0.006]} />
                <meshPhysicalMaterial color={column % 2 ? '#2b6392' : '#1a416b'} metalness={0.22} roughness={0.26} clearcoat={0.32} emissive="#0b2240" emissiveIntensity={0.22} />
              </mesh>
            )))}
            {[-1, 1].map(edge => (
              <mesh key={edge} position={[0, edge * 0.2, 0.006]}>
                <boxGeometry args={[0.64, 0.018, 0.018]} />
                <meshPhysicalMaterial color="#c5c8c4" metalness={0.8} roughness={0.24} clearcoat={0.3} />
              </mesh>
            ))}
            {[-1, 1].map(edge => (
              <mesh key={`side-${edge}`} position={[edge * 0.31, 0, 0.006]}>
                <boxGeometry args={[0.016, 0.42, 0.018]} />
                <meshPhysicalMaterial color="#c5c8c4" metalness={0.8} roughness={0.24} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

function StartupAtmosphere({ radius }) {
  return (
    <mesh scale={radius * 1.045} raycast={() => null}>
      <sphereGeometry args={[1, 96, 64]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{ sunDirection: { value: new THREE.Vector3(0.421, 0.674, 0.59) } }}
        vertexShader={`varying vec3 vNormalWorld; varying vec3 vViewWorld; void main(){ vec4 worldPosition=modelMatrix*vec4(position,1.0); vNormalWorld=normalize(mat3(modelMatrix)*normal); vViewWorld=normalize(cameraPosition-worldPosition.xyz); gl_Position=projectionMatrix*viewMatrix*worldPosition; }`}
        fragmentShader={`uniform vec3 sunDirection; varying vec3 vNormalWorld; varying vec3 vViewWorld; void main(){ vec3 n=normalize(vNormalWorld); vec3 v=normalize(vViewWorld); float facing=max(dot(n,v),0.0); float sun=max(dot(n,normalize(sunDirection)),0.0); float rim=pow(1.0-facing,2.4); float sunlit=smoothstep(-0.1,0.72,dot(n,normalize(sunDirection))); float goldenRim=pow(sun,3.0); vec3 blue=vec3(0.08,0.31,0.82); vec3 gold=vec3(1.0,0.68,0.34); vec3 color=mix(blue,gold,goldenRim*0.84); float glow=(0.16+0.48*sunlit+0.58*goldenRim)*rim; gl_FragColor=vec4(color,glow*0.82); }`}
      />
    </mesh>
  );
}

function StartupScene() {
  const [earthTexture, earthNormal, earthClouds, moonTexture] = useLoader(THREE.TextureLoader, [
    `${import.meta.env.BASE_URL}textures/earth_day_4096.jpg`,
    `${import.meta.env.BASE_URL}textures/earth_normal_2048.jpg`,
    `${import.meta.env.BASE_URL}textures/earth_clouds_1024.png`,
    `${import.meta.env.BASE_URL}textures/moon_1024.jpg`
  ]);
  useMemo(() => {
    for (const texture of [earthTexture, earthNormal, earthClouds, moonTexture]) {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
    }
    earthTexture.colorSpace = THREE.SRGBColorSpace;
    moonTexture.colorSpace = THREE.SRGBColorSpace;
    earthNormal.colorSpace = THREE.NoColorSpace;
    earthClouds.colorSpace = THREE.NoColorSpace;
  }, [earthTexture, earthNormal, earthClouds, moonTexture]);
  return (
    <>
      <Stars radius={70} depth={45} count={2200} factor={3} saturation={0.18} fade speed={0.18} />
      <ambientLight intensity={0.14} />
      <directionalLight
        position={[5, 8, 7]}
        intensity={5}
        color="#fff3df"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.1}
        shadow-camera-far={24}
      />
      <Planet
        data={{ name: 'Earth', color: '#346ea3', accent: '#75a85a', radius: 1.58 }}
        position={[0.25, 0, 0]}
        cloudOpacity={0.28}
        surfaceTexture={earthTexture}
        normalTexture={earthNormal}
        cloudMapTexture={earthClouds}
        castShadow
        receiveShadow
        showAtmosphere={false}
      />
      <StartupAtmosphere radius={1.58} />
      <StartupMoon moonTexture={moonTexture} />
      <StartupSatellite />
    </>
  );
}

function Startup({ onStart }) {
  return (
    <main className="startup startup-command">
      <section className="startup-frame">
        <header className="startup-header">
          <button className="brand startup-brand" aria-label="ORBIT home"><span className="brand-mark"><Orbit size={20}/></span><span><b>ORBIT</b><small>SPACE EXPLORATION</small></span></button>
          <nav className="startup-nav" aria-label="Quick access">
            <button onClick={() => onStart('missions')}>MISSIONS</button>
            <button onClick={() => onStart('solar')}>STAR MAP</button>
            <button onClick={() => onStart('library')}>LIBRARY</button>
          </nav>
          <div className="startup-status"><span className="status-dot"/> SYSTEMS NOMINAL</div>
        </header>
        <section className="startup-content startup-stage">
          <div className="startup-copy">
            <small><span className="status-dot"/> ORBITAL NETWORK / ONLINE</small>
            <h1>CHART THE<br/><em>UNKNOWN.</em></h1>
            <p>Set a course across the Solar System. Explore distant worlds, follow real missions and find your next horizon.</p>
            <div className="startup-actions">
              <button className="start-button" onClick={() => onStart('solar')}>START EXPLORING <ChevronRight size={17}/></button>
              <button className="startup-secondary" onClick={() => onStart('solar')}><Orbit size={14}/> OPEN STAR MAP</button>
            </div>
          </div>
          <div className="startup-earth">
            <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 0, 6.1], fov: 39 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
              <Suspense fallback={null}><StartupScene /></Suspense>
            </Canvas>
            <div className="earth-label"><span/> SOL SYSTEM / 01<br/><b>EARTH · HOME WORLD</b></div>
            <div className="world-callout"><span className="callout-line"/><small>PLANETARY BODY</small><b>EARTH</b><span>THIRD ORBIT · HABITABLE ZONE</span></div>
          </div>
          <aside className="startup-rail" aria-label="Solar System facts">
            <div><Orbit size={14}/><b>08</b><small>PLANETS</small></div>
            <div><Moon size={14}/><b>01</b><small>EARTH MOON</small></div>
            <div><Activity size={14}/><b>8m 20s</b><small>SUNLIGHT TO EARTH</small></div>
          </aside>
        </section>
        <section className="startup-modules" aria-label="Explore ORBIT">
          <button className="startup-module" onClick={() => onStart('missions')}>
            <img className="module-image" src={`${import.meta.env.BASE_URL}images/voyager-instruments.jpg`} alt="" aria-hidden="true" loading="lazy"/>
            <span className="module-icon"><Rocket size={17}/></span><small>MISSION ARCHIVE</small><b>Voyager Program</b><span className="module-note">Interstellar spacecraft</span><ChevronRight size={14}/>
          </button>
          <button className="startup-module" onClick={() => onStart('missions')}>
            <img className="module-image" src={`${import.meta.env.BASE_URL}images/apollo-moon.jpg`} alt="" aria-hidden="true" loading="lazy"/>
            <span className="module-icon"><Moon size={17}/></span><small>LUNAR HISTORY</small><b>Apollo 11</b><span className="module-note">Sea of Tranquility</span><ChevronRight size={14}/>
          </button>
          <button className="startup-module" onClick={() => onStart('library')}>
            <img className="module-image" src={`${import.meta.env.BASE_URL}images/carina-nebula.jpg`} alt="" aria-hidden="true" loading="lazy"/>
            <span className="module-icon"><Telescope size={17}/></span><small>OBSERVATION LIBRARY</small><b>Deep space</b><span className="module-note">Stars, galaxies and nebulae</span><ChevronRight size={14}/>
          </button>
          <button className="startup-module" onClick={() => onStart('explore')}>
            <img className="module-image" src={`${import.meta.env.BASE_URL}images/iss-earth.jpg`} alt="" aria-hidden="true" loading="lazy"/>
            <span className="module-icon"><Globe2 size={17}/></span><small>EARTH FROM ORBIT</small><b>ISS Expedition 45</b><span className="module-note">Night-side observation</span><ChevronRight size={14}/>
          </button>
        </section>
        <footer className="startup-footer startup-dock">
          <span><i/> NASA / JPL-CALTECH / JSC / ESA / CSA / STScI</span>
        </footer>
      </section>
    </main>
  );
}

export default function App() {
  const [started, setStarted] = useStoredState('orbit-started', false);
  const [page, setPage] = useState('solar');
  const [arcadeGame, setArcadeGame] = useState('quiz');
  const [menuOpen, setMenuOpen] = useState(false);

  if (!started) return <Startup onStart={(destination = 'solar') => { setPage(destination); setStarted(true); }} />;

  const renderPage = () => {
    if (page === 'solar') return <SolarSystem />;
    if (page === 'library') return <Library />;
    if (page === 'arcade') return <Arcade selectedGame={arcadeGame} setSelectedGame={setArcadeGame}/>;
    if (['explore','history','missions','cosmos'].includes(page)) return <SimplePage page={page}/>;
    return <SolarSystem />;
  };

  return (
    <div className="app-shell">
      <Sidebar page={page} setPage={setPage} open={menuOpen} setOpen={setMenuOpen}/>
      <div className="main-shell">
        <TopBar page={page} onMenu={() => setMenuOpen(true)} onStartup={() => { setPage('solar'); setStarted(false); setMenuOpen(false); }}/>
        <main className="page-content">{renderPage()}</main>
      </div>
    </div>
  );
}
