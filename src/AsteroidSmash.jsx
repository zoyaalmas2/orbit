import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ChevronRight, Heart, Maximize2, Minimize2, Pause, Play,
  RotateCcw, Settings, Shield, Sparkles, Trophy, Volume2, VolumeX, X, Zap
} from 'lucide-react';
import {
  ASTEROID_SMASH_LEVELS,
  createAsteroidSmashRun,
  drawAsteroidSmash,
  resizeAsteroidSmashRun,
  updateAsteroidSmashRun
} from './asteroidSmashEngine';
import { resizeArcadePixelCanvas } from './arcadePixelCanvas';

const BEST_KEY = 'asteroid-smash-best-score';
const PROGRESS_KEY = 'asteroid-smash-progress';
const SETTINGS_KEY = 'asteroid-smash-settings';
const DEFAULT_SETTINGS = {
  soundEnabled: true,
  musicEnabled: false,
  soundVolume: 0.45,
  musicVolume: 0.3,
  reducedMotion: false
};

function readProgress() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) || '{}');
    const maxUnlocked = Math.min(ASTEROID_SMASH_LEVELS.length, Math.max(1, Number(saved.maxUnlocked) || 1));
    const completed = Array.isArray(saved.completed)
      ? saved.completed.filter(level => Number.isInteger(level) && level > 0 && level <= ASTEROID_SMASH_LEVELS.length)
      : [];
    return { maxUnlocked, completed: new Set(completed) };
  } catch (error) {
    console.warn('Could not read ASTEROID SMASH progress; starting at level 1.', error);
    return { maxUnlocked: 1, completed: new Set() };
  }
}

function readSettings() {
  try {
    const stored = window.localStorage.getItem(SETTINGS_KEY);
    return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS;
  } catch (error) {
    console.warn('Could not read ASTEROID SMASH settings; using defaults.', error);
    return DEFAULT_SETTINGS;
  }
}

