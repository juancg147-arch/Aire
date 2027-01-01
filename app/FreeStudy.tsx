'use client'
import {useEffect,useMemo,useRef,useState} from 'react'
import {Check,ChevronDown,ChevronLeft,ChevronUp,Plus,Search,SlidersHorizontal,X} from 'lucide-react'
import {ExerciseEdit,Sheet} from './Plan'
import {Identity} from './ExerciseIdentity'
import {Breath} from './Trazo'
import {categories} from './model'
import {addExercises,emptyQueue,freeCatalogue,freePlan,freeResults,freeSummary,moveExercise,pickedExercises,removeExercise,replaceExercise,setRest} from './free-study.mjs'
type Exercise=Record<string,unknown>&{min:number;name:string;c:number}
type Queue={rows:{key:string;b:Exercise}[];rests:(number|null)[]}
type Entry={key:string;b:Exercise}
type Catalogue={all:Entry[];recent:Entry[];methods:{id:string;name:string}[]}
const PAGE=30
const amount=(n:number)=>n+(n===1?' ejercicio':' ejercicios')
// Reúne varios ejercicios y crea una sola sesión al preparar. Hasta entonces no se guarda nada.
export function FreeStudy({d,fields,close,prepare}:{d:Record<string,unknown>;fields:unknown;close:()=>void;prepare:(plan:unknown)=>void}){
 const catalogue=useMemo(()=>freeCatalogue(d) as Catalogue,[d])
 const [queue,Q]=useState<Queue>(emptyQueue),[picking,P]=useState(true),[picked,K]=useState<string[]>([]),[editing,E]=useState<number|'new'|null>(null)
 const [query,setQuery]=useState(''),[method,setMethod]=useState(''),[category,setCategory]=useState(''),[source,setSource]=useState(''),[shown,setShown]=useState(PAGE)
 const heading=useRef<HTMLHeadingElement>(null),first=useRef(true)
 // Al cambiar de paso, el foco y la vista van al principio; al abrir, los pone el propio diálogo.
 useEffect(()=>{if(first.current){first.current=false;return}heading.current?.focus({preventScroll:true});heading.current?.closest('dialog')?.scrollTo(0,0)},[picking])
 const found=useMemo(()=>freeResults(catalogue,{query,method,category,source}) as Entry[],[catalogue,query,method,category,source])
 const total=freeSummary(queue)
 const filter=(set:(v:string)=>void)=>(e:{target:{value:string}})=>{set(e.target.value);setShown(PAGE)}
 const toggle=(key:string)=>K(xs=>xs.includes(key)?xs.filter(x=>x!==key):[...xs,key])
 function leave(){if(!queue.rows.length&&!picked.length||confirm('¿Cerrar sin preparar la sesión? Se pierde la selección.'))close()}
 function accept(){Q(q=>addExercises(q,pickedExercises(catalogue,picked)) as Queue);K([]);P(false)}
 function saveEdit(b:Exercise){
  // Lo ya marcado entra con el ejercicio propio: nada elegido se queda fuera sin decirlo.
  if(editing==='new'){Q(q=>addExercises(q,[...pickedExercises(catalogue,picked),b]) as Queue);K([]);P(false)}else if(editing!==null)Q(q=>replaceExercise(q,editing,b) as Queue)
  E(null)
 }
 return <Sheet title="Estudio libre" close={leave} page>
 <div className="free190">{picking?<>
  <h3 ref={heading} tabIndex={-1}>Elige los ejercicios</h3>
  {!!queue.rows.length&&<button className="flat" onClick={()=>{K([]);P(false)}}><ChevronLeft size={17}/>{picked.length?'Volver sin añadir lo marcado':'Volver a la sesión · '+amount(queue.rows.length)}</button>}
  <label className="libSearchB5"><Search size={18}/><input type="search" aria-label="Buscar ejercicio" placeholder="Método, estudio, página…" value={query} onChange={filter(setQuery)}/></label>
  <div className="grid"><label>Método<select value={method} onChange={filter(setMethod)}><option value="">Todos</option>{catalogue.methods.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
  <label>Técnica<select value={category} onChange={filter(setCategory)}><option value="">Todas</option>{categories.map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label></div>
  <div className="tabset">{[['','Todos'],['favorite','Favoritos'],['recent','Recientes']].map(([id,name])=><button key={id} aria-pressed={source===id} className={source===id?'current':''} onClick={()=>{setSource(id);setShown(PAGE)}}>{name}</button>)}</div>
  <div className="found190"><p className="sub" role="status">{found.length?amount(found.length):source&&!query.trim()&&!method&&category===''?source==='favorite'?'Aún no tienes favoritos. Se marcan en Métodos, con la estrella.':'Aún no hay ejercicios recientes.':'Sin coincidencias.'}</p>{!!picked.length&&<button className="flat" onClick={()=>K([])}>Quitar la selección</button>}</div>
  <div className="pickList81">{found.slice(0,shown).map(e=>{const on=picked.includes(e.key);return <button key={e.key} aria-pressed={on} className={on?'chosen':''} onClick={()=>toggle(e.key)}><Identity b={e.b} r={undefined}/>{on?<Check size={20}/>:<Plus size={20}/>}</button>})}</div>
  {found.length>shown&&<button className="wide flat" onClick={()=>setShown(shown+PAGE)}>Ver más</button>}
  <button className="wide" onClick={()=>E('new')}>Configurar un ejercicio que no está en la lista</button>
  <div className="adjustFoot"><button className="dark wide" disabled={!picked.length} onClick={accept}>{picked.length?'Añadir '+amount(picked.length):'Marca uno o varios ejercicios'}</button></div>
 </>:<>
  <h3 ref={heading} tabIndex={-1}>Tu sesión</h3>
  {!queue.rows.length&&<p>Todavía no hay ejercicios.</p>}
  <ol>{queue.rows.map(({key,b},i)=>{const name=b.name+' ('+(i+1)+')',rest=queue.rests[i];return <li key={key}>
   <div className="item190"><Identity b={b} r={undefined}/><b>{b.min}′</b></div>
   <div className="order732"><button className="flat" aria-label={'Subir '+name} disabled={!i} onClick={()=>Q(moveExercise(queue,i,i-1) as Queue)}><ChevronUp size={19}/></button>
   <button className="flat" aria-label={'Bajar '+name} disabled={i===queue.rows.length-1} onClick={()=>Q(moveExercise(queue,i,i+1) as Queue)}><ChevronDown size={19}/></button>
   <button className="flat" aria-label={'Quitar '+name} onClick={()=>Q(removeExercise(queue,i) as Queue)}><X size={18}/></button>
   <button className="soft" aria-label={'Ajustar '+name} onClick={()=>E(i)}><SlidersHorizontal size={16}/>Ajustar</button></div>
   {i<queue.rows.length-1&&(rest===null?<button className="flat rest190" onClick={()=>Q(setRest(queue,i,5) as Queue)}><Breath/>Añadir descanso aquí</button>
    :<div className="intermission"><Breath/>Descanso<input aria-label={'Minutos de descanso tras '+name} type="number" inputMode="numeric" min="1" max="240" value={rest||''} onChange={e=>Q(setRest(queue,i,Number(e.target.value)) as Queue)}/>min<button className="flat" aria-label={'Quitar descanso tras '+name} onClick={()=>Q(setRest(queue,i,null) as Queue)}><X size={18}/></button></div>)}
  </li>})}</ol>
  <button className="wide soft" onClick={()=>{setShown(PAGE);P(true)}}><Plus size={17}/>Añadir ejercicios</button>
  <p className="sub">Al preparar, el reloj no empieza hasta que lo inicies.</p>
  <div className="adjustFoot">{!!total.count&&<b role="status">{total.work} min de ejercicios{total.rest?' · '+total.rest+' de descanso · '+total.total+' en total':''}</b>}
  {!!total.count&&!total.valid&&<p role="alert">Indica descansos de 1 a 240 minutos, o quítalos.</p>}
  <button className="dark wide" disabled={!total.valid} onClick={()=>prepare(freePlan(queue))}>Preparar estudio libre</button></div>
 </>}</div>
 {editing!==null&&<ExerciseEdit d={d} fields={fields} original={editing==='new'?null:queue.rows[editing].b} close={()=>E(null)} save={saveEdit} {...{actionLabel:editing==='new'?'Añadir a la sesión':'Aplicar a este ejercicio'} as object}/>}
 </Sheet>
}
