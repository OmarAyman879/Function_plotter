// Switch between day mode and night mode
function on_theme_toggle(){
  darkMode = !darkMode;

  // Page colors are handled by CSS through the "dark" class
  document.body.classList.toggle('dark', darkMode);

  // Canvas colors are handled here, because CSS can't style what ctx draws
  axisColor = darkMode ? 'white' : 'black';
  bgColor = darkMode ? '#1a1c21' : 'white';
  gridColor = darkMode ? '#3a3f4b' : '#e0e0e0';

  document.getElementById('themeBtn').textContent =
    darkMode ? '☀ Day mode' : '🌙 Night mode';

  draw();
}
