# Football Possession 3D

An interactive 3D web application that visualizes real football match possession and key events as a dynamic wave across a 3D pitch.

## Features

- **3D Possession Wave**: Custom Three.js shader pitch driven by minute-by-minute possession, with adjustable wave intensity, camera presets (`Broadcast 3D`, `Top-Down 2D`, `Sideline`, `Free Orbit`), and mouse parallax.
- **Real Match Data (StatsBomb Open Data)**: Ships with 5 preloaded finals for instant startup and includes an in-app browser to load hundreds of real matches on demand directly from [StatsBomb Open Data](https://github.com/statsbomb/open-data) with no backend or API key.
- **Playback & Scrubbing**: Play/pause at `0.5x`–`10x` speed, step minute-by-minute, scrub horizontally or vertically, and switch between `Cumulative`, `Rolling 5m`, `Rolling 15m`, and `Full Match` possession modes.
- **Match Events & Broadcast HUD**: Live scoreboard, half/full-time period tracking, goal and card pins on the timeline, goal celebration banner, optional Web Audio SFX, and HD PNG snapshot export.
- **Custom Match JSON**: Import custom match timelines and events directly through the in-app JSON modal.

## Preloaded Matches

All built-in matches are parsed from real StatsBomb event data (`src/data/presetMatches.json`):

- Argentina vs France (3-3) — FIFA World Cup 2022 Final
- Spain vs England (2-1) — UEFA Euro 2024 Final
- Real Madrid vs Liverpool (3-1) — UEFA Champions League 2017/18 Final
- France vs Croatia (4-2) — FIFA World Cup 2018 Final
- Argentina vs Colombia (1-0) — Copa America 2024 Final

## How Data Is Processed

When a match is selected from the **Real Matches** tab, the browser fetches its event JSON from StatsBomb's public repository and runs `parseStatsBombMatch` (`src/utils/statsbomb.ts`):

1. Calculates duration-weighted possession per minute across regular play and extra time (excluding penalty shootouts).
2. Applies a light 3-minute weighted window so the 3D wave transitions smoothly while preserving real match possession totals.
3. Extracts goals, own goals, and yellow/red cards into the timeline with running scores.

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the production bundle |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint across the project |

## Tech Stack

- **UI**: React 19, TypeScript, Tailwind CSS, Lucide Icons
- **3D Rendering**: Three.js, React Three Fiber, Drei
- **Build & Tooling**: Vite, Oxlint
- **Data**: StatsBomb Open Data
