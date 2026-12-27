import assert from 'node:assert/strict'
import {fixture} from './b4-fixture.mjs'
import {migrate,begin} from '../app/engine.mjs'
import {teacher} from '../app/model.js'
import {addPlan,schedule,addDays,setDayLabel,routineFromSession,copyPlan,entriesOn} from '../app/agenda.mjs'
import {correctResult,exerciseId} from '../app/identity.mjs'
import {validBackup} from '../app/practice.mjs'
import {setCatalogPref,savePersonalExercise,catalogueEntries,verificationSignature,guideItem} from '../app/catalogue.mjs'
import {units} from '../app/guides.js'
import {projection,filterDefaults,periodExport} from '../app/evolution.mjs'
import {canonicalJSON,parseStrictJSON,encodePayload,decodePayload,sha256,byteLength,CHUNK_BYTES} from '../app/entities/canonical.mjs'
import {importV9,reconstruct,verifyImport,makeEntity,verifyEntity,idKey,localKey,keyType,rankBetween,RANK_STEP} from '../app/entities/codec.mjs'
import {createReferenceRepository,command,putChange,deleteChange,reviseEntity,diffSnapshots,relationsOf,MAX_INLINE_BYTES} from '../app/entities/repository.mjs'
const json=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>assert.equal(canonicalJSON(a),canonicalJSON(b))
let n=0,op=0
async function test(label,fn){await fn();console.log('OK B63B1.'+String(++n).padStart(2,'0')+' '+label)}
const raw=x=>JSON.stringify(x,null,2)
const imported=await importV9(raw(fixture()))
const c=imported.snapshot
const find=(snap,k,pred=()=>true)=>snap.rows.find(x=>x.kind===k&&pred(x.payload))
const repository=async(s=c,uid='test-account')=>createReferenceRepository({uid,generation:'gen-synthetic',rev:12,snapshot:s})
const cmd=(r,changes,baseRev=r.head().rev,operationId='synthetic-op-'+String(++op).padStart(6,'0'))=>command({...r.head(),baseRev,operationId,changes})
const note=(r,value)=>reviseEntity(r,{payload:{...r.payload,takeaway:value}})
await test('Canonicalización estable; conserva valores, arrays, Unicode y distingue ausente de null',()=>{
 assert.equal(canonicalJSON({z:0,a:'🎺ñ',arr:[3,2,1],nul:null,empty:''}),'{"a":"🎺ñ","arr":[3,2,1],"empty":"","nul":null,"z":0}')
 assert.notEqual(canonicalJSON({a:null}),canonicalJSON({}))
 assert.notEqual(canonicalJSON({a:[1,2]}),canonicalJSON({a:[2,1]}))
 assert.equal(canonicalJSON({'10':1,'2':2}),'{"10":1,"2":2}')
})
await test('JSON estricto rechaza claves duplicadas y peligrosas, no finitos, accessors y arrays discontinuos',()=>{
 for(const x of ['{"a":1,"a":2}','{"a":1,"\\u0061":2}','{"__proto__":{}}','{"nested":{"constructor":1}}','1e400'])assert.throws(()=>parseStrictJSON(x))
 for(const x of [undefined,NaN,Infinity,new Date(),new Set(),[1,,2],{a:undefined},Object.defineProperty({},'x',{enumerable:true,get(){throw Error('getter invoked')}})])assert.throws(()=>canonicalJSON(x))
 const o={};o.self=o;assert.throws(()=>canonicalJSON(o))
 assert.equal(parseStrictJSON('{"x":"text with \\" and } ] , [","y":true}').y,true)
})
await test('Fragmentos UTF-8 >1,5 MB, cortes multibyte, huella y número de bytes comprobados',async()=>{
 const x={text:'🎺ñ'.repeat(300000)},p=await encodePayload(x)
 assert(p.byteCount>1500000);assert(p.chunks.every(c=>c.data.length<=CHUNK_BYTES));eq(await decodePayload(p),x)
 const tiny=await encodePayload({x:'🎺ñ'},3);eq(await decodePayload(tiny),{x:'🎺ñ'})
 for(const bad of [{...tiny,chunks:tiny.chunks.slice(1)},{...tiny,byteCount:tiny.byteCount+1},{...tiny,chunks:tiny.chunks.slice().reverse()},{...tiny,digest:'a'.repeat(64)}])await assert.rejects(decodePayload(bad))
 const bad=structuredClone(tiny);bad.chunks[0].data[0]^=1;await assert.rejects(decodePayload(bad))
})
await test('Importación v9 conserva bytes originales y reconstruye contenido exacto sin preparar ni migrar',async()=>{
 assert(await verifyImport(imported));const d=await reconstruct(c);eq(d,parseStrictJSON(imported.source.raw))
 assert.equal(imported.source.digest,await sha256(imported.source.raw));assert.equal(imported.source.byteCount,byteLength(imported.source.raw))
 assert.equal(c.rows.filter(r=>r.kind==='plan').length,d.cycles.flatMap(c=>c.plans).length+d.standalone.length)
})
await test('V9 conserva preferencias ausentes frente a null, valores cero y vacíos, legado y órdenes',async()=>{
 for(const value of [undefined,null,{methodPrefs:[],exercisePrefs:[]}]){
  const d=json(fixture());d.libraryPrefs=value;d.preferences='';d.sessions[0].before=0;d.sessions[0].after='';d.legacy=[json(d.sessions[0])];d.previous=[{plans:json(d.plans),active:json(d.sessions[0])}]
  const a=await importV9(raw(d)),b=await reconstruct(a.snapshot);eq(b,json(d))
  assert.equal(Object.hasOwn(b,'libraryPrefs'),value!==undefined)
 }
})
await test('V1–v8 no se transforma implícitamente; fuente inválida o ambigua rechazada',async()=>{
 const d=json(fixture());d.version=8;await assert.rejects(importV9(raw(d)))
 d.version=9;d.sessions[0].pid='missing';await assert.rejects(importV9(raw(d)))
})
await test('IDs de planes comunes a ciclos y autónomos; duplicado no se corrige ni deduplica',async()=>{
 const d=json(fixture());d.standalone[0].id=d.cycles[0].plans[0].id;await assert.rejects(importV9(raw(d)))
 const a=json(fixture()),r=json(routineFromSession(a.sessions[0],'original'));a.templates=[r,json(r)];assert(validBackup(a));await assert.rejects(importV9(raw(a)),/duplicada/)
})
await test('Legacy sin sessionId: identidad estable en reintento, no se añade campo ni se recalcula al editar',async()=>{
 const d=json(fixture());delete d.sessions[0].sessionId
 const a=await importV9(raw(d)),b=await importV9(raw(d)),old=find(a.snapshot,'session',x=>!x.sessionId)
 assert.equal(old.key,find(b.snapshot,'session',x=>!x.sessionId).key);assert.equal(keyType(old.key),'legacy')
 assert(!Object.hasOwn((await reconstruct(a.snapshot)).sessions[0],'sessionId'))
 const r=await repository(a.snapshot),next=await note(old,'Anotación conservada')
 await r.executeCommand(cmd(r,[putChange(next,old)]))
 assert.equal(r.readEntity('session',old.key).payload.takeaway,'Anotación conservada')
 assert(!Object.hasOwn(r.readEntity('session',old.key).payload,'sessionId'))
 eq(r.exportSnapshot().legacyMap,a.snapshot.legacyMap)
})
await test('Importación rechaza mapa legacy alterado, identidad intercambiada, fuente o huella modificadas',async()=>{
 const source={...imported.source,raw:imported.source.raw+' '};await assert.rejects(verifyImport({...imported,source}))
 const a=json(c);a.legacyMap.pop();await assert.rejects(reconstruct(a))
 const z=json(c),rows=z.rows.filter(r=>r.kind==='referencePlan');const [p,q]=rows
 const pp=await makeEntity({...p,key:q.key}),qq=await makeEntity({...q,key:p.key})
 z.rows=z.rows.map(r=>r.key===p.key?pp:r.key===q.key?qq:r)
 eq(await reconstruct(z),await reconstruct(c));await assert.rejects(verifyImport({source:imported.source,snapshot:z}),/identidades/)
 const bad=json(c);bad.rows[0].payload.title='alterado';await assert.rejects(reconstruct(bad),/Huella/)
})
await test('Detecta huérfanos, rangos duplicados y colecciones ocultas en raíz',async()=>{
 const a=json(c),p=find(a,'plan'),r=await makeEntity({...p,parent:idKey('missing')});a.rows=a.rows.map(x=>x.kind===p.kind&&x.key===p.key?r:x);await assert.rejects(reconstruct(a),/huérfanas/)
 const b=json(c),same=b.rows.filter(x=>x.kind==='session'),newRow=await reviseEntity(same[1],{rank:same[0].rank});b.rows=b.rows.map(x=>x.key===newRow.key&&x.kind==='session'?newRow:x);await assert.rejects(reconstruct(b),/Orden/)
 const root=find(c,'root'),d=await reconstruct(c),x=await reviseEntity(root,{payload:{fields:{...root.payload.fields,sessions:d.sessions},collections:root.payload.collections.filter(k=>k!=='sessions')}})
 const t={...c,rows:c.rows.filter(r=>r.kind!=='session').map(r=>r.kind==='root'?x:r)};await assert.rejects(reconstruct(t),/indebidamente/)
})
await test('Corpus rico: catálogo, variantes, PDF, notas largas, intentos, corrección, rutinas y descansos',async()=>{
 const d=json(fixture()),base=guideItem(units.find(u=>u[0]==='cl')),id=exerciseId(base)
 setCatalogPref(d,'method','cl',{edition:'Edición de prueba',documentName:'PDF ficticio',url:'https://example.test/mi.pdf',note:'Mi método'})
 setCatalogPref(d,'exercise',id,{page:12,verified:true,verifiedFor:verificationSignature(d,base,12),favorite:true,note:'Mi anotación'})
 const v=savePersonalExercise(d,{...d.sessions[0].items[0],variant:'Variante de prueba',min:9},d.sessions[0].items[0])
 addPlan(d,{title:'Estudio de variante',items:[v]},null)
 const s=d.sessions[0],res=json(s.results[0]);res.note='Corregida';res.roundAttempts=[{id:'r-1',round:1,on:7,off:3,plannedOn:10,plannedOff:5,mark:'discarded',complete:true},{id:'r-2',round:1,on:10,off:5,plannedOn:10,plannedOff:5,mark:'valid',complete:true}]
 correctResult(s,0,res)
 d.templates.push(routineFromSession(s,'original'),routineFromSession(s,'final'))
 setDayLabel(d,'2026-12-27','Descanso',0)
 d.macros.push({id:'m-test',title:'Temporada',goal:'',durationWeeks:12});d.mesos[0].macroId='m-test'
 const input=json(d);assert(validBackup(input))
 const a=await importV9(raw(input)),b=await reconstruct(a.snapshot);eq(b,input)
 // Same existing functions/projections consume the reconstructed diary.
 const catalog=x=>catalogueEntries(x).map(e=>({id:e.id,b:e.b,origin:e.origin,source:e.source||null,pref:e.pref}))
 eq(json(catalog(b)),json(catalog(input)))
 const f={...filterDefaults(),period:'all'},now='2026-12-28'
 eq(json(periodExport(projection(b,f,now))),json(periodExport(projection(input,f,now))))
 const agenda=x=>entriesOn(x,s.date,now).map(e=>({id:e.key,state:e.state,plan:e.p?.id,session:e.session?.sessionId}))
 eq(json(agenda(b)),json(agenda(input)))
})
await test('Sesión activa con temporizador y estado de progreso no se retoca al migrar',async()=>{
 const d=json(fixture()),p=addPlan(d,d.cycles[0].plans[0],null,'En curso').p,o=schedule(d,p.id,'2026-12-25','10:00'),s=begin(null,p,undefined,o)
 s.timer.at=1798192800000;s.timer.left=15;s.focus=0;d.sessions.push(s)
 const x=json(d);assert(validBackup(x));const imp=await importV9(raw(x));eq(await reconstruct(imp.snapshot),x)
})
await test('Lectura aislada: mutar datos devueltos o fuente durante apertura no cambia el repositorio',async()=>{
 const snap=json(c),opening=repository(snap);snap.rows[0].payload.title='mutación tardía';const r=await opening
 eq(await reconstruct(r.exportSnapshot()),await reconstruct(c))
 const s=find(c,'session'),copy=r.readEntity(s.kind,s.key);copy.payload.takeaway='mutado';assert.notEqual(r.readEntity(s.kind,s.key).payload.takeaway,'mutado')
 const out=r.exportSnapshot();out.rows=[];assert(r.readEntity(s.kind,s.key))
})
await test('Orden estable con rango intermedio; mover plan conserva ID, lineage y slots',async()=>{
 const r=await repository(),cycles=c.rows.filter(r=>r.kind==='cycle'),p=c.rows.find(x=>x.kind==='plan'&&x.parent===cycles[0].key),target=c.rows.filter(x=>x.kind==='plan'&&x.parent===cycles[1].key).sort((a,b)=>a.rank-b.rank)
 // Source cycle must retain plans; selected fixture plan unexecuted.
 const next=await reviseEntity(p,{parent:cycles[1].key,rank:rankBetween(target[0].rank,target[1].rank)})
 await r.executeCommand(cmd(r,[putChange(next,p)]));const saved=r.readEntity('plan',p.key);assert.equal(saved.parent,cycles[1].key);eq(saved.payload,p.payload);assert.equal(saved.payloadDigest,p.payloadDigest)
 assert.equal(rankBetween(1,2),null);assert.equal(rankBetween(null,1),0)
})
await test('Una edición actualiza solo su entidad, digest y revisión; no cambia prescripción ni resto',async()=>{
 const r=await repository(),s=find(c,'session'),next=await note(s,'Observación de prueba')
 const x=r.exportSnapshot();x.rows=x.rows.map(y=>y.kind===s.kind&&y.key===s.key?next:y)
 const changes=await diffSnapshots(r.exportSnapshot(),x);assert.equal(changes.length,1);const receipt=await r.executeCommand(cmd(r,changes));assert.equal(receipt.rev,13)
 const y=r.exportSnapshot();assert.equal(y.rows.filter(z=>z.digest!==c.rows.find(o=>o.kind===z.kind&&o.key===z.key)?.digest).length,1)
 eq(r.readEntity(s.kind,s.key).payload.prescription,s.payload.prescription)
})
await test('Comando idempotente y respuesta perdida; mismo operationId con otro contenido se rechaza',async()=>{
 const r=await repository(),s=find(c,'session'),next=await note(s,'una'),a=cmd(r,[putChange(next,s)])
 const promise=r.executeCommand(a);a.changes[0].row.payload.takeaway='mutación posterior';const ack=await promise
 assert.equal(r.readEntity(s.kind,s.key).payload.takeaway,'una')
 const retry=command({uid:ack.uid,generation:ack.generation,baseRev:12,operationId:ack.operationId,changes:[putChange(next,s)]})
 eq(await r.executeCommand(retry),ack)
 const newer=await note(next,'dos');await r.executeCommand(cmd(r,[putChange(newer,next)]))
 assert.equal((await r.executeCommand(retry)).latestRev,14);assert.equal(r.head().rev,14)
 const altered=command({...retry,changes:[putChange(await note(s,'distinto'),s)]});await assert.rejects(r.executeCommand(altered),e=>e.code==='REPLAY')
})
await test('Concurrencia de dos comandos sobre la misma base: CAS no pierde primera edición',async()=>{
 const r=await repository(),s=find(c,'session'),other=c.rows.filter(x=>x.kind==='session')[1]
 const a=cmd(r,[putChange(await note(s,'primero'),s)]),b=cmd(r,[putChange(await note(other,'segundo'),other)])
 const results=await Promise.allSettled([r.executeCommand(a),r.executeCommand(b)])
 assert.equal(results[0].status,'fulfilled');assert.equal(results[1].reason.code,'CONFLICT');assert.equal(r.head().rev,13)
 assert.equal(r.readEntity(s.kind,s.key).payload.takeaway,'primero');eq(r.readEntity(other.kind,other.key),other)
})
await test('Cambio de revisión de entidad, cuenta o generación se rechaza incluso con revisión global correcta',async()=>{
 const r=await repository(),s=find(c,'session'),next=await note(s,'no'),change=putChange(next,s)
 for(const x of [{...cmd(r,[change]),uid:'other'},{...cmd(r,[change]),generation:'other'},{...cmd(r,[change]),changes:[{...change,expected:'a'.repeat(64)}]}])await assert.rejects(r.executeCommand(x))
 assert.equal(r.head().rev,12)
})
await test('Cambios múltiples atómicos: plan eliminado y vínculo pendiente inválido revierten lote entero',async()=>{
 const r=await repository(),s=find(c,'session'),p=find(c,'plan',x=>x.id===s.payload.pid)
 const changes=[putChange(await note(s,'no debe quedar'),s),deleteChange(p)]
 await assert.rejects(r.executeCommand(cmd(r,changes)));assert.equal(r.head().rev,12);eq(r.readEntity(s.kind,s.key),s);eq(r.readEntity(p.kind,p.key),p)
})
await test('No se puede reescribir prescripción, eliminar sesión ni modificar resultado histórico sin corrección',async()=>{
 const r=await repository(),s=find(c,'session'),p=json(s.payload);p.prescription[0].min=1
 await assert.rejects(r.executeCommand(cmd(r,[putChange(await reviseEntity(s,{payload:p}),s)])),/prescripción/)
 await assert.rejects(r.executeCommand(cmd(r,[deleteChange(s)])),/eliminar/)
 const res=json(s.payload);res.results[0].rating=1;await assert.rejects(r.executeCommand(cmd(r,[putChange(await reviseEntity(s,{payload:res}),s)])),/corrección/)
 const corrected=json(s.payload);correctResult(corrected,0,{...corrected.results[0],rating:1})
 const x=await reviseEntity(s,{payload:json(corrected)});await r.executeCommand(cmd(r,[putChange(x,s)]))
 eq(r.readEntity('session',s.key).payload.corrections[0].previousResult,s.payload.results[0])
 const bad=json(x.payload);bad.corrections=[];await assert.rejects(r.executeCommand(cmd(r,[putChange(await reviseEntity(x,{payload:bad}),x)])),/corrección/)
})
await test('Corrección inventada o duplicada no se confirma, y snapshot accessor no se ejecuta',async()=>{
 const r=await repository(),s=find(c,'session'),bad=json(s.payload)
 correctResult(bad,0,{...bad.results[0],rating:1})
 bad.corrections[0].previousResult.note='evidencia inventada'
 await assert.rejects(r.executeCommand(cmd(r,[putChange(await reviseEntity(s,{payload:json(bad)}),s)])),/corrección/)
 const fake=json(s.payload);correctResult(fake,0,{...fake.results[0],rating:1});fake.corrections.push(json(fake.corrections[0]))
 await assert.rejects(r.executeCommand(cmd(r,[putChange(await reviseEntity(s,{payload:json(fake)}),s)])),/corrección/)
 const snap=json(c);let triggered=false;Object.defineProperty(snap,'rows',{enumerable:true,get(){triggered=true;return c.rows}})
 await assert.rejects(reconstruct(snap));assert(!triggered);assert.equal(r.head().rev,12)
})
await test('Confirmación de agenda y sesión en mismo lote conserva la relación; dos activas son inválidas',async()=>{
 const r=await repository(),root=await reconstruct(c),p=addPlan(root,root.cycles[0].plans[0],null,'Nuevo plan').p,o=schedule(root,p.id,'2026-12-25','18:00'),s=begin(null,p,undefined,o)
 const rank=1000000,pr=await makeEntity({kind:'plan',key:idKey(p.id),rank,payload:json(p)}),oc=await makeEntity({kind:'occurrence',key:idKey(o.id),rank,payload:json(o)}),sr=await makeEntity({kind:'session',key:idKey(s.sessionId),rank,payload:json(s)})
 await assert.rejects(r.executeCommand(cmd(r,[putChange(sr)])))
 await r.executeCommand(cmd(r,[putChange(pr),putChange(oc),putChange(sr)]));assert.equal(r.head().rev,13)
 const second=begin(root.cycles[0],root.cycles[0].plans[0]),sr2=await makeEntity({kind:'session',key:idKey(second.sessionId),rank:rank+RANK_STEP,payload:json(second)})
 await assert.rejects(r.executeCommand(cmd(r,[putChange(sr2)])));assert.equal(r.head().rev,13)
})
await test('Paginación por fecha, sin payload, cursor ligado a filtros y revisión; después de editar se invalida',async()=>{
 const r=await repository(),s=find(c,'session'),page=r.readWindow({kind:'session',order:'date',limit:1})
 assert.equal(page.rows.length,1);assert(!Object.hasOwn(page.rows[0],'payload'));assert(page.next)
 const second=r.readWindow({kind:'session',order:'date',limit:1,cursor:page.next});assert.notEqual(second.rows[0].key,page.rows[0].key)
 assert.throws(()=>r.readWindow({kind:'session',order:'rank',cursor:page.next}));assert.throws(()=>r.readWindow({kind:'session',order:'date',cursor:{...page.next,uid:'other'}}))
 await r.executeCommand(cmd(r,[putChange(await note(s,'avanza'),s)]));assert.throws(()=>r.readWindow({kind:'session',order:'date',cursor:page.next}),e=>e.code==='STALE_CURSOR')
})
await test('Relaciones por ID común incluyen planes, sesiones, origen, variantes y catálogo histórico',async()=>{
 const r=await repository(),s=find(c,'session'),pid=s.payload.pid
 const p=r.listRelations('plan',idKey(pid));assert(p.rows.some(x=>x.kind==='session'&&x.key===s.key));assert(p.rows.some(x=>x.kind==='occurrence'))
 const ex=exerciseId(s.payload.items[0]),page=r.listRelations('exercise',idKey(ex),{limit:1});assert(page.rows.length);assert(relationsOf(s).some(x=>x.kind==='exercise'&&x.key===idKey(ex)))
 if(page.next){assert(r.listRelations('exercise',idKey(ex),{after:page.next}).rows.length);assert.throws(()=>r.listRelations('exercise',idKey('otra'),{after:page.next}))}
})
await test('Nuevo anónimo con identidad explícita mantiene clave; no se puede fabricar clave legacy',async()=>{
 const r=await repository(),activity=await makeEntity({kind:'activity',key:localKey('anonymous-activity-0001'),rank:100000,payload:{date:'2026-12-26',title:'Actividad de prueba',type:'Ensayo'}})
 await r.executeCommand(cmd(r,[putChange(activity)]))
 const next=await reviseEntity(activity,{payload:{...activity.payload,title:'Cambio'}});await r.executeCommand(cmd(r,[putChange(next,activity)]));assert.equal(r.readEntity('activity',activity.key).payload.title,'Cambio')
 const key=canonicalJSON(['legacy',c.origin,'ensayos',999]),fake=await makeEntity({kind:'activity',key,rank:200000,payload:{date:'2026-12-26',title:'No inventar'}})
 await assert.rejects(r.executeCommand(cmd(r,[putChange(fake)])),/legacy/)
})
await test('Diff no empareja una nueva importación ni pierde identidades anónimas',async()=>{
 const original=parseStrictJSON(imported.source.raw);original.preferences='edición'
 const changed=await importV9(raw(original));await assert.rejects(diffSnapshots(c,changed.snapshot),/origen/)
})
await test('Comando inline excesivo no bloquea la base ni pierde borrador de quien lo envió',async()=>{
 const r=await repository(),s=find(c,'session'),next=await note(s,'x'.repeat(MAX_INLINE_BYTES+1)),x=cmd(r,[putChange(next,s)])
 await assert.rejects(r.executeCommand(x),e=>e.code==='TOO_LARGE');assert.equal(r.head().rev,12);eq(r.readEntity(s.kind,s.key),s);assert(next.payload.takeaway.length>MAX_INLINE_BYTES)
})
// Five-year scale: production code must not reconstruct whole diary per command.
// Here the reference does so deliberately to test domain parity at this scale.
const d=migrate(teacher()),example=d.cycles[0].plans[0],total=1300
for(let i=0;i<total;i++){
 const date=addDays('2021-01-04',Math.floor(i/5)*7+i%5),p=addPlan(d,example,null,'Ensayo sintético '+(i+1)).p,o=schedule(d,p.id,date,'09:00'),s=begin(null,p,undefined,o)
 s.done=true;s.date=date;s.before=2;s.after=4;s.results[0].done=true;s.results[0].timedPlay=120;s.results[0].timedRest=60;s.results[0].rating=4;s.results[0].note='Anotación sintética para medir tamaño de registros.';d.sessions.push(s)
}
const largeRaw=JSON.stringify(d),t=performance.now(),big=await importV9(largeRaw)
await test('Cinco años sintéticos: más de 22 MB, 1300 sesiones y todas las relaciones reconstruidas',async()=>{
 assert(big.source.byteCount>22000000);const rebuilt=await reconstruct(big.snapshot);assert.equal(rebuilt.sessions.length,total)
 assert.equal(await sha256(canonicalJSON(rebuilt)),big.source.semanticDigest);assert(validBackup(rebuilt))
})
const lr=await repository(big.snapshot,'five-years')
await test('Ventana de un año y edición individual sobre diario grande sin límite global de 1,5 MB',async()=>{
 const page=lr.readWindow({kind:'session',from:'2025-01-01',to:'2025-12-31',order:'date',limit:25});assert.equal(page.rows.length,25);assert(page.rows.every(r=>r.date.startsWith('2025')))
 const s=lr.readEntity(page.rows[0].kind,page.rows[0].key),next=await note(s,'Observación acotada')
 const x=cmd(lr,[putChange(next,s)]);await lr.executeCommand(x)
 assert.equal(lr.head().rev,13);assert.equal(lr.readEntity(s.kind,s.key).payload.takeaway,'Observación acotada')
 console.log('MEDICIÓN B63B1 · '+JSON.stringify({sessions:total,sourceBytes:big.source.byteCount,entities:big.snapshot.rows.length,entityBytes:byteLength(canonicalJSON(next.payload)),commandBytes:byteLength(canonicalJSON(x)),elapsedMs:Math.round(performance.now()-t)}))
})
console.log('RESUMEN: '+n+' pruebas B6.3b.1 · codec, identidad estable, fragmentos, repositorio de referencia y paridad; no API ni IDB.')
