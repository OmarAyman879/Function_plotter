// Match the canvas drawing size to its on-screen size, then redraw
// (prevents the stretched / blurry look)
function resize_canvas(){
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
  draw();
}
