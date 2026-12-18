// Draw x-axis, y-axis, and tick numbers
// (tick spacing adapts to zoom; labels stay on screen when the axes are panned away)
function draw_axes(){
  let zeroX = X_toScreen(0);
  let zeroY = Y_toScreen(0);

  ctx.strokeStyle = axisColor;
  ctx.lineWidth = 1.5;

  // X-axis
  ctx.beginPath();
  ctx.moveTo(0, zeroY);
  ctx.lineTo(canvas.width, zeroY);
  ctx.stroke();

  // Y-axis
  ctx.beginPath();
  ctx.moveTo(zeroX, 0);
  ctx.lineTo(zeroX, canvas.height);
  ctx.stroke();

  // Tick numbers
  ctx.fillStyle = axisColor;
  ctx.font = 'bold 13px Arial';

  // Halo in the background color keeps numbers readable over grid lines
  ctx.strokeStyle = bgColor;
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';

  let stepX = nice_step(xMax - xMin);
  let stepY = nice_step(yMax - yMin);

  // x labels sit under the x-axis, or stick to the top/bottom edge if the axis is off screen
  let labelY = Math.min(Math.max(zeroY + 16, 16), canvas.height - 8);

  ctx.textAlign = 'center';
  for (let k = Math.ceil(xMin / stepX); k <= Math.floor(xMax / stepX); k++){
    if (k === 0) continue;
    let sx = X_toScreen(k * stepX);
    if (sx < 14 || sx > canvas.width - 14) continue;       // would be cut off at the edge
    let text = format_tick(k * stepX);
    ctx.strokeText(text, sx, labelY);
    ctx.fillText(text, sx, labelY);
  }

  // y labels sit left of the y-axis, or stick to the left/right edge if the axis is off screen
  let labelX;
  if (zeroX < 40){
    ctx.textAlign = 'left';
    labelX = Math.max(zeroX + 6, 6);
  } else {
    ctx.textAlign = 'right';
    labelX = Math.min(zeroX - 6, canvas.width - 6);
  }

  for (let k = Math.ceil(yMin / stepY); k <= Math.floor(yMax / stepY); k++){
    if (k === 0) continue;
    let sy = Y_toScreen(k * stepY);
    if (sy < 10 || sy > canvas.height - 6) continue;
    let text = format_tick(k * stepY);
    ctx.strokeText(text, labelX, sy + 4);
    ctx.fillText(text, labelX, sy + 4);
  }
}
