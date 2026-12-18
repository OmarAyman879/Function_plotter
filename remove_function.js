// Remove a function from the list by its id
function remove_function(id){
  let newList = [];
  for (let i = 0; i < myFunctions.length; i++){
    if (myFunctions[i].id !== id) {
      newList.push(myFunctions[i]);
    }
  }

  myFunctions = newList;
  draw_list();
  draw();
}