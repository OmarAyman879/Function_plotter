// Convert a math y value to a pixel position (y is flipped on screen)
function Y_toScreen(y) {
  return canvas.height - (y - yMin) / (yMax - yMin) * canvas.height;
}