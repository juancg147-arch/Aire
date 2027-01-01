// Diseño del entrenador (#178), parte F: elegir ejercicio. Prototipo aislado con datos ficticios.
// Parte de la consulta preparada en #206 y la reduce a tres opciones de tipos distintos, sin puntuar y sin dar por malo lo que no se conoce.
// Uso: node scripts/entrenador/seleccion.mjs
import {pathToFileURL} from 'node:url'
import {exerciseCandidates} from '../../app/knowledge/exercise-candidates.mjs'
import {libraryProfiles} from '../../app/knowledge/library-profiles.mjs'
import {catalogueEntries,unitKey} from '../../app/catalogue.mjs'
import {exerciseId} from '../../app/identity.mjs'
import {fresh} from './datos.mjs'

// Códigos de la tabla de `docs/investigacion/17-matriz-multidimensional-metodos.md`, §2.1, en palabras de Juan.
export const plain={S:'sonido',B:'desviar y volver al centro',FL:'continuidad',F1:'enlazar sin ataque',F2:'saltos y regreso',F3:'rapidez del cambio',F4:'cadenas largas',F5:'coordinar dentro de la frase',R1:'centro del sonido',R2:'desviar y volver',R3:'grave y regreso',R4:'llegar arriba y volver',R6:'registro dentro de un patrón',R7:'preparación',A1:'claridad del ataque',A2:'igualdad de la lengua',A3:'doble y triple',DIG:'precisión de dedos',ESC:'escalas',ARP:'arpegios',INT:'intervalos',CO:'coordinar lengua y dedos',RES:'aguantar con calidad'}
const byFacet={ESC:'escalas',ARP:'arpegios',INT:'intervalos',A1:'articulacion',A2:'articulacion',A3:'articulacion'},byTechnique={1:'largas',2:'bending',3:'flujo',4:'flexibilidad',5:'dedos',6:'articulacion',8:'registro',9:'pedales'}
const techniques={largas:[1],bending:[2],flujo:[3],flexibilidad:[4],dedos:[5],articulacion:[6,7],escalas:[7,5],arpegios:[7,5],intervalos:[7],registro:[8],pedales:[9]}

// Una entrada por material: varias fichas del mismo estudio se unen por la unidad de guía que ya resuelve el catálogo.
// No fusiona historiales ni identidades: solo comparte para qué sirve y dónde está.
export function materials(d){
 const profiles=new Map(libraryProfiles(d).map(p=>[p.id,p])),map=new Map()
 for(const e of catalogueEntries(d)){
  const key=e.source?.unit?unitKey(e.source.unit):e.id,m=map.get(key)??{key,entries:[],unit:e.source?.unit??null}
  m.entries.push(e);map.set(key,m)
 }
 for(const m of map.values()){
  const p=m.entries.map(e=>profiles.get(e.id)).find(p=>p.primaryObjective)
  m.objective=p?.primaryObjective??null;m.facets=p?[p.primaryObjective.facet,...p.secondaryFacets].filter(Boolean):[]
  m.method=profiles.get(m.entries[0].id).methodId
  m.fns=[...new Set([...m.entries.map(e=>e.b.c===7?null:byTechnique[e.b.c]),byFacet[m.objective?.facet]].filter(Boolean))]
  // Hoy la página solo está en un texto: es frágil y se dice. #211 la traerá como dato.
  const n=m.unit?.[2]?.match(/\d+/g)?.map(Number)??[],own=m.method==='pr'||/habitual|personal/i.test(m.unit?.[2]??'')
  m.page=own||!n.length?null:/^5 y /.test(m.unit[2])?n[1]:n[0]
 }
 return [...map.values()]
}
export const printedNext=(all,m)=>m?.page==null?null:all.filter(x=>x!==m&&x.method===m.method&&x.page!==null&&x.page>m.page&&x.fns.some(f=>m.fns.includes(f))).sort((a,b)=>a.page-b.page)[0]??null

