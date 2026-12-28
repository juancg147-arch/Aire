// Solo para la versión de prueba. Una página privada incrustada bloquea confirm, alert y
// las descargas; aquí se sustituyen sin tocar la aplicación.
const quick=40
let blocked=false,last=null,approved=null,replaying=false
export const viewer={get blocked(){return blocked}}

// Aire deja de actuar cuando se responde «no». Por eso basta con mostrar la pregunta y,
// si se acepta, repetir la misma pulsación o el mismo cambio con la respuesta ya dada.
function remember(e){
 if(replaying)return
 const t=e.target,el=e.type==='click'?t.closest?.('button,a,summary,input,select,[role=button]')||t:t
 if(el.closest?.('dialog[data-prueba]'))return
 last={type:e.type,el,value:el.type==='checkbox'?el.checked:el.value,files:e.type==='change'&&el.type==='file'?[...el.files]:null}
}
function repeat(x,text){
 if(!x?.el.isConnected){dialog('Vuelve a pulsar el mismo botón para completarlo.');approved=text;return}
 approved=text;replaying=true
 try{
  if(x.type==='click')x.el.click()
  else{
   if(x.files){const list=new DataTransfer();x.files.forEach(f=>list.items.add(f));x.el.files=list.files}
   else Object.getOwnPropertyDescriptor(Object.getPrototypeOf(x.el),'value').set.call(x.el,x.value)
   x.el.dispatchEvent(new Event('change',{bubbles:true}))
  }
 }finally{replaying=false}
}
const waiting=[]
let open=null
function dialog(text,accept){waiting.push({text,accept});if(!open)next()}
function next(){
 const x=waiting.shift();if(!x)return
 const d=open=document.createElement('dialog'),p=document.createElement('p'),row=document.createElement('div'),ok=document.createElement('button')
 d.dataset.prueba='';p.textContent=x.text;ok.textContent='Aceptar';ok.className='primary'
 const close=yes=>{d.close();d.remove();open=null;if(yes)x.accept?.();if(!open)next()}
 if(x.accept){const no=document.createElement('button');no.textContent='Cancelar';no.onclick=()=>close(false);row.append(no)}
 ok.onclick=()=>close(true);d.oncancel=e=>{e.preventDefault();close(false)}
 row.append(ok);d.append(p,row);document.body.append(d);d.showModal();ok.focus()
}

export function adaptViewer(notice){
 for(const type of ['click','change'])window.addEventListener(type,remember,true)
 const ask=window.confirm.bind(window),tell=window.alert.bind(window)
 window.confirm=text=>{
  if(approved===text){approved=null;return true}
  if(!blocked){const at=performance.now();if(ask(text))return true;if(performance.now()-at>quick)return false;blocked=true}
  const source=last;dialog(text,()=>repeat(source,text));return false
 }
 window.alert=text=>{
  if(!blocked){const at=performance.now();tell(text);if(performance.now()-at>quick)return;blocked=true}
  dialog(text)
 }
 // Descargas: dentro de Claude pasan por su permiso; en un navegador normal, como siempre.
 let save=null
 window.claude?.use?.('downloads').then(x=>{save=x},()=>{})
 const blobs=new Map(),create=URL.createObjectURL.bind(URL),press=HTMLAnchorElement.prototype.click
 URL.createObjectURL=x=>{const url=create(x);if(x instanceof Blob)blobs.set(url,x);return url}
 HTMLAnchorElement.prototype.click=function(){
  const data=this.download&&blobs.get(this.href)
  if(!data||!window.claude?.use)return press.call(this)
  blobs.delete(this.href)
  if(!save)return notice('Este visor todavía no permite descargar. Prueba de nuevo o abre la página en un navegador.')
  save.save({filename:this.download,data}).then(()=>notice('Copia guardada: '+this.download),e=>{if(e?.code!=='declined')notice('No se pudo descargar aquí. Abre la página en un navegador.')})
 }
}
