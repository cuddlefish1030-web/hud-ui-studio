# HUD UI Studio — Vanellope Visor Cockpit HUD & Floating Window UI/UX Kit

A production-grade **Helmet-Visor Cockpit HUD**, **Floating Window UI/UX Sandbox**, and reusable **Gemini / Antigravity UI/UX Plugin** (`plugin/`), built with React, TypeScript, Vite, and SwiftUI / Android Expressive spring physics.

## What's Inside

### 1. Vanellope / Kalyx Visor Cockpit HUD (`src/components/VanellopeHud.tsx`)
- **Dual-Layer Curved Helmet-Visor Chassis (`src/components/VisorChassisFrame.tsx`)**:
  - Stretch-adaptive curved helmet-visor optics, recessed translucent telemetry sheets, hairline vertical scales, and continuous curved bottom cockpit chin with diagonal micro-vents.
  - **Aspect-locked `1:1` circular medallions** (3D golden pyramid lens, top-right wave medallion, and bottom rotary dials) so every circle stays mathematically round at any viewport ratio.
- **Holographic Wireframe Globe & Live Robot Telemetry (`src/components/VanellopeGlobe.tsx`)**:
  - Native transparent RGBA **`public/vanellope-robot.png`** sprite lit inside a multi-spectrum wireframe sphere with dense millimeter radial compass arcs and SVG-locked rainbow audio waveform.
  - Live anatomical callouts (`Optical Visor`, `Voice Cortex`, `Gesture Rig`, `Hover Drive`) anchored directly to the robot's subsystems.
  - Interactive modes (`Robot`, `Palawan`, `Linked`, `Solar`), spatial overlays (`Holo Desk AR`, `Form Coach`, `HoloCAD 3D`), emotes (`Wave`, `Suit`, `Coffee`, `Hologram`, `Jump`, `Test Voice`), and live **Vanellope ↔ Kalyx** persona switching.
- **Zero Dead Controls & Undockable Floating Panels**:
  - Both **`LIVE TRIEAT & TRIMO POS`** and **`LIVE COMMAND STREAM`** undock into safe-clamped draggable floating windows (`Float` / `Dock`).
  - Interactive **`Inbox`** alerts drawer (live unread badge updates), **`Open Inventory ›`** live stock drawer with restock actions, and **`Vault`** design-token inspector with Copy & JSON download.
- **Production Hardening**:
  - React `<HudErrorBoundary>` (`src/components/HudErrorBoundary.tsx`), tracked timer cleanup on unmount, viewport resize clamping (`src/utils/clampBounds.ts`), and `prefers-reduced-motion` support.

### 2. Floating Window & Palette Sandbox (`src/App.tsx`, `src/components/FloatingWindow.tsx`)
- Switch anytime from the Visor HUD via **Settings → Switch to Palette Sandbox**.
- **PC · SwiftUI** vs **Android · Expressive** motion profiles (with live Material ripple waves and `Snappy` / `Bouncy` / `Smooth` spring presets).
- **6 Designer Color Palettes**: `Obsidian Glass`, `Tactical Cyan`, `Sunset Ember (Copper & Sandstone)`, `Aurora Mint`, `Velvet Violet`, and `Daylight Frost`.
- Full floating window state machine: **Expanded Panel**, **Draggable Mini Pill**, **Magnetic Edge Dock**, **Pin on Top**, **Ghost Opacity (`45%`)**, and **Click-Through Lock (`Alt+Z`)**.

### 3. Gemini / Antigravity UI/UX Plugin Bundle (`plugin/`)
- Ready-to-install Antigravity plugin (`plugin.json`, `skills/hud-floating-window/SKILL.md`, `rules/AGENTS.md`, `assets/logo.svg`).

## Quick Start

```bash
npm install
npm run dev
```

Production build & type-check:

```bash
npm run build
```

## Keyboard Shortcuts

- `L` — Toggle live HUD zone & Z-layer blueprint badges
- `Ctrl+K` / `⌘K` — Open Command Palette (in Palette Sandbox)
- `Alt+H` — Toggle Focus Mode (in Palette Sandbox)
- `Alt+Z` — Toggle Overlay Click-Through Lock (in Palette Sandbox)
- `Esc` — Close active drawer, popover, or palette
