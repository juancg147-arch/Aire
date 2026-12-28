import {addDays,validDay,weekDays} from './agenda.mjs'
import {exerciseId} from './identity.mjs'
import {resultTimes} from './clock.mjs'

// A transient comparison of planning inputs, never a field of a stored week.
// Exclude free text, corrections, recordings and results outside the load window.
export function weekBasis(d,now){
 const first=addDays(weekDays(now)[0],-14)
 const sessions=d.sessions.filter(s=>s.date>=first&&s.date<=now&&validDay(s.date)).map(s=>[
  s.sessionId,s.date,s.done,s.partial,s.after,
  s.done?s.items.map((b,j)=>{
   const r=s.results[j],time=resultTimes(r)
   return [exerciseId(b),b.c,b.ref,b.variant,b.sub,b.reg,b.route,b.fragment,b.attempt,b.play,b.rest,b.articulation,b.dynamic,b.noteRoute,b.practice,
    r.done,time.total,time.measured,r.bpm,r.sub,r.reg,r.route,r.fragment,r.attempt,r.ok,r.effort,r.quality,r.control,r.rating,r.after,
    r.sets?.map(x=>[x.bpm,x.attempt,x.ok,x.effort]),r.marks,r.noteRoute,r.roundAttempts?.map(x=>[x.round,x.complete,x.mark]),
    r.q&&[r.q.enabled,r.q.on,r.q.off,r.q.count]]
  }):null])
 const targets=(d.weeklyPlans||[]).filter(w=>w.start>=first&&w.start<=now).map(w=>[w.start,w.targets])
 const goals=(d.goals||[]).filter(g=>!g.closed&&Number.isInteger(g.focusCategory)).map(g=>[g.focusCategory,g.focusExercise,g.focusMinutes,g.focusMode,g.focusStep])
 return JSON.stringify([now,d.fatigueLimit,sessions,targets,goals])
}
export function checkBasis(before,after){
 if(before!==after)throw Error('Han cambiado los registros o los objetivos. Vuelve a revisar la semana antes de guardar.')
}
