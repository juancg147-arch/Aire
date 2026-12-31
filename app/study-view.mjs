// Local UI only. Never copy a mode into sessions, plans, backups or sync.
const key='aire.study.view.v1'
const views=['guided','list','focus']

// Delay storage access until inside try: even reading window.localStorage
// can throw, e.g. in a restricted webview. Keep Guiado for first use.
export function readStudyView(host=globalThis){
 try{
  const value=host.localStorage.getItem(key)
  const index=views.indexOf(value)
  return index<0?0:index
 }catch{return 0}
}

export function rememberStudyView(index,host=globalThis){
 if(!Number.isInteger(index)||index<0||index>=views.length)return
 try{host.localStorage.setItem(key,views[index])}catch{
  // The React state still works when storage is disabled or full.
 }
}
