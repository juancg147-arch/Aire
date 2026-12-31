// Al cambiar de pantalla, el campo, el reloj y el punto no saltan: se deslizan desde donde estaban. El disco de empezar se encoge hasta ser el punto.
// Cada toque anota su sitio y la pantalla que llega parte de ahí. Es solo movimiento: si falta, todo funciona igual.
const FRESH=1200,TIME=460,EASE='cubic-bezier(.22,.8,.24,1)'
let seen=null
const calm=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const pieces=()=>[...document.querySelectorAll('[data-glide]')]
const place=e=>{const r=e.getBoundingClientRect(),css=getComputedStyle(e);return {left:r.left,top:r.top,width:r.width,height:r.height,round:parseFloat(css.borderTopLeftRadius)||0,color:css.backgroundColor}}
const visible=r=>r.width>0&&r.height>0&&r.top<innerHeight&&r.top+r.height>0
// Lo que hay alrededor de una pieza, sin ninguna de ellas dentro. Los trazos que ya viajan (Paso.tsx) tampoco se apagan.
const moves=e=>e.hasAttribute('data-glide')||e.hasAttribute('data-i')&&e.getAnimations().length>0
const around=e=>moves(e)?[]:[...e.querySelectorAll('[data-glide],[data-i]')].some(moves)?[...e.children].flatMap(around):[e]
export function mark(){
 const spots=new Map(pieces().map(e=>[e.dataset.glide,place(e)]).filter(([,r])=>visible(r)))
 seen=spots.size?{at:Date.now(),spots}:null
}
export function land(){
 const from=seen;seen=null
 if(!from||Date.now()-from.at>FRESH||calm())return
 const arriving=pieces().filter(e=>from.spots.has(e.dataset.glide)&&typeof e.animate==='function')
 // La pantalla que llega entra con un fundido, pero lo que ya se veía no se apaga: el fundido pasa a lo de alrededor.
 const page=arriving[0]?.closest('.shell81>div>*'),fades=page?.getAnimations?.()||[]
 if(fades.length){fades.forEach(a=>a.cancel());around(page).forEach(e=>e.animate([{opacity:0},{opacity:1}],{duration:TIME*.8,easing:'ease'}))}
 for(const e of arriving){
  const old=from.spots.get(e.dataset.glide),now=place(e)
  if(!visible(now))continue
  const x=old.left-now.left,y=old.top-now.top,w=old.width/now.width,h=old.height/now.height
  if(Math.abs(x)+Math.abs(y)<1&&Math.abs(w-1)+Math.abs(h-1)<.01)continue
  // Las cifras y el trazo conservan su proporción; el campo se estira hasta su sitio sin deformar sus esquinas.
  const field=e.dataset.glide==='field',scale=field?w+','+h:String(e.dataset.glide==='digits'?h:w)
  const start={transform:'translate('+x+'px,'+y+'px) scale('+scale+')',transformOrigin:'0 0'},end={transform:'none',transformOrigin:'0 0'}
  if(field){start.borderRadius=old.round/w+'px / '+old.round/h+'px';end.borderRadius=now.round+'px';start.backgroundColor=old.color;end.backgroundColor=now.color}
  e.animate([start,end],{duration:TIME,easing:EASE})
 }
}
