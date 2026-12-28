// Textos comunes: cantidades en singular o plural y fechas legibles.
import {dateText,validDay} from './agenda.mjs'
export const many=(n,one,plural=one+'s')=>n+' '+(Number(n)===1?one:plural)
export const sessionCount=n=>many(n,'sesión','sesiones')
// Una fecha antigua o incompleta se muestra tal como se guardó.
export const dayText=x=>validDay(x)?dateText(x,{day:'numeric',month:'short',year:'numeric'}):x||'Sin fecha'
