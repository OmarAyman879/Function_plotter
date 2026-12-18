// ===== Custom straight lines =====
// "Add line" tool: click two points on the graph and a straight line is drawn between them.
// Points snap to round numbers, so vertical (x = 3) and horizontal (y = 2) lines are easy to draw.
// Lines are stored at math coordinates, so they stay in place when you zoom or pan.

let customLines = [];     // { id, x1, y1, x2, y2 }
let lineStart = null;     // first point of the line being drawn: { x, y } (math coordinates)
let lineHover = null;     // where the mouse is now, for the preview: { x, y }

const SNAP_PIXELS = 8;    // snap to a grid line when closer than this

function line_color(){
  return darkMode ? '#ffa8c5' : '#c2255c';
}

// Screen position -> math point, snapped to round numbers (each axis on its own).
// Snapping only works while the grid is shown.
function snapped_point(sx, sy){
  let x = toMathX(sx);
  let y = screen_to_math_y(sy);

  if (showGrid){
    // half a grid step: with grid lines every 2 the points 1, 2, 3, 4 ... all snap
    let stepX = nice_step(xMax - xMin) / 2;
    let stepY = nice_step(yMax - yMin) / 2;
    let gx = Math.round(x / stepX) * stepX;
    let gy = Math.round(y / stepY) * stepY;
    if (Math.abs(X_toScreen(gx) - sx) <= SNAP_PIXELS) x = gx;
    if (Math.abs(Y_toScreen(gy) - sy) <= SNAP_PIXELS) y = gy;
  }
  return { x: x, y: y };
}

// Short number for labels: 2, -0.5, 1.333
function short_num(v){
  if (Math.abs(v) < 1e-9) return '0';
  return String(parseFloat(v.toPrecision(4)));
}

// Equation of the line through two points: "x = 3", "y = 2" or "y = 2x + 1"
function line_equation(l){
  let dx = l.x2 - l.x1;
  let dy = l.y2 - l.y1;
  let range = Math.max(Math.abs(xMax - xMin), 1e-12);

  if (Math.abs(dx) < range * 1e-9) return 'x = ' + short_num(l.x1);   // vertical
  let m = dy / dx;
  let b = l.y1 - m * l.x1;
  if (Math.abs(m) < 1e-9) return 'y = ' + short_num(b);               // horizontal

  let slope = (m === 1) ? 'x' : (m === -1) ? '-x' : short_num(m) + 'x';
  if (Math.abs(b) < 1e-9) return 'y = ' + slope;
  return 'y = ' + slope + (b < 0 ? ' - ' : ' + ') + short_num(Math.abs(b));
}

function set_line_info(text){
  document.getElementById('lineInfo').textContent = text;
}

// Called when the tool is switched on or off (see set_tool in annotations.js)
function reset_line_tool(){
  lineStart = null;
  lineHover = null;
  set_line_info(activeTool === 'line' ? 'Click the first point of the line.' : '');
}

// Called for every click on the graph while the line tool is active
function handle_line_click(sx, sy){
  let p = snapped_point(sx, sy);

  if (lineStart === null){
    lineStart = p;
    lineHover = p;
    set_line_info('Click the second point.');
    draw();
    return;
  }

  let dxPx = Math.abs(X_toScreen(p.x) - X_toScreen(lineStart.x));
  let dyPx = Math.abs(Y_toScreen(p.y) - Y_toScreen(lineStart.y));
  if (dxPx < 3 && dyPx < 3){
    show_message('Error: pick two different points.');
    return;
  }

  let line = { id: Date.now() + Math.random(), x1: lineStart.x, y1: lineStart.y, x2: p.x, y2: p.y };
  customLines.push(line);
  lineStart = null;
  lineHover = null;
  show_message('');
  set_line_info('Added ' + line_equation(line) + '. Click to start another line.');
  draw();
}

// Preview while the mouse moves between the first and second click
function on_line_mouse_move(e){
  if (activeTool !== 'line' || lineStart === null) return;
  let rect = canvas.getBoundingClientRect();
  lineHover = snapped_point(e.clientX - rect.left, e.clientY - rect.top);
  request_draw();
}

// ---- Drawing (called from draw_annotations in annotations.js) ----
function draw_lines(){
  let color = line_color();
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Finished lines
  for (let i = 0; i < customLines.length; i++){
    let l = customLines[i];
    let ax = X_toScreen(l.x1), ay = Y_toScreen(l.y1);
    let bx = X_toScreen(l.x2), by = Y_toScreen(l.y2);

    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();

    // End points
    [[ax, ay], [bx, by]].forEach(function(pt){
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 4, 0, 2 * Math.PI);
      ctx.fillStyle = bgColor;
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Equation label at the middle of the line
    let mx = (ax + bx) / 2;
    let my = (ay + by) / 2;
    if (mx > 0 && mx < canvas.width && my > 0 && my < canvas.height){
      ctx.font = 'bold 13px Arial';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      let label = line_equation(l);
      ctx.strokeStyle = bgColor;
      ctx.lineWidth = 4;
      ctx.strokeText(label, mx + 8, my - 10);
      ctx.fillStyle = color;
      ctx.fillText(label, mx + 8, my - 10);
      ctx.textBaseline = 'alphabetic';
    }
  }

  // Preview of the line being drawn
  if (activeTool === 'line' && lineStart !== null){
    let ax = X_toScreen(lineStart.x), ay = Y_toScreen(lineStart.y);
    if (lineHover !== null){
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(X_toScreen(lineHover.x), Y_toScreen(lineHover.y));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.beginPath();
    ctx.arc(ax, ay, 4, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }

  ctx.restore();
}

// Connect the buttons and the mouse preview (called once from index.html)
function setup_lines(){
  document.getElementById('lineToolBtn').onclick = function(){ set_tool('line'); };
  document.getElementById('lineClearBtn').onclick = function(){
    customLines = [];
    lineStart = null;
    lineHover = null;
    set_line_info(activeTool === 'line' ? 'Click the first point of the line.' : '');
    draw();
  };
  canvas.addEventListener('mousemove', on_line_mouse_move);
}
