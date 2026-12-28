// AIRE-008 · Simulación semanal ficticia: C (varios aspectos) y A/B como comparación.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {model,summary,resolve,stateOf,omit,fit,replaceWindow,setPrimary,setPart,setRole,toggleAlso,addBlock,removeBlock,priorities,aspects,minutes,active,contextFrom,contextText,isReturn} from './simulacion/semana.mjs'
import {reviewFixture} from './b743-fixture.mjs'
import {weekEvidence} from '../app/week.mjs'
const A=model('A'),B=model('B'),C=model('C'),a=summary(A),b=summary(B),c=summary(C),before=JSON.stringify([A,B,C])
const sum=xs=>xs.reduce((n,x)=>n+x,0),weekday=[0,1,2,3,4]
for(const [x,times] of [[a,2],[b,1]]){
 assert.equal(x.aspectMinutes,70)
 for(const p of priorities)assert.deepEqual([x.byAspect[p].minutes,Object.keys(x.byAspect[p].days).length],[14,times],p)
}
assert.deepEqual(a.parts,b.parts);assert.equal(a.total,b.total)
const rest=w=>w.days.map(d=>[d.kind,d.context,d.blocks.filter(x=>x.kind!=='priority')])
assert.deepEqual(rest(A),rest(B))
console.log('OK A y B: 70 min y 14 por objetivo, en dos ocasiones o en una; el resto es idéntico.')

// C · varios aspectos cada día, énfasis cambiante y duración variable.
assert.deepEqual(C.aspects,aspects);assert.equal(aspects.length,10)
const focus=weekday.map(i=>C.days[i].blocks.filter(x=>x.role==='emphasis').map(x=>x.primary).join())
assert.equal(new Set(focus).size,5,'el énfasis cambia cada día')
for(const i of weekday)assert(aspects.filter(p=>stateOf(c,p,C.days[i].name)).length>=6,'más de dos aspectos cada día')
for(const p of aspects)assert(weekday.filter(i=>stateOf(c,p,C.days[i].name)).length>=2,p)
assert(new Set(c.days.slice(0,5).map(x=>x.total)).size>1,'los días no duran lo mismo')
assert.deepEqual(new Set(aspects.flatMap(p=>weekday.map(i=>stateOf(c,p,C.days[i].name)))),new Set(['habitual','emphasis','optional','integrated',null]))
console.log('OK C: diez aspectos, seis o más al día, énfasis distinto cada jornada y duraciones variables.')

const own=C.days.flatMap(d=>d.blocks)
assert.equal(c.total,sum(own.filter(x=>x.role!=='optional').map(minutes)));assert.equal(c.optional,sum(own.filter(x=>x.role==='optional').map(minutes)))
assert.equal(c.aspectMinutes,c.total,'cada minuto pertenece a un solo aspecto')
assert.equal(c.total,sum(c.days.map(x=>x.total)))
const many=aspects.filter(p=>p!=='Notas largas').reduce((w,p)=>w.days[0].blocks[0].also.includes(p)?w:toggleAlso(w,0,0,p),C),m=summary(many)
assert.equal(m.total,c.total);assert.deepEqual(m.parts,c.parts)
assert.deepEqual(aspects.map(p=>m.byAspect[p].minutes),aspects.map(p=>c.byAspect[p].minutes));assert(m.byAspect.Bending.integrated.length>c.byAspect.Bending.integrated.length)
assert.throws(()=>toggleAlso(C,0,0,'Notas largas'))
console.log('OK Lo integrado suma ocasiones, nunca minutos; lo opcional va aparte.')

let w=setRole(C,0,0,'emphasis');assert.equal(stateOf(summary(w),'Notas largas','Lunes'),'emphasis')
w=addBlock(w,5,'Registro');assert.equal(summary(w).days[5].total,5);w=removeBlock(w,5,0);assert.equal(summary(w).total,c.total)
w=setPart(C,1,0,'play',20);assert.equal(summary(w).total,c.total+11)
assert.throws(()=>addBlock(C,6,'Registro'),/protegido/);assert.throws(()=>setPart(A,0,0,'rest',1.5));assert.throws(()=>setPart(A,0,0,'rest',null));assert.throws(()=>setRole(C,0,0,'x'))
console.log('OK El reparto se edita: papel, minutos, aspectos integrados, añadir y quitar.')

// Defecto 1 · cambiar de objetivo arrastraba datos del ejercicio anterior.
const j=A.days[0].blocks.findIndex(x=>x.primary==='Coordinación');assert(A.days[0].blocks[j].noTempo)
const changed=setPrimary(A,0,j,'Fraseo').days[0].blocks[j]
assert(!('noTempo' in changed));assert.deepEqual(changed.also,['Ligado']);assert.equal(minutes(changed),7)
assert.deepEqual(setPrimary(C,0,4,'Escalas').days[0].blocks[4].also,[])
console.log('OK Defecto 1: el nuevo ejercicio no hereda «sin BPM» ni otros datos.')

