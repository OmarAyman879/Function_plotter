// ===== Function comparator =====
// The user picks two functions A and B. We find where they meet (A(x) = B(x)) inside the
// visible area, mark those points on the graph and list their coordinates.
// It is recomputed on every redraw, so zooming and panning update the result.

let compareIds = { a: null, b: null };   // ids of the two functions being compared
let compareSig = null;                   // remembers which functions the dropdowns were built for
let compareText = '';                    // last text shown in the result box

// y value of a function at x, or NaN if undefined there (sqrt(-1), 1/0, ...)
function eval_at(f, x){
  try{
    let y = f.compiled.evaluate({ x: x });
    return (typeof y === 'number' && isFinite(y)) ? y : NaN;
  } catch (error){
    return NaN;
  }
}

function find_function(id){
  for (let i = 0; i < myFunctions.length; i++){
    if (myFunctions[i].id === id) return myFunctions[i];
  }
  return null;
}

// Is |A(x) - B(x)| tiny compared to the values themselves?
function is_root(fa, fb, x){
  let a = eval_at(fa, x);
  let b = eval_at(fb, x);
  if (isNaN(a) || isNaN(b)) return false;
  return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
}

// A(x) - B(x) changes sign between lo and hi: narrow it down by halving the interval
function bisect(fa, fb, lo, hi){
  let dlo = eval_at(fa, lo) - eval_at(fb, lo);
  for (let i = 0; i < 50; i++){
    let mid = (lo + hi) / 2;
    let dm = eval_at(fa, mid) - eval_at(fb, mid);
    if (isNaN(dm)) return null;
    if (dlo * dm <= 0) hi = mid;
    else { lo = mid; dlo = dm; }
  }
  let x = (lo + hi) / 2;
  // A jump (like the gap in 1/x) also changes sign but is not a real meeting point
  return is_root(fa, fb, x) ? x : null;
}

// `good` is a point where both functions exist, `bad` is a neighbour where one does not.
// Halve the gap to find where they start to exist, and keep it if the curves meet there.
function find_domain_edge(fa, fb, good, bad){
  for (let i = 0; i < 50; i++){
    let mid = (good + bad) / 2;
    let d = eval_at(fa, mid) - eval_at(fb, mid);
    if (isNaN(d)) bad = mid; else good = mid;
  }
  return is_root(fa, fb, good) ? good : null;
}

// The curves touch without crossing (like x^2 and y = 0): find where |A - B| is smallest
function refine_touch(fa, fb, lo, hi){
  let g = function(x){
    let d = eval_at(fa, x) - eval_at(fb, x);
    return isNaN(d) ? Infinity : Math.abs(d);
  };
  let r = (Math.sqrt(5) - 1) / 2;
  let c = hi - r * (hi - lo);
  let d = lo + r * (hi - lo);
  for (let i = 0; i < 60; i++){
    if (g(c) < g(d)) hi = d; else lo = c;
    c = hi - r * (hi - lo);
    d = lo + r * (hi - lo);
  }
  let x = (lo + hi) / 2;
  return is_root(fa, fb, x) ? x : null;
}

// Find the meeting points of two functions over the visible x range
function find_intersections(fa, fb){
  let n = Math.max(canvas.width, 200);       // one sample per pixel column
  let dx = (xMax - xMin) / n;
  let d = [];
  let zeros = 0;

  for (let i = 0; i <= n; i++){
    let x = xMin + i * dx;
    let a = eval_at(fa, x);
    let b = eval_at(fb, x);
    d.push((isNaN(a) || isNaN(b)) ? NaN : a - b);
    if (d[i] === 0) zeros++;
  }

  if (zeros > n / 2) return { identical: true, points: [] };

  let roots = [];
  for (let i = 0; i <= n; i++){
    if (isNaN(d[i])) continue;
    let x = xMin + i * dx;

    if (d[i] === 0){
      roots.push(x);                                         // sample landed exactly on a meeting point
      continue;
    }

    // The difference changes sign between this sample and the next one
    if (i < n && !isNaN(d[i + 1]) && d[i] * d[i + 1] < 0){
      let r = bisect(fa, fb, x, x + dx);
      if (r !== null) roots.push(r);
    }

    // Right next to a gap in the domain (like sqrt(x) starting at 0): the meeting point can be
    // exactly where the curve begins, so find that edge and check it
    if (i < n && isNaN(d[i + 1])){
      let r = find_domain_edge(fa, fb, x, x + dx);
      if (r !== null) roots.push(r);
    }
    if (i > 0 && isNaN(d[i - 1])){
      let r = find_domain_edge(fa, fb, x, x - dx);
      if (r !== null) roots.push(r);
    }

    // Same sign on both sides but clearly dipping toward zero: the curves may just touch
    if (i > 0 && i < n && !isNaN(d[i - 1]) && !isNaN(d[i + 1])
        && d[i] * d[i - 1] > 0 && d[i] * d[i + 1] > 0){
      let m = Math.abs(d[i]);
      let left = Math.abs(d[i - 1]);
      let right = Math.abs(d[i + 1]);
      if (m <= left && m <= right && m < 0.5 * Math.max(left, right)){
        let r = refine_touch(fa, fb, x - dx, x + dx);
        if (r !== null) roots.push(r);
      }
    }
  }

  // Sort, merge points closer than half a pixel, cap the count
  roots.sort(function(p, q){ return p - q; });
  let points = [];
  for (let i = 0; i < roots.length; i++){
    if (points.length > 0 && Math.abs(roots[i] - points[points.length - 1].x) < dx * 0.5) continue;
    points.push({ x: roots[i], y: eval_at(fa, roots[i]) });
    if (points.length >= 50) break;
  }
  return { identical: false, points: points };
}

