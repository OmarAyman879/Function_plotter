// Render the function list in the sidebar
function draw_list(){
  let list = document.getElementById('functionList');
  list.innerHTML = '';

  for (let i = 0; i < myFunctions.length; i++) {
    let f = myFunctions[i];

    let item = document.createElement('div');
    item.className = 'fn-item';

    let dot = document.createElement('span');
    dot.className = 'fn-color';
    dot.style.background = f.color;

    let text = document.createElement('span');
    text.className = 'fn-expr';
    text.textContent = 'y = ' + f.expression;

    let btn = document.createElement('button');
    btn.className = 'fn-remove';
    btn.textContent = '×';
    btn.onclick = function () {
      remove_function(f.id);
    };

    item.appendChild(dot);
    item.appendChild(text);
    item.appendChild(btn);
    list.appendChild(item);
  }
}