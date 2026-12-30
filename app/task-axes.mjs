// Ejes que definen la tarea en cada técnica, para la lectura individual y para las comprobaciones pendientes.
// La referencia, la variante, el fragmento y el recorrido son decisivos en todas. En Calentamiento (0) no hay una tarea común: decide todo lo que conste.
export const every=['route','tempo','sub','register','articulation','dynamic','play','rest']
export const families=Object.freeze({0:every,1:['route','play','rest','dynamic'],2:['tempo','register','play','rest'],3:['tempo','register','articulation','dynamic'],
 4:['tempo','sub','register','articulation'],5:['tempo','sub','register','articulation'],6:['tempo','sub','register','articulation','dynamic'],7:['tempo','sub','register','articulation'],
 8:['register','articulation','dynamic','play','rest'],9:['register','articulation','dynamic','play','rest']})
export const familyOf=technique=>Object.hasOwn(families,String(technique))?Number(technique):null
// Sin familia conocida se comparan todos los ejes porque no se sabe cuáles deciden, no porque sea un calentamiento.
export const decisive=family=>family===null||family===undefined?every:families[family]
