const length=x=>new TextEncoder().encode(JSON.stringify(x)).length
// Amplía un diario ficticio con sesiones pasadas y sin cita, hasta acercarse a un tamaño.
export function enlarge(diary,bytes){
 const d=structuredClone(diary),done=d.sessions.filter(s=>s.done),from=Date.parse(done.map(s=>s.date).sort()[0]),more=[]
 let size=length(d)
 for(let n=0;;n++){
  const s={...structuredClone(done[n%done.length]),id:'medida-'+n,date:new Date(from-(1+Math.floor(n/2))*864e5).toISOString().slice(0,10),pid:null,cid:null}
  for(const k of ['sessionId','oid','scheduledDate','scheduledTime'])delete s[k]
  size+=length(s)+1;if(size>bytes)break
  more.unshift(s)
 }
 d.sessions.unshift(...more);return d
}
