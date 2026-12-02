import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ChevronRight, Gem, Maximize2, Minimize2, Pause, Play,
  RotateCcw, Settings, Sparkles, Trophy, Volume2, VolumeX, X
} from 'lucide-react';
import {
  createCosmicSnakeRun,
  drawCosmicSnake,
  queueCosmicSnakeDirection,
  updateCosmicSnakeRun
} from './cosmicSnakeEngine';
import { resizeArcadePixelCanvas } from './arcadePixelCanvas';

const BEST_KEY = 'cosmic-snake-best-score';
const SETTINGS_KEY = 'cosmic-snake-settings';
const DEFAULT_SETTINGS = {
  soundEnabled: true,
  musicEnabled: false,
  speed: 'normal',
  darkTheme: true
};
const DIRECTIONS = {
  arrowup: 'up', w: 'up',
  arrowdown: 'down', s: 'down',
  arrowleft: 'left', a: 'left',
  arrowright: 'right', d: 'right'
};

function readSettings() {
  try {
    const saved = window.localStorage.getItem(SETTINGS_KEY);
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  } catch (error) {
    console.warn('Could not read COSMIC SNAKE settings; using defaults.', error);
    return DEFAULT_SETTINGS;
  }
}

function readBestScore() {
  try {
    return Math.max(0, Number(window.localStorage.getItem(BEST_KEY)) || 0);
  } catch (error) {
    console.warn('Could not read COSMIC SNAKE best score.', error);
    return 0;
  }
}

