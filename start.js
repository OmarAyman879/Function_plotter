// Initialize canvas, bind UI events, and draw the first frame
function start(){
  canvas = document.getElementById('graph');
  ctx = canvas.getContext('2d');

  // Set canvas size to match its display size
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;

  // Bind UI events
  document.getElementById('addBtn').onclick = clicking_add;
  document.getElementById('gridToggle').onchange = on_grid_toggle;
  document.getElementById('preset').onchange = on_preset_change;

  // Pressing Enter in the expression box works like clicking Add
  document.getElementById('expression').onkeydown = function(e){
    if (e.key === 'Enter') clicking_add();
  };

  // First draw
  draw();
}
