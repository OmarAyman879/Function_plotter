// Add the selected preset equation as a function
function on_preset_change(){
  let select = document.getElementById('preset');
  if (select.value !== '') {
    add_function(select.value);
    select.value = '';
  }
}