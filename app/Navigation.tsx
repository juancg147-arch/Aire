'use client'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {House,Layers,Play,BookOpen,NotebookPen,TrendingUp,Compass,Timer,SlidersHorizontal,LayoutGrid,CalendarDays,ChevronRight,Plus} from 'lucide-react'
import {everywhere} from './navigation.mjs'
import {createAgendaProjection} from './agenda.mjs'
import {Appointment} from './AgendaViews'
import {WeeklyPlanner} from './WeekPlanner'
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
 useEffect(()=>{const box=rail.current,at=box?.querySelector<HTMLElement>('[aria-current]');if(box)box.scrollLeft=at?at.offsetLeft-(box.clientWidth-at.offsetWidth)/2:0},[current])
 return <><nav aria-label="Navegación principal"><div className="navRail184" ref={rail}>{children}</div><button ref={all} className="navAll184" aria-haspopup="dialog" aria-label="Todas las secciones" onClick={()=>O(true)}><LayoutGrid size={21} aria-hidden="true"/>Todas</button></nav>
 {open&&<Sheet title="Todas las secciones" close={()=>O(false)}><div className="navList184">{everywhere.map(x=><button key={x.id} aria-current={current===x.id?'page':undefined} className={current===x.id?'sel':''} onClick={()=>{O(false);visit(x.id)}}><NavIcon id={x.id}/><span><b>{x.label}</b><small>{x.about}</small></span></button>)}</div></Sheet>}</>
}
// Entrada a Estudio sin sesión en pantalla: nunca un callejón. La sesión abierta la muestra la página.
export function StudyEntry({d,active,startNow,start,openPlan,history,planDay,quick}:{d:Diary;active:unknown;startNow:((pid:string)=>void)|null;start:(pid:string)=>void;openPlan:(pid:string)=>void;history:(s:unknown)=>void;planDay:(day:string)=>void;quick:(mode:string)=>void}){
 const day=today(),rows=active?[]:createAgendaProjection(d).entries(day)
 return <div className="narrow entry184"><h1>Estudio</h1>
 {active?<p className="note">Termina la sesión abierta antes de empezar otra.</p>:<>
 {rows.length?<><h2>Hoy</h2>{rows.map(e=><Appointment key={e.key} d={d} entry={e} compact resumeNow={null} update={null} scheduleEdit={null} {...{planDay,startNow,start,openPlan,history}}/>)}</>:<section className="emptyDayB2"><CalendarDays size={30}/><h3>Sin sesiones para hoy</h3><button className="wide" onClick={()=>planDay(day)}><Plus size={17}/>Planificar el día</button></section>}
 <button className="wide soft" onClick={()=>quick('free')}><Play size={17}/>Estudio libre</button><button className="wide" onClick={()=>quick('routine')}>Rutinas rápidas<ChevronRight size={17}/></button></>}
 </div>
}
// Reúne accesos que ya existen; las decisiones se siguen tomando en sus editores.
export function Coach({d,day,active,update,planDay,setDay,visit,proposals,proposalsDisabled}:{d:Diary;day:string;active:boolean;update:()=>void;planDay:(day:string)=>void;setDay:(day:string)=>void;visit:Visit;proposals:(()=>void)|null;proposalsDisabled:boolean}){
 return <div className="narrow entry184"><h1>Entrenador</h1>
 <section><h2>Preparar la semana</h2><p>Revisa la semana anterior y la propuesta antes de guardar nada.</p>
 <WeeklyPlanner d={d} day={day} setDay={setDay} update={update} disabled={active} planDay={planDay} closeExternal={undefined} reviewSession={undefined}/>
 {active&&<p className="note">Termina el estudio abierto para planificar la semana.</p>}
 <button className="wide flat" onClick={()=>planDay(day)}>Ver calendario<ChevronRight size={17}/></button></section>
 {proposals&&<section><h2>Propuestas</h2><p>Solo cambian el plan si las aceptas.</p><button className="wide soft" disabled={proposalsDisabled} onClick={proposals}>Propuestas de ChatGPT</button></section>}
 <button className="wide" onClick={()=>visit('evolucion')}>Ver Evolución<ChevronRight size={17}/></button>
 </div>
}
export function Tools({visit}:{visit:Visit}){
 return <div className="narrow entry184"><h1>Herramientas</h1>
 <section><h2>Reloj y avisos</h2><p>El reloj de tanda y los avisos funcionan dentro de Estudio. Sus preferencias están en Ajustes.</p>
 <button className="wide soft" onClick={()=>visit('estudio')}><Play size={17}/>Ir a Estudio</button><button className="wide" onClick={()=>visit('ajustes')}>Abrir Ajustes<ChevronRight size={17}/></button></section>
 <p className="note">Aire todavía no incluye metrónomo, afinador ni bordón.</p>
 </div>
}
