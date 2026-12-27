import {today} from './model.js'
import {startInfo} from './agenda.mjs'
import {begin,running,startClock} from './engine.mjs'

// Explicit action for today's scheduled appointment only.
export function startToday(d,pid,now=Date.now()){
 const active=running(d)
 if(active?.pid===pid)return active
 const info=startInfo(d,pid)
 if(info.error)throw Error(info.error)
 if(!info.o||info.o.date!==today())throw Error('La fecha ha cambiado. Revisa la sesión antes de empezar.')
 const s=begin(info.entry.c,info.entry.p,undefined,info.o)
 s.flexClock=true
 s.date=today()
 if(!startClock(s,now))throw Error('Revisa el primer ejercicio antes de empezar.')
 d.sessions.push(s)
 delete d.chosen
 return s
}
export function enableStudySound(d,audio){
 if(d.muted)return
 try{
  if(audio.current?.state==='closed')audio.current=null
  audio.current??=new (window.AudioContext||window.webkitAudioContext)()
  audio.current.resume().catch(()=>{})
 }catch{}
}

// Opening a paused session remains separate from explicitly starting its clock.
export function canResumeClock(s){
 if(!s?.sessionId||s.done||!s.timer||s.timer.at||!s.items[s.focus]||s.results[s.focus]?.done)return false
 if(s.timer.pos%2)return s.timer.left>0
 const q=s.results[s.focus]?.q
 return !q?.enabled||q.i<q.count
}
export function resumeClock(d,sessionId,now=Date.now()){
 const s=running(d)
 if(!canResumeClock(s)||s.sessionId!==sessionId||startInfo(d,s.pid).error||!startClock(s,now))
  throw Error('La sesión ha cambiado. Ábrela para revisar el ejercicio actual.')
 return s
}

// Rows are already sorted by the agenda. Keep overdue sessions reachable.
export function nextPending(rows,day,local=new Date()){
 const pending=rows.filter(x=>['scheduled','overdue'].includes(x.state))
 const time=[local.getHours(),local.getMinutes()].map(n=>String(n).padStart(2,'0')).join(':')
 return (day===today()&&pending.find(x=>!x.time||x.time>=time))||pending[0]
}
