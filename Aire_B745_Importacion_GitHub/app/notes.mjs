// Plan and actual route are separate. Stable note identities preserve annotations,
// even when the player inserts, removes or reorders a note.
export const freshId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
export const defaultNotes=b=>/centro|registro medio/i.test(b.route||b.name)?
 'Do4 Re4 Mi4 Fa4 Sol4 La4 Si4 Do5'.split(' '):
 /diat|mayor|do6/i.test(b.route||b.name)?
 'Do4 Re4 Mi4 Fa4 Sol4 La4 Si4 Do5 Re5 Mi5 Fa5 Sol5 La5 Si5 Do6'.split(' '):
 'Do4 Si3 Si♭3 La3 La♭3 Sol3 Do♯4 Re4 Re♯4 Mi4 Fa4 Fa♯4 Sol4 Sol♯4 La4 La♯4 Si4 Do5'.split(' ')
export const pitch=n=>typeof n==='string'&&/^(Do|Re|Mi|Fa|Sol|La|Si)[♯♭]?[1-7]$/.test(n)
export const dynamics=['pp','p','mp','mf','f','ff']
export function dynamicProfile(x){
 if(Array.isArray(x.profile)&&x.profile.length>=2)return x.profile
 const values=String(x.dynamic||'p – mf – p').match(/(?:pp|mp|mf|ff|p|f)/g)||['p','mf','p']
 return (values.length===1?[values[0],values[0]]:values).map((level,i,a)=>({at:Math.round(100*i/(a.length-1)),level}))
}
export const cleanNote=({mark,actualOn,actualOff,attemptId,attempts,...x})=>x
export const recorded=x=>!!(x.actualOn||x.actualOff||x.mark||x.attempts?.length)
export function allAttempts(x){
 const {attempts=[],...latest}=x
 return [...attempts,...(latest.actualOn||latest.actualOff||latest.mark?[latest]:[])]
}
export function archiveAttempt(x){
 const {attempts=[],...last}=x
 const history=structuredClone(attempts)
 if(last.actualOn||last.actualOff||last.mark)history.push({...structuredClone(last),attemptId:last.attemptId||freshId()})
 return {...cleanNote(x),attempts:history}
}
export const noteResults=(b,r)=>noteRoute(b,r).map(x=>allAttempts(x).map(a=>[a.mark,a.actualOn!=null?a.actualOn+' s':'',a.actualOff!=null?a.actualOff+' s pausa':''].filter(Boolean).join(' · ')).join(' / '))
export const hasNoteResults=r=>!!(r.marks||r.noteRoute?.some(recorded))

