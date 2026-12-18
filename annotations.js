// ===== Text annotations and named points on the graph =====

let textAnnotations = [];   // { id, x, y, text }
let namedPoints = [];       // { id, x, y, label, color }
let activeTool = null;      // null | 'text' | 'point'
let toolDown = null;        // screen position of mousedown (to ignore drags)
let nextPointNum = 1;

function screen_to_math_y(sy) {
  return yMax - (sy / canvas.height) * (yMax - yMin);
}

// ---- Tool state ----
function set_tool(tool) {
  if (activeTool === tool) tool = null;             // clicking again toggles off
  activeTool = tool;
  document.getElementById('textToolBtn').classList.toggle('active', activeTool === 'text');
  document.getElementById('pointToolBtn').classList.toggle('active', activeTool === 'point');
  document.getElementById('lineToolBtn').classList.toggle('active', activeTool === 'line');
  canvas.classList.toggle('tool-active', activeTool !== null);
  reset_line_tool();                                // forget a half-drawn line (lines.js)
  draw();                                           // remove the preview if there was one
}

// ---- Click handling ----
function handle_tool_click(sx, sy) {
  if (activeTool === 'line') {
    handle_line_click(sx, sy);                      // two clicks make a line (lines.js)
    return;
  }

  if (activeTool === 'text') {
    let text = prompt('Text to place on the graph:');
    if (text === null) return;
    text = text.trim();
    if (!text) return;
    textAnnotations.push({
      id: Date.now() + Math.random(),
      x: toMathX(sx),
      y: screen_to_math_y(sy),
      text: text
    });
    draw();
    return;
  }

  if (activeTool === 'point') {
    // find the function whose curve is closest to the click at this x
    let x = toMathX(sx);
    let best = null, bestDist = Infinity;
    for (let i = 0; i < myFunctions.length; i++) {
      let f = myFunctions[i];
      let y;
      try { y = f.compiled.evaluate({ x: x }); } catch (e) { y = NaN; }
      if (typeof y !== 'number' || !isFinite(y)) continue;
      let d = Math.abs(Y_toScreen(y) - sy);
      if (d < bestDist) { bestDist = d; best = { f: f, y: y }; }
    }
    if (!best || bestDist > 30) {
      show_message('Error: click closer to a function curve.');
      return;
    }

    let name = prompt('Name this point:', 'P' + nextPointNum);
    if (name === null) return;
    name = name.trim();
    if (!name) name = 'P' + nextPointNum;
    nextPointNum++;

    namedPoints.push({
      id: Date.now() + Math.random(),
      x: x, y: best.y,
      label: name,
      color: best.f.color
    });
    show_message('');
    draw();
  }
}

function setup_tools() {
  document.getElementById('textToolBtn').onclick = function () { set_tool('text'); };
  document.getElementById('pointToolBtn').onclick = function () { set_tool('point'); };
  document.getElementById('textClearBtn').onclick = function () { textAnnotations = []; draw(); };
  document.getElementById('pointClearBtn').onclick = function () {
    namedPoints = [];
    nextPointNum = 1;
    draw();
  };

  canvas.addEventListener('mousedown', function (e) {
    let rect = canvas.getBoundingClientRect();
    toolDown = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  });

  canvas.addEventListener('click', function (e) {
    if (!activeTool) return;
    let rect = canvas.getBoundingClientRect();
    let sx = e.clientX - rect.left;
    let sy = e.clientY - rect.top;
    // ignore drags (so panning doesn't drop annotations)
    if (toolDown && Math.hypot(sx - toolDown.x, sy - toolDown.y) > 5) return;
    handle_tool_click(sx, sy);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && activeTool) set_tool(null);
  });
}

// ---- Drawing ----
function draw_text_annotations() {
  ctx.font = 'bold 14px Arial';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  for (let i = 0; i < textAnnotations.length; i++) {
    let a = textAnnotations[i];
    let sx = X_toScreen(a.x);
    let sy = Y_toScreen(a.y);
    if (sx < -200 || sx > canvas.width + 200 || sy < -50 || sy > canvas.height + 50) continue;

    ctx.strokeStyle = bgColor;
    ctx.lineWidth = 4;
    ctx.strokeText(a.text, sx, sy);
    ctx.fillStyle = axisColor;
    ctx.fillText(a.text, sx, sy);
  }
  ctx.textBaseline = 'alphabetic';
}

function draw_named_points() {
  ctx.font = 'bold 13px Arial';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  for (let i = 0; i < namedPoints.length; i++) {
    let p = namedPoints[i];
    let sx = X_toScreen(p.x);
    let sy = Y_toScreen(p.y);
    if (sx < -50 || sx > canvas.width + 50 || sy < -50 || sy > canvas.height + 50) continue;

    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffd400';
    ctx.fill();
    ctx.strokeStyle = p.color || axisColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = bgColor;
    ctx.lineWidth = 3;
    ctx.strokeText(p.label, sx + 9, sy - 9);
    ctx.fillStyle = p.color || axisColor;
    ctx.fillText(p.label, sx + 9, sy - 9);
  }
  ctx.textBaseline = 'alphabetic';
}

function draw_annotations() {
  draw_lines();                                     // custom straight lines (lines.js)
  draw_text_annotations();
  draw_named_points();
}