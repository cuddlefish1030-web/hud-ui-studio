---
name: hud-floating-window
description: Design, annotate, and implement floating windows and whole-HUD interfaces with labeled visual blueprints, strict Z-layer stacks, edge docking, Mini Pill collapse, Ghost opacity, and Focus Mode. Use when designing HUD overlays, draggable panels, Picture-in-Picture widgets, or workspace copilots.
---

# HUD & Floating Window UI/UX Design Workflow

Follow this structured workflow whenever designing or coding a floating window or full-screen HUD interface.

## 1. Produce a Visual Label Anatomy First

Before writing layout code for complex HUDs, render an annotated visual diagram (e.g., via Generative UI inline SVG or Stitch canvas) labeling every spatial zone and its Z-layer:

1. **Top Command / Telemetry Pill (`z:100`)** — Global search/command (`⌘K`), active status, or live telemetry.
2. **Left Edge Tool Rail / Passive Feed (`z:100`–`z:150`)** — High-frequency tools anchored to the rim.
3. **Protected Center Focus Stage (`z:0`)** — Keep `55–65%` of the central viewport clear of persistent chrome.
4. **Bottom Quick Dock / Hotkey Strip (`z:100`)** — Mode switches, Pin/Ghost toggles, and `Alt+H` Focus shortcut.
5. **Top-Right Toast Stack (`z:300`)** — Transient alerts in a `pointer-events: none` stack wrapper.
6. **Primary Floating Window (`z:200`–`z:210`)** — Draggable, resizable panel with Pin, Ghost opacity, Mini Pill, and Edge Dock states.
7. **Mini PiP / Live Status Pill (`z:200`)** — Compact secondary corner chip (timer, call, voice, or camera).
8. **Safe Clamping Rim (`12–16px` inset)** — Viewport clamping boundary across window resize and multi-monitor shifts.

## 2. Floating Window State Machine

Support three coordinated states with state persistence (`localStorage` or app preferences):

- **Expanded Panel**: `36–40px` draggable title bar, focused single-purpose body, sticky footer, corner resize grip (`>= 16×16px`), min/max bounds.
- **Mini Pill**: Collapses to a corner chip with live status pulse; distinguish clicks (`< 4px` pointer delta) to restore exact previous bounds vs. drags (`>= 4px`) to reposition.
- **Edge Dock**: Dragging within `20–28px` of left/right viewport edges shows a translucent magnetic preview and snaps flush with a reachable peek pull-tab.

## 3. Non-Intrusive Interaction Mechanics

- **Pin on Top vs. Normal Stacking**: Explicit visual accent when pinned.
- **Ghost Opacity (`45%` unfocused)**: Dim floating windows on blur so content underneath stays legible; restore `100%` smoothly on hover/focus.
- **Click-Through Lock (`Alt+Z`)**: For overlays and game HUDs, apply `pointer-events: none` across HUD elements while locked and expose a single hotkey to unlock editing.
- **Focus Mode (`Alt+H`)**: Collapse top bar to a slim notch, slide edge rails to a peek tab, and dim pinned panels without discarding active state.

## 4. Pairing With Design Plugins

- Use **Stitch Design** (Google's Gemini UI canvas plugin) to iterate visually on themes, glassmorphism, and typography before exporting code.
- Use **Mobbin** to benchmark real-world floating palettes, PiP players, and command bars before finalizing micro-interactions.
