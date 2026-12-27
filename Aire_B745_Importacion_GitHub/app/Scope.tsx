'use client'
import {useState} from 'react'

type Destination = {plan:{id:string},label:string}
export function Scope({targets=[],disabled=false,apply}:{targets?:Destination[],disabled?:boolean,apply:(ids:string[])=>void}){
 const [chosen,set]=useState<string[]>([])
 if(!targets.length)return null
 const ids=targets.filter(t=>chosen.includes(t.plan.id)).map(t=>t.plan.id)
 return <details className="scopeB1">
  <summary>Aplicar también en sesiones futuras</summary>
  {targets.map(({plan,label})=><label key={plan.id} className="check"><input type="checkbox" checked={ids.includes(plan.id)}
   onChange={e=>set(e.target.checked?[...ids,plan.id]:ids.filter(k=>k!==plan.id))}/>{label}</label>)}
  <button className="wide soft" disabled={disabled||!ids.length} onClick={()=>{
   if(confirm('¿Guardar en la plantilla actual y en las siguientes sesiones?\n'+targets.filter(t=>ids.includes(t.plan.id)).map(t=>t.label).join('\n')))apply(ids)
  }}>Guardar en plantilla y {ids.length} futuras</button>
 </details>
}
