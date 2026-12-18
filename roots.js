// ===== Roots of f(x) = 0 =====
// Finds where a single function crosses the x-axis inside the visible area.
// Uses the same sampling / bisection / edge / touch strategy as compare_functions.js.

let rootsFnId = null;     // id of the function whose roots we show
let rootsPoints = [];     // [{ x, y }] -> y is always 0
let rootsSig = null;      // remembers which function list the dropdown was built for

function root_eval(f, x) {
  try {
    let y = f.compiled.evaluate({ x: x });
    return (typeof y === 'number' && isFinite(y)) ? y : NaN;
  } catch (e) {
    return NaN;
  }
}

function root_bisect(f, lo, hi) {
  let flo = root_eval(f, lo);
  for (let i = 0; i < 60; i++) {
    let mid = (lo + hi) / 2;
    let fm = root_eval(f, mid);
    if (isNaN(fm)) return null;
    if (flo * fm <= 0) hi = mid;
    else { lo = mid; flo = fm; }
  }
  let x = (lo + hi) / 2;
  let y = root_eval(f, x);
  return (Math.abs(y) <= 1e-6 * Math.max(1, Math.abs(x))) ? x : null;
}

// Halve the gap to find where f starts to exist, keep it if f is ~0 there
function root_edge(f, good, bad) {
  for (let i = 0; i < 60; i++) {
    let mid = (good + bad) / 2;
    if (isNaN(root_eval(f, mid))) bad = mid;
    else good = mid;
  }
  let y = root_eval(f, good);
  return (Math.abs(y) <= 1e-6) ? good : null;
}

// Curves that just touch the axis (like x^2 at 0): find where |f| is smallest
function root_touch(f, lo, hi) {
  let g = function (x) {
    let v = root_eval(f, x);
    return isNaN(v) ? Infinity : Math.abs(v);
  };
  let r = (Math.sqrt(5) - 1) / 2;
  let c = hi - r * (hi - lo);
  let d = lo + r * (hi - lo);
  for (let i = 0; i < 60; i++) {
    if (g(c) < g(d)) hi = d; else lo = c;
    c = hi - r * (hi - lo);
    d = lo + r * (hi - lo);
  }
  let x = (lo + hi) / 2;
  return g(x) <= 1e-6 ? x : null;
}

function find_roots(f) {
  let n = Math.max(canvas.width, 200);
  let dx = (xMax - xMin) / n;
  let vals = [];
  let zeros = 0;

  for (let i = 0; i <= n; i++) {
    let v = root_eval(f, xMin + i * dx);
    vals.push(v);
    if (v === 0) zeros++;
  }
  if (zeros > n / 2) return { allZero: true, points: [] };

  let roots = [];
  for (let i = 0; i <= n; i++) {
    if (isNaN(vals[i])) continue;
    let x = xMin + i * dx;

    if (vals[i] === 0) { roots.push(x); continue; }

    // sign change -> ordinary crossing
    if (i < n && !isNaN(vals[i + 1]) && vals[i] * vals[i + 1] < 0) {
      let r = root_bisect(f, x, x + dx);
      if (r !== null) roots.push(r);
    }
    // domain edge (sqrt(x) touching 0 at the left end of its domain)
    if (i < n && isNaN(vals[i + 1])) {
      let r = root_edge(f, x, x + dx);
      if (r !== null) roots.push(r);
    }
    if (i > 0 && isNaN(vals[i - 1])) {
      let r = root_edge(f, x, x - dx);
      if (r !== null) roots.push(r);
    }
    // touch (x^2, (x-1)^2, ...)
    if (i > 0 && i < n && !isNaN(vals[i - 1]) && !isNaN(vals[i + 1]) &&
        vals[i] * vals[i - 1] > 0 && vals[i] * vals[i + 1] > 0) {
      let m = Math.abs(vals[i]);
      let L = Math.abs(vals[i - 1]);
      let R = Math.abs(vals[i + 1]);
      if (m <= L && m <= R && m < 0.5 * Math.max(L, R)) {
        let r = root_touch(f, x - dx, x + dx);
        if (r !== null) roots.push(r);
      }
    }
  }

  // sort + merge (half a pixel apart)
  roots.sort(function (a, b) { return a - b; });
  let points = [];
  for (let i = 0; i < roots.length; i++) {
    if (points.length && Math.abs(roots[i] - points[points.length - 1]) < dx * 0.5) continue;
    points.push(roots[i]);
    if (points.length >= 50) break;
  }
  return { allZero: false, points: points };
}

