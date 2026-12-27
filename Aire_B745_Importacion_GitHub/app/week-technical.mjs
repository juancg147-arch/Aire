import {cleanNote,validRoute,noteRoute} from './notes.mjs'
import {exerciseId,isLong} from './identity.mjs'
import {exerciseParameters} from './parameters.mjs'

const only=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k))
const numeric=(v,min)=>Number.isInteger(v)&&v>=min&&v<=999
const text=(v,n)=>typeof v==='string'&&v.length<=n
const noteFields=['id','note','on','off','dynamic','profile','bpm','beats']
export function validTechnical(v,id){
 if(v===null)return true
 if(!v||!text(v.id,8192)||!v.id||v.id!==id)return false
 if(Object.hasOwn(v,'noteRoute')){
  const xs=v.noteRoute
  return only(v,['id','noteRoute'])&&Array.isArray(xs)&&xs.length>0&&xs.length<=120&&Array.from(xs).every(x=>
   only(x,noteFields)&&text(x.id,256)&&x.id.length>0&&
   (x.profile===undefined||Array.isArray(x.profile)&&x.profile.length<=12&&Array.from(x.profile).every(p=>only(p,['at','level'])))&&
   (x.bpm===undefined||numeric(x.bpm,1))&&(x.beats===undefined||Number.isFinite(x.beats)&&x.beats>0))&&validRoute(xs)
 }
 return only(v,['id','play','rest','attempt','reg','articulation','dynamic','sub'])&&Object.keys(v).length>1&&
 Object.entries(v).every(([k,x])=>k==='id'||(['play','rest','attempt'].includes(k)?numeric(x,k==='rest'?0:1):text(x,160)))
}
export function recipe(config,c,fields){
 const settings=[...(config.settings||Array(10).fill(null))]
 const previous=settings[c]||{id:config.exercises[c]}
 const next=fields===null?null:{...previous,...fields}
 if(next)for(const k of Object.keys(next))if(next[k]===undefined)delete next[k]
 settings[c]=next&&Object.keys(next).length>1?next:null
 return settings
}
export function cleanPlannedRoute(xs){
 return xs.map(x=>{
  const clean=cleanNote(x)
  return Object.fromEntries(noteFields.filter(k=>clean[k]!==undefined).map(k=>[k,k==='profile'?clean.profile.map(({at,level})=>({at,level})):clean[k]]))
 })
}
export function applyTechnical(b,setting){
 if(!setting)return b
 if(!validTechnical(setting,exerciseId(b))||isLong(b)!==!!setting.noteRoute)throw Error('Revisa la configuración del ejercicio semanal.')
 const {id,...fields}=structuredClone(setting)
 for(const k of ['play','rest','attempt'])if(k in fields)fields[k]=String(fields[k])
 return {...b,...fields}
}
export function technicalLabel(b){const v=exerciseParameters(b);return v.kind==='long'?v.compact:v.technique}