function AsteroidSmash({ onBackToArcade }) {
  const canvasRef = useRef(null);
  const runRef = useRef(null);
  const screenRef = useRef('menu');
  const inputRef = useRef({ up: false, down: false, left: false, right: false, shoot: false, pointerActive: false, pointerX: 0, pointerY: 0 });
  const campaignRef = useRef({ score: 0, enemiesDestroyed: 0, asteroidsDestroyed: 0, starsCollected: 0, health: 3 });
  const settingsRef = useRef(DEFAULT_SETTINGS);
  const audioRef = useRef(null);
  const eventHandlerRef = useRef(() => {});
  const [screen, setScreen] = useState('menu');
  const [expanded, setExpanded] = useState(false);
  const [bestScore, setBestScore] = useState(() => Number(window.localStorage.getItem(BEST_KEY) || 0));
  const [progress, setProgress] = useState(readProgress);
  const [settings, setSettings] = useState(readSettings);
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [hud, setHud] = useState({ score: 0, enemies: 0, asteroids: 0, stars: 0, health: 3, power: null, bossHealth: null });
  if (!runRef.current) runRef.current = createAsteroidSmashRun(1, 900, 560);
  settingsRef.current = settings;

  const changeScreen = nextScreen => {
    screenRef.current = nextScreen;
    setScreen(nextScreen);
  };

  const syncAudio = audio => {
    if (!audio) return;
    const options = settingsRef.current;
    audio.sfx.gain.setTargetAtTime(options.soundEnabled ? options.soundVolume : 0, audio.context.currentTime, 0.04);
    audio.music.gain.setTargetAtTime(options.musicEnabled ? options.musicVolume * 0.075 : 0, audio.context.currentTime, 0.12);
  };

  const ensureAudio = () => {
    if (audioRef.current) return audioRef.current;
    const AudioContextType = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextType) return null;
    const context = new AudioContextType();
    const sfx = context.createGain();
    const music = context.createGain();
    sfx.connect(context.destination);
    music.connect(context.destination);

    const droneA = context.createOscillator();
    const droneB = context.createOscillator();
    const levelA = context.createGain();
    const levelB = context.createGain();
    droneA.type = 'sine';
    droneA.frequency.value = 49;
    droneB.type = 'sine';
    droneB.frequency.value = 73.4;
    levelA.gain.value = 0.55;
    levelB.gain.value = 0.24;
    droneA.connect(levelA);
    droneB.connect(levelB);
    levelA.connect(music);
    levelB.connect(music);
    droneA.start();
    droneB.start();
    audioRef.current = { context, sfx, music, droneA, droneB };
    syncAudio(audioRef.current);
    return audioRef.current;
  };

  const playSound = type => {
    if (!settingsRef.current.soundEnabled) return;
    const audio = ensureAudio();
    if (!audio) return;
    const sounds = {
      ui: [610, 0.06, 'sine'],
      laser: [820, 0.055, 'square'],
      star: [980, 0.18, 'triangle'],
      asteroid: [240, 0.14, 'triangle'],
      enemy: [410, 0.2, 'sawtooth'],
      damage: [120, 0.24, 'sawtooth'],
      powerup: [680, 0.25, 'triangle'],
      boss: [76, 0.42, 'sawtooth'],
      victory: [980, 0.48, 'triangle']
    };
    const sound = sounds[type];
    if (!sound) return;
    const [frequency, duration, waveform] = sound;
    const now = audio.context.currentTime;
    const oscillator = audio.context.createOscillator();
    const envelope = audio.context.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(45, frequency * 0.65), now + duration);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(type === 'laser' ? 0.11 : 0.23, now + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(envelope);
    envelope.connect(audio.sfx);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  };

  const saveProgress = (maxUnlocked, completed) => {
    const next = { maxUnlocked, completed: Array.from(completed).sort((a, b) => a - b) };
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
    setProgress({ maxUnlocked, completed: new Set(next.completed) });
  };

  const finishCampaign = score => {
    setBestScore(current => {
      const best = Math.max(current, score);
      window.localStorage.setItem(BEST_KEY, String(best));
      return best;
    });
  };

  const startLevel = (level, resetCampaign = true) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (resetCampaign) campaignRef.current = { score: 0, enemiesDestroyed: 0, asteroidsDestroyed: 0, starsCollected: 0, health: 3 };
    runRef.current = createAsteroidSmashRun(level, rect?.width || 900, rect?.height || 560, campaignRef.current);
    setCurrentLevel(level);
    setSelectedLevel(level);
    setHud({
      score: campaignRef.current.score,
      enemies: campaignRef.current.enemiesDestroyed,
      asteroids: campaignRef.current.asteroidsDestroyed,
      stars: campaignRef.current.starsCollected,
      health: campaignRef.current.health,
      power: null,
      bossHealth: null
    });
    inputRef.current = { up: false, down: false, left: false, right: false, shoot: false, pointerActive: false, pointerX: 0, pointerY: 0 };
    changeScreen('playing');
  };

  const setControl = (key, active) => {
    inputRef.current[key] = active;
  };

  const completeLevel = run => {
    campaignRef.current = {
      score: run.score,
      enemiesDestroyed: run.enemiesDestroyed,
      asteroidsDestroyed: run.asteroidsDestroyed,
      starsCollected: run.starsCollected,
      health: run.health
    };
    finishCampaign(Math.floor(run.score));
    const completed = new Set(progress.completed);
    completed.add(run.level);
    const nextUnlocked = Math.max(progress.maxUnlocked, Math.min(10, run.level + 1));
    saveProgress(nextUnlocked, completed);
    if (run.level === 10) {
      changeScreen('victory');
      playSound('victory');
    } else {
      setSelectedLevel(run.level + 1);
      changeScreen('levelcomplete');
    }
  };

  eventHandlerRef.current = (events, run) => {
    events.forEach(event => {
      if (event.type === 'level-complete' || event.type === 'victory') {
        completeLevel(run);
      } else if (event.type === 'boss-defeated') {
        playSound('victory');
      } else if (event.type === 'boss-enter') {
        playSound('boss');
      } else if (event.type === 'gameover') {
        campaignRef.current = {
          score: run.score,
          enemiesDestroyed: run.enemiesDestroyed,
          asteroidsDestroyed: run.asteroidsDestroyed,
          starsCollected: run.starsCollected,
          health: run.health
        };
        finishCampaign(Math.floor(run.score));
        changeScreen('gameover');
      } else if (event.type === 'asteroid-destroyed') {
        playSound('asteroid');
      } else if (event.type === 'enemy-destroyed') {
        playSound('enemy');
      } else if (event.type === 'player-hit' || event.type === 'shield-hit') {
        playSound('damage');
      } else if (event.type === 'powerup') {
        playSound('powerup');
      } else if (event.type === 'star-collected') {
        playSound('star');
      } else if (event.type === 'laser') {
        playSound('laser');
      }
    });
  };

  useEffect(() => {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    syncAudio(audioRef.current);
  }, [settings]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const context = canvas.getContext('2d');
    if (!context) return undefined;
    let width = 1;
    let height = 1;
    let frameId = 0;
    let lastTime = performance.now();
    let hudTimer = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      resizeArcadePixelCanvas(canvas, context, width, height);
      if (runRef.current) resizeAsteroidSmashRun(runRef.current, width, height);
    };

    const keyDown = event => {
      const key = event.key.toLowerCase();
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
      if (key === 'escape') {
        if (screenRef.current === 'playing') changeScreen('paused');
        else if (screenRef.current === 'paused') changeScreen('playing');
        else if (screenRef.current !== 'menu') changeScreen('menu');
        return;
      }
      if (screenRef.current === 'gameover' && key === 'r') {
        startLevel(currentLevel);
        return;
      }
      if (screenRef.current !== 'playing') return;
      if (key === 'w' || key === 'arrowup') inputRef.current.up = true;
      if (key === 's' || key === 'arrowdown') inputRef.current.down = true;
      if (key === 'a' || key === 'arrowleft') inputRef.current.left = true;
      if (key === 'd' || key === 'arrowright') inputRef.current.right = true;
      if (key === ' ') inputRef.current.shoot = true;
    };
    const keyUp = event => {
      const key = event.key.toLowerCase();
      if (key === 'w' || key === 'arrowup') inputRef.current.up = false;
      if (key === 's' || key === 'arrowdown') inputRef.current.down = false;
      if (key === 'a' || key === 'arrowleft') inputRef.current.left = false;
      if (key === 'd' || key === 'arrowright') inputRef.current.right = false;
      if (key === ' ') inputRef.current.shoot = false;
    };
    const release = () => {
      inputRef.current.up = false;
      inputRef.current.down = false;
      inputRef.current.left = false;
      inputRef.current.right = false;
      inputRef.current.shoot = false;
      inputRef.current.pointerActive = false;
    };

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    observer?.observe(canvas);
    window.addEventListener('resize', resize);
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', release);
    resize();

    const frame = time => {
      const delta = Math.min(0.04, (time - lastTime) / 1000);
      lastTime = time;
      const run = runRef.current;
      if (run && screenRef.current === 'playing') {
        const events = updateAsteroidSmashRun(run, delta, inputRef.current);
        if (events.length) eventHandlerRef.current(events, run);
        hudTimer += delta;
        if (hudTimer > 0.1) {
          hudTimer = 0;
          setHud({
            score: Math.floor(run.score),
            enemies: run.enemiesDestroyed,
            asteroids: run.asteroidsDestroyed,
            stars: run.starsCollected,
            health: run.health,
            power: run.power ? { ...run.power } : null,
            bossHealth: run.boss ? { health: run.boss.health, max: run.boss.maxHealth } : null
          });
        }
      }
      if (run) drawAsteroidSmash(context, run, width, height, time, settingsRef.current.reducedMotion);
      frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(frameId);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', release);
    };
  }, [currentLevel]);

  useEffect(() => () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.droneA.stop();
    audio.droneB.stop();
    audio.context.close();
  }, []);

  const updateSettings = nextSettings => setSettings(current => ({ ...current, ...nextSettings }));
  const setPointerTarget = event => {
    if (event.pointerType === 'touch') return;
    const rect = canvasRef.current.getBoundingClientRect();
    inputRef.current.pointerX = event.clientX - rect.left;
    inputRef.current.pointerY = event.clientY - rect.top;
    inputRef.current.pointerActive = screenRef.current === 'playing';
  };
  const goToNextLevel = () => startLevel(currentLevel + 1, false);
  const displayName = ASTEROID_SMASH_LEVELS[currentLevel - 1].name;
  const powerName = { shield: 'SHIELD', rapid: 'RAPID FIRE', triple: 'TRIPLE SHOT' };

  return (
    <div
      className={`arcade-pixel-game asteroid-smash asteroid-smash-${screen}${expanded ? ' asteroid-smash-expanded' : ''}`}
      onClickCapture={() => playSound('ui')}
    >
      <canvas
        ref={canvasRef}
        className="asteroid-smash-canvas"
        aria-label="ASTEROID SMASH space shooter"
        onPointerMove={setPointerTarget}
        onPointerLeave={() => { inputRef.current.pointerActive = false; }}
        onPointerDown={event => {
          if (event.pointerType === 'mouse' && screenRef.current === 'playing') inputRef.current.shoot = true;
        }}
        onPointerUp={() => { inputRef.current.shoot = false; }}
      />
      <button
        type="button"
        className="asteroid-smash-expand"
        aria-label={expanded ? 'Return ASTEROID SMASH to the page' : 'Expand ASTEROID SMASH to full screen'}
        aria-pressed={expanded}
        onClick={() => setExpanded(current => !current)}
      >
        {expanded ? <Minimize2 size={15}/> : <Maximize2 size={15}/>}
      </button>

      {screen === 'menu' && (
        <section className="asteroid-smash-menu">
          <div className="asteroid-smash-menu-copy">
            <small><Sparkles size={13}/> ORBITAL DEFENSE / THREAT LEVEL RISING</small>
            <h2>ASTEROID<br/><em>SMASH</em></h2>
            <p>Fight through ten hostile sectors, break the asteroid waves, and stop the Overlord before it reaches Earth.</p>
            <div className="asteroid-smash-actions">
              <button type="button" className="asteroid-smash-primary" onClick={() => startLevel(1)}><Play size={14} fill="currentColor"/> START CAMPAIGN</button>
              <button type="button" onClick={() => { setSelectedLevel(Math.min(progress.maxUnlocked, 10)); changeScreen('levels'); }}>LEVEL SELECT <ChevronRight size={14}/></button>
              <button type="button" onClick={() => changeScreen('howto')}>HOW TO PLAY</button>
              <button type="button" onClick={() => changeScreen('settings')}><Settings size={14}/> SETTINGS</button>
              <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
            </div>
            <div className="asteroid-smash-record"><Trophy size={14}/><span>BEST SCORE</span><b>{bestScore.toLocaleString()}</b><i>SECTOR {String(progress.maxUnlocked).padStart(2, '0')} / 10</i></div>
          </div>
          <div className="asteroid-smash-menu-emblem" aria-hidden="true"><span/><i/></div>
        </section>
      )}

      {screen === 'levels' && (
        <div className="asteroid-smash-level-screen">
          <header><div><small>CAMPAIGN ROUTE</small><h2>Select a sector</h2></div><button type="button" className="asteroid-smash-close" aria-label="Back to main menu" onClick={() => changeScreen('menu')}><X size={15}/></button></header>
          <div className="asteroid-smash-level-grid">
            {ASTEROID_SMASH_LEVELS.map((level, index) => {
              const levelNumber = index + 1;
              const locked = levelNumber > progress.maxUnlocked;
              const complete = progress.completed.has(levelNumber);
              return (
                <button
                  type="button"
                  key={level.name}
                  className={`${selectedLevel === levelNumber ? 'selected' : ''}${complete ? ' complete' : ''}`}
                  disabled={locked}
                  onClick={() => setSelectedLevel(levelNumber)}
                  aria-label={`Level ${levelNumber}: ${level.name}${locked ? ', locked' : complete ? ', completed' : ''}`}
                >
                  <small>LEVEL {String(levelNumber).padStart(2, '0')}</small>
                  <b>{level.name}</b>
                  <span>{locked ? 'LOCKED' : complete ? 'CLEARED' : levelNumber === 10 ? 'BOSS BATTLE' : 'READY'}</span>
                </button>
              );
            })}
          </div>
          <footer>
            <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
            <button type="button" className="asteroid-smash-primary" onClick={() => startLevel(selectedLevel)}><Play size={14} fill="currentColor"/> LAUNCH LEVEL {String(selectedLevel).padStart(2, '0')}</button>
          </footer>
        </div>
      )}

      {screen === 'playing' && (
        <>
          <header className="arcade-pixel-hud asteroid-smash-hud">
            <div className="pixel-hud-group pixel-hud-left">
              <div className="pixel-hud-stat"><small>SCORE</small><b>{hud.score.toLocaleString()}</b></div>
              <div className="pixel-hud-stat asteroid-smash-lives"><small>LIVES</small><b>{Array.from({ length: 3 }, (_, index) => <Heart key={index} size={13} fill={index < hud.health ? 'currentColor' : 'transparent'} className={index < hud.health ? 'alive' : ''}/>)}</b></div>
              <div className="pixel-hud-stat pixel-hud-secondary"><small>ALIENS / ROCKS / STARS</small><b>{hud.enemies} / {hud.asteroids} / {hud.stars}</b></div>
            </div>
            <h2 className="arcade-pixel-title">ASTEROID SMASH</h2>
            <div className="pixel-hud-group pixel-hud-right">
              <div className="pixel-hud-stat"><small>LEVEL</small><b>{String(currentLevel).padStart(2, '0')}</b></div>
              <div className="pixel-hud-stat"><small>HI-SCORE</small><b>{bestScore.toLocaleString()}</b></div>
            </div>
            {hud.power && <div className={`asteroid-smash-power power-${hud.power.type}`}><Zap size={13}/><span>{powerName[hud.power.type] || 'POWER'}</span><b>{Math.ceil(hud.power.remaining)}s</b></div>}
            <button type="button" className="asteroid-smash-pause" aria-label="Pause game" onClick={() => changeScreen('paused')}><Pause size={15}/></button>
          </header>
          {hud.bossHealth && (
            <div className="asteroid-smash-boss-health">
              <div><span>THE ALIEN OVERLORD</span><b>{Math.max(0, Math.ceil(hud.bossHealth.health))} / {hud.bossHealth.max}</b></div>
              <i><span style={{ width: `${Math.max(0, hud.bossHealth.health / hud.bossHealth.max * 100)}%` }}/></i>
            </div>
          )}
          <div className="asteroid-smash-touch" aria-label="Touch controls">
            <div className="asteroid-smash-dpad">
              <button type="button" aria-label="Move up" onPointerDown={event => { event.preventDefault(); setControl('up', true); }} onPointerUp={() => setControl('up', false)} onPointerLeave={() => setControl('up', false)} onPointerCancel={() => setControl('up', false)}>↑</button>
              <button type="button" aria-label="Move down" onPointerDown={event => { event.preventDefault(); setControl('down', true); }} onPointerUp={() => setControl('down', false)} onPointerLeave={() => setControl('down', false)} onPointerCancel={() => setControl('down', false)}>↓</button>
              <button type="button" aria-label="Move left" onPointerDown={event => { event.preventDefault(); setControl('left', true); }} onPointerUp={() => setControl('left', false)} onPointerLeave={() => setControl('left', false)} onPointerCancel={() => setControl('left', false)}>←</button>
              <button type="button" aria-label="Move right" onPointerDown={event => { event.preventDefault(); setControl('right', true); }} onPointerUp={() => setControl('right', false)} onPointerLeave={() => setControl('right', false)} onPointerCancel={() => setControl('right', false)}>→</button>
            </div>
            <button type="button" className="asteroid-smash-fire" aria-label="Fire lasers" onPointerDown={event => { event.preventDefault(); setControl('shoot', true); }} onPointerUp={() => setControl('shoot', false)} onPointerLeave={() => setControl('shoot', false)} onPointerCancel={() => setControl('shoot', false)}>FIRE</button>
          </div>
        </>
      )}

      {screen === 'paused' && (
        <div className="asteroid-smash-overlay">
          <section className="asteroid-smash-dialog">
            <button type="button" className="asteroid-smash-close" aria-label="Resume game" onClick={() => changeScreen('playing')}><X size={15}/></button>
            <small>SECTOR {String(currentLevel).padStart(2, '0')} / PAUSED</small><h2>Hold position.</h2><p>{displayName}</p>
            <button type="button" className="asteroid-smash-primary" onClick={() => changeScreen('playing')}><Play size={14} fill="currentColor"/> RESUME</button>
            <button type="button" onClick={() => startLevel(currentLevel)}><RotateCcw size={14}/> RESTART LEVEL</button>
            <button type="button" onClick={() => changeScreen('menu')}><ArrowLeft size={14}/> MAIN MENU</button>
            <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
          </section>
        </div>
      )}

      {screen === 'levelcomplete' && (
        <div className="asteroid-smash-overlay">
          <section className="asteroid-smash-dialog">
            <small>SECTOR {String(currentLevel).padStart(2, '0')} CLEAR</small><h2>Threat neutralized.</h2>
            <p>{displayName} is secure. Your next sector is now unlocked.</p>
            <div className="asteroid-smash-result"><span>CAMPAIGN SCORE</span><b>{campaignRef.current.score.toLocaleString()}</b></div>
            <button type="button" className="asteroid-smash-primary" onClick={goToNextLevel}><Play size={14} fill="currentColor"/> NEXT LEVEL {String(currentLevel + 1).padStart(2, '0')}</button>
            <button type="button" onClick={() => changeScreen('levels')}>LEVEL SELECT</button>
            <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
          </section>
        </div>
      )}

      {screen === 'gameover' && (
        <div className="asteroid-smash-overlay">
          <section className="asteroid-smash-dialog">
            <small>SHIP DESTROYED · SECTOR {String(currentLevel).padStart(2, '0')}</small><h2>Mission interrupted.</h2>
            <div className="asteroid-smash-summary">
              <div><small>FINAL SCORE</small><b>{Math.floor(campaignRef.current.score).toLocaleString()}</b></div>
              <div><small>BEST SCORE</small><b>{bestScore.toLocaleString()}</b></div>
              <div><small>ALIENS DESTROYED</small><b>{campaignRef.current.enemiesDestroyed}</b></div>
              <div><small>ASTEROIDS DESTROYED</small><b>{campaignRef.current.asteroidsDestroyed}</b></div>
            </div>
            <button type="button" className="asteroid-smash-primary" onClick={() => startLevel(currentLevel)}><RotateCcw size={14}/> RETRY LEVEL</button>
            <button type="button" onClick={() => changeScreen('levels')}>LEVEL SELECT</button>
            <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
          </section>
        </div>
      )}

      {screen === 'victory' && (
        <div className="asteroid-smash-overlay asteroid-smash-victory">
          <section className="asteroid-smash-dialog">
            <Trophy size={29}/>
            <small>ALL 10 LEVELS COMPLETE</small><h2>The galaxy is yours.</h2>
            <p>The Alien Overlord has been defeated. You defended every sector.</p>
            <div className="asteroid-smash-result"><span>FINAL CAMPAIGN SCORE</span><b>{campaignRef.current.score.toLocaleString()}</b></div>
            <button type="button" className="asteroid-smash-primary" onClick={() => startLevel(1)}><RotateCcw size={14}/> PLAY AGAIN</button>
            <button type="button" onClick={() => changeScreen('menu')}><ArrowLeft size={14}/> MAIN MENU</button>
            <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
          </section>
        </div>
      )}

      {screen === 'howto' && (
        <div className="asteroid-smash-overlay">
          <section className="asteroid-smash-dialog asteroid-smash-help">
            <button type="button" className="asteroid-smash-close" aria-label="Close instructions" onClick={() => changeScreen('menu')}><X size={15}/></button>
            <small>FLIGHT MANUAL</small><h2>Defend the sector.</h2>
            <p>Move through incoming rocks and alien fire. Hold your fire to clear the route, then survive each wave to unlock the next sector.</p>
            <div className="asteroid-smash-instructions">
              <div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>Move your ship</span></div>
              <div><kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd><span>Arrow key movement</span></div>
              <div><kbd>SPACE</kbd><span>Hold to fire lasers</span></div>
              <div><kbd>ESC</kbd><span>Pause or resume</span></div>
              <div><Shield size={14}/><span>Collect power-ups; destroy large asteroids to split them.</span></div>
            </div>
            <button type="button" className="asteroid-smash-primary" onClick={() => changeScreen('menu')}>UNDERSTOOD <ChevronRight size={14}/></button>
          </section>
        </div>
      )}

      {screen === 'settings' && (
        <div className="asteroid-smash-overlay">
          <section className="asteroid-smash-dialog asteroid-smash-settings">
            <button type="button" className="asteroid-smash-close" aria-label="Close settings" onClick={() => changeScreen('menu')}><X size={15}/></button>
            <small>FLIGHT SYSTEMS</small><h2>Settings</h2>
            <label><input type="checkbox" checked={settings.soundEnabled} onChange={event => { if (event.target.checked) ensureAudio(); updateSettings({ soundEnabled: event.target.checked }); }}/>{settings.soundEnabled ? <Volume2 size={15}/> : <VolumeX size={15}/>} Sound effects</label>
            <label className="asteroid-smash-slider"><span>SOUND VOLUME <b>{Math.round(settings.soundVolume * 100)}%</b></span><input type="range" min="0" max="1" step="0.05" value={settings.soundVolume} onChange={event => updateSettings({ soundVolume: Number(event.target.value) })}/></label>
            <label><input type="checkbox" checked={settings.musicEnabled} onChange={event => { if (event.target.checked) ensureAudio(); updateSettings({ musicEnabled: event.target.checked }); }}/><Sparkles size={15}/> Ambient music</label>
            <label className="asteroid-smash-slider"><span>MUSIC VOLUME <b>{Math.round(settings.musicVolume * 100)}%</b></span><input type="range" min="0" max="1" step="0.05" value={settings.musicVolume} onChange={event => updateSettings({ musicVolume: Number(event.target.value) })}/></label>
            <label><input type="checkbox" checked={settings.reducedMotion} onChange={event => updateSettings({ reducedMotion: event.target.checked })}/> Reduce background motion</label>
            <button type="button" className="asteroid-smash-primary" onClick={() => changeScreen('menu')}>DONE <ChevronRight size={14}/></button>
          </section>
        </div>
      )}
    </div>
  );
}

export default AsteroidSmash;
