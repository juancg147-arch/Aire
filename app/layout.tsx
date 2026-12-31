import './globals.css'
export const metadata={title:'Aire · Trompeta',description:'Práctica de trompeta por sesiones',manifest:'/manifest.webmanifest',appleWebApp:{capable:true,title:'Aire',statusBarStyle:'default'},icons:{icon:'/aire.svg',apple:'/icono-180.png'},formatDetection:{telephone:false}}
// viewport-fit=cover activa los márgenes de seguridad del iPhone, ya previstos en los estilos.
export const viewport={width:'device-width',initialScale:1,viewportFit:'cover',themeColor:'#FBFCFA'}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="es"><body>{children}</body></html>}
