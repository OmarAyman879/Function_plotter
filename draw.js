// Clear the canvas and redraw grid, axes, and all functions
function draw(){
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if(showGrid){
    draw_grid();
  }

  draw_axes();

  for (let i = 0; i < myFunctions.length; i++) {
    draw_function(myFunctions[i]);
  }

  draw_compare();       // meeting points of two functions (compare_functions.js)
  draw_roots();         // roots of the chosen function (roots.js)
  draw_derivative();    // tangent line + point (derivative.js)
  draw_annotations();   // text labels + named points (annotations.js)
}