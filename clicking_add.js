function clicking_add() {
  let input = document.getElementById('expression');
  if(add_function(input.value)){
    input.value = '';
  }
}