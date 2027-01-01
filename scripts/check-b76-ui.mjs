import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {reviewFixture} from './b75-fixture.mjs'
import {today,item} from '../app/model.js'
import {addScheduledPlan,addDays,occurrenceFor,startInfo} from '../app/agenda.mjs'
import {begin,startClock} from '../app/engine.mjs'
import {followRoute,previousRoute,afterFinish} from '../app/journey.mjs'

const dir=mkdtempSync(join(tmpdir(),'aire-b76-'))
try{
 const path=join(dir,'ui.mjs')
 await build({stdin:{contents:"export {Diary as App} from './app/page';export {Study} from './app/Study';export {Plan} from './app/Plan';export {Home} from './app/Home';export {ContextBack,ResumeStudy} from './app/JourneyActions';export {PlanningCalendar} from './app/AgendaViews';export {EvolutionFilters,EvolutionSummary} from './app/Evolution'",resolveDir:process.cwd()},bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'__AIRE_DEMO__':'true','process.env.NODE_ENV':'"production"'},plugins:[{name:'hooks',setup(ctx){
 ctx.onResolve({filter:/^react$/},x=>/\/app\/(page|Plan|Study)\.tsx$/.test(x.importer)?{path:'hooks',namespace:'mock'}:null)
 ctx.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:['useState','useRef','useMemo','useEffect'].map(k=>'export const '+k+'=(...a)=>globalThis.b76.'+k+'(...a)').join('\n')}))
 }}]})
 const {App,Study,Plan,Home,ContextBack,ResumeStudy,PlanningCalendar,EvolutionFilters,EvolutionSummary}=await import(pathToFileURL(path))
 const d=reviewFixture(),day=today(),future=addDays(day,1),entry=addScheduledPlan(d,{title:'Prueba de navegación',items:[{...item(2),group:0}],groups:[{title:'',pause:0}]},null,'Prueba de navegación',future,'10:00')
 const oldHistory=JSON.stringify(d.sessions)
 globalThis.window={scrollY:0,scrollTo(x,y){this.scrollY=y}}
 globalThis.requestAnimationFrame=fn=>{fn();return 1}
 globalThis.confirm=()=>true
 globalThis.alert=e=>{throw Error(e)}
 const text=x=>Array.isArray(x)?x.map(text).join(''):typeof x==='string'||typeof x==='number'?String(x):x?.props?text(x.props.children):''
 function* walk(node){if(Array.isArray(node))for(const x of node)yield* walk(x);else if(node?.props){yield node;yield* walk(node.props.children)}}
 function harness(component,props,seed=null){
  let i=0;const cache=[]
  const hooks={useState(init){const k=i++;if(!(k in cache))cache[k]=seed&&k===0?seed:typeof init==='function'?init():init;return [cache[k],v=>cache[k]=typeof v==='function'?v(cache[k]):v]},useRef(init){if(init?.serial===0)init={...init,capacity:{level:'normal'},latest:d};return cache[i++]??={current:init}},useMemo(fn){return fn()},useEffect(){}}
  function nodes(){i=0;globalThis.b76=hooks;return [...walk(component(props))]}
  const componentProps=type=>{const el=nodes().find(x=>x.type===type);assert(el,type.name);return el.props}
  return {nodes,componentProps}
 }
 let commits=0
 const repo={commit:async()=>{commits++;return {status:'confirmed',revision:1}}}
 const h=harness(App,{local:true,entityRepository:repo,fixture:d,demoVersion:76},d)
 let home=h.componentProps(Home);home.setDay(future)
 home=h.componentProps(Home);assert.equal(home.day,future)
 window.scrollY=127
 home.openPlan(entry.p.id)
 let plan=h.componentProps(Plan);assert.equal(plan.p.id,entry.p.id);assert.equal(plan.initialDay,future);assert.equal(plan.backLabel,'Inicio')
 plan.back()
 assert.equal(h.componentProps(Home).day,future);assert.equal(window.scrollY,127)
 h.componentProps(Home).planDay(future)
 let calendar=h.componentProps(PlanningCalendar);assert.equal(calendar.day,future)
 window.scrollY=230
 calendar.openPlan(entry.p.id)
 plan=h.componentProps(Plan);assert.equal(plan.backLabel,'Planificación')
 window.scrollY=91
 plan.choose(plan.c,plan.p)
 let study=h.componentProps(Study);assert.equal(study.p.id,entry.p.id);assert.equal(study.returnLabel,'Planificación')
 assert.equal(d.sessions.length,JSON.parse(oldHistory).length)
 // Preview can return without opening a record.
 study.onLeave();plan=h.componentProps(Plan);assert.equal(plan.p.id,entry.p.id);assert.equal(window.scrollY,91)
 plan.choose(plan.c,plan.p);study=h.componentProps(Study)
 const active=begin(null,entry.p,undefined,occurrenceFor(d,entry.p.id))
 active.date=day;d.sessions.push(active);delete d.chosen;startClock(active)
 // Leaving a live clock via the contextual link pauses and saves the open record.
 study=h.componentProps(Study);study.exerciseEvolution(active.items[0])
 assert(!active.timer.at);assert.equal(d.sessions.filter(s=>!s.done).length,1)
 const filter=h.componentProps(EvolutionFilters).f;assert.equal(filter.period,'all');assert(filter.exercise)
 h.componentProps(ResumeStudy).resume(active.pid)
 study=h.componentProps(Study);assert.equal(study.p.id,entry.p.id)
 // Complete once. The historical focus must never return into an already closed Study.
 active.done=true;active.partial=true;active.ended=day
 study.onFinished(active)
 assert(h.nodes().some(x=>x.type==='h2'&&text(x)==='Registro de sesión'))
 assert(h.nodes().some(x=>x.type==='summary'&&text(x).includes('Prueba de navegación')))
 assert(!h.nodes().some(x=>x.type===Study||x.type===ResumeStudy))
 assert.equal(h.nodes().filter(x=>x.type==='details'&&x.props.id?.startsWith('history-')).length,1)
 assert.equal(h.componentProps(ContextBack).route.tab,1)
 h.componentProps(ContextBack).onBack()
 assert.equal(h.componentProps(Plan).p.id,entry.p.id)
 assert(startInfo(d,entry.p.id).error)
 // Plan shows a direct record link; following it and then the original plan avoids a circular trail.
 const planUI=harness(Plan,h.componentProps(Plan))
 const recordButton=planUI.nodes().find(x=>x.type==='button'&&text(x)==='Ver registro');assert(recordButton)
 recordButton.props.onClick()
 const link=h.nodes().find(x=>x.type==='button'&&text(x)==='Ver planificación');assert(link);link.props.onClick()
 assert.equal(h.componentProps(Plan).p.id,entry.p.id)
 h.componentProps(Plan).back()
 assert.equal(h.componentProps(PlanningCalendar).day,future);assert.equal(window.scrollY,230)
 assert.equal(JSON.stringify(d.sessions.slice(0,-1)),oldHistory)
 // Going back never writes or mutates a completed record.
 assert(commits>=1)
 // Test the Study controls themselves: create once, pause, reopen, finalize.
 const isolated=reviewFixture(),newEntry=addScheduledPlan(isolated,{title:'Control de estudio',items:[{...item(2),group:0}],groups:[{title:'',pause:0}]},null,'Control de estudio',day)
 const baseline=isolated.sessions.length
 let left=0,finished=null,studyUpdates=0
 const studyUI=harness(Study,{d:isolated,c:null,p:newEntry.p,occurrence:occurrenceFor(isolated,newEntry.p.id),fields:()=>null,desc:()=>'',go(){},onLeave:()=>left++,onFinished:s=>finished=s,returnLabel:'Planificación',update:()=>studyUpdates++,change(){},editPlan(){},copy(){},report(){}})
 function clickStudy(label){
  const button=studyUI.nodes().find(x=>x.type==='button'&&text(x).trim()===label)
  assert(button&&!button.props.disabled,label);button.props.onClick()
 }
 clickStudy('Iniciar estudio')
 assert.equal(isolated.sessions.length,baseline+1)
 const opened=isolated.sessions.at(-1);assert(opened.timer.at)
 const back=studyUI.nodes().find(x=>x.type==='button'&&x.props['aria-label']==='Volver a Planificación y pausar estudio')
 assert(back);back.props.onClick()
 assert.equal(left,1);assert.equal(opened.timer.at,0);assert(!opened.done)
 assert.equal(isolated.sessions.length,baseline+1)
 clickStudy('Finalizar sesión')
 clickStudy('Finalizar como incompleta')
 assert.equal(finished,opened);assert(opened.done&&opened.partial);assert(!opened.timer.at)
 assert.equal(isolated.sessions.length,baseline+1);assert(studyUpdates>=3)
 // Pure navigation identities preserve the same plan across different visible lists.
 const a={tab:5,homeDay:future,scroll:80},b={tab:1,selected:{p:entry.p.id},planView:1},c={tab:3,view:1,historyFocus:'record'}
 let route=followRoute([],a,b)
 route=followRoute(route.trail,b,c)
 route=followRoute(route.trail,c,{...b,planView:0})
 assert.equal(route.destination.planView,1);assert.deepEqual(route.trail,[a])
 assert.equal(previousRoute(afterFinish([a,{tab:0,pid:entry.p.id}]),()=>true).destination,a)
 console.log('OK Inicio → calendario → plan → estudio → evolución → estudio → registro → plan → calendario; contexto, pausa, historial e identidad conservados')
}finally{rmSync(dir,{recursive:true,force:true})}
