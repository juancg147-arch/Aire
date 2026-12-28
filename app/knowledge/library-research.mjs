// Descripciones de las investigaciones 13–18 y 22. Los localizadores identifican
// fichas de guía existentes. El alcance se refiere al material descrito aquí.
export const libraryResearch = {
 friedrich: {
  guide:['fr','Frases de flujo','1–3'], scope:'selection', kind:'method-material', evidence:'17 §5, 22 §4.2',
  anchor:'Hoja breve, PDF 1–3',
  primary:{facet:'FL',goal:'Conservar continuidad y calidad sonora hasta el final de la frase.'}, secondary:['S','F2'],
  technical:['Enlace entre alturas','Continuidad sin reiniciar la emisión'], physical:['Longitud de la frase','Exposición en el registro elegido'],
  conditions:{register:'Según frase',articulation:null,dynamics:null,density:null,pulse:'La hoja breve carece de métrica fija.'}
 },
 cichowiczGroupA: {
  guide:['vc','VC 1 · grupo A','1'], scope:'section', kind:'method-material', evidence:'17 §5, 22 §4.2',
  anchor:'Copia larga, inicio de VC I · grupo A, PDF 1',
  primary:{facet:'FL',goal:'Mantener el flujo al cambiar el recorrido escrito.'}, secondary:['F2','F4'],
  technical:['Enlace y dirección del recorrido'], physical:['Longitud del fragmento','Exposición en el registro elegido'],
  conditions:{register:'Según grupo y fragmento',articulation:null,dynamics:null,density:null,pulse:'Indicación metronómica aproximada.'}
 },
 baiLinChain: {
  guide:['bai','IV · nº 17','5 y 19'], scope:'exercise', kind:'method-material', evidence:'13 §2.2, 17 §4, 22 §9',
  anchor:'Sección IV, nº 17, PDF 19',
  primary:{facet:'F4',goal:'Encadenar cambios de parcial y conservar continuidad al regresar.'}, secondary:['FL','RES'],
  technical:['Precisión al enlazar y regresar'], physical:['Longitud de la cadena','Exposición en las posiciones elegidas'],
  conditions:{register:'Según posición y fragmento',articulation:'Ligado',dynamics:null,density:null,pulse:null}
 },
 baiLinReturn: {
  guide:['bai','V · nº 23','5 y 24'], scope:'exercise', kind:'method-material', evidence:'13 §2.2, 17 §4, 22 §9',
  anchor:'Sección V, nº 23, PDF 24',
  primary:{facet:'F2',goal:'Controlar la amplitud del cambio y la llegada al sostener.'}, secondary:['INT','R4'],
  technical:['Precisión de llegada y retorno'], physical:['Amplitud','Duración de la llegada sostenida'],
  conditions:{register:'Según posición y fragmento',articulation:'Ligado',dynamics:null,density:'Alterna valores breves y llegadas sostenidas.',pulse:null}
 },
 stampBending: {
  guide:['st','Bending de semitono','21'], scope:'exercise', kind:'method-material', evidence:'14, 17 §5, 22 §9',
  anchor:'Bending, PDF 21',
  primary:{facet:'B',goal:'Controlar la desviación y volver a un centro estable.'}, secondary:['R2','S'],
  technical:['Precisión de excursión y regreso'], physical:['Duración del sostén','Repeticiones'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null}
 },
 sachsBending: {
  guide:['sa','Note Bending · nº 15','43 · impresa 37'], scope:'exercise', kind:'method-material', evidence:'14, 17 §5, 22 §9',
  anchor:'Sección 15, PDF 43 (impresa 37)',
  primary:{facet:'B',goal:'Controlar el deslizamiento y recuperar resonancia al volver.'}, secondary:['R2','S'],
  technical:['Precisión de excursión y regreso'], physical:['Sostén','Repeticiones'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null}
 },
 clarkeSecond: {
  guide:['cl','II · ligado y articulación','10'], scope:'section', kind:'method-material', evidence:'15 §5, 17 §6, 22 §7.1',
  anchor:'Estudio II, PDF 10–11',
  primary:{facet:'DIG',goal:'Conservar precisión digital al comparar modalidades de articulación.'}, secondary:['A1','A3','CO'],
  technical:['Sincronización entre válvulas y lengua'], physical:['Número de ataques','Longitud de la pasada'],
  conditions:{register:null,articulation:'Ligado, simple y doble según modalidad',dynamics:null,density:null,pulse:null}
 },
 gekkerClarke: {
  guide:['ge','Fluidez con Clarke II','4–5'], scope:'selection', kind:'documented-adaptation', evidence:'15 §4.1, 17 §6, 22 §7.1',
  anchor:'Fluidez, PDF 4–5. Adaptación declarada en PDF 4',
  primary:{facet:'FL',goal:'Mantener la igualdad sonora al cambiar la modalidad de ataque.'}, secondary:['A1','DIG','A2'],
  technical:['Continuidad y control del ataque'], physical:['Ataques y extensión de la pasada','Matiz de trabajo'],
  conditions:{register:null,articulation:'Modalidades ligadas y articuladas',dynamics:'Pasadas suaves en el material de PDF 4',density:null,pulse:null}
 },
 gekkerMinute: {
  guide:['ge','El minuto de articulación','7–8'], scope:'selection', kind:'method-material', evidence:'15 §4.2, 17 §6',
  anchor:'El minuto de articulación, PDF 7–8',
  primary:{facet:'A2',goal:'Conservar regularidad y facilidad de ataque durante la tarea.'}, secondary:['RES','A3'],
  technical:['Control del ataque y regularidad'], physical:['Duración','Densidad de los ataques'],
  conditions:{register:null,articulation:null,dynamics:null,density:'Comparar por número de ataques y agrupación.',pulse:null}
 },
 arbanDouble: {
  guide:['ar','Doble picado','153–154, 175 · nº 77–78'], scope:'selection', kind:'method-material', evidence:'15 §6, 17 §6',
  anchor:'Doble picado, inicio nº 77, PDF 175',
  primary:{facet:'A3',goal:'Igualar ataques alternos en doble picado.'}, secondary:['A2','CO'],
  technical:['Alternancia y coordinación con la digitación'], physical:['Densidad de ataques','Longitud de la serie'],
  conditions:{register:null,articulation:'Doble picado',dynamics:null,density:'Agrupación binaria en la referencia inicial.',pulse:null}
 },
 arbanTriple: {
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
 {from:'sachsBending',to:'stampBending',type:'task-affinity',evidence:'17 §5, 22 §9',
  reason:'Comparten la desviación y el retorno controlado.',
  check:'Comparar excursión, sostén y calidad del retorno en una zona conocida.'},
 {from:'baiLinChain',to:'baiLinReturn',type:'task-affinity',evidence:'13 §2.2, 17 §4',
  reason:'Comparten precisión de enlace y retorno.',
  check:'En V cambia el énfasis hacia la amplitud y la llegada sostenida. Comprobar qué parte de la cadena interesa.'},
 {from:'gekkerClarke',to:'clarkeSecond',type:'documented-adaptation',evidence:'15 §4.1, 22 §7.1',
  reason:'Gekker señala Clarke II como fuente en PDF 4.',
  check:'El vínculo cubre esa adaptación. Elegir fragmento, modo de ataque y pulso para cualquier comparación.'}
]
