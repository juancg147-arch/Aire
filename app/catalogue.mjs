// One catalogue projection. Identity is persistent; configuration and history are snapshots.
import {MAIN_METHOD,mainFirst} from './main-reference.mjs'
import {toggleAlso} from './capacities.mjs'
import {validGrade} from './demand.mjs'
import {catalog,categories,item,teacher} from './model.js'
import {books,units,unitFor,topics,cichowiczKind} from './guides.js'
import {dossiers} from './knowledge/methods.js'
import {exerciseId,identify,legacyKey,isLong} from './identity.mjs'
import {freshId,cleanNote,defaultNotes,noteRoute} from './notes.mjs'
export const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()
export const unitKey=u=>JSON.stringify([u[0],u[1],u[2]])
const tagsToCategory={sonido:1,aire:3,cambio:4,dedos:5,picado:6,multiple:6,bend:2,saltos:7,registro:8,pedal:9,musica:3}
export function guideItem(u,c){
 const tag=u[5].split(' ')[0]
 return identify({method:books[u[0]][0],name:u[1],ref:(['pr','col'].includes(u[0])?'':'PDF ')+u[2],min:5,c:c??tagsToCategory[tag]??0,variant:'',bpm:'',sub:''})
}
const aliases={'clarke':'cl','arban':'ar','bai lin':'bai','cichowicz / friedrich':'fr','cichowicz':'vc','tony molina':'mo','stamp':'st','sachs':'sa','chris gekker':'ge','vizzutti':'vi','schlossberg':'sc','nathan ost i':'os','nathan ost ii':'ot','exercicis rutinaris':'pe','levi farrar':'fa','propio':'pr','rutina personal':'pr','libro de bending':'pr'}
const direct=new Map(Object.entries(books).map(([id,b])=>[normalize(b[0]),id]))
const OTHER_CICHOWICZ='custom:cichowicz'
export function methodId(b){
 const m=normalize(b.method)
 const cichowicz=cichowiczKind(b)
 if(cichowicz)return cichowicz==='other'?OTHER_CICHOWICZ:cichowicz
 return direct.get(m)||aliases[m]||'custom:'+m
}
const blank=()=>({methodPrefs:[],exercisePrefs:[]})
export const prefs=d=>d.libraryPrefs||blank()
export const exercisePref=(d,b)=>prefs(d).exercisePrefs.find(x=>x.id===(typeof b==='string'?b:exerciseId(b)))||{}
export const methodPref=(d,id)=>prefs(d).methodPrefs.find(x=>x.id===id)||{}
const textKeys=['name','method','ref','variant']
export function displayExercise(d,b){
 const meta=exercisePref(d,b),display={...b}
 for(const k of textKeys)if(typeof meta[k]==='string'&&meta[k].trim())display[k]=meta[k]
 // Renaming a legacy long-note exercise must not change its implicit route.
 if(isLong(b)&&!b.noteRoute&&JSON.stringify(defaultNotes(b))!==JSON.stringify(defaultNotes(display)))display.noteRoute=noteRoute(b).map(cleanNote)
 // For legacy untagged rows, keep the identity before applying presentation corrections.
 display.exerciseId=exerciseId(b)
 // A presentation hint only; never serialised into plans or historical copies.
 if(meta.name?.trim())Object.defineProperty(display,'catalogueName',{value:meta.name,enumerable:false})
 if(meta.method?.trim())Object.defineProperty(display,'catalogueMethod',{value:meta.method,enumerable:false})
 return display
}
const unitByID=new Map(units.map(u=>[exerciseId(guideItem(u)),u]))
export function sourceFor(b){
 const exact=unitByID.get(exerciseId(b))
 if(exact)return {unit:exact,exact:legacyKey(b)===legacyKey(guideItem(exact))}
 const related=unitFor(b)
 return related?{unit:related,exact:false}:null
}
const withoutSlot=b=>{
 const {slotId,revision,group,index,planIndex,adaptIndex,sourceRev,sourceKey,original,practice,aim,...x}=structuredClone(b)
 if(x.noteRoute)x.noteRoute=x.noteRoute.map(cleanNote)
 return identify(x)
}
export function cleanCatalogueExercise(b){return withoutSlot(b)}
export function savePersonalExercise(d,b,parent=null){
 const row=withoutSlot(b)
 // New variant, never rename/reuse the parent's ID, even when its parameters match.
 row.exerciseId=freshId();row.own=true;row.origin=parent?'variant':'personal'
 if(parent)row.parentExerciseId=typeof parent==='string'?parent:exerciseId(parent)
 else delete row.parentExerciseId
 if(!row.name?.trim()||!row.method?.trim()||!Number.isInteger(+row.min)||+row.min<1||+row.min>120)throw Error('Indica método, nombre y duración válidos.')
 row.min=+row.min
 d.custom.push(row);return row
}
const seed=[...teacher().plans.flatMap(p=>p.items),...catalog.flatMap((rows,c)=>rows.map((_,i)=>item(c,i))),...units.map(u=>guideItem(u))]
export function catalogueEntries(d){
 const map=new Map()
 const add=(b,origin)=>{
  const id=exerciseId(b)
  if(!map.has(id)){
   const base=withoutSlot(b)
   // What one session or routine marked is not a statement about the exercise.
   if(origin==='plan'||origin==='history')delete base.also
   map.set(id,{id,base,origins:new Set(),aliases:[]})
  }
  const e=map.get(id);e.origins.add(origin)
  if(!e.aliases.some(x=>x.method===b.method&&x.name===b.name&&x.ref===b.ref&&x.variant===b.variant&&x.c===b.c))e.aliases.push(b)
 }
 // Explicit saved personal defaults have priority. Reference defaults precede incidental session use.
 d.custom.forEach(b=>add(b,'personal'))
 seed.forEach(b=>add(b,'catalogue'))
 units.forEach(u=>add(guideItem(u),'document'))
 ;[...d.cycles.flatMap(c=>c.plans),...(d.standalone||[]),...(d.templates||[]),...(d.savedGroups||[])].forEach(p=>p.items.forEach(b=>add(b,'plan')))
 d.sessions.forEach(s=>[...s.items,...(s.prescription||[])].forEach(b=>add(b,'history')))
 return [...map.values()].map(e=>{
  const b=displayExercise(d,e.base),source=sourceFor(b),method=methodId(b),p=exercisePref(d,e.id)
  if(typeof p.also==='string'){if(p.also)b.also=p.also;else delete b.also}
  const origin=e.base.origin==='variant'||e.base.parentExerciseId?'variant':e.base.own||e.origins.has('personal')||method==='pr'?'personal':sourceFor(e.base)?.exact?'reference':'configuration'
  return {...e,b,method,source,origin,pref:p,tags:source?.unit[5].split(' ')||[]}
 }).sort((a,b)=>mainFirst(a,b)||(a.b.method+' '+a.b.name+' '+a.b.variant).localeCompare(b.b.method+' '+b.b.name+' '+b.b.variant,'es'))
}
export function catalogChoices(d,c){
 return catalogueEntries(d).filter(x=>x.b.c===c).map(x=>x.b)
}
export function methodsFor(d,entries=catalogueEntries(d)){
 const map=new Map(Object.entries(books).map(([id,b])=>[id,{id,author:b[0],title:b[1],locator:b[2],summary:b[3],entries:[],pref:methodPref(d,id)}]))
 for(const e of entries){
  if(!map.has(e.method))map.set(e.method,{id:e.method,author:e.b.method,title:e.method===OTHER_CICHOWICZ?'Otras versiones o edición sin concretar':e.b.method,...(e.method===OTHER_CICHOWICZ?{author:'Cichowicz',summary:'No se asocian a la versión breve de Friedrich ni a VC 1. Si uno de estos ejercicios es de esos documentos, corrígelo en su ficha.'}:{}),entries:[],pref:methodPref(d,e.method)})
  map.get(e.method).entries.push(e)
 }
 return [...map.values()].filter(m=>m.entries.length).sort((a,b)=>Number(b.id===MAIN_METHOD)-Number(a.id===MAIN_METHOD)||a.author.localeCompare(b.author,'es'))
}
export function findExercises(entries,{query='',method='',category='',favorite=false,origin='',technicalDemand='',physicalDemand=''}={}){
 const tokens=normalize(query).split(/\s+/).filter(Boolean)
 return entries.filter(e=>{
  if(method&&e.method!==method||category!==''&&String(e.b.c)!==String(category)||favorite&&!e.pref.favorite||origin&&(origin==='mine'?!['personal','variant'].includes(e.origin):e.origin!==origin))return false
  for(const [key,value] of Object.entries({technicalDemand,physicalDemand})){
   if(value!==''&&String(e.pref?.[key]??0)!==String(value))return false
  }
  const source=e.source?.unit,words=[e.b.method,e.b.name,e.b.ref,e.b.variant,books[e.method]?.[0],books[e.method]?.[1],categories[e.b.c],e.tags.map(t=>topics[t]?.[0]).join(' '),source?.[1],source?.[2],...e.aliases.flatMap(b=>[b.method,b.name,b.ref,b.variant])].join(' ')
  const hay=normalize(words)
  // A number means that number: «VC 1» does not bring up VC 10.
  return tokens.every(t=>/^\d+$/.test(t)?new RegExp('(^|\\D)'+t+'(\\D|$)').test(hay):hay.includes(t))
 })
}
export const relatedEntries=(entries,e)=>{
 const linked=x=>x.b.parentExerciseId===e.id||e.b.parentExerciseId===x.id||!!e.b.parentExerciseId&&e.b.parentExerciseId===x.b.parentExerciseId
 return entries.filter(x=>x.id!==e.id&&(linked(x)||x.method===e.method&&e.method!=='pr')).sort((a,b)=>Number(linked(b))-Number(linked(a))).slice(0,12)
}
export function urlOK(v){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&v.length<=2000}catch{return false}}
export function pdfLink(url,page){
 if(!urlOK(url))return null
 const u=new URL(url)
 if(Number.isInteger(page)&&page>0&&page<=10000)u.hash='page='+page
 return u.href
}
const scalar=(v,max)=>typeof v==='string'&&v.length<=max
const exerciseFields=['id','favorite','note','name','method','ref','variant','verified','page','verifiedFor','technicalDemand','physicalDemand','also']
const methodFields=['id','favorite','note','edition','documentName','url']
function validPref(x,fields){
 if(!x||typeof x!=='object'||Array.isArray(x)||!scalar(x.id,2000)||!x.id||Object.keys(x).some(k=>!fields.includes(k)))return false
 for(const [k,v] of Object.entries(x)){
  if(k==='id')continue
  if(k==='favorite'||k==='verified'){if(typeof v!=='boolean')return false}
  else if(k==='technicalDemand'||k==='physicalDemand'){if(!validGrade(v))return false}
  else if(k==='page'){if(v!==''&&(!Number.isInteger(v)||v<1||v>10000))return false}
  else if(k==='url'){if(v!==''&&!urlOK(v))return false}
  else if(!scalar(v,k==='note'?12000:k==='verifiedFor'?4000:600))return false
 }
 return true
}
export function validCataloguePrefs(p){
 if(p==null)return true
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).some(k=>!['methodPrefs','exercisePrefs'].includes(k)))return false
 return [['methodPrefs',methodFields],['exercisePrefs',exerciseFields]].every(([k,fields])=>Array.isArray(p[k])&&p[k].length<=3000&&new Set(p[k].map(x=>x?.id)).size===p[k].length&&p[k].every(x=>validPref(x,fields)))
}
export function setCatalogPref(d,kind,id,patch){
 if(!['method','exercise'].includes(kind))throw Error('Ficha inválida')
 const p=structuredClone(prefs(d)),list=kind==='method'?p.methodPrefs:p.exercisePrefs,i=list.findIndex(x=>x.id===id)
 const next={...(i>=0?list[i]:{}),...patch,id}
 for(const k of Object.keys(next))if(next[k]===undefined)delete next[k]
 if(i>=0)list[i]=next;else list.push(next)
 if(!validCataloguePrefs(p))throw Error('Datos de ficha no válidos.')
 d.libraryPrefs=p
}
// Written only while something is marked: an untouched card stays readable by earlier versions.
export function cardAlso(e,k){
 const b=toggleAlso({c:e.b.c,also:e.b.also},k)
 return {also:b.also||(e.base.also?'':undefined)}
}
export const verificationSignature=(d,b,page)=>{const m=methodPref(d,methodId(b));return JSON.stringify([methodId(b),b.name||'',b.ref||'',b.variant||'',page||'',m.edition||'',m.documentName||'',m.url||''])}
export function verificationFor(d,e){
 const p=exercisePref(d,e.id),m=methodPref(d,e.method)
 if(e.origin==='personal'&&!e.base.parentExerciseId)return 'personal'
 return p.verified&&p.page&&m.edition&&m.documentName&&e.b.ref&&p.verifiedFor===verificationSignature(d,e.b,p.page)?'user':'pending'
}
// The signature is kept with every page, verified or not, so that a later change
// of edition is detectable. Filling in something unknown is not a contradiction.
const signed=p=>{try{const x=JSON.parse(p.verifiedFor);return Array.isArray(x)&&x.length===8?x:null}catch{return null}}
export function pageStale(p,m,method){
 const x=signed(p)
 return !!p.page&&!!x&&(x[0]!==method||['edition','documentName','url'].some((k,i)=>x[5+i]&&x[5+i]!==(m[k]||'')))
}
// One projection for every screen. `b` is the exercise as displayed.
export function sourceAccess(d,b){
 const method=methodId(b),m=methodPref(d,method),url=pdfLink(m.url),own=exercisePref(d,b)
 const parent=!own.page&&b.parentExerciseId?exercisePref(d,b.parentExerciseId):null
 // Another reference is another passage: its page is not assumed.
 const inherited=!!parent?.page&&!!b.ref&&signed(parent)?.[2]===b.ref,p=inherited?parent:own
 const page=p.page||null,stale=pageStale(p,m,method)
 const user=!inherited&&!!page&&!!p.verified&&p.verifiedFor===verificationSignature(d,b,page)
 return {method,url,page,inherited,ref:b.ref||'',edition:m.edition||'',documentName:m.documentName||'',
  pageUrl:page&&!stale?pdfLink(m.url,page):null,state:!page?'none':stale?'stale':user?'user':'pending'}
}
export function samePage(d,entries,e){
 const x=sourceAccess(d,e.b)
 return x.page&&x.state!=='stale'?entries.filter(o=>{if(o.id===e.id||o.method!==e.method)return false;const y=sourceAccess(d,o.b);return y.page===x.page&&y.state!=='stale'}):[]
}
export const staleEntries=(d,m)=>m.entries.filter(e=>pageStale(e.pref,methodPref(d,m.id),m.id))
// Sign pages with everything known about their document before the edition they referred to changes.
export function setMethodSource(d,m,patch){
 const old=methodPref(d,m.id)
 const draft={libraryPrefs:structuredClone(prefs(d))}
 if(['edition','documentName','url'].some(k=>k in patch&&patch[k]!==(old[k]||'')))for(const e of m.entries){
  if(!e.pref.page||pageStale(e.pref,old,m.id))continue
  const now=verificationSignature(d,e.b,e.pref.page)
  if(e.pref.verifiedFor!==now)setCatalogPref(draft,'exercise',e.id,{verifiedFor:now,verified:false})
 }
 setCatalogPref(draft,'method',m.id,patch);d.libraryPrefs=draft.libraryPrefs
}
export function confirmPage(d,e){
 const m=methodPref(d,e.method),page=e.pref.page
 setCatalogPref(d,'exercise',e.id,{verified:!!(m.edition&&m.documentName&&e.b.ref),verifiedFor:verificationSignature(d,e.b,page)})
}

export function configurationDifference(b,label){
 return [(b.ref||'')!==(label.ref||'')?'Referencia guardada: '+(b.ref||'sin referencia'):'',(b.variant||'')!==(label.variant||'')?'Variante configurada: '+(b.variant||'sin variante'):''].filter(Boolean).join(' · ')
}