function CosmicSnake({ onBackToArcade }) {
  const canvasRef = useRef(null);
  const runRef = useRef(null);
  const screenRef = useRef('menu');
  const settingsRef = useRef(DEFAULT_SETTINGS);
  const audioRef = useRef(null);
  const eventHandlerRef = useRef(() => {});
  const [screen, setScreen] = useState('menu');
  const [expanded, setExpanded] = useState(false);
  const [settings, setSettings] = useState(readSettings);
  const [bestScore, setBestScore] = useState(readBestScore);
  const [hud, setHud] = useState({ score: 0, eaten: 0, level: 1 });
  if (!runRef.current) runRef.current = createCosmicSnakeRun(800, 560);
  settingsRef.current = settings;

  const changeScreen = nextScreen => {
    screenRef.current = nextScreen;
    setScreen(nextScreen);
  };

  const syncAudio = audio => {
    if (!audio) return;
    const current = settingsRef.current;
    const now = audio.context.currentTime;
    audio.sfx.gain.setTargetAtTime(current.soundEnabled ? 0.35 : 0, now, 0.04);
    audio.music.gain.setTargetAtTime(current.musicEnabled ? 0.035 : 0, now, 0.12);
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
    const drone = context.createOscillator();
    const overtone = context.createOscillator();
    const droneLevel = context.createGain();
    const overtoneLevel = context.createGain();
    drone.type = 'sine';
    drone.frequency.value = 55;
    overtone.type = 'sine';
    overtone.frequency.value = 82.4;
    droneLevel.gain.value = 0.55;
    overtoneLevel.gain.value = 0.18;
    drone.connect(droneLevel);
    overtone.connect(overtoneLevel);
    droneLevel.connect(music);
    overtoneLevel.connect(music);
    drone.start();
    overtone.start();
    audioRef.current = { context, sfx, music, drone, overtone };
    syncAudio(audioRef.current);
    return audioRef.current;
  };

  const playSound = type => {
    if (!settingsRef.current.soundEnabled) return;
    const audio = ensureAudio();
    if (!audio) return;
    const sounds = {
      click: [520, 0.06, 'sine'],
      eat: [880, 0.2, 'triangle'],
      rare: [1240, 0.32, 'sine'],
      end: [110, 0.42, 'sawtooth']
    };
    const sound = sounds[type];
    if (!sound) return;
    const [frequency, duration, waveform] = sound;
    const now = audio.context.currentTime;
    const oscillator = audio.context.createOscillator();
    const envelope = audio.context.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(50, frequency * 0.66), now + duration);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(type === 'click' ? 0.08 : 0.2, now + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(envelope);
    envelope.connect(audio.sfx);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  };

  const startRun = () => {
    const rect = canvasRef.current?.getBoundingClientRect();
    runRef.current = createCosmicSnakeRun(rect?.width || 800, rect?.height || 560);
    setHud({ score: 0, eaten: 0, level: 1 });
    changeScreen('playing');
    playSound('click');
  };

  const saveBestScore = score => {
    if (score <= bestScore) return;
    setBestScore(score);
    try {
      window.localStorage.setItem(BEST_KEY, String(score));
    } catch (error) {
      console.warn('Could not save COSMIC SNAKE best score.', error);
    }
  };

  const queueDirection = name => {
    if (screenRef.current === 'playing' && runRef.current) {
      queueCosmicSnakeDirection(runRef.current, name);
    }
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.warn('Could not save COSMIC SNAKE settings.', error);
    }
    syncAudio(audioRef.current);
  }, [settings]);

  useEffect(() => {
    const keyDown = event => {
      const key = event.key.toLowerCase();
      if (DIRECTIONS[key] && screenRef.current === 'playing') {
        event.preventDefault();
        queueDirection(DIRECTIONS[key]);
        return;
      }
      if (key === ' ' && ['playing', 'paused'].includes(screenRef.current)) {
        event.preventDefault();
        if (event.repeat) return;
        changeScreen(screenRef.current === 'playing' ? 'paused' : 'playing');
        return;
      }
      if (key === 'escape' && ['playing', 'paused'].includes(screenRef.current)) {
        changeScreen(screenRef.current === 'playing' ? 'paused' : 'playing');
        return;
      }
      if (key === 'enter' && ['gameover', 'victory'].includes(screenRef.current)) startRun();
    };
    window.addEventListener('keydown', keyDown);
    return () => {
      window.removeEventListener('keydown', keyDown);
    };
  }, [screen, bestScore, settings]);

  eventHandlerRef.current = (events, run) => {
    events.forEach(event => {
      if (event.type === 'planet') {
        setHud({ score: run.score, eaten: run.eaten, level: Math.floor(run.eaten / 5) + 1 });
        saveBestScore(run.score);
        playSound(event.rare ? 'rare' : 'eat');
      } else if (event.type === 'gameover') {
        setHud({ score: run.score, eaten: run.eaten, level: Math.floor(run.eaten / 5) + 1 });
        changeScreen('gameover');
        playSound('end');
      } else if (event.type === 'victory') {
        changeScreen('victory');
      }
    });
  };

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
    };

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    observer?.observe(canvas);
    window.addEventListener('resize', resize);
    resize();

    const frame = time => {
      const delta = Math.min(0.05, (time - lastTime) / 1000);
      lastTime = time;
      const run = runRef.current;
      if (run && screenRef.current === 'playing') {
        const events = updateCosmicSnakeRun(run, delta, settingsRef.current.speed);
        if (events.length) eventHandlerRef.current(events, run);
        hudTimer += delta;
        if (hudTimer >= 0.12) {
          hudTimer = 0;
          setHud({ score: run.score, eaten: run.eaten, level: Math.floor(run.eaten / 5) + 1 });
        }
      }
      if (run) {
        const showBoard = ['playing', 'paused', 'gameover', 'victory'].includes(screenRef.current);
        drawCosmicSnake(context, run, width, height, time, settingsRef.current.darkTheme, showBoard);
      }
      frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(frameId);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  useEffect(() => () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.drone.stop();
    audio.overtone.stop();
    audio.context.close();
  }, []);

  const updateSettings = next => setSettings(current => ({ ...current, ...next }));

  return (
    <div className={`arcade-pixel-game cosmic-snake cosmic-snake-${screen}${settings.darkTheme ? '' : ' cosmic-snake-light'}${expanded ? ' cosmic-snake-expanded' : ''}`}>
      <canvas ref={canvasRef} className="cosmic-snake-canvas" aria-label="COSMIC SNAKE game board"/>
      <button
        type="button"
        className="cosmic-snake-expand"
        aria-label={expanded ? 'Return COSMIC SNAKE to the page' : 'Expand COSMIC SNAKE to full screen'}
        aria-pressed={expanded}
        onClick={() => setExpanded(current => !current)}
      >
        {expanded ? <Minimize2 size={15}/> : <Maximize2 size={15}/>}
      </button>

      {screen === 'menu' && (
        <section className="cosmic-snake-menu">
          <div className="cosmic-snake-menu-copy">
            <small><Sparkles size={13}/> PIXEL PLANET ARCADE</small>
            <h2>COSMIC<br/><em>SNAKE</em></h2>
            <p>Guide a neon snake through a pixel-art galaxy. Collect planets, grow longer, and see how far your orbit can take you.</p>
            <div className="cosmic-snake-actions">
              <button type="button" className="cosmic-snake-primary" onClick={startRun}><Play size={14} fill="currentColor"/> PLAY</button>
              <button type="button" onClick={() => changeScreen('howto')}>HOW TO PLAY</button>
              <button type="button" onClick={() => changeScreen('settings')}><Settings size={14}/> SETTINGS</button>
              <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
            </div>
            <div className="cosmic-snake-record"><Trophy size={14}/><span>BEST SCORE</span><b>{bestScore.toLocaleString()}</b></div>
          </div>
          <div className="cosmic-snake-planets" aria-hidden="true"><i/><i/><i/><i/><i/></div>
        </section>
      )}

      {screen === 'playing' && (
        <>
          <header className="arcade-pixel-hud cosmic-snake-hud">
            <div className="pixel-hud-group pixel-hud-left">
              <div className="pixel-hud-stat"><small>SCORE</small><b>{hud.score.toLocaleString()}</b></div>
              <div className="pixel-hud-stat"><small>BEST</small><b>{bestScore.toLocaleString()}</b></div>
            </div>
            <h2 className="arcade-pixel-title">COSMIC SNAKE</h2>
            <div className="pixel-hud-group pixel-hud-right">
              <div className="pixel-hud-stat"><small>LEVEL</small><b>{String(hud.level).padStart(2, '0')}</b></div>
              <div className="pixel-hud-stat"><small>PLANETS / SPEED</small><b><Gem size={12}/>{hud.eaten} · {String(hud.level).padStart(2, '0')}</b></div>
            </div>
            <button type="button" aria-label="Pause game" onClick={() => changeScreen('paused')}><Pause size={15}/></button>
          </header>
          <div className="cosmic-snake-touch" aria-label="Touch controls">
            <button type="button" aria-label="Move up" onPointerDown={event => { event.preventDefault(); queueDirection('up'); }}>↑</button>
            <button type="button" aria-label="Move left" onPointerDown={event => { event.preventDefault(); queueDirection('left'); }}>←</button>
            <button type="button" aria-label="Move down" onPointerDown={event => { event.preventDefault(); queueDirection('down'); }}>↓</button>
            <button type="button" aria-label="Move right" onPointerDown={event => { event.preventDefault(); queueDirection('right'); }}>→</button>
          </div>
        </>
      )}

      {screen === 'paused' && (
        <div className="cosmic-snake-overlay">
          <section className="cosmic-snake-dialog">
            <button type="button" className="cosmic-snake-close" aria-label="Resume game" onClick={() => changeScreen('playing')}><X size={15}/></button>
            <small>ORBIT HOLD</small><h2>Pause the drift.</h2>
            <p>Score {hud.score.toLocaleString()} · {hud.eaten} planets collected</p>
            <button type="button" className="cosmic-snake-primary" onClick={() => changeScreen('playing')}><Play size={14} fill="currentColor"/> RESUME</button>
            <button type="button" onClick={startRun}><RotateCcw size={14}/> RESTART</button>
            <button type="button" onClick={() => changeScreen('menu')}><ArrowLeft size={14}/> MAIN MENU</button>
            <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
          </section>
        </div>
      )}

      {(screen === 'gameover' || screen === 'victory') && (
        <div className="cosmic-snake-overlay">
          <section className="cosmic-snake-dialog">
            <Trophy size={26} className="cosmic-snake-trophy"/>
            <small>{screen === 'victory' ? 'GALAXY CONQUERED' : 'SHIP LOG · RUN COMPLETE'}</small>
            <h2>{screen === 'victory' ? 'Perfect orbit!' : 'Game over.'}</h2>
            <div className="cosmic-snake-summary">
              <div><small>FINAL SCORE</small><b>{hud.score.toLocaleString()}</b></div>
              <div><small>BEST SCORE</small><b>{bestScore.toLocaleString()}</b></div>
              <div><small>PLANETS EATEN</small><b>{hud.eaten}</b></div>
            </div>
            <button type="button" className="cosmic-snake-primary" onClick={startRun}><RotateCcw size={14}/> PLAY AGAIN</button>
            <button type="button" onClick={() => changeScreen('menu')}><ArrowLeft size={14}/> MAIN MENU</button>
            <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
          </section>
        </div>
      )}

      {screen === 'howto' && (
        <div className="cosmic-snake-overlay">
          <section className="cosmic-snake-dialog cosmic-snake-help">
            <button type="button" className="cosmic-snake-close" aria-label="Close instructions" onClick={() => changeScreen('menu')}><X size={15}/></button>
            <small>FLIGHT MANUAL</small><h2>Eat. Grow. Repeat.</h2>
            <p>Steer the snake around the grid to collect planets. Each one makes you longer; avoid the edges and your own tail.</p>
            <div className="cosmic-snake-instructions">
              <div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>Move your snake</span></div>
              <div><kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd><span>Arrow key movement</span></div>
              <div><kbd>SPACE</kbd><span>Pause or resume</span></div>
              <div><kbd>ENTER</kbd><span>Restart after game over</span></div>
              <div><Gem size={14}/><span>Golden planets are rare and worth 50 points.</span></div>
            </div>
            <button type="button" className="cosmic-snake-primary" onClick={() => changeScreen('menu')}>GOT IT <ChevronRight size={14}/></button>
          </section>
        </div>
      )}

      {screen === 'settings' && (
        <div className="cosmic-snake-overlay">
          <section className="cosmic-snake-dialog cosmic-snake-settings">
            <button type="button" className="cosmic-snake-close" aria-label="Close settings" onClick={() => changeScreen('menu')}><X size={15}/></button>
            <small>GAME SYSTEMS</small><h2>Settings</h2>
            <label><input type="checkbox" checked={settings.soundEnabled} onChange={event => { if (event.target.checked) ensureAudio(); updateSettings({ soundEnabled: event.target.checked }); }}/>{settings.soundEnabled ? <Volume2 size={15}/> : <VolumeX size={15}/>} Sound effects</label>
            <label><input type="checkbox" checked={settings.musicEnabled} onChange={event => { if (event.target.checked) ensureAudio(); updateSettings({ musicEnabled: event.target.checked }); }}/><Sparkles size={15}/> Ambient music</label>
            <label className="cosmic-snake-select"><span>GAME SPEED</span><select value={settings.speed} onChange={event => updateSettings({ speed: event.target.value })}><option value="easy">Easy</option><option value="normal">Normal</option><option value="fast">Fast</option></select></label>
            <label><input type="checkbox" checked={settings.darkTheme} onChange={event => updateSettings({ darkTheme: event.target.checked })}/> Dark space theme</label>
            <button type="button" className="cosmic-snake-primary" onClick={() => changeScreen('menu')}>DONE <ChevronRight size={14}/></button>
          </section>
        </div>
      )}
    </div>
  );
}

export default CosmicSnake;
