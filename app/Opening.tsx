'use client'
import {useLayoutEffect,useRef,type ReactNode} from 'react'
import {NavIcon} from './Navigation'
import {land,mark} from './glide.mjs'

// Abrir la app: la portada ya está puesta y la onda del logotipo respira. Al llegar el diario,
// la portada se recoge en su sitio y el punto vuela a ser el botón de empezar.
const WAVE='M22.5 50C27.55 36.17 32.39 23 38 23C43.61 23 48.45 36.17 53.5 50C58.55 63.83 63.39 77 69 77C74.61 77 79.45 63.83 84.5 50C79.45 56.66 74.61 63 69 63C63.39 63 58.55 56.66 53.5 50C48.45 43.34 43.61 37 38 37C32.39 37 27.55 43.34 22.5 50Z'
let since:CSSNumberish|null=null

export function Brand({children}:{children:ReactNode}){return <div className="brand"><img src="/aire.svg" width="36" height="36" alt=""/><strong>{children}</strong></div>}
function Wave(){return <svg viewBox="12 20 75 60"><path d={WAVE}/></svg>}

/** `waiting`: aún no hay nada que decir. Sin él, lo de dentro explica qué pasa y qué se puede hacer. */
export function Opening({waiting=false,children}:{waiting?:boolean;children:ReactNode}){
 const waveRef=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  // La espera puede pasar de una pantalla a otra: la onda sigue por donde iba.
  const all=waveRef.current?.getAnimations?.({subtree:true})??[]
  if(since===null)since=all[0]?.startTime??document.timeline?.currentTime??null
  else all.forEach(a=>{a.startTime=since})
  return mark
 },[])
 return <main className="shell81 opening206"><header><Brand>Aire</Brand><nav className="navProfile184" aria-hidden="true"><button disabled><NavIcon id="ajustes"/>Ajustes</button></nav></header>
  <div className="field cover"><i className="fieldBg" data-glide="field"/>{children}
   <div className={'wave206'+(waiting?'':' still206')} ref={waveRef} aria-hidden="true"><Wave/>{waiting&&<><i className="ink206"><i><Wave/></i></i><i className="run206"><i><b data-glide="dot"/></i></i></>}</div>
  </div></main>
}

/** Va al final de la pantalla que llega, cuando ya está todo en su sitio. */
export function Landed(){
 useLayoutEffect(()=>{
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.querySelectorAll('.shell81 header>:not(.brand)').forEach(e=>e.animate?.([{opacity:0},{opacity:1}],{duration:380,easing:'ease'}))
  land()
 },[])
 return null
}
