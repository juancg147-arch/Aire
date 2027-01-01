// @ts-nocheck
'use client'
import {dayText,many,sessionCount} from './words.mjs'
import {newVersion,firstTry,idle,canInstall,shareable} from './app-shell.mjs'
import {entityRef} from './entities/codec.mjs'
import {EntityConflictPanel} from './EntityConflictPanel'
import {ProposalInbox} from './ProposalInbox'
import {WeekProgress,ReviewNextWeek} from './WeekPlanner'
import {BackupPanel} from './BackupPanel'
import {SessionReview} from './SessionReview'
import {RoundHistory} from './TimeSummary'
import {recoverClock,sessionTimes,timeText} from './clock.mjs'
import {prescriptionSnapshot,prescriptionText,recordedRouteText} from './parameters.mjs'
import {NextToday,PlanningCalendar,NewSessionSheet} from './AgendaViews'
import {followRoute,previousRoute,afterFinish,sectionLabel} from './journey.mjs'
import {ContextBack,ResumeStudy} from './JourneyActions'
import {destinations,destination as navTarget,destinationAt,everywhere,viewFor} from './navigation.mjs'
import {MainNav,NavIcon,StudyEntry,Coach,Tools} from './Navigation'
import {planEntries,findPlan,occurrenceFor,planLabel,startInfo,addPlan,routineFromSession,validDay,dateText,weekDays,addDays} from './agenda.mjs'
import {prepare,correctResult,identify} from './identity.mjs'
import {ExerciseEdit} from './Plan'
import {FreeStudy} from './FreeStudy'
import {Identity,ParameterSummary} from './ExerciseIdentity'
import {exerciseIdentity} from './presentation.mjs'
import {NoteEditor} from './NoteEditor'
import {setRoute} from './notes.mjs'
import {resultError} from './quick-result.mjs'
import {learningText} from './learning.mjs'
import {LearningFields,ReturnField} from './LearningFields'
import {ResultSeries} from './ResultSeries'
import {Sheet} from './Plan'
import {useEffect,useRef,useState} from 'react'
import {mark,land} from './glide.mjs'
import {Brand,Landed,Opening} from './Opening'
import {Previous,Agenda} from './practice'
import {EvolutionFilters,EvolutionSummary,EvolutionCompare} from './Evolution'
import {projection,filterDefaults,historyKey as evidenceKey,matchesExercise,cycleMatches} from './evolution.mjs'
import {exKey,logs,validBackup,interval} from './practice.mjs'
import {Library,alternatives} from './Library'
import {TechIcon} from './TechIcon'
import {Breath,SessionLine} from './Trazo'
import {CatalogProvider} from './CatalogContext'
import {displayExercise,savePersonalExercise,cleanCatalogueExercise} from './catalogue.mjs'
import {libraryPush,libraryLeave,libraryResetContext,exerciseTarget,libraryDestination} from './library-navigation.mjs'
import {DIARY_LIMIT,bytes,revisionOK,currentDiary,restoreDiary,readRemote,readJournal,scanDrafts,draftKey,checkpointKey,saveCheckpoint,loadCheckpoint,persistConnected,encodeJournal,flushConnected,sendOperation,newOperationId,equalLog,writeLocalJournal,withDeadline,unfinishedBranch,planSend,sending,canAdopt} from './persistence.mjs'
import {capacityInfo,sizeText,checkedHistory,checkedRevision,RECENT_REVISIONS,DAILY_REVISION_DAYS} from './recovery.mjs'
import {deviceStore,deviceRecord,openDevice,prepareShell} from './replica.mjs'
import {reconcile,compareText} from './reconcile.mjs'
import {SyncError} from './persistence.mjs'
import {Timer,NotebookPen,BookOpen,CalendarDays,History,Plus,Play,Pause,Check,Settings2,Trash2,RotateCcw,RotateCw,Grip,Copy} from 'lucide-react'
import {teacher,initial,start as startLegacy,today,timeline,moveClock,categories,catalog,titles,phases,item} from './model'

import {migrate,running,completed,freeze,recommendPlan,clone,notes,long,key,makeMeso,copies,id} from './engine.mjs'
import {sortItems,sectionName} from './blocks.mjs'
import {startToday,enableStudySound,resumeClock} from './quick-study.mjs'
import {Home} from './Home'
import {RoutinePicker} from './RoutinePicker'
import {ChevronRight,House} from 'lucide-react'
import {Study} from './Study'
import {Plan,Tabs,choices,Category,CycleSelect} from './Plan'
import {CloudCheck,CloudOff,AudioLines,Layers,SlidersHorizontal,CloudUpload,HardDrive,WifiOff,Music2} from 'lucide-react'
const labels={intention:'¿Qué quieres escuchar hoy?',takeaway:'¿Qué recordarás mañana?',goal:'Objetivo',rating:'Valoración /5',route:'Recorrido',task:'Tarea y criterio',correction:'Corrección del profesor',checkup:'Evolución y próxima revisión',feel:'Sensaciones · aire, lengua, apoyo o mandíbula',keys:'Tonalidades o posiciones',cue:'Recordatorio personal',method:'Método',name:'Ejercicio',ref:'Pág. / nº',variant:'Variante',bpm:'BPM',sub:'Figura de pulso y subdivisión',reg:'Registro',attempt:'Intentos',ok:'Limpios',play:'Tocado (s)',rest:'Pausas (s)',min:'Estudio registrado (min)',quality:'Sonido /5',control:'Control /5',effort:'Esfuerzo /10',before:'Fatiga inicial /10',after:'Fatiga final /10',next:'Al volver /10',note:'Observaciones',date:'Fecha',title:'Nombre',last:'Hasta dónde llegué'}
const isnum=k=>'bpm attempt ok play rest min quality control effort before after next'.split(' ').includes(k)
const desc=o=>Object.keys(labels).filter(k=>o[k]!==''&&o[k]!=null).map(k=>labels[k]+' '+o[k]).concat(learningText(o)||[]).join(' · ')
const planTechnical=new Set(['min','play','rest','attempt','bpm','sub','reg','route'])
const descPlan=o=>[...Object.keys(labels).filter(k=>!planTechnical.has(k)&&o[k]!==''&&o[k]!=null).map(k=>labels[k]+' '+o[k]),o.aim&&'Objetivo del ejercicio: '+o.aim,prescriptionText(o)].filter(Boolean).join(' · ')

function report(s){return timeText(sessionTimes(s))+'\n'+(s.scheduledDate?'Programada: '+s.scheduledDate+(s.scheduledTime?' '+s.scheduledTime:'')+' · Registro: '+s.date+'\n':'')+(s.sessionId?'Plan original · '+minutesOf(s.prescription)+' min'+(s.adaptation?' · Adaptación '+minutesOf(s.adaptation)+' min':'')+'\n':'')+(s.baseline?'Tandas previstas · '+s.baseline.join(' / ')+' min\n':'')+(s.groups?'Distribución final · '+s.groups.map((g,i)=>sectionName(s,i)+' '+s.items.filter(x=>x.group===i).reduce((a,b)=>a+Number(b.min),0)+' min'+(i<s.groups.length-1?' + '+g.pause+' descanso':'')).join(' · ')+'\n':'')+[s.intention,s.takeaway].filter(Boolean).map(t=>t+'\n').join('')+(s.partial?'Incompleta · ':'')+desc(s)+'\n'+s.items.map((p,j)=>{let r=s.results[j];return categories[p.c]+' · Plan inicial '+(p.planIndex===-1?'Añadido durante la sesión':descPlan(s.prescription?.[p.planIndex]||p))+(s.adaptation?.[p.adaptIndex]?'\nAdaptación '+descPlan(s.adaptation[p.adaptIndex]):'')+'\nConfiguración final '+descPlan(prescriptionSnapshot(p,r))+'\nReal '+((desc(r)+marks(p,r))|| (r.done?'Hecho':'Sin datos'))+r.sets.map((set,i)=>'\nSerie '+(i+1)+' · '+desc(set)).join('')+(r.roundAttempts||[]).map((a,i)=>'\nIntento '+(i+1)+' · Vuelta '+a.round+' · '+a.on+' s de ejecución · '+a.off+' s de descanso · '+({valid:'Válido',discarded:'Descartado',unrated:'Sin valorar'}[a.mark]||'Sin valorar')).join('')}).join('\n')}

function marks(b,r){const text=long(b)?recordedRouteText(b,r):r.marks?Object.entries(r.marks).map(([i,v])=>notes(b)[i]+' '+v).join(', '):'';return text?' · '+text:''}

