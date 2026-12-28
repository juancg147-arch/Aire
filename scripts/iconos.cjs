// Genera los iconos de la aplicación a partir de public/aire.svg: node scripts/iconos.cjs
// iOS redondea las esquinas por su cuenta: el fondo llega hasta el borde.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..')
const wave=/<path[^>]*\/>/.exec(fs.readFileSync(path.join(root,'public/aire.svg'),'utf8'))[0]
const svg=(color,mark='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${color}"/><g transform="translate(50 50) scale(.84) translate(-50 -54)">${wave}</g>${mark}</svg>`
;(async()=>{
 const b=await chromium.launch(),p=await b.newPage()
 for(const [dir,color,mark] of [['public','#28766B',''],['scripts/entorno/iconos','#824924','<text x="50" y="92" font-family="Arial" font-weight="700" font-size="13" fill="#fff" text-anchor="middle">PRUEBAS</text>']]){
  fs.mkdirSync(path.join(root,dir),{recursive:true})
  for(const n of [180,192,512]){await p.setViewportSize({width:n,height:n});await p.setContent('<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>'+svg(color,mark));await p.screenshot({path:path.join(root,dir,'icono-'+n+'.png')})}
 }
 await b.close()
})()
