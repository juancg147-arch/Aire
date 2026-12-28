# Aire · Investigación 17 — Matriz multidimensional de métodos y selección pedagógica

**28/12/2026 · Investigación y propuesta para revisión por Juan y su profesor.** Issue [#33](https://github.com/juancg147-arch/Aire/issues/33); coordinación [#17](https://github.com/juancg147-arch/Aire/issues/17); decisión [#21](https://github.com/juancg147-arch/Aire/issues/21). Base de consulta: main `1bda7cfff852e9e5fc7b8c17063dc35108e996a1`. Responsable ChatGPT investigador; Claude Code desarrollador principal, Codex revisión complementaria. No autoriza alta masiva, reglas, código, fusión ni publicación.

## 1. Qué se entrega y cómo usarlo

Esta matriz es un instrumento de selección de tareas, no una lista de libros ordenados por dificultad. Responde a «¿qué ejercicio tiene sentido para resolver esta limitación concreta, qué cambia al sustituirlo y cómo comprobar el efecto?». Integra las auditorías 01–16, especialmente 04, 12, 13, 13 bis, 14, 15 y 16. Se recuperaron los once documentos correspondientes a 01–12 (09–10 consolidado) de los archivos de Juan y los cinco informes 13–16 de GitHub. No se repite la búsqueda de cada auditoría ni se vuelven a inspeccionar todas las partituras. **Los localizadores se heredan de dichas verificaciones, no se afirma un nuevo cotejo visual.** El alcance exhaustivo es la síntesis funcional de las familias y referencias documentadas; no un catálogo nota a nota ni certificación de todas las subvariantes.

El PR #51 ya está integrado, contrario al estado de relevo inicial. Permanecen abiertos #55, #57, #59, #61 y #64 (cadena de Claude: rendimiento, PWA, continuidad, interfaz y arquitectura del entrenador). #64 identifica reglas antiguas y hechos reutilizables; no activa reglas. #62 advierte del límite del diario, pendiente técnico independiente. Se respetan AGENTS.md, CLAUDE.md, CONTEXTO_PRODUCTO, CRITERIOS, ROADMAP, REGISTRO_APRENDIZAJE, EJERCICIOS_MULTIDIMENSIONALES y SIMULACION_SEMANAL. No se invade ninguna rama de Claude.

**Decisiones de producto vigentes (A):** técnica exclusivamente, repertorio con profesor, sesiones de duración libre y cobertura amplia con énfasis variable, no cuota de minutos ni rutina única obligatoria. Identidad común de ejercicios, datos históricos intactos, tiempo imputado una sola vez; «También trabaja» ya disponible en ficha/edición/Estudio, pero su uso en metas no aprobado. La matriz no es un algoritmo de prescripción.

## 2. Tres planos y cuatro roles

1. **Fuente:** método, autor, edición, volumen, sección, estudio, fragmento, páginas PDF e impresas si se conocen; procedencia original/adaptación/variante personal. Una página es un localizador, no una unidad de entrenamiento.
2. **Tarea:** objetivo primario y secundarios potenciales, tipo de movimiento/sonido, contexto y parámetros de exposición. Una misma pieza admite fines distintos.
3. **Persona:** dificultad funcional observada, demanda física real no inferible directamente, esfuerzo, fatiga, calidad, familiaridad, respuesta y retención. No atribuir las características de un intérprete a todos.

Roles contextuales: **P** preparación/calibración; **D** desarrollo/resolución; **C** consolidación de referencia; **T** transferencia a otra tarea técnica. No son cuatro fases obligatorias, ni cuatro fichas duplicadas. Una referencia P puede pasar a D si se amplía o densifica; una tarea T puede requerir preparación antes. No confundir la letra P del rol con el código «PA» de fuente.

### 2.1 Léxico de capacidades y objetivos

| Código | Capacidad | Resultado observable | Qué no acredita |
|---|---|---|---|
| S | Sonido, emisión, afinación y dinámica | Entrada, estabilidad, final, intención dinámica | Presión adecuada o eficiencia metabólica |
| B | Bending y retorno al centro | Desviación intencional y regreso con timbre/altura pertinentes | Flexibilidad completa o mejora del registro alto |
| FL | Flujo y continuidad | Dirección, enlace y respiración natural acorde al fragmento | Que un ligado exigente sea recuperación |
| F1 | Ligadura de parciales con configuración estable | Transición/llegada sin ataque extra | Digitación compleja |
| F2 | Amplitud, dirección y retorno | Llegada y regreso controlados | Registro funcional en todo patrón |
| F3 | Oscilación, trino, densidad | Regularidad y claridad de alternancia | Densidad digital o de ataque equivalente |
| F4 | Cadena y continuidad extensa | Calidad inicio/final y estabilidad de enlace | Fuerza de embocadura cuantificada |
| F5 | Coordinación contextual en flexibilidad | Ajuste al cambio de metro, válvulas y frase | Dominio de un ejercicio diferente |
| F6 | Contraste articulado/ligado | Calidad separada de dos modalidades y retorno | Que uno acredite el otro |
| R1 | Centro/entrada/estabilidad | Respuesta en altura y matiz | Techo de registro |
| R2 | Desviación/retorno | Igual que B, con énfasis en control del retorno | Cambio de parcial equivalente |
| R3 | Grave/pedal y regreso | Función en zona grave y salida | Ganancia automática del agudo |
| R4 | Intervalo/octava/transición | Ida, llegada y regreso | Ataque alto aislado |
| R5 | Respuesta alta por ataque o dinámica | Contexto específico de respuesta | Todo agudo dominado |
| R6 | Registro funcional en patrón | Entrada, tránsito y salida | Repertorio o rango continuo absoluto |
| R7 | Modalidad preparatoria | Resultado en cada modalidad, comprobación con trompeta | Que buzzing sea descanso |
| A1 | Respuesta/ataque y carácter | Entrada y duración intencionales | Máxima velocidad |
| A2 | Igualdad T/K y ataques repetidos | Regularidad y carácter, sin acentos involuntarios | Coordinación digital |
| A3 | Doble, triple, agrupaciones | Pulso, patrón y acentos | Equivalencia entre subdivisiones |
| DIG | Digitación | Cambios y notas correctos a tiempo | Articulación sincronizada sin probarla |
| ESC | Escalas/cromatismos | Recorrido, tonalidad, pulso y emisión | Dominio de arpegios |
| ARP | Arpegios/acordes | Intervalos y recorrido armónico útiles | Dominio de salto de otra dirección |
| INT | Intervalos | Salida, llegada y retorno | Agudo aislado |
| CO | Coordinación integrada | Altura, ataque, pulso y válvulas | Causa anatómica de errores |
| RES | Resistencia funcional específica | Calidad a lo largo de exposición y al volver | Dosis fisiológica ni mayor fuerza |
| MEN | Intención, audiación, ritmo o gesto sin emisión | Resultado en modalidad elegida, pendiente de instrumento | Minutos tocando, récord de instrumento |

F1–F6 proceden de 13: el resumen F1–F5 de 13 bis no eliminaba F6, que se conserva explícitamente. R1–R7 de 14 son facetas, no siete técnicas de minutos adicionales. A1–A3 sintetizan 15; RES es resultado transversal; MEN modalidad/intención, no sesión instrumental. UI: etiquetas internas se traducen a palabras claras; no obligar a Juan a aprender códigos. Cada fila tiene una capacidad primaria candidata, susceptible de cambiar por intención real; secundarias no otorgan progreso automáticamente.

### 2.2 Parámetros y demanda, sin puntuación

En las tablas, **r** registro/tesitura e intervalo/dirección, **t** tempo y unidad de pulso, **s** subdivisión/densidad, **l** longitud/duración real, **dy** dinámica y duración del sonido, **a** articulación/carácter, **n** repeticiones/unidades, **p** descanso intra/entre unidades, **k** tonalidad/posición/digitación cuando sea pertinente al objetivo (no mostrar digitaciones), **x** excursión y regreso de bending, **m** modalidad. No se prescriben valores de esos parámetros; editar los pertinentes, distinguir lo escrito de lo elegido y lo real. Las cifras de páginas no son cifras de dosis.

Cada fila tiene una descripción **Téc / Fís**. Téc identifica el desafío (precisión, coordinación, regularidad, amplitud, contexto); Fís identifica las condiciones de exposición que podrían importar (no un nivel real). No usar «fácil/medio/difícil» por número de estudio. Si es útil una escala subjetiva de dificultad, usar la del registro existente; si el usuario desconoce esfuerzo, dejar ausente. Comparar:
- Tarea igual, más control/menor esfuerzo declarado: posible mejora específica de facilidad.
- Tarea distinta, mejor resultado: aprendizaje en nueva condición, no comparación exacta.
- Más velocidad con menor duración: dos cambios, no «más carga» sin contexto.
- Más descanso, misma tarea: distribución diferente, conservar calidad y tiempo real.
- Menos BPM puede bajar densidad pero alargar frase; cambiar registro puede cambiar dificultad de llegada y demanda; dinámica suave no garantiza menor esfuerzo. El reloj no mide emisión acústica de cada segundo ni presión de boquilla.

### 2.3 Evidencia y trazabilidad

**PA** = fuente pedagógica de autor/edición; **DT** = evidencia directa en trompeta (mecanismo/observación/intervención explícitos); **I** = indirecta; **H** = hipótesis de selección o adaptación de Aire; **A** = acuerdo de Juan. Todas las asignaciones de uso/rol/desafío y alternativas de la matriz son **H**, aunque la estructura y títulos provengan de PA. No hay ensayo que compare todas estas familias en trompetistas avanzados. La leyenda no es escala ordinal ni prueba de eficacia.

Localización **V** = verificación visual o localizador documentado en el informe anterior (solo las unidades indicadas); **E** = estructura/encabezado/título verificado, contenido de cada subvariante pendiente; **L** = localización por texto/OCR o relación declarada, sin cotejo visual individual; **N** = no disponible/no verificado. La relación también tiene su propia evidencia. Una ficha puede tener referencia V y relación H. Guardar identificador de edición y ancla interna; páginas son posiciones PDF desde 1, con impresa indicada cuando se estableció. No rellenar tempo, rango exacto, matiz, duración o nota máxima si no constan.

## 3. Mapa de fuentes y cobertura

| ID | Fuente / edición privada | Auditoría y límites |
|---|---|---|
| ML | Tony Molina, 12 rutinas para trompeta, 120 pp | 13/14/16; prefacio y muestra, Rutina I localizada; no doce inventarios certificados |
| BL | Bai Lin, Lip Flexibilities, Balquhidder 1996 BQ-038, 40 pp | 13; siete secciones y comienzos comprobados, ejemplos |
| NO | Nathan Ost, 21 Lip Flexibilities for Trumpet, I (2022, 22 pp), II (2023, 21 pp), ed. Dallas Bayless | 13; 21 estudios por volumen, muestra; III ausente, no reconstruir |
| CC | Charles Colin, Trumpet Advanced Lip Flexibilities, conjunto 78 pp, copyright visible 1972 | 13 bis; tres volúmenes, encabezados, muestra. Edición comercial difiere; PDF=impresa+2/+22/+46 |
| ST | James Stamp, Warm-Ups + Studies, BIM TP2, 7.ª ed. 1998, rev. J.-C. Wiener, 32 pp | 14; pp principales PDF=impresa, advertencia de índice |
| SH | Max Schlossberg, Daily Drills and Technical Studies, copia 67 pp, derechos 1937/renovación 1965 | 14/15; PDF=impresa+5, ocho grupos; final 155 visible, 156 índice no localizado |
| BM | Benjamín Moreno, El centro tonal, masterclass Isla Verde 2009, 233 pp | 14; compilación, vista recortada; atribución de cada fuente separada |
| MS | Michael Sachs, Daily Fundamentals for the Trumpet (2002), 74 pp | 01/02/04/12/14/16; PDF 12=impresa 4, 43=37 según informes: NO aplicar un desfase universal |
| RF | Cichowicz/Friedrich, forma breve Long Tone Studies, 3 pp | 04/12; encabezamiento y tres hojas, edición editorial no certificada; sin métrica fija |
| VC | Cichowicz largo, copia CHICOVITZ 20 pp | 04; VC I/II, grupos y páginas; indicación metronómica aproximada |
| HC | Herbert L. Clarke, Technical Studies for the Cornet, Carl Fischer copia 1984, 56 pp | 15; PDF=impresa+2 en estudios, 10 aperturas; no primera edición certificada |
| CG | Chris Gekker, material de curso Refine Your Articulation in 3 Weeks (tonebase), 18 pp | 15/16; no curso audiovisual ni libro completo |
| JA | J.-B. Arban, Complete Conservatory Method, edición Goldman/Smith, Carl Fischer, copia 347 pp | 15; PDF/impresa coinciden en muestra; números repetidos entre capítulos; fecha edición no establecida |
| AV | Allen Vizzutti, Trumpet Method I Technical Studies, copia 130 pp, 1991 según nombre | 15/16; impresa=PDF+1 en muestra, II disponible (104 pp) no analizado en detalle |
| SW | Hoja Song and Wind rotulada Arnold Jacobs, 8 pp | 03/01/12; p. 1 secuencia con canto; autoría y origen editorial no certificados |

Inventario adicional 12: pedales/boquilla, Levi Farrar Daily Warmup, Ejercicios curso trompeta, Vizzutti II, Concone, Chavanne, Maurice André, colección de audiciones. Los originales estaban inventariados, **no se dispone de análisis funcional suficiente para incorporarlos como referencias comprobadas**. Los de audiciones/repertorio están además fuera de alcance. No hace falta pedirlos para la síntesis ni para la fase siguiente. Richardson, Lewis, Moore, Berntsen, Griffin, Dovel, Kelly, Schafer y Samayoa aportan orientación de organización en 06–11 (no inventario de sus partituras).

## 4. Matriz de referencias: flexibilidad, transiciones y contexto

Lectura de columnas: origen (página PDF, impresa si consta), principal → secundarias; objetivo/tipo; desafío técnico / exposición física posible; parámetros prioritarios; roles y alternativa. En todas las filas p/n/l son opcionales si se registran; una variante abreviada conserva el fragmento real. Una alternativa se compara por finalidad, nunca por supuesta equivalencia de carga. Fuentes: [13](13-flexibilidad-molina-bai-lin-ost.md), [13 bis](13bis-flexibilidad-charles-colin.md), [14](14-registro-bending-eficiencia-stamp-schlossberg-moreno.md).

| ID · referencia y localización | Capacidad | Objetivo/tipo | Téc / Fís | Parámetros | Roles, progresión o alternativa (H) | Estado |
|---|---|---|---|---|---|---|
| ML-I preparación, PDF 10–12 | S→FL,R7 | Emisión familiar con adaptaciones Stamp | Centro/continuidad / emisión, registro | r,l,dy,m,p | P/C; alternativa ST básico o RF según objetivo | E/V |
| ML-I flexibilidad 12–15 | F1→F2,FL | Enlaces, procedencia McChesney declarada al cierre | Transición/retorno / amplitud y exposición | r,k,t,s,l | P/D; acortar o BL I, comprobar retorno | E |
| ML-I registro, p.15 comienzo | R4→INT,F2 | Expansión y vuelta | Precisión de altura / exposición alta potencial | r,l,dy,p | D/C; SH II/III con tramo adecuado | E |
| ML pp.31, 32–33, ej.1–2 y 3–4 | F2→F3,F4 | Cambios de posición, grupos y densidad | Enlace/pulso / amplitud, continuidad | r,k,t,s,l,p | D/C; variar una dimensión; +4 diario del autor no regla | V, rutina N |
| ML p.69 crédito Davis; p.76 ej.1 | F1→F2 | Grupos y cambios de posición, muestra | Precisión / amplitud y longitud | r,k,l,t | P/C/D; BL I o CC I según tarea | V, rutina N; relación Davis L |
| ML rutinas, prefacio 3–4,6–7 | CO→S,F,R,DIG,A | Contenedores de cinco áreas | Organización / suma de tareas solapadas | todos por ejercicio | P/D/C/T; mantener referencia y rotar intencionalmente | E |
| BL I pp.6–8, inicio 1 | F1→S,FL | Enlace breve y final sostenido | Llegada / sostén | r,k,l,dy,p | P/C; CC I inicio si resulta pertinente | E/V |
| BL II pp.9–13, inicio 5 | F2→FL,R4 | Amplitud y retorno | Dirección / intervalo y final | r,l,t,k | D/C; CC I III o ML31 | E/V |
| BL III pp.14–18, inicio 11 | F3→F5,FL | Ritmo compuesto, grupos ligados | Pulso/regularidad / densidad y sostén | t,s,r,l | D/T; Ost I8 o CC I V, misma intención no mismo patrón | E/V |
| BL IV pp.19–23, inicio 17 | F4→FL,RES | Cadena con más transiciones | Continuidad / longitud y recuperación | l,r,s,p | D/C; CC I IV, reducir fragmento | E/V |
| BL V pp.24–29, 23/24 | F2→INT,R4 | Saltos, retorno y dirección | Llegada precisa / amplitud y zona | r,k,t,p | D/C; CC II intervalos o SH II | E/V |
| BL VI pp.30–38, inicio 31 | F4→F5,R6 | Encadenamiento largo | Cambio de contexto / longitud y tesitura | r,l,s,t,p | D/T; Ost II1 si objetivo es continuidad | E/V |
| BL VII pp.39–40, inicio 39 | F3→F4,RES | Grupos densos, contornos extensos | Regularidad / densidad y longitud | t,s,l,r,p | D/T; abreviar, comparar unidad conocida | E/V |
| NO I 1 p.3, 8 p.10 | F5→F3,FL | Frase con pulso, grupos rápidos | Contexto y subdivisión / densidad | t,s,r,l | T/D; BL III; conservar unidad del pulso | V |
| NO I 15 p.17, 18–19 pp.20–21 | FL→F4,F5 | Línea expresiva y contexto variable | Frase/continuidad / longitud | r,l,dy,t si procede | T/C; RF o VC según dificultad; no récord BPM libre | V |
| NO II 1 p.2, 4 p.5 | F4→F5,RES | Línea extensa y unidades rítmicas | Continuidad/pulso / duración | t,s,l,r,p | D/T; fragmento; BL IV/VI | V |
| NO II 11 p.12, 18 p.19 | F5→F2,CO | Cambio de duración/registro/métrica | Coordinación contextual / densidad y zona | t,s,r,l,k | T; aislar un cambio antes de volver | V |
| NO II 19 p.20, 20–21 p.21 | F5→FL,CO | Pausas escritas, cambios de tempo/contexto | Entrada y continuidad / exposición por unidad | t,s,l,p,r | T/C; separar silencio escrito de pausa registrada | V |

**Inventario Ost:** I 1–19 = PDF 3–21; 20–21 = PDF 22. II 1–19 = PDF 2–20; 20–21 = PDF 21. Localización general E, contenido solo de la muestra V; no asignar familia exacta a los demás por número. No hay volumen III disponible.

### 4.1 Charles Colin: volumen I (PDF 3–22; impresa 1–20)

| Referencia · inicio PDF (impresa) | Capacidad | Objetivo/tipo | Téc / Fís | Parámetros | Roles y alternativas | Estado |
|---|---|---|---|---|---|---|
| 1–2, Étude I · 3 (1) | F1→S,FL | Enlace lento con configuración estable dentro de unidad | Llegada / sostenimiento | r,k,t,l,p | P/C; BL I, calibrar en tramo familiar | V/E |
| Étude II · 4 (2), zona 4–6 | F1→F2,F3,F4 | Enlaces más encadenados y posiciones | Precisión, regularidad / longitud | r,k,t,s,l,p | D/C; elegir grupo, no imponer respiración completa | E/V |
| Étude III · 7 (5), zona 7–12 | F2→F4,R4 | Mayor amplitud, vuelta | Dirección / longitud y zona | r,k,l,t,p | D/C; BL II/V o intervalo de SH | E/V |
| Étude IV · 13 (11) | F4→F2,RES | Continuidad extendida | Calidad al final / duración | l,p,r,dy | D/T; fragmentar si hace falta, BL IV/NO II1 | E |
| Étude V · 16 (14) | F3→F5 | Variación de agrupaciones y ligaduras | Densidad/ritmo / transiciones | t,s,k,r,l,p | D/T; BL III, probar unidad comparable | E |
| Étude VI · 18 (16) | F3→F4,F5 | Enlaces encadenados y densidad | Coordinación / longitud y densidad | t,s,l,r,p | D/T; mantener registro al variar ritmo | E |

Las pausas impresas en pp.6/8 y avance tras facilidad son instrucciones locales PA, no descanso universal. Textos 15,20–22: contexto histórico; no adoptar recomendaciones de agotamiento, empuje ni posición anatómica.

### 4.2 Charles Colin: volumen II (PDF 23–46; impresa 1–24)

Tres familias separadas, con localizadores por registro rotulado. La altura de la cabecera **no obliga a tocarla ni verifica la tesitura de toda subvariante**.

| Encabezado | Trinos: F3→F1,R5 (PDF) | Expansión: R4→F2,R6 (PDF) | Intervalos: F2→INT,R4 (PDF) |
|---|---:|---:|---:|
| E | 23 | 24 | 24 |
| G | 25 | 24–25 | 26 |
| B♭ | 27 | 26,28 | 28 |
| High C | 30 | 29,31 | 31 |
| D above High C | 33 | 32,34 | 35 |
| E above High C | 37–38 | 36,39 | 40 |
| F♯ above High C | 42–43 | 41,44 | N |
| G♯ above High C | N | 45 | N |
| A above High C | N | 46 | N |

Localizadores E/V de 13 bis; impresa=PDF−22. Aplicar perfiles a cada celda comprobada, no extrapolar celdas N:
- **Trino:** objetivo alternancia limpia; Téc regularidad y claridad, Fís densidad, longitud y registro; r,t,s,l,dy,p. D/C; progresar regularidad antes de densidad; si no responde, grupo corto o zona accesible, no añadir amplitud; BL III/VII afines por densidad, no sustitutos exactos.
- **Expansión:** objetivo llegar y retornar; Téc dirección y cambios de posición, Fís exposición de zona alta/longitud; r,k,l,p,dy,t. D/C/T; mantener logro alcanzado separado de funcional; alternativa BL II/V o SH III según intervalo.
- **Intervalo:** objetivo precisión de ida y vuelta; Téc amplitud y llegada, Fís registro y duración; r,k,t,l,p. D/C; aislar dirección o amplitud; ST octavas/SH II si el desafío es correspondiente. No deducir una escala de dificultad de E a A.

### 4.3 Charles Colin: volumen III (PDF 47–78; impresa 1–32)

| Grupo y objetivo rotulado | Ejercicios A/B/C | Inicios PDF (impresas) |
|---|---|---|
| 1 (sin altura añadida en cabecera) | 1/2/3 | 47/47/49 (1/1/3) |
| 2 B♭ | 4/5/6 | 49/50/51 (3/4/5) |
| 3 High C | 7/8/9 | 53/54/55 (7/8/9) |
| 4 High D | 10/11/12 | 57/59/60 (11/13/14) |
| 5 High E | 13/14/15 | 62/63/64 (16/17/18) |
| 6 High F♯ | 16/17/18 | 66/67/69 (20/21/23) |
| 7 G above High C | 19/20/21 | 70/71/73 (24/25/27) |
| 8 A above High C | 22/23/24 | 74/76/77 (28/30/31) |

E: comienzos certificados, subletras de ejercicio no equivalen a subgrupo. Aplicar perfiles solo después de comprobar fragmento: A puede ser F1/F2 (control/transición); varias B incluyen F3/F5 (cambio de densidad, serie); varias C F4/F5/RES (continuidad compuesta, pp.55–57 y 61 ejemplos). Técnica: precisión en cambios, regularidad y llegada/retorno; física: densidad, altura, longitud, dinámica, pausa. Parámetros r,k,t,s,l,dy,p. Roles P en fragmentos familiares manejables, D en dificultad elegida, C al repetir condición, T en otra sección/ejercicio. No etiquetar todas las A/B/C de forma automática. Alternativas: acortar, separar complejidad, BL IV/VI u Ost II contextual; volver a la unidad de Colin.
**Apéndice PDF 78 / impresa 32:** F6→A1,CO; contraste articulado/ligado de ejercicios III, relación de autor PA; a,t,s,r,l,p, demanda por ataques y amplitud. Comparar modalidades por separado; alternativa Gekker/Clarke para otra coordinación, no equivalencia musical. No trasladar instrucciones de agotamiento respiratorio. Así se preservan los tres volúmenes y sus 24 números sin reconstruir notas.

## 5. Matriz de centro tonal, emisión y registro

Fuentes [14](14-registro-bending-eficiencia-stamp-schlossberg-moreno.md), [16](16-preparacion-resistencia-recuperacion.md), 01/04/12. En filas de alcance de sección se certifica el comienzo, no cada estudio. Rango, dinámica y tempo exactos solo si se inspecciona el fragmento.

| ID · referencia PDF (impresa) | Capacidad | Objetivo/tipo | Téc / Fís | Parámetros | Roles y alternativas | Estado |
|---|---|---|---|---|---|---|
| MS 10–12 (notas largas 12/4) | S→R1,RES | Inicio/final y estabilidad, dinámica | Calidad / duración y matiz | r,l,dy,n,p | P/C/D; SH I o notas personales, evaluar final | V |
| MS 13 (5), intervalos graves-medios | INT→R4,FL | Continuidad de salida a llegada | Dirección / amplitud | r,l,dy,p | P/D/C; ST octavas o SH II según intervalo | V |
| MS 43 (37), sec.15 bending | B→R2,S | Desviación y retorno resonante | Precisión de excursión / sostén y repeticiones | x,t,r,l,dy,p | P/D/C; ST21 o BM variante, comprobar regreso | V |
| MS 45 (39), selecciones de calentamiento | S→B,DIG,R7 | Selección breve/amplia, combina Clarke | Orden y respuesta / exposición acumulada | m,l,r,p | P; recortar una unidad, no toda por defecto | V |
| MS índice 4–5 | CO→F,ESC,A | Fundamentos y remisiones a Arban | Depende de referencia / depende de selección | por tarea | D/T; relación individual pendiente cotejo | E/L |
| RF breve PDF 1–3 | FL→S,F2 | Continuidad de frase sin métrica fija | Enlace/sonido / longitud y registro | r,l,dy,p; t opcional | P/C/T; VC en grupo pertinente, no imponer metrónomo | V |
| VC I grupos A–J | FL→F2,F4 | Continuidad en patrones e indicaciones aproximadas | Cambio de recorrido / extensión | r,t,s,l,dy,p | P/D/C/T; elegir grupo, RF como alternativa funcional | E/V |
| VC II grupos A–I | FL→F4,R6 | Contexto distinto en continuidad | Enlace / extensión y zona | r,t,s,l,dy,p | D/T; comprobar variante, no confundir grupo A I/II | E/V |
| ST 1–2,3–4 | R7→S,FL | Preparación labios/boquilla/trompeta | Objetivo sonoro / modalidad y duración | m,r,l,p | P; actividad física de boquilla no descanso | V |
| ST 3,4a,4b,5 PDF 5–7 | S→R3,B,FL | Base, vuelta grave y centro | Continuidad / registro y exposición | m,r,x,l,dy,p | P/D/C; alternativas 3a/3b o breve boquilla | V |
| ST 3a p.10,3b p.12 | S→R1,FL | Alternativas de autor a 3 | Recorrido/métrica / exposición distinta | r,t,s,l,p | P/C; modalidad propia, no comparar récord directamente | V |
| ST 6 PDF 8–9 | CO→ESC,DIG,R6 | Precisión por tonalidad | Cambios de válvulas / longitud | k,r,t,s,a,l,p | D/T; Clarke o SH VI según problema | V |
| ST Warm-up III Power p.18 | R4→R3,R6 | Recorrido amplio y dinámica | Transición / exposición potencialmente alta | r,dy,l,p | D; acortar, otra tarea adecuada; no calentamiento obligado | V |
| ST Slur p.19 | F1→F2,FL | Ligaduras y contexto de digitación | Calidad de enlace / amplitud | r,k,t,l,p | D/C; CC I/BL I según fragmento | V |
| ST Bending p.21 | B→R2,S | Comparación con referencia digitada | Regreso y pulso / excursión y sostén | x,r,t,l,dy,n,p | P/D/C; MS43/BM, no profundidad como récord | V |
| ST suplementario p.22, octavas 23–24 | R4→INT,R6,CO | Recorrido y aplicación | Llegada/retorno / amplitud y zona | r,k,t,s,l,dy,p | D/T; SH II/III; p.24 crédito Hoffmann | V |
| ST Scale Velocity p.25 | ESC→DIG,CO | Encabezado de velocidad escalar | Cambios de patrón / densidad | k,t,s,a,r,l,p | D/T; HC VI o AV técnicos; no igualar por BPM | E (índice p.24) |
| SH I 1–37, comienza PDF6(1) | S→R1,R5,FL | Notas largas variadas; 1–8 pp6–7;18–20 p10;26–29 p12;36 A/B p15 | Final, dinámica y articulación / duración, amplitud | r,l,dy,a,p | P/D/C; MS12; no etiquetar toda sección bending | E/V muestra |
| SH II 38–48, p16(11), muestra 38–43 | INT→R4,R5 | Saltos/retorno, articulación y matices | Precisión / rango y dinámicas | r,a,dy,t,l,p | D/C; CC II amplitud, MS13 | E/V |
| SH III 49–58, p19(14), 49–53 pp19–20 | R4→INT,FL | Octavas y variación de pulso | Entrada/retorno / amplitud | r,t,a,dy,l,p | D/C; ST23, elegir dirección | E/V |
| SH IV 59–69, p23(18), 59–62,64 | F1→F3,F4 | Lip drills con agrupaciones | Ligado / densidad y longitud | t,s,r,a,l,p | D/C; BL/CC según unidad | E/V |
| SH V 70–88, p28(23), 70–73 | ARP→R6,CO,A1 | Acordes y articulaciones, dinámica | Patrón armónico / amplitud y densidad | k,r,a,t,s,l,dy,p | D/T; JA acordes, HC III/VII | E/V |
| SH VI 89–115 p33(28), 89–91 | ESC→DIG,R6 | Escalas variadas | Recorrido / densidad y zona | k,r,t,s,a,l,p | D/T; HC VI, JA escalas | E/V |
| SH VII 116–128 p49(44),116–118 | ESC→DIG,CO | Cromatismos | Cambios / densidad | k,r,t,s,a,l,p | D/C; HC I/VIII | E/V |
| SH VIII 129–156 según índice, p54(49) | CO→R6,FL | Estudios técnicos contextualizados | Contexto / longitud | según fragmento | T; último visible 155 p63, 156 N | E |
| BM pp13–16 | R7→S | Labios/boquilla, Stamp/Moreno | Respuesta por modalidad / actividad de embocadura | m,l,r,p | P; elegir u omitir, no descanso | V |
| BM pp17–21 A1–3 (18), B1 cromático (19), B2 diatónico (20), A–D (21) | B→R2,S | Desviación y vuelta, Aubier/Moreno | Excursión y regreso / exposición | x,r,t,l,dy,n,p | P/D/C; escoger referencia concreta; ST21/MS43 | V |
| BM Thompson atribuido base 1–4 pp36–40 | R1→S,R7 | Ataques, intensidad y altura | Entrada/centro / modalidad y sostén | m,r,dy,l,a,p | P/D/C; 2a suplemento; no calendario de semanas | E/V |
| BM base 5–8 pp41–45; 9 p46 | R4→R3,R6 | Transición y grave/pedales | Ida/vuelta / registro | m,r,l,dy,p | D/C; ST3/4b como objetivo similar si procede | E/V |
| BM 10,10a,11 pp49–51; alternativas UB1–3 p48 | R4→R6,RES | Ampliación y transición, alternativa explícita | Complejidad / longitud y zona | r,l,m,p,t | D; volver UB, comprobar destino, no imponer | V/E |
| BM 12 boquilla 54; instrumento 55; 12a56,12b57;13 p58;14/14a/b texto 59; 14c pendiente | R7→R6,S | Conclusivos y modalidades | Integración / exposición distinta | m,r,l,dy,p | C/T; misma referencia vinculada no mismo resultado | E/V, variantes 59–61 L |
| BM suplementos 2a63,5a64,UB1 p66 | R4→S,CO | Preparación de dificultad específica | Transición / rango y duración | r,l,m,p | P/D; alternativa de autor al avanzado | V/E |
| BM complementario pp68–75 | CO→R6,FL | Coordinación y variantes personales | Contexto / longitud | r,k,t,s,a,l,p | D/T; no inventar números internos | E |
| BM Thibaud pp76–77 | S→R4,FL | Intención compensatoria y contrastes | Resultado sonoro / dinámica y rango | r,dy,l,p | P/D; consigna pedagógica no anatomía | E/V |
| BM Bai Lin pp130–146 | F→FL,R4 | Siete sesiones con variantes declaradas | Depende de unidad / amplitud-longitud | r,t,s,l,p | D/C/T; vínculo BL sin fusión | E/V/L |
| BM Stamp/Aubier 147–157, p153 final escalar | R6→ESC,CO | Variaciones y final escalar | Transferencia / coordinación y exposición | r,k,t,s,a,l,p | D/T; volver ST original y distinguir variante | V/E |
| BM Sommerhalder 181–184 | ESC→B,R6 | Escala, bending inicial p184 | Tránsito/centro / longitud y registro | r,k,x,t,a,l,p | T; comprobar resultado posterior, no eficacia automática | V/E |
| SW p.1 | MEN→FL,S | Canto y representación antes de tocar | Intención / actividad vocal según modalidad | m,l | P; alternativa mental/canto cómodo, comprobar trompeta | L, autoría N |

**Localizadores VC completos (04):** I A1, B2, C3, D4, E5, F7, G8, H9, I10, J11; p6 blanco; II A12, B13, C14, D15, E16, F17, G18, H19, I20. RF 1–3 no pertenece a un grupo VC A. Cotejo PDF no certifica edición comercial/autoría musical de cada frase.

**Relaciones BM/BL (14):** Moreno I pp131–132 originales 1–4, variaciones 1,2,3 (131 V); II 133–134 originales 5–10, variación 5 (L); III 135–136 originales 11–16, variantes 11a/b (135 V); IV 137–138 originales 17–22 (L); V 139–142 originales 23–30, variantes 23–27 (139 V); VI 143–145 originales 31–38 (145 V); VII 146 original 39 (V). Los rótulos corresponden a los comienzos/secciones de BL, pero no se certifica igualdad íntegra de notas ni de todas las subvariantes. No crear duplicados por cada autor citado.

## 6. Matriz de articulación, digitación, escalas y arpegios

Fuente [15](15-articulacion-digitacion-gekker-clarke-arban-vizzutti.md). Para todos los patrones con pulso, conservar t/s y a; delimitar longitud, registro, dinámica y pausa. Una modalidad ligada no tiene los mismos ataques de lengua que una completamente articulada. No asumir dificultad de articulación por cantidad de notas.

| ID · referencia PDF (impresa) | Capacidad | Objetivo/tipo | Téc / Fís | Parámetros | Roles y alternativas | Estado |
|---|---|---|---|---|---|---|
| HC I 7–9 (5–7) | ESC→DIG,FL | Cromatismo suave y continuo | Enlaces digitales / densidad, longitud | k,r,t,s,dy,l,p | P/D/C; SH VII; elegir transición | E/V |
| HC II 10–11 (8–9) | DIG→A1,A3,CO | Ligado, simple ligero, doble de autor | Coordinación / ataques y densidad | k,r,t,s,a,l,dy,p | D/C; adaptación CG p4, comparar cada modo | V |
| HC III 12–15 (10–13) | CO→ARP,DIG,A | Aprender digitación antes de repetir | Patrón armónico / intervalos y longitud | k,r,t,s,a,n,l,p | D/C/T; grupo difícil antes de cadena, JA acordes | V/E |
| HC IV 16–23 (14–21) | DIG→CO | Trino digital de tono entero, cambios concretos | Sincronía de válvulas / densidad | k,r,t,s,l,p | D/C; AV Finger Flexibilities; no trino labial | E/V |
| HC V 24–30 (22–28) | FL→DIG,RES | Material extenso y continuidad | Mantener igualdad / duración y pausa | r,k,t,l,dy,p | D/C; acortar unidad y mantener patrón | E |
| HC VI 31–36 (29–34) | ESC→DIG,R6,A3 | Escalas de tesitura amplia | Recorrido/ataques / zona y longitud | k,r,t,s,a,l,p | D/T; JA58, SH VI | E/V |
| HC VII 37–44 (35–42) | ARP→DIG,CO | Tríos cromáticos y arpegios; cambio rítmico 154–155 | Agrupaciones / densidad y amplitud | k,r,t,s,a,l,p | D/T; JA142/AV técnicos; comparar ritmo real | E |
| HC VIII 45–48 (43–46) | ESC→FL,RES | Cromatismo largo y variantes de ataque | Continuidad / longitud, densidad, matiz | t,s,r,dy,a,l,p | D/C; HC I si se busca precisión corta | E |
| HC IX 49–52 (47–50) | R6→DIG,CO | Registro en patrón, repeticiones | Contexto alto / exposición y dinámica | r,k,a,t,l,dy,p | D/T; no test puro de rapidez | E |
| HC X 53–56 (51–54) | CO→A1,FL | Acento y continuidad en patrones técnicos | Independencia/acento / longitud | t,s,a,dy,l,r,p | T; JA rítmicos, sin obras | E |
| CG 3–5, p4 adaptación HC II | FL→A1,DIG,A2 | Línea conectada, modalidades ligado/T/K/doble | Igualdad en cambios / densidad+dinámica | k,t,s,a,r,dy,l,p | D/C/T; volver a HC II, no obligar cuatro modos | V |
| CG minuto pp7–8 | A2→RES,A3 | Regularidad y facilidad sostenida | Ataques/control / duración y densidad | t,s,a,l,dy,r,p | D/C; grupo breve AV K, recuperar tempo familiar con facilidad | V |
| CG pp9–11, n14 p11 | CO→DIG,A | Extensiones de material | Alturas y ataques / longitud | k,r,t,s,a,l,p | D/T; relación con HC no cotejo exacto general | E/V |
| CG p13 → JA First Studies 10 p13 | A1→S,INT | Respuesta y ataque controlado | Entrada/duración / registro y matiz | r,a,l,dy,t,p | P/D/C; referencia JA verificada; cambiar tonalidad como variante | V |
| CG p14 → JA rítmicos 19 p28,29 p32 | A1→CO,A3 | Ritmo, agrupación, métrica diferente | Pulso/acento / densidad y duración | t,s,a,r,l,p | D/T; AV grupos irregulares como contraste | V |
| CG p15 → SH25 p11(6),30/31 p13(8) | A1→R5,FL | Respuesta staccato, bravura, comienzo 31 | Carácter/entrada / dinámica y zona | a,r,dy,t,l,p | D/T; no igualar 25 a 30 ni afirmar 31 completo | V |
| CG pp15–16 Charlier 18; pp15,17–18 Gekker 3 | A1→CO,A3 | Referencias del curso | Depende de fragmento / depende de exposición | a,t,s,r,l,p | D/T; solo material disponible; libro independiente N | L/E |
| JA First Studies,10–22, n10 p13 | A1→S,INT | Emisión, duración y ritmo | Ataque/final / matiz y recorrido | a,r,t,dy,l,p | P/D/C; CG p13, SH I | V/E |
| JA síncopas p23, puntillos p26 | CO→A1 | Precisión de duración y acentos | Subdivisión/entrada / densidad | t,s,a,l,r,p | D/T; ritmo sin emisión, luego contexto | V/E |
| JA rítmicos 19 p28,29 p32 | CO→A1 | 2/4 y 6/8, distintos pulsos | Agrupación y silencio / exposición | t,s,a,l,p | D/T; CG p14, AV irregulares | V |
| JA ligaduras p37 | F1→F2,FL | Enlaces con configuración indicada | Transiciones / amplitud | r,k,t,l,p | D/C; BL/CC, no escala ligada equivalente | V/E |
| JA escalas mayores p58, cromáticas p76 | ESC→DIG,CO | Recorridos y tonalidades | Digitación / densidad y registro | k,r,t,s,a,l,p | D/T; HC VI/I, SH VI/VII | V/E |
| JA intervalos p125, remisión 123 | INT→R4,CO | Distancias/dirección | Llegada/retorno / rango | r,k,a,t,l,p | D/C; SH II, CC II si mismo desafío | V/E |
| JA acordes p142, séptima dominante p124 | ARP→DIG,R6 | Recorridos armónicos | Coordinación / amplitud, densidad | k,r,t,s,a,l,p | D/T; HC III/VII o SH V | V/E |
| JA triple comienza 155 n1 (hasta 76 según texto) | A3→A2,CO | Triple y acentos | Igualdad y agrupación / ataques y longitud | t,s,a,r,l,p | D/C; AV triple, K aislada si pertinente | E/V |
| JA doble comienza 175 n77 (hasta114) | A3→A2,CO | Doble con contextos variados | Alternancia y coordinación / densidad | t,s,a,r,k,l,p | D/C/T; AV doble, HC II/VI | E/V |
| JA ligado/doble comienza183 n115 (hasta134) | CO→A3,F6 | Modalidades combinadas | Cambio de modo / ataques y longitud | t,s,a,r,k,l,p | D/T; HC II o AV técnicos como contraste | E/V |
| AV técnicos 31–64 (32–65), n1 p31, études5 p39,13 p53,19 p64 | DIG→CO,ESC,A1 | Tonalidades/ritmo/ligado-picado | Precisión / densidad y zona | k,r,t,s,a,l,p | D/C/T; HC II/VI según dificultad | E/V |
| AV Finger Flexibilities 65–76 (66–77), n1 p65,n2 p66 | DIG→CO | Enlaces digitales | Cambio de válvulas / longitud y densidad | k,r,t,s,l,p | D/C; HC IV; aislar enlace | E/V |
| AV Single/K 77–80 (78–81),1 p77,5–7 p80 | A2→A1 | Igualar tipos de ataque | Regularidad/carácter / ataques repetidos | a,t,s,r,l,dy,p | D/C; CG nota repetida o K de HC II adaptado | E/V |
| AV doble 81–94 (82–95),8 p81,33 p94 | A3→A2,CO | Doble en configuraciones | Agrupación/altura / densidad | a,t,s,r,k,l,p | D/C/T; JA doble, nota repetida primero si útil | E/V |
| AV triple 95–108 (96–109),35–36 p95,61 p108 | A3→CO | Triple y acentos | Agrupación / ataques y longitud | a,t,s,r,k,l,p | D/C; JA triple | E/V |
| AV Odd Groupings 109–118 (110–119),63 p109,64–65 p111,étude76 p118 | A3→CO,F5 | Agrupaciones irregulares | Acento y pulso / densidad y longitud | t,s,a,r,l,p | T/D; JA rítmicos, sin comparar BPM bruto | E/V |
| AV Upper Register and Endurance p119 (120) | R6→RES,CO | Registro/resistencia, encabezado | Según unidad / exposición alta posible | r,l,dy,a,t,p | D/C; verificar unidad antes de sugerir | E |
| AV II Harmonic Studies, 104 pp | N | Inventariado, no auditoría detallada | N / N | N | No seleccionar automáticamente | N |

JA 19 de p14 no es 19 rítmico p28. JA 29 p32 no es el homónimo de primeros estudios. Texto de p154 tiene discrepancia lingüística 114/115: usar inicio impreso p183 n115, no corregir por inferencia. CG tiene citas verificadas de fragmentos concretos, no licencia para reproducir los libros ni reconstruir otros. Las indicaciones de tempo, repeticiones, respiración o rotación de autores no se convierten en reglas. En todos los casos los datos de estudio se comparan solo en condición pertinente.

## 7. Red de relaciones y redundancias

### 7.1 Tipo de vínculo y dirección

| Vínculo | Tipo/certeza | Qué permite | Qué no permite |
|---|---|---|---|
| ST3→3a/3b, ST3/4b→abreviado boquilla | Alternativa de autor V (pp5–6/10/12) | Elegir versión preservando origen | Intercambiar récords o carga |
| BM10–11→UB1–3; 2→2a | Alternativa explícita de recopilación V | Resolver dificultad del objetivo | Atribuir a edición Thompson no cotejada |
| BL→BM sesiones 131–146 | Procedencia/variación declarada V/L, localizadores concordantes | Navegar entre original y adaptación | Afirmar igualdad musical de cada célula |
| ST→ML I p12; McChesney p15; Davis p69 | Procedencia declarada V/L | Reconocer tradición/variación | Inventar número de ejercicio original |
| ST/Aubier→BM13–16/147–157; Sommerhalder→BM181–184 | Procedencia declarada V/L | Conservar autor de la adaptación | Asignar identidad exacta sin cotejo |
| HC II/III modalidades de propia edición | Variante de autor V | Comparar condición de articulación | Homogeneizar modos ni duplicar identidad |
| HC II→CG4 | Adaptación declarada V | Usar selección y T/K, diferente intención | Atribuir K o dosis de Gekker a Clarke |
| JA10/19/29→CG13/14; SH25/30/comienzo31→CG15 | Correspondencia visual de los fragmentos mostrados V | Vínculo exacto local y variante, evitar duplicado | Igualar carga/propósito, acreditar 31 completo |
| MS→JA (índice y selección) | Referencia declarada L | Verificar antes de vincular número concreto | Usar páginas de otra edición |
| CC III ligado→articulado p78 | Variante de autor E/V | Estudiar F6 en condiciones separadas | Adoptar recomendaciones históricas de esfuerzo |
| RF↔VC | Familia/ediciones diferentes H, localizadores V | Contraste de continuidad | Confundir corto con largo o imponer tempo |
| ST21↔MS43↔BM17–21 | Afinidad funcional H | Selección por retorno/centro | Equivalencia de excursión ni dosis |
| CC↔BL↔ML↔NO | Afinidad/complementariedad H por F1–F6 | Seleccionar tarea de transición/transferencia | Sustitución global de método o grado |
| HC IV↔AV Finger Flexibilities | Afinidad digital H | Estrategia de enlace | Confundir con trino labial CC |
| HC/JA/AV/SH escalas o acordes | Afinidad H, diferencias de recorrido | Candidato de contraste/transferencia | Equivalencia de tonalidad, registro o exposición |
| SW→MEN; alternativas de canto de 03 | Hipótesis H, fuente hoja L | Preparar intención sin emitir | Certificar autoría ni éxito instrumental |

Definir relación de transferencia **observada individualmente** aparte de la relación de catálogo: exige resultado de una tarea de destino identificada y condición conocida, no una etiqueta. Relación de reemplazo solo para el objetivo y las condiciones declaradas, no igualdad simétrica universal. Una corrección de localizador no altera identidad de historial; una variante materialmente distinta no borra el original.

### 7.2 Selección por problema y plan de respuesta

| Problema audible | Referencia candidata | Alternativa de menor complejidad o distinta estrategia | Verificación de destino | Solapamiento a vigilar |
|---|---|---|---|---|
| Final de nota pierde centro | MS12, SH I | Menor longitud o matiz cómodo, escuchar final | Misma nota y condición | Notas largas + duración de FL |
| Bending llega pero vuelve irregular | BM B1/B2 o ST21 | x menor según profesor; referencia digitada, MS43 | Regreso y emisión siguiente | Varias tandas de bending no aportan por sí solas más |
| Flujo pierde dirección | RF breve, VC grupo | Imaginar/cantar dirección, acortar frase | Volver a frase técnica | Notas largas y ligados comparten emisión |
| Ligado falla en llegada/retorno | BL I/II, CC I/II | Menor amplitud, invertir dirección si útil | Llegada y vuelta en patrón elegido | Flexibilidad + octavas + arpegios altos |
| Trino inestable | CC II trinos | Grupo breve y zona familiar; separar trino digital | Alternancia clara | Densidad de BL III/VII/CC III |
| Solo falla al encadenar | CC I IV/III C o BL IV/VI | Fragmento menor y reposo | Inicio/final, misma condición | Duración acumulada aunque categoría cambie |
| Válvulas se desordenan | HC IV, AV Finger | Digitar sin emisión, misma transición ligada | Reintegrar pulso y sonido | HC + escalas + arpegios rápidos |
| Ataque no responde | JA10, CG respuesta | Anticipar sonido y pulso, grupo manejable | Primera entrada real | Intensidad/registro de SH30 |
| Doble desigual | AV K / doble, CG | Aislar modo, grupo corto, después reintegrar | Igualdad y acento voluntario | Picado + escala articulada + minuto Gekker |
| Triple sale aislado pero no en patrón | JA triple, AV triple/irregular | Separar cambio altura y ritmo, luego reintegrar | Patrón real | Demanda digital y de ataques a la vez |
| Tonalidad concreta falla | HC II/VI, AV técnicos, JA58 | Aislar enlace, conservar zona y articulación | Tonalidad original | No practicar todas las tonalidades por cuota |
| Agudo sale ligado, falla aislado | CC/SH intervalo como referencia del ligado; A1 en altura elegida | Preguntar por contexto, no aumentar altura | Ataque específico y salida funcional | No repetir extremos en cada método |
| Calidad cae en varias tareas al final | Referencia familiar y descanso real | Reducir exposición, terminar o trabajo mental opcional | Solo volver si procede, otra ocasión | Todas las familias pueden compartir exposición |
| Buen resultado pero esfuerzo crece | Misma referencia, condiciones visibles | Descansar, acortar o reorganizar | Comodidad y calidad por separado | No inferir eficiencia de un test distinto |

No atribuir fallos a anatomía ni diseñar pruebas al agotamiento. Ante dolor o síntomas preocupantes, interrumpir y buscar orientación cualificada si procede. La práctica sin emisión es alternativa cognitiva/atencional, no descanso obligatorio; buzzing de labios/boquilla implica actividad física y no es evidencia de ejecución con trompeta; sordina sigue siendo ejecución. No convertir una observación en causalidad.

## 8. Evidencia transversal para las familias

El soporte de cada propuesta está en los informes citados; las referencias de abajo son **evidencia sobre dimensiones y límites**, no validación de un ejercicio específico. Se contrastó bibliografía seleccionada adicional por pertinencia (no revisión sistemática propia). Fuentes bibliográficas y nivel de acceso también en los informes de origen.

| Dominio | Referencia y nivel | Implicación y límite |
|---|---|---|
| Flexibilidad/registro | Benton 1998, [tesis](https://ro.ecu.edu.au/theses/988/) (I, metales escolares; informe13) | Posible transferencia a rango en población concreta; no método ganador ni frecuencia avanzada |
| Bending/mecanismo | Chen et al. 2012, [DOI](https://doi.org/10.1121/1.3651241) (DT, mecanística); Schumacher et al. 2013 [DOI](https://doi.org/10.1007/s00234-013-1218-x) | Variabilidad de condiciones y mecanismos; no receta de lengua, labios o excursión |
| Exposición | Fletcher/Tarnopolsky 1999 [PMID](https://pubmed.ncbi.nlm.nih.gov/9972572/); Bianco et al. 2012 [DOI](https://doi.org/10.1080/09298215.2011.646278) (DT, mecanística) | Altura, dinámica y contexto importan, no inferir fuerza/contacto/esfuerzo |
| Articulación | Bertsch/Hoole 2014 [actas](https://www.conforg.fr/isma2014/cdrom/data/articles/000057.pdf) (I/DT descriptiva); Khor et al. 2016 [artículo](https://ptsldigital.ukm.my/jspui/bitstream/123456789/579163/1/ukmvital_116496%2BSource01%2BSource010.PDF) (DT principiantes) | Diferenciar ventana y modo; ritmo/sílabas son posible recurso, no velocidad universal |
| Sin instrumento | Steenstrup et al. 2021 [DOI](https://doi.org/10.3389/fpsyg.2021.757052) (DT estudiantes avanzados, intervención inmediata); Lubert/Gröpel [DOI](https://doi.org/10.1177/10298649241290448) (I, revisión) | Combinación mental, vocal y física puede ayudar al aprendizaje inmediato; revisión incluye el mismo ensayo; no demostrar resistencia ni sustitución cuantitativa |
| Recuperación | Chan/Ackermann [DOI](https://doi.org/10.3389/fpsyg.2014.00706) (I/guía profesional); Das et al. 2025 [DOI](https://doi.org/10.1073/pnas.2509233122) (I, secuencias digitales) | Pausa útil, mejora inmediata no prueba consolidación; sin proporción universal |
| Interferencia contextual | Czyż et al. 2024 [DOI](https://doi.org/10.3389/fpsyg.2024.1377122) (I, revisión/metaanálisis transferencia; resumen consultado) | Beneficio medio global de práctica aleatoria, menor e incierto en contexto aplicado; no imponer rotación de métodos |
| Preparación | Bertsch/Maca, [termografía](https://matthias-bertsch.at/Downloads/MB-PDF/1999e_MB-trp.warmup.pdf) (DT, descriptiva); PA Sachs, Vizzutti, Colin | Una referencia de respuesta tiene sentido, no calor/duración medidos en Aire ni prueba de preparación universal |
| Eficiencia | Türk-Espitalier et al. 2024 [DOI](https://doi.org/10.21091/mppa.2024.1003) (DT, intervención profesionales) | Mejor fuerza espiratoria sin mejora detectada en resultados instrumentales estudiados: no extrapolar acondicionamiento a destreza |
| Retención musical | Soderstrom/Bjork, aprendizaje vs rendimiento (I, revisión, informe11); Duke et al. 2009 [DOI](https://doi.org/10.1177/0022429408328851) (I, 17 pianistas, observacional) | Calidad y estrategia importan; cantidad por sí sola no demuestra retención |

**Síntesis:** soporte fuerte para distinguir constructos y evitar confusiones, mucho más limitado para la elección comparativa de libros y la dosis individual. No hay ranking científico de métodos. La hipótesis de selección debe poder descartarse ante resultados personales contrarios. Se requiere validación con Juan/profesor, no un algoritmo que se atribuya autoridad clínica o docente.

## 9. Cómo consultar la matriz en Aire (especificación, no código)

La matriz es normalizada conceptualmente: ficha de fuente + referencia/variante + descriptores de tarea + relación + registro histórico. Reutilizar campos actuales antes de ampliar esquema: identidad, `ref/variant/page/verified/verifiedFor`, `technicalDemand/physicalDemand`, `also`, `aim`, práctica, parámetros y evaluaciones de REGISTRO_APRENDIZAJE. No se obliga a crear entidad adicional, migración ni pantalla. Las etiquetas y localizadores no deben modificar ejecuciones pasadas.

1. Filtrar por **resultado que se desea mejorar** (ej. regreso de bending), no por autor o dificultad ordinal.
2. Candidatos con fuente y referencia comprobadas; mostrar si el vínculo es afinidad H, adaptación PA, coincidencia visual, o pendiente. Las fuentes N pueden verse como inventario, no recomendación verificable.
3. Mostrar los desafíos y exposición relevante; si dos ejercicios modifican varias dimensiones, indicar diferencias. No usar minutos equivalentes inventados.
4. Escoger una referencia habitual para comparar y una opción de intervención/transferencia solo si aporta valor. Si cambia un parámetro, conservar origen y condición real.
5. Presentar una acción: mantener, variar, sustituir, acortar, descansar, practicar sin instrumento, o dejar pendiente. Juan/profesor elige. Volver a observar la tarea objetivo; una alternativa no acredita éxito por sí sola.
6. Cierre semanal: minutos una vez en principal, ocasiones integradas separadas, exposición por rango/densidad/duración si constan, resultado satisfactorio y retorno. No ajustar automáticamente metas por etiqueta.

**Ejemplo sintético:** si en HC II el ligado es estable y el picado falla, la matriz devuelve CG4 (adaptación documentada) y AV Single/K (afinidad según dificultad). Antes de elegir AV, preguntar si el fallo aparece sin cambio de válvulas. Si no, conservar grupo HC II, preparar digitación, reintegrar a modo real. El buen ligado no se convierte en picado satisfactorio. Si en cambio falla la continuidad tras AGUDO, valorar exposición previa y descanso antes de añadir otro ejercicio.

**Ejemplo de redundancia:** plan contiene un fragmento BL V, uno CC II intervalos, otro SH III octavas y arpegio JA alto. Todos son distintos en identidad, pero pueden repetir desafío de amplitud y exposición alta. Elegir uno como énfasis, mantener otro en zona habitual o trasladar uno si procede, conservar trabajo integrado descriptivo. No eliminar los otros automáticamente por parecerse, ni añadir carga de registro al día por duplicado.

## 10. Criterios de aceptación para Claude / Codex (futuros, no pruebas ejecutadas)

| Caso sintético | Resultado esperado |
|---|---|
| CC II misma cabecera High C, trino vs intervalos | Dos familias/localizadores distintos; no mismo récord |
| CC III grupo 3-B ejercicio 8 vs subvariante 3A | Localizador sin ambigüedad, volumen/edición/página correctos |
| BL/Moreno con etiqueta original y variación | Vínculo direccional, fuente de variante, no fusión nota a nota sin cotejo |
| Ost I y II últimos números | 20 y 21 comparten página final correcta; no inventar III |
| RF breve vs VC I A vs VC II A | Abre la edición/página pertinente; libre de BPM obligatorio para RF |
| JA 19 de primeros estudios vs rítmico p28 | No intercambiar referencia por número; Gekker apunta a p28 |
| SH 156 y AV II | Pendientes/no alta certificada sin fuente |
| HC II ligado 100 y CG K 100, misma subdivisión | Diferente modo y demanda, historial separado; no equivalencia |
| Misma referencia con diferente dinámica/registro | No comparar récord como condición idéntica |
| Un ejercicio tres capacidades | Un solo tiempo, ocasiones integradas separadas; no metas automáticas |
| Bending o trino con parámetro no conocido | Ausente, no inventar notas, BPM, dinámica ni dosis |
| Se cambia de edición o se pierde PDF | Conserva referencia histórica, pide resolver asociación; no copia música |
| Una tarea se acorta | Fragmento real y parámetros conservados; no completitud del original |
| Sustitución sugerida | Mostrar objetivo compartido, diferencia de demanda y comprobación, aceptar/editar/descartar |
| Trabajo mental y buzzing | No récord instrumental; buzzing no descanso; limitación semántica visible |
| Propuesta con dolor o pérdida marcada de control | No sugerir aumento ni test de máximos; salida sin penalización |
| Vuelta tras descanso vs sesión posterior | No inferir retención de recuperación inmediata |
| Identidad y edición en cinco pantallas | Biblioteca, Planificación, Inicio, Estudio y Evolución consistentes; no más formularios obligatorios |

**Recomendación de trabajo:** primero cotejar los contratos actuales con casos sintéticos y reutilizar el motor de hechos de #64 cuando se integre; después proponer un pequeño conjunto de referencias que Juan emplee realmente (RF, BM, HC, CC u otras a su elección), validarlas contra su copia privada y comparar selección manual. No importar en masa esta tabla como valores de parámetros ni convertir estados E/L en V. Una rama de catálogo solo tras autorización, independiente de persistencia, y revisión pedagógica antes de publicar. Mantener el estilo eucalipto y tarjetas/listas actuales. El documento no cambia metas ni resuelve #21.

## 11. Pendientes y relevo para 18

- Cotejo individual completo de subvariantes ML, BL, CC, ST, BM, SH y JA; fecha editorial de algunas copias, desplazamiento de páginas; discrepancias Stamp 24/25, Schlossberg 156, Arban 114/115, Moreno vista recortada. Solicitar originales suplementarios solo si un localizador elegido lo necesita; no pedir Ost III, ni descargar partituras protegidas.
- Vizzutti II y originales inventariados no analizados quedan fuera de selección certificada. No bloquear diseño de periodización por falta de un catálogo exhaustivo. SW autoría N; McChesney/Davis/Thompson/Thibaud/Sommerhalder/Gekker completo/Charlier son opcionales para cotejo futuro específico.
- Las fuentes privadas se mantuvieron fuera de GitHub; no se incluyen notas, imágenes, digitaciones, partituras ni reconstrucciones.
- Decisión de Juan: cuáles referencias usar, qué relaciones propone aprobar, categorías integradas y su rol en metas. La matriz solo aporta base; no fija progresiones ni campos obligatorios.

**Siguiente:** investigación 18, síntesis de periodización, revisión individual, significado de cinco tipos de intento y cinco contextos de registro y examen de las reglas heredadas de #21/#64. Partir de esta matriz como selección por objetivo y exposición, no como escalera automática.

**Revisión de esta entrega:** comprobación de estructura, coherencia documental y localizadores por trazabilidad de informes, no nueva auditoría de originales ni pruebas de aplicación. Revisar pedagógicamente con Juan y su profesor; revisor técnico independiente para futura traducción. Reversión: cerrar PR documental sin fusionar o revertir su único commit si se integra. No hay cambios en código, datos, reglas ni publicación.
