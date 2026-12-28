// Shared read-only parameter presentation. Never infer actual execution from a prescription.
import {noteRoute,cleanNote,dynamicProfile,routeSeconds,duration,allAttempts} from './notes.mjs'
import {isLong} from './identity.mjs'
import {practiceLabel} from './practice-mode.mjs'
import {configuredExercise} from './clock.mjs'

const present=v=>v!==null&&v!==undefined&&(typeof v!=='string'||v.trim()!=='')
const positive=v=>present(v)&&Number.isFinite(+v)&&+v>0
const join=xs=>xs.filter(Boolean).join(' · ')
const span=xs=>{const lo=Math.min(...xs),hi=Math.max(...xs);return lo===hi?String(lo):lo+'–'+hi}
export const noteTempo=(entry,base)=>positive(entry?.bpm)?+entry.bpm:positive(base)?+base:60
export const secondsText=v=>present(v)&&Number.isFinite(+v)&&+v>=0?Number(v)+' s':'—'
export const dynamicsText=entry=>join(dynamicProfile(entry).map(p=>p.level+' '+p.at+'%'))
export function noteParameters(entry,baseTempo){
 const tempo=noteTempo(entry,baseTempo)
 return {note:entry.note,on:entry.on,off:entry.off,tempo,tempoExplicit:positive(entry.bpm),beats:entry.beats||entry.on*tempo/60,notatedBeats:positive(entry.beats)?+entry.beats:null,dynamic:entry.dynamic,profile:dynamicsText(entry),actualOn:secondsText(entry.actualOn),actualOff:secondsText(entry.actualOff)}
}
export function routeParameters(xs,baseTempo){
 if(!xs.length)return {entries:[],count:0,play:0,rest:0,total:0,tempo:'—',dynamic:'—',technique:'Sin notas',routeText:''}
 const entries=xs.map(x=>noteParameters(x,baseTempo))
 const play=xs.reduce((a,x)=>a+x.on,0),rest=xs.reduce((a,x)=>a+x.off,0),tempi=entries.map(x=>x.tempo)
 const sameProfile=entries.every(x=>x.profile===entries[0].profile)
 const dynamic=sameProfile?[...new Set(dynamicProfile(xs[0]).map(p=>p.level))].length===1?dynamicProfile(xs[0])[0].level:dynamicProfile(xs[0]).map(p=>p.level).join(' – '):'Dinámica por nota'
 const on=span(xs.map(x=>x.on))+' s por nota',off=span(xs.map(x=>x.off))+' s de pausa'
 return {entries,count:xs.length,play,rest,total:routeSeconds(xs),tempo:span(tempi)+' BPM de referencia',dynamic,
  technique:join([xs.length+' notas',on,off,dynamic]),routeText:xs.map(x=>x.note).join(' → ')}
}
export function exerciseParameters(b,r){
 if(!b)return {compact:'',technique:'',details:[],minutes:null}
 const c=configuredExercise(b,r),minutes=positive(c.min)?+c.min:null
 if(isLong(b)){
  const route=routeParameters(noteRoute(b,r),c.bpm)
  return {kind:'long',minutes,route,tempo:route.tempo,technique:route.technique,
   compact:join([practiceLabel(b),route.technique,route.tempo]),details:[...(practiceLabel(b)?[['Práctica',practiceLabel(b)]]:[]),['Recorrido',route.count+' notas escritas'],['Ejecución prevista',secondsText(route.play)],['Descanso previsto',secondsText(route.rest)],['Total de una vuelta',secondsText(route.total)],['Tempo de referencia',route.tempo.replace(' de referencia','')]]}
 }
 const timed=duration(c.play,0,1)>0,on=timed?duration(c.play,16,1):null,off=timed?duration(c.rest,on):null,count=timed?duration(c.attempt,3,1):positive(c.attempt)?+c.attempt:null
 const tempo=positive(c.bpm)?+c.bpm+' BPM':'Sin fijar',pulse=c.sub||''
 const series=timed?count+' rep. × '+on+' s / '+off+' s de pausa':count?count+' rep. sin reloj de series':''
 const clock=timed?'':c.openClock?'Cronómetro ascendente':''
 const technique=join([c.reg,c.articulation,c.dynamic,series,clock])
 return {kind:'standard',minutes,tempo,pulse,technique,series,timed,on,off,count,compact:join([practiceLabel(b),positive(c.bpm)?tempo:'',pulse,technique]),
  details:[...(practiceLabel(b)?[['Práctica',practiceLabel(b)]]:[]),['Tempo previsto',tempo],...(pulse?[['Pulso',pulse]]:[]),...(c.reg?[['Registro',c.reg]]:[]),...(c.articulation?[['Articulación',c.articulation]]:[]),...(c.dynamic?[['Dinámica',c.dynamic]]:[]),...(count?[['Repeticiones',String(count)]]:[]),...(timed?[['Tocar por repetición',secondsText(on)],['Pausa por repetición',secondsText(off)],['Total de la serie',secondsText((on+off)*count)]]:clock?[['Reloj',clock]]:[])]}
}
// A configuration snapshot for display/export; do not alter configuredExercise,
// which is also used by the progression engine and its comparison keys.
export function prescriptionSnapshot(b,r){
 const c=configuredExercise(b,r)
 return isLong(b)?{...c,noteRoute:noteRoute(b,r).map(cleanNote)}:c
}
export function prescriptionText(b){
 const v=exerciseParameters(b),c=b
 const flags=[c.tempo===true?'Registro de tempo real habilitado':c.tempo===false?'Registro de tempo real deshabilitado':'',c.countdownSeconds?'Cuenta atrás '+c.countdownSeconds+' s':'',c.autoRest===false?'Descanso manual':'',c.autoNext===false?'Avance manual':'']
 const route=v.route?.entries.map(x=>x.note+' '+x.on+' s / '+x.off+' s · '+x.tempo+' BPM de referencia'+(x.notatedBeats!=null?' · '+x.notatedBeats+' pulsos escritos':'')+' · '+x.profile).join('; ')
 return join([v.minutes!=null?'Tiempo previsto: '+v.minutes+' min':'',v.compact||'Sin parámetros técnicos fijados',v.route?'Una vuelta: '+secondsText(v.route.total)+' con pausas':'',route,...flags])
}
export function recordedRouteText(b,r){
 return noteRoute(b,r).map(x=>{
  const attempts=allAttempts(x)
  if(!attempts.length)return ''
  return x.note+': '+attempts.map((a,i)=>'Intento '+(i+1)+' · '+join([a.mark||'Sin valorar','previsto '+a.on+' s / '+a.off+' s','real '+secondsText(a.actualOn)+' / '+secondsText(a.actualOff),noteTempo(a,b.bpm)+' BPM de referencia','dinámica prescrita '+dynamicsText(a)])).join(' | ')
 }).filter(Boolean).join('; ')
}
