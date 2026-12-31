// @ts-nocheck
'use client'
import {readStudyView,rememberStudyView} from './study-view.mjs'
import {keepAwake} from './app-shell.mjs'
import {dayText,many} from './words.mjs'
import {studyTrace} from './week-trace.mjs'
import {LearningFields,ReturnField} from './LearningFields'
import {openCheck} from './learning.mjs'
import {dateText} from './agenda.mjs'
import {offInstrument,practiceLabel} from './practice-mode.mjs'
import {ResultSeries} from './ResultSeries'
import {saveResult,nextStep,completeResult} from './quick-result.mjs'
import {technicalLabel} from './week-technical.mjs'
import {SessionReview} from './SessionReview'
import {TimeSummary,RoundHistory} from './TimeSummary'
import {extendRest,finishRest,restartRound,materializeTime,clockDefaults,configureRound} from './clock.mjs'
import {sourceIndex,transaction,undoTransaction,replaceSlot,identify,templateEdit} from './identity.mjs'
import {futureTargets} from './engine.mjs'
import {NoteEditor} from './NoteEditor'
import {GroupHeading} from './SessionOutline'
import {Identity} from './ExerciseIdentity'
import {exerciseParameters,noteParameters,secondsText} from './parameters.mjs'
import {displayExercise,configurationDifference} from './catalogue.mjs'
import {exerciseIdentity} from './presentation.mjs'
import {noteRoute,flagNote,setRoute,freshId,cleanNote} from './notes.mjs'
import {editQueue,hasWork,preservePlan} from './session-edit.mjs'
import {reschedule,atGroup,ready,total,label,sectionName} from './blocks.mjs'
import {MiniStaff,Score,Dynamics} from './Notation'
import {useMemo,useEffect,useRef,useState} from 'react'
import {Play,Pause,RotateCcw,Check,ChevronLeft,ChevronRight,Clock3,ListMusic,ChevronDown,SlidersHorizontal,Volume2,VolumeX,ArrowLeftRight,BookOpen,CalendarDays,History,Plus,Repeat2,NotebookPen,Music2,CheckCircle2,Ellipsis,Layers} from 'lucide-react'
import {enableStudySound} from './quick-study.mjs'
import {categories,today} from './model'
import {rehearsalOn} from './agenda.mjs'
import {logs,minutes,exKey} from './practice.mjs'
import {running,completed,nextPlan,periods,frame,freeze,checkpoint,startClock,jump,clock,notes,setup,priority,key,metric,invalid,long,begin,clone,applyFuture} from './engine.mjs'
import {Tabs,Sheet,ExerciseEdit} from './Plan'
import {AlsoLine} from './AlsoFields'
import {Adapt,Tasks,Previous} from './practice'
import {SourceLinks,SourcePdf} from './SourceAccess'
import {TechIcon} from './TechIcon'
import {TravelLine,SessionLine,ClockLine,Breath} from './Trazo'
import {land} from './glide.mjs'

const ratingText=['Sin valorar','No realizable','Interrupciones frecuentes','Completo con fallos','Limpio y cómodo','Limpio, repetible tras pausa']
export function ResultPanel({s,index,fields,close,save,check}){
 const b=s.items[index],off=offInstrument(b), [r,setDraft]=useState(()=>structuredClone(s.results[index])),[error,setError]=useState('')
 function update(){setError('');setDraft({...r})}
 function edit(k,v){r[k]=v;update()}
 function submit(advance,startNext=false){
  try{saveResult(s,index,r)}catch(e){setError(e.message);return}
  save(advance,startNext)
 }
 const numbers=[r.bpm&&r.bpm+' BPM',r.attempt!==''&&r.attempt!=null&&(r.ok==null||r.ok===''?r.attempt+' intentos':r.ok+'/'+r.attempt+' limpios'),r.effort!=null&&r.effort!==''&&'Esfuerzo '+r.effort+'/10'].filter(Boolean)
 const count=Number(b.attempt),canCount=!long(b)&&Number.isInteger(count)&&count>0&&count<=999
 const preset=metric(b)&&+b.bpm>0&&!long(b)
 const step=nextStep(s,index)
 const confirmed=+r.bpm===+b.bpm&&+r.attempt===count&&+r.ok===count
 const together=preset&&canCount&&!r.sets?.length&&(confirmed||[r.bpm,r.attempt,r.ok].every(v=>v==null||v===''))
 const individual=<>
 {preset&&<button className="soft wide" aria-pressed={+r.bpm===+b.bpm} onClick={()=>edit('bpm',+r.bpm===+b.bpm?'':b.bpm)}>{+r.bpm===+b.bpm&&<Check size={17}/>}{+r.bpm===+b.bpm?'Tempo confirmado':'Confirmar tempo'} · {b.bpm} BPM</button>}
 {canCount&&<button className="soft wide" aria-pressed={+r.attempt===count&&+r.ok===count} onClick={()=>{const clear=+r.attempt===count&&+r.ok===count;r.attempt=clear?'':count;r.ok=clear?'':count;update()}}>{+r.attempt===count&&+r.ok===count&&<Check size={17}/>}{count} de {count} intentos limpios</button>}
 </>
 return <Sheet title="Resultado del ejercicio" close={close}>
 <div className="quick result718">
 <Identity b={b} r={r} meta={false}/>
 <small>Ejercicio {index+1} de {s.items.length} · Reloj en pausa · {clock(r.elapsed||0)}</small>
 {off?<label>Observaciones (opcional)<textarea value={r.note||''} onChange={e=>edit('note',e.target.value)}/></label>:<><div className="score718"><b>Valoración opcional</b><span aria-live="polite">{ratingText[+r.rating||0]}</span></div>
 <div className="ratings">{[1,2,3,4,5].map(i=><button key={i} aria-label={i+' de 5 · '+ratingText[i]} aria-pressed={+r.rating===i} className={+r.rating===i?'dark':''} onClick={()=>edit('rating',+r.rating===i?'':i)}>{i}</button>)}</div>
 {together&&<button className="soft wide" aria-pressed={confirmed} onClick={()=>{r.bpm=confirmed?'':b.bpm;r.attempt=confirmed?'':count;r.ok=confirmed?'':count;update()}}><Check size={17}/>{!confirmed&&'Confirmar '}{b.bpm} BPM y {count}/{count} limpios</button>}
 {!together&&individual}
 <h3 className="group202">Si quieres detallar</h3><div className="plain202">
 <details><summary>{numbers.length?numbers.join(' · '):metric(b)?'Tempo, intentos y esfuerzo':'Intentos y esfuerzo'}</summary>{together&&individual}{fields(r,metric(b)?'bpm attempt ok effort':'attempt ok effort',update)}</details>
 <details><summary>Sonido, control y observaciones</summary>{fields(r,'quality control note',update)}</details></div></>}
 <div className="plain202"><details><summary>Tiempo y parámetros</summary>{fields(r,off?'last keys min play rest':'last sub reg keys min play rest before after',update)}
 </details>
 {!off&&<ResultSeries r={r} fields={fields} update={update}/>}
 <ReturnField check={check} r={r} update={update} date={check&&dateText(check.row.date,{day:'numeric',month:'short'})}/>
 <LearningFields b={b} r={r} update={update}/></div>
 <button className="flat wide" onClick={()=>submit(false)}>Guardar sin avanzar</button>
 <div className="foot202">{error&&<p role="alert">{error}</p>}
 <div className="next725"><small>{step.index<0?'Después':'A continuación'}</small><b>{step.index<0?'Resumen de la sesión':step.rest?'Descanso · '+periods(s)[2*b.group+1]+' min':exerciseIdentity(s.items[step.index]).title}</b></div>
 <button className="dark wide" onClick={()=>submit(true)}><CheckCircle2 size={19}/>{r.done?'Guardar y continuar':'Completar ejercicio'}</button>
 {step.canStart&&<button className="soft wide" onClick={()=>submit(true,true)}><Play size={17}/>{step.rest?'Completar e iniciar descanso':'Completar e iniciar el siguiente'}</button>}
 </div></div></Sheet>
}

