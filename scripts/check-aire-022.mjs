// AIRE-022 · Continuidad entre dispositivos: cuándo se envía, cuándo se incorpora lo ajeno y qué se recupera solo.
import assert from 'node:assert/strict'
import {teacher} from '../app/model.js'
import {CLOCK_SEND,sendDelay,canAdopt,restoreDiary,unfinishedBranch,readJournal,encodeJournal} from '../app/persistence.mjs'
// Un latido del reloj espera; un cambio de la persona, no.
const now=1e9;assert.equal(sendDelay({},false,now),400);assert.equal(sendDelay({sentAt:now-10000},true,now),CLOCK_SEND-10000);assert.equal(sendDelay({sentAt:now-2*CLOCK_SEND},true,now),400)
assert.equal(sendDelay({sentAt:now,due:now+300},true,now),null,'no retrasa un envío previsto');assert.equal(sendDelay({sentAt:now-5000,due:now-1},true,now),CLOCK_SEND-5000,'un envío que no salió no bloquea los siguientes');assert.equal(sendDelay({sentAt:now,due:now+50000},false,now),400)
// 90 minutos de reloj: como mucho uno por minuto.
{const save={};let n=0;for(let t=0;t<5400;t+=10){const at=now+t*1000;if(save.due&&save.due<=at){n++;save.sentAt=save.due;save.due=0}const w=sendDelay(save,true,at);if(w!==null)save.due=at+w}assert(n>=88&&n<=91,String(n))}
// Lo de otro dispositivo solo entra si aquí no hay nada a medias.
const calm={tab:0};assert.equal(canAdopt(calm),true);assert.equal(canAdopt({tab:5}),true);for(const tab of [1,2,3,4])assert.equal(canAdopt({tab}),false)
for(const k of ['pending','inflight','busy','action','conflict','localConflict','locked','offline','editorOpen','hasReview','restoreIntent'])assert.equal(canAdopt({...calm,[k]:true}),false,k)
for(const k of ['open','typing','running'])assert.equal(canAdopt(calm,{[k]:true}),false,k)
// El envío llegó, pero la aplicación se cerró antes de saberlo.
const base=restoreDiary(teacher()),sent={...base,preferences:'enviado'},later={...base,preferences:'después'},op={uid:'u',rev:4,operationId:'operacion-ficticia-1',log:sent}
const raw=encodeJournal({uid:'u',rev:4,inflight:op},later,true),z={key:'k',raw,...readJournal(raw,'u')},remote={rev:5,log:sent,baseVerified:true}
const x=unfinishedBranch([z],[],remote);assert.equal(x.rev,5);assert.deepEqual(x.base,sent);const y=readJournal(x.raw,'u');assert(y.ok);assert.equal(y.rev,5);assert.equal(y.inflight,null);assert.deepEqual(y.log,later)
for(const [why,r] of [['otro cambio en la cuenta',{...remote,log:later}],['dos revisiones después',{...remote,rev:6}],['sin huella',{...remote,baseVerified:false}]])assert.equal(unfinishedBranch([z],[],r),null,why)
const plain=encodeJournal({uid:'u',rev:4},later,true);assert.equal(unfinishedBranch([{key:'k',raw:plain,...readJournal(plain,'u')}],[],remote),null,'sin envío propio, decide la persona')
console.log('OK Continuidad: menos envíos, pausa inmediata, cambios ajenos sin pisar nada y recuperación segura.')
