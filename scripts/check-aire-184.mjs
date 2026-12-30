// #184 · Destinos de la barra. Uso: node scripts/check-aire-184.mjs
import assert from 'node:assert/strict'
import {destinations,everywhere,destination,destinationAt,viewFor} from '../app/navigation.mjs'
import {sectionLabel,routeKey,followRoute,previousRoute} from '../app/journey.mjs'
assert.deepEqual(destinations.map(x=>x.label),['Inicio','Plan','Estudio','Métodos','Diario','Evolución','Entrenador','Herramientas'])
assert.equal(new Set(everywhere.map(x=>x.id)).size,9)
// Cada pantalla y vista que ya existía pertenece a un solo destino.
for(const [tab,view,id] of [[0,0,'estudio'],[1,0,'plan'],[2,3,'metodos'],[3,0,'evolucion'],[3,1,'diario'],[3,2,'diario'],[3,3,'evolucion'],[4,0,'ajustes'],[5,1,'inicio'],['estudio',1,'estudio'],['entrenador',0,'entrenador'],['herramientas',0,'herramientas']]){
 assert.equal(destinationAt(tab,view),id)
 if(tab!==0)assert.equal(everywhere.filter(x=>x.tab===tab&&(!x.views||x.views.includes(view))).length,1)
}
// «Biblioteca» sigue siendo un nombre válido, y el nombre accesible contiene el texto visible.
assert.match(destination('metodos').name,/Biblioteca/);for(const x of everywhere)if(x.name)assert(x.name.includes(x.label))
// Diario y Evolución comparten pantalla: se conserva la vista si ya es suya.
assert.equal(viewFor(destination('diario'),0),1);assert.equal(viewFor(destination('diario'),2),null)
assert.equal(viewFor(destination('evolucion'),1),0);assert.equal(viewFor(destination('evolucion'),3),null);assert.equal(viewFor(destination('plan'),1),null)
assert.equal(sectionLabel(3,1),'Diario');assert.equal(sectionLabel(3),'Evolución');assert.equal(sectionLabel('estudio'),'Elegir estudio');assert.equal(sectionLabel('otra'),'Inicio')
// Volver desde Estudio lleva a la entrada de la que se salió.
const from={tab:'estudio',scroll:40},step=followRoute([],from,{tab:0,pid:'p'})
assert.equal(routeKey(from),'estudio');assert.equal(previousRoute(step.trail).destination,from)
console.log('OK #184 · destinos, nombres, vistas compartidas y retorno')