// El historial se dibuja por tramos: con un diario largo, todas las sesiones a la vez tardan en abrirse.
const HISTORY_STEP=30
const demo=typeof __AIRE_DEMO__!=='undefined'&&__AIRE_DEMO__
const storeKey=demo?'aire-b63-ensayo-1':'aire-local-2'
const minutesOf=xs=>xs.reduce((t,x)=>t+Number(x.min),0)
const getLog=()=>withDeadline(async signal=>{const r=await fetch('/api/log',{cache:'no-store',signal});if(!r.ok||r.redirected)throw new SyncError(r.redirected?401:r.status,'No se pudo confirmar la cuenta.');return r.json()})
// Una pestaña abierta sigue siendo dueña de su borrador: otra no lo recupera por su cuenta.
const holdDraft=key=>{try{navigator.locks?.request(key,()=>new Promise(()=>{})).catch(()=>{})}catch{}}
const openElsewhere=async key=>{try{return !!key&&!!(await navigator.locks?.query())?.held.some(x=>x.name===key)}catch{return true}}
function downloadRaw(raw,filename='Aire-'+today()+'.json'){
 const files=shareable(raw,filename)
 if(files)navigator.share({files}).catch(e=>{if(e?.name!=='AbortError')saveRaw(raw,filename)})
 else saveRaw(raw,filename)
}
function saveRaw(raw,filename){
 const a=document.createElement('a');a.download=filename;a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function download(log,filename){downloadRaw(JSON.stringify(log),filename)}
function oversizedMemory(raw){try{const x=JSON.parse(raw);return validBackup(x.log)&&bytes(x.log)>DIARY_LIMIT?x.log:null}catch{return null}}
const FORMAT='aire-formato'
export default function App(props:Parameters<typeof Diary>[0]={}){return props.local||props.entityRepository?<Diary {...props}/>:<Account/>}
// La cuenta abre en el formato en que esté guardada. Aire no la cambia por su cuenta.
function Account(){
 const [at,A]=useState(null),[entering,E]=useState(false),close=useRef(null)
 // `draft` es lo que la pantalla anterior tiene sin enviar: puede no caber en el almacén del navegador.
 async function enlarged(draft=null){
  try{
   const {openEnlarged}=await import('./entities/enlarged.mjs'),x=await openEnlarged({draft})
   close.current=x.close;try{localStorage.setItem(FORMAT,'piezas')}catch{}
   A(x);return true
  }catch(e){
   // Si no se pudo pasar lo pendiente, la pantalla anterior sigue abierta con ello.
   if(draft)return false
   if(e.status===409){try{localStorage.removeItem(FORMAT)}catch{}A({});return}
   A({error:[401,403].includes(e.status)||['LOCKED','ACCOUNT_CHANGED'].includes(e.code)?'Vuelve a iniciar sesión en la cuenta original.':e.code==='OFFLINE'||e.name==='TypeError'?'Sin conexión. Vuelve a intentarlo cuando tengas red.':'No se pudo abrir el diario. No se ha cambiado nada.'})
  }
 }
 useEffect(()=>{let known=false;try{known=localStorage.getItem(FORMAT)==='piezas'}catch{}Promise.resolve(known).then(yes=>yes?enlarged():A({}));return ()=>close.current?.()},[])
 if(at?.repository)return <Diary key={at.grant.token} entityRepository={at.repository}/>
 const enter=async draft=>{E(true);try{return await enlarged(draft)}finally{E(false)}}
 if(at&&!at.error)return <><div hidden={entering}><Diary onEnlarged={enter}/></div>{entering&&<Opening waiting>{waiting}</Opening>}</>
 return at?.error?<Opening>{said(at.error)}<div className="coverGo">{again()}</div></Opening>:<Opening waiting>{waiting}</Opening>
}
// La primera frase, en grande; lo demás, debajo.
const said=text=>{const [title,...rest]=text.split(/\.\s+| · /),more=rest.join('. ');return <><h1>{title.replace(/\.$/,'')}</h1>{more&&<p>{more[0].toUpperCase()+more.slice(1).replace(/\.?$/,'.')}</p>}</>}
const again=(label='Volver a cargar')=><button className="go" onClick={()=>location.reload()}><span className="disc"><RotateCw/></span><span>{label}</span></button>
const waiting=<p role="status">Cargando…</p>
export function Diary({local=false,fixture=null,entityRepository=null,onEnlarged=null,initialPlanDay=null,demoVersion=71}={}){
 // The entity repository is injected only by the isolated integration harness.
 // No real-account switch or hidden URL activation.
 if(entityRepository)local=true
 const localKey=fixture?(demoVersion===745?'aire-b745-sintetica-1':demoVersion===744?'aire-b744-sintetica-1':demoVersion===743?'aire-b743-sintetica-1':demoVersion===742?'aire-b742-sintetica-1':demoVersion===741?'aire-b741-sintetica-1':demoVersion===740?'aire-b740-sintetica-1':demoVersion===739?'aire-b739-sintetica-1':demoVersion===738?'aire-b738-sintetica-1':demoVersion===737?'aire-b737-sintetica-1':demoVersion===736?'aire-b736-sintetica-1':demoVersion===735?'aire-b735-sintetica-1':demoVersion===734?'aire-b734-sintetica-1':demoVersion===733?'aire-b733-sintetica-1':demoVersion===732?'aire-b732-sintetica-1':demoVersion===731?'aire-b731-sintetica-1':demoVersion===730?'aire-b730-sintetica-1':demoVersion===7301?'aire-b730-fatiga-1':demoVersion===729?'aire-b729-sintetica-1':demoVersion===7291?'aire-b729-fatiga-1':demoVersion===728?'aire-b728-sintetica-1':demoVersion===727?'aire-b727-sintetica-1':demoVersion===726?'aire-b726-sintetica-1':demoVersion===725?'aire-b725-sintetica-1':demoVersion===724?'aire-b724-sintetica-1':demoVersion===723?'aire-b723-sintetica-1':demoVersion===722?'aire-b722-sintetica-1':demoVersion===720?'aire-b720-sintetica-1':demoVersion===719?'aire-b719-sintetica-1':demoVersion===718?'aire-b718-sintetica-1':demoVersion===717?'aire-b717-sintetica-1':demoVersion===716?'aire-b716-sintetica-1':demoVersion===715?'aire-b715-sintetica-1':demoVersion===714?'aire-b714-sintetica-1':demoVersion===713?'aire-b713-sintetica-1':demoVersion===712?'aire-b712-sintetica-1':demoVersion===711?'aire-b711-sintetica-1':demoVersion===710?'aire-b710-sintetica-1':demoVersion===79?'aire-b79-sintetica-1':demoVersion===78?'aire-b78-sintetica-1':demoVersion===77?'aire-b77-sintetica-1':demoVersion===76?'aire-b76-sintetica-1':demoVersion===75?'aire-b75-sintetica-1':demoVersion===74?'aire-b74-sintetica-1':demoVersion===73?'aire-b73-sintetica-1':demoVersion===72?'aire-b72-sintetica-1':'aire-b71-sintetica-1'):storeKey
 const [d,D]=useState(null),[tab,T]=useState(initialPlanDay?1:5),[selected,P]=useState({}),[status,S]=useState('Cargando…'),[msg,M]=useState(''),[text,X]=useState(''),[busy,B]=useState(false),[ready,H]=useState(false),[newer,W]=useState(false),[custom,F]=useState({method:'',name:''}),[cat,C]=useState(4),[view,V]=useState(0)
 const [historyShown,HN]=useState(HISTORY_STEP),[draft,configure]=useState(null),[draftMode,DM]=useState('plan'),[draftParent,DP]=useState(null),[newLibrary,NL]=useState(false),[homeDay,HD]=useState(today()),[planDate,PD]=useState(initialPlanDay||today()),[planView,PV]=useState(0),[newSession,NS]=useState(null),[quickMode,QM]=useState(''),[libraryPick,LP]=useState({}),[libUI,LU]=useState({tab:0,search:'',opened:'',exercise:'',category:'',method:'',favorite:false,origin:'',limit:24}),[historyFocus,HF]=useState(''),[historyDay,HY]=useState(''),[routineSave,RS]=useState(null)
 const [evoFilter,EF]=useState(filterDefaults),[evoSecond,ES]=useState(()=>({...filterDefaults(),period:'custom',from:addDays(weekDays(today())[0],-7),to:addDays(weekDays(today())[6],-7)})),[historyItem,HI]=useState(null)
 const scrollPositions=useRef({}),planScroll=useRef(0),restoreRecordScroll=useRef(false),[trail,TR]=useState([]),[dir,DR]=useState(1)
 // Primero el sitio de la pantalla nueva; después, lo que comparte con la anterior se desliza hasta él.
 useEffect(()=>{window.scrollTo(0,scrollPositions.current[tab]||0);land()},[tab])
 useEffect(()=>{document.addEventListener('click',mark,true);return()=>document.removeEventListener('click',mark,true)},[])
 useEffect(()=>{const restore=restoreRecordScroll.current;restoreRecordScroll.current=false;if(tab===3&&view===1&&historyFocus){requestAnimationFrame(()=>{const parent=document.getElementById('history-'+historyFocus);if(parent)parent.open=true;const el=historyItem==null?parent:document.getElementById('record-'+historyFocus+'-'+historyItem);if(el){el.open=true;if(!restore)el.scrollIntoView({block:'start'})}})}},[tab,view,historyFocus,historyItem])

 const [remote,R]=useState(false),[historyEdit,HE]=useState(null),[recoveries,REC]=useState([]),[badLocal,BL]=useState(null),[checkpoint,CP]=useState(false)
 const studySound=useRef(null)
 const save=useRef({rev:0,pending:null,inflight:null,busy:false,t:0,conflict:false,serial:0}).current
 const adopt=log=>{save.latest=log;save.capacity=entityRepository?{level:'normal'}:capacityInfo(log);save.serial++;D(log)}
 const [trusted,trustUI]=useState(false),[offline,netUI]=useState(false),[review,reviewUI]=useState(null),[choices,pickUI]=useState({}),[locked,lockUI]=useState(false)
 const [revisions,REV]=useState(null),[revisionPreview,RP]=useState(null)
 const [proposalOpen,PO]=useState(false),[proposalRefreshNeeded,PRN]=useState(null)
 const [unsent,US]=useState(entityRepository?.previous||[]),[sinRed,SR]=useState(!!entityRepository?.offlineAccess?.on)
 const confirmed=rev=>entityRepository.auto?'Al día':'Copia confirmada · revisión '+rev
 const [entityReview,ER]=useState(null),[entityChoices,EC]=useState({}),[entityError,EE]=useState(''),[dayMarks,DAYMARKS]=useState(null)
 // Only visible day's metadata, never download the full diary on navigation.
 // A stale result is discarded; absent metadata is not shown as confirmed.
 useEffect(()=>{
  if(!entityRepository?.windows||!d)return
  const serial=save.serial,ticket=save.dayTicket=(save.dayTicket||0)+1
  const day=tab===5?homeDay:tab===1&&planView===0&&!selected.p?planDate:null
  DAYMARKS(null)
  if(!day||save.localDurable===false)return
  const options=['session','occurrence','activity','day'].map(kind=>({kind,from:day,to:day,order:'date',limit:50,includePayload:false}))
  entityRepository.windows(options).then(result=>{
   if(ticket!==save.dayTicket||serial!==save.serial)return
   const marks={}
   for(const w of result.windows)for(const e of w.rows)marks[entityRef(e.meta.kind,e.meta.key)]=e.status
   DAYMARKS({day,serial,marks})
  }).catch(e=>{if(e.code==='LOCKED')lockAccount()})
 },[d,tab,homeDay,planDate,planView,selected.p,status])
 save.tab=tab
 function network(off){save.offline=off;netUI(off)}
 function setGrant(g){save.grant=g;trustUI(!!g)}
 function lockAccount(){
  save.locked=true;save.conflict=true;clearTimeout(save.t);lockUI(true);S('Vuelve a iniciar sesión en la cuenta original.')
  if(save.grant)save.device?.revoke(save.grant).catch(()=>{})
 }
 function scheduleReplica(log,dirty){
  if(!save.device||!save.base||save.locked)return
  if(!save.grant){
   // A recovered IndexedDB branch can be confirmed after offline permission
   // has been withdrawn. Retain its exact bytes as an archive, but never
   // present that already resolved branch as a new pending draft.
   if(!dirty&&!save.offline&&save.baseVerified&&save.sourceBranch){
    const source=save.sourceBranch
    save.writes=(save.writes||Promise.resolve()).then(()=>save.device.archive(save.uid,source.key,source.token)).then(()=>{if(save.sourceBranch===source)save.sourceBranch=null;return true},()=>false)
   }
   return
  }
  const grant=save.grant,record=deviceRecord(save,log,dirty)
  const ticket=save.ticket=(save.ticket||0)+1
  const job=(save.writes||Promise.resolve()).then(async()=>{
   // A failed queued commit may have generated a token that never reached
   // IndexedDB. Retire only the last *durable* token for this exact branch.
   if(!dirty&&save.durableBranch?.key===save.storage)record.retire.push(save.durableBranch)
   await save.device.commit(grant,record)
   if(dirty&&record.branch)save.durableBranch={key:record.branch.key,token:record.branch.token}
   else if(!dirty)save.durableBranch=null
  })
  save.writes=job.then(()=>{
   if(dirty&&record.branch){
    try{if(localStorage.getItem(record.branch.key)===record.branch.raw)localStorage.removeItem(record.branch.key)}catch{}
   }
   if(ticket===save.ticket&&!save.locked){
    save.deviceFailure=false;save.committed=ticket
    if(dirty&&save.capacity?.level==='full')S('Diario supera el límite · copia local guardada · exporta ahora')
    else if(dirty&&save.offline&&!save.conflict)S('Sin conexión · guardado en dispositivo')
    if(!dirty&&!save.pending&&!save.conflict&&!save.offline)S('Al día')
   }
   return true
  },()=>{
   if(ticket===save.ticket&&!save.locked){save.deviceFailure=true;S(save.capacity?.level==='full'?'Diario supera el límite · exporta ahora':'Copia sin conexión no disponible · exporta ahora')}
   return false
  })
 }
 async function verifySender(operation){
  if(save.writes)await save.writes
  if(save.locked||save.uid!==operation.uid)throw new SyncError(403,'Cuenta distinta')
  if(save.offline){
   const remote=await getLog()
   if(remote.uid!==operation.uid)throw new SyncError(403,'Cuenta distinta')
   network(false)
  }
  if(save.locked||save.uid!==operation.uid)throw new SyncError(403,'Cuenta distinta')
 }
 async function toggleTrust(){
  const prior=save.grant
  if(save.action||save.busy||!prior&&(save.pending||save.conflict||save.offline))return
  if(!confirm(prior?'¿Desactivar el acceso sin conexión en este navegador? Los borradores pendientes seguirán vinculados a su cuenta.':'¿Es un dispositivo personal? Quien tenga acceso a este navegador podrá abrir el diario sin conexión.'))return
  B(true);save.action=true
  try{
   save.device||=deviceStore(await openDevice())
   if(prior){
    // If there are unsent edits, finish a durable journal before revoking.
    // The localStorage emergency copy or a committed IDB branch must survive.
    if(save.pending){
     const latest=clone(save.pending),serial=save.serial,previousTicket=save.ticket,ok=journal(latest,true),ticket=save.ticket
     const persisted=ticket!==previousTicket&&(await save.writes)&&save.committed===ticket
     if(save.serial!==serial||!ok&&!persisted)throw Error('No se pudo guardar el borrador. Descárgalo antes de desactivar el acceso.')
    }
    await save.device.revoke(prior);setGrant(null)
    try{localStorage.setItem('aire-b62-revoke',prior.id)}catch{}
    if(save.offline){save.locked=true;clearTimeout(save.t);lockUI(true)}
    S(save.pending?'Cambios pendientes · acceso sin conexión desactivado':'Acceso sin conexión desactivado');return
   }
   const x=readRemote(await getLog())
   if(x.uid!==save.uid){lockAccount();return}
   if(x.rev!==save.rev)throw Error('Actualiza el diario antes de activar el acceso.')
   await prepareShell()
   // The install may take seconds; recheck identity and revision just before granting.
   const latest=readRemote(await getLog())
   if(latest.uid!==save.uid){lockAccount();return}
   if(save.pending||save.busy||save.locked||latest.rev!==save.rev||x.rev!==save.rev)throw Error('El diario cambió. Vuelve a intentarlo.')
   const grant=await save.device.allow(save.uid,{rev:save.rev,log:save.base,baseVerified:save.baseVerified===true})
   if(save.locked){await save.device.revoke(grant);return}
   save.shellReady=true;setGrant(grant);network(false);S('Al día')
  }catch(e){if([401,403].includes(e.status))lockAccount();else alert(e.message||'No se pudo preparar el acceso sin conexión.')}
  finally{save.action=false;B(false);if(save.pending&&!save.conflict&&!save.offline&&!save.locked){clearTimeout(save.t);save.t=setTimeout(flush,10)}}
 }
 async function syncConflict(manual=false){
  if(save.locked||save.reviewing||!save.pending||save.busy||save.failure!==409)return
  if(running(save.latest)?.timer?.at){S('Pausa el estudio para revisar los cambios');return}
  save.reviewing=true
  try{
   const x=readRemote(await getLog())
   if(x.uid!==save.uid){lockAccount();return}
   if(save.locked||!save.pending||save.busy||save.failure!==409)return
   if(x.rev<=save.rev){S('Revisión sin confirmar · conserva tu borrador');return}
   network(false)
   const common=save.restoreIntent?null:save.superseded?.log||(save.baseVerified?save.base:null)
   const comparison={remote:x,base:common,local:clone(save.pending),serial:save.serial,restore:save.restoreIntent===true}
   const result=reconcile(common,comparison.local,x.diary,{}, {restore:comparison.restore})
   if(!result.conflicts.length&&!running(x.log||x.diary)?.timer?.at&&!running(save.latest)?.timer?.at&&[4,5].includes(save.tab)&&!save.editorOpen&&(save.rebases||0)<2){
    save.rebases=(save.rebases||0)+1
    await applyReview(comparison,result,false)
   }else{
    reviewUI(comparison);pickUI({});S((result.conflicts.length?'Conflicto de versiones':'Cambios compatibles')+(save.lastLocalOK===false&&(!save.grant||save.deviceFailure)?' · sin copia local · exporta ahora':' · revisa Ajustes'))
   }
  }catch(e){
   if([401,403].includes(e.status))lockAccount()
   else S('Conflicto de versiones · vuelve a comprobar la cuenta')
  }finally{save.reviewing=false}
 }
 async function applyReview(snapshot,result,ask=true){
  if(!result.complete||save.locked||save.busy||save.action||!save.pending||running(save.latest)?.timer?.at)return
  if(snapshot.serial!==save.serial){S('El diario cambió · vuelve a comparar');reviewUI(null);return}
  if(ask){
   save.action=true;B(true)
   try{
    const latest=readRemote(await getLog())
    if(latest.uid!==save.uid){lockAccount();return}
    if(latest.rev!==snapshot.remote.rev||snapshot.serial!==save.serial||save.locked){
     reviewUI(null);S('El diario cambió · vuelve a comparar');return
    }
   }catch(e){if([401,403].includes(e.status))lockAccount();else S('Revisión sin confirmar · conserva tu borrador');return}
   finally{save.action=false;B(false)}
  }
  if(ask&&!confirm('¿Aplicar esta selección? Se guardará una copia de tu diario antes de sincronizar.'))return
  const previous=save.latest
  if(!checkpointNow(previous)){S('Conflicto · sin copia local · exporta ahora');return}
  const x=snapshot.remote,next=restoreDiary(result.diary,{now:true})
  const old={rev:save.rev,inflight:save.inflight,pending:save.pending,base:save.base,baseVerified:save.baseVerified,restoreIntent:save.restoreIntent}
  save.rev=x.rev;save.base=clone(x.diary);save.baseVerified=x.baseVerified===true;save.inflight=null;save.pending=equalLog(next,x.log)?null:clone(next);if(!save.pending)save.restoreIntent=false
  if(!stage(next,!!save.pending)){
   Object.assign(save,old);S('Conflicto · sin copia local · exporta ahora');return
  }
  save.conflict=false;save.failure=null;save.superseded=null;reviewUI(null);pickUI({});R(false)
  adopt(next);M(x.message||'');P({});LP({});LU(prior=>libraryResetContext({...prior,exercise:'',opened:''}))
  if(ask&&save.tab!==4)go(5,true)
  S(save.pending?'Guardando…':'Al día')
  if(save.pending){clearTimeout(save.t);save.t=setTimeout(flush,10)}
 }
 async function readConnected(){
  let x,device,stored,grant
  try{device=save.device=deviceStore(await openDevice())}catch{}
  try{
   x=readRemote(await getLog())
  }catch(e){
   if(e.status===426&&onEnlarged){onEnlarged();return}
   if([401,403].includes(e.status)){await device?.observe(null).catch(()=>{});try{localStorage.setItem('aire-b62-auth','!sin-sesion')}catch{}lockAccount();return}
   if(!device||!(e instanceof TypeError||e.status===0))throw e
   stored=await device.snapshot()
   if(!stored?.grant)throw e
   grant=stored.grant;network(true)
   x={uid:stored.uid,rev:stored.head.rev,log:stored.head.log,baseVerified:stored.head.baseVerified===true,diary:restoreDiary(stored.head.log,{now:true})}
  }
  save.loadingUid=x.uid
  if(!stored)try{localStorage.setItem('aire-b62-auth',x.uid)}catch{}
  else{
   let prior
   try{prior=localStorage.getItem('aire-b62-auth')}catch{}
   if(prior&&prior!==x.uid){await device.revoke(grant);lockAccount();return}
  }
  if(!stored&&device){
   try{await device.observe(x.uid);stored=await device.snapshot(x.uid);grant=stored?.grant||null}catch{save.deviceFailure=true}
  }
  if(grant&&!save.offline){
   try{await prepareShell();save.shellReady=true}catch{save.shellReady=false;save.deviceFailure=true}
   // Permission may have been withdrawn in another tab during installation.
   // Reload the authoritative IDB grant and branches before adopting anything.
   try{
    stored=await device.snapshot(x.uid)
    if(stored?.grant?.id!==grant.id){grant=null;save.shellReady=false}
    else grant=stored.grant
   }catch{grant=null;stored=null;save.shellReady=false;save.deviceFailure=true}
  }
  if(save.locked)return
  if(x.rev===0&&stored?.head?.rev===0&&!x.log)x.diary=restoreDiary(stored.head.log,{now:true})
  if(stored?.head?.rev>x.rev)throw Error('La cuenta no ha confirmado la última revisión conocida.')
  setGrant(grant);save.uid=x.uid;save.loadingUid=null;save.rev=x.rev;save.base=clone(x.diary);save.baseVerified=x.baseVerified===true;save.beforeSend=verifySender
  save.storage=draftKey(x.uid,newOperationId());holdDraft(save.storage);M(x.message||'')
  let drafts;try{drafts=scanDrafts(localStorage,x.uid,x,save.storage)}catch{drafts={ok:false,found:[]}}
  const pendingBranches=()=>(stored?.branches||[]).filter(z=>!z.ok||!equalLog(z.log,x.log)||z.inflight&&!equalLog(z.inflight.log,x.log))
  const draft=drafts.found[0],unfinished=drafts.ok&&!await openElsewhere(draft?.key)?unfinishedBranch(drafts.found,pendingBranches(),x):null
  if(unfinished&&grant)try{
   await device.commit(grant,{uid:x.uid,branch:{...unfinished,rev:undefined}})
   const next=await device.snapshot(x.uid)
   if(next?.grant?.id===grant.id){
    stored=next
    // Ya está en el dispositivo; se retira solo si nadie la ha cambiado entretanto.
    if(localStorage.getItem(draft.key)===draft.raw){localStorage.removeItem(unfinished.key);drafts.found=[]}
   }
  }catch{}
  if(save.locked)return
  const branches=pendingBranches()
  if(stored&&!save.offline){
   const completed=stored.branches.filter(z=>!branches.includes(z)).map(({key,token})=>({key,token}))
   if(completed.length&&grant)await device.commit(grant,{uid:x.uid,head:{rev:x.rev,log:x.diary,baseVerified:x.baseVerified===true},retire:completed}).catch(()=>{save.deviceFailure=true})
   else if(completed.length&&x.baseVerified)for(const z of completed)await device.archive(x.uid,z.key,z.token).catch(()=>{})
  }
  if(save.locked)return
  for(const entry of branches){
   const n=drafts.found.findIndex(z=>z.key===entry.key&&z.raw===entry.raw)
   if(n>=0)drafts.found.splice(n,1)
  }
  const found=[...branches,...drafts.found]
  showCheckpoint()
  if(found.length===1&&branches.length===1&&branches[0].ok&&grant&&save.grant?.id===grant.id){
   const z=branches[0],next=restoreDiary(z.log,{now:true})
   save.sourceBranch=z;save.rev=z.rev;save.base=clone(z.base);save.baseVerified=z.baseVerified===true;save.pending=clone(next);save.inflight=z.inflight;save.restoreIntent=z.restoreIntent===true
   adopt(next);S(save.offline?'Sin conexión · guardado en dispositivo':'Borrador recuperado · pendiente')
   if(!save.offline)save.t=setTimeout(flush,50)
   return
  }
  // Sin acceso sin conexión, lo pendiente está solo en este navegador. Si nadie más ha guardado, continúa.
  if(!grant&&unfinished&&found.length===1&&!save.offline){
   const next=restoreDiary(draft.log,{now:true}),old={rev:save.rev,base:save.base}
   save.rev=unfinished.rev;save.base=clone(unfinished.base);save.pending=clone(next);save.inflight=unfinished.rev===draft.rev?draft.inflight:null
   if(checkpointNow(x.diary)&&stage(next,true)){
    if(localStorage.getItem(draft.key)===draft.raw)localStorage.removeItem(draft.key)
    adopt(next);S('Borrador recuperado · pendiente');save.t=setTimeout(flush,50)
    return
   }
   Object.assign(save,old,{pending:null,inflight:null})
  }
  REC(found);adopt(x.diary)
  if(found.length){save.conflict=true;S('Borradores pendientes · revisa Ajustes');return}
  if(save.offline){S('Sin conexión · guardado en dispositivo');return}
  const ok=journal(x.diary,false)
  S(save.deviceFailure?'Copia sin conexión no disponible · exporta ahora':drafts.ok&&ok?'Al día':'Cuenta al día · sin copia local')
 }
 save.hasReview=!!review
 save.editorOpen=!!(draft||newSession||newLibrary||quickMode||historyEdit||routineSave)
 const cpKey=()=>checkpointKey(local?null:save.uid,localKey)
 function journal(log,dirty){
  try{
   if(!local){
    let ok=false
    try{ok=persistConnected(localStorage,save,log,dirty)}catch{}
    save.lastLocalOK=ok;if(ok||!save.staging)scheduleReplica(log,dirty)
    return ok
   }
   const result=writeLocalJournal(localStorage,save,log,dirty);save.localDurable=result.ok;if(result.conflict)save.localConflict=true;return result.ok
  }catch{if(local)save.localDurable=false;return false}
 }
 function stage(log,dirty){save.staging=true;try{return journal(log,dirty)}finally{save.staging=false}}
 function checkpointNow(log){
  try{const ok=saveCheckpoint(localStorage,cpKey(),log,save.rev);if(ok)CP(true);return ok}catch{return false}
 }
 function showCheckpoint(){try{CP(!!loadCheckpoint(localStorage,cpKey()))}catch{CP(false)}}
 async function load(){
  try{
   if(entityRepository){
    const x=await entityRepository.open()
    network(navigator.onLine===false);save.rev=x.revision;save.localDurable=true;save.entityBlocked=x.reviewNeeded===true;save.entityReviewable=x.reviewNeeded===true;adopt(x.diary)
    S(x.reviewNeeded?'Cambios pendientes de revisión':x.recoveredClock?'Reloj recuperado en pausa · cambios pendientes':x.pending?'Cambios guardados · pendientes':confirmed(x.revision));if(entityRepository.offlineAccess?.on)entityRepository.offlineAccess.prepare().catch(()=>{});if(x.reviewNeeded)T(4);else if(x.pending)syncSoon();return
   }
   if(local){
    save.storage=localKey
    const raw=localStorage.getItem(localKey);save.localRaw=raw
    let x=null
    if(raw!=null){
     try{x=JSON.parse(raw);if(!x||!x.log||!Number.isSafeInteger(x.rev)||x.rev< -1||typeof x.dirty!=='boolean'||!validBackup(x.log))throw Error()}catch{BL(raw);S('Memoria local inválida · conserva una copia');return}
    }
    save.rev=x?.rev??-1
    // v8/B5 local storage recorded the link in a separate key; new copies
    // keep the identity inside the same journal. Never infer from a new empty diary.
    save.uid=x?(x.format===1?x.uid??null:localStorage.getItem(storeKey+'-uid')):null
    if(x?.format===1){
     if(x.uid!=null&&(typeof x.uid!=='string'||!x.uid)||x.inflight&&(!save.uid||!revisionOK(save.rev))){BL(raw);S('Vínculo local inválido · conserva una copia');return}
     if(x.inflight){const checked=readJournal(raw,save.uid);if(!checked.ok||!checked.inflight){BL(raw);S('Envío local inválido · conserva una copia');return}save.inflight=checked.inflight}
    }
    let log
    try{log=restoreDiary(x?x.log:fixture,{empty:!x&&!fixture,now:true})}catch{BL(raw);S('Memoria local incompatible · conserva una copia');return}
    if(demo&&!x)log.muted=true;adopt(log);showCheckpoint();S(demo?(fixture?'Prueba con ejemplos':'Prueba local'):x?.dirty?'Cambios locales':'En el dispositivo')
    if(!demo&&location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('/local/sw.js',{scope:'/local/'}).then(()=>navigator.serviceWorker.ready).then(()=>H(true)).catch(()=>H(false))
    return
   }
   await readConnected()
  }catch{S(local?'Error de memoria local':'No se pudo confirmar la cuenta o leer el diario. No se sustituirá.')}
 }
 async function syncEntities(){
  if(!entityRepository||save.busy||save.localDurable===false||save.entityBlocked)return
  if(running(save.latest)?.timer?.at)return alert('Pausa el reloj antes de sincronizar.')
  save.busy=true;B(true);S('Sincronizando…')
  try{
   const x=await entityRepository.sync()
   if(x.status==='confirmed'){save.rev=x.revision;S(confirmed(x.revision))}
   else{save.entityBlocked=true;save.entityReviewable=true;S('Cambios pendientes de revisión');T(4)}
  }catch(e){
   if(e.code==='LOCKED'||[401,403].includes(e.status)){lockAccount();return}
   if(['STALE','BLOCKED','INVALID'].includes(e.code)){save.entityBlocked=true;save.entityReviewable=false;S('Copia pendiente de revisión · exporta ahora')}
   else S('Sin confirmar · cambios guardados en dispositivo')
  }finally{save.busy=false;B(false)}
 }
 // Sincronización sola del almacenamiento por registros: sin avisos ni bloquear la pantalla.
 async function syncQuiet(){
  if(save.locked||save.busy||save.entityBlocked||save.localDurable===false||save.syncing||globalThis.navigator?.onLine===false)return
  save.syncing=true;sending(save);const ticket=save.entityTicket,studying=!!running(save.latest)?.timer?.at
  const show=x=>{if(x?.diary&&ticket===save.entityTicket)adopt(x.diary)}
  try{
   const x=await entityRepository.sync({studying});show(x)
   if(x.status==='conflict'||x.status==='blocked'){save.entityBlocked=true;save.entityReviewable=true;S('Cambios pendientes de revisión')}
   else{save.rev=x.revision;if(ticket===save.entityTicket)S(x.status==='waiting'?'Cambios guardados · pendientes':'Al día')}
  }catch(e){
   show(e)
   if(e.code==='LOCKED'||[401,403].includes(e.status))lockAccount()
   else if(['STALE','BLOCKED','INVALID'].includes(e.code)){save.entityBlocked=true;save.entityReviewable=false;S('Copia pendiente de revisión · exporta ahora')}
   else S('Sin confirmar · cambios guardados en dispositivo')
  }finally{save.syncing=false;if(ticket!==save.entityTicket)syncSoon(!!running(save.latest)?.timer?.at)}
 }
 function syncSoon(clock=false){
  if(!entityRepository?.auto)return
  const wait=globalThis.document?.hidden&&!clock?0:planSend(save,clock);if(wait===null)return
  clearTimeout(save.t);save.t=setTimeout(syncQuiet,wait)
 }
 async function reviewEntities(){
  if(!entityRepository||!save.entityReviewable||save.localDurable===false||save.busy)return
  if(running(save.latest)?.timer?.at)return alert('Pausa el reloj antes de revisar los cambios.')
  save.busy=true;B(true);EE('')
  try{const x=await entityRepository.inspect();ER(x);EC({})}
  catch(e){if(e.code==='LOCKED'||[401,403].includes(e.status))lockAccount();else alert('No se pudo consultar la revisión actual. Se conservan tus cambios.')}
  finally{save.busy=false;B(false)}
 }
 async function applyEntityReview(selection){
  if(!entityReview||save.busy||save.localDurable===false||running(save.latest)?.timer?.at)return
  if(!confirm('¿Confirmar esta selección? La rama anterior se conservará en el archivo de borradores.'))return
  save.busy=true;B(true);EE('')
  try{
   const x=await entityRepository.resolve(entityReview,selection,true)
   adopt(x.diary);save.rev=x.revision;save.localDurable=true;save.entityBlocked=false;save.entityReviewable=false
   ER(null);EC({});P({});configure(null);HE(null);NS(null);HF('');HI(null);go(5,true)
   S(x.pending?'Selección guardada · pendiente de sincronizar':confirmed(x.revision));if(x.pending)syncSoon()
  }catch(e){
   if(e.code==='LOCKED'||[401,403].includes(e.status)){lockAccount();return}
   EE(e.code==='STALE'?'Hay cambios nuevos. Cierra y vuelve a revisar.':'No se completó el cambio. Tu copia y los borradores se conservan.')
  }finally{save.busy=false;B(false)}
 }
 async function refreshEntities(){
  if(!entityRepository||save.busy||save.localDurable===false||save.entityBlocked||running(save.latest))return
  save.busy=true;B(true)
  try{const x=await entityRepository.refresh();PRN(false);R(false);adopt(x.diary);save.rev=x.revision;P({});HF('');HI(null);S(confirmed(x.revision));go(5,true)}
  catch(e){if(e.code==='LOCKED'||[401,403].includes(e.status))lockAccount();else alert('No se pudo actualizar sin afectar tus cambios. Se conserva la copia.')}
  finally{save.busy=false;B(false)}
 }
 // La cuenta se amplió desde otro sitio: se pasa al formato nuevo con lo que aquí queda sin enviar.
 async function formatChanged(){
  if(!onEnlarged||save.entering||save.locked||save.busy||save.action||running(save.latest)?.timer?.at||document.querySelector?.('dialog[open]'))return
  save.entering=true
  try{
   await save.writes
   if(save.locked||save.busy||save.action)return
   // Desde aquí esta pantalla no guarda nada más, salvo que haya que volver a ella.
   const draft=save.pending||save.conflict||save.inflight?{key:save.storage,raw:encodeJournal(save,save.latest,true)}:null
   save.locked=true;clearTimeout(save.t)
   if(!await onEnlarged(draft)){save.locked=false;S('Cambios sin enviar · exporta ahora')}
  }finally{save.entering=false}
 }
 async function flush(){
  if(entityRepository)return entityRepository.auto?syncQuiet():syncEntities()
  if(local||save.locked||save.busy||save.action)return
  if(save.offline&&globalThis.navigator?.onLine===false)return
  if(!save.pending)return
  if(bytes(save.pending)>DIARY_LIMIT){S('Diario supera el límite · exporta ahora');return}
  if(save.conflict&&save.failure===409){if(!save.hasReview)return syncConflict();return}
  clearTimeout(save.t);sending(save)
  await flushConnected(save,{persist:journal,send:o=>sendOperation(fetch,o),status:v=>{if(!save.locked)S(v)}})
  if(save.failure===426)formatChanged()
  if(save.locked)return
  if(save.failure===401||save.failure===403){lockAccount();return}
  if(save.failure===409&&save.pending){
   if(save.reviewing){S('Conflicto de versiones · revisa Ajustes');return}
   await syncConflict()
  }else if(save.failure===0&&save.pending&&save.grant){
   network(true)
   if(await save.writes&&save.pending&&save.offline)S('Sin conexión · guardado en dispositivo')
  }else if(!save.pending){save.rebases=0;network(false)}

 }
 async function recoverDraft(entry){
  if(local||save.action||save.busy||save.pending||running(d)?.timer?.at||!entry.ok||!entry.dirty)return alert('Exporta el borrador y revisa los cambios de este dispositivo antes de recuperar.')
  save.action=true;const serial=save.serial;B(true)
  try{
   const x=save.offline&&entry.replica?{uid:save.uid,rev:save.rev,diary:save.base}:readRemote(await getLog())
   if(save.serial!==serial||save.busy||save.pending||running(save.latest)?.timer?.at)throw Error('El diario cambió mientras se comprobaba la cuenta. Repite la recuperación.')
   if(x.uid!==save.uid){lockAccount();return}
   if(entry.replica?!(await save.device.snapshot(save.uid))?.branches.some(z=>z.key===entry.key&&z.token===entry.token):localStorage.getItem(entry.key)!==entry.raw)throw Error('La cuenta o el borrador cambió.')
   if(save.locked||save.serial!==serial||save.pending)throw Error('Cambios recientes. Vuelve a intentarlo.')
   if(entry.rev>x.rev&&!entry.replica)throw Error('La cuenta aún no ha confirmado esta revisión. Conserva el borrador.')
   const next=restoreDiary(entry.log,{now:true})
   if(!confirm('¿Recuperar este borrador de '+sessionCount(next.sessions.length)+'? La versión actual tendrá un punto recuperable. Las demás copias permanecerán separadas.'))return
   if(!checkpointNow(d))throw Error('No se pudo verificar una copia recuperable. No se aplicaron cambios.')
   const old={rev:save.rev,inflight:save.inflight,pending:save.pending,conflict:save.conflict,base:save.base,baseVerified:save.baseVerified,sourceBranch:save.sourceBranch,restoreIntent:save.restoreIntent}
   save.base=entry.replica?clone(entry.base):clone(x.diary);save.baseVerified=entry.replica?entry.baseVerified===true:entry.rev===x.rev&&x.baseVerified===true;save.sourceBranch=entry.replica?entry:null
   save.rev=entry.rev;save.inflight=entry.inflight;save.pending=clone(next);save.restoreIntent=entry.restoreIntent===true;save.conflict=false
   if(!stage(next,true)){Object.assign(save,old);throw Error('No se pudo guardar el borrador recuperado. No se aplicaron cambios.')}
   REC(rows=>rows.filter(z=>z.key!==entry.key||z.raw!==entry.raw));adopt(next);P({});LP({});LU(prior=>libraryResetContext({...prior,exercise:'',opened:''}));go(5,true);S('Borrador recuperado · pendiente')
   save.action=false;if(!save.offline)await flush()
  }catch(e){if([401,403].includes(e.status))lockAccount();else alert(e.message||'No se pudo recuperar el borrador.')}finally{save.action=false;B(false)}
 }
 async function archiveDraft(entry){
  if(save.busy||save.action||save.pending||save.locked)return
  if(!confirm('¿Archivar esta copia sin aplicarla? Quedará guardada por separado en este navegador.'))return
  B(true);save.action=true
  try{
   if(entry.replica){
    if(!save.device)throw Error()
    await save.device.archive(save.uid,entry.key,entry.token,save.offline?save.grant:null)
   }else{
    const key='aire-b62-archive:'+encodeURIComponent(save.uid)+':'+newOperationId()
    if(localStorage.getItem(entry.key)!==entry.raw)throw Error()
    localStorage.setItem(key,entry.raw)
    if(localStorage.getItem(key)!==entry.raw)throw Error()
    // Keep an exact pointer instead of removing an active tab's key.
    localStorage.setItem(key+':source',entry.key)
    if(localStorage.getItem(key+':source')!==entry.key)throw Error()
   }
   REC(rows=>rows.filter(z=>z.key!==entry.key||z.raw!==entry.raw))
   if(recoveries.length===1&&save.conflict&&!save.pending&&!save.failure){save.conflict=false;S(save.offline?'Sin conexión · guardado en dispositivo':'Al día')}
   S(save.conflict?'Borradores pendientes · revisa Ajustes':'Borrador archivado')
  }catch{alert('La copia ha cambiado o falta espacio. No se ha descartado ningún cambio.')}
  finally{save.action=false;B(false)}
 }
 async function exportArchived(){
  try{
   const stored=await save.device?.snapshot(save.uid),prefix='aire-b62-archive:'+encodeURIComponent(save.uid)+':'
   const rows=(stored?.archived||[]).map(z=>z.raw)
   for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(prefix)&&!k.endsWith(':source'))rows.push(localStorage.getItem(k))}
   if(!rows.length)return alert('No hay borradores archivados en este navegador.')
   rows.forEach((raw,i)=>{let log;try{log=JSON.parse(raw).log}catch{}downloadRaw(log?JSON.stringify(log):raw,'Aire-archivo-'+(i+1)+'-'+today()+'.json')})
  }catch{alert('No se pudieron leer todos los archivos locales.')}
 }
 function finishRecoveryAction(){
  save.action=false;B(false)
  if(save.pending&&!save.conflict&&!save.offline&&!save.locked&&!save.busy){clearTimeout(save.t);save.t=setTimeout(flush,400)}
 }
 async function recoveryQuery(query){
  const x=await withDeadline(async signal=>{
   const r=await fetch('/api/log?'+query,{cache:'no-store',signal})
   if(!r.ok||r.redirected)throw new SyncError(r.redirected?401:r.status,r.status===404?'La revisión ya no está disponible. Actualiza el historial.':'No se pudo consultar la copia.')
   return r.json()
  })
  if(x.uid!==save.uid){lockAccount();throw new SyncError(403,'La cuenta cambió.')}
  if(save.locked)throw new SyncError(403,'Cuenta bloqueada.')
  return x
 }
 async function loadRevisions(){
  if(local||save.locked||save.action||save.busy||save.pending||save.offline||!save.uid)return
  save.action=true;B(true)
  try{const x=checkedHistory(await recoveryQuery('history=1'),save.uid);REV(x);RP(null)}
  catch(e){if([401,403].includes(e.status))lockAccount();else alert(e.message||'No se pudo consultar el historial.')}
  finally{finishRecoveryAction()}
 }
 async function inspectRevision(rev){
  if(local||save.locked||save.action||save.busy||save.pending||save.offline)return
  save.action=true;B(true);RP(null)
  try{RP(await checkedRevision(await recoveryQuery('revision='+rev),save.uid,rev))}
  catch(e){if([401,403].includes(e.status))lockAccount();else alert(e.message||'No se pudo comprobar la revisión.')}
  finally{finishRecoveryAction()}
 }
 function restoreAvailable(){
  return !entityRepository&&!save.locked&&!save.action&&!save.busy&&!save.pending&&!save.inflight&&!save.conflict&&!save.localConflict&&!running(save.latest)&&(!save.offline||local)&&(!save.grant||save.shellReady===true)
 }
 function commitRestore(restored){
  if(save.locked||save.pending||save.busy||save.inflight||save.conflict||save.localConflict||running(save.latest))throw Error('El diario cambió. No se aplicaron cambios.')
  prepare(restored)
  if(!currentDiary(restored))throw Error('La copia preparada no supera la validación.')
  if(!checkpointNow(save.latest))throw Error('No se pudo verificar una copia recuperable. No se aplicaron cambios.')
  const prior=save.restoreIntent
  if(!local)save.restoreIntent=true
  if(!stage(restored,true)){save.restoreIntent=prior;if(save.localConflict)S('Conflicto local · sin copia de estos cambios · exporta ahora');throw Error('No se pudo preparar la restauración. No se aplicaron cambios.')}
  try{download(save.latest,'Aire-antes-de-restaurar-'+today()+'.json')}catch{}
  adopt(restored)
  if(local)S(demo?'Prueba local':'Cambios locales')
  else{save.pending=clone(restored);S('Guardando…');clearTimeout(save.t);save.t=setTimeout(flush,400)}
  RP(null);REV(null);P({});LP({});LU(prior=>libraryResetContext({...prior,exercise:'',opened:''}));go(5,true)
 }
 async function restoreRevision(preview){
  if(!preview?.diary||local||!restoreAvailable())return alert('Finaliza el estudio y resuelve los cambios pendientes antes de restaurar.')
  save.action=true;B(true);const serial=save.serial
  try{
   const fresh=await checkedRevision(await recoveryQuery('revision='+preview.rev),save.uid,preview.rev)
   if(!fresh.diary||fresh.raw!==preview.raw||fresh.digest!==preview.digest)throw Error('La copia cambió o dejó de ser válida. Actualiza el historial.')
   const remote=readRemote(await getLog())
   if(remote.uid!==save.uid){lockAccount();return}
   if(save.locked||save.serial!==serial||remote.rev!==save.rev||fresh.currentRev!==remote.rev)throw Error('La cuenta cambió. Actualiza y vuelve a comprobar la revisión.')
   if(!confirm('¿Restaurar la revisión '+preview.rev+' como una nueva versión de tu diario? Se conservará una copia del estado actual. No se combinarán automáticamente registros de versiones distintas.'))return
   commitRestore(clone(preview.diary))
  }catch(e){if([401,403].includes(e.status))lockAccount();else alert(e.message||'No se pudo restaurar la revisión.')}
  finally{finishRecoveryAction()}
 }
 async function previousAccount(){
  if(local||!save.uid||save.offline||save.locked)return
  B(true)
  try{
   const x=await recoveryQuery('recovery=1')
   if(x.log==null)return alert('Aún no existe una revisión anterior en la cuenta.')
   if(!validBackup(x.log)||!revisionOK(x.rev))throw Error()
   download(x.log,'Aire-revision-'+x.rev+'-'+today()+'.json')
  }catch(e){if([401,403].includes(e.status))lockAccount();else alert('No se pudo comprobar la copia anterior de la cuenta.')}finally{B(false)}
 }
 useEffect(()=>{
  load()
  // Al abrir una sección se cierra su hermana, pero solo si la que se acaba de tocar puede quedarse bajo el dedo.
  const accordion=e=>{
   const el=e.target;if(el?.tagName!=='DETAILS'||!el.open||!el.parentElement)return
   const box=el.closest('dialog')||document.scrollingElement,top=el.getBoundingClientRect().top,moved=()=>el.getBoundingClientRect().top-top
   const stays=()=>{if(moved())box?.scrollBy({top:moved(),behavior:'instant'});return Math.abs(moved())<2}
   for(const x of el.parentElement.children)if(x!==el&&x.tagName==='DETAILS'&&x.open){
    x.classList.add('shut205');if(stays())x.open=false
    x.classList.remove('shut205');stays()
   }
  }
  document.addEventListener('toggle',accordion,true)
  const check=async back=>{
   if(entityRepository?!entityRepository.account||save.syncing||save.localDurable===false:demo||local)return
   if(location.protocol==='file:'||document.hidden)return
   const version=await newVersion();if(!version)return
   W(true)
   if(back&&idle(save,!!document.querySelector?.('dialog[open]'))&&firstTry(version))location.reload()
  }
  async function refresh(){
   if(entityRepository?.checkAccess){
    if(save.locked||!save.latest||save.busy)return
    try{const x=await entityRepository.checkAccess({online:navigator.onLine!==false});network(x.offline)
     if(entityRepository.auto&&!x.offline&&x.pending){syncSoon();return}
     const now=running(save.latest)
     if(entityRepository.auto&&x.changed&&canAdopt(save,{open:!!document.querySelector?.('dialog[open]'),typing:['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName),running:!!now?.timer?.at})){
      const ticket=save.entityTicket,y=await entityRepository.refresh();if(ticket!==save.entityTicket)return
      save.rev=y.revision;adopt(y.diary);R(false);S('Al día')
      if(save.tab===0&&running(y.diary)?.sessionId!==now?.sessionId){TR([]);scrollPositions.current[5]=0;T(5);window.scrollTo(0,0)}
      return
     }
     if(!x.offline)R(x.changed&&!x.pending)}
    catch(e){if(e.code==='LOCKED'||[401,403,409].includes(e.status))lockAccount();else if(e.name==='TypeError')network(true)}
    return
   }
   if(local||save.locked||!save.uid)return
   try{
    const x=readRemote(await getLog())
    if(x.uid!==save.uid){lockAccount();return}
    if(save.locked)return
    if(save.grant&&save.device){
     const current=await save.device.observe(x.uid)
     if(save.locked)return
     if(current?.id!==save.grant?.id)setGrant(null)
    }
    const wasOffline=save.offline;network(false)
    if(save.pending&&!save.busy&&!save.action){await flush();return}
    if(!save.busy&&!save.pending&&!save.conflict&&x.rev>save.rev){
     if(save.grant)await save.device.commit(save.grant,{uid:x.uid,head:{rev:x.rev,log:x.diary,baseVerified:x.baseVerified===true}})
     const now=running(save.latest),box=document.activeElement?.tagName
     if(canAdopt(save,{open:!!document.querySelector?.('dialog[open]'),typing:['INPUT','TEXTAREA','SELECT'].includes(box),running:!!now?.timer?.at})){
      save.rev=x.rev;save.base=clone(x.diary);save.baseVerified=x.baseVerified===true;save.sourceBranch=null;save.superseded=null;save.rebases=0
      adopt(x.diary);R(false)
      const ok=journal(x.diary,false)
      // El estudio abierto aquí terminó o se cambió en el otro dispositivo.
      if(save.tab===0&&running(x.diary)?.sessionId!==now?.sessionId){TR([]);scrollPositions.current[5]=0;T(5);window.scrollTo(0,0)}
      S(ok?'Al día':'Cuenta al día · sin copia local')
     }else{R(true);S('Cambios disponibles en la cuenta')}
    }else if(wasOffline&&!save.pending&&!save.conflict)S('Al día')
    if(wasOffline&&save.grant&&!save.shellReady&&!save.locked){
     const prior=save.grant
     try{
      await prepareShell()
      const current=await save.device.snapshot(save.uid)
      if(!save.locked&&save.grant?.id===prior.id&&current?.grant?.id===prior.id){save.shellReady=true;if(!save.pending&&!save.conflict)S('Al día')}
      else{save.shellReady=false;if(save.grant?.id===prior.id)setGrant(null)}
     }
     catch{save.shellReady=false}
    }
   }catch(e){if(e.status===426)formatChanged();else if([401,403].includes(e.status))lockAccount();else if(save.grant&&(e instanceof TypeError||e.status===0))disconnect()}
  }
  function disconnect(){
   if(entityRepository){network(true);return}
   if(local||!save.grant||save.locked)return
   network(true)
   if(!save.pending&&!save.conflict)S(save.deviceFailure?'Sin conexión · exporta ahora':'Sin conexión · guardado en dispositivo')
  }
  check();const visibility=()=>{if(document.hidden)setTimeout(flush,0);else{check(true);refresh()}}
  const storage=e=>{if(!local&&(save.uid||save.loadingUid)&&e.newValue){try{if(e.key==='aire-b62-revoke'&&e.newValue===save.grant?.id){setGrant(null);if(save.offline)lockAccount();return}if(e.key==='aire-b62-auth'&&e.newValue!==(save.uid||save.loadingUid)){lockAccount();return}const x=JSON.parse(e.newValue);if(x.uid===save.uid&&x.dirty===false&&x.rev>save.rev&&!save.pending&&!save.busy)R(true)}catch{}}}
  const exit=e=>{
   if(save.locked)return
   if(local?save.localDurable===false:save.pending&&save.lastLocalOK===false&&(!save.grant||save.deviceFailure||save.committed!==save.ticket)){e.preventDefault();e.returnValue=''}
  }
  window.addEventListener('beforeunload',exit)
  window.addEventListener('storage',storage);window.addEventListener('online',refresh);window.addEventListener('offline',disconnect);window.addEventListener('pageshow',refresh);document.addEventListener('visibilitychange',visibility)
  return ()=>{window.removeEventListener('beforeunload',exit);document.removeEventListener('toggle',accordion,true);window.removeEventListener('storage',storage);window.removeEventListener('online',refresh);window.removeEventListener('offline',disconnect);window.removeEventListener('pageshow',refresh);document.removeEventListener('visibilitychange',visibility)}
 },[])
 function update(clock){
  clock=clock===true
  if(save.locked)return
  if(save.failure===409)reviewUI(null)
  prepare(d);
  if(entityRepository){
   const ticket=save.entityTicket=(save.entityTicket||0)+1
   // Capture immediately; later UI changes must never mutate an in-flight command.
   save.localDurable=false
   const job=entityRepository.commit(d)
   adopt({...d});S('Guardando en dispositivo…')
   job.then(x=>{
    if(ticket!==save.entityTicket)return
    save.localDurable=true;if(x.diary)adopt(x.diary)
    S(x.status==='confirmed'?confirmed(x.revision):'Cambios guardados · pendientes');syncSoon(clock)
   },e=>{
    if(ticket!==save.entityTicket)return
    if(e.code==='LOCKED'||[401,403].includes(e.status)){lockAccount();return}
    save.entityBlocked=true;save.entityReviewable=false;S('Sin copia de estos cambios · exporta ahora')
   })
   return
  }
  adopt({...d})
  if(local){const ok=journal(d,true);if(save.capacity.level==='full'){S('Diario supera el límite · exporta ahora');return}S(ok?demo?'Prueba local':'Cambios locales':save.localConflict?'Conflicto local · sin copia de estos cambios · exporta ahora':'Sin espacio local · exporta ahora');return}
  save.pending=clone(d)
  const ok=journal(d,true)
  if(save.capacity.level==='full'){clearTimeout(save.t);S('Diario supera el límite · exporta ahora');return}
  if(!clock||!ok||save.conflict)S(save.conflict?(ok?'Conflicto de versiones · conserva tu borrador':'Conflicto de versiones · sin copia local · exporta ahora'):ok?'Guardando…':'Sin espacio local · guardando en cuenta')
  if(save.offline&&globalThis.navigator?.onLine===false){clearTimeout(save.t);save.due=0;return}
  // Al ocultar Aire, el iPhone puede detenerla enseguida: la pausa se envía sin esperar.
  if(globalThis.document?.hidden&&!clock){flush();return}
  const wait=planSend(save,clock);if(wait===null)return
  clearTimeout(save.t);save.t=setTimeout(flush,wait)
 }
 function change(o,k,v){o[k]=v;update()}
 function go(i,reset=false,contextual=false){
  if(!contextual){TR([]);restoreRecordScroll.current=false}
  scrollPositions.current[tab]=window.scrollY;if(reset)scrollPositions.current[i]=0;
  if(tab===0&&i!==0&&running(d)?.timer.at){freeze(running(d));update()}
  T(i);if(reset)window.scrollTo(0,0)
 }
function fields(o,keys,cb=update){return <div className="grid">{keys.split(' ').map(k=><label key={k}>{labels[k]}{['goal','note','correction','task','checkup','cue'].includes(k)?<textarea value={o[k]??''} onChange={e=>{o[k]=e.target.value;cb()}}/>:<input value={o[k]??''} type={k==='date'?'date':isnum(k)?'number':'text'} inputMode={isnum(k)?'numeric':undefined} onChange={e=>{let v=e.target.value;if(k==='date'&&!validDay(v))return;if(isnum(k)&&v!==''&&(+v<0||+v>(['quality','control'].includes(k)?5:['before','after','next','effort'].includes(k)?10:99999)||(['quality','control'].includes(k)&&+v===0)))return;if(k==='min'&&o.autoMin)o.autoMin=false;if(k==='play'&&o.autoPlay)o.autoPlay=false;if(k==='rest'&&o.autoRestValue)o.autoRestValue=false;o[k]=v;if(k==='date'&&o.type&&v>today())o.future=true;cb()}}/>}</label>)}</div>}
async function restoreCopy(file){
 if(!file)return
 if(save.busy||save.syncing||save.entityBlocked||save.localDurable===false||save.locked||offline||running(save.latest))return alert('Finaliza el estudio y espera a que se resuelva el guardado antes de restaurar.')
 if(file.size>64*1024*1024)return alert('El archivo supera 64 MB. No se aplicaron cambios.')
 save.busy=true;B(true)
 try{
  const copy=await entityRepository.readCopy(await file.text())
  if(!confirm('¿Restaurar '+sessionCount(copy.sessions)+' y '+many(copy.activities,'actividad','actividades')+'? Reemplaza el diario actual, que se descarga antes y se conserva en la cuenta.'))return
  try{download(save.latest,'Aire-antes-de-restaurar-'+today()+'.json')}catch{}
  const x=await copy.apply((n,all)=>S('Restaurando… '+Math.round(n/all*100)+' %'))
  adopt(x.diary);save.rev=x.revision;P({});LP({});HF('');HI(null);LU(prior=>libraryResetContext({...prior,exercise:'',opened:''}));S(confirmed(x.revision));go(5,true)
 }catch(e){if(e.code==='LOCKED'||[401,403].includes(e.status))lockAccount();else{S('Copia sin restaurar');alert((e.code==='STALE'?'Hay cambios sin sincronizar. Espera a que indique «Al día».':e.message||'Copia inválida.')+' No se aplicaron cambios.')}}
 finally{save.busy=false;B(false)}
}
async function toggleOffline(){
 if(!confirm(sinRed?'¿Desactivar el acceso sin conexión en este navegador?':'¿Es un dispositivo personal? Quien tenga acceso a este navegador podrá abrir el diario sin conexión.'))return
 B(true);try{await entityRepository.offlineAccess.set(!sinRed);SR(!sinRed)}catch(e){alert(e.message||'No se pudo preparar el acceso sin conexión.')}finally{B(false)}
}
function restoreFile(file){
 if(!file||!restoreAvailable())return alert('Finaliza el estudio y espera a que se resuelva el guardado antes de restaurar.')
 if(file.size>DIARY_LIMIT)return alert('La copia supera el límite de almacenamiento. Conserva el archivo original.')
 save.action=true;const serial=save.serial;B(true)
 file.text().then(async raw=>{
  const log=JSON.parse(raw),restored=restoreDiary(log,{now:true})
  if(!local){
   const remote=readRemote(await getLog())
   if(remote.uid!==save.uid){lockAccount();return}
   if(remote.rev!==save.rev)throw Error('La cuenta cambió. Actualiza antes de restaurar.')
  }
  if(save.locked||save.serial!==serial||save.pending||save.busy||save.inflight||save.conflict||save.localConflict||running(save.latest))throw Error('Hay cambios pendientes o estudio activo.')
  if(!confirm('¿Restaurar '+sessionCount(restored.sessions.length)+' y '+many(restored.ensayos.length,'actividad','actividades')+'? Reemplaza el diario actual tras comprobar un punto recuperable.'))return
  commitRestore(restored)
 }).catch(e=>{if(!local&&[401,403].includes(e.status))lockAccount();else alert((e.message||'Copia inválida.')+' No se aplicaron cambios.')}).finally(finishRecoveryAction)
}

 if(locked)return <Opening>{said('El acceso a este diario está bloqueado. Vuelve a entrar con la cuenta original.')}<div className="coverGo">{again('Volver a comprobar la cuenta')}</div></Opening>
 if(!d)return status==='Cargando…'?<Opening waiting>{waiting}</Opening>:<Opening>{said(status)}<div className="coverGo">{again()}{badLocal!=null?<><button className="also205" onClick={()=>downloadRaw(badLocal,'Aire-memoria-local-recuperacion-'+today()+'.json')}>Descargar memoria sin modificar</button>{oversizedMemory(badLocal)&&<button className="also205" onClick={()=>download(oversizedMemory(badLocal),'Aire-diario-completo-'+today()+'.json')}>Descargar diario completo</button>}</>:!local&&<a className="also205" href="/local/aire.html">Abrir versión local</a>}</div></Opening>
 if(proposalRefreshNeeded)return <Opening><h1>{proposalRefreshNeeded==='applied'?'Propuesta confirmada en la cuenta':'Resultado pendiente de comprobar'}</h1><p>Actualiza la copia de este dispositivo antes de seguir editando. Podrás consultar el estado de la propuesta en Planificación. Tu copia local no se ha sustituido.</p><div className="coverGo"><button className="go" disabled={busy} onClick={refreshEntities}><span className="disc"><RotateCw/></span><span>Actualizar copia confirmada</span></button><button className="also205" onClick={()=>download(d)}>Descargar copia local</button></div></Opening>
 const active=running(d),studyInfo=startInfo(d,active?.pid||d.chosen),studyEntry=studyInfo.error?null:studyInfo.entry,studyP=studyEntry?.p,studyC=studyEntry?.c
 const selectedEntry=findPlan(d,selected.p),c=selectedEntry?selectedEntry.c:d.cycles.find(x=>x.id===selected.c)||d.cycles[0],p=selectedEntry?.p
 const all=planEntries(d),libraryTargets=all.filter(({p})=>!d.sessions.some(s=>s.pid===p.id)),{entry:destination,group:destGroup}=libraryDestination(libraryTargets,libraryPick)
 const dest=destination?.p,destC=destination?.c
 const previous=logs(d.sessions),evo=tab===3?projection(d,evoFilter,today()):null
 const select=(a,b,g)=>{if(tab===1&&!selected.p&&b)planScroll.current=window.scrollY;P({c:a?.id??null,p:b?.id,g:g??0});if(b&&g!=null)LP({p:b.id,g})}
 // Context links restore the exact origin; ordinary tab navigation starts a new journey.
 function capture(){return {tab,pid:studyP?.id,homeDay,planDate,planView,selected:{...selected},view,evoFilter:{...evoFilter},evoSecond:{...evoSecond},historyFocus,historyItem,historyDay,scroll:window.scrollY}}
 function available(r){
  if(r.tab===0)return !!r.pid&&((active?.pid===r.pid&&!active.done)||(!active&&d.chosen===r.pid&&!startInfo(d,r.pid).error))
  if(r.tab===1&&r.selected?.p)return !!findPlan(d,r.selected.p)
  if(r.tab===3&&r.historyFocus)return d.sessions.some(s=>s.done&&evidenceKey(d,s)===r.historyFocus)
  return true
 }
 const returnRoute=previousRoute(trail,available).destination
 function applyRoute(r,restore=false){
  restoreRecordScroll.current=restore
  if(r.tab===5)HD(r.homeDay)
  if(r.tab===1){PD(r.planDate);PV(r.planView);P(r.selected||{})}
  if(r.tab===3){V(r.view);EF(r.evoFilter);ES(r.evoSecond);HF(r.historyFocus);HI(r.historyItem);HY(r.historyDay)}
  go(r.tab,true,true);scrollPositions.current[r.tab]=r.scroll||0
  requestAnimationFrame(()=>window.scrollTo(0,r.scroll||0))
 }
 function travel(i,patch={}){
  const current=capture(),target={...current,...patch,tab:i,scroll:0}
  const next=followRoute(trail,current,target);TR(next.trail);applyRoute(next.destination,next.destination!==target)
 }
 function contextBack(fallback=5){
  const next=previousRoute(trail,available);TR(next.trail)
  if(next.destination)applyRoute(next.destination,true)
  else go(fallback,false,true)
 }
 function planDay(day){
  const date=validDay(day)?day:today()
  travel(1,{planDate:date,planView:0,selected:{c:c?.id??null}})
 }
 function openPlan(pid){
  const entry=findPlan(d,pid)
  if(!entry)return alert('No se encuentra la sesión. Puedes consultar su registro en Evolución.')
  const o=occurrenceFor(d,pid)
  const target={selected:{c:entry.c?.id??null,p:pid,g:0},planDate:o?.date||planDate,planView:tab===1?planView:0}
  travel(1,target)
 }
 function backPlan(){
  if(returnRoute)return contextBack(1)
  P({c:c?.id??null});requestAnimationFrame(()=>window.scrollTo(0,planScroll.current))
 }
 const historyKey=s=>evidenceKey(d,s)
 const targetHistory=tab===3&&view===1&&historyFocus?d.sessions.find(s=>s.done&&historyKey(s)===historyFocus):null
 const filteredHistory=evo?[...new Set([...(targetHistory?[targetHistory]:[]),...evo.sessions.slice().sort((a,b)=>b.date.localeCompare(a.date)),...(evoFilter.period==='all'?d.sessions.filter(s=>s.done&&!validDay(s.date)&&cycleMatches(d,s.cid,evoFilter.cycle)&&s.items.some(b=>matchesExercise(b,evoFilter,d))):[])])]:[]
 function history(s,j=null){
  if(!s)return
  if(!s.done)return start(s.pid)
  travel(3,{view:1,historyFocus:historyKey(s),historyItem:j})
 }
 function finishStudy(s){
  const remaining=afterFinish(trail)
  TR(remaining.length?remaining:[{...capture(),tab:5,homeDay:s.date,scroll:0}])
  applyRoute({...capture(),tab:3,view:1,historyFocus:historyKey(s),historyItem:null,scroll:0})
 }
 function exerciseEvolution(b){travel(3,{evoFilter:{...filterDefaults(),period:'all',exercise:exKey(b)},historyFocus:'',historyItem:null,view:0})}
 function manage(day){travel(3,{historyDay:day,historyFocus:'',historyItem:null,view:2})}
 function create(day=null,cycleOverride=undefined,source=''){NS({day:day||'',cycle:cycleOverride===undefined?(planView===1?c?.id:null):cycleOverride,source})}
 function resumeNow(id){
  if(save.locked||save.entityBlocked||save.localConflict)return alert('Revisa el guardado antes de reanudar.')
  try{
   const current=resumeClock(d,id)
   enableStudySound(d,studySound);update();travel(0,{pid:current.pid})
  }catch(e){alert(e.message)}
 }
 function startNow(pid){
  if(save.locked||save.entityBlocked||save.localConflict)return alert('Revisa el guardado antes de iniciar una sesión.')
  try{
   const existing=running(d)
   startToday(d,pid)
   enableStudySound(d,studySound)
   if(!existing)update()
   travel(0,{pid})
  }catch(e){alert(e.message)}
 }
 function start(pid){
  if(active&&active.pid!==pid){if(confirm('Hay una sesión abierta. ¿Quieres continuarla?'))start(active.pid);return}
  const info=startInfo(d,pid)
  if(info.error)return alert(info.error)
  if(!active&&info.o&&info.o.date!==today()&&!confirm('Esta sesión está programada para '+dateText(info.o.date)+'. ¿Realizarla hoy? La fecha prevista se conservará.'))return
  if(!active&&d.chosen!==pid){d.chosen=pid;update()}
  travel(0,{pid})
 }
 function choose(a,b){start(b.id)}
 // Plan y Entrenador abren la misma bandeja: comparten cuándo no se puede.
 const proposalsClosed=()=>busy||save.busy||save.entityBlocked||!!active
 const here=destinationAt(tab,view),quickDay=tab===5?homeDay:tab==='estudio'?today():planDate
 // Un solo camino para la barra, «Todas» y los accesos: abrir Estudio con una sesión en marcha vuelve a ella, en pausa.
 function visit(id){
  const x=navTarget(id),next=viewFor(x,view)
  // La pantalla nueva entra por el lado que le corresponde en la barra.
  const at=k=>everywhere.findIndex(y=>y.id===k);DR(at(id)<at(here)?-1:1)
  if(id==='estudio'&&active)return start(active.pid)
  if(id==='plan'&&tab===1){TR([]);P({c:c?.id??null});requestAnimationFrame(()=>window.scrollTo(0,planScroll.current));return}
  if(id==='metodos'&&tab!==2){LP({p:'new',g:0});LU(libraryLeave)}
  // Diario y Evolución son vistas de la misma pantalla: al cambiar de una a otra se empieza arriba.
  const list=id==='diario'&&here==='diario'&&!!historyFocus
  if(next!=null||list){HF('');HI(null);if(next!=null)V(next)}
  go(x.tab,next!=null||list)
 }
 function quick(mode){
  if(active){if(confirm('Hay una sesión abierta. ¿Quieres continuarla?'))start(active.pid);return}
  if(mode&&typeof mode==='object'){const e=addPlan(d,mode,null);QM('');update();start(e.p.id);return}
  QM(mode)
 }
 function free(b){
  if(active){if(confirm('Hay una sesión abierta. ¿Quieres continuarla?'))start(active.pid);return}
  // Llega un ejercicio desde Biblioteca o una sesión ya compuesta.
  const e=addPlan(d,b.items?b:{title:'Estudio libre',items:[{...b,group:0}],groups:[{title:'',pause:0}]},null)
  QM('');update();start(e.p.id)
 }
 function backup(){download(d)}
 async function transfer(push){
  if(busy||save.action||save.busy||running(d)?.timer?.at)return
  if(save.localConflict)return alert('Otra pestaña cambió el diario local. Exporta tus cambios antes de volver a cargar.')
  if(!push&&save.pending&&!save.conflict)return alert('Espera a que termine el guardado o descarga una copia desde Ajustes.')
  save.action=true;const serial=save.serial;B(true)
  try{
   const x=readRemote(await getLog())
   if(save.serial!==serial||save.busy||running(save.latest)?.timer?.at)throw Error('El diario cambió mientras se comprobaba la cuenta. Repite la acción.')
   if(!local&&save.uid&&x.uid!==save.uid){lockAccount();return}
   if(save.uid&&x.uid!==save.uid)throw Error('La cuenta es distinta. Se conserva este diario sin enviar ni reemplazar.')
   if(push){
    if(!local||!save.uid||!revisionOK(save.rev))throw Error('Primero vincula tu cuenta. Exporta la copia local si aún no la tienes vinculada.')
    if(x.rev!==save.rev&&!save.inflight)throw Error('Las versiones no coinciden. Exporta tu diario antes de revisar la cuenta.')
    if(!currentDiary(d))throw Error('Diario inválido o demasiado grande. Exporta una copia.')
    if(!confirm('¿Enviar este diario a la cuenta vinculada?'))return
    if(!save.inflight)save.inflight={uid:save.uid,rev:save.rev,operationId:newOperationId(),log:clone(d)}
    if(!journal(d,true))throw Error('No se pudo guardar el envío pendiente. Exporta el diario.')
    const ack=await sendOperation(fetch,save.inflight)
    if(ack.latestRev!==ack.rev)throw Error('La cuenta tiene una revisión posterior. Conserva tu diario local.')
    const latest=save.latest||d,same=equalLog(latest,save.inflight.log)
    save.rev=ack.rev;save.inflight=null;const ok=journal(latest,!same)
    S(ok?same?'Sincronizado':'Cambios locales · pendientes':same?'Cuenta al día · sin copia local':'Cambios posteriores sin copia local · exporta ahora')
   }else{
    if(!confirm('¿Usar la versión de la cuenta? Se verificará una copia recuperable del diario actual antes de sustituirlo.'))return
    if(!checkpointNow(d))throw Error('No se pudo verificar una copia recuperable. No se sustituyó el diario.')
    const old={rev:save.rev,uid:save.uid,inflight:save.inflight,pending:save.pending,conflict:save.conflict,restoreIntent:save.restoreIntent}
    save.rev=x.rev;save.uid=x.uid;save.inflight=null;save.pending=null;save.restoreIntent=false
    if(!stage(x.diary,false)){Object.assign(save,old);throw Error('No se pudo guardar la versión de la cuenta. No se sustituyó el diario.')}
    try{backup()}catch{}save.base=clone(x.diary);save.baseVerified=x.baseVerified===true;save.failure=null;save.superseded=null;reviewUI(null);save.conflict=false;R(false);adopt(x.diary);M(x.message||'');S(local?'Sincronizado':'Al día');P({});LP({});LU(prior=>libraryResetContext({...prior,exercise:'',opened:''}));go(5,true);showCheckpoint()
   }
  }catch(e){if(!local&&[401,403].includes(e.status)){lockAccount();return}if(save.localConflict)S('Conflicto local · sin copia de estos cambios · exporta ahora');else if(push&&save.inflight)S(save.localDurable?'Envío pendiente · conserva tu copia':'Envío pendiente · sin copia local · exporta ahora');alert(e.message||'No se pudo sincronizar. Conserva la copia local.')}finally{save.action=false;B(false)}
 }

async function legacy(file){
if(!file)return
try{
let x=JSON.parse(await file.text())
if(x.version!==1||!x.data)throw Error()
let rows=Object.values(x.data).filter(a=>a.done).map((a,i)=>{
let b=startLegacy({title:'Registro anterior '+(i+1),items:a.blocks.map((z,j)=>({...item(j),...z.p,method:z.p.ref||categories[j],attempt:z.p.tries}))})
return {...b,date:a.date||'',before:a.before,after:a.after,next:a.next,note:a.note,done:true,results:a.blocks.map(z=>({...z.r,attempt:z.r.tries,effort:z.r.eff,quality:z.r.sound,control:z.r.ease,sets:[]}))}
})
if(!rows.length)return alert('No hay sesiones completadas.')
if(confirm('¿Añadir '+rows.length+' sesiones del diario anterior como archivo independiente?')){d.legacy=rows;update()}
}catch{alert('Selecciona la copia JSON de tu diario anterior')}}
async function copy(txt){X(txt);try{await navigator.clipboard.writeText(txt);alert('Resumen copiado')}catch{alert('Selecciona el texto del resumen para copiarlo.')}}
 function add(x){DM('plan');DP(null);configure(cleanCatalogueExercise(x))}
 function libraryStudy(x){if(active){if(confirm('Hay una sesión abierta. ¿Quieres continuarla?'))start(active.pid);return}DM('study');DP(null);configure(cleanCatalogueExercise(x))}
 function libraryVariant(x){DM('variant');DP(exKey(x));configure({...cleanCatalogueExercise(x),variant:x.variant?x.variant+' · variante personal':'Mi variante'})}
 function libraryNew(){NL(true)}
 function openExercise(b){
  if(tab!==2)LP({p:'new',g:0})
  LU(prior=>libraryPush(tab===2?prior:libraryLeave(prior),exerciseTarget(exKey(b)),tab===2?prior.returnTab:tab));go(2,true,true)
 }
 function leaveLibrary(i){LU(libraryLeave);go(i,false,true)}
 function browseLibrary(a,b,g){
  select(a,b,g);LU(prior=>({...libraryLeave(prior),tab:1,opened:'',exercise:'',returnTab:1}));go(2,true,true)
 }
 function saveLibraryDraft(x){
  if(draftMode==='plan')return insert(x)
  if(draftMode==='study'){configure(null);return free(x)}
  try{const b=savePersonalExercise(d,x,draftMode==='variant'?draftParent:null);configure(null);update();openExercise(b)}catch(e){alert(e.message)}
 }
 function insert(x){
  const entry=destination||addPlan(d,{title:'Nueva sesión',items:[]},null)
  const target=entry.p,g=target.groups[destGroup]?destGroup:0
  configure(null);target.items.push({...clone(x),slotId:id(),revision:1,group:g});sortItems(target);select(entry.c,target,g);update();go(1,true)
 }
 const decision=review?reconcile(review.base,review.local,review.remote.diary,choices,{restore:review.restore}):null
 const warn=status.includes('exporta ahora')||save.entityBlocked||save.conflict||save.localConflict||status.includes('espacio')||status.includes('sin copia local')||status.includes('sin copia de estos cambios')||status.startsWith('Diario')||status.includes('Cuenta cambió')
 return <CatalogProvider value={{d,openExercise,browseLibrary}}><main className={tab===0?'shell81 studying81':'shell81'} style={{'--dir':dir}}><div inert={busy||undefined}><header>
 <Brand>Aire</Brand>
 {tab!==0&&<><MainNav current={here} visit={visit}>{destinations.map(x=><button key={x.id} aria-label={x.name} aria-current={here===x.id?'page':undefined} className={here===x.id?'sel':''} onClick={()=>visit(x.id)}><NavIcon id={x.id}/><span data-label={x.label}>{x.label}</span></button>)}</MainNav><nav className="navProfile184" aria-label="Cuenta y ajustes"><button aria-current={here==='ajustes'?'page':undefined} className={here==='ajustes'?'sel':''} onClick={()=>visit('ajustes')}><NavIcon id="ajustes"/><span data-label="Ajustes">Ajustes</span></button></nav></>}
 <button className="status" onClick={()=>entityRepository&&!save.entityBlocked&&save.localDurable!==false?syncEntities():local||warn||offline?go(4):save.pending?flush():go(4)}>{local&&!entityRepository?.account?<HardDrive size={17}/>:save.pending||warn||offline?<CloudOff size={17}/>:<CloudCheck size={18}/>} {status}</button></header>
 {remote&&!save.conflict&&<section className="notice205">Hay cambios de otro dispositivo.<button disabled={busy||save.busy||!!save.pending||!!active?.timer.at||!!entityRepository&&!!active} onClick={()=>entityRepository?refreshEntities():location.reload()}>Cargar cambios guardados</button></section>}
 {newer&&<section className="notice205">Hay una actualización disponible.<button disabled={busy||save.busy||!!save.pending||!!active?.timer.at||save.localConflict||save.localDurable===false} onClick={()=>location.reload()}>Actualizar Aire</button></section>}
 {warn&&!(tab===4&&review)&&<section className="notice205"><b>{status}</b><p>Guarda la copia de este dispositivo antes de seguir.</p><button onClick={backup}>Descargar copia</button>{save.conflict&&<button onClick={()=>go(4,true)}>Revisar copias y conflicto</button>}</section>}
 {save.capacity?.level!=='normal'&&save.capacity?.level!=='full'&&tab!==4&&tab!==0&&<section className="capacity63 notice63 notice205"><div><b>Capacidad del diario · {save.capacity.percent}%</b><p>{save.capacity.level==='urgent'?'Queda poco espacio. Descarga una copia completa.':'Se acerca el límite actual de almacenamiento.'}</p></div><button onClick={()=>go(4,true)}>Ver almacenamiento</button></section>}
 {unsent.length>0&&tab!==4&&tab!==0&&<section className="notice205">Hay cambios anteriores sin incorporar.<button onClick={()=>go(4,true)}>Revisar</button></section>}
 {entityRepository&&offline&&<section className="notice205"><b>Sin conexión</b><p>Los cambios se conservan en este dispositivo. {entityRepository.auto?'Se enviarán solos al volver la conexión.':'Sincronízalos cuando vuelva la conexión.'}</p></section>}
 {tab!==0&&tab!==5&&active&&<ResumeStudy s={active} resume={start}/>}
 {tab===5&&<Home adaptDisabled={!!(save.locked||save.entityBlocked||busy)} resumeNow={resumeNow} update={update} startNow={startNow} d={d} day={homeDay} setDay={HD} syncMarks={dayMarks?.serial===save.serial&&dayMarks.day===homeDay?dayMarks.marks:null} {...{openPlan,start,history,planDay,quick,manage}}/>}
 {tab===0&&(studyP?<Study studySound={studySound} key={studyP.id} d={d} c={studyC} p={studyP} occurrence={occurrenceFor(d,studyP.id)} onFinished={finishStudy} onLeave={()=>contextBack(5)} returnLabel={sectionLabel(returnRoute?.tab??5,returnRoute?.view)} {...{update,fields,desc,go,copy,report,change,exerciseEvolution}} editPlan={()=>openPlan(studyP.id)}/>:<section><h2>Sin sesión seleccionada</h2><button onClick={()=>contextBack(5)}>Volver</button></section>)}
 {tab==='estudio'&&<StudyEntry active={active} startNow={active?null:startNow} {...{d,start,openPlan,history,planDay,quick}}/>}
 {tab==='entrenador'&&<Coach active={!!active} day={planDate} setDay={PD} proposals={entityRepository?.listProposals?()=>PO(true):null} proposalsDisabled={proposalsClosed()} {...{d,update,planDay,visit}}/>}
 {tab==='herramientas'&&<Tools visit={visit}/>}
 {tab===1&&<>{!p&&<>{returnRoute&&<ContextBack route={returnRoute} onBack={()=>contextBack(5)}/>}<div className="row planHead200"><h1>Planificación</h1>{planView!==0&&<button className="soft" onClick={()=>create(null)}><Plus size={18}/>Sesión</button>}</div><Tabs values={['Calendario','Ciclos','Rutinas']} index={planView} set={i=>{TR([]);PV(i)}}/></>}
 {p||planView!==0?<Plan key={p?.id||'cycle-'+planView} d={d} c={p?c:c||d.cycles[0]} p={p} {...{select,go,update,fields,msg,choose,planDay,create,quick}} view={planView===2?1:0} back={backPlan} initialDay={planDate} history={history} backLabel={returnRoute?sectionLabel(returnRoute.tab,returnRoute.view):'Planificación'}/>:<PlanningCalendar startNow={startNow} resumeNow={resumeNow} d={d} day={planDate} setDay={PD} syncMarks={dayMarks?.serial===save.serial&&dayMarks.day===planDate?dayMarks.marks:null} {...{openPlan,start,history,update,create,manage}}/>}
 {!p&&entityRepository?.listProposals&&<button className="linkRow205" disabled={proposalsClosed()} onClick={()=>PO(true)}>Propuestas de ChatGPT<ChevronRight size={20}/></button>}</>}
 {tab===2&&<div className="narrow"><h1>Métodos</h1>
 <Library {...{d,add,history,update}} study={libraryStudy} variant={libraryVariant} create={libraryNew} evolution={exerciseEvolution} state={libUI} setState={LU} returnTo={leaveLibrary}/>
 {draft&&<ExerciseEdit d={d} fields={fields} original={draft} close={()=>configure(null)} save={saveLibraryDraft} allowReplace={false} actionLabel={draftMode==='study'?'Preparar estudio libre':draftMode==='variant'?'Guardar variante':draftMode==='new'?'Guardar ejercicio propio':null} addingTo={draftMode==='plan'?(dest?dest.title+' · '+sectionName(dest,destGroup):'nueva sesión'):null} headerContent={draftMode==='plan'?<section className="libDestinationB5"><label>Sesión de destino<select aria-label="Sesión de destino" value={dest?.id||'new'} onChange={e=>LP({p:e.target.value,g:0})}><option value="new">Nueva sesión independiente</option>{libraryTargets.map(({p,c})=><option key={p.id} value={p.id}>{planLabel(d,p,c)} · {p.title}</option>)}</select></label>{dest&&<label>Tanda de destino<select value={destGroup} onChange={e=>LP({p:dest.id,g:+e.target.value})}>{dest.groups.map((g,i)=><option key={i} value={i}>{sectionName(dest,i)}</option>)}</select></label>}</section>:null}/>}
 {newLibrary&&<Sheet title="Crear ejercicio" close={()=>NL(false)}><label>Categoría<Category c={cat} set={C}/></label>{cat===1&&<label>Tipo<select value={custom.kind||'standard'} onChange={e=>F({...custom,kind:e.target.value})}><option value="standard">Sonido</option><option value="long">Notas largas</option></select></label>}<button className="wide dark" onClick={()=>{NL(false);DM('new');DP(null);configure(identify({c:cat,method:'Propio',name:'',ref:'',variant:'',bpm:'',sub:'',min:5,kind:cat===1?custom.kind||'standard':'standard'}))}}>Configurar ejercicio</button></Sheet>}
 </div>}
 {tab===3&&<div className="narrow evolutionB4" key={here}>{returnRoute&&<ContextBack route={returnRoute} onBack={()=>contextBack(5)}/>}<h1>{navTarget(here).label}</h1><Tabs values={navTarget(here).tabs} index={navTarget(here).views.indexOf(view)} set={i=>{HF('');HI(null);V(navTarget(here).views[i])}}/>
 {!targetHistory&&<EvolutionFilters d={d} f={evoFilter} set={f=>{HF('');HI(null);HN(HISTORY_STEP);EF(f)}} p={evo} calendar={view===2}/>}
 {view!==2&&!evo.range&&!(view===1&&targetHistory)?<section>Selecciona un periodo válido.</section>:view===2?<Agenda d={d} fields={fields} update={update} initialDay={historyDay} setDay={HY} openPlan={openPlan} history={history} filters={evoFilter}/>:view===0?<EvolutionSummary d={d} p={evo} f={evoFilter} set={EF} week={evoFilter.period==='week'&&evoFilter.cycle===''&&evoFilter.category===''&&!evoFilter.method&&!evoFilter.exercise&&<WeekProgress d={d} day={today()} open={planDay}/>} {...{history,openPlan,copy,update}} download={data=>{const a=document.createElement('a');a.download='Aire-Evolucion-'+today()+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}}/>:view===3?<EvolutionCompare d={d} p={evo} f={evoFilter} second={evoSecond} setSecond={ES} {...{history,openPlan,copy}}/>:<>
 <div className="row historyHeading82"><h2 className={targetHistory?undefined:'srOnly203'}>{targetHistory?'Registro de sesión':'Sesiones registradas'}</h2>{targetHistory&&<button className="flat" onClick={()=>{HF('');HI(null)}}>Ver historial del periodo</button>}</div>
 {targetHistory&&!evo.sessions.includes(targetHistory)&&<p className="note">Este registro está fuera de los filtros actuales.</p>}
 <div className="plain202 diary202">{(targetHistory?[targetHistory]:filteredHistory.slice(0,historyShown)).map((a,i)=>{
 const mc=d.cycles.find(x=>x.id===a.cid),idx=mc?.plans.findIndex(p=>p.id===a.pid),split=a.baseline&&<p>Distribución inicial · {a.baseline.join(' / ')} min</p>
 return <details key={historyKey(a)} id={'history-'+historyKey(a)} open={historyFocus===historyKey(a)||undefined}><summary><span className="date203" aria-hidden="true">{validDay(a.date)&&<><small>{dateText(a.date,{weekday:'short'}).replace('.','')}</small><b>{dateText(a.date,{day:'numeric'})}</b></>}</span><span className="diaryRow202"><b>{a.title}</b><small><span className="srOnly203">{dayText(a.date)} · </span>{[evoFilter.period!=='week'&&validDay(a.date)&&dateText(a.date,{month:'short',year:'numeric'}),a.partial?'Incompleta':'Completada',sessionTimes(a).measured&&Math.round(sessionTimes(a).total/60)+' min',idx>=0?'MC '+(d.cycles.indexOf(mc)+1)+' · S'+(idx+1):a.cid!==null&&'Sesión archivada'].filter(Boolean).join(' · ')}</small><SessionLine body={a} high={30}/></span></summary>
 {!validDay(a.date)&&<p className="hint">Registro sin fecha verificable. Se conserva fuera de las estadísticas de periodos.</p>}{a.mode&&<p>{a.mode}</p>}<SessionReview d={d} s={a} record={j=>history(a,j)} brief/>
 <div className="records203">{a.items.map((b,j)=><details key={j} id={'record-'+historyKey(a)+'-'+j} open={historyFocus===historyKey(a)&&historyItem===j||undefined}><summary><TechIcon c={b.c}/><Identity b={b} r={a.results[j]} meta={false}/><small>{a.results[j].done?'Hecho':'Sin completar'}</small></summary>{a.groups&&<p className="sub">{sectionName(a,b.group)}</p>}{b.planIndex===-1?<p className="note">Añadido durante la sesión.</p>:<><ParameterSummary b={a.prescription?.[b.planIndex]||b} label={a.sessionId?'Plan original':'Previsión guardada'} expanded source/></>}
 {b.planIndex!==-1&&a.adaptation?.[b.adaptIndex]&&<><ParameterSummary b={a.adaptation[b.adaptIndex]} label="Prescripción adaptada" expanded source/></>}
 {(b.planIndex===-1||descPlan(prescriptionSnapshot(b,a.results[j]))!==descPlan(a.adaptation?.[b.adaptIndex]||a.prescription?.[b.planIndex]||b))&&<><ParameterSummary b={prescriptionSnapshot(b,a.results[j])} label="Configuración final" expanded source/></>}
 {a.corrections?.filter(x=>x.index===j).map((x,i)=><details key={i}><summary>Antes de corregir · {new Date(x.at).toLocaleString('es-ES')}</summary><p>{desc(x.previousResult)}{marks(b,x.previousResult)}</p></details>)}
 <small>Resultado real</small><RoundHistory r={a.results[j]}/><p>{desc(a.results[j])||'Sin valores'}{marks(b,a.results[j])}</p>{a.results[j].sets.map((x,k)=><p key={k}>Serie {k+1} · {desc(x)}</p>)}<button className="wide" onClick={()=>HE({a,j,r:clone(a.results[j]),mode:'result'})}>Corregir resultado</button>{long(b)&&<button className="wide" onClick={()=>HE({a,j,r:clone(a.results[j]),mode:'notes'})}>Corregir notas largas</button>}</details>)}</div>
 {targetHistory===a&&historyItem==null&&<NextToday record={a} {...{d,startNow,start,openPlan}}/>}
 {targetHistory===a&&<ReviewNextWeek d={d} session={a} update={update} planDay={planDay}/>}
 {a.scheduledDate&&(a.scheduledDate!==a.date||a.scheduledTime)&&<p className="sub">Programada: {dateText(a.scheduledDate)}{a.scheduledTime?' · '+a.scheduledTime:''} · Real: {dateText(a.date)}</p>}
 <div className="cta">{findPlan(d,a.pid)&&<button onClick={()=>openPlan(a.pid)}>Ver planificación</button>}<button onClick={()=>RS(a)}>Guardar como rutina</button><button onClick={()=>copy(report(a))}>Copiar para el chat</button></div>
 <details><summary>Sensaciones y apuntes</summary>{fields(a,'before after next feel note')}</details>
 {(a.intention||a.takeaway)&&<p>{[a.intention,a.takeaway].filter(Boolean).join(' · ')}</p>}
 {a.sessionId&&<details><summary>Plan original · {minutesOf(a.prescription)} min{a.adaptation?' · Adaptación '+minutesOf(a.adaptation)+' min':''}</summary>{split}
 {a.prescription.map((x,k)=><p key={k}><Identity b={x} raw/>{x.min} min</p>)}</details>}
 {!a.sessionId&&split}
</details>})}</div>
 {!targetHistory&&filteredHistory.length>historyShown&&<button className="wide" onClick={()=>HN(historyShown+HISTORY_STEP)}>Ver {Math.min(HISTORY_STEP,filteredHistory.length-historyShown)} sesiones anteriores · quedan {filteredHistory.length-historyShown}</button>}
 {!filteredHistory.length&&<div className="blank205"><Breath/><p>{d.sessions.some(s=>s.done)?'No hay sesiones registradas para estos filtros.':'Aquí quedará cada sesión que estudies.'}</p>{d.sessions.some(s=>s.done)&&<button className="soft" onClick={()=>EF({...filterDefaults(),period:'all'})}>Ver todo el historial</button>}</div>}
 {!targetHistory&&d.previous?.map((x,i)=><details key={i}><summary>Plan anterior {i+1}</summary>{x.active&&<p className="pre">{report(x.active)}</p>}{x.plans.map((a,j)=><p key={j}>{a.title} · {a.items.map(b=>b.method+' '+b.min+' min').join(', ')}</p>)}</details>)}
</>}
 {text&&<textarea rows={9} value={text} readOnly/>}</div>}
 {tab===4&&<div className="narrow settings205 form205"><h1>Ajustes</h1>
 <section className="field"><i className="fieldBg"/><h3>{entityRepository?.account?'Cuenta privada':entityRepository?'Réplica de prueba':local?'Diario local':'Cuenta privada'}</h3>
 {entityRepository?<><p>{entityRepository.account?'Guardado automático con revisión. Antes de cambiar de dispositivo espera a que indique «Al día».':'Los cambios se guardan por registro. Esta prueba no utiliza tu cuenta real.'}</p>
 <button className="wide" disabled={busy||save.localDurable===false||save.entityBlocked} onClick={syncEntities}>Sincronizar cambios pendientes</button>
 <button className="wide" disabled={busy||save.localDurable===false||save.entityBlocked||!!active} onClick={refreshEntities}>Consultar cambios de la cuenta</button>
 {save.entityReviewable&&<button className="wide dark" disabled={busy||save.localDurable===false} onClick={reviewEntities}>Comparar y revisar cambios</button>}
 <button className="wide" onClick={()=>entityRepository.evidence().then(x=>download(x,'Aire-borradores-prueba.json')).catch(()=>alert('No se pudo recuperar el archivo.'))}>{entityRepository.account?'Descargar borradores archivados':'Descargar borradores de la réplica'}</button>
 {entityRepository.offlineAccess&&<details><summary>Uso sin conexión</summary><p>{sinRed?'Este navegador puede abrir tu diario sin red. Sincronizará los cambios cuando vuelvas a tener conexión.':'Actívalo solo en un dispositivo personal. El diario quedará disponible para quien pueda abrir este navegador.'}</p>
 <button className="wide" disabled={busy||offline} onClick={toggleOffline}>{sinRed?'Desactivar acceso sin conexión':'Activar en este dispositivo'}</button></details>}</>:local?<><p>{demo?'Prueba aislada con datos de ejemplo.':location.protocol==='file:'?'Archivo local independiente. Exporta una copia JSON periódicamente.':ready?'Disponible sin conexión.':'Preparando el uso sin conexión…'} Los cambios se guardan en este dispositivo.</p>
 {!demo&&location.protocol!=='file:'&&<><button className="wide" disabled={busy||save.localConflict} onClick={()=>transfer(false)}>Descargar mi cuenta</button><button className="dark wide" disabled={busy||save.localConflict} onClick={()=>transfer(true)}>Enviar cambios a Aire</button><a href="/">Abrir versión conectada</a></>}</>:<><p>Guardado automático con revisión. Antes de cambiar de dispositivo espera a que indique «Al día».</p><p>Puedes consultar desde el chat tus sesiones sincronizadas y recibir propuestas en Plan.</p>
 <button className="wide" disabled={busy||save.busy||!!save.pending||!!active?.timer.at} onClick={()=>location.reload()}>Actualizar desde mi cuenta</button>
 {save.pending&&!save.conflict&&<button className="wide" disabled={busy||save.busy} onClick={flush}>Reintentar guardado</button>}
 {save.conflict&&!review&&save.failure===409&&<button className="wide dark" disabled={busy||save.busy||!!active?.timer.at} onClick={()=>syncConflict(true)}>Comparar cambios</button>}
 {save.conflict&&!review&&save.failure!==409&&<button className="wide" disabled={busy||save.busy} onClick={()=>transfer(false)}>Usar versión de la cuenta tras hacer copia</button>}
 <details><summary>Uso sin conexión</summary>
 <p>{trusted?'Este navegador puede abrir tu diario sin red. Sincronizará los cambios cuando vuelvas a tener conexión con Aire abierto.':'Actívalo solo en un dispositivo personal. El diario quedará disponible para quien pueda abrir este navegador.'}</p>
 <button className="wide" disabled={busy||save.busy||!trusted&&(!!save.pending||save.conflict||offline)} onClick={toggleTrust}>{trusted?'Desactivar acceso sin conexión':'Activar en este dispositivo'}</button>
 {trusted&&!offline&&save.shellReady===false&&<p>No se pudo verificar el arranque offline de esta versión. Desactiva y vuelve a activar el permiso cuando se confirme el guardado.</p>}
 <p>Si usas el archivo local anterior, exporta sus cambios antes de restaurarlos aquí.</p><a href="/local/aire.html">Abrir archivo local anterior</a>
 </details></>}</section>
 {!local&&decision&&<section className="compare62">
  <h2>{decision.conflicts.length?'Revisar cambios':'Cambios compatibles'}</h2>
  {running(review.remote.log||review.remote.diary)?.timer?.at&&<p>Hay un reloj en marcha en la cuenta. Al aplicar los cambios quedará en pausa en el último instante guardado.</p>}
  <p>{decision.whole?'Elige un diario completo. Descarga las dos copias si quieres conservarlas por separado.':decision.conflicts.length?'Elige qué conservar en cada diferencia. Los cambios independientes se incluirán juntos.':'Puedes combinar estas ediciones sin sustituir el trabajo del otro dispositivo.'}</p>
  <div className="cta"><button onClick={()=>download(review.local,'Aire-dispositivo-'+today()+'.json')}>Descargar este diario</button><button onClick={()=>download(review.remote.diary,'Aire-cuenta-'+today()+'.json')}>Descargar el de la cuenta</button></div>
  {decision.conflicts.map(c=><fieldset key={c.key}><legend>{c.name}</legend>
   <div className="compareGrid62">{['local','remote'].map(side=><label key={side} className={choices[c.key]===side?'selected62':''}>
    <span><input type="radio" name={c.key} checked={choices[c.key]===side} onChange={()=>pickUI(prev=>({...prev,[c.key]:side}))}/>{side==='local'?'Este dispositivo':'Cuenta'}</span>
    {compareText(c.local,c.remote).map((row,i)=><div key={i}>{row.field&&<small>{row.field}</small>}<div>{side==='local'?row.mine:row.theirs}</div></div>)}
   </label>)}</div>
   <details><summary>Ver las dos versiones completas</summary><p>Este dispositivo</p><pre>{JSON.stringify(c.local,null,2)??'Eliminado'}</pre><p>Cuenta</p><pre>{JSON.stringify(c.remote,null,2)??'Eliminado'}</pre></details>
  </fieldset>)}
  <button className="dark wide" disabled={busy||save.busy||!decision.complete||!!active?.timer.at} onClick={()=>applyReview(review,decision)}>{decision.conflicts.length?'Aplicar selección':'Combinar cambios'}</button>
 </section>}
 {!local&&recoveries.length>0&&<section><h3>Borradores por revisar</h3><p>Se conservan separados. No se combinarán automáticamente.</p>{recoveries.map((entry,i)=><div className="hint" key={entry.key}><b>Borrador {i+1} · {entry.ok?'Revisión '+entry.rev:'Necesita revisión'}</b><p>{entry.ok?'Sesiones guardadas: '+(entry.log?.sessions?.length??0):entry.reason}</p><div className="cta"><button onClick={()=>downloadRaw(entry.ok||entry.oversize?JSON.stringify(entry.log):entry.raw,'Aire-borrador-'+(i+1)+'-'+today()+'.json')}>Descargar</button><button disabled={busy||save.busy||!!save.pending} onClick={()=>archiveDraft(entry)}>Archivar</button>{entry.ok&&<button disabled={busy||save.busy||!!save.pending||!!active?.timer.at} onClick={()=>recoverDraft(entry)}>Recuperar</button>}</div></div>)}</section>}
 {unsent.length>0&&<section><h3>Cambios anteriores sin incorporar</h3><p>Se guardaron en este dispositivo antes de ampliar el diario. Descárgalos para revisarlos; no se combinan solos.</p>{unsent.map((entry,i)=><div className="hint" key={entry.key}><b>Borrador {i+1}</b><div className="cta"><button onClick={()=>downloadRaw(entry.log?JSON.stringify(entry.log):entry.raw,'Aire-borrador-'+(i+1)+'-'+today()+'.json')}>Descargar</button><button disabled={busy} onClick={()=>confirm('¿Archivar esta copia sin aplicarla? Quedará guardada en este navegador.')&&entityRepository.archivePrevious(entry).then(()=>US(xs=>xs.filter(x=>x!==entry)),()=>alert('No se pudo archivar.'))}>Archivar</button></div></div>)}</section>}
 <div className="plain202">{!demo&&canInstall()&&<details><summary>Usar como aplicación</summary><p>En Safari, pulsa Compartir y elige «Añadir a pantalla de inicio». Aire se abrirá con su icono y a pantalla completa. Los registros son los mismos.</p></details>}
 <details><summary>Reloj y avisos</summary><label className="check"><input type="checkbox" checked={!d.muted} onChange={e=>change(d,'muted',!e.target.checked)}/>Avisos sonoros en primer plano</label><label className="check"><input type="checkbox" checked={!d.noVisual} onChange={e=>change(d,'noVisual',!e.target.checked)}/>Avisos visuales</label><label className="check"><input type="checkbox" checked={!d.noDynamics} onChange={e=>change(d,'noDynamics',!e.target.checked)}/>Animación de reguladores</label><label className="check"><input type="checkbox" checked={!!d.haptics} onChange={e=>change(d,'haptics',e.target.checked)}/>Avisos hápticos (si el dispositivo los admite)</label><label className="check"><input type="checkbox" checked={!!d.autoBlockRest} onChange={e=>change(d,'autoBlockRest',e.target.checked)}/>Empezar siguiente tanda automáticamente tras el descanso</label><label className="check"><input type="checkbox" checked={!!d.keepBackground} onChange={e=>change(d,'keepBackground',e.target.checked)}/>Mantener reloj al ocultar la app, si el navegador lo permite</label><p>Mantén la pantalla encendida para escuchar los avisos.</p><details><summary>Cómo cuenta el reloj</summary><p>Las pausas breves cuentan dentro de las tandas. Entra en el reloj de tanda para cambiar la distribución. Al navegar a otra sección se pausa el reloj. El cronómetro de ejecución registra tiempo de práctica, no detecta sonido por micrófono.</p><p>El tiempo previsto es una orientación: el reloj admite tiempo adicional. El tiempo real se registra al pausar o confirmar el ejercicio. Puedes corregirlo en Detalles.</p></details>
 {d.presets.map((x,i)=><div className="row" key={i}>{x.title}<button onClick={()=>{d.presets.splice(i,1);update()}}>Quitar preajuste</button></div>)}</details>
 <details><summary>Escalas de valoración</summary><p>Valoración, sonido y control · 1 inestable, 2 con dificultad, 3 aceptable, 4 bueno, 5 fácil y limpio.</p><p>Esfuerzo y fatiga · 0 reposo, 4 moderado, 6 exigente, 10 máximo. Tu referencia final es 6. Precisión · intentos limpios sobre el total.</p></details>
 <details><summary>Perfil técnico</summary><p>Trompeta en si♭ · Bach 43 y Megatone 1¼C. Clase los martes y ensayo los viernes. Calentamiento de 5–10 min aparte.</p><label>Mis preferencias<textarea value={d.preferences||''} onChange={e=>change(d,'preferences',e.target.value)}/></label></details></div>
 <section><h3>Copias de seguridad</h3> {entityRepository?.exportAccountBackup&&<BackupPanel repository={entityRepository} disabled={busy||save.busy||save.localDurable===false||save.entityBlocked||!!active||offline} before={()=>{save.busy=true;B(true)}} after={()=>{save.busy=false;B(false)}} onAuthError={lockAccount} download={download}/>} {!entityRepository&&<div className="capacity63"><h4>Almacenamiento</h4><div className="row"><b>{sizeText(save.capacity.used)} de {sizeText(save.capacity.limit)}</b><span>{save.capacity.percent}%</span></div><progress aria-label="Capacidad del diario" value={Math.min(save.capacity.used,save.capacity.limit)} max={save.capacity.limit}/><p>{save.capacity.level==='full'?'El diario supera el límite. Descarga los datos completos; no se enviarán ni se truncarán.':save.capacity.level==='urgent'?'Queda poco margen. Descarga una copia completa antes de seguir acumulando registros.':save.capacity.level==='warning'?'Se acerca el límite actual. Conserva una copia completa.':'Los registros del diario no se eliminan automáticamente.'}</p></div>}<button className={entityRepository?.exportAccountBackup?'wide':'wide dark'} onClick={backup}>{entityRepository?'Descargar diario local JSON':'Descargar copia JSON'}</button>
 {checkpoint&&<button className="wide" onClick={()=>{const log=loadCheckpoint(localStorage,cpKey());if(log)download(log,'Aire-punto-recuperable-'+today()+'.json');else alert('No se pudo comprobar la copia recuperable.')}}>Descargar punto recuperable local</button>}
 {!local&&<button className="wide" onClick={exportArchived}>Descargar borradores archivados</button>}
 {!local&&<details className="recovery63"><summary>Historial de revisiones</summary>
 <p>Se guardan las {RECENT_REVISIONS} revisiones recientes, una por día de los últimos {DAILY_REVISION_DAYS} días UTC y el punto protegido de migración. No se borran registros del diario actual.</p>
 <button className="wide" disabled={busy||save.busy||!!save.pending||offline} onClick={loadRevisions}>{revisions?'Actualizar historial':'Consultar revisiones'}</button>
 {offline&&<p>Conecta con tu cuenta para consultar o restaurar revisiones.</p>}
 {revisions&&<><small>Cuenta · revisión {revisions.currentRev}</small>{revisions.revisions.length?<div className="revisionList63">{revisions.revisions.map(r=><div key={r.rev} className="revisionRow63"><div><b>Revisión {r.rev}</b><small>{new Date(r.capturedAt*1000).toLocaleString('es-ES')} · {sizeText(r.bytes)}{r.protected?' · Punto protegido':''}</small></div><button disabled={busy||save.busy||!!save.pending||offline} onClick={()=>inspectRevision(r.rev)}>Consultar revisión {r.rev}</button></div>)}</div>:<p>No hay revisiones anteriores disponibles.</p>}</>}
 {revisionPreview&&<div className="hint revisionPreview63"><h3>Revisión {revisionPreview.rev}</h3>
 {revisionPreview.summary?<><p>{revisionPreview.integrity==='verified'?'Huella original comprobada.':'Copia validada; no existe huella original anterior.'}</p><div className="revisionCounts63"><div><b>{d.sessions.length} → {revisionPreview.summary.sessions}</b><small>Sesiones registradas</small></div><div><b>{all.length} → {revisionPreview.summary.plans}</b><small>Planes</small></div><div><b>{d.ensayos.length} → {revisionPreview.summary.activities}</b><small>Actividades</small></div></div>{revisionPreview.summary.last&&<p>Última sesión de la copia: {dateText(revisionPreview.summary.last)}</p>}</>:<p>La copia no supera la comprobación. Puedes descargar sus bytes originales, pero no restaurarla automáticamente.</p>}
 <button className="wide" onClick={()=>downloadRaw(revisionPreview.raw,'Aire-revision-'+revisionPreview.rev+'.json')}>Descargar revisión seleccionada</button>
 <button className="dark wide" disabled={busy||!revisionPreview.diary||!restoreAvailable()} onClick={()=>restoreRevision(revisionPreview)}>Restaurar revisión</button>
 <button className="wide" onClick={()=>RP(null)}>Cerrar revisión</button></div>}
 <button className="wide" disabled={busy||offline} onClick={previousAccount}>Descargar revisión inmediatamente anterior</button>
 </details>}
 {entityRepository?.readCopy&&<label className="fileRow205">Restaurar una copia de Aire<input type="file" accept=".json,application/json" disabled={busy||offline||!!active} onChange={e=>{restoreCopy(e.target.files[0]);e.target.value=''}}/></label>}
 {!entityRepository&&<label className="fileRow205">Restaurar una copia de Aire<input type="file" accept=".json,application/json" disabled={busy||!restoreAvailable()} onChange={e=>{restoreFile(e.target.files[0]);e.target.value=''}}/></label>}</section>
 <div className="plain202">{(!entityRepository||!!d.legacy?.length)&&<details><summary>Diario anterior a Aire</summary><p>Las sesiones que guardabas antes de usar Aire{d.legacy?.length?', solo para consultarlas':''}. No cuentan en Evolución.</p>
 {!entityRepository&&<label className="fileRow205">Añadir desde una copia JSON<input type="file" accept=".json" onChange={e=>legacy(e.target.files[0])}/></label>}
 {d.legacy?.map((a,i)=><details key={i}><summary>{dayText(a.date)} · {a.title}</summary><p className="pre">{report(a)}</p></details>)}</details>}</div>

 </div>}
 {proposalOpen&&entityRepository?.listProposals&&<ProposalInbox repository={entityRepository} onAuthError={lockAccount} close={()=>PO(false)} decide={async a=>{
  if(save.busy||save.entityBlocked||save.localDurable===false||save.latest.sessions.some(s=>!s.done))throw Error('Termina el estudio y sincroniza los cambios antes de decidir.')
  save.busy=true;B(true)
  try{const x=await entityRepository.decideProposal(a);if(x.diary){adopt(x.diary);save.rev=x.revision;P({});HF('');HI(null);S(confirmed(x.revision))}if(x.needsRefresh){PRN(x.status);PO(false);S('Actualiza la copia antes de continuar')}return x}catch(e){if(e.code==='LOCKED'||[401,403].includes(e.status))lockAccount();throw e}finally{save.busy=false;B(false)}
 }}/>}
 {entityRepository&&entityReview&&<EntityConflictPanel review={entityReview} choices={entityChoices} choose={(id,value)=>EC(prev=>({...prev,[id]:value}))} resolve={applyEntityReview} close={()=>{ER(null);EE('')}} busy={busy} error={entityError}/>}
 {newSession&&<NewSessionSheet d={d} fields={fields} initialDay={newSession.day} initialCycle={newSession.cycle} initialSource={newSession.source} close={()=>NS(null)} update={update} onCreated={(entry,day,existing)=>{if(day)PD(day);if(existing){planDay(day)}else openPlan(entry.p.id)}}/>}
 {quickMode==='free'&&<FreeStudy d={d} fields={fields} close={()=>QM('')} prepare={free}/>}
 {quickMode==='routine'&&<Sheet title="Rutinas rápidas" close={()=>QM('')}><RoutinePicker d={d} fields={fields} update={update} day={quickDay} onStudy={quick} onPlan={key=>{QM('');create(quickDay,null,key)}}/></Sheet>}
 {routineSave&&<Sheet title="Guardar como rutina" close={()=>RS(null)}>{routineSave.prescription&&<button className="wide" onClick={()=>{d.templates.push(routineFromSession(routineSave,'original'));update();RS(null)}}>Plan original</button>}<button className="wide dark" onClick={()=>{d.templates.push(routineFromSession(routineSave,'final'));update();RS(null)}}>Configuración final de estudio</button></Sheet>}
 {historyEdit&&historyEdit.mode==='notes'&&<NoteEditor b={historyEdit.a.items[historyEdit.j]} r={historyEdit.r} history close={()=>HE(null)} save={xs=>{const {a,j,r}=historyEdit;setRoute(a.items[j],r,xs,{correction:true});correctResult(a,j,r);update();HE(null)}}/>}
 {historyEdit&&historyEdit.mode==='result'&&<Sheet title="Corregir resultado real" close={()=>HE(null)}><p>Los datos previstos y el resto de la sesión no cambian.</p>{fields(historyEdit.r,'bpm rating min play rest before after note',()=>HE({...historyEdit}))}<details><summary>Detalles opcionales</summary>{fields(historyEdit.r,'last sub reg keys quality control effort attempt ok',()=>HE({...historyEdit}))}</details><ResultSeries r={historyEdit.r} fields={fields} update={()=>HE({...historyEdit})}/><ReturnField r={historyEdit.r} update={()=>HE({...historyEdit})}/><LearningFields b={historyEdit.a.items[historyEdit.j]} r={historyEdit.r} update={()=>HE({...historyEdit})}/><button className="dark wide" onClick={()=>{const {a,j,r}=historyEdit;const error=resultError(a.items[j],r);if(error)return alert(error);correctResult(a,j,r);update();HE(null)}}>Guardar corrección</button></Sheet>}
 </div><Landed/></main></CatalogProvider>
}
