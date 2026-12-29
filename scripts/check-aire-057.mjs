// AIRE-057 · Ajustar solo la sesión de hoy: cabe con sus pausas, no corta series y conserva el original. Datos ficticios.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {preview,alternatives,budget,keyOf} from '../app/session-adjust.mjs'
import {reviewFixture} from './b743-fixture.mjs'
import {addScheduledPlan} from '../app/agenda.mjs'
import {start,timeline} from '../app/model.js'
import {begin,setup} from '../app/engine.mjs'
import {minimumMinutes} from '../app/week.mjs'
import {catalogueEntries} from '../app/catalogue.mjs'
import {isMain} from '../app/main-reference.mjs'
import {currentDiary} from '../app/persistence.mjs'

const now='2026-12-16',clone=structuredClone
const it=(name,c,min,group,more={})=>({c,kind:'standard',method:'Ficticio',name,exerciseId:'f-'+name,min,group,bpm:'',ref:'',variant:'',...more})
const route=['Do4','Mi4','Sol4','Do5'].map((note,i)=>({id:'n'+i,note,on:20,off:20,dynamic:'mp'}))
// 50 min de estudio y 10 de pausas. La serie de «Ligados» necesita 10 min enteros; «Largas», 3.
const plan=()=>({title:'Ficticia de 60',groups:[{title:'',pause:5},{title:'',pause:5},{title:'',pause:0}],items:[
 it('Largas',1,10,0,{kind:'long',noteRoute:route,priority:'Prioritario'}),it('Flujo',3,8,0,{priority:'Prioritario'}),
 it('Ligados',4,12,1,{play:'60',rest:'60',attempt:'5',bpm:'96',also:'registro',priority:'Prioritario'}),it('Picado',6,8,1,{priority:'Complementario'}),
 it('Escala',7,7,2,{also:'articulacion,registro',priority:'Complementario'}),it('Agudo',8,5,2,{priority:'Mantenimiento'})]})
const P=plan(),raw=JSON.stringify(P),of=(p,n,id)=>{const o=alternatives(p,n).options.find(x=>x.id===id);return o&&preview(p,o.edits,n)}

assert.deepEqual(budget(P),{work:50,pauses:10,total:60})
for(const n of [40,35]){
 assert.deepEqual(alternatives(P,n).options.map(x=>x.id),['mantener','menos','cortos']);assert.equal(of(P,n,'mantener').free,n-60)
 assert.equal(of(P,n,'cortos').after.total,n);assert.equal(of(P,n,'cortos').after.pauses,10)
}
{
 const v=of(P,40,'menos');assert.deepEqual([v.after,v.free],[{work:30,pauses:5,total:35},5],'la tanda vacía se va con su pausa')
 assert.deepEqual(v.items.filter(x=>x.to).map(x=>x.name),['Largas','Flujo','Ligados']);assert.deepEqual(v.lost,['Articulación'],'Registro sigue como secundaria en «Ligados»')
 assert(!of(P,20,'cortos')&&/sin cortar/.test(alternatives(P,20).notes.join()));assert(!of(P,2,'menos'))
}
// En cualquier tiempo, lo ofrecido cabe, no corta series y no cambia nada más que los minutos.
for(let n=1;n<=70;n++)for(const {id,edits} of alternatives(P,n).options)if(id!=='mantener'){
 const v=preview(P,edits,n);assert(v.free>=0,n+' '+id);assert(v.items.every(x=>!x.cut));assert(v.draft.items.every(b=>!setup(b).enabled||b.min>=minimumMinutes(b)))
 for(const {index,min,group,...b} of v.draft.items){const {min:m,group:g,...o}=P.items[index];assert.deepEqual(b,o)}
}
{
 const home=plan();home.items[1]={...catalogueEntries(reviewFixture(now)).find(isMain).b,min:8,group:0,priority:'Mantenimiento'}
 for(let n=8;n<60;n++)assert(!alternatives(home,n).options.find(x=>x.id==='menos').edits['1']?.omit,'la referencia principal sale la última')
 const bare=plan();for(const b of bare.items)delete b.priority;assert.match(alternatives(bare,40).notes.join(),/no todos los ejercicios tienen la tuya/);assert.deepEqual(alternatives(P,40).notes,[])
}
{
 // Un plan antiguo puede traer ya una serie con menos minutos de los que necesita.
 const old=(series,free)=>({title:'Antigua',groups:[{title:'',pause:0}],items:[it('Serie',4,5,0,{play:'60',rest:'60',attempt:'5',priority:series}),it('Libre',6,10,0,{priority:free})]})
 const a=alternatives(old('Prioritario','Mantenimiento'),10);assert.deepEqual(a.options.map(x=>x.id),['mantener']);assert.match(a.notes.join(),/«Serie» ya tiene en tu plan 5 min y su serie completa necesita 10/)
 const b=alternatives(old('Mantenimiento','Prioritario'),10);assert.deepEqual(b.options.map(x=>x.id),['mantener','menos'],'si la cortada sale, lo que queda sí está completo');assert.deepEqual(preview(old('Mantenimiento','Prioritario'),b.options[1].edits,10).items.map(x=>x.to),[0,10])
 assert.equal(preview(old('',''),{1:{min:5}},10).items[0].cut,10,'a mano se puede, con aviso')
}
console.log('OK 1 De 1 a 70 min: cada alternativa cabe con sus pausas y conserva series y parámetros.')

