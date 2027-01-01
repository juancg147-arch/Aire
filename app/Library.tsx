// @ts-nocheck
'use client'
import {dayText,many} from './words.mjs'
import {DemandFilters,DemandEditor,FamilyComparison} from './Demand'
import {demandText} from './demand.mjs'
import {AlsoPicker} from './AlsoFields'
import {suggest} from './capacities.mjs'
import {cardAlso} from './catalogue.mjs'
import {Identity,ParameterSummary} from './ExerciseIdentity'
import {exerciseIdentity,clarkeStudy,clarkeSteps} from './presentation.mjs'
import {Manual,Sources} from './Pedagogy'
import {useState,useEffect,useLayoutEffect,useMemo,useRef} from 'react'
import {land} from './glide.mjs'
import {Star,BookOpen,Plus,Play,Copy,History,ChevronLeft,ChevronRight,Search,FileText} from 'lucide-react'
import {useCatalog} from './CatalogContext'
import {guideItem,catalogueEntries,methodsFor,findExercises,relatedEntries,normalize,methodId,exercisePref,methodPref,setCatalogPref,verificationFor,verificationSignature,pdfLink,urlOK,sourceFor,displayExercise,sourceAccess,samePage,staleEntries,setMethodSource,confirmPage} from './catalogue.mjs'
import {SourceDetail} from './SourceAccess'
import {TechIcon,TechLine,TechRail} from './TechIcon'
import {StrokeRow} from './Trazo'
import {categories} from './model'
import {exerciseId} from './identity.mjs'
import {hasResult} from './clock.mjs'
import {exerciseParameters} from './parameters.mjs'
import {topics,books,units,unitFor,reading} from './guides'
import {dossiers,checks} from './knowledge/methods'
import {exKey} from './practice.mjs'
import {libraryPush,libraryBack,exerciseTarget,methodTarget} from './library-navigation.mjs'
const match=(u,key)=>u[5].split(' ').includes(key)
import {MAIN_METHOD,isMain,isComplement} from './main-reference.mjs'
import {isRepertoire,orderMethods,distinctions} from './library-view.mjs'
import {methodIndex,methodMatches,purposes,purposesOf,rowNote,several} from './method-index.mjs'
import {libraryProfiles} from './knowledge/library-profiles.mjs'
import {materialContext} from './material-context.mjs'
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
export {guideItem}
export function alternatives(b,choices){
 const u=unitFor(b),tag=u?.[5].split(' ')[0],main=isMain({method:methodId(b),b})
 const matches=units.filter(x=>x!==u&&tag&&match(x,tag)&&!['co','ma','ch','or','pr'].includes(x[0]))
 const preferred=matches.filter(x=>x[5].split(' ')[0]===tag||x[0]==='sc'||x[0]==='sa')
 return [...preferred.map(x=>guideItem(x)),...choices].filter((x,i,a)=>!(main&&isComplement({method:methodId(x),b:x}))&&exKey(x)!==exKey(b)&&a.findIndex(y=>exKey(y)===exKey(x))===i)
}
function Method({id,read,level=1}){
 const d=dossiers[id]
 if(!d)return <p className="note">Acuerdos de estudio personales. No son instrucciones de un método publicado.</p>
 return <div className="dossier">
 <p className="methodAim">{d.aim}</p>
 {level>0&&<><h3>Fundamentos del método</h3><div className="documentScope"><small>Resumen documental heredado · pendiente de contraste</small><p>{d.scope}</p></div>
 {d.principles.map(([title,body])=><div key={title} className="principle"><h4>{title}</h4><p>{body}</p></div>)}
 <h3>Cómo estudiarlo</h3><small>Lectura pedagógica · no es una cita literal</small><p>{d.pedagogy}</p><h3>Cómo evaluar el trabajo</h3><p>{d.evaluate}</p></>}
 {level===2&&<><h3>Lectura heredada de la edición</h3>{reading[id]?.map(([title,body])=><div className="principle" key={title}><h4>{title}</h4><p>{body}</p></div>)}<Sources ids={d.sources}/></>}
 {!!read&&<div className="methodLinks"><small>Otras lecturas · orientación, no equivalencia verificada</small><div className="cta">{d.related.map(k=><button key={k} onClick={()=>read(k)}>{books[k][0]}</button>)}</div></div>}
 </div>
}
function Levels({value,onChange}){
 return <div className="tabset readLevels">{['Esencial','Detallada','Fuentes'].map((m,i)=><button key={i} aria-pressed={i===value} className={value===i?'current':''} onClick={()=>onChange(i)}>{m}</button>)}</div>
}
const reference=u=>(['pr','col'].includes(u[0])?'':'PDF ')+u[2]
function Detail({initial,add}){
 const [u,U]=useState(initial),[level,L]=useState(0),[chosen,C]=useState('')
 if(!u)return <p>No se ha asociado una ficha documental exacta a esta fila. Consulta el método desde la biblioteca o introduce su referencia en el plan.</p>
 const [author,title]=books[u[0]],tag=u[5].split(' ')[0],own=u[0]==='pr'
 const related=units.filter(x=>x!==u&&x[0]!==u[0]&&x[0]!=='pr'&&match(x,tag))
 const similar=related.find(x=>[x[0],x[1]].join('|')===chosen)
 const criterion=checks[u[0]+'|'+u[1]]||dossiers[u[0]]?.evaluate||'Registra las condiciones utilizadas y comprueba el sonido y la comodidad de la siguiente entrada.'
 return <div className="guide">
 <Identity b={guideItem(u)} raw/><p className="note">{title}</p>
 <div className="source"><small>Cómo estudiarlo</small><p>{u[4]}</p></div><details><summary>{own?'Acuerdo personal':'Notas documentales heredadas · no verificadas en B5'}</summary><p>{u[3]}</p></details>
 <div className="principle"><h4>Qué comprobar</h4><p>{criterion}</p></div>
 {!own&&<><Levels value={level} onChange={L}/><Method id={u[0]} level={level}/></>}

 {add&&<button className="wide dark" onClick={()=>add(guideItem(u))}>Añadir este ejercicio a la plantilla</button>}
 {!!related.length&&<details><summary>Materiales de finalidad similar · orientación no verificada · {related.length}</summary><p>Comparten la familia «{topics[tag][0]}». No son equivalencias exactas de carga, tempo, registro ni articulación. Ajusta el ejercicio nuevo por su dificultad y establece otra referencia.</p><label>Comparar con<select value={chosen} onChange={e=>C(e.target.value)}><option value="">Elige otro método…</option>{related.map(x=><option key={x[0]+x[1]} value={[x[0],x[1]].join('|')}>{books[x[0]][0]} · {x[1]}</option>)}</select></label>
 {similar&&<div className="equiv"><div><small>{author} · {reference(u)}</small><b>{u[1]}</b><p>{u[3]}</p></div><div><small>{books[similar[0]][0]} · {reference(similar)}</small><b>{similar[1]}</b><p>{similar[3]}</p></div><div className="cta"><button onClick={()=>{U(similar);C('');L(0)}}>Abrir ficha comparada</button>{add&&<button onClick={()=>add(guideItem(similar))}>Añadir ejercicio relacionado</button>}</div></div>}
 {u!==initial&&<button onClick={()=>{U(initial);C('')}}>Volver a la ficha inicial</button>}</details>}</div>
}
function Lazy({u,add,label}){
 const [open,O]=useState(false)
 return <details onToggle={e=>{if(e.currentTarget===e.target)O(e.currentTarget.open)}}><summary>{label}</summary>{open&&<Detail initial={u} add={add}/>}</details>
}
function Guide({b}){
 const context=useCatalog(),source=sourceFor(context?displayExercise(context.d,b):b)
 return <details key={JSON.stringify([exKey(b),b.ref,b.variant,source?.exact,source?.unit?.[0],source?.unit?.[1]])}><summary>Cómo estudiarlo y materiales relacionados</summary>
 {source?<><p className="sub">{source.exact?'Ficha documental heredada · pendiente de verificar con el original.':'Material orientativo de la misma familia; no confirma la referencia exacta de este ejercicio.'}</p><Lazy label="Consultar orientación" u={source.unit}/></>:<p className="sub">Sin ficha documental asociada. Conserva tus propias indicaciones.</p>}
 </details>
}

