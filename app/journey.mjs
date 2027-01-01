// UI-only navigation: no changes to the diary, prescriptions or history.
export const sectionLabel=(tab,view=0)=>tab===3&&[1,2].includes(view)?'Diario':({0:'Estudio',1:'Planificación',2:'Métodos',3:'Evolución',4:'Ajustes',5:'Inicio',estudio:'Elegir estudio',entrenador:'Entrenador',herramientas:'Herramientas'})[tab]||'Inicio'
export function routeKey(r){
 switch(r.tab){
  case 0:return JSON.stringify([0,r.pid])
  case 1:return JSON.stringify(r.selected?.p?[1,'plan',r.selected.p]:[1,'list',r.planView,r.planView===0?r.planDate:r.planView===1?r.selected?.c||'':''])
  case 3:return JSON.stringify([3,r.view,r.historyFocus,r.historyItem,r.evoFilter,r.view===3?r.evoSecond:null,r.view===2?r.historyDay:null])
  case 5:return JSON.stringify([5,r.homeDay])
  default:return String(r.tab)
 }
}
// Following a link to a page already visited returns to that page rather
// than creating a circular chain of returns (plan → record → same plan).
export function followRoute(trail,current,target){
 const key=routeKey(target)
 if(routeKey(current)===key)return {trail,destination:current}
 const existing=trail.findLastIndex(r=>routeKey(r)===key)
 if(existing>=0)return {trail:trail.slice(0,existing),destination:trail[existing]}
 return {trail:[...trail,current].slice(-8),destination:target}
}
export function previousRoute(trail,available=()=>true){
 for(let i=trail.length-1;i>=0;i--)if(available(trail[i]))return {trail:trail.slice(0,i),destination:trail[i]}
 return {trail:[],destination:null}
}
export const afterFinish=trail=>trail.filter(r=>r.tab!==0)
