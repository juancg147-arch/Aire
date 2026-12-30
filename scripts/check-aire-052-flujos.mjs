// AIRE-052 · Los flujos siguen siendo seguros en un repositorio público (#153).
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'

const dir='.github/workflows/',flows=Object.fromEntries(readdirSync(dir).map(x=>[x,readFileSync(dir+x,'utf8')])),all=Object.values(flows).join('\n')
// Solo acciones de GitHub, fijadas por identificador completo, y el contenedor por su huella.
for(const [,use] of all.matchAll(/uses:\s*(\S+)/g))assert.match(use,/^actions\/(checkout|setup-node|upload-artifact|download-artifact)@[0-9a-f]{40}$/,use)
for(const [,image] of all.matchAll(/container:\s*(\S+)/g))assert.match(image,/@sha256:[0-9a-f]{64}$/,image)
assert(!/pull_request_target|self-hosted|write-all|secrets:\s*inherit/.test(all))
for(const [name,text] of Object.entries(flows)){
 assert.match(text,/^permissions:/m,name+' declara permisos')
 // Ninguna expresión se interpola dentro de una orden.
 let block=0
 for(const line of text.split('\n')){
  const run=/^(\s*)(?:- )?run:\s*(.*)$/.exec(line)
  if(run){block=run[2].startsWith('|')?run[1].length+1:0;assert(!line.includes('${{'),name+': '+line);continue}
  if(block&&line.trim()){if(line.search(/\S/)<block)block=0;else assert(!line.includes('${{'),name+': '+line)}
 }
 if(name!=='entorno-pruebas.yml')assert(!/secrets\./.test(text),name+' sin secretos')
}
assert.deepEqual(all.match(/[\w-]+: write\b/g),['pull-requests: write'])
const check=flows['comprobar.yml'],deploy=flows['entorno-pruebas.yml']
assert(check.includes('github.event.pull_request.head.repo.full_name == github.repository'),'el comentario no se escribe desde forks')
for(const guard of ["github.ref == 'refs/heads/main'","vars.AIRE_PRUEBAS_ACTIVO == 'si'","github.event.workflow_run.event == 'push'",'github.event.workflow_run.head_repository.full_name == github.repository',"github.event.workflow_run.conclusion == 'success'",'package-manager-cache: false','environment: aire-pruebas'])assert(deploy.includes(guard),guard)
console.log('OK AIRE-052: flujos aptos para un repositorio público')
