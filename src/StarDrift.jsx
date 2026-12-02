import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ChevronRight, Gem, Maximize2, Minimize2, Pause, Play,
  RotateCcw, Settings, Shield, Sparkles, Trophy, Volume2, VolumeX, X, Zap
} from 'lucide-react';
import {
  createStarDriftRun,
  drawStarDrift,
  resizeStarDriftRun,
  updateStarDriftRun
} from './starDriftEngine';
import { resizeArcadePixelCanvas } from './arcadePixelCanvas';

const BEST_SCORE_KEY = 'stardrift-best-score';
const SETTINGS_KEY = 'stardrift-settings';
const DEFAULT_SETTINGS = {
  soundEnabled: true,
  musicEnabled: false,
  soundVolume: 0.45,
  musicVolume: 0.35,
  reducedMotion: false
};

function readSettings() {
  try {
    const stored = window.localStorage.getItem(SETTINGS_KEY);
    return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS;
  } catch (error) {
    console.warn('Could not read STARDRIFT settings; using defaults.', error);
    return DEFAULT_SETTINGS;
  }
}

function formatTime(seconds) {
  const wholeSeconds = Math.floor(seconds);
  return `${String(Math.floor(wholeSeconds / 60)).padStart(2, '0')}:${String(wholeSeconds % 60).padStart(2, '0')}`;
}

