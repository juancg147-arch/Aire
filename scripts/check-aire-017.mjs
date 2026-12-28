// AIRE-017 · Recargar mientras se estudia no es un conflicto. Uno de verdad sigue pidiendo revisión.
import assert from 'node:assert/strict'
import {unfinishedBranch,restoreDiary,readJournal,encodeJournal} from '../app/persistence.mjs'
const log=restoreDiary(null,{empty:true}),edited={...structuredClone(log),preferences:'cambio al salir'},uid='persona-ficticia'
const draft=(change={},save={})=>{const raw=encodeJournal({uid,rev:4,...save},edited,true);return {key:'a',raw,...readJournal(raw,uid),legacy:false,...change}}
const remote={rev:4,log,baseVerified:true},branch=(x={})=>({...draft(),base:log,baseVerified:true,token:'t',...x})
const one=unfinishedBranch([draft()],[],remote)
assert.equal(one.key,'a');assert.deepEqual(one.base,log);assert.deepEqual(JSON.parse(one.raw).log,edited);assert.equal(one.baseVerified,true)
const base={...log,preferences:'base propia'},same=unfinishedBranch([draft()],[branch({base})],{...remote,rev:9})
assert.deepEqual(same.base,base,'conserva la base de su propia rama; si la cuenta avanzó, el envío lo detectará')
for(const [why,args] of Object.entries({
 'la cuenta avanzó':[[draft()],[],{...remote,rev:5}],
 'otra pestaña u otro borrador':[[draft(),draft({key:'b'})],[],remote],
 'rama de otra pestaña':[[draft()],[branch({key:'b'})],remote],
 'dos ramas':[[draft()],[branch(),branch({key:'b'})],remote],
 'otra revisión':[[draft()],[branch({rev:3})],remote],
 'restauración sin confirmar':[[draft({},{restoreIntent:true})],[],remote],
 'formato antiguo':[[draft({legacy:true})],[],remote],
 dañado:[[draft({ok:false})],[],remote],
 'cuenta sin verificar':[[draft()],[],{...remote,baseVerified:false}],
 'sin borradores':[[],[],remote]
}))assert.equal(unfinishedBranch(...args),null,why)
console.log('OK Un borrador sin conflicto se recupera solo; los demás siguen pidiendo revisión.')
