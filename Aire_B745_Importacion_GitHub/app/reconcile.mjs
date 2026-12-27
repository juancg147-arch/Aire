// Merge whole entities, never combine separate fragments of an execution.
import {currentDiary,equalLog} from './persistence.mjs'
const keys={cycles:'id',mesos:'id',macros:'id',standalone:'id',agenda:'id',dayLabels:'date',custom:'exerciseId',templates:'id',sessions:'sessionId',ensayos:'id',exercisePrefs:'id',methodPrefs:'id'}
const labels={cycles:'Microciclos',mesos:'Mesociclos',macros:'Macrociclos',standalone:'Sesiones planificadas',agenda:'Programación',dayLabels:'Días',custom:'Ejercicios',templates:'Rutinas',sessions:'Estudio',ensayos:'Actividades',exercisePrefs:'Fichas de ejercicios',methodPrefs:'Métodos',preferences:'Mis preferencias',chosen:'Sesión seleccionada',savedGroups:'Tandas',muted:'Avisos sonoros',plans:'Plan de referencia',fatigueLimit:'Límite de fatiga',libraryPrefs:'Biblioteca',presets:'Preajustes',goals:'Objetivos'}
const same=equalLog
const own=(o,k)=>Object.hasOwn(o,k)?o[k]:undefined
const distinct=(xs,id)=>Array.isArray(xs)&&xs.every(x=>typeof x?.[id]==='string'&&x[id])&&new Set(xs.map(x=>x[id])).size===xs.length
const clean=x=>JSON.parse(JSON.stringify(x))
function ok(d){
 if(!currentDiary(d))return false
 // Starting two executions for the same planned occurrence is ambiguous,
 // even in the absence of an agenda entry.
 const seen=new Set()
 for(const s of d.sessions)if(s.pid&&s.sessionId){if(seen.has(s.pid))return false;seen.add(s.pid)}
 return true
}
export function reconcile(base,local,remote,choices={},options={}){
 if(![local,remote].every(currentDiary))throw Error('No se puede comparar un diario inválido.')
 const conflicts=[]
 function choose(path,name,l,r){
  const key=JSON.stringify(path),side=choices[key]
  conflicts.push({key,name,local:l,remote:r,resolved:side==='local'||side==='remote'})
  return side==='remote'?r:l
 }
 function whole(reason){
  conflicts.length=0
  const diary=choose(['diary'],reason,local,remote)
  return {diary:clean(diary),conflicts,complete:conflicts[0].resolved,whole:true}
 }
 if(options.restore)return whole('Restauración de un diario completo')
 if(!currentDiary(base))return whole('Diarios sin una base común verificada')
 const b=clean(base),l=clean(local),r=clean(remote)
 function field(k,a,x,y,parent=null){
  if(same(x,y)||same(a,y))return x
  if(same(a,x))return y
  if(k==='libraryPrefs'&&[a,x,y].every(v=>v==null||typeof v==='object'&&!Array.isArray(v))){
   const prefs={}
   for(const name of ['methodPrefs','exercisePrefs'])prefs[name]=field(name,a?.[name]||[],x?.[name]||[],y?.[name]||[])
   return prefs
  }
  const id=parent?'id':own(keys,k),label=parent?'Sesiones de '+parent.title:own(labels,k)||'Ajuste · '+k
  const path=parent?['cycles',parent.id,'plans']:[k]
  if(!id||![a,x,y].every(xs=>distinct(xs,id)))return choose(path,label,x,y)
  const map=xs=>new Map(xs.map(z=>[z[id],z])),[B,L,R]=[a,x,y].map(map)
  // Reordering a collection can be meaningful. Preserve only unambiguous order.
  for(const z of [L,R]){
   const order=[...z.keys()].filter(i=>B.has(i))
   if(!same(order,[...B.keys()].filter(i=>z.has(i))))return choose(path,label+' · orden',x,y)
  }
  // A non-tail insertion carries an ordering intent we cannot infer.
  for(const z of [L,R]){
   let additions=false
   for(const i of z.keys()){
    if(!B.has(i))additions=true
    else if(additions)return choose(path,label+' · posición',x,y)
   }
  }
  const merged=[]
  for(const i of new Set([...B.keys(),...L.keys(),...R.keys()])){
   const before=B.get(i),mine=L.get(i),theirs=R.get(i),e=mine||theirs||before
   const title=e.title||e.name||e.date||e.method||String(i).slice(0,40)
   let result
   if(same(mine,theirs)||same(theirs,before))result=mine
   else if(same(mine,before))result=theirs
   else if(k==='cycles'&&before&&mine&&theirs){
    const meta=({plans,...rest})=>rest
    const [prior,one,two]=[before,mine,theirs].map(meta)
    if(same(one,two)||same(prior,one)||same(prior,two)){
     const selected=same(prior,one)?two:one
     result={...selected,plans:field('plans',before.plans,mine.plans,theirs.plans,selected)}
    }else result=choose([...path,i],label+' · '+title,mine,theirs)
   }else result=choose([...path,i],label+' · '+title,mine,theirs)
   if(result!==undefined)merged.push(result)
  }
  // Existing sessions remain in order. Never move an open one into history.
  if(k==='sessions'&&merged.filter(s=>!s.done).length===1)merged.sort((x,y)=>Number(!!y.done)-Number(!!x.done))
  return merged
 }
 const result={}
 for(const k of new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)])){
  const value=field(k,own(b,k),own(l,k),own(r,k))
  if(value!==undefined)Object.defineProperty(result,k,{value,enumerable:true,writable:true,configurable:true})
 }
 // Starting/editing study on one side and changing its plan on the other
 // needs review even when the resulting snapshot would pass schema validation.
 const planMap=d=>new Map([...d.standalone,...d.cycles.flatMap(c=>c.plans)].map(p=>[p.id,p]))
 const [pb,pl,pr]=[b,l,r].map(planMap)
 for(const [side,other] of [[l,pr],[r,pl]])for(const s of side.sessions){
  if(s.pid&&s.sessionId&& !same(s,b.sessions.find(old=>old.sessionId===s.sessionId))&&!same(pb.get(s.pid),other.get(s.pid))&&!same(pl.get(s.pid),pr.get(s.pid)))return whole('Se modificaron el estudio y su planificación')
 }
 if(!ok(result))return whole('Los cambios afectan a registros vinculados o a dos sesiones activas')
 return {diary:clean(result),conflicts,complete:conflicts.every(x=>x.resolved),whole:false}
}
export function compareText(a,b,limit=8){
 const rows=[]
 function walk(x,y,path){
  if(same(x,y)||rows.length>=limit)return
  if(x&&y&&typeof x==='object'&&typeof y==='object'){
   for(const k of new Set([...Object.keys(x),...Object.keys(y)])){
    if(rows.length>=limit)break
    walk(own(x,k),own(y,k),[...path,own(labels,k)||({note:'Anotación',favorite:'Favorito',title:'Nombre',date:'Fecha',time:'Hora',bpm:'Tempo',after:'Fatiga final',before:'Fatiga inicial',items:'Ejercicios',results:'Resultados',rating:'Valoración',goal:'Objetivo',plans:'Sesiones',min:'Minutos',play:'Ejecución',rest:'Descanso',name:'Nombre',done:'Completado'})[k]||(/^\d+$/.test(k)?String(Number(k)+1):k)])
   }
  }else rows.push({field:path.join(' › '),mine:describe(x),theirs:describe(y)})
 }
 function describe(x){
  if(x===undefined)return 'Ausente'
  if(x===null||x==='')return 'Sin valor'
  if(typeof x==='boolean')return x?'Sí':'No'
  if(typeof x==='object')return x.title||x.name||x.date||x.note||'Registro guardado'
  return String(x)
 }
 walk(a,b,[])
 return rows
}
