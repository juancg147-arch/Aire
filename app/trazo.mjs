// Un trazo por técnica: dibuja cómo suena. No mide, no valora y no interpreta nada.
// Cada ciclo va de 0 a 1; `y` (altura) y `w` (medio grosor) son partes de la altura disponible.
const PI=Math.PI,TAU=PI*2,{sin,cos}=Math,f=n=>Math.round(n*100)/100
const hill=(u,p=1)=>Math.max(0,sin(PI*u))**p,wave=u=>cos(TAU*u)
// `long`: ciclo ideal, en alturas. `ring` y `mini`: vueltas en el reloj y en el icono. `joined`: ciclos sin corte.
export const strokes=[
 {name:'Calentamiento',long:0,ring:1,mini:1,parts:[{a:.02,b:.965,y:()=>0,w:u=>.14*u**1.4*(1-u**30)}]},
 {name:'Sonido',long:1.5,ring:4,mini:4,parts:[{a:.045,b:.955,y:()=>0,w:u=>.145*hill(u,.95)}]},
 {name:'Bending',long:1.1,ring:4,mini:3,joined:true,y:u=>.17-.46*hill(u,4),w:u=>.022+.055*hill(u,4)},
 {name:'Flujo',long:1.7,ring:3,mini:3,parts:[{a:.012,b:.988,y:u=>-.22+.46*hill(u,.85),w:u=>.085*hill(u,1.1)}]},
 {name:'Flexibilidad',long:.46,ring:10,mini:7,joined:true,y:u=>-.3*wave(u),w:u=>.02+.05*(1-wave(u))/2},
 {name:'Digitación',long:.22,ring:36,mini:13,joined:true,y:u=>-.13*wave(u),w:()=>.03},
 {name:'Picado',long:1,ring:8,mini:3,parts:[{at:.125,y:0,r:.1},{at:.375,y:0,r:.06},{at:.625,y:0,r:.06},{at:.875,y:0,r:.06}]},
 {name:'Arban',long:1.05,ring:7,mini:3,parts:[{a:.03,b:.55,y:u=>-.08+.26*hill(u),w:u=>.062*hill(u)},{at:.71,y:-.04,r:.062},{at:.9,y:-.04,r:.062}]},
 {name:'Agudo',long:.52,ring:9,mini:6,parts:[{a:-.08,b:.98,y:u=>-.3+.62*u**1.6,w:u=>.085*u*(1-u**9)}]},
 {name:'Pedales',long:1.9,ring:1,mini:1,heavy:true,parts:[{a:.02,b:.98,y:u=>.2-.46*hill(u,.8),w:u=>.105*hill(u,1.3)}]}
]
const strokeOf=c=>strokes[+c]||strokes[1]

// La misma plumilla para todo: ancha en horizontal, fina al subir y nunca más fina que `thin`.
function ribbon(points,map,closed,thin){
 const n=points.length,left=[],right=[]
 points.forEach(([x,y,w,e=1],i)=>{
  const p=points[closed?(i-1+n)%n:Math.max(0,i-1)],q=points[closed?(i+1)%n:Math.min(n-1,i+1)]
  let dx=q[0]-p[0];const dy=q[1]-p[1]
  if(closed&&dx<0)dx=points[1][0]-points[0][0]+points[n-1][0]-points[n-2][0]
  const l=Math.hypot(dx,dy)||1,nx=-dy/l*thin*e,ny=dx/l*thin*e
  left.push(map(x+nx,y+w+ny));right.push(map(x-nx,y-w-ny))
 })
 const line=a=>a.map(p=>f(p[0])+' '+f(p[1])).join('L')
 return closed?'M'+line(left)+'ZM'+line(right.reverse())+'Z':'M'+line(left)+'L'+line(right.reverse())+'Z'
}
function disc(map,x,y,r){
 const [a,b]=map(x,y),R=f(r)
 return `M${f(a-r)} ${f(b)}a${R} ${R} 0 1 0 ${f(2*r)} 0a${R} ${R} 0 1 0 ${f(-2*r)} 0Z`
}
// `count` ciclos a lo largo de `length`, con `high` de altura e `ink` de peso.
function trace(g,{length,high,count,ink,map,closed=false}){
 const size=length/count,thin=.017*high*ink
 if(g.joined){
  const m=Math.round(Math.max(12,Math.min(44,size*1.3))),points=[]
  for(let i=0;i<count*m+(closed?0:1);i++){
   const x=i/m*size,u=i/m%1,end=closed?1:Math.min(1,.2+8*x/length,.2+8*(length-x)/length)
   points.push([x,g.y(u)*high,g.w(u)*high*ink*end,end])
  }
  return ribbon(points,map,closed,thin)
 }
 const steps=Math.round(Math.max(24,Math.min(150,size/2.5))),out=[]
 for(let i=0;i<count;i++)for(const p of g.parts){
  if(p.r){out.push(disc(map,(i+p.at)*size,p.y*high,p.r*high*ink));continue}
  const points=[]
  for(let k=0;k<=steps;k++){
   const u=k/steps
   points.push([(i+p.a+(p.b-p.a)*u)*size,p.y(u)*high,p.w(u)*high*ink,Math.min(1,.35+6*u,.35+6*(1-u))])
  }
  out.push(ribbon(points,map,false,thin))
 }
 return out.join('')
}

