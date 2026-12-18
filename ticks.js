// Pick a "nice" spacing (1, 2 or 5 x 10^n) so about 10 grid lines / labels fit the range.
// Needed once zoom exists: at range 20 the step is 2, at range 2 it is 0.2, at range 2000 it is 200.
function nice_step(range){
  let raw = range / 10;
  let mag = Math.pow(10, Math.floor(Math.log10(raw)));
  let norm = raw / mag;

  let step;
  if (norm < 1.5) step = 1;
  else if (norm < 3.5) step = 2;
  else if (norm < 7.5) step = 5;
  else step = 10;

  return step * mag;
}

// Turn a tick value into text without floating point noise (0.30000000000000004 -> "0.3")
function format_tick(v){
  if (v === 0) return '0';
  let a = Math.abs(v);
  if (a >= 1e6 || a < 1e-4) return v.toExponential(1).replace('.0', '');
  return String(parseFloat(v.toPrecision(10)));
}
