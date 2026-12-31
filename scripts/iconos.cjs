// Genera los iconos de la aplicación a partir de public/aire.svg: node scripts/iconos.cjs [public | scripts/entorno/iconos]
// iOS redondea las esquinas por su cuenta: el fondo llega hasta el borde.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..'),only=process.argv[2]
const drawing=fs.readFileSync(path.join(root,'public/aire.svg'),'utf8').replace(/^[^]*?<rect[^>]*\/>/,'').replace(/<\/svg>\s*$/,'')
const svg=(color,mark='',y=50)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${color}"/><g transform="translate(50 ${y}) scale(.92) translate(-49.2 -50)">${drawing}</g>${mark}</svg>`
const text='<text x="50" y="92" font-family="Arial" font-weight="700" font-size="13" fill="#fff" text-anchor="middle">PRUEBAS</text>'
;(async()=>{
 const b=await chromium.launch(),p=await b.newPage()
 for(const [dir,...look] of [['public','#0D3931'],['scripts/entorno/iconos','#824924',text,44]].filter(x=>!only||x[0]===only)){
  fs.mkdirSync(path.join(root,dir),{recursive:true})
  for(const n of [180,192,512]){await p.setViewportSize({width:n,height:n});await p.setContent('<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>'+svg(...look));await p.screenshot({path:path.join(root,dir,'icono-'+n+'.png')})}
 }
 await b.close()
})()
