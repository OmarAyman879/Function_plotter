// Known math.js function names (longest-first so prefixes resolve correctly)
const FUNCTIONS = ['factorial','log10','log2','gamma','sinh','cosh','tanh',
             'asin','acos','atan','sqrt','cbrt','floor','ceil','round',
             'sin','cos','tan','log','abs','exp','sign'];


function is_letter(c){ return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z'); }
function is_digit (c){ return c >= '0' && c <= '9'; }
function is_IdentStart(c){ return is_letter(c) || c === '_'; }
function is_IdentChar (c){ return is_letter(c) || is_digit(c) || c === '_'; }

// Find every identifier in text 
// Returns [{ id, index }] where index is the identifier's start position.
function find_identifiers(text){
  const ids = [];
  for (let i = 0; i < text.length; i++){
    if (!is_IdentStart(text[i])) continue;

    let j = i + 1;
    while (j < text.length && is_IdentChar(text[j])) j++;
    const id = text.slice(i, j);

    const prev  = i > 0 ? text[i-1] : '';
    const sciE  = id[0] === 'e' && (is_digit(prev) || prev === '.');
    if (!sciE) ids.push({ id: id, index: i });

    i = j - 1;   // continue after the identifier
  }
  return ids;
}

function add_function(text){
  text = text.trim();
  if (!text) return false;

  // "x=3" would be read as an assignment and silently draw the horizontal line y=3
  if (text.indexOf('=') !== -1){
    show_message('Error: type only the right side (for example 2*x+1). ' +
                 'For vertical lines use the "Add line" tool.');
    return false;
  }

  // Reject duplicates
  key = text;
  for (let i = 0; i < myFunctions.length; i++){
    if ((myFunctions[i].expression) === key){
      show_message('Error: "' + myFunctions[i].expression +
                   '" is already in the list');
      return false;
    }
  }

  // checking every identifier
  const ids = find_identifiers(text);
  for (let k = 0; k < ids.length; k++){
    const id = ids[k].id;
    if (id === 'x') continue;

    const fn   = FUNCTIONS.find(f => id.startsWith(f));
    const next = text.slice(ids[k].index + id.length).trimStart()[0];
    let msg = '';

    if (fn && id !== fn)
      msg = '"' + id + '" is not a function name. Did you mean ' +
            fn + '(' + id.slice(fn.length) + ')?';
    else if (fn && next !== '(')
      msg = '"' + fn + '" needs parentheses. Try ' + fn + '(x).';
    else if (!fn){

      let is_constant = false;
      try{
        const v = math.evaluate(id);
        is_constant = typeof v === 'number' && isFinite(v);
      } catch (e){}
      if (!is_constant) msg = 'Undefined symbol ' + id;
    }

    if (msg){ show_message('Error: ' + msg); return false; }
  }

  // Syntax check
  let compiled;
  try { compiled = math.compile(text); }
  catch (e){ show_message('Error: ' + e.message); return false; }

  myFunctions.push({
    id: Date.now(),
    expression: text,
    compiled: compiled,
    color: colors[myFunctions.length % colors.length]
  });

  show_message('');
  draw_list();
  draw();
  return true;
}