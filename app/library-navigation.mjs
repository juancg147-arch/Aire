// Contextual navigation stores view state, not diary data.
const view=({trail,returnTab,...v})=>v
export function libraryPush(state,patch,returnTab=state.returnTab){
 return {...state,...patch,returnTab,trail:[...(state.trail||[]),view(state)].slice(-16)}
}
export function libraryBack(state){
 if(!state.trail?.length)return {...state,exercise:'',opened:''}
 return {...state.trail.at(-1),returnTab:state.returnTab,trail:state.trail.slice(0,-1)}
}
export function libraryLeave(state){
 return libraryResetContext(state.trail?.[0]||state)
}
export function libraryResetContext(state){
 return {...state,trail:[],returnTab:null}
}
export const exerciseTarget=id=>({tab:1,search:'',method:'',category:'',favorite:false,origin:'',technicalDemand:'',physicalDemand:'',exercise:id,opened:'',limit:24})
export const methodTarget=id=>({tab:0,search:'',category:'',inside:'',favorite:false,opened:id,exercise:'',limit:24})
// Never implicitly fall back to a formerly opened plan.
export function libraryDestination(targets,pick){
 const entry=targets.find(({p})=>p.id===pick?.p)
 return {entry:entry||null,group:entry?.p.groups[pick?.g]?pick.g:0}
}
