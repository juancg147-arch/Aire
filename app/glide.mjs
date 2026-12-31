// Al cambiar de pantalla, el campo verde, el trazo de la sesión y el reloj no saltan: se deslizan desde donde estaban.
// Cada toque anota su sitio y la pantalla que llega parte de ahí. Es solo movimiento: si falta, todo funciona igual.
const FRESH=1200,TIME=460,EASE='cubic-bezier(.22,.8,.24,1)'
let seen=null
const calm=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const shown=()=>[...document.querySelectorAll('[data-glide]')].map(e=>[e,e.getBoundingClientRect()]).filter(([,r])=>r.width&&r.height)
export function mark(){
 const spots=new Map(shown().map(([e,r])=>[e.dataset.glide,r]))
 seen=spots.size?{at:Date.now(),spots}:null
}
export function land(){
 const from=seen;seen=null
 if(!from||Date.now()-from.at>FRESH||calm())return
 for(const [e,now] of shown()){
  const old=from.spots.get(e.dataset.glide)
  if(!old||typeof e.animate!=='function'||old.bottom<0||old.top>innerHeight)continue
  const x=old.left-now.left,y=old.top-now.top,w=old.width/now.width,h=old.height/now.height
  if(Math.abs(x)+Math.abs(y)<1&&Math.abs(w-1)+Math.abs(h-1)<.01)continue
  // Las cifras y el trazo conservan su proporción; el campo se estira hasta ocupar su sitio.
  const scale=e.dataset.glide==='field'?w+','+h:String(e.dataset.glide==='digits'?h:w)
  e.animate([{transform:'translate('+x+'px,'+y+'px) scale('+scale+')',transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],{duration:TIME,easing:EASE})
 }
}
