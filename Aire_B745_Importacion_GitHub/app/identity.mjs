import {measurementError} from './result-data.mjs'
import {freshId} from './notes.mjs'

// A legacy signature is assigned once. References and variants are independent
// dimensions. Editing a displayed label never rewrites an existing identifier.
const normalized = x => String(x ?? '').normalize('NFC').trim().toLowerCase()
export const legacyKey = b => JSON.stringify([b.method,b.name,b.ref,b.variant].map(normalized))
export const exerciseId = b => b.exerciseId || legacyKey(b)
export const isLong = b => b?.kind ? b.kind==='long' : b?.c===1 && (!!b.noteRoute || /largas/i.test(b.name))
export function identify(b){
  b.exerciseId ||= legacyKey(b)
  b.kind ||= isLong(b) ? 'long' : 'standard'
  return b
}
export function attachSlots(p){
  const slots=new Set()
  for(const b of p.items){
    identify(b)
    if(!b.slotId || slots.has(b.slotId)) b.slotId=freshId()
    slots.add(b.slotId)
    b.revision ||= 1
  }
  return p
}
export function prepare(d){
  for(const x of d.custom)identify(x)
  for(const p of d.templates)attachSlots(p)
  for(const p of d.savedGroups)attachSlots(p)
  for(const p of [...d.cycles.flatMap(c=>c.plans),...(d.standalone||[])]){
    p.lineage ||= p.id
    attachSlots(p)
  }
  return d
}
// Infer only exact, unique legacy copies inside one mesocycle.
// Different destinations still require individual selection by the user.
function linkLegacy(d){
  const anchors=new Map()
  const token=b=>JSON.stringify([legacyKey(b),b.fragment??null,b.c])
  for(const c of d.cycles){
    const signature=p=>JSON.stringify([c.meso,normalized(p.title),p.items.map(token).sort()])
    const keys=c.plans.map(signature)
    for(const [i,p] of c.plans.entries()){
      if(p.lineage||!p.items.length||keys.indexOf(keys[i])!==keys.lastIndexOf(keys[i]))continue
      const old=anchors.get(keys[i])
      if(!old){anchors.set(keys[i],attachSlots(p));continue}
      p.lineage=old.id
      for(const row of p.items){
        const matches=old.items.filter(x=>token(x)===token(row))
        if(matches.length===1)row.slotId=matches[0].slotId
      }
    }
  }
}
export function upgradeIdentity(d){
  if(d.version<7)linkLegacy(d)
  prepare(d)
  if(d.version<7){
    for(const s of d.sessions){
      const p=d.cycles.find(c=>c.id===s.cid)?.plans.find(p=>p.id===s.pid)
      if(!p && s.done && s.pid)s.archivedSource=true
      if(s.done)continue
      // An old, ambiguous origin stays unlinked. Never update it by position.
      for(const row of s.items){
        identify(row)
        const matches=p?.items.filter(b=>legacyKey(b)===legacyKey(row)&&b.fragment===row.fragment)
        if(matches?.length===1 && row.index!==-1){
          row.slotId=matches[0].slotId
          row.sourceRev=matches[0].revision
        }
      }
    }
    d.version=7
  }
  return d
}
export function sourceIndex(p,b){
  if(!b.slotId||b.index===-1)return -1
  return p.items.findIndex(x=>x.slotId===b.slotId && x.revision===b.sourceRev)
}
// Only explicit edits made in Study are propagated. In particular, keep the
// template's duration, register and variant if today's adapted values weren't edited.
const sessionMeta=new Set(['slotId','revision','group','sourceRev','adaptIndex','index','planIndex','sourceKey','original'])
export function templateEdit(template,before,after){
  const next=structuredClone(template),replaced=exerciseId(before)!==exerciseId(after)
  for(const k of new Set([...Object.keys(before),...Object.keys(after),...(replaced?Object.keys(template):[])])){
    if(sessionMeta.has(k))continue
    const changed=k==='min'?+before[k]!==+after[k]:JSON.stringify(before[k])!==JSON.stringify(after[k])
    if((replaced&&k!=='min')||changed){
      if(after[k]===undefined)delete next[k]
      else next[k]=structuredClone(after[k])
    }
  }
  return next
}
export function replaceSlot(old,next){
  return {...structuredClone(next),slotId:old.slotId,revision:old.revision+1,group:old.group}
}
export function transaction(plans,fn){
  const before=structuredClone(plans)
  try{fn()}catch(error){plans.forEach((p,i)=>restore(p,before[i]));throw error}
  return plans.map((p,i)=>({id:p.id,before:before[i],after:JSON.stringify(p)}))
}
function restore(p,value){
  for(const k of Object.keys(p))delete p[k]
  Object.assign(p,structuredClone(value))
}
export function undoTransaction(d,changes){
  const plans=[...d.cycles.flatMap(c=>c.plans),...(d.standalone||[])]
  const targets=changes.map(change=>plans.find(p=>p.id===change.id))
  if(changes.some((change,i)=>!targets[i] || JSON.stringify(targets[i])!==change.after))return false
  changes.forEach((change,i)=>restore(targets[i],change.before))
  return true
}
export function correctResult(s,j,next){
  // Unrelated note corrections can preserve a legacy value, never introduce one.
  const error=measurementError(next)
  if(error&&['attempt','ok','bpm','effort','sets'].some(k=>JSON.stringify(next[k])!==JSON.stringify(s.results[j][k])))throw Error(error)
  s.corrections??=[]
  s.corrections.push({at:new Date().toISOString(),index:j,previousResult:structuredClone(s.results[j])})
  s.results[j]=structuredClone(next)
}
