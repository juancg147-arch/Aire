// AIRE-047 · Los componentes semanales informan de los objetivos sin presentar minutos como deuda. Solo textos.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
for(const f of ['RoutineDraft','WeekAdapt','WeekBalance','WeekTransfer']){
 const text=readFileSync(new URL('../app/'+f+'.tsx',import.meta.url),'utf8')
 for(const x of [/min(utos)?( enteros)? pendientes/,/faltan minutos/,/'Faltan '\+/,/que recuperar/,/como perdidas/])assert.doesNotMatch(text,x,f+' '+x)
}
console.log('OK Rutina, adaptación, reparto y traspaso hablan del objetivo, no de minutos pendientes')
