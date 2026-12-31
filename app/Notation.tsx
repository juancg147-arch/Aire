// @ts-nocheck
'use client'
import {memo,useEffect,useRef,useId} from 'react'
import {dynamicProfile,dynamics} from './notes.mjs'
import {noteTempo} from './parameters.mjs'
const names=['Do','Re','Mi','Fa','Sol','La','Si']
export function scoreRhythm(note,bpm=60){
 const tempo=noteTempo(note,bpm),raw=note.beats||note.on*tempo/60
 // Small subdivisions are rendered to the nearest sixteenth; the timer is independent.
 let remaining=Math.max(.25,Math.round(raw*4)/4),room=4,figures=[]
 for(let i=0;remaining>0&&i<5000;i++){
  const n=[4,3,2,1.5,1,.75,.5,.25].find(x=>x<=remaining&&x<=room)||.25
  figures.push({beats:n,bar:n===room});remaining-=n;room-=n;if(room===0)room=4
 }
 return {figures,approx:Math.abs(raw-Math.max(.25,Math.round(raw*4)/4))>.001||Math.abs(note.on-raw*60/tempo)>.001,tempo,beats:raw}
}
const degree=n=>names.findIndex(v=>n.startsWith(v))+(+n.at(-1)-4)*7
function Head({x,y,beats=1}){
 const stem=beats<4,filled=beats<2,base=[3,1.5,.75].includes(beats)?beats/1.5:beats,dotted=base!==beats,up=y>=54,side=up?x+7:x-7,top=y+(up?-30:30)
 return <g><ellipse cx={x} cy={y} rx={beats===4?9:7} ry={5} fill={filled?'currentColor':'white'} stroke="currentColor" strokeWidth={1.8} transform={'rotate(-15 '+x+' '+y+')'}/>{stem&&<path d={'M '+side+' '+y+' V '+top} stroke="currentColor" strokeWidth="1.7" fill="none"/>}{base<1&&<path d={'M '+side+' '+top+' q '+(up?15:-15)+' '+(up?9:-9)+' '+(up?9:-9)+' '+(up?20:-20)} fill="none" stroke="currentColor" strokeWidth="2"/>}{base===.25&&<path d={'M '+side+' '+(top+(up?6:-6))+' q '+(up?15:-15)+' '+(up?9:-9)+' '+(up?9:-9)+' '+(up?20:-20)} fill="none" stroke="currentColor" strokeWidth="2"/>}{dotted&&<circle cx={x+13} cy={y} r={2.2} fill="currentColor"/>}</g>
}
// `joined` son todas las notas del recorrido: comparten altura, y las líneas pasan de una a otra sin cortarse.
export const MiniStaff=memo(function MiniStaff({note,joined='',first=true,last=false}){
 const y=84-degree(note)*5,all=(joined||note).split(' ').map(n=>84-degree(n)*5),top=Math.min(14,...all.map(v=>v-12)),bottom=Math.max(joined?90:100,...all.map(v=>v+12)),left=first?0:28,right=joined?100:104
 return <svg className="miniStaff" viewBox={left+' '+top+' '+(right-left)+' '+(bottom-top)} aria-hidden="true">
 {[34,44,54,64,74].map(v=><path key={v} stroke="currentColor" opacity=".55" d={joined?'M'+left+' '+v+'H100':'M3 '+v+'H101'}/>)}
 {last&&<path d="M94 34v40M98.5 32.5v43" stroke="currentColor" strokeWidth="1.4"/>}
 {Array.from({length:40},(_,i)=>-116+i*10).filter(v=>v<34?y<=v:v>74&&y>=v).map(v=><path key={v} stroke="currentColor" d={'M51 '+v+'h26'}/>)}
 {first&&<text x="5" y="71" fontSize="40" fill="currentColor" fontFamily="serif">𝄞</text>}
 <text x="36" y={y+5} fontSize={20} fill="currentColor">{note.match(/[♭♯]/)?.[0]}</text><Head x={64} y={y} beats={4}/></svg>
})
export const Score=memo(function Score({entry,bpm=60}){
 const rhythm=scoreRhythm(entry,bpm),all=rhythm.figures,shown=all.slice(0,24),y=84-degree(entry.note)*5
 const stems=shown.some(f=>f.beats<4),up=y>=54,top=Math.min(24,y-(stems&&up?36:14)),bottom=Math.max(86,y+(stems&&!up?36:all.length>1?24:14)),width=Math.max(164,74+shown.length*47)
 return <div className="score81"><div className="scoreScroll"><svg viewBox={'0 '+top+' '+width+' '+(bottom-top)} width={Math.min(1200,width)} aria-label={entry.note+' · '+Math.round(rhythm.beats*100)/100+' pulsos a '+rhythm.tempo+' BPM'}>
 {[34,44,54,64,74].map(v=><path key={v} stroke="currentColor" opacity=".65" d={'M4 '+v+'H'+(width-6)}/>)}
 <text x="5" y="72" fontSize="46" fill="currentColor" fontFamily="serif">𝄞</text><text x="34" y="49" fontSize="16" fontWeight="bold" fill="currentColor">4</text><text x="34" y="67" fontSize="16" fontWeight="bold" fill="currentColor">4</text>
 {shown.map((f,i)=>{const x=75+i*47;return <g key={i}>{Array.from({length:40},(_,j)=>-116+j*10).filter(v=>v<34?y<=v:v>74&&y>=v).map(v=><path key={v} stroke="currentColor" d={'M'+(x-12)+' '+v+'h24'}/>)}
 {i===0&&<text x={x-23} y={y+5} fontSize={20} fill="currentColor">{entry.note.match(/[♭♯]/)?.[0]}</text>}<Head x={x} y={y} beats={f.beats}/>
 {i<all.length-1&&<path d={'M'+(x+7)+' '+(y+8)+' q 17 14 33 0'} stroke="currentColor" strokeWidth="1.5" fill="none"/>}{f.bar&&<path d={'M'+(x+24)+' 34v40'} stroke="currentColor"/>}</g>})}
 </svg></div><div className="scoreMeta">{entry.note} · {rhythm.tempo} BPM de referencia · {entry.on} s{rhythm.approx?' · notación aproximada':''}{all.length>shown.length?' · primeros 24 valores, '+all.length+' en total':''}</div></div>
})
export function Dynamics({entry,among=[entry],progress=0,animate=true,anchor=0}){
 const points=dynamicProfile(entry),id='reg'+useId().replace(/:/g,''),clip=useRef(null),cursor=useRef(null)
 const x=p=>16+248*p.at/100
 const height=p=>1.5+dynamics.indexOf(p.level)*2.1
 // El hueco lo marca la nota más fuerte del recorrido: al pasar de una a otra no se mueve lo de debajo.
 const most=Math.max(...among.flatMap(e=>dynamicProfile(e).map(height))),mid=Math.max(8,most+1),low=mid+Math.max(most,7)+14
 // Un trazo de extremos redondos que se abre y se cierra con la dinámica: el aire de la nota.
 const a=height(points[0]),z=height(points.at(-1))
 const shape='M'+points.map(p=>x(p)+' '+(mid-height(p))).join('L')+'A'+z+' '+z+' 0 0 1 '+x(points.at(-1))+' '+(mid+z)+'L'+[...points].reverse().map(p=>x(p)+' '+(mid+height(p))).join('L')+'A'+a+' '+a+' 0 0 1 '+x(points[0])+' '+(mid-a)+'Z'
 const fraction=Math.min(1,Math.max(0,progress))
 useEffect(()=>{
  if(!animate||!anchor||fraction>=1||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
  let raf
  function draw(){
   const f=Math.min(1,fraction+Math.max(0,Date.now()-anchor)/1000/entry.on)
   clip.current?.setAttribute('width',String(f<1?16+248*f:280))
   cursor.current?.setAttribute('transform','translate('+(16+248*f)+' 0)')
   if(f<1)raf=requestAnimationFrame(draw)
  }
  draw()
  return ()=>cancelAnimationFrame(raf)
 },[animate,anchor,fraction,entry.on,entry.id])
 return <svg className="dyn81" viewBox={"0 0 280 "+(low+5)} role="img" aria-label={'Dinámica prevista: '+points.map(p=>p.level).join(' a ')}>
 <defs><clipPath id={id}><rect ref={clip} x="0" y="0" height={mid*2} width={fraction>=1?280:16+248*fraction}/></clipPath></defs>
 <path className="dynTrack" d={shape}/>
 {animate&&<><path className="dynFill" d={shape} clipPath={'url(#'+id+')'}/><circle className="dynNow" ref={cursor} transform={'translate('+(16+248*fraction)+' 0)'} cy={mid} r="6.5"/></>}
 {points.map((p,i)=>{const a=points[i-1],z=points[i+1];return <text key={i} x={x(p)} y={low} className="dynMark" textAnchor="middle" fill="currentColor">{i===0||!z||x(p)-x(a)>21&&x(z)-x(p)>21?p.level:''}</text>})}
 </svg>
}
