// @ts-nocheck
'use client'
import {many} from './words.mjs'
import {RoutineDifferences} from './RoutineDifferences'
import {CycleWeeks} from './WeekSeries'
import {CycleCompare} from './LoadTrend'
import {occurrenceFor,occurrenceStatus,statusText,planLabel,dateText,canSchedule,removePlan,movePlan,addPlan,copyPlan,startInfo,planSessions,validDay} from './agenda.mjs'
import {ScheduleSheet,State} from './AgendaViews'
import {exerciseId,attachSlots,transaction,undoTransaction,replaceSlot,identify} from './identity.mjs'
import {futureTargets} from './engine.mjs'
import {Scope} from './Scope'
import {Identity,ParameterSummary} from './ExerciseIdentity'
import {exerciseParameters} from './parameters.mjs'
import {useCatalog} from './CatalogContext'
import {exerciseIdentity,isClarke,clarkeStudy,longSummary} from './presentation.mjs'
import {cleanNote,noteRoute,defaultNotes} from './notes.mjs'
import {NoteEditor} from './NoteEditor'
import {useState,useRef,useEffect} from 'react'
import {groupPlan,sum,rows,total,ready,sortItems,resize,moveGroup,label,sectionName} from './blocks.mjs'
import {MoreHorizontal,Undo2,GripVertical,Plus,Copy,ChevronUp,ChevronDown,X,Check,SlidersHorizontal,Clock3,Layers,Music2,Pencil,CalendarDays,Trash2,Play,BookOpen} from 'lucide-react'
import {categories,catalog,item,teacher} from './model'
import {RoutinePicker,SessionMark} from './RoutinePicker'
import {TechIcon,TechRail} from './TechIcon'
import {Breath,SessionScore} from './Trazo'
import {Title} from './Title'
import {ContextBack} from './JourneyActions'
import {alternatives,guideItem} from './Library'
import {units,unitFor} from './guides'
import {practiceModes,setPractice} from './practice-mode.mjs'
import {AlsoPicker} from './AlsoFields'
import {toggleAlso} from './capacities.mjs'
import {catalogChoices,catalogueEntries,findExercises,displayExercise,cleanCatalogueExercise} from './catalogue.mjs'
import {minutes,exKey} from './practice.mjs'
import {Goals} from './practice'
import {clone,id,completed,running,nextPlan,priority,long,metric,key,makeMeso,copies,suggestions,duplicate,proposeForExisting,applyFuture,progressNotes} from './engine.mjs'
export function Sheet({title,close,children,page=false}){
 const ref=useRef(null)
 // Se abre centrada y su borde de arriba ya no se mueve: si lo de dentro crece, crece hacia abajo.
 useEffect(()=>{const el=ref.current;el.showModal();el.style.setProperty('--top',100*el.offsetTop/innerHeight+'dvh');return ()=>el.close()},[])
 return <dialog className={page?"pageSheet":undefined} ref={ref} onCancel={e=>{e.preventDefault();close()}}><div className="row sheethead"><h2>{title}</h2><button aria-label="Cerrar" onClick={close}><X size={20}/></button></div>{children}</dialog>
}
export function Tabs({values,index,set}){
 return <div className="tabset slide203" style={{'--n':values.length,'--i':index}}>{values.map((v,i)=><button key={i} data-label={v} aria-pressed={i===index} className={index===i?'current':''} onClick={()=>set(i)}>{v}</button>)}</div>
}
export const choices=catalogChoices
// Al abrir el catálogo, la técnica elegida queda a la vista aunque la tira sea más ancha que la pantalla.
const showChosen=e=>{const rail=e.currentTarget.querySelector('.rail205'),on=rail?.querySelector('[aria-pressed=true]');if(on)rail.scrollTo({left:on.offsetLeft-rail.offsetLeft-(rail.clientWidth-on.offsetWidth)/2,behavior:'instant'})}
export function Category({c,set}){
 return <select aria-label="Técnica" value={c} onChange={e=>set(+e.target.value)}>{categories.map((x,i)=><option key={i} value={i}>{x}</option>)}</select>
}
export function ExerciseEdit({original,d,fields,save,close,session=false,locked=false,future=[],addingTo=null,permanent=true,actionLabel=null,allowReplace=true,headerContent=null,sessionResult=null,routine=false}){
 const [b,B]=useState(()=>identify(clone(original||item(4,9)))),[routeEdit,RE]=useState(false),[search,Q]=useState('')
 const previousName=b.name,previousRoute=b.route
 // La técnica elegida, siempre a la vista en su fila de trazos.
 const refresh=()=>{if(long(b)&&!b.noteRoute&&b.route===previousRoute&&JSON.stringify(defaultNotes({...b,name:previousName}))!==JSON.stringify(defaultNotes(b)))b.noteRoute=noteRoute({...b,name:previousName}).map(cleanNote);B({...b})}
 const entries=allowReplace?catalogueEntries(d):[],opts=entries.filter(x=>x.b.c===b.c).map(x=>x.b)
 const filtered=search.trim()?findExercises(entries,{query:search}).map(x=>x.b):opts
 const recent=[...new Map(d.sessions.slice().reverse().flatMap(s=>s.items.map(x=>[exKey(x),x]))).values()].slice(0,5)
 const currentLong=long(b)&&session&&original&&exerciseId(b)===exerciseId(original)
 const noteConfig=long(b)?exerciseParameters(b,currentLong?sessionResult:undefined):null
 const timingValid=(long(b)?(b.noteRoute||currentLong?[]:['play','rest']):['play','rest','attempt']).every(k=>{if(k==='attempt'&&!long(b)&&!+b.play)return true;const v=b[k];return v==null||v===''||Number.isInteger(+v)&&+v>=(long(b)&&k==='play'?1:0)&&+v<=999})
 const valid=b.name.trim()&&b.method.trim()&&+b.min>0&&+b.min<=120&&Number.isInteger(+b.min)&&(!(metric(b)||long(b))||b.bpm===''||b.bpm==null||+b.bpm>0)&&timingValid
 function replace(x){const clean=cleanCatalogueExercise(displayExercise(d,x));B(identify({...clean,min:b.min,priority:priority(b)}))}
 const pick=(e,x)=>{replace(x);Q('');const box=e.currentTarget.closest('.finder205');if(box)box.open=false;e.currentTarget.closest('dialog')?.scrollTo({top:0})}
 const byHand=e=>{const sheet=e.currentTarget.closest('dialog'),own=sheet?.querySelector('.own205');e.currentTarget.closest('.finder205').open=false;if(own)own.open=true;own?.querySelector('input')?.focus();own?.scrollIntoView({block:'start'})}
 const finder=!locked&&allowReplace&&<details className="finder205" onToggle={showChosen} open={!original&&!actionLabel}><summary>{original?'Sustituir ejercicio':'Buscar en el catálogo'}</summary><input type="search" aria-label="Buscar ejercicio" placeholder="Método, estudio, página…" value={search} onChange={e=>Q(e.target.value)}/>
 {!search&&<TechRail label="Técnica" names={categories} value={b.c} choose={c=>{if(c!=='')replace(item(+c))}}/>}
 {!search&&!!recent.length&&<details><summary>Recientes</summary><div className="pickList81">{recent.map(x=><button key={exKey(x)} onClick={e=>pick(e,x)}><TechIcon c={x.c}/><Identity b={x}/><Plus size={18}/></button>)}</div></details>}
 <div className="pickList81">{filtered.map((x,i)=>{const on=exKey(x)===exKey(b);return <button key={i} className={on?'chosen':''} aria-current={on||undefined} onClick={e=>pick(e,x)}>{!!search.trim()&&<TechIcon c={x.c}/>}<Identity b={x}/>{on?<Check size={18}/>:<Plus size={18}/>}</button>})}</div>{!filtered.length&&<p>Sin coincidencias.</p>}{original&&<p className="note">Una equivalencia conserva la finalidad, no necesariamente el tempo o la dificultad.</p>}{!original&&<button className="wide flat" onClick={byHand}>Escribirlo a mano</button>}</details>
 return <Sheet title={actionLabel|| (addingTo?'Añadir a '+addingTo:original?'Editar ejercicio':'Añadir ejercicio')} close={close} page>
 {headerContent}{!original&&finder}
 <div className="field edit205"><i className="fieldBg"/><TechIcon c={b.c}/>
 <div className="editIdentity82"><Identity b={b} r={currentLong?sessionResult:undefined} route={false} meta={!long(b)} raw/><small>{categories[b.c]}</small></div>
 <div className="grid"><label>Minutos previstos<input type="number" inputMode="numeric" min="1" max="120" value={b.min} onChange={e=>{b.min=e.target.value;refresh()}}/></label></div>
 {!long(b)&&<><label className="check"><input type="checkbox" checked={metric(b)} onChange={e=>{b.tempo=e.target.checked;if(!b.tempo)b.bpm='';refresh()}}/>Registrar tempo</label>{metric(b)&&fields(b,'bpm sub',refresh)}</>}</div>
 {!routine&&isClarke(b)&&<div className="methodSettings82"><h3>Qué vas a tocar</h3><p>{exerciseIdentity(b).title}</p><label>Página PDF y números exactos<input disabled={locked} value={b.ref||''} placeholder="PDF 12–15 · nº 46–63" onChange={e=>{b.ref=e.target.value;refresh()}}/></label><label>Variante o articulación<input disabled={locked} value={b.variant||''} placeholder="Ligado, picado, selección…" onChange={e=>{b.variant=e.target.value;refresh()}}/></label><small>Indica tonalidades o fragmento exacto en la variante; conserva la referencia de tu edición.</small></div>}
 {locked&&!routine&&<p>Conserva la identidad del ejercicio ya registrado. Para otra variante añade una fila.</p>}
 <label>Objetivo del ejercicio (opcional)<input maxLength={300} value={b.aim||''} placeholder="Ej.: mantener el sonido en el salto" onChange={e=>{if(e.target.value)b.aim=e.target.value;else delete b.aim;refresh()}}/></label>
 <div className="grid kind205"><label>Prioridad<select value={priority(b)} onChange={e=>{b.priority=e.target.value;refresh()}}>{['Prioritario','Complementario','Mantenimiento'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Práctica<select disabled={locked} value={b.practice||''} onChange={e=>{setPractice(b,e.target.value);refresh()}}><option value="">Con instrumento</option>{Object.entries(practiceModes).map(([k,n])=><option key={k} value={k}>{n}</option>)}{b.practice&&!practiceModes[b.practice]&&<option value={b.practice}>Sin instrumento</option>}</select></label></div>
 {b.practice&&<p className="note">Se registra aparte: no cuenta como ejecución, ni en los minutos semanales de la técnica, ni para proponer más tempo.</p>}
 {long(b)&&<>
 {currentLong?<p className="note">El recorrido actual se edita en Estudio, desde Recorrido.</p>:<>
 {!routine&&<label>Recorrido<select disabled={locked} value={b.noteRoute?'Personalizado':b.route||(/mayor|do6/i.test(b.name)?'Diatónico':'Cromático')} onChange={e=>{delete b.noteRoute;b.route=e.target.value;b.name=b.route==='Registro medio'?'Notas largas en el centro':b.route==='Diatónico'?catalog[1][6].split('|')[1]:catalog[1][5].split('|')[1];b.variant=b.route==='Registro medio'?'Do4 a Do5, diatónico':b.route==='Diatónico'?'Do4 a Do6 en do mayor':'Do4 a Sol3 y Do♯4 a Do5';refresh()}}><option>Cromático</option><option>Diatónico</option><option>Registro medio</option>{b.noteRoute&&<option>Personalizado</option>}</select></label>}
 <button className="wide soft" onClick={()=>RE(true)}>Editar notas · {noteConfig.route.count}</button>
 {routeEdit&&<NoteEditor b={b} template close={()=>RE(false)} save={xs=>{b.noteRoute=xs.map(cleanNote);refresh();RE(false)}}/>}
 {!b.noteRoute&&<div className="grid"><label>Tocar por nota (s)<input type="number" min="1" max="999" step="1" value={b.play??''} placeholder={noteConfig.route.entries[0]?.on} onChange={e=>{b.play=e.target.value;refresh()}}/></label><label>Descansar por nota (s)<input type="number" min="0" max="999" step="1" value={b.rest??''} placeholder={noteConfig.route.entries[0]?.off} onChange={e=>{b.rest=e.target.value;refresh()}}/></label></div>}
 <label>Tempo base (BPM, para notas sin tempo propio)<input type="number" min="1" max="300" step="1" placeholder="60" value={b.bpm??''} onChange={e=>{b.tempo=!!metric(b);b.bpm=e.target.value;refresh()}}/></label>
 </>}
 <label className="check"><input type="checkbox" checked={metric(b)} onChange={e=>{b.tempo=e.target.checked;refresh()}}/>Registrar tempo real al finalizar</label>
 <ParameterSummary b={b} r={currentLong?sessionResult:undefined} label={currentLong?'Configuración actual del recorrido':'Recorrido previsto'} expanded={false}/>
 </>}
 <div className="folds205">{original&&finder}
 {!routine&&<details className="own205" open={!original&&!!actionLabel}><summary>Identificación y variante</summary><fieldset disabled={locked}>{fields(b,isClarke(b)?'method name':'method name ref variant',refresh)}</fieldset></details>}
 <AlsoPicker b={b} toggle={k=>{toggleAlso(b,k);refresh()}}/>
 <details><summary>{long(b)?'Cuenta atrás, avance y aviso':'Registro, repeticiones y pausas'}</summary>
 {!long(b)&&<div className="grid"><label>Articulación<input maxLength={160} value={b.articulation||''} onChange={e=>{b.articulation=e.target.value;refresh()}}/></label><label>Dinámica<input maxLength={160} value={b.dynamic||''} onChange={e=>{b.dynamic=e.target.value;refresh()}}/></label></div>}
 {fields(b,long(b)?'cue':'reg attempt play rest cue',refresh)}
 <label>Cuenta atrás<select value={b.countdownSeconds||0} onChange={e=>{b.countdownSeconds=+e.target.value;refresh()}}>{[0,3,5,10,15,20,30].map(n=><option key={n} value={n}>{n?n+' s':'Sin cuenta atrás'}</option>)}</select></label>
 {!long(b)&&!+b.play&&<label className="check"><input type="checkbox" checked={!!b.openClock} onChange={e=>{b.openClock=e.target.checked;refresh()}}/>Cronómetro ascendente (minutos como referencia)</label>}
 <label className="check"><input type="checkbox" checked={b.autoRest!==false} onChange={e=>{b.autoRest=e.target.checked;refresh()}}/>Iniciar descanso breve automáticamente</label>
 <label className="check"><input type="checkbox" checked={b.autoNext!==false} onChange={e=>{b.autoNext=e.target.checked;refresh()}}/>Avanzar automáticamente tras descanso breve</label></details>
 {sessionResult&&!long(b)&&<details><summary>Configuración actual del reloj de estudio</summary><ParameterSummary b={original||b} r={sessionResult} label="Configuración actual"/><p className="note">Los parámetros del reloj también se ajustan desde Ciclos en Estudio.</p></details>}</div>
 {!timingValid&&<p role="alert">Revisa los tiempos y repeticiones (enteros; tocar por nota de 1 a 999 s, pausa desde 0 s).</p>}
 {session&&<p>{permanent?"Solo los parámetros que cambies se aplicarán a los destinos elegidos. Las sesiones cerradas conservan sus datos.":"La plantilla no está vinculada o ha cambiado. Puedes editar solo esta sesión."}</p>}
 <Scope targets={future} disabled={!valid} apply={ids=>save({...b,min:+b.min},true,ids)}/>
 <div className="save205"><button disabled={!valid} className="dark wide" onClick={()=>save({...b,min:+b.min},false)}>{actionLabel||(addingTo?'Añadir a '+addingTo:session?'Solo hoy':'Guardar ejercicio')}</button>
 {session&&permanent&&<button disabled={!valid} className="wide soft" onClick={()=>save({...b,min:+b.min},true)}>Hoy y en la plantilla</button>}</div>
 </Sheet>
}
function Blocks({d,p,c,update,select,go,fields,choose,closed,active}){
 const catalogueContext=useCatalog()
 const [edit,E]=useState(null),[group,G]=useState(0),[pop,P]=useState(null),[amount,A]=useState(''),[durationKind,Dk]=useState('study'),[hist,H]=useState([]),[kept,keep]=useState('')
 const drag=useRef(null),work=sum(p.items),all=total(p)
 const xs=pop===-1?p.items:rows(p,pop),sample=clone(xs),wanted=pop===-1&&durationKind==='total'?+amount-(all-work):+amount,valid=resize(sample,wanted)
 function mutate(fn,others=[]){
  const op=transaction([p,...others],()=>{
   const before=new Map(p.items.map(x=>[x.slotId,[x.revision,JSON.stringify(x)]]))
   fn();sortItems(p);attachSlots(p)
   for(const x of p.items){
    const old=before.get(x.slotId)
    if(old&&old[0]===x.revision&&old[1]!==JSON.stringify(x))x.revision++
   }
  })
  H([...hist.slice(-11),op]);update()
 }
 function undo(){
  if(!undoTransaction(d,hist.at(-1)))return alert('El plan ha cambiado. Revisa las sesiones antes de deshacer.')
  H(hist.slice(0,-1));update()
 }
 const targets=edit!=null&&p.items[edit]?futureTargets(d,c,p,p.items[edit]):[]
 function dialog(i){P(i);Dk(i===-1?'total':'study');A(String(i===-1?(p.target||work)+all-work:sum(rows(p,i))))}
 function move(i,g,before){
  if(i==null||p.items[i]===before)return
  mutate(()=>{const [x]=p.items.splice(i,1);x.group=g;p.items.splice(before?p.items.indexOf(before):p.items.length,0,x)})
 }
 function drop(e,g,b){e.preventDefault();e.stopPropagation();move(drag.current,g,b);drag.current=null}
 function append(a){mutate(()=>{const i=p.groups.length;p.groups.push({title:a.title,pause:a.pause});p.items.push(...clone(a.items).map(b=>({...b,slotId:id(),group:i})))})}
 return <><section className="budget204"><div className="row"><p><b>{all} min</b>{all>work?' · '+(all-work)+' de descanso':' de estudio'}</p><button className="flat" aria-label="Cambiar duración" onClick={()=>dialog(-1)}><Clock3 size={17}/>Cambiar</button></div>
 {!!p.target&&<p className="hint">Objetivo · {p.target} min. {p.target===work?'Tiempo asignado.':p.target>work?'Quedan '+(p.target-work)+' min por asignar.':'Sobran '+(work-p.target)+' min.'}</p>}
 {hist.length>0&&<button className="wide soft" onClick={undo}><Undo2 size={17}/>Deshacer</button>}
 </section>
 {p.groups.map((a,g)=>{
 const list=rows(p,g),name=sectionName(p,g),last=g===p.groups.length-1,template={title:name,pause:a.pause,items:list},mark=JSON.stringify(template)
 return <div key={g} onDragOver={e=>e.preventDefault()} onDrop={e=>drop(e,g)}>
 <section className="blockPanel tanda204">
 <div className="row"><small className="srOnly203">Tanda {g+1} de {p.groups.length}</small><input aria-label={'Nombre de la tanda '+(g+1)} className="blockTitle" value={a.title} placeholder={'Tanda '+(g+1)} onChange={e=>{a.title=e.target.value;update()}}/><button className="flat" onClick={()=>dialog(g)}>{sum(list)} min <Pencil size={14}/></button></div>
 {list.map((b,k)=>{
  const i=p.items.indexOf(b),next=list[k+1]
  return <div className="track" key={i} draggable onDragStart={e=>{drag.current=i;e.dataTransfer.setData('text/plain',String(i))}} onDragEnd={()=>drag.current=null} onDrop={e=>drop(e,g,b)}>
  <button className="entry" onClick={()=>{G(g);E(i)}}><GripVertical className="grip204" size={18}/><TechIcon c={b.c}/><Identity b={b}/><span className="min202">{b.min} min</span></button>
  <details className="arrangeDetails"><summary><span className="srOnly203">Orden y acciones de {b.name}</span><MoreHorizontal size={20}/></summary>{catalogueContext?.openExercise&&<button className="wide flat" onClick={()=>catalogueContext.openExercise(b)}><BookOpen size={16}/>Abrir ficha en Biblioteca</button>}<div className="arrange">
  <button aria-label="Subir ejercicio" disabled={!k} onClick={()=>move(i,g,list[k-1])}><ChevronUp size={18}/></button>
  <button aria-label="Bajar ejercicio" disabled={!next} onClick={()=>move(i,g,list[k+2])}><ChevronDown size={18}/></button>
  <select value="" aria-label={'Mover '+b.name} onChange={e=>{if(e.target.value!=='')move(i,+e.target.value)}}><option value="">Mover</option>{p.groups.map((v,l)=><option key={l} disabled={l===g} value={l}>{sectionName(p,l)}</option>)}</select>
  <button aria-label="Duplicar ejercicio" onClick={()=>mutate(()=>p.items.splice(i+1,0,{...clone(b),slotId:id()}))}><Copy size={16}/></button>
  <button aria-label="Quitar ejercicio" onClick={()=>mutate(()=>p.items.splice(i,1))}><Trash2 size={16}/></button></div>
  {b.fragment&&b.fragment+1===next?.fragment&&b.name===next.name&&b.method===next.method&&b.bpm===next.bpm&&b.variant===next.variant&&+b.min + +next.min<=120&&<button onClick={()=>mutate(()=>{b.min=+b.min + +next.min;delete b.fragment;p.items.splice(i+1,1)})}>Unir las dos partes</button>}
  </details></div>})}
 {!list.length&&<p>Añade un ejercicio o mueve uno aquí.</p>}
 <div className="grid add204"><button className="soft" onClick={()=>{G(g);E(p.items.length)}}><Plus size={16}/>Ejercicio</button><button onClick={()=>{if(catalogueContext?.browseLibrary)catalogueContext.browseLibrary(c,p,g);else{select(c,p,g);go(2)}}}><BookOpen size={16}/>Biblioteca</button></div>
 <details><summary>Opciones de tanda</summary><div className="cta">
 <button disabled={!g} onClick={()=>mutate(()=>moveGroup(p,g,g-1))}>Subir</button><button disabled={last} onClick={()=>mutate(()=>moveGroup(p,g,g+1))}>Bajar</button>
 <button onClick={()=>append(template)}>Duplicar al final</button>
 <button disabled={!list.length} className={kept===mark?'kept205':undefined} aria-disabled={kept===mark} onClick={()=>{if(kept===mark)return;d.savedGroups.push(clone(template));keep(mark);update()}}>{kept===mark?<><Check size={16}/>Plantilla guardada</>:'Guardar plantilla'}</button><span className="srOnly203" role="status">{kept===mark&&'Plantilla de tanda guardada.'}</span>
 <button disabled={p.groups.length===1} onClick={()=>{if(!list.length||confirm('¿Eliminar la tanda y sus ejercicios?'))mutate(()=>{p.items=p.items.filter(b=>b.group!==g);p.items.forEach(b=>{if(b.group>g)b.group--});p.groups.splice(g,1)})}}>Eliminar</button></div></details></section>
 {!last&&<div className="intermission"><Breath/>Descanso <button disabled={!a.pause} onClick={()=>mutate(()=>a.pause--)}>−</button><input aria-label={'Descanso tras tanda '+(g+1)} type="number" inputMode="numeric" min="0" max="240" value={a.pause||''} placeholder="0" onChange={e=>{let n=+e.target.value;if(Number.isInteger(n)&&n>=0&&n<=240)mutate(()=>a.pause=n)}}/>min<button disabled={a.pause===240} onClick={()=>mutate(()=>a.pause++)}>+</button></div>}</div>})}
 <button className="wide" onClick={()=>append({title:'',pause:5,items:[]})}><Plus size={16}/>Añadir tanda</button>
 <div className="plain202">{!!p.items.length&&<details><summary>Redistribuir en tandas</summary><p>Vuelve a repartir los ejercicios en orden. Se reemplazan los nombres de las tandas y se dividen los ejercicios que crucen una pausa. Puedes deshacerlo.</p><p className="note">Las pausas breves cuentan como estudio. Los descansos entre tandas van aparte.</p><div className="cta">{[{title:'25 + 5',pattern:[{work:25,pause:5}]},{title:'20 + 5',pattern:[{work:20,pause:5}]},{title:'Sin cortes',pattern:[{work,pause:0}]},...d.presets].map((v,i)=><button key={i} onClick={()=>mutate(()=>{delete p.groups;p.pattern=clone(v.pattern);groupPlan(p)})}>{v.title}</button>)}</div></details>}
 {!!d.savedGroups.length&&<details><summary>Mis plantillas de tanda</summary>{d.savedGroups.map((v,k)=><div className="row" key={k}><button onClick={()=>append(v)}>Añadir {v.title} · {sum(v.items)} min</button><button onClick={()=>{if(confirm('¿Borrar la plantilla?')){d.savedGroups.splice(k,1);update()}}}>Quitar</button></div>)}</details>}</div>

 {pop!==null&&<Sheet title={pop===-1?'Duración de la sesión':sectionName(p,pop)} close={()=>P(null)}>
 {pop===-1&&<label>Qué quieres modificar<select value={durationKind} onChange={e=>{const next=e.target.value;A(String(next==='total'?wanted+all-work:wanted));Dk(next)}}><option value="total">Tiempo total, con descansos</option><option value="study">Tiempo de estudio, sin descansos</option></select></label>}
 <label>{pop===-1&&durationKind==='total'?'Minutos totales':'Minutos de estudio'}<input type="number" inputMode="numeric" value={amount} onChange={e=>A(e.target.value)}/></label>
 {pop===-1&&<><p><Title>{wanted+' min de estudio · '+(all-work)+' min de descanso entre tandas · '+(wanted+all-work)+' min en total'}</Title></p><div className="grid"><button disabled={!Number.isInteger(wanted)||wanted<=0} onClick={()=>{mutate(()=>p.target=wanted);P(null)}}>Fijar objetivo manual</button><button onClick={()=>{mutate(()=>delete p.target);P(null)}}>Sumar ejercicios</button></div></>}
 {valid?<><h3>Reparto propuesto</h3><div className="share205">{xs.map((b,i)=><p key={i}><TechIcon c={b.c}/><span>{b.method} · {label(b)}</span><span>{b.min} → <b>{sample[i].min} min</b></span></p>)}</div><button className="dark wide" onClick={()=>{mutate(()=>{resize(xs,wanted);if(pop===-1)p.target=wanted});P(null)}}>Repartir y aplicar</button></>:<p>Para repartir, asigna de 1 a 120 minutos por ejercicio.</p>}</Sheet>}
 {edit!==null&&<ExerciseEdit d={d} fields={fields} original={p.items[edit]} future={targets} close={()=>E(null)} save={(b,both,ids=[])=>{
   const old=p.items[edit]
   mutate(()=>{
    if(ids.length)applyFuture(d,c,p,edit,old,b,ids)
    p.items[edit]=old?replaceSlot(old,b):{...b,group,slotId:id()}
   },targets.filter(t=>ids.includes(t.plan.id)).map(t=>t.plan))
   E(null)
 }}/>}</>
}
function Matrix({c}){
 const rows=categories.map((name,i)=>[name,...c.plans.map(p=>minutes({items:p.items.filter(x=>x.c===i)}))]).filter(r=>r.slice(1).some(Boolean))
 return <details><summary>Minutos por técnica</summary><div className="scroll"><table className="matrix"><thead><tr><th>Bloque</th>{c.plans.map((_,j)=><th key={j}>S{j+1}</th>)}<th>Total</th></tr></thead><tbody>{[...rows,['Estudio',...c.plans.map(minutes)]].map(([n,...vals])=><tr key={n}><th>{n}</th>{vals.map((v,i)=><td key={i}>{v||'–'}</td>)}<th>{vals.reduce((s,x)=>s+x,0)}</th></tr>)}</tbody></table></div></details>
}
export function CycleSelect({d,c,select}){
 return <select aria-label="Microciclo" value={c?.id||''} onChange={e=>select(d.cycles.find(x=>x.id===e.target.value))}>{!c&&<option value=''>Elegir microciclo</option>}{d.mesos.map((m,i)=><optgroup label={'M'+(i+1)+' · '+m.title} key={m.id}>{d.cycles.map((a,j)=>a.meso===m.id&&<option key={a.id} value={a.id}>MC {j+1} · {a.title} ({a.plans.filter(p=>completed(d,p)).length}/{a.plans.length})</option>)}</optgroup>)}<optgroup label='Sin mesociclo'>{d.cycles.filter(a=>a.meso===null).map(a=><option key={a.id} value={a.id}>MC {d.cycles.indexOf(a)+1} · {a.title}</option>)}</optgroup></select>
}
export function Plan({d,c,p,select,go,update,fields,msg,choose,view=0,back,planDay,initialDay,create,quick,history,backLabel='Planificación'}){
 const [edit,E]=useState(null),[modal,M]=useState(''),[picked,K]=useState([]),[dest,D]=useState(c?.meso??''),[scheduleEdit,SE]=useState(false)
 const registered=p?planSessions(d,p.id).filter(s=>s.done).slice().reverse().sort((a,b)=>(validDay(b.date)?b.date:'').localeCompare(validDay(a.date)?a.date:'')):[]
 const m=c&&d.mesos.find(x=>x.id===c.meso),num=c?d.cycles.indexOf(c)+1:0,j=c?.plans.indexOf(p)??-1,active=running(d),o=p&&occurrenceFor(d,p.id),state=o&&occurrenceStatus(d,o),closed=p&&(completed(d,p)||['done','partial','cancelled','missed'].includes(state)),rows=modal==='proposal'&&c?suggestions(d,c):[]
 const close=()=>{M('');E(null)}
 const [existing,H]=useState(''),[kept,keep]=useState(''),mark=p&&JSON.stringify([p.id,p.title,p.task,p.goal,p.items,p.groups])
 const future=c?d.cycles.slice(num).filter(a=>a.plans.some(plan=>!d.sessions.some(s=>s.pid===plan.id))):[]
 const to=future.find(a=>a.id===existing)
 const hits=to?proposeForExisting(d,c,to,rows,picked):0
 const scroll=()=>window.scrollTo(0,0)
 function focus(a,b){select(a,b);close();scroll()}
 function move(list,i,n){const [x]=list.splice(i,1);list.splice(i+n,0,x);update()}
 function add(a){const e=addPlan(d,a,c?.id||null);update();focus(e.c,e.p)}
 function arrows(list,i){return [-1,1].map(n=><button key={n} aria-label={n===1?'Bajar':'Subir'} disabled={!list[i+n]} onClick={()=>move(list,i,n)}>{n===1?<ChevronDown size={17}/>:<ChevronUp size={17}/>}</button>)}
 function duplicateCycle(){
  if(modal==='proposal'&&to){
   if(!hits||!confirm('¿Aplicar los cambios a '+many(hits,'ejercicio')+' sin iniciar?'))return
   proposeForExisting(d,c,to,rows,picked,true);update();focus(to,null);return
  }
  let target=dest||null
  if(dest==='new'){const x=makeMeso();d.mesos.push(x);target=x.id}
  const a=duplicate(c,rows,picked,target);d.cycles.push(a);update();focus(a,null)
 }
 if(p)return <div className="narrow">
 <ContextBack label={'Volver a '+backLabel} onBack={back||(()=>focus(c,null))}/>
 <div className={'field planCover205'+(closed?'':' sleeve205')}><i className="fieldBg" data-glide="field"/><h1><Title text={p.title}/></h1>
 <p className="planMeta204">{planLabel(d,p,c)} · {many(p.items.length,'ejercicio')}</p>
 {!!p.items.length&&<SessionScore body={p}/>}
 <section className="planScheduleB2"><div><small className="srOnly203">Programación</small><h3>{o?dateText(o.date):'Sin fecha'}{o?.time?' · '+o.time:''}</h3>{o&&<State state={state}/>}</div><div className="cta">{canSchedule(d,p.id)&&<button className="soft" onClick={()=>SE(true)}><CalendarDays size={17}/>{o?'Cambiar fecha':'Programar'}</button>}{o&&<button className="flat" onClick={()=>planDay(o.date)}>Ver día</button>}</div></section>
 {(!closed||active?.pid===p.id)&&<button className="go planStudy76" disabled={!ready(p)&&active?.pid!==p.id} onClick={()=>choose(c,p)}><span className="disc" data-glide="dot"><Play fill="currentColor"/></span>{active?.pid===p.id?'Continuar estudio':'Preparar estudio'}</button>}</div>
 {p.routineId&&<RoutineDifferences d={d} plan={p} update={update}/>}
 {registered.length>0&&<div className="planRecord76"><div><b>Último registro</b><span>{validDay(registered[0].date)?dateText(registered[0].date):'Sin fecha verificable'} · {registered[0].partial?'Incompleto':'Completado'}</span></div><button className="soft" onClick={()=>history?.(registered[0])}>Ver registro</button></div>}
 {registered.length>1&&<details><summary>Otros registros · {registered.length-1}</summary>{registered.slice(1).map((s,i)=><div className="planRecord76" key={s.sessionId||i}><div><b>{validDay(s.date)?dateText(s.date):'Sin fecha verificable'}</b><span>{s.partial?'Incompleto':'Completado'}</span></div><button onClick={()=>history?.(s)}>Ver registro</button></div>)}</details>}
 {closed&&<p className="hint">{state==='cancelled'||state==='missed'?'Esta programación no está activa. Cambia la fecha o reactívala para estudiar.':'Sesión registrada. Los cambios de plantilla no alteran su ejecución.'}</p>}
 {active?.pid===p.id&&<p className="hint">La sesión abierta mantiene su propia configuración. Para cambiarla entra en Estudio.</p>}
 {scheduleEdit&&<ScheduleSheet d={d} p={p} initialDay={initialDay} close={()=>SE(false)} update={update}/>}
 <Blocks key={p.id} {...{d,p,c,select,update,fields,go,active,closed,choose}}/>
 <div className="plain202"><details><summary>Nombre, objetivo y organización</summary>{fields(p,'title task goal')}
 {!planSessions(d,p.id).length&&<label>Microciclo (opcional)<select value={c?.id||''} onChange={e=>{try{const next=movePlan(d,p.id,e.target.value||null);update();focus(next.c,next.p)}catch(e){alert(e.message)}}}><option value="">Sin ciclo</option>{d.cycles.map((a,i)=><option key={a.id} value={a.id}>MC {i+1} · {a.title}</option>)}</select></label>}
 <div className="cta">{c&&arrows(c.plans,j)}<button onClick={()=>add({...p,title:p.title+' · copia'})}>Duplicar</button>
 <button disabled={!!o||c&&c.plans.length<2||d.sessions.some(x=>x.pid===p.id)} onClick={()=>{if(confirm('¿Eliminar esta sesión sin registros ni fecha?')&&removePlan(d,p.id)){update();back?.()}}}>Eliminar</button></div></details></div>
 <button className={'wide'+(kept===mark?' kept205':'')} aria-disabled={kept===mark} onClick={()=>{if(kept===mark)return;d.templates.push(copyPlan(p));keep(mark);update()}}>{kept===mark?<><Check size={16}/>Rutina guardada</>:<><Copy size={16}/>Guardar rutina</>}</button><span className="srOnly203" role="status">{kept===mark&&'Rutina guardada. Puedes reutilizarla desde Inicio o Plan.'}</span></div>
 return <>
 {view===1?<div className="narrow"><RoutinePicker d={d} fields={fields} update={update} onStudy={quick} onPlan={key=>create(null,null,key)}/></div>:<div className={"planLayout "+(view===2?'cycleView81':'')}><aside><div className="row"><small>Ciclos</small><button aria-label="Crear ciclo" onClick={()=>M('newCycle')}><Plus size={16}/></button></div>
 {d.mesos.map((ms,i)=><section className="cyclelist" key={ms.id}><b>M{i+1} · {ms.title}</b>{ms.macroId&&<small>{d.macros.find(x=>x.id===ms.macroId)?.title}</small>}{ms.durationWeeks&&<small>{ms.durationWeeks} sem.</small>}{d.cycles.map((a,k)=>a.meso===ms.id&&<button key={a.id} className={c===a?'chosen':''} onClick={()=>focus(a,null)}><span>MC {k+1} · {a.title}</span><span>{a.plans.filter(b=>completed(d,b)).length}/{a.plans.length}</span></button>)}</section>)}
 {d.cycles.some(a=>a.meso===null)&&<section className="cyclelist"><b>Sin mesociclo</b>{d.cycles.filter(a=>a.meso===null).map(a=><button key={a.id} className={a===c?'chosen':''} onClick={()=>focus(a,null)}>MC {d.cycles.indexOf(a)+1} · {a.title}</button>)}</section>}
 <section className="cyclelist"><div className="row"><b>Sin ciclo</b><button aria-label="Nueva sesión sin ciclo" onClick={()=>create(null,null)}><Plus size={16}/></button></div>{d.standalone.map(a=><button key={a.id} onClick={()=>focus(null,a)}>{a.title}</button>)}</section>
 <button className="wide" onClick={()=>M('macro')}>Macrociclos y mesociclos</button>
 <Goals d={d} fields={fields} update={update}/></aside>
 <article>{view===2&&m&&<section><small>Mesociclo</small><h2>{m.title}</h2><p>{m.goal}</p>{d.cycles.filter(a=>a.meso===m.id).map(a=><button className={"wide "+(a===c?"soft":"")} key={a.id} onClick={()=>focus(a,null)}>MC {d.cycles.indexOf(a)+1} · {a.title} · {a.plans.filter(p=>completed(d,p)).length}/{a.plans.length}</button>)}</section>} {msg&&<section><b>Propuesta de ChatGPT</b><p className="pre">{msg}</p></section>}
 <div className="field cycleCover205"><i className="fieldBg"/><div className="row"><div className="cyclePick205"><h2><Title text={'MC '+num+' · '+c.title}/></h2><span className="mobileOnly"><ChevronDown size={22}/><CycleSelect d={d} c={c} select={a=>focus(a,null)}/></span></div><button onClick={()=>M('names')} aria-label="Editar ciclo"><Pencil size={18}/></button></div>
 <p>{c.goal}</p><small>{c.durationWeeks??1} {c.durationWeeks===1||!c.durationWeeks?"semana":"semanas"} · {m?m.title:"Sin mesociclo"}</small>
 <div className="cycleSummary"><b><strong>{c.plans.filter(p=>completed(d,p)).length}/{c.plans.length}</strong> sesiones completas</b><span>{c.plans.reduce((s,p)=>s+total(p),0)} min previstos</span><span className="beads205" aria-hidden="true">{c.plans.map(p=><i key={p.id} className={completed(d,p)?'done205':undefined}/>)}</span></div></div>
 <div className="row"><h3>Sesiones</h3><button className="flat" onClick={()=>create(null,c?.id||null)}><Plus size={18}/>Añadir sesión</button></div>
 <div className="plain202 rows204">{c.plans.map((a,i)=>{
 const done=completed(d,a),live=active?.pid===a.id,next=!done&&a===nextPlan(d,c),appointment=occurrenceFor(d,a.id),state=appointment&&occurrenceStatus(d,appointment)
 const when=[state?statusText[state]:done?'Completada':live?'En curso':'',appointment&&dateText(appointment.date,{day:'numeric',month:'short'})+(appointment.time?' · '+appointment.time:'')].filter(Boolean).join(' · ')
 return <details key={a.id} className="planRow204" open={live||next||undefined}><summary><span className="date203"><small className="srOnly203">Sesión</small><b>S{i+1}</b></span><span className="about204"><b>{a.title}</b><small>{total(a)} min · {many(a.items.length,'ejercicio')}</small>{when&&<small>{when}</small>}<SessionMark body={a}/></span></summary>
 <p className="sub">{minutes(a)} estudio · {total(a)-minutes(a)} descanso · {many(a.groups.length,'tanda')}</p><div className="prioritybar" aria-label="Distribución de prioridades">{['Prioritario','Complementario','Mantenimiento'].map((k,i)=>{const n=a.items.filter(b=>priority(b)===k).reduce((s,b)=>s+ +b.min,0);return n?<span key={k} className={'pr-'+i} style={{flex:n}} title={k+': '+n+' min'}/>:null})}</div><p className="note">{a.items.filter(b=>priority(b)==='Prioritario').slice(0,3).map(b=>b.name).join(' · ')||'Sin prioridades asignadas'}</p>{a.task&&<p className="note">{a.task}</p>}
 <div className="cta"><button onClick={()=>focus(c,a)}><Pencil size={16}/>Editar</button>{!done&&!['cancelled','missed','partial','done'].includes(state)&&<button className="dark" disabled={!ready(a)} onClick={()=>choose(c,a)}><Play size={15}/>{live?'Continuar':'Preparar'}</button>}</div></details>})}</div>
 <h3 className="group202">Este ciclo</h3>
 <div className="plain202"><CycleWeeks d={d} c={c} open={planDay}/><CycleCompare d={d} c={c}/><Matrix c={c}/></div>
 <div className="grid next204"><button onClick={()=>{K([]);D(c.meso||'');M('duplicate')}}><Copy size={16}/>Duplicar</button><button className="soft" onClick={()=>{K([]);H('');D(c.meso||'');M('proposal')}}><SlidersHorizontal size={16}/>Proponer siguiente</button></div>
 <div className="mobileOnly"><h3 className="group202">Todos los ciclos</h3><div className="grid"><button onClick={()=>M('newCycle')}>Nuevo microciclo</button><button onClick={()=>M('macro')}>Macro y mesociclos</button></div>
 <div className="plain202">{!!d.standalone.length&&<details><summary>Sesiones sin ciclo · {d.standalone.length}</summary>{d.standalone.map(a=><button key={a.id} className="wide" onClick={()=>focus(null,a)}>{a.title}</button>)}</details>}<Goals d={d} fields={fields} update={update}/></div></div></article></div>}
 {modal==='names'&&<Sheet title="Objetivos y duración" close={close}>{m&&<><h3>Mesociclo</h3>{fields(m,'title goal')}<Weeks value={m.durationWeeks} fallback={4} save={v=>{m.durationWeeks=v;update()}}/></>}<h3>Microciclo</h3>{fields(c,'title goal')}<Weeks value={c.durationWeeks} fallback={1} save={v=>{c.durationWeeks=v;update()}}/><label>Mesociclo (opcional)<select value={c.meso||''} onChange={e=>{c.meso=e.target.value||null;update()}}><option value="">Sin mesociclo</option>{d.mesos.map(a=><option key={a.id} value={a.id}>{a.title}</option>)}</select></label>
 <button className="dark wide" onClick={close}>Listo</button>
 {d.cycles.length>1&&!d.sessions.some(s=>s.cid===c.id)&&!c.plans.some(p=>occurrenceFor(d,p.id))&&<button className="wide" onClick={()=>{if(confirm('¿Eliminar este microciclo sin actividad?')){d.cycles=d.cycles.filter(x=>x!==c);update();focus(d.cycles[0],null)}}}>Eliminar microciclo</button>}</Sheet>}
 {modal==='newCycle'&&<NewCycleSheet d={d} close={close} update={update} focus={focus}/>}
 {modal==='macro'&&<CycleHierarchy d={d} close={close} update={update} fields={fields}/>}

 {['proposal','duplicate'].includes(modal)&&<Sheet title={modal==='proposal'?'Propuesta para otro ciclo':'Duplicar microciclo'} close={close}>
 {modal==='proposal'&&future.length>0&&<label>Aplicar propuesta a<select value={existing} onChange={e=>H(e.target.value)}><option value="">Una copia nueva</option>{future.map(a=><option key={a.id} value={a.id}>MC {d.cycles.indexOf(a)+1} · {a.title}</option>)}</select></label>}
 {(!to||modal!=='proposal')&&<><p>Se copiarán las {c.plans.length} sesiones de MC {num} sin resultados. Podrás editarlas antes de empezar.</p>
 <label>Destino<select value={dest} onChange={e=>D(e.target.value)}><option value="">Sin mesociclo</option>{d.mesos.map((x,i)=><option key={x.id} value={x.id}>M{i+1} · {x.title}</option>)}<option value="new">Nuevo mesociclo</option></select></label></>}
 {modal==='proposal'&&<><p>Solo se aplicarán los cambios que marques. Se comparan ejercicio, referencia, variante, registro, pulso y condiciones de serie.</p>{!!progressNotes(d,c).length&&<details><summary>Revisión de calidad y control · {progressNotes(d,c).length}</summary>{progressNotes(d,c).map(x=><section key={x.k}><Identity b={x.b}/><p>{x.pair.map(z=>z.date+' · '+(z.r.rating?z.r.rating+'/5':'Sin valorar')).join(' → ')}</p><p>{x.reason}</p></section>)}<p className="note">Son orientaciones para revisión manual, no cambios automáticos.</p></details>}{rows.filter(x=>x.delta).map(x=><section className="try205" key={x.token}><TechIcon c={x.b.c}/><Identity b={x.b}/><p>{x.reason}</p><label className="check"><input type="checkbox" checked={picked.includes(x.token)} onChange={e=>K(e.target.checked?[...picked,x.token]:picked.filter(k=>k!==x.token))}/>Probar {x.tempo} BPM</label></section>)}
 {rows.some(x=>!x.delta)&&<details><summary>Sin cambio propuesto · {rows.filter(x=>!x.delta).length}</summary>{rows.filter(x=>!x.delta).map(x=><section className="try205" key={x.token}><TechIcon c={x.b.c}/><Identity b={x.b}/><p>{x.reason}</p></section>)}</details>}</>}
 {modal==='proposal'&&to?<><p>Los cambios se aplican únicamente a las coincidencias que aún no hayas iniciado.</p><button className="dark wide" disabled={!hits} onClick={duplicateCycle}>Actualizar {many(hits,'ejercicio')}</button></>:<button className="dark wide" onClick={duplicateCycle}>Crear microciclo{picked.length?' con '+picked.length+' cambios':''}</button>}</Sheet>}</>
}

function Weeks({value,fallback,save}){
 return <label>Duración prevista (semanas)<input type="number" min="1" max="104" value={value??''} placeholder={String(fallback)} onChange={e=>{const n=e.target.value;if(n==='')save(undefined);else if(Number.isInteger(+n)&&+n>=1&&+n<=104)save(+n)}}/><small>Recomendación: {fallback} {fallback===1?'semana':'semanas'}; editable</small></label>
}
function NewCycleSheet({d,close,update,focus}){
 const [name,N]=useState('Nuevo microciclo'),[meso,M]=useState(''),[weeks,W]=useState(1)
 return <Sheet title="Crear microciclo" close={close}><label>Nombre<input value={name} onChange={e=>N(e.target.value)}/></label><label>Mesociclo (opcional)<select value={meso} onChange={e=>M(e.target.value)}><option value="">Sin mesociclo</option>{d.mesos.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}<option value="new">Nuevo mesociclo</option></select></label><Weeks value={weeks} fallback={1} save={W}/><button className="dark wide" disabled={!name.trim()} onClick={()=>{let mid=meso||null;if(meso==='new'){const m={...makeMeso(),title:'Nuevo mesociclo',durationWeeks:4};d.mesos.push(m);mid=m.id}const c={id:id(),meso:mid,title:name.trim(),goal:'',durationWeeks:weeks||1,plans:[copyPlan()]};d.cycles.push(c);update();focus(c,null)}}>Crear microciclo</button></Sheet>
}
function CycleHierarchy({d,close,update,fields}){
 return <Sheet title="Macro y mesociclos" close={close}>
 <div className="row"><h3>Macrociclos</h3><button onClick={()=>{d.macros.push({id:id(),title:'Nuevo macrociclo',goal:'',durationWeeks:12});update()}}><Plus size={17}/>Añadir</button></div>
 {d.macros.map(m=><details key={m.id}><summary>{m.title}</summary>{fields(m,'title goal')}<Weeks value={m.durationWeeks} fallback={12} save={v=>{m.durationWeeks=v;update()}}/><button disabled={d.mesos.some(x=>x.macroId===m.id)} onClick={()=>{if(confirm('¿Eliminar este macrociclo vacío?')){d.macros=d.macros.filter(x=>x!==m);update()}}}>Eliminar</button></details>)}
 <div className="row"><h3>Mesociclos</h3><button onClick={()=>{d.mesos.push({id:id(),title:'Nuevo mesociclo',goal:'',durationWeeks:4});update()}}><Plus size={17}/>Añadir</button></div>
 {d.mesos.map(m=><details key={m.id}><summary>{m.title}</summary>{fields(m,'title goal')}<Weeks value={m.durationWeeks} fallback={4} save={v=>{m.durationWeeks=v;update()}}/><label>Macrociclo (opcional)<select value={m.macroId||''} onChange={e=>{m.macroId=e.target.value||null;update()}}><option value="">Sin macrociclo</option>{d.macros.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></label><button disabled={d.mesos.length<2||d.cycles.some(c=>c.meso===m.id)} onClick={()=>{if(confirm('¿Eliminar este mesociclo vacío?')){d.mesos=d.mesos.filter(x=>x!==m);update()}}}>Eliminar</button></details>)}
 <button className="dark wide" onClick={close}>Listo</button></Sheet>
}
