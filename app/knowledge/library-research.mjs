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
 molinaFlex31: {
  guide:['mo','Flexibilidad · ejercicios 1–2 (PDF 31)','31'], scope:'selection', kind:'method-material', evidence:'13 §2.1 y §4, 17 §4',
  locatorStatus:'V', anchor:'Flexibilidad, ejercicios 1–2, PDF 31',
  facetScope:'Principal según 13 §4. Secundarias de la fila conjunta de los ejercicios 1–4 en 17 §4.',
  context:{edition:'12 rutinas para trompeta · copia de 120 páginas PDF del informe 13',
   family:'Flexibilidad · amplitud y retorno', pattern:'Material conectado con desplazamientos de posición.', limits:'Rutina N. Inicio y final de cada ejercicio pendientes.'},
  primary:{facet:'F2',goal:'Controlar la llegada y el regreso al cambiar de posición.'}, secondary:['F3','F4'],
  technical:['Precisión de la transición y del retorno','Continuidad del enlace'], physical:['Amplitud','Longitud sostenida','Zona del registro'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:'Indicación moderada en la muestra.'},
  adjustments:['Transición o grupo elegido y zona del registro','Pulso, longitud y pausas, comprobando la duración de cada pasada']
 },
 molinaFlex32: {
  guide:['mo','Flexibilidad · ejercicios 3–4 (PDF 32–33)','32–33'], scope:'selection', kind:'method-material', evidence:'13 §2.1 y §4, 17 §4',
  locatorStatus:'V', anchor:'Flexibilidad, ejercicios 3–4 y continuación, PDF 32–33',
  facetScope:'Principal según 13 §4. Secundaria de la fila conjunta de los ejercicios 1–4 en 17 §4.',
  context:{edition:'12 rutinas para trompeta · copia de 120 páginas PDF del informe 13',
   family:'Flexibilidad · oscilación y densidad', pattern:'Configuración de los grupos distinta de la de PDF 31.', limits:'Rutina N. Inicio y final de cada ejercicio y de la continuación pendientes. El aumento de 4 BPM al día de PDF 32 es una indicación del autor.'},
  primary:{facet:'F3',goal:'Conservar la regularidad y la claridad al cambiar la agrupación.'}, secondary:['F4'],
  technical:['Regularidad de las transiciones','Pulso al cambiar la agrupación'], physical:['Densidad de las transiciones','Continuidad','Zona del registro'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Tramo y zona del registro','Pulso o subdivisión, de uno en uno','Longitud y pausas']
 },
 morenoBase: {
  guide:['bm','Centro · base 1–4','36–40'], scope:'selection', kind:'method-material', evidence:'14 §2.3, 17 §5',
  locatorStatus:'E/V', anchor:'Base 1–4, PDF 36–40',
  context:{edition:'El centro tonal · masterclass Isla Verde 2009, copia de 233 páginas PDF',
   family:'Colocación del centro · base (atribuida a James Thompson en la recopilación)', limits:'Página de cada ejercicio pendiente. El original de Thompson no está cotejado. Las semanas citadas en PDF 36 no son un requisito.'},
  primary:{facet:'R1',goal:'Entrar en el centro y conservarlo al cambiar de intensidad o de altura.'}, secondary:['S','R7'],
  technical:['Centro de la entrada','Estabilidad durante el cambio y al regresar'], physical:['Modalidad','Intensidad y sostén','Zona del registro'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Ejercicio y dificultad elegidos','Modalidad, comprobando después con la trompeta','Altura, dinámica, sostén y pausas']
 },
 morenoSupplement2a: {
  guide:['bm','Centro · suplemento 2a','63'], scope:'exercise', kind:'method-material', evidence:'14 §2.3, 17 §5 y §7.1',
  locatorStatus:'V/E', anchor:'Suplemento 2a, PDF 63',
  facetScope:'Capacidad pendiente. 17 §5 describe juntos 2a, 5a y UB1 (R4 → S, CO).',
  context:{edition:'El centro tonal · masterclass Isla Verde 2009, copia de 233 páginas PDF',
   family:'Colocación del centro · suplemento de apoyo', limits:'Apoyo declarado del ejercicio 2, cuya página individual está pendiente. Autoría individual sin confirmar. Modalidad y parámetros por cotejar.'},
  primary:{facet:null,goal:'Preparar la dificultad concreta que aparece en el ejercicio 2 y comprobarla al volver a él.'}, secondary:[],
  technical:['Transición concreta que falla en el ejercicio 2'], physical:['Zona del registro','Duración'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Tramo y modalidad','Sostén y pausas']
 },
 morenoA13: {
  guide:['bm','Bending · A1–A3','18'], scope:'selection', kind:'method-material', evidence:'14 §2.3, 17 §5',
  locatorStatus:'V', anchor:'Bending · A, ejercicios 1–3, PDF 18',
  context:{edition:'El centro tonal · masterclass Isla Verde 2009, copia de 233 páginas PDF',
   family:'Bending · sección A (Moreno/Aubier)', limits:'Recorrido de cada ejercicio sin describir en los informes. Unidad distinta de A–D (PDF 21).'},
  primary:{facet:'B',goal:'Desviar la altura y recuperar el centro.'}, secondary:['R2','S'],
  technical:['Precisión de la desviación y del regreso'], physical:['Amplitud de excursión','Zona y duración del sostén'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Ejercicio elegido y zona del registro','Duración del sostén, repeticiones y pausas']
 },
 morenoAD: {
  guide:['bm','Bending · A–D (PDF 21)','21'], scope:'selection', kind:'method-material', evidence:'14 §2.3, 17 §5',
  locatorStatus:'V', anchor:'Bending · A–D, PDF 21',
  context:{edition:'El centro tonal · masterclass Isla Verde 2009, copia de 233 páginas PDF',
   family:'Bending · A–D (Aubier/Moreno)', limits:'Recorrido de cada letra sin describir en los informes. Unidad distinta de A1–A3 (PDF 18).'},
  primary:{facet:'B',goal:'Desviar la altura y recuperar el centro.'}, secondary:['R2','S'],
  technical:['Precisión de la desviación y del regreso'], physical:['Amplitud de excursión','Zona y duración del sostén'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Letra elegida y zona del registro','Duración del sostén, repeticiones y pausas']
 },
 morenoBase58: {
  guide:['bm','Centro · base 5–8','41–45'], scope:'selection', kind:'method-material', evidence:'14 §2.3, 17 §5',
  locatorStatus:'E/V', anchor:'Base 5–8, PDF 41–45',
  context:{edition:'El centro tonal · masterclass Isla Verde 2009, copia de 233 páginas PDF',
   family:'Colocación del centro · transiciones', limits:'Página de cada ejercicio pendiente. La numeración es del autor y no indica un nivel.'},
  primary:{facet:'R4',goal:'Cruzar la transición elegida y volver conservando la calidad.'}, secondary:['R3','R6'],
  technical:['Ida y vuelta por la transición'], physical:['Modalidad','Zona del registro','Sostén'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Ejercicio, modalidad y transición elegidos','Altura, sostén, dinámica y pausas']
 },
 molinaRoutine1: {
  guide:['mo','Flexibilidad · rutina I','12–15'], scope:'selection', kind:'method-material', evidence:'13 §2.1, 17 §4',
  locatorStatus:'E', anchor:'Flexibilidad, rutina I, PDF 12–15',
  context:{edition:'12 rutinas para trompeta · copia de 120 páginas PDF del informe 13',
   family:'Flexibilidad · enlaces y retorno', limits:'Localización general, sin cotejo de cada ejercicio. La cabecera indica 72 a 84 y 4 más al día: es indicación del autor y Aire no la aplica. Al cierre (PDF 15) se cita a Bob McChesney, sin correspondencia exacta comprobada.'},
  primary:{facet:'F1',goal:'Enlazar y regresar con la misma calidad.'}, secondary:['F2','FL'],
  technical:['Precisión de la transición y del retorno'], physical:['Amplitud','Exposición acumulada'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Tramo, posición y longitud elegidos','Pulso y pausas']
 },
 molinaExtension1: {
  guide:['mo','Extensión · rutina I','15–16'], scope:'selection', kind:'method-material', evidence:'13 §2.1, 17 §4',
  locatorStatus:'E', anchor:'Expansión de la rutina I, desde PDF 15',
  context:{edition:'12 rutinas para trompeta · copia de 120 páginas PDF del informe 13',
   family:'Registro · expansión y retorno', limits:'Solo consta el comienzo, en PDF 15. La cabecera indica empezar en 72 y sumar 4 al día: es indicación del autor y Aire no la aplica.'},
  primary:{facet:'R4',goal:'Subir un tramo elegido y volver con control.'}, secondary:['INT','F2'],
  technical:['Precisión de la altura al llegar y al volver'], physical:['Zona del registro','Exposición alta posible'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Altura máxima del tramo, longitud y pausas','Dinámica']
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
 baiLinFirst: {
  guide:['bai','I · nº 1','6'], scope:'exercise', kind:'method-material', evidence:'13 §2.2, 17 §4',
  locatorStatus:'E/V', anchor:'Sección I, nº 1, PDF 6',
  context:{edition:'Lip Flexibilities · Balquhidder 1996 (BQ-038)',
   family:'Flexibilidad · enlace breve', limits:'El autor aconseja elegir según la respuesta del día.'},
  primary:{facet:'F1',goal:'Enlazar y terminar centrado.'}, secondary:['S','FL'],
  technical:['Precisión de la llegada'], physical:['Sostén'],
  conditions:{register:null,articulation:'Ligado',dynamics:null,density:null,pulse:null},
  adjustments:['Posición y sostén','Dinámica y pausas']
 },
 morenoBaiLin: {
  guide:['bm','Flexibilidad Bai Lin · sesión I','131'], scope:'selection', kind:'method-material', evidence:'14 §3.1',
  locatorStatus:'V', anchor:'Bai Lin/Moreno, sesión I, PDF 131',
  context:{edition:'El centro tonal · masterclass Isla Verde 2009, copia de 233 páginas PDF',
   family:'Flexibilidad · original y variación', limits:'Variación declarada por la recopilación, sin igualdad nota a nota comprobada con el Bai Lin independiente. Solo se ancla la página 131.'},
  primary:{facet:'FL',goal:'Comparar un original con su variación sin perder la calidad del enlace.'}, secondary:['R4'],
  technical:['Precisión de la llegada'], physical:['Sostén'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Original o variación elegida','Tempo, longitud y pausas']
 },
 colinEtude1: {
  guide:['col','I · Étude I','PDF 3 · impresa 1'], scope:'exercise', kind:'method-material', evidence:'13 bis §3.1, 17 §4',
  locatorStatus:'V/E', anchor:'Volumen I, Étude I, PDF 3 (impresa 1)',
  context:{edition:'Advanced Lip Flexibilities · copia de 78 páginas PDF del informe 13 bis',
   family:'Flexibilidad · enlace lento', limits:'La indicación de digitación y respiración es del autor. No se certifican notas ni subvariantes.'},
  primary:{facet:'F1',goal:'Enlazar despacio con la digitación estable.'}, secondary:['S','FL'],
  technical:['Precisión de la llegada'], physical:['Sostén'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Tramo, tempo y longitud','Pausas']
 },
 colinEtude4: {
  guide:['col','I · Étude IV','PDF 13 · impresa 11'], scope:'exercise', kind:'method-material', evidence:'13 bis §3.1, 17 §4',
  locatorStatus:'E', anchor:'Volumen I, Étude IV, PDF 13 (impresa 11)',
  context:{edition:'Advanced Lip Flexibilities · copia de 78 páginas PDF del informe 13 bis',
   family:'Flexibilidad · continuidad', limits:'Localización general. La respiración única es indicación del autor; acortar el tramo es una adaptación de Aire.'},
  primary:{facet:'F4',goal:'Conservar la calidad hasta el final de la frase.'}, secondary:['F2','RES'],
  technical:['Calidad del enlace al final'], physical:['Duración'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Longitud del tramo','Pausas y dinámica']
 },
 stampSlur: {
  guide:['st','Ligaduras · slur exercises','19'], scope:'selection', kind:'method-material', evidence:'14 §2.1, 17 §5',
  locatorStatus:'V', anchor:'Slur exercises, PDF 19',
  context:{edition:'Warm-Ups + Studies · BIM TP2, 7.ª ed. 1998',
   family:'Ligaduras', limits:'Algunos ejemplos piden simular la digitación. No son ejercicios de bending.'},
  primary:{facet:'F1',goal:'Cuidar la calidad de cada enlace.'}, secondary:['F2','FL'],
  technical:['Precisión del enlace'], physical:['Amplitud'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Tramo y digitación','Tempo y longitud']
 },
 schlossbergLong: {
  guide:['sc','I · Notas mantenidas nº 1–8','6–7'], scope:'selection', kind:'method-material', evidence:'14 §2.2, 17 §5',
  locatorStatus:'E/V', anchor:'Grupo I, nº 1–8, PDF 6–7 (impresas 1–2)',
  context:{edition:'Daily Drills and Technical Studies for Trumpet · copia de 67 páginas del informe 14',
   family:'Notas largas variadas', limits:'Muestra de la primera sección, no la sección completa. Las posiciones escritas no acreditan bending. Comparar con las notas largas habituales es una hipótesis, no una identidad.'},
  primary:{facet:'S',goal:'Conservar entrada, estabilidad del sonido y final al variar el matiz.'}, secondary:['R1','R5','FL'],
  technical:['Claridad de la entrada','Estabilidad y final'], physical:['Duración de la emisión','Amplitud y matiz'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Fragmento, zona y matiz','Longitud y pausas']
 },
 schlossbergIntervals: {
  guide:['sc','II · Intervalos nº 38–43','16'], scope:'selection', kind:'method-material', evidence:'14 §2.2, 17 §5 y §6',
  locatorStatus:'E/V', anchor:'Grupo II, nº 38–43, PDF 16 (impresa 11)',
  context:{edition:'Daily Drills and Technical Studies for Trumpet · copia de 67 páginas del informe 14',
   family:'Intervalos', limits:'Muestra de la sección II. No se trasladan los contrastes de una variante a otra ni se presupone una dificultad equivalente.'},
  primary:{facet:'INT',goal:'Conservar la calidad antes y después del intervalo.'}, secondary:['R4','R5'],
  technical:['Precisión de la llegada y retorno'], physical:['Amplitud','Zona y matiz'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Intervalo, dirección y zona','Articulación, dinámica, tempo y pausas']
 },
 schlossbergOctaves: {
  guide:['sc','III · Octavas nº 49–53','19–20'], scope:'selection', kind:'method-material', evidence:'14 §2.2, 17 §5',
  locatorStatus:'E/V', anchor:'Grupo III, nº 49–53, PDF 19–20 (impresas 14–15)',
  context:{edition:'Daily Drills and Technical Studies for Trumpet · copia de 67 páginas del informe 14',
   family:'Octavas', limits:'Muestra de la sección III. Una llegada lograda en una variante no acredita las demás condiciones.'},
  primary:{facet:'R4',goal:'Controlar entrada, llegada y retorno en los enlaces de octava.'}, secondary:['INT','FL'],
  technical:['Precisión del enlace y dirección'], physical:['Amplitud','Zona del registro'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Fragmento, dirección y zona','Tempo, dinámica y pausas']
 },
 stampOctaves: {
  guide:['st','Octavas · selección','23'], scope:'selection', kind:'method-material', evidence:'14 §2.1, 17 §5',
  locatorStatus:'V', anchor:'Octave studies, PDF 23',
  context:{edition:'Warm-Ups + Studies · BIM TP2, 7.ª ed. 1998',
   family:'Octavas', limits:'Material de PDF 23 sin numeración individual confirmada. PDF 24 queda fuera de esta selección y contiene crédito Ed. Hoffmann.'},
  primary:{facet:'R4',goal:'Observar llegada y retorno con continuidad en un intervalo conocido.'}, secondary:['INT','R6','CO'],
  technical:['Precisión de la llegada y retorno'], physical:['Amplitud','Zona del registro'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Fragmento y zona','Dirección, tempo, dinámica y pausas']
 },
 clarkeFirst: {
  guide:['cl','I · cromatismos','7'], scope:'section', kind:'method-material', evidence:'17 §6',
  locatorStatus:'E/V', anchor:'Estudio I, PDF 7',
  context:{edition:'Technical Studies for the Cornet · copia citada en los informes 15 y 17',
   family:'Cromatismos', limits:'El autor limita la intensidad y propone muchas repeticiones por respiración: es indicación suya y Aire no la aplica.'},
  primary:{facet:'ESC',goal:'Mantener un cromatismo suave y continuo.'}, secondary:['DIG','FL'],
  technical:['Regularidad de los enlaces digitales'], physical:['Número de repeticiones por respiración','Longitud de la pasada'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Tramo, tempo y longitud','Dinámica y pausas']
 },
 clarkeThird: {
  guide:['cl','III · ligado y digitación','12–15 · nº 46–63'], scope:'section', kind:'method-material', evidence:'17 §6 y §7.1',
  locatorStatus:'V/E', anchor:'Estudio III, PDF 12–15',
  context:{edition:'Technical Studies for the Cornet · copia citada en los informes 15 y 17',
   family:'Ligado y digitación', limits:'El autor pide aprender la digitación antes de repetir y después cambiar la articulación. La modalidad de articulación trabajada se anota: aquí no se fija ninguna.'},
  primary:{facet:'CO',goal:'Asegurar la digitación de un grupo antes de encadenarlo.'}, secondary:['ARP','DIG'],
  technical:['Patrón armónico y cambio de pistones'], physical:['Intervalos','Longitud de la pasada'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Grupo, tempo y articulación','Longitud']
 },
 clarkeFourth: {
  guide:['cl','IV · trino de tono','16 · nº 71 y 72'], scope:'section', kind:'method-material', evidence:'17 §6',
  locatorStatus:'E/V', anchor:'Estudio IV, PDF 16',
  context:{edition:'Technical Studies for the Cornet · copia citada en los informes 15 y 17',
   family:'Trino digital de tono entero', limits:'Es un trino de pistones, no un trino de labios. Solo se ancla la página 16.'},
  primary:{facet:'DIG',goal:'Igualar los dos sentidos del cambio de pistones.'}, secondary:['CO'],
  technical:['Sincronía de válvulas'], physical:['Densidad'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Combinación de pistones y tempo','Longitud']
 },
 arbanScales: {
  guide:['ar','Escalas mayores','58–59 · nº 1'], scope:'section', kind:'method-material', evidence:'17 §6',
  locatorStatus:'V/E', anchor:'Escalas mayores, desde PDF 58',
  context:{edition:'Complete Conservatory Method · edición Goldman/Smith, copia de 347 páginas PDF',
   family:'Escalas mayores', limits:'Los tempos de la cabecera son indicación del autor y Aire no los aplica.'},
  primary:{facet:'ESC',goal:'Conservar la igualdad del recorrido en cada tonalidad.'}, secondary:['DIG','CO'],
  technical:['Digitación en distintas tonalidades'], physical:['Densidad','Zona del registro'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Tonalidad y tempo','Articulación']
 },
 arbanArpeggios: {
  guide:['ar','Arpegios mayores','123, 142 y 144 · nº 48 y 50'], scope:'section', kind:'method-material', evidence:'17 §6',
  locatorStatus:'V/E', anchor:'Acordes, desde PDF 142',
  context:{edition:'Complete Conservatory Method · edición Goldman/Smith, copia de 347 páginas PDF',
   family:'Arpegios', limits:'Solo se ancla PDF 142. PDF 123 y 144 figuran en la ficha y los informes no cotejan la 144. Los tempos son indicación del autor.'},
  primary:{facet:'ARP',goal:'Mantener claro el acorde en todo el recorrido.'}, secondary:['DIG','R6'],
  technical:['Coordinación de dedos y altura'], physical:['Amplitud','Densidad'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Tonalidad y tempo','Articulación']
 },
 arbanIntervals: {
  guide:['ar','Intervalos','123, 125 · nº 1 y 2'], scope:'section', kind:'method-material', evidence:'17 §6',
  locatorStatus:'V/E', anchor:'Intervalos, PDF 125',
  context:{edition:'Complete Conservatory Method · edición Goldman/Smith, copia de 347 páginas PDF',
   family:'Intervalos', limits:'La página 125 remite a la 123. Los tempos son indicación del autor.'},
  primary:{facet:'INT',goal:'Controlar la salida, la llegada y el retorno del intervalo.'}, secondary:['R4','CO'],
  technical:['Precisión de la llegada'], physical:['Amplitud del salto','Zona del registro'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Intervalo, dirección y tempo','Articulación']
 },
 ostFirst: {
  guide:['os','Volumen I · primera melodía','2–3'], scope:'exercise', kind:'method-material', evidence:'13 §2.3, 17 §4',
  locatorStatus:'V', anchor:'Volumen I, nº 1, PDF 3',
  context:{edition:'21 Lip Flexibilities for Trumpet · volumen I (2022)',
   family:'Flexibilidad en frase', limits:'Complementa el material tradicional de flexibilidad, según el autor.'},
  primary:{facet:'F5',goal:'Enlazar dentro de la frase sin perder el pulso.'}, secondary:['F3','FL'],
  technical:['Enlace en contexto métrico'], physical:['Densidad'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Tramo, tempo y subdivisión','Longitud']
 },
 ostSecond: {
  guide:['ot','Volumen II · primer diseño','2'], scope:'exercise', kind:'method-material', evidence:'13 §2.3, 17 §4',
  locatorStatus:'V', anchor:'Volumen II, nº 1, PDF 2',
  context:{edition:'21 Lip Flexibilities for Trumpet · volumen II (2023)',
   family:'Flexibilidad en frase', limits:'Línea extensa con cambio expresivo de velocidad.'},
  primary:{facet:'F4',goal:'Sostener una línea larga conservando el enlace.'}, secondary:['F5','RES'],
  technical:['Continuidad de la frase'], physical:['Duración'],
  conditions:{register:null,articulation:null,dynamics:null,density:null,pulse:null},
  adjustments:['Fragmento y tempo','Pausas']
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
 {from:'schlossbergIntervals',to:'arbanIntervals',type:'task-affinity',evidence:'17 §5 y §6',
  reason:'Ambos permiten observar la calidad de salida y llegada en un intervalo.',
  check:'Comparar un mismo intervalo, dirección, articulación, zona y matiz antes de elegir.'},
 {from:'schlossbergOctaves',to:'stampOctaves',type:'task-affinity',evidence:'14 §2, 17 §5',
  reason:'Ambos permiten observar la llegada y el retorno en una octava.',
  check:'Comparar fragmento, dirección, zona, dinámica y tempo; la afinidad no implica equivalencia de carga.'},
 {from:'stampOctaves',to:'schlossbergOctaves',type:'task-affinity',evidence:'14 §2, 17 §5',
  reason:'La selección de Schlossberg ofrece otra forma de observar llegada y retorno en una octava.',
  check:'Elegir una dirección y una zona comparables, y considerar matiz, pulso y pausas.'},
 {from:'molinaFlex31',to:'molinaFlex76',type:'task-affinity',evidence:'13 §2.1 y §4, 17 §4',
  reason:'Ambos permiten observar el enlace al cambiar de posición. PDF 76 presenta grupos breves.',
  check:'Comparar zona, pulso, longitud y objetivo. Un grupo más breve no implica menor exigencia.'},
 {from:'friedrich',to:'cichowiczGroupA',type:'complement',evidence:'17 §5, 22 §4.2 y §9',
  reason:'Ambos permiten observar continuidad ante cambios de altura.',
  check:'Elegir una frase de registro y longitud comparables. El grupo escrito tiene otro pulso y uso complementario.'},
 {from:'sachsBending',to:'stampBending',type:'task-affinity',evidence:'14 §3, 17 §5, 22 §9',
  reason:'Comparten la desviación y el retorno controlado.',
  check:'No son sustitutos indistintos. Comparar excursión, sostén y calidad del retorno en una zona conocida.'},
 {from:'baiLinFirst',to:'molinaFlex76',type:'task-affinity',evidence:'17 §4',
  reason:'Ambos permiten observar un enlace breve.',
  check:'Comparar posición, zona, longitud y pulso antes de elegir.'},
 {from:'colinEtude1',to:'baiLinFirst',type:'task-affinity',evidence:'17 §4',
  reason:'Ambos permiten observar la llegada en un enlace lento.',
  check:'Comparar en un tramo conocido. La respiración y la digitación que pide Colin no se trasladan.'},
 {from:'colinEtude4',to:'ostSecond',type:'task-affinity',evidence:'17 §4',
  reason:'Ambos permiten observar la continuidad en una línea larga.',
  check:'Ost añade cambios de velocidad. Comparar longitud, pausas y objetivo.'},
 {from:'stampSlur',to:'colinEtude1',type:'task-affinity',evidence:'17 §5',
  reason:'Ambos permiten observar la calidad del enlace ligado.',
  check:'Comparar fragmento, zona y digitación.'},
 {from:'clarkeThird',to:'arbanArpeggios',type:'task-affinity',evidence:'17 §6 y §7',
  reason:'Ambos trabajan patrones de arpegio con articulación.',
  check:'La transferencia es parcial. Comparar tonalidad, articulación, tempo y longitud antes de elegir.'},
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