export const duration=(v,fallback,min=0)=>Number.isInteger(+v)&&v!==''&&v!=null&&+v>=min&&+v<=999?+v:fallback
export const noteRoute=(b,r={})=>{
 const q=r.q||{},on=duration(q.on,duration(b.play,16,1),1),off=duration(q.off,duration(b.rest,on))
 const base=r.noteRoute||b.noteRoute||defaultNotes(b).map((note,i)=>({id:'n'+i,note}))
 return base.map((x,i)=>({id:x.id||'n'+i,note:x.note,on:duration(x.on,on,1),off:duration(x.off,off),dynamic:x.dynamic||'p – mf – p',...(x.attempts?{attempts:structuredClone(x.attempts)}:{}),...(x.attemptId?{attemptId:x.attemptId}:{}),...(x.profile?{profile:x.profile.map(z=>({...z}))}:{}),...(x.bpm?{bpm:x.bpm}:{}),...(x.beats?{beats:x.beats}:{}),...(typeof x.actualOn==='number'?{actualOn:x.actualOn}:{}),...(typeof x.actualOff==='number'?{actualOff:x.actualOff}:{}),...(x.mark||r.marks?.[i]?{mark:x.mark||r.marks[i]}:{})}))
}
export const routeSeconds=xs=>xs.reduce((a,x)=>a+x.on+x.off,0)
export const validRoute=xs=>Array.isArray(xs)&&xs.length>0&&xs.length<=120&&new Set(xs.map(x=>x?.id)).size===xs.length&&xs.every(x=>x&&typeof x.id==='string'&&pitch(x.note)&&(!x.attempts||Array.isArray(x.attempts)&&x.attempts.every(a=>a&&!a.attempts&&typeof a.attemptId==='string'&&validRoute([a])))&&Number.isInteger(x.on)&&x.on>=1&&x.on<=999&&Number.isInteger(x.off)&&x.off>=0&&x.off<=999&&typeof x.dynamic==='string'&&x.dynamic.length<=80&&(!x.bpm||Number.isInteger(x.bpm)&&x.bpm>=1&&x.bpm<=300)&&(!x.beats||Number.isFinite(x.beats)&&x.beats>0&&x.beats<=5000)&&(!x.profile||Array.isArray(x.profile)&&x.profile.length>=2&&x.profile.length<=12&&x.profile[0].at===0&&x.profile.at(-1).at===100&&x.profile.every((p,i)=>Number.isInteger(p.at)&&p.at>=0&&p.at<=100&&(!i||p.at>x.profile[i-1].at)&&dynamics.includes(p.level)))&&['actualOn','actualOff'].every(k=>x[k]==null||Number.isFinite(x[k])&&x[k]>=0)&&(!x.mark||['Bien','Revisar','Omitida','Descartada'].includes(x.mark)))
export function setRoute(b,r,route,{correction=false}={}){
 if(!validRoute(route))throw Error('Recorrido inválido')
 const old=noteRoute(b,r),q=r.q
 if(!correction)for(const prior of old.filter(recorded)){
  const next=route.find(x=>x.id===prior.id)
  if(!next||prior.note!==next.note||prior.actualOn!==next.actualOn||prior.actualOff!==next.actualOff||
    JSON.stringify(prior.attempts)!==JSON.stringify(next.attempts)||
    ((prior.actualOn||prior.actualOff)&&routeSignature([prior])!==routeSignature([next])))
    throw Error('Esta nota tiene registro. Usa Repetir para crear un intento nuevo o corrígela desde Evolución.')
 }
 const current=q&&old[q.i],idx=current?route.findIndex(x=>x.id===current.id):-1
 // Never discard earlier elapsed play/rest. Resume interruptible phase only if
 // the same entry survives without changing its duration.
 if(q){
  const added=route.findIndex(x=>!old.some(y=>y.id===x.id))
  const next=idx>=0?idx:q.i>=old.length?(added>=0?added:route.length):Math.min(q.i,route.length-1)
  const keep=idx>=0&&current.note===route[idx].note&&current.on===route[idx].on&&current.off===route[idx].off
  const extra=keep&&q.resting?q.restExtra||0:0
  r.q={...q,i:next,count:route.length,sec:keep&&q.sec<(q.resting?route[idx].off+extra:route[idx].on)?q.sec:0,resting:keep?q.resting:false,restExtra:extra}
 }
 r.noteRoute=structuredClone(route);delete r.marks
}
export function flagNote(b,r,i,mark){
 const route=noteRoute(b,r)
 if(!route[i])return
 if(mark)route[i].mark=mark;else delete route[i].mark
 r.noteRoute=route;delete r.marks
}
export const routeSignature=xs=>xs.map(({note,on,off,dynamic,bpm,beats,profile})=>[note,on,off,dynamic,...(bpm||beats||profile?[bpm||'',beats||'',JSON.stringify(profile||[])]:[])].join(':')).join(';')
export const noteSummary=(b,r)=>{
 const results=noteResults(b,r)
 return noteRoute(b,r).map((x,i)=>x.note+' '+x.on+'s/'+x.off+'s '+x.dynamic+(results[i]?' · '+results[i]:'')).join(', ')
}
