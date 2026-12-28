// Cuenta consultas y tiempo del almacenamiento por piezas con diarios ficticios. No toca ningún servicio.
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,readdirSync} from 'node:fs'
import {enlarge} from './entorno/ampliar.mjs'
import {previewFixture} from './preview-fixture.mjs'
import {today} from '../app/model.js'
import {sha256} from '../app/entities/canonical.mjs'
import {prepareMigration,activate} from '../app/entities/migration.mjs'
import {getHead,executeD1,entityAt} from '../app/entities/d1.mjs'
import {replicaManifest,replicaPage} from '../app/entities/replica-server.mjs'
import {command,putChange,reviseEntity} from '../app/entities/repository.mjs'
export function memoryD1(){
 const db=new DatabaseSync(':memory:'),n={calls:0,statements:0,rows:0}
 for(const f of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+f,'utf8'))
 const fix=x=>x instanceof ArrayBuffer?new Uint8Array(x):x
 const make=(text,args=[])=>({text,args,bind:(...x)=>make(text,x.map(fix)),
  exec(){n.statements++;const s=db.prepare(text);if(/^\s*(SELECT|WITH)/i.test(text))return {results:s.all(...args)};const r=s.run(...args);n.rows+=Number(r.changes);return {results:[],meta:{changes:Number(r.changes)}}},
  async first(){n.calls++;return this.exec().results[0]??null},async all(){n.calls++;return this.exec()},async run(){n.calls++;return this.exec()}})
 return {db,n,DB:{prepare:t=>make(t),async batch(xs){n.calls++;db.exec('BEGIN');try{const r=xs.map(x=>x.exec());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}}}
}
if(import.meta.url==='file://'+process.argv[1])for(const kb of [0,700,1400]){
 const {db,n,DB}=memoryD1(),u='ficticia',base=previewFixture(today()),raw=JSON.stringify(kb?enlarge(base,kb*1000):base)
 db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,1)').run(u,raw)
 const step=async(name,f)=>{const a={...n},t=performance.now(),c=process.cpuUsage(),r=await f();console.log('  '+name.padEnd(34),'llamadas',String(n.calls-a.calls).padStart(5),'sentencias',String(n.statements-a.statements).padStart(6),'filas escritas',String(n.rows-a.rows).padStart(6),'proceso',(process.cpuUsage(c).user/1000).toFixed(0)+' ms');return r}
 console.log(Math.round(raw.length/1000)+' KB · '+JSON.parse(raw).sessions.length+' sesiones')
 const g='ensayo-ficticio-0001',j=await step('migrar',async()=>prepareMigration(DB,u,{generation:g,backup:{rev:1,raw,digest:await sha256(raw)}}))
 await step('activar',()=>activate(DB,u,{generation:g,manifest:j.manifest,operationId:'activar-ficticio-0001',sourceRaw:raw}))
 const h=await getHead(DB,u);await step('índice de la copia',()=>replicaManifest(DB,u,h.rev))
 let c=null,pages=0,worst=0,ms=0;do{const a=n.calls,t=performance.now(),p=await replicaPage(DB,u,h.rev,null,c);ms=Math.max(ms,performance.now()-t);worst=Math.max(worst,n.calls-a);pages++;c=p.next}while(c)
 console.log('  descargar: '+pages+' páginas; la peor, '+worst+' llamadas y '+ms.toFixed(0)+' ms')
 const {k}=db.prepare("SELECT k FROM aire_current WHERE uid=? AND kind='session' ORDER BY rank DESC LIMIT 1").get(u),old=await entityAt(DB,u,h.rev,'session',k)
 await step('guardar una sesión',async()=>executeD1(DB,u,command({uid:u,generation:g,baseRev:h.rev,operationId:'guardar-ficticio-0001',changes:[putChange(await reviseEntity(old,{payload:{...old.payload,takeaway:'Nota ficticia'}}),old)]})))
 const size=db.prepare('SELECT page_count*page_size AS n FROM pragma_page_count,pragma_page_size').get().n
 console.log('  piezas '+db.prepare('SELECT count(*) n FROM aire_current').get().n+' · base de datos '+(size/1e6).toFixed(1)+' MB')
}
