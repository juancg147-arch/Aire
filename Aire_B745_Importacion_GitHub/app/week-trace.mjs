// A weekly choice, the prescribed slot and a player's active goal have separate identities.
import {exerciseId} from './identity.mjs'
import {validDay,weekDays} from './agenda.mjs'
import {exerciseParameters} from './parameters.mjs'

export function exerciseCaption(b){
 return b?[b.name,b.variant,b.ref,b.method].filter(Boolean).join(' · '):'Ejercicio no disponible'
}
export function exerciseDescription(b){
 return [exerciseCaption(b),exerciseParameters(b).compact].filter(Boolean).join(' · ')
}
export function studyTrace(d,s,b,date){
 if(!validDay(date)||!b)return ''
 const start=weekDays(date)[0],w=d.weeklyPlans?.find(x=>x.start===start)
 const c=b.c
 if(!w?.targets[c])return ''
 const actual=exerciseId(b),planned=s.prescription?.[b.planIndex]
 const changed=planned&&exerciseId(planned)!==actual
 const focus=(d.goals||[]).filter(g=>!g.closed&&g.focusCategory===c&&g.focusExercise)
 const other=focus.length&&!focus.some(g=>g.focusExercise===actual)
 return [changed?'Cambio en la sesión':null,w.exercises[c]===actual?'Ejercicio de la semana':'Otro ejercicio de la técnica',
   other?'Registro separado del ejercicio de tu meta':null].filter(Boolean).join(' · ')
}
