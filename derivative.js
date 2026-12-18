// Derivative tool: pick a function, a point x0 and a derivative order n,
// then show f^(n)(x0). For n = 1 this is the slope, and a tangent line is drawn.

let derivMark = null;   // what draw_derivative() paints: { x, y, slope, color }

// ---------- Math helpers ----------

// Exact (symbolic) n-th derivative using math.js, returns a compiled expression
function symbolic_derivative(expression, order){
  let node = math.parse(expression);
  for (let i = 0; i < order; i++){
    node = math.derivative(node, 'x');
  }
  return node.compile();
}

// Numeric n-th derivative with central differences (fallback, e.g. for abs(x))
function numeric_derivative(f, x, order){
  if (order === 0) return f(x);
  const h = Math.pow(2.2e-16, 1 / (order + 2));
  return (numeric_derivative(f, x + h, order - 1) -
          numeric_derivative(f, x - h, order - 1)) / (2 * h);
}

// Round to 8 significant digits and clean up tiny noise like 1e-12
function tidy(v){
  if (Math.abs(v) < 1e-9) return 0;
  return parseFloat(v.toPrecision(8));
}

// Name shown for the derivative: f'(x), f''(x), f^(4)(x) ...
function deriv_label(order){
  if (order === 1) return "f'(x)";
  if (order === 2) return "f''(x)";
  if (order === 3) return "f'''(x)";
  return 'f^(' + order + ')(x)';
}

// ---------- Main calculation ----------

function calculate_derivative(){
  const result = document.getElementById('derivResult');
  derivMark = null;

  const fn = myFunctions[document.getElementById('derivFn').selectedIndex];
  if (!fn){
    result.textContent = 'Add a function first.';
    draw();
    return;
  }

  const order = Number(document.getElementById('derivOrder').value);
  if (!Number.isInteger(order) || order < 1 || order > 10){
    result.textContent = 'Error: the order must be a whole number from 1 to 10';
    draw();
    return;
  }

  // The point is OPTIONAL. It may be a number or an expression like pi/2
  const pointText = document.getElementById('derivX').value.trim();
  let x0 = null;
  if (pointText !== ''){
    try { x0 = math.evaluate(pointText); } catch (e){ x0 = NaN; }
    if (typeof x0 !== 'number' || !isFinite(x0)){
      result.textContent = 'Error: enter a valid point, e.g. 2 or pi/2 (or leave it empty)';
      draw();
      return;
    }
  }

  // Exact derivative as an expression (null if math.js cannot do it)
  let derivText = null;
  let compiled = null;
  try{
    let node = math.parse(fn.expression);
    for (let i = 0; i < order; i++) node = math.derivative(node, 'x');
    derivText = node.toString();
    compiled = node.compile();
  } catch (e){
    derivText = null;
    compiled = null;
  }

  if (derivText === null && x0 === null){
    result.textContent = 'Error: could not find the derivative of this function.\n' +
                         'Enter a point to get a numeric estimate instead.';
    draw();
    return;
  }

  let text = 'y = ' + fn.expression + '\n';

  // ----- Add the derivative function to the function list (and draw it) -----
  if (derivText !== null){
    text += deriv_label(order) + ' = ' + derivText + '\n';

    if (myFunctions.some(f => f.expression === derivText)){
      text += '(already in the function list)\n';
    } else if (add_function(derivText)){
      text += 'Added to the function list.\n';
    } else {
      text += 'Could not add it to the list (see the message above).\n';
    }
  }

  // ----- Value / slope at the point (only if a point was entered) -----
  if (x0 !== null){
    let y0;
    try { y0 = fn.compiled.evaluate({ x: x0 }); } catch (e){ y0 = NaN; }
    if (typeof y0 !== 'number' || !isFinite(y0)){
      result.textContent = text + 'Error: the function is not defined at x = ' + x0;
      draw();
      return;
    }

    let value = NaN;
    let method = 'exact';
    if (compiled !== null){
      try { value = compiled.evaluate({ x: x0 }); } catch (e){ value = NaN; }
    }

    if (typeof value !== 'number' || !isFinite(value)){
      method = 'numeric estimate';
      if (order > 4){
        result.textContent = text + 'Error: numeric fallback only supports order up to 4.';
        draw();
        return;
      }
      const f = function(x){ return fn.compiled.evaluate({ x: x }); };
      value = numeric_derivative(f, x0, order);
      if (!isFinite(value)){
        result.textContent = text + 'Error: the derivative does not exist at x = ' + x0;
        draw();
        return;
      }
    }

    value = tidy(value);
    text += 'f(' + x0 + ') = ' + tidy(y0) + '\n' +
            deriv_label(order) + ' at x = ' + x0 + ':\n' +
            '  ' + value + '   (' + method + ')';
    if (order === 1) text += '\nSlope of the tangent = ' + value;

    // Mark the point (tangent line only for the 1st derivative)
    derivMark = {
      x: x0,
      y: y0,
      slope: order === 1 ? value : null,
      color: fn.color
    };
  }

  result.textContent = text.trim();
  draw();
}

function clear_derivative(){
  derivMark = null;
  document.getElementById('derivResult').textContent = '';
  draw();
}

// ---------- Drawing (called from draw.js) ----------

function draw_derivative(){
  if (!derivMark) return;

  // Tangent line
  if (derivMark.slope !== null){
    const yLeft  = derivMark.y + derivMark.slope * (xMin - derivMark.x);
    const yRight = derivMark.y + derivMark.slope * (xMax - derivMark.x);

    ctx.save();
    ctx.strokeStyle = derivMark.color;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(0, Y_toScreen(yLeft));
    ctx.lineTo(canvas.width, Y_toScreen(yRight));
    ctx.stroke();
    ctx.restore();
  }

  // Point on the curve
  ctx.save();
  ctx.beginPath();
  ctx.arc(X_toScreen(derivMark.x), Y_toScreen(derivMark.y), 5, 0, Math.PI * 2);
  ctx.fillStyle = derivMark.color;
  ctx.fill();
  ctx.strokeStyle = bgColor;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

// ---------- Setup (called from window.onload) ----------

// Fill the function dropdown, keeping the current choice when possible
function refresh_derivative_select(){
  const select = document.getElementById('derivFn');
  const keep = select.selectedIndex;
  select.innerHTML = '';

  for (let i = 0; i < myFunctions.length; i++){
    const option = document.createElement('option');
    option.textContent = 'y = ' + myFunctions[i].expression;
    select.appendChild(option);
  }

  if (keep >= 0 && keep < myFunctions.length) select.selectedIndex = keep;
  document.getElementById('derivBtn').disabled = myFunctions.length === 0;
}

function setup_derivative(){
  document.getElementById('derivBtn').onclick = calculate_derivative;
  document.getElementById('derivClear').onclick = clear_derivative;

  // Enter in either input works like clicking Calculate
  const onEnter = function(e){ if (e.key === 'Enter') calculate_derivative(); };
  document.getElementById('derivX').onkeydown = onEnter;
  document.getElementById('derivOrder').onkeydown = onEnter;

  // Refresh the dropdown whenever the function list changes
  const original_draw_list = draw_list;
  draw_list = function(){
    original_draw_list();
    refresh_derivative_select();
    // the marked function may have been removed
    if (myFunctions.length === 0) clear_derivative();
  };

  refresh_derivative_select();
}