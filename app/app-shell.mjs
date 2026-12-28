// Aire como aplicación instalada: versión, pantalla encendida y archivos.
export const shell=typeof __AIRE_SHELL__!=='undefined'?__AIRE_SHELL__:''
export const installed=()=>{try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches}catch{return false}}
export const canInstall=()=>{try{return !installed()&&navigator.maxTouchPoints>0&&/iPhone|iPad|Macintosh/.test(navigator.userAgent)}catch{return false}}
// Devuelve la versión publicada si es distinta de la que está abierta.
export async function newVersion(load=fetch,current=shell){
 if(!current)return ''
 try{const r=await load('/version.json',{cache:'no-store'});if(!r.ok||r.redirected)return '';const x=await r.json();return typeof x.shell==='string'&&x.shell&&x.shell!==current?x.shell:''}catch{return ''}
}
// Una versión nueva se abre sola una única vez y nunca interrumpe algo a medias.
export const idle=(save,open)=>!open&&!save.pending&&!save.busy&&!save.action&&!save.inflight&&!save.conflict&&!save.localConflict&&!save.locked&&!save.offline&&!save.editorOpen&&!save.hasReview&&!!save.latest&&!save.latest.sessions.some(s=>!s.done)
export function firstTry(version,storage=sessionStorage){try{if(storage.getItem('aire-version')===version)return false;storage.setItem('aire-version',version);return storage.getItem('aire-version')===version}catch{return false}}
// Mantiene la pantalla encendida mientras corre el reloj. El sistema la suelta al ocultar Aire.
export function keepAwake(){
 let lock=null,on=true
 const ask=async()=>{if(!on||document.hidden||lock)return;try{const x=await navigator.wakeLock.request('screen');if(!on){x.release().catch(()=>{});return}lock=x;x.addEventListener('release',()=>{if(lock===x)lock=null})}catch{}}
 if(!globalThis.navigator?.wakeLock)return ()=>{}
 ask();document.addEventListener('visibilitychange',ask)
 return ()=>{on=false;document.removeEventListener('visibilitychange',ask);lock?.release().catch(()=>{});lock=null}
}
// Una app instalada en iPhone no tiene descargas a la vista: se ofrece «Guardar en Archivos».
export function shareable(raw,filename){
 try{
  if(!installed()||!/iPhone|iPad|Macintosh/.test(navigator.userAgent)||!navigator.maxTouchPoints)return null
  const files=[new File([raw],filename,{type:'application/json'})]
  return navigator.canShare?.({files})?files:null
 }catch{return null}
}
