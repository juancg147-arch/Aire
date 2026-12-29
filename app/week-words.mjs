// Textos sobre el objetivo semanal. Solo describen: no calculan propuestas ni cambian límites.
// Las propuestas usan minutos enteros; que no quede ninguno no significa que el objetivo esté cubierto (29:30 de 30 min).
export const goalCovered=r=>r.target>0&&r.done+r.planned*60>=r.target*60-1e-6
const none='No hay minutos enteros que añadir al objetivo'
export function routineGoal(r){
 if(r.remaining==null)return ''
 if(!r.target)return 'sin minutos asignados esta semana'
 if(r.remaining>0)return 'caben '+r.remaining+' min en el objetivo semanal'
 return goalCovered(r)?'objetivo semanal cubierto':'sin minutos enteros que añadir al objetivo semanal'
}
export function adaptGoal(r){
 if(!r.pending)return goalCovered(r)?'Lo estudiado y lo programado cubren el objetivo.':none+'.'
 if(!r.limit)return 'No hay minutos enteros que añadir tras contar el estudio posterior y la agenda.'
 return ''
}
