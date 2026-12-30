# Piloto de fusión documental (#148)

**Estado: no hay piloto activo y nada puede fusionar.** Esta entrega solo decide, sobre datos que se le den, si un PR cumpliría los criterios. No lee GitHub, no escribe y no tiene ningún flujo de Actions.

## Criterios
Están en `scripts/fusion/elegible.mjs` y sus casos en `scripts/check-aire-063-fusion.mjs`. Ante un dato que falte, manual.

- Piloto activado expresamente, con inicio y fin UTC de siete días como máximo y sin parada.
- Solo cambios en cuatro documentos descriptivos (`PATHS`). Las pruebas, también las nuevas, ejecutan código y van a mano. Nada de roadmap, pedagogía, coordinación, permisos, flujos, dependencias ni aplicación; ningún borrado, renombrado o binario.
- PR al día con `main`, sin conflicto, con las comprobaciones de esa versión, hechas sobre esa misma base, superadas y conformidad autenticada de otra familia para ese SHA, con lectura declarada del diff completo (que no cambie decisiones ni instrucciones).
- El parche de cada archivo entero, con las líneas que declara GitHub. Solo los recorridos pueden constar omitidos, y con su motivo.
- Issue autorizado, sin decisión pendiente, dependencias integradas y sin posibilidad de publicar o desplegar.

La lista de documentos y la de datos sensibles son una propuesta para revisar; la segunda no sustituye la lectura del diff.

## Por qué no se puede activar todavía
1. **Permiso.** Fusionar desde Actions exige `contents: write`. Es una elevación de permisos: necesita autorización aparte de Juan.
2. **Despliegue.** `entorno-pruebas.yml` actualiza el entorno de pruebas tras un push correcto en `main` si `AIRE_PRUEBAS_ACTIVO` es `si`. Hay que comprobar su valor y resolverlo antes.
3. **`main` sin comprobar.** GitHub no lanza flujos para lo que escribe el `GITHUB_TOKEN`: una fusión así quedaría sin la comprobación posterior. Falta verificarlo aquí.
4. **Carreras.** La fusión por API admite exigir el SHA del PR, pero no el de la base: `main` puede moverse entre la comprobación y la fusión. Sin reglas de rama (403 en el plan actual) no se puede cerrar del todo.
5. **Lectura de datos.** Falta quien reúna los datos desde GitHub y registre cada decisión. Debe acreditar cada hecho (lectura del diff, motivo de una omisión, base comprobada), no inferirlo de etiquetas o comentarios.

## Recomendación
No activar la fusión. Con lo anterior, lo seguro dentro del plan actual es usar estos criterios para señalar en el panel qué PR son de bajo riesgo y que Juan los integre juntos.
