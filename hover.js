// ===== Hover coordinates =====
// Shows the math coordinates of the mouse pointer in a small floating label.

let hoverBox = null;

function format_hover(v) {
  if (v === 0) return '0';
  let a = Math.abs(v);
  if (a >= 1e6 || a < 1e-4) return v.toExponential(3);
  return String(parseFloat(v.toPrecision(5)));
}

function setup_hover() {
  hoverBox = document.createElement('div');
  hoverBox.id = 'hoverCoords';
  document.body.appendChild(hoverBox);

  canvas.addEventListener('mousemove', function (e) {
    let rect = canvas.getBoundingClientRect();
    let sx = e.clientX - rect.left;
    let sy = e.clientY - rect.top;
    if (sx < 0 || sy < 0 || sx > canvas.width || sy > canvas.height) {
      hoverBox.style.display = 'none';
      return;
    }

    let x = toMathX(sx);
    let y = yMax - (sy / canvas.height) * (yMax - yMin);

    hoverBox.textContent = '(' + format_hover(x) + ', ' + format_hover(y) + ')';
    hoverBox.style.display = 'block';

    let bx = e.clientX + 14;
    let by = e.clientY + 14;
    if (bx + 130 > window.innerWidth) bx = e.clientX - 130;
    if (by + 30 > window.innerHeight) by = e.clientY - 30;
    hoverBox.style.left = bx + 'px';
    hoverBox.style.top = by + 'px';
  });

  canvas.addEventListener('mouseleave', function () {
    hoverBox.style.display = 'none';
  });
}