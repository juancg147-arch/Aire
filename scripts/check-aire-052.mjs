// AIRE-052 · Panel de coordinación, con issues, PR y comentarios ficticios. No usa la red.
import assert from 'node:assert/strict'
import {model,render,place,verdict,automatic,authorizations,requests,field,needs,START,END} from './coordinacion.mjs'

const apps={claude:{slug:'claude'},gpt:{slug:'chatgpt-codex-connector'}},owner='juan',now=Date.parse('2026-12-29T12:00:00Z')
const user={login:owner,type:'User'},base='https://api.github.com/repos/x/y/issues/'
let tick=0
const say=(at,who,body)=>({issue_url:base+at,html_url:'https://github.com/c/'+(++tick),user,body,performed_via_github_app:apps[who]||null,created_at:new Date(Date.parse('2026-12-29T08:00:00Z')+tick*6e4).toISOString()})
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
// Cada condición de integración, por separado.
for(const more of [{draft:true},{mergeable:false},{mergeable:null},{checks:[]},{checks:[...green,{name:'z',status:'in_progress',conclusion:null}]},{checks:[...green,{name:'z',status:'completed',conclusion:'failure'}]},{checks:[...green,{name:'z',status:'completed',conclusion:'cancelled'}]},{labels:[{name:'bloqueado'}]}])assert(!ready(pr(50,'a',more),ok),JSON.stringify(more))
assert(!ready(pr(50,'a',{body:'Issue #1 · Depende de: #51'}),ok,[pr(51,'c')]),'espera a un PR abierto')
assert(ready(pr(50,'a',{body:'Issue #1 · Depende de: #49'}),ok),'el requisito ya no está abierto')
assert.deepEqual(needs('Issue #107 · Depende de: ninguno\nRelacionado con #3'),[])
assert.equal(build([pr(50,'a')],ok,[issue(1,['en curso'],'',{blockedBy:[2]}),issue(2,['en curso'])]).ready.length,0,'lo que bloquea al issue bloquea su PR')
assert.equal(build([pr(50,'a')],ok,[issue(1,['en curso'],'',{blockedBy:[2]})]).ready.length,1)
assert(render(build([pr(50,'a')],ok,[issue(1,['decisión de Juan'],'- Decide: ¿sí?')]),now).includes('decisión pendiente, #1'))
// Orden: antes el PR del que depende otro.
{const m=build([pr(60,'a'),pr(61,'b'),pr(62,'c',{body:'Issue #1 · Depende de: #61'})],[say(60,'gpt','Conforme en aaaaaaa'),say(61,'gpt','Conforme en bbbbbbb')]);assert.deepEqual(m.ready.map(p=>p.number),[61,60])}
// La revisión automática informa, pero no vale como conformidad; solo cuenta la de la última versión.
{
 const bot=(state,sha='a'.repeat(40))=>({...say(50,'gpt','<!-- codex-review-state:v1 '+JSON.stringify({code_review:{commit_sha:sha,status:'completed',has_unresolved_findings:state}})+' -->'),user:{login:'chatgpt-codex-connector[bot]',type:'Bot'}})
 assert(!ready(pr(50,'a'),[bot(false)]));assert.equal(automatic([bot(false)],'a'.repeat(40)),'sin hallazgos');assert.equal(automatic([bot(true)],'a'.repeat(40)),'con hallazgos');assert.equal(automatic([bot(true)],'b'.repeat(40)),'')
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
assert.deepEqual(auth([{...say(110,'','Autorizo'),user:{login:'otra',type:'User'}}]),[],'otra cuenta no es Juan')

// Solicitudes: abiertas hasta un «Resuelto» en la misma conversación.
const ask=say(105,'claude','Solicitud para Codex: contrastar la retención')
assert.equal(requests([ask])[0].to,'Codex')
assert.equal(requests([ask,say(106,'gpt','Resuelto')]).length,1)
assert.equal(requests([ask,say(105,'gpt','**Resuelto** en abc')]).length,0)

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
// El panel se escribe solo entre sus marcas y ningún título puede romperlas ni avisar a nadie.
const body='Antes\n'+START+'\nviejo\n'+END+'\nDespués'
assert.equal(place(body,'nuevo'),'Antes\n'+START+'\nnuevo\n'+END+'\nDespués')
assert.equal(place(place(body,'a'),'b'),place(body,'b'))
assert.throws(()=>place('sin marcas','x'));assert.throws(()=>place(START+START+END,'x'))
{const text=render(build([],[],[issue(1,['disponible'],'',{title:'a | b '+END+' @codex review'})]),now);assert(!text.includes(END)&&!text.includes('@codex')&&text.includes('a \\| b'))}
console.log('OK AIRE-052: integración, revisiones, autorizaciones, solicitudes, tareas y panel')
