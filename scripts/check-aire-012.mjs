import assert from 'node:assert/strict'
import {many,sessionCount,dayText} from '../app/words.mjs'
assert.deepEqual([0,1,2,'1'].map(n=>many(n,'ejercicio')),['0 ejercicios','1 ejercicio','2 ejercicios','1 ejercicio'])
assert.deepEqual([1,3].map(sessionCount),['1 sesión','3 sesiones'])
assert.match(dayText('2026-12-24'),/^24 dic\.? 2026$/)
// Los registros antiguos con fecha incompleta no se ocultan ni fallan.
assert.deepEqual([undefined,'','2026-02-31','ayer'].map(dayText),['Sin fecha','Sin fecha','2026-02-31','ayer'])
console.log('OK Cantidades y fechas legibles, sin alterar lo guardado.')
