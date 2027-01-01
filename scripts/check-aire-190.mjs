// #190 · Cola del estudio libre. Datos ficticios. Uso: node scripts/check-aire-190.mjs
import assert from 'node:assert/strict'
import {fixture} from './b4-fixture.mjs'
import {addPlan,startInfo,routineFromSession} from '../app/agenda.mjs'
import {begin,key} from '../app/engine.mjs'
import {total,ready,groupPlan} from '../app/blocks.mjs'
import {exKey} from '../app/practice.mjs'
import {currentDiary} from '../app/persistence.mjs'
import {exerciseId} from '../app/identity.mjs'
import {emptyQueue,addExercises,moveExercise,removeExercise,replaceExercise,setRest,freeCatalogue,freeResults,pickedExercises,freeSummary,freePlan} from '../app/free-study.mjs'
const d=fixture(),before=JSON.stringify(d),cat=freeCatalogue(d)
const names=q=>q.rows.map(r=>r.b.name).join('')
const ex=(name,min=5)=>({name,min,method:'Ficticio',c:4})
const make=(rests,...n)=>({...addExercises(emptyQueue(),n.map(x=>ex(x))),rests})
// Elegir: respeta el orden marcado y no arrastra datos de fila.
const keys=[cat.all[9].key,cat.all[2].key,cat.all[5].key],items=pickedExercises(cat,[...keys,'no-existe'])
assert.deepEqual(items.map(exerciseId),[9,2,5].map(i=>cat.all[i].id))
for(const e of [...cat.all,...cat.recent]){
 const [b]=pickedExercises(cat,[e.key]);assert(Number.isInteger(b.min)&&b.min>=1&&b.min<=120)
 for(const k of ['slotId','group','planIndex','revision'])assert(!(k in b),k)
 assert.equal(exerciseId(b),e.id,'conserva la identidad')
}
assert.equal(new Set([...cat.all,...cat.recent].map(e=>e.key)).size,cat.all.length+cat.recent.length)
// Filtros combinados, y recientes con los parámetros con los que se estudió.
const c=cat.all[3].b.c,m=cat.all[3].method
assert(freeResults(cat,{category:String(c),method:m}).length);assert(freeResults(cat,{category:String(c),method:m}).every(e=>e.b.c===c&&e.method===m))
assert.equal(freeResults(cat,{query:'zzzz-nada'}).length,0);assert.equal(freeResults(cat).length,cat.all.length)
assert(cat.recent.length>0&&cat.recent.length<=20);const last=d.sessions.at(-1).items[0]
assert(freeResults(cat,{source:'recent'}).some(e=>exKey(e.b)===exKey(last)&&e.b.bpm===last.bpm))
assert(freeResults(cat,{source:'favorite'}).every(e=>e.pref.favorite))
const sung=structuredClone(d);sung.sessions.at(-1).items[0].practice='silent';const sc=freeCatalogue(sung),se=sc.recent.find(e=>e.b.practice==='silent');assert.equal(pickedExercises(sc,[se.key])[0].practice,'silent','lo elegido es lo que se mostraba')
// Un ejercicio partido entre tandas entra como la parte mostrada, y sigue siéndolo en la sesión preparada.
const split=structuredClone(d),halves=addPlan(split,groupPlan({title:'Partida',items:[{...ex('Largo ficticio',38),bpm:'80'}],pattern:[{work:25,pause:5}]}),null).p
assert.deepEqual(halves.items.map(b=>[b.fragment,b.min]),[[1,25],[2,13]]);split.sessions.push({...begin(null,halves),done:true})
const hc=freeCatalogue(split);for(const half of halves.items){
 const e=hc.recent.find(e=>e.b.name==='Largo ficticio'&&e.b.fragment===half.fragment),[b]=pickedExercises(hc,[e.key]),{p}=addPlan(split,freePlan(addExercises(emptyQueue(),[b])),null),row=begin(null,p).items[0]
 assert.equal(row.fragment,half.fragment);assert.equal(key(row),key(half),'misma condición de comparación');assert.notEqual(row.slotId,half.slotId);assert.equal(row.group,0)
}
for(const e of hc.recent)assert.equal(key(pickedExercises(hc,[e.key])[0]),key(e.b),'lo elegido es lo que se mostraba')
// Recientes usa la configuración final: series de Ciclos y recorrido de la sesión, sin medidas ni marcas.
const tuned=structuredClone(d),two=addPlan(tuned,{title:'Ajustada',groups:[{title:'',pause:0}],items:[{...ex('Series ficticias'),group:0},{method:'Ficticio',name:'Notas largas ficticias',c:1,kind:'long',min:5,group:0}]},null).p,ts=begin(null,two)
Object.assign(ts.results[0].q??={},{enabled:true,on:20,off:12,count:4,countdownSeconds:5,auto:false,autoRest:false})
ts.results[1].noteRoute=[{id:'n1',note:'Sol4',on:9,off:11,dynamic:'p',mark:'Bien',actualOn:8,attemptId:'a'}];ts.done=true;tuned.sessions.push(ts)
const tc=freeCatalogue(tuned),pick=n=>pickedExercises(tc,[tc.recent.find(e=>e.b.name===n).key])[0],a=pick('Series ficticias'),l=pick('Notas largas ficticias')
assert.deepEqual([a.play,a.rest,a.attempt,a.countdownSeconds,a.autoNext,a.autoRest],[20,12,4,5,false,false])
assert.deepEqual([l.noteRoute.length,l.noteRoute[0].note,l.noteRoute[0].on,l.noteRoute[0].off],[1,'Sol4',9,11]);for(const k of ['mark','actualOn','attemptId'])assert(!l.noteRoute[0][k],k)
assert.deepEqual([a,l].map(b=>key(b)),routineFromSession(ts,'final').items.map(b=>key(b)),'igual que al guardar la sesión como rutina')
assert.equal(two.items[0].play,undefined,'el plan de origen no cambia')
// Ordenar no mueve los descansos; fuera de rango no hace nada.
const q=make([null,5,null],'A','B','C','D'),up=moveExercise(q,2,1)
assert.equal(names(up),'ACBD');assert.deepEqual(up.rests,[null,5,null]);assert.equal(moveExercise(q,0,-1),q);assert.equal(moveExercise(q,3,4),q)
assert.equal(names(q),'ABCD','no cambia la cola anterior')
// Quitar: extremos, y un descanso elegido sobrevive mientras separe algo.
for(const [rests,i,left] of [[[null,5],0,[5]],[[null,5],2,[null]],[[null,5],1,[5]],[[5,null],1,[5]],[[5,8],1,[5]],[[5,8],0,[8]]]){
 const r=removeExercise(make(rests,'A','B','C'),i);assert.equal(r.rows.length,2);assert.deepEqual(r.rests,left,JSON.stringify([rests,i]))
}
assert.deepEqual(removeExercise(make([],'A'),0),emptyQueue())
assert.deepEqual(addExercises(make([7],'A','B'),[ex('C'),ex('D')]).rests,[7,null,null])
// Plan: tandas, descansos y minutos.
const plan=freePlan(replaceExercise(q,3,{...ex('D',12),practice:'silent',aim:'Objetivo ficticio'}))
assert.deepEqual(plan.items.map(b=>b.group),[0,0,1,1]);assert.deepEqual(plan.groups.map(g=>g.pause),[5,0])
assert.equal(plan.items[3].practice,'silent');assert.equal(plan.items[3].aim,'Objetivo ficticio')
assert.equal(total(plan),32);assert.deepEqual(freeSummary(q),{count:4,work:20,rest:5,total:25,valid:true});assert(ready(plan))
// Entradas no válidas: no se crea nada.
assert.throws(()=>freePlan(emptyQueue()));for(const bad of [0,-1,241,2.5,NaN])assert.throws(()=>freePlan(setRest(q,1,bad)),String(bad))
assert.equal(JSON.stringify(d),before,'preparar no toca el diario')
// Una sola sesión, válida, sin agenda ni registro hasta empezarla. El mismo ejercicio puede repetirse.
const real=addExercises(addExercises(emptyQueue(),items),items.slice(0,1)),n=d.standalone.length,{p}=addPlan(d,freePlan(setRest(real,0,3)),null)
assert.equal(d.standalone.length,n+1);assert.equal(p.items.length,4);assert.equal(new Set(p.items.map(b=>b.slotId)).size,4)
assert(currentDiary(d));assert.equal(startInfo(d,p.id).error,startInfo(d,d.standalone[n].id).error)
const s=begin(null,p);assert.equal(s.results.length,4);assert(!s.timer.at);assert(s.results.every(r=>!r.done&&!r.rating))
const now=JSON.parse(JSON.stringify(d));now.standalone.splice(n,1);assert.deepEqual(now,JSON.parse(before),'solo se añade la sesión nueva')
console.log('OK #190 · elegir varios, ordenar, descansos, límites y una sola sesión')
