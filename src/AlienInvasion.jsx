import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ChevronRight, Heart, Maximize2, Minimize2, Pause,
  Play, RotateCcw, Shield, Sparkles, Trophy, X, Zap
} from 'lucide-react';
import {
  createAlienInvasionRun,
  drawAlienInvasion,
  resizeAlienInvasionRun,
  updateAlienInvasionRun
} from './alienInvasionEngine';
import { resizeArcadePixelCanvas } from './arcadePixelCanvas';

const BEST_KEY = 'alien-invasion-best-score';
const EMPTY_INPUT = { left: false, right: false, shoot: false };

function readBestScore() {
  try {
    return Math.max(0, Number(window.localStorage.getItem(BEST_KEY)) || 0);
  } catch (error) {
    console.warn('Could not read ALIEN INVASION best score.', error);
    return 0;
  }
}

function AlienInvasion({ onBackToArcade }) {
  const canvasRef = useRef(null);
  const runRef = useRef(null);
  const screenRef = useRef('menu');
  const inputRef = useRef({ ...EMPTY_INPUT });
  const eventHandlerRef = useRef(() => {});
  const bannerTimerRef = useRef(0);
  const [screen, setScreen] = useState('menu');
  const [expanded, setExpanded] = useState(false);
  const [bestScore, setBestScore] = useState(readBestScore);
  const [hud, setHud] = useState({ score: 0, level: 1, lives: 3, power: null, bossHealth: null, bossMax: null });
  const [banner, setBanner] = useState('');
  if (!runRef.current) runRef.current = createAlienInvasionRun(900, 560);

  const changeScreen = next => {
    if (next !== 'playing') inputRef.current = { ...EMPTY_INPUT };
    screenRef.current = next;
    setScreen(next);
  };

  const startRun = () => {
    const rect = canvasRef.current?.getBoundingClientRect();
    runRef.current = createAlienInvasionRun(rect?.width || 900, rect?.height || 560);
    inputRef.current = { ...EMPTY_INPUT };
    setHud({ score: 0, level: 1, lives: 3, power: null, bossHealth: null, bossMax: null });
    setBanner('');
    changeScreen('playing');
  };

  const saveBestScore = score => {
    if (score <= bestScore) return;
    setBestScore(score);
    try {
      window.localStorage.setItem(BEST_KEY, String(score));
    } catch (error) {
      console.warn('Could not save ALIEN INVASION best score.', error);
    }
  };

  const setControl = (key, active) => {
    inputRef.current[key] = active;
  };

  eventHandlerRef.current = (events, run) => {
    events.forEach(event => {
      if (event.type === 'level') {
        setBanner(event.level === 5 ? 'SPECIAL FORMATION' : `LEVEL ${String(event.level).padStart(2, '0')}`);
        window.clearTimeout(bannerTimerRef.current);
        bannerTimerRef.current = window.setTimeout(() => setBanner(''), 1500);
      } else if (event.type === 'alien-destroyed') {
        saveBestScore(run.score);
      } else if (event.type === 'player-hit') {
        setHud(current => ({ ...current, lives: event.lives }));
      } else if (event.type === 'powerup') {
        setHud(current => ({ ...current, lives: run.lives, power: run.power ? { ...run.power } : null }));
      } else if (event.type === 'victory') {
        setHud({
          score: run.score,
          level: run.level,
          lives: run.lives,
          power: null,
          bossHealth: 0,
          bossMax: run.boss?.maxHealth || 140
        });
        saveBestScore(run.score);
        changeScreen('victory');
      } else if (event.type === 'gameover') {
        setHud({
          score: run.score,
          level: run.level,
          lives: run.lives,
          power: null,
          bossHealth: run.boss?.health ?? null,
          bossMax: run.boss?.maxHealth ?? null
        });
        saveBestScore(run.score);
        changeScreen('gameover');
      }
    });
  };

  useEffect(() => {
    const onKeyDown = event => {
      const key = event.key.toLowerCase();
      if (['arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
      if (key === 'p' || key === 'escape') {
        if (event.repeat) return;
        if (screenRef.current === 'playing') changeScreen('paused');
        else if (screenRef.current === 'paused') changeScreen('playing');
        return;
      }
      if (key === 'enter') {
        if (['menu', 'gameover', 'victory'].includes(screenRef.current)) {
          event.preventDefault();
          startRun();
        }
        return;
      }
      if (screenRef.current !== 'playing') return;
      if (key === 'arrowleft' || key === 'a') inputRef.current.left = true;
      if (key === 'arrowright' || key === 'd') inputRef.current.right = true;
      if (key === ' ') inputRef.current.shoot = true;
    };
    const onKeyUp = event => {
      const key = event.key.toLowerCase();
      if (key === 'arrowleft' || key === 'a') inputRef.current.left = false;
      if (key === 'arrowright' || key === 'd') inputRef.current.right = false;
      if (key === ' ') inputRef.current.shoot = false;
    };
    const release = () => { inputRef.current = { ...EMPTY_INPUT }; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', release);
    };
  }, []);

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
      if (runRef.current) resizeAlienInvasionRun(runRef.current, width, height);
    };
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    observer?.observe(canvas);
    window.addEventListener('resize', resize);
    resize();

    const frame = time => {
      const delta = Math.min(0.04, (time - lastTime) / 1000);
      lastTime = time;
      const run = runRef.current;
      if (run && screenRef.current === 'playing') {
        const events = updateAlienInvasionRun(run, delta, inputRef.current);
        if (events.length) eventHandlerRef.current(events, run);
        hudTimer += delta;
        if (hudTimer >= 0.12) {
          hudTimer = 0;
          setHud({
            score: run.score,
            level: run.level,
            lives: run.lives,
            power: run.power ? { ...run.power } : null,
            bossHealth: run.boss?.health ?? null,
            bossMax: run.boss?.maxHealth ?? null
          });
        }
      }
      if (run) {
        const showActors = ['playing', 'paused', 'gameover', 'victory'].includes(screenRef.current);
        drawAlienInvasion(context, run, width, height, time, showActors);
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

  useEffect(() => () => window.clearTimeout(bannerTimerRef.current), []);

  const powerLabels = { shield: 'SHIELD', rapid: 'RAPID FIRE', triple: 'TRIPLE SHOT' };

  return (
    <div className={`arcade-pixel-game alien-invasion alien-invasion-${screen}${expanded ? ' alien-invasion-expanded' : ''}`}>
      <canvas ref={canvasRef} className="alien-invasion-canvas" aria-label="ALIEN INVASION arcade game"/>
      <button
        type="button"
        className="alien-invasion-expand"
        aria-label={expanded ? 'Return ALIEN INVASION to the page' : 'Expand ALIEN INVASION to full screen'}
        aria-pressed={expanded}
        onClick={() => setExpanded(current => !current)}
      >
        {expanded ? <Minimize2 size={15}/> : <Maximize2 size={15}/>}
      </button>

      {screen === 'menu' && (
        <section className="alien-invasion-menu">
          <div className="alien-invasion-menu-copy">
            <small><Sparkles size={13}/> INCOMING TRANSMISSION · SECTOR 01</small>
            <h2>ALIEN<br/><em>INVASION</em></h2>
            <p>Defend the galaxy from ten waves of pixel-art invaders. Hold the line, collect upgrades, and take down the mothership.</p>
            <div className="alien-invasion-actions">
              <button type="button" className="alien-invasion-primary" onClick={startRun}><Play size={14} fill="currentColor"/> PLAY</button>
              <button type="button" onClick={() => changeScreen('howto')}>HOW TO PLAY</button>
              <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
            </div>
            <div className="alien-invasion-record"><Trophy size={14}/><span>BEST SCORE</span><b>{bestScore.toLocaleString()}</b></div>
          </div>
          <div className="alien-invasion-formation" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/><i/></div>
        </section>
      )}

      {screen === 'playing' && (
        <>
          <header className="arcade-pixel-hud alien-invasion-hud">
            <div className="pixel-hud-group pixel-hud-left">
              <div className="pixel-hud-stat"><small>SCORE</small><b>{hud.score.toLocaleString()}</b></div>
              <div className="pixel-hud-stat"><small>HI-SCORE</small><b>{bestScore.toLocaleString()}</b></div>
            </div>
            <h2 className="arcade-pixel-title">ALIEN INVASION</h2>
            <div className="pixel-hud-group pixel-hud-right">
              <div className="pixel-hud-stat"><small>LEVEL</small><b>{String(hud.level).padStart(2, '0')}</b></div>
              <div className="pixel-hud-stat alien-invasion-lives"><small>LIVES</small><b>{Array.from({ length: 3 }, (_, index) => <Heart key={index} size={13} fill={index < hud.lives ? 'currentColor' : 'transparent'} className={index < hud.lives ? 'alive' : ''}/>)}</b></div>
            </div>
            {hud.power && <div className={`alien-invasion-power power-${hud.power.type}`}><Zap size={13}/><span>{powerLabels[hud.power.type] || 'POWER'}</span><b>{Math.ceil(hud.power.remaining)}s</b></div>}
            <button type="button" aria-label="Pause game" onClick={() => changeScreen('paused')}><Pause size={15}/></button>
          </header>
          {hud.bossHealth !== null && (
            <div className="alien-invasion-boss-health">
              <div><span>ALIEN MOTHERSHIP</span><b>{Math.max(0, Math.ceil(hud.bossHealth))} / {hud.bossMax}</b></div>
              <i><span style={{ width: `${Math.max(0, hud.bossHealth / hud.bossMax * 100)}%` }}/></i>
            </div>
          )}
          {banner && <div className="alien-invasion-banner">{banner}</div>}
          <div className="alien-invasion-touch" aria-label="Touch controls">
            <div>
              <button type="button" aria-label="Move left" onPointerDown={event => { event.preventDefault(); setControl('left', true); }} onPointerUp={() => setControl('left', false)} onPointerLeave={() => setControl('left', false)} onPointerCancel={() => setControl('left', false)}>←</button>
              <button type="button" aria-label="Move right" onPointerDown={event => { event.preventDefault(); setControl('right', true); }} onPointerUp={() => setControl('right', false)} onPointerLeave={() => setControl('right', false)} onPointerCancel={() => setControl('right', false)}>→</button>
            </div>
            <button type="button" className="alien-invasion-fire" aria-label="Fire" onPointerDown={event => { event.preventDefault(); setControl('shoot', true); }} onPointerUp={() => setControl('shoot', false)} onPointerLeave={() => setControl('shoot', false)} onPointerCancel={() => setControl('shoot', false)}>FIRE</button>
          </div>
        </>
      )}

      {screen === 'paused' && (
        <div className="alien-invasion-overlay">
          <section className="alien-invasion-dialog">
            <button type="button" className="alien-invasion-close" aria-label="Resume game" onClick={() => changeScreen('playing')}><X size={15}/></button>
            <small>DEFENSE PAUSED</small><h2>Hold position.</h2>
            <p>Level {String(hud.level).padStart(2, '0')} · Score {hud.score.toLocaleString()}</p>
            <button type="button" className="alien-invasion-primary" onClick={() => changeScreen('playing')}><Play size={14} fill="currentColor"/> RESUME</button>
            <button type="button" onClick={startRun}><RotateCcw size={14}/> RESTART</button>
            <button type="button" onClick={() => changeScreen('menu')}><ArrowLeft size={14}/> MAIN MENU</button>
            <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
          </section>
        </div>
      )}

      {(screen === 'gameover' || screen === 'victory') && (
        <div className={`alien-invasion-overlay${screen === 'victory' ? ' alien-invasion-victory' : ''}`}>
          <section className="alien-invasion-dialog">
            <Trophy size={28} className="alien-invasion-trophy"/>
            <small>{screen === 'victory' ? 'ALL 10 LEVELS COMPLETE' : `DEFENSE FAILED · LEVEL ${String(hud.level).padStart(2, '0')}`}</small>
            <h2>{screen === 'victory' ? 'The galaxy is safe.' : 'Game over.'}</h2>
            <div className="alien-invasion-summary">
              <div><small>FINAL SCORE</small><b>{hud.score.toLocaleString()}</b></div>
              <div><small>BEST SCORE</small><b>{bestScore.toLocaleString()}</b></div>
              <div><small>LEVEL REACHED</small><b>{String(hud.level).padStart(2, '0')} / 10</b></div>
            </div>
            <button type="button" className="alien-invasion-primary" onClick={startRun}><RotateCcw size={14}/> PLAY AGAIN</button>
            <button type="button" onClick={() => changeScreen('menu')}><ArrowLeft size={14}/> MAIN MENU</button>
            <button type="button" onClick={onBackToArcade}><ArrowLeft size={14}/> BACK TO ARCADE</button>
          </section>
        </div>
      )}

      {screen === 'howto' && (
        <div className="alien-invasion-overlay">
          <section className="alien-invasion-dialog alien-invasion-help">
            <button type="button" className="alien-invasion-close" aria-label="Close instructions" onClick={() => changeScreen('menu')}><X size={15}/></button>
            <small>DEFENSE MANUAL</small><h2>Hold the line.</h2>
            <p>Move along the lower edge and shoot the formations before they descend. Each wave is faster and tougher; the final sector brings the mothership.</p>
            <div className="alien-invasion-instructions">
              <div><kbd>←</kbd><kbd>→</kbd><span>Move your ship</span></div>
              <div><kbd>A</kbd><kbd>D</kbd><span>Alternate movement</span></div>
              <div><kbd>SPACE</kbd><span>Hold to fire</span></div>
              <div><kbd>P</kbd><span>Pause or resume</span></div>
              <div><kbd>ENTER</kbd><span>Start or restart</span></div>
              <div><Shield size={14}/><span>Collect power-ups for defense and extra firepower.</span></div>
            </div>
            <button type="button" className="alien-invasion-primary" onClick={() => changeScreen('menu')}>UNDERSTOOD <ChevronRight size={14}/></button>
          </section>
        </div>
      )}
    </div>
  );
}

export default AlienInvasion;
