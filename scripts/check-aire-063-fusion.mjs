// AIRE-063 · Elegibilidad del piloto de fusión documental (#148): ante la duda, manual.
import assert from 'node:assert/strict'
import {eligible,CHECKS,PATHS} from './fusion/elegible.mjs'

const head='a'.repeat(40),base='b'.repeat(40),now=new Date('2027-01-02T00:00:00Z')
const pilot={enabled:true,stopped:false,start:'2027-01-01T00:00:00Z',end:'2027-01-08T00:00:00Z'}
const file=(path,status='modified',patch='@@ -1 +1 @@\n+texto')=>({path,status,patch,additions:1,deletions:0})
const pr=(more={})=>({state:'open',draft:false,base:'main',sameRepository:true,head,baseSha:base,mainSha:base,behindBy:0,mergeable:true,files:[file(PATHS[0])],changedFiles:1,
 checks:CHECKS.map(name=>({name,sha:head,baseSha:base,status:'completed',conclusion:name===CHECKS[1]?'skipped':'success',skipReason:name===CHECKS[1]?'sin pantalla':undefined})),
 review:{ok:true,sha:head,authenticated:true,family:'ChatGPT/Codex',fullDiff:true},family:'Claude',objections:false,authorizedIssue:true,pendingDecision:false,dependenciesMet:true,deploys:false,...more})
const run=(more,p=pilot,t=now)=>eligible({pilot:p,pr:pr(more),now:t})

assert.deepEqual(run(),{ok:true,reasons:[]})
// Ni una prueba nueva: ejecuta código.
assert(!run({files:[file('scripts/check-aire-999.mjs','added',"+writeFileSync('x','y')")]}).ok)
// Misma punta, main avanzó y la comprobación es de la base anterior.
const moved='d'.repeat(40);assert(!run({baseSha:moved,mainSha:moved}).ok);assert(!run({checks:pr().checks.map(x=>({...x,baseSha:undefined}))}).ok)
const other='c'.repeat(40),checks=c=>pr().checks.map((x,i)=>i?x:{...x,...c})
for(const [why,more] of Object.entries({
 'borrador':{draft:true},'otra base':{base:'otra'},'fork':{sameRepository:false},'SHA nuevo':{head:other},'la base cambió':{mainSha:other},'atrasado':{behindBy:1},'conflicto':{mergeable:null},
 'revisión obsoleta':{review:{ok:true,sha:other,authenticated:true,family:'ChatGPT/Codex'}},'misma familia':{review:{ok:true,sha:head,authenticated:true,family:'Claude'}},'sin autenticar':{review:{ok:true,sha:head,family:'ChatGPT/Codex'}},'sin revisión':{review:undefined},'revisor desconocido':{review:{ok:true,sha:head,authenticated:true,family:'unknown'}},'autor desconocido':{family:'automático'},
 'sin lectura completa':{review:{ok:true,sha:head,authenticated:true,family:'ChatGPT/Codex'}},'parche vacío':{files:[file(PATHS[0],'modified','')]},'parche cortado':{files:[{...file(PATHS[0]),additions:2}]},'sin recuento':{files:[{...file(PATHS[0]),additions:undefined}]},
 'omitida sin motivo':{checks:pr().checks.map(x=>({...x,skipReason:undefined}))},'otra omitida':{checks:[...pr().checks,{name:'Seguridad',sha:head,status:'completed',conclusion:'skipped'}]},
 'archivo repetido':{files:[file(PATHS[0]),file(PATHS[0])],changedFiles:2},'archivo nulo':{files:[null]},
 'cancelada':{checks:checks({conclusion:'cancelled'})},'compilación omitida':{checks:checks({conclusion:'skipped'})},'falta una':{checks:pr().checks.slice(1)},'objeción':{objections:true},'sin comprobar':{objections:undefined},
 'sin autorización':{authorizedIssue:false},'decisión':{pendingDecision:true},'dependencia':{dependenciesMet:false},'despliegue':{deploys:undefined},'lista cortada':{changedFiles:2},'sin archivos':{files:[],changedFiles:0},
 'binario':{files:[file(PATHS[0],'modified',undefined)].map(f=>({...f,patch:undefined}))},'correo':{files:[file(PATHS[0],'modified','+a@b.com')]},
 ...Object.fromEntries(['AGENTS.md','CLAUDE.md','docs/ROADMAP.md','docs/DECISIONES_PEDAGOGICAS.md','docs/COORDINACION.md','.github/workflows/comprobar.yml','scripts/fusion/elegible.mjs','package.json','app/page.tsx'].map(p=>[p,{files:[file(p)]}])),
 'prueba cambiada':{files:[file('scripts/check-aire-036.mjs')]},'borrado':{files:[file(PATHS[0],'removed')]},'renombrado':{files:[file(PATHS[0],'renamed')]}
}))assert(!run(more).ok,why)
for(const [why,p,t] of [['apagado',{...pilot,enabled:false}],['sin configurar',null],['parada',{...pilot,stopped:true}],['parada sin confirmar',{...pilot,stopped:undefined}],['más de siete días',{...pilot,end:'2027-01-09T00:00:00Z'}],['sin fin',{...pilot,end:null}],['antes',pilot,new Date('2026-12-31T00:00:00Z')],['caducado',pilot,new Date(pilot.end)]])assert(!run({},p,t||now).ok,why)
assert(!eligible({pilot,now}).ok)
console.log('OK AIRE-063: ante la duda, manual')