// Defecto 2 · acortar borraba el plan: al recuperar tiempo no volvían los ejercicios.
for(const x of [A,B,C])for(const i of weekday)for(let n=0;n<=120;n+=3){
 const short=fit(x,i,n),d=resolve(short).days[i],old=x.days[i].blocks,plan=sum(old.map(minutes)),pause=xs=>sum(xs.map(y=>y.rest))
 assert(sum(d.blocks.map(minutes))<=n);assert.equal(d.free,n-sum(d.blocks.map(minutes)))
 assert.equal(sum(d.blocks.map(minutes))+sum(d.notes.map(y=>y.minutes)),plan);assert.equal(pause(d.blocks)+pause(d.notes),pause(old))
 assert.deepEqual(short.days[i].blocks,old,'el plan se conserva')
 if(n>=plan)assert.deepEqual(d.blocks,old,'más tiempo no añade trabajo')
 assert.deepEqual(summary(fit(short,i,200)).days[i].total,summary(x).days[i].total);assert.deepEqual(fit(short,i,null),x)
}
const less=resolve(fit(C,0,40)).days[0].blocks.map(x=>x.role);assert(!less.includes('optional')&&less.filter(x=>x==='emphasis').length===2)
assert.deepEqual(omit(omit(C,1),1,false),C);assert.deepEqual(replaceWindow(replaceWindow(A,2,'Clase'),2,null),A)
assert.deepEqual(summary(fit(replaceWindow(A,0,'Clase'),0,8)),summary(replaceWindow(fit(A,0,8),0,'Clase')),'el orden de los ajustes no importa')
console.log('OK Defecto 2: tiempo, omisión y clase son reversibles; cada pausa retirada queda indicada.')

// Defecto 3 · un ejercicio con 0 minutos activos contaba como día trabajado.
let zero=C;for(const k of ['play','off'])zero=setPart(zero,1,3,k,0)
const z=summary(zero);assert.equal(active(zero.days[1].blocks[3]),0);assert.notEqual(z.byAspect.Articulación.days.Martes,'emphasis')
assert.equal(z.days[1].total,c.days[1].total-12,'su descanso sigue ocupando tiempo')
let none=A;for(const k of ['play','off'])none=setPart(none,0,1,k,0)
const back=x=>isReturn(x,2,x.days[2].blocks.find(y=>y.primary==='Ligado'))
assert.equal(back(A),true);assert.equal(back(none),false);assert.equal(back(omit(A,0)),false)
console.log('OK Defecto 3: sin tiempo activo no hay día trabajado ni ocasión de comprobar.')

const o=summary(omit(C,1));assert.equal(o.total,c.total-c.days[1].total)
o.days.forEach((x,i)=>i!==1&&assert.deepEqual(x,c.days[i]));assert.deepEqual([o.days[5].total,o.days[6].kind],[0,'rest'])
assert.throws(()=>omit(C,6));assert.throws(()=>fit(C,6,20))
const cl=resolve(replaceWindow(A,2,'Clase')).days[2].context,re=resolve(replaceWindow(A,0,'Ensayo exigente')).days[0].context
assert.equal(cl.length,1,'la clase de la agenda no se duplica');assert.match(contextText(cl[0]),/no se suma/)
assert.equal(re[0].planned,null);assert.match(contextText(re[0]),/desconocido/);assert.equal(summary(replaceWindow(A,0,'Ensayo exigente')).total,a.total-14)
assert.equal(JSON.stringify([A,B,C]),before);assert(!/repertorio|obra|frase de clase/i.test(before))
console.log('OK Omitir no compensa; el descanso está protegido; clase y ensayo no inventan minutos.')

const d=reviewFixture();d.ensayos.push({date:'2026-12-23',type:'Ensayo',title:'Ficticio'})
const raw=JSON.stringify(d),real=contextFrom(weekEvidence(d,'2026-12-23','2026-12-27'))
assert.equal(real.length,7);assert.equal(real.find(x=>x.date==='2026-12-23').activities,1);assert.equal(JSON.stringify(d),raw)
for(const f of readdirSync(new URL('../app',import.meta.url)))if(/\.(mjs|tsx?)$/.test(f))assert(!readFileSync(new URL('../app/'+f,import.meta.url),'utf8').includes('simulacion/'),f)
console.log('OK Lee el contexto de un diario ficticio sin modificarlo; la aplicación no usa la simulación.')
