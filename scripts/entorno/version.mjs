// Qué versión se está probando: número, fecha y commit, sin datos de nadie.
import {execFileSync} from 'node:child_process'
const git=(...x)=>execFileSync('git',x,{encoding:'utf8'}).trim()
export function version(){
 try{
  const commit=git('rev-parse','--short=7','HEAD')+(git('status','--porcelain','--untracked-files=no')?'+':''),date=git('log','-1','--format=%cI')
  // Con una copia parcial del historial el número engañaría; se omite.
  const number=git('rev-parse','--is-shallow-repository')==='true'?null:Number(git('rev-list','--count','HEAD'))
  const day=new Date(date).toLocaleString('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
  return {number,commit,date,text:(number?'Versión '+number+' · ':'')+day+' · '+commit}
 }catch{return {number:null,commit:'sin-git',date:null,text:'sin-git'}}
}
