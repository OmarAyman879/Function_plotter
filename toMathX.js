// Convert a screen pixel x to a math x value
function toMathX(px) {
  return xMin + px / canvas.width * (xMax - xMin);
}