// El reloj y el icono: el trazo da la vuelta, empezando arriba.
export function ringPath(c,{size=164,radius=68,high=30,ink=1,mini=false}={}){
 const g=strokeOf(c),mid=size/2,length=TAU*radius
 const map=(x,y)=>[mid+(radius+y)*sin(x/radius),mid-(radius+y)*cos(x/radius)]
 if(g.heavy){
  const points=[]
  for(let i=0;i<160;i++){const u=i/160,d=(1-wave(u))/2;points.push([u*length,-.06*high*d,(.028+(mini?.2:.17)*d**2.2)*high*ink])}
  return ribbon(points,map,true,.008*high*ink)
 }
 return trace(g,{length,high,count:mini?g.mini:g.ring,ink,map,closed:true})
}
export const miniRing=c=>ringPath(c,{size:44,radius:15.5,high:15,ink:1.25,mini:true})

// La sesión en una línea: cada ejercicio ocupa sus minutos y entre tandas va la coma de respirar.
export const breath='M0 1.9C0 .8.9 0 2 0c1.5 0 2.5 1.2 2.5 3 0 2.6-1.6 4.8-4 5.9l-.4-.7C1.6 7.3 2.4 6 2.5 4.5 2.3 4.6 2 4.6 1.8 4.6.8 4.6 0 3 0 1.9Z'
const long=x=>Math.max(1,+x.min||1)
export function sessionLine(items,{width=340,high=40,ink=1,gap=high*.42,inner=high*.13}={}){
 const rests=items.filter((x,i)=>i&&x.group!==items[i-1].group).length
 const space=(items.length-1-rests)*inner+rests*gap,unit=Math.max(.1,(width-space)/items.reduce((a,x)=>a+long(x),0)),out=[]
 let x=0
 items.forEach((item,i)=>{
  if(i){
   const rest=item.group!==items[i-1].group
   if(rest)out.push({rest:true,i,x:x+gap/2,scale:high/40,y:high*.16})
   x+=rest?gap:inner
  }
  // Un ejercicio muy corto reduce también su altura: no se aplasta.
  const length=long(item)*unit,g=strokeOf(item.c),at=x,own=g.long?Math.min(high,length/g.long/.55):high,count=g.long?Math.max(1,Math.round(length/(g.long*high))):1
  out.push({i,c:item.c,x:at,length,own,count,d:trace(g,{length,high:own,count,ink:ink*Math.min(1.35,high/own),map:(a,b)=>[at+a,high/2-b]})})
  x+=length
 })
 return out
}
// La portada: una línea por tanda, como los sistemas de una partitura. La más larga llega al final.
export function sessionScore(items,{width=340,high=40,ink=1}={}){
 const groups=[]
 items.forEach((x,i)=>{const last=groups.at(-1);if(last&&last[0].group===x.group)last.push({...x,i});else groups.push([{...x,i}])})
 const time=g=>g.reduce((a,x)=>a+long(x),0),most=Math.max(...groups.map(time))
 return groups.map(g=>{
  const w=width*Math.max(.34,time(g)/most)
  return {width:w,parts:sessionLine(g,{width:w,high,ink}).map(p=>({...p,i:g[p.i].i}))}
 })
}
// Dónde está la plumilla al cabo de `part` (0 a 1) de un trazo de `sessionLine`: el punto sube y baja con el dibujo.
export function penAt(stroke,part,high){
 const g=strokeOf(stroke.c),turn=Math.max(0,Math.min(1,part))*stroke.count,i=Math.min(stroke.count-1,Math.floor(turn)),u=turn-i
 const near=g.joined?null:g.parts.reduce((a,p)=>{const [from,to]=p.r?[p.at,p.at]:[p.a,p.b],far=Math.max(from-u,u-to,0);return !a||far<a.far?{p,far}:a},null).p
 const y=g.joined?g.y(u):near.r?near.y:near.y(Math.max(0,Math.min(1,(u-near.a)/(near.b-near.a))))
 return {x:stroke.x+stroke.length*Math.max(0,Math.min(1,part)),y:high/2-y*stroke.own}
}
