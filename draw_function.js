// Draw a single function curve (f is an object from myFunctions)
function draw_function(f){
  ctx.strokeStyle = f.color;
  ctx.lineWidth = 2;
  ctx.beginPath();

  let penDown = false;   // true when the last point was valid and we are mid-line
  let prevY = 0;         // previous screen y, used to detect jumps (asymptotes)

  // Loop over every pixel column of the canvas
  for (let px = 0; px <= canvas.width; px++){
    let x = toMathX(px);
    let y;

    // Compute y for this x
    try{
      y = f.compiled.evaluate({ x: x });
    } catch (error){
      y = NaN;
    }

    // Skip NaN / Infinity / non-number results (e.g. sqrt(-1), 1/0)
    if (typeof y !== 'number' || !isFinite(y)){
      penDown = false;
      continue;
    }

    // Convert math coords to screen coords
    let sx = px;
    let sy = Y_toScreen(y);

    // Break the line on huge jumps so tan(x), 1/x don't draw a vertical line
    if (penDown && Math.abs(sy - prevY) > canvas.height){
      penDown = false;
    }

    if (penDown){
      ctx.lineTo(sx, sy);
    } else {
      ctx.moveTo(sx, sy);
      penDown = true;
    }

    prevY = sy;
  }

  ctx.stroke();
}