// El orden de los grupos es un orden de lectura, no una nota. Dentro de un grupo, lo que empata se enseña como igual.
const order={siguiente:['variante','siguiente-impreso','relacionado','en-uso','conocido','mismo-metodo','otro-metodo'],
 alternativa:['variante','relacionado','en-uso','conocido','mismo-metodo','otro-metodo'],
 'hueco-libre':['en-uso','conocido','favorito','descrito','sin-describir']}
export function select(d,{kind,fn,facet=null,reference=null,room=null,agenda=null},{now,inUse=new Set(),known=new Set(),favorites=new Set()}={}){
 const all=materials(d),me=reference&&all.find(m=>m.entries.some(e=>e.id===exerciseId(reference))),seen=new Map(),out=new Set()
 for(const technique of techniques[fn]){
  const r=exerciseCandidates(d,{now,scope:kind==='hueco-libre'?'semana':'metodo',objective:{technique},reference:kind==='hueco-libre'||reference.c!==technique?null:reference,agenda,margin:room?{minutes:room}:null})
  for(const x of r.candidates)if(!['mantener','ampliar'].includes(x.action))seen.set(x.exerciseId,x)
  for(const x of r.excluded)out.add(x.exerciseId)
 }
 const rows=all.filter(m=>m!==me&&m.fns.includes(fn)).map(m=>{
  const ids=m.entries.map(e=>e.id),mine=ids.find(i=>inUse.has(i)),old=ids.find(i=>known.has(i)),located=ids.find(i=>seen.has(i)&&!seen.get(i).uncertainty.some(u=>u.code==='sin-localizador'))
  // Manda la ficha que Juan usa: si esa ya está prevista o no cabe, otra ficha del mismo estudio no se ofrece como si fuera distinta.
  return {m,x:seen.get(mine??old??located??ids.find(i=>seen.has(i))),links:ids.map(i=>seen.get(i)?.action),used:!!mine,known:!!old,fav:ids.some(i=>favorites.has(i)),out:ids.some(i=>out.has(i))}
 })
 const fits=rows.filter(r=>r.x),wanted=facet?fits.filter(r=>r.m.facets.includes(facet)):fits,next=kind==='siguiente'&&me?printedNext(all,me):null
 const groupOf=r=>r.links.includes('variante')?'variante':r.m===next?'siguiente-impreso':r.links.includes('relacionado')?'relacionado':r.used?'en-uso':r.known?'conocido':
  kind==='hueco-libre'?(r.fav?'favorito':r.m.objective?'descrito':'sin-describir'):r.m.method===me.method?'mismo-metodo':'otro-metodo'
 const groups=new Map(order[kind].map(g=>[g,[]]));for(const r of wanted)groups.get(groupOf(r)).push(r)
 // Sin página comprobada se puede ofrecer, pero se dice y no se deduce qué viene después.
 const place=x=>{const has=code=>x.uncertainty.some(u=>u.code===code);return has('sin-localizador')?'página sin comprobar':has('copia-pendiente')?'página por confirmar en tu copia':null}
 const line=(group,r,ties)=>({group,name:r.m.entries.find(e=>e.id===r.x.exerciseId).b.method+' · '+r.x.name,goal:r.m.objective?.goal??null,place:place(r.x),ties}),shown=[]
 const clear=(g,xs)=>xs.length===1||['variante','siguiente-impreso','relacionado','en-uso','conocido','favorito'].includes(g)
 for(const [g,xs] of groups)if(xs.length&&shown.length<3&&clear(g,xs))shown.push(line(g,xs[0],xs.length-1))
 // Solo quedan empates: se enseñan tres como iguales, sin elegir por él.
 if(!shown.length){const [g,xs]=[...groups].find(([,xs])=>xs.length)??[];for(const r of xs?.slice(0,3)??[])shown.push(line(g,r,xs.length-1))}
 const more=wanted.length-shown.length,facets=[...new Set(wanted.map(r=>r.m.objective?.facet).filter(Boolean))]
 // Se pregunta «¿para qué?» solo si la respuesta cambia lo que se enseña.
 return {ask:!facet&&facets.length>1&&more>0?facets.map(f=>plain[f]??f):null,shown,more,excluded:rows.filter(r=>r.out&&!r.x).length,
  undescribed:facet?fits.filter(r=>!r.m.facets.length).length:0}
}