assert.deepEqual([alternatives(P,90).options.length,preview(P,{},90).free,preview(P,{},90).draft.items.length],[1,30,6]);assert.equal(preview(P).free,null,'sin dato no se supone tiempo')
{
 const same=preview(P);assert.deepEqual([same.changed,same.draft.mode],[false,undefined])
 const cut=preview(P,{2:{min:7}},60);assert.deepEqual([cut.items[2].cut,cut.items[2].to,cut.draft.mode],[10,7,'Ajustada'],'cortar una serie se puede, pero se avisa')
 assert.equal(preview(P,{2:{min:12}}).items[2].cut,null);assert.equal(preview(P,{3:{min:2}}).items[3].cut,null,'sin serie con reloj no se inventa un mínimo')
 assert.equal(preview(P,{2:{min:'',omit:true}}).items[2].to,0);assert.equal(preview(P,Object.fromEntries(P.items.map((_,i)=>[i,{omit:true}]))).draft,null)
 for(const min of ['',0,1.5,121,'x'])assert.throws(()=>preview(P,{0:{min}}),/entre 1 y 120/)
 assert.throws(()=>preview(P,{9:{min:5}}),/ha cambiado/);for(const n of [0,-1,1441,2.5])assert.throws(()=>preview(P,{},n))
}
console.log('OK 2 Más tiempo no añade trabajo; la edición avisa de series cortadas y rechaza valores no válidos.')

{
 const d=reviewFixture(now);for(const k of ['sessions','agenda','standalone','ensayos','dayLabels','goals'])d[k]=[]
 const {p}=addScheduledPlan(d,plan(),null,'Ficticia',now),o=d.agenda.at(-1),kept=JSON.stringify(p)
 const a=alternatives(p,40).options.find(x=>x.id==='menos'),v=preview(p,a.edits,40),s=begin(null,p,{...start(v.draft),before:'',timer:{at:0,pos:0,left:timeline(v.after.work)[0]*60}},o)
 assert.equal(JSON.stringify(p),kept,'el plan no cambia');assert.deepEqual([budget({items:s.prescription,groups:s.originalGroups}).total,budget({items:s.adaptation,groups:s.adaptedGroups}).total],[60,35])
 assert.deepEqual(s.items.map(b=>b.name),['Largas','Flujo','Ligados']);assert(s.items.every(b=>keyOf(p.items[b.planIndex])===b.slotId),'cada ejercicio sigue unido al suyo del plan')
 s.date=now;d.sessions.push(s);assert(currentDiary(d),'el diario actual lo admite sin campos nuevos')
}
assert.equal(JSON.stringify(P),raw)
{
 const code=['../app/session-adjust.mjs','../app/practice.tsx'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8')),ui=code[1].slice(code[1].indexOf('export function Adapt('),code[1].indexOf('function HistoryChart('))
 assert(!/fatig/i.test(code[0]),'la fatiga no entra en el cálculo');assert(ui.includes('Si hay dolor o pérdida de control, no toques.'))
 assert(!/deuda|recuperar|pendiente|esfuerzo|dificultad/i.test(ui),'sin deuda ni la orientación de §6, aún sin aprobar')
}
console.log('OK 3 Al preparar: plan intacto, original y acordado guardados, y la fatiga no recorta nada.')
