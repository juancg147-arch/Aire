// AIRE-052 · Panel de coordinación, con issues, PR y comentarios ficticios. No usa la red.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unstarted,model,render,place,verdict,automatic,authorizations,requests,field,needs,unclear,met,claim,takeable,pending,ROUNDS,START,END} from './coordinacion.mjs'

const apps={claude:{slug:'claude'},gpt:{slug:'chatgpt-codex-connector'}},owner='juan',now=Date.parse('2026-12-29T12:00:00Z')
const user={login:owner,type:'User'},base='https://api.github.com/repos/x/y/issues/'
let tick=0
const say=(at,who,body)=>({id:tick+1,issue_url:base+at,html_url:'https://github.com/c/'+(++tick),user,body,performed_via_github_app:apps[who]||null,created_at:new Date(Date.parse('2026-12-29T08:00:00Z')+tick*6e4).toISOString()})
const issue=(number,names,body='',more={})=>({number,title:'Tarea '+number,state:'open',user,body,labels:names.map(name=>({name})),updated_at:'2026-12-29T11:00:00Z',...more})
const green=[{name:'Compilación y pruebas',status:'completed',conclusion:'success'},{name:'Recorridos',status:'completed',conclusion:'skipped'}]
const pr=(number,sha,more={})=>({number,title:'PR '+number,state:'open',draft:false,mergeable:true,user,body:'Issue #1',labels:[],performed_via_github_app:apps.claude,head:{ref:'claude/x-'+number,sha:sha.repeat(40).slice(0,40)},updated_at:'2026-12-29T11:00:00Z',checks:green,files:['app/'+number+'.mjs'],...more})
const build=(pulls,comments=[],issues=[])=>model({issues:[...issues,...pulls.map(p=>({...p,pull_request:{}}))],comments,pulls,owner,now})
const ready=(p,comments,rest=[])=>build([p,...rest],comments).ready.some(x=>x.number===p.number)

