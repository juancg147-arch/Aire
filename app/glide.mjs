// Al cambiar de pantalla, el campo, el reloj y el punto no saltan: se deslizan desde donde estaban. El disco de empezar se encoge hasta ser el punto.
// Cada toque anota su sitio y la pantalla que llega parte de ahí. Es solo movimiento: si falta, todo funciona igual.
const FRESH=1200,TIME=460,EASE='cubic-bezier(.22,.8,.24,1)'
let seen=null
const calm=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const pieces=()=>[...document.querySelectorAll('[data-glide]')]
const place=e=>{const r=e.getBoundingClientRect(),css=getComputedStyle(e);return {left:r.left,top:r.top,width:r.width,height:r.height,round:parseFloat(css.borderTopLeftRadius)||0,size:parseFloat(css.fontSize)||1,color:css.backgroundColor}}
const visible=r=>r.width>0&&r.height>0&&r.top<innerHeight&&r.top+r.height>0
// Lo que hay alrededor de las piezas que llegan, sin ninguna de ellas dentro. Los trazos que ya viajan (Paso.tsx) tampoco se apagan.
const around=(e,moves)=>moves(e)?[]:[...e.querySelectorAll('[data-glide],[data-i]')].some(moves)?[...e.children].flatMap(x=>around(x,moves)):[e]
// Devuelve e a la altura top de la pantalla y dice si ha podido. Safari trunca cada desplazamiento a píxeles enteros: lo que falta se da en un segundo paso, para que no se sume toque a toque.
export function hold(e,top){
 const box=e.closest('dialog')||document.scrollingElement,off=()=>e.getBoundingClientRect().top-top
 for(const by of [off,()=>Math.round(off())])if(by())box?.scrollBy({top:by(),behavior:'instant'})
 return Math.abs(off())<2
}
export function mark(){
 const spots=new Map(pieces().map(e=>[e.dataset.glide,place(e)]).filter(([,r])=>visible(r)))
 seen=spots.size?{at:Date.now(),spots}:null
}
export function land(){
 const from=seen;seen=null
 if(!from||Date.now()-from.at>FRESH||calm())return
 const arriving=pieces().filter(e=>from.spots.has(e.dataset.glide)&&typeof e.animate==='function')
 // Lo que llega entra con un fundido, pero lo que ya se veía no se apaga: el fundido pasa a lo de alrededor, un instante después de que algo se mueva.
 const fading=new Set(),moves=e=>arriving.includes(e)||e.hasAttribute('data-i')&&e.getAnimations().length>0
 for(const e of arriving)for(let p=e.parentElement;p&&!p.matches('main');p=p.parentElement)if(p.getAnimations().length)fading.add(p)
 for(const p of fading){p.getAnimations().forEach(a=>a.cancel());around(p,moves).forEach(e=>e.animate([{opacity:0},{opacity:1}],{duration:TIME*.74,delay:TIME*.16,fill:'backwards',easing:'ease'}))}
 for(const e of arriving){
  const old=from.spots.get(e.dataset.glide),now=place(e)
  if(!visible(now))continue
  const x=old.left-now.left,y=old.top-now.top,w=old.width/now.width,h=old.height/now.height
  if(Math.abs(x)+Math.abs(y)<1&&Math.abs(w-1)+Math.abs(h-1)<.01)continue
  // Las cifras y el trazo conservan su proporción, y un nombre crece con su letra; el campo se estira hasta su sitio sin deformar sus esquinas.
  const kind=e.dataset.glide.split(' ')[0],field=kind==='field',scale=field?w+','+h:String(kind==='digits'?h:kind==='name'?old.size/now.size:w)
  const start={transform:'translate('+x+'px,'+y+'px) scale('+scale+')',transformOrigin:'0 0'},end={transform:'none',transformOrigin:'0 0'}
  if(field){start.borderRadius=old.round/w+'px / '+old.round/h+'px';end.borderRadius=now.round+'px';start.backgroundColor=old.color;end.backgroundColor=now.color}
  e.animate([start,end],{duration:TIME,easing:EASE})
 }
}
