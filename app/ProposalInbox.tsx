// @ts-nocheck
'use client'
import {useEffect,useState} from 'react'
import {ArrowRight,ChevronLeft,ChevronRight,RefreshCw} from 'lucide-react'
import {dateText} from './agenda.mjs'
import {Sheet} from './Plan'
import {Breath} from './Trazo'
import {many} from './words.mjs'
const when=x=>[x.fecha&&dateText(x.fecha,{weekday:'short',day:'numeric',month:'short'}),x.hora].filter(Boolean).join(', ')
const Shift=({name,from,to})=><p className="shift205">{name&&<small>{name}</small>}<span>{from}</span><b><ArrowRight size={18} aria-label="pasa a"/>{to}</b></p>
const status={pending:'Pendiente',stale:'Desactualizada',applied:'Aplicada',rejected:'Rechazada',reviewed:'Revisada'}
export function ProposalInbox({repository,close,decide,onAuthError}){
 const [rows,R]=useState(null),[p,P]=useState(null),[selection,S]=useState({}),[error,E]=useState(''),[busy,B]=useState(false)
 const run=async fn=>{B(true);E('');try{await fn()}catch(e){if(e.code==='LOCKED'||[401,403].includes(e.status))onAuthError?.();E(e.message||'No se pudo confirmar')}finally{B(false)}}
 const list=()=>run(async()=>{P(null);R(await repository.listProposals())})
 useEffect(()=>{list()},[])
 const review=id=>run(async()=>{const v=await repository.reviewProposal(id);P(v);S(Object.fromEntries(v.body.review.map(x=>[x.index,x.tipo==='parametro'?{index:x.index,valor:x.despues}:{index:x.index,...x.despues}])))})
 const update=(i,values)=>S(prev=>({...prev,[i]:{...prev[i],...values}}))
 const toggle=x=>S(prev=>{const next={...prev};if(next[x.index])delete next[x.index];else next[x.index]=x.tipo==='parametro'?{index:x.index,valor:x.despues}:{index:x.index,...x.despues};return next})
 const submit=decision=>run(async()=>{
  if(decision==='applied'&&!confirm('¿Aplicar únicamente los cambios seleccionados a la planificación?'))return
  if(decision==='rejected'&&!confirm('¿Rechazar esta propuesta?'))return
  const x=await decide({id:p.id,digest:p.digest,decision,selection:decision==='applied'?Object.values(selection):[],approved:true})
  if(x?.needsRefresh)return
  P(null);R(await repository.listProposals())
 })
 return <Sheet title="Propuestas de ChatGPT" close={()=>{if(!busy)close()}}>
  {error&&<p role="alert">{error}</p>}
  {busy&&<p role="status">Comprobando…</p>}
  {!p?<>
   {rows?.proposals.length>0&&<div className="inbox205">{rows.proposals.map(x=><button key={x.id} disabled={busy} onClick={()=>review(x.id)}><span><b>{x.texto}</b><small>{status[x.status]}{'\u00a0· '}{x.cambios?many(x.cambios,'cambio'):'Recomendación de texto'}</small></span><ChevronRight size={20}/></button>)}</div>}
   {rows&&!rows.proposals.length&&<div className="blank205"><Breath/><p>No hay propuestas.</p></div>}
   {rows?.next&&<button className="wide" disabled={busy} onClick={()=>run(async()=>{const next=await repository.listProposals(rows.next);R({...next,proposals:[...rows.proposals,...next.proposals]})})}>Ver anteriores</button>}
   {rows?.legacyNote&&<details><summary>Nota anterior de ChatGPT</summary><p className="pre">{rows.legacyNote}</p></details>}
   <button className="flat" disabled={busy} onClick={list}><RefreshCw size={18}/>Actualizar bandeja</button>
  </>:<><button className="flat back204" disabled={busy} onClick={list}><ChevronLeft size={18}/>Volver a propuestas</button>
   <div className="proposal205"><small>{status[p.status]}</small><p className="pre">{p.body.texto}</p>{p.status==='stale'&&<p>La planificación cambió. Pide a ChatGPT una propuesta actualizada.</p>}</div>
   {p.body.review.map(x=>{const open=p.status==='pending',off=busy||!selection[x.index],name=<span><b>{x.ejercicio||x.plan}</b>{x.ejercicio&&<small>{x.plan}</small>}</span>
    return <section className="change205" key={x.index}>{open?<label className="check"><input type="checkbox" checked={!!selection[x.index]} disabled={busy} onChange={()=>toggle(x)}/>{name}</label>:name}
    {x.tipo==='parametro'?<><Shift name={x.campo==='min'?'Minutos':'Tempo'} from={x.antes??'—'} to={x.despues}/>{open&&<label>Valor a aplicar<input type="number" min={x.campo==='min'?1:20} max={x.campo==='min'?120:300} step="1" value={selection[x.index]?.valor??x.despues} disabled={off} onChange={e=>update(x.index,{valor:e.target.valueAsNumber})}/></label>}</>
    :<><Shift from={when(x.antes)} to={when(x.despues)}/>{open&&<div className="grid"><label>Fecha<input type="date" disabled={off} value={selection[x.index]?.fecha??x.despues.fecha} onChange={e=>update(x.index,{fecha:e.target.value})}/></label><label>Hora<input type="time" disabled={off} value={selection[x.index]?.hora??x.despues.hora} onChange={e=>update(x.index,{hora:e.target.value})}/></label></div>}</>}
    </section>})}
   {p.decision?.selection?.length>0&&<details><summary>Cambios aprobados</summary>{p.decision.selection.map(z=><p key={z.index}>{p.body.review[z.index]?.plan} · {z.valor??(z.fecha+' '+z.hora)}</p>)}</details>}
   {['pending','stale'].includes(p.status)&&<div className="foot202">{p.body.cambios.length?<button className="wide dark" disabled={busy||p.status!=='pending'||!Object.keys(selection).length} onClick={()=>submit('applied')}>Aprobar selección</button>:<button className="wide dark" disabled={busy} onClick={()=>submit('reviewed')}>Marcar como revisada</button>}<button className="wide flat" disabled={busy} onClick={()=>submit('rejected')}>Rechazar</button></div>}
  </>}
 </Sheet>
}
