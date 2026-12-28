import {allAttempts} from './notes.mjs'
import {isLong} from './identity.mjs'
import {offInstrument} from './practice-mode.mjs'
// Additive B3 time accounting: unknown historical time is never labelled as playing.
export const STUDY_SCHEMA=9
export const upgradeStudy=d=>{if(d.version<STUDY_SCHEMA)d.version=STUDY_SCHEMA;return d}
export const clockDefaults=b=>({countdownSeconds:Number.isInteger(+b.countdownSeconds)&&+b.countdownSeconds>=0&&+b.countdownSeconds<=30?+b.countdownSeconds:0,autoRest:b.autoRest!==false,auto:b.autoNext!==false,openClock:!!b.openClock})
export const emptyClockStats=()=>({blockRest:0,countdown:0})
const present=v=>(typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isFinite(+v)&&+v>=0
const number=v=>present(v)?+v:0
// Manual values are explicitly recorded/corrected; measured values remain separately preserved.
// A legacy total without a breakdown stays unclassified, not inferred as playing.
export function resultTimes(r){
 const play=present(r.play)&&!r.autoPlay?number(r.play):number(r.timedPlay),shortRest=present(r.rest)&&!r.autoRestValue?number(r.rest):number(r.timedRest),other=number(r.timedOther)
 const classified=play+shortRest+other
 const exercise=present(r.min)&&(!r.autoMin||!present(r.elapsed))?number(r.min)*60:number(r.elapsed)
 return {play,shortRest,other,unknown:Math.max(0,exercise-classified),total:Math.max(exercise,classified),measured:present(r.elapsed)&&r.elapsed>0||present(r.min)||present(r.play)||present(r.rest)||classified>0}
}
// Kept here as plain names: clock is below the learning projection.
export const learned=['goodBpm','aimMet','difficulty','strategy','returned','dynamicReal','articulationReal','regReached','regControlled','regArticulated','regDynamic','regFunctional']
// A closed row can hold useful evidence even without a completion mark.
export const hasResult=r=>!!(r.done||resultTimes(r).measured||r.elapsed||r.timedOther||r.roundAttempts?.length||r.marks&&Object.keys(r.marks).length||r.noteRoute?.some(x=>allAttempts(x).length)||r.sets?.length||['bpm','attempt','ok','rating','quality','control','effort','before','after','last','reg','keys','note',...learned].some(k=>r[k]!==null&&r[k]!==undefined&&r[k]!==''))
// A zero from a fully classified B3 clock is evidence; legacy zero defaults are not.
export const timeCoverage=r=>({
 play:present(r.play)||number(r.timedPlay)>0||present(r.timedOther)&&number(r.elapsed)>0&&present(r.timedPlay),
 rest:present(r.rest)||number(r.timedRest)>0||present(r.timedOther)&&number(r.elapsed)>0&&present(r.timedRest),
 other:number(r.timedOther)>0||present(r.timedOther)&&number(r.elapsed)>0,
 total:resultTimes(r).measured
})
// De dónde sale cada tiempo de resultTimes: reloj («medido»), escrito («declarado»), suma de ambos («mixto») o «ausente».
// Un cero del reloj clasificado es un dato; un hueco, no.
export function timeSources(r){
 const seen=timeCoverage(r),typed=(k,auto)=>present(r[k])&&!r[auto]
 const play=typed('play','autoPlay')?'declarado':seen.play?'medido':'ausente',rest=typed('rest','autoRestValue')?'declarado':seen.rest?'medido':'ausente',other=seen.other?'medido':'ausente'
 if(!seen.total)return {total:'ausente',play,rest,other}
 const t=resultTimes(r),declared=typed('min','autoMin'),clock=number(r.elapsed)>0,own=declared||!present(r.elapsed)?number(r.min)*60:number(r.elapsed)
 const parts=new Set([play,rest,other].filter(x=>x!=='ausente'))
 // El total es lo mayor entre la duración del ejercicio y la suma de sus partes.
 if((declared||clock||present(r.min))&&own>=t.play+t.shortRest+t.other)return {total:declared?'declarado':'medido',play,rest,other}
 return {total:parts.size>1?'mixto':[...parts][0]||'medido',play,rest,other}
}
export function sessionTimes(s,preview=null){
 let play=0,off=0,shortRest=0,other=number(preview?.clockStats?.countdown??s.clockStats?.countdown),unknown=0,measured=false
 s.results.forEach((r,i)=>{
  const live=preview&&i===s.focus?{...r,elapsed:preview.elapsed,timedPlay:preview.play,timedRest:preview.rest,timedOther:preview.other}:r
  const x=resultTimes(live);if(offInstrument(s.items?.[i]))off+=x.play;else play+=x.play
  shortRest+=x.shortRest;other+=x.other;unknown+=x.unknown;measured||=x.measured
 })
 const blockRest=number(preview?.clockStats?.blockRest??s.clockStats?.blockRest)
 return {play,off,shortRest,blockRest,rest:shortRest+blockRest,other,unknown,total:play+off+shortRest+blockRest+other+unknown,measured:measured||blockRest>0||other>0}
}
export const addTimes=ss=>ss.reduce((a,s)=>{const x=sessionTimes(s);for(const k of ['play','off','shortRest','blockRest','rest','other','unknown','total'])a[k]+=x[k];a.measured||=x.measured;return a},{play:0,off:0,shortRest:0,blockRest:0,rest:0,other:0,unknown:0,total:0,measured:false})
export const timeText=x=>x.measured?'Ejecución '+Math.round(x.play)+' s'+(x.off?' · Sin instrumento '+Math.round(x.off)+' s':'')+' · Descansos '+Math.round(x.rest)+' s · Otros '+Math.round(x.other)+' s'+(x.unknown?' · Sin clasificar '+Math.round(x.unknown)+' s':'')+' · Total '+Math.round(x.total)+' s':'Sin tiempo registrado'
export function extendRest(s,seconds){
 if(!Number.isInteger(seconds)||seconds<=0||seconds>3600||s.timer.at)return false
 if(s.timer.pos%2===1){s.timer.left+=seconds;return true}
 const q=s.results[s.focus]?.q
 if(q?.enabled&&q.resting){q.restExtra=(q.restExtra||0)+seconds;return true}
 return false
}
export function restartRound(q,idx){q.i=idx;q.sec=0;q.resting=false;q.restExtra=0;delete q.attemptId;delete q.waiting}
// Update the prescription, not the live phase, unless the phase itself changed.
export function configureRound(q,x,long=false){
 const next={...q,...x,on:+x.on,off:+x.off,count:+x.count}
 if(long)return {...next,i:q.i,sec:q.sec,resting:q.resting}
 const changed=q.enabled!==next.enabled||q.on!==next.on||q.off!==next.off
 if(changed||q.i>next.count||q.i===next.count&&q.i<q.count)restartRound(next,Math.min(q.i,next.count))
 return next
}
export function attemptMark(r,mark){
 if(!['valid','discarded','unrated'].includes(mark))return false
 const a=r.roundAttempts?.find(x=>x.id===r.q?.attemptId)||r.roundAttempts?.at(-1)
 if(!a)return false
 a.mark=mark;return true
}
export function materializeTime(r){
 if(r.elapsed&&(r.min==null||r.min===''||r.autoMin)){r.min=String(Math.round(r.elapsed/6)/10);r.autoMin=true}
 if(r.timedPlay>0&&(r.play==null||r.play===''||r.autoPlay)){r.play=String(r.timedPlay);r.autoPlay=true}
 if(r.timedRest>0&&(r.rest==null||r.rest===''||r.autoRestValue)){r.rest=String(r.timedRest);r.autoRestValue=true}
}
export function finishRest(s){
 if(s.timer.at||s.timer.pos%2===1)return false
 const r=s.results[s.focus],q=r.q
 if(!q?.enabled||!q.resting)return false
 const attempt=r.roundAttempts?.find(x=>x.id===q.attemptId);if(attempt)attempt.complete=true
 restartRound(q,Math.min(q.count,q.i+1));return true
}

// On process restart, do not assume the user played during the unobserved gap.
export function recoverClock(d){
 const s=d.sessions.find(x=>!x.done)
 if(s?.timer?.at){s.timer.at=0;s.notice='Reloj recuperado en pausa · se conserva el último guardado.'}
 return d
}
// Configuration snapshot for history and reusing a session: no measurements,
// countdown state, attempt identities, or extension of actual rests.
export function configuredExercise(b,r){
 const q=r?.q
 if(!q)return {...b}
 const next={...b}
 if(q.countdownSeconds!=null)next.countdownSeconds=q.countdownSeconds
 if(q.autoRest!=null)next.autoRest=q.autoRest
 if(q.auto!=null)next.autoNext=q.auto
 if(q.openClock!=null)next.openClock=q.openClock
 if(!isLong(b)){
  if(q.enabled)Object.assign(next,{play:q.on,rest:q.off,attempt:q.count})
  else if(+b.play)Object.assign(next,{play:'',rest:'',attempt:''})
 }
 return next
}
// Segundos de reloj entre dos copias de una sesión abierta si no cambió nada más; si hay algo anotado, null.
export function clockOnly(before,after){
 if(!before||!after||before.done||after.done||before.focus!==after.focus||before.results.length!==after.results.length)return null
 const auto=['id','note','dynamic','on','off'],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const rest=({timer,clockStats,notice,elapsed,results,...s})=>s
 const result=({elapsed,timedPlay,timedRest,timedOther,roundAttempts,noteRoute,q,...r})=>[r,(roundAttempts||[]).filter(a=>a.mark!=='unrated').map(a=>[a.id,a.mark])]
 const route=r=>r.noteRoute?.map(({actualOn,actualOff,attemptId,...x})=>x),round=r=>r.q&&[r.q.enabled,r.q.on,r.q.off,r.q.count]
 // El primer segundo de reloj crea el recorrido de notas y la tanda con sus valores de partida.
 const ok=before.results.every((a,i)=>{const b=after.results[i],[ra,rb]=[route(a),route(b)]
  return same(result(a),result(b))&&(ra?same(ra,rb):!rb||rb.every(x=>Object.keys(x).every(k=>auto.includes(k))))&&(!a.q||same(round(a),round(b)))})
 return ok&&same(rest(before),rest(after))?sessionTimes(after).total-sessionTimes(before).total:null
}
