// AIRE-019 · Textos en singular y zonas táctiles. Las medidas se comprueban en pantalla (browser-aire-009).
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {many} from '../app/words.mjs'
assert.equal(many(1,'día etiquetado','días etiquetados'),'1 día etiquetado');assert.equal(many(2,'día'),'2 días')
const page=read('app/page.tsx','utf8'),evolution=read('app/Evolution.tsx','utf8')
assert(!/B7\.\d+ · Pruebas/.test(page),'Ajustes no muestra un número de versión escrito a mano')
assert(!/\+' días etiquetados|\{p\.activeDays\} días/.test(evolution))
console.log('OK Textos y etiquetas al día.')
