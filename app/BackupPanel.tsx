// @ts-nocheck
'use client'
import {sessionCount} from './words.mjs'
import {useState} from 'react'
import {verifyPortableBackup} from './entities/backup-format.mjs'
import {parseStrictJSON} from './entities/canonical.mjs'
export function BackupPanel({repository,disabled,before,after,onAuthError,download}){
 const [status,S]=useState(''),[summary,V]=useState(null),[busy,B]=useState(false)
 async function save(){
  if(disabled||busy)return
  B(true);before();S('Comprobando cuenta…');V(null)
  try{
   const b=await repository.exportAccountBackup(p=>S((p.phase==='diary'?'Registros':'Propuestas')+' · '+p.done+' / '+p.total))
   download(b,'Aire-cuenta-revision-'+b.rev+'.json')
   S('Copia de la cuenta verificada y preparada para descargar.')
  }catch(e){if(e.code==='LOCKED'||[401,403].includes(e.status))onAuthError?.();S(e.message||'No se pudo completar la copia.')}
  finally{B(false);after()}
 }
 async function verify(file){
  if(!file||busy)return
  B(true);V(null);S('Verificando archivo…')
  try{
   // Avoid an unbounded allocation on mobile. Larger files use a controlled
   // maintenance import, not a truncated or silently incomplete copy.
   if(file.size>64*1024*1024)throw Error('Archivo superior a 64 MiB. Requiere comprobación asistida.')
   const b=parseStrictJSON(await file.text()),r=await verifyPortableBackup(b,repository.accountUid)
   V(r);S('Integridad local comprobada. Para restaurar se verificará también contra la cuenta.')
  }catch(e){S(e.message||'No se pudo verificar el archivo.')}
  finally{B(false)}
 }
 return <div>
  <button className="wide dark" disabled={disabled||busy} onClick={save}>Descargar copia completa de la cuenta</button>
  <small>Incluye diario confirmado, configuración, catálogo y propuestas. Los borradores del dispositivo se descargan por separado.</small>
  <label className="fileRow205">Comprobar una copia guardada<input type="file" accept=".json,application/json" disabled={busy} onChange={e=>{const file=e.target.files?.[0];e.target.value='';verify(file)}}/></label>
  {status&&<p role="status">{status}</p>}
  {summary&&<p>Revisión {summary.rev} · {sessionCount(summary.summary.sessions)} · {summary.summary.plans} planes · {summary.summary.proposals} propuestas ({summary.summary.decisions} revisadas). No se aplicaron cambios.</p>}
 </div>
}
