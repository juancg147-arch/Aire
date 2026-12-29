import {exerciseCaption} from './week-trace.mjs'
import {addDays,validDay,weekDays} from './agenda.mjs'
import {weekOptions,weekExercise,names} from './week.mjs'
import {isLong} from './identity.mjs'
import {metric,setup,tempoAdvice} from './engine.mjs'
import {logs} from './practice.mjs'
import {exerciseAlerts,fatigueWindow} from './fatigue.mjs'
import {noteRoute} from './notes.mjs'
import {activeGoals} from './personal-goal.mjs'
import {qualityWindow,qualityReason} from './week-quality.mjs'
import {technicalReview} from './technical-review.mjs'
import {recipe,cleanPlannedRoute} from './week-technical.mjs'

const check=(ok,message)=>{if(!ok)throw Error(message)}
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export const axes={
 minutes:{label:'Minutos',unit:'min',max:15,phases:['Consolidación','Progresión','Descarga']},
 bpm:{label:'Tempo',unit:'BPM',max:15,step:2,phases:['Mismo tempo','Más rápido','Más lento']},
 attempt:{label:'Repeticiones',unit:'rep.',max:1,step:1,phases:['Mismas repeticiones','Una más','Una menos']},
 rest:{label:'Descanso',unit:'s',max:15,step:1,phases:['Misma pausa','Más descanso','Menos descanso']}
}
function values(b,axis){
 if(!b)return []
 if(axis==='bpm'&&!isLong(b)&&metric(b)&&Number.isInteger(+b.bpm)&&+b.bpm>0)return [+b.bpm]
 if(axis==='attempt'&&!isLong(b)&&Number.isInteger(+b.attempt)&&+b.attempt>0)return [+b.attempt]
 if(axis==='rest'&&isLong(b))return noteRoute(b).map(x=>x.off)
 if(axis==='rest'&&+b.play>0)return [setup(b).off]
 return []
}
export function axisChoices(w,options,c){
 const b=weekExercise(w,options,c)
 return ['minutes',...['bpm','attempt','rest'].filter(axis=>values(b,axis).length)]
}
const span=xs=>Math.min(...xs)===Math.max(...xs)?String(xs[0]):Math.min(...xs)+'–'+Math.max(...xs)
export function axisText(xs,axis){
 return span(xs)+' '+axes[axis].unit+(axis==='rest'&&xs.length>1?' por nota':'')
}
export function technicalAxis(d,base,c,axis,now,choices=weekOptions(d)){
 check(['bpm','attempt','rest'].includes(axis),'Elige un parámetro disponible.')
 const b=weekExercise(base,choices,c),initial=values(b,axis)
 check(initial.length,'Este ajuste no corresponde al ejercicio. Revisa los parámetros de la semana base.')
 const from=addDays(weekDays(now)[0],-7)
 const recent=d.sessions.filter(s=>s.done&&validDay(s.date)&&s.date>=from&&s.date<=now)
 const q=qualityWindow(recent,b,from,now,{progress:true})
 const records=logs(recent.filter(s=>!s.partial))
 const alert=fatigueWindow(d,now)?.alert||exerciseAlerts(d,now).has(c)
 const personal=activeGoals(d).filter(g=>g.focusCategory===c)
 const tempo=axis==='bpm'?tempoAdvice(b,records):null
 const reps=axis==='attempt'?technicalReview(b,records,!!alert):null
 let block=''
 if(alert)block='Hay un aviso de fatiga. Conserva o reduce el tempo o las repeticiones y evita acortar las pausas.'
 else if(personal.some(g=>g.focusMode==='hold'))block='Tu objetivo personal es consolidar esta técnica.'
 else if(personal.some(g=>g.focusMode==='progress'&&g.focusExercise&&g.focusExercise!==base.exercises[c]))block='La meta de progresión está ligada a otro ejercicio.'
 else if(q.unmeasured)block='Faltan tiempos de ejecución comparables.'
 else if(!q.ready)block=qualityReason(q)||'Faltan dos días favorables en condiciones comparables.'
 else if(axis==='bpm'&&!(tempo?.delta>0))block='Consolida este tempo antes de subir.'
 else if(axis==='attempt'&&reps?.fields?.attempt!==initial[0]+1)block='Faltan dos días con todas las repeticiones correctas en las mismas condiciones.'
 const low=tempo?.delta<0||reps?.fields?.attempt===initial[0]-1
 const step=axes[axis].step
 const phase=axis==='rest'?0:low&&initial[0]>step?2:!block&&initial[0]+step<=(axis==='bpm'?1000:999)?1:0
 const reason=block||(axis==='rest'?'Elige la pausa que quieras ensayar. Se conserva el tiempo de ejecución.':'Hay dos días favorables con el mismo ejercicio en condiciones comparables.')
 return {axis,initial,phase,step,block,reason,name:b.name,notes:isLong(b)?noteRoute(b).map(x=>x.note):[],sub:b.sub||'',evidence:q.days.map(x=>x.date),different:q.different.length,source:structuredClone(b)}
}
export function writeTechnical(cfg,c,info,offset){
 const {axis,initial,source}=info
 const xs=initial.map(v=>v+offset)
 check(xs.every(x=>Number.isInteger(x)&&x>=(axis==='rest'?0:1)&&x<=(axis==='bpm'?1000:999)),'El paso deja un valor fuera del intervalo permitido. Reduce el paso o cambia la fase.')
 if(axis==='bpm'){
  cfg.tempi=[...(cfg.tempi||Array(10).fill(null))]
  cfg.tempi[c]=xs[0]
 }else if(axis==='rest'&&isLong(source)){
  const route=cleanPlannedRoute(noteRoute(source)).map((x,i)=>({...x,off:xs[i]}))
  cfg.settings=recipe(cfg,c,{noteRoute:route})
 }else cfg.settings=recipe(cfg,c,{[axis]:xs[0]})
 return xs
}
// Derive changes from actual prescriptions, including when the base inherits the catalogue tempo.
export function technicalChanges(d,prev,w){
 if(!prev||addDays(prev.start,7)!==w.start)return []
 const changes=[]
 let choices
 for(const [c,id] of w.exercises.entries()){
  if(!w.targets[c]||!prev.targets[c])continue
  const switched=prev.exercises[c]!==id
  if(!switched&&(prev.tempi?.[c]??null)===(w.tempi?.[c]??null)&&equal(prev.settings?.[c]??null,w.settings?.[c]??null))continue
  try{
   choices??=weekOptions(d)
   const a=weekExercise(prev,choices,c),b=weekExercise(w,choices,c)
   if(!a||!b)throw Error()
   const local=switched?[exerciseCaption(a)+' → '+exerciseCaption(b)]:[]
   for(const axis of ['bpm','attempt','rest']){
    const before=values(a,axis),after=values(b,axis)
    if(!before.length||!after.length||equal(before,after))continue
    local.push(axes[axis].label+' · '+span(before)+' → '+axisText(after,axis))
   }
   if(local.length)changes.push(names[c]+' · '+local.join(' · '))
   else if(!equal(a,b))changes.push(names[c]+' · Otros ajustes')
  }catch{changes.push(names[c]+' · Revisar ejercicio')}
 }
 return changes
}

// Use stored overrides for the compact summary, even on a week of consolidation.
export function weeklyParameters(w){
 return w.targets.flatMap((n,c)=>{
  if(!n)return []
  const settings=w.settings?.[c],data=[]
  if(w.tempi?.[c])data.push(w.tempi[c]+' BPM')
  if(settings?.attempt)data.push(settings.attempt+' rep.')
  if(settings?.rest!=null)data.push('pausa '+settings.rest+' s')
  if(settings?.noteRoute?.length)data.push('pausas '+axisText(settings.noteRoute.map(x=>x.off),'rest'))
  return data.length?[names[c]+' · '+data.join(' · ')]:[]
 })
}
