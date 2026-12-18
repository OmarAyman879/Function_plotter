// Convert a math x value to a pixel position on the screen
function X_toScreen(x) {
  return (x - xMin) / (xMax - xMin) * canvas.width;
}