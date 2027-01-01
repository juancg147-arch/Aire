// @ts-nocheck
'use client'
import {useMemo} from 'react'
import {homeStyles} from './HomeStyles'
import {HomeAdapt} from './HomeAdapt'
import {ListMusic,Layers,CalendarDays,Plus} from 'lucide-react'
import {nextPending} from './quick-study.mjs'
import {running} from './engine.mjs'
import {today} from './model'
import {createAgendaProjection,dateText} from './agenda.mjs'
import {WeekStrip,Appointment,ActivityList,DayTag} from './AgendaViews'
import {ResumeStudy} from './JourneyActions'
import {Breath} from './Trazo'
export function Home({resumeNow,update,startNow,d,day,setDay,openPlan,start,history,planDay,quick,manage,adaptDisabled=false,syncMarks=null}){
 const agenda=useMemo(()=>createAgendaProjection(d),[d]),active=running(d),rows=agenda.entries(day),pending=rows.filter(x=>['scheduled','overdue'].includes(x.state)),closed=rows.filter(x=>['done','partial'].includes(x.state))
 const lastClosed=d.sessions.findLast(s=>s.done&&s.date===day)
 const primary=rows.find(x=>x.state==='active')||nextPending(rows,day)||closed.find(x=>lastClosed&&x.session===lastClosed)||closed[0]
 const rest=rows.filter(x=>x!==primary)
 // Con una sola sesión, o ninguna, la fecha y la portada ya lo dicen todo: el título queda para el lector de pantalla.
 const alone=rows.length<2,gone=day<today()
 const activeElsewhere=active&&!rows.some(x=>x.session===active)
 return <div className="homeB2" data-aire-home="v3">
 <style>{homeStyles}</style>
 <div className="row homeTitleB2"><h1>Inicio</h1><button className="flat" onClick={()=>planDay(day)} aria-label="Abrir calendario de planificación"><CalendarDays size={22}/></button></div>
 <WeekStrip d={d} day={day} setDay={setDay} agenda={agenda}/>
 <div className="homeDayHeadingB2"><DayTag d={d} day={day} agenda={agenda} syncMarks={syncMarks}/></div>
 {activeElsewhere&&<ResumeStudy s={active} resume={start}/>}
 <div className="homeDayGridB2"><div><div className={alone?'row oneTodayV3':'row'}><h2>{primary?.state==='active'?'Estudio en curso':pending.length?'Sesión de '+(day===today()?'hoy':dateText(day,{weekday:'short',day:'numeric',month:'short'})):closed.length?(primary?.session?.date===day?'Estudio registrado':'Sesión programada'):'Estudio del día'}</h2>{!!pending.length&&<span className="sub">{pending.length} pendiente{pending.length!==1?'s':''}</span>}</div>
 {primary?<div className={primary.state==='active'||pending.includes(primary)?'sessionCover':'sessionRecord'}><Appointment d={d} entry={primary} resumeNow={resumeNow} update={update} planDay={planDay} startNow={!active&&day===today()?startNow:null} syncMarks={syncMarks} hero {...{openPlan,start,history}}/></div>:<section className={'emptyDayB2 field cover'+(gone?' gone205':'')}><i className="fieldBg" data-glide="field"/><Breath/><h3>{rows.length?"Sin sesiones pendientes":"Sin sesiones planificadas"}</h3>{gone?<button className="also205" onClick={()=>planDay(day)}>Ver en Plan</button>:<button className="go" onClick={()=>planDay(day)}><span className="disc"><Plus/></span><span>Planificar el día</span></button>}</section>}
 <div className="studyShortcuts">
 <button className="flat" onClick={()=>quick('free')}><ListMusic size={20}/>Estudio libre</button>
 <button className="flat" onClick={()=>quick('routine')}><Layers size={20}/>Rutinas rápidas</button>
 </div>
 {!active&&update&&planDay&&<HomeAdapt d={d} day={day} agenda={agenda} setDay={setDay} planDay={planDay} update={update} disabled={adaptDisabled}/>}
 </div><div className="homeSecondaryB2">{rest.length>0&&<><h3>Otras sesiones del día</h3>{rest.map(e=><Appointment key={e.key} d={d} entry={e} startNow={!active&&day===today()?startNow:null} syncMarks={syncMarks} compact {...{openPlan,start,history}}/>)}</>}
 <ActivityList d={d} day={day} manage={manage} agenda={agenda} syncMarks={syncMarks}/></div></div>
 </div>
}
