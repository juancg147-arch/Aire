import {offInstrument} from './practice-mode.mjs'
import {exerciseAlerts,exerciseAlertReason} from './fatigue.mjs'
import {reviewWeek} from './week-review.mjs'
import {proposeWeek,weekOptions} from './week.mjs'
import {validDay} from './agenda.mjs'
import {today} from './model.js'
import {resultTimes} from './clock.mjs'
import {reliable,cautionFor} from './goal-quality.mjs'

// Simulate on demand. Only offer a flag if it makes an observable difference.
export function weeklyBalance(d,w,{now=today(),choices=weekOptions(d),minute}={}){
 const review=reviewWeek(d,w,{now,choices})
 const empty=message=>({message,rows:[],offers:[]})
 if(!review.closed)return empty('La semana anterior sigue abierta. Espera al cierre para comparar la carga.')
 if(!review.targets)return empty('Faltan objetivos guardados de la semana anterior.')
 const opts={now,choices,minute}
 const base=proposeWeek(d,w,opts)
 const load=plan=>plan.goals.map(g=>g.added)
 const before=load(base)
 const sessions=d.sessions.filter(s=>s.done&&validDay(s.date)&&s.date>=review.previous&&s.date<=review.end)
 const fatigue=review.fatigue>0||!!base.fatigue?.alert
 const alerts=exerciseAlerts(d,now)
 const rows=[],offers=[]
 for(const g of base.goals){
  const c=g.c,prior=review.targets[c],seconds=review.actual[c]
  if(!g.target)continue
  const days=new Set(),good=new Set()
  let missing=false,caution=false
  for(const s of sessions)for(const [i,b] of s.items.entries()){
   if(b.c!==c||offInstrument(b))continue
   const r=s.results[i],t=resultTimes(r)
   if(r.done&&!t.measured)missing=true
   if(t.total>0)days.add(s.date)
   if(cautionFor(r))caution=true
   if(!s.partial&&r.done&&t.total>0&&reliable({r}))good.add(s.date)
  }
  const row={c,prior,seconds,days:days.size,good:good.size,target:g.target,added:g.added,pending:g.remaining-g.added}
  rows.push(row)
  if(!prior||missing||!seconds){row.reason=missing?'Faltan tiempos de ejecución.':!prior?'Sin objetivo anterior.':'Sin tiempo registrado.';continue}
  const committed=g.actual/60+g.planned
  if(fatigue||caution||alerts.has(c)){
   row.reason=fatigue?'Aviso personal de fatiga. Revisa la carga.':alerts.has(c)?exerciseAlertReason:'Hay valoraciones bajas, esfuerzo alto o intentos para revisar.'
   const cap=Math.max(prior,Math.ceil(committed))
   if(cap<g.target&&committed+g.added>cap){
    const targets=[...w.targets];targets[c]=cap
    const next=proposeWeek(d,{...w,targets},opts)
    // Avoid redistributing removed minutes to another technique under a fatigue warning.
    if(next.goals.every(x=>x.added<=before[x.c])&&next.goals[c].added<g.added)
     offers.push({c,kind:'cap',value:cap,after:load(next)})
   }
   continue
  }
  if(seconds>=prior*60){row.reason='Objetivo anterior cubierto.';continue}
  if(!row.pending){row.reason='El reparto actual cubre los minutos enteros pendientes.';continue}
  if(g.priority){row.reason='Ya tiene prioridad.';continue}
  if(good.size<2){row.reason='Faltan dos días con resultados satisfactorios.';continue}
  row.reason='Quedó por debajo del objetivo anterior.'
  row.candidate=true
 }
 // Try the largest relative deficit first. Keep every manually prioritised technique intact.
 const candidates=rows.filter(r=>r.candidate).sort((a,b)=>a.seconds/a.prior-b.seconds/b.prior)
 for(const row of candidates){
  const c=row.c,priorities=w.targets.map((_,i)=>i===c||!!w.priorities?.[i])
  const next=proposeWeek(d,{...w,priorities},opts),after=load(next)
  if(after[c]<=before[c]||after.some((v,i)=>w.priorities?.[i]&&v<before[i])){
   row.reason='Darle prioridad no mejora el reparto sin afectar a tus prioridades.'
   continue
  }
  offers.push({c,kind:'flag',value:true,after})
  break
 }
 return {rows,offers,before,fatigue,message:offers.length?'Revisa cada alternativa por separado.':'Sin cambios de reparto recomendados.'}
}
export function balancePatch(w,offer){
 const key=offer.kind==='flag'?'priorities':'targets'
 return {[key]:w.targets.map((_,i)=>i===offer.c?offer.value:(w[key]?.[i]??false))}
}