if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
 const d=fresh(),entries=catalogueEntries(d),profiles=new Map(libraryProfiles(d).map(p=>[p.id,p])),all=materials(d),routine=d.cycles[0].plans.flatMap(p=>p.items)
 const objective=id=>all.find(m=>m.entries.some(e=>e.id===id))?.objective,mine=[...new Set(routine.map(exerciseId))]
 console.log('Fichas',entries.length,'· con unidad de guía',entries.filter(e=>e.source?.unit).length,'· materiales distintos',all.length,'· con más de una ficha',all.filter(m=>m.entries.length>1).length)
 console.log('Con objetivo documentado: por ficha',entries.filter(e=>profiles.get(e.id).primaryObjective).length,'· por material',entries.filter(e=>objective(e.id)).length)
 console.log('En la rutina de Aire ('+mine.length+' ejercicios): por ficha',mine.filter(i=>profiles.get(i)?.primaryObjective).length,'· por material',mine.filter(objective).length)
 console.log('Materiales sin describir:',Object.keys(techniques).map(f=>{const xs=all.filter(m=>m.fns.includes(f));return f+' '+xs.filter(m=>!m.objective).length+' de '+xs.length}).join(' · '))
 console.log('«Siguiente del libro» se puede decir en',all.filter(m=>printedNext(all,m)).length,'de',all.length,'materiales')
 const pick=(method,name)=>routine.find(b=>b.method.includes(method)&&name.test(b.name)),clarke=entries.find(e=>e.b.method.includes('Clarke')&&/Estudio II\b(?!I)/.test(e.b.name)).b,ctx={now:'2027-01-11',inUse:new Set(mine)}
 const print=(title,r)=>{
  console.log('\n'+title);if(r.ask)console.log('  pregunta «¿para qué?»: '+r.ask.join(' · '))
  for(const x of r.shown)console.log('  -',x.group.padEnd(18),x.name,'·',x.goal??'sin describir',x.place?'· '+x.place:'',x.ties?'('+x.ties+' más sin diferencias conocidas)':'')
  console.log('  ver más:',r.more,'· no caben o ya previstos:',r.excluded,'· sin describir, aparte:',r.undescribed)
 }
 print('1 · Sobran 10 minutos para articulación',select(d,{kind:'hueco-libre',fn:'articulacion',room:10},ctx))
 print('2 · Lo mismo, para «igualdad de la lengua»',select(d,{kind:'hueco-libre',fn:'articulacion',facet:'A2',room:10},ctx))
 print('3 · Siguiente a Bai Lin IV nº 17',select(d,{kind:'siguiente',fn:'flexibilidad',reference:pick('Bai Lin',/17/)},ctx))
 print('4 · Siguiente a Clarke II',select(d,{kind:'siguiente',fn:'dedos',reference:clarke},ctx))
 print('5 · Alternativa a Bai Lin IV nº 17: la cadena cansa; conservar «enlazar sin ataque»',select(d,{kind:'alternativa',fn:'flexibilidad',facet:'F1',reference:pick('Bai Lin',/17/)},ctx))
 print('6 · Alternativa al doble picado de Arban',select(d,{kind:'alternativa',fn:'articulacion',reference:pick('Arban',/Doble/)},ctx))
 print('7 · Sobran 10 minutos para pedales: referencias por confirmar',select(d,{kind:'hueco-libre',fn:'pedales',room:10},{...ctx,inUse:new Set()}))
}