function StarDrift({ onBackToArcade }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const runRef = useRef(null);
  const screenRef = useRef('menu');
  const inputRef = useRef({
    up: false, down: false, left: false, right: false,
    pointerActive: false, pointerX: 0, pointerY: 0
  });
  const settingsRef = useRef(DEFAULT_SETTINGS);
  const audioRef = useRef(null);
  const [screen, setScreen] = useState('menu');
  const [expanded, setExpanded] = useState(false);
  const [bestScore, setBestScore] = useState(() => Number(window.localStorage.getItem(BEST_SCORE_KEY) || 0));
  const [settings, setSettings] = useState(readSettings);
  const [hud, setHud] = useState({ score: 0, stars: 0, gems: 0, time: 0, power: null });

  settingsRef.current = settings;

  const changeScreen = nextScreen => {
    screenRef.current = nextScreen;
    setScreen(nextScreen);
  };

  const syncAudio = audio => {
    if (!audio) return;
    const current = settingsRef.current;
    audio.sfx.gain.setTargetAtTime(current.soundEnabled ? current.soundVolume : 0, audio.context.currentTime, 0.04);
    audio.music.gain.setTargetAtTime(current.musicEnabled ? current.musicVolume * 0.08 : 0, audio.context.currentTime, 0.12);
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

    const lowDrone = context.createOscillator();
    const highDrone = context.createOscillator();
    const lowLevel = context.createGain();
    const highLevel = context.createGain();
    lowDrone.type = 'sine';
    lowDrone.frequency.value = 55;
    highDrone.type = 'sine';
    highDrone.frequency.value = 82.4;
    lowLevel.gain.value = 0.55;
    highLevel.gain.value = 0.2;
    lowDrone.connect(lowLevel);
    highDrone.connect(highLevel);
    lowLevel.connect(music);
    highLevel.connect(music);
    lowDrone.start();
    highDrone.start();

    audioRef.current = { context, sfx, music, lowDrone, highDrone };
    syncAudio(audioRef.current);
    return audioRef.current;
  };

  const playSound = type => {
    if (!settingsRef.current.soundEnabled) return;
    const audio = ensureAudio();
    if (!audio) return;
    const sound = {
      click: [620, 0.055, 'sine'],
      star: [920, 0.16, 'sine'],
      gem: [1120, 0.24, 'triangle'],
      powerup: [520, 0.3, 'triangle'],
      shield: [340, 0.24, 'sawtooth'],
      collision: [95, 0.38, 'sawtooth']
    }[type];
    if (!sound) return;
    const [frequency, duration, waveform] = sound;
    const now = audio.context.currentTime;
    const oscillator = audio.context.createOscillator();
    const envelope = audio.context.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(45, frequency * 0.66), now + duration);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(0.24, now + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(envelope);
    envelope.connect(audio.sfx);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  };

  const startRun = () => {
    const rect = canvasRef.current?.getBoundingClientRect();
    runRef.current = createStarDriftRun(rect?.width || 900, rect?.height || 560);
    inputRef.current = {
      up: false, down: false, left: false, right: false,
      pointerActive: false, pointerX: 0, pointerY: 0
    };
    setHud({ score: 0, stars: 0, gems: 0, time: 0, power: null });
    changeScreen('playing');
  };

  const changeControl = (key, active) => {
    inputRef.current[key] = active;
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
      const nextWidth = Math.max(1, rect.width);
      const nextHeight = Math.max(1, rect.height);
      resizeArcadePixelCanvas(canvas, context, nextWidth, nextHeight);
      if (runRef.current) resizeStarDriftRun(runRef.current, nextWidth, nextHeight);
      width = nextWidth;
      height = nextHeight;
    };

    const onKeyDown = event => {
      const key = event.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
      if (key === 'escape') {
        if (screenRef.current === 'playing') changeScreen('paused');
        else if (screenRef.current === 'paused') changeScreen('playing');
        return;
      }
      if (screenRef.current === 'gameover' && key === 'r') {
        startRun();
        return;
      }
      if (screenRef.current !== 'playing') return;
      if (key === 'w' || key === 'arrowup') inputRef.current.up = true;
      if (key === 's' || key === 'arrowdown') inputRef.current.down = true;
      if (key === 'a' || key === 'arrowleft') inputRef.current.left = true;
      if (key === 'd' || key === 'arrowright') inputRef.current.right = true;
    };
    const onKeyUp = event => {
      const key = event.key.toLowerCase();
      if (key === 'w' || key === 'arrowup') inputRef.current.up = false;
      if (key === 's' || key === 'arrowdown') inputRef.current.down = false;
      if (key === 'a' || key === 'arrowleft') inputRef.current.left = false;
      if (key === 'd' || key === 'arrowright') inputRef.current.right = false;
    };
    const releaseControls = () => {
      inputRef.current.up = false;
      inputRef.current.down = false;
      inputRef.current.left = false;
      inputRef.current.right = false;
      inputRef.current.pointerActive = false;
    };

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    observer?.observe(canvas);
    window.addEventListener('resize', resize);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseControls);
    resize();

    const frame = time => {
      const delta = Math.min(0.04, (time - lastTime) / 1000);
      lastTime = time;
      const run = runRef.current;
      if (run && screenRef.current === 'playing') {
        const events = updateStarDriftRun(run, delta, inputRef.current);
        events.forEach(event => {
          if (event.type === 'gameover') {
            const score = Math.floor(run.score);
            changeScreen('gameover');
            setHud({
              score,
              stars: run.starsCollected,
              gems: run.gemsCollected,
              time: run.elapsed,
              power: null
            });
            setBestScore(current => {
              const next = Math.max(current, score);
              window.localStorage.setItem(BEST_SCORE_KEY, String(next));
              return next;
            });
            playSound('collision');
          } else if (event.type === 'shield-hit') {
            playSound('shield');
          } else {
            playSound(event.type);
          }
        });
        hudTimer += delta;
        if (hudTimer >= 0.1) {
          hudTimer = 0;
          setHud({
            score: Math.floor(run.score),
            stars: run.starsCollected,
            gems: run.gemsCollected,
            time: run.elapsed,
            power: run.power ? { ...run.power } : null
          });
        }
      }
      if (run) drawStarDrift(context, run, width, height, time, settingsRef.current.reducedMotion);
      frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(frameId);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', releaseControls);
    };
  }, []);

  useEffect(() => () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.lowDrone.stop();
    audio.highDrone.stop();
    audio.context.close();
  }, []);

  const updateSettings = nextSettings => {
    setSettings(current => ({ ...current, ...nextSettings }));
  };

  const setPointerTarget = event => {
    if (event.pointerType === 'touch') return;
    const rect = canvasRef.current.getBoundingClientRect();
    inputRef.current.pointerX = event.clientX - rect.left;
    inputRef.current.pointerY = event.clientY - rect.top;
    inputRef.current.pointerActive = screenRef.current === 'playing';
  };

  const powerLabel = power => ({
    shield: 'SHIELD',
    slow: 'SLOW MOTION',
    magnet: 'STAR MAGNET'
  }[power?.type] || '');

  return (
    <div
      ref={rootRef}
      className={`arcade-pixel-game stardrift-game stardrift-${screen}${expanded ? ' stardrift-expanded' : ''}`}
      onClickCapture={() => playSound('click')}
    >
      <canvas
        ref={canvasRef}
        className="stardrift-canvas"
        aria-label="STARDRIFT spaceship survival game"
        onPointerMove={setPointerTarget}
        onPointerLeave={() => { inputRef.current.pointerActive = false; }}
      />
      <button
        type="button"
        className="stardrift-expand"
        aria-label={expanded ? 'Return STARDRIFT to the page' : 'Expand STARDRIFT to full screen'}
        aria-pressed={expanded}
        onClick={() => setExpanded(current => !current)}
      >
        {expanded ? <Minimize2 size={15}/> : <Maximize2 size={15}/>}
      </button>

      {screen === 'menu' && (
        <section className="stardrift-menu">
          <div className="stardrift-menu-copy">
            <small><Sparkles size={13}/> DEEP SPACE SURVIVAL / FLIGHT 01</small>
            <h2>STAR<br/><em>DRIFT</em></h2>
            <p>Slip through the asteroid field. Collect starlight, charge your systems, and see how long you can stay among the stars.</p>
            <div className="stardrift-actions">
              <button type="button" className="stardrift-primary" onClick={startRun}><Play size={14} fill="currentColor"/> LAUNCH FLIGHT</button>
              <button type="button" onClick={() => changeScreen('howto')}>HOW TO PLAY <ChevronRight size={14}/></button>
              <button type="button" onClick={() => changeScreen('settings')}><Settings size={14}/> SETTINGS</button>
              <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
            </div>
            <div className="stardrift-record"><Trophy size={14}/><span>PERSONAL BEST</span><b>{bestScore.toLocaleString()}</b></div>
          </div>
          <div className="stardrift-menu-art" aria-hidden="true"><span/><i/></div>
        </section>
      )}

      {screen === 'playing' && (
        <>
          <div className="arcade-pixel-hud stardrift-hud">
            <div className="pixel-hud-group pixel-hud-left">
              <div className="pixel-hud-stat"><small>SCORE</small><b>{hud.score.toLocaleString()}</b></div>
              <div className="pixel-hud-stat"><small>STARS</small><b>✦ {hud.stars}</b></div>
            </div>
            <h2 className="arcade-pixel-title">STARDRIFT</h2>
            <div className="pixel-hud-group pixel-hud-right">
              <div className="pixel-hud-stat"><small>TIME</small><b>{formatTime(hud.time)}</b></div>
            </div>
            {hud.power && (
              <div className={`stardrift-power stardrift-power-${hud.power.type}`}>
                {hud.power.type === 'shield' ? <Shield size={14}/> : hud.power.type === 'magnet' ? <Gem size={14}/> : <Zap size={14}/>}
                <span>{powerLabel(hud.power)}</span>
                <b>{Math.ceil(hud.power.remaining)}s</b>
                <i><span style={{ width: `${Math.max(0, hud.power.remaining / (hud.power.type === 'magnet' ? 8 : 6) * 100)}%` }}/></i>
              </div>
            )}
            <button type="button" className="stardrift-pause" aria-label="Pause STARDRIFT" onClick={() => changeScreen('paused')}><Pause size={15}/></button>
          </div>
          <div className="stardrift-best-score"><small>BEST</small><b>{bestScore.toLocaleString()}</b></div>
          <div className="stardrift-touch" aria-label="Touch movement controls">
            <div>
              <button type="button" aria-label="Move up" onPointerDown={event => { event.preventDefault(); changeControl('up', true); }} onPointerUp={() => changeControl('up', false)} onPointerLeave={() => changeControl('up', false)} onPointerCancel={() => changeControl('up', false)}>↑</button>
              <button type="button" aria-label="Move down" onPointerDown={event => { event.preventDefault(); changeControl('down', true); }} onPointerUp={() => changeControl('down', false)} onPointerLeave={() => changeControl('down', false)} onPointerCancel={() => changeControl('down', false)}>↓</button>
              <button type="button" aria-label="Move left" onPointerDown={event => { event.preventDefault(); changeControl('left', true); }} onPointerUp={() => changeControl('left', false)} onPointerLeave={() => changeControl('left', false)} onPointerCancel={() => changeControl('left', false)}>←</button>
              <button type="button" aria-label="Move right" onPointerDown={event => { event.preventDefault(); changeControl('right', true); }} onPointerUp={() => changeControl('right', false)} onPointerLeave={() => changeControl('right', false)} onPointerCancel={() => changeControl('right', false)}>→</button>
            </div>
          </div>
        </>
      )}

      {screen === 'paused' && (
        <div className="stardrift-overlay">
          <section className="stardrift-dialog">
            <button type="button" className="stardrift-close" aria-label="Resume STARDRIFT" onClick={() => changeScreen('playing')}><X size={15}/></button>
            <small>FLIGHT PAUSED</small><h2>Catch your breath.</h2><p>The starfield can wait.</p>
            <button type="button" className="stardrift-primary" onClick={() => changeScreen('playing')}><Play size={14} fill="currentColor"/> RESUME</button>
            <button type="button" onClick={startRun}><RotateCcw size={14}/> RESTART FLIGHT</button>
            <button type="button" onClick={() => changeScreen('menu')}><ArrowLeft size={14}/> MAIN MENU</button>
            <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
          </section>
        </div>
      )}

      {screen === 'gameover' && (
        <div className="stardrift-overlay">
          <section className="stardrift-dialog stardrift-results">
            <small>FLIGHT ENDED</small><h2>Lost in the drift.</h2>
            <div className="stardrift-result-grid">
              <div><small>FINAL SCORE</small><b>{hud.score.toLocaleString()}</b></div>
              <div><small>PERSONAL BEST</small><b>{bestScore.toLocaleString()}</b></div>
              <div><small>STARS COLLECTED</small><b>✦ {hud.stars}</b></div>
              <div><small>SURVIVAL TIME</small><b>{formatTime(hud.time)}</b></div>
              <div><small>COSMIC GEMS</small><b><Gem size={13}/> {hud.gems}</b></div>
            </div>
            <button type="button" className="stardrift-primary" onClick={startRun}><RotateCcw size={14}/> PLAY AGAIN</button>
            <button type="button" onClick={() => changeScreen('menu')}><ArrowLeft size={14}/> MAIN MENU</button>
            <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
            <p className="stardrift-hint">PRESS R TO FLY AGAIN</p>
          </section>
        </div>
      )}

      {screen === 'howto' && (
        <div className="stardrift-overlay">
          <section className="stardrift-dialog stardrift-help">
            <button type="button" className="stardrift-close" aria-label="Close instructions" onClick={() => changeScreen('menu')}><X size={15}/></button>
            <small>MISSION BRIEFING</small><h2>Stay in the drift.</h2>
            <p>Steer through the field, dodge the rocks, and collect stars to keep your flight score climbing.</p>
            <div className="stardrift-instructions">
              <div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>Move the ship</span></div>
              <div><kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd><span>Arrow-key movement</span></div>
              <div><span className="stardrift-instruction-icon">✦</span><span>Stars score points; rare gems are worth more.</span></div>
              <div><span className="stardrift-instruction-icon">◉</span><span>Energy orbs grant shield, slow motion, or a star magnet.</span></div>
              <div><kbd>ESC</kbd><span>Pause or resume the flight</span></div>
            </div>
            <button type="button" className="stardrift-primary" onClick={() => changeScreen('menu')}>READY TO LAUNCH <ChevronRight size={14}/></button>
          </section>
        </div>
      )}

      {screen === 'settings' && (
        <div className="stardrift-overlay">
          <section className="stardrift-dialog stardrift-settings">
            <button type="button" className="stardrift-close" aria-label="Close settings" onClick={() => changeScreen('menu')}><X size={15}/></button>
            <small>FLIGHT SYSTEMS</small><h2>Settings</h2>
            <label className="stardrift-toggle">
              <input type="checkbox" checked={settings.soundEnabled} onChange={event => { if (event.target.checked) ensureAudio(); updateSettings({ soundEnabled: event.target.checked }); }}/>
              {settings.soundEnabled ? <Volume2 size={15}/> : <VolumeX size={15}/>}<span>Sound effects</span>
            </label>
            <label className="stardrift-slider"><span>SOUND VOLUME <b>{Math.round(settings.soundVolume * 100)}%</b></span><input type="range" min="0" max="1" step="0.05" value={settings.soundVolume} onChange={event => updateSettings({ soundVolume: Number(event.target.value) })}/></label>
            <label className="stardrift-toggle">
              <input type="checkbox" checked={settings.musicEnabled} onChange={event => { if (event.target.checked) ensureAudio(); updateSettings({ musicEnabled: event.target.checked }); }}/>
              <Sparkles size={15}/><span>Ambient space tone</span>
            </label>
            <label className="stardrift-slider"><span>MUSIC VOLUME <b>{Math.round(settings.musicVolume * 100)}%</b></span><input type="range" min="0" max="1" step="0.05" value={settings.musicVolume} onChange={event => updateSettings({ musicVolume: Number(event.target.value) })}/></label>
            <label className="stardrift-toggle">
              <input type="checkbox" checked={settings.reducedMotion} onChange={event => updateSettings({ reducedMotion: event.target.checked })}/>
              <span>Reduce background motion</span>
            </label>
            <button type="button" className="stardrift-primary" onClick={() => changeScreen('menu')}>DONE <ChevronRight size={14}/></button>
          </section>
        </div>
      )}
    </div>
  );
}

export default StarDrift;
