// AIRE-068 · Orientación de dificultad técnica y esfuerzo físico al cambiar un ejercicio solo hoy. Contexto, no medida ni regla. Datos ficticios.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {preview,parameters,orientation,alternatives} from '../app/session-adjust.mjs'
import {reviewFixture} from './b743-fixture.mjs'
import {addScheduledPlan} from '../app/agenda.mjs'
import {start,timeline} from '../app/model.js'
import {begin,setup} from '../app/engine.mjs'
import {currentDiary} from '../app/persistence.mjs'

const now='2026-12-16',it=(name,c,min,group,more={})=>({c,kind:'standard',method:'Ficticio',name,exerciseId:'f-'+name,min,group,bpm:'',ref:'',variant:'',...more})
const P={title:'Ficticia',groups:[{title:'',pause:5},{title:'',pause:0}],items:[
 it('Serie',4,12,0,{play:'60',rest:'60',attempt:'5',bpm:'96'}),it('Tempo',6,8,0,{bpm:'72'}),it('Libre',7,7,1,{tempo:false}),
 it('Largas',1,10,1,{kind:'long',bpm:'60',noteRoute:[{id:'n',note:'Do4',on:20,off:20,dynamic:'mp'}]}),it('Sin descanso',4,6,1,{play:'20',attempt:'3'})]},raw=JSON.stringify(P)
const read=(i,edit)=>preview(P,{[i]:edit}).items[i].changes.map(x=>[x.axis,x.from,x.to,x.technical,x.physical])

assert.deepEqual(P.items.map(b=>Object.keys(parameters(b)).join()),['bpm,play,attempt,rest','bpm','','','play,attempt,rest'].map((x,i)=>i===4&&parameters(P.items[4]).bpm?'bpm,'+x:x))
// La tabla aprobada, en los dos sentidos.
for(const [edit,...row] of [[{bpm:104},'bpm',96,104,'más','no se sabe'],[{bpm:88},'bpm',96,88,'menos','no se sabe'],[{play:70},'play',60,70,'no se sabe','más'],[{play:50},'play',60,50,'no se sabe','menos'],
 [{attempt:6},'attempt',5,6,'igual','más'],[{attempt:4},'attempt',5,4,'igual','menos'],[{rest:75},'rest',60,75,'igual','menos'],[{rest:45},'rest',60,45,'igual','más']])assert.deepEqual(read(0,edit),[row])
assert.deepEqual(read(0,{bpm:104,rest:75}).map(x=>x[0]),['bpm','rest'],'dos cambios se leen por separado, sin sumarse ni compensarse')
assert.deepEqual(preview(P,{0:{bpm:104}}).items[0].changes[0].beats,[96,104]);assert.equal(preview(P,{1:{bpm:80}}).items[1].changes[0].beats,null)
// Los minutos, omitir y repetir el mismo valor no están en la tabla: no se dice nada.
for(const edit of [{min:10},{omit:true},{bpm:96,play:60}])assert.deepEqual(read(0,edit),[]);assert.equal(preview(P,{0:{bpm:96}}).changed,false)
assert.deepEqual(read(3,{bpm:90}),[],'las notas largas no se cambian desde aquí');assert.equal(preview(P,{3:{bpm:90}}).draft.items[3].bpm,'60')
assert.deepEqual(orientation(P.items[0],P.items[0]),[])
{
 // Mismo intervalo que Planificación y Rutinas: un tempo que Aire ya admite se puede ajustar hoy.
 const fast={...P,items:[{...P.items[0],bpm:'320'},{...P.items[1],bpm:'1000'}]},at=(i,bpm)=>preview(fast,{[i]:{bpm}})
 assert.equal(at(0,321).draft.items[0].bpm,'321');assert.equal(at(0,1000).draft.items[0].bpm,'1000');assert.equal(at(1,999).draft.items[1].bpm,'999')
 assert.throws(()=>at(1,1001),/números enteros/)
}
console.log('OK 1 La orientación aprobada, eje por eje, y nada donde la tabla no dice nada.')

{
 const v=preview(P,{0:{attempt:8}});assert.equal(v.items[0].cut,16,'más repeticiones piden más minutos: se avisa');assert.equal(v.after.total,v.before.total,'los minutos no cambian solos')
 const q=setup(preview(P,{4:{play:30}}).draft.items[4]);assert.deepEqual([q.on,q.off,q.count],[30,setup(P.items[4]).off,3],'alargar no cambia el descanso por detrás')
 for(const bad of [{bpm:''},{bpm:0},{bpm:1001},{play:0},{attempt:1.5},{rest:-1},{rest:'x'}])assert.throws(()=>preview(P,{0:bad}),/números enteros/)
 for(const {edits} of alternatives(P,30).options)assert(preview(P,edits,30).items.every(x=>!x.changes.length),'ninguna alternativa toca tempo ni series')
}
{
 const d=reviewFixture(now);for(const k of ['sessions','agenda','standalone','ensayos','dayLabels','goals'])d[k]=[]
 const {p}=addScheduledPlan(d,P,null,'Ficticia',now),o=d.agenda.at(-1),kept=JSON.stringify(p),key=p.items[0].slotId,v=preview(p,{[key]:{bpm:88,rest:75}})
 const s=begin(null,p,{...start(v.draft),before:'8',timer:{at:0,pos:0,left:timeline(v.after.work)[0]*60}},o)
 assert.equal(JSON.stringify(p),kept,'el plan no cambia');assert.deepEqual([s.prescription[0].bpm,s.adaptation[0].bpm,s.adaptation[0].rest,s.items[1].bpm],['96','88','75','72'])
 assert(!JSON.stringify(s).includes('no se sabe'),'la orientación no se guarda');s.date=now;d.sessions.push(s);assert(currentDiary(d),'sin campos nuevos')
}
assert.equal(JSON.stringify(P),raw)
{
 // Solo la pantalla la muestra: ningún cálculo de Aire la consulta.
 const users=readdirSync(new URL('../app',import.meta.url)).filter(f=>/\.(mjs|tsx|js)$/.test(f)&&f!=='session-adjust.mjs'&&/orientation\(|session-adjust/.test(readFileSync(new URL('../app/'+f,import.meta.url),'utf8')));assert.deepEqual(users,['practice.tsx'])
 const ui=readFileSync(new URL('../app/practice.tsx',import.meta.url),'utf8');for(const x of ['Es una orientación, no una medida','La fatiga acumulada también puede hacer más difícil la ejecución','Ir más lento no es descargar'])assert(ui.includes(x),x)
}
console.log('OK 2 Solo hoy: plan intacto, sin guardar la orientación ni usarla para proponer.')
