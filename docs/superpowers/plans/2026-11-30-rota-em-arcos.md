# Rota em arcos Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the straight-then-sharp-turn boat route with continuous arcs, with each marker at the outer tip of its arc.

**Architecture:** The route stays a fixed SVG path, the same `d` on `#route`, `#wakeGlow` and `#wake` in `site-tela-cheia.html`. It is made only of cubic Béziers between marker tips. The tips have a vertical tangent. Spacing and map height change together, and all the code that reads them follows. `tests/rota-check.js` grows from a report into a pass/fail check.

**Tech Stack:** Static HTML/SVG/JS, served by `python -m http.server 5517` (launch config "esbocos"), checked in the built-in browser.

**Spec:** `docs/superpowers/specs/2026-11-30-rota-em-arcos-design.md`

## Global Constraints
- Markers stay at x=180 (01, 03) and x=820 (02). Each is the outermost point of its arc.
- No straight segments in the route. The only exception is the final `L500,<END_Y>` into the sand.
- Spacing between markers is about 1500 map units. The exact value is whatever the test passes with, as small as possible.
- Viewports to check: 375×812, 768×1024, 900×700, 1280×720, 1366×768, 1920×1080, 2560×1440.
- Not a git repo. "Commit" steps are replaced by saving and re-running the check.

## Review Focus
1. Tall, wide screens (2560×1440), where the card is ~905px tall. The arc must clear the card top and bottom. Covered by `hits===0` at 2560.
2. Tablet portrait (768×1024), where the end-of-scroll boat drop (`extra`) must still land on the sand with a longer map. Covered by the `end` check at 768.
3. Narrow desktop (900×700). The arc's outer reach must not cover the 01/02/03 dots at the left. Covered by `xRange` in [150, 850].
4. Mobile viewBox `80 0 840 H`. The marker tips at 180/820 must stay inside the frame. Covered by `xRange` plus `boatOnPin` at 375.
5. Dolphin and vignette code reads the map height. A missed `4300` would clip dolphins or the vignette. Covered by a grep step for the old height.

---

### Task 1: Make rota-check a pass/fail test with shape assertions

**Files:**
- Modify: `tests/rota-check.js`

**Interfaces:**
- Produces: `window.__rota = {pass:boolean, fails:string[], hits, stops, end, hscroll, shape}`, where `shape = {straightRuns:number, maxTurnDeg:number, xRange:[min,max], tipsOutermost:boolean}`.

- [ ] **Step 1: Add assertions (all in map units, sampled every 5 units of path length on `#route`, ignoring the last 80 units):**
  - `straightRuns === 0`. A straight run is ≥120 units of length over which the heading changes less than 0.5°.
  - `maxTurnDeg <= 4`. This is the largest heading change between consecutive samples. It means no abrupt turns.
  - `xRange[0] >= 150 && xRange[1] <= 850`.
  - `tipsOutermost`: for each `.pin`, there is a route point within 3 units of (cx, cy). Within ±400 units of y around it, no route point goes further outward. For left pins that means x < cx−3; for right pins, x > cx+3.
  - The existing checks become assertions:
    - `hits === 0`;
    - every `stops[i].boatOnPin <= 2 && cardInView`;
    - `!hscroll`;
    - at the end, the boat's bottom is ≥ the shore's top.
  - Set `pass = fails.length === 0`.
- [ ] **Step 2: Run on the current page at 1280×720.** Expected: `pass:false`, with `straightRuns > 0` (the current L segments).

### Task 2: New arc route and spacing

**Files:**
- Modify: `site-tela-cheia.html`. This covers the route `d` (3 paths), the map/boatLayer viewBox height, `.seafill` and `#vigRect` height, the pin and card `data-y`/`cy`/text `y`, `END_Y`, the swell loop limit, `geom()` viewBox strings, the `endY` formula and the `getView` clamp.
- Update: `docs/superpowers/specs/2026-11-30-rota-em-arcos-design.md` with the final spacing.

**Interfaces:**
- Consumes: `window.__rota` from Task 1.

- [ ] **Step 1: Write the route.**
  - With spacing `S`, the pins are at y `P1=START+?`, `P2=P1+S`, `P3=P2+S`.
  - The map height is `H = P3 + 800`, and `END_Y = H + 35`.
  - Between tips, use one cubic each: `C<xa>,<ya+S*c> <xb>,<yb−S*c> <xb>,<yb>`, with the tangent control points vertical at the tips, so the first control point is `(xa, ya+S*c)`. Start with c≈0.5 and tune it.
  - Entry: from `M500,470` to the first tip, one cubic arriving vertically.
  - Exit: from P3, one cubic arriving at `(500,H−40)`, then `L500,END_Y`.
  - Start with `S=1500`, `P1=1200`.
- [ ] **Step 2: Replace every old map-height constant (4300/4335) with H and END_Y.** Run Grep for `4300|4335`. Expected: no matches.
- [ ] **Step 3: Run rota-check at all 7 viewports.** Expected: `pass:true` at each. If there are hits at 2560 or 1920, raise `S` by 100 and repeat. If everything passes, try `S−100` once and keep the smallest `S` that passes.
- [ ] **Step 4: Take screenshots at 1280×720, at stop 01 and mid-crossing.** Expected: a smooth arc that bows out to the marker, like the user's sketch. Also check that the console has no errors.
- [ ] **Step 5: Write the final S, c and H into the spec's "Como fica" section.**
