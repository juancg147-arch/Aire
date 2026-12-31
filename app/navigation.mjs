// Destinos de Aire por identificador estable. Solo presentación: no lee ni cambia el diario.
// `tab` es la pantalla que ya existía; `views`, qué vistas de esa pantalla pertenecen al destino, y `tabs`, sus rótulos.
export const destinations=[
 {id:'inicio',label:'Inicio',tab:5,about:'La sesión de hoy'},
 {id:'plan',label:'Plan',tab:1,about:'Calendario, ciclos y rutinas'},
 {id:'estudio',label:'Estudio',tab:'estudio',about:'Continuar o elegir qué estudiar'},
 // «Biblioteca» se conserva como nombre alternativo para quien la busque así.
 {id:'metodos',label:'Métodos',tab:2,name:'Métodos · Biblioteca',about:'Biblioteca de métodos y ejercicios'},
 {id:'diario',label:'Diario',tab:3,views:[1,2],tabs:['Historial','Calendario'],about:'Sesiones registradas y calendario'},
 {id:'evolucion',label:'Evolución',tab:3,views:[0,3],tabs:['Resumen','Comparar'],about:'Resumen y comparación'},
 {id:'entrenador',label:'Entrenador',tab:'entrenador',about:'Revisar y preparar la semana'},
 {id:'herramientas',label:'Herramientas',tab:'herramientas',about:'Reloj y avisos'},
]
export const settings={id:'ajustes',label:'Ajustes',tab:4,about:'Cuenta, copias y preferencias'}
export const everywhere=[...destinations,settings]
export const destination=id=>everywhere.find(x=>x.id===id)
export const destinationAt=(tab,view=0)=>tab===0?'estudio':everywhere.find(x=>x.tab===tab&&(!x.views||x.views.includes(view)))?.id||'inicio'
// Vista que hay que abrir al pulsar un destino; null conserva la que estaba.
export const viewFor=(x,view)=>x.views&&!x.views.includes(view)?x.views[0]:null
