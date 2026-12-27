// Recovery presentation and validation. No diary data is deleted or truncated.
import {bytes,DIARY_LIMIT,revisionOK,restoreDiary} from './persistence.mjs'
export const RECENT_REVISIONS=12,DAILY_REVISION_DAYS=14
export function capacityInfo(d){
 const used=bytes(d),ratio=used/DIARY_LIMIT
 return {used,limit:DIARY_LIMIT,ratio,percent:Math.round(ratio*100),level:used>DIARY_LIMIT?'full':ratio>=.85?'urgent':ratio>=.70?'warning':'normal'}
}
export const sizeText=n=>n>=1000000?(n/1000000).toLocaleString('es-ES',{maximumFractionDigits:2})+' MB':Math.round(n/1000).toLocaleString('es-ES')+' KB'
export function diarySummary(d){
 const sessions=d.sessions||[],completed=sessions.filter(s=>s.done),dates=completed.map(s=>s.date).filter(x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)).sort()
 return {sessions:sessions.length,completed:completed.length,active:sessions.length-completed.length,activities:d.ensayos?.length||0,plans:(d.standalone?.length||0)+(d.cycles||[]).reduce((n,c)=>n+c.plans.length,0),last:dates.at(-1)||null,bytes:bytes(d)}
}
export async function hashText(raw){const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')}
export function revisionNumber(raw){if(typeof raw!=='string'||!/^([1-9]\d*)$/.test(raw))return null;const n=Number(raw);return revisionOK(n)?n:null}
export function checkedHistory(x,uid){
 if(!x||x.uid!==uid||!revisionOK(x.currentRev)||!Array.isArray(x.revisions)||x.revisions.length>100||x.revisions.some(r=>!revisionOK(r.rev)||r.rev<=0||r.rev>=x.currentRev||!Number.isSafeInteger(r.bytes)||r.bytes<0||!Number.isSafeInteger(r.capturedAt)||r.capturedAt<0||!['migration','previous','automatic'].includes(r.reason)||typeof r.protected!=='boolean')||new Set(x.revisions.map(r=>r.rev)).size!==x.revisions.length)throw Error('No se pudo verificar el historial.')
 return x
}
export async function checkedRevision(x,uid,rev){
 if(!x||x.uid!==uid||x.rev!==rev||!revisionOK(x.currentRev)||x.currentRev<=rev||typeof x.raw!=='string'||typeof x.digest!=='string'||typeof x.restorable!=='boolean'||typeof x.integrity!=='string'||!['verified','unchecked','mismatch'].includes(x.integrity))throw Error('No se pudo verificar la revisión.')
 if(await hashText(x.raw)!==x.digest)throw Error('La copia recibida no coincide con su huella.')
 if(!x.restorable||x.integrity==='mismatch')return {...x,diary:null,summary:null}
 try{const diary=restoreDiary(JSON.parse(x.raw),{now:true});return {...x,diary,summary:diarySummary(diary)}}catch{return {...x,diary:null,summary:null}}
}
