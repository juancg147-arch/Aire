import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createRequire} from 'node:module'
import {build} from 'esbuild'
import {reviewFixture} from './b717-fixture.mjs'
import {addDays,addScheduledPlan,occurrenceFor} from '../app/agenda.mjs'
import {entityRef,idKey} from '../app/entities/codec.mjs'
import {today} from '../app/model.js'
import {startToday} from '../app/quick-study.mjs'
import {freeze,frame} from '../app/engine.mjs'

const dir=mkdtempSync(join(tmpdir(),'aire-home-'))
try{
 const outfile=join(dir,'render.cjs')
 const contents=`
  import {Home} from './app/Home'
  import {Title} from './app/Title'
  import {renderToStaticMarkup} from 'react-dom/server'
  export function render(props){return renderToStaticMarkup(<Home {...props}/>)}
  export function title(text){return renderToStaticMarkup(<Title text={text}/>)}`
 await build({stdin:{contents,loader:'tsx',resolveDir:process.cwd()},bundle:true,
  platform:'node',jsx:'automatic',format:'cjs',outfile,define:{'process.env.NODE_ENV':'"production"'}})
 const {render,title}=createRequire(import.meta.url)(outfile)
 // En un nombre, «y» no se queda sola al final de la línea: va con la palabra siguiente, salvo que esta necesite la línea entera.
 assert.equal(title('Sonido y flexibilidad'),'Sonido y\u00a0flexibilidad');assert.equal(title('Base y complementarios'),'Base y complementarios')
 assert.equal(title('Escalas'),'Escalas');assert.equal(title(undefined),'');assert.equal(title(null),'')
 const day=today(),other=addDays(day,90)
 const d=reviewFixture(day),p=d.standalone.find(x=>x.title==='Estudio de hoy · prueba')
 const mark=entityRef('occurrence',idKey(occurrenceFor(d,p.id).id))
 const home=(date=day)=>render({day:date,d,syncMarks:{[mark]:'conflict'},startNow(){},resumeNow(){}})
 const before=JSON.stringify(d)
 const main=home()
 assert.match(main,/class="sessionCover"/)
 assert.match(main,/Por revisar/)
 assert.match(main,/Empezar ahora/)
 // La portada enseña lo que se va a tocar, entero y en orden, sin abrir ningún desplegable.
 const listed=main.slice(main.indexOf('Qué vas a tocar'))
 assert(main.includes('Qué vas a tocar'))
 assert.equal((listed.match(/<li/g)||[]).length,p.items.length)
 assert.doesNotMatch(listed.slice(0,listed.lastIndexOf('</ol>')),/<details/)
 // Sin hora, sin ciclo y «planificada» no aportan nada: no ocupan la portada.
 assert.doesNotMatch(main,/Sin hora|Sin ciclo/)
 assert.match(main,/Abrir calendario de planificación/)
 assert.equal((main.match(/aria-pressed="true"/g)||[]).length,1)
 const empty=home(other)
 for(const label of ['Planificar el día','Estudio libre','Rutinas rápidas'])assert(empty.includes(label),label)
 assert.doesNotMatch(empty,/Empezar ahora/)
 // Un día pasado y vacío no se ofrece para planificar ni lleva la portada de lo que está por tocar.
 const gone=home(addDays(day,-90))
 assert.match(gone,/emptyDayB2 field cover gone205/);assert.match(gone,/Ver en Plan/);assert.doesNotMatch(gone,/Planificar el día/);assert.doesNotMatch(empty,/gone205/)
 assert.equal(JSON.stringify(d),before)
 const later=addScheduledPlan(d,p,null,'Segunda sesión',day,'22:00').p
 const multiple=home()
 assert.match(multiple,/Otras sesiones del día/)
 assert.match(multiple,/Segunda sesión/)
 assert(multiple.indexOf('Rutinas rápidas')<multiple.indexOf('Otras sesiones del día'))
 assert.equal((multiple.match(/class="sessionCover"/g)||[]).length,1)
 const s=startToday(d,p.id)
 assert.match(home(),/Continuar estudio/)
 assert.doesNotMatch(home(),/Empezar ahora/)
 assert.match(home(other),/Continuar estudio/)
 freeze(s,frame(s,s.timer.at+4100))
 const paused=home()
 assert.match(paused,/Reanudar reloj/)
 assert.match(paused,/Abrir en pausa/)
 s.done=true
 occurrenceFor(d,later.id).date=addDays(day,1)
 assert.match(home(),/Ver registro/)
 assert.match(home(),/class="sessionRecord"/)
 // Las sesiones cerradas antes de que hubiera tandas no las tienen: su día se abre igual.
 const old=structuredClone(d)
 for(const x of old.sessions)if(x.done){delete x.groups;for(const b of x.items)delete b.group}
 assert.match(render({day,d:old,startNow(){},resumeNow(){}}),/Ver registro/)
 // #202: la portada es la propia sesión dibujada, sin fotografías ni peticiones: un trazo por ejercicio y una línea por tanda.
 assert.doesNotMatch(main,/url\(|<img|https?:\/\/(?!www\.w3\.org)/)
 const score=main.slice(main.indexOf('class="score205"'),main.indexOf('class="go"'))
 assert.equal((score.match(/data-i=/g)||[]).length,p.items.length,'un trazo por ejercicio')
 assert.equal((score.match(/<g /g)||[]).length,p.groups.length,'una línea por tanda')
 // Por tocar, todos llevan tinta; en marcha, el punto dice dónde se está y lo que falta queda en claro.
 assert.equal((score.match(/class="ink205"/g)||[]).length,p.items.length)
 assert.doesNotMatch(main,/here205/)
 assert.equal((paused.match(/class="here205"/g)||[]).length,1)
 assert.match(paused,/class="next205"/)
 console.log('OK Inicio V3 · cita y conflicto, sin plan, varias sesiones, vuelta desde otra fecha, reanudar y registro.')
}finally{rmSync(dir,{recursive:true,force:true})}
