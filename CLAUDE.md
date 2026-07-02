# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository

**GitHub:** https://github.com/karanrp813/ClaudeCodeTest
**Branch:** `master`

### Git workflow — mandatory

Commit and push to `origin/master` after every meaningful unit of work — a completed feature, a bug fix, a refactor, or any logical stopping point. Never leave a session with uncommitted changes.

Each commit should be scoped to one change (don't bundle unrelated edits). Use this format:

```
Short imperative summary (50 chars or less)

Optional body explaining what changed and why.
Bullet points are fine for multiple items.
```

Examples of good messages: `Fix rocket explosion not triggering screen shake`, `Add enemy HP bars above all enemy types`, `Refactor wave spawning to use shuffled queue`.

Push immediately after every commit:
```bash
git add <files>
git commit -m "..."
git push origin master
```

The user relies on GitHub to revert to any previous state, so a complete history of small, clean commits is more valuable than one large commit at the end.

## Running the Projects

Neither project has a build step. Both use plain HTML/CSS/JS.

**Shooter game** — requires an HTTP server (ES Modules don't work over `file://`):
```bash
cd shooter
python -m http.server 8080
# then open http://localhost:8080
```

**Tic Tac Toe** — can be opened directly in a browser (`tictactoe.html`).

## Shooter Game Architecture (`shooter/`)

The game is a single-canvas loop with no framework and no bundler. All files are ES Modules loaded via `<script type="module">`.

**Entry point:** `main.js` → instantiates `Game` and calls `game.start()`.

**Core orchestrator:** `src/game.js` — owns the state machine, the `requestAnimationFrame` loop, and all system references. This is the file to read first for any new feature. Update order each frame:

```
player.update → weaponSystem.update → bulletManager.update (onKill/onHit callbacks)
→ enemyManager.update → screen shake check → levelManager.update → particles.update
```

**State machine** (in `game.js`): `MENU → PLAYING → WAVE_COMPLETE → PLAYING` or `→ LEVEL_COMPLETE → PLAYING` or `→ GAME_OVER / GAME_WON → MENU`. Transitions happen in `_update()`; rendering switches on `this.state` in `_draw()`.

**Coordinate system:** Logical 800×600. The canvas is CSS-scaled to fill the viewport; mouse coordinates are divided by `this._scale` in `InputHandler`. All game logic uses logical pixels.

**Key design patterns:**
- Collision is circle-circle (`distance(a, b) < a.radius + b.radius`) throughout — no AABB.
- Kills are tracked via an `onKill(enemy)` callback passed into `bulletManager.update()`; hits via `onHit()`. Do not add kill/score logic elsewhere.
- `player.hitThisFrame` is set in `Player.takeDamage()` and checked in `game.js` after all damage sources run (enemies + bullets), then reset by `player.update()` at the start of the next frame.
- Weapon unlock thresholds live in `WEAPON_LIST` inside `weapon.js` (`unlockScore` field). Score-based unlocks are checked each frame in `WeaponSystem.checkUnlocks()`.
- Wave spawning pauses while `levelManager.waveBannerTimer > 0` — this is the natural inter-wave gap, not a separate game state.

**Draw layer order** (back to front): background grid → particles → enemies → player → bullets → vignette/scanlines → HUD → crosshair → UI overlays.

## Tic Tac Toe (`tictactoe.html`)

Single self-contained HTML file. All logic is inline `<script>`. Two modes: 2-player and vs CPU (Easy/Medium/Hard). Hard uses minimax. Score persists across rounds in JS variables (not localStorage).