// Conformidad: de otra familia, para la última versión y sin que baste citarla.
const ok=[say(50,'gpt','**Conforme en `aaaaaaa`.** Sin objeciones.')]
assert(ready(pr(50,'a'),ok))
assert(!ready(pr(50,'b'),ok),'una conformidad anterior no vale')
assert(!ready(pr(50,'a'),[say(50,'claude','Conforme en aaaaaaa')]),'el autor no se da conformidad')
assert(!ready(pr(50,'a',{performed_via_github_app:null}),[say(50,'claude','Conforme en aaaaaaa')]),'tampoco si el PR no registra la aplicación')
assert(!ready(pr(50,'a'),[say(50,'gpt','> Conforme en aaaaaaa')]),'una cita no es conformidad')
assert(!ready(pr(50,'a'),[say(50,'gpt','Falta el «Conforme en aaaaaaa»')]))
assert(!ready(pr(50,'a'),[...ok,say(50,'gpt','No conforme en aaaaaaa: falla un caso')]),'vale el último dictamen')
assert.equal(verdict([say(50,'gpt','### No conforme en aaaaaaa')],'Claude').ok,false)
// Sin arrancar por cuota: no es rojo ni verde.
assert(unstarted('The job was not started because recent account payments have failed or your spending limit needs to be increased.'));assert(!unstarted('Process completed with exit code 1.'))
{const row=build([pr(50,'a',{checks:[{name:'z',status:'completed',conclusion:'failure',unstarted:true}]})],ok).prs[0];assert.equal(row.state,'pendiente de pruebas');assert.deepEqual(row.fix,[]);assert.match(row.ci,/no arrancaron/)}
// Repositorio público: lo que escriba otra cuenta no es dictamen, ni tarea, ni PR del panel.
{const stranger={user:{login:'ajeno',type:'User'}},fake=build([pr(50,'a')],ok.map(c=>({...c,...stranger})));assert.notEqual(fake.prs[0].state,'preparado');assert.equal(build([pr(50,'a',stranger)],ok).prs.length,0);assert.equal(build([pr(50,'a')],ok).prs[0].state,'preparado');const robot={user:{login:'externo[bot]',type:'Bot'}};assert.equal(build([pr(50,'a',robot)],ok).prs.length,0,'un robot externo tampoco');assert.notEqual(build([pr(50,'a')],ok.map(c=>({...c,...robot}))).prs[0].state,'preparado');assert.equal(build([pr(50,'a',{user:{login:'dependabot[bot]',type:'Bot'}})],ok).prs.length,1)}
// También la relectura al tomar una tarea descarta lo ajeno.
assert(readFileSync(new URL('./coordinacion.mjs',import.meta.url),'utf8').includes("claim((await all('/issues/'+n+'/comments')).filter(c=>trusted("))
// Cada condición de integración, por separado.
for(const more of [{draft:true},{mergeable:false},{mergeable:null},{checks:[]},{checks:[...green,{name:'z',status:'in_progress',conclusion:null}]},{checks:[...green,{name:'z',status:'completed',conclusion:'failure'}]},{checks:[...green,{name:'z',status:'completed',conclusion:'cancelled'}]},{labels:[{name:'bloqueado'}]}])assert(!ready(pr(50,'a',more),ok),JSON.stringify(more))
assert(!ready(pr(50,'a',{body:'Issue #1 · Depende de: #51'}),ok,[pr(51,'c')]),'espera a un PR abierto')
// Un requisito solo se cumple si entró en main o terminó. Cerrado sin integrar, desconocido o sin número: bloquea.
{
 const closed=(more={})=>[{...issue(49,[]),state:'closed',closed_at:'2026-12-29T10:00:00Z',...more}],waits=(rest,body='Issue #1 · Depende de: #49')=>build([pr(50,'a',{body})],ok,rest).prs[0]
 assert(waits(closed({pull_request:{merged_at:'2026-12-29T10:00:00Z'}})).ready,'PR fusionado');assert(waits(closed({state_reason:'completed'})).ready,'issue terminado')
 for(const [why,rest] of [['cerrado sin integrar',closed({pull_request:{merged_at:null}})],['cerrado sin integrar',closed({pull_request:{}})],['cerrado sin terminar',closed({state_reason:'not_planned'})],['no se encuentra',[]]]){const p=waits(rest);assert(!p.ready&&p.state==='bloqueado por dependencias',why);assert(p.reasons[0].includes(why),why)}
 for(const body of ['Issue #1 · Depende de: el PR del panel','Issue #1 · Depende de: PR 49']){assert(unclear(body));assert(!waits([],body).ready,body)}
 for(const body of ['Issue #1 · Depende de: ninguno','Depende de: **ninguno**.','Issue #1','Depende de: ninguno · Alcance: preparatorio'])assert(!unclear(body),body)
 assert.equal(met({state:'open'}),'abierto')
}
assert.deepEqual(needs('Issue #107 · Depende de: ninguno\nRelacionado con #3'),[])
assert.equal(build([pr(50,'a')],ok,[issue(1,['en curso'],'',{blockedBy:[2]}),issue(2,['en curso'])]).ready.length,0,'lo que bloquea al issue bloquea su PR')
assert.equal(build([pr(50,'a')],ok,[issue(1,['en curso'],'',{blockedBy:[2]}),{...issue(2,[]),state:'closed',state_reason:'completed',closed_at:'2026-12-29T10:00:00Z'}]).ready.length,1)
// Con la decisión de su tarea pendiente, solo se integra lo preparatorio. La aplicación nunca, aunque el PR lo declare.
{
 const asks=[issue(1,['decisión de Juan'],'- Decide: ¿sí?',{askedAt:'2026-12-29T07:00:00Z'})],prep='Issue #1 · Depende de: ninguno · Alcance: preparatorio',at=(files,body='Issue #1',c=ok)=>build([pr(50,'a',{files,body})],c,asks)
 assert(at(['docs/x.md']).ready[0].warn===1&&render(at(['docs/x.md']),now).includes('decisión que sigue pendiente, #1'))
 assert.equal(at(['scripts/x.mjs']).prs[0].state,'pendiente de autorización');assert(at(['scripts/x.mjs'],prep).prs[0].ready)
 for(const files of [['app/x.mjs'],['app/x.mjs','docs/x.md'],['.github/workflows/x.yml'],[]])assert(!at(files,prep).prs[0].ready,files.join())
 assert(render(at(['app/x.mjs']),now).split('## Para los agentes')[0].includes('espera esta respuesta:** #50'))
 assert(!at(['app/x.mjs'],'Issue #1',[...ok,say(1,'','Autorizo')]).prs[0].ready,'responder no basta: hay que aplicar la respuesta')
 assert(build([pr(50,'a',{files:['app/x.mjs']})],ok,[issue(1,[])]).prs[0].ready,'sin la etiqueta, ya aplicada, se puede')
}
// Dos revisores: una conformidad no tapa la objeción del otro a esa versión. Se levanta por escrito.
{
 const no=say(50,'gpt','No conforme en aaaaaaa — falla un caso'),yes=say(50,'gpt','Conforme en aaaaaaa'),done=say(50,'gpt','Objeciones resueltas en aaaaaaa: era un error mío')
 assert(!ready(pr(50,'a'),[no,yes]));assert.equal(build([pr(50,'a')],[no,yes]).prs[0].state,'por corregir');assert(ready(pr(50,'a'),[no,done]))
 assert(!ready(pr(50,'a'),[no,say(50,'claude','Objeciones resueltas en aaaaaaa')]),'el autor no levanta la objeción');assert(ready(pr(50,'b'),[no,say(50,'gpt','Conforme en bbbbbbb')]),'una versión nueva empieza de cero')
}
// En rojo mientras espera a otro PR: primero ese otro. Una objeción, en cambio, se corrige ya.
{const red={body:'Issue #1 · Depende de: #51',checks:[{name:'z',status:'completed',conclusion:'failure'}]},at=c=>build([pr(50,'a',red),pr(51,'c')],c).prs[0].state;assert.equal(at(ok),'bloqueado por dependencias');assert.equal(at([say(50,'gpt','No conforme en aaaaaaa')]),'por corregir')}
// Orden: antes el PR del que depende otro.
{const m=build([pr(60,'a'),pr(61,'b'),pr(62,'c',{body:'Issue #1 · Depende de: #61'})],[say(60,'gpt','Conforme en aaaaaaa'),say(61,'gpt','Conforme en bbbbbbb')]);assert.deepEqual(m.ready.map(p=>p.number),[61,60])}
// La revisión automática informa, pero no vale como conformidad; solo cuenta la de la última versión.
{
 const bot=(state,sha='a'.repeat(40))=>({...say(50,'gpt','<!-- codex-review-state:v1 '+JSON.stringify({code_review:{commit_sha:sha,status:'completed',has_unresolved_findings:state}})+' -->'),user:{login:'chatgpt-codex-connector[bot]',type:'Bot'}})
 assert(!ready(pr(50,'a'),[bot(false)]));assert.equal(automatic([bot(false)],'a'.repeat(40)),'sin hallazgos');assert.equal(automatic([bot(true)],'a'.repeat(40)),'con hallazgos');assert.equal(automatic([bot(true)],'b'.repeat(40)),'')
 // Sus hallazgos sobre la última versión impiden integrar, aunque haya conformidad anterior o posterior, hasta que otra familia los dé por resueltos.
 const found=bot(true);for(const c of [[...ok,found],[found,say(50,'gpt','Conforme en aaaaaaa')]]){assert(!ready(pr(50,'a'),c));assert(build([pr(50,'a')],c).prs[0].fix.includes('hallazgos de Codex'))}
 assert(ready(pr(50,'a'),[...ok,found,say(50,'gpt','Objeciones resueltas en aaaaaaa')]));assert(!ready(pr(50,'a'),[...ok,say(50,'gpt','Objeciones resueltas en aaaaaaa'),bot(true)]),'un hallazgo posterior vuelve a contar')
 // Pedir la revisión automática: una vez por versión, con las pruebas en verde y un tope por PR.
 const call=()=>say(50,'claude','@codex review'),state=(c,more)=>build([pr(50,'a',more)],c).prs[0].ask
 assert.equal(state([]),'');assert.match(state(ok),/ya tiene dictamen/);assert.match(state([call()]),/ya está pedida/);assert.match(state([call(),bot(false)]),/ya está revisada/);assert.match(state([call(),found]),/ya está revisada/)
 const old=()=>bot(true,'c'.repeat(40));assert.equal(state([call(),old()]),'');assert.match(state(Array.from({length:ROUNDS},()=>[call(),old()]).flat()),/a mano/)
 for(const more of [{draft:true},{checks:[]},{mergeable:false},{performed_via_github_app:apps.gpt,head:{ref:'codex/x',sha:'a'.repeat(40)}}])assert(state([],more),JSON.stringify(more))
}
// Cruces de archivos, con y sin orden declarado.
{const m=build([pr(60,'a',{files:['app/x.css']}),pr(61,'b',{files:['app/x.css'],body:'Issue #1 · Depende de: #60'}),pr(62,'c',{files:['app/x.css']})]);assert.deepEqual(m.overlaps.map(o=>[o.a,o.b,o.ordered]),[[60,61,true],[60,62,false],[61,62,false]])}

