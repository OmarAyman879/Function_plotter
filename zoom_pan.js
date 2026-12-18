// ===== Zoom and pan =====
// The view is the rectangle xMin..xMax / yMin..yMax (globals from index.html).
// Zooming and panning just change those four numbers and redraw.

const MIN_RANGE = 1e-6;   // can't zoom in further than this
const MAX_RANGE = 1e7;    // can't zoom out further than this

let dragging = false;
let dragStart = null;     // mouse position + view at the moment the drag began
let drawQueued = false;

// Redraw at most once per animation frame (keeps dragging smooth)
function request_draw(){
  if (drawQueued) return;
  drawQueued = true;
  requestAnimationFrame(function(){
    drawQueued = false;
    draw();
  });
}

// Zoom by `factor` (>1 zooms in, <1 zooms out) keeping the point under (px, py) fixed
function zoom_at(factor, px, py){
  let xRange = xMax - xMin;
  let yRange = yMax - yMin;
  let newX = xRange / factor;
  let newY = yRange / factor;

  if (newX < MIN_RANGE || newY < MIN_RANGE || newX > MAX_RANGE || newY > MAX_RANGE) return;

  let mx = toMathX(px);                          // math point under the cursor
  let my = yMax - py / canvas.height * yRange;

  xMin = mx - px / canvas.width * newX;
  xMax = xMin + newX;
  yMax = my + py / canvas.height * newY;
  yMin = yMax - newY;

  request_draw();
}

// Mouse wheel: zoom around the cursor
function on_wheel(e){
  e.preventDefault();
  let delta = e.deltaY;
  if (e.deltaMode === 1) delta *= 33;            // wheel reports lines instead of pixels
  zoom_at(Math.exp(-delta * 0.0015), e.offsetX, e.offsetY);
}

// Start a drag
function on_pointer_down(e){
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  dragging = true;
  dragStart = { x: e.clientX, y: e.clientY, xMin: xMin, xMax: xMax, yMin: yMin, yMax: yMax };
  canvas.setPointerCapture(e.pointerId);
  canvas.classList.add('grabbing');
}

// Move the view by how far the pointer moved since the drag began
function on_pointer_move(e){
  if (!dragging) return;

  let dx = e.clientX - dragStart.x;
  let dy = e.clientY - dragStart.y;
  let xRange = dragStart.xMax - dragStart.xMin;
  let yRange = dragStart.yMax - dragStart.yMin;

  let shiftX = -dx / canvas.width * xRange;      // drag right -> view moves left
  let shiftY =  dy / canvas.height * yRange;     // screen y points down, math y points up

  xMin = dragStart.xMin + shiftX;
  xMax = dragStart.xMax + shiftX;
  yMin = dragStart.yMin + shiftY;
  yMax = dragStart.yMax + shiftY;

  request_draw();
}

// End the drag
function on_pointer_up(){
  dragging = false;
  canvas.classList.remove('grabbing');
}

// Buttons
function zoom_in(){  zoom_at(1.25, canvas.width / 2, canvas.height / 2); }
function zoom_out(){ zoom_at(1 / 1.25, canvas.width / 2, canvas.height / 2); }

function reset_view(){
  xMin = -10; xMax = 10;
  yMin = -10; yMax = 10;
  request_draw();
}

// Connect the events (called once from index.html after start())
function setup_zoom_pan(){
  canvas.addEventListener('wheel', on_wheel, { passive: false });
  canvas.addEventListener('pointerdown', on_pointer_down);
  canvas.addEventListener('pointermove', on_pointer_move);
  canvas.addEventListener('pointerup', on_pointer_up);
  canvas.addEventListener('pointercancel', on_pointer_up);

  document.getElementById('zoomInBtn').onclick = zoom_in;
  document.getElementById('zoomOutBtn').onclick = zoom_out;
  document.getElementById('resetViewBtn').onclick = reset_view;
}
