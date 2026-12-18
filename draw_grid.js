// Draw light grid lines. The spacing adapts to the zoom level (see nice_step in ticks.js)
function draw_grid(){
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;

  let stepX = nice_step(xMax - xMin);
  let stepY = nice_step(yMax - yMin);

  // Vertical lines
  for (let k = Math.ceil(xMin / stepX); k <= Math.floor(xMax / stepX); k++){
    let sx = X_toScreen(k * stepX);
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, canvas.height);
    ctx.stroke();
  }

  // Horizontal lines
  for (let k = Math.ceil(yMin / stepY); k <= Math.floor(yMax / stepY); k++){
    let sy = Y_toScreen(k * stepY);
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(canvas.width, sy);
    ctx.stroke();
  }
}
