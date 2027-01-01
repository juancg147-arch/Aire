'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {House,Layers,Play,BookOpen,NotebookPen,TrendingUp,Compass,Timer,SlidersHorizontal,LayoutGrid,CalendarDays,ChevronRight,Inbox,Plus,ListMusic} from 'lucide-react'
import {everywhere} from './navigation.mjs'
import {createAgendaProjection} from './agenda.mjs'
import {Appointment} from './AgendaViews'
import {WeeklyPlanner,WeekGlance,WeekProgress} from './WeekPlanner'
import {Breath} from './Trazo'
import {Sheet} from './Plan'
import {today} from './model'
type Visit=(id:string)=>void
type Diary=Record<string,unknown>
const icons:Record<string,typeof House>={inicio:House,plan:Layers,estudio:Play,metodos:BookOpen,diario:NotebookPen,evolucion:TrendingUp,entrenador:Compass,herramientas:Timer,ajustes:SlidersHorizontal}
export function NavIcon({id,size=21}:{id:string;size?:number}){const Icon=icons[id];return <Icon size={size} aria-hidden="true"/>}
// La barra se desplaza; «Todas» queda fija para que ningún destino dependa de descubrirlo.
export function MainNav({current,visit,children}:{current:string;visit:Visit;children:ReactNode}){
 const rail=useRef<HTMLDivElement>(null),all=useRef<HTMLButtonElement>(null),opened=useRef(false),[open,O]=useState(false)
 // Al cerrar la lista, el teclado y el lector siguen donde estaban.
 useEffect(()=>{if(opened.current&&!open)all.current?.focus();opened.current=open},[open])
 // La barra solo se mueve si el destino no se ve entero, y lo justo: lo que se ha tocado se queda bajo el dedo.
 const moved=useRef(false)
 useEffect(()=>{
  const box=rail.current,at=box?.querySelector<HTMLElement>('[aria-current]'),smooth=moved.current&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  moved.current=true;if(!box||!at)return
  const css=getComputedStyle(box),r=box.getBoundingClientRect(),a=at.getBoundingClientRect(),by=a.left<r.left-1?a.left-r.left-parseFloat(css.paddingLeft):a.right>r.right+1?a.right-r.right+parseFloat(css.paddingRight):0
  if(by)box.scrollBy({left:by,behavior:smooth?'smooth':'auto'})
 },[current])
 return <><nav aria-label="Navegación principal"><div className="navRail184" ref={rail}>{children}</div><button ref={all} className="navAll184" aria-haspopup="dialog" aria-label="Todas las secciones" onClick={()=>O(true)}><LayoutGrid size={21} aria-hidden="true"/>Todas</button></nav>
 {open&&<Sheet title="Todas las secciones" close={()=>O(false)}><div className="navList184">{everywhere.map(x=><button key={x.id} aria-current={current===x.id?'page':undefined} className={current===x.id?'sel':''} onClick={()=>{O(false);visit(x.id)}}><NavIcon id={x.id}/><span><b>{x.label}</b><small>{x.about}</small></span></button>)}</div></Sheet>}</>
}
// Una elección por fila: qué es y para qué sirve.
export function Choice({icon,title,about,onClick,disabled=false}:{icon:ReactNode;title:string;about:string;onClick:()=>void;disabled?:boolean}){
 return <button className="choice202" disabled={disabled} onClick={onClick}>{icon}<span><b>{title}</b><small>{about}</small></span><ChevronRight size={18} aria-hidden="true"/></button>
}
// Entrada a Estudio sin sesión en pantalla: nunca un callejón. La sesión abierta la muestra la página.
export function StudyEntry({d,active,startNow,start,openPlan,history,planDay,quick}:{d:Diary;active:unknown;startNow:((pid:string)=>void)|null;start:(pid:string)=>void;openPlan:(pid:string)=>void;history:(s:unknown)=>void;planDay:(day:string)=>void;quick:(mode:string)=>void}){
 const day=today(),rows=active?[]:createAgendaProjection(d).entries(day),first=rows.find((e:{state:string})=>['scheduled','overdue'].includes(e.state))
 return <div className="narrow entry184"><h1>Estudio</h1>
 {active?<p className="note">Termina la sesión abierta antes de empezar otra.</p>:<>
 {rows.length?<><h2 className="srOnly203">Hoy</h2>{rows.map(e=><div key={e.key} className={e===first?'sessionCover':undefined}><Appointment d={d} entry={e} hero={e===first} brief={e===first} compact={e!==first} resumeNow={null} update={null} scheduleEdit={null} {...{planDay,startNow,start,openPlan,history}}/></div>)}</>:<section className="emptyDayB2 field cover"><i className="fieldBg" data-glide="field"/><Breath/><h3>Sin sesiones para hoy</h3><button className="go" onClick={()=>planDay(day)}><span className="disc"><Plus/></span><span>Planificar el día</span></button></section>}
 <h2 className="other202">{rows.length?'O elige otra cosa':'Elige qué estudiar'}</h2>
 <div className="choices202"><Choice icon={<ListMusic size={20}/>} title="Estudio libre" about="Eliges los ejercicios y empiezas" onClick={()=>quick('free')}/>
 <Choice icon={<Layers size={20}/>} title="Rutinas rápidas" about="Una rutina guardada, lista para tocar" onClick={()=>quick('routine')}/></div></>}
 </div>
}
// Reúne accesos que ya existen; las decisiones se siguen tomando en sus editores.
export function Coach({d,day,active,update,planDay,setDay,visit,proposals,proposalsDisabled}:{d:Diary;day:string;active:boolean;update:()=>void;planDay:(day:string)=>void;setDay:(day:string)=>void;visit:Visit;proposals:(()=>void)|null;proposalsDisabled:boolean}){
 return <div className="narrow entry184"><h1>Entrenador</h1>
 <div className="field coach205"><i className="fieldBg"/><h2>Preparar la semana</h2><WeekGlance d={d} day={day}/>
 <WeeklyPlanner d={d} day={day} setDay={setDay} update={update} disabled={active} planDay={planDay} closeExternal={undefined} reviewSession={undefined} big/>
 <p>{active?'Termina el estudio abierto para planificar la semana.':'Revisa la semana anterior y la propuesta. Nada se guarda hasta que lo confirmes.'}</p></div>
 <div className="plain202"><WeekProgress d={d} day={today()} open={planDay} next={undefined}/></div>
 <div className="choices202">{proposals&&<Choice icon={<Inbox size={20}/>} title="Propuestas de ChatGPT" about="Solo cambian el plan si las aceptas" disabled={proposalsDisabled} onClick={proposals}/>}
 <Choice icon={<CalendarDays size={20}/>} title="Ver calendario" about="Lo planificado, semana a semana" onClick={()=>planDay(day)}/>
 <Choice icon={<TrendingUp size={20}/>} title="Ver Evolución" about="Resultados que usa la propuesta" onClick={()=>visit('evolucion')}/></div>
 </div>
}
export function Tools({visit}:{visit:Visit}){
 return <div className="narrow entry184"><h1>Herramientas</h1>
 <button className="field clockCard205" onClick={()=>visit('estudio')}><i className="fieldBg"/><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40"/><path d="M50 10A40 40 0 1 1 11.960 62.360"/><circle className="tip205" cx="11.960" cy="62.360" r="9"/></svg><span><b>Reloj de tanda</b><small>Funciona dentro de Estudio</small></span><ChevronRight size={22} aria-hidden="true"/></button>
 <div className="choices202"><Choice icon={<SlidersHorizontal size={20}/>} title="Avisos y sonido" about="Se eligen en Ajustes" onClick={()=>visit('ajustes')}/></div>
 <p className="note">Aire todavía no incluye metrónomo, afinador ni bordón.</p>
 </div>
}
