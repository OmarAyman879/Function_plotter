# 📈 Interactive Function Plotter

A clean, dependency-light **browser-based function plotter** — plot `y = f(x)`, compare curves, find roots, differentiate, annotate, and export your graph as a PNG. No build step, no framework: plain HTML, CSS, and vanilla JavaScript with [math.js](https://mathjs.org/) for parsing.

![HTML](https://img.shields.io/badge/HTML5-orange?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-blue?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-yellow?logo=javascript&logoColor=black)
![math.js](https://img.shields.io/badge/math.js-12.4.1-red)

---

## 🚀 Quick start

1. Clone or download the repository.
2. Open **`index.html`** in any modern browser (Chrome, Firefox, Edge, Safari).

That's it — no installation, no build step. You only need an internet connection the first time, because **math.js is loaded from a CDN**.

> 💡 **Tip:** For the smoothest experience, serve the folder with a local server (e.g. `npx serve` or VS Code's *Live Server*) — everything works from `file://` too, but a server avoids any browser quirks.

---

## ✨ Features

### 📊 Plotting
- **Type any expression** — `x^2`, `sin(x)`, `1/x`, `e^x`, `log(x)`, `sqrt(x)`, `abs(x)`, `tan(x)` and more.
- **Live validation** with helpful messages: catches typos like `sinx` (suggests `sin(x)`), undefined symbols, missing parentheses, accidental `x = 3`, and duplicate entries.
- **Preset equations** dropdown for the most common functions.
- **Colored curves** so multiple functions are easy to tell apart.
- **Adaptive grid & tick labels** — spacing automatically switches between `1, 2, 5 × 10ⁿ` as you zoom.
- **Smart discontinuity handling** — asymptotes (`tan`, `1/x`) are broken cleanly instead of being drawn as vertical lines.
- **Domain awareness** — `sqrt(x)` and `log(x)` only render where they exist.

### 🔍 Navigation
- **Scroll to zoom** around the cursor.
- **Drag to pan** — mouse or touch.
- **Zoom buttons** and **Reset view** (return to `[-10, 10]`).
- **Hover coordinates** — a floating label tracks `(x, y)` under the pointer.

### 🌗 Appearance
- **Day / Night mode** toggle — theme colors live in CSS variables, canvas colors switch too.
- **Grid on/off** checkbox.

### 🧮 Math tools
| Tool | What it does |
|------|--------------|
| **Compare functions** | Pick two functions A and B → finds every point where `A(x) = B(x)` in the visible area. Marks them on the graph and lists their coordinates. Handles crossings, touches (`x²` vs `0`), domain edges, and ignores fake "jumps" like the gap in `1/x`. |
| **Find roots** | Finds where a single function crosses the x-axis (`f(x) = 0`). Uses bisection, domain-edge detection, and a golden-section search for touchpoints. |
| **Derivative** | Computes the **n-th derivative** (1–10) at an optional point. Adds the derivative to the function list, evaluates the slope, and draws the tangent line for the first derivative. Falls back to a numeric estimate for functions math.js can't differentiate symbolically (e.g. `abs(x)`). |

### ✏️ Annotations
- **Add text** — click anywhere to place a label.
- **Add point** — click near a curve to drop a named point on it (it snaps to the curve).
- **Add line** — click two points to draw a straight line. While the grid is on, points snap to round numbers, making vertical (`x = 3`) and horizontal (`y = 2`) lines easy. Lines display their equation (`y = 2x + 1`, `x = 3`, …).
- **Esc** cancels the active tool. Dragging still pans.

### 💾 Export
- **Export as PNG** — one click, saves the current view (with opaque background, so it looks right in any viewer).

---

## 🖥️ Usage guide

### Adding a function
```
sin(x) * e^(-x/5)      ✅  works
2*x + 1                ✅  works
x^2 - 3x + 2           ✅  works
sinx                   ❌  → "sin needs parentheses. Try sin(x)."
x = 3                  ❌  → "type only the right side … For vertical lines use the Add line tool."
```

**Supported functions** (from math.js):
`sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `sinh`, `cosh`, `tanh`, `sqrt`, `cbrt`, `abs`, `exp`, `log` (natural), `log10`, `log2`, `floor`, `ceil`, `round`, `sign`, `factorial`, `gamma`.
Constants like `pi`, `e` and scientific notation (`1e3`, `2.5e-4`) work as expected.

### Finding intersections
1. Add at least two functions.
2. Open **Compare functions**, pick A and B.
3. Click **Compare** — yellow markers appear, and the result box lists each meeting point.

### Finding roots
1. Add a function.
2. Open **Roots (f(x) = 0)**, select the function.
3. Click **Find roots** — orange markers appear where `f(x) = 0` in the current view.

> Zooming or panning **recomputes** the results automatically, so you can explore around a solution.

### Taking a derivative
1. Add a function (e.g. `x^3`).
2. Open **Derivative**, select it.
3. *(Optional)* enter a point — a number like `2` or an expression like `pi/2`.
4. Click **Differentiate**.

The exact derivative is added to the function list (drawn as a new curve), and if you gave a point, you'll get:
- `f(x₀)` and `f⁽ⁿ⁾(x₀)` values
- for `n = 1`, the tangent line is drawn through the point

---

## 📁 Project structure

The code is intentionally split into small, single-purpose files. Each file is loaded via `<script>` in `index.html`; **globals are shared** across them (see the *Global state* block in `index.html`).

```
.
├── index.html              # Page layout + script loading order + global state
├── style.css               # All styling (day/night themes via CSS variables)
│
├── ── Coordinate conversion ──────────────────────────────
│   ├── toMathX.js          # screen pixel x  → math x
│   ├── X_toScreen.js       # math x          → screen pixel
│   └── Y-toScreeny.js      # math y          → screen pixel (flipped)
│
├── ── Drawing ────────────────────────────────────────────
│   ├── ticks.js            # nice_step(), format_tick()
│   ├── draw_grid.js        # grid lines
│   ├── draw_axes.js        # axes + tick labels
│   ├── draw_function.js    # one curve, with discontinuity handling
│   └── draw.js             # master draw(): grid → axes → functions → overlays
│
├── ── Function management ────────────────────────────────
│   ├── show_message.js     # status/error text under the input
│   ├── add_function.js     # parse, validate, compile, register
│   ├── remove_function.js  # remove by id
│   └── draw_list.js        # render the sidebar function list
│
├── ── UI events ──────────────────────────────────────────
│   ├── clicking_add.js     # "Add" button / Enter key
│   ├── on_preset_change.js # preset dropdown
│   ├── on_grid_toggle.js   # grid checkbox
│   ├── on_theme_toggle.js  # day/night mode
│   ├── resize_canvas.js    # keep canvas size in sync
│   ├── zoom_pan.js         # wheel zoom, drag pan, zoom buttons
│   ├── compare_functions.js# intersections of two functions
│   ├── derivative.js       # n-th derivative + tangent line
│   ├── roots.js            # f(x) = 0 finder
│   ├── annotations.js      # text labels + named points + tool state
│   ├── lines.js            # click-two-points custom lines (with snap)
│   ├── hover.js            # hover coordinates tooltip
│   └── export.js           # PNG export
│
└── start.js                # init canvas, bind inputs, first draw
```

### Load order matters
`index.html` loads the scripts in dependency order:
`global state → coordinate helpers → drawing → function management → UI events → start.js`.
Nothing runs on load except `window.onload`, which wires everything up and calls `start()`.

---

## 🧠 Technical notes

### The view is just four numbers
The visible window is defined by **`xMin`, `xMax`, `yMin`, `yMax`**. Zooming and panning simply modify these and redraw. All drawing code goes through the coordinate converters (`toMathX`, `X_toScreen`, `Y_toScreen`), so the math never needs to care about pixel size.

### Adaptive tick spacing
`nice_step(range)` picks a spacing from `{1, 2, 5} × 10ⁿ` so roughly 10 grid lines fit the range — `0.2` when zoomed in, `200` when zoomed out.

### Root / intersection finding
Numerical methods over one sample per pixel column:
- **Sign change** → bisection.
- **Domain edge** (e.g. `sqrt(x)` starting at 0) → halving the gap to the domain boundary, then checking `|f| ≈ 0`.
- **Touching without crossing** (e.g. `x²` at 0) → golden-section search for a local minimum of `|f|`.
- **Fake jumps** (`1/x`, `tan`) → discarded by verifying `|f| ≈ 0` at the candidate.

Results are merged within half a pixel and capped at 50 points to keep things responsive.

### Symbolic differentiation
For the derivative tool, math.js's `math.derivative(node, 'x')` is applied `order` times. If symbolic differentiation fails (e.g. `abs(x)`), the tool falls back to a **numeric central difference** (valid up to order 4).

### Canvas sizing
The canvas is sized to its CSS box (`canvas.clientWidth/Height`) on load and on every `resize`. Redraws are coalesced with `requestAnimationFrame` while dragging.

---

## 🗺️ Roadmap ideas

- [ ] Save / load function sets (localStorage or JSON import/export)
- [ ] Parametric and polar plots
- [ ] Shaded areas between curves (integration)
- [ ] Curve fitting from data points
- [ ] Math keyboard for mobile input

*PRs are welcome!*

---

## 🛠️ Built with

- **[math.js](https://mathjs.org/)** — expression parsing, symbolic derivatives, evaluation
- **HTML5 `<canvas>`** — rendering
- **CSS custom properties** — theming

---

## 📄 License

This project is available under the **MIT License** — see the `LICENSE` file for details (or add one if it's missing).

---

## 🙏 Credits

Built as a lightweight, dependency-free alternative to heavyweight plotting libraries. Inspired by the many interactive graph tools out there — but small enough to read end-to-end in an afternoon.

---

<p align="center">
  <b>Happy plotting! 📈</b><br>
  <sub>If this saved you time, consider giving it a ⭐</sub>
</p>