// Number -> short text, with tiny values snapped to 0 (so (0, 0) doesn't show as 1e-17)
function format_value(v, range, digits){
  if (Math.abs(v) < range * 1e-7) return '0';
  return String(parseFloat(v.toPrecision(digits)));
}

// Fill the two dropdowns. B never lists the function chosen in A, so the same function
// can't be compared with itself. With fewer than two functions both are disabled placeholders.
function rebuild_compare_options(){
  let selA = document.getElementById('cmpA');
  let selB = document.getElementById('cmpB');
  let oldA = selA.value;
  let oldB = selB.value;

  let add_option = function(sel, value, text){
    let opt = document.createElement('option');
    opt.value = value;
    opt.textContent = text;
    sel.appendChild(opt);
  };
  let has = function(sel, v){
    return Array.prototype.some.call(sel.options, function(o){ return o.value === v; });
  };

  selA.innerHTML = '';
  selB.innerHTML = '';

  if (myFunctions.length < 2){
    add_option(selA, '', myFunctions.length === 0 ? '(no functions yet)' : '(add a 2nd function)');
    add_option(selB, '', '(add a 2nd function)');
    selA.disabled = true;
    selB.disabled = true;
    return;
  }

  selA.disabled = false;
  selB.disabled = false;

  // A: every function (keep the old choice if it still exists)
  for (let i = 0; i < myFunctions.length; i++){
    add_option(selA, myFunctions[i].id, 'y = ' + myFunctions[i].expression);
  }
  if (has(selA, oldA)) selA.value = oldA;

  // B: every function except the one chosen in A
  for (let i = 0; i < myFunctions.length; i++){
    if (String(myFunctions[i].id) === selA.value) continue;
    add_option(selB, myFunctions[i].id, 'y = ' + myFunctions[i].expression);
  }
  if (has(selB, oldB)) selB.value = oldB;
}

// Rebuild the dropdowns when functions were added or removed
function refresh_compare_ui(){
  let sig = myFunctions.map(function(f){ return f.id; }).join(',');
  if (sig === compareSig) return;
  compareSig = sig;

  rebuild_compare_options();

  // If a compared function was removed, stop comparing
  if ((compareIds.a !== null && !find_function(compareIds.a)) ||
      (compareIds.b !== null && !find_function(compareIds.b))){
    compareIds = { a: null, b: null };
  }

  document.getElementById('cmpBtn').disabled = myFunctions.length < 2;
  document.getElementById('cmpHint').style.display = myFunctions.length < 2 ? 'block' : 'none';
}

function set_compare_text(text){
  if (text === compareText) return;           // avoid touching the page on every frame
  compareText = text;
  document.getElementById('cmpResult').textContent = text;
}

// Called at the end of draw(): marks the meeting points and fills the result box
function draw_compare(){
  refresh_compare_ui();

  let fa = compareIds.a === null ? null : find_function(compareIds.a);
  let fb = compareIds.b === null ? null : find_function(compareIds.b);
  if (!fa || !fb){
    set_compare_text('');
    return;
  }

  let result = find_intersections(fa, fb);
  let title = 'y = ' + fa.expression + '  vs  y = ' + fb.expression + '\n';

  if (result.identical){
    set_compare_text(title + 'These two functions are identical.');
    return;
  }
  if (result.points.length === 0){
    set_compare_text(title + 'They do not meet in the visible area. Try zooming out or panning.');
    return;
  }

  let xr = xMax - xMin;
  let yr = yMax - yMin;

  // Markers (and coordinate labels when there are only a few)
  let showLabels = result.points.length <= 8;
  ctx.font = 'bold 12px Arial';
  ctx.textAlign = 'left';
  ctx.lineJoin = 'round';

  for (let i = 0; i < result.points.length; i++){
    let p = result.points[i];
    let sx = X_toScreen(p.x);
    let sy = Y_toScreen(p.y);
    if (sx < -10 || sx > canvas.width + 10 || sy < -10 || sy > canvas.height + 10) continue;

    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffd400';
    ctx.fill();
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (showLabels){
      let label = '(' + format_value(p.x, xr, 4) + ', ' + format_value(p.y, yr, 4) + ')';
      ctx.strokeStyle = bgColor;
      ctx.lineWidth = 3;
      ctx.strokeText(label, sx + 8, sy - 8);
      ctx.fillStyle = axisColor;
      ctx.fillText(label, sx + 8, sy - 8);
    }
  }

  // Result box text
  let lines = [];
  let shown = Math.min(result.points.length, 12);
  for (let i = 0; i < shown; i++){
    let p = result.points[i];
    lines.push((i + 1) + ')  x = ' + format_value(p.x, xr, 6) + ',  y = ' + format_value(p.y, yr, 6));
  }
  if (result.points.length > shown) lines.push('... and ' + (result.points.length - shown) + ' more');
  set_compare_text(title + 'Meet at ' + result.points.length + ' point' +
                   (result.points.length === 1 ? '' : 's') + ':\n' + lines.join('\n'));
}

// Buttons
function on_compare_click(){
  let a = Number(document.getElementById('cmpA').value);
  let b = Number(document.getElementById('cmpB').value);

  if (!find_function(a) || !find_function(b)){
    show_message('Error: add at least two functions to compare.');
    return;
  }
  if (a === b){
    show_message('Error: pick two different functions.');
    return;
  }

  show_message('');
  compareIds = { a: a, b: b };
  draw();
}

function on_compare_clear(){
  compareIds = { a: null, b: null };
  draw();
}

// Connect the buttons (called once from index.html)
function setup_compare(){
  document.getElementById('cmpA').onchange = rebuild_compare_options;   // B drops A's function
  document.getElementById('cmpBtn').onclick = on_compare_click;
  document.getElementById('cmpClear').onclick = on_compare_clear;
}
