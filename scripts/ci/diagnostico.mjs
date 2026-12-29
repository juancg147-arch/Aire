// Lee el registro de un fallo y separa lo que hace falta para localizarlo: tipo, mensaje y lugar.
// Solo consta que falló la infraestructura si no llegó a ejecutarse nada de Aire: el navegador no se abrió o el puerto estaba ocupado.
const machine=/^(?:FALLO [^·]* · )?(?:Error: )?(?:browserType\.launch:|Puerto ocupado:)/
// Un mensaje de red o de cierre puede venir de Aire: no se atribuye a nadie y no se repite.
const unclear=/fetch failed|ECONNREFUSED|ECONNRESET|ENOTFOUND|ETIMEDOUT|EAI_AGAIN|ENOSPC|El servidor no contestó|has been closed|heap out of memory/i
export const kinds={funcional:'fallo de Aire o de su prueba',infraestructura:'no se abrió el navegador o el puerto estaba ocupado; no llegó a ejecutarse Aire',dudoso:'sin causa confirmada, puede ser de Aire',ejecución:'no terminó o no llegó a ejecutarse'}
const clean=x=>x.replace(/\u001b\[[0-9;]*m/g,'').replace(/^\S*T[\d:.]+Z /,'').trimEnd()
export function diagnose(log){
 const lines=log.split('\n').map(clean),find=r=>lines.find(x=>r.test(x))
 // Un aserto fallido manda sobre cualquier aviso de red, también si su propio mensaje habla de la red.
 const assertion=find(/AssertionError|error TS\d+/),fall=find(/^FALLO /),own=find(/^\w*Error\b.*:/)
 const message=(assertion||fall||own||find(/\berror\b/i)||lines.filter(Boolean).at(-1)||'Sin mensaje').trim().slice(0,300)
 const kind=/Tiempo agotado/.test(log)||/ERR_MODULE_NOT_FOUND|SyntaxError/.test(log)?'ejecución':assertion?'funcional':machine.test(fall||message)?'infraestructura':unclear.test(fall||message)?'dudoso':'funcional'
 const place=/((?:app|scripts|worker|db|lib|components|hooks)\/[\w./-]+\.\w+)[:(](\d+)/
 const at=lines.map(x=>x.includes('node_modules')||x.includes('node:')?null:x.match(place)).find(Boolean)
 return {kind,message,at:at?at[1]+':'+at[2]:null,tail:lines.filter(Boolean).slice(-12)}
}
