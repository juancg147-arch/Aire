// Descripciones de las investigaciones 13, 14, 15, 17 y 22. Los localizadores identifican
// fichas de guía existentes. El alcance se refiere al material descrito aquí.
export const libraryResearch = {
 friedrich: {
  locatorStatus:'V',
  guide:['fr','Frases de flujo','1–3'], scope:'selection', kind:'method-material', evidence:'17 §5, 22 §4.2',
  anchor:'Hoja breve, PDF 1–3',
  primary:{facet:'FL',goal:'Conservar continuidad y calidad sonora hasta el final de la frase.'}, secondary:['S','F2'],
  technical:['Enlace entre alturas','Continuidad sin reiniciar la emisión'], physical:['Longitud de la frase','Exposición en el registro elegido'],
  conditions:{register:'Según frase',articulation:null,dynamics:null,density:null,pulse:'La hoja breve carece de métrica fija.'}
 },
 cichowiczGroupA: {
  locatorStatus:'E/V',
  guide:['vc','VC 1 · grupo A','1'], scope:'section', kind:'method-material', evidence:'17 §5, 22 §4.2',
  facetScope:'VC I · grupos A–J', anchor:'Copia larga, inicio de VC I · grupo A, PDF 1',
  primary:{facet:'FL',goal:'Mantener el flujo al cambiar el recorrido escrito.'}, secondary:['F2','F4'],
  technical:['Enlace y dirección del recorrido'], physical:['Longitud del fragmento','Exposición en el registro elegido'],
  conditions:{register:'Según grupo y fragmento',articulation:null,dynamics:null,density:null,pulse:'Indicación metronómica aproximada.'}
 },
 baiLinChain: {
  locatorStatus:'E/V',
  guide:['bai','IV · nº 17','5 y 19'], scope:'exercise', kind:'method-material', evidence:'13 §2.2, 17 §4, 22 §9',
  anchor:'Sección IV, nº 17, PDF 19',
  primary:{facet:'F4',goal:'Encadenar cambios de parcial y conservar continuidad al regresar.'}, secondary:['FL','RES'],
  technical:['Precisión al enlazar y regresar'], physical:['Longitud de la cadena','Exposición en las posiciones elegidas'],
  conditions:{register:'Según posición y fragmento',articulation:'Ligado',dynamics:null,density:null,pulse:null}
 },
 baiLinReturn: {
  locatorStatus:'E/V',
  guide:['bai','V · nº 23','5 y 24'], scope:'exercise', kind:'method-material', evidence:'13 §2.2, 17 §4, 22 §9',
  anchor:'Sección V, nº 23, PDF 24',
  primary:{facet:'F2',goal:'Controlar la amplitud del cambio y la precisión del retorno.'}, secondary:['INT','R4'],
  technical:['Precisión de llegada y retorno'], physical:['Amplitud','Zona del registro'],
  conditions:{register:'Según posición y fragmento',articulation:'Ligado',dynamics:null,density:null,pulse:null}
 },
 molinaFlex76: {
  guide:['mo','Flexibilidad · ejercicio 1 (PDF 76)','76'], scope:'exercise', kind:'method-material', evidence:'13 §2.1, 17 §4',
  locatorStatus:'V', anchor:'Flexibilidad, ejercicio 1, PDF 76',
  context:{edition:'12 rutinas para trompeta · copia de 120 páginas PDF del informe 13',
   family:'Flexibilidad · grupos breves', pattern:'Grupos breves con cambios de posición.', limits:'Rutina N. El crédito a Davis de PDF 69 no verifica el origen del ejercicio de PDF 76.'},
  primary:{facet:'F1',goal:'Comprobar la respuesta y la precisión del enlace al cambiar de posición.'}, secondary:['F2'],
  technical:['Precisión de las transiciones entre posiciones'], physical:['Amplitud','Longitud de los grupos'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:'Tempo moderado en la muestra.'},
  adjustments:['Fragmento y zona del registro','Pulso y pausas, comprobando la duración de cada pasada']
 },
 morenoB1: {
  guide:['bm','Bending · B1 cromático','19'], scope:'exercise', kind:'method-material', evidence:'14 §2.3 y §9.2, 17 §5, 22 §9',
  locatorStatus:'V', anchor:'Bending · B1 cromático, PDF 19',
  context:{edition:'El centro tonal · masterclass Isla Verde 2009, copia de 233 páginas PDF',
   family:'Bending · recorrido cromático (Moreno/Aubier)', limits:'Comprobación de la unidad en el informe. Sin atribución del bending personal ni equivalencia con B2.'},
  primary:{facet:'B',goal:'Controlar la excursión y recuperar el centro a lo largo del recorrido cromático.'}, secondary:['R2','S'],
  technical:['Precisión de la desviación y del regreso'], physical:['Amplitud de excursión','Zona y duración del sostén'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Tramo del recorrido cromático y zona del registro','Duración del sostén, repeticiones y pausas']
 },
 morenoB2: {
  guide:['bm','Bending · B2 diatónico','20'], scope:'exercise', kind:'method-material', evidence:'14 §2.3 y §9.2, 17 §5, 22 §9',
  locatorStatus:'V', anchor:'Bending · B2 diatónico, PDF 20',
  context:{edition:'El centro tonal · masterclass Isla Verde 2009, copia de 233 páginas PDF',
   family:'Bending · recorrido diatónico (Moreno/Aubier)', limits:'Comprobación de la unidad en el informe. Sin atribución del bending personal ni equivalencia con B1.'},
  primary:{facet:'B',goal:'Controlar la excursión y recuperar el centro al cambiar de posición en el recorrido diatónico.'}, secondary:['R2','S'],
  technical:['Precisión de la desviación y del regreso'], physical:['Amplitud de excursión','Zona y duración del sostén'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Tramo del recorrido diatónico y zona del registro','Duración del sostén, repeticiones y pausas']
 },
 stampBending: {
  locatorStatus:'V',
  guide:['st','Bending de semitono','21'], scope:'exercise', kind:'method-material', evidence:'14 §2.1, 17 §5, 22 §9',
  anchor:'Bending, PDF 21',
  primary:{facet:'B',goal:'Controlar la desviación y volver a un centro estable.'}, secondary:['R2','S'],
  technical:['Regreso y pulso'], physical:['Excursión','Sostén'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:'Mantener el pulso.'}
 },
 sachsBending: {
  locatorStatus:'V',
  guide:['sa','Note Bending · nº 15','43 · impresa 37'], scope:'exercise', kind:'method-material', evidence:'14 §3, 17 §5, 22 §9',
  anchor:'Sección 15, PDF 43 (impresa 37)',
  primary:{facet:'B',goal:'Controlar el deslizamiento y recuperar resonancia al volver.'}, secondary:['R2','S'],
  technical:['Precisión de excursión y regreso'], physical:['Sostén','Repeticiones'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null}
 },
 clarkeSecond: {
  locatorStatus:'V',
  guide:['cl','II · ligado y articulación','10'], scope:'section', kind:'method-material', evidence:'15 §5, 17 §6, 22 §7.1',
  anchor:'Estudio II, PDF 10–11',
  primary:{facet:'DIG',goal:'Conservar precisión digital al comparar modalidades de articulación.'}, secondary:['A1','A3','CO'],
  technical:['Sincronización entre válvulas y lengua'], physical:['Número de ataques','Longitud de la pasada'],
  conditions:{register:null,articulation:'Ligado, simple y doble según modalidad',dynamics:null,density:null,pulse:null}
 },
 gekkerClarke: {
  locatorStatus:'V',
  guide:['ge','Fluidez con Clarke II','4–5'], scope:'selection', kind:'documented-adaptation', evidence:'15 §4.1, 17 §6 y §7.1, 22 §7.1',
  anchor:'Fluidez, PDF 4–5. Adaptación declarada en PDF 4',
  primary:{facet:'FL',goal:'Mantener la igualdad sonora al cambiar la modalidad de ataque.'}, secondary:['A1','DIG','A2'],
  technical:['Continuidad y control del ataque'], physical:['Ataques y extensión de la pasada','Matiz de trabajo'],
  conditions:{register:null,articulation:'Ligado, T, K y doble. La K aislada corresponde a Gekker, no a Clarke.',dynamics:'Pasadas suaves en el material de PDF 4',density:null,pulse:null}
 },
 gekkerMinute: {
  locatorStatus:'V',
  guide:['ge','El minuto de articulación','7–8'], scope:'selection', kind:'method-material', evidence:'15 §4.2, 17 §6',
  anchor:'El minuto de articulación, PDF 7–8',
  primary:{facet:'A2',goal:'Conservar regularidad y facilidad de ataque durante la tarea.'}, secondary:['RES','A3'],
  technical:['Control del ataque y regularidad'], physical:['Duración','Densidad de los ataques'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null}
 },
 arbanDouble: {
  locatorStatus:'E/V',
  guide:['ar','Doble picado','153–154, 175 · nº 77–78'], scope:'selection', kind:'method-material', evidence:'15 §6, 17 §6',
  anchor:'Doble picado, inicio nº 77, PDF 175',
  primary:{facet:'A3',goal:'Igualar ataques alternos en doble picado.'}, secondary:['A2','CO'],
  technical:['Alternancia y coordinación con la digitación'], physical:['Densidad de ataques','Longitud de la serie'],
  conditions:{register:null,articulation:'Doble picado',dynamics:null,density:null,pulse:null}
 },
 arbanTriple: {
  locatorStatus:'E/V',
  guide:['ar','Triple picado','153–155 · nº 1'], scope:'selection', kind:'method-material', evidence:'15 §6, 17 §6',
  anchor:'Triple picado, inicio nº 1, PDF 155',
  primary:{facet:'A3',goal:'Igualar ataques y controlar la agrupación del triple picado.'}, secondary:['A2','CO'],
  technical:['Igualdad entre sílabas','Agrupación y acentos'], physical:['Densidad de ataques','Longitud de la serie'],
  conditions:{register:null,articulation:'Triple picado',dynamics:null,density:'La agrupación de ataques forma parte de la tarea.',pulse:null}
 }
}

// Vínculos dirigidos, con alcance y razón. Una afinidad requiere comprobar la
// condición indicada antes de plantear un cambio de ejercicio.
export const researchRelations = [
 {from:'friedrich',to:'cichowiczGroupA',type:'complement',evidence:'17 §5, 22 §4.2 y §9',
  reason:'Ambos permiten observar continuidad ante cambios de altura.',
  check:'Elegir una frase de registro y longitud comparables. El grupo escrito tiene otro pulso y uso complementario.'},
 {from:'sachsBending',to:'stampBending',type:'task-affinity',evidence:'14 §3, 17 §5, 22 §9',
  reason:'Comparten la desviación y el retorno controlado.',
  check:'No son sustitutos indistintos. Comparar excursión, sostén y calidad del retorno en una zona conocida.'},
 {from:'morenoB1',to:'stampBending',type:'task-affinity',evidence:'17 §5 y §7.1',
  reason:'Ambos permiten observar la recuperación del centro tras la desviación.',
  check:'Comparar un tramo, la excursión y el sostén. Stamp aporta una referencia digitada y el recorrido cromático responde a otra configuración.'},
 {from:'morenoB2',to:'sachsBending',type:'task-affinity',evidence:'17 §5 y §7.1',
  reason:'Comparten la observación de la desviación y del regreso.',
  check:'Comparar el tramo diatónico escogido con la sección 15 de Sachs. Revisar la zona, el sostén y la respuesta al volver antes de elegir.'},
 {from:'gekkerClarke',to:'clarkeSecond',type:'documented-adaptation',evidence:'15 §4.1, 22 §7.1',
  reason:'Gekker señala Clarke II como fuente en PDF 4.',
  check:'El vínculo cubre esa adaptación. Elegir fragmento, modo de ataque y pulso para cualquier comparación.'}
]
