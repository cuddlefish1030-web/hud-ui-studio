# HUD & Floating Window UI/UX Rules

- **Protect the Central Stage (`z:0`)**: Never spawn persistent floating windows over the central focus area or sightline; default to the right or bottom-right safe quadrant.
- **Clamp Every Floating Coordinate**: Enforce a `12–16px` safe viewport margin during drag, resize, and viewport resize events so floating windows never become unreachable off-screen.
- **Enforce Clean Z-Layers**: Keep Perimeter HUD at `z:100`, Floating Windows & PiP at `z:200–210`, Toasts at `z:300` (with `pointer-events: none` wrapper), and Global Modals (`⌘K`) at `z:400`.
- **Click vs. Drag Threshold**: Treat pointer movement `< 4px` on collapsed Mini Pills as an expand click and `>= 4px` as a drag move.
- **Non-Destructive Escape**: Make `Esc` step down predictably (close command palette -> collapse panel to Mini Pill) instead of discarding unsaved work.
- **Visual Labels Before Code**: When proposing a new HUD architecture, present an annotated spatial diagram with numbered zone labels first.