function find_fn(id) {
  for (let i = 0; i < myFunctions.length; i++) {
    if (myFunctions[i].id === id) return myFunctions[i];
  }
  return null;
}

function refresh_roots_options() {
  let sig = myFunctions.map(function (f) { return f.id; }).join(',');
  if (sig === rootsSig) return;
  rootsSig = sig;

  let sel = document.getElementById('rootsFn');
  let old = sel.value;
  sel.innerHTML = '';

  if (myFunctions.length === 0) {
    let o = document.createElement('option');
    o.value = '';
    o.textContent = '(no functions yet)';
    sel.appendChild(o);
    sel.disabled = true;
    document.getElementById('rootsBtn').disabled = true;
    return;
  }

  sel.disabled = false;
  document.getElementById('rootsBtn').disabled = false;
  for (let i = 0; i < myFunctions.length; i++) {
    let o = document.createElement('option');
    o.value = myFunctions[i].id;
    o.textContent = 'y = ' + myFunctions[i].expression;
    sel.appendChild(o);
  }
  for (let i = 0; i < sel.options.length; i++) {
    if (sel.options[i].value === old) { sel.value = old; break; }
  }

  // if the function we had roots for disappeared, clear the markers
  if (rootsFnId !== null && !find_fn(rootsFnId)) {
    rootsFnId = null;
    rootsPoints = [];
    document.getElementById('rootsResult').textContent = '';
  }
}

function on_find_roots() {
  let sel = document.getElementById('rootsFn');
  let id = Number(sel.value);
  let f = find_fn(id);
  if (!f) { show_message('Error: pick a function first.'); return; }

  rootsFnId = id;
  let r = find_roots(f);
  rootsPoints = r.points.map(function (x) { return { x: x, y: 0 }; });

  let out = document.getElementById('rootsResult');
  if (r.allZero) {
    out.textContent = 'y = ' + f.expression + ' is zero everywhere on the visible area.';
  } else if (rootsPoints.length === 0) {
    out.textContent = 'No roots of y = ' + f.expression + ' in the visible area.\nTry zooming out or panning.';
  } else {
    let lines = ['Roots of y = ' + f.expression + ' (' + rootsPoints.length + '):'];
    for (let i = 0; i < Math.min(rootsPoints.length, 20); i++) {
      lines.push((i + 1) + ')  x = ' + parseFloat(rootsPoints[i].x.toPrecision(8)));
    }
    if (rootsPoints.length > 20) lines.push('... and ' + (rootsPoints.length - 20) + ' more');
    out.textContent = lines.join('\n');
  }
  show_message('');
  draw();
}

function on_clear_roots() {
  rootsFnId = null;
  rootsPoints = [];
  document.getElementById('rootsResult').textContent = '';
  draw();
}

function draw_roots() {
  refresh_roots_options();
  if (rootsFnId === null || rootsPoints.length === 0) return;

  let xr = xMax - xMin;
  let showLabels = rootsPoints.length <= 12;
  ctx.font = 'bold 12px Arial';
  ctx.textAlign = 'left';
  ctx.lineJoin = 'round';

  for (let i = 0; i < rootsPoints.length; i++) {
    let p = rootsPoints[i];
    let sx = X_toScreen(p.x);
    let sy = Y_toScreen(p.y);
    if (sx < -10 || sx > canvas.width + 10 || sy < -10 || sy > canvas.height + 10) continue;

    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, 2 * Math.PI);
    ctx.fillStyle = '#ff8800';
    ctx.fill();
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (showLabels) {
      let label = 'x = ' + (Math.abs(p.x) < xr * 1e-7 ? '0' : parseFloat(p.x.toPrecision(6)));
      ctx.strokeStyle = bgColor;
      ctx.lineWidth = 3;
      ctx.strokeText(label, sx + 8, sy - 8);
      ctx.fillStyle = axisColor;
      ctx.fillText(label, sx + 8, sy - 8);
    }
  }
}

function setup_roots() {
  document.getElementById('rootsBtn').onclick = on_find_roots;
  document.getElementById('rootsClear').onclick = on_clear_roots;
}