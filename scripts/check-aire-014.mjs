// AIRE-014 · La cerradura del entorno de pruebas: solo abre la clave, y la sesión no se puede fabricar.
import assert from 'node:assert/strict'
import {COOKIE,DAYS,derive,strong,opens,session,remaining} from './entorno/acceso.mjs'
const key='kuvxyz-Pabqo7-mendri',now=2e9,lock=await derive(key),other=await derive('otra-Clave-ficticia-99')
assert.match(lock,/^[0-9a-f]{64}$/);assert(!lock.includes(key));assert.notEqual(lock,other);assert.equal(await derive(' '+key+'\n'),lock,'los espacios al copiar no importan')
for(const [why,x,ok] of [['de gestor de contraseñas',key,true],['corta','Abc123xyz-98',false],['repetitiva','aaaaaaaaaaaaaaaaaaaaaaaaaaaa',false],['vacía','',false],['sin definir',undefined,false],['desmedida','abcdefghijkl'.repeat(30),false]])assert.equal(strong(x),ok,why)
assert.equal(await opens(key,lock),true)
for(const [why,x,l] of [['otra clave','otra-Clave-ficticia-99',lock],['mayúsculas cambiadas',key.toUpperCase(),lock],['el valor guardado no es la clave',lock,lock],['vacía','',lock],['sin cerradura',key,undefined],['cerradura vacía',key,''],['cerradura inválida',key,'abierta']])assert.equal(await opens(x,l),false,why)
const set=await session(lock,now),pair=set.split(';')[0],[until,sign]=pair.slice(COOKIE.length+1).split('.')
for(const x of ['Secure','HttpOnly','SameSite=Lax','Path=/'])assert(set.includes('; '+x),x);assert(COOKIE.startsWith('__Host-')&&!/Domain/i.test(set))
assert.equal(await remaining('a=1; '+pair+'; b=2',lock,now),DAYS*86400);assert(await remaining(pair,lock,now+DAYS*86400-10)>0)
for(const [why,cookie,l,at] of [
 ['sin sesión',undefined],['vacía',''],['caducada',pair,lock,now+DAYS*86400],['clave cambiada',pair,other],['alargada',COOKIE+'='+(Number(until)+99)+'.'+sign],['sin firma',COOKIE+'='+until],['firma vacía',COOKIE+'='+until+'.'],
 ['firma inventada',COOKIE+'='+until+'.'+'0'.repeat(64)],['firma con el valor guardado',COOKIE+'='+until+'.'+lock],['dos sesiones',pair+'; '+pair],['otro nombre',pair.replace('__Host-','')],['sin cerradura',pair,undefined],['cerradura vacía',pair,'']
].map(([a,b,...c])=>[a,b,c.length?c[0]:lock,c[1]??now]))assert.equal(await remaining(cookie,l,at),0,why)
console.log('OK Sin la clave no se abre ni se puede fabricar una sesión.')
