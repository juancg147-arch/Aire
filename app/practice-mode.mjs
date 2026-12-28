// How an exercise is studied. An additive scalar on the planned item: rows without
// it (all earlier records) are practice with the instrument. The technique and the
// exercise identity do not change; evidence, load and time are kept separate.
export const practiceModes=Object.freeze({
 sing:'Canto',
 visual:'Visualización mental',
 finger:'Digitación silenciosa',
 rhythm:'Trabajo rítmico',
 listen:'Escucha activa',
 analysis:'Análisis musical',
 memory:'Memorización'
})
// Unknown future codes remain without instrument: never promoted to playing.
export const offInstrument=b=>typeof b?.practice==='string'&&b.practice.trim()!==''
export const practiceLabel=b=>offInstrument(b)?(Object.hasOwn(practiceModes,b.practice)?practiceModes[b.practice]:'Práctica sin instrumento'):''
export function setPractice(b,mode){
 if(mode&&!Object.hasOwn(practiceModes,mode))throw Error('Tipo de práctica no válido.')
 if(mode)b.practice=mode;else delete b.practice
 return b
}