const origins={reference:'Referencia de método',configuration:'Configuración de estudio',personal:'Personalizado',variant:'Variante personal'}
const statusLabel={pending:'Referencia pendiente de contraste',user:'Contrastada por ti',personal:'Sin atribución editorial'}
// Lo que documentan los informes de esta referencia y lo que falta. Los perfiles ya existían; aquí solo se leen.
function Documented({d,e}){
 const x=materialContext(libraryProfiles(d),e.id)
 return <>{x&&<details><summary>Qué se sabe de este material</summary>{x.lines.map(([label,text])=><div className="principle" key={label+text}><h4>{label}</h4><p>{text}</p></div>)}{x.status&&<p className="sub">{x.status}</p>}</details>}</>
}
// Abrir una ficha o volver a la lista: la pantalla se coloca y el nombre, los trazos y la estrella llegan desde donde estaban.
function Arrive({at,placeRef}){
 const shown=useRef(at)
 useLayoutEffect(()=>{if(shown.current===at)return;shown.current=at;placeRef.current?.(at);placeRef.current=null;land()},[at,placeRef])
 return null
}
function Favorite({value,onClick,label,glide}){
 return <button data-glide={glide} className={'libFavoriteB5 '+(value?'isFavoriteB5':'')} aria-label={(value?'Quitar de favoritos: ':'Añadir a favoritos: ')+label} aria-pressed={!!value} onClick={onClick}><Star size={20} fill={value?'currentColor':'none'}/></button>
}
function MethodEditor({d,m,commit}){
 const initial=m.pref||{},[v,V]=useState({...initial}),pages=m.entries.filter(e=>e.pref.page).length
 const changes=['edition','documentName','url'].some(k=>initial[k]&&initial[k]!==(v[k]||''))
 const set=(k,value)=>V(x=>({...x,[k]:value}))
 return <details><summary>Mi edición y documento</summary>
 <label>Edición (editorial, año o versión)<input value={v.edition||''} onChange={e=>set('edition',e.target.value)} placeholder="Edición de mi ejemplar"/></label>
 <label>Nombre del documento<input value={v.documentName||''} onChange={e=>set('documentName',e.target.value)} placeholder="Mi PDF"/></label>
 <label>Enlace privado al documento (opcional)<input type="url" inputMode="url" value={v.url||''} onChange={e=>set('url',e.target.value)} placeholder="https://…"/></label>
 {v.url&&!urlOK(v.url)&&<p role="alert">Introduce un enlace HTTPS válido, sin credenciales.</p>}
 <p className="sub">Se guarda únicamente el enlace que indiques, no una copia del PDF. No se comprueba su contenido automáticamente.</p>
 {changes&&pages>0&&<p role="status">{pages===1?'La página indicada quedará':'Las '+pages+' páginas indicadas quedarán'} por revisar. Lo ya estudiado no cambia.</p>}
 <label>Mis anotaciones<textarea value={v.note||''} onChange={e=>set('note',e.target.value)}/></label>
 <button className="wide" disabled={!!v.url&&!urlOK(v.url)} onClick={()=>commit('source',m,{edition:v.edition||'',documentName:v.documentName||'',url:v.url||'',note:v.note||''})}>Guardar ficha del método</button>
 </details>
}
function ExerciseEditor({d,e,commit}){
 const initial=e.pref||{},[v,V]=useState({...initial}),[verify,C]=useState(verificationFor(d,e)==='user')
 const set=(k,value)=>{V(x=>({...x,[k]:value}));if(k!=='note')C(false)}
 const shown={...e.base,...Object.fromEntries(['name','method','ref','variant'].filter(k=>v[k]?.trim()).map(k=>[k,v[k]]))}
 const page=v.page===''||v.page==null?'':+v.page
 const m=methodPref(d,methodId(shown))
 const canVerify=!!m.edition&&!!m.documentName&&!!shown.ref&&Number.isInteger(page)&&page>=1&&page<=10000
 return <details><summary>Mi ficha · corregir identidad o anotar</summary>
 <p className="sub">Las correcciones de identificación se muestran en las pantallas relacionadas. El plan original y los valores ejecutados se conservan.</p>
 <div className="grid"><label>Nombre correcto<input value={v.name??''} placeholder={e.base.name} onChange={x=>set('name',x.target.value)}/></label><label>Método correcto<input value={v.method??''} placeholder={e.base.method} onChange={x=>set('method',x.target.value)}/></label></div>
 <label>Referencia correcta<input value={v.ref??''} placeholder={e.base.ref||'Página y número'} onChange={x=>set('ref',x.target.value)}/></label>
 <label>Nombre de variante<input value={v.variant??''} placeholder={e.base.variant||'Opcional'} onChange={x=>set('variant',x.target.value)}/></label>
 <label>Mis anotaciones<textarea value={v.note||''} onChange={x=>set('note',x.target.value)}/></label>
 {e.origin!=='personal'&&<><label>Página de mi PDF (opcional)<input type="number" min="1" max="10000" value={v.page??''} onChange={x=>set('page',x.target.value)}/></label>
 <label className="check"><input type="checkbox" checked={verify&&canVerify} disabled={!canVerify} onChange={x=>C(x.target.checked)}/>He comprobado personalmente esta referencia en mi documento.</label>
 {!canVerify&&<p className="sub">Para confirmar una referencia, indica edición y documento en Métodos, y su página aquí.</p>}</>}
 <button className="wide" disabled={page!==''&&(!Number.isInteger(page)||page<1||page>10000)} onClick={()=>{
  const patch={name:v.name||'',method:v.method||'',ref:v.ref||'',variant:v.variant||'',note:v.note||'',page,verified:!!(verify&&canVerify)}
  // Use the effective corrected label, not a stale previous override.
  const effective={...e.base,...Object.fromEntries(['name','method','ref','variant'].filter(k=>patch[k].trim()).map(k=>[k,patch[k]]))}
  patch.verifiedFor=page?verificationSignature(d,effective,page):''
  commit('exercise',e.id,patch)
 }}>Guardar ficha del ejercicio</button>
 </details>
}
function latestFor(d,id){
 return d.sessions.slice().reverse().filter(s=>s.done).flatMap(s=>s.items.flatMap((b,j)=>exerciseId(b)===id&&hasResult(s.results[j])?[{s,j,r:s.results[j]}]:[])).sort((a,b)=>(b.s.date||'').localeCompare(a.s.date||''))
}
function ExerciseDetail({d,e,entries,commit,open,read,add,study,variant,history,evolution}){
 const p=e.pref,status=verificationFor(d,e),source=sourceAccess(d,e.b),previous=latestFor(d,e.id),last=previous[0],parent=entries.find(x=>x.id===e.b.parentExerciseId)
 const children=entries.filter(x=>x.b.parentExerciseId===e.id),steps=clarkeSteps(e.base)
 return <div className="libDetailB5">
 {e.b.ref&&<p className="ref204"><b>{e.b.ref}</b></p>}
 {exerciseParameters(e.base).compact?<ParameterSummary b={e.base} label="Configuración de Biblioteca" minutesLabel="Duración predeterminada" expanded/>:e.base.min>0&&<p className="sub">Duración predeterminada: {e.base.min} min</p>}
 {e.b.cue&&<p>{e.b.cue}</p>}
 {p.note&&<div className="hint"><small>Mi anotación</small><p>{p.note}</p></div>}
 <div className="libActionsB5"><button className="dark" onClick={()=>add(e.b)}><Plus size={18}/>Planificar</button><button className="soft" onClick={()=>study(e.b)}><Play size={17}/>Estudiar</button><button className="flat" onClick={()=>variant(e.b)}><Copy size={17}/>Crear variante</button></div>
 {several(libraryProfiles(d).find(p=>p.id===e.id))&&<p className="note">Esta referencia reúne varios ejercicios. Si trabajas solo uno, indícalo en «Crear variante»: la ficha original no cambia.</p>}
 {e.method!=='pr'&&<SourceDetail x={source} same={samePage(d,entries,e)} open={open} confirm={source.inherited?null:()=>commit('confirm',e)}/>}
 <div className="plain202">{steps.length>0&&<details><summary>Cómo hacerlo</summary><ol className="steps82">{steps.map((x,i)=><li key={i}><span>{i+1}</span><div>{x}</div></li>)}</ol></details>}
 <Guide b={e.base}/>
 <Documented d={d} e={e}/></div>
 <div className="libHistoryB5"><b>Última ejecución</b>{last?<><p>{dayText(last.s.date)} · {last.s.title} · {last.r.done?'Completado':'Registro parcial'}</p><button className="flat" onClick={()=>history(last.s,last.j)}>Ver registro <ChevronRight size={16}/></button><button className="flat" onClick={()=>evolution(e.b)}>Ver evolución <ChevronRight size={16}/></button></>:<p className="sub">Sin ejecuciones registradas.</p>}</div>
 <div className="plain202"><AlsoPicker b={e.b} suggested={suggest(e)} toggle={k=>commit('exercise',e.id,cardAlso(e,k))} note="Se propondrá al planificarlo o estudiarlo; lo ya estudiado no cambia."/>
 <DemandEditor e={e} commit={commit}/>
 <ExerciseEditor key={e.id} {...{d,e,commit}}/>
 <FamilyComparison entries={entries} e={e} open={open}/>
 {!!children.length&&<details><summary>Mis variantes · {children.length}</summary>{children.map(x=><button className="libItemB5" key={x.id} onClick={()=>open(x.id)}><span><Identity b={x.b} within={e.b.method}/></span><ChevronRight size={17}/></button>)}</details>}
 {!!relatedEntries(entries,e).length&&<details><summary>Otros ejercicios del método o variantes</summary><p className="sub">Relación de catálogo; no implica equivalencia de dificultad, carga ni una referencia musical verificada.</p>{relatedEntries(entries,e).map(x=><button className="libItemB5" key={x.id} onClick={()=>open(x.id)}><span><Identity b={x.b} within={e.b.method}/></span><ChevronRight size={17}/></button>)}</details>}</div>
 {parent&&<button className="wide flat" onClick={()=>open(parent.id)}>Ver ejercicio original vinculado</button>}
 {e.method!=='pr'&&<button className="wide flat" onClick={()=>read(e.method)}><BookOpen size={17}/> Ver método en Biblioteca</button>}
 <p className="sub">{origins[e.origin]} · {statusLabel[status]}</p>
 </div>
}
const UNCHECKED='Referencia sin cotejar'
function MethodDetail({d,m,read,open,commit,inside,category,put}){
 const [level,L]=useState(0),profiles=new Map(libraryProfiles(d).map(p=>[p.id,p])),index=methodIndex(m.entries,{query:inside,category}),shown=index.reduce((n,g)=>n+g.rows.length,0),marks=distinctions(m.entries),mp=m.pref,url=pdfLink(mp.url),stale=staleEntries(d,m),note=e=>rowNote(e,profiles.get(e.id)),unchecked=index.some(g=>g.rows.some(e=>note(e)===UNCHECKED))
 return <div className="libDetailB5">
 {mp.note&&<div className="hint"><small>Mi anotación</small><p>{mp.note}</p></div>}
 {url&&<a href={url} className="libDocumentB5" target="_blank" rel="noopener noreferrer"><FileText size={17}/>{mp.documentName||'Abrir mi documento'}</a>}
 {stale.length>0&&<div className="notice"><b>Páginas por revisar · {stale.length}</b><p>Se indicaron para otra edición o documento.</p>{stale.map(e=><button className="wide flat" key={e.id} onClick={()=>open(e.id)}>{e.b.name} · pág. {e.pref.page}</button>)}</div>}
 <h3 className="index204">Índice · {shown===m.entries.length?many(shown,'ejercicio'):shown+' de '+many(m.entries.length,'ejercicio')}</h3>
  {(m.entries.length>6||inside)&&<div className="libSearchB5"><Search size={19}/><input aria-label={'Buscar en '+m.author} type="search" value={inside} placeholder="Referencia, página, técnica…" onChange={e=>put({inside:e.target.value})}/></div>}
 {category!==''&&<button className="wide flat" onClick={()=>put({category:''})}>Ver todas las técnicas de este método</button>}
 {index.map(g=><div className="indexGroup185" key={g.c}><h4><StrokeRow cs={[g.c]}/>{g.title}</h4>{g.rows.map(e=><button className="libItemB5" key={e.id} id={'lib-row-'+e.id} onClick={()=>open(e.id)}><span><Identity b={e.b} mark={marks.get(e.id)} within={m.author} glide={'name '+e.id}/>{note(e)!==UNCHECKED&&<small className="status185">{note(e)}</small>}</span><ChevronRight size={17}/></button>)}</div>)}
 {!shown&&<p role="status">Ningún ejercicio catalogado de este método coincide.</p>}
 <h3 className="group202">Sobre este método</h3>
 <p>{m.summary||'Método o colección personal.'}</p>
 <p className="sub">El índice recoge lo catalogado en Aire, no el libro completo.{unchecked?' Donde no se dice nada, la referencia está sin cotejar.':''}</p>
 <p className="sub">{mp.edition?'Mi edición: '+mp.edition:'Edición exacta pendiente de verificar.'}{m.locator?' · Localización heredada: '+m.locator:''}</p>
 <div className="plain202"><MethodEditor key={m.id} {...{d,m,commit}}/>
 {dossiers[m.id]&&<details><summary>Objetivos técnicos, fundamentos y fuentes</summary><p className="sub">Material de la biblioteca anterior. Referencias conservadas, pendientes de verificar con el ejemplar original.</p><Levels value={level} onChange={L}/><Method id={m.id} read={read} level={level}/></details>}</div>
 </div>
}
export function Library({d,add,study,variant,create,state,setState,update,history,evolution,returnTo}){
 const context=useCatalog(),[local,F]=useState({tab:0,search:'',topic:'',opened:'',exercise:'',category:'',method:'',favorite:false,origin:'',limit:24})
 const v=state||local,put=patch=>(setState||F)(prior=>({...prior,...patch}))
 const tab=v.tab===3?3:v.tab===0?0:1,search=v.search||'',entries=catalogueEntries(d),methods=methodsFor(d,entries),show=v.limit||24
 const commit=(kind,id,patch)=>{try{kind==='source'?setMethodSource(d,id,patch):kind==='confirm'?confirmPage(d,id):setCatalogPref(d,kind,id,patch);update();return true}catch(e){alert(e.message)}}
 const push=patch=>(setState||F)(prior=>libraryPush(prior,patch))
 const last=v.trail?.at(-1),lastName=last?.exercise||last?.opened?'la ficha anterior':last?.tab===3?'Manual':last?.tab===1?'Ejercicios':'Métodos'
 const at=[tab,v.opened,v.exercise].join(' '),placeRef=useRef(null),leftRef=useRef({})
 // A una ficha se entra por arriba. Al volver, la lista está donde se dejó o, si no se sabe, en la fila de la que se venía.
 const enter=()=>{leftRef.current[at]=window.scrollY;placeRef.current=()=>window.scrollTo(0,0)}
 const leave=id=>{placeRef.current=now=>{const y=leftRef.current[now];if(y==null)document.getElementById(id)?.scrollIntoView({block:'center'});else window.scrollTo(0,y)}}
 const back=()=>{if(v.exercise)leave('lib-row-'+v.exercise);if(v.trail?.length)(setState||F)(libraryBack);else put({exercise:'',opened:''})}
 const read=id=>{enter();push(methodTarget(id))}
 const open=id=>{enter();push(exerciseTarget(id))}
 const marks=distinctions(entries)
 const selected=entries.find(e=>e.id===v.exercise),found=findExercises(entries,{query:search,category:v.category??'',method:v.method??'',favorite:!!v.favorite,origin:v.origin??'',technicalDemand:v.technicalDemand,physicalDemand:v.physicalDemand})
 const queryTokens=normalize(search).split(/\s+/).filter(Boolean)
 const category=v.category??'',inCategory=m=>category===''?m.entries:findExercises(m.entries,{category})
 const matching=methods.filter(m=>(!v.favorite||m.pref.favorite)&&methodMatches(m,{query:search,category}))
 // El repertorio sigue en el catálogo: se ve al buscarlo, en favoritos, al elegir su método o al pedirlo.
 const technical=!v.repertoire&&!queryTokens.length&&!v.favorite&&!v.method,keep=id=>!technical||!isRepertoire(id)||v.opened===id
 const foundMethods=orderMethods(matching.filter(m=>keep(m.id)),search),filtered=found.filter(e=>keep(e.method))
 const hidden=technical?tab===0?matching.length-foundMethods.length:found.length-filtered.length:0
 // Un método abierto se lee solo: sin la lista alrededor y con una vuelta clara a ella.
 const openMethod=foundMethods.find(m=>m.id===v.opened),listed=openMethod?[openMethod]:foundMethods
 const alone=tab===1&&!!selected
 const toggle=id=>{const opening=v.opened!==id;if(opening)enter();else leave('book-'+id);put({opened:opening?id:'',inside:''})}
 const repertoireButton=(hidden>0||v.repertoire&&!queryTokens.length)&&<button className="wide flat" aria-pressed={!!v.repertoire} onClick={()=>put({repertoire:!v.repertoire,opened:'',exercise:'',limit:24})}>{v.repertoire?'Ocultar repertorio':'Ver también repertorio · '+many(hidden,tab===0?'método':'ejercicio')}</button>
 const noFavorites=v.favorite&&!queryTokens.length&&category===''&&!hidden&&![v.method,v.origin,v.technicalDemand,v.physicalDemand].some(Boolean)?'favoritos. Toca la estrella de uno para encontrarlo aquí.':''
 const favorites=<button aria-pressed={!!v.favorite} className={v.favorite?'chosen':''} onClick={()=>put({favorite:!v.favorite,exercise:'',opened:'',limit:24})}><Star size={16}/> Favoritos</button>
 return <div className="libraryB5"><Arrive at={at} placeRef={placeRef}/>
 {v.returnTab!=null&&returnTo&&<button className="flat back204" onClick={()=>returnTo(v.returnTab)}><ChevronLeft size={18}/>Volver a {v.returnTab===0?'Estudio':v.returnTab===1?'Planificación':v.returnTab===3?'Evolución':'Inicio'}</button>}
 <div className="tabset libtabs">{['Métodos','Ejercicios'].map((m,i)=><button key={i} aria-pressed={tab===i} className={tab===i?'current':''} onClick={()=>{(setState||F)(prior=>({...prior,trail:[],tab:i,opened:'',inside:'',exercise:'',limit:24}))}}>{m}</button>)}</div>
 {v.trail?.length>0&&!selected&&tab!==3&&<button className="flat back204" onClick={back}><ChevronLeft size={18}/>Volver a {lastName}</button>}
 {tab===3?<><button className="flat back204" onClick={back}><ChevronLeft size={18}/>Volver a Métodos</button><Manual read={read}/></>:<>
 {!openMethod&&!alone&&<div className="libSearchB5"><Search size={19}/><input aria-label="Buscar en Biblioteca" type="search" value={search} placeholder="Método, autor o técnica" onChange={e=>put({search:e.target.value,opened:'',exercise:'',limit:24})}/></div>}
 {tab!==0&&!alone&&<TechRail label="Categoría" names={categories} value={category} choose={c=>put({category:c,exercise:'',limit:24})}/>}
 {tab!==0&&!alone&&<div className="libLinks202"><span>{many(filtered.length,'ejercicio')}</span>{favorites}<button className="flat" onClick={()=>create()}><Plus size={18}/>Crear ejercicio</button></div>}
 {tab===0?<>{!openMethod&&<TechRail label="Qué quieres trabajar" names={purposes} value={category} choose={c=>put({category:c,opened:'',inside:''})}/>}
 <div className="libLinks202">{openMethod?<button className="flat" onClick={()=>toggle(openMethod.id)}><ChevronLeft size={18}/>Todos los métodos</button>:<span>{many(foundMethods.length,'método')}</span>}{!openMethod&&favorites}<button className="flat" onClick={()=>push({...exerciseTarget(''),origin:'mine'})}>Mis ejercicios</button>{!openMethod&&<button className="flat" onClick={()=>push({tab:3})}>Manual</button>}</div>
 {foundMethods.length===0&&<section>{noFavorites?'Aún no tienes métodos '+noFavorites:'No hay métodos '+(v.favorite?'favoritos ':'')+'para esta búsqueda.'}{category!==''&&<button className="wide flat" onClick={()=>put({category:''})}>Ver todas las técnicas</button>}</section>}<div className={openMethod?undefined:'plain202'}>{listed.map(m=><section className="libCardB5" key={m.id} id={'book-'+m.id}><div className="row"><button className="libOpenB5" aria-expanded={v.opened===m.id} onClick={()=>toggle(m.id)}><span><b data-glide={'name '+m.id}>{m.author}</b><small data-glide={'name title-'+m.id}>{m.id===MAIN_METHOD?'Referencia principal · ':''}{m.title}</small><span className="uses202">{category!==''&&<small>{inCategory(m).length+' de '+many(m.entries.length,'ejercicio')}</small>}<TechLine glide={'line '+m.id} cs={m.entries.map(e=>e.b.c)} names={purposesOf(m.entries).join(', ')}/></span></span></button><Favorite glide={'star '+m.id} value={m.pref.favorite} label={m.author} onClick={()=>commit('method',m.id,{favorite:!m.pref.favorite})}/></div>{v.opened===m.id&&<MethodDetail key={m.id} {...{d,m,read,open,commit,put,category}} inside={v.inside||''}/>}</section>)}</div>{!openMethod&&repertoireButton}</>:<>
 {!alone&&<details className="libFiltersB5"><summary>Filtros{[v.method,v.origin,v.technicalDemand,v.physicalDemand].some(Boolean)?' activos':''}</summary><div className="grid"><label>Método<select value={v.method??''} onChange={e=>put({method:e.target.value,exercise:'',limit:24})}><option value="">Todos</option>{orderMethods(methods).map(m=><option key={m.id} value={m.id}>{m.author}</option>)}</select></label></div><label>Tipo<select value={v.origin??''} onChange={e=>put({origin:e.target.value,exercise:'',limit:24})}><option value="">Todos</option>{Object.entries(origins).map(([k,x])=><option value={k} key={k}>{x}</option>)}<option value="mine">Propios y variantes</option></select></label><DemandFilters v={v} put={put}/><button className="wide flat" onClick={()=>put({method:'',category:'',origin:'',technicalDemand:'',physicalDemand:'',favorite:false,exercise:'',limit:24})}>Quitar filtros</button></details>}
 {selected?<section id="lib-exercise-detail" className="libCardB5"><button className="flat back204" onClick={back}><ChevronLeft size={18}/>{v.trail?.length?'Volver a la vista anterior':'Volver al catálogo'}</button><div className="row"><TechIcon c={selected.b.c} glide={'icon '+selected.id}/><Identity b={selected.b} meta={false} glide={'name '+selected.id}/><Favorite glide={'star '+selected.id} value={selected.pref.favorite} label={selected.b.name} onClick={()=>commit('exercise',selected.id,{favorite:!selected.pref.favorite})}/></div><ExerciseDetail key={selected.id} e={selected} {...{d,entries,commit,open,read,add,study,variant,history,evolution}}/></section>:<><div className="plain202">{filtered.slice(0,show).map(e=><section className="libCardB5" key={e.id}><div className="row"><button className="libOpenB5" id={'lib-row-'+e.id} onClick={()=>{enter();(v.trail?.length?push:put)({exercise:e.id})}}><TechIcon c={e.b.c} glide={'icon '+e.id}/><span><Identity b={e.b} mark={marks.get(e.id)} glide={'name '+e.id}/>{['personal','variant'].includes(e.origin)&&<small>{origins[e.origin]}</small>}{demandText(e)&&<small>{demandText(e)}</small>}</span><ChevronRight size={18}/></button><Favorite glide={'star '+e.id} value={e.pref.favorite} label={e.b.name} onClick={()=>commit('exercise',e.id,{favorite:!e.pref.favorite})}/></div></section>)}</div>{!filtered.length&&<section>{noFavorites?'Aún no tienes ejercicios '+noFavorites:'No hay coincidencias.'}</section>}{filtered.length>show&&<button className="wide" onClick={()=>put({limit:show+24})}>Mostrar más ejercicios</button>}{repertoireButton}</>}
 </>}
 </>}
 </div>
}
