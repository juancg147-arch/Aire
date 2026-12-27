// @ts-nocheck
'use client'
import {useEffect,useState} from 'react'
import {Sheet} from './Plan'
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
  {!p?<><button className="wide soft" disabled={busy} onClick={list}>Actualizar bandeja</button>
   {rows?.proposals.map(x=><button className="wide" key={x.id} disabled={busy} onClick={()=>review(x.id)}><div><b>{status[x.status]}</b><p>{x.texto}</p><small>{x.cambios?x.cambios+' cambios':'Recomendación de texto'}</small></div></button>)}
   {rows&&!rows.proposals.length&&<p>No hay propuestas.</p>}
   {rows?.next&&<button className="wide" disabled={busy} onClick={()=>run(async()=>{const next=await repository.listProposals(rows.next);R({...next,proposals:[...rows.proposals,...next.proposals]})})}>Ver anteriores</button>}
   {rows?.legacyNote&&<details><summary>Nota anterior de ChatGPT</summary><p className="pre">{rows.legacyNote}</p></details>}
  </>:<><button className="soft" disabled={busy} onClick={list}>Volver a propuestas</button><b>{status[p.status]}</b><p className="pre">{p.body.texto}</p>
   {p.status==='stale'&&<p>La planificación cambió. Pide a ChatGPT una propuesta actualizada.</p>}
   {p.body.review.map(x=><section key={x.index}><label><input type="checkbox" checked={!!selection[x.index]} disabled={busy||p.status!=='pending'} onChange={()=>toggle(x)}/> {x.plan}{x.ejercicio?' · '+x.ejercicio:''}</label>
    {x.tipo==='parametro'?<><p>{x.campo==='min'?'Minutos':'Tempo'}: {x.antes??'—'} → {x.despues}</p><label>Valor a aplicar<input type="number" min={x.campo==='min'?1:20} max={x.campo==='min'?120:300} step="1" value={selection[x.index]?.valor??x.despues} disabled={busy||p.status!=='pending'||!selection[x.index]} onChange={e=>update(x.index,{valor:e.target.valueAsNumber})}/></label></>:<><p>{x.antes.fecha} {x.antes.hora} → {x.despues.fecha} {x.despues.hora}</p><label>Fecha<input type="date" disabled={busy||p.status!=='pending'||!selection[x.index]} value={selection[x.index]?.fecha??x.despues.fecha} onChange={e=>update(x.index,{fecha:e.target.value})}/></label><label>Hora<input type="time" disabled={busy||p.status!=='pending'||!selection[x.index]} value={selection[x.index]?.hora??x.despues.hora} onChange={e=>update(x.index,{hora:e.target.value})}/></label></>}
   </section>)}
   {p.decision?.selection?.length>0&&<details><summary>Cambios aprobados</summary>{p.decision.selection.map(z=><p key={z.index}>{p.body.review[z.index]?.plan} · {z.valor??(z.fecha+' '+z.hora)}</p>)}</details>}
   {['pending','stale'].includes(p.status)&&<><button className="wide" disabled={busy} onClick={()=>submit('rejected')}>Rechazar</button>{p.body.cambios.length?<button className="wide dark" disabled={busy||p.status!=='pending'||!Object.keys(selection).length} onClick={()=>submit('applied')}>Aprobar selección</button>:<button className="wide dark" disabled={busy} onClick={()=>submit('reviewed')}>Marcar como revisada</button>}</>}
  </>}
 </Sheet>
}
