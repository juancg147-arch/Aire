import {migrate,begin} from '../app/engine.mjs'
import {teacher} from '../app/model.js'
import {addDays,addPlan,schedule} from '../app/agenda.mjs'
import {prepareInitial,activate} from '../app/entities/migration.mjs'
import {idKey,makeEntity} from '../app/entities/codec.mjs'
import {command,putChange,reviseEntity} from '../app/entities/repository.mjs'
import {sql,getHead,queryWindow,executeD1,entityAt} from '../app/entities/d1.mjs'
import {byteLength,canonicalJSON} from '../app/entities/canonical.mjs'
const u='scale-test',g='scale-generation-0001'
const clone=x=>JSON.parse(JSON.stringify(x))
export async function scale(db,i){
 if(i===0){
  await db.batch(SQL_MIGRATIONS.map(s=>db.prepare(s)))
  const j=await prepareInitial(db,u,{generation:g,raw:JSON.stringify(migrate(teacher()))})
  await activate(db,u,{generation:g,manifest:j.manifest,operationId:'scale-activate-0001'})
  return 'D1 local inicializada'
 }
 const h=await getHead(db,u)
 if(i<=130){
  const d=migrate(teacher()),example=d.cycles[0].plans[0],changes=[]
  for(let n=(i-1)*10;n<i*10;n++){
   const date=addDays('2021-01-04',Math.floor(n/5)*7+n%5)
   const p=addPlan(d,example,null,'Ensayo sintético '+(n+1)).p,o=schedule(d,p.id,date,'09:00'),s=begin(null,p,undefined,o)
   s.done=true;s.date=date;s.before=2;s.after=4;s.results[0].done=true;s.results[0].timedPlay=120;s.results[0].timedRest=60;s.results[0].rating=4;s.results[0].note='Anotación sintética para medir tamaño de registros.'
   for(const [kind,id,body] of [['plan',p.id,p],['occurrence',o.id,o],['session',s.sessionId,s]])changes.push(putChange(await makeEntity({kind,key:idKey(id),rank:(n+1)*1024,payload:clone(body)})))
  }
  const c=command({uid:u,generation:g,baseRev:h.rev,operationId:'scale-write-'+String(i).padStart(6,'0'),changes})
  const ack=await executeD1(db,u,c)
  if(ack.rev!==i+1)throw Error('Acuse incorrecto')
  return 'Sesiones confirmadas '+i*10
 }
 const counts=await sql(db,"SELECT count(*) entities,sum(size) bytes,sum(kind='session') sessions,sum(kind='plan' AND parent='') plans,sum(kind='occurrence') occurrences FROM aire_current WHERE uid=? AND gen=?",u,g).first()
 const page=await queryWindow(db,u,h,{kind:'session',order:'date',from:'2025-01-01',to:'2025-12-31',limit:25})
 if(counts.sessions!==1300||counts.plans!==1300||counts.occurrences!==1300||page.rows.length!==25||page.rows.some(x=>!x.day.startsWith('2025')))throw Error('Comprobación de volumen fallida')
 const key=page.rows[0].key,prior=await entityAt(db,u,h.rev,'session',key)
 const change=putChange(await reviseEntity(prior,{payload:{...prior.payload,takeaway:'Observación acotada'}}),prior)
 const c=command({uid:u,generation:g,baseRev:h.rev,operationId:'scale-edit-00000001',changes:[change]})
 const ack=await executeD1(db,u,c)
 const delta=await sql(db,"SELECT count(*) n FROM aire_versions WHERE uid=? AND rev=?",u,ack.rev).first()
 if(delta.n!==1||(await entityAt(db,u,h.rev,'session',key)).digest!==prior.digest||(await entityAt(db,u,ack.rev,'session',key)).digest!==change.row.digest)throw Error('Historial incorrecto')
 return 'MEDICIÓN D1 LOCAL '+JSON.stringify({...counts,page:page.rows.length,changed:delta.n,commandBytes:byteLength(canonicalJSON(c)),rev:ack.rev})
}
