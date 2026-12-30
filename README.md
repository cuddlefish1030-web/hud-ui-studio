# HUD UI Studio — Floating Window & Whole-HUD UI/UX Design Kit

An interactive **Floating Window + Whole-HUD UI/UX Design Studio** bundled with a reusable **Gemini / Antigravity UI/UX Plugin** (`plugin/`) for designing, prototyping, and sharing HUD interfaces.

## What's Inside

- **Interactive Whole-HUD Sandbox (`src/`)**
  - **3 Coordinated HUD Modes**: `Workspace HUD`, `Overlay / Game HUD`, and `Focus Mode` (`Alt+H`).
  - **Production Floating Window (`src/components/FloatingWindow.tsx`)**:
    - Pointer-capture dragging with `16px` safe viewport clamping across drags and window resizes.
    - Magnetic edge-snap docking (drag within `28px` of left/right viewport edges) with peek pull-tab.
    - 1-click collapse to draggable **Mini Pill** (`< 4px` click-vs-drag threshold) preserving prior bounds.
    - Generous corner resize grip (`22×22px`), `localStorage` persistence, **Pin on Top**, **Ghost Opacity (`45%`)**, and **Click-Through Lock (`Alt+Z`)**.
  - **Live Visual Blueprint Overlay (`L`)**: Toggle numbered HUD zone callout badges and Z-index pills directly over the running interface.
  - **Command Palette (`⌘K` / `Ctrl+K`)**: Switch modes, cycle themes (`Obsidian`, `Tactical Cyan`, `Daylight`), reset layout, and export HUD design tokens as JSON.
- **Gemini / Antigravity UI/UX Plugin (`plugin/`)**
  - Ready-to-install plugin bundle (`plugin.json`, `skills/hud-floating-window/SKILL.md`, `rules/AGENTS.md`, `assets/logo.svg`) for Gemini-assisted HUD & UI/UX workflows.

## Whole-HUD Z-Index Architecture

| Layer | Z-Index | Components | Pointer Behavior |
| :--- | :--- | :--- | :--- |
| Base Stage | `0` | Primary Focus Canvas / Open Sightline | Interactive |
| Perimeter HUD | `100` | Top Command Pill, Edge Tool Rail, Bottom Quick Dock | Interactive pills only |
| Passive Feeds | `150` | Overlay Telemetry Event Feed & Corner Radar | Passthrough when locked |
| Floating Windows | `200–210` | Primary Floating Window + Mini PiP Pill | Interactive / Ghost / Click-through |
| Transient Alerts | `300` | Top-Right Toast Stack | `pointer-events: none` wrapper |
| Visual Labels | `350` | Live HUD Blueprint Zone Badges | `pointer-events: none` |
| Global Modal | `400` | `⌘K` Command Palette | Captures focus until `Esc` |

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Keyboard Shortcuts

- `Ctrl+K` / `⌘K` — Open HUD Command Palette
- `Alt+H` — Toggle Focus Mode (`95%` clear workspace)
- `Alt+Z` — Toggle Overlay Click-Through Lock
- `L` — Toggle live Visual Zone Labels & Z-layer badges
- `Esc` — Close palette or collapse floating window to Mini Pill
