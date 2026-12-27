// Lightweight, rebuildable metadata, separate from actual musical payloads.
// The local version is part of every cursor; never mix pages from two views.
import {validDay} from '../agenda.mjs'
import {entityKindOK,entityRef,keyType,idKey} from './codec.mjs'
import {canonicalJSON} from './canonical.mjs'
import {relationsOf,MAX_PAGE} from './repository.mjs'
const fail=(code,msg)=>{throw Object.assign(Error(msg),{code})}
const cmp=(a,b)=>a<b?-1:a>b?1:0
export const ref=r=>entityRef(r.kind,r.key)
export function indexRow(row){
 return {kind:row.kind,key:row.key,parent:row.parent,rank:row.rank,date:validDay(row.payload.date)?row.payload.date:null,digest:row.digest,
  links:relationsOf(row).map(x=>[x.kind,x.key]),
  active:row.kind==='session'&&!row.payload.done}
}
export function normalizeWindow(options){
 const {kind,parent=null,from=null,to=null,order='rank',target=null,active=false,confirmed=false,includePayload=true,limit=25,cursor=null}=options||{}
 if(!entityKindOK(kind)||parent!==null&&typeof parent!=='string'||from!==null&&!validDay(from)||to!==null&&!validDay(to)||from&&to&&from>to||
  !['rank','date'].includes(order)||!Number.isInteger(limit)||limit<1||limit>MAX_PAGE||typeof active!=='boolean'||active&&kind!=='session'||typeof confirmed!=='boolean'||typeof includePayload!=='boolean'||
  target!==null&&(!target||typeof target.kind!=='string'||typeof target.key!=='string'))fail('INVALID','Ventana no válida')
 if(parent!==null)keyType(parent)
 if(target!==null)keyType(target.key)
 return {kind,parent,from,to,order,target:target===null?null:{kind:target.kind,key:target.key},active,confirmed,includePayload,limit,cursor}
}
const position=(r,w)=>w.order==='date'?r.date||'':r.rank
export function selectWindow(rows,w,scope){
 const {cursor,limit,...filter}=w
 const binding=canonicalJSON([scope,filter])
 if(cursor&&(cursor.scope!==binding||typeof cursor.key!=='string'||(w.order==='date'?typeof cursor.position!=='string':!Number.isSafeInteger(cursor.position))))fail('STALE','La página ya no pertenece a esta consulta')
 const eligible=rows.filter(r=>r.kind===w.kind&&r.parent===w.parent&&(!w.from||r.date!==null&&r.date>=w.from)&&(!w.to||r.date!==null&&r.date<=w.to)&&(!w.active||r.active)&&(!w.target||r.links.some(([k,id])=>k===w.target.kind&&id===w.target.key)))
 const ordered=eligible.sort((a,b)=>cmp(position(a,w),position(b,w))||cmp(a.key,b.key))
 const after=cursor?ordered.filter(r=>cmp(position(r,w),cursor.position)>0||position(r,w)===cursor.position&&cmp(r.key,cursor.key)>0):ordered
 const page=after.slice(0,limit),last=page.at(-1)
 return {page,total:eligible.length,next:after.length>limit?{scope:binding,position:position(last,w),key:last.key}:null}
}

// Existing views display only non-confirmed markers; missing metadata is not
// evidence of confirmation. Legacy anonymous rows have no UI-domain ID.
export function syncMarker(marks,kind,id){
 if(!marks||typeof id!=='string'||!id)return ''
 const status=marks[entityRef(kind,idKey(id))]
 return ['conflict','blocked'].includes(status)?'Por revisar':['sending','pending'].includes(status)?'Pendiente':''
}
