import assert from 'node:assert/strict'
import {reviewFixture} from './b724-fixture.mjs'
import {weeklySummary,checkSummary} from '../app/weekly-summary.mjs'
import {proposeWeek,applyWeek,undoWeek,weekExercise,weekOptions} from '../app/week.mjs'
import {qualityWindow} from '../app/week-quality.mjs'
import {recommendLoad} from '../app/load-trend.mjs'
import {correctResult} from '../app/identity.mjs'
import {noteRoute,routeSignature} from '../app/notes.mjs'
import {restoreDiary} from '../app/persistence.mjs'
import {addScheduledPlan} from '../app/agenda.mjs'
import {begin} from '../app/engine.mjs'

const now='2026-12-26',opts={now,minute:0},approval={...opts,approved:true}
function sample(){
 const d=restoreDiary(reviewFixture(now),{now:true}),w=d.weeklyPlans.at(-1)
 const s=d.sessions.find(x=>x.title==='Articulación · seguimiento'),r=s.results[0]
 const read=(...ids)=>weeklySummary(d,w,ids,opts)
 const load=()=>recommendLoad(d,w,6,opts)
 const pick=(c=6)=>read().revisit.find(x=>x.c===c)
 return {d,w,s,r,read,load,pick}
}
const dates=preview=>preview.slots.filter(x=>x.plan).map(x=>x.date)
{
 const {d,w,s,r,read,load}=sample()
 Object.assign(r,{bpm:60,ok:3,rating:5,quality:4,control:4,effort:3})
 const view=read('6-goal0'),config=checkSummary(d,w,view,opts)
 const preview=proposeWeek(d,config,opts),days=dates(preview)
 assert.equal(config.targets[6],11)
 correctResult(s,0,{...r,effort:8})
 assert.throws(()=>checkSummary(d,w,view,opts))
 assert.equal(load().to,9)
 const snapshot=JSON.stringify(d)
 for(const selection of [days,days.slice(0,1)]){
  assert.throws(()=>applyWeek(d,structuredClone(preview),selection,approval),/registros/)
  assert.equal(JSON.stringify(d),snapshot)
 }
 const revised=checkSummary(d,w,read('6-goal0'),opts)
 const fresh=proposeWeek(d,revised,opts)
 assert.throws(()=>applyWeek(d,fresh,dates(fresh),opts),/Confirma/)
 const receipt=applyWeek(d,fresh,dates(fresh).slice(0,1),approval)
 assert.equal(d.weeklyPlans.at(-1).targets[6],9)
 assert(!Object.hasOwn(d.weeklyPlans.at(-1),'basis'))
 undoWeek(d,receipt)
 console.log('OK A4 · 11 obsoleto bloqueado sin escrituras, confirmación parcial y nueva propuesta de 9 min')
}
{
 const {d,w,s,r,read,pick,load}=sample()
 const snapshot=JSON.stringify(d),base=read(),item=pick()
 assert.match(item.status,/60 BPM · incidencia a 72 BPM/)
 assert.equal(item.alternatives.length,1)
 const current=load().quality.current
 assert.equal(current.pulse,60);assert.equal(current.days.length,0)
 assert.equal(current.different[0].reason,'72 BPM')
 assert.match(load().reason,/60 BPM/)
 const id=item.alternatives[0].id,view=read(id)
 assert.deepEqual(view.week,base.week)
 assert.equal(view.next.tempi[6],72)
 assert.equal(view.next.targets[6],10)
 assert.throws(()=>read(id,'6-goal0'))
 assert.equal(JSON.stringify(d),snapshot)
 const fresh=proposeWeek(d,checkSummary(d,w,view,opts),opts)
 const selected=fresh.slots.find(x=>x.chunks[6]>0)
 const result=applyWeek(d,fresh,[selected.date],approval)
 assert(d.standalone.at(-1).items.some(b=>b.c===6&&+b.bpm===72))
 assert.equal(+s.items[0].bpm,60);assert.equal(+r.bpm,72)
 assert.equal(restoreDiary(structuredClone(d),{now:true}).weeklyPlans.at(-1).tempi[6],72)
 undoWeek(d,result)
 console.log('OK D1 · 72 y 60 separados, cambio elegido, mismo reparto, guardado y restauración')
}
{
 const {d,w,r,s,pick,read}=sample()
 r.bpm='';r.sets=[{bpm:72,attempt:3,ok:2}]
 assert.equal(pick().alternatives[0].title,'Probar 72 BPM')
 r.sets.push({bpm:80})
 assert.match(pick().status,/Varios tempos/);assert(!pick().alternatives)
 r.sets=[];r.bpm=72;r.reg='Registro grave'
 const [tempo,reg]=pick().alternatives
 assert.equal(read(tempo.id).next.settings?.[6]?.reg,undefined)
 const alt=read(reg.id)
 assert.equal(alt.next.settings[6].reg,r.reg);assert.equal(+weekExercise(alt.next,weekOptions(d),6).bpm,60)
 s.after=9;assert(!pick().alternatives)
 delete s.after
 addScheduledPlan(d,{items:[{...s.items[0],group:0}],groups:[{title:'',pause:0}]},null,'Ya programada',w.start)
 assert.match(pick().status,/agenda.*60 BPM.*72 BPM/);assert(!pick().alternatives)
 console.log('OK series, varios tempos, registro independiente, fatiga y sesión ya programada')
}
{
 const {d,w,pick,read}=sample(),b=weekExercise(w,weekOptions(d),1)
 const {p,c}=addScheduledPlan(d,{items:[{...b,group:0,min:4}],groups:[{title:'',pause:0}]},null,'Notas de prueba',now)
 const s=begin(c,p,undefined,d.agenda.at(-1))
 const route=noteRoute(b).reverse()
 Object.assign(route[0],{mark:'Revisar',actualOn:4,actualOff:5})
 Object.assign(s,{date:now,done:true})
 Object.assign(s.results[0],{done:true,elapsed:100,noteRoute:route})
 d.sessions.push(s)
 const item=pick(1)
 assert.match(item.status,/Recorrido previsto.*Recorrido del registro/)
 assert.equal(qualityWindow([s],b,now,now).days.length,0)
 const result=read(item.alternatives[0].id),xs=result.next.settings[1].noteRoute
 assert.equal(routeSignature(xs),routeSignature(route))
 assert(!xs.some(x=>'mark' in x||'actualOn' in x||'actualOff' in x||'attempts' in x))
 assert.equal(route[0].mark,'Revisar')
 assert.deepEqual(result.week,result.baseline)
 route[0].on=999;route[0].off=999
 assert(pick(1).unavailable)
 console.log('OK recorrido distinto, propuesta limpia sin copiar resultados, control de duración')
}
{
 const {d,w,r}=sample(),preview=proposeWeek(d,w,opts)
 for(const key of ['rating','control','effort','attempt','bpm','sets']){
  const old=r[key]
  r[key]=key==='sets'?[{effort:9}]:key==='bpm'?80:1
  assert.throws(()=>applyWeek(d,preview,dates(preview),approval),/registros/)
  r[key]=old
 }
 r.note='Anotación privada'
 const receipt=applyWeek(d,preview,dates(preview),approval)
 assert(receipt.added.length>0)
 console.log('OK cambios relevantes invalidan la vista previa, las anotaciones libres se conservan')
}