// Autorizaciones: Juan, en cualquier issue; un agente, solo en el registro y marcado como transmitido.
const auth=c=>authorizations(c,9,owner).map(a=>[a.targets,a.yes,a.direct])
assert.deepEqual(auth([say(110,'','Autorizo, con la recomendación')]),[[[110],true,true]])
assert.deepEqual(auth([say(110,'','No autorizo todavía')]),[[[110],false,true]])
assert.deepEqual(auth([say(110,'claude','Autorizo')]),[],'un agente no autoriza')
assert.deepEqual(auth([say(9,'claude','Autorizado #104 · solo el primer lote, no #115')]),[[[104],true,false]])
assert.deepEqual(auth([say(9,'','Autorizo #110 y #113\nRetirado #104')]),[[[110,113],true,true],[[104],false,true]])
assert.deepEqual(auth([say(9,'claude','> Autorizo #110')]),[])
// Si mezcla, condiciona o niega, no autoriza nada: alguien tiene que leerlo.
for(const x of ['Autorizo #110, pero no #113','Autorizo #110 si #100 está integrado','Autorizo solo #110','Autorizo #110 (no #113)','Autorizo, pero solo la primera','No autorizo #110, pero sí #113','Autorizo todo menos #113']){const [a]=authorizations([say(9,'',x.replace('Autorizo, pero','Autorizo #110, pero'))],9,owner);assert(!a.yes&&a.doubtful,x);assert(render(build([],[say(9,'',x)],[issue(9,['referencia'],'',{title:'Autorizaciones de Juan'})]),now).includes('Por interpretar')||!/#\d/.test(x),x)}
assert.deepEqual(auth([say(9,'','Autorizo #110, #111 e #113. Adelante')]),[[[110,111,113],true,true]]);assert.deepEqual(auth([say(9,'','No autorizo #110 todavía')]),[[[110],false,true]])
assert.deepEqual(auth([{...say(110,'','Autorizo'),user:{login:'otra',type:'User'}}]),[],'otra cuenta no es Juan')

// Solicitudes: abiertas hasta un «Resuelto» en la misma conversación.
const ask=say(105,'claude','Solicitud para Codex: contrastar la retención')
assert.equal(requests([ask])[0].to,'Codex')
assert.equal(requests([ask,say(106,'gpt','Resuelto')]).length,1)
assert.equal(requests([ask,say(105,'gpt','**Resuelto** en abc')]).length,0)
{const want=say(50,'gpt','Solicitud para Codex: revisión de aaaaaaa');assert.equal(build([pr(50,'a')],[want]).requests.length,1);assert.equal(build([pr(50,'a')],[want,...ok]).requests.length,0,'revisión ya hecha');assert.equal(build([pr(50,'b')],[want,...ok]).requests.length,1)}

// Tareas: formatos ya usados en Aire, estado y relevo por falta de movimiento.
assert.equal(field('**Responsable:** Claude Code. **Revisión:** Codex.','Responsable'),'Claude Code')
assert.equal(field('- **Zonas de escritura:** `a.mjs`, `b.mjs`.','Zonas(?: de escritura)?'),'`a.mjs`, `b.mjs`')
assert.equal(field('Responsable: uno\n\n**Ficha**\n- Responsable: dos','Responsable'),'dos')
{
 const m=build([],[],[issue(1,['disponible']),issue(2,['disponible'],'',{blockedBy:[1]}),issue(3,['en curso'],'',{updated_at:'2026-12-27T00:00:00Z'}),issue(4,['bloqueado','decisión de Juan'],'- Decide: ¿sí? Recomiendo sí.'),issue(5,[]),issue(9,['referencia'],'',{title:'Autorizaciones de Juan'})])
 const by=n=>m.tasks.find(t=>t.number===n)
 assert.deepEqual([1,2,3,5].map(n=>by(n).state),['disponible','bloqueado','en curso','sin clasificar'])
 assert(by(3).quiet&&!by(1).quiet);assert.equal(m.register,9);assert(!by(9))
 const text=render(m,now);assert(text.includes('¿sí? Recomiendo sí'));assert(text.includes('Sin clasificar, poner etiqueta**: #5'))
}
// Una respuesta de Juan saca la decisión de su lista y avisa a los agentes; la de un agente, no.
{
 const asked=new Date(Date.parse('2026-12-29T08:00:00Z')+tick*6e4).toISOString(),old={...say(4,'','Investiga esto'),created_at:'2026-12-28T00:00:00Z'}
 const one=[issue(4,['decisión de Juan','bloqueado'],'- Decide: ¿sí?',{askedAt:asked})],decide=c=>render(build([],c,one),now).split('## Para los agentes')
 assert(decide([])[0].includes('#4'));assert(decide([old])[0].includes('#4'),'un comentario anterior a la pregunta no la responde');assert(decide([say(4,'claude','Sí, adelante')])[0].includes('#4'))
 const [juan,agents]=decide([say(4,'','Sí, pero solo la primera')]);assert(!juan.includes('#4')&&agents.includes('Juan ha respondido'))
}
// Una negativa de Juan no deja el PR listo para integrar mientras no se aplique.
{
 const asked=new Date(Date.parse('2026-12-29T08:00:00Z')+tick*6e4).toISOString(),task=issue(4,['en curso','decisión de Juan'],'- Decide: ¿sí?',{askedAt:asked})
 const m=build([pr(50,'a',{body:'Issue #4 · Depende de: ninguno'})],[...ok,say(4,'','No autorizo')],[task])
 assert.equal(m.prs[0].state,'pendiente de autorización');assert(!m.prs[0].ready);assert.match(takeable(build([],[say(4,'','No autorizo')],[issue(4,['disponible','decisión de Juan'],'- Decide: ¿sí?',{askedAt:asked})]).tasks[0]),/decisión de Juan/)
}
// Una negativa aplicada, sin la etiqueta, sigue cerrando la integración; lo preparatorio y una autorización posterior, no.
{
 const task=issue(8,['bloqueado']),no=say(8,'','No autorizo'),at=(c,files)=>build([pr(9,'a',{body:'Issue #8 · Depende de: ninguno',...(files?{files}:{})})],[say(9,'gpt','Conforme en aaaaaaa'),...c],[task]).prs[0]
 assert.equal(at([no]).state,'pendiente de autorización');assert(!at([no]).ready);assert(at([no],['docs/x.md']).ready)
 const maybe=say(8,'','Autorizo si se corrige la prueba'),yes=say(8,'','Autorizo')
 assert.equal(at([no,maybe]).state,'pendiente de autorización','una condición no abre la puerta');assert.equal(at([maybe]).state,'pendiente de autorización');assert(at([no,maybe,yes]).ready)
 assert(at([no,say(8,'','Autorizo')]).ready);assert(at([say(8,'claude','No autorizo')]).ready,'la negativa de un agente no es de Juan')
}
// Una tarea cuyo requisito ya se cumplió aparece como pendiente, para desbloquearla.
{
 const done=issue(1,[],'',{state:'closed',state_reason:'completed'}),list=extra=>pending(build([],[],[done,issue(2,['bloqueado',...extra],'- Decide: ¿sí?',{blockedBy:[1]}),issue(3,['bloqueado'])]),'Claude')
 assert.deepEqual(list([]),['Revisar si #2 ya puede pasar a disponible: sus requisitos están cumplidos']);assert.deepEqual(list(['decisión de Juan']),[])
}
// Tomar una tarea: gana el primer comentario y nadie toma lo que no está disponible.
{
 const a=say(1,'claude','La tomo · Claude · A · `claude/a`'),b=say(1,'gpt','La tomo · Codex · `codex/b`')
 assert.equal(claim([b,a]).id,a.id,'el orden es el de GitHub, no el de llegada');assert.equal(claim([a,say(1,'claude','La suelto')]),null);assert.equal(claim([a,say(1,'claude','La suelto'),say(1,'gpt','La tomo · Codex')]).by,'Codex')
 assert.equal(claim([a,say(1,'gpt','La relevo · Codex')]).who,'ChatGPT/Codex');assert.equal(claim([say(1,'claude','> La tomo')]),null)
 const task=(names,more={},c=[])=>takeable(build([],c,[issue(1,names,'- Decide: ¿sí?',more),issue(2,['en curso'])]).tasks[0])
 assert.equal(task(['disponible']),'');assert.match(task(['disponible'],{},[a]),/ya la tiene/);assert.match(task(['disponible'],{blockedBy:[2]}),/espera a #2/);assert.match(task(['disponible','decisión de Juan']),/decisión de Juan/);assert.match(task(['bloqueado']),/bloqueado/)
}
// Lo pendiente de cada familia; sin nada, la ronda termina.
{
 const m=build([pr(50,'a'),pr(51,'b',{performed_via_github_app:apps.gpt,head:{ref:'codex/x',sha:'b'.repeat(40)}})],[say(50,'gpt','No conforme en aaaaaaa')],[issue(3,['en curso'])])
 assert.deepEqual(pending(m,'Claude').map(x=>x.split(' (')[0]),['Corregir #50','Revisar #51']);assert.deepEqual(pending(m,'ChatGPT/Codex'),[]);assert.deepEqual(pending(build([],[],[]),'Claude'),[])
}
// El panel se escribe solo entre sus marcas y ningún título puede romperlas ni avisar a nadie.
const body='Antes\n'+START+'\nviejo\n'+END+'\nDespués'
assert.equal(place(body,'nuevo'),'Antes\n'+START+'\nnuevo\n'+END+'\nDespués')
assert.equal(place(place(body,'a'),'b'),place(body,'b'))
assert.throws(()=>place('sin marcas','x'));assert.throws(()=>place(START+START+END,'x'))
{const text=render(build([],[],[issue(1,['disponible'],'',{title:'a | b '+END+' @codex review'})]),now);assert(!text.includes(END)&&!text.includes('@codex')&&text.includes('a \\| b'))}
console.log('OK AIRE-052: integración, revisiones, autorizaciones, solicitudes, tareas y panel')
