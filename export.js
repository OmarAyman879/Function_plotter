// ===== Export the graph to a PNG file =====

function export_graph_png() {
  // Composite onto an opaque background so the file isn't transparent
  let tmp = document.createElement('canvas');
  tmp.width = canvas.width;
  tmp.height = canvas.height;
  let tctx = tmp.getContext('2d');
  tctx.fillStyle = bgColor;
  tctx.fillRect(0, 0, tmp.width, tmp.height);
  tctx.drawImage(canvas, 0, 0);

  let link = document.createElement('a');
  link.download = 'graph.png';
  link.href = tmp.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function setup_export() {
  document.getElementById('exportBtn').onclick = export_graph_png;
}