function Config({q,b,r,close,update}){
 const [x,X]=useState({...q}),locked=false
 return <Sheet title="Ejecución y descanso" close={close}>
 <label className="check"><input type="checkbox" checked={x.enabled} disabled={long(b)} onChange={e=>X({...x,enabled:e.target.checked})}/>Alternar ejecución y pausa breve</label>
 {x.enabled&&<><fieldset disabled={!!locked||long(b)}><div className="trio">{['on','off','count'].map((k,i)=><label key={k}>{['Toca (s)','Pausa (s)','Vueltas'][i]}<input type="number" inputMode="numeric" disabled={long(b)&&i===2} value={x[k]} onChange={e=>X({...x,[k]:e.target.value})}/></label>)}</div></fieldset>
 <p>{long(b)?'Edita las duraciones en Recorrido de notas largas.':'Los segundos ya registrados se conservan. Si cambias la duración, empieza una fase nueva.'}</p>
 <label className="check"><input type="checkbox" checked={x.autoRest!==false} onChange={e=>X({...x,autoRest:e.target.checked})}/>Iniciar el descanso automáticamente</label><label className="check"><input type="checkbox" checked={x.auto} onChange={e=>X({...x,auto:e.target.checked})}/>Pasar automáticamente a la siguiente {long(b)?'nota':'vuelta'}</label>
 <div className="hint">{clock(long(b)?noteRoute(b,r).reduce((a,v)=>a+v.on+v.off,0):(+x.on + +x.off)*+x.count)} en total · se avisará al terminar el tiempo del ejercicio.</div></>}
 <label>Cuenta atrás al iniciar<select value={x.countdownSeconds||0} disabled={!!x.countdownStarted} onChange={e=>X({...x,countdownSeconds:+e.target.value})}>{[0,3,5,10,15,20,30].map(n=><option key={n} value={n}>{n?n+' s':'Sin cuenta atrás'}</option>)}</select></label>
 {!x.enabled&&<><label className="check"><input type="checkbox" checked={!!x.openClock} onChange={e=>X({...x,openClock:e.target.checked})}/>Cronómetro ascendente</label><label className="check"><input type="checkbox" checked={!!x.otherMode} onChange={e=>X({...x,otherMode:e.target.checked})}/>Contabilizar como otros tiempos (no tocando)</label></>}
 <button disabled={!['on','off','count'].every(k=>x[k]!==''&&Number.isInteger(+x[k])&&+x[k]>=(k==='off'?0:1)&&+x[k]<1000)} className="wide dark" onClick={()=>{r.q=configureRound(q,x,long(b));update();close()}}>Guardar para hoy</button></Sheet>
}
function Adjust({s,close,save}){
 const [x,X]=useState(()=>clone(s)),pos=x.timer.pos,from=Math.floor(pos/2),at=x.focus
 function step(obj,k,delta,limit,min){obj[k]=Math.min(limit,Math.max(min,+obj[k]+delta));X({...x})}
 function counter(obj,k,min=1,max=120){return <div className="counter">{[-5,-1].map(n=><button key={n} disabled={+obj[k]<=min} onClick={()=>step(obj,k,n,max,min)}>{n}</button>)}<b>{obj[k]} min</b>{[1,5].map(n=><button key={n} disabled={+obj[k]>=max} onClick={()=>step(obj,k,n,max,min)}>+{n}</button>)}</div>}
 return <Sheet title="Ajustar solo hoy" close={close}><p>Modifica el ejercicio actual, los siguientes o los descansos. La plantilla se mantiene.</p>
 {x.groups.map((g,i)=>i>=from&&<section key={i}><small>{sectionName(x,i)}</small>
 {x.items.map((a,j)=>a.group===i&&!x.results[j].done&&2*i>=pos&&<div key={j}><p>{j===at?'Actual · ':''}{a.method} · {label(a)}</p>{counter(a,'min',Math.max(1,Math.ceil((x.results[j].elapsed||0)/60)))}</div>)}
 {i<x.groups.length-1&&<><b>Descanso posterior</b>{counter(g,'pause',0,240)}</>}</section>)}
 <div className="adjustFoot"><b>{minutes(x)} min de estudio · {total(x)-minutes(x)} de descanso · {total(x)} en total</b><div className="grid"><button onClick={close}>Sin cambios</button><button className="dark" onClick={()=>save(x)}>Aplicar hoy</button></div></div></Sheet>
}
export function Study({studySound,d,c,p,update,fields,desc,go,editPlan,copy,report,change,occurrence,onFinished,exerciseEvolution,onLeave,returnLabel='Inicio'}){
 const active=running(d),[tmp,T]=useState(()=>begin(c,p,undefined,occurrence)),s=active||tmp
 s.flexClock=true
 const [lastEdit,remember]=useState(null)
 const [noteView,NV]=useState(0),[mode,V]=useState(()=>readStudyView()),[addGroup,AG]=useState(null),[modal,M]=useState(()=>active&&!active.timer.at&&active.results.every(x=>x.done)?'end':''),[now,N]=useState(Date.now())
 const ownSound=useRef(null),audio=studySound||ownSound,last=useRef(''),j=s.focus,b=s.items[j],r=s.results[j],list=useMemo(()=>logs(d.sessions),[d]),check=useMemo(()=>b?openCheck(d,today(),b,r):null,[d,b])
 const spans=periods(s),v=b?frame(s,Math.max(now,s.timer.at)):null,t=v?.t,q=v?.q,paused=v?.pause
 const series=!paused&&q?.enabled,route=b&&long(b)?v.route||noteRoute(b,r):null,seq=route?.map(x=>x.note),note=seq?.[Math.min(q.i,q.count-1)],done=s.results.filter(x=>x.done).length
 const live=!!t?.at,close=()=>M('')
 const idx=c?d.cycles.indexOf(c)+1:0,sn=c?c.plans.indexOf(p)+1:0
 function sound(){enableStudySound(d,audio)}
 function ping(hz){
  try{const a=audio.current;if(!a||d.muted||document.hidden)return
   // Una llamada o cambiar de aplicación interrumpe el sonido en el iPhone.
   if(a.state!=='running')a.resume().catch(()=>{})
   const o=a.createOscillator(),g=a.createGain();o.frequency.value=hz;g.gain.value=.09;g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.32);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.33)
  }catch{}
 }
 useEffect(()=>()=>{audio.current?.close?.().catch(()=>{})},[])
 useEffect(()=>{
  if(!s.timer.at)return
  let lastSecond=-1;const tick=()=>{const stamp=Date.now(),sec=Math.floor((stamp-s.timer.at)/1000);if(sec!==lastSecond){lastSecond=sec;if(sec>=10&&checkpoint(s,stamp))update(true);N(stamp)}},id=setInterval(tick,200);const hidden=(event)=>{if((document.hidden||event?.type==='pagehide')&&!d.keepBackground&&s.timer.at){freeze(s);s.notice='Pausa al ocultar la aplicación';update()}else tick()};document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',hidden)
  return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',hidden)}
 },[s.timer.at,d.keepBackground])
 useEffect(()=>{if(live)return keepAwake()},[live])
 const shown=useRef(mode)
 useEffect(()=>{if(shown.current!==mode){shown.current=mode;land()}},[mode])
 // En Foco, la barra del sistema toma el color del campo; al salir vuelve el del papel.
 const calm=!!paused||!!q?.resting
 useEffect(()=>{
  const bar=mode===2&&globalThis.document?.querySelector?.('meta[name="theme-color"]')
  if(!bar)return
  const paper=bar.content;bar.content=calm?'#d6e4da':'#b7cdbf'
  return()=>{bar.content=paper}
 },[mode,calm])
 useEffect(()=>{
  if(!s.timer.at||!b){last.current='';return}
  const sig=[t.pos,j,q.i,q.resting,!!v.countdown].join('-')
  if(v.reason){ping(920);if(d.haptics&&typeof navigator.vibrate==='function')navigator.vibrate(80);freeze(s,v);s.notice=v.reason;if(v.pause&&d.autoBlockRest&&t.pos+1<spans.length){jump(s,t.pos+1);startClock(s);delete s.notice}update()}
  else if(last.current&&sig!==last.current){ping(q.resting?440:720);if(d.haptics&&typeof navigator.vibrate==='function')navigator.vibrate(40)}
  last.current=sig
 },[v?.reason,q?.i,q?.resting,s.timer.at])
 function commit(){if(!active){s.date=today();d.sessions.push(s)};delete d.chosen;N(Date.now());update()}
 function stop(){freeze(s);delete s.notice}
 // Only an explicit change of view updates the device preference. Internal navigation can still reveal the clock.
 function chooseView(index){rememberStudyView(index);V(index)}
 function leave(){if(active){stop();commit()}close();onLeave?onLeave():go(5)}
 function open(name){if(active){stop();update()}M(name)}
 function jumpTo(i,reset=false){if(i%2&&!spans[i])i++;jump(s,i,reset);delete s.notice;commit()}
 function toggle(){sound();stop();if(!live)startClock(s);commit()}
 function focus(i,guided=true){
  if(active)stop()
  const dest=s.items[i].group*2
  if(dest!==s.timer.pos)jump(s,dest);delete s.notice
  s.focus=i
  if(active)commit();else T({...s})
  if(guided)V(m=>m===2?2:0);window.scrollTo(0,0)
 }
 function skip(n){
  stop();const z=r.q
  restartRound(z,Math.min(z.count-1,Math.max(0,z.i+n)));commit()
 }
 function repeat(){
  if(!route){skip(0);return}
  stop()
  const xs=noteRoute(b,r),i=Math.min(r.q.i,xs.length-1)
  if(xs.length>=120)return alert('El recorrido admite hasta 120 notas.')
  const entry=cleanNote(xs[i]);xs.splice(i+1,0,{...entry,id:freshId()})
  setRoute(b,r,xs);restartRound(r.q,i+1);commit()
 }
 function reset(){
  if(!confirm(series?'¿Volver al inicio de la serie? El tiempo ya tocado y las marcas se mantienen.':'¿Reiniciar el tiempo previsto del ejercicio? Se mantiene el tiempo registrado; la tanda conserva su límite.'))return
  stop()
  if(!series)r.extra=r.elapsed||0
  restartRound(r.q,0);r.q.countdownStarted=false;r.q.countdownLeft=0;commit()
 }
 const origin=sourceIndex(p,b),originalSlot=p.items[origin]
 const destinations=originalSlot?futureTargets(d,c,p,originalSlot):[]
 function changePlans(next,ids){
  if(JSON.stringify(next)===JSON.stringify(originalSlot))return
  const changes=transaction([p,...destinations.filter(t=>ids.includes(t.plan.id)).map(t=>t.plan)],()=>{
   if(ids.length)applyFuture(d,c,p,origin,originalSlot,next,ids)
   p.items[origin]=replaceSlot(originalSlot,next)
  })
  remember({changes,slot:b.slotId,rev:originalSlot.revision})
  b.sourceRev=p.items[origin].revision
 }
 function reversePlans(){
  if(!undoTransaction(d,lastEdit.changes))return alert('La plantilla ha cambiado desde la edición.')
  for(const item of s.items)if(item.slotId===lastEdit.slot)item.sourceRev=lastEdit.rev
  remember(null);update()
 }
 function saveExercise(x,both,ids=[]){
  if(both&&modal!=='add'&&!originalSlot)return alert('La plantilla ha cambiado. Guarda solo hoy y revisa Plan.')
  identify(x)
  preservePlan(s)
  const at=modal==='add'?s.items.length:j,source=origin
  x.group=modal==='add'?(addGroup??b.group):b.group
  if(!long(b)&&modal!=='add'&&(x.play!==b.play||x.rest!==b.rest||x.attempt!==b.attempt)){
    if(r.q){const fresh=setup(x);r.q={...fresh,i:Math.min(r.q.i,fresh.count-1)}}
  }

  if(modal==='add'){
   s.results.push({sets:[]});x.planIndex=-1;x.slotId=freshId();x.revision=1;x.sourceRev=1
   if(both){const target=Math.min(x.group,p.groups.length-1)
    // Insert at group's end; rebase existing source indices after insertion.
    let to=p.items.findIndex(y=>y.group>target);if(to<0)to=p.items.length
    s.items.forEach(y=>{if(y.index>=to)y.index++});p.items.splice(to,0,{...clone(x),index:undefined,planIndex:undefined,group:target});x.index=to;x.sourceKey=exKey(x)
   }else x.index=-1
  }
  else{
   if((long(x)!==long(b))||!hasWork(r)&&(key(x)!==key(b)||b.play!==x.play||b.rest!==x.rest||b.attempt!==x.attempt))delete r.q
   x.index=source>=0?source:b.index;x.revision=b.revision;x.slotId=b.slotId;x.sourceRev=b.sourceRev;x.adaptIndex=b.adaptIndex;x.planIndex=b.planIndex;x.sourceKey=both?exKey(x):(b.sourceKey||exKey(b))
   if(both){
    const changed=templateEdit(originalSlot,b,x)
    changePlans(changed,ids);x.sourceRev=b.sourceRev
   }
   x.original=b.original||{method:b.method,name:b.name,ref:b.ref,variant:b.variant,bpm:b.bpm,min:b.min}
  }
  if(modal!=='add'&&r.q){
   const prefs=clockDefaults(x)
   const prev=clockDefaults(b);for(const k of ['countdownSeconds','autoRest','auto','openClock'])if(prev[k]!==prefs[k])r.q[k]=prefs[k]
  }
  s.items[at]=x
  const pairs=s.items.map((item,k)=>({item,result:s.results[k]})).sort((a,b)=>a.item.group-b.item.group)
  s.items=pairs.map(y=>y.item);s.results=pairs.map(y=>y.result);const selected=modal==='add'?b:x;s.focus=s.items.indexOf(selected)
  adjustClock();if(modal!=='add'&&s.timer.pos!==2*x.group)jump(s,2*x.group);s.focus=s.items.indexOf(selected);commit();close();AG(null)
 }
 function adjustClock(){reschedule(s,spans)}
 function mark(startNext){
  try{
   if(startNext)sound()
   const step=completeResult(s,j,startNext)
   if(step.index<0)M('end')
   commit();window.scrollTo(0,0)
  }catch(e){alert(e.message)}
 }
 function finish(partial){
  const bad=s.results.findIndex((z,i)=>z.done&&invalid(s.items[i],z,true)&&!z.v4)
  if(bad>=0){close();focus(bad);return alert(invalid(s.items[bad],s.results[bad],true))}
  stop()
  for(const z of s.results){
   materializeTime(z)
  }
  s.done=true;s.partial=partial;s.coverage=1;s.ended=today();delete d.chosen;update();close();onFinished?onFinished(s):go(3)
 }
 if(!b||!ready(s))return <section><h2>Hay tandas vacías</h2><button onClick={editPlan}>Añadir ejercicios</button></section>
 const head=(x,i)=>i>0&&s.items[i-1].group===x.group?null:<GroupHeading body={s} index={x.group} spans={spans}/>
 const adjust=x=>{s.items=x.items;s.groups=x.groups;adjustClock();delete s.notice;commit();close()}
 const next=s.items[j+1],time=v.countdown|| (paused?Math.max(0,t.left):series?v.part:q.openClock?v.elapsed:v.over?v.over:v.remaining)
 const frac=v.countdown?0:series&&q.i>=q.count||!paused&&!series&&v.over?1:q.openClock&&!paused&&!series?v.elapsed/(+b.min*60||1):1-time/Math.max(1,paused?spans[t.pos]*60:series?v.duration:+b.min*60+(r.extra||0))
 const notice=v.reason||s.notice
 function saveRoute(xs,both,ids=[]){
  stop();preservePlan(s)
  if(both&&(!originalSlot||!long(originalSlot)))return alert('Revisa la plantilla en Plan. Puedes guardar solo para hoy.')
  const prior=noteRoute(b,r)
  const next=xs.map(x=>{
    const y=prior.find(z=>z.id===x.id)
    return y?{...x,actualOn:y.actualOn,actualOff:y.actualOff,attemptId:y.attemptId,attempts:y.attempts}:x
  })
  try{setRoute(b,r,next)}catch(e){return alert(e.message)}
  if(both)changePlans({...originalSlot,noteRoute:xs.map(cleanNote)},ids)
  delete s.notice;commit();close()
 }
 function addHere(group){AG(group);open('add')}
 const recent=list.filter(x=>x.key===exKey(b)||exKey(x.b)===exKey(b))
 const presentation=exerciseIdentity(displayExercise(d,b),r,b),viewParams=exerciseParameters(b,r),currentNote=route?noteParameters(route[Math.min(q.i,route.length-1)],b.bpm):null,title=presentation.title
 const nextPreview=next&&<section className="nextExercise82"><small>{next.group!==b.group?'Después del descanso':'A continuación'}</small><button className="entry" onClick={()=>focus(j+1)}><Identity b={next}/><b>{next.min} min</b><ChevronRight size={18}/></button></section>
 const marked=route?[['Bien','bien'],['Revisar','por revisar'],['Omitida','omitidas'],['Descartada','descartadas']].map(([k,text])=>[route.filter(x=>x.mark===k).length,text]).filter(x=>x[0]).map(x=>x.join(' ')).join(' · '):''
 const loose=!currentNote&&!viewParams.pulse&&viewParams.tempo==='Sin fijar'
 const tempoText=<>{viewParams.tempo==='Sin fijar'?<span>Tempo sin fijar</span>:<b>{viewParams.tempo}</b>}<span>{viewParams.pulse}</span></>
 const editTempo=()=>open(route?'notes':'edit'),tempoLine=!paused&&!route&&!loose
 const params=<div className={'metrics metrics82'+(loose?' loose200':'')}>{!tempoLine&&<button aria-label="Editar tempo" onClick={editTempo}><b>{currentNote?currentNote.tempo:viewParams.tempo}</b><span>{currentNote?'BPM de referencia':'Tempo'}</span></button>}<button aria-label={route?'Editar duración de la nota':'Editar pulso'} onClick={editTempo}><b>{currentNote?currentNote.on+' / '+currentNote.off+' s':viewParams.pulse||'A tu ritmo'}</b><span>{currentNote?'Tocar / pausa':'Pulso'}</span></button><button aria-label="Ajustar minutos previstos" onClick={()=>open('pattern')}><b>{b.min} min</b><span>Duración</span></button></div>
 const tandas=spans.length<3?'Sesión':'Tanda '+(1+t.pos/2)+' de '+Math.ceil(spans.length/2)
 const thread=<TravelLine body={s} at={paused?-1:j} part={(v.elapsed||0)/60/(+b.min||1)} resting={paused?(t.pos-1)/2:-1} high={32}/>
 const openClock=()=>open('blocks')
 const control=<div className="blockBar"><button onClick={openClock} aria-label={'Reloj de sesión · '+(paused?'Descanso completo':tandas)+' · '+(t.left<0?'+ '+clock(-t.left):clock(t.left))}><span>{paused?'Entre tandas':tandas}</span><b>{t.left<0?'+ '+clock(-t.left):clock(t.left)}</b><ChevronDown size={18}/></button></div>
 const header=<div className="sessionHead"><button className="flat contextBack76 studyBack76" aria-label={'Volver a '+returnLabel+(active?' y pausar estudio':'')} onClick={leave}><ChevronLeft size={21}/><span>{returnLabel}</span></button><div><h1>{s.title}</h1><small>{c?'MC '+idx+' · Sesión '+sn+'/'+c.plans.length+' · ':''}{done}/{s.items.length} hechos</small></div>
 {active?control:<div className="cta"><button onClick={editPlan}><SlidersHorizontal size={17}/>Editar</button></div>}</div>
 const playlist=<div className="order"><div className="row"><h3>Ejercicios</h3><span>{done}/{s.items.length} · {minutes(s)} min</span></div>
 {s.items.map((x,i)=><div key={i}>{head(x,i)}<button className={'entry '+(j===i?'chosen':'')} onClick={()=>focus(i)}><TechIcon c={x.c} done={!!s.results[i].done}/><Identity b={x} r={s.results[i]}/><span className="mins">{x.min}′</span></button></div>)}
 <button className="wide" onClick={()=>open('queue')}><SlidersHorizontal size={17}/>Organizar sesión</button></div>
 const help=<div className="right accordion81"><div className="desktopNext82">{nextPreview}</div>
 <Tasks d={d} update={update}/>
 {d.ensayos.filter(x=>x.future&&x.date>=today()).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,1).map(x=><section key={x.date}><small>Próxima cita</small>{dayText(x.date)} · {x.title||x.type}</section>)}
 {(!active||(!done&&!live&&s.results.every(z=>!z.elapsed&&!z.bpm&&!z.note&&!z.rating&&!z.min&&!z.sets.length)))&&<Adapt p={p} begin={a=>{
  if(active&&!confirm('¿Preparar la variante desde la plantilla y reiniciar los relojes de esta sesión? Se guardará una copia de la sesión anterior en Evolución.'))return
  const z=begin(c,p,a,occurrence);z.before=a.before;if(active)z.date=active.date
  if(active){d.previous??=[];d.previous.push({plans:[clone(p)],active:clone(active)});d.sessions.pop()}
  d.sessions.push(z);delete d.chosen;update();window.scrollTo(0,0)
 }}/> }</div>
 const weeklyLabel=paused||mode===2?'':studyTrace(d,s,b,active?s.date:(occurrence?.date||s.date))
 // Arriba, lo que se mira al tocar. Debajo del reloj, el contexto. Foco se queda solo con lo primero.
 // Qué mueven las flechas: nunca se confunde pasar de nota con pasar de ejercicio.
 // Con `alone`, Foco ya nombra el ejercicio siguiente más abajo y no lo repite.
 const piece=paused?'Tanda':!series?'Ejercicio':route?'Nota':'Repetición'
 const lean=mode===2,alone=!paused&&!series,difference=configurationDifference(b,displayExercise(d,b))
 const reference=route?presentation.originalReference&&'Referencia: '+presentation.originalReference:presentation.reference
 const extra=b.variant||presentation.detail,task=route?'':[extra&&!title.includes(extra)&&extra,viewParams.technique].filter(Boolean).join(' · ')
 // Cómo se estudia cada material está en Métodos: aquí, solo la indicación propia del ejercicio.
 const facts=<div className="studyContext43">
 {route&&presentation.variant&&<p>Recorrido: {presentation.variant}</p>}
 {route&&b.reg&&<p>Registro: {b.reg}</p>}
 {difference&&<p className="sub">{difference}</p>}
 {b.original&&<p className="sub">Original · {b.original.method} · {b.original.name} {b.original.bpm&&b.original.bpm+' BPM'}</p>}
 {!route&&!reference&&<p className="sub">Referencia no indicada</p>}
 <SourceLinks b={b}/>
 {weeklyLabel&&<small className="trace741">{weeklyLabel}</small>}
 <AlsoLine b={b}/></div>
 // Guiado: una sola frase con lo que toca hacer ahora. Cambia con el reloj y no repite los avisos.
 const verb=offInstrument(b)?'Practica':'Toca',ended=series&&q.i>=q.count,late=!paused&&(v.over>0||v.blockOver>0||v.remaining===0),rested=paused&&t.left<=0,toFinish=active&&(rested||!paused&&(ended||v.over>0||v.remaining===0))
 const even=route&&route.every(x=>x.on===route[0].on&&x.off===route[0].off)
 const plan=route?many(route.length,'nota')+(even?' de '+route[0].on+' s'+(route[0].off>0?', con '+route[0].off+' s de pausa':''):''):q.openClock?'A tu ritmo: el reloj solo cuenta':series?many(q.count,'repetición','repeticiones')+' de '+v.play+' s'+(v.rest>0?', con '+v.rest+' s de pausa':''):''
 const guide=paused||late||v.reason||s.notice?null
  :v.countdown?'Prepárate'+(route&&note?': empiezas con '+note:'')+'.'
  :!live?(v.elapsed?'En pausa. Pulsa Seguir para continuar.':active?(plan?plan+'. Pulsa ':'Cuando quieras, pulsa ')+'Seguir.':plan&&plan+'.')
  :q.otherMode?'Este tiempo no cuenta como ejecución.'
  :series&&q.resting?'Descansa. '+(q.i+1<q.count?'Ahora viene '+(route?seq[q.i+1]:'la repetición '+(q.i+2))+'.':'Era la última.')
  :route?verb+' '+note+(d.noDynamics?' hasta que acabe el reloj.':' hasta el final de la barra.')
  :series?verb+' la repetición '+(q.i+1)+' de '+q.count+'.'
  :q.openClock?verb+' a tu ritmo. El reloj solo cuenta.':'A tu ritmo. Si sale bien, termina.'
 const transport=<div className={'transport transport81'+(alone?' alone200':'')}><button disabled={paused?!t.pos:series?!q.i:!j} onClick={()=>paused?jumpTo(t.pos-1):series?skip(-1):focus(j-1)}><ChevronLeft/><span>{piece} anterior</span></button>
 <button disabled={paused?t.pos===spans.length-1:series?q.i>=q.count-1:!next} onClick={()=>paused?jumpTo(t.pos+1):series?skip(1):focus(j+1)}><span>Siguiente {piece.toLowerCase()}</span><ChevronRight/></button></div>
 const startButton=<button className="go" onClick={toggle}><span className="disc"><Play fill="currentColor"/></span>Iniciar estudio</button>
 const startStrip=!active&&<div className="startStrip"><button className="flat" aria-label={'Reloj de sesión · '+many(s.items.length,'ejercicio')+' · '+total(s)+' min'} onClick={openClock}><b>{many(s.items.length,'ejercicio')}{'\u00a0'}· {total(s)}{'\u00a0'}min</b>{total(s)>minutes(s)&&<span>{total(s)-minutes(s)} son de descanso</span>}</button>{startButton}</div>
 const dialLabel=v.countdown?'Prepárate':paused?'':series?(q.i>=q.count?'Serie terminada':q.resting?'Descansa':verb):q.otherMode?'Otros tiempos':q.openClock?'Cronómetro':v.over?'Tiempo extra':''
 const dialNote=series?Math.min(q.count,q.i+1)+' de '+q.count:rested?'Cuando quieras':!lean||live||notice&&!paused?'':'En pausa'
 const after=paused?s.items[atGroup(s,(t.pos+1)/2)]:null,nextTitle=next&&exerciseIdentity(displayExercise(d,next),s.results[j+1],next).title
 const goNext=next&&<button className="flat next43" onClick={()=>focus(j+1)}><span><small>Siguiente ejercicio</small>{' '}<b>{nextTitle}</b></span><ChevronRight size={20}/></button>
 const ways=!paused&&(alone?<div className="ways205">{transport}{goNext}</div>:transport)
 // Un toque cambia lo anotado de una nota: bien, por revisar, omitida, descartada o sin marcar.
 const nextMark=i=>{const a=route[i];stop();flagNote(b,r,i,a.mark==='Bien'?'Revisar':a.mark==='Revisar'?'Omitida':a.mark==='Omitida'?'Descartada':a.mark==='Descartada'?'':'Bien');commit()}
 // Al acabar el recorrido no queda nada que tocar: en lugar de la nota, todas para anotar cómo han salido.
 const over=!paused&&!!route&&q.i>=q.count
 const review=over&&<div className="over205" role="status"><h3>Recorrido terminado</h3><p>Toca una nota para anotar cómo ha salido.</p><div className="marks205">{route.map((a,i)=><button key={a.id} className={a.mark==='Bien'?'good205':a.mark?'again205':''} aria-label={'Nota '+(i+1)+', '+a.note+': '+(a.mark||'sin marcar')} onClick={()=>nextMark(i)}><b>{a.note}</b><span>{a.mark||'Marcar'}</span></button>)}</div><button className="flat" onClick={()=>open('notes')}>Ajustar recorrido</button></div>
 const marks=active&&!paused&&route&&!over&&<>{!lean&&q.i<q.count&&<p className="ask203">¿Cómo ha salido {note}?</p>}<div className="currentNoteActions"><button className={route[q.i]?.mark==='Bien'?'soft':''} disabled={q.i>=q.count} onClick={()=>{stop();flagNote(b,r,q.i,'Bien');if(live)startClock(s);commit()}}><Check size={17}/>Bien</button><button className={route[q.i]?.mark==='Revisar'?'soft':''} disabled={q.i>=q.count} onClick={()=>{stop();flagNote(b,r,q.i,'Revisar');if(live)startClock(s);commit()}}>Revisar</button><button disabled={q.i>=q.count} onClick={()=>{stop();flagNote(b,r,q.i,'Omitida');restartRound(r.q,Math.min(r.q.count,r.q.i+1));commit()}}>Omitir</button></div></>
 const core=<div className="core">{lastEdit&&<div className="noticeB1" role="status"><span>Plantillas actualizadas · {lastEdit.changes.length}</span><button onClick={reversePlans}>Deshacer en Plan</button></div>}<section className={'player step203-'+(j+(paused?1:0))%2+(paused||series&&q.resting?' resting':'')}>
 <div className="head43">{!paused&&!lean&&!tempoLine&&<SourcePdf b={b}/>}<small className="method82">{paused?<><Breath on/>{sectionName(s,(t.pos-1)/2)} terminada</>:presentation.method}</small><h2>{rested?'Descanso terminado':paused?'Descanso completo':title.split(' · ').map((x,i)=>i?<span key={i}> · {x}</span>:x)}</h2></div>
 {rested&&<p className="srOnly203" role="status">Descanso terminado</p>}{!paused&&<><div className="meta43">{reference&&!title.includes(reference)&&<span className="reference82">{reference}</span>}{(lean||!route)&&<span className="tech82">{route?presentation.variant:categories[b.c]}</span>}
 {practiceLabel(b)&&<span className="off746 mode43">{practiceLabel(b)} · Sin instrumento</span>}
 {task&&<span className="task43">{task}</span>}</div></>}
 {!paused&&b.aim&&<p className="aim746"><b>Objetivo</b> · {b.aim}</p>}
 {!paused&&check&&<p className="aim746">Comprueba si se mantiene lo del {dateText(check.row.date,{day:'numeric',month:'short'})}</p>}
 {!paused&&!lean&&b.cue&&<p className="cue203">{b.cue}</p>}
 {tempoLine&&(lean?<p className="tempo43">{tempoText}</p>:<div className="chips43"><button className="tempo43 tempo203" aria-label="Editar tempo" onClick={editTempo}>{tempoText}</button><SourcePdf b={b}/></div>)}
 <div className="stage">{!lean&&<i className="fieldBg" data-glide="field"/>}
 {!lean&&guide&&<p className="guide203">{guide}</p>}
 {review}
 {series&&route&&!over&&<div className={'longNote81 note203-'+(q.i+(q.resting?1:0))%2}><div className="noteLine"><div className="noteTop81"><h3>{note}</h3><span>Nota {Math.min(q.count,q.i+1)} de {q.count} · {currentNote.tempo} BPM</span></div>
 <div className={'noteClock81 clock82 '+(q.resting?'noteRest81':'')}>{(v.countdown||q.resting&&q.i<q.count)&&<small>{!v.countdown&&<Breath on/>}{v.countdown?'Prepárate':'Descansa'}</small>}<b data-glide="digits">{clock(time)}</b><span>{q.resting?'Siguiente: '+(seq[q.i+1]||'fin del recorrido'):currentNote.on+' s'+(currentNote.off>0?' y pausa de '+currentNote.off:' sin pausa')}</span></div></div>
 <Score entry={route[Math.min(q.i,route.length-1)]} bpm={b.bpm}/>
 <Dynamics entry={route[Math.min(q.i,route.length-1)]} progress={v.countdown?0:q.resting||q.i>=q.count?1:q.sec/route[Math.min(q.i,route.length-1)].on} anchor={live&&!v.countdown&&!q.resting&&q.i<q.count?s.timer.at+Math.max(0,Math.floor((now-s.timer.at)/1000))*1000:0} animate={!d.noDynamics}/>
 </div>}
 {!(series&&route)&&<div className="dialArea"><div className="dial" style={{'--n':clock(series&&q.i>=q.count?0:time).length}}>{dialLabel&&<small>{series&&q.resting&&<Breath on/>}{dialLabel}</small>}<b data-glide="digits">{clock(series&&q.i>=q.count?0:time)}</b>{dialNote&&<span>{dialNote}</span>}</div><ClockLine c={paused||series&&q.resting?null:b.c} part={frac} live={live}/></div>}
 {series&&<div className="seriesline">{q.i<q.count&&seq&&seq[q.i+1]&&<>Después, <b>{seq[q.i+1]}</b> · </>}{v.over?'+'+clock(v.over)+' sobre lo previsto':'quedan '+clock(v.remaining)}</div>}
 {!paused&&(v.over>0||v.blockOver>0||v.remaining===0)&&<div className="overtime81" role="status">Tiempo previsto cumplido. {v.over>0&&!series&&q.openClock&&'+'+clock(v.over)+' del ejercicio. '}{v.blockOver>0&&'+'+clock(v.blockOver)+' de la tanda. '}Puedes continuar.</div>}
 {notice&&!over&&!paused&&(!d.noVisual||!live)&&<div className="notice" role="status"><b>{notice}</b>{series&&q.i>=q.count?<><p>Termina el ejercicio o ajusta los ciclos.</p><button onClick={()=>open('config')}>Ajustar ciclos</button></>:series&&(!q.auto||q.autoRest===false)?<p>Pulsa seguir cuando estés preparado.</p>:null}</div>}
 {(paused||series&&q.resting)&&<div className="restControlsB3"><button className="soft" onClick={()=>{stop();if(extendRest(s,paused?60:10)&&live)startClock(s);commit()}}>+ {paused?'1 min':'10 s'} descanso</button>{!paused&&<button onClick={()=>{stop();finishRest(s);commit()}}>Terminar descanso</button>}</div>}
 {!paused&&!series&&q.otherMode&&<button className="wide flat" onClick={()=>{stop();r.q.otherMode=!r.q.otherMode;commit()}}>Volver a contar ejecución</button>}
 {paused&&after&&<p className="after205"><small>Después · {sectionName(s,(t.pos+1)/2)}</small><b>{exerciseIdentity(displayExercise(d,after),{},after).title}</b></p>}
 {lean&&ways}
 {marks}
 {!lean&&ways}
 {!paused&&!alone&&goNext}</div>
 </section>
 {mode!==2&&!route&&<RoundHistory r={r} mark={(id,value)=>{stop();const a=r.roundAttempts?.find(x=>x.id===id);if(a)a.mark=value;commit()}}/>}
 {mode!==2&&<div className="mobileNext82">{nextPreview}</div>}
 {!paused&&!lean&&!active&&<section id="result" className="target"><button className="wide" onClick={commit}>Registrar sin iniciar el reloj</button></section>}
 {!lean&&<div className="plain202 more203"><details className="adjust203"><summary><SlidersHorizontal size={18}/>Ajustar o cambiar<small>{paused?'':route?currentNote.tempo+' BPM':b.min+' min'}</small></summary>
 {!paused&&params}
 {!paused&&<button className="wide" aria-label="Editar ejercicio o sustituir" onClick={()=>open('edit')}><ArrowLeftRight size={17}/>Cambiar de ejercicio</button>}
 <div className="tools"><button onClick={()=>paused?jumpTo(t.pos,true):reset()}><RotateCcw size={16}/>Reiniciar</button>{series&&<button onClick={repeat}><Repeat2 size={17}/>Repetir</button>}
 {!paused&&<button onClick={()=>open(route?'notes':'config')}><SlidersHorizontal size={17}/>{route?'Notas':'Ciclos'}</button>}<button aria-label="Aviso sonoro" onClick={()=>{d.muted=!d.muted;sound();ping(650);update()}}>{d.muted?<VolumeX size={18}/>:<Volume2 size={18}/>}</button></div>
 <div className="playerMore">{!paused&&!series&&!q.otherMode&&<button className="wide" onClick={()=>{stop();r.q.otherMode=true;commit()}}>Contar otros tiempos</button>}
 {route&&<><button className="wide" onClick={()=>{stop();r.q.auto=!r.q.auto;commit()}}>{q.auto?'Avance automático':'Avance manual'}</button><button className="wide" onClick={()=>{d.noDynamics=!d.noDynamics;update()}}>{d.noDynamics?'Activar animación':'Ocultar animación'}</button></>}
 <button className="wide" onClick={()=>open('pattern')}>Ajustar tiempos y descansos</button>{!paused&&route&&<button className="wide" onClick={()=>open('config')}>Avance automático y ciclos</button>}
 <label className="check"><input type="checkbox" checked={!d.noVisual} onChange={e=>{d.noVisual=!e.target.checked;update()}}/>Avisos visuales</label></div>
 {!paused&&facts}</details>
 {!paused&&route&&<details className="routeCard"><summary><Music2 size={18}/>Notas del recorrido<small>{marked||'Sin marcar'}</small></summary><button className="wide flat" onClick={()=>open('notes')}><SlidersHorizontal size={16}/>Editar recorrido</button><button className="wide flat" aria-expanded={!!noteView} onClick={()=>NV(noteView?0:1)}>{noteView?'Ocultar los pentagramas':'Ver en pentagramas e ir a una nota'}</button>{noteView===1&&<div className="routePicker81 continuous81">{route.map((a,i)=><button key={a.id} aria-label={'Ir a nota '+(i+1)+' '+a.note} className={i===q.i?'chosen':''} onClick={()=>{stop();restartRound(r.q,i);commit();window.scrollTo(0,0)}}><small>{i+1}</small><Score entry={a} bpm={b.bpm}/><span>{a.mark||((a.actualOn||a.actualOff)?'Registrada':'Pendiente')}</span></button>)}</div>}<div className="markgrid">{route.map((a,i)=><button key={a.id} className={i===q.i?'soft':''} onClick={()=>nextMark(i)}><small>{i+1}</small><MiniStaff note={a.note}/>{a.note}<span>{a.mark||'—'}</span><span>{a.actualOn!=null||a.actualOff!=null?secondsText(a.actualOn)+' / '+secondsText(a.actualOff):a.on+'s previstos'}</span></button>)}</div>{!!r.noteRoute&&<button className="wide" onClick={()=>{if(confirm('¿Usar el recorrido de hoy como nueva plantilla, sin resultados ni tiempos reales?'))saveRoute(noteRoute(b,r),true)}}>Guardar recorrido como plantilla</button>}</details>}
 {!paused&&<details><summary><History size={18}/>La última vez<small>{recent.length?'Ver resultado':'Es la primera'}</small></summary>
 {recent.length?<Previous list={recent} b={b} desc={desc}/>:<p>Primer registro de esta variante.</p>}{exerciseEvolution&&<button className="wide flat" onClick={()=>{if(active){stop();commit()}exerciseEvolution(b)}}>Ver evolución de este ejercicio</button>}
 <p className="note">Mismo ejercicio, referencia, variante, registro y pulso.</p></details>}
 {!done&&<details className="before717"><summary><NotebookPen size={18}/>Antes de tocar<small>Opcional</small></summary>{fields(s,'intention before',active?update:()=>T({...s}))}</details>}
 <details className="times43"><summary><Clock3 size={18}/>Toda la sesión<small>{done} de {s.items.length}</small></summary>{active&&!paused&&<p className="note">Este ejercicio · {clock(v.elapsed)}{series&&' · '+v.play+' s tocando y '+v.rest+' s de pausa'}</p>}<TimeSummary s={s} preview={v} compact/>
 <div className="grid"><button disabled={!j} onClick={()=>focus(j-1)}>Ejercicio anterior</button><button disabled={!next} onClick={()=>focus(j+1)}>Siguiente ejercicio</button></div><button className="wide" onClick={()=>chooseView(1)}>Ver todos los ejercicios</button><button className="wide" onClick={()=>open('queue')}>Organizar ejercicios de hoy</button></details></div>}</div>
 return <div className={'study81 '+(paused?'rest81 ':'')+(active?'live43 ':'')+(lean?'lean43 '+(paused||series&&q.resting?'calm200':''):'')}>{lean&&<i className="fieldBg focusBg" data-glide="field"/>}{lean?<><div className="row focusHead43"><button className="flat" onClick={leave} aria-label={'Volver a '+returnLabel+(active?' y pausar estudio':'')}><ChevronLeft size={20}/></button><small>{spans.length>2&&sectionName(s,b.group)}<span className={spans.length>2&&!paused?'count43':undefined}>{spans.length>2?' · ':''}{j+1} de {s.items.length}</span>{!paused&&<> · <span className="left43">quedan </span>{clock(Math.max(0,t.left))}</>}</small><button onClick={()=>chooseView(0)}>Salir de Foco</button></div>{thread}</>:header}
 {!lean&&<div className="studybar"><Tabs values={['Guiado','Lista','Foco']} index={mode} set={chooseView}/>{thread}</div>}

 {startStrip}
 {s.previousClock&&<p className="hint">Hemos conservado los ejercicios y los resultados de la sesión iniciada en la versión anterior. Se han recalculado las tandas sin partir ejercicios. Revisa los tiempos antes de seguir.<button onClick={()=>{delete s.previousClock;commit()}}>Entendido</button></p>}
 
 {s.mode&&<p className="hint">{s.mode} · solo hoy</p>}
 {minutes(s)>50&&rehearsalOn(d,today())&&<p className="hint">Hoy tienes un ensayo en la agenda. Si te conviene, elige en Plan una sesión más corta.</p>}
 {mode===2?<div className="focusMode">{core}</div>:mode===0?<div className="study"><aside>{playlist}</aside><div className="exerciseColumn">{core}{help}</div></div>:<div className="narrow">
 {live&&<button className="wide soft" onClick={()=>V(0)}><Clock3 size={17}/>{title} · {clock(time)} · Ver reloj</button>}
 <div className="list202">{s.items.map((x,i)=><div key={i}>{head(x,i)}<div className={'item202'+(active&&i===j?' now202':'')}><button className="open202" aria-label={"Guiado · "+x.method+" · "+(i+1)} onClick={()=>{chooseView(0);focus(i)}}><TechIcon c={x.c} done={!!s.results[i].done}/><Identity b={x} r={s.results[i]}/><span className="min202">{x.min} min</span></button>
 {active&&i===j?<div className="itemActions202"><button className="soft" onClick={()=>open('result')}>{r.done?'Editar resultado':'Registrar resultado'}</button>{long(x)&&<button onClick={()=>open('notes')}>Editar recorrido real</button>}</div>:<div className="itemActions202"><button className="flat" onClick={()=>{stop();if(t.pos!==x.group*2)jump(s,x.group*2);s.focus=i;commit()}}>{s.results[i].done?'Revisar resultado':'Registrar'}</button></div>}</div></div>)}</div>
 <button className="wide" onClick={()=>open('queue')}>Organizar sesión</button></div>}
 {active&&<div className="studyDock81"><button onClick={()=>open('end')}>Finalizar sesión</button><button className={toFinish?'':'dark'} disabled={paused?t.left<=0:series&&q.i>=q.count} onClick={toggle}>{live?<Pause size={20}/>:<Play size={20}/>} <span>{live?'Pausar':paused?'Descansar':'Seguir'}<small>{clock(paused?time:series&&q.i>=q.count?0:time)}{!paused&&!series&&v.over?' extra':''}</small></span></button><button className={toFinish?'dark':''} onClick={()=>{if(paused&&t.left<=0)jumpTo(t.pos+1);else if(!paused)open('result');else jumpTo(t.pos+1)}}>{rested?'Empezar la tanda '+(t.pos+3)/2:paused?'Terminar descanso':r.done?'Ver resultado':'Terminar ejercicio'}</button></div>}
 {modal==='result'&&active&&!paused&&<ResultPanel key={s.sessionId+'-'+j} s={s} index={j} fields={fields} check={check} close={close} save={(advance,startNext)=>{close();if(advance){V(m=>m===2?2:0);mark(startNext)}else commit()}}/>}
 {modal==='blocks'&&<Sheet title="Reloj de sesión" close={close}>
 <p>{minutes(s)} min de estudio · {spans.reduce((a,b)=>a+b,0)} min con descansos completos</p>
 {spans.map((a,i)=>a>0&&<button key={i} className={'wide '+(i===t.pos?'soft':'')} onClick={()=>{jumpTo(i);close()}}>{i%2?'Descanso '+(i+1)/2:sectionName(s,i/2)} · {clock(Math.abs(i===t.pos?t.left:t.saved?.[i]??a*60))} de {a} min</button>)}
 <div className="grid"><button onClick={()=>{jumpTo(t.pos,true);close()}}>Reiniciar tramo</button><button onClick={()=>{if(confirm('¿Reiniciar todas las tandas? Se mantienen los resultados.')){s.timer={left:spans[0]*60,pos:0,at:0};s.focus=0;commit();close()}}}>Reiniciar tandas</button></div>
 <button className="dark wide" onClick={()=>M('pattern')}>Configurar tandas</button></Sheet>}
 {modal==='pattern'&&<Adjust s={s} close={close} save={adjust}/>}
 {modal==='notes'&&<NoteEditor b={b} r={r} close={close} permanent={!!originalSlot&&long(originalSlot)} targets={destinations} save={saveRoute}/>}
 {modal==='queue'&&<Sheet title="Organizar sesión de hoy" close={close}><p>Las modificaciones son para esta sesión. Los resultados ya registrados se conservan.</p>
 {s.groups.map((g,i)=><section className="queueGroup" key={i}><div className="row"><b>{sectionName(s,i)}</b><span>{s.items.filter(x=>x.group===i).reduce((a,x)=>a+ +x.min,0)} min</span></div>
 {s.items.map((x,k)=>x.group===i&&<div className="queueRow" key={k}><b>{s.results[k].done?'✓ ':''}{exerciseIdentity(displayExercise(d,x),s.results[k],x).title}</b><small>{x.min} min · {exerciseParameters(x,s.results[k]).compact}</small>
 <details><summary>Opciones</summary><div className="grid">
 <button disabled={k===0||s.items[k-1]?.group!==i||hasWork(s.results[k])||hasWork(s.results[k-1])} onClick={()=>{if(editQueue(s,'up',k))commit()}}>Subir</button>
 <button disabled={s.items[k+1]?.group!==i||hasWork(s.results[k])||hasWork(s.results[k+1])} onClick={()=>{if(editQueue(s,'down',k))commit()}}>Bajar</button>
 <button onClick={()=>{if(editQueue(s,'repeat',k,Math.max(i,Math.ceil(s.timer.pos/2))))commit()}}>Repetir</button>
 <button disabled={hasWork(s.results[k])||s.items.filter(y=>y.group===i).length===1} onClick={()=>{if(confirm('¿Quitar este ejercicio pendiente?')&&editQueue(s,'remove',k))commit()}}>Quitar</button></div>
 {!hasWork(s.results[k])&&s.items.filter(y=>y.group===i).length>1&&<select aria-label="Mover a otra tanda" value="" onChange={e=>{if(e.target.value!==''&&editQueue(s,'move',k,+e.target.value))commit()}}><option value="">Mover a tanda…</option>{s.groups.map((_,g)=>g!==i&&g>=Math.ceil(s.timer.pos/2)&&<option key={g} value={g}>{sectionName(s,g)}</option>)}</select>}</details></div>)}
 <button className="wide" disabled={i<Math.ceil(s.timer.pos/2)} onClick={()=>addHere(i)}><Plus size={17}/>Añadir aquí</button>
 {i<s.groups.length-1&&<p className="note">Descanso posterior: {g.pause} min</p>}</section>)}
 <button className="wide dark" onClick={close}>Volver al estudio</button></Sheet>}
 {modal==='config'&&<Config q={q} b={b} r={r} close={close} update={commit}/>}
 {['edit','add'].includes(modal)&&<ExerciseEdit d={d} fields={fields} session future={modal==='edit'?destinations:[]} original={modal==='edit'?b:null} sessionResult={modal==='edit'?r:null} locked={modal==='edit'&&hasWork(r)} permanent={modal==='add'||!!originalSlot} close={close} save={saveExercise}/>}
 {modal==='end'&&<Sheet title="Resumen de la sesión" close={close}><div className="end202"><h3>{s.title}</h3>
 <SessionLine body={s} high={40}/>
 <SessionReview d={d} s={s} brief/>
 <h3 className="group202">Sensaciones · opcional</h3>
 {fields(s,'after feel')}
 <div className="plain202"><details><summary>Fecha, fatiga inicial y apuntes</summary>{fields(s,'date before note intention takeaway')}</details></div>
 <button className="wide flat" onClick={()=>copy(report(s))}>Copiar progreso</button>
 <div className="foot202">{done===s.items.length?<><button className="wide dark" onClick={()=>finish(false)}>Finalizar y ver registro</button><button className="wide" onClick={leave}>Guardar y reanudar más tarde</button></>:<><button className="wide dark" onClick={leave}>Guardar y reanudar más tarde</button><button className="wide" onClick={()=>{if(confirm('¿Cerrar como incompleta?'))finish(true)}}>Finalizar como incompleta</button></>}</div></div></Sheet>}</div>
}
