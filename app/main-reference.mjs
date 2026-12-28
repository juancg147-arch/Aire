// Preferencia expresa de Juan (28/12/2026): el Friedrich corto es la referencia principal de su rutina.
// Las demás versiones de Cichowicz son material complementario: se eligen a mano y no lo sustituyen solas.
// No importa el catálogo: recibe entradas con `method` (identificador) y `b` (ejercicio).
const plain=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
export const MAIN_METHOD='fr'
export const isMain=e=>e?.method===MAIN_METHOD&&/version (corta|breve)/.test(plain(e.b.name))
// Solo en flujo: en otras categorías un nombre «Cichowicz» no compite con Friedrich.
export const isComplement=e=>e?.b?.c===3&&(e.method==='vc'||e.method==='custom:cichowicz')
export const mainFirst=(a,b)=>Number(isMain(b))-Number(isMain(a))
