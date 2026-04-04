# Seesaw Simulation

A physics-based seesaw simulation built with vanilla HTML, CSS, and JavaScript — no frameworks, no libraries.

## What it does

Click anywhere on the plank to drop a weighted object. The seesaw calculates torque on each side and tilts accordingly. Objects persist across page refreshes, and a reset button clears everything back to zero.

## How I approached it

I broke the project into five incremental phases, each committed separately:

1. **Static layout** — HTML/CSS skeleton, just the visual structure
2. **Physics engine** — torque and angle calculations, data model, state management
3. **Interaction** — click handler, object creation, DOM rendering
4. **Animation** — smooth plank rotation via CSS transitions, drop animation with `@keyframes`
5. **Persistence** — `localStorage` save/load, reset button, full initialization flow

This phased approach helped me keep each piece focused and testable before moving on.

## Core mechanics

The balance calculation is straightforward: torque = weight × distance from pivot. The angle of the plank is derived from the difference between left and right torques, clamped to ±30°.

```js
function calculateAngle(leftTorque, rightTorque) {
    let angle = (rightTorque - leftTorque) / TORQUE_DIVISOR;
    return Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, angle));
}
```

## Tech

Vanilla JS (ES5-style for clarity), CSS transitions for animation, `localStorage` for persistence. No build tools, no dependencies.
