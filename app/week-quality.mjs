import {offInstrument} from './practice-mode.mjs'
import {measurements,exploring,notAchieved,highEffort} from './result-data.mjs'
import {key,metric} from './engine.mjs'
import {hasResult,resultTimes} from './clock.mjs'
import {exerciseId,isLong} from './identity.mjs'
import {metricValue} from './evolution.mjs'
import {validDay} from './agenda.mjs'
import {cautionFor,resultDetails,reliable} from './goal-quality.mjs'

// One observation per date, following the same order as the history view.
// `progress`: para proponer subir o bajar, lo explorado queda aparte y solo avisa por esfuerzo, y manda lo que Juan anotó como no conseguido.
// Sin él, la lectura es la de siempre: la usa la recomendación de minutos.
export function qualityWindow(sessions,b,from,to,{progress=false}={}){
 const byDay=new Map(),pulse=!isLong(b)&&metric(b)&&+b.bpm>0?+b.bpm:null
 const expected=key(b),different=[]
 let warning='',partial=false,other=0,unmeasured=false,missingTempo=false
 for(const s of sessions){
  if(!s.done||!validDay(s.date)||s.date<from||s.date>to)continue
  s.items.forEach((item,j)=>{
   const r=s.results[j]
   if(item.c!==b.c||offInstrument(item)!==offInstrument(b)||!hasResult(r))return
   if(progress&&exploring(r)){
    if(highEffort(r))warning||=cautionFor(r)
    other++;if(exerciseId(item)===exerciseId(b))different.push({date:s.date,reason:'Exploración'})
    return
   }
   warning||=cautionFor(r)
   if(exerciseId(item)!==exerciseId(b)||isLong(item)!==isLong(b)){other++;return}
   const data=measurements(r),tempo=metricValue(data.values.bpm,'bpm')
   if(key(item,r)!==expected){
    different.push({date:s.date,reason:isLong(b)?'Otro recorrido o configuración':r.reg&&r.reg!==b.reg?'Otro registro · '+r.reg:'Otra configuración'})
    other++;return
   }
   if(pulse!==null&&tempo!==pulse){
    if(!tempo)missingTempo=true
    if(tempo||data.mixed)different.push({date:s.date,reason:tempo?tempo+' BPM':'Varios tempos'})
    other++;return
   }
   if(s.partial||!r.done){partial=true;return}
   const measured=resultTimes(r).total>0
   if(!measured)unmeasured=true
   byDay.set(s.date,{date:s.date,session:s.title,good:reliable({r})&&!(progress&&notAchieved(r)),missed:progress&&notAchieved(r),measured,
    stats:resultDetails(r),warning:cautionFor(r)})
  })
 }
 const days=[...byDay.values()].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2)
 return {from,to,pulse,days,different,partial,other,warning,unmeasured,missingTempo,
  ready:days.length===2&&days.every(x=>x.good)&&!warning&&!partial&&!missingTempo}
}

export function qualityReason(window){
 if(window.warning)return window.warning+'. Revisa la carga de esta técnica.'
 if(window.missingTempo)return window.different?.some(x=>x.reason==='Varios tempos')?'Hay varios tempos en un mismo registro. Revisa las series.':'Falta el tempo registrado del ejercicio.'
 if(window.partial)return 'Hay una ejecución parcial del ejercicio.'
 const weak=window.days.find(x=>!x.good)
 if(weak?.missed)return 'Consolida el ejercicio: anotaste «A medias» o «No conseguido».'
 if(weak)return weak.stats.length?'Consolida el ejercicio. Registro para revisar · '+weak.stats.join(' · ')+'.':'Falta una valoración favorable del ejercicio.'
 if(window.days.length<2)return 'Faltan dos días favorables con el mismo ejercicio, parámetros y tempo cuando corresponda.'
 return ''
}
