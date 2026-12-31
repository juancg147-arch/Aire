// @ts-nocheck
'use client'
import {practiceLabel} from './practice-mode.mjs'
import {useCatalogLabel} from './CatalogContext'
import {configurationDifference} from './catalogue.mjs'
import {Title} from './Title'
import {exerciseIdentity,isLong} from './presentation.mjs'
import {exerciseParameters} from './parameters.mjs'
// Lo que ya se lee como diferencia no se repite en la línea de abajo.
const same=(a,b)=>String(a).trim().replace(/\.$/,'').toLowerCase()===String(b).trim().replace(/\.$/,'').toLowerCase()
export function Identity({b,r,meta=true,route=false,raw=false,mark='',within='',glide=undefined}){
 const canonical=useCatalogLabel(b),x=exerciseIdentity(raw?b:canonical,r,b),v=exerciseParameters(b,r)
 // En una fila solo se nombra lo que se guardó distinto; lo que se guardó vacío se lee en el propio ejercicio.
 const different=!raw&&configurationDifference(b,canonical).split(' · ').filter(t=>!/: sin (referencia|variante)$/.test(t)).join(' · ')
 return <span className="identity82">{x.method!==within&&!within.endsWith(' '+x.method)&&<small className="method82">{x.method}</small>}<b data-glide={glide}><Title text={x.title}/></b>{mark&&<span className={mark==='Sin variante'?'mark46 plain204':'mark46'}>{mark}</span>}{practiceLabel(b)&&<small className="off746">{practiceLabel(b)} · Sin instrumento</small>}{meta&&<span className="sub"><Title text={[isLong(b)?(x.originalReference?'Referencia: '+x.originalReference:''):x.reference,!isLong(b)&&(x.variant||x.detail),(v.route?v.compact.replace(/(^| · )\d+ notas · /,'$1'):v.compact).replace(practiceLabel(b),'').replace(/^ · /,'')].filter(t=>t&&!same(t,mark)).join(' · ')}/></span>}{meta&&different&&<span className="sub"><Title text={different}/></span>}{route&&v.route&&<span className="routeText82">{v.route.routeText}</span>}</span>
}
export function ParameterSummary({b,r,label='Parámetros previstos',expanded=false,source=false,showMinutes=true,minutesLabel='Tiempo previsto del ejercicio'}){
 const v=exerciseParameters(b,r)
 return <div className="paramSummary77"><small>{label}</small>{source&&<p><b>{b.method} · {b.name}</b>{b.ref?' · Ref. '+b.ref:''}{b.variant?' · '+b.variant:''}</p>}{v.route?<><div className="paramTotals77"><div><b>{v.route.play} s</b><span>Tocar</span></div><div><b>{v.route.rest} s</b><span>Descansar</span></div><div><b>{v.route.total} s</b><span>Una vuelta</span></div></div><p>{v.route.tempo} · {v.route.dynamic}</p><p className="paramRoute77">{v.route.routeText}</p></>:<p>{v.compact||'Sin parámetros técnicos fijados.'}</p>}{showMinutes&&v.minutes!=null&&<p className="note">{minutesLabel}: {v.minutes} min</p>}
 {expanded&&v.route&&<details><summary>Duración, pausas y dinámica por nota</summary>{v.route.entries.map((x,i)=><div className="paramNote77" key={i}><b>{i+1}. {x.note}</b><span>{x.on} s / {x.off} s · {x.tempo} BPM de referencia{x.notatedBeats!=null?' · '+x.notatedBeats+' pulsos escritos':''}</span><span>{x.profile}</span></div>)}</details>}</div>
}
