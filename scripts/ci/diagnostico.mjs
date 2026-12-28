// Lee el registro de un fallo y separa lo que hace falta para localizarlo: tipo, mensaje y lugar.
const machine=/fetch failed|ECONNREFUSED|ECONNRESET|EADDRINUSE|ENOTFOUND|ETIMEDOUT|EAI_AGAIN|ENOSPC|No ocurrió: arranque|browserType\.launch|Failed to launch|Target page, context or browser has been closed|heap out of memory/i
export const kinds={funcional:'fallo de Aire o de su prueba',infraestructura:'fallo del servidor de pruebas o de la red, no de Aire',ejecución:'no terminó o no llegó a ejecutarse'}
const clean=x=>x.replace(/\u001b\[[0-9;]*m/g,'').replace(/^\S*T[\d:.]+Z /,'').trimEnd()
export function diagnose(log){
 const lines=log.split('\n').map(clean),find=r=>lines.find(x=>r.test(x))
 // Un aserto fallido manda sobre cualquier aviso de red que aparezca en el mismo registro.
 const assertion=find(/AssertionError|error TS\d+/),fall=find(/^FALLO /),own=find(/^\w*Error\b.*:/)
 const message=(assertion||fall||own||find(/\berror\b/i)||lines.filter(Boolean).at(-1)||'Sin mensaje').trim().slice(0,300)
 const kind=/Tiempo agotado/.test(log)||/ERR_MODULE_NOT_FOUND|SyntaxError/.test(log)?'ejecución':!assertion&&machine.test(fall||message)?'infraestructura':'funcional'
 const place=/((?:app|scripts|worker|db|lib|components|hooks)\/[\w./-]+\.\w+)[:(](\d+)/
 const at=lines.map(x=>x.includes('node_modules')||x.includes('node:')?null:x.match(place)).find(Boolean)
 return {kind,message,at:at?at[1]+':'+at[2]:null,tail:lines.filter(Boolean).slice(-12)}
}
