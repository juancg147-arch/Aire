// @ts-nocheck
'use client'
import {alsoOf,alsoText,allowed,capacities,capacityName} from './capacities.mjs'
import {categories} from './model'
export function AlsoLine({b}){
 return alsoOf(b).length?<small className="also747">También trabaja · {alsoText(b)}</small>:null
}
export function AlsoPicker({b,toggle,suggested=[],note=''}){
 const list=alsoOf(b),pending=suggested.filter(k=>!list.includes(k))
 return <details className="learn746"><summary>También trabaja<small>{list.length?alsoText(b):'Opcional'}</small></summary>
 <p className="note">Todo el tiempo sigue contando en {categories[b.c]}. {note}</p>
 {!!pending.length&&<p className="note">El material sugiere: {pending.map(capacityName).join(', ')}. Márcalo solo si lo trabajas.</p>}
 <div className="choice746" role="group" aria-label="También trabaja"><div>{Object.keys(capacities).filter(k=>allowed(b,k)).map(k=><button key={k} type="button" aria-pressed={list.includes(k)} className={list.includes(k)?'dark':''} onClick={()=>toggle(k)}>{capacityName(k)}</button>)}</div></div></details>
}
