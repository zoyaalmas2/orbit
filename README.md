<div align="center">

<img src="assets/banner.svg" alt="ORBIT — Explore Beyond Everything" width="100%"/>

<br/>

![Node](https://img.shields.io/badge/node-%3E%3D18-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/react-19-61dafb?logo=react&logoColor=white)
![Three.js](https://img.shields.io/badge/three.js-0.181-black?logo=three.js&logoColor=white)
![Vite](https://img.shields.io/badge/vite-7-646cff?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/license-unknown-lightgrey)

<br/>

[![skillicons](https://skillicons.dev/icons?i=react,threejs,vite,js,nodejs)](https://skillicons.dev)

</div>

---

**ORBIT** is a browser-based space-education platform. It pairs a real-time 3D solar system with an illustrated missions archive, a celestial-objects library, six arcade mini-games, and an on-device AI astronomy assistant — all without an internet connection after first load.

> [!NOTE]
> The COSMOS AI chat feature requires [Ollama](https://ollama.com) running locally. Every other section of the app works without it.

---

## 📋 Table of Contents

- [Demo](#-demo)
- [Overview](#-overview)
- [Key Features](#-key-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Usage](#-usage)
- [API Reference](#-api-reference)
- [Security](#-security)
- [Known Issues & Roadmap](#-known-issues--roadmap)
- [Challenges & Learnings](#-challenges--learnings)
- [Attribution & License](#-attribution--license)

---

## 🎬 Demo

<!-- TODO: replace with actual screenshot once captured -->
<!-- docs/screenshots/01-startup.png — startup mission-card screen -->
<!-- docs/screenshots/02-solar-system.png — 3D orrery with orbit rings -->
<!-- docs/screenshots/03-planet-detail.png — Saturn selected, detail panel open -->

> Screenshots must be taken manually — see the [Screenshots](#screenshots-i-need-to-capture) section of the final report below.

---

## 🔭 Overview

ORBIT is a self-contained astronomy learning environment for the browser. It renders a fully interactive solar system in WebGL, provides deep-dive pages for historical space missions and celestial objects, and wraps everything in an arcade game layer to maintain engagement.

**Problem:** Most astronomy education tools are either static (text/images only) or require paid subscriptions to access interactive 3D content. Browser-based alternatives often phone home to external AI APIs, raising privacy and cost concerns.

**Approach:** Every 3D model is generated procedurally at runtime (canvas-based texture synthesis + Three.js geometry), so no large 3D asset downloads are needed beyond the included 2K texture maps. The AI assistant runs entirely on the local machine via Ollama — the backend server is a 180-line Node.js HTTP file with no framework dependency.

---

## ✨ Key Features

### Core
- **Interactive 3D solar system** — nine planets, the Sun, Saturn's rings, atmospheric glow shaders, and animated orbits. Each body uses a real 2K texture map layered with procedural detail (Uranus gets custom atmospheric banding applied at runtime via canvas).
- **Celestial Objects library** — Earth, Mars, Moon, Europa, Titan, Sun, a procedural nebula, a Milky Way spiral, and an accretion-disk black hole, each rendered as an interactive Three.js scene with `OrbitControls`.
- **Space Missions archive** — illustrated deep-dives for Sputnik 1, Apollo 11, Hubble (STS-31), and James Webb with per-mission photo galleries (45+ NASA images bundled as local assets).
- **Universe History page** — Big Bang to present timeline with the WMAP nine-year CMB full-sky map.
- **Cosmic Arcade** — six canvas-based games: Planet Hopper, Star Drift, Asteroid Smash, Cosmic Snake, Alien Invasion, Space Quiz. All game state and high scores persist to `localStorage`.

### AI
- **COSMOS AI chat** — astronomy Q&A backed by a local Ollama model (`gemma3:1b` default). The system prompt instructs the model to cite uncertainty, distinguish established science from hypothesis, and use optional per-topic field-guide context injected by the frontend.
- **Fully on-device** — no data leaves the machine. CORS is locked to `localhost`/`127.0.0.1`/`[::1]` at the server level.

### Rendering
- **Procedural planet textures** — `createPlanetTexture()` synthesises unique colour-palette textures for all nine planets entirely via Canvas 2D API, including Jupiter's Great Red Spot, Pluto's heart, and Mars/Mercury crater fields.
- **Custom star field** — `TwinklingStars` component uses per-vertex GLSL shader animation (phase, frequency, shimmer attributes) for 5 500+ individually animated stars.

---

## 🏗 Architecture

### Application flow

```mermaid
flowchart TD
    Browser["Browser\n(React + Three.js)"]

    subgraph Pages
        Startup["Startup / Mission Cards"]
        Solar["Solar System\n(3D Orrery)"]
        Library["Celestial Objects\nLibrary"]
        History["Space Missions\nArchive"]
        Universe["Universe History\n& Formation"]
        Arcade["Cosmic Arcade\n(6 games)"]
        Cosmos["COSMOS AI Chat"]
    end

    subgraph Assets["Bundled Assets (Vite)"]
        Textures["public/textures/\n2K planet maps"]
        Images["public/images/\nNASA mission images"]
        SrcAssets["src/assets/\nGame thumbnails + mission photos"]
    end

    subgraph Backend["backend/server.js\n(Node.js, no framework)"]
        Health["GET /api/health"]
        Chat["POST /api/chat"]
    end

    Ollama["Ollama daemon\n(local, port 11434)"]
    Model["gemma3:1b\n(or configured model)"]

    Browser --> Pages
    Pages --> Assets
    Cosmos -->|"fetch VITE_COSMOS_API_URL"| Chat
    Chat -->|"POST /api/chat (stream:false)"| Ollama
    Health -->|"GET /api/tags"| Ollama
    Ollama --> Model
```

### COSMOS AI request lifecycle

```mermaid
sequenceDiagram
    participant UI as Browser (React)
    participant API as backend/server.js
    participant Ollama as Ollama daemon

    UI->>API: POST /api/chat\n{messages[], context?}
    API->>API: Validate body\n(size, message count, roles, lengths)
    API->>API: Prepend system prompt\n+ optional field-guide context
    API->>Ollama: POST /api/chat\n{model, messages, stream:false}
    Ollama-->>API: {message:{content:...}}
    API-->>UI: {reply, model}
```

**Components:**
- `App.jsx` (~1 400+ lines) is the single-file frontend: routing, all page components, all Three.js scenes, and the COSMOS chat UI. Navigation is a plain `useState` string switch — no router library.
- `backend/server.js` is a plain `node:http` server. It validates every request (body size cap 512 KB, 60-message limit, 12 000-char per message), injects the system prompt, proxies to Ollama, and returns `{reply, model}`.
- Game engines (`starDriftEngine.js`, `asteroidSmashEngine.js`, `cosmicSnakeEngine.js`, `alienInvasionEngine.js`) are pure-function canvas game loops imported into their respective JSX shell components.
- `arcadePixelArt.js` and `arcadePixelCanvas.js` are shared pixel-art drawing utilities used by all arcade games.

---

## 🛠 Tech Stack

| Category | Library / Tool | Version | Note |
|---|---|---|---|
| Frontend framework | React | 19.2 | — |
| Build tool | Vite | 7.2 | Dev server + production bundler |
| 3D rendering | Three.js | 0.181 | Geometry, shaders, texture loading |
| React-Three bridge | @react-three/fiber | 9.4 | Declarative Three.js in React |
| Three.js helpers | @react-three/drei | 10.7 | `OrbitControls`, `Stars`, `useLoader` |
| Icons | lucide-react | 0.553 | — |
| AI backend | Node.js (built-in `node:http`) | ≥18 | No Express/Fastify — raw HTTP server |
| Local LLM runtime | Ollama | any | Must be installed separately |
| Default LLM model | gemma3:1b | — | ~815 MB download via `ollama pull` |

---

## 📁 Project Structure

```
orbit.zz/
├── backend/
│   └── server.js              # COSMOS API — health check + chat proxy to Ollama
├── public/
│   ├── images/                # NASA mission card + library background images
│   │   └── ATTRIBUTION.txt    # Per-file NASA image credits
│   └── textures/              # 2K planet/sun texture maps (Solar System Scope, CC BY 4.0)
│       └── ATTRIBUTION.txt    # Texture credits
├── src/
│   ├── assets/
│   │   ├── arcade/            # Game thumbnail PNGs/SVG (Planet Hopper, Star Drift, …)
│   │   └── space-history/     # 45+ NASA mission photos for gallery pages
│   ├── App.jsx                # Entire frontend: all pages, 3D scenes, navigation, chat UI
│   ├── main.jsx               # React entry point (mounts <App/> into #root)
│   ├── styles.css             # Global dark-space theme; component classes
│   ├── missionPhotoGalleries.js  # Gallery data arrays for each mission page
│   ├── PlanetHopper.jsx       # Planet Hopper game (JSX shell + canvas loop)
│   ├── StarDrift.jsx          # Star Drift game
│   ├── AsteroidSmash.jsx      # Asteroid Smash game
│   ├── CosmicSnake.jsx        # Cosmic Snake game
│   ├── AlienInvasion.jsx      # Alien Invasion game
│   ├── starDriftEngine.js     # Star Drift pure-function game engine
│   ├── asteroidSmashEngine.js # Asteroid Smash engine
│   ├── cosmicSnakeEngine.js   # Cosmic Snake engine
│   ├── alienInvasionEngine.js # Alien Invasion engine
│   ├── arcadePixelArt.js      # Shared pixel-art sprite drawing utilities
│   └── arcadePixelCanvas.js   # Shared canvas resize + glow helpers
├── assets/
│   └── banner.svg             # README banner (replace with Canva/Figma design if desired)
├── docs/
│   └── screenshots/           # Place captured screenshots here
├── index.html                 # Vite entry HTML — sets theme-color, mounts /src/main.jsx
├── vite.config.js             # Vite config — watch ignores for large texture/image folders
├── package.json
├── .env.example               # All supported env vars with descriptions
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| Node.js | ≥ 18 | Needed for `AbortSignal.timeout()` and `node:http` |
| npm | bundled with Node | — |
| Ollama | any | Only for COSMOS AI chat — [install here](https://ollama.com) |

> [!WARNING]
> **Windows PowerShell** blocks `npm.ps1` by default. Run `npm` commands from **cmd.exe**, **Git Bash**, or **Windows Terminal**, or run this once in an elevated PowerShell: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/[USERNAME]/orbit.zz.git
cd orbit.zz

# 2. Install dependencies
npm install
```

### Configuration

Copy `.env.example` to `.env` — all variables are optional and fall back to the defaults shown.

```bash
cp .env.example .env   # Linux/macOS/Git Bash
copy .env.example .env  # Windows cmd
```

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_COSMOS_API_URL` | No | `http://127.0.0.1:3001` | URL the browser POSTs chat requests to. Set before `npm run build`. |
| `COSMOS_PORT` | No | `3001` | Port the API server listens on. Must match the URL above. |
| `OLLAMA_URL` | No | `http://127.0.0.1:11434` | Base URL of the local Ollama daemon. |
| `OLLAMA_MODEL` | No | `gemma3:1b` | Ollama model tag. Any chat model Ollama supports works. |

> [!NOTE]
> `VITE_*` variables are inlined by Vite at **build time**. Changing them in `.env` after building has no effect until you rebuild.

> [!WARNING]
> Never commit `.env` to version control. Add it to `.gitignore`.

### Run locally (frontend only)

```bash
npm run dev
# → http://localhost:5173
```

The solar system, mission archive, library, and all arcade games work without the backend.

### Run with COSMOS AI

```bash
# Terminal 1 — install and start the LLM model (one-time ~815 MB download)
ollama pull gemma3:1b
ollama serve

# Terminal 2 — start the COSMOS API server
npm run api
# → API listening at http://127.0.0.1:3001

# Terminal 3 — start the frontend
npm run dev
```

Navigate to **COSMOS AI** in the sidebar. The chat window shows a status indicator; if Ollama is not running it displays an error from `/api/health`.

### Production build

```bash
npm run build      # → dist/  (fully static, host anywhere)
npm run preview    # preview the build at http://localhost:4173
```

> [!NOTE]
> The built `dist/` is completely static. The COSMOS backend (`npm run api`) still needs to run locally for AI chat because Ollama only accepts connections from `127.0.0.1`.

---

## 🧭 Usage

### Solar System

Click any planet or the Sun to open its detail panel. The panel shows orbital period, number of moons, surface temperature, gravity, composition, and a "fast fact". Use `OrbitControls` to rotate and zoom the scene. The **Play/Pause** button in the panel freezes all orbital motion.

### Celestial Objects Library

Each entry has a live rotatable 3D model. For Earth, Mars, Moon, Europa, and Titan, the models use the same real texture maps as the solar system. The black hole renders an accretion disk with GLSL-animated doppler-effect colouring. All models accept mouse drag via `OrbitControls`.

### COSMOS AI Chat

Type any astronomy question. The backend injects the topic's field-guide notes (if a library object is selected) as a system-level context message, so the model answers with that object's established facts as the reference. Example:

```
You: Why does Neptune appear blue?
COSMOS: Neptune's blue colour comes from methane in its upper atmosphere,
        which absorbs red wavelengths from sunlight and reflects blue ones back.
        …
```

### Arcade

Each game tracks a best score in `localStorage`. Planet Hopper has four unlockable astronaut skins (at scores 3, 8, and 15). Star Drift, Asteroid Smash, Cosmic Snake, and Alien Invasion each have in-game settings panels (sound/music volume). Space Quiz is a multiple-choice question set.

---

## 🔌 API Reference

The backend exposes two endpoints, both restricted to `localhost` origins.

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | None | Checks Ollama connectivity and whether the configured model is installed |
| `POST` | `/api/chat` | None | Sends a conversation to Ollama and returns the model's reply |

### `GET /api/health`

```bash
curl http://127.0.0.1:3001/api/health
```

**200 — model ready:**
```json
{
  "ok": true,
  "ollama": "connected",
  "model": "gemma3:1b",
  "modelInstalled": true
}
```

**503 — model not installed:**
```json
{
  "ok": false,
  "ollama": "connected",
  "model": "gemma3:1b",
  "modelInstalled": false,
  "error": "Model gemma3:1b is not installed. Run: ollama pull gemma3:1b"
}
```

**503 — Ollama not running:**
```json
{
  "ok": false,
  "ollama": "unavailable",
  "model": "gemma3:1b",
  "error": "Cannot reach Ollama at http://127.0.0.1:11434. Start Ollama and try again."
}
```

### `POST /api/chat`

**Content-Type:** `application/json`

```bash
curl -X POST http://127.0.0.1:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "How far is Neptune from the Sun?"}
    ]
  }'
```

**Request body:**

| Field | Type | Required | Constraints |
|---|---|---|---|
| `messages` | `array` | Yes | 1–60 items; last item must be `role: "user"` |
| `messages[].role` | `"user"` \| `"assistant"` | Yes | — |
| `messages[].content` | `string` | Yes | 1–12 000 chars |
| `context` | `string` | No | Up to 16 000 chars; injected as a field-guide system message |

**200 — success:**
```json
{
  "reply": "Neptune orbits the Sun at an average distance of about 30 AU (4.5 billion km)…",
  "model": "gemma3:1b"
}
```

<details>
<summary>Error responses</summary>

| Status | Meaning |
|---|---|
| `400` | Validation failure (bad shape, too many messages, message too long, total too large, last message not from user) |
| `403` | Request came from a non-localhost origin |
| `413` | Request body exceeds 512 KB |
| `415` | Missing `Content-Type: application/json` |
| `503` | Ollama not reachable, or model not installed |
| `504` | Ollama took longer than 180 s to respond |
| `502` | Ollama returned an unreadable or empty response |
| `500` | Unexpected server error |

</details>

---

## 🔒 Security

| Area | Implementation |
|---|---|
| **CORS** | Restricted to `http://localhost`, `http://127.0.0.1`, and `http://[::1]` only. Non-local origins receive `403`. |
| **Input validation** | Body size capped at 512 KB. Messages array: max 60 items, max 12 000 chars each, max ~256 KB total. Field-guide context max 16 000 chars. All validated before touching Ollama. |
| **Request timeout** | Ollama calls time out after 180 s via `AbortSignal.timeout()`. |
| **No secrets in code** | All configurable values (`OLLAMA_URL`, `OLLAMA_MODEL`, `COSMOS_PORT`) read from env vars with safe defaults. No API keys, passwords, or tokens anywhere. |
| **Data residency** | No data leaves the user's machine. Ollama runs locally; the backend has no outbound calls except to `127.0.0.1:11434`. |

**Known gaps:**

- **No rate limiting.** A client on localhost could flood the server and keep Ollama busy. For personal/local use this is acceptable; add a token-bucket limiter before exposing the port remotely.
- **No authentication.** Any process on the same machine can reach the API. Intentional for a local-only tool.
- **No `.gitignore`** — `node_modules/`, `dist/`, and `.env` would be committed if the repo is pushed. Add one before pushing.
- **One hardcoded external URL** — the WMAP CMB image on the Universe History page is fetched from `assets.science.nasa.gov` at runtime. If that CDN URL changes, the image silently fails. Consider downloading it into `public/images/`.

---

## 🗺 Known Issues & Roadmap

- [ ] Add `.gitignore` (currently absent — `node_modules/` and `dist/` are unprotected)
- [ ] Download the WMAP CMB image locally instead of fetching it from the NASA CDN at runtime
- [ ] Add `@vitejs/plugin-react` to `vite.config.js` plugins array (the package is installed but not wired into the config; Vite 7 auto-detects it, but explicit registration is safer)
- [ ] Add a test runner (Vitest) with unit tests for the COSMOS API validation logic and game engine state machines
- [ ] Rate-limit the `/api/chat` endpoint for defensive use
- [ ] Top-bar audio and settings buttons are non-functional stubs (render but have no handlers)
- [ ] Pilot level (shown as "07" in the sidebar) is static — no progression system is wired up
- [ ] `npm run` requires a PowerShell execution-policy change on default Windows installs

---

## ⚡ Challenges & Learnings

<!-- TODO: confirm these with git log / your recollection — inferred from code structure -->

1. **Procedural texture synthesis without a GPU.** All planet textures are generated on the CPU via Canvas 2D at startup. The texture pipeline (`createPlanetTexture`, `createDetailedUranusTexture`, `createSunTexture`, `createCloudTexture`) uses layered fractal noise, palette mixing, and canvas compositing to avoid shipping large per-planet image files. The tradeoff is a brief spike on first render, mitigated by `useMemo` caching.

2. **WebGL shader writing inside JSX.** The accretion-disk black hole, Saturn's rings, the star field, nebula, and Milky Way all use inline GLSL written as JSX string literals inside `shaderMaterial`. Keeping shader logic readable inside JSX strings required minifying the GLSL manually.

3. **Keeping Three.js and React in sync.** `useFrame` refs and `useMemo` boundaries must be placed carefully to avoid re-creating geometries and textures on every render. The texture caches (`planetTextureCache`, `uranusTextureCache`) are module-level Maps rather than React state to survive component remounts.

4. **Local-only AI with zero external dependencies.** Building a usable chat interface on top of Ollama's `/api/chat` endpoint using only `node:http` and `fetch` — no Express, no middleware — required careful streaming/non-streaming decision-making and explicit handling of every Ollama error mode (model missing, timeout, malformed response).

5. **Canvas-based arcade game engines.** Each game (`starDriftEngine`, `asteroidSmashEngine`, `cosmicSnakeEngine`, `alienInvasionEngine`) is a pure-function module with no external game-engine dependency. This keeps the bundle small but means collision detection, physics, and rendering are all written from scratch.

---

## 📄 Attribution & License

**License:** No `LICENSE` file found in the repository. <!-- TODO: add a LICENSE file (MIT recommended for a portfolio/hackathon project) -->

### Image credits

All NASA imagery is used under [NASA's media usage guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/). Full per-file credits in:

- [`public/images/ATTRIBUTION.txt`](public/images/ATTRIBUTION.txt) — mission card images, library backgrounds, CMB map
- [`public/textures/ATTRIBUTION.txt`](public/textures/ATTRIBUTION.txt) — planet texture maps

**Planetary texture maps:** [Solar System Scope](https://www.solarsystemscope.com/textures/) — [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

**Key open-source libraries:** [React](https://react.dev), [Three.js](https://threejs.org), [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber), [@react-three/drei](https://github.com/pmndrs/drei), [Vite](https://vitejs.dev), [Lucide React](https://lucide.dev), [Ollama](https://ollama.com)
